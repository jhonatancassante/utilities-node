/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Fora de /_next/static: o `next dev` serve ali um manifesto .js como
        // JSON, que o `nosniff` bloquearia.
        source: "/((?!_next/static).*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  outputFileTracingIncludes: {
    "/api/v1/migrations": ["./infra/migrations/**/*", "./package.json"],
  },
};

export default nextConfig;
