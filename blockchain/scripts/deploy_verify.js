const hre = require("hardhat");
const { exec } = require('child_process');

async function main() {
  const Moment = await hre.ethers.getContractFactory("Moment");
  const moment = await Moment.deploy();

  await moment.waitForDeployment();

  const contractAddress = await moment.getAddress();
  console.log(`Moment contract deployed to: ${contractAddress}`);

  exec(`npx hardhat verify --network amoy ${contractAddress}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error during verification: ${error.message}`);
      return;
    }
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});