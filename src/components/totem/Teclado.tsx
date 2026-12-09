"use client";

/** Teclado numérico grande, para digitar o CPF no tablet sem abrir o teclado do sistema. */
export function Teclado({ aoDigitar, aoApagar, aoLimpar, desabilitado }: { aoDigitar: (d: string) => void; aoApagar: () => void; aoLimpar: () => void; desabilitado?: boolean }) {
  const tecla =
    "flex h-[clamp(3.6rem,8.5vh,5rem)] items-center justify-center rounded-md bg-papel text-[clamp(1.6rem,3.6vh,2.1rem)] font-bold text-oliva-escuro ring-1 ring-linha transition-colors active:bg-oliva active:text-papel disabled:opacity-40 select-none touch-manipulation";
  return (
    <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Teclado numérico">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
        <button key={d} type="button" disabled={desabilitado} onClick={() => aoDigitar(d)} className={tecla}>
          {d}
        </button>
      ))}
      <button type="button" disabled={desabilitado} onClick={aoLimpar} className={`${tecla} !text-[clamp(0.95rem,2vh,1.1rem)] uppercase tracking-wider`}>
        Limpar
      </button>
      <button type="button" disabled={desabilitado} onClick={() => aoDigitar("0")} className={tecla}>
        0
      </button>
      <button type="button" disabled={desabilitado} onClick={aoApagar} className={tecla} aria-label="Apagar último número">
        <svg aria-hidden width="34" height="26" viewBox="0 0 34 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M11 2h20a1 1 0 0 1 1 1v20a1 1 0 0 1-1 1H11L2 13z" />
          <path d="M16 8.5l9 9M25 8.5l-9 9" />
        </svg>
      </button>
    </div>
  );
}
