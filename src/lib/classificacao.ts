import type { Categoria, PresepioComVotos } from "./tipos";

export interface Classificado extends PresepioComVotos {
  posicao: number; // classificação "1, 1, 3" em caso de empate
  percentual: number; // 0–100, sobre o total de participações
  empatado: boolean;
}

/**
 * Ordena por votos (decrescente). Empates recebem a mesma posição e são
 * sinalizados — o regulamento não define critério de desempate, então o
 * sistema não aplica nenhum (casos omissos: Comissão Organizadora).
 */
/** Percentual calculado sobre os votos válidos da categoria (quem não votou nela fica de fora). */
export function classificar(presepios: PresepioComVotos[], categoria: Categoria): Classificado[] {
  const lista = presepios
    .filter((p) => p.categoria === categoria)
    .sort((a, b) => b.votos - a.votos || a.codigo.localeCompare(b.codigo));
  const totalCategoria = lista.reduce((s, p) => s + p.votos, 0);
  const contagem = new Map<number, number>();
  for (const p of lista) contagem.set(p.votos, (contagem.get(p.votos) ?? 0) + 1);
  let posicao = 0;
  let anterior: number | null = null;
  return lista.map((p, i) => {
    if (p.votos !== anterior) {
      posicao = i + 1;
      anterior = p.votos;
    }
    return {
      ...p,
      posicao,
      percentual: totalCategoria > 0 ? (p.votos / totalCategoria) * 100 : 0,
      empatado: (contagem.get(p.votos) ?? 0) > 1,
    };
  });
}

export function formatarPercentual(v: number) {
  return `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function formatarNumero(v: number) {
  return v.toLocaleString("pt-BR");
}

export function ordinal(n: number) {
  return `${n}º`;
}
