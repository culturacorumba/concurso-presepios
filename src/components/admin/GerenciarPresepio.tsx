"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { enviarFoto, moverPresepio, removerFoto, salvarDescricao } from "@/lib/cliente/acoesAdmin";
import { FotoPresepio } from "@/components/presepio/Foto";
import { Ampliacao } from "@/components/presepio/Ampliacao";
import { botao } from "@/lib/estilos";
import type { Presepio } from "@/lib/tipos";
import { BotaoEnviar, Mensagem, campoAdmin } from "./Base";

/** Reduz a imagem no navegador (mantém o enquadramento inteiro, sem cortes). */
async function reduzir(arquivo: File, ladoMaximo: number, qualidade: number): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, ladoMaximo / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * escala);
  const h = Math.round(bmp.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  let q = qualidade;
  for (;;) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    if (!blob) throw new Error("Falha ao converter a imagem.");
    if (blob.size <= 2.6 * 1024 * 1024 || q <= 0.5) return blob;
    q -= 0.08;
  }
}

export function GerenciarPresepio({ presepio, primeiro, ultimo }: { presepio: Presepio; primeiro: boolean; ultimo: boolean }) {
  const [estadoFoto, acaoFoto, enviandoFoto] = useActionState(enviarFoto, null);
  const [estadoDesc, acaoDesc] = useActionState(salvarDescricao, null);
  const [processando, setProcessando] = useState(false);
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();
  const [ampliado, setAmpliado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  async function aoEscolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0];
    e.target.value = "";
    if (!arq) return;
    setErroLocal(null);
    if (!/^image\/(jpeg|png|webp)$/.test(arq.type)) {
      setErroLocal("Formato não aceito. Envie JPG, PNG ou WebP (fotos HEIC do iPhone: exporte como JPG).");
      return;
    }
    setProcessando(true);
    try {
      const [grande, mini] = await Promise.all([reduzir(arq, 2400, 0.86), reduzir(arq, 720, 0.8)]);
      const fd = new FormData();
      fd.set("id", presepio.id);
      fd.set("foto", new File([grande], "foto.jpg", { type: "image/jpeg" }));
      fd.set("miniatura", new File([mini], "miniatura.jpg", { type: "image/jpeg" }));
      iniciar(() => acaoFoto(fd));
    } catch {
      setErroLocal("Não foi possível ler esta imagem. Tente outro arquivo JPG ou PNG.");
    } finally {
      setProcessando(false);
    }
  }

  const ocupado = processando || enviandoFoto || pendente;

  return (
    <li className="grid grid-cols-[7.5rem_1fr] gap-4 rounded-lg bg-papel p-3 ring-1 ring-linha sm:grid-cols-[9rem_1fr] sm:p-4">
      <div>
        <button type="button" onClick={() => setAmpliado(true)} className="block w-full overflow-hidden rounded-md ring-1 ring-linha" aria-label={`Pré-visualizar Presépio ${presepio.codigo}`}>
          <FotoPresepio presepio={presepio} />
        </button>
        <p className="mt-1.5 text-center text-[0.75rem] text-tinta-suave">Pré-visualização do card</p>
      </div>

      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[1.3rem] leading-none font-extrabold text-oliva-escuro">
            Presépio <span className="text-vermelho">{presepio.codigo}</span>
          </p>
          <div className="flex gap-1" aria-label="Ordem de apresentação">
            <button type="button" disabled={primeiro || pendente} onClick={() => iniciar(() => moverPresepio(presepio.id, -1))} className={botao("secundario", "p", "!min-h-9 w-9 !px-0 !ring-1")} aria-label="Mover para cima">↑</button>
            <button type="button" disabled={ultimo || pendente} onClick={() => iniciar(() => moverPresepio(presepio.id, 1))} className={botao("secundario", "p", "!min-h-9 w-9 !px-0 !ring-1")} aria-label="Mover para baixo">↓</button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={aoEscolher} tabIndex={-1} />
          <button type="button" disabled={ocupado} onClick={() => entrada.current?.click()} className={botao("primario", "p")}>
            {ocupado ? "Enviando…" : presepio.fotoUrl ? "Substituir foto" : "Enviar foto"}
          </button>
          {presepio.fotoUrl && (
            <button
              type="button"
              disabled={ocupado}
              onClick={() => {
                if (confirm(`Remover a fotografia do Presépio ${presepio.codigo}?`)) iniciar(() => removerFoto(presepio.id));
              }}
              className={botao("perigo", "p")}
            >
              Remover
            </button>
          )}
        </div>
        <div className="mt-2 space-y-2">
          {erroLocal && <Mensagem estado={{ erro: erroLocal }} />}
          <Mensagem estado={estadoFoto} />
        </div>

        <form action={acaoDesc} className="mt-3">
          <input type="hidden" name="id" value={presepio.id} />
          <label htmlFor={`desc-${presepio.id}`} className="mb-1 block text-[0.85rem] font-bold text-oliva-escuro">
            Descrição (opcional)
          </label>
          <textarea id={`desc-${presepio.id}`} name="descricao" rows={2} maxLength={600} defaultValue={presepio.descricao ?? ""} className={`${campoAdmin} text-[0.95rem]`} />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <BotaoEnviar variante="secundario" className="!min-h-10 !text-[0.8rem]">Salvar descrição</BotaoEnviar>
            <Mensagem estado={estadoDesc} />
          </div>
        </form>
      </div>
      <Ampliacao presepio={ampliado ? presepio : null} aoFechar={() => setAmpliado(false)} />
    </li>
  );
}
