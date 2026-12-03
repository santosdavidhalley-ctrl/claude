import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "motion/react";
import { Bell, Building, Check, Copy, Database, Moon, Palette, Sun, UserRound } from "lucide-react";
import { TINTS, iso, isoDay, money, dayOffset } from "@/lib/folego/format";
import type { Data, Theme, Workspace } from "@/lib/folego/types";
import { Avatar, Card, ConfirmDelete, Field, ViewHead } from "./atoms";
import { Wordmark } from "./brand";
import { useApp, type NotifyPrefs } from "./context";

type Tab = "perfil" | "espaco" | "avisos" | "aparencia" | "dados";
const TABS: { id: Tab; label: string; icon: typeof Bell }[] = [
  { id: "perfil", label: "Perfil", icon: UserRound },
  { id: "espaco", label: "Agência", icon: Building },
  { id: "avisos", label: "Avisos", icon: Bell },
  { id: "aparencia", label: "Aparência", icon: Palette },
  { id: "dados", label: "Dados", icon: Database },
];

function Switch({ on, label, desc, onToggle }: { on: boolean; label: string; desc: string; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p id={`${id}-t`} className="text-[15px] font-bold">
          {label}
        </p>
        <p id={`${id}-d`} className="mt-0.5 text-[13.5px] text-muted-foreground">
          {desc}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onClick={onToggle}
        className={`fo-focus relative h-8 w-[54px] flex-none rounded-[var(--fo-rb)] transition-[background-color,box-shadow] duration-300 ${on ? "bg-[var(--fo-or)]" : "bg-[var(--border)] shadow-[inset_0_0_0_1.5px_var(--fo-hatch)]"}`}
      >
        <motion.span aria-hidden="true" className="absolute left-1 top-1 h-6 w-6 rounded-[4px] bg-[#1E1E1E]" initial={false} animate={{ x: on ? 22 : 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />
      </button>
    </li>
  );
}

function PaneTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-[19px] font-black tracking-[-0.01em]">{title}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground">{sub}</p>
    </div>
  );
}

/* ---------------------------------------------------------------- perfil */

function Profile() {
  const app = useApp();
  const me = app.me;
  const [name, setName] = useState(me?.name ?? app.viewer.name ?? "");
  const [role, setRole] = useState(me?.role ?? "");
  const [tint, setTint] = useState(me?.tint ?? TINTS[app.members.length % TINTS.length]);
  const [err, setErr] = useState("");
  useEffect(() => {
    setName(me?.name ?? app.viewer.name ?? "");
    setRole(me?.role ?? "");
    if (me) setTint(me.tint);
  }, [me, app.viewer.name]);

  const save = () => {
    const n = name.trim().slice(0, 60);
    if (!n) {
      setErr("Qual o seu nome?");
      return;
    }
    if (me) {
      app.saveMember({ ...me, name: n, role: role.trim().slice(0, 60), tint });
      app.say("Perfil salvo.");
    } else {
      const id = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
      app.saveMember({ id, name: n, role: role.trim().slice(0, 60), tint, userId: null, createdAt: Date.now() });
      app.setMe(id);
      app.say(`Bem-vindo à equipe, ${n.split(" ")[0]}.`);
    }
  };

  return (
    <>
      <PaneTitle title="Seu perfil" sub={me ? "Como você aparece para a equipe nas tarefas, na agenda e no registro de horas." : "Você ainda não está na equipe deste painel. Entre com seu nome ou escolha quem você é."} />
      {!me && app.members.length ? (
        <div className="mb-5 rounded-[var(--fo-rb)] bg-muted p-3.5">
          <p className="text-[14px] font-bold">Já está na equipe?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {app.members
              .filter((m) => !m.userId)
              .map((m) => (
                <button key={m.id} type="button" onClick={() => (app.setMe(m.id), app.say(`Pronto. Você é ${m.name.split(" ")[0]}.`))} className="fo-focus inline-flex h-11 items-center gap-2 rounded-[var(--fo-rb)] bg-card pl-1.5 pr-3 text-[14px] font-bold shadow-[inset_0_0_0_1.5px_var(--border)] hover:shadow-[inset_0_0_0_2px_var(--fo-or)]">
                  <Avatar name={m.name} tint={m.tint} size={30} />
                  Sou {m.name.split(" ")[0]}
                </button>
              ))}
          </div>
        </div>
      ) : null}
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="flex items-center gap-4">
          <Avatar name={name || "?"} tint={tint} size={64} />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Cor do avatar">
            {TINTS.map((c) => (
              <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={tint === c} onClick={() => setTint(c)} className={`fo-focus h-10 w-10 rounded-full ${tint === c ? "shadow-[0_0_0_3px_var(--card),0_0_0_5px_var(--fo-or)]" : "shadow-[inset_0_0_0_1px_rgb(30_30_30/.1)]"}`} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome" error={err}>
            <input className="fo-input" value={name} maxLength={60} aria-invalid={!!err} onChange={(e) => (setName(e.target.value), setErr(""))} autoComplete="name" />
          </Field>
          <Field label="Função">
            <input className="fo-input" value={role} maxLength={60} onChange={(e) => setRole(e.target.value)} placeholder="Ex.: Design, Atendimento, Dev" />
          </Field>
        </div>
        <p className="text-[13px] text-muted-foreground">
          {app.mode === "shared"
            ? app.viewer.userId
              ? me?.userId
                ? "Sua conta do claude.ai está ligada a este perfil."
                : "Este perfil está lembrado só neste navegador. Em Equipe, ligue sua conta para valer em qualquer computador."
              : "Entre no claude.ai para ligar sua conta a este perfil."
            : "Modo local: o perfil vale para este navegador."}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={app.readOnly} className="fo-btn fo-primary fo-focus h-12 px-5 disabled:opacity-50">
            {me ? "Salvar perfil" : "Entrar na equipe"}
          </button>
          {me ? (
            <button type="button" onClick={() => (app.setMe(null), app.say("Perfil desligado deste navegador."))} className="fo-btn fo-ghost fo-focus h-12 px-4">
              Não sou {me.name.split(" ")[0]}
            </button>
          ) : null}
        </div>
      </form>
    </>
  );
}

/* ---------------------------------------------------------------- agência */

function Agency() {
  const app = useApp();
  const [w, setW] = useState<Workspace>(app.ws);
  useEffect(() => setW(app.ws), [app.ws]);
  const set = <K extends keyof Workspace>(k: K, v: Workspace[K]) => setW((x) => ({ ...x, [k]: v }));
  const save = () => {
    app.saveWorkspace({ ...w, name: w.name.trim().slice(0, 40) || "Fôlego", deliveryGoal: Math.max(0, Math.round(w.deliveryGoal || 0)), revenueGoal: Math.max(0, Math.round(w.revenueGoal || 0)) });
    app.say("Ajustes da agência salvos para toda a equipe.");
  };
  return (
    <>
      <PaneTitle title="Agência" sub="Vale para todo mundo que usa este painel." />
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Field label="Nome do espaço">
          <input className="fo-input" value={w.name} maxLength={40} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Meta de entregas por mês">
            <input className="fo-input" type="number" inputMode="numeric" min={0} value={w.deliveryGoal || ""} placeholder="Sem meta" onChange={(e) => set("deliveryGoal", Number(e.target.value))} />
          </Field>
          <Field label="Meta de receita recorrente (R$/mês)">
            <input className="fo-input" type="number" inputMode="numeric" min={0} step={100} value={w.revenueGoal || ""} placeholder="Sem meta" onChange={(e) => set("revenueGoal", Number(e.target.value))} />
          </Field>
        </div>
        {w.revenueGoal ? <p className="-mt-2 text-[13px] text-muted-foreground">Meta atual: {money(w.revenueGoal)} por mês.</p> : null}
        <div>
          <p className="fo-flabel">A semana começa</p>
          <div className="mt-2 flex gap-2" role="radiogroup" aria-label="A semana começa">
            {[
              { v: 1 as const, l: "Segunda" },
              { v: 0 as const, l: "Domingo" },
            ].map((o) => (
              <button key={o.v} type="button" role="radio" aria-checked={w.weekStart === o.v} onClick={() => set("weekStart", o.v)} className={`fo-focus h-11 rounded-[var(--fo-rb)] px-4 text-[14px] font-bold ${w.weekStart === o.v ? "bg-[var(--fo-or-soft)] shadow-[inset_0_0_0_2px_var(--fo-or)]" : "bg-muted text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)]"}`}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <button type="submit" disabled={app.readOnly} className="fo-btn fo-primary fo-focus h-12 px-5 disabled:opacity-50">
            Salvar para a equipe
          </button>
        </div>
      </form>
    </>
  );
}

/* ---------------------------------------------------------------- avisos */

function Notices({ notify, onNotify }: { notify: NotifyPrefs; onNotify: (n: NotifyPrefs) => void }) {
  const t = (k: keyof NotifyPrefs) => onNotify({ ...notify, [k]: !notify[k] });
  return (
    <>
      <PaneTitle title="Avisos" sub="O que aparece no sino. Vale só para este navegador." />
      <ul className="divide-y divide-[var(--border)]">
        <Switch on={notify.entregas} label="Entregas" desc="Quando alguém marca uma tarefa como entregue." onToggle={() => t("entregas")} />
        <Switch on={notify.tarefas} label="Tarefas novas" desc="Quando uma tarefa é criada." onToggle={() => t("tarefas")} />
        <Switch on={notify.clientes} label="Clientes" desc="Cliente novo cadastrado." onToggle={() => t("clientes")} />
        <Switch on={notify.calendario} label="Agenda" desc="Reunião, captação ou publicação marcada." onToggle={() => t("calendario")} />
        <Switch on={notify.equipe} label="Equipe" desc="Alguém novo na equipe." onToggle={() => t("equipe")} />
        <Switch on={notify.soComigo} label="Só o que é comigo" desc="Mostra apenas tarefas em que você é responsável." onToggle={() => t("soComigo")} />
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- aparência */

function Looks({ theme, onTheme }: { theme: Theme; onTheme: (t: Theme) => void }) {
  return (
    <>
      <PaneTitle title="Aparência" sub="Claro para o dia, escuro para a madrugada de entrega." />
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Tema">
        {(["light", "dark"] as const).map((t) => {
          const on = theme === t;
          return (
            <button key={t} type="button" role="radio" aria-checked={on} onClick={() => onTheme(t)} className={`fo-focus overflow-hidden rounded-[var(--fo-r)] text-left ${on ? "shadow-[0_0_0_2.5px_var(--fo-or)]" : "shadow-[inset_0_0_0_1.5px_var(--border)]"}`}>
              <span className={`flex h-[110px] items-center justify-center px-8 ${t === "dark" ? "bg-[#1E1E1E] text-[#E5E5DA]" : "bg-[#E5E5DA] text-[#1E1E1E]"}`}>
                <Wordmark className="w-full max-w-[180px]" label="" />
              </span>
              <span className="flex items-center gap-2 bg-card px-4 py-3 text-[14.5px] font-bold">
                {t === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {t === "dark" ? "Escuro" : "Claro"}
                {on ? <Check className="ml-auto h-4 w-4 text-[var(--fo-or-ink)]" strokeWidth={3} /> : null}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[13px] text-muted-foreground">As animações respeitam a opção “reduzir movimento” do seu sistema.</p>
    </>
  );
}

/* ---------------------------------------------------------------- dados */

function DataPane() {
  const app = useApp();
  const [raw, setRaw] = useState("");
  const [err, setErr] = useState("");
  const counts: [string, number][] = [
    ["Pessoas", app.members.length],
    ["Clientes", app.clients.length],
    ["Tarefas", app.tasks.length],
    ["Compromissos", app.events.length],
    ["Registros de horas", app.time.length],
    ["Avisos", app.activity.length],
  ];
  const total = counts.reduce((s, [, n]) => s + n, 0);
  const cutoff = iso(dayOffset(app.today, -183));
  const oldDone = app.tasks.filter((t) => t.status === "done" && t.doneAt && isoDay(t.doneAt) < cutoff);
  const oldEvents = app.events.filter((e) => e.date < cutoff);

  const backup = async () => {
    const d: Data = { ...app.data };
    try {
      await navigator.clipboard.writeText(JSON.stringify({ app: "folego-painel", v: 1, at: new Date().toISOString(), data: d }));
      app.say("Backup copiado. Cole num arquivo de texto e guarde.");
    } catch {
      app.say("O navegador não deixou copiar. Tente de novo.");
    }
  };

  const restore = () => {
    setErr("");
    try {
      const parsed = JSON.parse(raw) as { data?: Partial<Data> } & Partial<Data>;
      const d = parsed.data ?? parsed;
      if (typeof d !== "object" || !d) throw new Error();
      const n = app.importAll(d);
      if (!n) {
        setErr("Não achei nada para importar nesse texto.");
        return;
      }
      setRaw("");
      app.say(`${n} registros importados.`);
    } catch {
      setErr("Esse texto não é um backup do painel. Cole exatamente o que foi copiado.");
    }
  };

  return (
    <>
      <PaneTitle title="Dados" sub="Onde tudo fica guardado, backup e limpeza." />
      <div className="rounded-[var(--fo-rb)] bg-muted p-4">
        <p className="flex items-center gap-2 text-[15px] font-black">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${app.mode === "shared" && app.sync === "ready" ? "bg-[#1F9D55]" : app.sync === "offline" ? "bg-[var(--fo-red)]" : "bg-[var(--fo-or)]"}`} />
          {app.mode === "shared" ? (app.sync === "ready" ? "Compartilhado e ao vivo" : app.sync === "offline" ? "Sem conexão com o banco" : "Conectando ao banco") : "Só neste navegador"}
        </p>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          {app.mode === "shared"
            ? `Os dados ficam no banco deste artefato no claude.ai. Todo mundo com acesso vê as mesmas informações.${app.readOnly ? " Você está só visualizando." : ""}`
            : "Rodando fora do claude.ai, os dados ficam no armazenamento deste navegador. Use o backup para levar para o painel compartilhado."}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13.5px] sm:grid-cols-3">
          {counts.map(([l, n]) => (
            <div key={l} className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{l}</dt>
              <dd className="font-black">{n}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[12px] text-[var(--fo-faint)]">{total} de 25.000 registros possíveis.</p>
      </div>

      <h3 className="mt-6 text-[16px] font-black">Backup</h3>
      <p className="mt-1 text-[13.5px] text-muted-foreground">Copia tudo em texto (JSON). Guarde num arquivo e, se precisar, cole abaixo para restaurar.</p>
      <button type="button" onClick={backup} className="fo-btn fo-black fo-focus mt-3 inline-flex h-12 items-center gap-2 px-5">
        <Copy className="h-4 w-4" /> Copiar backup
      </button>

      <h3 className="mt-6 text-[16px] font-black">Restaurar ou importar</h3>
      <Field label="Cole o backup aqui" error={err} className="mt-2">
        <textarea className="fo-input fo-scroll min-h-[110px] font-mono !text-[13px]" value={raw} onChange={(e) => (setRaw(e.target.value), setErr(""))} spellCheck={false} aria-invalid={!!err} />
      </Field>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">Registros com o mesmo identificador são substituídos; o resto é mantido.</p>
      <button type="button" disabled={!raw.trim() || app.readOnly} onClick={restore} className="fo-btn fo-primary fo-focus mt-3 h-12 px-5 disabled:opacity-50">
        Importar
      </button>

      <h3 className="mt-6 text-[16px] font-black">Limpeza</h3>
      <p className="mt-1 text-[13.5px] text-muted-foreground">Para manter o painel leve. As horas registradas não são apagadas.</p>
      <ul className="mt-3 grid gap-2.5">
        <li className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--fo-rb)] p-3 shadow-[inset_0_0_0_1.5px_var(--border)]">
          <span className="text-[14px]">
            <b>{oldDone.length}</b> entregas com mais de 6 meses
          </span>
          <ConfirmDelete label="Apagar" disabled={!oldDone.length || app.readOnly} onConfirm={() => (oldDone.forEach((t) => app.deleteTask(t.id)), app.say(`${oldDone.length} entregas antigas apagadas.`))} />
        </li>
        <li className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--fo-rb)] p-3 shadow-[inset_0_0_0_1.5px_var(--border)]">
          <span className="text-[14px]">
            <b>{oldEvents.length}</b> compromissos com mais de 6 meses
          </span>
          <ConfirmDelete label="Apagar" disabled={!oldEvents.length || app.readOnly} onConfirm={() => (oldEvents.forEach((e) => app.deleteEvent(e.id)), app.say(`${oldEvents.length} compromissos antigos apagados.`))} />
        </li>
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- página */

export function SettingsView({ theme, onTheme, notify, onNotify }: { theme: Theme; onTheme: (t: Theme) => void; notify: NotifyPrefs; onNotify: (n: NotifyPrefs) => void }) {
  const [tab, setTab] = useState<Tab>("perfil");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const steps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const n = steps[e.key];
    const j = n !== undefined ? (i + n + TABS.length) % TABS.length : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    setTab(TABS[j].id);
    refs.current[j]?.focus();
  };
  return (
    <>
      <ViewHead title="Ajustes" sub="Seu perfil, as metas da agência, avisos, tema e os dados do painel." id="fo-h-configuracoes" />
      <div className="fo-set">
        <Card className="!p-2 sm:!p-2.5" label="Seções">
          <div role="tablist" aria-label="Seções" aria-orientation="vertical" onKeyDown={onKey} className="fo-noscroll flex gap-1 overflow-x-auto md:flex-col">
            {TABS.map((t, i) => {
              const on = t.id === tab;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-t-${t.id}`}
                  aria-selected={on}
                  aria-controls={`${uid}-p-${t.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={`fo-focus-in relative flex h-11 flex-none items-center gap-2.5 whitespace-nowrap rounded-[var(--fo-rb)] px-3.5 text-[14px] font-bold transition-colors ${on ? "text-[#1E1E1E]" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {on ? <motion.span layoutId="fo-set-pill" className="fo-primary absolute inset-0 rounded-[var(--fo-rb)]" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
                  <Icon className="relative h-[18px] w-[18px] flex-none" strokeWidth={2} aria-hidden="true" />
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        </Card>
        <Card>
          <div role="tabpanel" id={`${uid}-p-${tab}`} aria-labelledby={`${uid}-t-${tab}`} key={tab}>
            {tab === "perfil" ? <Profile /> : tab === "espaco" ? <Agency /> : tab === "avisos" ? <Notices notify={notify} onNotify={onNotify} /> : tab === "aparencia" ? <Looks theme={theme} onTheme={onTheme} /> : <DataPane />}
          </div>
        </Card>
      </div>
    </>
  );
}
