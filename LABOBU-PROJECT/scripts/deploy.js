const hre = require("hardhat");

async function main() {
  console.log("Deployment script starting...");

  // 1. Deployment ke liye wallet address get karna
  const [deployer] = await hre.ethers.getSigners();
  const ownerAddress = deployer.address;
  // Shuruwaat mein, owner ke wallet ko hi treasury banayenge
  const treasuryAddress = ownerAddress; 

  console.log(`Deploying contracts with the account: ${ownerAddress}`);
  console.log(`Treasury address will be set to: ${treasuryAddress}`);

  // 2. LabubuToken contract ko deploy karna
  // Iske constructor ko ek argument chahiye: initialOwner
  console.log("Deploying LabubuToken...");
  const labubuToken = await hre.ethers.deployContract("LabubuToken", [ownerAddress]);
  await labubuToken.waitForDeployment();
  console.log(`✅ LabubuToken ($LABUBU) deployed to: ${labubuToken.target}`);

  // Thoda intezaar karein taaki blockchain transaction ko theek se process kar le
  await new Promise(resolve => setTimeout(resolve, 10000)); // 10 seconds ka delay

  // 3. Marketplace contract ko deploy karna
  // Iske constructor ko 3 arguments chahiye: token address, treasury address, owner address
  console.log("Deploying Marketplace...");
  const marketplace = await hre.ethers.deployContract("Marketplace", [
    labubuToken.target,
    treasuryAddress,
    ownerAddress
  ]);
  await marketplace.waitForDeployment();
  console.log(`✅ Marketplace deployed to: ${marketplace.target}`);

  console.log("\n🚀 Deployment script finished successfully!");
  console.log("----------------------------------------------------");
  console.log("REMEMBER TO SAVE THESE ADDRESSES:");
  console.log(`LabubuToken Address: ${labubuToken.target}`);
  console.log(`Marketplace Address: ${marketplace.target}`);
  console.log("----------------------------------------------------");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

