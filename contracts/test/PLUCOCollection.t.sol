// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC2981} from "@openzeppelin/contracts/interfaces/IERC2981.sol";
import {VectolithRegistry} from "../src/VectolithRegistry.sol";
import {PLUCOCollection} from "../src/PLUCOCollection.sol";
import {PLUCOCollectionFactory} from "../src/PLUCOCollectionFactory.sol";

contract PLUCOCollectionTest is Test {
    PLUCOCollectionFactory internal factory;
    PLUCOCollection internal collection;
    VectolithRegistry internal registry;

    address internal creator = makeAddr("creator");
    address internal buyer = makeAddr("buyer");

    function setUp() public {
        factory = new PLUCOCollectionFactory();
        registry = new VectolithRegistry(address(this));

        vm.prank(creator);
        collection = PLUCOCollection(factory.create("Creator One", "ONE", 750, "ipfs://piece-1"));
    }

    function test_CreatedCollectionBelongsToCreator() public {
        assertEq(collection.owner(), creator);
        assertEq(collection.name(), "Creator One");
        assertEq(collection.symbol(), "ONE");
        assertEq(collection.totalSupply(), 1);
        assertEq(collection.ownerOf(1), creator);
        assertEq(collection.tokenURI(1), "ipfs://piece-1");
        assertEq(factory.collectionCount(), 1);
        assertEq(factory.collectionsByCreator(creator)[0], address(collection));
    }

    function test_CreatorMintsTokenWithURI() public {
        vm.prank(creator);
        uint256 tokenId = collection.mint("ipfs://piece-2");

        assertEq(tokenId, 2);
        assertEq(collection.ownerOf(2), creator);
        assertEq(collection.tokenURI(2), "ipfs://piece-2");
        assertEq(collection.totalSupply(), 2);
    }

    function test_OnlyCreatorCanMint() public {
        vm.prank(buyer);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, buyer));
        collection.mint("ipfs://piece-2");
    }

    function test_CapIsTwoHundred() public {
        vm.startPrank(creator);
        for (uint256 i = 2; i <= 200; i++) {
            collection.mint(string.concat("ipfs://piece-", vm.toString(i)));
        }
        assertEq(collection.totalSupply(), 200);
        vm.expectRevert(PLUCOCollection.SupplyCapReached.selector);
        collection.mint("ipfs://piece-201");
        vm.stopPrank();
    }

    function test_RejectsEmptyURI() public {
        vm.prank(creator);
        vm.expectRevert(PLUCOCollection.EmptyTokenURI.selector);
        collection.mint("");
    }

    function test_RequiresFirstTokenURI() public {
        vm.prank(creator);
        vm.expectRevert(PLUCOCollection.EmptyTokenURI.selector);
        factory.create("No Art", "NONE", 750, "");
    }

    function test_RoyaltyDefaultsToCreator() public {
        (address receiver, uint256 royalty) = IERC2981(address(collection)).royaltyInfo(1, 1 ether);
        assertEq(receiver, creator);
        assertEq(royalty, 0.075 ether);
    }

    function test_RejectsRoyaltyAboveCap() public {
        vm.prank(creator);
        vm.expectRevert(PLUCOCollection.RoyaltyTooHigh.selector);
        factory.create("Too High", "HIGH", 2001, "ipfs://piece-1");
    }

    function test_CreatorRegistersCollectionAndIsArtist() public {
        vm.prank(creator);
        registry.register(address(collection), "Creator One", "art", "ipfs://collection");
        assertEq(registry.artistOf(address(collection)), creator);
        assertTrue(registry.isActive(address(collection)));
    }

    function test_SupportsERC721AndRoyaltyInterfaces() public {
        assertTrue(collection.supportsInterface(0x80ac58cd));
        assertTrue(collection.supportsInterface(0x2a55205a));
    }
}
