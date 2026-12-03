import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Copy, Trash2 } from "lucide-react";
import { PRI_LABEL, SERVICES, SERVICE_LABEL, STATUS_LABEL, cap, csvCell, dayOffset, daysBetween, fmtFull, fmtShort, hoursLabel, hoursNum, iso, isoDay, parseIso, startOfWeek } from "@/lib/folego/format";
import { Avatar, Card, CardTitle, CountUp, E_OUT, E_P4, Seg, ViewHead, cardV, fileV } from "./atoms";
import { useApp } from "./context";

type Range = "8" | "12" | "26";

function Bars({ rows, unit }: { rows: { label: string; value: number; display: string }[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="mt-4 text-[13.5px] text-[var(--fo-faint)]">Sem registros neste mês ainda.</p>;
  return (
    <ul className="mt-4 grid gap-3" aria-label={unit}>
      {rows.map((r, i) => (
        <li key={r.label} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span className="min-w-0 truncate font-bold">{r.label}</span>
            <span className="flex-none font-black tabular-nums">{r.display}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-[2px] bg-muted">
            <motion.div className="h-full origin-left rounded-r-[4px] bg-[var(--fo-or)]" style={{ width: `${(r.value / max) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: E_OUT, delay: 0.3 + i * 0.05 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AnalyticsView() {
  const app = useApp();
  const { today, tasks, time, members, clients } = app;
  const [range, setRange] = useState<Range>("12");
  const [hover, setHover] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const monthKey = iso(today).slice(0, 7);
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1, 12);
  const prevKey = iso(prevMonth).slice(0, 7);

  const doneIn = (key: string) => tasks.filter((t) => t.doneAt && isoDay(t.doneAt).startsWith(key));
  const doneMonth = doneIn(monthKey);
  const donePrev = doneIn(prevKey);
  const secsMonth = time.filter((e) => e.date.startsWith(monthKey)).reduce((s, e) => s + e.seconds, 0);
  const secsPrev = time.filter((e) => e.date.startsWith(prevKey)).reduce((s, e) => s + e.seconds, 0);
  const withDue = doneMonth.filter((t) => t.due);
  const onTime = withDue.filter((t) => isoDay(t.doneAt!) <= t.due!).length;
  const onTimePct = withDue.length ? Math.round((onTime / withDue.length) * 100) : 0;
  const cycle = doneMonth.length ? doneMonth.reduce((s, t) => s + Math.max(0, (t.doneAt! - t.createdAt) / 86400000), 0) / doneMonth.length : 0;

  /* Entregas por semana. */
  const weeks = useMemo(() => {
    const n = Number(range);
    const start = startOfWeek(today, app.ws.weekStart);
    return Array.from({ length: n }, (_, i) => {
      const s = dayOffset(start, -(n - 1 - i) * 7);
      const a = iso(s);
      const b = iso(dayOffset(s, 6));
      const count = tasks.filter((t) => t.doneAt && isoDay(t.doneAt) >= a && isoDay(t.doneAt) <= b).length;
      return { s, count };
    });
  }, [range, today, tasks, app.ws.weekStart]);
  const wMax = Math.max(4, ...weeks.map((w) => w.count));
  const wTotal = weeks.reduce((s, w) => s + w.count, 0);
  const half = Math.floor(weeks.length / 2);
  const recent = weeks.slice(half).reduce((s, w) => s + w.count, 0);
  const before = weeks.slice(0, half).reduce((s, w) => s + w.count, 0);

  /* Mapa de constância: 20 semanas x 7 dias. */
  const heat = useMemo(() => {
    const start = dayOffset(startOfWeek(today, app.ws.weekStart), -19 * 7);
    const counts: Record<string, number> = {};
    for (const t of tasks) if (t.doneAt) counts[isoDay(t.doneAt)] = (counts[isoDay(t.doneAt)] ?? 0) + 1;
    return Array.from({ length: 140 }, (_, i) => {
      const d = dayOffset(start, i);
      const k = iso(d);
      return { d, k, n: counts[k] ?? 0, future: k > iso(today) };
    });
  }, [tasks, today, app.ws.weekStart]);
  const hMax = Math.max(1, ...heat.map((h) => h.n));
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / hMax) * 4)));

  const byClient = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of time) if (e.date.startsWith(monthKey)) m.set(e.clientId ?? "_", (m.get(e.clientId ?? "_") ?? 0) + e.seconds);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ label: id === "_" ? "Interno" : app.clientName(id), value: v, display: hoursLabel(v) }));
  }, [time, monthKey, app]);

  const byService = SERVICES.map((s) => ({ label: s.label, value: doneMonth.filter((t) => t.service === s.id).length }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((r) => ({ ...r, display: String(r.value) }));

  const people = members
    .map((m) => ({ m, done: doneMonth.filter((t) => t.who.includes(m.id)).length, secs: time.filter((e) => e.memberId === m.id && e.date.startsWith(monthKey)).reduce((s, e) => s + e.seconds, 0) }))
    .sort((a, b) => b.done - a.done || b.secs - a.secs);

  const entries = [...time].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const shownEntries = showAll ? entries.slice(0, 200) : entries.slice(0, 8);
  const nameOf = (id: string | null) => members.find((m) => m.id === id)?.name ?? "—";

  const copy = async (kind: "tarefas" | "horas") => {
    const rows =
      kind === "tarefas"
        ? [["Tarefa", "Cliente", "Serviço", "Etapa", "Prioridade", "Prazo", "Responsáveis", "Criada em", "Entregue em"], ...tasks.map((t) => [t.title, app.clientName(t.clientId), SERVICE_LABEL[t.service], STATUS_LABEL[t.status], PRI_LABEL[t.pri], t.due ?? "", t.who.map(nameOf).join(" / "), isoDay(t.createdAt), t.doneAt ? isoDay(t.doneAt) : ""])]
        : [["Data", "Pessoa", "Cliente", "Descrição", "Horas"], ...entries.map((e) => [e.date, nameOf(e.memberId), app.clientName(e.clientId), e.label, String(hoursNum(e.seconds)).replace(".", ",")])];
    const csv = rows.map((r) => r.map(csvCell).join(";")).join("\n");
    try {
      await navigator.clipboard.writeText(csv);
      app.say(`CSV de ${kind} copiado. Cole numa planilha.`);
    } catch {
      app.say("O navegador não deixou copiar. Tente de novo.");
    }
  };

  const delta = (a: number, b: number, unit = "") => (b === 0 && a === 0 ? "Sem histórico ainda" : a >= b ? `+${a - b}${unit} vs mês passado` : `${a - b}${unit} vs mês passado`);
  const hv = hover !== null ? weeks[hover] : null;

  return (
    <>
      <ViewHead title="Análises" sub="Número de verdade na mesa: entregas, prazo e onde vai o tempo da equipe." id="fo-h-analises">
        <button type="button" onClick={() => copy("tarefas")} className="fo-btn fo-ghost fo-focus inline-flex h-12 items-center justify-center gap-2 px-4">
          <Copy className="h-4 w-4" /> CSV de tarefas
        </button>
        <button type="button" onClick={() => copy("horas")} className="fo-btn fo-ghost fo-focus inline-flex h-12 items-center justify-center gap-2 px-4">
          <Copy className="h-4 w-4" /> CSV de horas
        </button>
      </ViewHead>

      <div className="fo-kpis mb-4 sm:mb-5">
        <Card as="article" className="fo-hero flex min-h-[132px] flex-col">
          <h2 className="fo-label">Entregas no mês</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={doneMonth.length} />
            {app.ws.deliveryGoal ? <small className="text-[16px] font-bold"> / {app.ws.deliveryGoal}</small> : null}
          </p>
          <p className="mt-1.5 text-[12.5px] font-bold">{delta(doneMonth.length, donePrev.length)}</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">Horas registradas</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={hoursNum(secsMonth)} format={(n) => `${n.toFixed(n >= 100 ? 0 : 1).replace(".", ",")}h`} />
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{delta(Math.round(hoursNum(secsMonth)), Math.round(hoursNum(secsPrev)), "h")}</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">No prazo</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={onTimePct} format={(n) => `${Math.round(n)}%`} />
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{withDue.length ? `${onTime} de ${withDue.length} entrega${withDue.length === 1 ? "" : "s"} com prazo` : "Entregas com prazo aparecem aqui"}</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">Tempo médio</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={cycle} format={(n) => `${n.toFixed(1).replace(".", ",")}d`} />
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">da criação à entrega, neste mês</p>
        </Card>
      </div>

      <div className="fo-two mb-4 sm:mb-5">
        <Card className="flex flex-col" label="Entregas por semana">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Entregas por semana</CardTitle>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {wTotal} no período · {recent >= before ? "ritmo subindo" : "ritmo caindo"} ({before} → {recent} na metade mais recente)
              </p>
            </div>
            <Seg<Range>
              id="fo-range"
              label="Período"
              value={range}
              onChange={setRange}
              options={[
                { id: "8", label: "8 sem" },
                { id: "12", label: "12 sem" },
                { id: "26", label: "26 sem" },
              ]}
            />
          </div>
          <div className="relative mt-6 flex-1">
            <div className="relative grid h-[220px] items-end gap-[3px] border-b-2 border-[var(--fo-strong)]" style={{ gridTemplateColumns: `repeat(${weeks.length},minmax(0,1fr))` }} onPointerLeave={() => setHover(null)}>
              {[0.5, 1].map((g) => (
                <span key={g} aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--border)]" style={{ bottom: `${g * 100}%` }}>
                  <span className="absolute -top-[9px] right-0 bg-card pl-1 text-[10.5px] font-bold text-[var(--fo-faint)]">{Math.round(wMax * g)}</span>
                </span>
              ))}
              {weeks.map((w, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Semana de ${fmtShort.format(w.s)}: ${w.count} entregas`}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="fo-focus relative flex h-full items-end justify-center"
                >
                  <motion.span
                    className={`block w-full max-w-[34px] rounded-t-[4px] ${w.count ? (hover === i ? "bg-[var(--fo-strong)]" : "bg-[var(--fo-or)]") : "h-[3px] bg-[var(--border)]"}`}
                    style={w.count ? { height: `${(w.count / wMax) * 100}%`, transformOrigin: "bottom" } : undefined}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.8, ease: E_P4, delay: 0.3 + i * 0.025 }}
                  />
                </button>
              ))}
            </div>
            <div className="mt-2 grid gap-[3px] text-center text-[10.5px] font-bold text-[var(--fo-faint)]" style={{ gridTemplateColumns: `repeat(${weeks.length},minmax(0,1fr))` }} aria-hidden="true">
              {weeks.map((w, i) => (
                <span key={i} className="truncate">
                  {i % (weeks.length > 12 ? 4 : 2) === (weeks.length - 1) % (weeks.length > 12 ? 4 : 2) ? fmtShort.format(w.s).replace(".", "") : ""}
                </span>
              ))}
            </div>
            {hv ? (
              <div className="pointer-events-none absolute top-0 z-[2] rounded-[var(--fo-rt)] bg-[#1E1E1E] px-2.5 py-1.5 text-[12px] font-bold text-[#F6F6F6]" style={{ left: `clamp(0px, calc(${((hover! + 0.5) / weeks.length) * 100}% - 70px), calc(100% - 140px))` }}>
                Semana de {fmtShort.format(hv.s).replace(".", "")}
                <span className="block text-[15px] font-black text-[#FF5911]">
                  {hv.count} entrega{hv.count === 1 ? "" : "s"}
                </span>
              </div>
            ) : null}
          </div>
        </Card>

        <Card label="Horas por cliente no mês">
          <CardTitle>Horas por cliente</CardTitle>
          <p className="mt-1 text-[13px] text-muted-foreground">Neste mês, pelo cronômetro e registros.</p>
          <Bars rows={byClient.slice(0, 8)} unit="Horas por cliente" />
        </Card>
      </div>

      <div className="fo-two mb-4 sm:mb-5">
        <Card label="Mapa de constância">
          <CardTitle>Mapa de constância</CardTitle>
          <p className="mt-1 text-[13px] text-muted-foreground">Entregas por dia nas últimas 20 semanas. Constância é o nosso esporte.</p>
          <div className="fo-heat mt-4" role="img" aria-label={`${heat.reduce((s, h) => s + h.n, 0)} entregas nas últimas 20 semanas`}>
            {heat.map((h) => (
              <span
                key={h.k}
                title={`${cap(fmtFull.format(h.d))}: ${h.n} entrega${h.n === 1 ? "" : "s"}`}
                className={`aspect-square rounded-[2px] ${h.future ? "opacity-0" : ""}`}
                style={{ background: level(h.n) ? `color-mix(in srgb, var(--fo-or) ${[0, 30, 55, 80, 100][level(h.n)]}%, var(--muted))` : "var(--muted)", boxShadow: level(h.n) ? undefined : "inset 0 0 0 1px var(--border)" }}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[11.5px] text-muted-foreground" aria-hidden="true">
            Menos
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className="h-3 w-3 rounded-[2px]" style={{ background: l ? `color-mix(in srgb, var(--fo-or) ${[0, 30, 55, 80, 100][l]}%, var(--muted))` : "var(--muted)", boxShadow: l ? undefined : "inset 0 0 0 1px var(--border)" }} />
            ))}
            Mais
          </div>
          <h3 className="mt-6 text-[15px] font-black">Entregas por serviço no mês</h3>
          <Bars rows={byService} unit="Entregas por serviço" />
        </Card>

        <Card label="Quem mais entregou">
          <CardTitle>Quem mais entregou</CardTitle>
          <p className="mt-1 text-[13px] text-muted-foreground">Neste mês. Entrega dividida conta para todos os responsáveis.</p>
          {people.length ? (
            <ol className="mt-4 grid gap-3">
              {people.map(({ m, done, secs }, i) => (
                <motion.li key={m.id} variants={fileV} className="flex items-center gap-3">
                  <span className="w-5 text-right text-[13px] font-black text-[var(--fo-faint)]">{i + 1}</span>
                  <Avatar name={m.name} tint={m.tint} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold">{m.name}</span>
                    <span className="block text-[12px] text-muted-foreground">{secs ? hoursLabel(secs) : "sem horas"} registradas</span>
                  </span>
                  <span className="text-[18px] font-black">{done}</span>
                </motion.li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-[13.5px] text-[var(--fo-faint)]">Cadastre a equipe para ver quem está entregando.</p>
          )}
        </Card>
      </div>

      <motion.section variants={cardV} aria-labelledby="fo-time-h" className="rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <CardTitle id="fo-time-h">Registros de horas</CardTitle>
          <span className="text-[13px] text-muted-foreground">{entries.length} registros · {clients.length ? "o cronômetro do painel cria registros ao parar" : ""}</span>
        </div>
        {entries.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="fo-label !text-[10.5px] text-[var(--fo-faint)]">
                  <th className="py-2 pr-3 font-bold">Dia</th>
                  <th className="py-2 pr-3 font-bold">Pessoa</th>
                  <th className="py-2 pr-3 font-bold">Cliente</th>
                  <th className="py-2 pr-3 font-bold">O quê</th>
                  <th className="py-2 pr-3 text-right font-bold">Tempo</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {shownEntries.map((e) => (
                  <tr key={e.id} className="border-t border-[var(--border)]">
                    <td className="whitespace-nowrap py-2.5 pr-3">{daysBetween(parseIso(e.date), today) === 0 ? "Hoje" : fmtShort.format(parseIso(e.date)).replace(".", "")}</td>
                    <td className="py-2.5 pr-3">{nameOf(e.memberId)}</td>
                    <td className="py-2.5 pr-3">{app.clientName(e.clientId)}</td>
                    <td className="max-w-[260px] truncate py-2.5 pr-3 text-muted-foreground">{e.label || "—"}</td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right font-black">{hoursLabel(e.seconds)}</td>
                    <td className="py-1 text-right">
                      <button type="button" disabled={app.readOnly} aria-label="Apagar registro" onClick={() => app.deleteTime(e.id)} className="fo-focus grid h-10 w-10 place-items-center rounded-[var(--fo-rb)] text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {entries.length > 8 ? (
              <button type="button" onClick={() => setShowAll((s) => !s)} className="fo-focus mt-3 rounded-[var(--fo-rt)] text-[13.5px] font-bold text-[var(--fo-or-ink)] hover:underline">
                {showAll ? "Mostrar menos" : `Ver todos (${entries.length})`}
              </button>
            ) : null}
          </div>
        ) : (
          <p className="mt-3 text-[13.5px] text-[var(--fo-faint)]">Nenhuma hora registrada. Use o cronômetro do painel: escolha a tarefa, dê play e pare quando terminar.</p>
        )}
      </motion.section>
    </>
  );
}
