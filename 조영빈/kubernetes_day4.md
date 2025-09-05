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