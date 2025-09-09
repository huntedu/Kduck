# NFT 실습
## 배포
### 환경세팅
```bash
npm init -y
npm install
npm install @openzeppelin/contracts
npm install dotenv

npx hardhat

// 완전 처음부터 세팅이라면
npx hardhat --init
> hardhat-2
> mocha-ethers-js
```

.env 파일 추가
```env
AMOY_RPC_URL = "https://rpc-amoy.polygon.technology"
PRIVATE_KEY = {YOUR_WALLET_PRIVATE_KEY}
ETHERSCAN_API_KEY = {YOUR_ETHERSCAN_API_KEY}
```

### 컨트랙트 배포 및 인증 (1회만)
```bash
npx hardhat run scripts/deploy_verify.js --network {network_type}
> 0xAa01fC06ccc8A64E415f3B8672aef4f3D5523b50

npx hardhat verify --network {network_type} {contract_address}
```