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