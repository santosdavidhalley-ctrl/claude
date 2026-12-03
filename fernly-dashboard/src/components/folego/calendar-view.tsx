import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { KINDS, KIND_LABEL, SERVICE_SHORT, cap, dayOffset, daysBetween, fmtDayLong, fmtDow, fmtFull, fmtMon, fmtMonth, iso, parseIso, sortEvents, dow } from "@/lib/folego/format";
import type { CalEvent, Task } from "@/lib/folego/types";
import { Btn, Card, CardTitle, E_IN, E_OUT, Highlight, Stack, ViewHead, cardV } from "./atoms";
import { useApp } from "./context";

type Item = { kind: "event"; e: CalEvent } | { kind: "due"; t: Task };

export function CalendarView() {
  const app = useApp();
  const { q, today } = app;
  const weekStart = app.ws.weekStart;
  const todayIso = iso(today);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1, 12));
  const [dir, setDir] = useState(1);
  const [sel, setSel] = useState(todayIso);
  const [focusSel, setFocusSel] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const byDay = useMemo(() => {
    const m: Record<string, Item[]> = {};
    for (const e of app.events) (m[e.date] ??= []).push({ kind: "event", e });
    for (const t of app.tasks) if (t.due && t.status !== "done") (m[t.due] ??= []).push({ kind: "due", t });
    for (const l of Object.values(m))
      l.sort((a, b) => (a.kind === "event" ? a.e.from : "99") .localeCompare(b.kind === "event" ? b.e.from : "99"));
    return m;
  }, [app.events, app.tasks]);

  const lead = (month.getDay() - weekStart + 7) % 7;
  const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const total = Math.ceil((lead + dim) / 7) * 7;
  const cells = Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - lead + i, 12));
  const mKey = `${month.getFullYear()}-${month.getMonth()}`;

  const goto = (k: string) => {
    const d = parseIso(k);
    const m = new Date(d.getFullYear(), d.getMonth(), 1, 12);
    if (m.getTime() !== month.getTime()) {
      setDir(m > month ? 1 : -1);
      setMonth(m);
    }
    setSel(k);
  };
  const step = (n: number) => {
    setDir(n);
    const m = new Date(month.getFullYear(), month.getMonth() + n, 1, 12);
    setMonth(m);
    const s = parseIso(sel);
    const day = Math.min(s.getDate(), new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate());
    setSel(iso(new Date(m.getFullYear(), m.getMonth(), day, 12)));
  };

  useEffect(() => {
    if (!focusSel) return;
    const t = window.setTimeout(() => {
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${sel}"]`)?.focus();
      setFocusSel(false);
    }, 30);
    return () => window.clearTimeout(t);
  }, [focusSel, sel, mKey]);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const n = moves[e.key];
    if (n === undefined) return;
    e.preventDefault();
    goto(iso(dayOffset(parseIso(sel), n)));
    setFocusSel(true);
  };

  const selDate = parseIso(sel);
  const agenda = byDay[sel] ?? [];
  const upcoming = [...app.events]
    .filter((e) => e.date >= todayIso && (!q || `${e.title} ${app.clientName(e.clientId)}`.toLowerCase().includes(q)))
    .sort(sortEvents)
    .slice(0, 6);
  const dows = Array.from({ length: 7 }, (_, i) => dow(new Date(2026, 0, 4 + weekStart + i)).slice(0, 3));
  const label = (it: Item) => (it.kind === "event" ? it.e.title : `Prazo: ${it.t.title}`);

  return (
    <>
      <ViewHead title="Agenda" sub="Reuniões, captações, publicações e entregas. Os prazos das tarefas entram sozinhos." id="fo-h-calendario">
        <Btn className="fo-ghost" onClick={() => goto(todayIso)}>
          <CalendarDays className="h-5 w-5" />
          Hoje
        </Btn>
        <Btn className="fo-primary" onClick={() => app.open({ kind: "event", preset: { date: sel } })} disabled={app.readOnly}>
          <CalendarPlus className="h-5 w-5" />
          Agendar
        </Btn>
      </ViewHead>
      <div className="fo-cal">
        <Card area="month" className="flex flex-col" label="Mês">
          <div className="flex items-center justify-between gap-3">
            <h2 aria-live="polite" className="text-[21px] font-black tracking-[-0.02em]">
              {cap(fmtMonth.format(month))}
            </h2>
            <div className="flex gap-2">
              <button type="button" aria-label="Mês anterior" onClick={() => step(-1)} className="fo-focus grid h-11 w-11 place-items-center rounded-[var(--fo-rb)] bg-muted transition-colors hover:bg-[var(--fo-or-soft)]">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Próximo mês" onClick={() => step(1)} className="fo-focus grid h-11 w-11 place-items-center rounded-[var(--fo-rb)] bg-muted transition-colors hover:bg-[var(--fo-or-soft)]">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div aria-hidden="true" className="mb-2 mt-4 grid grid-cols-7 gap-1 md:gap-1.5">
            {dows.map((d) => (
              <span key={d} className="fo-label text-center !text-[10.5px] text-[var(--fo-faint)]">
                {d}
              </span>
            ))}
          </div>
          <div className="flex-1 overflow-hidden rounded-[var(--fo-rb)]">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={mKey}
                ref={gridRef}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ x: `${d * 6}%`, opacity: 0 }),
                  center: { x: "0%", opacity: 1, transition: { duration: 0.42, ease: E_OUT } },
                  out: (d: number) => ({ x: `${-d * 6}%`, opacity: 0, transition: { duration: 0.2, ease: E_IN } }),
                }}
                initial="enter"
                animate="center"
                exit="out"
                onKeyDown={onKey}
                className="grid h-full auto-rows-[54px] grid-cols-7 gap-1 md:auto-rows-[minmax(88px,1fr)] md:gap-1.5"
              >
                {cells.map((d) => {
                  const k = iso(d);
                  const items = byDay[k] ?? [];
                  const out = d.getMonth() !== month.getMonth();
                  const isToday = k === todayIso;
                  const on = k === sel;
                  return (
                    <button
                      key={k}
                      type="button"
                      data-date={k}
                      aria-pressed={on}
                      tabIndex={on ? 0 : -1}
                      aria-label={`${cap(fmtFull.format(d))}${isToday ? ", hoje" : ""}, ${items.length ? `${items.length} ${items.length > 1 ? "itens" : "item"}` : "livre"}`}
                      onClick={() => goto(k)}
                      onDoubleClick={() => !app.readOnly && app.open({ kind: "event", preset: { date: k } })}
                      className={`fo-focus relative flex min-w-0 flex-col items-center gap-[3px] rounded-[var(--fo-rb)] p-1 text-left transition-[background-color,box-shadow] duration-200 md:items-start md:gap-1.5 md:p-2 ${
                        on ? "bg-card shadow-[inset_0_0_0_2px_var(--fo-or)]" : out ? "bg-transparent hover:bg-[var(--fo-or-soft)]" : "bg-muted hover:bg-[var(--fo-or-soft)]"
                      }`}
                    >
                      <motion.span
                        key={on ? "on" : "off"}
                        aria-hidden="true"
                        initial={on ? { scale: 0.7 } : false}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                        className={`grid h-7 w-7 place-items-center rounded-[var(--fo-rt)] text-[13px] font-black md:h-[30px] md:w-[30px] md:text-sm ${isToday ? "bg-[var(--fo-or)] text-[#1E1E1E]" : out ? "text-[var(--fo-faint)] opacity-60" : ""}`}
                      >
                        {d.getDate()}
                      </motion.span>
                      <span aria-hidden="true" className="flex flex-wrap gap-1 md:hidden">
                        {items.slice(0, 3).map((it, i) => (
                          <span key={i} className={`h-[7px] w-[7px] rounded-[2px] bg-[var(--c)] ${it.kind === "event" ? `fo-k-${it.e.kind}` : "fo-k-entrega"}`} />
                        ))}
                      </span>
                      <span aria-hidden="true" className="hidden w-full min-w-0 flex-col gap-1 md:flex">
                        {items.slice(0, 2).map((it, i) => (
                          <span key={i} className={`fo-evt block max-w-full truncate rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold ${it.kind === "event" ? `fo-k-${it.e.kind}` : "fo-k-entrega"}`}>
                            {it.kind === "due" ? "⚑ " : ""}
                            {it.kind === "event" ? it.e.title : it.t.title}
                          </span>
                        ))}
                        {items.length > 2 ? <span className="px-1.5 text-[11px] font-bold text-muted-foreground">+{items.length - 2}</span> : null}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-muted-foreground">
            {KINDS.map((k) => (
              <li key={k.id} className="inline-flex items-center gap-[7px]">
                <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-[2px] bg-[var(--c)] fo-k-${k.id}`} />
                {k.label}
              </li>
            ))}
          </ul>
        </Card>

        <motion.section variants={cardV} style={{ gridArea: "agenda" }} aria-labelledby="fo-agenda-h" className="min-w-0 rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={{ duration: 0.38, ease: E_OUT }}>
              <p className="fo-label text-[var(--fo-or-ink)]">
                {fmtDow.format(selDate)}
                {sel === todayIso ? " · hoje" : ""}
              </p>
              <h2 id="fo-agenda-h" className="fo-display mt-1.5 text-[26px]">
                {fmtDayLong.format(selDate)}
              </h2>
              {agenda.length ? (
                <ol className="mt-4 grid gap-2.5">
                  {agenda.map((it, i) => (
                    <motion.li key={it.kind === "event" ? it.e.id : `d-${it.t.id}`} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: E_OUT, delay: 0.05 + i * 0.05 }}>
                      <button
                        type="button"
                        onClick={() => app.open(it.kind === "event" ? { kind: "event", event: it.e } : { kind: "task", task: it.t })}
                        className={`fo-agenda fo-focus grid w-full grid-cols-[58px_1fr] gap-3 rounded-[var(--fo-rb)] bg-muted p-3 text-left transition-colors hover:bg-[var(--fo-or-soft)] ${it.kind === "event" ? `fo-k-${it.e.kind}` : "fo-k-entrega"}`}
                      >
                        <span className="text-[12.5px] font-black leading-[1.4]">
                          {it.kind === "event" ? (
                            <>
                              {it.e.from}
                              <small className="block font-bold text-[var(--fo-faint)]">{it.e.to}</small>
                            </>
                          ) : (
                            <Flag className="mt-0.5 h-4 w-4" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14.5px] font-bold leading-[1.3]">{label(it)}</span>
                          <span className="mt-0.5 block text-xs font-bold text-[var(--c)]">
                            {it.kind === "event" ? KIND_LABEL[it.e.kind] : `Entrega · ${SERVICE_SHORT[it.t.service]}`}
                            {(it.kind === "event" ? it.e.clientId : it.t.clientId) ? ` · ${app.clientName(it.kind === "event" ? it.e.clientId : it.t.clientId)}` : ""}
                          </span>
                          <span className="mt-2 block">
                            <Stack ids={it.kind === "event" ? it.e.who : it.t.who} members={app.members} ring="var(--muted)" size={26} />
                          </span>
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-[14px] text-[var(--fo-faint)]">Dia livre. Bom para produzir com foco.</p>
              )}
              {!app.readOnly ? (
                <button type="button" onClick={() => app.open({ kind: "event", preset: { date: sel } })} className="fo-focus mt-4 inline-flex items-center gap-1.5 rounded-[var(--fo-rt)] text-[13.5px] font-bold text-[var(--fo-or-ink)] hover:underline">
                  <CalendarPlus className="h-4 w-4" /> Agendar neste dia
                </button>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </motion.section>

        <motion.section variants={cardV} style={{ gridArea: "next" }} aria-labelledby="fo-next-h" className="min-w-0 rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
          <CardTitle id="fo-next-h">Vem aí</CardTitle>
          <ol className="mt-3 grid gap-1">
            {upcoming.map((e) => {
              const d = parseIso(e.date);
              const n = daysBetween(today, d);
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => goto(e.date)} aria-pressed={e.date === sel} className={`fo-focus flex w-full items-center gap-3 rounded-[var(--fo-rb)] p-2 text-left transition-colors hover:bg-muted ${e.date === sel ? "bg-muted" : ""}`}>
                    <span className={`grid h-[48px] w-[48px] flex-none place-items-center content-center rounded-[var(--fo-rb)] leading-none ${n === 0 ? "bg-[var(--fo-or)] text-[#1E1E1E]" : "bg-[var(--fo-or-soft)] text-[var(--fo-or-ink)]"}`}>
                      <b className="text-[17px] font-black">{d.getDate()}</b>
                      <small className="text-[10px] font-black uppercase">{fmtMon.format(d).replace(".", "")}</small>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">
                        <Highlight text={e.title} q={q} />
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {n === 0 ? "Hoje" : n === 1 ? "Amanhã" : dow(d)} · {e.from}
                        {e.clientId ? ` · ${app.clientName(e.clientId)}` : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {upcoming.length === 0 ? <li className="p-2 text-[13.5px] text-[var(--fo-faint)]">{q ? "Nada com essa busca." : "Nenhum compromisso pela frente."}</li> : null}
          </ol>
        </motion.section>
      </div>
    </>
  );
}
