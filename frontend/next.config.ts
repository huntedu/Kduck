// frontend/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",           // ✅ 이것 때문에 .next/standalone 생성됨
  eslint: { ignoreDuringBuilds: true },
  // 이미지 원격 도메인 허용: 카드 imgUrl (ipfs) 용
  images: {
    domains: [
      'soboro-profile.s3.ap-southeast-2.amazonaws.com',
    ],
    remotePatterns: [
      // 기존 (정적 게이트웨이 경로형: https://w3s.link/ipfs/<cid>/...)
      // { protocol: "https", hostname: "w3s.link", pathname: "/ipfs/**" },
      { protocol: "https", hostname: "*.ipfs.w3s.link", pathname: "/**" },
      { protocol: "https", hostname: "soboro-profile.s3.ap-southeast-2.amazonaws.com", pathname: "/profiles/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
      { protocol: "https", hostname: "randomuser.me", pathname: "/api/portraits/**" },
    ],
  },
};

export default nextConfig;