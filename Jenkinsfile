pipeline {
    agent any
    
    environment {
        SPRING_PROFILES_ACTIVE = 'dev'
        COMPOSE_FILE = "${env.BRANCH_NAME == 'release' ? 'docker-compose.release.yml' : 'docker-compose.develop.yml'}"
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo '📥 소스 코드 체크아웃'
                checkout scm
            }
        }
        
        stage('Stop Containers') {
            steps {
                echo '🛑 기존 컨테이너 중지'
                sh '''
                    touch .env
                    docker-compose -f ${COMPOSE_FILE} down || true
                '''
            }
        }
        
        stage('Deploy Backend') {
            steps {
                echo '🔨 백엔드 빌드 & 배포'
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
                    sh """
                        echo 'DEV_DB_USERNAME=\${DEV_DB_USERNAME}' > .env
                        echo 'DEV_DB_PASSWORD=\${DEV_DB_PASSWORD}' >> .env
                        echo 'JWT_SECRET=\${JWT_SECRET}' >> .env
                        echo 'AWS_S3_ACCESS_KEY=\${AWS_S3_ACCESS_KEY}' >> .env
                        echo 'AWS_S3_SECRET_KEY=\${AWS_S3_SECRET_KEY}' >> .env
                        echo 'AWS_S3_BUCKET_NAME=\${AWS_S3_BUCKET_NAME}' >> .env
                        echo 'BLOCKCHAIN_RPC_URL=\${BLOCKCHAIN_RPC_URL}' >> .env
                        echo 'BLOCKCHAIN_WS_URL=\${BLOCKCHAIN_WS_URL}' >> .env
                        echo 'BLOCKCHAIN_CHAIN_ID=\${BLOCKCHAIN_CHAIN_ID}' >> .env
                        echo 'WEB3AUTH_AUDIENCE=\${WEB3AUTH_AUDIENCE}' >> .env
                        echo 'SERVER_WALLET_PRIVATE_KEY=\${SERVER_WALLET_PRIVATE_KEY}' >> .env
                        echo 'MOAS_CONTRACT_ADDRESS=\${MOAS_CONTRACT_ADDRESS}' >> .env
                        echo 'FORWARDER_CONTRACT_ADDRESS=\${FORWARDER_CONTRACT_ADDRESS}' >> .env
                        echo 'TOSS_PAYMENTS_SECRET_KEY=\${TOSS_PAYMENTS_SECRET_KEY}' >> .env
                        echo 'TOSS_PAYMENTS_API_URL=\${TOSS_PAYMENTS_API_URL}' >> .env
                        echo 'REDIS_PASSWORD=\${REDIS_PASSWORD}' >> .env
                        echo 'GMS_KEY=\${GMS_KEY}' >> .env
                        
                        docker-compose -f \${COMPOSE_FILE} down
                        docker-compose -f \${COMPOSE_FILE} up -d --build backend redis
                    """
                }
                echo '✅ 백엔드 배포 완료'
            }
        }
        
        stage('Deploy Frontend') {
            steps {
                echo '🔨 프론트엔드 빌드 & 배포'
                sh "docker-compose -f \${COMPOSE_FILE} up -d --build frontend"
                echo '✅ 프론트엔드 배포 완료'
            }
        }

        
        stage('Deploy Monitoring') {
            steps {
                echo '🔨 모니터링 스택 배포'
                
                sh '''
                    # 디렉토리로 생성된 경우만 제거
                    [ -d promtail-config.yml ] && rm -rf promtail-config.yml
                    
                    # promtail-config.yml 파일 존재 확인
                    if [ ! -f promtail-config.yml ]; then
                        echo "❌ promtail-config.yml 파일이 없습니다!"
                        exit 1
                    fi
                    
                    echo "📋 Promtail 설정 파일:"
                    ls -lh promtail-config.yml
                    mkdir -p backend-logs
                '''
                
                withCredentials([
                    string(credentialsId: 'GRAFANA_ADMIN_PASSWORD', variable: 'GRAFANA_ADMIN_PASSWORD')
                ]) {
                    sh """
                        # Loki & Grafana 시작
                        docker-compose -f \${COMPOSE_FILE} up -d loki grafana 2>/dev/null || echo "Loki/Grafana already running"
                        
                        # Promtail 시작
                        docker-compose -f \${COMPOSE_FILE} up -d promtail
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
                    rm -f .env
                    docker system prune -f
                    docker image prune -f
                '''
            }
        }
    }
    
    post {
        success {
            echo '''
            ========================================
            ✅ MOAS 환경 배포 성공!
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
            sh "docker-compose -f \${COMPOSE_FILE} logs --tail=50 || true"
        }
        always {
            sh 'docker ps || true'
        }
    }
}