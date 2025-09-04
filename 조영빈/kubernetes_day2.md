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
