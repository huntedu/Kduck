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