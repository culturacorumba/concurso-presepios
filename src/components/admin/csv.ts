import { classificar } from "@/lib/classificacao";
import { CATEGORIAS, NOME_CATEGORIA, type Apuracao } from "@/lib/tipos";

/** Baixa o resultado consolidado em CSV (sem nenhum dado pessoal). */
export function exportarCsv(ap: Apuracao) {
  const linhas = [["categoria", "posicao", "presepio", "votos", "percentual_da_categoria", "empate"].join(";")];
  for (const cat of CATEGORIAS) {
    for (const p of classificar(ap.presepios, cat)) {
      linhas.push([NOME_CATEGORIA[cat], p.posicao, `Presépio ${p.codigo}`, p.votos, p.percentual.toFixed(2).replace(".", ","), p.empatado ? "sim" : "nao"].join(";"));
    }
  }
  linhas.push("");
  linhas.push(`total de participacoes;${ap.totalParticipacoes}`);
  for (const cat of CATEGORIAS) {
    const soma = ap.presepios.filter((p) => p.categoria === cat).reduce((s, p) => s + p.votos, 0);
    linhas.push(`nao votou em ${NOME_CATEGORIA[cat]};${ap.totalParticipacoes - soma}`);
  }
  linhas.push(`gerado em;${new Date().toLocaleString("pt-BR", { timeZone: "America/Campo_Grande" })}`);
  const blob = new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resultado-concurso-presepios-2026.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
