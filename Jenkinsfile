pipeline {
  agent none

  options {
    timestamps()
    ansiColor('xterm')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '30', daysToKeepStr: '14'))
  }

  // === UI에서 바로 쓰게 기본값을 '실제값'으로 교체 ===
  parameters {
    string(name: 'REGISTRY_GROUP',      defaultValue: 'soboro',              description: 'GitLab 그룹/네임스페이스 (예: soboro)')
    string(name: 'K8S_NAMESPACE',       defaultValue: 'soboro',              description: '배포 대상 네임스페이스')
    string(name: 'BACKEND_DOCKERFILE',  defaultValue: 'backend/Dockerfile',  description: '백엔드 Dockerfile 경로')
    string(name: 'FRONTEND_DOCKERFILE', defaultValue: 'frontend/Dockerfile', description: '프런트 Dockerfile 경로')
  }

  environment {
    // ====== 프로젝트 / 레지스트리 ======
    PROJECT_NAME   = 'S13P21B105'
    REGISTRY       = 'registry.gitlab.com'
    REGISTRY_NS    = "${params.REGISTRY_GROUP}/${env.PROJECT_NAME}"

    BACKEND_IMAGE  = "${env.REGISTRY}/${env.REGISTRY_NS}/backend"
    FRONTEND_IMAGE = "${env.REGISTRY}/${env.REGISTRY_NS}/frontend"

    // 동적 계산은 stage에서 수행하므로 기본값만 둔다
    IMAGE_TAG      = 'manual'
  }

  // GitLab 연동 시 Push 트리거
  triggers { gitlabPush() }

  stages {

    stage('Checkout (develop)') {
      agent { label 'docker' }
      steps {
        checkout scm
        sh  'git rev-parse --short HEAD | tee .gitshort'
        script { env.IMAGE_TAG = readFile('.gitshort').trim() }
        echo "Branch=${env.BRANCH_NAME}, Tag=${env.IMAGE_TAG}, Project=${env.PROJECT_NAME}"
      }
    }

    stage('Docker Login (GitLab Registry)') {
      agent { label 'docker' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'gitlab-regcred',
                                          usernameVariable: 'REG_USER',
                                          passwordVariable: 'REG_PASS')]) {
          sh 'echo "$REG_PASS" | docker login $REGISTRY -u "$REG_USER" --password-stdin'
        }
      }
    }

    stage('Build & Push - Backend') {
      when { branch 'develop' }
      agent { label 'docker' }
      steps {
        sh '''
          set -e
          echo "[BACKEND] Build ${BACKEND_IMAGE}:${IMAGE_TAG}"
          docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -f ${BACKEND_DOCKERFILE} $(dirname ${BACKEND_DOCKERFILE})
          docker tag   ${BACKEND_IMAGE}:${IMAGE_TAG} ${BACKEND_IMAGE}:latest
          docker push  ${BACKEND_IMAGE}:${IMAGE_TAG}
          docker push  ${BACKEND_IMAGE}:latest
        '''
      }
    }

    stage('Build & Push - Frontend') {
      when { branch 'develop' }
      agent { label 'docker' }
      steps {
        sh '''
          set -e
          echo "[FRONTEND] Build ${FRONTEND_IMAGE}:${IMAGE_TAG}"
          docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} -f ${FRONTEND_DOCKERFILE} $(dirname ${FRONTEND_DOCKERFILE})
          docker tag   ${FRONTEND_IMAGE}:${IMAGE_TAG} ${FRONTEND_IMAGE}:latest
          docker push  ${FRONTEND_IMAGE}:${IMAGE_TAG}
          docker push  ${FRONTEND_IMAGE}:latest
        '''
      }
    }

    stage("Deploy to k3s (develop → ${K8S_NAMESPACE})") { // ← 더블쿼트로 표시값 인터폴레이션
      when { branch 'develop' }
      agent { label 'docker' }
      steps {
        sh '''
          set -e
          KUBE_DIR="$HOME/.kube"
          test -f "$KUBE_DIR/config" || { echo "❌ kubeconfig가 $KUBE_DIR/config 에 없음"; exit 1; }

          # backend
          docker run --rm -v "$KUBE_DIR":/root/.kube:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} set image deployment/backend backend=${BACKEND_IMAGE}:${IMAGE_TAG}

          docker run --rm -v "$KUBE_DIR":/root/.kube:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} rollout status deployment/backend --timeout=180s

          # frontend
          docker run --rm -v "$KUBE_DIR":/root/.kube:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} set image deployment/frontend frontend=${FRONTEND_IMAGE}:${IMAGE_TAG}

          docker run --rm -v "$KUBE_DIR":/root/.kube:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} rollout status deployment/frontend --timeout=180s
        '''
      }
    }

  } // ← 빠졌던 stages 닫는 중괄호

  post {
    success { echo "develop -> ${params.K8S_NAMESPACE} / tag=${env.IMAGE_TAG} 배포 성공" }
    failure { echo "❌ 실패 (로그 확인)" }
    always  { cleanWs() }
  }
}

