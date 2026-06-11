import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Pin the tracing root to this app: the demo lives inside a larger
  // workspace locally, and Next would otherwise pick the outer lockfile.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
