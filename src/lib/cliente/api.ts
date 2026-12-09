import type {
  ApuracaoPainel,
  Apuracao,
  Configuracao,
  DadosPublicos,
  Presepio,
  ResultadoRegistro,
  ResultadoVerificacao,
  ResumoCodigosDia,
} from "../tipos";
import { apiDemonstracao } from "./demonstracao";
import { apiPlanilha } from "./planilha";

export type AlteracaoConfiguracao = Partial<Omit<Configuracao, "textos" | "marcas" | "exigeCodigo" | "resultadosPublicados" | "resultadosPublicadosEm">> & {
  textos?: Partial<Configuracao["textos"]>;
  marcas?: Partial<Configuracao["marcas"]>;
};

export type AlteracaoPresepio = Partial<Pick<Presepio, "descricao" | "fotoUrl" | "fotoPath" | "fotoThumbUrl" | "fotoThumbPath" | "ordem">>;

/**
 * Tudo o que o site faz com os dados. O site é estático (GitHub Pages):
 * as chamadas vão do navegador para o Apps Script da planilha, onde ficam as regras.
 */
export interface Api {
  modo: "planilha" | "demonstracao";
  // público
  dadosPublicos(): Promise<DadosPublicos>;
  /** codigo = código de votação (8 números); tablet = código da exposição salvo no tablet */
  verificar(codigo: string, tablet: string | null): Promise<ResultadoVerificacao>;
  registrar(codigo: string, tradicional: string, tematico: string, tablet: string | null): Promise<ResultadoRegistro>;
  resultadoPublico(): Promise<Apuracao | null>;
  // painel
  sessao(): Promise<{ email: string } | null>;
  entrar(email: string, senha: string): Promise<string | null>;
  sair(): Promise<void>;
  configuracaoCompleta(): Promise<Configuracao>;
  salvarConfiguracao(a: AlteracaoConfiguracao): Promise<void>;
  listarPresepios(): Promise<Presepio[]>;
  alterarPresepio(id: string, a: AlteracaoPresepio): Promise<void>;
  enviarArquivo(caminho: string, conteudo: Blob, tipo: string): Promise<{ url: string; caminho: string }>;
  removerArquivos(caminhos: string[]): Promise<void>;
  apuracao(): Promise<ApuracaoPainel>;
  publicarResultado(publicar: boolean): Promise<"publicado" | "retirado" | "antes_do_encerramento">;
  gerarCodigos(de: string, ate: string, porDia: number): Promise<{ gerados: number; dias: number }>;
  resumoCodigos(): Promise<ResumoCodigosDia[]>;
  listarCodigos(dia: string): Promise<{ codigo: string; usado: boolean }[]>;
}

export function planilhaConfigurada() {
  return Boolean(process.env.NEXT_PUBLIC_API_URL);
}

export function demonstracaoPermitida() {
  return process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEMO_MODE === "1";
}

/** null = site publicado sem o endereço da planilha (NEXT_PUBLIC_API_URL). */
export function api(): Api | null {
  if (planilhaConfigurada()) return apiPlanilha();
  if (demonstracaoPermitida()) return apiDemonstracao();
  return null;
}
