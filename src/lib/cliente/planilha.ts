import { MARCAS_PADRAO, mesclarTextos } from "../padroes";
import type { Configuracao, ConfiguracaoPublica } from "../tipos";
import type { Api } from "./api";

/**
 * Conexão com o Google Apps Script da planilha (pasta /planilha do projeto).
 * O POST vai como text/plain para não disparar a verificação CORS que o Apps Script não responde.
 */
const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "";
const CHAVE_SESSAO = "presepios-2026-painel";

class ErroApi extends Error {
  constructor(public codigo: string, mensagem?: string) {
    super(mensagem || codigo);
  }
}

async function chamar<T>(acao: string, dados: Record<string, unknown> = {}, tentativas = 2): Promise<T> {
  let ultimo: unknown;
  for (let i = 0; i < tentativas; i++) {
    try {
      const r = await fetch(URL_API, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ acao, ...dados }),
        redirect: "follow",
        cache: "no-store",
      });
      const j = await r.json();
      if (j.erro) throw new ErroApi(j.erro, j.mensagem);
      return j.dados as T;
    } catch (e) {
      if (e instanceof ErroApi && e.codigo !== "ocupado") throw e;
      ultimo = e;
      await new Promise((res) => setTimeout(res, 800));
    }
  }
  throw ultimo;
}

function token() {
  try {
    return localStorage.getItem(CHAVE_SESSAO) ?? "";
  } catch {
    return "";
  }
}

function completar<T extends ConfiguracaoPublica>(c: T): T {
  return { ...c, textos: mesclarTextos(c.textos), marcas: { ...MARCAS_PADRAO, ...(c.marcas ?? {}) } };
}

let instancia: Api | null = null;

export function apiPlanilha(): Api {
  if (instancia) return instancia;
  const adm = <T,>(acao: string, dados: Record<string, unknown> = {}) => chamar<T>(acao, { ...dados, token: token() }, 1);

  instancia = {
    modo: "planilha",

    async dadosPublicos() {
      const d = await chamar<{ situacao: never; configuracao: ConfiguracaoPublica; presepios: never[] }>("dados");
      return { ...d, configuracao: completar(d.configuracao) };
    },
    // Registro não é repetido automaticamente (evita duplicar em caso de resposta perdida).
    verificar: (voto, tablet) => chamar("verificar", { voto, tablet }),
    registrar: (voto, tradicional, tematico, tablet) => chamar("registrar", { voto, tradicional, tematico, tablet }, 1),
    resultadoPublico: () => chamar("resultado"),

    async sessao() {
      if (!token()) return null;
      try {
        await adm("sessao");
        return { email: "Organização" };
      } catch {
        localStorage.removeItem(CHAVE_SESSAO);
        return null;
      }
    },
    async entrar(_email, senha) {
      try {
        const r = await chamar<{ token: string }>("entrar", { senha }, 1);
        localStorage.setItem(CHAVE_SESSAO, r.token);
        return null;
      } catch (e) {
        if (e instanceof ErroApi) return e.message;
        return "Sem conexão com a planilha. Tente novamente.";
      }
    },
    async sair() {
      localStorage.removeItem(CHAVE_SESSAO);
    },

    configuracaoCompleta: async () => completar(await adm<Configuracao>("configuracao")),
    salvarConfiguracao: (alteracao) => adm("salvarConfiguracao", { alteracao }),
    listarPresepios: () => adm("listarPresepios"),
    alterarPresepio: (id, alteracao) => adm("alterarPresepio", { id, alteracao }),
    async enviarArquivo(caminho, conteudo, tipo) {
      const base64 = await paraBase64(conteudo);
      return adm("enviarArquivo", { nome: caminho.replace(/\//g, "-"), tipo, base64 });
    },
    removerArquivos: (caminhos) => adm("removerArquivos", { caminhos }),
    apuracao: () => adm("apuracao"),
    publicarResultado: (publicar) => adm("publicar", { publicar }),
    gerarCodigos: (de, ate, porDia) => adm("gerarCodigos", { de, ate, porDia }),
    resumoCodigos: () => adm("resumoCodigos"),
    listarCodigos: (dia) => adm("listarCodigos", { dia }),
  };
  return instancia;
}

function paraBase64(b: Blob): Promise<string> {
  return new Promise((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] ?? "");
    r.onerror = () => erro(r.error);
    r.readAsDataURL(b);
  });
}
