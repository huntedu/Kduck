📘 Kubernetes 학습 정리 (Day 1 ~ Day 2)
Day 1: 기본 Pod & Dockerfile
1. Nginx Pod 생성
```
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
spec:
  containers:
  - name: nginx-container
    image: nginx:latest
    ports:
    - containerPort: 80
```

nginx:latest 이미지를 사용하는 단일 Pod 생성

containerPort: 80으로 외부 요청 수용

학습 포인트:

kind: Pod의 기본 구조 이해

컨테이너 정의와 포트 노출 방법

2. Web 서버 Pod
```
apiVersion: v1
kind: Pod
metadata:
  name: web-server-pod
spec:
  containers:
  - name: web-server
    image: my-web-server:latest
    ports:
    - containerPort: 80
    imagePullPolicy: IfNotPresent
```


my-web-server:latest 이미지로 간단한 웹 서버 실행

imagePullPolicy: IfNotPresent → 로컬 이미지 우선 사용

3. 기본 Dockerfile 예제

Web 서버 Dockerfile

FROM nginx
COPY . /usr/share/nginx/html


정적 파일을 Nginx에 서빙

쿠버네틱스 Pod와 연동해 간단한 웹 애플리케이션 배포 가능

Day 2: 애플리케이션 배포 (Spring + Next.js)
1. Spring Boot 앱 배포
(1) Dockerfile
FROM openjdk:17-jdk
COPY build/libs/*SNAPSHOT.jar app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]


Spring Boot 애플리케이션을 JAR로 패키징 후 실행

(2) Deployment
```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: spring-deployment
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend-app
  template:
    metadata:
      labels:
        app: backend-app
    spec:
      containers:
      - name: spring-container
        image: spring-server
        ports:
        - containerPort: 8080

```
replicas: 3 → 스케일링 적용

Pod 라벨을 이용한 selector로 관리

학습 포인트:

Deployment를 통한 ReplicaSet 관리

Spring Boot 컨테이너를 쿠버네틱스에 배포하는 방법

2. Next.js 앱 Pod
(1) Dockerfile
```
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
ENTRYPOINT [ "npm", "run", "start" ]
```

Next.js 앱 빌드 후 3000번 포트 노출

(2) Pod 정의
```
apiVersion: v1
kind: Pod
metadata:
  name: next-pod
spec:
  containers:
  - name: next-container
    image: next-server
    ports:
    - containerPort: 3000
    imagePullPolicy: IfNotPresent
```

next-server 이미지 실행

containerPort: 3000으로 Next.js 앱 접근 가능

✅ 정리

Day 1: Pod의 기본 구조 학습 (nginx, web-server) + 간단한 Dockerfile

Day 2: 애플리케이션 배포 실습 (Spring Boot, Next.js)
→ Deployment, Replica, Pod 관리, 서비스 구성 시작점