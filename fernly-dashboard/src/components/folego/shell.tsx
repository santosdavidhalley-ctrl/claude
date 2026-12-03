import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { Bell, Building2, CalendarDays, ChartColumn, Ellipsis, LayoutDashboard, LifeBuoy, Moon, Search, Settings, SquareCheckBig, Sun, Users, X, type LucideIcon } from "lucide-react";
import type { Activity, Member, Theme, View } from "@/lib/folego/types";
import type { SyncState } from "@/lib/folego/store";
import { Avatar, E_INOUT, E_OUT } from "./atoms";
import { Asterisk, Wordmark } from "./brand";

interface NavItem {
  id: View;
  label: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: "dia",
    label: "Dia a dia",
    items: [
      { id: "painel", label: "Painel", icon: LayoutDashboard },
      { id: "tarefas", label: "Tarefas", icon: SquareCheckBig },
      { id: "calendario", label: "Agenda", icon: CalendarDays },
      { id: "clientes", label: "Clientes", icon: Building2 },
    ],
  },
  {
    id: "agencia",
    label: "Agência",
    items: [
      { id: "analises", label: "Análises", icon: ChartColumn },
      { id: "equipe", label: "Equipe", icon: Users },
    ],
  },
  {
    id: "geral",
    label: "Geral",
    items: [
      { id: "configuracoes", label: "Ajustes", icon: Settings },
      { id: "ajuda", label: "Ajuda", icon: LifeBuoy },
    ],
  },
];
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/* ---------------------------------------------------------------- barra lateral */

export function Sidebar({ view, onGo, openCount, done, goal }: { view: View; onGo: (v: View) => void; openCount: number; done: number; goal: number }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const lastY = useRef<number | null>(null);
  const pct = goal ? Math.min(1, done / goal) : 0;

  useLayoutEffect(() => {
    const el = refs.current[view];
    const rail = scope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 36) / 2;
    if (lastY.current === null || reduce) {
      run(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastY.current === null && !reduce) run(rail, { scaleY: [0, 1] }, { duration: 0.6, delay: 0.45, ease: E_OUT });
    } else {
      run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    }
    lastY.current = y;
  }, [view, reduce, run, scope]);

  return (
    <motion.aside
      aria-label="Principal"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: E_OUT }}
      className="fo-scroll hidden h-full w-[232px] flex-none flex-col overflow-y-auto overscroll-contain rounded-[var(--fo-r)] bg-[#1E1E1E] pb-4 pt-6 text-[#E5E5DA] lg:flex xl:w-[252px]"
    >
      <div className="px-6">
        <Wordmark className="w-[150px] text-[#F6F6F6]" />
      </div>
      <div className="relative mt-9">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[1] h-9 w-[5px] origin-center rounded-r-[3px] bg-[#FF5911] opacity-0" />
        {NAV_GROUPS.map((g, gi) => (
          <nav key={g.id} aria-labelledby={`fo-nav-${g.id}`} className={gi ? "mt-6" : ""}>
            <p id={`fo-nav-${g.id}`} className="fo-label px-6 pb-2.5 !text-[10.5px] text-[#8F8F85]">
              {g.label}
            </p>
            <ul>
              {g.items.map((n) => {
                const on = n.id === view;
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button
                      ref={(el) => {
                        refs.current[n.id] = el;
                      }}
                      type="button"
                      aria-current={on ? "page" : undefined}
                      onClick={() => onGo(n.id)}
                      className={`relative flex w-full items-center gap-3.5 px-6 py-2.5 text-left text-[15.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_#FF5911] ${on ? "font-black text-[#F6F6F6]" : "font-bold text-[#A9A99D] hover:text-[#F6F6F6]"}`}
                    >
                      <Icon className={`h-[21px] w-[21px] flex-none transition-colors ${on ? "text-[#FF5911]" : ""}`} strokeWidth={on ? 2.3 : 1.9} />
                      {n.label}
                      {n.id === "tarefas" && openCount ? (
                        <motion.span key={openCount} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }} className="ml-auto rounded-[4px] bg-[#FF5911] px-[7px] py-0.5 text-[11px] font-black text-[#1E1E1E]">
                          {openCount}
                        </motion.span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative mx-4 mt-auto overflow-hidden rounded-[var(--fo-rb)] bg-[#FF5911] px-4 pb-4 pt-4 text-[#1E1E1E]">
        <Asterisk className="fo-respiro pointer-events-none absolute -right-7 -top-8 w-[96px] text-[#1E1E1E] opacity-[0.14]" />
        <p className="fo-label !text-[10.5px]">Meta do mês</p>
        {goal ? (
          <>
            <p className="mt-2 text-[30px] font-black leading-none tracking-[-0.03em]">
              {done}
              <small className="text-[15px] font-bold"> / {goal}</small>
            </p>
            <p className="mt-1 text-[12.5px] font-bold">{done >= goal ? "Meta batida. Isso é fôlego." : `faltam ${goal - done} entregas`}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-[2px] bg-[rgb(30_30_30/.18)]">
              <motion.div className="h-full origin-left bg-[#1E1E1E]" initial={{ scaleX: 0 }} animate={{ scaleX: pct }} transition={{ duration: 1, ease: E_OUT, delay: 0.6 }} />
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-[20px] font-black leading-[1.1]">{done} entrega{done === 1 ? "" : "s"} no mês</p>
            <button type="button" onClick={() => onGo("configuracoes")} className="mt-1 text-left text-[12.5px] font-bold underline underline-offset-2 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#1E1E1E]">
              Definir uma meta
            </button>
          </>
        )}
        <button type="button" onClick={() => onGo("tarefas")} className="fo-btn mt-4 block w-full bg-[#1E1E1E] p-2.5 text-center !text-[12px] text-[#F6F6F6] transition-colors hover:bg-[#000] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#F6F6F6]">
          Abrir quadro
        </button>
      </div>
    </motion.aside>
  );
}

/* ---------------------------------------------------------------- celular */

const PHONE_IDS: View[] = ["painel", "tarefas", "calendario", "clientes"];
const PHONE_MAIN = NAV.filter((n) => PHONE_IDS.includes(n.id));
const PHONE_MORE = NAV.filter((n) => !PHONE_IDS.includes(n.id));

export function TabBar({ view, onGo, openCount }: { view: View; onGo: (v: View) => void; openCount: number }) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetId = useId();
  const moreOn = !PHONE_IDS.includes(view);

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>("button[data-item]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        moreRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => {
      document.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };
  const cell = (on: boolean) => `fo-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-[var(--fo-rb)] text-[11px] font-bold leading-none transition-colors ${on ? "text-[#1E1E1E]" : "text-[#A9A99D] hover:text-[#F6F6F6]"}`;
  const pill = <motion.span layoutId="fo-tab-pill" className="absolute inset-0 rounded-[var(--fo-rb)] bg-[#FF5911]" transition={{ type: "spring", bounce: 0, duration: 0.45 }} />;

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open ? <motion.button key="scrim" type="button" tabIndex={-1} aria-label="Fechar" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[39] cursor-default bg-[rgb(20_20_18/.4)] backdrop-blur-[2px]" /> : null}
      </AnimatePresence>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="sheet"
            ref={sheetRef}
            id={sheetId}
            role="dialog"
            aria-modal="true"
            aria-label="Mais páginas"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="fixed inset-x-4 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[41] mx-auto max-w-[380px] origin-bottom-right rounded-[var(--fo-r)] bg-card p-2.5 shadow-[var(--fo-pop)]"
          >
            <div className="flex items-center justify-between px-2.5 py-1">
              <p className="text-[15px] font-black">Mais</p>
              <button type="button" onClick={close} aria-label="Fechar" className="fo-focus grid h-10 w-10 place-items-center rounded-[var(--fo-rb)] text-muted-foreground hover:bg-muted">
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            <ul className="grid gap-0.5">
              {PHONE_MORE.map((n) => {
                const on = n.id === view;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      data-item
                      aria-current={on ? "page" : undefined}
                      onClick={() => {
                        onGo(n.id);
                        close();
                      }}
                      className={`fo-focus-in flex h-12 w-full items-center gap-3 rounded-[var(--fo-rb)] px-3 text-left text-[15px] font-bold transition-colors ${on ? "bg-[var(--fo-or-soft)] text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                    >
                      <n.icon className={`h-5 w-5 flex-none ${on ? "text-[var(--fo-or-ink)]" : ""}`} strokeWidth={2} />
                      {n.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 pb-[env(safe-area-inset-bottom)]">
        <ul className="grid w-full max-w-[420px] grid-cols-5 gap-1 rounded-[var(--fo-r)] bg-[#1E1E1E] p-1.5 shadow-[0_18px_40px_-14px_rgb(20_20_18/.55)]">
          {PHONE_MAIN.map((n) => {
            const on = n.id === view;
            return (
              <li key={n.id}>
                <button type="button" aria-current={on ? "page" : undefined} onClick={() => onGo(n.id)} className={cell(on)}>
                  {on ? pill : null}
                  <span className="relative">
                    <n.icon className="h-5 w-5" strokeWidth={2} />
                    {n.id === "tarefas" && openCount ? <span className="absolute -right-3.5 -top-1.5 rounded-[4px] bg-[#FF5911] px-1 text-[9.5px] font-black leading-[14px] text-[#1E1E1E] shadow-[0_0_0_2px_#1E1E1E]">{openCount}</span> : null}
                  </span>
                  <span className="relative">{n.label}</span>
                </button>
              </li>
            );
          })}
          <li>
            <button ref={moreRef} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? sheetId : undefined} onClick={() => setOpen((o) => !o)} className={cell(moreOn)}>
              {moreOn ? pill : null}
              <Ellipsis className="relative h-5 w-5" strokeWidth={2} />
              <span className="relative">{moreOn ? NAV.find((n) => n.id === view)?.label : "Mais"}</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

/* ---------------------------------------------------------------- avisos */

const rel = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
export function ago(at: number, now = Date.now()) {
  const s = Math.max(0, (now - at) / 1000);
  if (s < 60) return "agora";
  if (s < 3600) return rel.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rel.format(-Math.floor(s / 3600), "hour");
  return rel.format(-Math.floor(s / 86400), "day");
}

export function Tray({ items, seen, meId, members, onRead, onOpen, onClose, bellRef }: { items: Activity[]; seen: number; meId: string | null; members: Member[]; onRead: () => void; onOpen: (a: Activity) => void; onClose: () => void; bellRef: RefObject<HTMLButtonElement | null> }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !bellRef.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [onClose, bellRef]);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label="Avisos"
      initial={{ opacity: 0, scale: 0.94, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.15 } }}
      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
      className="fixed inset-x-3 top-[76px] z-50 origin-top-right rounded-[var(--fo-r)] bg-card p-4 shadow-[var(--fo-pop)] sm:absolute sm:inset-x-auto sm:right-[-8px] sm:top-[calc(100%+12px)] sm:w-[380px]"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-[16px] font-black">Avisos</p>
        {items.some((a) => a.at > seen && a.by !== meId) ? (
          <button type="button" onClick={onRead} className="fo-focus rounded-[var(--fo-rt)] text-[13px] font-bold text-[var(--fo-or-ink)] hover:underline">
            Marcar como vistos
          </button>
        ) : null}
      </div>
      {items.length ? (
        <ul className="fo-scroll grid max-h-[min(60vh,440px)] gap-1 overflow-y-auto">
          {items.map((a, i) => {
            const p = members.find((m) => m.id === a.by);
            const unread = a.at > seen && a.by !== meId;
            return (
              <motion.li key={a.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 + Math.min(i, 10) * 0.03, duration: 0.3, ease: E_OUT }}>
                <button type="button" onClick={() => onOpen(a)} className={`fo-focus flex w-full items-start gap-3 rounded-[var(--fo-rb)] p-2.5 text-left text-[13.5px] leading-[1.4] text-muted-foreground transition-colors hover:bg-muted ${unread ? "bg-[var(--fo-or-soft)]" : ""}`}>
                  {p ? <Avatar name={p.name} tint={p.tint} size={34} /> : <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-[#1E1E1E] text-[#FF5911]"><Asterisk className="w-4" /></span>}
                  <span className="min-w-0">
                    <b className="font-bold text-foreground">{p ? (p.id === meId ? "Você" : p.name.split(" ")[0]) : "Alguém"}</b> {a.verb} <b className="font-bold text-foreground">{a.what}</b>
                    <span className="mt-0.5 block text-[12px] text-[var(--fo-faint)]">{ago(a.at)}</span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      ) : (
        <p className="py-4 text-center text-[13.5px] text-[var(--fo-faint)]">Quando a equipe criar, entregar ou agendar algo, aparece aqui.</p>
      )}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- cabeçalho */

const PLACEHOLDER: Partial<Record<View, string>> = {
  painel: "Buscar clientes e pessoas",
  tarefas: "Buscar tarefas",
  calendario: "Buscar na agenda",
  clientes: "Buscar clientes",
  equipe: "Buscar pessoas",
  ajuda: "Buscar na ajuda",
};

export function Header({
  view,
  query,
  onQuery,
  searchRef,
  theme,
  onTheme,
  unread,
  tray,
  onTray,
  bellRef,
  trayNode,
  me,
  viewerName,
  onProfile,
  sync,
  mode,
}: {
  view: View;
  query: string;
  onQuery: (q: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  theme: Theme;
  onTheme: () => void;
  unread: number;
  tray: boolean;
  onTray: () => void;
  bellRef: RefObject<HTMLButtonElement | null>;
  trayNode: ReactNode;
  me: Member | null;
  viewerName: string;
  onProfile: () => void;
  sync: SyncState;
  mode: "shared" | "local" | null;
}) {
  const dark = theme === "dark";
  const name = me?.name || viewerName || "Seu perfil";
  const live = mode === "shared" && sync === "ready";
  const status = mode === "local" ? "Só neste navegador" : sync === "offline" ? "Sem conexão" : sync === "ready" ? "Ao vivo" : "Conectando";
  return (
    <motion.header initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: E_OUT, delay: 0.08 }} className="relative z-30 flex items-center gap-2 rounded-[var(--fo-r)] bg-muted p-2.5 sm:gap-3 sm:px-4 sm:py-3">
      <span className="grid h-11 w-11 flex-none place-items-center rounded-[var(--fo-rb)] bg-[#1E1E1E] lg:hidden">
        <Asterisk className="w-6 text-[#FF5911]" />
        <span className="sr-only">Fôlego</span>
      </span>
      <form role="search" className="relative min-w-0 flex-1 sm:max-w-[400px]" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="fo-search" className="sr-only">
          Buscar
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground" aria-hidden="true" />
        <input
          ref={searchRef}
          id="fo-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              onQuery("");
              e.currentTarget.blur();
            }
          }}
          placeholder={PLACEHOLDER[view] ?? "Buscar"}
          className="h-11 w-full rounded-[var(--fo-rb)] border-0 bg-card pl-11 pr-4 text-[16px] text-foreground outline-none placeholder:text-[var(--fo-faint)] focus-visible:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fo-or)] sm:h-12 sm:pl-12 sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
      </form>
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        <span className={`hidden items-center gap-2 rounded-[var(--fo-rb)] px-3 py-2 text-[12.5px] font-bold md:inline-flex ${live ? "text-foreground" : "bg-[var(--fo-warn-bg)] text-[var(--fo-warn)]"}`} title={mode === "shared" ? "Dados compartilhados com a equipe pelo claude.ai" : "Dados guardados neste navegador"}>
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${live ? "bg-[#1F9D55]" : sync === "offline" ? "bg-[var(--fo-red)]" : "bg-[var(--fo-or)]"}`} style={live ? { animation: "fo-pulse 2.4s ease-in-out infinite" } : undefined} />
          {status}
        </span>
        <motion.button type="button" whileHover={{ y: -2 }} onClick={onTheme} aria-label={dark ? "Usar tema claro" : "Usar tema escuro"} className="fo-focus relative grid h-11 w-11 place-items-center overflow-hidden rounded-[var(--fo-rb)] bg-card sm:h-12 sm:w-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={theme} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.3, ease: E_OUT }}>
              {dark ? <Sun className="h-5 w-5" strokeWidth={2} /> : <Moon className="h-5 w-5" strokeWidth={2} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <div className="sm:relative">
          <motion.button ref={bellRef} type="button" whileHover={{ y: -2 }} onClick={onTray} aria-expanded={tray} aria-label={unread ? `Avisos, ${unread} novos` : "Avisos"} className="fo-focus relative grid h-11 w-11 place-items-center rounded-[var(--fo-rb)] bg-card sm:h-12 sm:w-12">
            <Bell className="h-5 w-5" strokeWidth={2} />
            <AnimatePresence>
              {unread ? (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} aria-hidden="true" className="absolute right-[7px] top-[7px] grid h-[18px] min-w-[18px] place-items-center rounded-[4px] bg-[#FF5911] px-1 text-[10.5px] font-black text-[#1E1E1E] shadow-[0_0_0_2px_var(--card)] sm:right-2 sm:top-2">
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.button>
          <AnimatePresence>{tray ? trayNode : null}</AnimatePresence>
        </div>
        <button type="button" onClick={onProfile} aria-label={`Perfil de ${name}`} className="fo-focus hidden items-center gap-3 rounded-[var(--fo-rb)] py-0.5 pl-0.5 pr-1.5 text-left sm:flex">
          <Avatar name={name} tint={me?.tint ?? "#FFC7AD"} size={44} />
          <span className="hidden xl:grid">
            <span className="max-w-[170px] truncate text-[15px] font-bold leading-tight">{name}</span>
            <span className="max-w-[170px] truncate text-[13px] text-muted-foreground">{me?.role || (me ? "Equipe Fôlego" : "Diga quem você é")}</span>
          </span>
        </button>
      </div>
    </motion.header>
  );
}
