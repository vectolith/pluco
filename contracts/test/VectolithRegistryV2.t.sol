// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {VectolithRegistryV2} from "../src/VectolithRegistryV2.sol";

contract RegistryV2OwnableCollection {
    address public owner;
    constructor(address owner_) { owner = owner_; }
    function transferOwnership(address nextOwner) external {
        require(msg.sender == owner, "not owner");
        owner = nextOwner;
    }
    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 || id == 0x80ac58cd || id == 0x5b5e139f;
    }
}

contract RegistryV2OwnerlessCollection {
    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 || id == 0x80ac58cd || id == 0x5b5e139f;
    }
}

contract RegistryV2MalformedOwnerCollection {
    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 || id == 0x80ac58cd || id == 0x5b5e139f;
    }
    fallback() external {
        assembly { mstore(0, 1) return(0, 1) }
    }
}

contract RegistryV2WrongInterfaceCollection {
    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 || id == 0x80ac58cd;
    }
    function owner() external view returns (address) { return msg.sender; }
}

contract VectolithRegistryV2Test is Test {
    VectolithRegistryV2 internal registry;
    address internal controller = makeAddr("controller");
    address internal stranger = makeAddr("stranger");
    RegistryV2OwnableCollection internal collection;

    function setUp() public {
        registry = new VectolithRegistryV2(address(this));
        collection = new RegistryV2OwnableCollection(controller);
    }

    function _register() internal {
        vm.prank(controller);
        registry.register(address(collection), "Verified collection", "Digital Art", "ipfs://collection");
    }

    function test_RegistrationRequiresCurrentCollectionController() public {
        vm.prank(stranger);
        vm.expectRevert(VectolithRegistryV2.CollectionControllerOnly.selector);
        registry.register(address(collection), "Collection", "Art", "");
    }

    function test_RegistrationRecordsControllerAndMetadata() public {
        _register();
        VectolithRegistryV2.Collection memory item = registry.get(address(collection));
        assertEq(item.collection, address(collection));
        assertEq(item.controller, controller);
        assertEq(item.name, "Verified collection");
        assertEq(item.metadataURI, "ipfs://collection");
        assertTrue(item.active);
        assertEq(registry.controllerOf(address(collection)), controller);
        assertTrue(registry.isRegistered(address(collection)));
        assertTrue(registry.isActive(address(collection)));
    }

    function test_RejectsOwnerlessCollectionInsteadOfInventingControllerAttribution() public {
        RegistryV2OwnerlessCollection ownerless = new RegistryV2OwnerlessCollection();
        vm.prank(stranger);
        vm.expectRevert(VectolithRegistryV2.InvalidOwnershipResponse.selector);
        registry.register(address(ownerless), "Community", "Art", "");
    }

    function test_RejectsMalformedOwnerResponse() public {
        RegistryV2MalformedOwnerCollection malformed = new RegistryV2MalformedOwnerCollection();
        vm.prank(stranger);
        vm.expectRevert(VectolithRegistryV2.InvalidOwnershipResponse.selector);
        registry.register(address(malformed), "Malformed", "Art", "");
    }

    function test_RejectsCollectionWithoutMetadataInterface() public {
        RegistryV2WrongInterfaceCollection wrong = new RegistryV2WrongInterfaceCollection();
        vm.prank(address(wrong));
        vm.expectRevert(VectolithRegistryV2.NotERC721Metadata.selector);
        registry.register(address(wrong), "No metadata", "Art", "");
    }

    function test_RejectsEOAAndZeroAddress() public {
        vm.prank(controller);
        vm.expectRevert(VectolithRegistryV2.NotContract.selector);
        registry.register(controller, "EOA", "Art", "");
        vm.prank(controller);
        vm.expectRevert(VectolithRegistryV2.ZeroAddress.selector);
        registry.register(address(0), "Zero", "Art", "");
    }

    function test_OnlyRecordedControllerCanUpdateMetadataOrStatus() public {
        _register();
        vm.prank(stranger);
        vm.expectRevert(VectolithRegistryV2.CollectionControllerOnly.selector);
        registry.setMetadataURI(address(collection), "ipfs://attacker");
        vm.prank(stranger);
        vm.expectRevert(VectolithRegistryV2.CollectionControllerOnly.selector);
        registry.setActive(address(collection), false);
        vm.prank(controller);
        registry.setMetadataURI(address(collection), "ipfs://updated");
        assertEq(registry.get(address(collection)).metadataURI, "ipfs://updated");
    }

    function test_PreviousControllerLosesRegistryPrivilegesImmediatelyAfterOwnershipTransfer() public {
        _register();
        address nextController = makeAddr("nextController");
        vm.prank(controller);
        collection.transferOwnership(nextController);

        vm.prank(controller);
        vm.expectRevert(VectolithRegistryV2.CollectionControllerOnly.selector);
        registry.setMetadataURI(address(collection), "ipfs://stale-owner");

        vm.prank(controller);
        vm.expectRevert(VectolithRegistryV2.CollectionControllerOnly.selector);
        registry.setActive(address(collection), false);

        vm.prank(nextController);
        registry.setMetadataURI(address(collection), "ipfs://new-owner");
        assertEq(registry.get(address(collection)).metadataURI, "ipfs://new-owner");
        assertEq(registry.controllerOf(address(collection)), controller);

        vm.prank(nextController);
        assertEq(registry.syncController(address(collection)), nextController);
        assertEq(registry.controllerOf(address(collection)), nextController);
        assertEq(registry.collectionsByController(nextController).length, 1);
        assertEq(registry.collectionsByController(controller).length, 0);
    }

    function test_CurrentControllerCanChangeStatusBeforeControllerSnapshotSync() public {
        _register();
        address nextController = makeAddr("nextController");
        vm.prank(controller);
        collection.transferOwnership(nextController);

        vm.prank(nextController);
        registry.setActive(address(collection), false);
        assertFalse(registry.isActive(address(collection)));
    }

    function test_RegistryOwnerCanForceDelistButCannotRewriteController() public {
        _register();
        registry.forceDelist(address(collection));
        assertFalse(registry.isActive(address(collection)));
        assertEq(registry.controllerOf(address(collection)), controller);
    }

    function test_DuplicateRegistrationReverts() public {
        _register();
        vm.prank(controller);
        vm.expectRevert(abi.encodeWithSelector(
            VectolithRegistryV2.AlreadyRegistered.selector, address(collection)
        ));
        registry.register(address(collection), "Again", "Art", "");
    }

    function test_PageIsNewestFirstAndOverflowSafe() public {
        _register();
        RegistryV2OwnableCollection second = new RegistryV2OwnableCollection(controller);
        vm.prank(controller);
        registry.register(address(second), "Second", "Art", "");
        VectolithRegistryV2.Collection[] memory items = registry.page(0, type(uint256).max);
        assertEq(items.length, 2);
        assertEq(items[0].collection, address(second));
        assertEq(items[1].collection, address(collection));
        assertEq(registry.page(type(uint256).max, 10).length, 0);
    }
}
