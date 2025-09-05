# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# 필요 시 환경변수(빌드타임) 주입: ARG NEXT_PUBLIC_API_BASE_URL
RUN npm run build

# ---- run ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# 이미지 최적화(Sharp) 등 호환성 개선
RUN apk add --no-cache libc6-compat

# 정적/standalone 산출물만 복사
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

ENV PORT=3000
EXPOSE 3000
CMD ["node","server.js"]
