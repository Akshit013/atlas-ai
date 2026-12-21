import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep tracing scoped to this project when another package-lock.json exists
  // in the parent directory (common on local development machines).
  outputFileTracingRoot: process.cwd()
};

export default nextConfig;
