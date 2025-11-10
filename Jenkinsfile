pipeline {
    agent any

    environment {
        SPRING_PROFILES_ACTIVE = 'dev'
        // 현재 브랜치에 따라 사용할 docker-compose 파일을 동적으로 결정합니다.
        COMPOSE_FILE = "${env.BRANCH_NAME == 'release' ? 'docker-compose.release.yml' : 'docker-compose.develop.yml'}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo '📥 소스 코드 체크아웃'
                checkout scm
            }
        }

        stage('Stop Previous Containers') {
            steps {
                echo '🛑 기존 컨테이너 중지 및 네트워크 정리'
                // .env 파일이 없어도 에러가 나지 않도록 touch 명령어를 먼저 실행합니다.
                sh '''
                    touch .env
                    docker-compose -f ${COMPOSE_FILE} down || true
                '''
            }
        }

        // =================================================================
        // =========== 여기가 핵심 변경 사항: 두 스테이지를 하나로 통합 ===========
        // =================================================================
        stage('Build & Deploy Application') {
            steps {
                echo '🔨 애플리케이션 서비스 빌드 및 배포 (Backend, Frontend, Redis)'
                withCredentials([
                    string(credentialsId: 'DEV_DB_USERNAME', variable: 'DEV_DB_USERNAME'),
                    string(credentialsId: 'DEV_DB_PASSWORD', variable: 'DEV_DB_PASSWORD'),
                    string(credentialsId: 'JWT_SECRET', variable: 'JWT_SECRET'),
                    string(credentialsId: 'AWS_S3_ACCESS_KEY', variable: 'AWS_S3_ACCESS_KEY'),
                    string(credentialsId: 'AWS_S3_SECRET_KEY', variable: 'AWS_S3_SECRET_KEY'),
                    string(credentialsId: 'AWS_S3_BUCKET_NAME', variable: 'AWS_S3_BUCKET_NAME'),
                    string(credentialsId: 'BLOCKCHAIN_RPC_URL', variable: 'BLOCKCHAIN_RPC_URL'),
                    string(credentialsId: 'BLOCKCHAIN_WS_URL', variable: 'BLOCKCHAIN_WS_URL'),
                    string(credentialsId: 'BLOCKCHAIN_CHAIN_ID', variable: 'BLOCKCHAIN_CHAIN_ID'),
                    string(credentialsId: 'WEB3AUTH_AUDIENCE', variable: 'WEB3AUTH_AUDIENCE'),
                    string(credentialsId: 'SERVER_WALLET_PRIVATE_KEY', variable: 'SERVER_WALLET_PRIVATE_KEY'),
                    string(credentialsId: 'MOAS_CONTRACT_ADDRESS', variable: 'MOAS_CONTRACT_ADDRESS'),
                    string(credentialsId: 'FORWARDER_CONTRACT_ADDRESS', variable: 'FORWARDER_CONTRACT_ADDRESS'),
                    string(credentialsId: 'TOSS_PAYMENTS_SECRET_KEY', variable: 'TOSS_PAYMENTS_SECRET_KEY'),
                    string(credentialsId: 'TOSS_PAYMENTS_API_URL', variable: 'TOSS_PAYMENTS_API_URL'),
                    string(credentialsId: 'REDIS_PASSWORD', variable: 'REDIS_PASSWORD'),
                    string(credentialsId: 'GMS_KEY', variable: 'GMS_KEY')
                ]) {
                    // sh 블록을 큰따옴표 세 개로 감싸서 변수 치환이 가능하도록 합니다.
                    sh """
                        # 1. .env 파일을 먼저 생성합니다.
                        echo "DEV_DB_USERNAME=${DEV_DB_USERNAME}" > .env
                        echo "DEV_DB_PASSWORD=${DEV_DB_PASSWORD}" >> .env
                        echo "JWT_SECRET=${JWT_SECRET}" >> .env
                        echo "AWS_S3_ACCESS_KEY=${AWS_S3_ACCESS_KEY}" >> .env
                        echo "AWS_S3_SECRET_KEY=${AWS_S3_SECRET_KEY}" >> .env
                        echo "AWS_S3_BUCKET_NAME=${AWS_S3_BUCKET_NAME}" >> .env
                        echo "BLOCKCHAIN_RPC_URL=${BLOCKCHAIN_RPC_URL}" >> .env
                        echo "BLOCKCHAIN_WS_URL=${BLOCKCHAIN_WS_URL}" >> .env
                        echo "BLOCKCHAIN_CHAIN_ID=${BLOCKCHAIN_CHAIN_ID}" >> .env
                        echo "WEB3AUTH_AUDIENCE=${WEB3AUTH_AUDIENCE}" >> .env
                        echo "SERVER_WALLET_PRIVATE_KEY=${SERVER_WALLET_PRIVATE_KEY}" >> .env
                        echo "MOAS_CONTRACT_ADDRESS=${MOAS_CONTRACT_ADDRESS}" >> .env
                        echo "FORWARDER_CONTRACT_ADDRESS=${FORWARDER_CONTRACT_ADDRESS}" >> .env
                        echo "TOSS_PAYMENTS_SECRET_KEY=${TOSS_PAYMENTS_SECRET_KEY}" >> .env
                        echo "TOSS_PAYMENTS_API_URL=${TOSS_PAYMENTS_API_URL}" >> .env
                        echo "REDIS_PASSWORD=${REDIS_PASSWORD}" >> .env
                        echo "GMS_KEY=${GMS_KEY}" >> .env

                        echo "[INFO] .env 파일 생성이 완료되었습니다."

                        # 2. 한 번의 명령어로 모든 애플리케이션 서비스를 빌드하고 실행합니다.
                        # --build 옵션은 소스 변경이 있는 이미지만 다시 빌드합니다.
                        docker-compose -f ${COMPOSE_FILE} up -d --build
                    """
                }
                echo '✅ 애플리케이션 서비스 배포 완료'
            }
        }

        stage('Deploy Monitoring') {
            steps {
                echo '🔨 모니터링 스택 배포 (Loki, Grafana, Promtail)'
                sh '''
                    # promtail-config.yml 파일 존재 확인
                    if [ ! -f promtail-config.yml ]; then
                        echo "❌ promtail-config.yml 파일이 없습니다!"
                        exit 1
                    fi
                    mkdir -p backend-logs
                '''
                withCredentials([
                    string(credentialsId: 'GRAFANA_ADMIN_PASSWORD', variable: 'GRAFANA_ADMIN_PASSWORD')
                ]) {
                    sh """
                        # Grafana 비밀번호를 .env 파일에 추가합니다.
                        echo "GRAFANA_ADMIN_PASSWORD=${GRAFANA_ADMIN_PASSWORD}" >> .env

                        # Loki, Grafana, Promtail 서비스를 실행합니다.
                        docker-compose -f ${COMPOSE_FILE} up -d loki grafana promtail
                    """
                }
                sh '''
                    sleep 3
                    echo "🔍 모니터링 스택 상태:"
                    docker ps | grep -E "promtail|loki|grafana"
                '''
                echo '✅ 모니터링 스택 배포 완료'
            }
        }

        stage('Cleanup') {
            steps {
                echo '🧹 미사용 Docker 리소스 정리'
                sh '''
                    # 보안을 위해 .env 파일을 즉시 삭제합니다.
                    rm -f .env
                    
                    # 사용하지 않는 도커 컨테이너, 네트워크, 이미지를 정리합니다.
                    docker system prune -f
                    docker image prune -af
                '''
            }
        }
    }

    post {
        success {
            echo '''
            ========================================
            ✅ MOAS 환경 배포 성공! (${env.BRANCH_NAME} branch)
            ========================================
            🔗 Release:
               - 프론트: https://k13s401.p.ssafy.io/
               - API: https://k13s401.p.ssafy.io/api
               - Swagger: https://k13s401.p.ssafy.io/swagger-ui
               - Grafana: https://k13s401.p.ssafy.io/grafana/

            🔗 Develop:
               - 프론트: https://k13s401.p.ssafy.io/dev
               - API: https://k13s401.p.ssafy.io/dev/api
               - Swagger: https://k13s401.p.ssafy.io/dev/swagger-ui
               - Grafana: https://k13s401.p.ssafy.io/dev/grafana/
            ========================================
            '''
        }
        failure {
            echo '❌ 배포 실패!'
            // 실패 원인 파악을 위해 로그를 더 길게 출력합니다.
            sh "docker-compose -f ${COMPOSE_FILE} logs --tail=200 || true"
        }
        always {
            // 빌드 완료 후 항상 현재 실행 중인 컨테이너 목록을 보여줍니다.
            echo "--- 최종 컨테이너 상태 ---"
            sh 'docker ps || true'
        }
    }
}