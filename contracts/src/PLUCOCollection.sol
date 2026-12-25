// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PLUCOCollection
 * @notice One creator's collection: a fixed-cap ERC-721 with EIP-2981 royalties.
 *
 *         - Cap: 200 tokens, stamped at deploy, never raised. Token ids are 1..200.
 *         - A collection starts with art: token 1 is minted to the creator in the constructor.
 *         - Minting: the creator (owner) only. There is no public mint.
 *         - Metadata: one URI per token, set when the token is minted.
 *         - Royalty: EIP-2981 default royalty to the creator, fixed at deploy.
 */
contract PLUCOCollection is ERC721, ERC721URIStorage, ERC2981, Ownable {
    uint256 public constant MAX_SUPPLY = 200;
    uint96 public constant MAX_ROYALTY_BPS = 2000; // 20%

    uint256 public totalSupply;

    event Minted(uint256 indexed tokenId, address indexed to, string tokenURI);

    error SupplyCapReached();
    error EmptyTokenURI();
    error RoyaltyTooHigh();

    constructor(
        string memory name_,
        string memory symbol_,
        address creator_,
        uint96 royaltyBps_,
        string memory firstTokenURI_
    ) ERC721(name_, symbol_) Ownable(creator_) {
        if (royaltyBps_ > MAX_ROYALTY_BPS) revert RoyaltyTooHigh();
        if (bytes(firstTokenURI_).length == 0) revert EmptyTokenURI();
        _setDefaultRoyalty(creator_, royaltyBps_);

        totalSupply = 1;
        _setTokenURI(1, firstTokenURI_);
        _safeMint(creator_, 1);
        emit Minted(1, creator_, firstTokenURI_);
    }

    /// @notice Mint the next token of this collection to the creator.
    function mint(string calldata uri_) external onlyOwner returns (uint256 tokenId) {
        if (totalSupply >= MAX_SUPPLY) revert SupplyCapReached();
        if (bytes(uri_).length == 0) revert EmptyTokenURI();

        tokenId = ++totalSupply;
        _setTokenURI(tokenId, uri_);
        _safeMint(msg.sender, tokenId);

        emit Minted(tokenId, msg.sender, uri_);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
