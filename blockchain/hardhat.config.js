require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config();

const AMOY_RPC_URL = process.env.AMOY_RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY; 
const accounts = PRIVATE_KEY ? [PRIVATE_KEY] : [];


module.exports = {
  solidity: "0.8.28",
  networks: {
    // amoy 테스트넷 설정
    amoy: {
      url: AMOY_RPC_URL,
      accounts: accounts,
    },
  },
  // verify를 위한 etherscan 설정
  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
    customChains: [
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL: "https://api.etherscan.io/v2",
          browserURL: "https://amoy.polygonscan.com",
        },
      },
    ],
  },
};