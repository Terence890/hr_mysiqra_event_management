import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["10.212.28.201", "10.63.166.201", "10.133.50.201", "*.ngrok-free.app", "*.ngrok.io"],
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;


