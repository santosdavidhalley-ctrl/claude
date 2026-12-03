import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react";
import { Check, X, type LucideIcon } from "lucide-react";
import { initials } from "@/lib/folego/format";
import type { Member } from "@/lib/folego/types";

export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
  exit: { opacity: 0, y: 14, transition: { duration: 0.2, ease: E_IN } },
};
export const cardV: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.75, ease: E_OUT } },
};
export const fileV: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: E_OUT } },
};
export const rowV: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.5, ease: E_OUT, delay: 0.45 + Math.min(i, 10) * 0.04 } }),
};

/* ------------------------------------------------------------- pessoas */

export function Avatar({ name, tint, size = 44, ring }: { name: string; tint: string; size?: number; ring?: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full font-black tracking-[0.02em] text-[#1E1E1E]"
      style={{ width: size, height: size, background: tint, fontSize: Math.round(size * 0.32), boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
    >
      {initials(name)}
    </span>
  );
}

export function Stack({ ids, members, ring = "var(--card)", size = 30, max = 4 }: { ids: string[]; members: Member[]; ring?: string; size?: number; max?: number }) {
  const list = ids.map((id) => members.find((m) => m.id === id)).filter((m): m is Member => !!m);
  if (!list.length) return null;
  const names = list.map((m) => m.name).join(", ");
  return (
    <span className="flex" title={names}>
      <span className="sr-only">{names}</span>
      {list.slice(0, max).map((m, i) => (
        <span key={m.id} className={i ? "-ml-[6px]" : ""}>
          <Avatar name={m.name} tint={m.tint} size={size} ring={ring} />
        </span>
      ))}
      {list.length > max ? (
        <span aria-hidden="true" className="-ml-[6px] grid flex-none place-items-center rounded-full bg-muted text-[11px] font-bold" style={{ width: size, height: size, boxShadow: `0 0 0 2px ${ring}` }}>
          +{list.length - max}
        </span>
      ) : null}
    </span>
  );
}

export function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/* ------------------------------------------------------------- botões */

/** Puxado um quarto do caminho em direção ao ponteiro. */
export function Btn({ children, className = "", onClick, label, type = "button", disabled }: { children: ReactNode; className?: string; onClick?: () => void; label?: string; type?: "button" | "submit"; disabled?: boolean }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });
  return (
    <motion.button
      type={type}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.2);
        my.set((e.clientY - r.top - r.height / 2) * 0.25);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={`fo-btn fo-focus inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap px-5 transition-[background-color,box-shadow,color] duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function Chip({ children, onClick, icon: Icon, disabled }: { children: ReactNode; onClick: () => void; icon: LucideIcon; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="fo-chip fo-focus inline-flex h-9 flex-none items-center gap-1.5 whitespace-nowrap px-3 text-[13px] font-bold transition-colors disabled:opacity-40">
      <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
      {children}
    </button>
  );
}

/** Excluir em dois toques, sem diálogo do navegador. */
export function ConfirmDelete({ onConfirm, label = "Excluir", disabled }: { onConfirm: () => void; label?: string; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={`fo-btn fo-focus h-11 px-4 transition-colors disabled:opacity-40 ${armed ? "fo-danger" : "text-[var(--fo-red)] hover:bg-[var(--fo-warn-bg)]"}`}
    >
      {armed ? "Confirmar exclusão" : label}
    </button>
  );
}

/* ------------------------------------------------------------- títulos */

export function RiseTitle({ text, id }: { text: string; id: string }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1 id={id} aria-label={text} className="fo-display text-[28px] [text-wrap:balance] sm:text-[34px] xl:text-[40px]">
      {words.map((w, wi) => (
        <span key={wi}>
          {wi > 0 ? " " : null}
          <span aria-hidden="true" className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-top">
            {[...w].map((c, ci) => {
              const i = n++;
              return (
                <motion.span key={ci} className="inline-block" initial={{ y: "115%" }} animate={{ y: "0%" }} transition={{ duration: 0.8, ease: E_P4, delay: 0.05 + i * 0.03 }}>
                  {c}
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </h1>
  );
}

export function ViewHead({ title, sub, id, children }: { title: string; sub: string; id: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 sm:mb-6 sm:px-0">
      <div className="min-w-0">
        <RiseTitle text={title} id={id} />
        <motion.p variants={fileV} className="mt-2 text-[15.5px] text-muted-foreground">
          {sub}
        </motion.p>
      </div>
      {children ? (
        <motion.div variants={fileV} className="flex w-full flex-wrap gap-2.5 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {children}
        </motion.div>
      ) : null}
    </div>
  );
}

export function useCountUp(to: number, { duration = 1.3, delay = 0.35 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);
  return v;
}

export function CountUp({ value, format = (n) => String(Math.round(n)) }: { value: number; format?: (n: number) => string }) {
  const v = useCountUp(value);
  return <>{format(v)}</>;
}

/* ------------------------------------------------------------- cartões */

export function Card({ children, className = "", area, label, lift, as = "section" }: { children: ReactNode; className?: string; area?: string; label?: string; lift?: boolean; as?: "section" | "article" }) {
  const Comp = as === "article" ? motion.article : motion.section;
  return (
    <Comp
      variants={cardV}
      aria-label={label}
      whileHover={lift ? { y: -4, transition: { duration: 0.4, ease: E_OUT } } : undefined}
      style={area ? { gridArea: area } : undefined}
      className={`relative min-w-0 rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </Comp>
  );
}

export function CardTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[17px] font-black tracking-[-0.01em]">
      {children}
    </h2>
  );
}

export function Seg<T extends string>({ options, value, onChange, label, id }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; id: string }) {
  return (
    <div role="group" aria-label={label} className="fo-noscroll relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[var(--fo-r)] bg-card p-[5px] shadow-[var(--fo-shadow)]">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`fo-focus-in relative h-10 flex-none whitespace-nowrap rounded-[var(--fo-rb)] px-4 text-[13.5px] font-bold transition-colors duration-200 ${on ? "text-[#1E1E1E]" : "text-muted-foreground hover:text-foreground"}`}
          >
            {on ? <motion.span layoutId={`${id}-pill`} className="fo-primary absolute inset-0 rounded-[var(--fo-rb)]" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-[var(--fo-r)] px-4 py-7 text-center text-[14px] text-[var(--fo-faint)] shadow-[inset_0_0_0_1.5px_var(--border)]">
      <p className="max-w-[34ch]">{children}</p>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------- formulários */

export function Modal({ title, children, onClose, onSubmit, submit, footer, wide }: { title: string; children: ReactNode; onClose: () => void; onSubmit: () => void; submit: string; footer?: ReactNode; wide?: boolean }) {
  const boxRef = useRef<HTMLFormElement | null>(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    boxRef.current?.querySelector<HTMLElement>("input,select,textarea")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && boxRef.current) {
        const els = [...boxRef.current.querySelectorAll<HTMLElement>("input,select,textarea,button:not([disabled])")];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      prev?.focus?.();
    };
  }, []);
  const send = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-3 sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" tabIndex={-1} aria-label="Fechar" className="absolute inset-0 cursor-default bg-[rgb(20_20_18/0.5)] backdrop-blur-[3px]" onClick={onClose} />
      <motion.form
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        onSubmit={send}
        noValidate
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
        transition={{ duration: 0.35, ease: E_OUT }}
        className={`fo-scroll relative grid max-h-[calc(100dvh-24px)] w-full gap-4 overflow-y-auto rounded-[var(--fo-r)] bg-card p-5 text-foreground shadow-[0_30px_80px_-20px_rgb(20_20_18/0.5)] sm:p-6 ${wide ? "max-w-[620px]" : "max-w-[460px]"}`}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={`${id}-t`} className="text-[21px] font-black tracking-[-0.02em]">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="fo-focus grid h-10 w-10 flex-none place-items-center rounded-[var(--fo-rb)] text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
        <div className="mt-1 flex flex-wrap items-center justify-end gap-2.5">
          {footer ? <div className="mr-auto">{footer}</div> : null}
          <button type="button" onClick={onClose} className="fo-btn fo-ghost fo-focus h-11 px-4">
            Cancelar
          </button>
          <button type="submit" className="fo-btn fo-primary fo-focus h-11 px-5">
            {submit}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export function Field({ label, children, error, className = "" }: { label: string; children: ReactNode; error?: string; className?: string }) {
  return (
    <label className={`fo-flabel ${className}`}>
      {label}
      {children}
      {error ? <em className="text-[13px] font-medium not-italic text-[var(--fo-red)]">{error}</em> : null}
    </label>
  );
}

/** Escolha de várias pessoas, em botões grandes. */
export function PeoplePick({ members, value, onChange, label }: { members: Member[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  const gid = useId();
  if (!members.length) return <p className="text-[13px] text-[var(--fo-faint)]">Cadastre a equipe para escolher responsáveis.</p>;
  return (
    <div>
      <p id={gid} className="fo-flabel">
        {label}
      </p>
      <div role="group" aria-labelledby={gid} className="mt-2 flex flex-wrap gap-2">
        {members.map((m) => {
          const on = value.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== m.id) : [...value, m.id])}
              className={`fo-focus inline-flex h-11 items-center gap-2 rounded-[var(--fo-rb)] pl-1.5 pr-3 text-[14px] font-bold transition-colors ${on ? "bg-[var(--fo-or-soft)] shadow-[inset_0_0_0_2px_var(--fo-or)]" : "bg-muted text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border)] hover:text-foreground"}`}
            >
              <Avatar name={m.name} tint={m.tint} size={30} />
              {m.name.split(" ")[0]}
              {on ? <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
