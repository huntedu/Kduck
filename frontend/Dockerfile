# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# public 폴더가 없어도 COPY 단계에서 실패하지 않도록 미리 만들어 둠
RUN mkdir -p public \
 && npm run build     # => .next/standalone, .next/static 생성 (output: 'standalone' 필요)

# ---- run ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
RUN apk add --no-cache libc6-compat

# Next standalone 산출물만 복사
# (build 단계에서 반드시 생성되도록 위에서 output: 'standalone' 보장)
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node","server.js"]
