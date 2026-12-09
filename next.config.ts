import type { NextConfig } from "next";

/**
 * Site estático para o GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH = nome do repositório com barra (ex.: "/concurso-presepios")
 * quando o endereço for usuario.github.io/concurso-presepios. Em domínio próprio, deixe vazio.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
