"use client";

import { usePainel, EstadoPainel } from "../usePainel";
import { Cartao } from "@/components/admin/Base";
import { FormPremiados } from "@/components/admin/FormsResultado";
import { FotoPresepio } from "@/components/presepio/Foto";
import { classificar, formatarNumero, formatarPercentual, ordinal } from "@/lib/classificacao";
import { botao } from "@/lib/estilos";
import { exportarCsv } from "../csv";
import { CATEGORIAS, NOME_CATEGORIA } from "@/lib/tipos";

export function PainelResultados() {
  const r = usePainel(async (a) => { const [c, ap] = await Promise.all([a.configuracaoCompleta(), a.apuracao()]); return { c, ap }; });
  if (!r.dados) return <EstadoPainel erro={r.erro} />;
  const { c, ap } = r.dados;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Resultados</h1>
          <p className="text-[0.92rem] text-tinta-suave">
            {formatarNumero(ap.totalParticipacoes)} participações · apuração em tempo real · votos registrados não podem ser editados
          </p>
        </div>
        <button type="button" onClick={() => exportarCsv(ap)} className={botao("secundario", "m")}>Exportar CSV</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {CATEGORIAS.map((cat) => {
          const lista = classificar(ap.presepios, cat);
          const branco = ap.totalParticipacoes - lista.reduce((s, p) => s + p.votos, 0);
          return (
            <Cartao key={cat} titulo={NOME_CATEGORIA[cat]}>
              <table className="w-full text-left text-[0.95rem]">
                <thead>
                  <tr className="border-b border-linha text-[0.8rem] uppercase tracking-wider text-tinta-suave">
                    <th className="py-2 pr-2 font-bold">Pos.</th>
                    <th className="py-2 pr-2 font-bold">Presépio</th>
                    <th className="py-2 pr-2 text-right font-bold">Votos</th>
                    <th className="py-2 text-right font-bold">%</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((p) => (
                    <tr key={p.id} className={`border-b border-linha/60 ${p.posicao <= c.premiadosPorCategoria && p.votos > 0 ? "bg-vermelho-claro/40" : ""}`}>
                      <td className="py-2 pr-2 font-extrabold text-oliva-escuro">
                        {ordinal(p.posicao)}
                        {p.empatado && <span className="ml-1 text-[0.7rem] font-bold text-dourado-escuro uppercase">empate</span>}
                      </td>
                      <td className="py-2 pr-2">
                        <span className="flex items-center gap-2.5">
                          <span className="w-9 shrink-0 overflow-hidden rounded-sm"><FotoPresepio presepio={p} /></span>
                          <span className="font-bold">Presépio {p.codigo}</span>
                        </span>
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums">{formatarNumero(p.votos)}</td>
                      <td className="py-2 text-right tabular-nums">{formatarPercentual(p.percentual)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-[0.9rem] text-tinta-suave">
                Não votaram nesta categoria: <strong className="text-oliva-escuro tabular-nums">{formatarNumero(branco)}</strong> · percentual sobre os votos da categoria
              </p>
            </Cartao>
          );
        })}
      </div>

      <Cartao
        titulo="Colocações em destaque"
        descricao="Os resultados aparecem somente neste painel. A divulgação é feita pela organização (CSV acima)."
      >
        <div className="space-y-6">
          <FormPremiados valor={c.premiadosPorCategoria} />
          <p className="text-[0.85rem] text-tinta-suave">
            Edital nº 016/2026, item 18: premiação para os três primeiros colocados de cada categoria. O sistema não aplica critério de desempate;
            empates são sinalizados para decisão da organização.
          </p>
        </div>
      </Cartao>
    </div>
  );
}
