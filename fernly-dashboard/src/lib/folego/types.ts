/* Domínio da Fôlego: uma agência com clientes de longo prazo, entregas por
   serviço, calendário de conteúdo e revisão de metas a cada trimestre. */

export type View = "painel" | "tarefas" | "calendario" | "clientes" | "analises" | "equipe" | "configuracoes" | "ajuda";
export type Theme = "light" | "dark";

/** Os serviços que a Fôlego vende (plataforma da marca). */
export type Service = "site" | "sistema" | "agenda" | "landing" | "conteudo" | "relatorio";
export type Status = "todo" | "doing" | "approval" | "done";
export type Pri = "alta" | "media" | "baixa";
export type EventKind = "reuniao" | "entrega" | "captacao" | "publicacao" | "revisao";
export type Plan = "folego12" | "mensal" | "avulso";
export type ClientStatus = "ativo" | "pausado" | "encerrado";
export type Segment = "academia" | "loja" | "clinica" | "escola" | "esporte" | "restaurante" | "outro";

export interface Member {
  id: string;
  name: string;
  role: string;
  tint: string;
  /** Conta do claude.ai ligada a esta pessoa (id opaco do artefato). */
  userId: string | null;
  createdAt: number;
}

export interface Client {
  id: string;
  name: string;
  segment: Segment;
  plan: Plan;
  /** Mensalidade (planos) ou valor do projeto (avulso), em reais. */
  fee: number;
  services: Service[];
  /** Início do contrato, AAAA-MM-DD. */
  start: string;
  /** Duração do contrato em meses. */
  months: number;
  status: ClientStatus;
  ownerId: string | null;
  contact: string;
  notes: string;
  createdAt: number;
}

export interface CheckItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  clientId: string | null;
  service: Service;
  pri: Pri;
  status: Status;
  /** Prazo, AAAA-MM-DD, ou null. */
  due: string | null;
  who: string[];
  checklist: CheckItem[];
  notes: string;
  order: number;
  createdAt: number;
  createdBy: string | null;
  doneAt: number | null;
}

export interface CalEvent {
  id: string;
  date: string;
  from: string;
  to: string;
  title: string;
  kind: EventKind;
  clientId: string | null;
  who: string[];
  notes: string;
  createdAt: number;
}

export interface TimeEntry {
  id: string;
  memberId: string;
  clientId: string | null;
  taskId: string | null;
  /** Dia do registro, AAAA-MM-DD. */
  date: string;
  seconds: number;
  label: string;
  createdAt: number;
}

export interface Activity {
  id: string;
  at: number;
  by: string | null;
  verb: string;
  what: string;
  view: View;
  /** Id do item citado (tarefa, cliente, compromisso ou pessoa). */
  ref: string | null;
}

export interface Workspace {
  id: "workspace";
  name: string;
  weekStart: 0 | 1;
  /** Meta de entregas por mês (0 = sem meta). */
  deliveryGoal: number;
  /** Meta de receita recorrente mensal, em reais (0 = sem meta). */
  revenueGoal: number;
}

export interface Data {
  members: Member[];
  clients: Client[];
  tasks: Task[];
  events: CalEvent[];
  time: TimeEntry[];
  activity: Activity[];
  config: Workspace[];
}

export type Coll = keyof Data;
export type Row<C extends Coll> = Data[C][number];
