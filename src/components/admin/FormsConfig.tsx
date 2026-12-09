"use client";

import { useActionState, useTransition } from "react";
import { enviarMarca, restaurarMarca, salvarTextos, salvarVotacao } from "@/lib/cliente/acoesAdmin";
import { botao } from "@/lib/estilos";
import { asset } from "@/lib/base";
import type { Marcas, Textos } from "@/lib/tipos";
import { BotaoEnviar, Cartao, Mensagem, ajudaAdmin, campoAdmin, rotuloAdmin } from "./Base";

export interface ValoresVotacao {
  inicio: string;
  fim: string;
  horarioInicio: string;
  horarioFim: string;
  codigo: string;
  anoMaximo: string;
  limite: string;
}

export function FormVotacao({ v }: { v: ValoresVotacao }) {
  const [estado, acao] = useActionState(salvarVotacao, null);
  return (
    <Cartao titulo="Período e regras da votação" descricao="Todos os horários no fuso de Campo Grande (America/Campo_Grande).">
      <form action={acao} className="space-y-5">
        <div className="grid gap-4">
          <div>
            <label htmlFor="inicio" className={rotuloAdmin}>Abertura</label>
            <input id="inicio" name="inicio" type="datetime-local" defaultValue={v.inicio} className={campoAdmin} />
          </div>
          <div>
            <label htmlFor="fim" className={rotuloAdmin}>Encerramento</label>
            <input id="fim" name="fim" type="datetime-local" defaultValue={v.fim} className={campoAdmin} />
            <p className={ajudaAdmin}>Votos são aceitos até o minuto anterior a este horário.</p>
          </div>
        </div>

        <fieldset className="rounded-md border border-linha p-4">
          <legend className="px-1 text-[0.92rem] font-bold text-oliva-escuro">Horário diário (opcional)</legend>
          <p className={`${ajudaAdmin} mt-0 mb-3`}>
            Para aceitar votos só no horário de funcionamento do Jardim de Natal (edital, item 13). Deixe em branco para votação contínua. Aceita
            horário que passa da meia-noite (ex.: 18:00 às 00:30).
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="horario_inicio" className={rotuloAdmin}>Das</label>
              <input id="horario_inicio" name="horario_inicio" type="time" defaultValue={v.horarioInicio} className={campoAdmin} />
            </div>
            <div>
              <label htmlFor="horario_fim" className={rotuloAdmin}>Até</label>
              <input id="horario_fim" name="horario_fim" type="time" defaultValue={v.horarioFim} className={campoAdmin} />
            </div>
          </div>
        </fieldset>

        <div className="grid gap-4">
          <div>
            <label htmlFor="codigo" className={rotuloAdmin}>Código da exposição (opcional)</label>
            <input id="codigo" name="codigo" defaultValue={v.codigo} maxLength={32} autoComplete="off" className={`${campoAdmin} uppercase`} />
            <p className={ajudaAdmin}>
              Recomendado. Com código, cada tablet pede o código uma única vez (a equipe digita e ele fica salvo no aparelho) e quem abrir o link
              fora do estande não consegue votar (edital, item 12). Se trocar o código, os tablets pedem o novo na próxima votação.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BotaoEnviar>Salvar</BotaoEnviar>
          <Mensagem estado={estado} />
        </div>
      </form>
    </Cartao>
  );
}

const CAMPOS: { k: keyof Textos; rotulo: string; linhas: number; ajuda?: string }[] = [
  { k: "avisoPrivacidade", rotulo: "Aviso de privacidade (aparece na tela do CPF)", linhas: 3, ajuda: "Campo apagado volta ao texto padrão." },
];

export function FormTextos({ textos }: { textos: Textos }) {
  const [estado, acao] = useActionState(salvarTextos, null);
  return (
    <Cartao
      titulo="Texto do totem"
      descricao={
        <>
          Texto exibido na tela do totem.
        </>
      }
    >
      <form action={acao} className="space-y-5">
        {CAMPOS.map((c) => (
          <div key={c.k}>
            <label htmlFor={`t-${c.k}`} className={rotuloAdmin}>{c.rotulo}</label>
            {c.linhas === 1 ? (
              <input id={`t-${c.k}`} name={c.k} defaultValue={textos[c.k]} className={campoAdmin} />
            ) : (
              <textarea id={`t-${c.k}`} name={c.k} rows={c.linhas} defaultValue={textos[c.k]} className={`${campoAdmin} font-[inherit] text-[0.95rem] leading-relaxed`} />
            )}
            {c.ajuda && <p className={ajudaAdmin}>{c.ajuda}</p>}
          </div>
        ))}
        <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-3 border-t border-linha bg-papel px-5 py-3 sm:-mx-6 sm:px-6">
          <BotaoEnviar>Salvar textos</BotaoEnviar>
          <Mensagem estado={estado} />
        </div>
      </form>
    </Cartao>
  );
}

const MARCAS: { k: keyof Marcas; rotulo: string; padrao: string; ajuda: string }[] = [
  { k: "tituloUrl", rotulo: "Lettering “Concurso de Presépios 2026”", padrao: "/brand/titulo-concurso.webp", ajuda: "PNG transparente, ~1100 px de largura." },
  { k: "rodapeUrl", rotulo: "Marcas institucionais (FCC + Prefeitura)", padrao: "/brand/marcas-fcc-prefeitura.webp", ajuda: "PNG transparente, proporção horizontal." },
];

function FormMarca({ m, atual }: { m: (typeof MARCAS)[number]; atual: string | null }) {
  const [estado, acao] = useActionState(enviarMarca, null);
  const [pendente, iniciar] = useTransition();
  return (
    <div className="rounded-md border border-linha p-4">
      <p className={rotuloAdmin}>{m.rotulo}</p>
      <div className="my-3 flex h-28 items-center justify-center rounded-md bg-linho p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={atual ?? asset(m.padrao)} alt="" className="max-h-full max-w-full object-contain" />
      </div>
      <form action={acao} className="space-y-2">
        <input type="hidden" name="chave" value={m.k} />
        <input name="arquivo" type="file" accept="image/png,image/jpeg,image/webp" required className="block w-full text-[0.85rem] file:mr-3 file:rounded-md file:border-0 file:bg-linho-escuro file:px-3 file:py-2 file:font-bold file:text-oliva-escuro" />
        <p className={ajudaAdmin}>{m.ajuda} A imagem é exibida como enviada, sem distorção.</p>
        <div className="flex flex-wrap items-center gap-2">
          <BotaoEnviar variante="secundario" className="!min-h-10 !text-[0.8rem]">Enviar</BotaoEnviar>
          {atual && (
            <button type="button" disabled={pendente} onClick={() => iniciar(() => restaurarMarca(m.k))} className={botao("discreto", "p")}>
              Voltar à original
            </button>
          )}
        </div>
        <Mensagem estado={estado} />
      </form>
    </div>
  );
}

export function FormMarcas({ marcas }: { marcas: Marcas }) {
  return (
    <Cartao titulo="Marcas e materiais gráficos" descricao="Os arquivos originais do projeto foram recortados dos cards oficiais. Substitua pelos arquivos finais quando estiverem disponíveis.">
      <div className="grid gap-4 md:grid-cols-2">
        {MARCAS.map((m) => (
          <FormMarca key={m.k} m={m} atual={marcas[m.k]} />
        ))}
      </div>
    </Cartao>
  );
}
