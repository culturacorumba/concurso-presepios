import { configuracaoVazia, mesclarTextos } from "../padroes";
import { calcularSituacao } from "../situacao";
import { hojeLocal } from "../tempo";
import { NENHUM, type Configuracao, type ConfiguracaoPublica, type Presepio, type ProblemaCodigo } from "../tipos";
import type { Api } from "./api";

/**
 * MODO DEMONSTRAÇÃO — dados fictícios guardados só neste navegador.
 * Liga em `npm run dev` (sem NEXT_PUBLIC_API_URL) ou com NEXT_PUBLIC_DEMO_MODE=1.
 * Códigos de teste prontos: 10000001 a 10000050 (valem em qualquer dia).
 * Para zerar: apagar os dados do site no navegador (ou localStorage "presepios-demo").
 */
const CHAVE = "presepios-demo-v3";

interface Estado {
  configuracao: Configuracao;
  presepios: Presepio[];
  participacoes: { codigo: string; tradicional: string; tematico: string; em: string }[];
  codigos: { codigo: string; dia: string; usadoEm: string | null }[];
}

const arquivos = new Map<string, string>(); // caminho → URL temporária (some ao recarregar)

function inicial(): Estado {
  const agora = Date.now();
  const configuracao = configuracaoVazia();
  configuracao.votacaoInicio = new Date(agora - 3600_000).toISOString();
  configuracao.votacaoFim = new Date(agora + 10 * 86400_000).toISOString();
  configuracao.textos = mesclarTextos(null);
  const presepios: Presepio[] = [];
  const vazio = (id: string, categoria: Presepio["categoria"], codigo: string, ordem: number): Presepio => ({
    id, categoria, codigo, ordem, descricao: null, fotoUrl: null, fotoPath: null, fotoThumbUrl: null, fotoThumbPath: null,
  });
  ["01", "02", "03", "04", "05", "06", "07"].forEach((c, i) => presepios.push(vazio(`tradicional-${c}`, "tradicional", c, i + 1)));
  ["A", "B", "C", "D", "E", "F", "G"].forEach((c, i) => presepios.push(vazio(`tematico-${c.toLowerCase()}`, "tematico", c, i + 1)));
  const codigos = Array.from({ length: 50 }, (_, i) => ({ codigo: String(10000001 + i), dia: "", usadoEm: null }));
  return { configuracao, presepios, participacoes: [], codigos };
}

function ler(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const e = JSON.parse(bruto) as Estado;
      // imagens enviadas na demonstração não sobrevivem a um recarregamento
      for (const p of e.presepios) {
        if (p.fotoUrl?.startsWith("blob:") && !arquivos.has(p.fotoPath ?? "")) Object.assign(p, { fotoUrl: null, fotoPath: null, fotoThumbUrl: null, fotoThumbPath: null });
      }
      for (const k of Object.keys(e.configuracao.marcas) as (keyof Configuracao["marcas"])[]) {
        if (e.configuracao.marcas[k]?.startsWith("blob:")) e.configuracao.marcas[k] = null;
      }
      return e;
    }
  } catch {}
  const e = inicial();
  gravar(e);
  return e;
}

function gravar(e: Estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {}
}

const espera = () => new Promise((r) => setTimeout(r, 250));
const publica = (c: Configuracao): ConfiguracaoPublica => {
  const { codigoPresencial, limitePorOrigemHora, ...resto } = c;
  void limitePorOrigemHora;
  return { ...resto, exigeCodigo: Boolean(codigoPresencial?.trim()) };
};
const ordenar = (l: Presepio[]) => {
  const o = { tradicional: 0, tematico: 1 } as const;
  return [...l].sort((a, b) => o[a.categoria] - o[b.categoria] || a.ordem - b.ordem || a.codigo.localeCompare(b.codigo));
};

function hojeIso() {
  const h = hojeLocal();
  return `${h.ano}-${String(h.mes).padStart(2, "0")}-${String(h.dia).padStart(2, "0")}`;
}

function validar(e: Estado, voto: string, tablet: string | null): { problema: ProblemaCodigo; dia?: string } | { ok: Estado["codigos"][number] } {
  const c = e.configuracao;
  if (calcularSituacao(publica(c)) !== "aberta") return { problema: "fora_do_periodo" };
  if (c.codigoPresencial?.trim() && (tablet ?? "").trim().toUpperCase() !== c.codigoPresencial.trim().toUpperCase()) return { problema: "tablet_nao_autorizado" };
  const r = e.codigos.find((x) => x.codigo === voto.replace(/\D/g, ""));
  if (!r) return { problema: "codigo_inexistente" };
  if (r.usadoEm) return { problema: "codigo_usado" };
  if (r.dia && r.dia !== hojeIso()) return { problema: "codigo_outro_dia", dia: r.dia };
  return { ok: r };
}

function contar(e: Estado) {
  const votos = new Map<string, number>();
  for (const p of e.participacoes) {
    if (p.tradicional) votos.set(p.tradicional, (votos.get(p.tradicional) ?? 0) + 1);
    if (p.tematico) votos.set(p.tematico, (votos.get(p.tematico) ?? 0) + 1);
  }
  return {
    totalParticipacoes: e.participacoes.length,
    presepios: ordenar(e.presepios).map((p) => ({ ...p, votos: votos.get(p.id) ?? 0 })),
  };
}

let instancia: Api | null = null;

export function apiDemonstracao(): Api {
  if (instancia) return instancia;
  instancia = {
    modo: "demonstracao",

    async dadosPublicos() {
      const e = ler();
      const c = publica(e.configuracao);
      return { situacao: calcularSituacao(c), configuracao: c, presepios: ordenar(e.presepios) };
    },

    async verificar(voto, tablet) {
      await espera();
      const v = validar(ler(), voto, tablet);
      return "problema" in v ? { resultado: v.problema, dia: v.dia } : { resultado: "ok" };
    },

    async registrar(voto, tradicional, tematico, tablet) {
      await espera();
      const e = ler();
      const v = validar(e, voto, tablet);
      if ("problema" in v) return { resultado: v.problema, dia: v.dia };
      tradicional = tradicional === NENHUM ? "" : tradicional;
      tematico = tematico === NENHUM ? "" : tematico;
      if (!tradicional && !tematico) return { resultado: "voto_invalido" };
      if ((tradicional && !e.presepios.some((p) => p.id === tradicional && p.categoria === "tradicional")) || (tematico && !e.presepios.some((p) => p.id === tematico && p.categoria === "tematico")))
        return { resultado: "voto_invalido" };
      const em = new Date().toISOString();
      const cod = e.codigos.find((x) => x.codigo === v.ok.codigo)!;
      cod.usadoEm = em;
      e.participacoes.push({ codigo: cod.codigo, tradicional, tematico, em });
      gravar(e);
      return { resultado: "registrada" };
    },

    async resultadoPublico() {
      const e = ler();
      return calcularSituacao(publica(e.configuracao)) === "resultados" ? contar(e) : null;
    },

    async sessao() {
      return localStorage.getItem("presepios-demo-admin") === "1" ? { email: "demonstracao@local" } : null;
    },
    async entrar(_email, senha) {
      await espera();
      if (senha !== (process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD || "demo")) return "Senha incorreta. (Modo demonstração: a senha é “demo”.)";
      localStorage.setItem("presepios-demo-admin", "1");
      return null;
    },
    async sair() {
      localStorage.removeItem("presepios-demo-admin");
    },

    async configuracaoCompleta() {
      return ler().configuracao;
    },
    async salvarConfiguracao(a) {
      const e = ler();
      const { textos, marcas, ...resto } = a;
      e.configuracao = {
        ...e.configuracao,
        ...resto,
        textos: textos ? mesclarTextos({ ...e.configuracao.textos, ...textos }) : e.configuracao.textos,
        marcas: marcas ? { ...e.configuracao.marcas, ...marcas } : e.configuracao.marcas,
      };
      gravar(e);
    },
    async listarPresepios() {
      return ordenar(ler().presepios);
    },
    async alterarPresepio(id, a) {
      const e = ler();
      const p = e.presepios.find((x) => x.id === id);
      if (p) Object.assign(p, a);
      gravar(e);
    },
    async enviarArquivo(caminho, conteudo) {
      const url = URL.createObjectURL(conteudo);
      arquivos.set(caminho, url);
      return { url, caminho };
    },
    async removerArquivos(caminhos) {
      for (const c of caminhos) {
        const u = arquivos.get(c);
        if (u) URL.revokeObjectURL(u);
        arquivos.delete(c);
      }
    },
    async apuracao() {
      const e = ler();
      const dias = new Map<string, number>();
      const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Campo_Grande" });
      for (const p of e.participacoes) {
        const d = fmt.format(new Date(p.em));
        dias.set(d, (dias.get(d) ?? 0) + 1);
      }
      return {
        ...contar(e),
        situacao: calcularSituacao(publica(e.configuracao)),
        porDia: [...dias.entries()].sort().map(([dia, total]) => ({ dia, total })),
      };
    },
    async publicarResultado(publicar) {
      const e = ler();
      if (publicar) {
        const s = calcularSituacao(publica(e.configuracao));
        if (s !== "encerrada" && s !== "resultados") return "antes_do_encerramento";
        e.configuracao.resultadosPublicados = true;
        e.configuracao.resultadosPublicadosEm = new Date().toISOString();
      } else {
        e.configuracao.resultadosPublicados = false;
        e.configuracao.resultadosPublicadosEm = null;
      }
      gravar(e);
      return publicar ? "publicado" : "retirado";
    },
    async gerarCodigos(de, ate, porDia) {
      const e = ler();
      const existentes = new Set(e.codigos.map((c) => c.codigo));
      let d = new Date(de + "T12:00:00Z");
      const fim = new Date(ate + "T12:00:00Z");
      let dias = 0;
      while (d <= fim) {
        const dia = d.toISOString().slice(0, 10);
        for (let i = 0; i < porDia; i++) {
          let c: string;
          do c = String(10000000 + Math.floor(Math.random() * 90000000));
          while (existentes.has(c));
          existentes.add(c);
          e.codigos.push({ codigo: c, dia, usadoEm: null });
        }
        dias++;
        d = new Date(d.getTime() + 86400000);
      }
      gravar(e);
      return { gerados: dias * porDia, dias };
    },
    async resumoCodigos() {
      const por = new Map<string, { dia: string; total: number; usados: number }>();
      for (const c of ler().codigos) {
        const r = por.get(c.dia) ?? { dia: c.dia, total: 0, usados: 0 };
        r.total++;
        if (c.usadoEm) r.usados++;
        por.set(c.dia, r);
      }
      return [...por.values()].sort((a, b) => a.dia.localeCompare(b.dia));
    },
    async listarCodigos(dia) {
      return ler().codigos.filter((c) => c.dia === dia).map((c) => ({ codigo: c.codigo, usado: Boolean(c.usadoEm) }));
    },
  };
  return instancia;
}
