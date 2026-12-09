"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NavAdmin } from "./Base";
import { asset } from "@/lib/base";
import { api } from "@/lib/cliente/api";

/** Estrutura do painel. Sem sessão de administrador, volta para o login. */
export function MolduraPainel({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [adm, setAdm] = useState<{ email: string } | null>(null);
  const a = api();

  useEffect(() => {
    if (!a) return;
    a.sessao()
      .then((s) => (s ? setAdm(s) : router.replace("/admin/login")))
      .catch(() => router.replace("/admin/login"));
  }, [a, router]);

  if (!a)
    return <p className="mx-auto max-w-xl px-6 py-24 text-center text-tinta-suave">Plataforma não configurada (ver README).</p>;
  if (!adm)
    return (
      <p className="flex-1 py-32 text-center font-semibold text-oliva" aria-busy="true">
        Verificando acesso…
      </p>
    );

  return (
    <div className="flex min-h-full flex-1 flex-col bg-linho">
      {a.modo === "demonstracao" && (
        <div className="bg-oliva px-4 py-1.5 text-center text-[0.8rem] font-semibold text-papel">
          Modo demonstração — dados fictícios, guardados só neste navegador.
        </div>
      )}
      <header className="border-b border-linha bg-papel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/estrela-vermelha.webp")} alt="" width={200} height={200} className="h-8 w-8" />
            <div className="leading-tight">
              <p className="text-[1rem] font-extrabold text-oliva-escuro">Concurso de Presépios 2026</p>
              <p className="text-[0.8rem] text-tinta-suave">Painel da organização</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="rounded-md px-3 py-2 text-[0.9rem] font-bold text-oliva hover:bg-linho-escuro">
              Ver site ↗
            </Link>
            <button
              onClick={async () => {
                await a.sair();
                router.replace("/admin/login");
              }}
              className="rounded-md px-3 py-2 text-[0.9rem] font-bold text-vermelho hover:bg-vermelho-claro"
            >
              Sair
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-2 sm:px-6">
          <NavAdmin />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
