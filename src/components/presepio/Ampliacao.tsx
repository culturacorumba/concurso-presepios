"use client";

import { useEffect, useRef } from "react";
import type { Presepio } from "@/lib/tipos";
import { NOME_CATEGORIA, rotuloPresepio } from "@/lib/tipos";

/** Visualização ampliada: mostra a imagem inteira, sem cortes. */
export function Ampliacao({ presepio, aoFechar }: { presepio: Presepio | null; aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (presepio && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!presepio && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [presepio]);

  const src = presepio?.fotoUrl ?? presepio?.fotoThumbUrl;

  return (
    <dialog
      ref={ref}
      onClose={() => {
        document.documentElement.style.overflow = "";
        aoFechar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-label={presepio ? `${rotuloPresepio(presepio)} — fotografia ampliada` : undefined}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-[#1d1b0e]/90"
    >
      {presepio && (
        <div className="flex h-full w-full flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-papel">
            <p className="text-[1.05rem] font-bold">
              {rotuloPresepio(presepio)}
              <span className="ml-2 font-normal opacity-80">· {NOME_CATEGORIA[presepio.categoria]}</span>
            </p>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-papel px-4 font-bold text-oliva-escuro"
              autoFocus
            >
              <svg aria-hidden width="18" height="18" viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              Fechar
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center px-3 pb-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) ref.current?.close();
            }}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={`Fotografia do ${rotuloPresepio(presepio)} — ${NOME_CATEGORIA[presepio.categoria]}`}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <p className="rounded-md bg-papel/10 px-6 py-10 text-center text-papel">
                A fotografia deste presépio ainda não foi publicada.
              </p>
            )}
          </div>
          {presepio.descricao && (
            <p className="mx-auto max-w-2xl px-5 pb-5 text-center text-[0.95rem] text-papel/90">{presepio.descricao}</p>
          )}
        </div>
      )}
    </dialog>
  );
}
