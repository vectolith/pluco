// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {VectolithRegistryV2} from "../src/VectolithRegistryV2.sol";
import {VectolithRegistry} from "../src/VectolithRegistry.sol";
import {PLUCOMarketplace} from "../src/PLUCOMarketplace.sol";
import {VectolithOriginals} from "../src/VectolithOriginals.sol";

contract VectolithMarketplaceOffersTest is Test {
    VectolithRegistryV2 internal registry;
    PLUCOMarketplace internal market;
    VectolithOriginals internal art;
    address internal artist = makeAddr("artist");
    address internal seller = makeAddr("seller");
    address internal bidder = makeAddr("bidder");
    address internal treasury = makeAddr("treasury");
    uint256 internal constant OFFER = 1 ether;

    function setUp() public {
        registry = new VectolithRegistryV2(address(this));
        market = new PLUCOMarketplace(address(this), address(registry), treasury, 250);
        art = new VectolithOriginals("PLUCO Originals", "PLUCO", 10, 0, 0, artist, artist, treasury, 0);
        vm.prank(artist);
        art.ownerMint(seller, "ipfs://art");
        vm.prank(artist);
        registry.register(address(art), "PLUCO Originals", "Digital Art", "");
        vm.deal(bidder, 10 ether);
        vm.prank(seller);
        art.setApprovalForAll(address(market), true);
    }

    function _offer() internal returns (uint256 id) {
        vm.prank(bidder);
        id = market.makeOffer{value: OFFER}(address(art), 1, uint64(block.timestamp + 1 days));
    }

    function test_AcceptedOfferTransfersNFTAndConservesEscrow() public {
        uint256 id = _offer();
        vm.prank(seller);
        market.acceptOffer(id);
        assertEq(art.ownerOf(1), bidder);
        uint256 fee = OFFER * 250 / 10_000;
        uint256 royalty = OFFER * 750 / 10_000;
        assertEq(market.credits(treasury), fee);
        assertEq(market.credits(artist), royalty);
        assertEq(market.credits(seller), OFFER - fee - royalty);
        assertEq(market.credits(treasury) + market.credits(artist) + market.credits(seller), OFFER);
        (,,,,,bool active) = market.offers(id);
        assertFalse(active);
    }

    function test_BidderCanCancelAndWithdraw() public {
        uint256 id = _offer();
        vm.prank(bidder);
        market.cancelOffer(id);
        assertEq(market.credits(bidder), OFFER);
        vm.prank(bidder);
        market.withdraw();
        assertEq(market.credits(bidder), 0);
    }

    function test_AnyoneCanExpireAndRefundOffer() public {
        uint256 id = _offer();
        vm.warp(block.timestamp + 1 days + 1);
        market.expireOffer(id);
        assertEq(market.credits(bidder), OFFER);
    }

    function test_OnlyCurrentOwnerCanAccept() public {
        uint256 id = _offer();
        vm.prank(bidder);
        vm.expectRevert(PLUCOMarketplace.NotOwnerOfToken.selector);
        market.acceptOffer(id);
    }

    function test_OfferCannotSettleAfterCollectionDelisted() public {
        uint256 id = _offer();
        vm.prank(artist);
        registry.setActive(address(art), false);
        vm.prank(seller);
        vm.expectRevert(PLUCOMarketplace.NotRegistered.selector);
        market.acceptOffer(id);
    }

    function test_OfferEnumerationIsPaginated() public {
        uint256 first = _offer();
        vm.prank(bidder);
        uint256 second = market.makeOffer{value: OFFER}(address(art), 1, uint64(block.timestamp + 2 days));
        uint256[] memory page = market.getOffers(address(art), 1, 1, 1);
        assertEq(page.length, 1);
        assertEq(page[0], second);
        assertTrue(first < second);
    }

    function test_BidderCannotAcceptTheirOwnOfferAfterAcquiringTheNFT() public {
        uint256 id = _offer();
        vm.prank(seller);
        art.transferFrom(seller, bidder, 1);
        vm.prank(bidder);
        vm.expectRevert(PLUCOMarketplace.BidderCannotAccept.selector);
        market.acceptOffer(id);
        (,,,,,bool active) = market.offers(id);
        assertTrue(active);
        assertEq(market.credits(bidder), 0);
    }

    function testFuzz_OfferFeeAndRoyaltyCreditsConserveEscrow(
        uint96 rawAmount,
        uint16 rawFeeBps,
        uint96 rawRoyaltyBps
    ) public {
        uint256 amount = bound(uint256(rawAmount), 1, 10 ether);
        uint96 feeBps = uint96(bound(uint256(rawFeeBps), 0, 500));
        uint96 royaltyBps = uint96(bound(uint256(rawRoyaltyBps), 0, 10_000));
        market.setFee(feeBps);
        vm.prank(artist);
        art.setDefaultRoyalty(artist, royaltyBps);
        vm.deal(bidder, amount);
        vm.prank(bidder);
        uint256 id = market.makeOffer{value: amount}(
            address(art), 1, uint64(block.timestamp + 1 days)
        );
        vm.prank(seller);
        market.acceptOffer(id);

        uint256 fee = amount * feeBps / 10_000;
        uint256 royalty = amount * royaltyBps / 10_000;
        if (royalty > amount - fee) royalty = amount - fee;
        uint256 sellerAmount = amount - fee - royalty;
        assertEq(market.credits(treasury), fee);
        assertEq(market.credits(artist), royalty);
        assertEq(market.credits(seller), sellerAmount);
        assertEq(
            market.credits(treasury) + market.credits(artist) + market.credits(seller),
            amount
        );
        assertEq(address(market).balance, amount);
    }

    function test_OfferPaginationRejectsUnboundedPageSize() public {
        _offer();
        vm.expectRevert(PLUCOMarketplace.OfferPageTooLarge.selector);
        market.getOffers(address(art), 1, 0, 101);
    }

    function test_EmergencyPauseBlocksNewOffersButKeepsRefundsAvailable() public {
        uint256 id = _offer();
        market.pause();
        vm.prank(bidder);
        vm.expectRevert();
        market.makeOffer{value: OFFER}(address(art), 1, uint64(block.timestamp + 1 days));
        vm.prank(bidder);
        market.cancelOffer(id);
        assertEq(market.credits(bidder), OFFER);
        vm.prank(bidder);
        market.withdraw();
        assertEq(market.credits(bidder), 0);
        market.unpause();
    }

    function test_EmergencyPauseBlocksSettlementButNotSellerCancellation() public {
        vm.prank(seller);
        uint256 listingId = market.list(address(art), 1, OFFER);
        market.pause();
        vm.deal(bidder, OFFER);
        vm.prank(bidder);
        vm.expectRevert();
        market.buy{value: OFFER}(listingId);
        vm.prank(seller);
        market.cancel(listingId);
        assertEq(art.ownerOf(1), seller);
        market.unpause();
    }

    function test_UnifiedMarketplaceReusesExistingRegistryWithoutReregistration() public {
        VectolithRegistry existingRegistry = new VectolithRegistry(address(this));
        VectolithOriginals existingArt = new VectolithOriginals(
            "Existing PLUCO Collection", "OLD", 10, 0, 0, artist, artist, treasury, 0
        );
        vm.prank(artist);
        existingArt.ownerMint(seller, "ipfs://existing");
        vm.prank(artist);
        existingRegistry.register(address(existingArt), "Existing PLUCO Collection", "Art", "");
        PLUCOMarketplace unified = new PLUCOMarketplace(
            address(this), address(existingRegistry), treasury, 250
        );
        vm.prank(seller);
        existingArt.setApprovalForAll(address(unified), true);
        vm.prank(seller);
        uint256 listingId = unified.list(address(existingArt), 1, OFFER);
        vm.deal(bidder, OFFER);
        vm.prank(bidder);
        unified.buy{value: OFFER}(listingId);
        assertEq(existingArt.ownerOf(1), bidder);
    }
}
