import type { ConfiguracaoPublica, Situacao } from "./tipos";
import { minutosDe, minutosDoDia } from "./tempo";

/**
 * Mesma regra da função SQL `situacao_votacao()` — a do banco é a que vale
 * no registro do voto; esta serve só para a interface (painel).
 */
export function calcularSituacao(c: ConfiguracaoPublica, agora = new Date()): Situacao {
  if (!c.votacaoInicio || !c.votacaoFim) return "em_breve";
  const t = agora.getTime();
  if (t < new Date(c.votacaoInicio).getTime()) return "em_breve";
  if (t >= new Date(c.votacaoFim).getTime()) {
    return c.resultadosPublicados ? "resultados" : "encerrada";
  }
  if (dentroDaJanelaDiaria(c, agora) === false) return "pausada";
  return "aberta";
}

/** true/false quando há horário diário configurado; null quando não há. */
export function dentroDaJanelaDiaria(c: ConfiguracaoPublica, agora = new Date()): boolean | null {
  const ini = c.horarioDiarioInicio;
  const fim = c.horarioDiarioFim;
  if (!ini || !fim || ini === fim) return null;
  const m = minutosDoDia(agora);
  const a = minutosDe(ini);
  const b = minutosDe(fim);
  if (a < b) return m >= a && m < b;
  return m >= a || m < b; // atravessa a meia-noite
}

export function temHorarioDiario(c: ConfiguracaoPublica) {
  return Boolean(c.horarioDiarioInicio && c.horarioDiarioFim && c.horarioDiarioInicio !== c.horarioDiarioFim);
}


