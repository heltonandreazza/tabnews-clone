import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Without this, Turbopack picks a
  // parent directory when another package-lock.json exists higher up.
  turbopack: {
    root: import.meta.dirname,
  },
  experimental: {
    // Put the CSS in a <style> tag in the HTML instead of a separate file. The
    // Tailwind CSS is small, and on slow mobile networks the extra request
    // delayed the first paint by about 0.5 s.
    inlineCss: true,
  },
};

export default nextConfig;
