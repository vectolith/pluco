// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {SignatureChecker} from "@openzeppelin/contracts/utils/cryptography/SignatureChecker.sol";
import {IERC165} from "@openzeppelin/contracts/utils/introspection/IERC165.sol";

/// @title VectolithCreatorAttestationV2
/// @notice Opt-in, creator-signed authorship claims for PLUCO collections and tokens.
/// @dev A valid signature proves control of a signing key over a scoped claim. It does
///      not prove legal identity, copyright ownership, or that the claim is truthful.
///      This contract is a non-deployed successor proposal and has no admin override.
contract VectolithCreatorAttestationV2 is EIP712 {
    bytes4 private constant ERC721_INTERFACE_ID = 0x80ac58cd;
    bytes4 private constant ERC1271_MAGIC_VALUE = 0x1626ba7e;

    /// @notice Use this token ID to scope a claim to the collection as a whole.
    uint256 public constant COLLECTION_WIDE = type(uint256).max;

    bytes32 private constant CLAIM_TYPEHASH = keccak256(
        "CreatorClaim(address collection,uint256 tokenId,address creator,bytes32 statementHash,bytes32 contentHash,uint256 nonce,uint64 deadline,uint64 validUntil)"
    );

    struct ClaimAuthorization {
        address collection;
        uint256 tokenId;
        address creator;
        bytes32 statementHash;
        bytes32 contentHash;
        uint256 nonce;
        uint64 deadline;
        uint64 validUntil;
    }

    struct Claim {
        address collection;
        uint256 tokenId;
        address creator;
        bytes32 statementHash;
        bytes32 contentHash;
        uint64 createdAt;
        uint64 validUntil;
        bool revoked;
    }

    mapping(address creator => uint256 nonce) public nonces;
    mapping(bytes32 claimId => Claim claim) private _claims;

    event CreatorClaimed(
        bytes32 indexed claimId,
        address indexed collection,
        uint256 indexed tokenId,
        address creator,
        bytes32 statementHash,
        bytes32 contentHash,
        uint64 validUntil,
        uint256 nonce
    );
    event CreatorClaimRevoked(bytes32 indexed claimId, address indexed creator);

    error ZeroAddress();
    error NotContract();
    error NotERC721();
    error TokenNotFound();
    error EmptyStatement();
    error InvalidNonce(uint256 expected, uint256 provided);
    error SignatureExpired();
    error ClaimExpired();
    error InvalidSignature();
    error ClaimNotFound();
    error NotClaimCreator();
    error AlreadyRevoked();

    constructor() EIP712("PLUCO Creator Attestation", "1") {}

    /// @notice Submit a claim authorized by the creator's EIP-712 signature.
    /// @dev Anyone may relay a signed claim. Claims are keyed by collection, token ID,
    ///      and creator, so competing creator claims remain separately inspectable.
    ///      Token-scoped claims require the token to exist at submission time.
    function attest(ClaimAuthorization calldata authorization, bytes calldata signature)
        external
        returns (bytes32 id)
    {
        if (authorization.collection == address(0) || authorization.creator == address(0)) {
            revert ZeroAddress();
        }
        if (authorization.collection.code.length == 0) revert NotContract();
        if (!_supportsERC721(authorization.collection)) revert NotERC721();
        if (authorization.tokenId != COLLECTION_WIDE && !_tokenExists(authorization.collection, authorization.tokenId)) {
            revert TokenNotFound();
        }
        if (authorization.statementHash == bytes32(0)) revert EmptyStatement();
        if (authorization.nonce != nonces[authorization.creator]) {
            revert InvalidNonce(nonces[authorization.creator], authorization.nonce);
        }
        if (block.timestamp > authorization.deadline) revert SignatureExpired();
        if (authorization.validUntil != 0 && authorization.validUntil <= block.timestamp) {
            revert ClaimExpired();
        }

        bytes32 digest = claimDigest(authorization);
        if (!SignatureChecker.isValidSignatureNow(authorization.creator, digest, signature)) {
            revert InvalidSignature();
        }

        nonces[authorization.creator] = authorization.nonce + 1;
        id = claimId(authorization.collection, authorization.tokenId, authorization.creator);
        _claims[id] = Claim({
            collection: authorization.collection,
            tokenId: authorization.tokenId,
            creator: authorization.creator,
            statementHash: authorization.statementHash,
            contentHash: authorization.contentHash,
            createdAt: uint64(block.timestamp),
            validUntil: authorization.validUntil,
            revoked: false
        });

        emit CreatorClaimed(
            id,
            authorization.collection,
            authorization.tokenId,
            authorization.creator,
            authorization.statementHash,
            authorization.contentHash,
            authorization.validUntil,
            authorization.nonce
        );
    }

    /// @notice Revoke the caller's own claim. No collection controller or admin can do this.
    function revoke(address collection, uint256 tokenId) external {
        bytes32 id = claimId(collection, tokenId, msg.sender);
        Claim storage claim = _claims[id];
        if (claim.createdAt == 0) revert ClaimNotFound();
        if (claim.creator != msg.sender) revert NotClaimCreator();
        if (claim.revoked) revert AlreadyRevoked();
        claim.revoked = true;
        emit CreatorClaimRevoked(id, msg.sender);
    }

    function claimId(address collection, uint256 tokenId, address creator)
        public
        pure
        returns (bytes32)
    {
        return keccak256(abi.encode(collection, tokenId, creator));
    }

    /// @notice Digest helper for wallets preparing a creator authorization.
    function claimDigest(ClaimAuthorization calldata authorization) public view returns (bytes32) {
        return _hashTypedDataV4(
            keccak256(
                abi.encode(
                    CLAIM_TYPEHASH,
                    authorization.collection,
                    authorization.tokenId,
                    authorization.creator,
                    authorization.statementHash,
                    authorization.contentHash,
                    authorization.nonce,
                    authorization.deadline,
                    authorization.validUntil
                )
            )
        );
    }

    function getClaim(address collection, uint256 tokenId, address creator)
        external
        view
        returns (Claim memory)
    {
        return _claims[claimId(collection, tokenId, creator)];
    }

    function isActive(address collection, uint256 tokenId, address creator)
        external
        view
        returns (bool)
    {
        Claim storage claim = _claims[claimId(collection, tokenId, creator)];
        return claim.createdAt != 0
            && !claim.revoked
            && (claim.validUntil == 0 || block.timestamp < claim.validUntil);
    }

    function _supportsERC721(address collection) private view returns (bool) {
        (bool ok, bytes memory result) = collection.staticcall(
            abi.encodeWithSelector(IERC165.supportsInterface.selector, ERC721_INTERFACE_ID)
        );
        if (!ok || result.length != 32) return false;
        uint256 supported;
        assembly {
            supported := mload(add(result, 32))
        }
        return supported == 1;
    }

    function _tokenExists(address collection, uint256 tokenId) private view returns (bool) {
        (bool ok, bytes memory result) = collection.staticcall(
            abi.encodeWithSignature("ownerOf(uint256)", tokenId)
        );
        if (!ok || result.length != 32) return false;
        uint256 ownerWord;
        assembly {
            ownerWord := mload(add(result, 32))
        }
        return ownerWord != 0 && ownerWord >> 160 == 0;
    }
}
