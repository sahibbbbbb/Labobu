require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config(); // Hum .env file ka istemaal karenge taaki keys safe rahein

/**
 * @notice Yeh ek behtar aur zyada secure tareeka hai.
 * Hum ek .env file banayenge jismein hum apni saari private keys rakhenge,
 * taaki woh direct code mein na dikhein aur galti se bhi public na ho jaayein.
 */

// --- Yahan se Keys uthayi jayengi ---
// Developer (Aapke) ke liye Sepolia keys
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || "";
const SEPOLIA_PRIVATE_KEY = process.env.SEPOLIA_PRIVATE_KEY || "";

// Client ke liye Mainnet keys
// const MAINNET_RPC_URL = process.env.MAINNET_RPC_URL || "https://eth-mainnet.g.alchemy.com/v2/client-alchemy-key";
// const MAINNET_PRIVATE_KEY = process.env.MAINNET_PRIVATE_KEY || "client-mainnet-private-key";

// Etherscan key
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "";


/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  defaultNetwork: "hardhat", // Jab test karte hain toh hardhat network use hota hai
  networks: {
    // --- AAPKE TESTING KE LIYE ---
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts: [SEPOLIA_PRIVATE_KEY],
      chainId: 11155111, // Sepolia ka chain ID
    },
    // --- CLIENT KE LIVE DEPLOYMENT KE LIYE ---
    // mainnet: {
    //   url: MAINNET_RPC_URL,
    //   accounts: [MAINNET_PRIVATE_KEY],
    //   chainId: 1, // Ethereum Mainnet ka chain ID
    // },
    // Local testing ke liye
    localhost: {
      url: "http://127.0.0.1:8545/",
      chainId: 31337,
    }
  },
  etherscan: {
    // Etherscan par contract verify karne ke liye
    apiKey: ETHERSCAN_API_KEY
  },
  // gasReporter: {
  //   // Gas usage report ke liye (optional)
  //   enabled: false,
  //   currency: "USD",
  // }
};

