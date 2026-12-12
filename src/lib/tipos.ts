export type Categoria = "tradicional" | "tematico";

export const CATEGORIAS: Categoria[] = ["tradicional", "tematico"];

/** Valor enviado quando a pessoa prefere não votar numa categoria (gravado em branco na planilha). */
export const NENHUM = "nenhum";

export const NOME_CATEGORIA: Record<Categoria, string> = {
  tradicional: "Presépio Tradicional",
  tematico: "Presépio Temático",
};

export interface Presepio {
  id: string;
  categoria: Categoria;
  codigo: string; // "01".."07" | "A".."G"
  descricao: string | null;
  fotoUrl: string | null;
  fotoPath: string | null;
  fotoThumbUrl: string | null;
  fotoThumbPath: string | null;
  ordem: number;
}

export interface PresepioComVotos extends Presepio {
  votos: number;
}

export interface Textos {
  intro: string;
  periodoTexto: string; // texto livre opcional sob o período ("Das 18h às 23h, no estande...")
  avisoPrivacidade: string;
  regulamento: string;
  privacidade: string;
  sobre: string;
  contatoEmail: string;
  contatoWhatsapp: string;
  endereco: string;
  instagram: string;
}

export interface Marcas {
  cabecalhoUrl: string | null; // marca do Jardim de Natal no cabeçalho
  tituloUrl: string | null; // lettering "Concurso de Presépios 2026"
  ilustracaoUrl: string | null; // presépio bordado
  rodapeUrl: string | null; // FCC + Prefeitura
}

/** O que o público recebe (sem o código presencial nem regras internas). */
export interface ConfiguracaoPublica {
  votacaoInicio: string | null; // ISO
  votacaoFim: string | null; // ISO
  horarioDiarioInicio: string | null; // "HH:MM"
  horarioDiarioFim: string | null;
  exigeCodigo: boolean;
  anoNascimentoMaximo: number | null;
  premiadosPorCategoria: number;
  resultadosPublicados: boolean;
  resultadosPublicadosEm: string | null;
  textos: Textos;
  marcas: Marcas;
}

/** Configuração completa (somente painel). */
export interface Configuracao extends ConfiguracaoPublica {
  codigoPresencial: string | null;
  limitePorOrigemHora: number | null;
}

export type Situacao = "em_breve" | "aberta" | "pausada" | "encerrada" | "resultados";

export type ProblemaCodigo =
  | "fora_do_periodo"
  | "tablet_nao_autorizado"
  | "codigo_inexistente"
  | "codigo_usado"
  | "codigo_outro_dia"
  | "cpf_invalido"
  | "cpf_usado";

export interface ResultadoVerificacao {
  resultado: "ok" | ProblemaCodigo;
  dia?: string; // em codigo_outro_dia: o dia em que o código vale
}

export interface ResultadoRegistro {
  resultado: "registrada" | "voto_invalido" | ProblemaCodigo;
  dia?: string;
}

export interface ResumoCodigosDia {
  dia: string; // AAAA-MM-DD
  total: number;
  usados: number;
}

export interface DadosPublicos {
  situacao: Situacao;
  configuracao: ConfiguracaoPublica;
  presepios: Presepio[];
}

export interface Apuracao {
  presepios: PresepioComVotos[];
  totalParticipacoes: number;
}

export interface ApuracaoPainel extends Apuracao {
  situacao: Situacao;
  porDia: { dia: string; total: number }[];
}

export function rotuloPresepio(p: Pick<Presepio, "codigo">) {
  return `Presépio ${p.codigo}`;
}
