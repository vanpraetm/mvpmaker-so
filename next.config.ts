import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/elveda", destination: "/elveda/index.html" },
      { source: "/otto", destination: "/otto/index.html" },
      { source: "/eprocurement", destination: "/eprocurement/index.html" },
      { source: "/catan", destination: "/catan/index.html" },
    ];
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/elveda", headers: noindex },
      { source: "/elveda/:path*", headers: noindex },
      { source: "/otto", headers: noindex },
      { source: "/otto/:path*", headers: noindex },
      { source: "/eprocurement", headers: noindex },
      { source: "/eprocurement/:path*", headers: noindex },
      { source: "/catan", headers: noindex },
      { source: "/catan/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
