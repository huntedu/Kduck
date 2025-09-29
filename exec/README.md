📘 포팅 매뉴얼 (exec)

**1. GitLab 소스 클론 이후 빌드 및 배포 문서**


**1) 사용 환경 및 버전**

Java/JDK: OpenJDK 17

Spring Boot: 3.5.5 (내장 Tomcat)

Gradle: 8.14.3 

Node.js (FE/런타임 유틸): 20-alpine 

가상화: Docker

쿠버네티스: 매니페스트 제공, 네임스페이스 soboro 사용

Ingress & TLS: NGINX Ingress, cert-manager/Let's Encrypt

#
**2) 빌드 시 환경 변수**

주요 환경 변수들은 application.properties 에 정의되어 있으며, 값은 K8s Secret을 통해 주입됨.

DB 연결: POSTGRES_JDBC_URL, POSTGRES_USER, POSTGRES_PASSWORD

OAuth: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, KAKAO_CLIENT_ID, KAKAO_CLIENT_SECRET

Blockchain: WEB3_PK

AWS S3: S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, 버킷 변수(S3_KEY_BUCKET, S3_MEDIA_BUCKET, S3_PROFILE_BUCKET)
#
**3) 배포 특이사항**

경량쿠버네티스(k3s)기반 배포 
/infra 폴더에 매니패스트파일들 수록

*A. CI/CD 파이프라인 (Jenkins 기반)*

방식: Jenkins Pipeline → Kubernetes Pod Template 실행

빌드 도구: Kaniko 컨테이너를 이용해 Docker 데몬 없이 이미지 빌드 & Push

이미지 레지스트리: Harbor(harbor.kduck.store/soboro)

빌드 산출물:

백엔드 → harbor.kduck.store/soboro/backend:{GIT_COMMIT_SHA} 및 :latest

프론트엔드 → harbor.kduck.store/soboro/frontend:{GIT_COMMIT_SHA} 및 :latest

캐시: /kaniko/cache 디렉토리에 emptyDir 볼륨을 마운트해 빌드 캐싱

B. Kubernetes 배포

배포 대상: soboro 네임스페이스

이미지 업데이트 방식:

kubectl set image deployment/backend backend={BACKEND_IMAGE}:{TAG}

kubectl set image deployment/frontend frontend={FRONTEND_IMAGE}:{TAG}

롤아웃 확인:

kubectl rollout status deployment/backend --timeout=5m

kubectl rollout status deployment/frontend --timeout=5m

C. 서비스 계정 및 권한

파이프라인 실행 시 Pod는 jenkins-deployer ServiceAccount 사용

해당 ServiceAccount는 Kubernetes 클러스터에 대한 set image, rollout 등의 권한이 부여되어 있어야 함

D. 실패 시 디버깅 처리

배포 실패 시 Jenkins post { failure { ... } } 블록 실행

자동으로 실행되는 진단 명령어:

kubectl get deploy,pod -o wide -n soboro

kubectl describe deploy backend -n soboro

kubectl describe deploy frontend -n soboro


경량 쿠버네티스(k3s) 배포

매니페스트 경로: infra/k8s/*.yaml

soboro 네임스페이스 사용

Ingress + cert-manager 기반으로 TLS 자동 발급 (Let's Encrypt)

실행 시 prod 프로파일 활성화

#
**4) DB 접속 정보**

RDBMS: PostgreSQL

NoSQL: Redis

주요 설정 파일

backend/src/main/resources/application.properties → JDBC URL, 계정 정보

infra/k8s/secrets.yaml → 쿠버네티스 시크릿으로 관리되는 민감 정보
##

**2. 프로젝트 외부 서비스 정보**
OAuth 인증

Google 로그인 지원

Kakao 로그인 지원

클라우드 리소스

AWS EC2: 서비스 배포 서버

AWS S3: 정적 리소스 및 미디어 파일 저장소

가비아: 도메인 관리 (kduck.store)

IPFS/Storacha

NFT 메타데이터 및 파일 분산 저장

Blockchain

Polygon Amoy Testnet 사용

기타

DockerHub 이미지 레포지토리

cert-manager (Let's Encrypt 기반 자동 TLS 인증)
#
**3. DB 덤프 파일**

DB 덤프 파일: exec/PostgreSQL.sql 형태로 제공

ERD 다이어그램: /exec/ERD.png 포함
#

**4. 시연 시나리오**

**0) 준비**

접속: https://www.kduck.store

상단 우측 로그인 버튼 → Google/Kakao 계정으로 로그인

**1) 카드플레이스로 이동 → NFT 검색**

상단 내비게이션 메뉴에서 “카드플레이스(2차 마켓)” 클릭

URL: /second-market

상단 검색창에 키워드 입력 → Enter 또는 돋보기 아이콘 클릭

결과: NFT 카드 리스트가 화면에 표시됨

**2) 위시리스트에 담기**

검색 결과 중 하나의 NFT 카드 클릭 → 상세 페이지

상세 정보 영역에서 하트 아이콘 버튼(위시 토글) 클릭

확인: 내 프로필 → 위시리스트 탭에서 해당 카드 확인 가능

**3) 카드팩 스토어로 이동 → 팩 구매 (민팅)**

상단 내비게이션에서 “카드팩 스토어(1차 마켓)” 클릭

URL: /first-market

원하는 팩 카드 선택 → “구매” 버튼 클릭

팩 구매 다이얼로그에서 수량 선택 후 → 결제/확인

팩 오픈 화면 전환 → “오픈(Open)” 버튼 클릭 → 애니메이션과 함께 NFT 획득

**4) 오른쪽 위 사용자 이름 클릭 → 오퍼내역으로 이동**

화면 우측 상단 사용자 아바타/닉네임 클릭

드롭다운에서 “마이페이지/대시보드” 선택

URL: /profile/my/dashboard

기본 탭 중 **“오퍼내역”**으로 이동 → 받은 오퍼/보낸 오퍼 확인 가능

**5) 판매 (오퍼 수락)**

받은 오퍼(Received Offers) 탭 선택

리스트에서 특정 오퍼 항목 → “수락” 버튼 클릭

오퍼 확인 다이얼로그에서 확인 → 거래 성사, 소유권 이전

**6) 마이페이지 → 위시리스트로 이동**

상단 우측 사용자 이름 클릭 → 마이페이지

탭 전환: 위시리스트 탭 선택

내가 담아둔 카드 목록 확인

**7) NFT 구매**

위시리스트에 있는 카드 클릭 → 상세 페이지 이동

카드 상세 하단의 “구매” 버튼 클릭

결제 다이얼로그에서 확인 후 구매 완료

**8) 구매신청 (오퍼)**

같은 카드 상세 페이지에서 “오퍼(구매신청)” 버튼 클릭

금액 및 만료 기간 입력 → 제출

결과 확인: /profile/my/dashboard → 보낸 오퍼 탭

**9) 메인페이지로 이동 → 랭킹 확인**

좌측 상단 로고 클릭 → 메인 페이지(/) 이동

하단 랭킹 섹션에서 사용자 랭킹 및 활동 지표 확인