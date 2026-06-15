import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  htmlLimitedBots: /.*/,
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
