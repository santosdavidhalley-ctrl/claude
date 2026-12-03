import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Building2, Clock, RefreshCw, SquareCheckBig } from "lucide-react";
import { CLIENT_STATUS_LABEL, PLAN_LABEL, SEGMENT_LABEL, SERVICE_SHORT, contractInfo, fmtLong, fmtShort, hoursLabel, iso, money, monthlyRevenue, moneyShort } from "@/lib/folego/format";
import type { ClientStatus } from "@/lib/folego/types";
import { Btn, Card, CountUp, Empty, Highlight, Seg, ViewHead, cardV, fileV } from "./atoms";
import { Asterisk } from "./brand";
import { useApp } from "./context";

type F = ClientStatus | "todos";

export function ClientsView() {
  const app = useApp();
  const { q, today, clients, tasks, time } = app;
  const [f, setF] = useState<F>("ativo");
  const monthKey = iso(today).slice(0, 7);
  const mrr = monthlyRevenue(clients);
  const active = clients.filter((c) => c.status === "ativo");
  const renewals = active.filter((c) => {
    const n = contractInfo(c, today).daysToEnd;
    return c.plan !== "avulso" && n >= 0 && n <= 60;
  });
  const reviews = active.filter((c) => {
    const r = contractInfo(c, today).review;
    return r && (r.getTime() - today.getTime()) / 86400000 <= 30;
  });
  const goal = app.ws.revenueGoal;

  const rows = useMemo(
    () =>
      clients
        .filter((c) => (f === "todos" || c.status === f) && (!q || `${c.name} ${c.contact} ${SEGMENT_LABEL[c.segment]}`.toLowerCase().includes(q)))
        .map((c) => {
          const info = contractInfo(c, today);
          const open = tasks.filter((t) => t.clientId === c.id && t.status !== "done").length;
          const secs = time.filter((e) => e.clientId === c.id && e.date.startsWith(monthKey)).reduce((s, e) => s + e.seconds, 0);
          return { c, info, open, secs };
        })
        .sort((a, b) => a.c.name.localeCompare(b.c.name, "pt-BR")),
    [clients, tasks, time, f, q, today, monthKey],
  );

  return (
    <>
      <ViewHead title="Clientes" sub="Contratos, mensalidades e as revisões de cada trimestre. Do primeiro ao milésimo cliente." id="fo-h-clientes">
        <Btn className="fo-primary" onClick={() => app.open({ kind: "client" })} disabled={app.readOnly}>
          <Building2 className="h-5 w-5" />
          Novo cliente
        </Btn>
      </ViewHead>

      <div className="fo-kpis mb-4 sm:mb-5">
        <Card as="article" className="fo-hero flex min-h-[132px] flex-col">
          <Asterisk className="fo-respiro pointer-events-none absolute -bottom-10 -right-8 -z-10 w-[130px] text-[#1E1E1E] opacity-[0.13]" />
          <h2 className="fo-label">Receita recorrente</h2>
          <p className="mt-auto pt-3 text-[32px] font-black leading-none tracking-[-0.03em] sm:text-[38px]">
            <CountUp value={mrr} format={(n) => moneyShort(Math.round(n))} />
          </p>
          <p className="mt-1.5 text-[12.5px] font-bold">{goal ? `${Math.round((mrr / goal) * 100)}% da meta de ${moneyShort(goal)}` : "por mês, contratos ativos"}</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">Ativos</h2>
          <p className="mt-auto pt-3 text-[32px] font-black leading-none sm:text-[38px]">
            <CountUp value={active.length} />
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{clients.length - active.length} pausados ou encerrados</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">Revisões em 30 dias</h2>
          <p className="mt-auto pt-3 text-[32px] font-black leading-none sm:text-[38px]">
            <CountUp value={reviews.length} />
          </p>
          <p className="mt-1.5 truncate text-[12.5px] text-muted-foreground">{reviews.length ? reviews.map((c) => c.name).join(", ") : "Nenhuma revisão chegando"}</p>
        </Card>
        <Card as="article" className="flex min-h-[132px] flex-col">
          <h2 className="fo-label text-muted-foreground">Renovações em 60 dias</h2>
          <p className="mt-auto pt-3 text-[32px] font-black leading-none sm:text-[38px]">
            <CountUp value={renewals.length} />
          </p>
          <p className="mt-1.5 truncate text-[12.5px] text-muted-foreground">{renewals.length ? renewals.map((c) => c.name).join(", ") : "Nada para renovar agora"}</p>
        </Card>
      </div>

      <motion.div variants={fileV} className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Seg<F>
          id="fo-cf"
          label="Filtrar clientes"
          value={f}
          onChange={setF}
          options={[
            { id: "ativo", label: "Ativos" },
            { id: "pausado", label: "Pausados" },
            { id: "encerrado", label: "Encerrados" },
            { id: "todos", label: "Todos" },
          ]}
        />
        <p className="px-1 text-sm text-muted-foreground">
          <b className="font-black text-foreground">{rows.length}</b> {rows.length === 1 ? "cliente" : "clientes"}
        </p>
      </motion.div>

      {rows.length ? (
        <div className="fo-cards">
          {rows.map(({ c, info, open, secs }) => {
            const pct = c.plan === "avulso" ? 1 : info.month / c.months;
            return (
              <motion.article key={c.id} variants={cardV} className="relative flex min-w-0 flex-col rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="grid h-11 w-11 flex-none place-items-center rounded-[var(--fo-rb)] bg-[#1E1E1E] text-[18px] font-black text-[#FF5911]">
                    {c.name.trim()[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[17px] font-black leading-tight">
                      <Highlight text={c.name} q={q} />
                    </h2>
                    <p className="truncate text-[13px] text-muted-foreground">{SEGMENT_LABEL[c.segment]}</p>
                  </div>
                  <span className={`flex-none rounded-[var(--fo-rt)] px-2 py-1 text-[11px] font-bold ${c.status === "ativo" ? "bg-[var(--fo-or-soft)] text-[var(--fo-or-ink)]" : "text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)]"}`}>{CLIENT_STATUS_LABEL[c.status]}</span>
                </div>
                <p className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-bold">{PLAN_LABEL[c.plan]}</span>
                  <span className="text-[19px] font-black tracking-[-0.02em]">
                    {money(c.fee)}
                    {c.plan !== "avulso" ? <small className="text-[12px] font-bold text-muted-foreground">/mês</small> : null}
                  </span>
                </p>
                {c.plan !== "avulso" ? (
                  <div className="mt-3">
                    <div className="flex justify-between text-[12px] text-muted-foreground">
                      <span>{info.started ? `Mês ${info.month} de ${c.months}` : `Começa em ${fmtShort.format(new Date(c.start + "T12:00:00")).replace(".", "")}`}</span>
                      <span>até {fmtLong.format(info.end)}</span>
                    </div>
                    <div className="mt-1.5 flex gap-[3px]" aria-hidden="true">
                      {Array.from({ length: c.months }, (_, i) => (
                        <span key={i} className={`h-2 flex-1 rounded-[2px] ${info.started && i < info.month ? (i % 3 === 2 ? "bg-[var(--fo-strong)]" : "bg-[var(--fo-or)]") : "bg-muted shadow-[inset_0_0_0_1px_var(--border)]"}`} />
                      ))}
                    </div>
                    <span className="sr-only">{Math.round(pct * 100)}% do contrato</span>
                  </div>
                ) : null}
                {c.services.length ? (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {c.services.map((s) => (
                      <li key={s} className={`fo-tag fo-tag-${s}`}>
                        {SERVICE_SHORT[s]}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 text-[12px]">
                  <div>
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <SquareCheckBig className="h-3.5 w-3.5" /> Abertas
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-black">{open}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> No mês
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-black">{secs ? hoursLabel(secs) : "0h"}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <RefreshCw className="h-3.5 w-3.5" /> Revisão
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-black">{info.review ? fmtShort.format(info.review).replace(".", "") : "—"}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => app.open({ kind: "client", client: c })} className="fo-btn fo-ghost fo-focus h-11 flex-1 px-3">
                    Abrir
                  </button>
                  <button type="button" disabled={app.readOnly} onClick={() => app.open({ kind: "task", preset: { clientId: c.id, service: c.services[0] ?? "site" } })} className="fo-btn fo-black fo-focus h-11 flex-1 px-3 disabled:opacity-50">
                    + Tarefa
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        <Empty
          action={
            !app.readOnly && !q ? (
              <button type="button" onClick={() => app.open({ kind: "client" })} className="fo-btn fo-primary fo-focus h-11 px-4">
                Cadastrar cliente
              </button>
            ) : undefined
          }
        >
          {q ? "Nenhum cliente com essa busca." : f === "ativo" ? "Nenhum cliente ativo. Cadastre o primeiro e o painel começa a contar a receita." : "Nada por aqui."}
        </Empty>
      )}
    </>
  );
}
