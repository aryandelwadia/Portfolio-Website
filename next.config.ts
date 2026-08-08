import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "motion",
      "gsap",
      "@react-three/fiber",
      "@react-three/drei",
    ],
  },
};

export default nextConfig;
