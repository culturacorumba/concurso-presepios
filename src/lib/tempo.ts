/** Datas e horários sempre no fuso oficial do concurso. */
export const FUSO = "America/Campo_Grande";

function partes(date: Date) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const p: Record<string, string> = {};
  for (const { type, value } of fmt.formatToParts(date)) p[type] = value;
  return {
    ano: Number(p.year),
    mes: Number(p.month),
    dia: Number(p.day),
    hora: Number(p.hour),
    minuto: Number(p.minute),
    segundo: Number(p.second),
  };
}

/** Diferença (ms) entre o horário de parede no fuso e o UTC, para o instante dado. */
function deslocamento(date: Date) {
  const p = partes(date);
  const comoUtc = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo);
  return comoUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** "2026-12-10T18:00" (horário de Campo Grande) → ISO UTC */
export function deEntradaLocal(valor: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor.trim());
  if (!m) return null;
  const [, a, me, d, h, mi] = m.map(Number);
  const palpite = Date.UTC(a, me - 1, d, h, mi);
  let instante = palpite - deslocamento(new Date(palpite));
  instante = palpite - deslocamento(new Date(instante));
  return new Date(instante).toISOString();
}

/** ISO → "2026-12-10T18:00" no fuso de Campo Grande (para <input type="datetime-local">) */
export function paraEntradaLocal(iso: string | null): string {
  if (!iso) return "";
  const p = partes(new Date(iso));
  const z = (n: number) => String(n).padStart(2, "0");
  return `${p.ano}-${z(p.mes)}-${z(p.dia)}T${z(p.hora)}:${z(p.minuto)}`;
}

export function dataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function dataPorExtenso(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, day: "numeric", month: "long" }).format(new Date(iso));
}

export function horaCurta(iso: string): string {
  const p = partes(new Date(iso));
  return p.minuto === 0 ? `${p.hora}h` : `${p.hora}h${String(p.minuto).padStart(2, "0")}`;
}

/** "18:00" → "18h"; "18:30" → "18h30" */
export function horarioCurto(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** Minutos desde a meia-noite, no fuso de Campo Grande */
export function minutosDoDia(date: Date): number {
  const p = partes(date);
  return p.hora * 60 + p.minuto;
}

export function minutosDe(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Data de hoje (AAAA-MM-DD) em Campo Grande */
export function hojeLocal(date = new Date()): { ano: number; mes: number; dia: number } {
  const p = partes(date);
  return { ano: p.ano, mes: p.mes, dia: p.dia };
}

/** "Do dia 10 ao dia 21 de dezembro" / "De 30 de novembro a 2 de dezembro" */
export function periodoPorExtenso(inicioIso: string, fimIso: string): string {
  const i = partes(new Date(inicioIso));
  // O fim é exclusivo; se terminar à meia-noite, o último dia é o anterior.
  const fimDate = new Date(fimIso);
  const f0 = partes(fimDate);
  const fimEfetivo = f0.hora === 0 && f0.minuto === 0 ? new Date(fimDate.getTime() - 60_000) : fimDate;
  const f = partes(fimEfetivo);
  const mes = (iso: Date) =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, month: "long" }).format(iso);
  const mesI = mes(new Date(inicioIso));
  const mesF = mes(fimEfetivo);
  if (i.ano === f.ano && i.mes === f.mes && i.dia === f.dia) return `${i.dia} de ${mesI}`;
  if (i.mes === f.mes && i.ano === f.ano) return `${i.dia} a ${f.dia} de ${mesF}`;
  return `${i.dia} de ${mesI} a ${f.dia} de ${mesF}`;
}
