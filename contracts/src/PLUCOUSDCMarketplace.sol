// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
interface ICollectionRegistry {
    function isActive(address collection) external view returns (bool);
}

/**
 * @title PLUCOUSDCMarketplace
 * @notice Unified marketplace settlement contract for PLUCO using native USDC (6 decimals on Base).
 *
 * The marketplace caps royalties after reserving the protocol fee, validates optional EIP-2981
 * responses, uses safe NFT delivery, and rejects zero-address admin configuration.
 * The existing deployed marketplace remains immutable; this implementation reuses its registry and preserves existing collections.
 */
contract PLUCOUSDCMarketplace is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;
    struct Offer {
        address bidder;
        address collection;
        uint256 tokenId;
        uint256 amount;
        uint64 expiresAt;
        bool active;
    }

    struct Listing {
        address seller;
        address collection;
        uint256 tokenId;
        uint256 price;
        bool active;
    }

    ICollectionRegistry public registry;
    IERC20 public immutable paymentToken;
    address public treasury;
    uint96 public feeBps;

    uint256 public listingCount;
    mapping(uint256 => Listing) public listings;
    mapping(address => mapping(uint256 => uint256)) public activeListing;
    mapping(address => uint256) public credits;
    uint256 public offerCount;
    mapping(uint256 => Offer) public offers;
    mapping(address => mapping(uint256 => uint256[])) private _offersByToken;

    event Listed(uint256 indexed listingId, address indexed collection, uint256 indexed tokenId, address seller, uint256 price);
    event PriceUpdated(uint256 indexed listingId, uint256 price);
    event Delisted(uint256 indexed listingId);
    event Sold(uint256 indexed listingId, address indexed buyer, uint256 price, uint256 royalty, uint256 fee);
    event Withdrawn(address indexed account, uint256 amount);
    event OfferMade(uint256 indexed offerId, address indexed collection, uint256 indexed tokenId, address bidder, uint256 amount, uint64 expiresAt);
    event OfferCancelled(uint256 indexed offerId);
    event OfferExpired(uint256 indexed offerId);
    event OfferAccepted(uint256 indexed offerId, address indexed seller, uint256 amount, uint256 royalty, uint256 fee);
    event RegistrySet(address registry);
    event TreasurySet(address treasury);
    event FeeSet(uint96 feeBps);

    error ZeroAddress();
    error InvalidRegistry();
    error NotRegistered();
    error NotOwnerOfToken();
    error NotApproved();
    error BadPrice();
    error NotSeller();
    error Inactive();
    error WrongValue(uint256 expected);
    error InvalidPaymentToken();
    error TransferFailed();
    error FeeTooHigh();
    error NothingToWithdraw();
    error InvalidInterfaceResponse();
    error RoyaltyQueryFailed();
    error InvalidExpiry();
    error NotBidder();
    error OfferExpiredError();
    error OfferNotExpired();
    error BidderCannotAccept();
    error OfferPageTooLarge();

    constructor(address owner_, address registry_, address treasury_, uint96 feeBps_, address paymentToken_) Ownable(owner_) {
        if (registry_ == address(0) || treasury_ == address(0) || paymentToken_ == address(0)) revert ZeroAddress();
        if (registry_.code.length == 0) revert InvalidRegistry();
        if (paymentToken_.code.length == 0) revert InvalidPaymentToken();
        if (IERC20Metadata(paymentToken_).decimals() != 6) revert InvalidPaymentToken();
        if (feeBps_ > 500) revert FeeTooHigh();
        registry = ICollectionRegistry(registry_);
        paymentToken = IERC20(paymentToken_);
        treasury = treasury_;
        feeBps = feeBps_;
    }

    function list(address collection, uint256 tokenId, uint256 price) external whenNotPaused returns (uint256 listingId) {
        if (!registry.isActive(collection)) revert NotRegistered();
        if (IERC721(collection).ownerOf(tokenId) != msg.sender) revert NotOwnerOfToken();
        if (
            IERC721(collection).getApproved(tokenId) != address(this) &&
            !IERC721(collection).isApprovedForAll(msg.sender, address(this))
        ) revert NotApproved();
        if (price == 0) revert BadPrice();

        uint256 existing = activeListing[collection][tokenId];
        if (existing != 0) _close(existing - 1);

        listingId = ++listingCount;
        listings[listingId] = Listing({
            seller: msg.sender,
            collection: collection,
            tokenId: tokenId,
            price: price,
            active: true
        });
        activeListing[collection][tokenId] = listingId + 1;

        emit Listed(listingId, collection, tokenId, msg.sender, price);
    }

    function updatePrice(uint256 listingId, uint256 price) external {
        Listing storage listing = _listing(listingId);
        if (listing.seller != msg.sender) revert NotSeller();
        if (price == 0) revert BadPrice();
        listing.price = price;
        emit PriceUpdated(listingId, price);
    }

    function cancel(uint256 listingId) external {
        Listing storage listing = _listing(listingId);
        if (listing.seller != msg.sender) revert NotSeller();
        _close(listingId);
        emit Delisted(listingId);
    }

    function buy(uint256 listingId) external nonReentrant whenNotPaused {
        Listing storage listing = _listing(listingId);


        address seller = listing.seller;
        address collection = listing.collection;
        uint256 tokenId = listing.tokenId;
        uint256 price = listing.price;

        // Registry delisting must also disable previously created listings.
        if (!registry.isActive(collection)) revert NotRegistered();

        // Listings are non-custodial: the seller must still own the NFT.
        if (IERC721(collection).ownerOf(tokenId) != seller) revert NotOwnerOfToken();

        // Reserve the protocol fee before calculating the artist's royalty.
        uint256 fee = Math.mulDiv(price, feeBps, 10_000);
        uint256 royaltyAvailable = price - fee;
        (address royaltyReceiver, uint256 royalty) = _royaltyInfo(collection, tokenId, price);
        if (royaltyReceiver == address(0)) {
            royalty = 0;
        } else if (royalty > royaltyAvailable) {
            royalty = royaltyAvailable;
        }
        uint256 sellerProceeds = royaltyAvailable - royalty;

        _close(listingId);

        // Pull exact USDC from the buyer; any later failure reverts the transfer atomically.
        paymentToken.safeTransferFrom(msg.sender, address(this), price);

        // Safe delivery prevents a contract buyer without IERC721Receiver from
        // silently receiving an NFT it cannot manage.
        IERC721(collection).safeTransferFrom(seller, msg.sender, tokenId);

        if (royalty > 0) credits[royaltyReceiver] += royalty;
        if (fee > 0) credits[treasury] += fee;
        if (sellerProceeds > 0) credits[seller] += sellerProceeds;

        emit Sold(listingId, msg.sender, price, royalty, fee);
    }


    /// @notice Escrow a fully funded native USDC offer on a registered NFT.
    function makeOffer(address collection, uint256 tokenId, uint256 amount, uint64 expiresAt)
        external nonReentrant whenNotPaused returns (uint256 offerId)
    {
        if (amount == 0) revert BadPrice();
        if (expiresAt <= block.timestamp) revert InvalidExpiry();
        if (!registry.isActive(collection)) revert NotRegistered();
        if (IERC721(collection).ownerOf(tokenId) == msg.sender) revert NotOwnerOfToken();
        offerId = ++offerCount;
        paymentToken.safeTransferFrom(msg.sender, address(this), amount);
        offers[offerId] = Offer(msg.sender, collection, tokenId, amount, expiresAt, true);
        _offersByToken[collection][tokenId].push(offerId);
        emit OfferMade(offerId, collection, tokenId, msg.sender, amount, expiresAt);
    }

    /// @notice Cancel an offer and make its escrow refundable through withdraw().
    function cancelOffer(uint256 offerId) external {
        Offer storage offer = _activeOffer(offerId);
        if (offer.bidder != msg.sender) revert NotBidder();
        offer.active = false;
        credits[offer.bidder] += offer.amount;
        emit OfferCancelled(offerId);
    }

    /// @notice Anyone may release escrow after an offer expires.
    function expireOffer(uint256 offerId) external {
        Offer storage offer = _activeOffer(offerId);
        if (block.timestamp <= offer.expiresAt) revert OfferNotExpired();
        offer.active = false;
        credits[offer.bidder] += offer.amount;
        emit OfferExpired(offerId);
    }

    /// @notice Current NFT owner accepts a funded offer; sale and NFT delivery are atomic.
    function acceptOffer(uint256 offerId) external nonReentrant whenNotPaused {
        Offer storage offer = _activeOffer(offerId);
        if (block.timestamp > offer.expiresAt) revert OfferExpiredError();
        if (!registry.isActive(offer.collection)) revert NotRegistered();
        address collection = offer.collection;
        address bidder = offer.bidder;
        uint256 tokenId = offer.tokenId;
        uint256 amount = offer.amount;
        if (IERC721(collection).ownerOf(tokenId) != msg.sender) revert NotOwnerOfToken();
        if (msg.sender == bidder) revert BidderCannotAccept();
        if (IERC721(collection).getApproved(tokenId) != address(this) &&
            !IERC721(collection).isApprovedForAll(msg.sender, address(this))) revert NotApproved();

        uint256 fee = Math.mulDiv(amount, feeBps, 10_000);
        uint256 available = amount - fee;
        (address receiver, uint256 royalty) = _royaltyInfo(collection, tokenId, amount);
        if (receiver == address(0)) royalty = 0;
        else if (royalty > available) royalty = available;

        offer.active = false;
        IERC721(collection).safeTransferFrom(msg.sender, bidder, tokenId);
        if (fee != 0) credits[treasury] += fee;
        if (royalty != 0) credits[receiver] += royalty;
        credits[msg.sender] += available - royalty;
        emit OfferAccepted(offerId, msg.sender, amount, royalty, fee);
    }

    function getOfferCount(address collection, uint256 tokenId) external view returns (uint256) {
        return _offersByToken[collection][tokenId].length;
    }

    /// @notice Return paginated offer IDs for a token; consumers must filter inactive/expired offers.
    function getOffers(address collection, uint256 tokenId, uint256 offset, uint256 limit)
        external view returns (uint256[] memory ids)
    {
        uint256[] storage all = _offersByToken[collection][tokenId];
        if (offset >= all.length || limit == 0) return new uint256[](0);
        if (limit > 100) revert OfferPageTooLarge();
        uint256 remaining = all.length - offset;
        uint256 count = limit < remaining ? limit : remaining;
        uint256 end = offset + count;
        ids = new uint256[](end - offset);
        for (uint256 i; i < ids.length; ++i) ids[i] = all[offset + i];
    }

    function _activeOffer(uint256 offerId) private view returns (Offer storage offer) {
        offer = offers[offerId];
        if (!offer.active || offer.bidder == address(0)) revert Inactive();
    }

    function withdraw() external nonReentrant {
        uint256 amount = credits[msg.sender];
        if (amount == 0) revert NothingToWithdraw();
        credits[msg.sender] = 0;
        paymentToken.safeTransfer(msg.sender, amount);
        emit Withdrawn(msg.sender, amount);
    }

    /// @notice Emergency stop for new market activity; refunds and withdrawals remain available.
    function pause() external onlyOwner { _pause(); }

    function unpause() external onlyOwner { _unpause(); }

    function setRegistry(address registry_) external onlyOwner {
        if (address(registry_) == address(0)) revert ZeroAddress();
        if (registry_ == address(0)) revert ZeroAddress();
        if (registry_.code.length == 0) revert InvalidRegistry();
        registry = ICollectionRegistry(registry_);
        emit RegistrySet(registry_);
    }

    function setTreasury(address treasury_) external onlyOwner {
        if (treasury_ == address(0)) revert ZeroAddress();
        treasury = treasury_;
        emit TreasurySet(treasury_);
    }

    function setFee(uint96 feeBps_) external onlyOwner {
        if (feeBps_ > 500) revert FeeTooHigh();
        feeBps = feeBps_;
        emit FeeSet(feeBps_);
    }

    function _royaltyInfo(address collection, uint256 tokenId, uint256 salePrice)
        private
        view
        returns (address receiver, uint256 royalty)
    {
        (bool supportsCall, bytes memory supportsData) = collection.staticcall(
            abi.encodeWithSignature("supportsInterface(bytes4)", bytes4(0x2a55205a))
        );
        if (!supportsCall || supportsData.length != 32) revert InvalidInterfaceResponse();

        uint256 supportedWord;
        assembly {
            supportedWord := mload(add(supportsData, 32))
        }
        if (supportedWord > 1) revert InvalidInterfaceResponse();
        if (supportedWord == 0) return (address(0), 0);

        (bool royaltyCall, bytes memory royaltyData) = collection.staticcall(
            abi.encodeWithSignature("royaltyInfo(uint256,uint256)", tokenId, salePrice)
        );
        if (!royaltyCall || royaltyData.length != 64) revert RoyaltyQueryFailed();

        uint256 receiverWord;
        assembly {
            receiverWord := mload(add(royaltyData, 32))
            royalty := mload(add(royaltyData, 64))
        }
        if (receiverWord >> 160 != 0) revert RoyaltyQueryFailed();
        receiver = address(uint160(receiverWord));
    }

    function _listing(uint256 listingId) private view returns (Listing storage listing) {
        listing = listings[listingId];
        if (listing.seller == address(0) || !listing.active) revert Inactive();
    }

    function _close(uint256 listingId) private {
        Listing storage listing = listings[listingId];
        listing.active = false;
        if (activeListing[listing.collection][listing.tokenId] == listingId + 1) {
            delete activeListing[listing.collection][listing.tokenId];
        }
    }
}
