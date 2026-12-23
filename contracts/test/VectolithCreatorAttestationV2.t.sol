// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {VectolithCreatorAttestationV2} from "../src/VectolithCreatorAttestationV2.sol";

contract CreatorAttestationMockERC721 {
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x01ffc9a7 || interfaceId == 0x80ac58cd;
    }

    function ownerOf(uint256 tokenId) external pure returns (address) {
        require(tokenId == 7, "nonexistent token");
        return address(0xBEEF);
    }
}

contract CreatorAttestationNotERC721 {
    function supportsInterface(bytes4) external pure returns (bool) {
        return false;
    }
}

contract CreatorAttestation1271Wallet {
    address public immutable signer;

    constructor(address signer_) {
        signer = signer_;
    }

    function isValidSignature(bytes32 digest, bytes calldata signature) external view returns (bytes4) {
        if (ECDSA.recover(digest, signature) == signer) return 0x1626ba7e;
        return 0xffffffff;
    }
}

contract VectolithCreatorAttestationV2Test is Test {
    VectolithCreatorAttestationV2 internal attestation;
    CreatorAttestationMockERC721 internal collection;
    uint256 internal creatorKey = 0xA11CE;
    uint256 internal otherCreatorKey = 0xB0B;
    address internal creator;
    address internal otherCreator;
    address internal relayer = makeAddr("relayer");
    bytes32 internal statement = keccak256("I created this artwork");
    bytes32 internal content = keccak256("ipfs://content-digest");

    function setUp() public {
        attestation = new VectolithCreatorAttestationV2();
        collection = new CreatorAttestationMockERC721();
        creator = vm.addr(creatorKey);
        otherCreator = vm.addr(otherCreatorKey);
    }

    function _authorization(address signer, uint256 nonce, uint64 validUntil)
        internal
        view
        returns (VectolithCreatorAttestationV2.ClaimAuthorization memory auth)
    {
        auth = VectolithCreatorAttestationV2.ClaimAuthorization({
            collection: address(collection),
            tokenId: 7,
            creator: signer,
            statementHash: statement,
            contentHash: content,
            evidenceURI: "https://evidence.example/creator-claim.json",
            nonce: nonce,
            deadline: uint64(block.timestamp + 1 days),
            validUntil: validUntil
        });
    }

    function _sign(
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth,
        uint256 privateKey
    ) internal view returns (bytes memory signature) {
        bytes32 digest = attestation.claimDigest(auth);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(privateKey, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_ValidCreatorClaimCanBeRelayedAndStoresEvidence() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        bytes32 id;
        vm.prank(relayer);
        id = attestation.attest(auth, _sign(auth, creatorKey));

        VectolithCreatorAttestationV2.Claim memory stored =
            attestation.getClaim(address(collection), 7, creator);
        assertEq(id, attestation.claimId(address(collection), 7, creator));
        assertEq(stored.creator, creator);
        assertEq(stored.statementHash, statement);
        assertEq(stored.contentHash, content);
        assertEq(stored.evidenceURI, "https://evidence.example/creator-claim.json");
        VectolithCreatorAttestationV2.Claim memory byId = attestation.getClaimById(id);
        assertEq(byId.collection, address(collection));
        assertEq(byId.tokenId, 7);
        assertEq(byId.creator, creator);
        assertEq(byId.evidenceURI, stored.evidenceURI);
        assertEq(stored.validUntil, 0);
        assertFalse(stored.revoked);
        assertTrue(attestation.isActive(address(collection), 7, creator));
        assertEq(attestation.nonces(creator), 1);
    }

    function test_ContractCreatorWalletCanAuthorizeViaERC1271() public {
        CreatorAttestation1271Wallet wallet = new CreatorAttestation1271Wallet(creator);
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(address(wallet), 0, 0);
        attestation.attest(auth, _sign(auth, creatorKey));
        assertTrue(attestation.isActive(address(collection), 7, address(wallet)));
    }

    function test_CollectionWideClaimDoesNotRequireTokenIdToExist() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.tokenId = attestation.COLLECTION_WIDE();
        attestation.attest(auth, _sign(auth, creatorKey));
        assertTrue(attestation.isActive(address(collection), attestation.COLLECTION_WIDE(), creator));
    }

    function test_RejectsTokenScopedClaimForNonexistentToken() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.tokenId = 8;
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.TokenNotFound.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsSignatureFromDifferentWallet() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        bytes memory signature = _sign(auth, otherCreatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidSignature.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsReplayedNonce() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        bytes memory signature = _sign(auth, creatorKey);
        attestation.attest(auth, signature);
        vm.expectRevert(abi.encodeWithSelector(
            VectolithCreatorAttestationV2.InvalidNonce.selector, 1, 0
        ));
        attestation.attest(auth, signature);
    }

    function test_RejectsExpiredAuthorization() public {
        vm.warp(1_000);
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.deadline = 999;
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.SignatureExpired.selector);
        attestation.attest(auth, signature);
    }

    function test_ExpiredClaimIsNotActive() public {
        vm.warp(1_000);
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 1_100);
        attestation.attest(auth, _sign(auth, creatorKey));
        assertTrue(attestation.isActive(address(collection), 7, creator));
        vm.warp(1_100);
        assertFalse(attestation.isActive(address(collection), 7, creator));
    }

    function test_RejectsAlreadyExpiredClaimAtSubmission() public {
        vm.warp(1_000);
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 999);
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.ClaimExpired.selector);
        attestation.attest(auth, signature);
    }

    function test_CreatorCanRevokeOwnClaim() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        attestation.attest(auth, _sign(auth, creatorKey));
        vm.prank(creator);
        attestation.revoke(address(collection), 7);
        assertFalse(attestation.isActive(address(collection), 7, creator));
        assertTrue(attestation.getClaim(address(collection), 7, creator).revoked);
    }

    function test_AnotherWalletCannotRevokeCreatorClaim() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        attestation.attest(auth, _sign(auth, creatorKey));
        vm.prank(relayer);
        vm.expectRevert(VectolithCreatorAttestationV2.ClaimNotFound.selector);
        attestation.revoke(address(collection), 7);
    }

    function test_ReattestationCreatesNewVersionAndPreservesPreviousClaim() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory first =
            _authorization(creator, 0, 0);
        bytes32 firstId = attestation.attest(first, _sign(first, creatorKey));
        VectolithCreatorAttestationV2.ClaimAuthorization memory second =
            _authorization(creator, 0, 0);
        second.nonce = 1;
        second.statementHash = keccak256("updated authorship statement");
        bytes32 secondId = attestation.attest(second, _sign(second, creatorKey));

        assertTrue(firstId != secondId);
        assertEq(attestation.claimId(address(collection), 7, creator), secondId);
        assertFalse(attestation.getClaimById(firstId).revoked);
        assertTrue(attestation.getClaimById(firstId).superseded);
        assertFalse(attestation.isClaimActive(firstId));
        assertTrue(attestation.isClaimActive(secondId));
        assertEq(attestation.getClaimById(firstId).statementHash, statement);
        assertEq(attestation.getClaimById(secondId).statementHash, second.statementHash);
        assertTrue(attestation.isActive(address(collection), 7, creator));
    }

    function test_CompetingCreatorClaimsRemainDistinct() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory first =
            _authorization(creator, 0, 0);
        VectolithCreatorAttestationV2.ClaimAuthorization memory second =
            _authorization(otherCreator, 0, 0);
        attestation.attest(first, _sign(first, creatorKey));
        attestation.attest(second, _sign(second, otherCreatorKey));
        assertTrue(attestation.isActive(address(collection), 7, creator));
        assertTrue(attestation.isActive(address(collection), 7, otherCreator));
        assertTrue(
            attestation.claimId(address(collection), 7, creator)
                != attestation.claimId(address(collection), 7, otherCreator)
        );
    }

    function test_SignatureIsBoundToChainId() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        bytes memory signature = _sign(auth, creatorKey);
        vm.chainId(84532);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidSignature.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsNonERC721Collection() public {
        CreatorAttestationNotERC721 wrong = new CreatorAttestationNotERC721();
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.collection = address(wrong);
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.NotERC721.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsZeroCreator() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(address(0), 0, 0);
        vm.expectRevert(VectolithCreatorAttestationV2.ZeroAddress.selector);
        attestation.attest(auth, bytes(""));
    }

    function test_EvidenceURIIsBoundToCreatorSignature() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth = _authorization(creator, 0, 0);
        bytes memory signature = _sign(auth, creatorKey);
        auth.evidenceURI = "ipfs://bafybeigdyrzt";
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidSignature.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsSchemeOnlyEvidenceURIs() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.evidenceURI = "https://";
        bytes memory httpsSignature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidEvidenceURI.selector);
        attestation.attest(auth, httpsSignature);

        auth.evidenceURI = "ipfs://";
        bytes memory ipfsSignature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidEvidenceURI.selector);
        attestation.attest(auth, ipfsSignature);

        auth.evidenceURI = "ar://";
        bytes memory arweaveSignature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidEvidenceURI.selector);
        attestation.attest(auth, arweaveSignature);
    }

    function test_RejectsUnsupportedEvidenceURI() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth = _authorization(creator, 0, 0);
        auth.evidenceURI = "javascript:alert(1)";
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidEvidenceURI.selector);
        attestation.attest(auth, signature);
    }

    function test_RejectsEvidenceURIWithWhitespace() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth = _authorization(creator, 0, 0);
        auth.evidenceURI = "https://example.com/private evidence.json";
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.InvalidEvidenceURI.selector);
        attestation.attest(auth, signature);
    }

    function test_ReportIsRecordedButDoesNotDeactivateClaim() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth = _authorization(creator, 0, 0);
        bytes32 id = attestation.attest(auth, _sign(auth, creatorKey));
        vm.prank(relayer);
        attestation.reportClaim(id, keccak256("possible impersonation"), "https://evidence.example/report.json");
        assertTrue(attestation.hasReported(id, relayer));
        assertTrue(attestation.isActive(address(collection), 7, creator));
    }

    function test_ReporterCannotSubmitDuplicateReportForClaim() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth = _authorization(creator, 0, 0);
        bytes32 id = attestation.attest(auth, _sign(auth, creatorKey));
        vm.startPrank(relayer);
        attestation.reportClaim(id, keccak256("possible impersonation"), "https://evidence.example/report.json");
        vm.expectRevert(VectolithCreatorAttestationV2.AlreadyReported.selector);
        attestation.reportClaim(id, keccak256("second report"), "https://evidence.example/second.json");
        vm.stopPrank();
    }

    function test_RejectsEmptyStatementHash() public {
        VectolithCreatorAttestationV2.ClaimAuthorization memory auth =
            _authorization(creator, 0, 0);
        auth.statementHash = bytes32(0);
        bytes memory signature = _sign(auth, creatorKey);
        vm.expectRevert(VectolithCreatorAttestationV2.EmptyStatement.selector);
        attestation.attest(auth, signature);
    }
}
