#!/usr/bin/env bash
set -euo pipefail

NS="soboro"

# 0) 네임스페이스/시크릿/컨피그
kubectl apply -f ../k8s/00-namespace.yaml
bash ./create-secrets.sh
kubectl apply -f ../k8s/01-configmap.yaml

# 1) 인프라(순서: DB -> Redis)
kubectl apply -f ../k8s/postgres/service.yaml
kubectl apply -f ../k8s/postgres/statefulset.yaml
kubectl rollout status statefulset/postgres -n $NS

kubectl apply -f ../k8s/redis/service.yaml
kubectl apply -f ../k8s/redis/deployment.yaml
kubectl rollout status deployment/redis -n $NS

# 2) 앱(백엔드 -> 프런트)
kubectl apply -f ../k8s/backend/service.yaml
kubectl apply -f ../k8s/backend/deployment.yaml
kubectl rollout status deployment/backend -n $NS

kubectl apply -f ../k8s/frontend/service.yaml
kubectl apply -f ../k8s/frontend/deployment.yaml
kubectl rollout status deployment/frontend -n $NS

# 3) 인그레스
kubectl apply -f ../k8s/99-ingress.yaml

echo "✅ All applied. Check: kubectl -n $NS get all"
