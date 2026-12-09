/* Elementos gráficos da identidade (ponto cruz). Os bordados são recortes dos cards oficiais. */
import { asset } from "@/lib/base";

export function LinhaPontoCruz({ className = "", cor = "dourado" }: { className?: string; cor?: "dourado" | "vermelho" }) {
  return <div aria-hidden className={`${cor === "vermelho" ? "ponto-cruz-vermelho" : "ponto-cruz"} ${className}`} />;
}

/** Divisor do card: fileira de pontos — estrela dourada — fileira de pontos */
export function DivisorEstrela({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <div className="ponto-cruz flex-1" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/estrela-dourada.webp")} alt="" width={120} height={114} className="h-8 w-auto" />
      <div className="ponto-cruz flex-1" />
    </div>
  );
}

/** Três pontinhos "× × ×" do card */
export function TresPontos({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`inline-flex gap-1.5 align-middle ${className}`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} width="10" height="10" viewBox="0 0 10 10">
          <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ))}
    </span>
  );
}

/** Faixa vermelha de pontas recortadas, com bordas em ponto cruz dourado */
export function Faixa({ children, className = "", as: Tag = "p" }: { children: React.ReactNode; className?: string; as?: "p" | "h2" | "span" | "div" }) {
  return (
    <Tag className={`relative inline-block ${className}`}>
      <span className="faixa relative block bg-vermelho py-2.5 text-center font-extrabold uppercase tracking-[0.12em] text-papel">
        <span aria-hidden className="ponto-cruz absolute inset-x-[0.9em] top-0.5 h-[6px] bg-[length:8px_6px] opacity-90" />
        {children}
        <span aria-hidden className="ponto-cruz absolute inset-x-[0.9em] bottom-0.5 h-[6px] bg-[length:8px_6px] opacity-90" />
      </span>
    </Tag>
  );
}

export function Bordado({
  nome,
  className = "",
  espelhar = false,
}: {
  nome: "ramo-canto" | "estrela-dourada" | "estrela-grande" | "estrela-pequena" | "estrela-vermelha" | "bico-de-papagaio" | "raminho";
  className?: string;
  espelhar?: boolean;
}) {
  const dims: Record<string, [number, number]> = {
    "ramo-canto": [242, 254],
    "estrela-dourada": [120, 114],
    "estrela-grande": [110, 112],
    "estrela-pequena": [64, 70],
    "estrela-vermelha": [200, 200],
    "bico-de-papagaio": [480, 201],
    raminho: [420, 70],
  };
  const [w, h] = dims[nome];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(`/brand/${nome}.webp`)}
      alt=""
      aria-hidden
      width={w}
      height={h}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none select-none ${espelhar ? "-scale-x-100" : ""} ${className}`}
    />
  );
}
