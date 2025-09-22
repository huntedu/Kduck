# NFT 실습
## 배포
### 환경세팅
node.js 설치하고 console 창에서 진행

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
AMOY_PRIVATE_KEY = {TEST_WALLET_PRIVATE_KEY}
MAIN_PRIVATE_KEY = {MAIN_WALLET_PRIVATE_KEY}
ETHERSCAN_API_KEY = {YOUR_ETHERSCAN_API_KEY}
```

### 컨트랙트 배포 및 인증 (1회만)
```bash
npx hardhat run scripts/deploy_verify.js --network {network_type}
> 0x85cf509172239376A176513c696C984B388C2040

npx hardhat verify --network {network_type} {contract_address}
```