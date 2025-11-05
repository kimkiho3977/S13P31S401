pipeline {
    agent any
    
    environment {
        SPRING_PROFILES_ACTIVE = 'dev'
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
                sh 'docker-compose down || true'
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
                    string(credentialsId: 'BLOCKCHAIN_CHAIN_ID', variable: 'BLOCKCHAIN_CHAIN_ID'),
                    string(credentialsId: 'WEB3AUTH_AUDIENCE', variable: 'WEB3AUTH_AUDIENCE'),
                    string(credentialsId: 'SERVER_WALLET_PRIVATE_KEY', variable: 'SERVER_WALLET_PRIVATE_KEY'),
                    string(credentialsId: 'MOAS_CONTRACT_ADDRESS', variable: 'MOAS_CONTRACT_ADDRESS'),
                    string(credentialsId: 'FORWARDER_CONTRACT_ADDRESS', variable: 'FORWARDER_CONTRACT_ADDRESS'),
                    string(credentialsId: 'TOSS_PAYMENTS_SECRET_KEY', variable: 'TOSS_PAYMENTS_SECRET_KEY'),
                    string(credentialsId: 'TOSS_PAYMENTS_API_URL', variable: 'TOSS_PAYMENTS_API_URL')
                ]) {
                    sh """
                        echo 'DEV_DB_USERNAME=${DEV_DB_USERNAME}' > .env
                        echo 'DEV_DB_PASSWORD=${DEV_DB_PASSWORD}' >> .env
                        echo 'JWT_SECRET=${JWT_SECRET}' >> .env
                        echo 'AWS_S3_ACCESS_KEY=${AWS_S3_ACCESS_KEY}' >> .env
                        echo 'AWS_S3_SECRET_KEY=${AWS_S3_SECRET_KEY}' >> .env
                        echo 'AWS_S3_BUCKET_NAME=${AWS_S3_BUCKET_NAME}' >> .env
                        echo 'BLOCKCHAIN_RPC_URL=${BLOCKCHAIN_RPC_URL}' >> .env
                        echo 'BLOCKCHAIN_CHAIN_ID=${BLOCKCHAIN_CHAIN_ID}' >> .env
                        echo 'WEB3AUTH_AUDIENCE=${WEB3AUTH_AUDIENCE}' >> .env
                        echo 'SERVER_WALLET_PRIVATE_KEY=${SERVER_WALLET_PRIVATE_KEY}' >> .env
                        echo 'MOAS_CONTRACT_ADDRESS=${MOAS_CONTRACT_ADDRESS}' >> .env
                        echo 'FORWARDER_CONTRACT_ADDRESS=${FORWARDER_CONTRACT_ADDRESS}' >> .env
                        echo 'TOSS_PAYMENTS_SECRET_KEY=${TOSS_PAYMENTS_SECRET_KEY}' >> .env
                        echo 'TOSS_PAYMENTS_API_URL=${TOSS_PAYMENTS_API_URL}' >> .env
                        
                        docker-compose down
                        docker-compose up -d --build backend redis
                    """
                }
                echo '✅ 백엔드 배포 완료'
            }
        }
        
        stage('Deploy Frontend') {
            steps {
                echo '🔨 프론트엔드 빌드 & 배포'
                sh 'docker-compose up -d --build frontend'
                echo '✅ 프론트엔드 배포 완료'
            }
        }
        
        stage('Deploy Monitoring') {
            steps {
                echo '🔨 모니터링 스택 배포'
                
                sh '''
                    rm -rf promtail-config.yml
                    
                    cat > promtail-config.yml << 'PROMTAILEOF'
server:
  http_listen_port: 9080
  grpc_listen_port: 0

positions:
  filename: /tmp/positions.yaml

clients:
  - url: http://moas-loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: moas-backend-logs
    static_configs:
      - targets:
          - localhost
        labels:
          job: moas-backend
          environment: dev
          __path__: /logs/spring*.log
    pipeline_stages:
      - json:
          expressions:
            level: level
            thread: thread
            logger: logger
            message: message
            stack_trace: stack_trace
      - timestamp:
          source: '@timestamp'
          format: RFC3339
PROMTAILEOF
                    
                    echo "📋 생성된 파일:"
                    ls -lh promtail-config.yml
                    mkdir -p backend-logs
                '''
                
                withCredentials([
                    string(credentialsId: 'GRAFANA_ADMIN_PASSWORD', variable: 'GRAFANA_ADMIN_PASSWORD')
                ]) {
                    sh '''
                        docker stop moas-promtail 2>/dev/null || true
                        docker rm moas-promtail 2>/dev/null || true
                        docker-compose up -d loki grafana promtail
                    '''
                }
                
                sh '''
                    sleep 5
                    echo "🔍 Promtail 상태:"
                    docker ps | grep promtail
                    echo ""
                    echo "📋 Promtail 로그:"
                    docker logs moas-promtail --tail 30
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
            🔗 백엔드:     http://K13S401.p.ssafy.io:8081
            🔗 프론트엔드: http://K13S401.p.ssafy.io:3000
            🔗 Grafana:    http://K13S401.p.ssafy.io:3001
            ========================================
            '''
        }
        failure {
            echo '❌ 배포 실패!'
            sh 'docker-compose logs --tail=50 || true'
        }
        always {
            sh 'docker ps || true'
        }
    }
}