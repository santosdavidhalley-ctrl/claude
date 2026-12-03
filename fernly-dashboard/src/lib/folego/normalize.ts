import type { Activity, CalEvent, CheckItem, Client, Coll, Member, Row, Task, TimeEntry, Workspace } from "./types";

/* Dados compartilhados são entrada de outras pessoas e de versões antigas da
   página: cada linha passa por aqui e ganha tipos e valores padrão. */

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const strOrNull = (v: unknown) => (typeof v === "string" && v ? v : null);
const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const oneOf = <T extends string>(v: unknown, opts: readonly T[], d: T): T => (opts.includes(v as T) ? (v as T) : d);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isoOr = (v: unknown, d: string | null) => (typeof v === "string" && ISO.test(v) ? v : d);
const HM = /^\d{2}:\d{2}$/;

const SERVICES = ["site", "sistema", "agenda", "landing", "conteudo", "relatorio"] as const;

function member(r: Record<string, unknown>): Member {
  return { id: str(r.id), name: str(r.name, "Sem nome"), role: str(r.role), tint: str(r.tint, "#E5E5DA"), userId: strOrNull(r.userId), createdAt: num(r.createdAt) };
}

function client(r: Record<string, unknown>): Client {
  return {
    id: str(r.id),
    name: str(r.name, "Cliente sem nome"),
    segment: oneOf(r.segment, ["academia", "loja", "clinica", "escola", "esporte", "restaurante", "outro"] as const, "outro"),
    plan: oneOf(r.plan, ["folego12", "mensal", "avulso"] as const, "folego12"),
    fee: num(r.fee),
    services: strArr(r.services).filter((s): s is (typeof SERVICES)[number] => (SERVICES as readonly string[]).includes(s)),
    start: isoOr(r.start, "2026-01-01")!,
    months: Math.max(1, Math.min(60, Math.round(num(r.months, 12)))),
    status: oneOf(r.status, ["ativo", "pausado", "encerrado"] as const, "ativo"),
    ownerId: strOrNull(r.ownerId),
    contact: str(r.contact),
    notes: str(r.notes),
    createdAt: num(r.createdAt),
  };
}

function checklist(v: unknown): CheckItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x, i) => ({ id: str(x.id, `c${i}`), text: str(x.text), done: x.done === true }))
    .filter((x) => x.text);
}

function task(r: Record<string, unknown>): Task {
  return {
    id: str(r.id),
    title: str(r.title, "Tarefa sem título"),
    clientId: strOrNull(r.clientId),
    service: oneOf(r.service, SERVICES, "site"),
    pri: oneOf(r.pri, ["alta", "media", "baixa"] as const, "media"),
    status: oneOf(r.status, ["todo", "doing", "approval", "done"] as const, "todo"),
    due: isoOr(r.due, null),
    who: strArr(r.who),
    checklist: checklist(r.checklist),
    notes: str(r.notes),
    order: num(r.order, num(r.createdAt)),
    createdAt: num(r.createdAt),
    createdBy: strOrNull(r.createdBy),
    doneAt: typeof r.doneAt === "number" ? r.doneAt : null,
  };
}

function event(r: Record<string, unknown>): CalEvent {
  return {
    id: str(r.id),
    date: isoOr(r.date, "2026-01-01")!,
    from: HM.test(str(r.from)) ? str(r.from) : "09:00",
    to: HM.test(str(r.to)) ? str(r.to) : "10:00",
    title: str(r.title, "Compromisso"),
    kind: oneOf(r.kind, ["reuniao", "entrega", "captacao", "publicacao", "revisao"] as const, "reuniao"),
    clientId: strOrNull(r.clientId),
    who: strArr(r.who),
    notes: str(r.notes),
    createdAt: num(r.createdAt),
  };
}

function time(r: Record<string, unknown>): TimeEntry {
  return {
    id: str(r.id),
    memberId: str(r.memberId),
    clientId: strOrNull(r.clientId),
    taskId: strOrNull(r.taskId),
    date: isoOr(r.date, "2026-01-01")!,
    seconds: Math.max(0, Math.round(num(r.seconds))),
    label: str(r.label),
    createdAt: num(r.createdAt),
  };
}

function activity(r: Record<string, unknown>): Activity {
  return {
    id: str(r.id),
    at: num(r.at),
    by: strOrNull(r.by),
    verb: str(r.verb),
    what: str(r.what),
    ref: strOrNull(r.ref),
    view: oneOf(r.view, ["painel", "tarefas", "calendario", "clientes", "analises", "equipe", "configuracoes", "ajuda"] as const, "painel"),
  };
}

function config(r: Record<string, unknown>): Workspace {
  return { id: "workspace", name: str(r.name, "Fôlego") || "Fôlego", weekStart: r.weekStart === 0 ? 0 : 1, deliveryGoal: Math.max(0, num(r.deliveryGoal, 0)), revenueGoal: Math.max(0, num(r.revenueGoal, 0)) };
}

const FNS: { [C in Coll]: (r: Record<string, unknown>) => Row<C> } = { members: member, clients: client, tasks: task, events: event, time, activity, config };

export function normalize<C extends Coll>(coll: C, rows: Record<string, unknown>[]): Row<C>[] {
  return rows.filter((r) => typeof r.id === "string" && r.id).map((r) => FNS[coll](r) as Row<C>);
}
