import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",           // ✅ 이것 때문에 .next/standalone 생성됨
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
