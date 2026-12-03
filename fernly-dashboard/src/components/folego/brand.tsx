import type { CSSProperties } from "react";
import principal from "@/assets/folego/principal-cor.svg?raw";
import simbolo from "@/assets/folego/simbolo-cor.svg?raw";
import submarca from "@/assets/folego/submarca-cor.svg?raw";

/* Logos oficiais da Fôlego, gerados pelos scripts do artefato da marca
   ("A construção da nossa marca", BS.logo('folego', variante, 'cor')).
   O preto vira currentColor para o mesmo desenho servir no claro e no escuro;
   o laranja do asterisco fica fixo. */

const ink = (svg: string, keepTitle = false) => {
  let s = svg.replace(/#1E1E1E/gi, "currentColor").replace("<svg ", '<svg width="100%" height="100%" ');
  if (!keepTitle) s = s.replace(/ role="img"><title>[^<]*<\/title>/, ' aria-hidden="true">');
  return s;
};

const WORD = ink(principal);
const MARK = simbolo.replace(/#FF5911/gi, "currentColor").replace("<svg ", '<svg width="100%" height="100%" ').replace(/ role="img"><title>[^<]*<\/title>/, ' aria-hidden="true">');
const SUB = ink(submarca);

/** Nome com o asterisco no lugar do último O. Proporção 5,8 : 1. */
export function Wordmark({ className = "", label = "Fôlego" }: { className?: string; label?: string }) {
  return <span role="img" aria-label={label} className={`block aspect-[579.75/100.2] ${className}`} dangerouslySetInnerHTML={{ __html: WORD }} />;
}

/** O asterisco de oito braços desenhado à mão. Herda a cor do texto. */
export function Asterisk({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" style={style} className={`block aspect-[89.8/98] ${className}`} dangerouslySetInnerHTML={{ __html: MARK }} />;
}

/** Submarca: o F em bloco laranja com o asterisco. */
export function Submark({ className = "", label = "Fôlego" }: { className?: string; label?: string }) {
  return <span role="img" aria-label={label} className={`block aspect-[111.52/106] ${className}`} dangerouslySetInnerHTML={{ __html: SUB }} />;
}
