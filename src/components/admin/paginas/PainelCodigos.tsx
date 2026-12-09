"use client";

import Link from "next/link";
import { useActionState } from "react";
import { usePainel, EstadoPainel } from "../usePainel";
import { BotaoEnviar, Cartao, Mensagem, ajudaAdmin, campoAdmin, rotuloAdmin } from "../Base";
import { gerarCodigos } from "@/lib/cliente/acoesAdmin";
import { api } from "@/lib/cliente/api";
import { botao } from "@/lib/estilos";
import { formatarNumero } from "@/lib/classificacao";
import { FUSO } from "@/lib/tempo";

const diaIso = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date(iso)) : new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date());
const diaBr = (dia: string) => (dia ? `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}` : "Qualquer dia");

async function baixarCsv(dia: string) {
  const lista = (await api()?.listarCodigos(dia)) ?? [];
  const linhas = ["dia;codigo;usado", ...lista.map((c) => `${diaBr(dia)};${c.codigo.slice(0, 4)}-${c.codigo.slice(4)};${c.usado ? "sim" : "nao"}`)];
  const blob = new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `codigos-votacao-${dia || "teste"}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function PainelCodigos() {
  const r = usePainel(async (a) => {
    const [c, resumo] = await Promise.all([a.configuracaoCompleta(), a.resumoCodigos()]);
    return { c, resumo };
  });
  const [estado, acao] = useActionState(gerarCodigos, null);
  if (!r.dados) return <EstadoPainel erro={r.erro} />;
  const { c, resumo } = r.dados;
  const total = resumo.reduce((s, d) => s + d.total, 0);
  const usados = resumo.reduce((s, d) => s + d.usados, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Códigos de votação</h1>
        <p className="mt-1 max-w-3xl text-[0.95rem] text-tinta-suave">
          Cada cartão tem um código de 8 números que vale <strong>um único voto</strong>, somente no dia impresso. A equipe entrega um cartão por
          pessoa no estande (adultos e crianças). Nenhum dado pessoal é pedido.
        </p>
      </div>

      <Cartao titulo="Gerar códigos" descricao="Gerar de novo para um dia já existente ADICIONA códigos (não substitui nem invalida os anteriores).">
        <form action={acao} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="de" className={rotuloAdmin}>Do dia</label>
              <input id="de" name="de" type="date" defaultValue={diaIso(c.votacaoInicio)} className={campoAdmin} />
            </div>
            <div>
              <label htmlFor="ate" className={rotuloAdmin}>Até o dia</label>
              <input id="ate" name="ate" type="date" defaultValue={diaIso(c.votacaoFim ? new Date(new Date(c.votacaoFim).getTime() - 60000).toISOString() : null)} className={campoAdmin} />
            </div>
            <div>
              <label htmlFor="por_dia" className={rotuloAdmin}>Quantidade por dia</label>
              <input id="por_dia" name="por_dia" type="number" min={1} max={3000} defaultValue={300} className={campoAdmin} />
              <p className={ajudaAdmin}>Ex.: 300 por dia × 12 dias = 3.600 cartões.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <BotaoEnviar>Gerar códigos</BotaoEnviar>
            <Mensagem estado={estado} />
          </div>
        </form>
      </Cartao>

      <Cartao titulo="Códigos por dia" descricao={`${formatarNumero(total)} gerados · ${formatarNumero(usados)} usados`}>
        {resumo.length === 0 ? (
          <p className="text-tinta-suave">Nenhum código gerado ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-[0.95rem]">
              <thead>
                <tr className="border-b border-linha text-[0.8rem] uppercase tracking-wider text-tinta-suave">
                  <th className="py-2 pr-3 font-bold">Dia</th>
                  <th className="py-2 pr-3 text-right font-bold">Gerados</th>
                  <th className="py-2 pr-3 text-right font-bold">Usados</th>
                  <th className="py-2 pr-3 text-right font-bold">Disponíveis</th>
                  <th className="py-2 font-bold" />
                </tr>
              </thead>
              <tbody>
                {resumo.map((d) => (
                  <tr key={d.dia || "x"} className="border-b border-linha/60">
                    <td className="py-2 pr-3 font-bold text-oliva-escuro">{diaBr(d.dia)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatarNumero(d.total)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatarNumero(d.usados)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatarNumero(d.total - d.usados)}</td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <Link href={`/admin/imprimir/?dia=${encodeURIComponent(d.dia)}`} target="_blank" className={botao("secundario", "p", "mr-2")}>
                        Imprimir
                      </Link>
                      <button type="button" onClick={() => baixarCsv(d.dia)} className={botao("discreto", "p")}>
                        CSV
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-[0.85rem] text-tinta-suave">
          <strong>Imprimir</strong> abre uma folha A4 com 24 cartões por página, pronta para recortar. <strong>CSV</strong> serve para diagramar os
          cartões em outro programa (ex.: mesclagem de dados no InDesign).
        </p>
      </Cartao>
    </div>
  );
}
