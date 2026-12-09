"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import type { Estado } from "@/lib/cliente/acoesAdmin";
import { botao } from "@/lib/estilos";

const ITENS = [
  { href: "/admin", rotulo: "Painel" },
  { href: "/admin/codigos", rotulo: "Códigos" },
  { href: "/admin/presepios", rotulo: "Presépios" },
  { href: "/admin/resultados", rotulo: "Resultados" },
  { href: "/admin/configuracoes", rotulo: "Configurações" },
];

export function NavAdmin() {
  const atual = usePathname();
  return (
    <nav aria-label="Painel" className="-mx-1 flex gap-1 overflow-x-auto">
      {ITENS.map((i) => {
        const ativo = i.href === "/admin" ? atual === "/admin" : atual.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo ? "page" : undefined}
            className={`shrink-0 rounded-md px-3.5 py-2 text-[0.95rem] font-bold ${
              ativo ? "bg-oliva text-papel" : "text-oliva hover:bg-linho-escuro"
            }`}
          >
            {i.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}

export function Mensagem({ estado }: { estado: Estado }) {
  if (!estado) return null;
  if (estado.erro)
    return (
      <p role="alert" className="rounded-md bg-vermelho-claro px-3.5 py-2.5 text-[0.95rem] font-semibold text-vermelho-escuro">
        {estado.erro}
      </p>
    );
  if (estado.ok)
    return (
      <p role="status" className="rounded-md bg-oliva-claro px-3.5 py-2.5 text-[0.95rem] font-semibold text-oliva-escuro">
        {estado.ok}
      </p>
    );
  return null;
}

export function BotaoEnviar({ children, variante = "primario", className = "" }: { children: React.ReactNode; variante?: "primario" | "secundario" | "perigo"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={botao(variante, "m", className)}>
      {pending ? "Salvando…" : children}
    </button>
  );
}

export function Cartao({ titulo, descricao, children, className = "" }: { titulo: string; descricao?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg bg-papel p-5 ring-1 ring-linha sm:p-6 ${className}`}>
      <h2 className="text-[1.2rem] font-extrabold text-oliva-escuro">{titulo}</h2>
      {descricao && <div className="mt-1 text-[0.92rem] text-tinta-suave">{descricao}</div>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export const campoAdmin =
  "block w-full rounded-md border-2 border-linha bg-papel px-3 py-2.5 text-[1rem] text-tinta focus:border-oliva focus:outline-none focus:ring-4 focus:ring-dourado/30";
export const rotuloAdmin = "mb-1 block text-[0.92rem] font-bold text-oliva-escuro";
export const ajudaAdmin = "mt-1 text-[0.85rem] text-tinta-suave";
