/** Subpasta do site no GitHub Pages (ex.: "/concurso-presepios"). Vazio em domínio próprio. */
export const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/** Caminho de um arquivo de /public, com a subpasta do GitHub Pages. */
export function asset(caminho: string) {
  if (/^(https?:|data:|blob:)/.test(caminho)) return caminho;
  return `${BASE}${caminho.startsWith("/") ? "" : "/"}${caminho}`;
}
