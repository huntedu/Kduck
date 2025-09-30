# Kduck: KPOP NFT Marketplace

> “내 체인 속에 저장”
> 
> 아티스트의 순간을 당신의 체이닝 속에 저장하세요
> 
> 팬을 위한 디지털 굿즈 거래 플랫폼 

![Kduck-logo](readme_src/kduck-side-logo.png)


## ℹ️ 프로젝트 개요

- Kduck(크덕)은 K-POP 팬을 위한 **NFT 거래 마켓플레이스**입니다
- 엔터사 발행 NFT 팩을 구매하고, 팬 간 자유로운 거래를 통해 자산을 교환하며, 랭킹에 기여할 수 있습니다
- 모든 거래는 오프체인 화폐 **소보로**로 처리되며, 가입 시 기본 10만 소보로가 지급됩니다

### 📅 프로젝트 정보

- 개발 기간: 2025.09.01.(월) ~ 2025.09.29.(월)
- 프로젝트 목표
    - 팬 경험 혁신: 디지털 굿즈 → 거래 → 랭킹/혜택의 사이클을 통해 팬이 아이돌에게 직접 기여하는 경험 제공
    - 투명한거래: 위조 방지 및 **블록체인 기반 거래 이력 기록**으로 신뢰 시장 형성
    - 지속가능성: 물리 앨범 과잉 구매·폐기 문제 완화 → **ESG를 실천**하는 팬덤 문화
    - 팬덤 데이터 확보: 거래·보유 **데이터 기반** 기획사 전략 강화
    - 참여 확대: 무료 화폐(소보로) 지급 정책 → 진입 장벽 완화 & 팬덤 참여 확대

### 👥 팀원: 칠인칠인뱅뱅

| 권예경(팀장) | 박수아 | 박준호 | 유건우 | 유환태 | 윤주현 | 조영빈 |
| --- | --- | --- | --- | --- | --- | --- |
| PM, FE | FE | Blockchain | Blockchain | BE | FE | Infra |

![칠인칠인뱅뱅](readme_src/team-logo.png)


---

## 💡 서비스 특징

### 📌 기획 배경

- 기존 물리 앨범 위주의 팬덤 문화 → **과잉 구매 및 폐기 문제 방지**
- 중고 거래 굿즈 사기 → **위조 불가능한 NFT로 거래 신뢰성 확보**
- 아이돌 성과 관련 정량 지표 부족하여 ‘감’에 의존하는 엔터 산업  → **팬 데이터 확보 및 정량 지표 제공**

### 📌 타겟 유저

- KPOP 팬: 포토 카드·영상 굿즈를 안전하게 거래하고 싶은 사용자
- 기획사: NFT 발행/매출 분석 및 팬덤 데이터 확보를 원하는 사업자
- 일반 사용자: 무료 지급 화폐(소보로)로 가볍게 참여 가능한 입문자

### 📌 주요 기능 (페이지 기준)

- **랜딩 페이지**
    - NFT/아티스트/그룹/유저 랭킹(리더보드) 제공
- **카드팩 스토어** (1차 시장, 팩 발행/구매)
    - 기획사 발행 팩 등록 → 관리자 검수/승인 → 기간 한정 판매
    - 균등 확률 랜덤 체이닝으로 NFT 획득
- **카드 플레이스** (2차 시장, 유저 간 거래)
    - 공개된 팩에 포함된 NFT 전시 공간
    - 지정가 구매
    - 오퍼: 특정 카드/NFT(시리얼 넘버) 대상 제안 거
- **마이페이지/프로필페이지**
    - 프로필·보유 NFT·위시리스트·활동 내역 공개 (기본 공개 정책)
- **오퍼 내역 페이지**
    - 받은 오퍼/보낸 오퍼 확인 및 처리

### ▶️ 실행 방법

1. 구글에 **‘kduck’ 검색 후 최상단 사이트** 접속 또는 [www.kduck.store](http://www.kduck.store)
2. 우측 상단 **로그인 버튼** 클릭
    
    
    |  | email | password |
    | --- | --- | --- |
    | 테스트 계정 1 | dhxkznek486@gmail.com | tkfkdgo1004! |
    | 테스트 계정 2 | jjangpan435@gmail.com | Wkdwhgdkgo!! |
3. 회원 가입 및 로그인 시 자동으로 **가상 지갑 생성l**
4. 시나리오에 따라 서비스 이용
    
    로그인 후 아래 화면처럼 바뀌는지 확인해주세요
    
    <p align="center">
      <img src="readme_src/screen-before-login.png" alt="로그인 전 화면" width="45%">
      <img src="readme_src/screen-after-login.png"  alt="로그인 후 화면"  width="45%">
    </p>

- ⚠️주의 사항
    - 현재 서비스는 **웹 기준**으로 개발 → 모바일 사용 시 디자인 깨질 수 있습니다
    - **마이페이지 NFT** 반영이 실제 지갑에 즉시 반영되지 않을 수 있습니다
    - 실제 화폐가 아닌 **가상 화폐 기반** → 자유롭게 거래하세요
    - **팩 오픈 속도**가 다소 느릴 수 있습니다

---

## 🛠️ 개발 환경 & 기술 스택

### Backend

```
- Language: Java
- Framework: Spring Boot
- ORM: JPA (Hibernate)
- Security: Spring Security, JWT
- API: RESTful (GraphQL 확장 고려)
- Blockchain: web3j
- PostgreSQL (거래/유저/메타데이터 저장)
- Redis (실시간 세션, 랭킹 캐싱)
```

효과: 정확한 거래 기록, 랭킹 응답 성능 유지
- PostgreSQL로 거래·유저 핵심 데이터 저장
- Redis 캐시로 랭킹 초저지연 응답

### Blockchain

```
- Network: Polygon Amoy Testnet
- Language: Solidity
- Storage: IPFS/Storacha
```

효과: 빠르고 합리적으로, 투명한 스마트 계약
- 거래 부담 및 대기 최소화
- 모든 거래 이력 공개 검증

### Frontend

```
- Language: TypeScript
- Framework: Next.js 15 (App Router)
- State: Zustand, TanStack Query
- UI/Styling: Tailwind CSS, shadcn/ui
- Animation: Framer Motion
```

효과: 재고·거래 최신화와 K-POP 팬덤 키워드 유입
- 최신 거래 정보 반영을 통한 신뢰성 확보
- 아티스트 키워드 검색 노출로 팬덤 유입 효과
    
    

### Infra & DevOps

```
- Cloud: AWS EC2, S3, KMS
- Container Orchestration: K3s (경량 Kubernetes)
- CI/CD: Jenkins
- Monitoring: Prometheus + Grafana
- Logging: Loki
- Networking: Nginx Ingress Controller
```

효과: 안정적 운영과 자동화된 배포
- 서비스 운영 안정화
- 배포 자동화를 통한 개발 효율성 확보
- 지속적인 모니터링으로 안정성 보장

<br/>

### ⚙️ 시스템 아키텍처

![크덕 시스템 아키텍처](readme_src/system-architecture.png)

### 🗃️ ERD

https://www.erdcloud.com/d/tP3jvYDYjhQa76HsC

### 🖌️ UI/UX

[https://www.figma.com/design/6eXYD1lpgbjxch0u5lWBla/%ED%81%AC%EB%8D%95?node-id=0-1&t=z2JIeK9KSg8tVYzg-0](https://www.figma.com/design/6eXYD1lpgbjxch0u5lWBla/%ED%81%AC%EB%8D%95?node-id=0-1&t=z2JIeK9KSg8tVYzg-0)

---

## 🪄 기능 상세 명세서

### 👛 지갑 생성

![kduck-01-wallet-2.gif](readme_src/kduck-01-wallet-2.gif)

- 회원가입과 동시에 블록체인 지갑이 생성됨
- 안전하게 블록체인 지갑에 보유 NFT 관리 가능

<h3>👛 지갑 생성</h3>
<div style="display:flex; align-items:flex-start; gap:16px;">
  <img src="readme_src/kduck-01-wallet-2.gif" alt="지갑 생성" style="width:45%;">
  <div style="width:55%;">
    <ul>
      <li>회원가입과 동시에 블록체인 지갑이 생성됨</li>
      <li>안전하게 블록체인 지갑에 보유 NFT 관리 가능</li>
    </ul>
  </div>
</div>



### 🧾 카드팩 구매

![kduck-02-pack-2.gif](readme_src/kduck-02-pack-2.gif)

- 소속사가 등록한 카드 묶음 “팩”을 구입하면, 3개의 NFT가 랜덤으로 민팅됨

### ⛓️ 오퍼 거래

![kduck-03-offer-one-2.gif](readme_src/kduck-03-offer-one-2.gif)

- 전체 또는 특정 NFT의 소유자에게 거래 제안
- 승낙 시 소유권 이전됨

### ⛓️ 판매 등록

![kduck-04-sell-2.gif](readme_src/kduck-04-sell-2.gif)

- 보유 NFT 중 고정가로 판매 등록
- 구입 시 소유권 이전됨

