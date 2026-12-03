import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { CLIENT_STATUS, KINDS, PLANS, PRIS, SEGMENTS, SERVICES, STATUSES, TINTS, iso, uid } from "@/lib/folego/format";
import type { CalEvent, CheckItem, Client, Member, Task } from "@/lib/folego/types";
import { ConfirmDelete, Field, Modal, PeoplePick } from "./atoms";
import { useApp, type DialogState } from "./context";

const sel = "fo-input appearance-auto";

/* ------------------------------------------------------------------ tarefa */

function TaskDialog({ task, preset, onClose }: { task?: Task; preset?: Partial<Task>; onClose: () => void }) {
  const app = useApp();
  const [t, setT] = useState<Task>(
    () =>
      task ?? {
        id: uid("t"),
        title: "",
        clientId: null,
        service: "site",
        pri: "media",
        status: "todo",
        due: iso(new Date(app.today.getTime() + 7 * 86400000)),
        who: app.me ? [app.me.id] : [],
        checklist: [],
        notes: "",
        order: -Date.now(),
        createdAt: Date.now(),
        createdBy: app.me?.id ?? null,
        doneAt: null,
        ...preset,
      },
  );
  const [err, setErr] = useState("");
  const [item, setItem] = useState("");
  const set = <K extends keyof Task>(k: K, v: Task[K]) => setT((x) => ({ ...x, [k]: v }));
  const addItem = () => {
    const text = item.trim().slice(0, 120);
    if (!text) return;
    set("checklist", [...t.checklist, { id: uid("c"), text, done: false }]);
    setItem("");
  };
  const submit = () => {
    const title = t.title.trim().slice(0, 120);
    if (!title) {
      setErr("Dê um nome para a tarefa.");
      return;
    }
    app.saveTask({ ...t, title, notes: t.notes.slice(0, 4000) });
    onClose();
  };
  return (
    <Modal
      wide
      title={task ? "Editar tarefa" : "Nova tarefa"}
      submit={task ? "Salvar" : "Criar tarefa"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        task ? (
          <ConfirmDelete
            onConfirm={() => {
              app.deleteTask(task.id);
              onClose();
            }}
          />
        ) : undefined
      }
    >
      <Field label="O que precisa ser feito" error={err}>
        <input className="fo-input" value={t.title} maxLength={120} aria-invalid={!!err} onChange={(e) => (set("title", e.target.value), setErr(""))} placeholder="Ex.: Layout da página de matrícula" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cliente">
          <select className={sel} value={t.clientId ?? ""} onChange={(e) => set("clientId", e.target.value || null)}>
            <option value="">Interno (sem cliente)</option>
            {app.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Serviço">
          <select className={sel} value={t.service} onChange={(e) => set("service", e.target.value as Task["service"])}>
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Etapa">
          <select className={sel} value={t.status} onChange={(e) => set("status", e.target.value as Task["status"])}>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Prioridade">
          <select className={sel} value={t.pri} onChange={(e) => set("pri", e.target.value as Task["pri"])}>
            {PRIS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Prazo">
          <input type="date" className="fo-input" value={t.due ?? ""} onChange={(e) => set("due", e.target.value || null)} />
        </Field>
      </div>
      <PeoplePick label="Responsáveis" members={app.members} value={t.who} onChange={(v) => set("who", v)} />
      <div>
        <p className="fo-flabel">Checklist</p>
        {t.checklist.length ? (
          <ul className="mt-2 grid gap-1.5">
            {t.checklist.map((c: CheckItem) => (
              <li key={c.id} className="flex items-center gap-2 rounded-[var(--fo-rb)] bg-muted px-2 py-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={c.done}
                  aria-label={c.text}
                  onClick={() => set("checklist", t.checklist.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)))}
                  className={`fo-focus grid h-7 w-7 flex-none place-items-center rounded-[var(--fo-rt)] ${c.done ? "bg-[var(--fo-or)] text-[#1E1E1E]" : "bg-card shadow-[inset_0_0_0_1.5px_var(--fo-hatch)]"}`}
                >
                  {c.done ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
                </button>
                <span className={`min-w-0 flex-1 text-[14.5px] ${c.done ? "text-muted-foreground line-through" : ""}`}>{c.text}</span>
                <button type="button" aria-label={`Remover ${c.text}`} onClick={() => set("checklist", t.checklist.filter((x) => x.id !== c.id))} className="fo-focus grid h-8 w-8 place-items-center rounded-[var(--fo-rt)] text-muted-foreground hover:bg-card hover:text-foreground">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-2 flex gap-2">
          <input
            className="fo-input"
            value={item}
            maxLength={120}
            aria-label="Novo item do checklist"
            placeholder="Adicionar item e Enter"
            onChange={(e) => setItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem();
              }
            }}
          />
          <button type="button" onClick={addItem} aria-label="Adicionar item" className="fo-btn fo-ghost fo-focus grid h-[46px] w-[46px] flex-none place-items-center">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
      <Field label="Notas">
        <textarea className="fo-input" rows={3} maxLength={4000} value={t.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Links, briefing, combinados com o cliente" />
      </Field>
    </Modal>
  );
}

/* ------------------------------------------------------------------ cliente */

function ClientDialog({ client, onClose }: { client?: Client; onClose: () => void }) {
  const app = useApp();
  const [c, setC] = useState<Client>(
    () =>
      client ?? {
        id: uid("c"),
        name: "",
        segment: "academia",
        plan: "folego12",
        fee: 0,
        services: ["site", "conteudo"],
        start: iso(app.today),
        months: 12,
        status: "ativo",
        ownerId: app.me?.id ?? null,
        contact: "",
        notes: "",
        createdAt: Date.now(),
      },
  );
  const [err, setErr] = useState("");
  const set = <K extends keyof Client>(k: K, v: Client[K]) => setC((x) => ({ ...x, [k]: v }));
  const plan = PLANS.find((p) => p.id === c.plan)!;
  const submit = () => {
    const name = c.name.trim().slice(0, 80);
    if (!name) {
      setErr("Qual o nome do cliente?");
      return;
    }
    app.saveClient({ ...c, name, fee: Math.max(0, Math.round(c.fee)), months: Math.max(1, Math.min(60, Math.round(c.months) || 12)) });
    onClose();
  };
  const open = client ? app.tasks.filter((t) => t.clientId === client.id && t.status !== "done").length : 0;
  return (
    <Modal
      wide
      title={client ? "Editar cliente" : "Novo cliente"}
      submit={client ? "Salvar" : "Cadastrar cliente"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        client ? (
          <ConfirmDelete
            label={open ? `Excluir (${open} tarefas abertas)` : "Excluir"}
            onConfirm={() => {
              app.deleteClient(client.id);
              onClose();
            }}
          />
        ) : undefined
      }
    >
      <Field label="Nome do cliente" error={err}>
        <input className="fo-input" value={c.name} maxLength={80} aria-invalid={!!err} onChange={(e) => (set("name", e.target.value), setErr(""))} placeholder="Ex.: Academia Impulso" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Segmento">
          <select className={sel} value={c.segment} onChange={(e) => set("segment", e.target.value as Client["segment"])}>
            {SEGMENTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Situação">
          <select className={sel} value={c.status} onChange={(e) => set("status", e.target.value as Client["status"])}>
            {CLIENT_STATUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Plano">
          <select className={sel} value={c.plan} onChange={(e) => set("plan", e.target.value as Client["plan"])}>
            {PLANS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={plan.feeLabel}>
          <input type="number" inputMode="numeric" min={0} step={50} className="fo-input" value={c.fee || ""} onChange={(e) => set("fee", Number(e.target.value) || 0)} placeholder="0" />
        </Field>
        <Field label="Início do contrato">
          <input type="date" className="fo-input" value={c.start} onChange={(e) => set("start", e.target.value || iso(app.today))} />
        </Field>
        <Field label="Duração (meses)">
          <input type="number" inputMode="numeric" min={1} max={60} className="fo-input" value={c.months} onChange={(e) => set("months", Number(e.target.value) || 1)} />
        </Field>
        <Field label="Responsável na Fôlego">
          <select className={sel} value={c.ownerId ?? ""} onChange={(e) => set("ownerId", e.target.value || null)}>
            <option value="">Ninguém ainda</option>
            {app.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Contato no cliente">
          <input className="fo-input" value={c.contact} maxLength={120} onChange={(e) => set("contact", e.target.value)} placeholder="Nome, WhatsApp ou e-mail" />
        </Field>
      </div>
      <div>
        <p className="fo-flabel">Serviços contratados</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SERVICES.map((s) => {
            const on = c.services.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => set("services", on ? c.services.filter((x) => x !== s.id) : [...c.services, s.id])}
                className={`fo-focus inline-flex h-11 items-center gap-2 rounded-[var(--fo-rb)] px-3.5 text-[14px] font-bold transition-colors ${on ? "bg-[var(--fo-or-soft)] shadow-[inset_0_0_0_2px_var(--fo-or)]" : "bg-muted text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)] hover:text-foreground"}`}
              >
                {on ? <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" /> : null}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
      <Field label="Notas">
        <textarea className="fo-input" rows={3} maxLength={4000} value={c.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Metas do trimestre, acessos combinados, preferências" />
      </Field>
    </Modal>
  );
}

/* ------------------------------------------------------------------ compromisso */

function EventDialog({ event, preset, onClose }: { event?: CalEvent; preset?: Partial<CalEvent>; onClose: () => void }) {
  const app = useApp();
  const [e, setE] = useState<CalEvent>(
    () =>
      event ?? {
        id: uid("e"),
        date: iso(app.today),
        from: "10:00",
        to: "11:00",
        title: "",
        kind: "reuniao",
        clientId: null,
        who: app.me ? [app.me.id] : [],
        notes: "",
        createdAt: Date.now(),
        ...preset,
      },
  );
  const [err, setErr] = useState("");
  const set = <K extends keyof CalEvent>(k: K, v: CalEvent[K]) => setE((x) => ({ ...x, [k]: v }));
  const submit = () => {
    const title = e.title.trim().slice(0, 120);
    if (!title) {
      setErr("Dê um nome para o compromisso.");
      return;
    }
    const to = e.to < e.from ? e.from : e.to;
    app.saveEvent({ ...e, title, to });
    onClose();
  };
  return (
    <Modal
      title={event ? "Editar compromisso" : "Novo compromisso"}
      submit={event ? "Salvar" : "Agendar"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        event ? (
          <ConfirmDelete
            onConfirm={() => {
              app.deleteEvent(event.id);
              onClose();
            }}
          />
        ) : undefined
      }
    >
      <Field label="Compromisso" error={err}>
        <input className="fo-input" value={e.title} maxLength={120} aria-invalid={!!err} onChange={(ev) => (set("title", ev.target.value), setErr(""))} placeholder="Ex.: Aprovação do calendário de janeiro" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tipo">
          <select className={sel} value={e.kind} onChange={(ev) => set("kind", ev.target.value as CalEvent["kind"])}>
            {KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Data">
          <input type="date" className="fo-input" value={e.date} onChange={(ev) => set("date", ev.target.value || iso(app.today))} />
        </Field>
        <Field label="Começa">
          <input type="time" className="fo-input" value={e.from} onChange={(ev) => set("from", ev.target.value || "09:00")} />
        </Field>
        <Field label="Termina">
          <input type="time" className="fo-input" value={e.to} onChange={(ev) => set("to", ev.target.value || e.from)} />
        </Field>
      </div>
      <Field label="Cliente">
        <select className={sel} value={e.clientId ?? ""} onChange={(ev) => set("clientId", ev.target.value || null)}>
          <option value="">Interno (sem cliente)</option>
          {app.clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <PeoplePick label="Quem participa" members={app.members} value={e.who} onChange={(v) => set("who", v)} />
      <Field label="Notas">
        <textarea className="fo-input" rows={2} maxLength={2000} value={e.notes} onChange={(ev) => set("notes", ev.target.value)} placeholder="Link da chamada, pauta, endereço" />
      </Field>
    </Modal>
  );
}

/* ------------------------------------------------------------------ pessoa */

function MemberDialog({ member, onClose }: { member?: Member; onClose: () => void }) {
  const app = useApp();
  const [m, setM] = useState<Member>(() => member ?? { id: uid("m"), name: "", role: "", tint: TINTS[app.members.length % TINTS.length], userId: null, createdAt: Date.now() });
  const [err, setErr] = useState("");
  const set = <K extends keyof Member>(k: K, v: Member[K]) => setM((x) => ({ ...x, [k]: v }));
  const myId = app.viewer.userId;
  const isMe = !!myId && m.userId === myId;
  const takenByOther = !!myId && app.members.some((x) => x.id !== m.id && x.userId === myId);
  const submit = () => {
    const name = m.name.trim().slice(0, 60);
    if (!name) {
      setErr("Qual o nome da pessoa?");
      return;
    }
    app.saveMember({ ...m, name, role: m.role.trim().slice(0, 60) });
    onClose();
  };
  const tasks = member ? app.tasks.filter((t) => t.who.includes(member.id) && t.status !== "done") : [];
  return (
    <Modal
      title={member ? "Editar pessoa" : "Adicionar à equipe"}
      submit={member ? "Salvar" : "Adicionar"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        member ? (
          <ConfirmDelete
            label="Remover"
            onConfirm={() => {
              app.deleteMember(member.id);
              onClose();
            }}
          />
        ) : undefined
      }
    >
      <Field label="Nome" error={err}>
        <input className="fo-input" value={m.name} maxLength={60} autoComplete="off" aria-invalid={!!err} onChange={(e) => (set("name", e.target.value), setErr(""))} />
      </Field>
      <Field label="Função">
        <input className="fo-input" value={m.role} maxLength={60} onChange={(e) => set("role", e.target.value)} placeholder="Ex.: Design, Desenvolvimento, Atendimento" />
      </Field>
      <div>
        <p className="fo-flabel">Cor do avatar</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TINTS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Cor ${c}`}
              aria-pressed={m.tint === c}
              onClick={() => set("tint", c)}
              className={`fo-focus h-11 w-11 rounded-full ${m.tint === c ? "shadow-[0_0_0_3px_var(--card),0_0_0_5px_var(--fo-or)]" : "shadow-[inset_0_0_0_1px_rgb(30_30_30/.1)]"}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
      {myId ? (
        <label className="flex items-center gap-3 rounded-[var(--fo-rb)] bg-muted p-3 text-[14.5px] font-bold">
          <input type="checkbox" className="h-5 w-5 accent-[#FF5911]" checked={isMe} disabled={takenByOther && !isMe} onChange={(e) => set("userId", e.target.checked ? myId : null)} />
          <span>
            Este sou eu
            <span className="block text-[13px] font-normal text-muted-foreground">{takenByOther && !isMe ? "Você já está ligado a outra pessoa da equipe." : "Liga sua conta a esta pessoa: suas tarefas e horas aparecem como suas."}</span>
          </span>
        </label>
      ) : null}
      {tasks.length ? (
        <div>
          <p className="fo-flabel">Tarefas abertas ({tasks.length})</p>
          <ul className="mt-2 grid gap-1 text-[14px]">
            {tasks.slice(0, 6).map((t) => (
              <li key={t.id} className="truncate rounded-[var(--fo-rb)] bg-muted px-3 py-2">
                {t.title}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Modal>
  );
}

export function Dialogs({ state, onClose }: { state: DialogState; onClose: () => void }) {
  if (state.kind === "task") return <TaskDialog task={state.task} preset={state.preset} onClose={onClose} />;
  if (state.kind === "client") return <ClientDialog client={state.client} onClose={onClose} />;
  if (state.kind === "event") return <EventDialog event={state.event} preset={state.preset} onClose={onClose} />;
  return <MemberDialog member={state.member} onClose={onClose} />;
}
