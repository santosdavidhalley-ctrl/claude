import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Link2, TriangleAlert } from "lucide-react";
import { COLLS, useFolegoStore, usePref } from "@/lib/folego/store";
import { normalize } from "@/lib/folego/normalize";
import { hoursLabel, iso, isoDay, noon, uid } from "@/lib/folego/format";
import type { Activity, CalEvent, Client, Coll, Data, Member, Row, Task, Theme, TimeEntry, View, Workspace } from "@/lib/folego/types";
import { STYLE } from "@/components/folego/styles";
import { E_IN, E_OUT, viewV } from "@/components/folego/atoms";
import { AppCtx, NOTIFY_DEFAULT, type App, type DialogState, type NotifyPrefs, type Timer } from "@/components/folego/context";
import { Dialogs } from "@/components/folego/dialogs";
import { Header, NAV, Sidebar, TabBar, Tray } from "@/components/folego/shell";
import { DashboardView } from "@/components/folego/dashboard-view";
import { TasksView } from "@/components/folego/tasks-view";
import { CalendarView } from "@/components/folego/calendar-view";
import { ClientsView } from "@/components/folego/clients-view";
import { AnalyticsView } from "@/components/folego/analytics-view";
import { TeamView } from "@/components/folego/team-view";
import { SettingsView } from "@/components/folego/settings-view";
import { HelpView } from "@/components/folego/help-view";
import { Asterisk } from "@/components/folego/brand";

/* Painel de operação da Fôlego: clientes, tarefas, agenda, horas e equipe.
   Os dados vivem no banco do artefato (compartilhado com a equipe) ou, fora
   do claude.ai, no navegador. Preferências pessoais ficam no navegador. */

const WS_DEFAULT: Workspace = { id: "workspace", name: "Fôlego", weekStart: 1, deliveryGoal: 0, revenueGoal: 0 };
const TIMER_ZERO: Timer = { since: null, acc: 0, clientId: null, taskId: null, label: "" };
const VIEWS = NAV.map((n) => n.id);
const ACTIVITY_KEEP = 150;

export interface FolegoDashboardProps {
  className?: string;
}

export default function FolegoDashboard({ className = "" }: FolegoDashboardProps) {
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const say = useCallback((msg: string) => setToast({ id: Date.now() + Math.random(), msg }), []);
  const store = useFolegoStore(say);
  const { data, viewer, put, remove } = store;

  const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const [theme, setTheme] = usePref<Theme>("theme", prefersDark ? "dark" : "light");
  const [view, setViewPref] = usePref<View>("view", "painel");
  const [localMe, setLocalMe] = usePref<string | null>("me", null);
  const [notify, setNotify] = usePref<NotifyPrefs>("notify", NOTIFY_DEFAULT);
  const [seen, setSeen] = usePref<number>("seen", 0);
  const [timer, setTimer] = usePref<Timer>("timer", TIMER_ZERO);
  const [meeting, setMeeting] = usePref<{ eventId: string; at: number } | null>("meeting", null);

  const [today, setToday] = useState(noon);
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [tray, setTray] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const [now, setNow] = useState(() => Date.now());
  const boardRef = useRef<HTMLElement | null>(null);
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const safeView: View = VIEWS.includes(view) ? view : "painel";
  const q = query.trim().toLowerCase();
  const dark = theme === "dark";
  const { members, clients, tasks, events, time, activity } = data;
  const ws = data.config.find((c) => c.id === "workspace") ?? WS_DEFAULT;
  const me = useMemo<Member | null>(() => (viewer.userId ? members.find((m) => m.userId === viewer.userId) : undefined) ?? members.find((m) => m.id === localMe) ?? null, [members, viewer.userId, localMe]);
  const readOnly = store.readOnly;

  /* Vira o dia sem precisar recarregar. */
  useEffect(() => {
    const t = window.setInterval(() => {
      const n = noon();
      setToday((d) => (iso(d) === iso(n) ? d : n));
    }, 60000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const ticking = timer.since !== null || meeting !== null;
  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [ticking]);
  const elapsed = Math.floor(timer.acc + (timer.since !== null ? Math.max(0, now - timer.since) / 1000 : 0));
  const meetingFor = meeting ? Math.floor(Math.max(0, now - meeting.at) / 1000) : null;

  /* ------------------------------------------------------------ escrita */

  const guard = useCallback(() => {
    if (readOnly) {
      say("Você está só visualizando. Peça acesso para editar.");
      return false;
    }
    return true;
  }, [readOnly, say]);

  const write = useCallback(<C extends Coll>(coll: C, row: Row<C>) => guard() && (put(coll, row), true), [guard, put]);

  const activityRef = useRef(activity);
  activityRef.current = activity;
  const meRef = useRef(me);
  meRef.current = me;

  const log = useCallback(
    (verb: string, what: string, v: View, ref: string | null) => {
      const a: Activity = { id: uid("a"), at: Date.now(), by: meRef.current?.id ?? null, verb, what: what.slice(0, 80), view: v, ref };
      put("activity", a);
      const list = activityRef.current;
      if (list.length >= ACTIVITY_KEEP) {
        [...list]
          .sort((x, y) => y.at - x.at)
          .slice(ACTIVITY_KEEP - 1)
          .slice(0, 12)
          .forEach((x) => remove("activity", x.id));
      }
    },
    [put, remove],
  );

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const saveTask = useCallback(
    (t: Task) => {
      const prev = tasksRef.current.find((x) => x.id === t.id);
      const next: Task = { ...t, doneAt: t.status === "done" ? (prev?.status === "done" ? (prev.doneAt ?? t.doneAt ?? Date.now()) : Date.now()) : null };
      if (!write("tasks", next)) return;
      if (!prev) {
        setFresh((f) => new Set(f).add(t.id));
        log("criou a tarefa", t.title, "tarefas", t.id);
      }
      if (next.status === "done" && prev?.status !== "done") log("entregou", t.title, "tarefas", t.id);
    },
    [write, log],
  );

  const deleteTask = useCallback(
    (id: string) => {
      if (!guard()) return;
      remove("tasks", id);
      if (timer.taskId === id) setTimer((x) => ({ ...x, taskId: null }));
    },
    [guard, remove, timer.taskId, setTimer],
  );

  const saveClient = useCallback(
    (c: Client) => {
      const isNew = !clients.some((x) => x.id === c.id);
      if (!write("clients", c)) return;
      if (isNew) log("cadastrou o cliente", c.name, "clientes", c.id);
    },
    [clients, write, log],
  );

  const deleteClient = useCallback(
    (id: string) => {
      if (!guard()) return;
      remove("clients", id);
      tasks.filter((t) => t.clientId === id).forEach((t) => put("tasks", { ...t, clientId: null }));
      events.filter((e) => e.clientId === id).forEach((e) => put("events", { ...e, clientId: null }));
      if (timer.clientId === id) setTimer((x) => ({ ...x, clientId: null }));
      say("Cliente excluído. As tarefas dele viraram internas.");
    },
    [guard, remove, put, tasks, events, timer.clientId, setTimer, say],
  );

  const saveEvent = useCallback(
    (e: CalEvent) => {
      const isNew = !events.some((x) => x.id === e.id);
      if (!write("events", e)) return;
      if (isNew) log("agendou", e.title, "calendario", e.id);
    },
    [events, write, log],
  );

  const deleteEvent = useCallback(
    (id: string) => {
      if (!guard()) return;
      remove("events", id);
      if (meeting?.eventId === id) setMeeting(null);
    },
    [guard, remove, meeting, setMeeting],
  );

  const saveMember = useCallback(
    (m: Member) => {
      const isNew = !members.some((x) => x.id === m.id);
      if (!write("members", m)) return;
      if (isNew) log("adicionou à equipe", m.name, "equipe", m.id);
    },
    [members, write, log],
  );

  const deleteMember = useCallback(
    (id: string) => {
      if (!guard()) return;
      remove("members", id);
      tasks.filter((t) => t.who.includes(id)).forEach((t) => put("tasks", { ...t, who: t.who.filter((x) => x !== id) }));
      events.filter((e) => e.who.includes(id)).forEach((e) => put("events", { ...e, who: e.who.filter((x) => x !== id) }));
      if (localMe === id) setLocalMe(null);
    },
    [guard, remove, put, tasks, events, localMe, setLocalMe],
  );

  const setMe = useCallback(
    (id: string | null) => {
      setLocalMe(id);
      if (!viewer.userId || readOnly) return;
      members.filter((m) => m.userId === viewer.userId && m.id !== id).forEach((m) => put("members", { ...m, userId: null }));
      const target = members.find((m) => m.id === id);
      if (target && target.userId !== viewer.userId && !target.userId) put("members", { ...target, userId: viewer.userId });
    },
    [setLocalMe, viewer.userId, readOnly, members, put],
  );

  const addTime = useCallback((e: Omit<TimeEntry, "id" | "createdAt">) => write("time", { ...e, id: uid("h"), createdAt: Date.now() }), [write]);
  const deleteTime = useCallback((id: string) => guard() && remove("time", id), [guard, remove]);
  const saveWorkspace = useCallback((w: Workspace) => write("config", { ...w, id: "workspace" }), [write]);

  const importAll = useCallback(
    (d: Partial<Data>) => {
      if (!guard()) return 0;
      let n = 0;
      for (const coll of COLLS) {
        const raw: unknown = d[coll];
        if (!Array.isArray(raw)) continue;
        const rows = normalize(coll, (raw as unknown[]).filter((r): r is Record<string, unknown> => !!r && typeof r === "object").slice(0, 5000));
        for (const row of rows) {
          if (!row.id) continue;
          put(coll, row);
          n++;
        }
      }
      return n;
    },
    [guard, put],
  );

  const clientName = useCallback((id: string | null) => (id ? (clients.find((c) => c.id === id)?.name ?? "Cliente removido") : "Interno"), [clients]);

  const go = useCallback(
    (v: View) => {
      setTray(false);
      setQuery("");
      setViewPref(v);
      boardRef.current?.scrollTo({ top: 0 });
      if (window.matchMedia("(max-width: 1023px)").matches) window.scrollTo({ top: 0 });
    },
    [setViewPref],
  );

  /* ------------------------------------------------------------ cronômetro */

  const onTimer = (a: "toggle" | "stop") => {
    const t = Date.now();
    setNow(t);
    if (a === "toggle") {
      setTimer((s) => (s.since !== null ? { ...s, acc: s.acc + (t - s.since) / 1000, since: null } : { ...s, since: t }));
      return;
    }
    const secs = elapsed;
    if (secs < 30) {
      setTimer(TIMER_ZERO);
      say(secs ? "Menos de 30 segundos não entra no registro." : "O cronômetro já está zerado.");
      return;
    }
    if (!me) {
      setTimer((s) => (s.since !== null ? { ...s, acc: s.acc + (t - s.since) / 1000, since: null } : s));
      say("Diga quem você é em Equipe para registrar as horas. O tempo ficou pausado.");
      return;
    }
    const task = tasks.find((x) => x.id === timer.taskId);
    const clientId = task?.clientId ?? timer.clientId;
    if (addTime({ memberId: me.id, clientId, taskId: task?.id ?? null, date: iso(today), seconds: secs, label: task?.title ?? (timer.label || "Trabalho") })) {
      setTimer({ ...TIMER_ZERO, taskId: timer.taskId, clientId: timer.clientId });
      say(`${hoursLabel(secs)} registradas em ${clientName(clientId)}.`);
    }
  };

  const onTimerTarget = (taskId: string | null, clientId: string | null) => setTimer((s) => ({ ...s, taskId, clientId }));

  const onMeeting = (e: CalEvent | null) => {
    if (meeting) {
      const ev = events.find((x) => x.id === meeting.eventId);
      const secs = Math.floor((Date.now() - meeting.at) / 1000);
      setMeeting(null);
      if (secs < 60) {
        say("Reunião encerrada. Menos de um minuto, nada registrado.");
        return;
      }
      if (!me) {
        say("Reunião encerrada. Diga quem você é em Equipe para registrar o tempo.");
        return;
      }
      if (addTime({ memberId: me.id, clientId: ev?.clientId ?? null, taskId: null, date: iso(today), seconds: secs, label: ev ? `Reunião: ${ev.title}` : "Reunião" })) say(`Reunião encerrada. ${hoursLabel(secs)} registradas.`);
      return;
    }
    if (e) {
      const t = Date.now();
      setNow(t);
      setMeeting({ eventId: e.id, at: t });
    }
  };

  /* ------------------------------------------------------------ avisos */

  const trayItems = useMemo(() => {
    const cat = (a: Activity): keyof NotifyPrefs => (a.verb === "entregou" ? "entregas" : a.view === "tarefas" ? "tarefas" : a.view === "clientes" ? "clientes" : a.view === "calendario" ? "calendario" : "equipe");
    const mine = (a: Activity) => {
      if (!me) return true;
      if (a.view === "tarefas") return !!tasks.find((t) => t.id === a.ref)?.who.includes(me.id);
      if (a.view === "calendario") return !!events.find((e) => e.id === a.ref)?.who.includes(me.id);
      if (a.view === "clientes") return clients.find((c) => c.id === a.ref)?.ownerId === me.id;
      return false;
    };
    return [...activity]
      .filter((a) => notify[cat(a)] && (!notify.soComigo || mine(a)))
      .sort((a, b) => b.at - a.at)
      .slice(0, 30);
  }, [activity, notify, me, tasks, events, clients]);
  const unread = trayItems.filter((a) => a.at > seen && a.by !== (me?.id ?? null)).length;

  const openActivity = (a: Activity) => {
    setSeen((s) => Math.max(s, a.at));
    go(a.view);
    if (!a.ref) return;
    const t = tasks.find((x) => x.id === a.ref);
    if (t) return setDialog({ kind: "task", task: t });
    const c = clients.find((x) => x.id === a.ref);
    if (c) return setDialog({ kind: "client", client: c });
    const e = events.find((x) => x.id === a.ref);
    if (e) return setDialog({ kind: "event", event: e });
  };

  /* ------------------------------------------------------------ atalhos */

  const keyRef = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keyRef.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || dialog) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    const k = e.key.toLowerCase();
    if (k === "/") {
      e.preventDefault();
      searchRef.current?.focus();
    } else if (k === "n" && !readOnly) {
      e.preventDefault();
      setDialog({ kind: "task" });
    } else if (k === "c" && !readOnly) {
      e.preventDefault();
      setDialog({ kind: "client" });
    } else if (k === "a" && !readOnly) {
      e.preventDefault();
      setDialog({ kind: "event" });
    } else if (k === "t") {
      setTheme(dark ? "light" : "dark");
    } else if (/^[1-8]$/.test(k)) {
      go(VIEWS[Number(k) - 1]);
    }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  /* ------------------------------------------------------------ contexto */

  const app: App = {
    data,
    members,
    clients,
    tasks,
    events,
    time,
    activity,
    ws,
    me,
    viewer,
    today,
    q,
    readOnly,
    mode: store.mode,
    sync: store.sync,
    setMe,
    say,
    go,
    open: (d) => (readOnly && !(("task" in d && d.task) || ("client" in d && d.client) || ("event" in d && d.event) || ("member" in d && d.member)) ? say("Você está só visualizando. Peça acesso para editar.") : setDialog(d)),
    saveTask,
    deleteTask,
    saveClient,
    deleteClient,
    saveEvent,
    deleteEvent,
    saveMember,
    deleteMember,
    addTime: (e) => void addTime(e),
    deleteTime: (id) => void deleteTime(id),
    saveWorkspace: (w) => void saveWorkspace(w),
    importAll,
    clientName,
  };

  const openCount = tasks.filter((t) => t.status !== "done").length;
  const monthKey = iso(today).slice(0, 7);
  const doneMonth = tasks.filter((t) => t.doneAt && isoDay(t.doneAt).startsWith(monthKey)).length;
  const needsMe = !me && members.length > 0 && safeView !== "equipe" && safeView !== "configuracoes";

  return (
    <MotionConfig reducedMotion="user">
      <AppCtx.Provider value={app}>
        <div lang="pt-BR" className={`fo-root ${dark ? "fo-dark" : ""} w-full ${className}`}>
          <style>{STYLE}</style>
          <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-3 p-2.5 sm:p-3.5 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
            <Sidebar view={safeView} onGo={go} openCount={openCount} done={doneMonth} goal={ws.deliveryGoal} />

            <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3 lg:min-h-0">
              <Header
                view={safeView}
                query={query}
                onQuery={setQuery}
                searchRef={searchRef}
                theme={theme}
                onTheme={() => setTheme(dark ? "light" : "dark")}
                unread={unread}
                tray={tray}
                onTray={() => setTray((o) => !o)}
                bellRef={bellRef}
                me={me}
                viewerName={viewer.name}
                onProfile={() => go("configuracoes")}
                sync={store.sync}
                mode={store.mode}
                trayNode={<Tray items={trayItems} seen={seen} meId={me?.id ?? null} members={members} bellRef={bellRef} onClose={() => setTray(false)} onRead={() => setSeen(Date.now())} onOpen={openActivity} />}
              />

              <motion.main
                ref={(el: HTMLElement | null) => {
                  boardRef.current = el;
                }}
                layoutScroll
                aria-labelledby={`fo-h-${safeView}`}
                className="fo-scroll min-w-0 flex-1 rounded-[var(--fo-r)] bg-muted px-2.5 pb-28 pt-5 sm:px-6 sm:pt-6 lg:min-h-0 lg:overflow-y-auto lg:pb-6"
              >
                {!store.ready && store.sync !== "offline" ? (
                  <div className="grid min-h-[60vh] place-items-center" role="status">
                    <div className="grid justify-items-center gap-4 text-center">
                      <Asterisk className="fo-respiro w-14 text-[var(--fo-or)]" style={{ animationDuration: "3s" }} />
                      <p className="text-[15px] font-bold text-muted-foreground">{store.sync === "slow" ? "Está demorando para conectar. Verifique a internet." : "Pegando fôlego…"}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Banners readOnly={readOnly} mode={store.mode} sync={store.sync} needsMe={needsMe} onMe={() => go("equipe")} />
                    <AnimatePresence mode="wait">
                      <motion.div key={safeView} variants={viewV} initial="hidden" animate="show" exit="exit" className="lg:flex lg:min-h-full lg:flex-col">
                        {safeView === "painel" ? (
                          <DashboardView timer={timer} elapsed={elapsed} onTimer={onTimer} onTimerTarget={onTimerTarget} meeting={meeting} meetingFor={meetingFor} onMeeting={onMeeting} />
                        ) : safeView === "tarefas" ? (
                          <TasksView fresh={fresh} />
                        ) : safeView === "calendario" ? (
                          <CalendarView />
                        ) : safeView === "clientes" ? (
                          <ClientsView />
                        ) : safeView === "analises" ? (
                          <AnalyticsView />
                        ) : safeView === "equipe" ? (
                          <TeamView />
                        ) : safeView === "configuracoes" ? (
                          <SettingsView theme={theme} onTheme={setTheme} notify={notify} onNotify={setNotify} />
                        ) : (
                          <HelpView />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </>
                )}
              </motion.main>
            </div>
          </div>

          <TabBar view={safeView} onGo={go} openCount={openCount} />

          <AnimatePresence>{dialog ? <Dialogs key={dialog.kind + ("task" in dialog && dialog.task ? dialog.task.id : "")} state={dialog} onClose={() => setDialog(null)} /> : null}</AnimatePresence>

          <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[92px] z-[70] flex justify-center px-4 lg:bottom-6">
            <AnimatePresence>
              {toast ? (
                <motion.p
                  key={toast.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, transition: { duration: 0.3, ease: E_IN } }}
                  transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                  className="flex max-w-full items-center gap-2.5 rounded-[var(--fo-rb)] bg-[#1E1E1E] px-4 py-3 text-[14px] font-bold text-[#F6F6F6] shadow-[0_16px_40px_-14px_rgb(20_20_18/.6)]"
                >
                  <Asterisk className="w-4 flex-none text-[#FF5911]" />
                  {toast.msg}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </AppCtx.Provider>
    </MotionConfig>
  );
}

function Banners({ readOnly, mode, sync, needsMe, onMe }: { readOnly: boolean; mode: "shared" | "local" | null; sync: string; needsMe: boolean; onMe: () => void }) {
  const items: { key: string; text: string; action?: { label: string; on: () => void }; icon: typeof Link2 }[] = [];
  if (sync === "offline") items.push({ key: "off", icon: TriangleAlert, text: "Sem conexão com o banco. O que você mudar agora pode não ser salvo." });
  if (readOnly) items.push({ key: "ro", icon: TriangleAlert, text: "Você está só visualizando. Para editar, peça a quem compartilhou um acesso com permissão de edição." });
  if (mode === "local") items.push({ key: "local", icon: TriangleAlert, text: "Modo local: os dados ficam só neste navegador. Para usar com a equipe, abra pelo link do artefato no claude.ai." });
  if (needsMe) items.push({ key: "me", icon: Link2, text: "Diga ao painel quem você é para ver suas tarefas e registrar horas.", action: { label: "Escolher", on: onMe } });
  if (!items.length) return null;
  return (
    <div className="mb-4 grid gap-2">
      {items.map((b) => (
        <motion.div key={b.key} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: E_OUT }} className="flex flex-wrap items-center gap-3 rounded-[var(--fo-rb)] bg-[var(--fo-warn-bg)] px-3.5 py-2.5 text-[13.5px] font-bold text-[var(--fo-warn)]">
          <b.icon className="h-4 w-4 flex-none" />
          <span className="min-w-0 flex-1">{b.text}</span>
          {b.action ? (
            <button type="button" onClick={b.action.on} className="fo-btn fo-black fo-focus h-9 px-3 !text-[11.5px]">
              {b.action.label}
            </button>
          ) : null}
        </motion.div>
      ))}
    </div>
  );
}
