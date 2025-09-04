# NFT 실습
## 배포
### 환경세팅
```bash
npm init -y
npm install
npm install @openzeppelin/contracts
npm install dotenv

npx hardhat --init
> hardhat-2
> mocha-ethers-js
```

### 컨트랙트 배포
```bash
npx hardhat run {배포 코드 경로} --network amoy
> 0xc40f75a7d1e7f98b4fa787b7c6396f9720bf51c7
```

### 컨트랙트 인증
```javascript
//hardhat.config.js의 module.exports에 아래 항목 추가
etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
    customChains: \[
    {
        network: "polygonAmoy",
        chainId: 80002,
&nbsp;       urls: {
&nbsp;         apiURL: "https://api.etherscan.io/v2",
&nbsp;         browserURL: "https://amoy.polygonscan.com",
&nbsp;       },
&nbsp;     },
&nbsp;   ],
&nbsp; },
```
```bash
npx hardhat verify --network amoy {Contract 주소}
```
