import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/elveda", destination: "/elveda/index.html" }];
  },
};

export default nextConfig;
