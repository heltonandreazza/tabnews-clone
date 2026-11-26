import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Without this, Turbopack picks a
  // parent directory when another package-lock.json exists higher up.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
