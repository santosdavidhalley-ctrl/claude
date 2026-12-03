import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useReducedMotion } from "motion/react";
import { CheckSquare, Clock, Ellipsis, Flag, Pencil, Plus } from "lucide-react";
import { PRI_LABEL, SERVICE_SHORT, STATUSES, dayOffset, dueLabel, isOverdue, iso, taskProgress } from "@/lib/folego/format";
import type { Status, Task } from "@/lib/folego/types";
import { Btn, E_INOUT, E_OUT, Seg, Stack, ViewHead, cardV, fileV } from "./atoms";
import { useApp } from "./context";

type Filter = "todas" | "minhas" | "urgentes" | "semana" | "atrasadas";

const byOrder = (a: Task, b: Task) => a.order - b.order || a.createdAt - b.createdAt;

function moveLocal(list: Task[], id: string, status: Status, before: string | null) {
  const t = list.find((x) => x.id === id);
  if (!t) return list;
  const rest = list.filter((x) => x.id !== id);
  const moved = { ...t, status };
  const at = before ? rest.findIndex((x) => x.id === before) : -1;
  if (at < 0) return [...rest, moved];
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

function TaskBody({ t, menu }: { t: Task; menu?: ReactNode }) {
  const app = useApp();
  const due = dueLabel(t, app.today);
  const prog = taskProgress(t);
  const done = t.checklist.filter((c) => c.done).length;
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={`fo-tag fo-tag-${t.service}`}>{SERVICE_SHORT[t.service]}</span>
        <span className={`inline-flex items-center gap-1 text-[11.5px] font-bold ${t.pri === "alta" ? "text-[var(--fo-or-ink)]" : t.pri === "media" ? "text-foreground" : "text-muted-foreground"}`}>
          <Flag className="h-[13px] w-[13px]" fill={t.pri === "alta" ? "currentColor" : "none"} />
          {PRI_LABEL[t.pri]}
        </span>
        {menu}
      </div>
      <p className={`mt-2.5 text-[14.5px] font-bold leading-[1.35] ${t.status === "done" ? "text-muted-foreground line-through decoration-[var(--fo-hatch)]" : ""}`}>{t.title}</p>
      {t.clientId ? <p className="mt-0.5 truncate text-[12.5px] text-[var(--fo-faint)]">{app.clientName(t.clientId)}</p> : null}
      <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full origin-left rounded-full bg-[var(--fo-or)]" initial={false} animate={{ scaleX: prog }} transition={{ duration: 0.6, ease: E_OUT }} />
      </div>
      <div className="mt-3 flex items-center gap-2.5 whitespace-nowrap text-xs text-muted-foreground">
        <span className={`inline-flex items-center gap-1 ${due.late ? "font-bold text-[var(--fo-or-ink)]" : ""}`}>
          <Clock className="h-3.5 w-3.5" />
          {due.text}
        </span>
        {t.checklist.length ? (
          <span className="inline-flex items-center gap-1">
            <CheckSquare className="h-3.5 w-3.5" />
            {done}/{t.checklist.length}
          </span>
        ) : null}
        <span className="ml-auto">
          <Stack ids={t.who} members={app.members} size={28} max={3} />
        </span>
      </div>
    </>
  );
}

function TaskCard({
  t,
  placeholder,
  fresh,
  celebrate,
  menuOpen,
  onMenu,
  onMove,
  onEdit,
  onPointerDown,
}: {
  t: Task;
  placeholder: boolean;
  fresh: boolean;
  celebrate: boolean;
  menuOpen: boolean;
  onMenu: (open: boolean) => void;
  onMove: (s: Status) => void;
  onEdit: () => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
}) {
  const app = useApp();
  const [scope, run] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (celebrate && !reduce && scope.current) run(scope.current, { scale: [1, 1.03, 1] }, { duration: 0.5, ease: E_INOUT });
  }, [celebrate, reduce, run, scope]);

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const away = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) onMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onMenu(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [menuOpen, onMenu]);

  const menu = (
    <button
      ref={btnRef}
      type="button"
      aria-label={`Ações de “${t.title}”`}
      aria-haspopup="menu"
      aria-expanded={menuOpen}
      onClick={(e) => {
        e.stopPropagation();
        onMenu(!menuOpen);
      }}
      className="fo-focus relative z-[2] ml-auto grid h-[32px] w-[32px] place-items-center rounded-[var(--fo-rb)] text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <Ellipsis className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <motion.article
      layout
      data-fo-task={t.id}
      initial={fresh ? { opacity: 0, y: -16, scale: 0.95 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ layout: { type: "spring", bounce: 0, duration: 0.45 }, default: { type: "spring", bounce: 0, duration: 0.45 } }}
      onPointerDown={onPointerDown}
      className={`relative select-none rounded-[var(--fo-r)] ${menuOpen ? "z-20" : "z-0"} ${placeholder ? "bg-transparent shadow-[inset_0_0_0_1.5px_var(--fo-or)]" : "bg-card shadow-[var(--fo-shadow)] md:cursor-grab md:active:cursor-grabbing"}`}
    >
      {placeholder ? <div aria-hidden="true" className="absolute inset-0 rounded-[var(--fo-r)] bg-[var(--fo-or-soft)] opacity-60" /> : null}
      <div ref={scope} className={`px-3.5 pb-3 pt-3.5 ${placeholder ? "invisible" : ""}`}>
        <TaskBody t={t} menu={menu} />
      </div>
      {!placeholder ? <button type="button" onClick={onEdit} className="fo-focus absolute inset-0 z-[1] rounded-[var(--fo-r)]" aria-label={`Abrir “${t.title}”`} /> : null}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label="Ações"
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="absolute right-2 top-12 z-30 min-w-[200px] origin-top-right rounded-[var(--fo-r)] bg-card p-1.5 shadow-[var(--fo-pop)]"
          >
            <p className="fo-label px-2.5 pb-1 pt-2 !text-[10.5px] text-[var(--fo-faint)]">Mover para</p>
            {STATUSES.map((s, i) => {
              const here = s.id === t.status;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  role="menuitem"
                  aria-disabled={here || app.readOnly}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.25 }}
                  onClick={() => {
                    if (here || app.readOnly) return;
                    onMove(s.id);
                    onMenu(false);
                  }}
                  onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                    e.preventDefault();
                    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
                    const at = items.indexOf(e.currentTarget);
                    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-[var(--fo-rb)] px-2.5 py-2 text-left text-sm font-bold outline-none ${here ? "cursor-default text-[var(--fo-faint)]" : "hover:bg-[var(--fo-or-soft)] focus-visible:bg-[var(--fo-or-soft)]"}`}
                >
                  <span className={`h-3 w-3 flex-none rounded-[3px] fo-st-${s.id}`} />
                  {s.label}
                  {here ? <span className="ml-auto text-xs font-normal">Atual</span> : null}
                </motion.button>
              );
            })}
            <div className="my-1 h-px bg-[var(--border)]" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onMenu(false);
                onEdit();
              }}
              className="flex w-full items-center gap-2.5 rounded-[var(--fo-rb)] px-2.5 py-2 text-left text-sm font-bold outline-none hover:bg-[var(--fo-or-soft)] focus-visible:bg-[var(--fo-or-soft)]"
            >
              <Pencil className="h-4 w-4" /> Abrir e editar
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

interface DragState {
  id: string;
  pointerId: number;
  sx: number;
  sy: number;
  offX: number;
  offY: number;
  w: number;
  active: boolean;
  from: Status;
  key: string;
}

export function TasksView({ fresh }: { fresh: Set<string> }) {
  const app = useApp();
  const { q, today, tasks, members } = app;
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("todas");
  const [client, setClient] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; w: number; dropping: boolean } | null>(null);
  const [local, setLocal] = useState<Task[] | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const droppedAt = useRef(0);
  const sorted = useMemo(() => [...tasks].sort(byOrder), [tasks]);
  const list = local ?? sorted;
  const listRef = useRef(list);
  listRef.current = list;
  const appRef = useRef(app);
  appRef.current = app;
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);
  const todayIso = iso(today);
  const weekEnd = iso(dayOffset(today, 7));

  const matches = (t: Task) => {
    if (filter === "minhas" && !(app.me && t.who.includes(app.me.id))) return false;
    if (filter === "urgentes" && t.pri !== "alta") return false;
    if (filter === "semana" && (t.status === "done" || !t.due || t.due < todayIso || t.due > weekEnd)) return false;
    if (filter === "atrasadas" && !isOverdue(t, today)) return false;
    if (client && (client === "_none" ? t.clientId !== null : t.clientId !== client)) return false;
    if (q) {
      const hay = `${t.title} ${SERVICE_SHORT[t.service]} ${app.clientName(t.clientId)} ${t.who.map((id) => members.find((m) => m.id === id)?.name ?? "").join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };
  const shown = list.filter(matches);

  /** Grava a nova etapa e a posição entre os vizinhos da coluna. */
  const commit = (id: string, from: Status, arranged: Task[]) => {
    const t = arranged.find((x) => x.id === id);
    if (!t) return;
    const col = arranged.filter((x) => x.status === t.status);
    const i = col.findIndex((x) => x.id === id);
    const prev = col[i - 1];
    const next = col[i + 1];
    const order = prev && next ? (prev.order + next.order) / 2 : prev ? prev.order + 1 : next ? next.order - 1 : 0;
    const to = t.status;
    const orig = appRef.current.tasks.find((x) => x.id === id);
    if (!orig) return;
    if (orig.status === to && orig.order === order) return;
    appRef.current.saveTask({ ...orig, status: to, order });
    if (to !== from) {
      const label = STATUSES.find((s) => s.id === to)?.label ?? to;
      setLive(`${t.title} foi para ${label}`);
      if (to === "done") {
        setCelebrate(id);
        window.setTimeout(() => setCelebrate((c) => (c === id ? null : c)), 900);
      }
    }
  };

  const moveByMenu = (id: string, s: Status) => {
    const t = list.find((x) => x.id === id);
    if (!t) return;
    const top = list.filter((x) => x.status === s).reduce((m, x) => Math.min(m, x.order), 0);
    app.saveTask({ ...t, status: s, order: top - 1 });
    setLive(`${t.title} foi para ${STATUSES.find((x) => x.id === s)?.label}`);
    if (s === "done") {
      setCelebrate(id);
      window.setTimeout(() => setCelebrate((c) => (c === id ? null : c)), 900);
    }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      const wrap = wrapRef.current;
      if (!d || !wrap || e.pointerId !== d.pointerId) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
        d.active = true;
        setMenu(null);
        setLocal(listRef.current);
        setDrag({ id: d.id, w: d.w, dropping: false });
      }
      const wr = wrap.getBoundingClientRect();
      gx.set(e.clientX - wr.left - d.offX);
      gy.set(e.clientY - wr.top - d.offY);
      const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const col = under?.closest<HTMLElement>("[data-fo-col]");
      if (!col) {
        setOver(null);
        return;
      }
      const status = col.dataset.foCol as Status;
      setOver(status);
      let before: string | null = null;
      for (const c of col.querySelectorAll<HTMLElement>("[data-fo-task]")) {
        if (c.dataset.foTask === d.id) continue;
        const r = c.getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) {
          before = c.dataset.foTask ?? null;
          break;
        }
      }
      const key = `${status}|${before ?? ""}`;
      if (key !== d.key) {
        d.key = key;
        setLocal((ts) => moveLocal(ts ?? listRef.current, d.id, status, before));
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      if (!d.active) return;
      setOver(null);
      const wrap = wrapRef.current;
      const ph = wrap?.querySelector<HTMLElement>(`[data-fo-task="${d.id}"]`);
      droppedAt.current = Date.now();
      const done = () => {
        droppedAt.current = Date.now();
        const arranged = listRef.current;
        setDrag(null);
        commit(d.id, d.from, arranged);
        setLocal(null);
      };
      if (!wrap || !ph || reduce || e.type === "pointercancel") {
        done();
        return;
      }
      setDrag((s) => (s ? { ...s, dropping: true } : s));
      const wr = wrap.getBoundingClientRect();
      const r = ph.getBoundingClientRect();
      Promise.all([animate(gx, r.left - wr.left, { duration: 0.32, ease: E_OUT }), animate(gy, r.top - wr.top, { duration: 0.32, ease: E_OUT })]).then(done);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // commit lê refs; os ouvintes só precisam ser ligados uma vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gx, gy, reduce]);

  const startDrag = (e: ReactPointerEvent<HTMLElement>, t: Task) => {
    if (app.readOnly || e.pointerType === "touch" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[role=menu],[aria-haspopup]")) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = e.currentTarget.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    gx.set(r.left - wr.left);
    gy.set(r.top - wr.top);
    dragRef.current = { id: t.id, pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top, w: r.width, active: false, from: t.status, key: "" };
  };

  const ghost = drag ? list.find((t) => t.id === drag.id) : undefined;

  return (
    <>
      <ViewHead title="Tarefas" sub="Arraste o cartão entre as etapas ou use o menu. Toque para abrir." id="fo-h-tarefas">
        <Btn className="fo-primary" onClick={() => app.open({ kind: "task", preset: client && client !== "_none" ? { clientId: client } : undefined })} disabled={app.readOnly}>
          <Plus className="h-5 w-5" />
          Nova tarefa
        </Btn>
      </ViewHead>
      <motion.div variants={fileV} className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Seg<Filter>
          id="fo-filter"
          label="Filtrar tarefas"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "todas", label: "Todas" },
            { id: "minhas", label: "Minhas" },
            { id: "urgentes", label: "Urgentes" },
            { id: "semana", label: "Esta semana" },
            { id: "atrasadas", label: "Atrasadas" },
          ]}
        />
        <label className="min-w-[200px] flex-1 sm:max-w-[260px]">
          <span className="sr-only">Filtrar por cliente</span>
          <select value={client} onChange={(e) => setClient(e.target.value)} className="fo-input !h-[50px] !bg-card shadow-[var(--fo-shadow)] !border-transparent">
            <option value="">Todos os clientes</option>
            <option value="_none">Internas (sem cliente)</option>
            {app.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <p className="px-1 text-sm text-muted-foreground sm:ml-auto">
          <b className="font-black text-foreground">{shown.length}</b> {shown.length === 1 ? "tarefa" : "tarefas"}
        </p>
      </motion.div>
      {filter === "minhas" && !app.me ? (
        <p className="mb-4 rounded-[var(--fo-rb)] bg-[var(--fo-or-soft)] px-4 py-3 text-[14px]">
          Para ver as suas tarefas, ligue sua conta a uma pessoa da equipe em <b>Equipe › Este sou eu</b>.
        </p>
      ) : null}
      <div ref={wrapRef} className="relative">
        <motion.div layoutScroll className="fo-kanban fo-scroll">
          {STATUSES.map((s) => {
            const col = shown.filter((t) => t.status === s.id);
            const isOver = over === s.id;
            return (
              <motion.section
                key={s.id}
                variants={cardV}
                data-fo-col={s.id}
                aria-label={`${s.label}, ${col.length} tarefas`}
                className={`flex min-h-[420px] min-w-0 flex-col rounded-[var(--fo-r)] p-3 transition-[background-color,box-shadow] duration-200 ${
                  isOver ? "bg-[var(--fo-or-soft)] shadow-[inset_0_0_0_2px_var(--fo-or)]" : "bg-[color-mix(in_srgb,var(--card)_55%,transparent)] shadow-[inset_0_0_0_1px_var(--border)]"
                }`}
              >
                <div className="flex items-center gap-2.5 px-1 pb-3 pt-1">
                  <span className={`h-3 w-3 rounded-[3px] fo-st-${s.id}`} />
                  <h2 className="text-[14.5px] font-black">{s.label}</h2>
                  <span className="ml-auto min-w-7 rounded-[var(--fo-rt)] bg-card px-2 py-0.5 text-center text-[12.5px] font-black shadow-[inset_0_0_0_1px_var(--border)]">{col.length}</span>
                </div>
                <div className="grid min-h-[60px] min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3">
                  {col.map((t) => (
                    <TaskCard
                      key={t.id}
                      t={t}
                      placeholder={drag?.id === t.id}
                      fresh={fresh.has(t.id)}
                      celebrate={celebrate === t.id}
                      menuOpen={menu === t.id}
                      onMenu={(o) => setMenu(o ? t.id : null)}
                      onMove={(st) => moveByMenu(t.id, st)}
                      onEdit={() => {
                        if (Date.now() - droppedAt.current < 400) return;
                        app.open({ kind: "task", task: tasks.find((x) => x.id === t.id) ?? t });
                      }}
                      onPointerDown={(e) => startDrag(e, t)}
                    />
                  ))}
                  {col.length === 0 ? (
                    <p className="rounded-[var(--fo-r)] px-2.5 py-5 text-center text-[13px] text-[var(--fo-faint)] shadow-[inset_0_0_0_1.5px_var(--border)]">
                      {q || filter !== "todas" || client ? "Nada com esse filtro" : s.id === "done" ? "As entregas aparecem aqui" : "Solte um cartão aqui"}
                    </p>
                  ) : null}
                </div>
              </motion.section>
            );
          })}
        </motion.div>
        {drag && ghost ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-40 cursor-grabbing rounded-[var(--fo-r)] bg-card px-3.5 pb-3 pt-3.5 shadow-[0_24px_50px_-16px_rgb(30_30_30/0.45)]"
            style={{ x: gx, y: gy, width: drag.w }}
            initial={{ scale: 1, rotate: 0 }}
            animate={{ scale: drag.dropping ? 1 : 1.03, rotate: drag.dropping ? 0 : -1.2 }}
            transition={{ duration: 0.25, ease: E_OUT }}
          >
            <TaskBody t={ghost} menu={<span className="ml-auto h-[32px] w-[32px]" />} />
          </motion.div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </>
  );
}
