📘 Kubernetes 학습 정리 
![alt text](image.png)
0. 명령어 정리
```
kubectl get pods

kubectl exec -it nginx-pod -- bash

kubectl port-forward pod/nginx-pod 80:80

kubectl delete pod nginx-pod

kubectl get deployment

kubectl delete deployment spring-deployment

kubectl get service

kubectl delete service spring-service

kubectl apply -f nginx-pod.yaml

kubectl delete all --all

```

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

-------------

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

---------------------------

Day 3: Deployment를 활용한 애플리케이션 배포
1. Spring Deployment 정의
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
          image: spring-server:1.0
          ports:
            - containerPort: 8080
          imagePullPolicy: IfNotPresent
```

2. 주요 포인트

Deployment 개념

Pod를 직접 관리하지 않고, ReplicaSet을 통해 원하는 수(replicas) 만큼 자동 유지/복구 가능.

replicas: 3 → 동일한 Spring Pod 3개 생성.

라벨과 셀렉터

selector.matchLabels.app: backend-app

Pod 템플릿의 labels.app: backend-app과 매칭 → 올바른 Pod만 관리.

이미지 관리

image: spring-server:1.0 → 버전 명시적 관리 가능.

imagePullPolicy: IfNotPresent → 로컬 이미지가 있으면 재다운로드하지 않음.

3. 학습 포인트

Pod 단일 실행에서 → Deployment를 통한 자동화·복구·스케일링 학습

replicas 값 변경 → kubectl apply 시 자동으로 스케일링

kubectl rollout status deployment spring-deployment 명령어로 배포 상태 확인

kubectl set image deployment spring-deployment spring-container=spring-server:2.0 → 이미지 업데이트 & 롤링업데이트 학습 가능

---------------------------

Day 4: Service로 Pod 연결하기
1. Spring Service 정의 (ClusterIP)
apiVersion: v1
kind: Service
metadata:
  name: spring-service
spec:
  selector:
    app: backend-app
  ports:
    - protocol: TCP
      port: 8080
      targetPort: 8080
  type: ClusterIP


클러스터 내부 전용 통신 (기본값)

Pod 라벨 app=backend-app과 매칭하여 연결

2. NodePort Service (외부 접근)
```
apiVersion: v1
kind: Service
metadata:
  name: spring-service-nodeport
spec:
  selector:
    app: backend-app
  ports:
    - protocol: TCP
      port: 8080
      targetPort: 8080
      nodePort: 30080
  type: NodePort
```

외부에서 접근 가능 (http://<NodeIP>:30080)

minikube service spring-service-nodeport로 브라우저 자동 실행 가능

3. 학습 포인트

ClusterIP: 클러스터 내부 통신용

NodePort: 외부 접근 허용

LoadBalancer: 클라우드 환경에서 로드밸런서 연동

Service는 Deployment와 Pod의 **라벨(selector/labels)**로 연결
