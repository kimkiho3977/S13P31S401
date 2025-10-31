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
                    string(credentialsId: 'SERVER_WALLET_PRIVATE_KEY', variable: 'SERVER_WALLET_PRIVATE_KEY'),
                    string(credentialsId: 'MOAS_CONTRACT_ADDRESS', variable: 'MOAS_CONTRACT_ADDRESS'),
                    string(credentialsId: 'FORWARDER_CONTRACT_ADDRESS', variable: 'FORWARDER_CONTRACT_ADDRESS')
                ]) {
                    sh '''
                        # .env 파일 생성
                        cat > .env << 'EOF'
        DEV_DB_USERNAME=${DEV_DB_USERNAME}
        DEV_DB_PASSWORD=${DEV_DB_PASSWORD}
        JWT_SECRET=${JWT_SECRET}
        AWS_S3_ACCESS_KEY=${AWS_S3_ACCESS_KEY}
        AWS_S3_SECRET_KEY=${AWS_S3_SECRET_KEY}
        AWS_S3_BUCKET_NAME=${AWS_S3_BUCKET_NAME}
        BLOCKCHAIN_RPC_URL=${BLOCKCHAIN_RPC_URL}
        SERVER_WALLET_PRIVATE_KEY=${SERVER_WALLET_PRIVATE_KEY}
        MOAS_CONTRACT_ADDRESS=${MOAS_CONTRACT_ADDRESS}
        FORWARDER_CONTRACT_ADDRESS=${FORWARDER_CONTRACT_ADDRESS}
        SPRING_PROFILES_ACTIVE=dev
        EOF
                        
                        # 환경변수 주입 확인 (디버깅용)
                        echo "📋 생성된 .env 파일:"
                        cat .env | sed 's/=.*/=***/' # 비밀번호 마스킹하여 출력
                        
                        # Docker Compose 실행
                        docker-compose up -d --build backend redis
                        
                        # 컨테이너 환경변수 확인 (디버깅용)
                        echo "🔍 백엔드 컨테이너 환경변수 확인:"
                        docker exec moas-backend-dev env | grep -E "DB_USERNAME|JWT_SECRET|BLOCKCHAIN" || echo "환경변수를 찾을 수 없습니다"
                        
                        # 보안을 위해 .env 파일 삭제
                        rm -f .env
                    '''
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
                withCredentials([
                    string(credentialsId: 'GRAFANA_ADMIN_PASSWORD', variable: 'GRAFANA_ADMIN_PASSWORD')
                ]) {
                    sh 'docker-compose up -d loki grafana promtail'
                }
                echo '✅ 모니터링 스택 배포 완료'
            }
        }
        
        stage('Cleanup') {
            steps {
                echo '🧹 미사용 Docker 리소스 정리'
                sh '''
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