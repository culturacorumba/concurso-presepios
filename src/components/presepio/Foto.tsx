import type { Presepio } from "@/lib/tipos";
import { rotuloPresepio, NOME_CATEGORIA } from "@/lib/tipos";

/** Área de foto com proporção fixa (4:5) — idêntica para todos os participantes. */
export function FotoPresepio({ presepio, prioridade = false, className = "" }: { presepio: Presepio; prioridade?: boolean; className?: string }) {
  const src = presepio.fotoThumbUrl ?? presepio.fotoUrl;
  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-linho-escuro ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Fotografia do ${rotuloPresepio(presepio)} — ${NOME_CATEGORIA[presepio.categoria]}`}
          loading={prioridade ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="@container absolute inset-0 flex flex-col items-center justify-center gap-2 text-tinta-suave/70">
          <svg aria-hidden width="40" height="40" className="h-auto w-[min(40px,45%)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="hidden text-center text-[0.8rem] font-semibold @[7.5rem]:block">Foto do participante</span>
        </div>
      )}
    </div>
  );
}
