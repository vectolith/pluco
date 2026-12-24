// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {IERC2981} from "@openzeppelin/contracts/interfaces/IERC2981.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {VectolithRegistryV2} from "./VectolithRegistryV2.sol";

/// @notice Separate, escrow-backed native ETH offer book for PLUCO successor deployments.
/// @dev Does not modify or replace the existing deployed V1 marketplace.
contract VectolithOfferBook is ReentrancyGuard {
    struct Offer {
        address bidder;
        address collection;
        uint256 tokenId;
        uint256 amount;
        uint64 expiresAt;
        bool active;
    }

    VectolithRegistryV2 public immutable registry;
    address public immutable treasury;
    uint96 public immutable feeBps;
    uint256 public offerCount;
    mapping(uint256 => Offer) public offers;
    mapping(address => uint256) public credits;

    event OfferMade(uint256 indexed offerId, address indexed collection, uint256 indexed tokenId, address bidder, uint256 amount, uint64 expiresAt);
    event OfferCancelled(uint256 indexed offerId);
    event OfferExpired(uint256 indexed offerId);
    event OfferAccepted(uint256 indexed offerId, address indexed seller, uint256 amount, uint256 royalty, uint256 fee);
    event Withdrawn(address indexed account, uint256 amount);

    error ZeroAddress();
    error InvalidAmount();
    error InvalidExpiry();
    error NotRegistered();
    error NotBidder();
    error NotTokenOwner();
    error Inactive();
    error Expired();
    error NotExpired();
    error NotApproved();
    error RoyaltyQueryFailed();
    error NothingToWithdraw();
    error TransferFailed();

    constructor(VectolithRegistryV2 registry_, address treasury_, uint96 feeBps_) {
        if (address(registry_) == address(0) || treasury_ == address(0)) revert ZeroAddress();
        if (feeBps_ > 500) revert InvalidAmount();
        registry = registry_;
        treasury = treasury_;
        feeBps = feeBps_;
    }

    function makeOffer(address collection, uint256 tokenId, uint64 expiresAt) external payable returns (uint256 offerId) {
        if (msg.value == 0) revert InvalidAmount();
        if (expiresAt <= block.timestamp) revert InvalidExpiry();
        if (!registry.isActive(collection)) revert NotRegistered();
        if (IERC721(collection).ownerOf(tokenId) == msg.sender) revert NotTokenOwner();
        offerId = ++offerCount;
        offers[offerId] = Offer(msg.sender, collection, tokenId, msg.value, expiresAt, true);
        emit OfferMade(offerId, collection, tokenId, msg.sender, msg.value, expiresAt);
    }

    function cancelOffer(uint256 offerId) external {
        Offer storage offer = _activeOffer(offerId);
        if (offer.bidder != msg.sender) revert NotBidder();
        offer.active = false;
        credits[offer.bidder] += offer.amount;
        emit OfferCancelled(offerId);
    }

    function expireOffer(uint256 offerId) external {
        Offer storage offer = _activeOffer(offerId);
        if (block.timestamp <= offer.expiresAt) revert NotExpired();
        offer.active = false;
        credits[offer.bidder] += offer.amount;
        emit OfferExpired(offerId);
    }

    function acceptOffer(uint256 offerId) external nonReentrant {
        Offer storage offer = _activeOffer(offerId);
        if (block.timestamp > offer.expiresAt) revert Expired();
        if (!registry.isActive(offer.collection)) revert NotRegistered();
        address collection = offer.collection;
        address bidder = offer.bidder;
        uint256 tokenId = offer.tokenId;
        uint256 amount = offer.amount;
        if (IERC721(collection).ownerOf(tokenId) != msg.sender) revert NotTokenOwner();
        if (IERC721(collection).getApproved(tokenId) != address(this) &&
            !IERC721(collection).isApprovedForAll(msg.sender, address(this))) revert NotApproved();

        uint256 fee = Math.mulDiv(amount, feeBps, 10_000);
        (address receiver, uint256 royalty) = _royaltyInfo(collection, tokenId, amount);
        uint256 available = amount - fee;
        if (receiver == address(0)) royalty = 0;
        else if (royalty > available) royalty = available;

        offer.active = false;
        IERC721(collection).safeTransferFrom(msg.sender, bidder, tokenId);
        if (fee != 0) credits[treasury] += fee;
        if (royalty != 0) credits[receiver] += royalty;
        credits[msg.sender] += available - royalty;
        emit OfferAccepted(offerId, msg.sender, amount, royalty, fee);
    }

    function withdraw() external nonReentrant {
        uint256 amount = credits[msg.sender];
        if (amount == 0) revert NothingToWithdraw();
        credits[msg.sender] = 0;
        (bool ok,) = payable(msg.sender).call{value: amount}("");
        if (!ok) revert TransferFailed();
        emit Withdrawn(msg.sender, amount);
    }

    function _activeOffer(uint256 offerId) private view returns (Offer storage offer) {
        offer = offers[offerId];
        if (!offer.active || offer.bidder == address(0)) revert Inactive();
    }

    function _royaltyInfo(address collection, uint256 tokenId, uint256 amount)
        private view returns (address receiver, uint256 royalty)
    {
        try IERC2981(collection).royaltyInfo(tokenId, amount) returns (address receiver_, uint256 royalty_) {
            return (receiver_, royalty_);
        } catch {
            return (address(0), 0);
        }
    }
}
