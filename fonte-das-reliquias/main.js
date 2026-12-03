/* ==========================================================================
   Fonte das Relíquias: comportamento do site
   - lê o config.js (produtos, preços, WhatsApp)
   - vitrine (tamanhos, busca, pílula da navegação, parallax)
   - acervo (corredor 3D guiado pelo scroll, com versão estática)
   - disponíveis (catálogo + filtros), como pedir, dúvidas, pedido
   O provador fica em provador.js e usa as funções expostas em window.FR.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var LOJA = C.loja || {};
  var WA = C.whatsapp || {};
  var D = C.destaque || {};
  var TEL = String(WA.telefone || "").replace(/\D/g, "");
  var IG = "https://www.instagram.com/" + (LOJA.instagram || "fontedasreliquiass") + "/";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var mq = function (q) { return window.matchMedia(q); };
  var reducedMQ = mq("(prefers-reduced-motion: reduce)");
  var fineMQ = mq("(hover: hover) and (pointer: fine)");

  document.documentElement.classList.add("js");

  /* ---------- utilidades ---------------------------------------------- */
  var BRL = (function () {
    try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }); }
    catch (e) { return null; }
  })();
  function money(v) {
    if (typeof v !== "number" || !isFinite(v) || v <= 0) return "Consulte";
    return BRL ? BRL.format(v) : "R$ " + v.toFixed(2).replace(".", ",");
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }

  var toastEl = $("[data-toast]");
  var toastTimer = 0;
  function toast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, ms || 4200);
  }

  /* Copia de forma síncrona (funciona dentro do clique, antes do WhatsApp abrir) */
  function copyText(text) {
    var ok = false;
    var prev = document.activeElement;
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand("copy");
      ta.remove();
    } catch (e) { ok = false; }
    if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) {} }
    if (!ok && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
      ok = true;
    }
    return ok;
  }

  /* WhatsApp: com número, a mensagem já vai escrita. Sem número, usa o link
     da bio e copia a mensagem para o visitante colar. */
  function waURL(msg) {
    if (TEL) return "https://wa.me/" + TEL + (msg ? "?text=" + encodeURIComponent(msg) : "");
    return WA.link || IG;
  }
  var COPIED = "Mensagem copiada. É só colar na conversa do WhatsApp.";
  function prepareWA(msg) {
    if (!TEL && msg) { if (copyText(msg)) toast(COPIED); }
    return waURL(msg);
  }
  function openWA(msg) {
    var url = prepareWA(msg);
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url;
    return url;
  }

  /* Seletor de tamanho (radiogroup com setas do teclado) */
  function sizes(el, list, initial, onChange) {
    if (!el) return { get: function () { return initial; }, set: function () {} };
    list = (list && list.length) ? list : ["P", "M", "G", "GG", "XGG"];
    el.innerHTML = "";
    var cur = list.indexOf(initial) >= 0 ? initial : list[Math.min(1, list.length - 1)];
    var btns = list.map(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "size-chip";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", "Tamanho " + s);
      b.dataset.size = s;
      b.textContent = s;
      el.appendChild(b);
      return b;
    });
    function set(s, focus) {
      cur = s;
      btns.forEach(function (b) {
        var on = b.dataset.size === s;
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      if (onChange) onChange(s);
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest(".size-chip");
      if (b) set(b.dataset.size);
    });
    el.addEventListener("keydown", function (e) {
      var k = e.key, i = list.indexOf(cur);
      if (k === "ArrowRight" || k === "ArrowDown") i = (i + 1) % list.length;
      else if (k === "ArrowLeft" || k === "ArrowUp") i = (i - 1 + list.length) % list.length;
      else if (k === "Home") i = 0;
      else if (k === "End") i = list.length - 1;
      else return;
      e.preventDefault();
      e.stopPropagation();
      set(list[i], true);
    });
    set(cur);
    return { get: function () { return cur; }, set: set };
  }

  /* Pílula deslizante (navegação, filtros, abas do provador) */
  function slidePill(ind, el) {
    if (!ind || !el) return;
    ind.style.setProperty("--x", el.offsetLeft + "px");
    ind.style.setProperty("--w", el.offsetWidth + "px");
  }

  /* Um único agendador de scroll (um rAF por quadro) */
  var scrollFns = [];
  var scrollQueued = false;
  function onScrollFrame(fn) { scrollFns.push(fn); }
  function runScroll() {
    scrollQueued = false;
    for (var i = 0; i < scrollFns.length; i++) scrollFns[i]();
  }
  function queueScroll() {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(runScroll); }
  }
  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll);

  /* Pausa tudo quando a aba não está visível */
  document.addEventListener("visibilitychange", function () {
    document.body.classList.toggle("paused", document.hidden);
  });

  /* API compartilhada com o provador */
  var orders = {};
  window.FR = {
    config: C, money: money, sizes: sizes, slidePill: slidePill, toast: toast,
    copyText: copyText, waURL: waURL, prepareWA: prepareWA, openWA: openWA,
    orders: orders, reducedMQ: reducedMQ, fineMQ: fineMQ, clamp: clamp, smooth: smooth
  };

  /* ---------- textos vindos do config --------------------------------- */
  function fillDestaque() {
    var map = {
      nome: D.nome, linha2: D.linha2, descricao: D.descricao, preco: money(D.preco)
    };
    $$("[data-destaque]").forEach(function (el) {
      var v = map[el.dataset.destaque];
      if (v) el.textContent = v;
    });
    var aviso = $("[data-aviso-imagens]");
    if (aviso) aviso.textContent = C.avisoImagens || "";
    var dev = $("[data-dev]");
    if (dev) dev.textContent = C.desenvolvedor ? "Site por " + C.desenvolvedor + "." : "";
  }

  /* ---------- pedidos pelo WhatsApp ----------------------------------- */
  var heroSize;
  var CAT = (C.catalogo || []);
  function findItem(id) {
    for (var i = 0; i < CAT.length; i++) if (CAT[i].id === id) return CAT[i];
    return null;
  }
  orders.hero = function () {
    var nome = [D.nome, D.linha2].filter(Boolean).join(" ");
    return "Olá! Quero a camisa " + nome + ", tamanho " + (heroSize ? heroSize.get() : "M") + ". Vi no site da Fonte das Relíquias.";
  };
  function orderMsg(key) {
    if (key.indexOf("cat:") === 0) {
      var it = findItem(key.slice(4));
      if (it) return "Olá! Vocês têm a camisa " + it.nome + " (" + it.detalhe.toLowerCase() + ")? Vi nos disponíveis do site.";
      return "Olá! Vim pelo site da Fonte das Relíquias.";
    }
    var fn = orders[key];
    return fn ? fn() : "Olá! Vim pelo site da Fonte das Relíquias.";
  }

  function wireWhatsApp() {
    $$("a[data-wa], a[data-pedir]").forEach(function (a) {
      a.href = waURL(a.dataset.wa || "Olá! Vim pelo site da Fonte das Relíquias.");
      a.target = "_blank";
      a.rel = "noopener";
    });
    /* No clique, a mensagem é montada com a escolha atual (tamanho, cor) */
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-wa], a[data-pedir]");
      if (!a) return;
      var msg = a.dataset.pedir ? orderMsg(a.dataset.pedir) : a.dataset.wa;
      a.href = prepareWA(msg);
    });
  }

  /* ---------- 1. vitrine --------------------------------------------- */
  function initVitrine() {
    heroSize = sizes($('[data-sizes="hero"]'), D.tamanhos, "M");

    /* pílula: fica em "Vitrine" e acompanha o mouse ou o foco */
    var nav = $("[data-pillnav]");
    if (nav) {
      var ind = $(".pillnav__ind", nav);
      var links = $$("a", nav);
      var home = links[0];
      var on = home;
      var put = function (el) {
        on = el;
        links.forEach(function (l) { l.classList.toggle("is-active", l === el); });
        slidePill(ind, el);
      };
      links.forEach(function (l) {
        l.addEventListener("mouseenter", function () { put(l); });
        l.addEventListener("focus", function () { put(l); });
      });
      nav.addEventListener("mouseleave", function () { put(home); });
      nav.addEventListener("focusout", function (e) { if (!nav.contains(e.relatedTarget)) put(home); });
      var measure = function () { slidePill(ind, on); };
      measure();
      window.addEventListener("resize", measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    }

    /* busca: se a camisa está nos disponíveis, mostra; se não, leva ao pedido */
    var form = $("[data-search]");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = $("input", form);
        var q = input.value.trim();
        if (!q) { input.focus(); return; }
        var nq = norm(q), hit = null;
        var words = nq.split(" ").filter(function (w) { return w.length > 1; });
        CAT.forEach(function (it) {
          if (hit) return;
          var hay = norm(it.nome + " " + it.detalhe + " " + (it.categorias || []).join(" "));
          if (words.length && words.every(function (w) { return hay.indexOf(w) >= 0; })) hit = it;
        });
        if (hit) { showProduct(hit.id); return; }
        var f = $("#f-camisa");
        if (f) f.value = q;
        var st = $("[data-pedido-status]");
        if (st) st.textContent = "Essa não está nos disponíveis agora. Mande o pedido que a loja verifica.";
        var ped = $("#pedido");
        if (ped) ped.scrollIntoView({ behavior: reducedMQ.matches ? "auto" : "smooth", block: "start" });
      });
    }

    /* trilho: leva até a camisa no catálogo */
    $$(".hero-rail a[data-goto]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (!findItem(a.dataset.goto)) return;
        e.preventDefault();
        showProduct(a.dataset.goto);
      });
    });

    /* parallax leve com o mouse */
    var panel = $("[data-panel]");
    var model = $(".hero-model");
    var blur = $(".panel__blur");
    if (panel && model && fineMQ.matches) {
      var tx = 0, ty = 0, raf = 0;
      var apply = function () {
        raf = 0;
        if (reducedMQ.matches) return;
        model.style.setProperty("--px", (tx * 8).toFixed(1) + "px");
        model.style.setProperty("--py", (ty * 5).toFixed(1) + "px");
        if (blur) {
          blur.style.setProperty("--px", (tx * -18).toFixed(1) + "px");
          blur.style.setProperty("--py", (ty * -8).toFixed(1) + "px");
        }
      };
      panel.addEventListener("pointermove", function (e) {
        var r = panel.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      panel.addEventListener("pointerleave", function () {
        tx = ty = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    }
  }

  /* ---------- 2. acervo: corredor 3D -------------------------------- */
  function initAcervo() {
    var sec = $("[data-acervo]");
    if (!sec) return;
    var world = $("[data-world]", sec);
    var frames = $$(".frame", sec);
    var endwall = $(".acervo__endwall", sec);
    var hud = $(".acervo__hud", sec);
    var yearEl = $("[data-year]", sec);
    var bar = $(".acervo__progress", sec);
    var bands = $$(".band", sec).map(function (el) {
      return {
        el: el, a: parseFloat(el.dataset.a), b: parseFloat(el.dataset.b),
        intro: el.classList.contains("band--intro"), end: el.classList.contains("band--end"),
        last: -1
      };
    });

    /* onde cada moldura fica no corredor (0 a 1) e o ano dela */
    var P = [0.12, 0.27, 0.35, 0.43, 0.52, 0.64, 0.71, 0.78, 0.86];
    var YEARS = [null, 1999, 2000, 2005, 2006, 2025, 2025, 2025, 2026];
    var L = 9000;                 // profundidade total do corredor, em px
    var P_END = 1 + 420 / L;      // o selo da parede do fundo
    var X = 340;
    var F = 0.045;                // duração das transições de texto (fração do scroll)

    /* quando não animar: movimento reduzido, telas pequenas, tablet em pé,
       telas muito baixas e economia de dados. Os gates continuam vivos. */
    var gates = [
      reducedMQ,
      mq("(max-width: 900px)"),
      mq("(orientation: portrait) and (max-width: 1100px)"),
      mq("(max-height: 520px)")
    ];
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var isStatic = false;
    var cur = 0, target = 0, last = -1, lastYear = null, running = false, near = false;

    function layoutFrames() {
      X = clamp(window.innerWidth * 0.33, 300, 600);
      frames.forEach(function (f, i) {
        var side = i % 2 === 0 ? -1 : 1;
        f.style.transformOrigin = "0 0";
        f.style.transform =
          "translate3d(" + (side * X).toFixed(1) + "px,0px," + (-P[i] * L).toFixed(0) + "px) rotateY(" + (-side * 18) + "deg) translate(-50%,-50%)";
      });
      if (endwall) endwall.style.transform = "translate3d(0px,-30px," + (-P_END * L).toFixed(0) + "px)";
    }
    function clearInline() {
      [world, endwall, hud].concat(frames).forEach(function (el) { if (el) el.removeAttribute("style"); });
      bands.forEach(function (b) { b.el.removeAttribute("style"); b.last = -1; });
      if (bar) bar.removeAttribute("style");
    }
    function yearAt(p) {
      var pts = [];
      for (var i = 0; i < P.length; i++) if (YEARS[i]) pts.push([P[i], YEARS[i]]);
      if (p <= pts[0][0]) return pts[0][1];
      for (var j = 1; j < pts.length; j++) {
        if (p <= pts[j][0]) {
          var t = (p - pts[j - 1][0]) / (pts[j][0] - pts[j - 1][0]);
          return Math.round(pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t);
        }
      }
      return pts[pts.length - 1][1];
    }
    function progress() {
      var r = sec.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
    }
    function render(p) {
      world.style.transform = "translate3d(0,0," + (p * L).toFixed(1) + "px)";
      frames.forEach(function (f, i) {
        var d = (p - P[i]) * L;
        var o = clamp((d + 5200) / 2600, 0, 1) * (1 - clamp((d - 60) / 300, 0, 1));
        f.style.opacity = o.toFixed(3);
        f.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (endwall) {
        var de = (p - P_END) * L;
        endwall.style.opacity = (0.25 + 0.75 * smooth((de + 7000) / 6000)).toFixed(3);
      }
      bands.forEach(function (b) {
        var vin = b.intro ? 1 : smooth((p - b.a) / F);
        var vout = b.end ? 1 : smooth((b.b - p) / F);
        var vis = vin * vout;
        if (Math.abs(vis - b.last) < 0.002) return;
        b.last = vis;
        var k = b.intro ? 1 : smooth((p - b.a) / (F * 1.6));
        b.el.style.opacity = vis.toFixed(3);
        b.el.style.visibility = vis < 0.01 ? "hidden" : "visible";
        b.el.style.setProperty("--k", k.toFixed(3));
        b.el.style.setProperty("--ty", ((1 - vout) * -24).toFixed(1) + "px");
      });
      if (hud) hud.style.opacity = (smooth((p - 0.13) / 0.05) * smooth((0.9 - p) / 0.04)).toFixed(3);
      var y = yearAt(p);
      if (yearEl && y !== lastYear) { yearEl.textContent = y; lastYear = y; }
      if (bar) bar.style.setProperty("--p", p.toFixed(4));
    }
    function tick() {
      if (isStatic) { running = false; return; }
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      if (Math.abs(cur - last) > 0.00005) { render(cur); last = cur; }
      if (cur !== target && !document.hidden) requestAnimationFrame(tick);
      else running = false;
    }
    function kick() {
      if (isStatic || !near) return;
      target = progress();
      if (!running) { running = true; requestAnimationFrame(tick); }
    }
    function evaluate() {
      var s = saveData || gates.some(function (g) { return g.matches; });
      if (s === isStatic && last !== -1) return;
      isStatic = s;
      sec.classList.toggle("is-static", s);
      if (s) { clearInline(); }
      else { layoutFrames(); last = -1; cur = target = progress(); render(cur); last = cur; }
    }
    gates.forEach(function (g) {
      if (g.addEventListener) g.addEventListener("change", evaluate);
      else if (g.addListener) g.addListener(evaluate);
    });
    window.addEventListener("resize", function () { if (!isStatic) { layoutFrames(); last = -1; kick(); } });

    /* imagens do corredor: carregam antes de a seção chegar */
    var eager = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          near = e.isIntersecting;
          if (near && !eager) { eager = true; $$("img", sec).forEach(function (im) { im.loading = "eager"; }); }
          if (near) kick();
        });
      }, { rootMargin: "100% 0px" }).observe(sec);
    } else { near = true; }
    onScrollFrame(kick);
    evaluate();
  }

  /* ---------- 4. disponíveis ----------------------------------------- */
  var catalogEl, filterSet;
  function renderCatalog() {
    catalogEl = $("[data-catalog]");
    if (!catalogEl) return;
    var html = CAT.map(function (it, i) {
      var cats = (it.categorias || []).join(" ");
      return '<li class="product" id="p-' + it.id + '" data-cats="' + cats + '" style="--i:' + i + '">' +
        '<div class="product__pic">' +
          '<img src="assets/acervo/' + it.id + '.webp" alt="Camisa ' + it.nome + ', ' + it.detalhe.toLowerCase() + '" width="640" height="800" loading="lazy" decoding="async">' +
          '<a class="product__ask" href="#pedido" data-pedir="cat:' + it.id + '"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg>Pedir no WhatsApp</a>' +
        '</div>' +
        '<div class="product__meta"><h3 class="product__name">' + it.nome + '</h3><p class="product__price">' + money(it.preco) + '</p></div>' +
        '<p class="product__det">' + it.detalhe + '</p>' +
      '</li>';
    }).join("");
    catalogEl.innerHTML = html;

    if (!reducedMQ.matches && "IntersectionObserver" in window) {
      catalogEl.classList.add("reveal");
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        catalogEl.classList.add("in");
        setTimeout(function () { catalogEl.classList.add("done"); }, 1400);
      }, { threshold: 0.12 });
      io.observe(catalogEl);
    }
  }

  function initFilters() {
    var box = $("[data-filters]");
    if (!box || !catalogEl) return;
    var ind = $(".filters__ind", box);
    var btns = $$("button", box);
    var current = btns[0];
    function apply(btn, animate) {
      current = btn;
      var f = btn.dataset.f;
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      slidePill(ind, btn);
      var shown = [];
      $$(".product", catalogEl).forEach(function (p) {
        var ok = f === "todas" || (" " + p.dataset.cats + " ").indexOf(" " + f + " ") >= 0;
        p.classList.toggle("is-hidden", !ok);
        if (ok) shown.push(p);
      });
      if (animate && !reducedMQ.matches && shown[0] && shown[0].animate) {
        shown.forEach(function (p, i) {
          p.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
            { duration: 420, delay: i * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
        });
      }
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { apply(b, true); }); });
    filterSet = function (f) { var b = btns.filter(function (x) { return x.dataset.f === f; })[0]; if (b && b !== current) apply(b, false); };
    var measure = function () { slidePill(ind, current); };
    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  function showProduct(id) {
    var el = document.getElementById("p-" + id);
    if (!el) return;
    if (el.classList.contains("is-hidden") && filterSet) filterSet("todas");
    if (catalogEl) catalogEl.classList.add("in", "done");
    el.scrollIntoView({ behavior: reducedMQ.matches ? "auto" : "smooth", block: "center" });
    el.classList.remove("is-flash");
    void el.offsetWidth;
    el.classList.add("is-flash");
    var ask = $(".product__ask", el);
    setTimeout(function () { if (ask) ask.focus({ preventScroll: true }); }, reducedMQ.matches ? 0 : 900);
  }

  /* ---------- 5. como pedir: a linha se desenha com o scroll --------- */
  function initSteps() {
    var track = $("[data-steps]");
    if (!track) return;
    var path = $(".steps__line path", track);
    var steps = $$(".step", track);
    var lastD = -1;
    function update() {
      var r = track.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = reducedMQ.matches ? 1 : clamp((vh * 0.88 - r.top) / (vh * 0.5), 0, 1);
      if (Math.abs(p - lastD) < 0.002) return;
      lastD = p;
      if (path) path.style.setProperty("--draw", (1 - p).toFixed(3));
      steps.forEach(function (s, i) { s.classList.toggle("is-lit", p >= (i + 0.35) / steps.length); });
    }
    onScrollFrame(update);
    update();
  }

  /* ---------- 7. dúvidas: abre com um movimento curto ---------------- */
  function initFaq() {
    $$(".qa").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open || reducedMQ.matches) return;
        var a = $(".qa__a", d);
        if (a && a.animate) a.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
    });
  }

  /* ---------- 8. pedido --------------------------------------------- */
  function initPedido() {
    var form = $("[data-pedido]");
    if (!form) return;
    var camisa = $("#f-camisa", form);
    var tam = $("#f-tam", form);
    var nome = $("#f-nome", form);
    var err = $("#f-camisa-err", form);
    var status = $("[data-pedido-status]", form);
    function invalid(on) {
      camisa.setAttribute("aria-invalid", on ? "true" : "false");
      if (on) camisa.setAttribute("aria-describedby", "f-camisa-err");
      else camisa.removeAttribute("aria-describedby");
      err.hidden = !on;
    }
    camisa.addEventListener("input", function () { if (camisa.value.trim()) invalid(false); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var c = camisa.value.trim();
      if (!c) { invalid(true); camisa.focus(); return; }
      invalid(false);
      var t = tam.value;
      var n = nome.value.trim();
      var msg = "Olá! Quero pedir a camisa " + c + ", tamanho " + (t || "ainda não sei, me ajudem a escolher") + "." +
        (n ? " Meu nome é " + n + "." : "") + " Vim pelo site da Fonte das Relíquias.";
      var url = openWA(msg);
      status.innerHTML = "";
      var txt = document.createTextNode(TEL ? "Abrimos o WhatsApp com a sua mensagem. " : "Mensagem copiada. Cole na conversa do WhatsApp. ");
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      a.textContent = "Se não abriu, toque aqui.";
      status.appendChild(txt);
      status.appendChild(a);
    });
  }

  /* ---------- botão flutuante: some sobre a vitrine e o provador ----- */
  function initFloat() {
    var btn = $(".float-wa");
    if (!btn || !("IntersectionObserver" in window)) return;
    var over = {};
    var watch = ["#vitrine .panel", "#provador", "#pedido"];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { over[e.target.dataset.fw] = e.intersectionRatio > 0.18; });
      var hide = Object.keys(over).some(function (k) { return over[k]; });
      btn.classList.toggle("is-on", !hide);
    }, { threshold: [0, 0.18, 0.4] });
    watch.forEach(function (s, i) {
      var el = $(s);
      if (el) { el.dataset.fw = "w" + i; over["w" + i] = true; io.observe(el); }
    });
  }

  /* ---------- início ------------------------------------------------- */
  fillDestaque();
  wireWhatsApp();
  renderCatalog();
  initVitrine();
  initAcervo();
  initFilters();
  initSteps();
  initFaq();
  initPedido();
  initFloat();
  /* os links do catálogo foram criados agora: recebem o href do WhatsApp */
  $$(".product__ask").forEach(function (a) { a.href = waURL(); a.target = "_blank"; a.rel = "noopener"; });
})();
