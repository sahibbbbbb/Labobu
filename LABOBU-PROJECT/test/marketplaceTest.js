const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Marketplace Contract", function () {
    let owner, seller, buyer, treasury;
    let labubuToken, marketplace;
    const listingPrice = ethers.parseUnits("1000", 18);

    beforeEach(async function () {
        [owner, seller, buyer, treasury] = await ethers.getSigners();
        const LabubuToken = await ethers.getContractFactory("LabubuToken");
        labubuToken = await LabubuToken.deploy(owner.address);
        const Marketplace = await ethers.getContractFactory("Marketplace");
        marketplace = await Marketplace.deploy(labubuToken.target, treasury.address, owner.address);
        await labubuToken.connect(owner).transfer(buyer.address, ethers.parseUnits("5000", 18));
    });

    it("Should allow a seller to create and then cancel a listing", async function () {
        // Create listing
        await marketplace.connect(seller).createListing("CID_123", listingPrice);
        const listing_before = await marketplace.listings(0);
        expect(listing_before.state).to.equal(0); // 0 = Available

        // Cancel listing
        await expect(marketplace.connect(seller).cancelListing(0))
            .to.emit(marketplace, "Cancelled").withArgs(0);
        const listing_after = await marketplace.listings(0);
        expect(listing_after.state).to.equal(4); // 4 = Cancelled
    });

    it("Should process a full purchase and distribute fees correctly", async function () {
        // Create listing
        await marketplace.connect(seller).createListing("CID_XYZ", listingPrice);

        // Buyer approves and purchases
        const buyerFee = (listingPrice * 5n) / 100n;
        const totalAmount = listingPrice + buyerFee;
        await labubuToken.connect(buyer).approve(marketplace.target, totalAmount);
        await marketplace.connect(buyer).purchaseItem(0);

        // Buyer confirms receipt
        await marketplace.connect(buyer).confirmReceipt(0);

        // Check final balances
        const sellerPayout = listingPrice - ((listingPrice * 5n) / 100n);
        const platformPayout = totalAmount - sellerPayout;

        expect(await labubuToken.balanceOf(seller.address)).to.equal(sellerPayout);
        expect(await labubuToken.balanceOf(treasury.address)).to.equal(platformPayout);
    });
});