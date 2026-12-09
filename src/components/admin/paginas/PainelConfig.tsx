"use client";

import { usePainel, EstadoPainel } from "../usePainel";
import { FormMarcas, FormTextos, FormVotacao } from "@/components/admin/FormsConfig";
import { paraEntradaLocal } from "@/lib/tempo";

export function PainelConfig() {
  const r = usePainel(async (a) => a.configuracaoCompleta());
  if (!r.dados) return <EstadoPainel erro={r.erro} />;
  const c = r.dados;
  return (
    <div className="space-y-6">
      <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Configurações</h1>
      <FormVotacao
        v={{
          inicio: paraEntradaLocal(c.votacaoInicio),
          fim: paraEntradaLocal(c.votacaoFim),
          horarioInicio: c.horarioDiarioInicio ?? "",
          horarioFim: c.horarioDiarioFim ?? "",
          codigo: c.codigoPresencial ?? "",
          anoMaximo: c.anoNascimentoMaximo?.toString() ?? "",
          limite: c.limitePorOrigemHora?.toString() ?? "",
        }}
      />
      <FormTextos textos={c.textos} />
      <FormMarcas marcas={c.marcas} />
    </div>
  );
}
