````markdown
# Web3.js 입문과 심화 이해

## 1. Web3.js란?
- **Web3.js**는 이더리움 블록체인과 웹 애플리케이션을 연결하는 자바스크립트 라이브러리.
- 쉽게 말하면, **웹사이트에서 블록체인과 대화할 수 있게 해주는 도구**.

---

## 2. 왜 필요한가?
- 블록체인은 은행이나 중앙 서버 없이 데이터를 주고받는 네트워크.
- 그런데 브라우저(크롬, 사파리)는 기본적으로 블록체인을 이해하지 못함.
- Web3.js가 브라우저와 블록체인 사이에서 **번역기 역할**을 함.

---

## 3. 기본 구조
1. **Provider**
   - 블록체인 네트워크와 연결하는 통로.
   - 예: MetaMask, Infura, Alchemy 같은 서비스가 provider 역할을 함.

2. **Account**
   - 블록체인에서의 "계좌".
   - 주소(Address)와 비밀키(Private Key)로 구성.
   - Web3.js는 계정을 통해 거래를 서명하고 보낼 수 있음.

3. **Contract**
   - 스마트컨트랙트를 연결하고 호출하기 위한 인터페이스.
   - ABI(Application Binary Interface)와 컨트랙트 주소가 필요.

---

## 4. 설치와 세팅
```bash
npm install web3
````

```javascript
import Web3 from "web3";

// 메타마스크를 provider로 사용
const web3 = new Web3(window.ethereum);

// 이더리움 계정 불러오기
const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
console.log(accounts[0]); // 첫 번째 계정 출력
```

---

## 5. 주요 기능

### (1) 블록 정보 읽기

```javascript
const block = await web3.eth.getBlockNumber();
console.log("현재 블록 번호:", block);
```

### (2) 잔액 조회

```javascript
const balance = await web3.eth.getBalance(accounts[0]);
console.log("잔액(wei):", balance);
console.log("잔액(ETH):", web3.utils.fromWei(balance, "ether"));
```

### (3) 트랜잭션 보내기

```javascript
await web3.eth.sendTransaction({
  from: accounts[0],
  to: "0x상대방주소",
  value: web3.utils.toWei("0.01", "ether"),
});
```

### (4) 스마트컨트랙트 연결

```javascript
const contract = new web3.eth.Contract(ABI, "0x컨트랙트주소");
const value = await contract.methods.getValue().call();
console.log("컨트랙트 값:", value);
```

---

## 6. 자주 쓰는 유틸 함수

* `web3.utils.toWei("1", "ether")` → ETH를 Wei로 변환
* `web3.utils.fromWei("1000000000000000000", "ether")` → Wei를 ETH로 변환
* `web3.utils.sha3("hello")` → 문자열을 해시값으로 변환

---

## 7. 보안과 주의점

* **Private Key**를 직접 코드에 넣지 말 것. (절대 금지!)
* 가능하면 MetaMask 같은 지갑을 사용해 트랜잭션에 서명.
* Provider를 Infura, Alchemy 같은 신뢰 가능한 서비스로 설정.

---

## 8. 심화 개념

### (1) 이벤트(Event)

* 스마트컨트랙트에서 발생하는 로그를 구독할 수 있음.

```javascript
contract.events.ValueChanged()
.on("data", event => {
  console.log("이벤트 발생:", event.returnValues);
});
```

### (2) Gas와 수수료

* 블록체인 거래는 무료가 아님.
* `Gas`는 작업량, `Gas Price`는 1단위 가격.
* `Gas * Gas Price = 수수료(ETH)`.

### (3) 네트워크

* 메인넷(Mainnet): 실제 돈이 오가는 네트워크.
* 테스트넷(Testnet): 연습용. Goerli, Sepolia 같은 네트워크를 사용.
* 개발 단계에서는 반드시 테스트넷에서 먼저 실행.

---

## 9. Web3.js vs Ethers.js

* Web3.js: 오래된 표준, 풍부한 자료.
* Ethers.js: 더 가볍고 최신 기능 반영. 지갑/계정 관련 편의성이 뛰어남.
* 실제 현업에서는 Ethers.js로 넘어가는 추세이지만, **Web3.js 이해는 필수**.