FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/Asia/Seoul /etc/localtime && \
    npm install -g pnpm serve

COPY package.json pnpm-lock.yaml ./
RUN pnpm install

COPY . .

ARG VITE_API_URL=http://K13S401.p.ssafy.io:8081
ENV VITE_API_URL=${VITE_API_URL}

RUN pnpm run build

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]