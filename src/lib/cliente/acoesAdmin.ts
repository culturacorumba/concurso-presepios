"use client";

import { deEntradaLocal } from "../tempo";
import type { Marcas, Textos } from "../tipos";
import { api, type Api } from "./api";

/** Ações do painel. Rodam no navegador; o Apps Script confere a sessão (senha da organização). */

export type Estado = { ok?: string; erro?: string } | null;

export const EVENTO_ATUALIZAR = "painel:atualizar";

function servico(): Api {
  const a = api();
  if (!a) throw new Error("Plataforma não configurada.");
  return a;
}

function avisarMudanca() {
  window.dispatchEvent(new Event(EVENTO_ATUALIZAR));
}

async function executar(fn: () => Promise<Estado>): Promise<Estado> {
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    const msg = e instanceof Error ? e.message : "";
    if (/Sessão|autoriz/i.test(msg)) return { erro: "Sessão expirada. Entre novamente no painel." };
    if (/Drive|compartilhar/i.test(msg)) return { erro: msg };
    return { erro: "Não foi possível salvar. Verifique a conexão e tente novamente." };
  }
}

// ------------------------------------------------------------------ período e regras
export async function salvarVotacao(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const ini = String(fd.get("inicio") ?? "");
    const fim = String(fd.get("fim") ?? "");
    const inicio = ini ? deEntradaLocal(ini) : null;
    const termino = fim ? deEntradaLocal(fim) : null;
    if ((ini && !inicio) || (fim && !termino)) return { erro: "Data ou horário em formato inválido." };
    if (Boolean(inicio) !== Boolean(termino)) return { erro: "Informe a abertura e o encerramento — ou deixe os dois em branco." };
    if (inicio && termino && new Date(termino) <= new Date(inicio)) return { erro: "O encerramento precisa ser depois da abertura." };

    const hIni = String(fd.get("horario_inicio") ?? "").trim() || null;
    const hFim = String(fd.get("horario_fim") ?? "").trim() || null;
    if (Boolean(hIni) !== Boolean(hFim)) return { erro: "Para limitar o horário diário, preencha início e fim (ou deixe ambos em branco)." };
    const hhmm = /^\d{2}:\d{2}$/;
    if ((hIni && !hhmm.test(hIni)) || (hFim && !hhmm.test(hFim))) return { erro: "Horário diário em formato inválido." };

    const anoTxt = String(fd.get("ano_maximo") ?? "").trim();
    const ano = anoTxt ? Number(anoTxt) : null;
    if (ano !== null && (!Number.isInteger(ano) || ano < 1900 || ano > 2100)) return { erro: "Ano máximo de nascimento inválido." };

    const codigo = String(fd.get("codigo") ?? "").trim().slice(0, 32) || null;

    await servico().salvarConfiguracao({
      votacaoInicio: inicio,
      votacaoFim: termino,
      horarioDiarioInicio: hIni,
      horarioDiarioFim: hFim,
      codigoPresencial: codigo,
      ...(fd.has("ano_maximo") ? { anoNascimentoMaximo: ano } : {}),
    });
    avisarMudanca();
    return { ok: "Configurações da votação salvas." };
  });
}

// ------------------------------------------------------------------ textos
const CAMPOS_TEXTO: (keyof Textos)[] = [
  "intro",
  "periodoTexto",
  "avisoPrivacidade",
  "regulamento",
  "privacidade",
  "sobre",
  "contatoEmail",
  "contatoWhatsapp",
  "endereco",
  "instagram",
];

export async function salvarTextos(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const textos: Partial<Textos> = {};
    for (const k of CAMPOS_TEXTO) if (fd.has(k)) textos[k] = String(fd.get(k) ?? "").slice(0, 60_000);
    await servico().salvarConfiguracao({ textos });
    avisarMudanca();
    return { ok: "Textos salvos. Campos deixados em branco voltam ao texto padrão." };
  });
}

// ------------------------------------------------------------------ arquivos
const TIPOS = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function arquivoValido(f: FormDataEntryValue | null): f is File {
  return f instanceof File && f.size > 0 && TIPOS.has(f.type) && f.size <= 8 * 1024 * 1024;
}

const idCurto = () => Math.random().toString(36).slice(2, 10);

export async function enviarMarca(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const chave = String(fd.get("chave")) as keyof Marcas;
    if (!["cabecalhoUrl", "tituloUrl", "ilustracaoUrl", "rodapeUrl"].includes(chave)) return { erro: "Campo inválido." };
    const arq = fd.get("arquivo");
    if (!arquivoValido(arq)) return { erro: "Envie uma imagem PNG, JPG ou WebP de até 8 MB." };
    const { url } = await servico().enviarArquivo(`marcas/${chave}-${idCurto()}.${TIPOS.get(arq.type)}`, arq, arq.type);
    await servico().salvarConfiguracao({ marcas: { [chave]: url } });
    avisarMudanca();
    return { ok: "Imagem atualizada." };
  });
}

export async function restaurarMarca(chave: keyof Marcas) {
  await servico().salvarConfiguracao({ marcas: { [chave]: null } });
  avisarMudanca();
}

export async function enviarFoto(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const id = String(fd.get("id") ?? "");
    const foto = fd.get("foto");
    const mini = fd.get("miniatura");
    if (!arquivoValido(foto) || !arquivoValido(mini)) return { erro: "Não foi possível processar a imagem. Use JPG, PNG ou WebP." };
    const s = servico();
    const atual = (await s.listarPresepios()).find((p) => p.id === id);
    if (!atual) return { erro: "Presépio não encontrado." };
    const v = idCurto();
    const grande = await s.enviarArquivo(`presepios/${id}/${v}.jpg`, foto, foto.type);
    const pequena = await s.enviarArquivo(`presepios/${id}/${v}-miniatura.jpg`, mini, mini.type);
    await s.alterarPresepio(id, { fotoUrl: grande.url, fotoPath: grande.caminho, fotoThumbUrl: pequena.url, fotoThumbPath: pequena.caminho });
    await s.removerArquivos([atual.fotoPath, atual.fotoThumbPath].filter((x): x is string => Boolean(x)));
    avisarMudanca();
    return { ok: `Fotografia do Presépio ${atual.codigo} atualizada.` };
  });
}

export async function removerFoto(id: string) {
  const s = servico();
  const atual = (await s.listarPresepios()).find((p) => p.id === id);
  if (!atual) return;
  await s.alterarPresepio(id, { fotoUrl: null, fotoPath: null, fotoThumbUrl: null, fotoThumbPath: null });
  await s.removerArquivos([atual.fotoPath, atual.fotoThumbPath].filter((x): x is string => Boolean(x)));
  avisarMudanca();
}

export async function salvarDescricao(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const id = String(fd.get("id") ?? "");
    const descricao = String(fd.get("descricao") ?? "").trim().slice(0, 600) || null;
    await servico().alterarPresepio(id, { descricao });
    avisarMudanca();
    return { ok: "Descrição salva." };
  });
}

/** Troca a posição de apresentação com o vizinho (mesma categoria). */
export async function moverPresepio(id: string, direcao: -1 | 1) {
  const s = servico();
  const todos = await s.listarPresepios();
  const p = todos.find((x) => x.id === id);
  if (!p) return;
  const lista = todos.filter((x) => x.categoria === p.categoria);
  const i = lista.findIndex((x) => x.id === id);
  const j = i + direcao;
  if (j < 0 || j >= lista.length) return;
  const nova = [...lista];
  [nova[i], nova[j]] = [nova[j], nova[i]];
  await Promise.all(nova.map((x, k) => (x.ordem !== k + 1 ? s.alterarPresepio(x.id, { ordem: k + 1 }) : null)));
  avisarMudanca();
}

/** Restaura a ordem 01→07 / A→G. */
export async function restaurarOrdem() {
  const s = servico();
  const todos = await s.listarPresepios();
  for (const cat of ["tradicional", "tematico"] as const) {
    const lista = todos.filter((x) => x.categoria === cat).sort((a, b) => a.codigo.localeCompare(b.codigo));
    await Promise.all(lista.map((x, k) => s.alterarPresepio(x.id, { ordem: k + 1 })));
  }
  avisarMudanca();
}

// ------------------------------------------------------------------ resultado
export async function salvarPremiados(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const n = Number(fd.get("premiados"));
    if (!Number.isInteger(n) || n < 1 || n > 7) return { erro: "Informe um número entre 1 e 7." };
    await servico().salvarConfiguracao({ premiadosPorCategoria: n });
    avisarMudanca();
    return { ok: "Quantidade de colocações em destaque salva." };
  });
}

export async function publicarResultado(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const publicar = fd.get("publicar") === "1";
    if (publicar && String(fd.get("confirmacao") ?? "").trim().toUpperCase() !== "PUBLICAR")
      return { erro: "Digite PUBLICAR para confirmar a divulgação." };
    const r = await servico().publicarResultado(publicar);
    if (r === "antes_do_encerramento") return { erro: "O resultado só pode ser publicado depois do encerramento da votação." };
    avisarMudanca();
    return { ok: publicar ? "Resultado oficial publicado no site." : "Publicação do resultado retirada do site." };
  });
}

// ------------------------------------------------------------------ códigos de votação
export async function gerarCodigos(_: Estado, fd: FormData): Promise<Estado> {
  return executar(async () => {
    const de = String(fd.get("de") ?? "");
    const ate = String(fd.get("ate") ?? "");
    const porDia = Number(fd.get("por_dia"));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(de) || !/^\d{4}-\d{2}-\d{2}$/.test(ate)) return { erro: "Informe as duas datas." };
    if (ate < de) return { erro: "A data final precisa ser igual ou depois da inicial." };
    if (!Number.isInteger(porDia) || porDia < 1 || porDia > 3000) return { erro: "Quantidade por dia entre 1 e 3000." };
    const r = await servico().gerarCodigos(de, ate, porDia);
    avisarMudanca();
    return { ok: `${r.gerados.toLocaleString("pt-BR")} códigos gerados para ${r.dias} ${r.dias === 1 ? "dia" : "dias"}.` };
  });
}
