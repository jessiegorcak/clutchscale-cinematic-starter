import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The removed demo's old page URL redirects to the Cinematic Hub.
      { source: "/cinematic/tower", destination: "/cinematic", permanent: false },
      { source: "/demo/tower", destination: "/cinematic", permanent: false },
    ];
  },
  reactStrictMode: true,
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei", "@react-three/postprocessing"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
