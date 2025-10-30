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
                        string(credentialsId: 'dev-db-username', variable: 'DB_USER'),
                        string(credentialsId: 'dev-db-password', variable: 'DB_PASS'),
                        string(credentialsId: 'jwt-secret', variable: 'JWT'),
                        string(credentialsId: 'aws-s3-access-key', variable: 'S3_ACCESS'),
                        string(credentialsId: 'aws-s3-secret-key', variable: 'S3_SECRET'),
                        string(credentialsId: 'aws-s3-bucket-name', variable: 'S3_BUCKET'),
                        string(credentialsId: 'blockchain-rpc-url', variable: 'RPC_URL'),
                        string(credentialsId: 'server-wallet-private-key', variable: 'WALLET_KEY'),
                        string(credentialsId: 'moas-contract-address', variable: 'MOAS_ADDR'),
                        string(credentialsId: 'forwarder-contract-address', variable: 'FORWARDER_ADDR'),
                        string(credentialsId: 'grafana-admin-password', variable: 'GRAFANA_PASS')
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