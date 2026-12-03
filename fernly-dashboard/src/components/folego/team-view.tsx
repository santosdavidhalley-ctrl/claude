import { motion } from "motion/react";
import { Clock, Link2, Pencil, SquareCheckBig, UserPlus } from "lucide-react";
import { SERVICE_SHORT, STATUS_LABEL, dueLabel, hoursLabel, iso, isOverdue } from "@/lib/folego/format";
import type { Member } from "@/lib/folego/types";
import { Avatar, Btn, Card, CountUp, Empty, Highlight, ViewHead, cardV } from "./atoms";
import { useApp } from "./context";

/* Carga: quantas tarefas abertas a pessoa carrega. Seis ou mais é bastante. */
const LOAD_FULL = 6;

export function TeamView() {
  const app = useApp();
  const { q, today, members, tasks, time, viewer } = app;
  const monthKey = iso(today).slice(0, 7);
  const todayIso = iso(today);
  const open = tasks.filter((t) => t.status !== "done");
  const linked = members.filter((m) => m.userId).length;
  const meMissing = !app.me;

  const rows = members
    .filter((m) => !q || `${m.name} ${m.role}`.toLowerCase().includes(q))
    .map((m) => {
      const mine = open.filter((t) => t.who.includes(m.id));
      const late = mine.filter((t) => isOverdue(t, today)).length;
      const secs = time.filter((e) => e.memberId === m.id && e.date.startsWith(monthKey)).reduce((s, e) => s + e.seconds, 0);
      const doneMonth = tasks.filter((t) => t.doneAt && t.who.includes(m.id) && iso(new Date(t.doneAt)).startsWith(monthKey)).length;
      const now = mine.find((t) => t.status === "doing") ?? mine.find((t) => t.status === "approval");
      const todayEvents = app.events.filter((e) => e.date === todayIso && e.who.includes(m.id)).length;
      return { m, mine, late, secs, doneMonth, now, todayEvents };
    })
    .sort((a, b) => (a.m.id === app.me?.id ? -1 : b.m.id === app.me?.id ? 1 : a.m.name.localeCompare(b.m.name, "pt-BR")));

  const totalSecs = time.filter((e) => e.date.startsWith(monthKey)).reduce((s, e) => s + e.seconds, 0);
  const unassigned = open.filter((t) => !t.who.length);

  const linkMe = (m: Member) => {
    app.setMe(m.id);
    app.say(`Pronto. Você é ${m.name.split(" ")[0]} neste painel.`);
  };

  return (
    <>
      <ViewHead title="Equipe" sub="Quem faz a Fôlego acontecer, o que cada um carrega e onde está o tempo." id="fo-h-equipe">
        <Btn className="fo-primary" onClick={() => app.open({ kind: "member" })} disabled={app.readOnly}>
          <UserPlus className="h-5 w-5" />
          Adicionar pessoa
        </Btn>
      </ViewHead>

      {meMissing && members.some((m) => !m.userId) ? (
        <motion.section variants={cardV} aria-label="Ligar sua conta" className="fo-deep mb-4 flex flex-wrap items-center gap-4 rounded-[var(--fo-r)] p-4 sm:mb-5 sm:p-5">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-[var(--fo-rb)] bg-[#FF5911] text-[#1E1E1E]">
            <Link2 className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-black">Qual dessas pessoas é você?</p>
            <p className="mt-0.5 text-[13.5px] text-[#C9C9BD]">{viewer.userId && !app.readOnly ? "Ligue sua conta" : "Escolha seu nome"} para o painel saber quais tarefas são suas e registrar suas horas.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {members
              .filter((m) => !m.userId)
              .map((m) => (
                <button key={m.id} type="button" onClick={() => linkMe(m)} className="fo-focus inline-flex h-11 items-center gap-2 rounded-[var(--fo-rb)] bg-[rgb(255_255_255/.1)] pl-1.5 pr-3 text-[14px] font-bold hover:bg-[#FF5911] hover:text-[#1E1E1E]">
                  <Avatar name={m.name} tint={m.tint} size={30} />
                  Sou {m.name.split(" ")[0]}
                </button>
              ))}
          </div>
        </motion.section>
      ) : null}

      <div className="fo-kpis mb-4 sm:mb-5">
        <Card as="article" className="fo-hero flex min-h-[124px] flex-col">
          <h2 className="fo-label">Pessoas</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={members.length} />
          </p>
          <p className="mt-1.5 text-[12.5px] font-bold">{linked ? `${linked} com a conta ligada` : "Ninguém ligou a conta ainda"}</p>
        </Card>
        <Card as="article" className="flex min-h-[124px] flex-col">
          <h2 className="fo-label text-muted-foreground">Tarefas abertas</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={open.length} />
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{members.length ? `${(open.length / members.length).toFixed(1).replace(".", ",")} por pessoa` : "Cadastre a equipe"}</p>
        </Card>
        <Card as="article" className="flex min-h-[124px] flex-col">
          <h2 className="fo-label text-muted-foreground">Sem responsável</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">
            <CountUp value={unassigned.length} />
          </p>
          <p className="mt-1.5 truncate text-[12.5px] text-muted-foreground">{unassigned.length ? unassigned[0].title : "Tudo tem dono"}</p>
        </Card>
        <Card as="article" className="flex min-h-[124px] flex-col">
          <h2 className="fo-label text-muted-foreground">Horas no mês</h2>
          <p className="mt-auto pt-3 text-[34px] font-black leading-none sm:text-[40px]">{totalSecs ? hoursLabel(totalSecs) : "0h"}</p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">somando a equipe toda</p>
        </Card>
      </div>

      {rows.length ? (
        <div className="fo-cards">
          {rows.map(({ m, mine, late, secs, doneMonth, now, todayEvents }) => {
            const isMe = app.me?.id === m.id;
            const load = Math.min(1, mine.length / LOAD_FULL);
            return (
              <motion.article key={m.id} variants={cardV} className={`relative flex min-w-0 flex-col rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5 ${isMe ? "shadow-[inset_0_0_0_2px_var(--fo-or),var(--fo-shadow)]" : ""}`}>
                <div className="flex items-start gap-3">
                  <Avatar name={m.name} tint={m.tint} size={52} />
                  <div className="min-w-0 flex-1">
                    <h2 className="flex items-center gap-2 text-[17px] font-black leading-tight">
                      <span className="truncate">
                        <Highlight text={m.name} q={q} />
                      </span>
                      {isMe ? <span className="flex-none rounded-[var(--fo-rt)] bg-[#FF5911] px-1.5 py-0.5 text-[10.5px] font-black uppercase tracking-[0.08em] text-[#1E1E1E]">Você</span> : null}
                    </h2>
                    <p className="truncate text-[13.5px] text-muted-foreground">{m.role || "Sem função definida"}</p>
                    <p className="mt-0.5 text-[12px] text-[var(--fo-faint)]">{m.userId ? "Conta ligada" : "Conta não ligada"}</p>
                  </div>
                  <button type="button" disabled={app.readOnly} onClick={() => app.open({ kind: "member", member: m })} aria-label={`Editar ${m.name}`} className="fo-focus grid h-10 w-10 flex-none place-items-center rounded-[var(--fo-rb)] text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40">
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-[12.5px]">
                    <span className="font-bold">Carga</span>
                    <span className="text-muted-foreground">
                      {mine.length} aberta{mine.length === 1 ? "" : "s"}
                      {late ? <b className="ml-1 text-[var(--fo-red)]">· {late} atrasada{late === 1 ? "" : "s"}</b> : null}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-[2px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]" role="meter" aria-valuemin={0} aria-valuemax={LOAD_FULL} aria-valuenow={Math.min(mine.length, LOAD_FULL)} aria-label={`Carga de ${m.name}`}>
                    <motion.div className={`h-full origin-left rounded-r-[4px] ${load >= 1 ? "bg-[var(--fo-strong)]" : "bg-[var(--fo-or)]"}`} style={{ width: `${Math.max(load, mine.length ? 0.06 : 0) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.35 }} />
                  </div>
                  {load >= 1 ? <p className="mt-1 text-[12px] font-bold text-[var(--fo-or-ink)]">Carga cheia. Vale redistribuir.</p> : null}
                </div>

                <div className="mt-4 rounded-[var(--fo-rb)] bg-muted p-3">
                  <p className="fo-label !text-[10.5px] text-[var(--fo-faint)]">Agora</p>
                  {now ? (
                    <button type="button" onClick={() => app.open({ kind: "task", task: now })} className="fo-focus mt-1 block w-full rounded-[var(--fo-rt)] text-left">
                      <span className="block truncate text-[14.5px] font-bold">{now.title}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <span className={`fo-tag fo-tag-${now.service}`}>{SERVICE_SHORT[now.service]}</span>
                        {STATUS_LABEL[now.status]} · {app.clientName(now.clientId)} · {dueLabel(now, today).text}
                      </span>
                    </button>
                  ) : (
                    <p className="mt-1 text-[14px] text-muted-foreground">{mine.length ? "Nada em produção agora" : "Livre para puxar tarefa"}</p>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 text-[12px]">
                  <div>
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <SquareCheckBig className="h-3.5 w-3.5" /> Entregas
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-black">{doneMonth}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> Horas
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-black">{secs ? hoursLabel(secs) : "0h"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Hoje</dt>
                    <dd className="mt-0.5 text-[15px] font-black">
                      {todayEvents} <span className="text-[12px] font-bold text-muted-foreground">compr.</span>
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex gap-2">
                  {!m.userId && !app.me ? (
                    <button type="button" onClick={() => linkMe(m)} className="fo-btn fo-ghost fo-focus h-11 flex-1 px-3">
                      Sou eu
                    </button>
                  ) : null}
                  <button type="button" disabled={app.readOnly} onClick={() => app.open({ kind: "task", preset: { who: [m.id] } })} className="fo-btn fo-black fo-focus h-11 flex-1 px-3 disabled:opacity-50">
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
              <button type="button" onClick={() => app.open({ kind: "member" })} className="fo-btn fo-primary fo-focus h-11 px-4">
                Adicionar a primeira pessoa
              </button>
            ) : undefined
          }
        >
          {q ? "Ninguém com essa busca." : "A equipe ainda está vazia. Comece por você."}
        </Empty>
      )}
    </>
  );
}
