import type { NextConfig } from "next";
const config: NextConfig = {
  experimental: {
    workerThreads: process.platform === "win32",
    useTypeScriptCli: process.platform !== "win32",
    cpus: 2,
  },
  outputFileTracingIncludes: {
    "/api/dictionary": ["./database/catalog.sqlite"],
    "/api/catalog": ["./database/catalog.sqlite"],
    "/api/school": ["./database/catalog.sqlite"],
  },
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), geolocation=(), microphone=(self)",
          },
        ],
      },
    ];
  },
};
export default config;
