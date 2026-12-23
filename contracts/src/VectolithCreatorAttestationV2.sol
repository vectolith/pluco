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
        "CreatorClaim(address collection,uint256 tokenId,address creator,bytes32 statementHash,bytes32 contentHash,string evidenceURI,uint256 nonce,uint64 deadline,uint64 validUntil)"
    );

    struct ClaimAuthorization {
        address collection;
        uint256 tokenId;
        address creator;
        bytes32 statementHash;
        bytes32 contentHash;
        string evidenceURI;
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
        string evidenceURI;
        uint64 createdAt;
        uint64 validUntil;
        bool revoked;
        bool superseded;
    }

    mapping(address creator => uint256 nonce) public nonces;
    mapping(bytes32 claimId => Claim claim) private _claims;
    mapping(bytes32 claimKey => bytes32 latestId) private _latestClaimIds;
    mapping(bytes32 claimId => mapping(address reporter => bool reported)) public hasReported;

    event CreatorClaimed(
        bytes32 indexed claimId,
        address indexed collection,
        uint256 indexed tokenId,
        address creator,
        bytes32 statementHash,
        bytes32 contentHash,
        uint64 validUntil,
        uint256 nonce,
        string evidenceURI
    );
    event CreatorClaimRevoked(bytes32 indexed claimId, address indexed creator);
    event CreatorClaimSuperseded(bytes32 indexed previousClaimId, bytes32 indexed newClaimId);
    event CreatorClaimReported(bytes32 indexed claimId, address indexed reporter, bytes32 reasonHash, string evidenceURI, uint64 reportedAt);

    error ZeroAddress();
    error NotContract();
    error NotERC721();
    error TokenNotFound();
    error EmptyStatement();
    error InvalidEvidenceURI();
    error InvalidReport();
    error AlreadyReported();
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
        if (!_validEvidenceURI(authorization.evidenceURI)) revert InvalidEvidenceURI();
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
        id = claimId(authorization.collection, authorization.tokenId, authorization.creator, authorization.nonce);
        bytes32 key = keccak256(abi.encode(authorization.collection, authorization.tokenId, authorization.creator));
        bytes32 previousId = _latestClaimIds[key];
        if (previousId != bytes32(0)) {
            _claims[previousId].superseded = true;
            emit CreatorClaimSuperseded(previousId, id);
        }
        _latestClaimIds[key] = id;
        _claims[id] = Claim({
            collection: authorization.collection,
            tokenId: authorization.tokenId,
            creator: authorization.creator,
            statementHash: authorization.statementHash,
            contentHash: authorization.contentHash,
            evidenceURI: authorization.evidenceURI,
            createdAt: uint64(block.timestamp),
            validUntil: authorization.validUntil,
            revoked: false,
            superseded: false
        });

        emit CreatorClaimed(
            id,
            authorization.collection,
            authorization.tokenId,
            authorization.creator,
            authorization.statementHash,
            authorization.contentHash,
            authorization.validUntil,
            authorization.nonce,
            authorization.evidenceURI
        );
    }

    /// @notice Publish a paid-by-reporter, public dispute notice against an existing claim.
    /// @dev A report is an allegation, not a finding. It never changes claim activity.
    function reportClaim(bytes32 id, bytes32 reasonHash, string calldata evidenceURI) external {
        if (_claims[id].createdAt == 0 || reasonHash == bytes32(0) || !_validEvidenceURI(evidenceURI)) {
            revert InvalidReport();
        }
        if (hasReported[id][msg.sender]) revert AlreadyReported();
        hasReported[id][msg.sender] = true;
        emit CreatorClaimReported(id, msg.sender, reasonHash, evidenceURI, uint64(block.timestamp));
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

    /// @notice Returns the latest claim ID for a collection/token/creator tuple.
    function claimId(address collection, uint256 tokenId, address creator)
        public
        view
        returns (bytes32)
    {
        return _latestClaimIds[keccak256(abi.encode(collection, tokenId, creator))];
    }

    /// @notice Returns a unique claim ID for a specific creator nonce/version.
    function claimId(address collection, uint256 tokenId, address creator, uint256 nonce)
        public
        pure
        returns (bytes32)
    {
        return keccak256(abi.encode(collection, tokenId, creator, nonce));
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
                    keccak256(bytes(authorization.evidenceURI)),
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

    function getClaimById(bytes32 id) external view returns (Claim memory) {
        return _claims[id];
    }

    function isActive(address collection, uint256 tokenId, address creator)
        external
        view
        returns (bool)
    {
        return isClaimActive(claimId(collection, tokenId, creator));
    }

    /// @notice Returns the current activity status for one exact versioned claim.
    function isClaimActive(bytes32 id) public view returns (bool) {
        Claim storage claim = _claims[id];
        return claim.createdAt != 0
            && !claim.revoked
            && !claim.superseded
            && (claim.validUntil == 0 || block.timestamp < claim.validUntil);
    }

    function _validEvidenceURI(string calldata uri) private pure returns (bool) {
        bytes memory value = bytes(uri);
        if (value.length > 512) return false;
        bool https = _startsWith(value, bytes("https://"));
        bool ipfs = _startsWith(value, bytes("ipfs://"));
        bool arweave = _startsWith(value, bytes("ar://"));
        if (https) {
            if (value.length <= 8 || value[8] == "/" || value[8] == "?" || value[8] == "#") return false;
        } else if (ipfs) {
            if (value.length <= 7 || value[7] == "/") return false;
        } else if (arweave) {
            if (value.length <= 5 || value[5] == "/") return false;
        } else {
            return false;
        }
        for (uint256 i; i < value.length; ++i) {
            if (uint8(value[i]) <= 0x20 || uint8(value[i]) == 0x7f) return false;
        }
        return true;
    }

    function _startsWith(bytes memory value, bytes memory prefix) private pure returns (bool) {
        if (value.length < prefix.length) return false;
        for (uint256 i; i < prefix.length; ++i) {
            if (value[i] != prefix[i]) return false;
        }
        return true;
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
