import type { Situacao } from "@/lib/tipos";

export const ROTULO_SITUACAO: Record<Situacao, { texto: string; cor: string }> = {
  em_breve: { texto: "Antes da abertura", cor: "bg-dourado/25 text-dourado-escuro" },
  aberta: { texto: "Votação aberta", cor: "bg-oliva text-papel" },
  pausada: { texto: "Aberta · fora do horário diário", cor: "bg-oliva-claro text-oliva-escuro" },
  encerrada: { texto: "Encerrada · resultado não publicado", cor: "bg-vermelho-claro text-vermelho-escuro" },
  resultados: { texto: "Encerrada · resultado publicado", cor: "bg-vermelho text-papel" },
};
