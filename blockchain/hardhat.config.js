require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config();

const AMOY_PRIVATE_KEY = [process.env.AMOY_PRIVATE_KEY];
const MAIN_PRIVATE_KEY = [process.env.MAIN_PRIVATE_KEY];
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY; 


module.exports = {
  solidity: "0.8.28",
  networks: {
    // Polygon Amoy 네트워크 설정
    amoy: {
      url: "https://rpc-amoy.polygon.technology",
      accounts: AMOY_PRIVATE_KEY,
    },
    //Polygon Main 네트워크 설정
    polygon: {
      url: "https://polygon-rpc.com",
      accounts: MAIN_PRIVATE_KEY,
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
      {
        network: "polygon",
        chainId: 137,
        urls: {
          apiURL: "https://api.etherscan.io/v2",
          browserURL: "https://polygonscan.com",
        },
      },
    ],
  },
};