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
npx hardhat run scripts/deploy.js --network amoy
> 0xc40f75a7d1e7f98b4fa787b7c6396f9720bf51c7
```