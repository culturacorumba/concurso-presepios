"use client";

import { usePainel, EstadoPainel } from "../usePainel";
import Link from "next/link";
import { Cartao } from "@/components/admin/Base";
import { BarrasCategoria, ColunasDia } from "@/components/admin/Graficos";
import { classificar, formatarNumero } from "@/lib/classificacao";
import { dataHora } from "@/lib/tempo";
import { NOME_CATEGORIA } from "@/lib/tipos";
import { ROTULO_SITUACAO } from "@/components/admin/situacao";

export function PainelInicio() {
  const r = usePainel(async (a) => { const [c, ap] = await Promise.all([a.configuracaoCompleta(), a.apuracao()]); return { c, ap }; });
  if (!r.dados) return <EstadoPainel erro={r.erro} />;
  const { c, ap } = r.dados;
  const situacao = ap.situacao;
  const total = ap.totalParticipacoes;
  const trad = classificar(ap.presepios, "tradicional");
  const tema = classificar(ap.presepios, "tematico");
  const somaTrad = trad.reduce((s, p) => s + p.votos, 0);
  const somaTema = tema.reduce((s, p) => s + p.votos, 0);
  const consistente = somaTrad <= total && somaTema <= total;
  const brancoTrad = total - somaTrad;
  const brancoTema = total - somaTema;
  const rs = ROTULO_SITUACAO[situacao];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Painel</h1>
        <span className={`rounded-md px-3 py-1.5 text-[0.9rem] font-bold ${rs.cor}`}>{rs.texto}</span>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Participações concluídas", formatarNumero(total)],
          ["Total de votos", formatarNumero(somaTrad + somaTema)],
          ["Votos · Tradicional", formatarNumero(somaTrad)],
          ["Votos · Temático", formatarNumero(somaTema)],
        ].map(([rotulo, valor]) => (
          <div key={rotulo} className="rounded-lg bg-papel px-4 py-4 ring-1 ring-linha">
            <dt className="text-[0.85rem] font-semibold text-tinta-suave">{rotulo}</dt>
            <dd className="mt-1 text-[1.9rem] leading-none font-extrabold text-oliva-escuro tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-papel px-4 py-3 ring-1 ring-linha">
          <p className="text-[0.85rem] font-semibold text-tinta-suave">Abertura</p>
          <p className="font-bold text-oliva-escuro">{dataHora(c.votacaoInicio)}</p>
        </div>
        <div className="rounded-lg bg-papel px-4 py-3 ring-1 ring-linha">
          <p className="text-[0.85rem] font-semibold text-tinta-suave">Encerramento</p>
          <p className="font-bold text-oliva-escuro">{dataHora(c.votacaoFim)}</p>
        </div>
        <div className="rounded-lg bg-papel px-4 py-3 ring-1 ring-linha">
          <p className="text-[0.85rem] font-semibold text-tinta-suave">Não votaram na categoria</p>
          <p className={`font-bold ${consistente ? "text-oliva-escuro" : "text-vermelho"}`}>
            {consistente ? `Tradicional ${formatarNumero(brancoTrad)} · Temático ${formatarNumero(brancoTema)}` : "Divergência entre participações e votos"}
          </p>
        </div>
      </div>
      {!c.votacaoInicio && (
        <p className="rounded-md bg-dourado/20 px-4 py-3 text-[0.95rem] font-semibold text-dourado-escuro">
          O período de votação ainda não foi definido. <Link href="/admin/configuracoes" className="underline">Configurar agora</Link>
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao titulo={NOME_CATEGORIA.tradicional} descricao="Votos por presépio · percentual sobre os votos da categoria">
          <BarrasCategoria lista={trad} cor="vermelho" />
        </Cartao>
        <Cartao titulo={NOME_CATEGORIA.tematico} descricao="Votos por presépio · percentual sobre os votos da categoria">
          <BarrasCategoria lista={tema} cor="oliva" />
        </Cartao>
      </div>

      <Cartao titulo="Participações por dia" descricao="Horário de Campo Grande">
        <ColunasDia dias={ap.porDia} />
      </Cartao>

      <p className="text-[0.85rem] text-tinta-suave">
        Resultados parciais visíveis somente neste painel. Classificação completa e exportação em{" "}
        <Link href="/admin/resultados" className="font-bold text-oliva underline">Resultados</Link>.
      </p>
    </div>
  );
}
