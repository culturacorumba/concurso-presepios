import { formatarNumero, formatarPercentual, type Classificado } from "@/lib/classificacao";

/** Barras horizontais de uma categoria (uma série só: sem legenda; o título nomeia). */
export function BarrasCategoria({ lista, cor }: { lista: Classificado[]; cor: "vermelho" | "oliva" }) {
  const max = Math.max(1, ...lista.map((p) => p.votos));
  const ordenada = [...lista].sort((a, b) => a.codigo.localeCompare(b.codigo));
  return (
    <ul className="space-y-2" role="list">
      {ordenada.map((p) => (
        <li key={p.id} className="group grid grid-cols-[2.6rem_1fr_5.5rem] items-center gap-2" title={`Presépio ${p.codigo}: ${formatarNumero(p.votos)} votos (${formatarPercentual(p.percentual)})`}>
          <span className="text-right text-[0.95rem] font-extrabold text-oliva-escuro tabular-nums">{p.codigo}</span>
          <span className="relative h-5 rounded-r-[4px] bg-linho-escuro/60">
            <span
              className={`absolute inset-y-0 left-0 rounded-r-[4px] ${cor === "vermelho" ? "bg-vermelho" : "bg-oliva"} group-hover:opacity-85`}
              style={{ width: `${(p.votos / max) * 100}%` }}
            />
          </span>
          <span className="text-right text-[0.9rem] text-tinta tabular-nums">
            {formatarNumero(p.votos)} <span className="text-tinta-suave">· {formatarPercentual(p.percentual)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Participações por dia (colunas). */
export function ColunasDia({ dias }: { dias: { dia: string; total: number }[] }) {
  if (!dias.length) return <p className="text-[0.95rem] text-tinta-suave">Ainda não há participações registradas.</p>;
  const max = Math.max(1, ...dias.map((d) => d.total));
  const rot = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  return (
    <div>
      <div className="flex h-40 items-end gap-[2px] border-b border-linha">
        {dias.map((d) => (
          <div key={d.dia} className="group relative flex h-full max-w-14 flex-1 items-end" title={`${rot(d.dia)}: ${formatarNumero(d.total)} participações`}>
            <div className="w-full rounded-t-[4px] bg-oliva group-hover:bg-oliva-escuro" style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px]">
        {dias.map((d, i) => (
          <span key={d.dia} className="max-w-14 flex-1 text-center text-[0.7rem] text-tinta-suave tabular-nums">
            {dias.length <= 14 || i % 2 === 0 ? rot(d.dia) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
