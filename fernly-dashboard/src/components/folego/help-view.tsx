import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AtSign, ChevronDown, Copy, Keyboard, Mail, Search } from "lucide-react";
import { Card, CardTitle, ViewHead, cardV } from "./atoms";
import { Asterisk } from "./brand";
import { useApp } from "./context";

const FAQ: { q: string; a: string[]; tag: string }[] = [
  {
    tag: "Equipe",
    q: "Como coloco o resto da equipe aqui?",
    a: [
      "No claude.ai, abra este artefato e use Compartilhar. Convide cada pessoa da Fôlego com permissão para editar. Quem só visualiza vê tudo, mas não altera nada.",
      "Os dados ficam no banco do artefato: todo mundo com acesso vê as mesmas tarefas, clientes e agenda, atualizando ao vivo.",
    ],
  },
  {
    tag: "Equipe",
    q: "Como o painel sabe quem eu sou?",
    a: ["Em Equipe, toque em “Sou eu” no seu cartão (ou marque “Este sou eu” ao editar a pessoa). Assim suas tarefas aparecem em “Minhas”, o cronômetro registra as horas no seu nome e o sino destaca o que os outros fizeram."],
  },
  {
    tag: "Clientes",
    q: "Como funciona o Plano Fôlego de 12 meses?",
    a: [
      "Cadastre o cliente com o plano, a mensalidade e a data de início. O painel conta o mês do contrato, marca as revisões trimestrais (a cada 3 meses) e avisa quando a renovação está a 60 dias.",
      "A receita recorrente soma as mensalidades dos clientes ativos em plano. Projeto avulso não entra nessa conta.",
    ],
  },
  {
    tag: "Tarefas",
    q: "O que significa cada coluna do quadro?",
    a: ["A fazer: entrou na fila. Em produção: alguém está fazendo. Com o cliente: esperando aprovação ou retorno. Entregue: saiu. Arraste os cartões entre colunas ou use o menu do cartão; a ordem fica salva para todos."],
  },
  {
    tag: "Horas",
    q: "Como registro horas?",
    a: [
      "No Painel, escolha a tarefa ou o cliente no Cronômetro, dê play e pare quando terminar. O tempo vira um registro em Análises, ligado ao cliente.",
      "Em reunião, use “Iniciar reunião” no Próximo compromisso. Ao encerrar, a duração é registrada para o cliente do compromisso.",
    ],
  },
  {
    tag: "Análises",
    q: "Dá para levar os números para uma planilha?",
    a: ["Sim. Em Análises, “CSV de tarefas” e “CSV de horas” copiam tudo separado por ponto e vírgula. Cole direto no Google Planilhas ou no Excel."],
  },
  {
    tag: "Dados",
    q: "E se alguém apagar algo sem querer?",
    a: ["Em Ajustes › Dados, copie o backup de vez em quando e guarde num arquivo. Para restaurar, cole o texto no mesmo lugar e importe. Registros com o mesmo identificador são substituídos; o resto fica."],
  },
  {
    tag: "Dados",
    q: "Apareceu “Só neste navegador”. O que é?",
    a: ["O painel está rodando fora do claude.ai (por exemplo, no computador de quem desenvolve). Nesse modo os dados ficam no navegador. Para usar com a equipe, abra pelo link do artefato."],
  },
];

const KEYS: [string, string][] = [
  ["/", "Buscar"],
  ["N", "Nova tarefa"],
  ["C", "Novo cliente"],
  ["A", "Agendar"],
  ["T", "Alternar tema"],
  ["1 a 8", "Ir para cada página"],
  ["Esc", "Fechar janela ou limpar busca"],
];

const CHANNELS: { icon: typeof Mail; label: string; value: string }[] = [
  { icon: Mail, label: "E-mail", value: "oi@folego.digital" },
  { icon: AtSign, label: "Instagram", value: "@folego.digital" },
];

export function HelpView() {
  const app = useApp();
  const [local, setLocal] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const term = (local.trim() || app.q).toLowerCase();
  const list = FAQ.map((f, i) => ({ ...f, i })).filter((f) => !term || `${f.q} ${f.a.join(" ")} ${f.tag}`.toLowerCase().includes(term));

  const copy = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      app.say(`${v} copiado.`);
    } catch {
      app.say("O navegador não deixou copiar.");
    }
  };

  return (
    <>
      <ViewHead title="Ajuda" sub="Como usar o painel no dia a dia da agência. Dúvida rápida? Busque aqui." id="fo-h-ajuda" />
      <div className="fo-two">
        <Card label="Perguntas frequentes">
          <label htmlFor="fo-help-q" className="sr-only">
            Buscar na ajuda
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input id="fo-help-q" type="search" className="fo-input !pl-10" placeholder="Ex.: horas, plano, backup" value={local} onChange={(e) => setLocal(e.target.value)} />
          </div>
          {list.length ? (
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {list.map((f) => {
                const on = open === f.i || !!term;
                return (
                  <li key={f.i}>
                    <h3>
                      <button type="button" aria-expanded={on} aria-controls={`fo-faq-${f.i}`} onClick={() => setOpen(open === f.i ? null : f.i)} className="fo-focus-in flex w-full items-center gap-3 rounded-[var(--fo-rt)] py-3.5 text-left">
                        <span className="fo-label w-[72px] flex-none !text-[10px] text-[var(--fo-or-ink)]">{f.tag}</span>
                        <span className="min-w-0 flex-1 text-[15.5px] font-bold">{f.q}</span>
                        <ChevronDown className={`h-5 w-5 flex-none text-muted-foreground transition-transform duration-300 ${on ? "rotate-180" : ""}`} aria-hidden="true" />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {on ? (
                        <motion.div id={`fo-faq-${f.i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                          <div className="grid gap-2 pb-4 text-[14.5px] leading-[1.55] text-muted-foreground sm:pl-[84px]">
                            {f.a.map((p, k) => (
                              <p key={k}>{p}</p>
                            ))}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-5 text-[14px] text-[var(--fo-faint)]">Nada encontrado para “{term}”. Tente outra palavra.</p>
          )}
        </Card>

        <div className="grid content-start gap-3 md:gap-4">
          <motion.section variants={cardV} aria-labelledby="fo-help-keys" className="rounded-[var(--fo-r)] bg-card p-[18px] shadow-[var(--fo-shadow)] sm:p-5">
            <CardTitle id="fo-help-keys">
              <span className="flex items-center gap-2">
                <Keyboard className="h-5 w-5" /> Atalhos
              </span>
            </CardTitle>
            <dl className="mt-3 grid gap-2">
              {KEYS.map(([k, l]) => (
                <div key={k} className="flex items-center justify-between gap-3 text-[14px]">
                  <dt className="text-muted-foreground">{l}</dt>
                  <dd>
                    <kbd className="inline-block min-w-[30px] rounded-[var(--fo-rt)] bg-muted px-2 py-1 text-center text-[12.5px] font-black shadow-[inset_0_-2px_0_var(--border),inset_0_0_0_1px_var(--border)]">{k}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </motion.section>

          <motion.section variants={cardV} aria-labelledby="fo-help-ch" className="fo-deep rounded-[var(--fo-r)] p-[18px] sm:p-5">
            <Asterisk className="fo-respiro pointer-events-none absolute -bottom-12 -right-10 -z-10 w-[170px] text-[#FF5911]" />
            <p className="fo-label text-[#FF5911]">Canais da Fôlego</p>
            <h2 id="fo-help-ch" className="fo-display mt-2 text-[22px]">
              Isso é fôlego.
            </h2>
            <p className="mt-2 max-w-[30ch] text-[13.5px] text-[#C9C9BD]">Para mandar a clientes e parceiros. Toque para copiar.</p>
            <ul className="mt-4 grid gap-2">
              {CHANNELS.map((c) => (
                <li key={c.value}>
                  <button type="button" onClick={() => copy(c.value)} className="fo-focus flex h-12 w-full items-center gap-3 rounded-[var(--fo-rb)] bg-[rgb(255_255_255/.08)] px-3 text-left hover:bg-[rgb(255_255_255/.14)]">
                    <c.icon className="h-[18px] w-[18px] flex-none text-[#FF5911]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#A9A99D]">{c.label}</span>
                      <span className="block truncate text-[14.5px] font-bold">{c.value}</span>
                    </span>
                    <Copy className="h-4 w-4 flex-none text-[#A9A99D]" />
                  </button>
                </li>
              ))}
            </ul>
          </motion.section>
        </div>
      </div>
    </>
  );
}
