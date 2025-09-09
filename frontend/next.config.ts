import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ 빌드 시 ESLint 검사 무시
  },
  /* 다른 config 옵션 있으면 여기에 추가 */
};

export default nextConfig;
