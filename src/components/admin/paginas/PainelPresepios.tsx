"use client";

import { usePainel, EstadoPainel } from "../usePainel";
import { GerenciarPresepio } from "@/components/admin/GerenciarPresepio";
import { CATEGORIAS, NOME_CATEGORIA } from "@/lib/tipos";
import { restaurarOrdem } from "@/lib/cliente/acoesAdmin";

export function PainelPresepios() {
  const r = usePainel(async (a) => a.listarPresepios());
  if (!r.dados) return <EstadoPainel erro={r.erro} />;
  const presepios = r.dados;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Presépios</h1>
          <p className="mt-1 max-w-2xl text-[0.95rem] text-tinta-suave">
            Envie a fotografia oficial de cada participante. A imagem é reduzida automaticamente para carregar rápido no celular; a
            versão ampliada mostra a foto inteira, sem cortes. As setas mudam a ordem de apresentação no site.
          </p>
        </div>
        <form action={() => restaurarOrdem()}>
          <button className="rounded-md px-3 py-2 text-[0.88rem] font-bold text-oliva underline underline-offset-4">Restaurar ordem 01–07 / A–G</button>
        </form>
      </div>
      {CATEGORIAS.map((cat) => {
        const lista = presepios.filter((p) => p.categoria === cat);
        const comFoto = lista.filter((p) => p.fotoUrl).length;
        return (
          <section key={cat}>
            <h2 className="mb-3 text-[1.25rem] font-extrabold text-oliva">
              {NOME_CATEGORIA[cat]} <span className="text-[0.95rem] font-semibold text-tinta-suave">· {comFoto} de {lista.length} com foto</span>
            </h2>
            <ul className="grid gap-3 lg:grid-cols-2">
              {lista.map((p, i) => (
                <GerenciarPresepio key={p.id} presepio={p} primeiro={i === 0} ultimo={i === lista.length - 1} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
