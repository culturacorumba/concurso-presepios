import type { MetadataRoute } from "next";
import { BASE } from "@/lib/base";

export const dynamic = "force-static";

/** Permite "Adicionar à tela inicial" nos tablets e abrir em tela cheia, como um totem. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Concurso de Presépios 2026 — Votação",
    short_name: "Presépios 2026",
    start_url: `${BASE}/`,
    scope: `${BASE}/`,
    display: "fullscreen",
    orientation: "any",
    background_color: "#fbf4ea",
    theme_color: "#fbf4ea",
    icons: [
      { src: `${BASE}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${BASE}/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
  };
}
