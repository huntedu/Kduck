sudo ufw allow 80/tcp || true
sudo ufw allow 443/tcp || true
curl -sfL https://get.k3s.io | sudo INSTALL_K3S_EXEC="server --disable traefik --write-kubeconfig-mode=644" sh -
# kubectl 사용 가능 확인
kubectl get node

# Helm 설치
curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# cert-manager
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm upgrade --install cert-manager jetstack/cert-manager \
  --namespace cert-manager --create-namespace \
  --set installCRDs=true

# NGINX Ingress Controller (k3s에서는 LoadBalancer 타입 권장: ServiceLB가 붙음)
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update
helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace \
  --set controller.ingressClass=nginx \
  --set controller.ingressClassResource.name=nginx \
  --set controller.ingressClassResource.controllerValue="k8s.io/ingress-nginx" \
  --set controller.ingressClassResource.default=false \
  --set controller.service.type=LoadBalancer
# 준비 대기
kubectl -n ingress-nginx rollout status deployment/ingress-nginx-controller

# Postgres 데이터 디렉터리 (PV가 /data/postgres 를 가리킨다고 가정)
sudo mkdir -p /data/postgres
# 퍼미션: 이미지/환경에 따라 다르지만, 권한 문제 피하려면 아래 둘 중 하나 택1
# (A) 디렉터리에 넉넉 권한
sudo chmod 777 /data/postgres
# (B) 또는 Pod에 fsGroup 지정(이미 설정해두었다면 A 생략 가능)

# (선택) Redis 영속이 필요하다면
sudo mkdir -p /data/redis
sudo chmod 777 /data/redis

# 작업 디렉터리 선택
cd /opt || cd ~

# 레포 클론 (아래 URL은 본인 레포로 교체)
git clone <YOUR_REPO_URL> soboro
cd soboro/infra

# 5-1) 네임스페이스
kubectl apply -f k8s/00-namespace.yaml

# 5-2) cert-manager ClusterIssuer (이전에 cert-manager 설치 완료가 전제)
kubectl apply -f cert-manager/cluster-issuer.yaml

# 5-3) 앱 설정(ConfigMap/Secret)
kubectl -n soboro apply -f k8s/01-configmap.yaml
# (A안) 레포에 있는 Secret YAML을 그대로 쓸 때
kubectl -n soboro apply -f k8s/02-secrets.yaml
# (B안) 직접 생성하고 싶으면 (키는 매니페스트에서 쓰는 이름과 맞춰주세요)
# kubectl -n soboro delete secret app-secrets --ignore-not-found
# kubectl -n soboro create secret generic app-secrets \
#   --from-literal=POSTGRES_HOST=postgres \
#   --from-literal=POSTGRES_DB=soboro \
#   --from-literal=POSTGRES_USER=soboro \
#   --from-literal=POSTGRES_PASSWORD='__SET_ME__' \
#   --from-literal=POSTGRES_JDBC_URL='jdbc:postgresql://postgres:5432/soboro' \
#   --from-literal=REDIS_HOST=redis \
#   --from-literal=REDIS_PORT=6379 \
#   --from-literal=REDIS_PASSWORD='__SET_ME__'

# 5-4) 스토리지(HostPath PV/PVC) → Postgres
kubectl -n soboro apply -f k8s/storage/postgres-pv.yaml
kubectl -n soboro apply -f k8s/postgres/service.yaml
kubectl -n soboro apply -f k8s/postgres/statefulset.yaml
kubectl -n soboro rollout status statefulset/postgres

# 5-5) Redis (필요 시)
kubectl -n soboro apply -f k8s/redis/service.yaml
kubectl -n soboro apply -f k8s/redis/deployment.yaml
kubectl -n soboro rollout status deployment/redis

# 5-6) 백엔드/프런트
kubectl -n soboro apply -f k8s/backend/service.yaml
kubectl -n soboro apply -f k8s/backend/deployment.yaml
kubectl -n soboro rollout status deployment/backend

kubectl -n soboro apply -f k8s/frontend/service.yaml
kubectl -n soboro apply -f k8s/frontend/deployment.yaml
kubectl -n soboro rollout status deployment/frontend

# 5-7) Jenkins (PV/PVC → Service → Deployment → RBAC)
kubectl -n soboro apply -f k8s/jenkins/pv-pvc.yaml
kubectl -n soboro apply -f k8s/jenkins/service.yaml
kubectl -n soboro apply -f k8s/jenkins/deployment.yaml
kubectl -n soboro apply -f k8s/jenkins/rbac/jenkins-deployer.yaml
kubectl -n soboro rollout status deployment/jenkins

# 5-8) Ingress (NGINX)
kubectl -n soboro apply -f k8s/99-ingress.yaml

# (권장) IngressClassName 필드도 셋팅
kubectl -n soboro patch ingress soboro-app --type='merge' -p '{"spec":{"ingressClassName":"nginx"}}'

# 파드/서비스/인그레스 상태
kubectl -n soboro get all
kubectl -n ingress-nginx get svc,pod
kubectl -n cert-manager get pods

# Ingress 라우팅/이벤트 확인
kubectl -n soboro describe ingress soboro-app

# 인증서 상태
kubectl -n soboro get certificate
kubectl -n soboro describe certificate soboro-tls

# HTTP 응답 확인 (헬스 엔드포인트/로그인 등은 프로젝트에 맞게)
curl -I https://www.kduck.store/
curl -I https://www.kduck.store/api/health      # 백엔드 헬스 경로에 맞춰 수정
curl -I https://www.kduck.store/jenkins/login

# 앱/DB/인그레스 제거
kubectl -n soboro delete -f k8s/99-ingress.yaml --ignore-not-found
kubectl -n soboro delete -f k8s/frontend --ignore-not-found
kubectl -n soboro delete -f k8s/backend --ignore-not-found
kubectl -n soboro delete -f k8s/redis --ignore-not-found
kubectl -n soboro delete -f k8s/postgres --ignore-not-found
kubectl -n soboro delete -f k8s/storage --ignore-not-found
kubectl -n soboro delete -f k8s/jenkins --ignore-not-found
kubectl -n soboro delete -f k8s/01-configmap.yaml --ignore-not-found
kubectl -n soboro delete -f k8s/02-secrets.yaml --ignore-not-found
kubectl -n soboro delete -f cert-manager/cluster-issuer.yaml --ignore-not-found
kubectl delete ns soboro --ignore-not-found

# 컨트롤 플레인(옵션)
helm -n ingress-nginx uninstall ingress-nginx || true
helm -n cert-manager uninstall cert-manager || true

# k3s 제거(필요할 때만)
sudo /usr/local/bin/k3s-uninstall.sh
