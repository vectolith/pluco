// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {PLUCOUSDCMarketplace} from "../src/PLUCOUSDCMarketplace.sol";
import {VectolithRegistryV2} from "../src/VectolithRegistryV2.sol";
import {VectolithOriginals} from "../src/VectolithOriginals.sol";

contract MockBaseUSDC is ERC20 {
    constructor() ERC20("USD Coin", "USDC") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

contract MockEighteenDecimalToken is ERC20 {
    constructor() ERC20("Wrong Token", "WRONG") {}
}

contract PLUCOUSDCMarketplaceTest is Test {
    VectolithRegistryV2 internal registry;
    PLUCOUSDCMarketplace internal market;
    VectolithOriginals internal art;
    MockBaseUSDC internal usdc;

    address internal artist = makeAddr("artist");
    address internal seller = makeAddr("seller");
    address internal buyer = makeAddr("buyer");
    address internal treasury = makeAddr("treasury");
    uint256 internal constant ONE_USDC = 1_000_000;
    uint96 internal constant FEE_BPS = 250;

    function setUp() public {
        registry = new VectolithRegistryV2(address(this));
        usdc = new MockBaseUSDC();
        art = new VectolithOriginals("PLUCO Originals", "PLUCO", 10, 0, 0, artist, artist, treasury, 0);
        market = new PLUCOUSDCMarketplace(address(this), address(registry), treasury, FEE_BPS, address(usdc));

        vm.prank(artist);
        art.ownerMint(seller, "ipfs://piece-1");
        vm.prank(artist);
        registry.register(address(art), "PLUCO Originals", "Digital Art", "");

        usdc.mint(buyer, 10 * ONE_USDC);
        vm.prank(buyer);
        usdc.approve(address(market), type(uint256).max);
        vm.prank(seller);
        art.setApprovalForAll(address(market), true);
    }

    function _list(uint256 price) internal returns (uint256) {
        vm.prank(seller);
        return market.list(address(art), 1, price);
    }

    function test_BuySettlesInSixDecimalUSDCAndConservesSalePrice() public {
        uint256 listingId = _list(ONE_USDC);
        vm.prank(buyer);
        market.buy(listingId);

        uint256 fee = ONE_USDC * FEE_BPS / 10_000;
        uint256 royalty = ONE_USDC * 750 / 10_000;
        uint256 sellerProceeds = ONE_USDC - fee - royalty;
        assertEq(art.ownerOf(1), buyer);
        assertEq(market.credits(treasury), fee);
        assertEq(market.credits(artist), royalty);
        assertEq(market.credits(seller), sellerProceeds);
        assertEq(market.credits(treasury) + market.credits(artist) + market.credits(seller), ONE_USDC);
        assertEq(usdc.balanceOf(address(market)), ONE_USDC);
    }

    function test_OfferEscrowAndAcceptanceUseUSDC() public {
        uint64 expiry = uint64(block.timestamp + 1 days);
        vm.prank(buyer);
        uint256 offerId = market.makeOffer(address(art), 1, ONE_USDC, expiry);
        assertEq(usdc.balanceOf(address(market)), ONE_USDC);

        vm.prank(seller);
        market.acceptOffer(offerId);
        assertEq(art.ownerOf(1), buyer);
        assertEq(market.credits(treasury) + market.credits(artist) + market.credits(seller), ONE_USDC);
    }

    function test_CancelledOfferBecomesWithdrawableUSDCRefund() public {
        vm.prank(buyer);
        uint256 offerId = market.makeOffer(address(art), 1, ONE_USDC, uint64(block.timestamp + 1 days));
        vm.prank(buyer);
        market.cancelOffer(offerId);
        assertEq(market.credits(buyer), ONE_USDC);

        uint256 beforeBalance = usdc.balanceOf(buyer);
        vm.prank(buyer);
        market.withdraw();
        assertEq(usdc.balanceOf(buyer), beforeBalance + ONE_USDC);
        assertEq(market.credits(buyer), 0);
    }

    function test_SellerWithdrawsUSDCProceeds() public {
        uint256 listingId = _list(ONE_USDC);
        vm.prank(buyer);
        market.buy(listingId);
        uint256 proceeds = market.credits(seller);
        uint256 beforeBalance = usdc.balanceOf(seller);
        vm.prank(seller);
        market.withdraw();
        assertEq(usdc.balanceOf(seller), beforeBalance + proceeds);
        assertEq(market.credits(seller), 0);
    }

    function test_BuyWithoutUSDCAllowanceRevertsAndListingStaysActive() public {
        uint256 listingId = _list(ONE_USDC);
        vm.prank(buyer);
        usdc.approve(address(market), 0);
        vm.prank(buyer);
        vm.expectRevert();
        market.buy(listingId);
        (,,,, bool active) = market.listings(listingId);
        assertTrue(active);
        assertEq(art.ownerOf(1), seller);
    }

    function test_RejectsZeroNonContractAndWrongDecimalPaymentTokens() public {
        vm.expectRevert(PLUCOUSDCMarketplace.ZeroAddress.selector);
        new PLUCOUSDCMarketplace(address(this), address(registry), treasury, FEE_BPS, address(0));
        vm.expectRevert(PLUCOUSDCMarketplace.InvalidPaymentToken.selector);
        new PLUCOUSDCMarketplace(address(this), address(registry), treasury, FEE_BPS, address(0x1234));
        MockEighteenDecimalToken wrongDecimals = new MockEighteenDecimalToken();
        vm.expectRevert(PLUCOUSDCMarketplace.InvalidPaymentToken.selector);
        new PLUCOUSDCMarketplace(address(this), address(registry), treasury, FEE_BPS, address(wrongDecimals));
    }
}
