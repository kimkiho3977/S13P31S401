FROM gradle:8.5-jdk21

WORKDIR /app

RUN apt-get update && \
    apt-get install -y tzdata curl nodejs npm && \
    npm install -g pnpm && \
    ln -snf /usr/share/zoneinfo/Asia/Seoul /etc/localtime && \
    echo "Asia/Seoul" > /etc/timezone && \
    apt-get clean

COPY . .

RUN pnpm install && ./gradlew bootJar --no-daemon

EXPOSE 8080

CMD ["sh", "-c", "java -Duser.timezone=Asia/Seoul -jar build/libs/*.jar"]