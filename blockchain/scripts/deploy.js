const hre = require("hardhat");
const { exec } = require('child_process');

async function main() {
  const Kollect = await hre.ethers.getContractFactory("Kollect");
  const kollect = await Kollect.deploy();

  await kollect.waitForDeployment();

  const contractAddress = await kollect.getAddress();
  console.log(`Kollect contract deployed to: ${contractAddress}`);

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