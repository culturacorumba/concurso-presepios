"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { BotaoEnviar, Mensagem, campoAdmin, rotuloAdmin } from "@/components/admin/Base";
import { asset } from "@/lib/base";
import { api } from "@/lib/cliente/api";
import type { Estado } from "@/lib/cliente/acoesAdmin";

export function FormLogin() {
  const router = useRouter();
  const a = api();

  useEffect(() => {
    a?.sessao().then((s) => s && router.replace("/admin"));
  }, [a, router]);

  const [estado, acao] = useActionState(async (_: Estado, fd: FormData): Promise<Estado> => {
    if (!a) return { erro: "Plataforma não configurada (ver README)." };
    try {
      const erro = await a.entrar("", String(fd.get("senha") ?? ""));
      if (erro) return { erro };
    } catch {
      return { erro: "Sem conexão com a planilha. Tente novamente." };
    }
    router.replace("/admin");
    return null;
  }, null);

  const demonstracao = a?.modo === "demonstracao";
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/brand/titulo-concurso.webp")} alt="Concurso de Presépios 2026" width={1100} height={371} className="mx-auto w-56" />
        <h1 className="mt-6 text-center text-[1.4rem] font-extrabold text-oliva">Painel da organização</h1>
        <form action={acao} className="mt-6 space-y-4 rounded-lg bg-papel p-6 ring-1 ring-linha">
          {demonstracao && (
            <p className="rounded-md bg-oliva-claro px-3 py-2 text-[0.88rem] text-oliva-escuro">
              Modo demonstração: senha <strong>demo</strong>.
            </p>
          )}
          <div>
            <label htmlFor="senha" className={rotuloAdmin}>Senha da organização</label>
            <input id="senha" name="senha" type="password" autoComplete="current-password" required className={campoAdmin} />
          </div>
          <Mensagem estado={estado} />
          <BotaoEnviar className="w-full">Entrar</BotaoEnviar>
        </form>
      </div>
    </main>
  );
}
