FROM gradle:8.5-jdk21

WORKDIR /app

# Node.js 20.x 설치 (공식 저장소)
RUN apt-get update && \
    apt-get install -y tzdata curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    npm install -g pnpm && \
    ln -snf /usr/share/zoneinfo/Asia/Seoul /etc/localtime && \
    echo "Asia/Seoul" > /etc/timezone && \
    apt-get clean

COPY . .

# gradlew 실행 권한 부여
RUN chmod +x ./gradlew

RUN pnpm install && ./gradlew bootJar --no-daemon

EXPOSE 8080

CMD ["sh", "-c", "java -Duser.timezone=Asia/Seoul -jar build/libs/*.jar"]