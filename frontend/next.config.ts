// frontend/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",           // ✅ 이것 때문에 .next/standalone 생성됨
  eslint: { ignoreDuringBuilds: true },
  // 이미지 원격 도메인 허용: 카드 imgUrl (ipfs) 용
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.ipfs.w3s.link' },
      { protocol: 'https', hostname: 'w3s.link' },
      { protocol: "https", hostname: "w3s.link", pathname: "/ipfs/**" },
      { protocol: "https", hostname: "soboro-profile.s3.ap-southeast-2.amazonaws.com", pathname: "/profiles/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" }, // Mock 데이터용
      { protocol: "https", hostname: "randomuser.me", pathname: "/api/portraits/**" }, // Mock 데이터용
    ],
  },
};

export default nextConfig;