// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {VectolithRegistryV2} from "../src/VectolithRegistryV2.sol";
import {VectolithOfferBook} from "../src/VectolithOfferBook.sol";
import {VectolithOriginals} from "../src/VectolithOriginals.sol";

contract VectolithOfferBookTest is Test {
    VectolithRegistryV2 internal registry;
    VectolithOfferBook internal book;
    VectolithOriginals internal art;
    address internal artist = makeAddr("artist");
    address internal seller = makeAddr("seller");
    address internal bidder = makeAddr("bidder");
    address internal treasury = makeAddr("treasury");
    uint256 internal constant OFFER = 1 ether;

    function setUp() public {
        registry = new VectolithRegistryV2(address(this));
        book = new VectolithOfferBook(registry, treasury, 250);
        art = new VectolithOriginals("PLUCO Originals", "PLUCO", 10, 0, 0, artist, artist, treasury, 0);
        vm.prank(artist);
        art.ownerMint(seller, "ipfs://art");
        vm.prank(artist);
        registry.register(address(art), "PLUCO Originals", "Digital Art", "");
        vm.deal(bidder, 10 ether);
        vm.prank(seller);
        art.setApprovalForAll(address(book), true);
    }

    function _offer() internal returns (uint256 id) {
        vm.prank(bidder);
        id = book.makeOffer{value: OFFER}(address(art), 1, uint64(block.timestamp + 1 days));
    }

    function test_OfferEscrowsFundsAndAcceptanceConservesSaleValue() public {
        uint256 id = _offer();
        vm.prank(seller);
        book.acceptOffer(id);
        assertEq(art.ownerOf(1), bidder);
        uint256 fee = OFFER * 250 / 10_000;
        uint256 royalty = OFFER * 750 / 10_000;
        assertEq(book.credits(treasury), fee);
        assertEq(book.credits(artist), royalty);
        assertEq(book.credits(seller), OFFER - fee - royalty);
        assertEq(book.credits(treasury) + book.credits(artist) + book.credits(seller), OFFER);
        (,,,,,bool active) = book.offers(id);
        assertFalse(active);
    }

    function test_BidderCanCancelAndWithdrawEscrow() public {
        uint256 id = _offer();
        vm.prank(bidder);
        book.cancelOffer(id);
        assertEq(book.credits(bidder), OFFER);
        vm.prank(bidder);
        book.withdraw();
        assertEq(book.credits(bidder), 0);
    }

    function test_AnyoneCanExpireAndRefundAnOffer() public {
        uint256 id = _offer();
        vm.warp(block.timestamp + 1 days + 1);
        book.expireOffer(id);
        assertEq(book.credits(bidder), OFFER);
    }

    function test_OnlyCurrentOwnerCanAccept() public {
        uint256 id = _offer();
        vm.prank(bidder);
        vm.expectRevert(VectolithOfferBook.NotTokenOwner.selector);
        book.acceptOffer(id);
    }

    function test_OfferCannotBeAcceptedAfterExpiry() public {
        uint256 id = _offer();
        vm.warp(block.timestamp + 1 days + 1);
        vm.prank(seller);
        vm.expectRevert(VectolithOfferBook.Expired.selector);
        book.acceptOffer(id);
    }

    function test_InactiveCollectionCannotSettleOffer() public {
        uint256 id = _offer();
        registry.forceDelist(address(art));
        vm.prank(seller);
        vm.expectRevert(VectolithOfferBook.NotRegistered.selector);
        book.acceptOffer(id);
    }

    function test_NonBidderCannotCancelOffer() public {
        uint256 id = _offer();
        vm.prank(seller);
        vm.expectRevert(VectolithOfferBook.NotBidder.selector);
        book.cancelOffer(id);
    }
}
