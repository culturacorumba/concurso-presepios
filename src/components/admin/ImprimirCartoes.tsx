"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { asset } from "@/lib/base";
import { api } from "@/lib/cliente/api";

const POR_PAGINA = 24; // 3 colunas × 8 linhas em A4

/** Folhas A4 com os cartões de votação de um dia, prontas para imprimir e recortar. */
export function ImprimirCartoes() {
  const router = useRouter();
  const dia = useSearchParams().get("dia") ?? "";
  const [erro, setErro] = useState<string | null>(null);
  const [todos, setTodos] = useState<{ codigo: string; usado: boolean }[] | null>(null);
  const [inicio, setInicio] = useState(1);
  const [quantidade, setQuantidade] = useState(400);

  useEffect(() => {
    const a = api();
    if (!a) return;
    a.sessao()
      .then((s) => {
        if (!s) return router.replace("/admin/login");
        return a.listarCodigos(dia).then((l) => setTodos(l));
      })
      .catch(() => setErro("Não foi possível carregar os códigos."));
  }, [dia, router]);


  const diaBr = dia ? `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}` : "qualquer dia (teste)";
  // Numeração fixa (ordem em que foram gerados): o lote "do nº 401" é sempre o mesmo, sem repetir cartões.
  const total = todos?.length ?? 0;
  const de = Math.min(Math.max(1, inicio || 1), Math.max(total, 1));
  const ate = Math.min(total, de + Math.max(1, quantidade || 1) - 1);
  const lote = (todos ?? []).slice(de - 1, ate).map((c, i) => ({ ...c, numero: de + i }));
  const paginas: (typeof lote)[] = [];
  for (let i = 0; i < lote.length; i += POR_PAGINA) paginas.push(lote.slice(i, i + POR_PAGINA));

  return (
    <div className="bg-[#e9e4da] print:bg-white">
      <style>{`
        @page { size: A4; margin: 10mm; }
        @media print { .nao-imprimir { display: none !important; } .folha { box-shadow: none !important; margin: 0 !important; } }
      `}</style>
      <div className="nao-imprimir sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-linha bg-papel px-5 py-3">
        <div>
          <p className="font-extrabold text-oliva-escuro">Cartões de votação — {diaBr}</p>
          <p className="text-[0.85rem] text-tinta-suave">
            {todos
              ? `${total} códigos neste dia · imprimindo nº ${de} a ${ate} (${lote.length} cartões, ${paginas.length} ${paginas.length === 1 ? "folha" : "folhas"} A4)`
              : "Carregando…"}{" "}
            · use “Tamanho real / 100%”.
          </p>
          {todos && ate < total && (
            <p className="text-[0.85rem] font-semibold text-oliva">Próximo lote: comece no nº {ate + 1}.</p>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-[0.85rem] font-semibold text-oliva-escuro">
            Do cartão nº
            <input type="number" min={1} max={total || 1} value={inicio} onChange={(e) => setInicio(Number(e.target.value))} className="ml-2 w-24 rounded-md border-2 border-linha bg-papel px-2 py-1.5" />
          </label>
          <label className="text-[0.85rem] font-semibold text-oliva-escuro">
            Quantidade
            <input type="number" min={1} max={3000} step={24} value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} className="ml-2 w-24 rounded-md border-2 border-linha bg-papel px-2 py-1.5" />
          </label>
          <button onClick={() => window.print()} disabled={!lote.length} className="rounded-md bg-vermelho px-5 py-2.5 font-bold uppercase tracking-wider text-papel disabled:opacity-40">
            Imprimir
          </button>
        </div>
      </div>
      {erro && <p className="nao-imprimir p-6 font-semibold text-vermelho">{erro}</p>}

      <div className="py-6 print:py-0">
        {paginas.map((pagina, n) => (
          <section
            key={n}
            className="folha mx-auto mb-6 grid bg-white shadow-md print:mb-0"
            style={{ width: "190mm", height: "277mm", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(8, 1fr)", breakAfter: "page" }}
          >
            {pagina.map(({ codigo: c, numero }) => (
              <article
                key={c}
                className="flex flex-col items-center justify-center border border-dashed border-[#b9ad95] px-[3mm] text-center"
                style={{ breakInside: "avoid" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/brand/titulo-concurso.webp")} alt="" style={{ width: "30mm", height: "auto" }} />
                <p style={{ fontSize: "6.5pt", letterSpacing: "0.12em" }} className="mt-[0.6mm] font-bold text-oliva uppercase">
                  Votação popular · Jardim de Natal
                </p>
                <p style={{ fontSize: "19pt", letterSpacing: "0.06em" }} className="mt-[1mm] leading-none font-extrabold text-vermelho tabular-nums">
                  {c.slice(0, 4)} {c.slice(4)}
                </p>
                <p style={{ fontSize: "6.5pt" }} className="mt-[1.2mm] text-tinta">
                  Válido somente em <strong>{diaBr}</strong> · uso único
                </p>
                <p style={{ fontSize: "5pt" }} className="mt-[0.4mm] text-tinta-suave tabular-nums">
                  nº {String(numero).padStart(4, "0")}
                </p>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
