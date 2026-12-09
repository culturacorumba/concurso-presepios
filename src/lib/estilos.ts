/** Classes dos componentes-base (botões, campos), centralizadas para manter o sistema consistente. */

type Variante = "primario" | "secundario" | "discreto" | "perigo";
type Tamanho = "g" | "m" | "p";

export function botao(variante: Variante = "primario", tamanho: Tamanho = "g", extra = "") {
  const base =
    "inline-flex items-center justify-center gap-2 font-bold uppercase tracking-[0.06em] text-center select-none " +
    "rounded-md transition-[background-color,color,box-shadow,transform] duration-150 active:translate-y-px " +
    "disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0";
  const tamanhos: Record<Tamanho, string> = {
    g: "min-h-14 px-6 text-[1.0625rem]",
    m: "min-h-12 px-5 text-[0.95rem]",
    p: "min-h-10 px-3.5 text-[0.8rem]",
  };
  const variantes: Record<Variante, string> = {
    primario: "bg-vermelho text-papel hover:bg-vermelho-escuro shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]",
    secundario: "bg-papel text-oliva ring-2 ring-inset ring-oliva hover:bg-oliva hover:text-papel",
    discreto: "bg-transparent text-oliva underline-offset-4 hover:underline normal-case tracking-normal font-semibold",
    perigo: "bg-papel text-vermelho ring-2 ring-inset ring-vermelho hover:bg-vermelho hover:text-papel",
  };
  return `${base} ${tamanhos[tamanho]} ${variantes[variante]} ${extra}`;
}

export const campo =
  "block w-full min-h-14 rounded-md border-2 border-linha bg-papel px-4 text-[1.375rem] font-semibold tracking-[0.04em] " +
  "text-tinta placeholder:text-tinta-suave/40 placeholder:font-normal transition-colors " +
  "focus:border-oliva focus:outline-none focus:ring-4 focus:ring-dourado/35 " +
  "aria-[invalid=true]:border-vermelho aria-[invalid=true]:bg-vermelho-claro/40";

export const rotulo = "block text-[1.0625rem] font-bold text-oliva-escuro mb-1.5";
