import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run build` writes the finished site to out/, ready for any static host.
  output: "export",
  // Each page becomes a folder with an index.html, so plain web servers find it.
  trailingSlash: true,
  // No server to resize images on. The art in public/art is already small webp.
  images: { unoptimized: true },
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
