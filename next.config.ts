import type { NextConfig } from "next";

module.exports = {
  //allowedDevOrigins: ['192.168.100.192'],
  // allowedDevOrigins: ['172.26.240.1'],
  allowedDevOrigins: ['192.168.100.192'],
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
