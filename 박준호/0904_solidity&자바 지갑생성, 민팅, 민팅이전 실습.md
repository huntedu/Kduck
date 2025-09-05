# 프로젝트 학습 기록 (README)

본 문서는 3일에 걸쳐 학습한 블록체인 + Spring Boot 기반 하이브리드 NFT 경매/팩 서비스 구현 내용을 정리한 것입니다.

---

## Day 1 : Solidity 기본 및 KRWNFT 컨트랙트 이해

### 배운 내용
- Solidity 문법 기초와 OpenZeppelin 라이브러리 사용법
- ERC721 (NFT 표준), ERC2981 (로열티 표준) 개념
- AccessControl을 통한 역할 분리 (Admin, Minter, Transferer, Pauser)
- Pausable을 통한 긴급 정지 기능

### 컨트랙트 주요 기능
- **mintBatch** : 플랫폼이 초기 물량을 민팅
- **forceSafeTransferFrom** : 운영자(Admin)가 대신 소유권을 이전
- **anchor 이벤트** : orderId 등 오프체인 거래 내역을 해시로 남겨 온/오프체인 매핑 보장
- **DEFAULT_ADMIN_ROLE, MINTER_ROLE, TRANSFERER_ROLE, PAUSER_ROLE** : 권한 제어

### 핵심 포인트
- 결제/경매는 오프체인(원화) 처리
- 소유권 변경만 온체인에 기록 → 가스비 최소화, 무결성 확보
- Admin만 4개 권한을 초기 보유, 필요 시 grantRole로 분산 가능

---

## Day 2 : Spring Boot 백엔드와 온체인 연동

### 배운 내용
- Spring Boot + web3j를 통한 Ethereum/Polygon RPC 연동 방법
- application.yml 환경변수를 통한 키/주소 분리 관리
- Web3j와 Credentials 객체로 Admin 개인키를 불러와 서명 트랜잭션 전송
- Force Transfer를 호출해 팩 오픈/경매 종료 시 소유권을 이전하는 흐름

### 코드 흐름
1. **OnchainConfig** : Web3j 연결 + Admin Credentials 로딩
2. **OnchainService** : forceSafeTransferFrom 호출 로직 구현 (트랜잭션 서명 및 전송)
3. **WalletService** : Buyer용 수탁형 지갑 자동 발급
4. **PackService** : 팩 오픈 시 랜덤 NFT 추첨 후 Admin이 강제 이전 실행
5. **AuctionService** : 경매 종료 시 낙찰자에게 Admin이 강제 이전 실행
6. **Controllers** : /signup, /packs/open, /auctions/{id}/finalize API 제공

### 핵심 포인트
- Admin 지갑 = 트랜잭션 서명자
- Provider(RPC) = 네트워크 접속 통로 (키 보관 없음)
- Buyer = 수탁형 지갑 발급, 직접 서명 없이 Admin이 대신 처리
- Seller(Provider) = 현재 구조에서는 지갑 불필요, 원화 정산만 참여

---

## Day 3 : 운영자/Provider 역할 분리와 지갑 설계 옵션

### 배운 내용
- Admin과 Seller(Provider) 역할 차이
  - Admin : 온체인 권한자, 트랜잭션 실행/서명
  - Seller : 콘텐츠 제작자, 온체인 직접 참여 없음 (현재 구조)
- Buyer, Seller, Admin의 지갑 필요 여부
  - Buyer : 반드시 필요 (소유권 귀속)
  - Seller : 외부 2차거래 계획 없으면 불필요
  - Admin : 필수 (TRANSFERER_ROLE/민팅/정책 변경 수행)
- 지갑 설계 방식 3가지
  1. **플랫폼 지갑 보관** (custody)
  2. **컨트랙트 자체 보관** (mint to contract address)
  3. **레이지 민팅** (팩 오픈 시 바로 민팅)

### 핵심 포인트
- 운영자 지갑은 필수. 다만 NFT 보관 위치(플랫폼 EOA, 컨트랙트, 레이지 민팅)는 선택지
- 어떤 방식이든 forceSafeTransferFrom 호출 시 Admin 서명이 필요
- 운영자 지갑 키는 Spring Boot의 `admin-private-key`로 관리

---

## 전체 학습 결론

- 원화 결제 기반 NFT 서비스에서는 결제/경매 로직을 오프체인에 두고, 소유권 변경만 온체인에 기록하는 **하이브리드 구조**가 적합하다.
- Admin 지갑은 반드시 필요하며, Buyer 지갑은 자동 생성(수탁형)으로 운영하면 UX를 단순화할 수 있다.
- Seller 지갑은 외부 확장 계획 여부에 따라 선택적으로 운영 가능하다.
- Spring Boot + web3j를 통해 Solidity 컨트랙트의 함수(`forceSafeTransferFrom`)를 직접 호출하면서, 온체인 무결성과 오프체인 비즈니스 로직을 결합할 수 있다.
