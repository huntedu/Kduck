# ---- build ----
FROM gradle:8.14.3-jdk17-alpine AS build
WORKDIR /workspace
COPY . .
# 테스트는 CI에서 수행한다고 가정 → 여기서는 빌드만
RUN gradle clean bootJar -x test

# ---- run ----
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# 1) Node/npm 설치 (Alpine 패키지)
RUN apk add --no-cache nodejs npm

# 2) ipfs-car 전역 설치
#    (버전을 고정하고 싶으면 'ipfs-car@<버전>'으로 명시하세요)
RUN npm i -g ipfs-car

# 3) 런타임에서 찾을 경로(선택이지만 명시 추천)
ENV IPFSCAR_PATH=/usr/local/bin/ipfs-car \
    NPX_PATH=/usr/bin/npx \
    JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -Duser.timezone=Asia/Seoul"

# 4) 앱 JAR 복사
COPY --from=build /workspace/build/libs/*.jar /app/app.jar

EXPOSE 8080
ENTRYPOINT ["sh","-c","java $JAVA_OPTS -jar /app/app.jar --spring.profiles.active=prod"]
