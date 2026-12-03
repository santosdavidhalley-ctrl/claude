import { createContext, useContext } from "react";
import type { Activity, CalEvent, Client, Data, Member, Task, TimeEntry, View, Workspace } from "@/lib/folego/types";
import type { SyncState, Viewer } from "@/lib/folego/store";

export type DialogState =
  | { kind: "task"; task?: Task; preset?: Partial<Task> }
  | { kind: "client"; client?: Client }
  | { kind: "event"; event?: CalEvent; preset?: Partial<CalEvent> }
  | { kind: "member"; member?: Member };

export interface Timer {
  since: number | null;
  acc: number;
  clientId: string | null;
  taskId: string | null;
  label: string;
}

export interface App {
  data: Data;
  members: Member[];
  clients: Client[];
  tasks: Task[];
  events: CalEvent[];
  time: TimeEntry[];
  activity: Activity[];
  ws: Workspace;
  me: Member | null;
  viewer: Viewer;
  today: Date;
  q: string;
  readOnly: boolean;
  mode: "shared" | "local" | null;
  sync: SyncState;
  /** Diz ao painel quem é você: liga a conta (quando há) e lembra neste navegador. */
  setMe: (memberId: string | null) => void;
  say: (msg: string) => void;
  go: (v: View) => void;
  open: (d: DialogState) => void;
  saveTask: (t: Task) => void;
  deleteTask: (id: string) => void;
  saveClient: (c: Client) => void;
  deleteClient: (id: string) => void;
  saveEvent: (e: CalEvent) => void;
  deleteEvent: (id: string) => void;
  saveMember: (m: Member) => void;
  deleteMember: (id: string) => void;
  addTime: (e: Omit<TimeEntry, "id" | "createdAt">) => void;
  deleteTime: (id: string) => void;
  saveWorkspace: (w: Workspace) => void;
  importAll: (d: Partial<Data>) => number;
  clientName: (id: string | null) => string;
}

export const AppCtx = createContext<App | null>(null);

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useApp fora do AppCtx");
  return v;
}

/* Avisos: o que aparece no sino. Preferência deste navegador. */
export interface NotifyPrefs {
  tarefas: boolean;
  entregas: boolean;
  clientes: boolean;
  calendario: boolean;
  equipe: boolean;
  /** Só o que envolve você (responsável ou criado por você). */
  soComigo: boolean;
}
export const NOTIFY_DEFAULT: NotifyPrefs = { tarefas: true, entregas: true, clientes: true, calendario: true, equipe: true, soComigo: false };
