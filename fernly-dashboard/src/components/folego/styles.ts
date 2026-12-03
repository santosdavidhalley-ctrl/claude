/* Identidade Fôlego: Laranja Fôlego #FF5911, Preto #1E1E1E, Branco Gelo
   #F6F6F6, Cinza Areia #E5E5DA. Climate Crisis nos títulos, Lato no texto,
   rótulos em Lato 700 caixa-alta espaçada. Cantos firmes, como carimbo. */

export const STYLE = `
.fo-root{
  --fo-or:#FF5911;--fo-or-ink:#B23700;--fo-or-soft:#FFE7DC;--fo-or-hover:#FF7433;
  --fo-ink:#1E1E1E;--fo-gelo:#F6F6F6;--fo-areia:#E5E5DA;
  --background:#E5E5DA;--muted:#F6F6F6;--card:#FCFCFA;--card-foreground:#1E1E1E;--foreground:#1E1E1E;
  --muted-foreground:#56564F;--border:#E0E0D6;--ring:#FF5911;
  --fo-faint:#6B6B63;--fo-hatch:#9C9C90;--fo-deep:#1E1E1E;--fo-on-deep:#F6F6F6;--fo-strong:#1E1E1E;
  --fo-line:#1E1E1E;--fo-mark-bg:#FFD3BF;--fo-warn:#B23700;--fo-warn-bg:#FFE7DC;--fo-red:#C42B12;
  --fo-shadow:0 1px 2px rgb(30 30 30/.05),0 10px 24px -16px rgb(30 30 30/.22);
  --fo-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(30 30 30/.38);
  --fo-r:10px;--fo-rb:6px;--fo-rt:4px;
  font-family:"Lato",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fo-root.fo-dark{
  --background:#0F0F0E;--muted:#181817;--card:#222220;--card-foreground:#F0F0E8;--foreground:#F0F0E8;
  --muted-foreground:#A9A99D;--border:#33332E;--fo-faint:#8F8F85;--fo-hatch:#5E5E56;
  --fo-or-ink:#FF8A57;--fo-or-soft:rgb(255 89 17/.15);--fo-deep:#0A0A09;--fo-strong:#F0F0E8;
  --fo-line:#F0F0E8;--fo-mark-bg:rgb(255 89 17/.4);--fo-warn:#FF8A57;--fo-warn-bg:rgb(255 89 17/.14);--fo-red:#FF7A66;
  --fo-shadow:0 1px 2px rgb(0 0 0/.35),0 14px 30px -18px rgb(0 0 0/.8);
  --fo-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.85);color-scheme:dark;
}
.fo-root *,.fo-root *::before,.fo-root *::after{box-sizing:border-box}
.fo-display{font-family:"Climate Crisis","Lato",sans-serif;font-weight:400;letter-spacing:-.01em;line-height:.98}
.fo-label{font-weight:700;text-transform:uppercase;letter-spacing:.1em;font-size:11.5px}
.fo-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fo-or)}
.fo-focus-in:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--fo-or)}
.fo-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--fo-hatch) 55%,transparent) transparent}
.fo-noscroll{scrollbar-width:none}.fo-noscroll::-webkit-scrollbar{display:none}
.fo-btn{font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:13px;border-radius:var(--fo-rb)}
.fo-primary{color:#1E1E1E;background:var(--fo-or)}
.fo-primary:hover{background:var(--fo-or-hover)}
.fo-black{color:var(--fo-gelo);background:#1E1E1E}
.fo-black:hover{color:#1E1E1E;background:var(--fo-or)}
.fo-dark .fo-black{color:#1E1E1E;background:var(--fo-gelo)}
.fo-dark .fo-black:hover{background:var(--fo-or)}
.fo-ghost{color:var(--foreground);background:transparent;box-shadow:inset 0 0 0 2px var(--fo-line)}
.fo-ghost:hover{background:var(--fo-or-soft)}
.fo-chip{box-shadow:inset 0 0 0 1.5px var(--fo-line);border-radius:var(--fo-rb)}.fo-chip:hover{background:var(--fo-or-soft)}
.fo-danger{color:#fff;background:#C42B12}.fo-danger:hover{background:#A3220D}
.fo-hero{position:relative;overflow:hidden;isolation:isolate;color:#1E1E1E;background:var(--fo-or)}
.fo-deep{position:relative;isolation:isolate;overflow:hidden;color:var(--fo-on-deep);background:var(--fo-deep)}
.fo-hatch{background:repeating-linear-gradient(-45deg,var(--fo-hatch) 0 2.4px,transparent 2.4px 8px);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fo-hatch) 35%,transparent)}
.fo-sw-hatch{background:repeating-linear-gradient(-45deg,var(--fo-hatch) 0 2px,transparent 2px 5px);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fo-hatch) 40%,transparent)}
.fo-stem::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:10px;transform:translateX(-50%);background:var(--fo-hatch)}
@keyframes fo-spin{to{transform:rotate(360deg)}}
.fo-respiro{animation:fo-spin 48s linear infinite}
@keyframes fo-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.fo-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"s1 s2" "s3 s4" "an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fo-side{display:contents}
@media (min-width:768px){.fo-grid{gap:16px;grid-template-areas:"s1 s2" "s3 s4" "an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fo-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
    "s1 s1 s1 s2 s2 s2 s3 s3 s3 s4 s4 s4" "an an an an an an re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fo-grid{flex:1}
  .fo-side{display:flex;flex-direction:column;gap:16px;grid-area:sd;min-width:0}
  .fo-side>.fo-grow{flex:1}
}
.fo-kanban{display:grid;gap:14px;grid-template-columns:repeat(4,84%);align-items:start;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}
.fo-kanban>*{scroll-snap-align:start}
@media (min-width:768px){.fo-kanban{gap:16px;grid-template-columns:repeat(4,minmax(214px,1fr))}}
.fo-cal{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);grid-template-areas:"month" "agenda" "next"}
@media (min-width:768px){.fo-cal{gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"month month" "agenda next"}}
@media (min-width:1280px){.fo-cal{grid-template-columns:minmax(0,2fr) minmax(300px,1fr);grid-template-rows:auto 1fr;grid-template-areas:"month agenda" "month next";flex:1}}
.fo-cards{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))}
@media (min-width:768px){.fo-cards{gap:16px}}
.fo-kpis{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
@media (min-width:1100px){.fo-kpis{gap:16px;grid-template-columns:repeat(4,minmax(0,1fr))}}
.fo-two{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:1100px){.fo-two{gap:16px;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}}
.fo-set{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
@media (min-width:768px){.fo-set{gap:16px;grid-template-columns:220px minmax(0,1fr)}}
@media (min-width:1280px){.fo-set{grid-template-columns:250px minmax(0,1fr);max-width:1100px}}
.fo-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(20,minmax(0,1fr));gap:3px}
.fo-tag{border-radius:var(--fo-rt);font-weight:700;font-size:11px;letter-spacing:.04em;padding:3px 7px;line-height:1.2;white-space:nowrap}
.fo-tag-site{color:var(--fo-or-ink);background:var(--fo-or-soft)}
.fo-tag-sistema{color:#F6F6F6;background:#1E1E1E}
.fo-dark .fo-tag-sistema{color:#1E1E1E;background:#E5E5DA}
.fo-tag-agenda{color:#1E1E1E;background:#E5E5DA}
.fo-dark .fo-tag-agenda{color:#F0F0E8;background:#3A3A34}
.fo-tag-landing{color:#1E1E1E;background:#FF5911}
.fo-tag-conteudo{color:var(--foreground);box-shadow:inset 0 0 0 1.5px currentColor}
.fo-tag-relatorio{color:#F6F6F6;background:#56564F}
.fo-dark .fo-tag-relatorio{color:#1E1E1E;background:#A9A99D}
.fo-st-todo{background:repeating-linear-gradient(-45deg,var(--fo-hatch) 0 2px,transparent 2px 4px);box-shadow:inset 0 0 0 1.5px var(--fo-hatch)}
.fo-st-doing{background:var(--fo-or)}
.fo-st-approval{box-shadow:inset 0 0 0 2.5px var(--fo-strong)}
.fo-st-done{background:var(--fo-strong)}
.fo-k-reuniao{--c:var(--fo-or-ink)}.fo-k-entrega{--c:var(--fo-strong)}.fo-k-captacao{--c:#8A5A00}.fo-k-publicacao{--c:#C2410C}.fo-k-revisao{--c:#56564F}
.fo-dark .fo-k-captacao{--c:#E3B04B}.fo-dark .fo-k-publicacao{--c:#FFA77A}.fo-dark .fo-k-revisao{--c:#B9B9AD}
.fo-evt{color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent)}
.fo-agenda{box-shadow:inset 4px 0 0 var(--c)}
.fo-root mark{background:var(--fo-mark-bg);color:inherit;border-radius:2px}
.fo-root input[type=date]::-webkit-calendar-picker-indicator,.fo-root input[type=time]::-webkit-calendar-picker-indicator{opacity:.6;cursor:pointer}
.fo-input{height:46px;width:100%;border-radius:var(--fo-rb);border:1.5px solid var(--border);background:var(--muted);padding:0 13px;font-size:16px;color:var(--foreground);outline:none;transition:border-color .2s,box-shadow .2s}
.fo-input:focus-visible{border-color:var(--fo-or);box-shadow:0 0 0 3px color-mix(in srgb,var(--fo-or) 22%,transparent)}
.fo-input[aria-invalid=true]{border-color:var(--fo-red)}
textarea.fo-input{height:auto;padding:11px 13px;line-height:1.5;resize:vertical}
.fo-flabel{display:grid;min-width:0;gap:6px;font-size:13px;font-weight:700;color:var(--muted-foreground)}
@media (prefers-reduced-motion:reduce){.fo-root *,.fo-root *::before,.fo-root *::after{transition-duration:.01ms!important;animation:none!important}}
`;
