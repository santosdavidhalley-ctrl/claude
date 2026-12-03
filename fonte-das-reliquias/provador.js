/* ==========================================================================
   Provador: VirtualFit Spatial Try-On Arc, adaptado à Fonte das Relíquias
   Arco de cards de vidro em volta do modelo, troca com linha de scan,
   abas, trilho, card de compra com texto que rola e cursor de vidro.
   Valores do arco, do scan e das transições seguem a especificação.
   Diferenças assumidas:
   - imagens separadas por camisa (em vez de uma folha única);
   - roda vertical do mouse rola a página (o provador fica no meio do site);
     só a roda horizontal, o arrasto, as setas e os cliques giram o arco;
   - as abas dão a volta completa e param na primeira camisa da categoria,
     esmaecendo as outras.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.querySelector("[data-provador]");
  var FR = window.FR;
  if (!root || !FR) return;

  var C = FR.config || {};
  var ITEMS = (C.provador || []).map(function (it) {
    return {
      n: it.nome, t: it.tipo || "", p: it.preco,
      m: "assets/provador/modelo-" + it.modelo + ".webp",
      g: "assets/provador/camisa-" + it.camisa + ".webp",
      c: (it.cores && it.cores.length) ? it.cores : [["Única", "#dddddd"]]
    };
  });
  var K = ITEMS.length;
  if (!K) return;
  var NC = K * Math.ceil(10 / K);   // 10 cards com 5 camisas (duas voltas)
  var HALF = NC / 2;

  var EASE = "cubic-bezier(.2,.8,.2,1)";
  var SCAN_EASE = "cubic-bezier(.65,0,.35,1)";
  var XS_DESK = [0, 0.215, 0.345, 0.432, 0.49, 0.52];
  var XS_PHONE = [0, 0.36, 0.5, 0.56, 0.6, 0.62];

  var q = function (s) { return root.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var mod = function (a, n) { return ((a % n) + n) % n; };
  var phoneMQ = window.matchMedia("(max-width: 767px)");
  var tallMQ = window.matchMedia("(orientation: portrait) and (max-width: 1100px)");
  var reduced = function () { return FR.reducedMQ.matches; };

  var stage = q("[data-pv-stage]");
  var arc = q("[data-pv-arc]");
  var mCur = q("#mCur");
  var mNext = q("#mNext");
  var grid = q(".pv-grid");
  var scan = q(".pv-scan");
  var room = q(".pv-room");
  var ghost = q(".pv-ghost");
  var letters = qa(".pv-ghost span");
  var tabBtns = qa(".pv-tabs [role=tab]");
  var tabPill = q(".pv-tabs__pill");
  var thumb = q("[data-pv-thumb]");
  var nameLn = q("[data-pv-name]").parentNode;
  var priceLn = q("[data-pv-price]").parentNode;
  var colorLn = q("[data-pv-color]").parentNode;
  var dotsEl = q("[data-pv-dots]");
  var live = q("[data-pv-live]");
  var cursor = q(".pv-cursor");

  /* ---------- estado ---------- */
  var pos = 0, target = 0, intro = 0, shown = -1, colorIdx = 0;
  var sx = 0, sy = 0, psx = 0, psy = 0;          // ponteiro suavizado / alvo
  var W = 1, H = 1, XS = XS_DESK;
  var dragging = false, drag = null;
  var visible = false, started = false, raf = 0, lastT = 0;
  var cat = "todas";
  var anims = [];
  var loaded = [];
  var curX = -100, curY = -100, curTX = -100, curTY = -100, cursorOn = false;

  /* ---------- cards ---------- */
  var cards = [];
  for (var i = 0; i < NC; i++) {
    var it = ITEMS[i % K];
    var el = document.createElement("div");
    el.className = "pv-card pv-glass";
    el.innerHTML = '<div class="g"></div><div class="nm"></div><div class="pr"></div><div class="sheen"></div>';
    el.querySelector(".g").style.backgroundImage = "url(" + it.g + ")";
    el.querySelector(".nm").textContent = it.n;
    el.querySelector(".pr").textContent = FR.money(it.p);
    arc.appendChild(el);
    cards.push({ el: el, i: i, k: i % K, seed: i * 1.37, last: "", vis: true });
    (function (card) {
      el.addEventListener("pointerenter", function () {
        if (reduced()) return;
        el.classList.remove("is-sheen");
        void el.offsetWidth;
        el.classList.add("is-sheen");
      });
      el.addEventListener("animationend", function () { el.classList.remove("is-sheen"); });
    })(cards[i]);
  }
  arc.setAttribute("aria-hidden", "true");

  function matches(k) { return cat === "todas" || ITEMS[k].t === cat; }

  /* ---------- medidas ---------- */
  function measure() {
    W = root.clientWidth || window.innerWidth;
    H = root.clientHeight || window.innerHeight;
    var phone = phoneMQ.matches || tallMQ.matches;   // tablet em pé usa a escala do celular
    XS = phone ? XS_PHONE : XS_DESK;
    var vw = window.innerWidth / 100, vh = window.innerHeight / 100;
    var CW = phone ? Math.min(30 * vw, 170) : Math.min(14.8 * vw, 33 * vh);
    root.style.setProperty("--CW", CW.toFixed(1) + "px");
    var active = tabBtns.filter(function (b) { return b.classList.contains("is-active"); })[0];
    FR.slidePill(tabPill, active);
  }
  function xAt(a) {
    if (a >= XS.length - 1) return XS[XS.length - 1];
    var j = Math.floor(a), f = a - j;
    return XS[j] + (XS[j + 1] - XS[j]) * f;
  }

  /* ---------- imagens ---------- */
  function preload() {
    ITEMS.forEach(function (it, k) {
      var im = new Image();
      im.onload = function () { loaded[k] = true; };
      im.onerror = function () { loaded[k] = true; };
      im.src = it.m;
      var g = new Image(); g.src = it.g;
    });
  }

  /* ---------- texto que rola (.ln) ---------- */
  function roll(ln, text, instant) {
    var old = ln.lastElementChild;
    if (!old) return;
    if (old.textContent === text) return;
    if (instant || reduced() || !old.animate) {
      while (ln.children.length > 1) ln.removeChild(ln.firstElementChild);
      old.getAnimations && old.getAnimations().forEach(function (a) { a.cancel(); });
      old.style.position = ""; old.style.left = ""; old.style.top = "";
      old.textContent = text;
      return;
    }
    while (ln.children.length > 1) ln.removeChild(ln.firstElementChild);
    var nu = old.cloneNode(false);
    nu.textContent = text;
    nu.style.position = "absolute"; nu.style.left = "0"; nu.style.top = "0";
    ln.appendChild(nu);
    old.animate([{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }], { duration: 620, easing: EASE, fill: "forwards" });
    nu.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 620, easing: EASE })
      .onfinish = function () {
        if (old.parentNode) old.parentNode.removeChild(old);
        nu.style.position = ""; nu.style.left = ""; nu.style.top = "";
      };
  }

  /* ---------- card de compra ---------- */
  var size = FR.sizes(q('[data-sizes="provador"]'), (C.destaque && C.destaque.tamanhos) || null, "M");

  function buildDots(it) {
    dotsEl.innerHTML = "";
    it.c.forEach(function (c, j) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pv-dot";
      b.style.background = c[1];
      b.setAttribute("aria-label", "Cor " + c[0]);
      b.setAttribute("aria-pressed", j === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        colorIdx = j;
        Array.prototype.forEach.call(dotsEl.children, function (d, n) { d.setAttribute("aria-pressed", n === j ? "true" : "false"); });
        roll(colorLn, "Cor · " + c[0]);
      });
      dotsEl.appendChild(b);
    });
  }
  function updateBuy(it, instant) {
    roll(nameLn, it.n, instant);
    roll(priceLn, FR.money(it.p), instant);
    colorIdx = 0;
    roll(colorLn, "Cor · " + it.c[0][0], instant);
    buildDots(it);
    thumb.style.backgroundImage = "url(" + it.g + ")";
    if (!instant && !reduced() && thumb.animate) {
      thumb.animate([{ transform: "translateY(70%) scale(.8)" }, { transform: "none" }], { duration: 650, easing: EASE });
    }
    if (live) live.textContent = it.n + (it.t ? ", " + it.t : "") + ", " + FR.money(it.p);
  }

  FR.orders.provador = function () {
    var it = ITEMS[shown < 0 ? 0 : shown];
    return "Olá! Quero a camisa " + it.n + (it.t ? " (" + it.t.toLowerCase() + ")" : "") +
      ", tamanho " + size.get() + ". Vi no provador do site da Fonte das Relíquias.";
  };

  /* ---------- troca com scan (950 ms) ---------- */
  function setFig(el, it) { el.style.backgroundImage = "url(" + it.m + ")"; }
  function cancelScan() {
    anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    anims = [];
  }
  function tryOn(k) {
    if (!loaded[k]) return;                 // espera a figura carregar
    var it = ITEMS[k];
    var first = shown < 0;
    shown = k;
    updateBuy(it, first);
    cancelScan();
    setFig(mNext, it);
    grid.style.setProperty("--fig-mask", "url(" + it.m + ")");
    if (reduced() || !mNext.animate) {
      setFig(mCur, it);
      mCur.style.visibility = "visible";
      return;
    }
    var a1 = mNext.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }],
      { duration: 950, easing: SCAN_EASE, fill: "forwards" });
    var a2 = grid.animate([
      { clipPath: "inset(0 0 100% 0)" },
      { clipPath: "inset(0 0 0 0)", offset: 0.5 },
      { clipPath: "inset(100% 0 0 0)" }
    ], { duration: 1092, easing: SCAN_EASE, fill: "forwards" });
    var a3 = scan.animate([
      { top: "0%", transform: "scaleX(.2)", opacity: 0 },
      { top: "6%", transform: "scaleX(1)", opacity: 1, offset: 0.08 },
      { top: "94%", transform: "scaleX(1)", opacity: 1, offset: 0.92 },
      { top: "100%", transform: "scaleX(.2)", opacity: 0 }
    ], { duration: 950, easing: SCAN_EASE, fill: "forwards" });
    var a4 = mNext.animate([{ transform: "scale(1.012)" }, { transform: "scale(1)" }], { duration: 1250, easing: "ease-out" });
    anims = [a1, a2, a3, a4];
    a1.onfinish = function () {
      setFig(mCur, it);
      mCur.style.visibility = "visible";
      cancelScan();
    };
  }

  /* ---------- quadro a quadro ---------- */
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
    lastT = now;
    var f60 = dt * 60;
    var t = now / 1000;
    var red = reduced();

    if (!dragging) {
      if (red) pos = target;
      else pos += (target - pos) * (1 - Math.pow(1 - 0.11, f60));
    }
    intro = red ? 1 : Math.min(1, intro + 0.012 * f60);
    var ie = 1 - Math.pow(1 - intro, 3);
    var ks = 1 - Math.pow(1 - 0.06, f60);
    sx += (psx - sx) * ks;
    sy += (psy - sy) * ks;

    for (var n = 0; n < cards.length; n++) {
      var c = cards[n];
      var u = mod(c.i - pos + HALF, NC) - HALF;
      var a = Math.abs(u);
      var sg = u < 0 ? -1 : (u > 0 ? 1 : 0);
      var x = sg * xAt(a) * W * ie;
      var s, z, ry, op, blur = 0;
      if (a < 1) {
        s = 0.55 + 0.45 * a; z = -260 * (1 - a); op = a; ry = -sg * 16 * a;
      } else {
        s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15)); z = -110 * (a - 1);
        ry = -sg * (16 + 9 * Math.min(2, a - 1)); blur = Math.max(0, a - 1.6) * 2.4; op = 1;
      }
      if (a > 3.4) op = Math.max(0, 1 - (a - 3.4) / 0.8);
      var bob = red ? 0 : Math.sin(t * 1.1 + c.seed) * H * 0.006 * Math.min(1, a);
      var y = bob - (1 - s) * H * 0.04;
      ry += sx * 10;
      op *= ie;
      if (!matches(c.k)) op *= 0.38;
      var hide = op < 0.01;
      if (hide !== !c.vis) { c.vis = !hide; c.el.style.visibility = hide ? "hidden" : "visible"; }
      if (hide) continue;
      var tr = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) perspective(1300px) translateZ(" + z.toFixed(1) +
        "px) rotateY(" + ry.toFixed(2) + "deg) rotateX(" + (-sy * 6).toFixed(2) + "deg) scale(" + (s * (0.6 + 0.4 * ie)).toFixed(4) + ")";
      var key = tr + op.toFixed(3) + blur.toFixed(2);
      if (key === c.last) continue;
      c.last = key;
      c.el.style.transform = tr;
      c.el.style.opacity = op.toFixed(3);
      c.el.style.filter = blur > 0.01 ? "blur(" + blur.toFixed(2) + "px)" : "";
      c.el.style.zIndex = a < 1 ? 1 : Math.round(100 - 10 * a);
    }

    /* parallax do ambiente e da palavra fantasma */
    room.style.transform = "translate3d(" + (-sx * 22).toFixed(2) + "px," + (-sy * 14).toFixed(2) + "px,0) scale(" + (1.08 - 0.03 * ie).toFixed(4) + ")";
    ghost.style.transform = "translate(calc(-50% - " + (sx * 40).toFixed(2) + "px)," + (-sy * 16).toFixed(2) + "px)";
    if (intro < 1 || letters[0].style.transform === "") {
      letters.forEach(function (l, j) { l.style.transform = "translateY(" + ((1 - ie) * (60 + 30 * j)).toFixed(1) + "px)"; });
    }

    /* cursor de vidro */
    if (cursorOn) {
      var kc = 1 - Math.pow(1 - 0.22, f60);
      curX += (curTX - curX) * kc;
      curY += (curTY - curY) * kc;
      cursor.style.transform = "translate3d(" + curX.toFixed(1) + "px," + curY.toFixed(1) + "px,0)";
    }

    /* assentou: veste a camisa do centro */
    if (!dragging && Math.abs(target - pos) < 0.02) {
      var want = mod(Math.round(target), K);
      if (want !== shown) tryOn(want);
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf && visible) { lastT = 0; raf = requestAnimationFrame(frame); }
  }

  /* ---------- entrada: arrastar, arremessar, clicar ---------- */
  function step(d) { target = Math.round(target) + d; start(); }

  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    dragging = true;
    drag = { p0: pos, x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: e.timeStamp, v: 0, moved: 0,
      card: e.target.closest(".pv-card"), id: e.pointerId };
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    cursor.classList.add("down");
    start();
  });
  stage.addEventListener("pointermove", function (e) {
    if (!dragging || !drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0;
    drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(e.clientY - drag.y0));
    pos = drag.p0 - dx / (XS[1] * W);
    var dt = Math.max(1, e.timeStamp - drag.lt);
    var inst = (e.clientX - drag.lx) / dt;          // px/ms
    drag.v = drag.v * 0.6 + inst * 0.4;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
  });
  function endDrag(e, cancelled) {
    if (!dragging || !drag) return;
    dragging = false;
    cursor.classList.remove("down");
    if (cancelled) { target = Math.round(pos); drag = null; return; }
    if (drag.moved < 6) {
      if (drag.card) {
        var c = cards[Array.prototype.indexOf.call(arc.children, drag.card)];
        if (c) target = Math.round(pos + (mod(c.i - pos + HALF, NC) - HALF));
      } else target = Math.round(pos);
    } else {
      var v = (e.timeStamp - drag.lt > 90) ? 0 : drag.v;
      var flick = Math.max(-5, Math.min(5, v * 3.2));
      target = Math.round(pos - flick);
    }
    drag = null;
    start();
  }
  stage.addEventListener("pointerup", function (e) { endDrag(e, false); });
  stage.addEventListener("pointercancel", function (e) { endDrag(e, true); });
  stage.addEventListener("lostpointercapture", function (e) { if (dragging) endDrag(e, true); });

  /* roda horizontal (trackpad): acumula 60 e anda um card, no máximo a cada 260 ms */
  var wheelAcc = 0, wheelLast = 0;
  stage.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;   // vertical: a página rola
    e.preventDefault();
    wheelAcc += e.deltaX;
    var now = performance.now();
    if (Math.abs(wheelAcc) > 60 && now - wheelLast > 260) {
      step(wheelAcc > 0 ? 1 : -1);
      wheelAcc = 0;
      wheelLast = now;
    }
  }, { passive: false });

  /* teclado: no palco e, com o provador na tela, as setas da página */
  stage.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
  var inView = false;
  document.addEventListener("keydown", function (e) {
    if (!inView || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var tg = e.target;
    if (tg && (tg.closest("input,select,textarea,[contenteditable],[role=radiogroup]") || tg === stage)) return;
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  });

  q("[data-pv-prev]").addEventListener("click", function () { step(-1); });
  q("[data-pv-next]").addEventListener("click", function () { step(1); });

  /* abas: a pílula desliza, o arco dá uma volta e para na categoria */
  tabBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      tabBtns.forEach(function (x) {
        var on = x === b;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      FR.slidePill(tabPill, b);
      cat = b.dataset.cat || "todas";
      var base = Math.round(target);
      var off = 0;
      if (!matches(mod(base, K))) {
        for (var d = 1; d <= K; d++) {
          if (matches(mod(base + d, K))) { off = d; break; }
          if (matches(mod(base - d, K))) { off = -d; break; }
        }
      }
      target = base + K + off;
      for (var n = 0; n < cards.length; n++) cards[n].last = "";
      start();
    });
  });

  /* ponteiro: inclinação suave do arco e cursor de vidro */
  root.addEventListener("pointermove", function (e) {
    var r = root.getBoundingClientRect();
    psx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    psy = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    if (e.pointerType !== "mouse" || !FR.fineMQ.matches) return;
    curTX = e.clientX; curTY = e.clientY;
    if (!cursorOn) {
      cursorOn = true; curX = curTX; curY = curTY;
      cursor.classList.add("is-on");
      root.classList.add("has-cursor");
    }
    var tg = e.target;
    var st = "";
    if (dragging) st = "drag";
    else if (tg.closest(".pv-card")) st = "try";
    else if (tg.closest("button,a,[role=radio],[role=tab],input,select")) st = "btn";
    else if (tg.closest("[data-pv-stage]")) st = "drag";
    if (cursor.dataset.st !== st) {
      cursor.classList.remove("try", "drag", "btn");
      if (st) cursor.classList.add(st);
      cursor.dataset.st = st;
    }
  });
  function cursorOff() {
    cursorOn = false;
    cursor.classList.remove("is-on");
    root.classList.remove("has-cursor");
    psx = psy = 0;
  }
  root.addEventListener("pointerleave", cursorOff);

  /* ---------- só anima com o provador na tela ---------- */
  window.addEventListener("resize", function () { measure(); for (var n = 0; n < cards.length; n++) cards[n].last = ""; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !started) { started = true; preload(); } });
    }, { rootMargin: "120% 0px" }).observe(root);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        visible = e.isIntersecting;
        inView = e.intersectionRatio >= 0.55;
        if (visible) start();
        else cursorOff();
      });
    }, { threshold: [0, 0.55] }).observe(root);
  } else {
    started = true; preload(); visible = true; inView = true; start();
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
})();
