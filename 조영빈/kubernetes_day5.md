Day 5: ConfigMap & Secret
1. ConfigMap 생성
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/mydb
  SPRING_PROFILES_ACTIVE: dev


환경설정을 Pod 외부로 분리하여 관리함

DB URL, 실행 모드 등 변경이 잦은 설정을 저장

2. Pod에서 ConfigMap 사용
```
apiVersion: v1
kind: Pod
metadata:
  name: spring-pod
spec:
  containers:
  - name: spring-container
    image: spring-server:1.0
    envFrom:
      - configMapRef:
          name: app-config
```

envFrom.configMapRef로 ConfigMap을 환경변수로 불러오기

3. Secret 생성
```
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
data:
  username: YWRtaW4=   # base64(admin)
  password: c2VjcmV0   # base64(secret)
```

민감한 정보(DB 계정, 비밀번호 등)를 base64 인코딩하여 저장

4. Pod에서 Secret 사용
```
apiVersion: v1
kind: Pod
metadata:
  name: spring-pod
spec:
  containers:
  - name: spring-container
    image: spring-server:1.0
    env:
      - name: DB_USER
        valueFrom:
          secretKeyRef:
            name: db-secret
            key: username
      - name: DB_PASS
        valueFrom:
          secretKeyRef:
            name: db-secret
            key: password
```

Secret 값을 Pod 환경변수로 불러오기 가능

5. 학습 포인트

ConfigMap → 민감하지 않은 설정 (환경변수, URL 등)

Secret → 민감한 값 (비밀번호, API 키 등)

애플리케이션 배포 시 envFrom 또는 env를 통해 주입

보안 및 운영 환경 분리를 위해 필수적으로 사용됨