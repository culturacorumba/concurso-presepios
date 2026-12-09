"use client";

import { useEffect, useState } from "react";
import { api, type Api } from "@/lib/cliente/api";
import { EVENTO_ATUALIZAR } from "@/lib/cliente/acoesAdmin";

/** Carrega dados do painel e recarrega sozinho depois de cada alteração salva. */
export function usePainel<T>(carregar: (a: Api) => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let ativo = true;
    const buscar = () => {
      const a = api();
      if (!a) return;
      carregar(a)
        .then((d) => {
          if (!ativo) return;
          setDados(d);
          setErro(null);
        })
        .catch((e) => {
          console.error(e);
          if (ativo) setErro("Não foi possível carregar os dados. Atualize a página ou entre novamente.");
        });
    };
    buscar();
    window.addEventListener(EVENTO_ATUALIZAR, buscar);
    return () => {
      ativo = false;
      window.removeEventListener(EVENTO_ATUALIZAR, buscar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { dados, erro };
}

export function EstadoPainel({ erro }: { erro: string | null }) {
  if (erro) return <p className="rounded-md bg-vermelho-claro px-4 py-3 font-semibold text-vermelho-escuro">{erro}</p>;
  return (
    <p className="py-20 text-center font-semibold text-oliva" aria-busy="true">
      Carregando…
    </p>
  );
}
