"use client";

import { useActionState } from "react";
import { salvarPremiados } from "@/lib/cliente/acoesAdmin";
import { BotaoEnviar, Mensagem, campoAdmin, rotuloAdmin } from "./Base";

export function FormPremiados({ valor }: { valor: number }) {
  const [estado, acao] = useActionState(salvarPremiados, null);
  return (
    <form action={acao} className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="premiados" className={rotuloAdmin}>Colocações em destaque por categoria</label>
        <input id="premiados" name="premiados" type="number" min={1} max={7} defaultValue={valor} className={`${campoAdmin} w-24`} />
      </div>
      <BotaoEnviar variante="secundario">Salvar</BotaoEnviar>
      <Mensagem estado={estado} />
    </form>
  );
}
