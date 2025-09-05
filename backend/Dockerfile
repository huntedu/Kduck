# ---- build ----
FROM gradle:8.14.3-jdk17-alpine AS build
WORKDIR /workspace
COPY . .
# 테스트는 CI에서 돌린다는 가정, 여기선 빌드만 단순화
RUN gradle clean bootJar -x test

# ---- run ----
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
# 빌드 산출물 jar 하나만 복사(스냅샷/버전명 상관없이 가장 큰 jar를 app.jar로 사용)
COPY --from=build /workspace/build/libs/*.jar /app/app.jar
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -Duser.timezone=Asia/Seoul"
EXPOSE 8080
ENTRYPOINT ["sh","-c","java $JAVA_OPTS -jar /app/app.jar --spring.profiles.active=prod"]
