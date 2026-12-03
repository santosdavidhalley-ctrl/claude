import type { CalEvent, Client, ClientStatus, EventKind, Plan, Pri, Segment, Service, Status, Task } from "./types";

/* ---------------------------------------------------------------- datas */

export const noon = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
};
export const dayOffset = (base: Date, n: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseIso = (k: string) => new Date(`${k}T12:00:00`);
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
export const addMonths = (d: Date, n: number) => {
  const r = new Date(d.getFullYear(), d.getMonth() + n, 1, 12);
  r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
};
export const startOfWeek = (d: Date, weekStart: 0 | 1) => dayOffset(d, -((d.getDay() - weekStart + 7) % 7));
export const isoDay = (ms: number) => iso(new Date(ms));

const L = "pt-BR";
export const fmtLong = new Intl.DateTimeFormat(L, { day: "numeric", month: "short", year: "numeric" });
export const fmtShort = new Intl.DateTimeFormat(L, { day: "numeric", month: "short" });
export const fmtMonth = new Intl.DateTimeFormat(L, { month: "long", year: "numeric" });
export const fmtMonthOnly = new Intl.DateTimeFormat(L, { month: "long" });
export const fmtDow = new Intl.DateTimeFormat(L, { weekday: "long" });
export const fmtDowShort = new Intl.DateTimeFormat(L, { weekday: "short" });
export const fmtDayLong = new Intl.DateTimeFormat(L, { day: "numeric", month: "long" });
export const fmtFull = new Intl.DateTimeFormat(L, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const fmtMon = new Intl.DateTimeFormat(L, { month: "short" });
const brl = new Intl.NumberFormat(L, { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brlCompact = new Intl.NumberFormat(L, { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 });
export const money = (v: number) => brl.format(v || 0);
export const moneyShort = (v: number) => (Math.abs(v) >= 10000 ? brlCompact.format(v) : brl.format(v || 0));
export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const dow = (d: Date) => cap(fmtDowShort.format(d).replace(".", ""));

export const hms = (s: number) => [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
export const ms = (s: number) => [s / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
export const hoursLabel = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.round((s % 3600) / 60);
  return h ? `${h}h${m ? ` ${String(m).padStart(2, "0")}min` : ""}` : `${m}min`;
};
export const hoursNum = (s: number) => Math.round((s / 3600) * 10) / 10;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* ---------------------------------------------------------------- rótulos */

export const SERVICES: { id: Service; label: string; short: string }[] = [
  { id: "site", label: "Site", short: "Site" },
  { id: "sistema", label: "Sistema", short: "Sistema" },
  { id: "agenda", label: "Agenda e matrícula", short: "Agenda" },
  { id: "landing", label: "Página de campanha", short: "Campanha" },
  { id: "conteudo", label: "Conteúdo mensal", short: "Conteúdo" },
  { id: "relatorio", label: "Metas e relatórios", short: "Relatório" },
];
export const SERVICE_LABEL = Object.fromEntries(SERVICES.map((s) => [s.id, s.label])) as Record<Service, string>;
export const SERVICE_SHORT = Object.fromEntries(SERVICES.map((s) => [s.id, s.short])) as Record<Service, string>;

export const STATUSES: { id: Status; label: string; hint: string }[] = [
  { id: "todo", label: "A fazer", hint: "Fila da equipe" },
  { id: "doing", label: "Em produção", hint: "Mão na massa" },
  { id: "approval", label: "Com o cliente", hint: "Aguardando aprovação" },
  { id: "done", label: "Entregue", hint: "No ar" },
];
export const STATUS_LABEL = Object.fromEntries(STATUSES.map((s) => [s.id, s.label])) as Record<Status, string>;

export const PRIS: { id: Pri; label: string }[] = [
  { id: "alta", label: "Alta" },
  { id: "media", label: "Média" },
  { id: "baixa", label: "Baixa" },
];
export const PRI_LABEL = Object.fromEntries(PRIS.map((p) => [p.id, p.label])) as Record<Pri, string>;

export const KINDS: { id: EventKind; label: string }[] = [
  { id: "reuniao", label: "Reunião" },
  { id: "entrega", label: "Entrega" },
  { id: "captacao", label: "Captação" },
  { id: "publicacao", label: "Publicação" },
  { id: "revisao", label: "Revisão trimestral" },
];
export const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.id, k.label])) as Record<EventKind, string>;

export const PLANS: { id: Plan; label: string; feeLabel: string }[] = [
  { id: "folego12", label: "Plano Fôlego 12 meses", feeLabel: "Mensalidade (R$)" },
  { id: "mensal", label: "Conteúdo mensal", feeLabel: "Mensalidade (R$)" },
  { id: "avulso", label: "Projeto avulso", feeLabel: "Valor do projeto (R$)" },
];
export const PLAN_LABEL = Object.fromEntries(PLANS.map((p) => [p.id, p.label])) as Record<Plan, string>;

export const SEGMENTS: { id: Segment; label: string }[] = [
  { id: "academia", label: "Academia ou estúdio" },
  { id: "loja", label: "Rede de lojas" },
  { id: "clinica", label: "Clínica" },
  { id: "escola", label: "Escola ou curso" },
  { id: "esporte", label: "Marca de esporte" },
  { id: "restaurante", label: "Restaurante" },
  { id: "outro", label: "Outro" },
];
export const SEGMENT_LABEL = Object.fromEntries(SEGMENTS.map((s) => [s.id, s.label])) as Record<Segment, string>;

export const CLIENT_STATUS: { id: ClientStatus; label: string }[] = [
  { id: "ativo", label: "Ativo" },
  { id: "pausado", label: "Pausado" },
  { id: "encerrado", label: "Encerrado" },
];
export const CLIENT_STATUS_LABEL = Object.fromEntries(CLIENT_STATUS.map((s) => [s.id, s.label])) as Record<ClientStatus, string>;

/** Tons para avatares, todos da família gelo, areia e laranja. */
export const TINTS = ["#FFC7AD", "#E5E5DA", "#FFDCCB", "#D9D9CC", "#FFB38F", "#EDE6D6", "#F7D2BF", "#CFCFC2"];

/* ---------------------------------------------------------------- regras */

export function dueLabel(t: Task, today: Date) {
  if (!t.due) return { text: "Sem prazo", late: false };
  const n = daysBetween(today, parseIso(t.due));
  if (t.status === "done") return { text: fmtShort.format(parseIso(t.due)).replace(".", ""), late: false };
  if (n < 0) return { text: `${-n}d de atraso`, late: true };
  if (n === 0) return { text: "Hoje", late: true };
  if (n === 1) return { text: "Amanhã", late: false };
  return { text: `Em ${n} dias`, late: false };
}

export const isOverdue = (t: Task, today: Date) => t.status !== "done" && !!t.due && t.due < iso(today);

export function taskProgress(t: Task) {
  if (t.status === "done") return 1;
  if (t.checklist.length) return t.checklist.filter((c) => c.done).length / t.checklist.length;
  return t.status === "approval" ? 0.85 : t.status === "doing" ? 0.4 : 0;
}

/** Mês do contrato (1 a months), próxima revisão trimestral e renovação. */
export function contractInfo(c: Client, today: Date) {
  const start = parseIso(c.start);
  const elapsed = Math.max(0, (today.getFullYear() - start.getFullYear()) * 12 + today.getMonth() - start.getMonth() + (today.getDate() >= start.getDate() ? 0 : -1));
  const month = Math.min(c.months, elapsed + 1);
  const end = addMonths(start, c.months);
  let review: Date | null = null;
  for (let k = 3; k <= c.months; k += 3) {
    const r = addMonths(start, k);
    if (r >= today) {
      review = r;
      break;
    }
  }
  return { month, end, review, started: start <= today, daysToEnd: daysBetween(today, end) };
}

export const monthlyRevenue = (clients: Client[]) => clients.filter((c) => c.status === "ativo" && c.plan !== "avulso").reduce((s, c) => s + (c.fee || 0), 0);

export const sortEvents = (a: CalEvent, b: CalEvent) => a.date.localeCompare(b.date) || a.from.localeCompare(b.from);

export const csvCell = (v: string | number) => {
  const s = String(v ?? "");
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
