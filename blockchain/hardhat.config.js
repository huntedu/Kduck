require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config(); // .env 파일의 내용을 불러오기 위해 이 줄을 추가합니다.

/**
 * @dev .env 파일에서 환경 변수를 안전하게 불러옵니다.
 */
const AMOY_RPC_URL = process.env.AMOY_RPC_URL || "https://rpc-amoy.polygon.technology/";
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || ""; 
const accounts = PRIVATE_KEY ? [PRIVATE_KEY] : [];


/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.28",
  networks: {
    // amoy 테스트넷 설정을 추가합니다.
    amoy: {
      url: AMOY_RPC_URL,
      accounts: accounts,
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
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