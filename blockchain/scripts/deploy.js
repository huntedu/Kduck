const hre = require("hardhat");

async function main() {
  const Kollect = await hre.ethers.getContractFactory("Kollect");
  const kollect = await Kollect.deploy();

  // 이 부분이 최신 ethers.js 문법으로 변경되었습니다.
  await kollect.waitForDeployment();

  // 이 부분도 주소를 가져오는 가장 안정적인 최신 방식으로 변경되었습니다.
  const contractAddress = await kollect.getAddress();
  console.log(`Kollect contract deployed to: ${contractAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});