import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/elveda", destination: "/elveda/index.html" }];
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/elveda", headers: noindex },
      { source: "/elveda/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
