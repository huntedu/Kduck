pipeline {
  agent none

  options {
    timestamps()
    ansiColor('xterm')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '30', daysToKeepStr: '14'))
  }

  /* --- 필요 시 UI에서 쉽게 바꾸도록 파라미터화 --- */
  parameters {
    string(name: 'REGISTRY_GROUP', defaultValue: '<your-gitlab-group>', description: 'GitLab 그룹/네임스페이스 (예: myteam)')
    string(name: 'K8S_NAMESPACE',  defaultValue: 'soboro',              description: '배포 대상 네임스페이스')
    string(name: 'BACKEND_DOCKERFILE', defaultValue: 'backend/Dockerfile',  description: '백엔드 Dockerfile 경로')
    string(name: 'FRONTEND_DOCKERFILE', defaultValue: 'frontend/Dockerfile', description: '프런트 Dockerfile 경로')
  }

  environment {
    // ====== 프로젝트 / 레지스트리 기본값 ======
    PROJECT_NAME    = 'S13P21B105'                          // 요청값 반영
    REGISTRY        = 'registry.gitlab.com'
    REGISTRY_NS     = "${params.REGISTRY_GROUP}/${env.PROJECT_NAME}"

    BACKEND_IMAGE   = "${env.REGISTRY}/${env.REGISTRY_NS}/backend"
    FRONTEND_IMAGE  = "${env.REGISTRY}/${env.REGISTRY_NS}/frontend"

    // 커밋 해시 7자리 태그(Checkout 단계에서 보강)
    IMAGE_TAG       = "${env.GIT_COMMIT?.take(7) ?: 'manual'}"

    // k3s kubeconfig를 에이전트 컨테이너에 /kubeconfig 로 마운트해 두는 전제
    KUBECONFIG_FILE = '/kubeconfig'
  }

  // GitLab Plugin 사용 시: Push 이벤트로 자동 트리거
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
      when { branch 'develop' }      // develop 브랜치에서만 빌드/푸시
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

    stage('Deploy to k3s (develop → ${K8S_NAMESPACE})') {
      when { branch 'develop' }
      agent { label 'docker' }
      steps {
        sh '''
          set -e
          # backend 이미지 교체 & 롤아웃
          docker run --rm -e KUBECONFIG=${KUBECONFIG_FILE} -v ${KUBECONFIG_FILE}:${KUBECONFIG_FILE}:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} set image deployment/backend backend=${BACKEND_IMAGE}:${IMAGE_TAG} --record

          docker run --rm -e KUBECONFIG=${KUBECONFIG_FILE} -v ${KUBECONFIG_FILE}:${KUBECONFIG_FILE}:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} rollout status deployment/backend --timeout=120s

          # frontend 이미지 교체 & 롤아웃
          docker run --rm -e KUBECONFIG=${KUBECONFIG_FILE} -v ${KUBECONFIG_FILE}:${KUBECONFIG_FILE}:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} set image deployment/frontend frontend=${FRONTEND_IMAGE}:${IMAGE_TAG} --record

          docker run --rm -e KUBECONFIG=${KUBECONFIG_FILE} -v ${KUBECONFIG_FILE}:${KUBECONFIG_FILE}:ro \
            bitnami/kubectl:1.29 \
            kubectl -n ${K8S_NAMESPACE} rollout status deployment/frontend --timeout=120s
        '''
      }
    }
  }

  post {
    success { echo "✅ develop -> ${params.K8S_NAMESPACE} / tag=${env.IMAGE_TAG} 배포 성공" }
    failure { echo "❌ 실패 (로그 확인)" }
    always  { cleanWs() }
  }
}
