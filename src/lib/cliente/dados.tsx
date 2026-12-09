"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DadosPublicos } from "../tipos";
import { api } from "./api";

type Estado =
  | { status: "carregando" }
  | { status: "nao_configurado" }
  | { status: "erro"; mensagem: string }
  | { status: "ok"; dados: DadosPublicos; demonstracao: boolean };

const Contexto = createContext<{ estado: Estado; recarregar: () => void }>({ estado: { status: "carregando" }, recarregar: () => {} });

/** Carrega uma vez, por página, os dados públicos do concurso (situação, textos, presépios). */
export function ProvedorDados({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ status: "carregando" });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    const a = api();
    if (!a) {
      Promise.resolve().then(() => ativo && setEstado({ status: "nao_configurado" }));
      return;
    }
    a.dadosPublicos()
      .then((dados) => ativo && setEstado({ status: "ok", dados, demonstracao: a.modo === "demonstracao" }))
      .catch((e) => {
        console.error(e);
        if (ativo) setEstado({ status: "erro", mensagem: "Não foi possível carregar o concurso agora. Verifique a conexão e tente novamente." });
      });
    return () => {
      ativo = false;
    };
  }, [versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return <Contexto.Provider value={{ estado, recarregar }}>{children}</Contexto.Provider>;
}

export function useDados() {
  return useContext(Contexto);
}
