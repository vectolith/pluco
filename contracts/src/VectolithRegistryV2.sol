// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @dev Minimal ownership interface used for collection-controller verification.
interface ICollectionOwner {
    function owner() external view returns (address);
}

/// @title VectolithRegistryV2
/// @notice Consumer-facing collection directory with explicit controller attribution.
/// @dev V1 remains deployed and unchanged. V2 rejects ownerless collections because
///      an arbitrary registrant cannot be presented as a verified collection controller.
contract VectolithRegistryV2 is Ownable {
    bytes4 private constant ERC721_INTERFACE_ID = 0x80ac58cd;
    bytes4 private constant ERC721_METADATA_INTERFACE_ID = 0x5b5e139f;

    struct Collection {
        address collection;
        address controller;
        string name;
        string category;
        string metadataURI;
        uint64 registeredAt;
        bool active;
    }

    mapping(address => Collection) private _collections;
    address[] private _all;
    mapping(address => address[]) private _byController;

    event CollectionRegistered(address indexed collection, address indexed controller, string name, string category);
    event CollectionStatusChanged(address indexed collection, bool active);
    event CollectionMetadataUpdated(address indexed collection, string metadataURI);
    event CollectionControllerChanged(address indexed collection, address indexed previousController, address indexed newController);

    error ZeroAddress();
    error NotContract();
    error NotERC721();
    error NotERC721Metadata();
    error InvalidOwnershipResponse();
    error CollectionControllerOnly();
    error AlreadyRegistered(address collection);
    error NotFound(address collection);
    error EmptyName();

    constructor(address owner_) Ownable(owner_) {}

    /// @notice Register a collection only when the caller is its current owner().
    /// @dev The recorded controller is the verified collection controller at registration.
    ///      It is not a claim of authorship of every token in the collection.
    function register(
        address collection,
        string calldata name,
        string calldata category,
        string calldata metadataURI
    ) external returns (bool) {
        if (collection == address(0)) revert ZeroAddress();
        if (collection.code.length == 0) revert NotContract();
        if (_collections[collection].collection != address(0)) revert AlreadyRegistered(collection);
        if (bytes(name).length == 0) revert EmptyName();

        _requireInterface(collection, ERC721_INTERFACE_ID, NotERC721.selector);
        _requireInterface(collection, ERC721_METADATA_INTERFACE_ID, NotERC721Metadata.selector);

        (bool ok, bytes memory result) = collection.staticcall(
            abi.encodeWithSelector(ICollectionOwner.owner.selector)
        );
        if (!ok || result.length != 32) revert InvalidOwnershipResponse();

        uint256 ownerWord;
        assembly {
            ownerWord := mload(add(result, 32))
        }
        if (ownerWord == 0 || ownerWord >> 160 != 0) revert InvalidOwnershipResponse();
        address controller = address(uint160(ownerWord));
        if (controller != msg.sender) revert CollectionControllerOnly();

        _collections[collection] = Collection({
            collection: collection,
            controller: controller,
            name: name,
            category: category,
            metadataURI: metadataURI,
            registeredAt: uint64(block.timestamp),
            active: true
        });
        _all.push(collection);
        _byController[controller].push(collection);

        emit CollectionRegistered(collection, controller, name, category);
        return true;
    }

    /// @notice Synchronize the recorded controller after collection ownership changes.
    /// @dev The caller must be the collection's live owner; a previous owner cannot retain
    ///      registry privileges merely because the registry has not yet been synchronized.
    function syncController(address collection) external returns (address controller) {
        Collection storage item = _collections[collection];
        if (item.collection == address(0)) revert NotFound(collection);
        controller = _currentController(collection);
        if (controller != msg.sender) revert CollectionControllerOnly();
        address previous = item.controller;
        if (previous != controller) {
            item.controller = controller;
            _removeControllerCollection(previous, collection);
            _byController[controller].push(collection);
            emit CollectionControllerChanged(collection, previous, controller);
        }
    }

    function _removeControllerCollection(address controller, address collection) private {
        address[] storage items = _byController[controller];
        for (uint256 i; i < items.length; ++i) {
            if (items[i] == collection) {
                items[i] = items[items.length - 1];
                items.pop();
                return;
            }
        }
    }

    function setActive(address collection, bool active) external {
        Collection storage item = _collections[collection];
        if (item.collection == address(0)) revert NotFound(collection);
        if (owner() != msg.sender && _currentController(collection) != msg.sender) {
            revert CollectionControllerOnly();
        }
        item.active = active;
        emit CollectionStatusChanged(collection, active);
    }

    function setMetadataURI(address collection, string calldata metadataURI) external {
        Collection storage item = _collections[collection];
        if (item.collection == address(0)) revert NotFound(collection);
        if (_currentController(collection) != msg.sender) revert CollectionControllerOnly();
        item.metadataURI = metadataURI;
        emit CollectionMetadataUpdated(collection, metadataURI);
    }

    function _currentController(address collection) private view returns (address controller) {
        (bool ok, bytes memory result) = collection.staticcall(
            abi.encodeWithSelector(ICollectionOwner.owner.selector)
        );
        if (!ok || result.length != 32) revert InvalidOwnershipResponse();
        uint256 ownerWord;
        assembly {
            ownerWord := mload(add(result, 32))
        }
        if (ownerWord == 0 || ownerWord >> 160 != 0) revert InvalidOwnershipResponse();
        controller = address(uint160(ownerWord));
    }

    function get(address collection) external view returns (Collection memory) {
        return _collections[collection];
    }

    function isRegistered(address collection) external view returns (bool) {
        return _collections[collection].collection != address(0);
    }

    function isActive(address collection) external view returns (bool) {
        return _collections[collection].collection != address(0) && _collections[collection].active;
    }

    function controllerOf(address collection) external view returns (address) {
        return _collections[collection].controller;
    }

    function collectionCount() external view returns (uint256) {
        return _all.length;
    }

    function collectionsByController(address controller) external view returns (address[] memory) {
        return _byController[controller];
    }

    /// @notice Paged read, newest first. Bounds avoid offset + limit overflow.
    function page(uint256 offset, uint256 limit) external view returns (Collection[] memory out) {
        uint256 total = _all.length;
        if (offset >= total || limit == 0) return new Collection[](0);
        uint256 remaining = total - offset;
        uint256 count = limit < remaining ? limit : remaining;
        out = new Collection[](count);
        for (uint256 i; i < count; ++i) {
            out[i] = _collections[_all[total - 1 - offset - i]];
        }
    }

    function forceDelist(address collection) external onlyOwner {
        Collection storage item = _collections[collection];
        if (item.collection == address(0)) revert NotFound(collection);
        item.active = false;
        emit CollectionStatusChanged(collection, false);
    }

    function _requireInterface(address target, bytes4 interfaceId, bytes4 errorSelector) private view {
        (bool ok, bytes memory result) = target.staticcall(
            abi.encodeWithSelector(bytes4(0x01ffc9a7), interfaceId)
        );
        if (!ok || result.length != 32) {
            assembly {
                mstore(0, errorSelector)
                revert(0, 4)
            }
        }

        uint256 supported;
        assembly {
            supported := mload(add(result, 32))
        }
        if (supported != 1) {
            assembly {
                mstore(0, errorSelector)
                revert(0, 4)
            }
        }
    }
}
