// frontend/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",           // ✅ 이것 때문에 .next/standalone 생성됨
  eslint: { ignoreDuringBuilds: true },
  // 이미지 원격 도메인 허용: 카드 imgUrl (ipfs) 용
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "w3s.link", pathname: "/ipfs/**" },
    ],
  },
};

export default nextConfig;