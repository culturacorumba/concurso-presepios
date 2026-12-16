"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bordado, DivisorEstrela, Faixa } from "@/components/marca/Ornamentos";
import { Ampliacao } from "@/components/presepio/Ampliacao";
import { FotoPresepio } from "@/components/presepio/Foto";
import { api } from "@/lib/cliente/api";
import { useDados } from "@/lib/cliente/dados";
import { MARCAS_ARQUIVO } from "@/lib/padroes";
import { horarioCurto, dataPorExtenso, horaCurta } from "@/lib/tempo";
import type { Categoria, DadosPublicos, Presepio, ProblemaCodigo } from "@/lib/tipos";
import { NENHUM, NOME_CATEGORIA } from "@/lib/tipos";
import { cpfValido, mascararCpf, somenteDigitos } from "@/lib/cpf";
import { Teclado } from "./Teclado";

/**
 * TOTEM DE VOTAÇÃO (tablets no estande)
 * CPF (um voto por pessoa) → escolha dos presépios na mesma tela → confirmar → volta ao início.
 */

const CHAVE_CODIGO = "presepios-2026-codigo-tablet";
const VOLTA_AUTOMATICA_S = 6;
const INATIVIDADE_S = 90;
const DIGITOS = 11;
const mascarar = mascararCpf;

type Tela =
  | { tipo: "cpf" }
  | { tipo: "escolha" }
  | { tipo: "sucesso"; tradicional: string; tematico: string }
  | { tipo: "usado" };

function servico() {
  const a = api();
  if (!a) throw new Error("Plataforma não configurada");
  return a;
}

function lerCodigo() {
  try {
    return localStorage.getItem(CHAVE_CODIGO) ?? "";
  } catch {
    return "";
  }
}

export function Totem() {
  const { estado, recarregar } = useDados();

  // Atualiza situação e fotos de tempos em tempos (abre/fecha sozinho no horário).
  useEffect(() => {
    const id = setInterval(recarregar, 60_000);
    return () => clearInterval(id);
  }, [recarregar]);

  // Mantém a tela do tablet acesa (quando o navegador permite).
  useEffect(() => {
    let trava: { release: () => Promise<void> } | null = null;
    const pedir = async () => {
      try {
        const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
        trava = (await nav.wakeLock?.request("screen")) ?? null;
      } catch {}
    };
    pedir();
    const aoVoltar = () => document.visibilityState === "visible" && pedir();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      document.removeEventListener("visibilitychange", aoVoltar);
      trava?.release().catch(() => {});
    };
  }, []);

  if (estado.status === "carregando") return <Centro><p className="text-xl font-semibold text-oliva">Carregando…</p></Centro>;
  if (estado.status === "nao_configurado")
    return <Centro><Aviso titulo="Plataforma em configuração" texto="O endereço da planilha (NEXT_PUBLIC_API_URL) não foi definido. Veja o README." /></Centro>;
  if (estado.status === "erro")
    return (
      <Centro>
        <Aviso titulo="Sem conexão" texto="Não foi possível falar com a planilha. Verifique a internet do tablet." />
        <button onClick={recarregar} className="mt-8 rounded-md bg-vermelho px-8 py-4 text-lg font-bold uppercase tracking-wider text-papel">
          Tentar novamente
        </button>
      </Centro>
    );

  return <TotemConectado dados={estado.dados} demonstracao={estado.demonstracao} recarregar={recarregar} />;
}

function TotemConectado({ dados, demonstracao, recarregar }: { dados: DadosPublicos; demonstracao: boolean; recarregar: () => void }) {
  const { situacao, configuracao: c, presepios } = dados;
  const [tela, setTela] = useState<Tela>({ tipo: "cpf" });
  const [cpf, setCpf] = useState(""); // CPF digitado (só fica na memória do tablet até voltar ao início)
  const [sel, setSel] = useState<number | null>(null); // número tocado para correção (posição 0–10)
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [escolhas, setEscolhas] = useState<Record<Categoria, string | null>>({ tradicional: null, tematico: null });
  const [ampliado, setAmpliado] = useState<Presepio | null>(null);
  const [codigo, setCodigo] = useState<string>("");
  const [codigoCarregado, setCodigoCarregado] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      setCodigo(lerCodigo());
      setCodigoCarregado(true);
    });
  }, []);

  const reiniciar = useCallback(() => {
    setTela({ tipo: "cpf" });
    setCpf("");
    setSel(null);
    setErro(null);
    setEscolhas({ tradicional: null, tematico: null });
    setAmpliado(null);
    setEnviando(false);
  }, []);

  // Volta sozinho ao início: após confirmar e se alguém abandonar a votação no meio.
  const ultimoToque = useRef(0);
  useEffect(() => {
    const marcar = () => (ultimoToque.current = Date.now());
    marcar();
    window.addEventListener("pointerdown", marcar);
    window.addEventListener("keydown", marcar);
    const id = setInterval(() => {
      if (tela.tipo === "escolha" && !enviando && Date.now() - ultimoToque.current > INATIVIDADE_S * 1000) reiniciar();
      if (tela.tipo === "cpf" && cpf && Date.now() - ultimoToque.current > INATIVIDADE_S * 1000) reiniciar();
    }, 5000);
    return () => {
      clearInterval(id);
      window.removeEventListener("pointerdown", marcar);
      window.removeEventListener("keydown", marcar);
    };
  }, [tela.tipo, enviando, cpf, reiniciar]);

  const exigeCodigo = c.exigeCodigo;
  const usarCodigo = exigeCodigo ? codigo : null;

  function tratarCodigoInvalido() {
    try {
      localStorage.removeItem(CHAVE_CODIGO);
    } catch {}
    setCodigo("");
    reiniciar();
  }

  // ------------------------------------------------------------ CPF
  function tratarProblema(r: { resultado: ProblemaCodigo | "voto_invalido"; dia?: string }) {
    switch (r.resultado) {
      case "cpf_usado":
      case "codigo_usado":
        return setTela({ tipo: "usado" });
      case "cpf_invalido":
        setTela({ tipo: "cpf" });
        return setErro("CPF inválido. Confira os números.");
      case "tablet_nao_autorizado":
        return tratarCodigoInvalido();
      case "fora_do_periodo":
        reiniciar();
        return recarregar();
      default:
        return setErro("Não foi possível registrar. Chame a equipe do estande.");
    }
  }

  /** Número digitado: substitui o número tocado ou vai para o fim. */
  function digitar(n: string) {
    setErro(null);
    const d = somenteDigitos(cpf);
    if (sel !== null && sel < d.length) {
      setCpf(mascarar(d.slice(0, sel) + n + d.slice(sel + 1)));
      setSel(null);
    } else setCpf(mascarar(d + n));
  }
  /** Apagar: tira o número tocado ou o último. */
  function apagar() {
    setErro(null);
    const d = somenteDigitos(cpf);
    if (sel !== null && sel < d.length) setCpf(mascarar(d.slice(0, sel) + d.slice(sel + 1)));
    else setCpf(mascarar(d.slice(0, -1)));
    setSel(null);
  }

  async function continuar() {
    const d = somenteDigitos(cpf);
    if (d.length < DIGITOS) return setErro("O CPF tem 11 números.");
    if (!cpfValido(d)) return setErro("CPF inválido. Confira os números.");
    setErro(null);
    setEnviando(true);
    try {
      const r = await servico().verificar(d, usarCodigo);
      if (r.resultado === "ok") setTela({ tipo: "escolha" });
      else tratarProblema(r as { resultado: ProblemaCodigo; dia?: string });
    } catch {
      setErro("Sem conexão. Tente de novo em instantes.");
    } finally {
      setEnviando(false);
    }
  }

  // Teclado físico (caso o tablet tenha um).
  useEffect(() => {
    if (tela.tipo !== "cpf") return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) digitar(e.key);
      else if (e.key === "Backspace") apagar();
      else if (e.key === "Escape") setSel(null);
      else if (e.key === "Enter") document.getElementById("btn-continuar")?.click();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  });

  // ------------------------------------------------------------ confirmar
  async function confirmar() {
    if (!escolhas.tradicional || !escolhas.tematico || enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      const r = await servico().registrar(somenteDigitos(cpf), escolhas.tradicional, escolhas.tematico, usarCodigo);
      const codigoDe = (id: string) => presepios.find((p) => p.id === id)?.codigo ?? "";
      if (r.resultado === "registrada") setTela({ tipo: "sucesso", tradicional: codigoDe(escolhas.tradicional), tematico: codigoDe(escolhas.tematico) });
      else tratarProblema(r as { resultado: ProblemaCodigo | "voto_invalido"; dia?: string });
    } catch {
      setErro("Sem conexão. Seu voto ainda NÃO foi registrado — toque em Confirmar de novo.");
    } finally {
      setEnviando(false);
    }
  }

  // ------------------------------------------------------------ telas
  if (situacao !== "aberta") return <ForaDoHorario dados={dados} />;
  if (!codigoCarregado) return null;
  if (exigeCodigo && !codigo)
    return (
      <ConfigurarCodigo
        aoSalvar={(v) => {
          try {
            localStorage.setItem(CHAVE_CODIGO, v);
          } catch {}
          setCodigo(v);
        }}
      />
    );

  const marcaDemonstracao = demonstracao ? (
    <div className="fixed top-0 right-0 left-0 z-50 bg-oliva py-1 text-center text-xs font-semibold text-papel">Modo demonstração — dados fictícios</div>
  ) : null;

  if (tela.tipo === "sucesso" || tela.tipo === "usado")
    return (
      <>
        {marcaDemonstracao}
        <TelaFinal tela={tela} aoTerminar={reiniciar} />
      </>
    );

  if (tela.tipo === "escolha")
    return (
      <>
        {marcaDemonstracao}
        <Escolha
          presepios={presepios}
          cpf={cpf}
          escolhas={escolhas}
          aoEscolher={(cat, id) => setEscolhas((e) => ({ ...e, [cat]: id }))}
          aoAmpliar={setAmpliado}
          aoCancelar={reiniciar}
          aoConfirmar={confirmar}
          enviando={enviando}
          erro={erro}
        />
        <Ampliacao presepio={ampliado} aoFechar={() => setAmpliado(null)} />
      </>
    );

  // CPF
  const titulo = c.marcas.tituloUrl ?? MARCAS_ARQUIVO.titulo.src;
  const rodape = c.marcas.rodapeUrl ?? MARCAS_ARQUIVO.rodape.src;
  const completo = somenteDigitos(cpf).length === DIGITOS;
  return (
    <main className="flex min-h-dvh flex-col bg-linho">
      {marcaDemonstracao}
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-6 px-6 py-6 md:landscape:grid-cols-[1fr_minmax(0,26rem)] md:landscape:gap-12 md:px-10">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={titulo} alt="Concurso de Presépios 2026" width={MARCAS_ARQUIVO.titulo.w} height={MARCAS_ARQUIVO.titulo.h} className="mx-auto h-auto w-full max-w-[min(30rem,80vw)] portrait:max-w-[min(24rem,70vw)]" />
          <Faixa as="p" className="mt-4 text-[clamp(1rem,2.4vh,1.35rem)]">
            Votação popular
          </Faixa>
          <p className="mx-auto mt-5 max-w-[26ch] text-[clamp(1.2rem,2.8vh,1.6rem)] leading-snug font-semibold text-oliva-escuro">
            Digite seu CPF e escolha seus presépios favoritos.
          </p>
          <p className="mx-auto mt-4 hidden max-w-[34ch] text-[0.95rem] text-tinta-suave md:landscape:block">{c.textos.avisoPrivacidade}</p>
        </div>

        <div className="mx-auto w-full max-w-[26rem]">
          <p className="mb-2 text-center text-[1.05rem] font-bold uppercase tracking-[0.14em] text-tinta-suave">Seu CPF</p>
          <div
            aria-live="polite"
            aria-label="CPF digitado"
            className={`flex h-[clamp(4.2rem,9vh,5.2rem)] items-center justify-center rounded-md border-[3px] bg-papel text-[clamp(1.9rem,4.4vh,2.6rem)] font-extrabold tracking-[0.04em] tabular-nums ${
              erro ? "border-vermelho text-vermelho-escuro" : "border-oliva text-oliva-escuro"
            }`}
          >
            {cpf ? (
              <DigitosCpf cpf={cpf} sel={sel} aoTocar={(i) => setSel((s) => (s === i ? null : i))} />
            ) : (
              <span className="font-semibold text-tinta-suave/35">000.000.000-00</span>
            )}
          </div>
          <p role="alert" className={`mt-2 min-h-[1.6rem] text-center ${erro ? "text-[1.1rem] font-bold text-vermelho-escuro" : "text-[1rem] font-semibold text-tinta-suave"}`}>
            {erro ?? (sel !== null ? "Agora digite o número certo" : cpf ? "Errou um número? Toque nele para corrigir" : "")}
          </p>
          <Teclado
            desabilitado={enviando}
            aoDigitar={digitar}
            aoApagar={apagar}
            aoLimpar={() => {
              setCpf("");
              setSel(null);
              setErro(null);
            }}
          />
          <button
            id="btn-continuar"
            type="button"
            onClick={continuar}
            disabled={!completo || enviando}
            className="mt-3 flex h-[clamp(4rem,9vh,5rem)] w-full items-center justify-center rounded-md bg-vermelho text-[clamp(1.25rem,2.8vh,1.5rem)] font-extrabold uppercase tracking-[0.08em] text-papel shadow-[inset_0_-4px_0_rgba(0,0,0,0.18)] active:translate-y-px disabled:opacity-40"
          >
            {enviando ? "Verificando…" : "Continuar"}
          </button>
          <p className="mt-4 text-center text-[0.9rem] text-tinta-suave md:landscape:hidden">{c.textos.avisoPrivacidade}</p>
        </div>
      </div>
      <footer className="pb-5">
        <DivisorEstrela className="mx-auto mb-3 max-w-md px-6" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={rodape} alt="Fundação da Cultura de Corumbá e Prefeitura de Corumbá" width={MARCAS_ARQUIVO.rodape.w} height={MARCAS_ARQUIVO.rodape.h} className="mx-auto h-auto w-[min(17rem,60vw)]" />
      </footer>
    </main>
  );
}

// ====================================================================== ESCOLHA
function Escolha({
  presepios,
  cpf,
  escolhas,
  aoEscolher,
  aoAmpliar,
  aoCancelar,
  aoConfirmar,
  enviando,
  erro,
}: {
  presepios: Presepio[];
  cpf: string;
  escolhas: Record<Categoria, string | null>;
  aoEscolher: (c: Categoria, id: string) => void;
  aoAmpliar: (p: Presepio) => void;
  aoCancelar: () => void;
  aoConfirmar: () => void;
  enviando: boolean;
  erro: string | null;
}) {
  const d = somenteDigitos(cpf);
  const cpfOculto = `•••.•••.•••-${d.slice(9)}`;
  const codigo = (id: string | null) => presepios.find((p) => p.id === id)?.codigo;
  const pronto = Boolean(escolhas.tradicional && escolhas.tematico) && !(escolhas.tradicional === NENHUM && escolhas.tematico === NENHUM);
  const ambosNenhum = escolhas.tradicional === NENHUM && escolhas.tematico === NENHUM;

  return (
    <main className="flex min-h-dvh flex-col bg-linho pb-[7.5rem]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-linha bg-papel/97 px-4 py-2.5 backdrop-blur-sm md:px-6">
        <p className="text-[0.95rem] font-semibold text-tinta-suave tabular-nums">CPF {cpfOculto}</p>
        <h1 className="hidden text-center text-[clamp(1.05rem,2.4vh,1.35rem)] font-extrabold text-oliva-escuro sm:block">Escolha um presépio de cada categoria</h1>
        <button type="button" onClick={aoCancelar} disabled={enviando} className="rounded-md px-4 py-2.5 text-[0.95rem] font-bold uppercase tracking-wider text-vermelho ring-2 ring-inset ring-vermelho active:bg-vermelho active:text-papel">
          Cancelar
        </button>
      </header>
      <h1 className="px-4 pt-3 text-center text-[1.2rem] font-extrabold text-oliva-escuro sm:hidden">Escolha um presépio de cada categoria</h1>

      {(["tradicional", "tematico"] as Categoria[]).map((cat) => (
        <section key={cat} className="px-3 pt-3 md:px-6" aria-labelledby={`t-${cat}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h2 id={`t-${cat}`} className="flex items-baseline gap-3 text-[clamp(1.15rem,2.6vh,1.5rem)] font-extrabold text-vermelho italic">
              {NOME_CATEGORIA[cat]}
              <span className="text-[0.85rem] font-bold tracking-wider text-tinta-suave uppercase not-italic">
                {escolhas[cat] === NENHUM ? "sem voto nesta categoria" : escolhas[cat] ? `escolhido: ${codigo(escolhas[cat])}` : "toque para escolher"}
              </span>
            </h2>
            <button
              type="button"
              role="radio"
              aria-checked={escolhas[cat] === NENHUM}
              onClick={() => aoEscolher(cat, NENHUM)}
              className={`flex min-h-11 touch-manipulation items-center gap-2 rounded-md px-4 py-2 text-[0.95rem] font-bold ${
                escolhas[cat] === NENHUM ? "bg-oliva text-papel" : "bg-papel text-oliva-escuro ring-2 ring-inset ring-oliva/60"
              }`}
            >
              {escolhas[cat] === NENHUM && (
                <svg aria-hidden width="18" height="18" viewBox="0 0 18 18">
                  <path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              Não quero votar nesta categoria
            </button>
          </div>
          <div role="radiogroup" aria-labelledby={`t-${cat}`} className={`grid grid-cols-4 gap-2.5 transition-opacity lg:grid-cols-7 ${escolhas[cat] === NENHUM ? "opacity-45" : ""}`}>
            {presepios
              .filter((p) => p.categoria === cat)
              .map((p) => {
                const sel = escolhas[cat] === p.id;
                return (
                  <div key={p.id} className={`relative overflow-hidden rounded-md bg-papel ${sel ? "ring-[4px] ring-vermelho" : "ring-1 ring-linha"}`}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      aria-label={`Presépio ${p.codigo}`}
                      onClick={() => aoEscolher(cat, p.id)}
                      className="block w-full touch-manipulation text-left"
                    >
                      <FotoPresepio presepio={p} className="max-h-[24vh] [aspect-ratio:4/5]" />
                      <span className={`flex items-center justify-center gap-2 py-1.5 text-[clamp(1.4rem,3.2vh,1.9rem)] leading-none font-extrabold ${sel ? "bg-vermelho text-papel" : "text-vermelho"}`}>
                        {sel && (
                          <svg aria-hidden width="22" height="22" viewBox="0 0 18 18">
                            <path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                        {p.codigo}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => aoAmpliar(p)}
                      aria-label={`Ampliar a foto do Presépio ${p.codigo}`}
                      className="absolute top-1.5 right-1.5 flex h-10 w-10 items-center justify-center rounded-md bg-papel/95 text-oliva-escuro ring-1 ring-linha"
                    >
                      <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <circle cx="8.5" cy="8.5" r="5.5" />
                        <path d="M12.5 12.5L17 17M8.5 6v5M6 8.5h5" />
                      </svg>
                    </button>
                  </div>
                );
              })}
          </div>
        </section>
      ))}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(52,50,26,0.08)] md:px-6">
        {erro && (
          <p role="alert" className="mb-2 text-center text-[1rem] font-bold text-vermelho-escuro">
            {erro}
          </p>
        )}
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <dl className="flex flex-1 gap-3">
            {(["tradicional", "tematico"] as Categoria[]).map((cat) => (
              <div key={cat} className={`min-w-0 flex-1 rounded-md px-3 py-1.5 text-center ${escolhas[cat] === NENHUM ? "bg-oliva/15" : escolhas[cat] ? "bg-vermelho-claro" : "bg-linho-escuro"}`}>
                <dt className="truncate text-[0.72rem] font-bold uppercase tracking-wider text-tinta-suave">{cat === "tradicional" ? "Tradicional" : "Temático"}</dt>
                {escolhas[cat] === NENHUM ? (
                  <dd className="flex h-[2.4rem] items-center justify-center text-[1rem] leading-tight font-extrabold text-oliva-escuro">não votar</dd>
                ) : (
                  <dd className={`text-[1.6rem] leading-tight font-extrabold ${escolhas[cat] ? "text-vermelho" : "text-tinta-suave/40"}`}>{codigo(escolhas[cat]) ?? "—"}</dd>
                )}
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={aoConfirmar}
            disabled={!pronto || enviando}
            className="h-[4.25rem] flex-[1.4] rounded-md bg-vermelho px-4 text-[clamp(1.05rem,2.6vh,1.35rem)] leading-tight font-extrabold uppercase tracking-[0.06em] text-papel shadow-[inset_0_-4px_0_rgba(0,0,0,0.18)] active:translate-y-px disabled:opacity-40"
          >
            {enviando ? "Registrando…" : pronto ? "Confirmar voto" : ambosNenhum ? "Vote em ao menos uma" : "Escolha nas duas"}
          </button>
        </div>
      </div>
    </main>
  );
}

// ====================================================================== FINAL
function TelaFinal({ tela, aoTerminar }: { tela: Extract<Tela, { tipo: "sucesso" } | { tipo: "usado" }>; aoTerminar: () => void }) {
  const [restante, setRestante] = useState(VOLTA_AUTOMATICA_S);
  useEffect(() => {
    const id = setInterval(() => setRestante((r) => r - 1), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (restante <= 0) aoTerminar();
  }, [restante, aoTerminar]);

  return (
    <Centro>
      <div className="entrar text-center">
        {tela.tipo === "sucesso" ? (
          <>
            <div aria-hidden className="relative mx-auto mb-2 h-28 w-56">
              <Bordado nome="estrela-pequena" className="bordar absolute top-8 left-0 w-7 [animation-delay:300ms]" />
              <Bordado nome="estrela-dourada" className="bordar absolute top-0 left-1/2 w-20 -translate-x-1/2" />
              <Bordado nome="estrela-grande" className="bordar absolute top-10 right-0 w-10 [animation-delay:450ms]" />
            </div>
            <h1 className="text-[clamp(2rem,5vh,3rem)] leading-tight font-extrabold text-vermelho uppercase">Voto registrado!</h1>
            <DivisorEstrela className="mx-auto my-5 max-w-[240px]" />
            <p className="mx-auto max-w-[32ch] text-[clamp(1.15rem,2.6vh,1.45rem)] leading-relaxed text-tinta">
              Obrigado por fazer parte da magia do Jardim de Natal 2026 e valorizar a tradição dos presépios em nossa cidade!
            </p>
            <p className="mt-5 inline-block rounded-md bg-papel px-6 py-3 text-[1.2rem] text-tinta-suave ring-1 ring-linha">
              Tradicional <strong className="text-vermelho">{tela.tradicional || "não votou"}</strong>
              <span className="mx-3">·</span>
              Temático <strong className="text-vermelho">{tela.tematico || "não votou"}</strong>
            </p>
          </>
        ) : (
          <>
            <Bordado nome="estrela-vermelha" className="mx-auto mb-4 w-16" />
            <h1 className="text-[clamp(2rem,5vh,3rem)] leading-tight font-extrabold text-oliva uppercase">CPF já votou</h1>
            <DivisorEstrela className="mx-auto my-5 max-w-[240px]" />
            <p className="mx-auto max-w-[34ch] text-[clamp(1.15rem,2.6vh,1.45rem)] leading-relaxed text-tinta">
              Este CPF já foi usado na votação. Cada pessoa vota uma única vez.
            </p>
          </>
        )}
        <div className="mt-8">
          <button onClick={aoTerminar} className="rounded-md bg-oliva px-10 py-4 text-[1.15rem] font-bold uppercase tracking-wider text-papel">
            Próximo voto ({Math.max(restante, 0)})
          </button>
        </div>
      </div>
    </Centro>
  );
}

// ====================================================================== FORA DO HORÁRIO
function ForaDoHorario({ dados }: { dados: DadosPublicos }) {
  const { situacao, configuracao: c } = dados;
  const titulo = c.marcas.tituloUrl ?? MARCAS_ARQUIVO.titulo.src;
  const texto =
    situacao === "em_breve"
      ? c.votacaoInicio
        ? `A votação abre em ${dataPorExtenso(c.votacaoInicio)}, às ${horaCurta(c.votacaoInicio)}.`
        : "A votação ainda não foi aberta."
      : situacao === "pausada"
        ? `Votação diariamente das ${horarioCurto(c.horarioDiarioInicio!)} às ${horarioCurto(c.horarioDiarioFim!)}.`
        : "A votação foi encerrada. Agradecemos a participação de todos!";
  return (
    <Centro>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={titulo} alt="Concurso de Presépios 2026" width={MARCAS_ARQUIVO.titulo.w} height={MARCAS_ARQUIVO.titulo.h} className="mx-auto h-auto w-full max-w-[28rem]" />
      <Faixa as="p" className="mt-6 text-[1.2rem]">
        {situacao === "em_breve" ? "Em breve" : situacao === "pausada" ? "Votação fechada agora" : "Votação encerrada"}
      </Faixa>
      <p className="mt-6 max-w-[30ch] text-center text-[1.4rem] font-semibold text-oliva-escuro">{texto}</p>
    </Centro>
  );
}

// ====================================================================== CÓDIGO DO TABLET
function ConfigurarCodigo({ aoSalvar }: { aoSalvar: (v: string) => void }) {
  const [v, setV] = useState("");
  return (
    <Centro>
      <div className="w-full max-w-md text-center">
        <h1 className="text-[1.6rem] font-extrabold text-oliva-escuro">Configurar este tablet</h1>
        <p className="mt-2 text-tinta-suave">Digite o código da exposição definido no painel. Ele fica salvo neste tablet; os votantes não precisam digitá-lo.</p>
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (v.trim()) aoSalvar(v.trim());
          }}
        >
          <input
            value={v}
            onChange={(e) => setV(e.target.value.slice(0, 32))}
            autoCapitalize="characters"
            autoComplete="off"
            aria-label="Código da exposição"
            className="block h-16 w-full rounded-md border-[3px] border-oliva bg-papel text-center text-2xl font-bold uppercase tracking-widest text-oliva-escuro focus:outline-none"
          />
          <button className="mt-4 h-16 w-full rounded-md bg-vermelho text-lg font-extrabold uppercase tracking-wider text-papel">Salvar</button>
        </form>
      </div>
    </Centro>
  );
}

function Centro({ children }: { children: React.ReactNode }) {
  return <main className="flex min-h-dvh flex-col items-center justify-center bg-linho px-6 py-10">{children}</main>;
}

function Aviso({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="max-w-lg text-center">
      <h1 className="text-2xl font-extrabold text-oliva">{titulo}</h1>
      <p className="mt-3 text-tinta-suave">{texto}</p>
    </div>
  );
}

/** CPF mostrado número a número: cada número é tocável para correção. */
function DigitosCpf({ cpf, sel, aoTocar }: { cpf: string; sel: number | null; aoTocar: (i: number) => void }) {
  let n = -1;
  return (
    <span className="flex items-center">
      {Array.from(cpf).map((ch, k) => {
        if (!/\d/.test(ch)) return <span key={k} className="text-tinta-suave/60">{ch}</span>;
        n += 1;
        const i = n;
        const ativo = sel === i;
        return (
          <button
            key={k}
            type="button"
            onClick={() => aoTocar(i)}
            aria-label={`Corrigir o ${i + 1}º número (${ch})`}
            aria-pressed={ativo}
            className={`touch-manipulation rounded-[4px] px-[0.08em] py-[0.12em] leading-none ${ativo ? "bg-vermelho text-papel" : "active:bg-linho-escuro"}`}
          >
            {ch}
          </button>
        );
      })}
    </span>
  );
}
