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
        
        stage('Load Credentials') {
            steps {
                script {
                    echo '🔐 환경변수 로드 중...'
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
                        string(credentialsId: 'FORWARDER_CONTRACT_ADDRESS', variable: 'FORWARDER_CONTRACT_ADDRESS'),
                        string(credentialsId: 'GRAFANA_ADMIN_PASSWORD', variable: 'GRAFANA_ADMIN_PASSWORD')
                    ]) {
                        env.DEV_DB_USERNAME = DB_USER
                        env.DEV_DB_PASSWORD = DB_PASS
                        env.JWT_SECRET = JWT
                        env.AWS_S3_ACCESS_KEY = S3_ACCESS
                        env.AWS_S3_SECRET_KEY = S3_SECRET
                        env.AWS_S3_BUCKET_NAME = S3_BUCKET
                        env.BLOCKCHAIN_RPC_URL = RPC_URL
                        env.SERVER_WALLET_PRIVATE_KEY = WALLET_KEY
                        env.MOAS_CONTRACT_ADDRESS = MOAS_ADDR
                        env.FORWARDER_CONTRACT_ADDRESS = FORWARDER_ADDR
                        env.GRAFANA_ADMIN_PASSWORD = GRAFANA_PASS
                    }
                    echo '✅ 환경변수 로드 완료'
                }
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
                sh '''
                    export SPRING_PROFILES_ACTIVE=${SPRING_PROFILES_ACTIVE}
                    export DEV_DB_USERNAME=${DEV_DB_USERNAME}
                    export DEV_DB_PASSWORD=${DEV_DB_PASSWORD}
                    export JWT_SECRET=${JWT_SECRET}
                    export AWS_S3_ACCESS_KEY=${AWS_S3_ACCESS_KEY}
                    export AWS_S3_SECRET_KEY=${AWS_S3_SECRET_KEY}
                    export AWS_S3_BUCKET_NAME=${AWS_S3_BUCKET_NAME}
                    export BLOCKCHAIN_RPC_URL=${BLOCKCHAIN_RPC_URL}
                    export SERVER_WALLET_PRIVATE_KEY=${SERVER_WALLET_PRIVATE_KEY}
                    export MOAS_CONTRACT_ADDRESS=${MOAS_CONTRACT_ADDRESS}
                    export FORWARDER_CONTRACT_ADDRESS=${FORWARDER_CONTRACT_ADDRESS}
                    
                    docker-compose up -d --build backend redis
                '''
                sleep 30
                sh 'curl -f http://localhost:8081/actuator/health || exit 1'
                echo '✅ 백엔드 배포 완료'
            }
        }
        
        stage('Deploy Frontend') {
            steps {
                echo '🔨 프론트엔드 빌드 & 배포'
                sh 'docker-compose up -d --build frontend'
                sleep 10
                sh 'curl -f http://localhost:3000 || exit 1'
                echo '✅ 프론트엔드 배포 완료'
            }
        }
        
        stage('Deploy Monitoring') {
            steps {
                echo '🔨 모니터링 스택 배포 (Loki, Grafana, Promtail)'
                sh '''
                    export GRAFANA_ADMIN_PASSWORD=${GRAFANA_ADMIN_PASSWORD}
                    docker-compose up -d loki grafana promtail
                '''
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
            ✅ MOAS DEV 환경 배포 성공!
            ========================================
            🔗 백엔드:     http://K13S401.p.ssafy.io:8081
            🔗 프론트엔드: http://K13S401.p.ssafy.io:3000
            🔗 Grafana:    http://K13S401.p.ssafy.io:3001
            ========================================
            '''
        }
        failure {
            echo '❌ MOAS DEV 환경 배포 실패!'
            sh 'docker-compose logs --tail=50'
        }
        always {
            sh 'docker ps'
        }
    }
}