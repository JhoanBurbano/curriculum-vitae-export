import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/projects/plataforma-growth-inmobiliario",
        destination: "/projects/million-real-estate",
        permanent: true,
      },
      // El caso de Cheaf dejó de titularse de forma anónima (§14). La URL antigua
      // sigue indexada y enlazada desde fuera: se redirige en vez de romperse.
      {
        source: "/projects/app-transaccional-delivery",
        destination: "/projects/cheaf-marketplace-mobile",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
