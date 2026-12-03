import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Pause, Play, Plus, Square, UserPlus, Users, Video, CalendarPlus, Building2, SquareCheckBig } from "lucide-react";
import { PLAN_LABEL, contractInfo, dayOffset, dow, fmtDowShort, fmtLong, fmtShort, hms, isOverdue, iso, isoDay, monthlyRevenue, moneyShort, ms, parseIso, sortEvents, startOfWeek, fmtFull, cap } from "@/lib/folego/format";
import type { CalEvent, Task } from "@/lib/folego/types";
import { Asterisk } from "./brand";
import { Avatar, Btn, Card, CardTitle, Chip, CountUp, E_INOUT, E_OUT, E_P4, Highlight, ViewHead, cardV, rowV, useCountUp } from "./atoms";
import { useApp, type Timer } from "./context";

/* ---------------------------------------------------------------- números */

function StatCard({ title, value, note, hero, area, onOpen, format }: { title: string; value: number; note: string; hero?: boolean; area: string; onOpen: () => void; format?: (n: number) => string }) {
  return (
    <Card as="article" area={area} lift className={`flex min-h-[150px] flex-col overflow-hidden xl:min-h-[164px] ${hero ? "fo-hero" : ""}`}>
      {hero ? <Asterisk className="fo-respiro pointer-events-none absolute -bottom-10 -right-8 -z-10 w-[150px] text-[#1E1E1E] opacity-[0.13]" /> : null}
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="fo-label !text-[11px] sm:!text-[12px]">{title}</h2>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Abrir ${title}`}
          className={`fo-focus grid h-[32px] w-[32px] flex-none place-items-center rounded-[var(--fo-rb)] transition-[transform,background-color,color] duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)] hover:rotate-45 sm:h-[38px] sm:w-[38px] ${
            hero ? "bg-[#1E1E1E] text-[#FF5911]" : "shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-foreground hover:text-card"
          }`}
        >
          <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
      <p className="mb-2 mt-auto pt-3 text-[38px] font-black leading-none tracking-[-0.03em] sm:text-[46px]">
        <CountUp value={value} format={format} />
      </p>
      <p className={`text-[12px] sm:text-[13px] ${hero ? "font-bold text-[#1E1E1E]" : "text-muted-foreground"}`}>{note}</p>
    </Card>
  );
}

/* ---------------------------------------------------------------- ritmo da semana */

function WeekBars() {
  const app = useApp();
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const todayIso = iso(app.today);
  const days = useMemo(() => {
    const s = startOfWeek(app.today, app.ws.weekStart);
    return Array.from({ length: 7 }, (_, i) => {
      const d = dayOffset(s, i);
      const k = iso(d);
      const done = app.tasks.filter((t) => t.doneAt && isoDay(t.doneAt) === k).length;
      const planned = app.tasks.filter((t) => t.status !== "done" && t.due === k).length;
      return { d, k, done, planned, future: k > todayIso };
    });
  }, [app.tasks, app.today, app.ws.weekStart, todayIso]);
  const todayIdx = Math.max(0, days.findIndex((x) => x.k === todayIso));
  const [sel, setSel] = useState(todayIdx);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();
  const max = Math.max(4, ...days.map((x) => (x.future ? x.planned : x.done)));
  const total = days.reduce((s, x) => s + x.done, 0);

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const x = Math.min(Math.max(br.left + br.width / 2 - cr.left - t.offsetWidth / 2, 6), cr.width - t.offsetWidth - 6);
      setPos({ x, y: br.top - cr.top - t.offsetHeight - 12 });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready, days]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  const b = days[sel];
  const tip = b.future ? `${b.planned} prevista${b.planned === 1 ? "" : "s"}` : `${b.done} entrega${b.done === 1 ? "" : "s"}`;
  return (
    <motion.section
      ref={(el: HTMLElement | null) => {
        cardRef.current = el;
      }}
      variants={cardV}
      style={{ gridArea: "an" }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle id={`${id}-h`}>Ritmo da semana</CardTitle>
        <span className="text-[13px] text-muted-foreground">
          <b className="font-black text-foreground">{total}</b> entregue{total === 1 ? "" : "s"}
        </span>
      </div>
      <p className="sr-only">Tarefas entregues por dia nesta semana. Dias à frente mostram as tarefas com prazo, em hachurado.</p>
      <ol className="mt-5 grid min-h-[170px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[150px]">
        {days.map((bar, i) => {
          const v = bar.future ? bar.planned : bar.done;
          const h = Math.max(14, (v / max) * 100);
          const isToday = bar.k === todayIso;
          return (
            <li key={bar.k} onPointerEnter={() => setSel(i)} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
              <button
                ref={(el) => {
                  barRefs.current[i] = el;
                }}
                type="button"
                aria-label={`${cap(fmtFull.format(bar.d))}: ${bar.future ? `${bar.planned} previstas` : `${bar.done} entregas`}`}
                aria-pressed={sel === i}
                onPointerEnter={() => setSel(i)}
                onFocus={() => setSel(i)}
                onClick={() => setSel(i)}
                style={{ height: v ? `${h}%` : "6px" }}
                className={`fo-focus relative w-full self-end overflow-hidden rounded-[var(--fo-rb)] [-webkit-tap-highlight-color:transparent] ${v ? "min-h-10" : ""}`}
              >
                <motion.span
                  initial={{ y: "101%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.9, ease: E_P4, delay: 0.5 + i * 0.06 }}
                  className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                    v === 0 ? "bg-[var(--border)]" : bar.future ? "fo-hatch" : isToday ? "bg-[var(--fo-or)]" : "bg-[var(--fo-strong)]"
                  }`}
                />
              </button>
              <span aria-hidden="true" className={`text-center text-[12.5px] ${sel === i ? "font-black text-foreground" : "font-bold text-[var(--fo-faint)]"}`}>
                {dow(bar.d).slice(0, 3)}
              </span>
            </li>
          );
        })}
      </ol>
      <motion.div
        ref={tipRef}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ x: pos.x, y: pos.y, opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ x: { duration: 0.45, ease: E_OUT }, y: { duration: 0.45, ease: E_OUT }, opacity: { duration: 0.3 }, scale: { type: "spring", bounce: 0, duration: 0.45 } }}
        className="fo-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[var(--fo-rt)] bg-[#1E1E1E] px-2 py-[3px] text-[11.5px] font-bold text-[#F6F6F6]"
      >
        {tip}
      </motion.div>
    </motion.section>
  );
}

/* ---------------------------------------------------------------- medidor */

function Gauge({ done, active, todo }: { done: number; active: number; todo: number }) {
  const raw = useId();
  const pid = `fo-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const total = done + active + todo;
  const share = (n: number) => (total ? (n / total) * 100 : 0);
  const pct = useCountUp(Math.round(share(done)), { duration: 1.2, delay: 0.45 });
  let at = 0;
  const segs = (
    [
      ["done", share(done)],
      ["active", share(active)],
      ["todo", share(todo)],
    ] as const
  ).map(([k, len]) => {
    const s = { k, len, off: -at };
    at += len;
    return s;
  });
  const stroke = { done: "var(--fo-strong)", active: "var(--fo-or)", todo: `url(#${pid})` };
  const D = "M32 120a98 98 0 0 1 196 0";
  return (
    <div className="relative mx-auto mt-3 grid w-full max-w-[290px] flex-1 place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: "var(--card)" }} />
            <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" style={{ stroke: "var(--fo-hatch)", strokeWidth: 2 }} />
          </pattern>
        </defs>
        <path d={D} pathLength={100} fill="none" strokeWidth={40} strokeLinecap="butt" style={{ stroke: "var(--muted)" }} />
        {[...segs].reverse().map((s, i) => (
          <motion.path
            key={s.k}
            d={D}
            pathLength={100}
            fill="none"
            strokeWidth={40}
            strokeLinecap="butt"
            style={{ stroke: stroke[s.k] }}
            initial={{ strokeDasharray: "0 100", strokeDashoffset: 0, opacity: 0 }}
            animate={{ strokeDasharray: `${s.len} 100`, strokeDashoffset: s.off, opacity: s.len < 0.5 ? 0 : 1 }}
            transition={{ duration: 1.2, ease: E_INOUT, delay: 0.4 + (2 - i) * 0.08 }}
          />
        ))}
      </svg>
      <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[42px] font-black leading-none tracking-[-0.04em] xl:text-[46px]">{Math.round(pct)}%</span>
        <span className="fo-label mt-1.5 !text-[10.5px] text-muted-foreground">Entregue</span>
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- primeiros passos */

function Onboarding() {
  const app = useApp();
  const steps = [
    { done: app.members.length > 0, t: "Monte a equipe", d: "Quem faz parte da Fôlego. Cada um pode ligar a própria conta.", a: "Adicionar pessoa", icon: UserPlus, go: () => app.open({ kind: "member" }) },
    { done: app.clients.length > 0, t: "Cadastre os clientes", d: "Plano, mensalidade e início do contrato. As revisões trimestrais saem sozinhas.", a: "Novo cliente", icon: Building2, go: () => app.open({ kind: "client" }) },
    { done: app.tasks.length > 0, t: "Puxe as primeiras tarefas", d: "Entregas por serviço, com prazo e responsável.", a: "Nova tarefa", icon: SquareCheckBig, go: () => app.open({ kind: "task" }) },
    { done: app.events.length > 0, t: "Feche a agenda", d: "Reuniões, captações, publicações e entregas no calendário.", a: "Agendar", icon: CalendarPlus, go: () => app.open({ kind: "event" }) },
  ];
  const left = steps.filter((s) => !s.done).length;
  if (!left) return null;
  return (
    <motion.section variants={cardV} aria-labelledby="fo-start-h" className="fo-deep relative mb-4 overflow-hidden rounded-[var(--fo-r)] p-5 sm:mb-5 sm:p-6">
      <Asterisk className="fo-respiro pointer-events-none absolute -right-16 -top-20 -z-10 w-[280px] text-[#FF5911] opacity-90 sm:-right-10" />
      <p className="fo-label text-[#FF5911]">Primeiros passos · faltam {left}</p>
      <h2 id="fo-start-h" className="fo-display mt-2 max-w-[16ch] text-[26px] sm:text-[32px]">
        Bora ganhar fôlego.
      </h2>
      <p className="mt-2 max-w-[52ch] text-[15px] text-[#E5E5DA]">Quatro passos e o painel começa a trabalhar com os números de verdade da agência.</p>
      <ol className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.t} className={`flex flex-col gap-2 rounded-[var(--fo-rb)] p-3.5 ${s.done ? "bg-[rgb(255_255_255/.06)]" : "bg-[rgb(255_255_255/.1)]"}`}>
            <span className="flex items-center gap-2.5">
              <span className={`grid h-7 w-7 flex-none place-items-center rounded-[var(--fo-rt)] text-[13px] font-black ${s.done ? "bg-[#FF5911] text-[#1E1E1E]" : "shadow-[inset_0_0_0_1.5px_#E5E5DA]"}`}>{s.done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}</span>
              <b className={`text-[15px] ${s.done ? "text-[#A9A99D] line-through" : ""}`}>{s.t}</b>
            </span>
            <span className="text-[13px] leading-[1.45] text-[#C9C9BD]">{s.d}</span>
            {!s.done ? (
              <button type="button" disabled={app.readOnly} onClick={s.go} className="fo-btn fo-primary fo-focus mt-auto inline-flex h-10 items-center justify-center gap-2 px-3 !text-[12px] disabled:opacity-50">
                <s.icon className="h-4 w-4" />
                {s.a}
              </button>
            ) : null}
          </li>
        ))}
      </ol>
    </motion.section>
  );
}

/* ---------------------------------------------------------------- painel */

export interface DashProps {
  timer: Timer;
  elapsed: number;
  onTimer: (a: "toggle" | "stop") => void;
  onTimerTarget: (taskId: string | null, clientId: string | null) => void;
  meeting: { eventId: string; at: number } | null;
  meetingFor: number | null;
  onMeeting: (e: CalEvent | null) => void;
}

export function DashboardView({ timer, elapsed, onTimer, onTimerTarget, meeting, meetingFor, onMeeting }: DashProps) {
  const app = useApp();
  const reduce = useReducedMotion();
  const { q, today, tasks, clients, members } = app;
  const todayIso = iso(today);
  const weekEnd = iso(dayOffset(today, 7));

  const active = clients.filter((c) => c.status === "ativo");
  const mrr = monthlyRevenue(clients);
  const doing = tasks.filter((t) => t.status === "doing");
  const approval = tasks.filter((t) => t.status === "approval");
  const late = tasks.filter((t) => isOverdue(t, today));
  const dueWeek = tasks.filter((t) => t.status !== "done" && t.due && t.due >= todayIso && t.due <= weekEnd).length;

  const now = new Date();
  const nowHm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const next = [...app.events].sort(sortEvents).find((e) => e.date > todayIso || (e.date === todayIso && e.to >= nowHm));
  const live = meeting ? app.events.find((e) => e.id === meeting.eventId) ?? null : null;
  const shown = live ?? next ?? null;

  const clist = active
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .map((c) => ({ c, info: contractInfo(c, today) }))
    .sort((a, b) => (a.info.review?.getTime() ?? Infinity) - (b.info.review?.getTime() ?? Infinity));
  const tlist = members.filter((m) => !q || `${m.name} ${m.role}`.toLowerCase().includes(q));
  const digits = hms(elapsed).replace(/:/g, "").split("").map(Number);
  const openTasks = tasks.filter((t) => t.status !== "done");
  const mine = app.me ? openTasks.filter((t) => t.who.includes(app.me!.id)) : [];
  const others = openTasks.filter((t) => !mine.includes(t));
  const running = timer.since !== null;
  const tones = ["bg-[#FF5911] text-[#1E1E1E]", "bg-[#1E1E1E] text-[#FF5911]", "bg-[#E5E5DA] text-[#1E1E1E]", "fo-sw-hatch text-foreground"];

  const currentOf = (id: string): Task | undefined => tasks.find((t) => t.status === "doing" && t.who.includes(id)) ?? tasks.find((t) => t.status === "approval" && t.who.includes(id));

  return (
    <>
      <ViewHead title="Painel" sub={`${cap(fmtFull.format(today))}. Constância é o nosso esporte.`} id="fo-h-painel">
        <Btn className="fo-primary" onClick={() => app.open({ kind: "task" })} disabled={app.readOnly}>
          <Plus className="h-5 w-5" />
          Nova tarefa
        </Btn>
        <Btn className="fo-ghost" onClick={() => app.open({ kind: "client" })} disabled={app.readOnly}>
          <Building2 className="h-5 w-5" />
          Novo cliente
        </Btn>
      </ViewHead>

      <Onboarding />

      <div className="fo-grid">
        <StatCard area="s1" hero title="Clientes ativos" value={active.length} note={mrr ? `${moneyShort(mrr)} por mês em contratos` : "Cadastre a mensalidade de cada um"} onOpen={() => app.go("clientes")} />
        <StatCard area="s2" title="Em produção" value={doing.length} note={dueWeek ? `${dueWeek} com prazo nesta semana` : "Nada vencendo nesta semana"} onOpen={() => app.go("tarefas")} />
        <StatCard area="s3" title="Com o cliente" value={approval.length} note={approval.length ? "Aguardando aprovação" : "Nada parado no cliente"} onOpen={() => app.go("tarefas")} />
        <StatCard area="s4" title="Atrasadas" value={late.length} note={late.length ? "Bora destravar hoje" : "Zero atraso. Isso é fôlego."} onOpen={() => app.go("tarefas")} />

        <WeekBars />

        <Card area="re" className="flex flex-col" label="Próximo compromisso">
          <CardTitle>{live ? "Em reunião" : "Próximo compromisso"}</CardTitle>
          {shown ? (
            <>
              <p className="mt-4 text-[21px] font-black leading-[1.15] tracking-[-0.02em] text-[var(--fo-or-ink)] xl:text-[22px]">{shown.title}</p>
              <p className="mb-5 mt-2 text-[14px] text-muted-foreground">
                {shown.date === todayIso ? "Hoje" : shown.date === iso(dayOffset(today, 1)) ? "Amanhã" : cap(fmtDowShort.format(parseIso(shown.date)).replace(".", "")) + ", " + fmtShort.format(parseIso(shown.date))} ·{" "}
                <time dateTime={shown.from}>{shown.from}</time> às <time dateTime={shown.to}>{shown.to}</time>
                {shown.clientId ? ` · ${app.clientName(shown.clientId)}` : ""}
              </p>
              <button
                type="button"
                aria-pressed={meeting !== null}
                onClick={() => onMeeting(meeting ? null : shown)}
                className={`fo-btn fo-focus mt-auto inline-flex h-12 w-full items-center justify-center gap-2.5 ${meeting ? "fo-black" : "fo-primary"}`}
              >
                {meeting ? (
                  <motion.span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-[#FF5911]" animate={reduce ? undefined : { scale: [1, 0.6], opacity: [1, 0.4] }} transition={{ duration: 0.7, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }} />
                ) : (
                  <Video className="h-5 w-5" />
                )}
                {meeting ? `Encerrar e registrar · ${ms(meetingFor ?? 0)}` : "Iniciar reunião"}
              </button>
            </>
          ) : (
            <>
              <p className="mt-4 text-[15px] text-muted-foreground">Agenda livre. Que tal marcar a próxima revisão com um cliente?</p>
              <button type="button" disabled={app.readOnly} onClick={() => app.open({ kind: "event" })} className="fo-btn fo-ghost fo-focus mt-auto inline-flex h-12 w-full items-center justify-center gap-2.5 disabled:opacity-50">
                <CalendarPlus className="h-5 w-5" />
                Agendar
              </button>
            </>
          )}
        </Card>

        <div className="fo-side">
          <Card area="pr" className="fo-grow flex flex-col" label="Clientes">
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Clientes</CardTitle>
              <Chip icon={Plus} onClick={() => app.open({ kind: "client" })} disabled={app.readOnly}>
                Novo
              </Chip>
            </div>
            <ul className="fo-scroll mt-4 grid max-h-[244px] gap-3 overflow-y-auto overscroll-contain pr-1">
              <AnimatePresence initial={false}>
                {clist.map(({ c, info }, i) => (
                  <motion.li key={c.id} layout="position" custom={i} variants={rowV} exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }}>
                    <button type="button" onClick={() => app.open({ kind: "client", client: c })} className="fo-focus flex w-full items-center gap-3 rounded-[var(--fo-rb)] text-left">
                      <span aria-hidden="true" className={`grid h-[30px] w-[30px] flex-none place-items-center rounded-[var(--fo-rt)] text-[13px] font-black ${tones[i % tones.length]}`}>
                        {c.name.trim()[0]?.toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-bold leading-[1.3]">
                          <Highlight text={c.name} q={q} />
                        </span>
                        <span className="block truncate text-xs text-[var(--fo-faint)]">
                          {c.plan === "avulso" ? PLAN_LABEL[c.plan] : `Mês ${info.month} de ${c.months}`}
                          {info.review ? ` · revisão ${fmtShort.format(info.review).replace(".", "")}` : ""}
                        </span>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {clist.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fo-faint)]">{q ? "Nenhum cliente com esse nome." : "Nenhum cliente ativo ainda."}</p> : null}
          </Card>

          <motion.section variants={cardV} style={{ gridArea: "tr" }} aria-label="Cronômetro" className="fo-deep flex min-h-[220px] flex-col rounded-[var(--fo-r)] p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
            <Asterisk className={`pointer-events-none absolute -bottom-16 -right-14 -z-10 w-[220px] text-[#FF5911] ${running ? "fo-respiro opacity-60" : "opacity-25"}`} />
            <h2 className="text-[17px] font-black">Cronômetro</h2>
            <label className="mt-3 block">
              <span className="sr-only">No que você está trabalhando</span>
              <select
                value={timer.taskId ? `t:${timer.taskId}` : timer.clientId ? `c:${timer.clientId}` : ""}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v.startsWith("t:")) {
                    const t = tasks.find((x) => x.id === v.slice(2));
                    onTimerTarget(t?.id ?? null, t?.clientId ?? null);
                  } else onTimerTarget(null, v.startsWith("c:") ? v.slice(2) : null);
                }}
                className="h-11 w-full rounded-[var(--fo-rb)] border-0 bg-[rgb(255_255_255/.1)] px-3 text-[15px] text-[#F6F6F6] outline-none focus-visible:shadow-[0_0_0_2px_#FF5911] [&>*]:bg-[#1E1E1E]"
              >
                <option value="">No que você está trabalhando?</option>
                {mine.length ? (
                  <optgroup label="Minhas tarefas">
                    {mine.map((t) => (
                      <option key={t.id} value={`t:${t.id}`}>
                        {t.title}
                        {t.clientId ? ` · ${app.clientName(t.clientId)}` : ""}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                {others.length ? (
                  <optgroup label="Outras tarefas">
                    {others.map((t) => (
                      <option key={t.id} value={`t:${t.id}`}>
                        {t.title}
                        {t.clientId ? ` · ${app.clientName(t.clientId)}` : ""}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                {clients.length ? (
                  <optgroup label="Só o cliente">
                    {clients.map((c) => (
                      <option key={c.id} value={`c:${c.id}`}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
            </label>
            <p role="timer" aria-label={`Tempo marcado ${hms(elapsed)}`} className="mt-auto flex justify-center pt-4 text-center text-[40px] font-black tracking-[-0.01em] xl:text-[42px]">
              <span aria-hidden="true" className="flex">
                {digits.map((d, i) => (
                  <span key={i} className="flex">
                    {i === 2 || i === 4 ? <span className="px-[0.04em] text-[#FF5911]">:</span> : null}
                    <Digit d={d} />
                  </span>
                ))}
              </span>
            </p>
            <div className="mt-3 flex justify-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTimer("toggle")}
                aria-label={running ? "Pausar" : "Começar"}
                className="grid h-[50px] w-[50px] place-items-center rounded-[var(--fo-rb)] bg-[#FF5911] text-[#1E1E1E] outline-none focus-visible:shadow-[0_0_0_3px_#1E1E1E,0_0_0_5px_#FF5911]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={running ? "p" : "s"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
                    {running ? <Pause className="h-5 w-5" fill="currentColor" strokeWidth={0} /> : <Play className="h-5 w-5 translate-x-px" fill="currentColor" strokeWidth={0} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTimer("stop")}
                aria-label="Parar e registrar horas"
                className="grid h-[50px] w-[50px] place-items-center rounded-[var(--fo-rb)] bg-[#F6F6F6] text-[#1E1E1E] outline-none focus-visible:shadow-[0_0_0_3px_#1E1E1E,0_0_0_5px_#F6F6F6]"
              >
                <Square className="h-[18px] w-[18px]" fill="currentColor" strokeWidth={0} />
              </motion.button>
            </div>
          </motion.section>
        </div>

        <Card area="tm" label="Equipe agora">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Equipe agora</CardTitle>
            <Chip icon={UserPlus} onClick={() => app.open({ kind: "member" })} disabled={app.readOnly}>
              Adicionar
            </Chip>
          </div>
          <ul className="mt-4 grid gap-3">
            <AnimatePresence initial={false}>
              {tlist.map((m, i) => {
                const cur = currentOf(m.id);
                const st = !cur ? "free" : cur.status === "doing" ? "doing" : "approval";
                const pill = { free: "text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)]", doing: "bg-[var(--fo-or-soft)] text-[var(--fo-or-ink)]", approval: "bg-[var(--background)] text-foreground" }[st];
                const txt = { free: "Livre", doing: "Produzindo", approval: "Com o cliente" }[st];
                return (
                  <motion.li key={m.id} layout="position" custom={i + 3} variants={rowV} exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }} className="flex items-center gap-3">
                    <Avatar name={m.name} tint={m.tint} size={42} />
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-[15px] font-bold">
                        <Highlight text={m.name} q={q} />
                        {app.me?.id === m.id ? <span className="ml-1.5 text-[12px] font-bold text-[var(--fo-or-ink)]">você</span> : null}
                      </span>
                      <span className="truncate text-[12.5px] text-[var(--fo-faint)]">{cur ? <>Em <b className="font-bold text-foreground">{cur.title}</b></> : m.role || "Sem tarefa em andamento"}</span>
                    </span>
                    <span className={`flex-none rounded-[var(--fo-rt)] px-2 py-1 text-[11px] font-bold ${pill}`}>{txt}</span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {tlist.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-[var(--fo-faint)]">{q ? "Ninguém com esse nome." : "Adicione quem faz parte da Fôlego."}</p>
          ) : null}
          {members.length ? (
            <button type="button" onClick={() => app.go("equipe")} className="fo-focus mt-4 inline-flex items-center gap-1.5 rounded-[var(--fo-rt)] text-[13.5px] font-bold text-[var(--fo-or-ink)] hover:underline">
              <Users className="h-4 w-4" /> Ver a equipe toda
            </button>
          ) : null}
        </Card>

        <Card area="pg" className="flex flex-col" label="Andamento das tarefas">
          <CardTitle>Andamento</CardTitle>
          <Gauge done={tasks.filter((t) => t.status === "done").length} active={doing.length + approval.length} todo={tasks.filter((t) => t.status === "todo").length} />
          <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[3px] bg-[var(--fo-strong)]" />
              Entregue
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[3px] bg-[var(--fo-or)]" />
              Em andamento
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="fo-sw-hatch h-3.5 w-3.5 rounded-[3px]" />A fazer
            </li>
          </ul>
          {tasks.length ? null : <p className="mt-3 text-center text-[13px] text-[var(--fo-faint)]">Sem tarefas ainda. Em {fmtLong.format(today)} começa a contagem.</p>}
        </Card>
      </div>
    </>
  );
}

function Digit({ d }: { d: number }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden leading-[1.15]">
      <motion.span className="grid" initial={{ y: "0%" }} animate={{ y: `${-d * 10}%` }} transition={{ duration: 0.5, ease: E_OUT }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
