// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Marketplace is Ownable {
    IERC20 public immutable labubuToken;
    address public treasury;
    uint256 public platformFeePercent = 5;

    struct Product {
        uint256 id;
        string dataCID;
        uint256 price;
        address payable seller;
        address payable buyer;
        State state;
    }

    enum State { Available, InEscrow, Sold, Disputed, Cancelled }

    mapping(uint256 => Product) public listings;
    uint256 public nextListingId;

    event Listed(uint256 id, uint256 price, address seller);
    event Purchased(uint256 id, address buyer);
    event Shipped(uint256 id, address seller);
    event Cancelled(uint256 id);

    constructor(address _labubuTokenAddress, address _initialTreasury, address initialOwner) Ownable(initialOwner) {
        labubuToken = IERC20(_labubuTokenAddress);
        treasury = _initialTreasury;
    }

    function createListing(string memory _dataCID, uint256 _price) public {
        require(_price > 0, "Price must be greater than zero");
        listings[nextListingId] = Product(nextListingId, _dataCID, _price, payable(msg.sender), payable(address(0)), State.Available);
        emit Listed(nextListingId, _price, msg.sender);
        nextListingId++;
    }

    function cancelListing(uint256 _listingId) public {
        Product storage listing = listings[_listingId];
        require(listing.id == _listingId, "Listing does not exist.");
        require(msg.sender == listing.seller, "You are not the owner of this listing.");
        require(listing.state == State.Available, "Listing is not available to cancel.");
        listing.state = State.Cancelled;
        emit Cancelled(_listingId);
    }

    function purchaseItem(uint256 _listingId) public {
        Product storage listing = listings[_listingId];
        require(listing.state == State.Available, "Listing is not available");
        require(msg.sender != listing.seller, "Seller cannot buy their own item");
        uint256 buyerFee = (listing.price * platformFeePercent) / 100;
        uint256 totalAmount = listing.price + buyerFee;
        listing.buyer = payable(msg.sender);
        listing.state = State.InEscrow;
        bool sent = labubuToken.transferFrom(msg.sender, address(this), totalAmount);
        require(sent, "Token transfer failed");
        emit Purchased(_listingId, msg.sender);
    }

    function confirmReceipt(uint256 _listingId) public {
        Product storage listing = listings[_listingId];
        require(listing.state == State.InEscrow, "Item is not in escrow");
        require(msg.sender == listing.buyer, "Only the buyer can confirm receipt");
        uint256 sellerFee = (listing.price * platformFeePercent) / 100;
        uint256 totalPlatformFee = sellerFee + ((listing.price * platformFeePercent) / 100);
        uint256 sellerPayout = listing.price - sellerFee;
        listing.state = State.Sold;
        labubuToken.transfer(listing.seller, sellerPayout);
        labubuToken.transfer(treasury, totalPlatformFee);
        emit Shipped(_listingId, listing.seller);
    }

    function setPlatformFeePercent(uint256 _newFeePercent) public onlyOwner {
        require(_newFeePercent <= 20, "Fee cannot be excessively high");
        platformFeePercent = _newFeePercent;
    }

    function setTreasury(address _newTreasury) public onlyOwner {
        treasury = _newTreasury;
    }
}
