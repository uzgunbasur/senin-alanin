/* Senin Alanın — oyunlar.js
 * Oyun çerçevesi (tam ekran, mobil), tek kişilik oyunlar ve canlı iki kişilik oyunlar.
 * ekstra.js'ten sonra yüklenir.
 */
(function () {
  "use strict";
  const { el, shuffle, clamp, trDate, shortTime } = window.Ekstra.util;
  const ts = () => firebase.database.ServerValue.TIMESTAMP;

  const GAME_CSS = `
  .ek-games{display:flex;flex-direction:column;gap:18px;font-family:var(--font-sans,sans-serif)}
  .ek-game-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  @media (max-width:720px){.ek-game-grid{grid-template-columns:1fr}}
  .ek-game-card{padding:20px;border-radius:22px;background:rgba(13,25,54,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid var(--glass-border,rgba(138,180,248,.16));display:flex;flex-direction:column;gap:10px;transition:transform .35s cubic-bezier(.22,1,.36,1),border-color .35s}
  .ek-feature{grid-column:1/-1;background:linear-gradient(140deg,rgba(30,52,110,.62),rgba(13,25,54,.6))}
  .ek-game-card:hover{transform:translateY(-3px);border-color:rgba(154,198,255,.36)}
  .ek-gc-top{display:flex;align-items:center;gap:12px}
  .ek-gc-icon{width:46px;height:46px;border-radius:14px;background:rgba(122,179,255,.12);border:1px solid rgba(147,197,253,.2);display:flex;align-items:center;justify-content:center;font-size:1.5rem}
  .ek-gc-title{font-family:var(--font-serif,serif);font-size:1.4rem;font-weight:500;color:var(--text-primary,#eef4ff);line-height:1.2}
  .ek-gc-desc{font-size:.84rem;color:var(--text-secondary,#b7c9e8);line-height:1.5}
  .ek-gc-scores{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:14px;background:rgba(4,10,28,.5);border:1px solid rgba(147,197,253,.1);font-size:.82rem}
  .ek-gc-row{display:flex;justify-content:space-between;gap:8px;color:var(--text-secondary,#b7c9e8)}
  .ek-gc-row strong{color:var(--text-primary,#eef4ff);font-weight:600}
  .ek-gc-row.lead strong{color:#fde68a}
  .ek-feed{padding:18px 20px;border-radius:22px;background:rgba(13,25,54,.5);border:1px solid var(--glass-border,rgba(138,180,248,.16))}
  .ek-feed h3{font-family:var(--font-serif,serif);font-size:1.3rem;font-weight:500;margin-bottom:10px;color:var(--text-primary,#eef4ff)}
  .ek-feed-list{display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto}
  .ek-feed-item{display:flex;justify-content:space-between;gap:10px;font-size:.84rem;color:var(--text-secondary,#b7c9e8);padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.025)}
  .ek-feed-item b{color:var(--text-primary,#eef4ff);font-weight:600}
  .ek-feed-item .ek-tag{font-size:.72rem;color:#fde68a;margin-left:6px}
  .ek-feed-time{color:var(--text-muted,#7f97c0);font-size:.74rem;white-space:nowrap}
  .ek-empty{text-align:center;color:var(--text-muted,#7f97c0);font-size:.86rem;padding:14px}

  .ek-gm{position:fixed;inset:0;z-index:300;background:rgba(2,6,18,.93);display:flex;align-items:center;justify-content:center;padding:14px}
  .ek-gm[hidden]{display:none}
  .ek-gm-card{width:min(100%,520px);border-radius:24px;background:linear-gradient(160deg,rgba(15,30,68,.96),rgba(8,17,42,.98));border:1px solid rgba(155,214,255,.3);box-shadow:0 28px 70px rgba(1,4,14,.8);overflow:hidden;display:flex;flex-direction:column;font-family:var(--font-sans,sans-serif);color:var(--text-primary,#eef4ff)}
  .ek-gm-head{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 18px;border-bottom:1px solid rgba(147,197,253,.14)}
  .ek-gm-title{font-family:var(--font-serif,serif);font-size:1.3rem;font-weight:500;flex:1}
  .ek-gm-hud{font-size:.88rem;color:var(--accent-cyan,#9bd6ff);font-weight:600;white-space:nowrap}
  .ek-gm-stage{position:relative;height:min(68vh,540px);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;flex:none}
  .ek-canvas{display:block;background:rgba(8,18,44,.9);transform:translateZ(0)}
  .ek-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:24px}
  .ek-big{font-family:var(--font-serif,serif);font-size:2.6rem;line-height:1.1}
  .ek-sub{font-size:.9rem;color:var(--text-secondary,#b7c9e8);line-height:1.55;max-width:320px}
  .ek-result-lines{display:flex;flex-direction:column;gap:6px;font-size:.9rem;color:var(--text-secondary,#b7c9e8)}
  .ek-result-lines .good{color:#a7f3d0}
  .ek-result-lines .gold{color:#fde68a}
  .ek-row-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}

  .ek-mem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:16px;height:100%;align-content:center}
  .ek-card{aspect-ratio:1;border-radius:14px;border:1px solid rgba(147,197,253,.24);background:linear-gradient(145deg,rgba(40,80,160,.6),rgba(20,42,92,.8));font-size:1.9rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .3s,background .3s;color:transparent}
  .ek-card.open,.ek-card.done{background:rgba(230,240,255,.92);color:initial;transform:rotateY(180deg) scaleX(-1)}
  .ek-card.done{opacity:.55;cursor:default}

  .ek-ref{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;cursor:pointer;transition:background .15s}
  .ek-ref.wait{background:rgba(190,24,60,.35)}
  .ek-ref.go{background:rgba(22,163,74,.55)}
  .ek-ref.idle{background:rgba(30,58,138,.3)}

  .ek-balloon{position:absolute;font-size:3.1rem;padding:6px;line-height:1;cursor:pointer;will-change:transform;touch-action:none}
  .ek-pop{position:absolute;font-size:.95rem;font-weight:700;color:#fde68a;pointer-events:none;animation:ekRise .7s ease forwards}
  @keyframes ekRise{to{transform:translateY(-34px);opacity:0}}
  .ek-cat{font-family:var(--font-serif,serif);font-size:1.15rem;font-weight:500;color:var(--accent-cyan,#9bd6ff);margin:6px 2px 0}
  .ek-hintline{font-size:.78rem;color:var(--text-muted,#7f97c0)}
  html.ek-playing,html.ek-playing body{overflow:hidden!important;overscroll-behavior:none}
  .ek-gm{height:100vh;height:100dvh;bottom:auto}
  .ek-gm.ek-max{padding:0}
  .ek-gm.ek-max .ek-gm-card{width:100%;height:100%;max-width:none;border-radius:0;border:none}
  .ek-gm.ek-max .ek-gm-stage{flex:1;height:auto;min-height:0}
  @media (max-width:720px){
    .ek-gm{padding:0}
    .ek-gm-card{width:100%;height:100%;max-width:none;border-radius:0;border:none}
    .ek-gm-stage{flex:1;height:auto;min-height:0}
    .ek-gm-head{padding-top:max(12px,env(safe-area-inset-top))}
    .ek-gm-fs{display:none}
  }
  .ek-gm-hud{overflow:hidden;text-overflow:ellipsis;max-width:46vw}
  .ek-play{display:flex;flex-direction:column;position:absolute;inset:0}
  .ek-area{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .ek-ctrl{display:flex;gap:8px;padding:8px 10px max(12px,env(safe-area-inset-bottom));justify-content:center;flex:none}
  .ek-ctrl-btn{flex:1;max-width:84px;height:54px;border-radius:14px;border:1px solid rgba(147,197,253,.3);background:rgba(30,58,138,.55);color:#eef4ff;font-size:1.3rem;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer}
  .ek-ctrl-btn:active{background:rgba(59,130,246,.6)}
  .ek-mem{grid-template-rows:repeat(4,minmax(0,1fr));box-sizing:border-box;overflow:hidden}
  .ek-mem .ek-card{aspect-ratio:auto;min-height:0;font-size:clamp(1.4rem,7vmin,2.4rem);padding:0}
  .ek-mem-duo{position:absolute;inset:0;height:auto}
  .ek-card.own-y{box-shadow:0 0 0 3px #fde047 inset}
  .ek-card.own-k{box-shadow:0 0 0 3px #f43f5e inset}
  .ek-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:400;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:16px;background:rgba(15,30,68,.97);border:1px solid rgba(155,214,255,.4);color:#eef4ff;font-size:.88rem;box-shadow:0 14px 40px rgba(0,0,0,.5);max-width:calc(100vw - 24px);font-family:var(--font-sans,sans-serif)}
  .ek-toast[hidden]{display:none}
  .ek-btn-sm{padding:6px 12px!important;font-size:.8rem!important}

  .ek-duo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:12px;gap:8px}
  .ek-duo-status{font-weight:600;color:var(--accent-cyan,#9bd6ff);min-height:1.4em;font-size:.95rem;text-align:center}
  .ek-duo-body{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;position:relative}
  .ek-duo-ov{position:absolute;inset:0;background:rgba(4,10,28,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:24px;z-index:5}
  .ek-ttt{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:8px;width:min(100%,380px);aspect-ratio:1;max-height:100%}
  .ek-ttt-c{border-radius:16px;border:1px solid rgba(147,197,253,.25);background:rgba(20,40,90,.55);font-size:clamp(2rem,12vmin,3.6rem);color:#eef4ff;cursor:pointer;padding:0}
  .ek-ttt-c.x{color:#fde68a}.ek-ttt-c.o{color:#9bd6ff}
  .ek-ttt-c.win{background:rgba(52,211,153,.3);border-color:#34d399}
  .ek-c4{display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(6,1fr);gap:5px;padding:8px;border-radius:16px;background:rgba(30,64,160,.75);width:min(100%,440px);aspect-ratio:7/6;max-height:100%}
  .ek-c4-c{border-radius:50%;border:none;background:rgba(4,10,28,.88);cursor:pointer;padding:0;min-width:0;min-height:0}
  .ek-c4-c.y{background:#fde047}.ek-c4-c.k{background:#f43f5e}
  .ek-c4-c.win{box-shadow:0 0 0 3px #fff inset}
  .ek-tap-bars{width:min(100%,380px);display:flex;flex-direction:column;gap:8px;flex:none}
  .ek-tap-row{display:grid;grid-template-columns:70px 1fr 40px;gap:8px;align-items:center;font-size:.85rem;color:var(--text-secondary,#b7c9e8)}
  .ek-tap-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ek-tap-row b{text-align:right;color:#fff}
  .ek-tap-track{height:12px;border-radius:99px;background:rgba(147,197,253,.12);overflow:hidden}
  .ek-tap-fill{height:100%;width:0;background:linear-gradient(90deg,#60a5fa,#a78bfa);transition:width .12s}
  .ek-tap-btn{width:min(100%,380px);flex:1;min-height:120px;max-height:340px;border-radius:26px;border:none;font-size:2rem;font-weight:700;color:#fff;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer;transition:transform .05s,background .15s}
  .ek-tap-btn.go{background:#16a34a}.ek-tap-btn.wait{background:#475569}.ek-tap-btn.hit{transform:scale(.96)}
  .ek-ref-duo{width:100%;flex:1;border:none;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;cursor:pointer;touch-action:manipulation;transition:background .12s}
  .ek-ref-duo.wait{background:rgba(190,24,60,.5)}.ek-ref-duo.go{background:rgba(22,163,74,.65)}
`;
  function injectGameCSS() {
    if (window.Ekstra.util.injectCSS) window.Ekstra.util.injectCSS();
    if (document.getElementById("oyunlar-css")) return;
    const s = document.createElement("style");
    s.id = "oyunlar-css";
    s.textContent = GAME_CSS;
    document.head.appendChild(s);
  }
  const injectCSS = injectGameCSS;

  /* ================= OYUN ÇERÇEVESİ ================= */
  const GAMES = [];
  const games = { opts: null, scores: [], tally: {}, rooms: {}, modal: null, cleanup: null, current: null, cardsEl: null, feedEl: null, resizeCb: null, offset: 0, dismissed: new Set(), toast: null };
  const COARSE = () => !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches);
  const now = () => Date.now() + (games.offset || 0);

  function better(game, a, b) { return game.dusukIyi ? a < b : a > b; }
  function bestFor(gameId, rol) {
    const g = GAMES.find(x => x.id === gameId);
    let best = null;
    games.scores.forEach(s => {
      if (s.oyun !== gameId || s.rol !== rol || typeof s.skor !== "number") return;
      if (!best || better(g, s.skor, best.skor)) best = s;
    });
    return best;
  }
  function otherRol(rol) { return rol === "kullanici" ? "yonetici" : "kullanici"; }
  function nameOf(rol) { const n = games.opts.names(); return n[rol] || (rol === "kullanici" ? "O" : "Sen"); }
  const fresh = (p) => !!(p && typeof p.ts === "number" && now() - p.ts < 14000);

  /* --- yerleşim yardımcıları --- */
  function playArea(st, controls) {
    st.innerHTML = "";
    const wrap = el("div", "ek-play");
    const area = el("div", "ek-area");
    wrap.appendChild(area);
    if (controls && COARSE()) {
      const bar = el("div", "ek-ctrl");
      controls.forEach(c => {
        const b = el("button", "ek-ctrl-btn", c.label);
        b.type = "button";
        b.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          c.fn();
          if (c.hold) { clearInterval(b._t); b._t = setInterval(c.fn, c.hold); }
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => clearInterval(b._t)));
        bar.appendChild(b);
      });
      wrap.appendChild(bar);
    }
    st.appendChild(wrap);
    return area;
  }

  function makeCanvas(host, aspect, onSize) {
    const c = el("canvas", "ek-canvas");
    host.appendChild(c);
    const ctx = c.getContext("2d");
    const o = { c, ctx, W: 0, H: 0 };
    function size() {
      const sw = host.clientWidth || 300, sh = host.clientHeight || 400;
      let w = sw, h = sh;
      if (aspect) { if (sw / sh > aspect) { h = sh; w = h * aspect; } else { w = sw; h = w / aspect; } }
      w = Math.floor(w); h = Math.floor(h);
      if (o.W === w && o.H === h && o.dpr === Math.min(window.devicePixelRatio || 1, 1.5)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.style.width = w + "px"; c.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.W = w; o.H = h; o.dpr = dpr;
      if (onSize) onSize(w, h);
    }
    size();
    games.resizeCb = size;
    return o;
  }

  /* --- kurulum --- */
  function mountGames(opts) {
    injectCSS();
    games.opts = opts;
    const root = el("div", "ek-games");
    games.cardsEl = el("div", "ek-cards");
    const feed = el("div", "ek-feed");
    feed.appendChild(el("h3", null, "Son Skorlar"));
    games.feedEl = el("div", "ek-feed-list");
    feed.appendChild(games.feedEl);
    root.append(games.cardsEl, feed);
    opts.container.innerHTML = "";
    opts.container.appendChild(root);
    renderCards();
    renderFeed();

    const m = el("div", "ek-gm");
    m.hidden = true;
    m.innerHTML = '<div class="ek-gm-card"><div class="ek-gm-head"><span class="ek-gm-title"></span><span class="ek-gm-hud"></span><button type="button" class="ek-x ek-gm-fs" title="Tam ekran" aria-label="Tam ekran">⛶</button><button type="button" class="ek-x ek-gm-close" aria-label="Kapat">✕</button></div><div class="ek-gm-stage"></div></div>';
    document.body.appendChild(m);
    games.modal = m;
    m.querySelector(".ek-gm-close").addEventListener("click", closeGame);
    m.querySelector(".ek-gm-fs").addEventListener("click", toggleFullscreen);
    m.addEventListener("click", (e) => { if (e.target === m) closeGame(); });
    const onResize = () => { if (games.resizeCb && !m.hidden) requestAnimationFrame(() => games.resizeCb && games.resizeCb()); };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(m.querySelector(".ek-gm-stage"));
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 250));
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) m.classList.remove("ek-max"); setTimeout(onResize, 120); });
    document.addEventListener("webkitfullscreenchange", () => { if (!document.webkitFullscreenElement) m.classList.remove("ek-max"); setTimeout(onResize, 120); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !m.hidden && !document.fullscreenElement) closeGame(); });

    const toast = el("div", "ek-toast");
    toast.hidden = true;
    document.body.appendChild(toast);
    games.toast = toast;

    if (opts.db) {
      opts.db.ref(".info/serverTimeOffset").on("value", (s) => { games.offset = Number(s.val()) || 0; });
      opts.db.ref("oyun_skorlari").on("value", (snap) => {
        const list = [];
        snap.forEach(c => { list.push({ id: c.key, ...(c.val() || {}) }); });
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        games.scores = list;
        renderCards();
        renderFeed();
      });
      opts.db.ref("oyun_ikili_skor").on("value", (snap) => { games.tally = snap.val() || {}; renderCards(); });
      opts.db.ref("oyun_odalari").on("value", (snap) => { games.rooms = snap.val() || {}; renderCards(); renderInvites(); });
      setInterval(() => { renderInvites(); }, 3000);
    }
  }

  function waitingFor(g) {
    const me = games.opts.me();
    const r = games.rooms[g.id];
    const op = r && r.oyuncular && r.oyuncular[otherRol(me.rol)];
    return !!(fresh(op) && r.durum !== "oynuyor");
  }
  function inRoom(g) {
    const me = games.opts.me();
    const r = games.rooms[g.id];
    return !!(r && r.oyuncular && fresh(r.oyuncular[me.rol]));
  }

  function renderInvites() {
    if (!games.toast) return;
    const me = games.opts.me();
    const open = games.modal && !games.modal.hidden && games.current;
    let cand = null;
    GAMES.filter(g => g.duo).forEach(g => {
      const w = waitingFor(g);
      if (!w) games.dismissed.delete(g.id);
      else if (!games.dismissed.has(g.id) && !(open && games.current.id === g.id) && !cand) cand = g;
    });
    const t = games.toast;
    if (!cand) { t.hidden = true; return; }
    if (t.dataset.g === cand.id && !t.hidden) return;
    t.dataset.g = cand.id;
    t.innerHTML = "";
    t.append(el("span", null, `🟢 ${nameOf(otherRol(me.rol))} seni ${cand.ikon} ${cand.ad} oynamaya çağırıyor`));
    const join = el("button", "ek-btn ek-btn-pri ek-btn-sm", "Katıl");
    join.type = "button";
    join.addEventListener("click", () => { t.hidden = true; games.dismissed.add(cand.id); openGame(cand); });
    const x = el("button", "ek-x", "✕");
    x.type = "button";
    x.addEventListener("click", () => { games.dismissed.add(cand.id); t.hidden = true; });
    t.append(join, x);
    t.hidden = false;
    if (games.opts.onInvite) games.opts.onInvite(`${nameOf(otherRol(me.rol))} seni ${cand.ikon} ${cand.ad} oynamaya çağırıyor`);
  }

  function gameCard(g) {
    const me = games.opts.me(), opp = otherRol(me.rol);
    const card = el("div", "ek-game-card" + (g.ozel ? " ek-feature" : ""));
    const top = el("div", "ek-gc-top");
    top.append(el("div", "ek-gc-icon", g.ikon), el("div", "ek-gc-title", g.ad));
    card.append(top, el("p", "ek-gc-desc", g.aciklama));
    const sc = el("div", "ek-gc-scores");
    if (g.duo) {
      const t = games.tally[g.id] || {};
      const myW = t[me.rol] || 0, opW = t[opp] || 0;
      const lead = myW === opW ? null : (myW > opW ? me.rol : opp);
      [[me.rol, myW, "Sen"], [opp, opW, nameOf(opp)]].forEach(([rol, n, label]) => {
        const r = el("div", "ek-gc-row" + (lead === rol ? " lead" : ""));
        r.append(el("span", null, (lead === rol ? "👑 " : "") + label), el("strong", null, `${n} galibiyet`));
        sc.appendChild(r);
      });
      const st = el("div", "ek-gc-row");
      const w = waitingFor(g);
      st.append(el("span", null, w ? `🟢 ${nameOf(opp)} odada, seni bekliyor!` : `⚪ ${nameOf(opp)} şu an odada değil`));
      sc.appendChild(st);
    } else {
      const myB = bestFor(g.id, me.rol), opB = bestFor(g.id, opp);
      let lead = null;
      if (myB && opB) lead = better(g, myB.skor, opB.skor) ? me.rol : (better(g, opB.skor, myB.skor) ? opp : null);
      else if (myB) lead = me.rol; else if (opB) lead = opp;
      [[me.rol, myB, "Sen"], [opp, opB, nameOf(opp)]].forEach(([rol, b, label]) => {
        const r = el("div", "ek-gc-row" + (lead === rol ? " lead" : ""));
        r.append(el("span", null, (lead === rol ? "👑 " : "") + label), el("strong", null, b ? `${b.skor} ${g.birim}` : "—"));
        sc.appendChild(r);
      });
    }
    card.appendChild(sc);
    const play = el("button", "ek-btn ek-btn-pri", g.duo && waitingFor(g) ? "Katıl" : "Oyna");
    play.type = "button";
    play.addEventListener("click", () => openGame(g));
    card.appendChild(play);
    return card;
  }

  function renderCards() {
    if (!games.cardsEl) return;
    games.cardsEl.innerHTML = "";
    const ayri = games.opts.ayri || [];
    [["Tek Kişilik", GAMES.filter(g => !g.duo)], ["İkimiz Birlikte · canlı, aynı anda", GAMES.filter(g => g.duo && ayri.indexOf(g.id) < 0)]].forEach(([title, list]) => {
      if (!list.length) return;
      games.cardsEl.appendChild(el("h3", "ek-cat", title));
      const grid = el("div", "ek-game-grid");
      list.forEach(g => grid.appendChild(gameCard(g)));
      games.cardsEl.appendChild(grid);
    });
  }

  function renderFeed() {
    games.feedEl.innerHTML = "";
    const list = games.scores.slice(0, 15);
    if (!list.length) { games.feedEl.appendChild(el("div", "ek-empty", "Henüz skor yok. İlk rekoru sen kır!")); return; }
    list.forEach(s => {
      const g = GAMES.find(x => x.id === s.oyun);
      if (!g) return;
      const it = el("div", "ek-feed-item");
      const left = el("span");
      left.append(el("b", null, s.oyuncu || nameOf(s.rol)), document.createTextNode(` · ${g.ikon} ${g.ad} · ${s.skor} ${g.birim}`));
      if (s.rekor) left.appendChild(el("span", "ek-tag", "🏆 rekor"));
      const right = el("span", "ek-feed-time", shortTime(s.timestamp));
      it.append(left, right);
      if (games.opts.canDelete) {
        const d = el("button", "ek-act", "Sil");
        d.type = "button";
        d.addEventListener("click", () => { if (confirm("Bu skor silinsin mi?")) games.opts.db.ref(`oyun_skorlari/${s.id}`).remove(); });
        right.appendChild(d);
      }
      games.feedEl.appendChild(it);
    });
  }

  function stage() { return games.modal.querySelector(".ek-gm-stage"); }
  function hud(text) { games.modal.querySelector(".ek-gm-hud").textContent = text || ""; }
  function log(baslik, detay) { if (games.opts.onLog) games.opts.onLog(baslik, detay || ""); }

  function toggleFullscreen() {
    const m = games.modal;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      m.classList.remove("ek-max");
    } else if (m.requestFullscreen || m.webkitRequestFullscreen) {
      m.classList.add("ek-max");
      const p = (m.requestFullscreen || m.webkitRequestFullscreen).call(m);
      if (p && p.catch) p.catch(() => {});
    } else {
      m.classList.toggle("ek-max");
    }
    setTimeout(() => games.resizeCb && games.resizeCb(), 150);
  }

  function openGame(g) {
    games.current = g;
    games.modal.hidden = false;
    games.modal.querySelector(".ek-gm-title").textContent = `${g.ikon} ${g.ad}`;
    document.documentElement.classList.add("ek-playing");
    log(`Oyun Açıldı: ${g.ad}`, g.duo ? "İki kişilik oyun odasına girdi." : "Oyunu açtı.");
    if (g.duo) openDuo(g); else showIntro(g);
    renderInvites();
  }

  function closeGame() {
    if (games.cleanup) { try { games.cleanup(); } catch (e) { console.error(e); } games.cleanup = null; }
    games.resizeCb = null;
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    games.modal.classList.remove("ek-max");
    games.modal.hidden = true;
    stage().innerHTML = "";
    hud("");
    games.current = null;
    document.documentElement.classList.remove("ek-playing");
    renderInvites();
  }

  function showIntro(g) {
    if (games.cleanup) { games.cleanup(); games.cleanup = null; }
    games.resizeCb = null;
    const st = stage();
    st.innerHTML = "";
    hud("");
    const c = el("div", "ek-center");
    c.append(el("div", "ek-big", g.ikon), el("p", "ek-sub", g.aciklama));
    if (g.kontrol) c.appendChild(el("p", "ek-sub ek-hintline", g.kontrol));
    const me = games.opts.me();
    const myB = bestFor(g.id, me.rol), opB = bestFor(g.id, otherRol(me.rol));
    const lines = el("div", "ek-result-lines");
    lines.append(el("span", null, `Senin rekorun: ${myB ? myB.skor + " " + g.birim : "—"}`), el("span", null, `${nameOf(otherRol(me.rol))}: ${opB ? opB.skor + " " + g.birim : "—"}`));
    c.appendChild(lines);
    const b = el("button", "ek-btn ek-btn-pri", "Başla");
    b.type = "button";
    b.addEventListener("click", () => runGame(g));
    c.appendChild(b);
    st.appendChild(c);
  }

  function runGame(g) {
    if (games.cleanup) { games.cleanup(); games.cleanup = null; }
    games.resizeCb = null;
    const st = stage();
    st.innerHTML = "";
    let finished = false;
    const ui = {
      hud,
      finish: (score, detail) => {
        if (finished) return;
        finished = true;
        if (games.cleanup) { games.cleanup(); games.cleanup = null; }
        games.resizeCb = null;
        showResult(g, score, detail);
      }
    };
    games.cleanup = g.start(st, ui) || null;
  }

  async function showResult(g, score, detail) {
    const me = games.opts.me();
    const opp = otherRol(me.rol);
    const myPrev = bestFor(g.id, me.rol);
    const opBest = bestFor(g.id, opp);
    const isRecord = !myPrev || better(g, score, myPrev.skor);
    const beatOpp = opBest && better(g, score, opBest.skor);

    const st = stage();
    st.innerHTML = "";
    hud("");
    const c = el("div", "ek-center");
    c.append(el("div", "ek-sub", "Skorun"), el("div", "ek-big", `${score} ${g.birim}`));
    if (detail) c.appendChild(el("div", "ek-sub", detail));
    const lines = el("div", "ek-result-lines");
    if (!myPrev) lines.appendChild(el("span", "good", "İlk skorun kaydedildi ✨"));
    else if (isRecord) lines.appendChild(el("span", "good", `🎉 Kendi rekorunu kırdın! (önceki: ${myPrev.skor})`));
    else lines.appendChild(el("span", null, `Senin rekorun: ${myPrev.skor} ${g.birim}`));
    if (opBest) {
      if (beatOpp) lines.appendChild(el("span", "gold", `👑 ${nameOf(opp)}'in rekorunu (${opBest.skor}) geçtin!`));
      else lines.appendChild(el("span", null, `${nameOf(opp)}'in rekoru: ${opBest.skor} ${g.birim}`));
    } else {
      lines.appendChild(el("span", null, `${nameOf(opp)} henüz oynamadı.`));
    }
    c.appendChild(lines);

    const btns = el("div", "ek-row-btns");
    const again = el("button", "ek-btn ek-btn-pri", "Tekrar Oyna");
    again.type = "button";
    again.addEventListener("click", () => runGame(g));
    btns.appendChild(again);
    if (games.opts.sendChat) {
      const share = el("button", "ek-btn", "💬 Yazış'a gönder");
      share.type = "button";
      share.addEventListener("click", async () => {
        share.disabled = true;
        const tail = beatOpp ? "Rekorunu geçtim 😏" : "Geçebilir misin? 😌";
        try {
          await games.opts.sendChat(`🎮 ${g.ad}: ${score} ${g.birim}! ${tail}`);
          share.textContent = "Gönderildi ✓";
        } catch (err) { console.error(err); share.disabled = false; share.textContent = "Gönderilemedi"; }
      });
      btns.appendChild(share);
    }
    const close = el("button", "ek-btn", "Kapat");
    close.type = "button";
    close.addEventListener("click", closeGame);
    btns.appendChild(close);
    c.appendChild(btns);
    st.appendChild(c);

    if (games.opts.db) {
      try {
        await games.opts.db.ref("oyun_skorlari").push({
          oyun: g.id, oyunAdi: g.ad, skor: score, birim: g.birim, detay: detail || "",
          oyuncu: me.ad, rol: me.rol, rekor: !!(myPrev && isRecord) || !!beatOpp,
          tarih: trDate(), timestamp: ts()
        });
        if (games.opts.onScore) games.opts.onScore(g, score, detail);
      } catch (err) {
        console.error(err);
        lines.appendChild(el("span", null, "Skor kaydedilemedi (bağlantı?)."));
      }
    }
  }

  /* ================= CANLI İKİ KİŞİLİK ODALAR ================= */
  function openDuo(g) {
    if (games.cleanup) { games.cleanup(); games.cleanup = null; }
    games.resizeCb = null;
    const me = games.opts.me(), opp = otherRol(me.rol), db = games.opts.db;
    const st = stage();
    st.innerHTML = "";
    hud("");
    const ref = db.ref("oyun_odalari/" + g.id);
    const presence = ref.child("oyuncular/" + me.rol);
    let room = {}, match = null, closed = false, overlay = null, loggedNo = null, solo = null;

    const beat = () => presence.set({ ad: me.ad, ts: ts() });
    beat();
    const beatT = setInterval(beat, 4000);
    if (presence.onDisconnect) presence.onDisconnect().remove();

    ref.once("value").then(s => {
      const r = s.val() || {};
      const op = r.oyuncular && r.oyuncular[opp];
      if (!fresh(op) && r.durum && r.durum !== "bekliyor") ref.update({ durum: "bekliyor", durumVeri: null, sonuc: null, oyunNo: null });
    });

    const apiFor = () => ({
      g, me, opp, stage: st, now, hud,
      names: { [me.rol]: me.ad, [opp]: nameOf(opp) },
      host: me.rol === "yonetici",
      data: () => room.durumVeri || {},
      set: (o) => ref.child("durumVeri").update(o),
      finish: (kazanan, detay) => hostFinish(kazanan, detay),
      onResize: (cb) => { games.resizeCb = cb; }
    });

    function hostFinish(kazanan, detay) {
      if (me.rol !== "yonetici" || room.durum === "bitti" || !match || match.finishing) return;
      match.finishing = true;
      ref.update({ durum: "bitti", sonuc: { kazanan: kazanan || "berabere", detay: detay || "", ts: ts() } });
      const key = kazanan && kazanan !== "berabere" ? kazanan : "berabere";
      const t = db.ref(`oyun_ikili_skor/${g.id}/${key}`);
      t.once("value").then(s => t.set((s.val() || 0) + 1));
    }

    function startNew() {
      const no = now();
      ref.update({ durum: "oynuyor", oyunNo: no, durumVeri: g.duo.init({ now: now, me: me.rol, opp }), sonuc: null, baslatan: me.rol });
    }

    function destroyMatch() {
      if (match && match.view && match.view.destroy) { try { match.view.destroy(); } catch (e) { console.error(e); } }
      match = null; overlay = null; games.resizeCb = null;
      hud("");
    }

    function renderLobby(opOn) {
      let box = st.querySelector(".ek-lobby");
      if (!box) { st.innerHTML = ""; box = el("div", "ek-center ek-lobby"); st.appendChild(box); }
      box.innerHTML = "";
      const t = games.tally[g.id] || {};
      box.append(el("div", "ek-big", g.ikon), el("p", "ek-sub", g.aciklama));
      const lines = el("div", "ek-result-lines");
      lines.append(el("span", "good", `✓ Sen odadasın`), el("span", opOn ? "good" : null, opOn ? `✓ ${nameOf(opp)} odada` : `⏳ ${nameOf(opp)} bekleniyor...`));
      lines.append(el("span", null, g.coop ? `Birlikte bitirdiğiniz: ${t.berabere || 0} kez 💞` : `Galibiyet — Sen: ${t[me.rol] || 0} · ${nameOf(opp)}: ${t[opp] || 0}`));
      box.appendChild(lines);
      const b = el("button", "ek-btn ek-btn-pri", opOn ? "Oyunu Başlat" : "Rakip bekleniyor...");
      b.type = "button"; b.disabled = !opOn;
      b.addEventListener("click", startNew);
      box.appendChild(b);
      if (g.duo.tek) {
        const sb = el("button", "ek-btn", "🎮 Tek başına dene");
        sb.type = "button"; sb.style.marginTop = "8px"; sb.addEventListener("click", startSolo);
        box.appendChild(sb);
      }
      box.appendChild(el("p", "ek-sub ek-hintline", opOn ? "İkiniz de odadasınız, başlatabilirsin." : `${nameOf(opp)} sitede oyunlar bölümüne girince ya da bildirimdeki "Katıl"a basınca başlayabilirsiniz. Bu pencereyi açık tut.`));
    }

    function clearOverlay() { if (overlay) { overlay.remove(); overlay = null; } }
    function showOverlay(build) {
      clearOverlay();
      overlay = el("div", "ek-duo-ov");
      build(overlay);
      st.appendChild(overlay);
    }

    function startSolo() {
      if (match) return;
      clearOverlay(); st.innerHTML = "";
      let state = g.duo.init({ now: now, me: me.rol, opp }), done = false;
      const view = { v: null };
      const api = {
        g, me, opp, stage: st, now, hud, solo: true,
        names: { [me.rol]: me.ad, [opp]: nameOf(opp) },
        host: true,
        data: () => state,
        set: (o) => { const n = Object.assign({}, state); Object.keys(o).forEach(k => { const p = k.split("/"); if (p.length === 2) { n[p[0]] = Object.assign({}, n[p[0]] || {}); if (o[k] == null) delete n[p[0]][p[1]]; else n[p[0]][p[1]] = o[k]; } else if (o[k] == null) delete n[k]; else n[k] = o[k]; }); state = n; setTimeout(() => { if (solo && view.v) view.v.update(state); }, 0); },
        finish: (kazanan, detay) => {
          if (done) return; done = true;
          log(`Tek Başına: ${g.ad}`, "Hepsini bitirdi. " + (detay || ""));
          showOverlay((o) => {
            o.dataset.no = "solo";
            o.append(el("div", "ek-big", "🎉"), el("div", "ek-sub", "Tek başına bitirdin!"));
            if (detay) o.appendChild(el("div", "ek-sub", detay.replace("Birlikte başardınız! ", "")));
            const btns = el("div", "ek-row-btns");
            const again = el("button", "ek-btn ek-btn-pri", "Tekrar Dene"); again.type = "button"; again.addEventListener("click", () => { stopSolo(); startSolo(); });
            const back = el("button", "ek-btn", "Odaya Dön"); back.type = "button"; back.addEventListener("click", () => { stopSolo(); sync(); });
            btns.append(again, back); o.appendChild(btns);
          });
        },
        onResize: (cb) => { games.resizeCb = cb; },
        exit: () => { stopSolo(); sync(); }
      };
      solo = view;
      log(`Tek Başına: ${g.ad}`, "Tek başına denemeye başladı.");
      view.v = g.duo.mount(api);
      view.v.update(state);
    }
    function stopSolo() {
      if (!solo) return;
      const v = solo.v; solo = null;
      if (v && v.destroy) { try { v.destroy(); } catch (e) { console.error(e); } }
      clearOverlay(); games.resizeCb = null; hud(""); st.innerHTML = "";
    }

    function sync() {
      if (closed || solo) return;
      const op = room.oyuncular && room.oyuncular[opp];
      const opOn = fresh(op);
      if (!match) {
        if (room.durum === "oynuyor" && room.oyunNo && opOn) {
          st.innerHTML = "";
          match = { no: room.oyunNo, view: null, finishing: false };
          match.view = g.duo.mount(apiFor());
          match.view.update(room.durumVeri || {}, room);
        } else {
          renderLobby(opOn);
        }
        return;
      }
      if (room.oyunNo !== match.no) {
        destroyMatch();
        st.innerHTML = "";
        sync();
        return;
      }
      match.view.update(room.durumVeri || {}, room);
      if (room.durum === "bitti" && room.sonuc) {
        if (loggedNo !== match.no) {
          loggedNo = match.no;
          const k = room.sonuc.kazanan;
          log(`Oyun Bitti: ${g.ad}`, k === "berabere" ? "Berabere." : (k === me.rol ? "Kazandı." : "Kaybetti.") + (room.sonuc.detay ? " " + room.sonuc.detay : ""));
        }
        if (!overlay || overlay.dataset.no !== String(match.no)) {
          showOverlay((o) => {
            o.dataset.no = String(match.no);
            const k = room.sonuc.kazanan;
            o.append(el("div", "ek-big", g.coop ? "💞" : k === "berabere" ? "🤝" : k === me.rol ? "🎉" : "😅"),
              el("div", "ek-sub", g.coop ? "Birlikte başardınız!" : k === "berabere" ? "Berabere!" : k === me.rol ? "Kazandın!" : `${nameOf(opp)} kazandı!`));
            if (room.sonuc.detay) o.appendChild(el("div", "ek-sub", room.sonuc.detay));
            const btns = el("div", "ek-row-btns");
            const again = el("button", "ek-btn ek-btn-pri", "Tekrar Oyna");
            again.type = "button"; again.addEventListener("click", startNew);
            const close = el("button", "ek-btn", "Kapat");
            close.type = "button"; close.addEventListener("click", closeGame);
            btns.append(again, close);
            o.appendChild(btns);
          });
        }
      } else if (!opOn) {
        if (!overlay || overlay.dataset.no !== "away") {
          showOverlay((o) => {
            o.dataset.no = "away";
            o.append(el("div", "ek-big", "📡"), el("div", "ek-sub", `${nameOf(opp)} bağlantıdan ayrıldı veya sayfayı kapattı. Dönerse oyun kaldığı yerden devam eder.`));
            const close = el("button", "ek-btn", "Odadan Çık");
            close.type = "button"; close.addEventListener("click", closeGame);
            o.appendChild(close);
          });
        }
      } else if (overlay) {
        clearOverlay();
      }
    }

    ref.on("value", (snap) => { room = snap.val() || {}; sync(); });
    const checkT = setInterval(sync, 2500);
    renderLobby(false);
    if (games.autoSolo && g.duo.tek) { games.autoSolo = false; startSolo(); }

    games.cleanup = () => {
      closed = true;
      clearInterval(beatT); clearInterval(checkT);
      stopSolo();
      ref.off("value");
      presence.remove();
      destroyMatch();
    };
  }

  /* --- Oyun 0: Yıldız Koşusu (3 şeritli sonsuz koşu) --- */
  function startKosu(st, ui) {
    const area = playArea(st);
    let W = 0, H = 0, horizon = 0, bottom = 0, cx = 0, laneW = 0, unit = 0;
    const FAR = 60;
    const cv = makeCanvas(area, 0, (w, h) => { W = w; H = h; horizon = H * 0.3; bottom = H * 0.93; cx = W / 2; laneW = W * 0.3; unit = Math.min(H * 0.2, W * 0.26); });
    const c = cv.c, ctx = cv.ctx;
    const stars = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * horizon * 0.95, r: Math.random() * 1.4 + 0.3, a: Math.random() }));
    const S = (z) => 1 / (1 + Math.max(z, -0.9) * 0.12);
    const P = (lx, z, h) => { const s = S(z); return { x: cx + lx * laneW * s, y: horizon + (bottom - horizon) * s - h * unit * s, s }; };

    let lane = 0, px = 0, jumpH = 0, jumpV = 0, slideT = 0;
    let speed = 12, elapsed = 0, dist = 0, coins = 0, sinceRow = -18, stripe = 0;
    let items = [], pops = [], over = false, flash = 0, raf = 0, endTimer = 0, last = performance.now();
    const G = 26;

    let lastHud = "";
    const hud = () => { const t = `🏃 ${Math.floor(dist)}  💖 ${coins}`; if (t !== lastHud) { lastHud = t; ui.hud(t); } };
    hud();
    const spr = (ch) => { const z = 96, cc = document.createElement("canvas"); cc.width = cc.height = z; const x = cc.getContext("2d"); x.font = "74px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, z / 2, z / 2 + 4); return cc; };
    const SP = { heart: spr("💖"), bunny: spr("🐰"), moon: spr("🌙") };
    let gc = null;

    function act(a) {
      if (over) return;
      if (a === "left") lane = Math.max(-1, lane - 1);
      else if (a === "right") lane = Math.min(1, lane + 1);
      else if (a === "up" && jumpH <= 0.001) { jumpV = Math.sqrt(2 * G * 1.25); slideT = 0; }
      else if (a === "down") { slideT = 0.65; if (jumpH > 0) jumpV = -14; }
    }
    const keyMap = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "up", w: "up", W: "up", " ": "up", ArrowDown: "down", s: "down", S: "down" };
    const kd = (e) => { const a = keyMap[e.key]; if (a) { e.preventDefault(); if (!e.repeat) act(a); } };
    window.addEventListener("keydown", kd);
    let sx = 0, sy = 0, down = false;
    c.addEventListener("pointerdown", (e) => { down = true; sx = e.clientX; sy = e.clientY; });
    c.addEventListener("pointerup", (e) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) { act("up"); return; }
      if (Math.abs(dx) > Math.abs(dy)) act(dx > 0 ? "right" : "left"); else act(dy > 0 ? "down" : "up");
    });

    function spawnRow() {
      const lanes = shuffle([-1, 0, 1]);
      const n = Math.random() < Math.min(0.6, 0.2 + elapsed / 90) ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const r = Math.random();
        items.push({ kind: "obs", lane: lanes[i], z: FAR, type: r < 0.38 ? "low" : r < 0.7 ? "high" : "block" });
      }
      if (Math.random() < 0.75) {
        const fl = lanes[n];
        for (let k = 0; k < 4; k++) items.push({ kind: "coin", lane: fl, z: FAR + k * 2.2, h: 0.45 });
      }
    }

    function drawObs(o) {
      const p = P(o.lane, o.z, 0), w = laneW * p.s * 0.82, x = p.x - w / 2;
      ctx.save();
      if (o.type === "low") {
        const h = unit * 0.5 * p.s;
        ctx.fillStyle = "#ec4899"; ctx.fillRect(x, p.y - h, w, h);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        for (let i = 0; i < 4; i++) ctx.fillRect(x + (i + 0.3) * w / 4, p.y - h, w / 10, h);
      } else if (o.type === "high") {
        const top = unit * 1.55 * p.s, low = unit * 0.85 * p.s, post = w * 0.08;
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(x, p.y - top, post, top); ctx.fillRect(x + w - post, p.y - top, post, top);
        ctx.fillStyle = "#7dd3fc"; ctx.fillRect(x, p.y - top, w, top - low);
      } else {
        const h = unit * 1.7 * p.s;
        ctx.fillStyle = "#8b5cf6";
        ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x + w * 0.1, p.y - h); ctx.lineTo(x + w * 0.9, p.y - h); ctx.lineTo(x + w, p.y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!gc || gc.H !== H) {
        const sky = ctx.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, "#050b1f"); sky.addColorStop(1, "#1e2a5c");
        const road = ctx.createLinearGradient(0, horizon, 0, H); road.addColorStop(0, "#1b2b63"); road.addColorStop(1, "#24387a");
        gc = { H, sky, road };
      }
      ctx.fillStyle = gc.sky; ctx.fillRect(0, 0, W, horizon + 2);
      stars.forEach(s => { ctx.fillStyle = `rgba(220,235,255,${0.35 + 0.5 * Math.abs(Math.sin(s.a + elapsed))})`; ctx.fillRect(s.x, s.y, s.r, s.r); });
      ctx.drawImage(SP.moon, W * 0.82 - unit * 0.22, horizon * 0.35 - unit * 0.22, unit * 0.44, unit * 0.44);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#081230"; ctx.fillRect(0, horizon, W, H - horizon);

      const a = P(-1.5, FAR, 0), b = P(1.5, FAR, 0), c2 = P(1.5, -0.6, 0), d = P(-1.5, -0.6, 0);
      ctx.fillStyle = gc.road;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(155,214,255,.55)"; ctx.lineWidth = 2;
      [[-1.5], [1.5]].forEach(([lx]) => { const f = P(lx, FAR, 0), n = P(lx, -0.6, 0); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(n.x, n.y); ctx.stroke(); });
      ctx.fillStyle = "rgba(199,226,255,.35)";
      for (let z = -(stripe % 4); z < FAR; z += 4) {
        [-0.5, 0.5].forEach(lx => {
          const p1 = P(lx, z, 0), p2 = P(lx, z + 1.6, 0);
          const w1 = 3 * p1.s, w2 = 3 * p2.s;
          ctx.beginPath(); ctx.moveTo(p1.x - w1, p1.y); ctx.lineTo(p1.x + w1, p1.y); ctx.lineTo(p2.x + w2, p2.y); ctx.lineTo(p2.x - w2, p2.y); ctx.closePath(); ctx.fill();
        });
      }

      items.slice().sort((m, n) => n.z - m.z).forEach(o => {
        if (o.z > FAR || o.z < -1.2) return;
        if (o.kind === "obs") drawObs(o);
        else {
          const p = P(o.lane, o.z, o.h + Math.sin(elapsed * 5 + o.z) * 0.06);
          const q = unit * 0.46 * p.s;
          ctx.drawImage(SP.heart, p.x - q / 2, p.y - q / 2, q, q);
        }
      });

      const g = P(px, 0, 0);
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(g.x, g.y, unit * 0.28 / (1 + jumpH * 0.5), unit * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      const pp = P(px, 0, jumpH + 0.38);
      ctx.save();
      ctx.translate(pp.x, pp.y + (slideT > 0 ? unit * 0.2 : 0));
      const bob = jumpH > 0 || slideT > 0 ? 0 : Math.sin(elapsed * 18) * 0.05;
      ctx.scale(1, slideT > 0 ? 0.55 : 1 + bob);
      ctx.drawImage(SP.bunny, -unit * 0.42, -unit * 0.42, unit * 0.84, unit * 0.84);
      ctx.restore();

      ctx.font = `bold ${Math.round(unit * 0.16)}px sans-serif`;
      pops.forEach(p => { ctx.fillStyle = `rgba(253,230,138,${Math.max(0, p.t)})`; ctx.fillText(p.txt, p.x, p.y); });

      if (flash > 0) { ctx.fillStyle = `rgba(244,63,94,${flash * 0.6})`; ctx.fillRect(0, 0, W, H); }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!over) {
        elapsed += dt;
        speed = Math.min(32, 12 + elapsed * 0.35);
        const step = speed * dt;
        dist += step * 0.5;
        stripe += step;
        sinceRow += step;
        const gap = 11 + speed * 0.3;
        if (sinceRow >= gap) { sinceRow = 0; spawnRow(); }

        px += (lane - px) * Math.min(1, dt * 14);
        if (jumpV !== 0 || jumpH > 0) { jumpH += jumpV * dt; jumpV -= G * dt; if (jumpH <= 0) { jumpH = 0; jumpV = 0; } }
        if (slideT > 0) slideT -= dt;

        const myLane = Math.round(px);
        items = items.filter(o => {
          o.z -= step;
          if (o.z < -1.5) return false;
          if (o.lane !== myLane) return true;
          if (o.kind === "coin" && Math.abs(o.z) < 0.7) {
            coins++;
            const p = P(px, 0, 1.2);
            pops.push({ x: p.x, y: p.y, t: 0.7, txt: "+10" });
            return false;
          }
          if (o.kind === "obs" && o.z < 0.6 && o.z > -0.6 && !o.hit) {
            const safe = (o.type === "low" && jumpH > 0.55) || (o.type === "high" && slideT > 0);
            if (!safe) {
              o.hit = true; over = true; flash = 1;
              endTimer = setTimeout(() => ui.finish(Math.floor(dist) + coins * 10, `${Math.floor(dist)} m koştun · ${coins} 💖`), 650);
            }
          }
          return true;
        });
        hud();
      } else if (flash > 0) {
        flash = Math.max(0, flash - dt * 1.5);
      }
      pops = pops.filter(p => { p.t -= dt; p.y -= 40 * dt; return p.t > 0; });
      draw();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); clearTimeout(endTimer); window.removeEventListener("keydown", kd); };
  }

  /* --- Oyun 2: Hafıza Kartları --- */
  function startHafiza(st, ui) {
    const pool = ["🐱", "🐶", "🦊", "🐼", "🐰", "🐻", "🐨", "🐧", "🦋", "🌸", "🍓", "🍒", "🌙", "⭐", "🎈", "🧁", "🌻", "🧸"];
    const deck = shuffle([...shuffle(pool).slice(0, 8)].flatMap(e => [e, e]));
    const grid = el("div", "ek-mem");
    st.appendChild(grid);
    let first = null, lock = false, moves = 0, matched = 0;
    const t0 = performance.now();
    const secs = () => Math.round((performance.now() - t0) / 1000);
    const draw = () => ui.hud(`🔁 ${moves} hamle · ⏱ ${secs()} sn`);
    draw();
    const timer = setInterval(draw, 1000);
    const timeouts = [];

    deck.forEach(e => {
      const b = el("button", "ek-card", e);
      b.type = "button";
      b.addEventListener("click", () => {
        if (lock || b.classList.contains("done") || b === first) return;
        b.classList.add("open");
        if (!first) { first = b; return; }
        moves++;
        draw();
        if (first.textContent === b.textContent) {
          first.classList.add("done"); b.classList.add("done");
          first = null; matched += 2;
          if (matched === deck.length) timeouts.push(setTimeout(() => ui.finish(moves, `${secs()} saniyede bitirdin`), 450));
        } else {
          lock = true;
          const a = first;
          first = null;
          timeouts.push(setTimeout(() => { a.classList.remove("open"); b.classList.remove("open"); lock = false; }, 750));
        }
      });
      grid.appendChild(b);
    });
    return () => { clearInterval(timer); timeouts.forEach(clearTimeout); };
  }

  /* --- Oyun 3: Refleks --- */
  function startRefleks(st, ui) {
    const ROUNDS = 5;
    const area = el("div", "ek-ref idle");
    const big = el("div", "ek-big", "👆");
    const sub = el("div", "ek-sub", "Hazır olunca dokun. Kırmızıda bekle, yeşil olunca hemen dokun!");
    area.append(big, sub);
    st.appendChild(area);
    const times = [];
    let state = "idle", goAt = 0, timer = 0;
    const draw = () => ui.hud(`Tur ${Math.min(times.length + 1, ROUNDS)}/${ROUNDS}`);
    draw();

    function arm() {
      state = "wait";
      area.className = "ek-ref wait";
      big.textContent = "⏳";
      sub.textContent = "Bekle...";
      timer = setTimeout(() => {
        state = "go";
        area.className = "ek-ref go";
        big.textContent = "ŞİMDİ!";
        sub.textContent = "";
        goAt = performance.now();
      }, 1200 + Math.random() * 2600);
    }

    area.addEventListener("pointerdown", () => {
      if (state === "idle" || state === "shown") { arm(); return; }
      if (state === "wait") {
        clearTimeout(timer);
        state = "shown";
        area.className = "ek-ref idle";
        big.textContent = "😅";
        sub.textContent = "Erken bastın! Bu tur sayılmadı. Tekrar dokun.";
        return;
      }
      if (state === "go") {
        const ms = Math.round(performance.now() - goAt);
        times.push(ms);
        draw();
        if (times.length >= ROUNDS) {
          const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
          state = "done";
          ui.finish(avg, `Turlar: ${times.join(", ")} ms`);
          return;
        }
        state = "shown";
        area.className = "ek-ref idle";
        big.textContent = `${ms} ms`;
        sub.textContent = "Sonraki tur için dokun.";
      }
    });
    return () => clearTimeout(timer);
  }

  /* --- Oyun 4: Balon Patlat --- */
  function startBalon(st, ui) {
    const DURATION = 30;
    let score = 0, balloons = [], spawnT = 0, elapsed = 0, last = performance.now(), raf = 0;
    const hues = [0, 40, 90, 180, 220, 280, 320];
    const draw = () => ui.hud(`🎈 ${score} · ⏱ ${Math.max(0, Math.ceil(DURATION - elapsed))} sn`);
    draw();

    function spawn() {
      const W = st.clientWidth, H = st.clientHeight;
      const star = Math.random() < 0.1;
      const b = el("div", "ek-balloon", star ? "⭐" : "🎈");
      const x = 10 + Math.random() * (W - 60);
      if (!star) b.style.filter = `hue-rotate(${hues[Math.floor(Math.random() * hues.length)]}deg)`;
      const obj = { el: b, x, y: H + 10, vy: (star ? 170 : 90) + Math.random() * 60 + elapsed * 3, wob: Math.random() * 6.28, star };
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (obj.dead) return;
        obj.dead = true;
        const p = star ? 3 : 1;
        score += p;
        draw();
        const pop = el("div", "ek-pop", "+" + p);
        pop.style.left = obj.x + 14 + "px"; pop.style.top = obj.y + "px";
        st.appendChild(pop);
        setTimeout(() => pop.remove(), 700);
        b.textContent = "💥";
        setTimeout(() => b.remove(), 160);
      });
      st.appendChild(b);
      balloons.push(obj);
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; elapsed += dt;
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.28, 0.6 - elapsed * 0.01); }
      balloons = balloons.filter(o => {
        if (o.dead) return false;
        o.y -= o.vy * dt; o.wob += dt * 2;
        o.el.style.transform = `translate(${o.x + Math.sin(o.wob) * 8}px, ${o.y}px)`;
        if (o.y < -60) { o.el.remove(); return false; }
        return true;
      });
      if (Math.ceil(DURATION - elapsed) !== Math.ceil(DURATION - elapsed + dt)) draw();
      if (elapsed >= DURATION) { ui.finish(score, "30 saniyede"); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }


  /* ================= ORTAK OYUN YARDIMCILARI ================= */
  function loop(fn) {
    let raf = 0, last = performance.now(), stop = false;
    const f = (t) => {
      if (stop) return;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
      last = t;
      fn(dt);
      if (!stop) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => { stop = true; cancelAnimationFrame(raf); };
  }
  function onKeys(map) {
    const kd = (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const fn = map[e.key];
      if (fn) { e.preventDefault(); if (!e.repeat || fn.repeat) fn(e); }
    };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }
  const rep = (f) => { const g = () => f(); g.repeat = true; return g; };
  function onSwipe(c, cb, tapCb, th) {
    th = th || 26;
    let sx = 0, sy = 0, dn = false, moved = false;
    c.addEventListener("pointerdown", (e) => { dn = true; moved = false; sx = e.clientX; sy = e.clientY; });
    c.addEventListener("pointermove", (e) => {
      if (!dn) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= th) {
        moved = true; sx = e.clientX; sy = e.clientY;
        cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
      }
    });
    c.addEventListener("pointerup", () => { if (dn && !moved && tapCb) tapCb(); dn = false; });
    c.addEventListener("pointercancel", () => { dn = false; });
  }
  const dpad = (f) => [
    { label: "◀", fn: () => f("left") }, { label: "▲", fn: () => f("up") },
    { label: "▼", fn: () => f("down") }, { label: "▶", fn: () => f("right") }
  ];
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  const rnd = (n) => Math.floor(Math.random() * n);

  /* --- Kalp Yakala (yeniden yazıldı: boyut değişse de ekran kararmaz) --- */
  function startKalp(st, ui) {
    const area = playArea(st);
    let W = 0, H = 0;
    const cv = makeCanvas(area, 0, (w, h) => { W = w; H = h; });
    const c = cv.c, ctx = cv.ctx;
    let bx = W / 2, target = W / 2, score = 0, lives = 3, items = [], pops = [], spawnT = 0.4, elapsed = 0, hitFlash = 0, ended = false;
    const keys = {};
    const setT = (e) => { const r = c.getBoundingClientRect(); target = clamp(e.clientX - r.left, 26, W - 26); };
    c.addEventListener("pointermove", setT);
    c.addEventListener("pointerdown", setT);
    const kd = (e) => {
      const m = { ArrowLeft: "L", a: "L", ArrowRight: "R", d: "R" }[e.key];
      if (m) { keys[m] = e.type === "keydown"; e.preventDefault(); }
    };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", kd);
    const hudDraw = () => ui.hud(`💖 ${score}   ${"❤️".repeat(Math.max(0, lives))}${"🤍".repeat(3 - Math.max(0, lives))}`);
    hudDraw();
    function spawn() {
      const r = Math.random();
      const bad = Math.min(0.34, 0.14 + elapsed / 150);
      const type = r < 0.1 ? "gold" : r < 0.1 + bad ? "bad" : "heart";
      const speed = (H * 0.3 + Math.min(elapsed * 6, H * 0.5)) * (0.85 + Math.random() * 0.3);
      items.push({ x: 22 + Math.random() * Math.max(10, W - 44), y: -20, vy: speed, type, rot: (Math.random() - 0.5) * 0.6 });
    }
    const stop = loop((dt) => {
      if (!W || !H) return;
      const by = H - Math.max(36, H * 0.08);
      elapsed += dt;
      if (keys.L) target -= W * 1.1 * dt;
      if (keys.R) target += W * 1.1 * dt;
      target = clamp(target, 26, W - 26);
      bx += (target - bx) * Math.min(1, dt * 16);
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.3, 0.85 - elapsed * 0.012); }
      items = items.filter(it => {
        it.y += it.vy * dt;
        if (it.y > by - 20 && it.y < by + 16 && Math.abs(it.x - bx) < 38) {
          if (it.type === "bad") { lives--; hitFlash = 0; pops.push({ x: it.x, y: by - 30, t: 0.8, txt: "-1 ❤️" }); }
          else { const p = it.type === "gold" ? 3 : 1; score += p; pops.push({ x: it.x, y: by - 30, t: 0.7, txt: "+" + p }); }
          hudDraw();
          return false;
        }
        return it.y < H + 30;
      });
      const d = cv.dpr || 1;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(8,18,44,.9)"; ctx.fillRect(0, 0, W, H);
      ctx.font = "30px serif";
      items.forEach(it => {
        ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
        ctx.fillText(it.type === "bad" ? "💔" : it.type === "gold" ? "💝" : "💖", 0, 0);
        ctx.restore();
      });
      ctx.font = "44px serif";
      ctx.fillText("🧺", bx, by);
      ctx.font = "bold 16px sans-serif";
      pops = pops.filter(p => {
        p.t -= dt; p.y -= 40 * dt;
        ctx.fillStyle = `rgba(253,230,138,${Math.max(0, Math.min(1, p.t))})`;
        ctx.fillText(p.txt, p.x, p.y);
        return p.t > 0;
      });
      if (lives <= 0 && !ended) { ended = true; ui.finish(score, `${Math.round(elapsed)} saniye dayandın`); }
    });
    return () => { stop(); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", kd); };
  }

  /* --- Tatlı Yılan --- */
  function startYilan(st, ui) {
    const MODES = [
      { ad: "Kolay", ikon: "🌱", info: "duvardan geçersin, yavaş", wrap: true, base: 0.2, min: 0.12, step: 0.002, mult: 1 },
      { ad: "Orta", ikon: "🔥", info: "duvar çarpar, normal hız", wrap: false, base: 0.15, min: 0.065, step: 0.003, mult: 2 },
      { ad: "Zor", ikon: "⚡", info: "duvar çarpar, çok hızlı", wrap: false, base: 0.105, min: 0.045, step: 0.004, mult: 3 }
    ];
    let inner = null, dead = false;
    st.innerHTML = "";
    const box = el("div", "ek-center");
    box.appendChild(el("div", "ek-big", "🐍"));
    box.appendChild(el("div", "", "Zorluğu seç (puan çarpanı: Kolay ×1, Orta ×2, Zor ×3)"));
    MODES.forEach(M => {
      const b = el("button", "ek-btn ek-btn-pri", `${M.ikon} ${M.ad} · ${M.info}`);
      b.type = "button";
      b.addEventListener("click", () => { if (!dead && !inner) inner = yilanRun(st, ui, M); });
      box.appendChild(b);
    });
    st.appendChild(box);
    return () => { dead = true; if (inner) inner(); };
  }
  function yilanRun(st, ui, M) {
    const N = 18;
    let dirFn = () => {};
    const area = playArea(st, dpad((d) => dirFn(d)));
    const cv = makeCanvas(area, 1);
    const ctx = cv.ctx;
    let snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }], d = { x: 1, y: 0 }, nd = d, food = null, score = 0, acc = 0, over = false, endT = 0;
    const place = () => { do { food = { x: rnd(N), y: rnd(N) }; } while (snake.some(s => s.x === food.x && s.y === food.y)); };
    place();
    const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    dirFn = (a) => { const v = D[a]; if (!v || (v[0] === -d.x && v[1] === -d.y)) return; nd = { x: v[0], y: v[1] }; };
    const offKeys = onKeys({ ArrowLeft: () => dirFn("left"), ArrowRight: () => dirFn("right"), ArrowUp: () => dirFn("up"), ArrowDown: () => dirFn("down"), a: () => dirFn("left"), d: () => dirFn("right"), w: () => dirFn("up"), s: () => dirFn("down") });
    onSwipe(cv.c, dirFn, null, 18);
    const hudDraw = () => ui.hud(`${M.ikon} ${M.ad} · 🍎 ${score}`);
    hudDraw();
    function tick() {
      d = nd;
      const h = { x: snake[0].x + d.x, y: snake[0].y + d.y };
      if (M.wrap) { h.x = (h.x + N) % N; h.y = (h.y + N) % N; }
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(s => s.x === h.x && s.y === h.y)) {
        over = true;
        endT = setTimeout(() => ui.finish(score * M.mult, `${M.ad} · ${score} elma · ${snake.length} boyunda`), 600);
        return;
      }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) { score++; hudDraw(); place(); } else snake.pop();
    }
    const stop = loop((dt) => {
      if (!over) { acc += dt; const iv = Math.max(M.min, M.base - score * M.step); while (acc >= iv && !over) { acc -= iv; tick(); } }
      const S = cv.W, cs = S / N;
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = "#0a1630"; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = "rgba(147,197,253,.08)";
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) ctx.fillRect(i * cs, j * cs, cs, cs);
      { const fx = (food.x + 0.5) * cs, fy = (food.y + 0.55) * cs, fr = cs * 0.38;
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(fx - fr * 0.35, fy - fr * 0.35, fr * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#a16207"; ctx.lineWidth = Math.max(2, cs * 0.07); ctx.beginPath(); ctx.moveTo(fx, fy - fr * 0.85); ctx.lineTo(fx + fr * 0.15, fy - fr * 1.3); ctx.stroke();
        ctx.fillStyle = "#4ade80"; ctx.beginPath(); ctx.ellipse(fx + fr * 0.5, fy - fr * 1.1, fr * 0.4, fr * 0.2, -0.5, 0, Math.PI * 2); ctx.fill(); }
      snake.forEach((s, i) => {
        ctx.fillStyle = over ? "#f87171" : i === 0 ? "#fde68a" : `hsl(${160 - Math.min(i, 30) * 2},70%,${58 - Math.min(i, 30) * 0.5}%)`;
        rrect(ctx, s.x * cs + 1, s.y * cs + 1, cs - 2, cs - 2, cs * 0.3); ctx.fill();
      });
    });
    return () => { stop(); offKeys(); clearTimeout(endT); };
  }

  /* --- Kanat Çırp --- */
  function startKanat(st, ui) {
    const area = playArea(st);
    const cv = makeCanvas(area, 0);
    const ctx = cv.ctx;
    const GRAV = 2.4, FLAP = -0.78, SPEED = 0.42, GAP = 0.29, PW = 0.14, SPACE = 0.66, R = 0.033;
    let y = 0.45, vy = 0, started = false, over = false, score = 0, pipes = [], t = 0, endT = 0, nextX = 1.4;
    const flap = () => { if (over) return; started = true; vy = FLAP; };
    cv.c.addEventListener("pointerdown", (e) => { e.preventDefault(); flap(); });
    const offKeys = onKeys({ " ": flap, ArrowUp: flap, w: flap });
    const hudDraw = () => ui.hud(`🐤 ${score}`);
    hudDraw();
    const stop = loop((dt) => {
      const H = cv.H, W = cv.W, vw = W / H, bx = vw * 0.28;
      t += dt;
      if (started && !over) {
        vy += GRAV * dt; y += vy * dt;
        pipes.forEach(p => { p.x -= SPEED * dt; });
        nextX -= SPEED * dt;
        while (nextX < vw + 0.4) { pipes.push({ x: nextX, gy: 0.22 + Math.random() * 0.5, passed: false }); nextX += SPACE; }
        pipes = pipes.filter(p => p.x > -PW - 0.1);
        pipes.forEach(p => {
          if (!p.passed && p.x + PW < bx) { p.passed = true; score++; hudDraw(); }
          if (bx + R > p.x && bx - R < p.x + PW && (y - R < p.gy - GAP / 2 || y + R > p.gy + GAP / 2)) over = true;
        });
        if (y + R > 0.96 || y - R < 0) over = true;
        if (over) endT = setTimeout(() => ui.finish(score, `${score} sütun geçtin`), 650);
      } else if (!started) y = 0.45 + Math.sin(t * 4) * 0.02;
      else { vy += GRAV * dt; y = Math.min(0.96 - R, y + vy * dt); }
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(30,64,140,.55)"); g.addColorStop(1, "rgba(10,20,50,.2)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      pipes.forEach(p => {
        const x = p.x * H, w = PW * H, top = (p.gy - GAP / 2) * H, bot = (p.gy + GAP / 2) * H;
        ctx.fillStyle = "#34d399"; ctx.fillRect(x, 0, w, top); ctx.fillRect(x, bot, w, H - bot);
        ctx.fillStyle = "#059669"; ctx.fillRect(x - 4, top - 14, w + 8, 14); ctx.fillRect(x - 4, bot, w + 8, 14);
      });
      ctx.fillStyle = "rgba(15,40,80,.9)"; ctx.fillRect(0, 0.96 * H, W, H * 0.04);
      ctx.save(); ctx.translate(bx * H, y * H); ctx.rotate(clamp(vy * 0.5, -0.5, 1.1));
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${R * 2.7 * H}px serif`; ctx.fillText("🐤", 0, 0); ctx.restore();
      if (!started) { ctx.fillStyle = "rgba(238,244,255,.9)"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Dokun veya boşluğa bas", W / 2, H * 0.68); }
    });
    return () => { stop(); offKeys(); clearTimeout(endT); };
  }

  /* --- Birleştir 2048 --- */
  function startBirlestir(st, ui) {
    let mv = () => {};
    const area = playArea(st, dpad((d) => mv(d)));
    const cv = makeCanvas(area, 1);
    const ctx = cv.ctx;
    let grid = Array(16).fill(0), score = 0, over = false, endT = 0, best = 0;
    const add = () => { const e = []; grid.forEach((v, i) => { if (!v) e.push(i); }); if (e.length) grid[e[rnd(e.length)]] = Math.random() < 0.9 ? 2 : 4; };
    add(); add();
    const hudDraw = () => ui.hud(`🔢 ${score}`);
    hudDraw();
    function slide(line) {
      const a = line.filter(Boolean); let gain = 0;
      for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; gain += a[i]; a.splice(i + 1, 1); }
      while (a.length < 4) a.push(0);
      return { a, gain };
    }
    const canMove = () => grid.some((v, i) => !v || (i % 4 < 3 && v === grid[i + 1]) || (i < 12 && v === grid[i + 4]));
    mv = (name) => {
      if (over) return;
      const dir = { left: 0, right: 1, up: 2, down: 3 }[name];
      let moved = false, gain = 0; const ng = grid.slice();
      for (let k = 0; k < 4; k++) {
        const idx = [0, 1, 2, 3].map(j => dir < 2 ? k * 4 + j : j * 4 + k);
        if (dir === 1 || dir === 3) idx.reverse();
        const r = slide(idx.map(i => grid[i]));
        idx.forEach((i, j) => { if (ng[i] !== r.a[j]) moved = true; ng[i] = r.a[j]; });
        gain += r.gain;
      }
      if (!moved) return;
      grid = ng; score += gain; best = Math.max(best, ...grid); add(); hudDraw();
      if (!canMove()) { over = true; endT = setTimeout(() => ui.finish(score, `En büyük kutu: ${best}`), 900); }
    };
    const offKeys = onKeys({ ArrowLeft: () => mv("left"), ArrowRight: () => mv("right"), ArrowUp: () => mv("up"), ArrowDown: () => mv("down"), a: () => mv("left"), d: () => mv("right"), w: () => mv("up"), s: () => mv("down") });
    onSwipe(cv.c, mv, null, 30);
    const COL = { 2: "#bfdbfe", 4: "#93c5fd", 8: "#fcd34d", 16: "#fdba74", 32: "#fb923c", 64: "#f87171", 128: "#f472b6", 256: "#e879f9", 512: "#a78bfa", 1024: "#818cf8", 2048: "#34d399" };
    const stop = loop(() => {
      const S = cv.W, pad = S * 0.025, cs = (S - pad * 5) / 4;
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = "rgba(8,18,44,.92)"; rrect(ctx, 0, 0, S, S, 14); ctx.fill();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      grid.forEach((v, i) => {
        const x = pad + (i % 4) * (cs + pad), y = pad + Math.floor(i / 4) * (cs + pad);
        ctx.fillStyle = v ? (COL[v] || "#34d399") : "rgba(147,197,253,.08)";
        rrect(ctx, x, y, cs, cs, 10); ctx.fill();
        if (v) { ctx.fillStyle = "#0f172a"; ctx.font = `bold ${cs * (v > 999 ? 0.3 : v > 99 ? 0.38 : 0.46)}px sans-serif`; ctx.fillText(String(v), x + cs / 2, y + cs / 2 + 1); }
      });
    });
    return () => { stop(); offKeys(); clearTimeout(endT); };
  }

  /* --- Blok Yağmuru --- */
  function startBlok(st, ui) {
    const COLS = 10, ROWS = 18;
    const SHAPES = {
      I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
      S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
    };
    const COLORS = { I: "#67e8f9", O: "#fde68a", T: "#c4b5fd", S: "#86efac", Z: "#fca5a5", J: "#93c5fd", L: "#fdba74" };
    const rot = (m) => m[0].map((_, i) => m.map(r => r[i]).reverse());
    let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), cur = null, bag = [], score = 0, lines = 0, over = false, acc = 0, endT = 0;
    const next = () => { if (!bag.length) bag = shuffle(Object.keys(SHAPES)); const k = bag.pop(); return { k, m: SHAPES[k].map(r => r.slice()), x: Math.floor((COLS - SHAPES[k][0].length) / 2), y: 0 }; };
    const fits = (m, x, y) => m.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < COLS && y + j < ROWS && !(y + j >= 0 && board[y + j][x + i]))));
    const hudDraw = () => ui.hud(`🧱 ${score} · ${lines} satır`);
    function spawn() { cur = next(); if (!fits(cur.m, cur.x, cur.y)) { over = true; endT = setTimeout(() => ui.finish(score, `${lines} satır`), 700); } }
    function lock() {
      cur.m.forEach((r, j) => r.forEach((v, i) => { if (v && cur.y + j >= 0) board[cur.y + j][cur.x + i] = cur.k; }));
      let n = 0;
      board = board.filter(r => { if (r.every(Boolean)) { n++; return false; } return true; });
      while (board.length < ROWS) board.unshift(Array(COLS).fill(null));
      if (n) { lines += n; score += [0, 100, 300, 500, 800][n] * (1 + Math.floor(lines / 10)); }
      hudDraw(); spawn();
    }
    const left = () => { if (!over && fits(cur.m, cur.x - 1, cur.y)) cur.x--; };
    const right = () => { if (!over && fits(cur.m, cur.x + 1, cur.y)) cur.x++; };
    const down = () => { if (over) return; if (fits(cur.m, cur.x, cur.y + 1)) { cur.y++; score += 1; } else lock(); acc = 0; };
    const rotate = () => { if (over) return; const m = rot(cur.m); for (const dx of [0, -1, 1, -2, 2]) if (fits(m, cur.x + dx, cur.y)) { cur.m = m; cur.x += dx; return; } };
    const drop = () => { if (over) return; let n = 0; while (fits(cur.m, cur.x, cur.y + 1)) { cur.y++; n++; } score += n * 2; lock(); acc = 0; };
    const area = playArea(st, [
      { label: "◀", fn: left, hold: 110 }, { label: "⟳", fn: rotate }, { label: "▼", fn: down, hold: 70 }, { label: "▶", fn: right, hold: 110 }, { label: "⤓", fn: drop }
    ]);
    const cv = makeCanvas(area, COLS / ROWS);
    const ctx = cv.ctx;
    const offKeys = onKeys({ ArrowLeft: rep(left), ArrowRight: rep(right), ArrowDown: rep(down), ArrowUp: rotate, w: rotate, " ": drop, a: rep(left), d: rep(right), s: rep(down) });
    onSwipe(cv.c, (a) => { if (a === "left") left(); else if (a === "right") right(); else if (a === "down") down(); }, rotate, 28);
    spawn(); hudDraw();
    const stop = loop((dt) => {
      if (!over) { acc += dt; const iv = Math.max(0.07, 0.8 - Math.floor(lines / 10) * 0.07); if (acc >= iv) { acc = 0; if (fits(cur.m, cur.x, cur.y + 1)) cur.y++; else lock(); } }
      const W = cv.W, H = cv.H, cs = W / COLS;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(8,18,44,.92)"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(147,197,253,.07)"; ctx.lineWidth = 1;
      for (let i = 1; i < COLS; i++) { ctx.beginPath(); ctx.moveTo(i * cs, 0); ctx.lineTo(i * cs, H); ctx.stroke(); }
      for (let j = 1; j < ROWS; j++) { ctx.beginPath(); ctx.moveTo(0, j * cs); ctx.lineTo(W, j * cs); ctx.stroke(); }
      const cell = (x, y, k, a) => { ctx.globalAlpha = a || 1; ctx.fillStyle = COLORS[k]; rrect(ctx, x * cs + 1, y * cs + 1, cs - 2, cs - 2, cs * 0.2); ctx.fill(); ctx.globalAlpha = 1; };
      board.forEach((r, j) => r.forEach((k, i) => { if (k) cell(i, j, k); }));
      if (cur && !over) {
        let gy = cur.y; while (fits(cur.m, cur.x, gy + 1)) gy++;
        cur.m.forEach((r, j) => r.forEach((v, i) => { if (v) cell(cur.x + i, gy + j, cur.k, 0.18); }));
        cur.m.forEach((r, j) => r.forEach((v, i) => { if (v) cell(cur.x + i, cur.y + j, cur.k); }));
      }
    });
    return () => { stop(); offKeys(); clearTimeout(endT); };
  }

  /* ================= İKİ KİŞİLİK OYUNLAR ================= */
  function duoShell(api) {
    const root = el("div", "ek-duo");
    const status = el("div", "ek-duo-status");
    const body = el("div", "ek-duo-body");
    root.append(status, body);
    api.stage.appendChild(root);
    return { root, status, body };
  }
  const ROLCH = { yonetici: "y", kullanici: "k" };
  const winLines = (w, h, n) => {
    const out = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(([dx, dy]) => {
      const l = [];
      for (let k = 0; k < n; k++) { const xx = x + dx * k, yy = y + dy * k; if (xx < 0 || yy < 0 || xx >= w || yy >= h) return; l.push(yy * w + xx); }
      out.push(l);
    });
    return out;
  };
  const rolOf = (ch) => (ch === "y" ? "yonetici" : "kullanici");

  const XOX = {
    init: () => ({ b: "---------", turn: Math.random() < 0.5 ? "kullanici" : "yonetici" }),
    mount(api) {
      const sh = duoShell(api);
      const grid = el("div", "ek-ttt");
      sh.body.appendChild(grid);
      const cells = [];
      let cur = {};
      const lines = winLines(3, 3, 3);
      const winner = (b) => { for (const l of lines) { const a = b[l[0]]; if (a !== "-" && l.every(i => b[i] === a)) return { ch: a, l }; } return null; };
      for (let i = 0; i < 9; i++) {
        const b = el("button", "ek-ttt-c"); b.type = "button";
        b.addEventListener("click", () => {
          const b2 = cur.b || "---------";
          if (cur.turn !== api.me.rol || b2[i] !== "-" || winner(b2)) return;
          api.set({ b: b2.slice(0, i) + ROLCH[api.me.rol] + b2.slice(i + 1), turn: api.opp });
        });
        grid.appendChild(b); cells.push(b);
      }
      return {
        update(d) {
          cur = d;
          const b = d.b || "---------";
          const w = winner(b);
          cells.forEach((c, i) => { c.textContent = b[i] === "y" ? "✕" : b[i] === "k" ? "◯" : ""; c.className = "ek-ttt-c" + (b[i] === "y" ? " x" : b[i] === "k" ? " o" : "") + (w && w.l.includes(i) ? " win" : ""); });
          const myCh = api.me.rol === "yonetici" ? "✕" : "◯";
          sh.status.textContent = w ? "" : (d.turn === api.me.rol ? `Sıra sende (${myCh})` : `Sıra ${api.names[api.opp]}'de...`);
          api.hud(`Sen: ${myCh}`);
          if (api.host) {
            if (w) api.finish(rolOf(w.ch));
            else if (!b.includes("-")) api.finish("berabere");
          }
        },
        destroy() {}
      };
    }
  };

  const DORT = {
    init: () => ({ b: ".".repeat(42), turn: Math.random() < 0.5 ? "kullanici" : "yonetici" }),
    mount(api) {
      const W = 7, H = 6, lines = winLines(W, H, 4);
      const sh = duoShell(api);
      const grid = el("div", "ek-c4");
      sh.body.appendChild(grid);
      const cells = [];
      let cur = {};
      const winner = (b) => { for (const l of lines) { const a = b[l[0]]; if (a !== "." && l.every(i => b[i] === a)) return { ch: a, l }; } return null; };
      for (let i = 0; i < W * H; i++) {
        const c = el("button", "ek-c4-c"); c.type = "button";
        const col = i % W;
        c.addEventListener("click", () => {
          const b = cur.b || ".".repeat(42);
          if (cur.turn !== api.me.rol || winner(b)) return;
          for (let r = H - 1; r >= 0; r--) if (b[r * W + col] === ".") {
            const idx = r * W + col;
            api.set({ b: b.slice(0, idx) + ROLCH[api.me.rol] + b.slice(idx + 1), turn: api.opp });
            return;
          }
        });
        grid.appendChild(c); cells.push(c);
      }
      return {
        update(d) {
          cur = d;
          const b = d.b || ".".repeat(42);
          const w = winner(b);
          cells.forEach((c, i) => { c.className = "ek-c4-c" + (b[i] === "y" ? " y" : b[i] === "k" ? " k" : "") + (w && w.l.includes(i) ? " win" : ""); });
          const mine = api.me.rol === "yonetici" ? "🟡" : "🔴";
          sh.status.textContent = w ? "" : (d.turn === api.me.rol ? `Sıra sende ${mine}` : `Sıra ${api.names[api.opp]}'de...`);
          api.hud(`Sen: ${mine}`);
          if (api.host) {
            if (w) api.finish(rolOf(w.ch));
            else if (!b.includes(".")) api.finish("berabere");
          }
        },
        destroy() {}
      };
    }
  };

  const TAP = {
    init: (c) => ({ t0: c.now() + 4000, dur: 10000 }),
    mount(api) {
      const sh = duoShell(api);
      const big = el("button", "ek-tap-btn wait", "Hazırlan..."); big.type = "button";
      const bars = el("div", "ek-tap-bars");
      const mk = (label) => { const w = el("div", "ek-tap-row"); const l = el("span", null, label); const t = el("div", "ek-tap-track"); const f = el("div", "ek-tap-fill"); t.appendChild(f); const n = el("b", null, "0"); w.append(l, t, n); bars.appendChild(w); return { f, n }; };
      const me = mk("Sen"), op = mk(api.names[api.opp]);
      sh.body.append(bars, big);
      let cur = {}, mine = 0, lastSent = -1, flushT = 0, sentFinal = false;
      const myKey = "n_" + api.me.rol, opKey = "n_" + api.opp;
      const flush = () => { if (mine !== lastSent) { lastSent = mine; api.set({ [myKey]: mine }); } };
      const tap = () => {
        const t0 = cur.t0, dur = cur.dur || 10000, t = api.now();
        if (!t0 || t < t0 || t > t0 + dur) return;
        mine++;
        big.classList.add("hit"); setTimeout(() => big.classList.remove("hit"), 60);
        if (!flushT) flushT = setTimeout(() => { flushT = 0; flush(); }, 140);
      };
      big.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(); });
      const offKeys = onKeys({ " ": tap });
      const tm = setInterval(() => {
        const t0 = cur.t0, dur = cur.dur || 10000;
        if (!t0) return;
        const t = api.now();
        const oc = cur[opKey] || 0;
        const mx = Math.max(30, mine, oc);
        me.n.textContent = mine; op.n.textContent = oc;
        me.f.style.width = (mine / mx * 100) + "%"; op.f.style.width = (oc / mx * 100) + "%";
        if (t < t0) { big.textContent = String(Math.ceil((t0 - t) / 1000)); big.className = "ek-tap-btn wait"; api.hud("Hazır ol!"); }
        else if (t <= t0 + dur) { big.textContent = "DOKUN! 👆"; big.className = "ek-tap-btn go"; api.hud(`⏱ ${Math.ceil((t0 + dur - t) / 1000)} sn`); }
        else {
          big.textContent = "Süre doldu"; big.className = "ek-tap-btn wait"; api.hud("");
          if (!sentFinal) { sentFinal = true; clearTimeout(flushT); flushT = 0; flush(); }
          if (api.host && t > t0 + dur + 1800) {
            const a = cur.n_yonetici || 0, b = cur.n_kullanici || 0;
            api.finish(a === b ? "berabere" : a > b ? "yonetici" : "kullanici", `${api.names.yonetici}: ${a} · ${api.names.kullanici}: ${b} dokunuş`);
          }
        }
      }, 80);
      return { update(d) { cur = d; }, destroy() { clearInterval(tm); clearTimeout(flushT); offKeys(); } };
    }
  };

  const REFL = {
    init: (c) => ({ goAt: c.now() + 3000 + Math.random() * 4500 }),
    mount(api) {
      const sh = duoShell(api);
      const pad = el("button", "ek-ref-duo wait"); pad.type = "button";
      const big = el("div", "ek-big", "⏳"), sub = el("div", "ek-sub", "Kırmızıdayken basma! Yeşil olunca ilk basan kazanır.");
      pad.append(big, sub);
      sh.body.appendChild(pad);
      let cur = {}, myTap = false;
      const mk = "t_" + api.me.rol, ek = "e_" + api.me.rol;
      const press = () => {
        if (myTap || !cur.goAt || cur[mk] != null || cur[ek]) return;
        myTap = true;
        const t = api.now();
        if (t < cur.goAt) api.set({ [ek]: 1 }); else api.set({ [mk]: Math.max(1, Math.round(t - cur.goAt)) });
      };
      pad.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
      const offKeys = onKeys({ " ": press });
      const tm = setInterval(() => {
        if (!cur.goAt) return;
        const t = api.now();
        const my = cur[mk], oth = cur["t_" + api.opp], myE = cur[ek], opE = cur["e_" + api.opp];
        if (myE) { pad.className = "ek-ref-duo wait"; big.textContent = "😅"; sub.textContent = "Erken bastın!"; }
        else if (my != null) { pad.className = "ek-ref-duo go"; big.textContent = `${my} ms`; sub.textContent = oth != null ? `${api.names[api.opp]}: ${oth} ms` : `${api.names[api.opp]} bekleniyor...`; }
        else if (t >= cur.goAt) { pad.className = "ek-ref-duo go"; big.textContent = "ŞİMDİ!"; sub.textContent = ""; }
        else { pad.className = "ek-ref-duo wait"; big.textContent = "⏳"; sub.textContent = opE ? `${api.names[api.opp]} erken bastı! Sen kırmızıda bekle.` : "Kırmızıdayken basma! Yeşil olunca ilk basan kazanır."; }
        if (api.host) {
          const y = cur.t_yonetici, k = cur.t_kullanici, ye = cur.e_yonetici, ke = cur.e_kullanici, nm = api.names;
          const det = () => `${nm.yonetici}: ${y != null ? y + " ms" : "—"} · ${nm.kullanici}: ${k != null ? k + " ms" : "—"}`;
          if (ye && ke) api.finish("berabere", "İkisi de erken bastı");
          else if (ye) api.finish("kullanici", `${nm.yonetici} erken bastı`);
          else if (ke) api.finish("yonetici", `${nm.kullanici} erken bastı`);
          else if (y != null && k != null) api.finish(y === k ? "berabere" : y < k ? "yonetici" : "kullanici", det());
          else if (t > cur.goAt + 5000) api.finish(y != null ? "yonetici" : k != null ? "kullanici" : "berabere", det());
        }
      }, 60);
      return { update(d) { cur = d; }, destroy() { clearInterval(tm); offKeys(); } };
    }
  };

  const MEMPOOL = ["🐱", "🐶", "🦊", "🐼", "🐰", "🐻", "🐨", "🐧", "🦋", "🌸", "🍓", "🍒", "🌙", "⭐", "🎈", "🧁", "🌻", "🧸"];
  const HAFD = {
    init: () => ({ deck: shuffle([...shuffle(MEMPOOL.map((_, i) => i)).slice(0, 8)].flatMap(i => [i, i])).join(","), o: "", own: ".".repeat(16), turn: Math.random() < 0.5 ? "kullanici" : "yonetici", s_yonetici: 0, s_kullanici: 0 }),
    mount(api) {
      const sh = duoShell(api);
      const grid = el("div", "ek-mem ek-mem-duo");
      sh.body.appendChild(grid);
      const btns = [];
      let cur = {}, tmo = [];
      for (let i = 0; i < 16; i++) {
        const b = el("button", "ek-card", "?"); b.type = "button";
        b.addEventListener("click", () => {
          if (!cur.deck || cur.turn !== api.me.rol) return;
          const deck = cur.deck.split(","), open = cur.o ? cur.o.split(",").map(Number) : [], own = cur.own;
          if (open.length >= 2 || open.includes(i) || own[i] !== ".") return;
          const o2 = open.concat(i);
          if (o2.length === 1) { api.set({ o: String(i) }); return; }
          const a = o2[0];
          if (deck[a] === deck[i]) {
            const ch = ROLCH[api.me.rol];
            const ow = own.split(""); ow[a] = ch; ow[i] = ch;
            api.set({ o: "", own: ow.join(""), ["s_" + api.me.rol]: (cur["s_" + api.me.rol] || 0) + 1 });
          } else {
            api.set({ o: o2.join(",") });
            tmo.push(setTimeout(() => api.set({ o: "", turn: api.opp }), 1000));
          }
        });
        grid.appendChild(b); btns.push(b);
      }
      return {
        update(d) {
          cur = d;
          if (!d.deck) return;
          const deck = d.deck.split(","), open = d.o ? d.o.split(",").map(Number) : [], own = d.own || ".".repeat(16);
          btns.forEach((b, i) => {
            const vis = open.includes(i) || own[i] !== ".";
            b.textContent = vis ? MEMPOOL[deck[i]] : "?";
            b.className = "ek-card" + (vis ? " open" : "") + (own[i] === "y" ? " own-y" : own[i] === "k" ? " own-k" : "");
          });
          const sy = d.s_yonetici || 0, sk = d.s_kullanici || 0;
          sh.status.textContent = d.turn === api.me.rol ? "Sıra sende" : `Sıra ${api.names[api.opp]}'de...`;
          api.hud(`${api.names.yonetici} ${sy} · ${api.names.kullanici} ${sk}`);
          if (api.host && !own.includes(".")) api.finish(sy === sk ? "berabere" : sy > sk ? "yonetici" : "kullanici", `${sy} - ${sk}`);
        },
        destroy() { tmo.forEach(clearTimeout); }
      };
    }
  };

  /* --- İki kişilik: Lilyum ile Yağmur (birlikte platform; kimlik "gulay" ilerleme kaybolmasın diye aynı) ---
   * Sude (kullanici) = 🌸 pembe Lilyum, Enes (yonetici) = 💧 mavi Yağmur.
   * Harita: # duvar, A/B başlangıç (pembe/mavi), a/b kapı, p pembe gölet (maviyi yakar),
   * m mavi gölet (pembeyi yakar), x mor diken (ikisini de yakar), h pembe kalp, j mavi kalp,
   * 1/2 düğme; I/J düğmeye basılınca açılan kapı; K/L düğmeye basılınca beliren köprü;
   * = alttan geçilip üstüne basılabilen ince platform; O iki düğmeden biri basılıyken açılan kapı,
   * Q iki düğmeden biri basılıyken beliren köprü. */
  const GA_LEVELS = [
    { ad: "Merhaba", ipucu: "Kendi rengindeki kalpleri topla, kendi kapına git. Yanlış renkteki gölete ve mor dikenlere basma!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#......................h..j....#",
      "#......................====....#",
      "#.......h.....j................#",
      "#AB.........................a.b#",
      "#######ppp###mmm####xx##########",
      "################################"] },
    { ad: "Birlikte", ipucu: "Biriniz düğmede beklerken öbürünün yolu açılır. Birbirinizi bekleyin 💞", map: [
      "################################",
      "#...................I..........#",
      "#...................I..........#",
      "#...................I..........#",
      "#.......h...........I..h...2.a.#",
      "#======####xx#########pppp######",
      "#.....................J........#",
      "#===..................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#===..................J........#",
      "#.....................J........#",
      "#.....................J...j....#",
      "#===..................J........#",
      "#......j..............J........#",
      "#AB.........1.........J......b.#",
      "########mmmm####################",
      "################################"] },
    { ad: "Kalp Köprüsü", ipucu: "Biriniz düğmeye basınca öbürü için gölün üstünde köprü belirir.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#......h..j.......j..h.........#",
      "#..............................#",
      "#...KKKKKKKK......LLLLLLLL.....#",
      "#AB..........1.............2a.b#",
      "####pppppppp###xx#mmmmmmmm######",
      "################################"] },
    { ad: "Yükseliş", ipucu: "Raflardan yukarı tırmanın. En üstteki mor kapı iki düğmeden biri basılıyken açılır.", map: [
      "################################",
      "#.........O....................#",
      "#.........O....................#",
      "#..a.b.2..O..j.h...............#",
      "#================..............#",
      "#..............................#",
      "#....................h....j...1#",
      "#.............======mmm========#",
      "#..............................#",
      "#..h.....j.....................#",
      "#========ppp=======............#",
      "#..............................#",
      "#........................h..j..#",
      "#................=====xx=======#",
      "#..............................#",
      "#AB...h.....j..................#",
      "######ppp###mmm#################",
      "################################"] },
    { ad: "Ayna", ipucu: "Yer değiştirin! Sude üst yoldan sağa, Enes alt yoldan sola. Düğmeler hep sol tarafta.", map: [
      "################################",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.....................J........#",
      "#.......h.....h...h...J........#",
      "#.....######pppppppp======.....#",
      "#........I.....................#",
      "#..===...I.....................#",
      "#Ab.1.2..I...j....j......j...aB#",
      "##########mmmmmmmmmmmm##########",
      "################################"] },
    { ad: "Kalbimiz", ipucu: "Mor köprü iki düğmeden biri basılıyken durur. Biriniz tutsun, öbürü geçsin, sonra sıra değişsin 💞", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#....h...j.....................#",
      "#...h.j.h.j....................#",
      "#...========...................#",
      "#..............................#",
      "#.....h.j......................#",
      "#..==========..................#",
      "#.................QQQQQQQQ.....#",
      "#AB.............1..........2a.b#",
      "#####pp###mm##x###xxxxxxxx######",
      "################################"] },
    { ad: "Dikenli Yol", ipucu: "Düğme yok, sadece dikkat! Kendi renginde yürü, öbür renkten ve dikenlerden zıpla.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#......h.j.........j..h........#",
      "#.....=======....========......#",
      "#..............................#",
      "#..............................#",
      "#AB.....h........j..........a.b#",
      "####x###pp###x###mm###xx###p####",
      "################################"] },
    { ad: "Nöbet", ipucu: "Herkesin kapısı öbürünün düğmesiyle açılır. Biriniz ortada nöbet tutsun.", map: [
      "################################",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.......I..h......j....J.......#",
      "#.......I.====...====..J.......#",
      "#.......I..............J.......#",
      "#.......I..............J.......#",
      "#.b.j2..I..h..A1B.j....J...h.a.#",
      "###########pp#####mm############",
      "################################"] },
    { ad: "Çift Köprü", ipucu: "İlk köprü iki düğmeden biriyle, ikinci köprü yeşil düğmelerle durur. Sırayla geçin.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#........h.j.......j.h.........#",
      "#......QQQQQQ.....LLLLLL.......#",
      "#AB.1........h.2j........2..a.b#",
      "#######xxxxxx#####xxxxxx########",
      "################################"] },
    { ad: "Ters Yükseliş", ipucu: "Yükseliş'in aynadaki hali — bu sefer roller değişti!", map: [
      "################################",
      "#....................O.........#",
      "#....................O.........#",
      "#...............j.h..O..2.a.b..#",
      "#..............================#",
      "#..............................#",
      "#1...h....j....................#",
      "#========ppp======.............#",
      "#..............................#",
      "#.....................h.....j..#",
      "#............=======mmm========#",
      "#..............................#",
      "#..h..j........................#",
      "#=======xx=====................#",
      "#..............................#",
      "#..................h.....j...AB#",
      "#################ppp###mmm######",
      "################################"] },
    { ad: "Ters Ayna", ipucu: "Ayna'nın tersi: şimdi Sude alt yoldan, Enes üst yoldan.", map: [
      "################################",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J...j...j.....j.......#",
      "#.....======mmmmmmmm######.....#",
      "#.....................I........#",
      "#.....................I...===..#",
      "#Ab...h......h....h...I..2.1.aB#",
      "##########pppppppppppp##########",
      "################################"] },
    { ad: "Renkli Merdiven", ipucu: "Sude yalnız pembe basamaklara, Enes yalnız mavilere basabilir. Önce köprüyle yer değiştirin!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.............a..b.............#",
      "#............######............#",
      "#.........h..........j.........#",
      "#.........pp........mm.........#",
      "#......h................j......#",
      "#......pp..............mm......#",
      "#...h......................j...#",
      "#...pp....................mm...#",
      "#h............................j#",
      "#pp............hj............mm#",
      "#B1...QQQQQQQQQQQQQQQQQQQQ....A#",
      "######xxxxxxxxxxxxxxxxxxxx######",
      "################################"] },
    { ad: "Asma Bahçe", ipucu: "Aşağısı diken dolu! Platformdan platforma dikkatlice zıplayın.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..........hj............hj....#",
      "#........==mm===..j.h.===pp=...#",
      "#...hj.........................#",
      "#.==pp==.........==x===........#",
      "#............................h.#",
      "#AB.........................a.b#",
      "####xxxxxxxxxxxxxxxxxxxxxxx#####",
      "################################"] },
    { ad: "Ters Birlikte", ipucu: "Birlikte'nin aynadaki hali: bu sefer tırmanan Enes, düğmede bekleyen Sude.", map: [
      "################################",
      "#..........I...................#",
      "#..........I...................#",
      "#..........I...................#",
      "#.b.2...j..I...........j.......#",
      "######mmmm#########xx####======#",
      "#........J.....................#",
      "#........J..................===#",
      "#........J.....................#",
      "#........J.....................#",
      "#........J..................===#",
      "#........J.....................#",
      "#....h...J.....................#",
      "#........J..................===#",
      "#........J..............h......#",
      "#.a......J.........1.........AB#",
      "####################pppp########",
      "################################"] },
    { ad: "Ters Köprü", ipucu: "Kalp Köprüsü'nün tersi — renkler ve yönler değişti.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.........j..h.......h..j......#",
      "#..............................#",
      "#.....LLLLLLLL......KKKKKKKK...#",
      "#a.b2.............1..........AB#",
      "######pppppppp#xx###mmmmmmmm####",
      "################################"] },
    { ad: "Ters Nöbet", ipucu: "Nöbet'in aynadaki hali: nöbeti bu sefer öbürünüz tutuyor.", map: [
      "################################",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.......J....h......j..I.......#",
      "#.......J..====...====.I.......#",
      "#.......J..............I.......#",
      "#.......J..............I.......#",
      "#.b.j...J....h.A1B..j..I..2h.a.#",
      "############pp#####mm###########",
      "################################"] },
    { ad: "Ters Çift Köprü", ipucu: "Çift Köprü'nün tersi. Sırayı karıştırmayın!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.........j.h.......h.j........#",
      "#.......LLLLLL.....QQQQQQ......#",
      "#a.b..2........h2.j........1.AB#",
      "########xxxxxx#####xxxxxx#######",
      "################################"] },
    { ad: "Şelale", ipucu: "Raflardan aşağı inin! En altta mor kapıyı birlikte açın.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#AB...h.....j..................#",
      "######pp####mm###xx##..........#",
      "#..............................#",
      "#..............................#",
      "#...............j.....h........#",
      "#..........##x##mm##############",
      "#.......................O......#",
      "#.......................O......#",
      "#......j.....h..........O......#",
      "#############p###x###...O......#",
      "#.......................O......#",
      "#.....................1.O.2ha.b#",
      "################################",
      "################################"] },
    { ad: "Ters Kalbimiz", ipucu: "Kalbimiz'in aynadaki hali; bu sefer köprüyü ilk tutan öbürünüz.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.....................h...j....#",
      "#....................h.j.h.j...#",
      "#...................========...#",
      "#..............................#",
      "#......................h.j.....#",
      "#..................==========..#",
      "#.....QQQQQQQQ.................#",
      "#a.b2..........1.............AB#",
      "######xxxxxxxx###x##pp###mm#####",
      "################################"] },
    { ad: "Yan Yana", ipucu: "Sude üst koridorda, Enes alt koridorda. Birbirinize sırayla kapı açarak ilerleyin.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "################################",
      "#...........J...........J......#",
      "#........h..J...........J......#",
      "#A....1.....J..h....1...J..h.a.#",
      "#########x######m###############",
      "#.......I.............I........#",
      "#.......I..........j..I........#",
      "#B...j..I.2....j......I...2..b.#",
      "###############p###x############",
      "################################"] },
    { ad: "Ters Dikenli Yol", ipucu: "Dikenli Yol'un tersi: zıpladığın yerde yürü, yürüdüğün yerde zıpla!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#........j..h.........h.j......#",
      "#......========....=======.....#",
      "#..............................#",
      "#..............................#",
      "#a.b..........h........j.....AB#",
      "####m###xx###pp###x###mm###x####",
      "################################"] },
    { ad: "Ters Şelale", ipucu: "Şelale'nin aynadaki hali — renkler değişti, dikkat!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..................h.....j...AB#",
      "#..........##xx###pp####mm######",
      "#..............................#",
      "#..............................#",
      "#........j.....h...............#",
      "##############pp##x##..........#",
      "#......O.......................#",
      "#......O.......................#",
      "#......O..........j.....h......#",
      "#......O...###x###m#############",
      "#......O.......................#",
      "#a.bj2.O.1.....................#",
      "################################",
      "################################"] },
    { ad: "Ters Asma Bahçe", ipucu: "Asma Bahçe'nin tersi; platformlar seni bekliyor.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#....hj............hj..........#",
      "#...=mm===.j.h..===pp==........#",
      "#.........................hj...#",
      "#........===x==.........==mm==.#",
      "#.j............................#",
      "#a.b.........................AB#",
      "#####xxxxxxxxxxxxxxxxxxxxxxx####",
      "################################"] },
    { ad: "Taç", ipucu: "Son bölüm! Aşağıdan merdivenle yukarı çıkın, mor köprüyü birlikte geçip taca ulaşın 👑", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#......h.j.....................#",
      "#.....QQQQQ....................#",
      "#a.2.b.......1.h...j...........#",
      "#=====xxxxx====p===m=====......#",
      "#..............................#",
      "#.....................j..h.....#",
      "#....................======....#",
      "#..............................#",
      "#..........................h.j.#",
      "#........................======#",
      "#..............................#",
      "#AB.h....j.....................#",
      "####pp###mm###xx################",
      "################################"] }
  ];
  /* bölüm ağacı: her bölüm, ebeveynlerinden biri bitince açılır */
  const GA_AGAC = [
    { x: 16, y: 16.3, p: [] }, { x: 16, y: 14.6, p: [0] }, { x: 16, y: 12.9, p: [1] },
    { x: 12.2, y: 12.0, p: [2] }, { x: 8.6, y: 11.0, p: [3] }, { x: 5.0, y: 9.6, p: [4] },
    { x: 19.8, y: 12.0, p: [2] }, { x: 23.4, y: 11.0, p: [6] }, { x: 27.0, y: 9.6, p: [7] },
    { x: 16, y: 10.2, p: [5, 8] },
    { x: 12.4, y: 8.6, p: [9] }, { x: 8.8, y: 7.4, p: [10] }, { x: 5.2, y: 5.8, p: [11] },
    { x: 19.6, y: 8.6, p: [9] }, { x: 23.2, y: 7.4, p: [13] }, { x: 26.8, y: 5.8, p: [14] },
    { x: 16, y: 6.6, p: [12, 15] },
    { x: 12.2, y: 5.0, p: [16] }, { x: 9.2, y: 3.4, p: [17] }, { x: 12.4, y: 1.8, p: [18] },
    { x: 19.8, y: 5.0, p: [16] }, { x: 22.8, y: 3.4, p: [20] }, { x: 19.6, y: 1.8, p: [21] },
    { x: 16, y: 1.3, p: [19, 22] }
  ];
  const GA = {
    tek: true,
    init: () => ({ lvl: -1, reset: 0, olum: 0 }),
    mount(api) {
      const sh = duoShell(api);
      const SOLO = !!api.solo;
      let myC = SOLO ? "A" : (api.me.rol === "kullanici" ? "A" : "B");        // A = pembe (Sude), B = mavi (Enes)
      const rolOf = (c) => c === "A" ? "kullanici" : "yonetici";
      const COL = { A: { body: "#f9a8d4", dark: "#db2777", ic: "🌸" }, B: { body: "#7cb8ff", dark: "#2563eb", ic: "💧" } };
      const nameOfC = (c) => api.names[c === "A" ? "kullanici" : "yonetici"] || (c === "A" ? "Sude" : "Enes");
      if (SOLO) sh.status.textContent = "🎮 Tek başına deneme · ⇄ ile karakter değiştir"; else sh.status.textContent = `Sen: ${COL[myC].ic} ${myC === "A" ? "pembe" : "mavi"} · ${nameOfC(myC === "A" ? "B" : "A")}: ${COL[myC === "A" ? "B" : "A"].ic}`;
      const wrap = el("div"); wrap.style.cssText = "position:relative;width:100%;flex:1;min-height:0;display:flex;align-items:center;justify-content:center";
      const cv = document.createElement("canvas"); cv.style.cssText = "display:block;border-radius:14px;touch-action:none";
      wrap.appendChild(cv); sh.body.appendChild(wrap);
      const ctx = cv.getContext("2d");
      const tip = el("div", "ek-sub"); tip.style.cssText = "font-size:.8rem;text-align:center;min-height:1.2em";
      sh.body.appendChild(tip);

      /* sesler (Web Audio, dosya yok) */
      let actx = null, sesAcik = localStorage.getItem("ga_ses") !== "0";
      const audio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === "suspended") actx.resume(); return actx; };
      function tone(f, d, type, vol, at, f2) {
        const a = actx; if (!a || !sesAcik) return; const t0 = a.currentTime + (at || 0);
        const o = a.createOscillator(), g = a.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02);
      }
      const SFX = {
        jump: () => tone(380, 0.12, "square", 0.04, 0, 620),
        gem: () => { tone(988, 0.09, "sine", 0.1); tone(1480, 0.16, "sine", 0.09, 0.07); },
        die: () => { tone(420, 0.45, "sawtooth", 0.07, 0, 70); tone(300, 0.35, "triangle", 0.06, 0.05, 60); },
        btn: () => tone(260, 0.07, "triangle", 0.1),
        door: () => { tone(523, 0.18, "sine", 0.07); tone(784, 0.22, "sine", 0.06, 0.06); },
        level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, i * 0.11)),
        win: () => { [523, 659, 784, 659, 784, 1047, 988, 1047].forEach((f, i) => tone(f, i === 7 ? 0.7 : 0.2, "triangle", 0.11, i * 0.16)); [1568, 2093, 2637].forEach((f, i) => tone(f, 0.3, "sine", 0.04, 1.4 + i * 0.12)); }
      };
      const sfx = (k) => { if (sesAcik && actx) SFX[k](); };
      let acildi = false;
      const unlock = () => { const a = audio(); if (a && !acildi) { try { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); acildi = true; } catch (e) {} } };
      ["pointerdown", "keydown", "touchend", "click"].forEach(ev => addEventListener(ev, unlock, true));
      const sesBtn = el("button", "ek-btn", ""); sesBtn.type = "button"; sesBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:8px";
      const sesYaz = () => { sesBtn.textContent = sesAcik ? "🔊" : "🔇"; };
      sesBtn.addEventListener("click", () => { sesAcik = !sesAcik; localStorage.setItem("ga_ses", sesAcik ? "1" : "0"); sesYaz(); if (sesAcik) { audio(); sfx("gem"); } });
      sesYaz();
      const harBtn = el("button", "ek-btn", "🌳"); harBtn.type = "button"; harBtn.title = "Bölüm haritası"; harBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:6px";
      harBtn.addEventListener("click", () => { if (lvl >= 0 && !kutlama) api.set({ lvl: -1, son: null, kapi_yonetici: null, kapi_kullanici: null, neden: null, reset: api.now() }); });
      setTimeout(() => { sh.status.appendChild(sesBtn); sh.status.appendChild(harBtn); }, 0);

      /* dokunmatik tuşlar */
      const keys = { l: false, r: false, j: false };
      const pad = el("div"); pad.style.cssText = "display:flex;justify-content:space-between;width:100%;gap:10px;padding:0 4px";
      const mk = (txt, k) => { const b = el("button", "ek-btn", txt); b.type = "button"; b.style.cssText = "min-width:64px;min-height:52px;font-size:1.3rem;touch-action:none";
        const on = (e) => { e.preventDefault(); keys[k] = true; }, off = () => { keys[k] = false; };
        b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, off)); return b; };
      const lr = el("div"); lr.style.cssText = "display:flex;gap:10px"; lr.append(mk("◀", "l"), mk("▶", "r"));
      let swBtn = null;
      if (SOLO) {
        swBtn = el("button", "ek-btn", ""); swBtn.type = "button"; swBtn.style.cssText = "min-width:64px;min-height:52px;font-size:1.05rem;touch-action:none";
        swBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); swap(); });
        const rt = el("div"); rt.style.cssText = "display:flex;gap:10px"; rt.append(swBtn, mk("⤒", "j"));
        pad.append(lr, rt);
        const ex = el("button", "ek-btn", "Odaya dön"); ex.type = "button"; ex.style.cssText = "font-size:.75rem;padding:4px 10px;align-self:center;margin-top:4px";
        ex.addEventListener("click", () => api.exit && api.exit());
        sh.body.appendChild(pad); sh.body.appendChild(ex);
        swBtn.textContent = "⇄ 💧";
      } else pad.append(lr, mk("⤒", "j")), sh.body.appendChild(pad);
      const km = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "j", w: "j", W: "j", " ": "j" };
      const kd = (e) => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        if (SOLO && (e.key === "Tab" || e.key === "Shift" || e.key === "e" || e.key === "E" || e.key === "q" || e.key === "Q")) { e.preventDefault(); if (!e.repeat) swap(); return; }
        const k = km[e.key]; if (k) { e.preventDefault(); keys[k] = true; } };
      const ku = (e) => { const k = km[e.key]; if (k) keys[k] = false; };
      addEventListener("keydown", kd); addEventListener("keyup", ku);

      /* canlı konum */
      const roomRef = SOLO ? null : games.opts.db.ref("oyun_odalari/" + api.g.id + "/canli");
      const myRef = SOLO ? null : roomRef.child(api.me.rol), opRef = SOLO ? null : roomRef.child(api.opp);
      let remote = null, rx = 0, ry = 0, rf = 1, rseen = false;
      if (opRef) opRef.on("value", (s) => { remote = s.val(); if (remote) remote.rt = Date.now(); });
      const bodies = {};
      const NOKEYS = { l: false, r: false, j: false };
      function swap() {
        if (!SOLO || !bodies.A) return;
        if (bodies[myC]) bodies[myC].vx = 0;
        keys.l = keys.r = keys.j = false;
        myC = myC === "A" ? "B" : "A"; me = bodies[myC]; updSw();
      }
      function updSw() { if (swBtn) swBtn.textContent = "⇄ " + (myC === "A" ? "💧" : "🌸"); }

      let cur = {}, lvl = -2, resetNo = null, L = null, me = null, dying = false, hostBusy = -1, flash = 0, lastSend = 0, lastSent = "";
      const ROWS = 18, COLS = 32, PW = 0.7, PH = 0.9;
      function loadLevel(n) {
        const g = GA_LEVELS[n]; L = { n, g: g.map.map(r => r.split("")), gems: [], starts: {}, doors: {}, buttons: { 1: [], 2: [] } };
        L.g.forEach((row, y) => row.forEach((c, x) => {
          if (c === "A" || c === "B") { L.starts[c] = { x, y }; row[x] = "."; }
          else if (c === "a" || c === "b") { L.doors[c.toUpperCase()] = { x, y }; row[x] = "."; }
          else if (c === "h" || c === "j") { L.gems.push({ x, y, c: c === "h" ? "A" : "B", i: L.gems.length }); row[x] = "."; }
          else if (c === "1" || c === "2") { L.buttons[c].push({ x, y }); row[x] = "."; }
        }));
        tip.textContent = `Bölüm ${n + 1}/${GA_LEVELS.length} · ${g.ad} — ${g.ipucu}`;
      }
      function mkBody(c) { const s = L.starts[c]; return { x: s.x + 0.15, y: s.y + 0.1, vx: 0, vy: 0, g: false, f: 1 }; }
      function spawn() {
        if (SOLO) { bodies.A = mkBody("A"); bodies.B = mkBody("B"); me = bodies[myC]; updSw(); }
        else me = mkBody(myC);
        dying = false;
      }
      const at = (x, y) => (y < 0 || y >= ROWS || x < 0 || x >= COLS) ? "#" : L.g[y][x];
      function pressed(n) {
        const ps = SOLO ? [bodies.A, bodies.B] : [me]; if (!SOLO && remote && remote.l === lvl && Date.now() - (remote.rt || 0) < 6000) ps.push({ x: remote.x, y: remote.y });
        return L.buttons[n].some(b => ps.some(p => p && p.x < b.x + 1 && p.x + PW > b.x && p.y + PH > b.y + 0.5 && p.y < b.y + 1));
      }
      let pr1 = false, pr2 = false;
      function solid(c) {
        if (c === "#" || c === "p" || c === "m" || c === "x") return true;
        if (c === "I") return !pr1; if (c === "J") return !pr2;
        if (c === "K") return pr1; if (c === "L") return pr2;
        if (c === "O") return !(pr1 || pr2); if (c === "Q") return pr1 || pr2;
        return false;
      }
      function overlapTiles(p, fn) { for (let y = Math.floor(p.y); y <= Math.floor(p.y + PH - 1e-4); y++) for (let x = Math.floor(p.x); x <= Math.floor(p.x + PW - 1e-4); x++) fn(x, y); }
      function die(why) {
        if (dying) return; dying = true; flash = 1;
        api.set({ reset: api.now(), olum: (cur.olum || 0) + 1, olen: rolOf(myC), neden: why, kapi_yonetici: null, kapi_kullanici: null });
        if (!SOLO) log("Lilyum ile Yağmur", `Bölüm ${lvl + 1}: ${why}`);
      }
      function stepPhys(dt, keys) {
        if (!L || lvl < 0 || !me) return;
        const sp = 7, acc = 90;
        const want = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
        if (want) me.f = want;
        const dv = want * sp - me.vx, mx = (me.g ? acc : acc * 0.7) * dt; me.vx += Math.max(-mx, Math.min(mx, dv));
        if (keys.j && me.g) { me.vy = -16.5; me.g = false; sfx("jump"); }
        me.vy = Math.min(me.vy + 40 * dt, 22);
        const inside = new Set(); overlapTiles(me, (x, y) => inside.add(x + "," + y));
        const hit = (x, y) => solid(at(x, y)) && !inside.has(x + "," + y);
        me.x += me.vx * dt;
        overlapTiles(me, (x, y) => { if (hit(x, y)) { if (me.vx > 0) me.x = x - PW; else if (me.vx < 0) me.x = x + 1; me.vx = 0; } });
        const prevFeet = me.y + PH;
        me.y += me.vy * dt; me.g = false;
        if (me.vy > 0) overlapTiles(me, (x, y) => { if (at(x, y) === "=" && prevFeet <= y + 0.001 && me.y + PH > y) { me.y = y - PH; me.g = true; me.vy = 0; } });
        overlapTiles(me, (x, y) => { if (hit(x, y)) { if (me.vy > 0) { me.y = y - PH; me.g = true; } else if (me.vy < 0) me.y = y + 1; me.vy = 0; } });
        if (me.g) {
          const fy = Math.floor(me.y + PH + 0.02);
          for (let x = Math.floor(me.x); x <= Math.floor(me.x + PW - 1e-4); x++) {
            const c = at(x, fy);
            if (c === "x") return die(`${nameOfC(myC)} mor dikenlere bastı`);
            if (c === "p" && myC === "B") return die(`${nameOfC(myC)} pembe gölete düştü`);
            if (c === "m" && myC === "A") return die(`${nameOfC(myC)} mavi gölete düştü`);
          }
        }
        if (me.y > ROWS + 1) die(`${nameOfC(myC)} düştü`);
      }
      function interact() {
        if (!L || lvl < 0) return;
        const gems = cur.gems || {};
        L.gems.forEach(g => {
          const k = lvl + "_" + g.i;
          if (g.c === myC && !gems[k] && me.x < g.x + 0.85 && me.x + PW > g.x + 0.15 && me.y < g.y + 0.85 && me.y + PH > g.y + 0.15) {
            api.set({ ["gems/" + k]: true }); gems[k] = true; cur.gems = gems;
          }
        });
        const d = L.doors[myC], cx = me.x + PW / 2, cy = me.y + PH / 2;
        const onDoor = d && me.g && cx > d.x && cx < d.x + 1 && cy > d.y - 0.2 && cy < d.y + 1;
        const key = "kapi_" + rolOf(myC);
        if (onDoor && cur[key] !== lvl) { api.set({ [key]: lvl }); cur[key] = lvl; sfx("door"); }
        else if (!onDoor && cur[key] === lvl) { api.set({ [key]: null }); cur[key] = null; }
      }
      function send() {
        if (SOLO) return;
        const t = Date.now(); if (t - lastSend < 70) return;
        const o = { x: +me.x.toFixed(3), y: +me.y.toFixed(3), f: me.f, l: lvl };
        const s = JSON.stringify(o); if (s === lastSent && t - lastSend < 2000) return;
        lastSend = t; lastSent = s; o.t = t; myRef.set(o);
      }

      /* çizim */
      let T = 1, ox = 0, oy = 0;
      function resize() {
        const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
        T = Math.max(6, Math.floor(Math.min(w / COLS, h / ROWS)));
        const dpr = Math.min(2, devicePixelRatio || 1);
        cv.style.width = T * COLS + "px"; cv.style.height = T * ROWS + "px";
        cv.width = T * COLS * dpr; cv.height = T * ROWS * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      api.onResize(resize); setTimeout(resize, 30);
      function heart(x, y, s, fill) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0.35);
        ctx.bezierCurveTo(-0.55, -0.05, -0.3, -0.55, 0, -0.25); ctx.bezierCurveTo(0.3, -0.55, 0.55, -0.05, 0, 0.35);
        ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      }
      function drawChar(x, y, c, f, label, ghost) {
        const px = x * T, py = y * T, w = PW * T, h = PH * T, k = COL[c];
        ctx.globalAlpha = ghost ? 0.85 : 1;
        ctx.fillStyle = k.body; rrect(ctx, px, py + h * 0.12, w, h * 0.88, w * 0.32); ctx.fill();
        ctx.fillStyle = "#0b1430"; const ex = px + w / 2 + f * w * 0.12;
        ctx.beginPath(); ctx.arc(ex - w * 0.14, py + h * 0.45, T * 0.06, 0, 7); ctx.arc(ex + w * 0.14, py + h * 0.45, T * 0.06, 0, 7); ctx.fill();
        ctx.fillStyle = k.dark; ctx.beginPath(); ctx.arc(ex, py + h * 0.62, T * 0.07, 0, Math.PI); ctx.fill();
        ctx.font = `${Math.round(T * 0.55)}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(k.ic, px + w / 2, py + h * 0.05);
        ctx.font = `600 ${Math.max(9, Math.round(T * 0.34))}px sans-serif`; ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.fillText(label, px + w / 2, py - T * 0.45);
        ctx.globalAlpha = 1;
      }
      function draw(tm, hop) {
        const W = T * COLS, H = T * ROWS;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0d1b3e"); bg.addColorStop(1, "#050b1d");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const c = L.g[y][x], px = x * T, py = y * T;
          if (c === "#") { ctx.fillStyle = "#1b2a55"; ctx.fillRect(px, py, T, T); if (at(x, y - 1) !== "#") { ctx.fillStyle = "#3b5bb0"; ctx.fillRect(px, py, T, Math.max(2, T * 0.12)); } }
          else if (c === "p" || c === "m") {
            ctx.fillStyle = "#1b2a55"; ctx.fillRect(px, py, T, T);
            ctx.fillStyle = c === "p" ? "#f472b6" : "#60a5fa"; const wv = Math.sin(tm / 300 + x) * T * 0.05;
            ctx.fillRect(px, py + T * 0.08 + wv, T, T * 0.5 - wv);
          } else if (c === "=") {
            ctx.fillStyle = "#3b5bb0"; ctx.fillRect(px, py, T, Math.max(3, T * 0.22)); ctx.fillStyle = "rgba(124,184,255,.35)"; ctx.fillRect(px, py + T * 0.22, T, Math.max(1, T * 0.06));
          } else if (c === "x") {
            ctx.fillStyle = "#1b2a55"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "#a855f7";
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + i * T / 3, py + T * 0.45); ctx.lineTo(px + (i + 0.5) * T / 3, py - T * 0.05); ctx.lineTo(px + (i + 1) * T / 3, py + T * 0.45); ctx.fill(); }
          } else if (c === "I" || c === "J") {
            const open = c === "I" ? pr1 : pr2; ctx.fillStyle = (c === "I" ? "rgba(253,230,138," : "rgba(134,239,172,") + (open ? ".12)" : ".85)"); ctx.fillRect(px + T * 0.2, py, T * 0.6, T);
          } else if (c === "O") {
            ctx.fillStyle = (pr1 || pr2) ? "rgba(196,181,253,.12)" : "rgba(196,181,253,.85)"; ctx.fillRect(px + T * 0.2, py, T * 0.6, T);
          } else if (c === "Q") {
            ctx.fillStyle = (pr1 || pr2) ? "rgba(196,181,253,.9)" : "rgba(196,181,253,.12)"; ctx.fillRect(px + 1, py, T - 2, T * 0.3);
          } else if (c === "K" || c === "L") {
            const on = c === "K" ? pr1 : pr2;
            ctx.fillStyle = c === "K" ? (on ? "rgba(253,230,138,.9)" : "rgba(253,230,138,.12)") : (on ? "rgba(134,239,172,.9)" : "rgba(134,239,172,.12)");
            ctx.fillRect(px + 1, py, T - 2, T * 0.3);
          }
        }
        [1, 2].forEach(n => L.buttons[n].forEach(b => { const on = n === 1 ? pr1 : pr2; ctx.fillStyle = n === 1 ? "#fde68a" : "#86efac";
          rrect(ctx, b.x * T + T * 0.12, (b.y + 1) * T - T * (on ? 0.1 : 0.22), T * 0.76, T * (on ? 0.1 : 0.22), T * 0.06); ctx.fill(); }));
        ["A", "B"].forEach(c => { const d = L.doors[c]; if (!d) return; const k = COL[c];
          ctx.fillStyle = k.dark; rrect(ctx, d.x * T + T * 0.08, d.y * T - T * 0.5, T * 0.84, T * 1.5, T * 0.4); ctx.fill();
          ctx.fillStyle = k.body; rrect(ctx, d.x * T + T * 0.2, d.y * T - T * 0.36, T * 0.6, T * 1.36, T * 0.3); ctx.fill();
          const here = cur["kapi_" + (c === "A" ? "kullanici" : "yonetici")] === lvl;
          ctx.font = `${Math.round(T * 0.5)}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(here ? "✨" : k.ic, d.x * T + T / 2, d.y * T + T * 0.2); });
        const gems = cur.gems || {};
        L.gems.forEach(g => { if (gems[lvl + "_" + g.i]) return; heart((g.x + 0.5) * T, (g.y + 0.5) * T + Math.sin(tm / 400 + g.i) * T * 0.08, T * 0.8, g.c === "A" ? "#f472b6" : "#60a5fa"); });
        const opC = myC === "A" ? "B" : "A";
        if (SOLO) { const o = myC === "A" ? "B" : "A"; if (bodies[o]) drawChar(bodies[o].x, bodies[o].y - hop, o, bodies[o].f, nameOfC(o), true); }
        else if (remote && remote.l === lvl) { if (!rseen) { rx = remote.x; ry = remote.y; rseen = true; } drawChar(rx, ry - hop, opC, remote.f || 1, nameOfC(opC), true); }
        if (me) drawChar(me.x, me.y - hop, myC, me.f, SOLO ? "▼ " + nameOfC(myC) : "Sen", false);
        if (flash > 0) { ctx.fillStyle = `rgba(168,85,247,${flash * 0.45})`; ctx.fillRect(0, 0, W, H); }
      }

      const ilerRef = games.opts.db.ref("oyun_odalari/" + api.g.id + "/ilerleme/" + (SOLO ? "tek_" + api.me.rol : "birlikte"));
      let prog = {};
      ilerRef.on("value", (snap) => { prog = snap.val() || {}; if (lvl === -1) mapHud(); });
      const acik = (i) => i === 0 || GA_AGAC[i].p.some(p => prog[p] != null);
      const kalpSay = (i) => GA_LEVELS[i].map.join("").replace(/[^hj]/g, "").length;
      function mapHud() { const n = Object.keys(prog).length; api.hud(`🌳 Kalp Ağacı · ✓ ${n}/${GA_LEVELS.length}`); }
      const yap = []; { let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
        GA_AGAC.forEach((n, i) => { if (i < 3) return; for (let k = 0; k < 7; k++) yap.push({ x: n.x + (rnd() - 0.5) * 4.2, y: n.y + (rnd() - 0.6) * 3, r: 0.6 + rnd() * 0.9, c: rnd() < 0.3 ? "rgba(249,168,212,.22)" : "rgba(52,140,100,.28)" }); }); }
      function dal(a, b, w) { ctx.beginPath(); ctx.moveTo(a.x * T, a.y * T); ctx.quadraticCurveTo(((a.x + b.x) / 2 + (b.x - a.x) * 0.15) * T, ((a.y + b.y) / 2 + 0.8) * T, b.x * T, b.y * T); ctx.lineWidth = w * T; ctx.lineCap = "round"; ctx.stroke(); }
      function drawMap(tm) {
        const W = T * COLS, H = T * ROWS;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0b1736"); bg.addColorStop(1, "#140d2a"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { const sx = (i * 73 % 32), sy = (i * 37 % 11); ctx.fillStyle = `rgba(238,244,255,${0.15 + 0.25 * Math.abs(Math.sin(tm / 900 + i))})`; ctx.fillRect(sx * T, sy * T, Math.max(1, T * 0.08), Math.max(1, T * 0.08)); }
        ctx.fillStyle = "#1c3a2c"; ctx.fillRect(0, H - T * 1.4, W, T * 1.4);
        yap.forEach(l => { ctx.fillStyle = l.c; ctx.beginPath(); ctx.arc(l.x * T, l.y * T, l.r * T, 0, 7); ctx.fill(); });
        ctx.strokeStyle = "#6b4a2b"; dal({ x: 16, y: 18 }, GA_AGAC[0], 0.9);
        GA_AGAC.forEach((n, i) => n.p.forEach(p => { const yol = prog[p] != null; ctx.strokeStyle = yol ? "#8b6340" : "#3d2c1f"; dal(GA_AGAC[p], n, i < 3 ? 0.8 : 0.45); }));
        GA_AGAC.forEach((n, i) => {
          const px = n.x * T, py = n.y * T, R = T * 0.85, bitti = prog[i] != null, ac = acik(i);
          if (ac && !bitti) { ctx.fillStyle = `rgba(253,230,138,${0.18 + 0.15 * Math.sin(tm / 300)})`; ctx.beginPath(); ctx.arc(px, py, R * 1.5, 0, 7); ctx.fill(); }
          if (bitti) { const g = ctx.createLinearGradient(px - R, py - R, px + R, py + R); g.addColorStop(0, "#f472b6"); g.addColorStop(1, "#60a5fa"); ctx.fillStyle = g; }
          else ctx.fillStyle = ac ? "#fef3c7" : "#2a2f45";
          ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill();
          ctx.lineWidth = Math.max(1, T * 0.08); ctx.strokeStyle = i === GA_LEVELS.length - 1 ? "#fde68a" : "rgba(255,255,255,.35)"; ctx.stroke();
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          if (!ac) { ctx.font = `${Math.round(T * 0.7)}px serif`; ctx.fillText("🔒", px, py); }
          else { ctx.fillStyle = bitti ? "#fff" : "#7c2d12"; ctx.font = `700 ${Math.round(T * 0.8)}px sans-serif`; ctx.fillText(i === GA_LEVELS.length - 1 ? "👑" : String(i + 1), px, py + T * 0.04); }
          if (bitti) { ctx.font = `${Math.max(8, Math.round(T * 0.42))}px sans-serif`; ctx.fillStyle = "#fbcfe8"; ctx.fillText(`💖${prog[i]}/${kalpSay(i)}`, px, py + R + T * 0.38); }
        });
        ctx.textAlign = "left"; ctx.fillStyle = "rgba(238,244,255,.8)"; ctx.font = `700 ${Math.round(T * 0.7)}px sans-serif`; ctx.fillText("🌳 Kalp Ağacı", T * 0.6, T * 1.0);
      }
      function mapTik(e) {
        if (lvl !== -1 || kutlama) return;
        const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / T, y = (e.clientY - b.top) / T;
        const i = GA_AGAC.findIndex(n => (n.x - x) ** 2 + (n.y - y) ** 2 < 1.3);
        if (i < 0) return;
        if (!acik(i)) { tip.textContent = "🔒 Bu dal henüz kapalı — önce altındaki bölümü bitirin."; sfx("btn"); return; }
        audio(); api.set({ lvl: i, son: null, kapi_yonetici: null, kapi_kullanici: null, neden: null, reset: api.now() });
      }
      cv.addEventListener("pointerdown", mapTik);
      let raf = 0, last = 0, acc = 0, banner = null, kutlama = null, gemSay = -1, opr1 = false, opr2 = false;
      const parts = [];
      function kutla() {
        if (kutlama) return; kutlama = { t0: performance.now() }; sfx("win");
        for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * COLS, y: ROWS + Math.random() * 6, vx: (Math.random() - 0.5) * 3, vy: -(4 + Math.random() * 7), s: 0.35 + Math.random() * 0.6, c: ["#f472b6", "#60a5fa", "#c4b5fd", "#fde68a", "#f9a8d4"][i % 5], kalp: i % 3 !== 0, r: Math.random() * 6 });
      }
      function drawFx(tm, dt) {
        if (banner) {
          const k = (tm - banner.t0) / 1900; if (k >= 1) banner = null; else {
            const a = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1, W = T * COLS, H = T * ROWS;
            ctx.globalAlpha = a; ctx.fillStyle = "rgba(5,11,29,.72)"; ctx.fillRect(0, H * 0.36, W, H * 0.26);
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fbcfe8"; ctx.font = `700 ${Math.round(T * 1.1)}px sans-serif`;
            ctx.fillText(banner.ust, W / 2, H * 0.45); ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.font = `${Math.round(T * 0.6)}px sans-serif`; ctx.fillText(banner.alt, W / 2, H * 0.55);
            ctx.globalAlpha = 1;
          }
        }
        if (parts.length) {
          for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 3; if (p.y > ROWS + 8) parts.splice(i, 1);
            if (p.kalp) heart(p.x * T, p.y * T, T * p.s, p.c); else { ctx.save(); ctx.translate(p.x * T, p.y * T); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-T * 0.15, -T * 0.07, T * 0.3, T * 0.14); ctx.restore(); } }
        }
        if (kutlama) {
          const k = Math.min(1, (tm - kutlama.t0) / 700), W = T * COLS, H = T * ROWS;
          ctx.globalAlpha = k; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = `700 ${Math.round(T * 1.3)}px sans-serif`; ctx.fillStyle = "#fbcfe8"; ctx.fillText("💞 Birlikte başardınız!", W / 2, H * 0.3 + Math.sin(tm / 260) * T * 0.15);
          ctx.globalAlpha = 1;
        }
      }
      function frame(t) {
        raf = requestAnimationFrame(frame);
        if (lvl === -1) { const dt0 = Math.min(0.05, (t - (last || t)) / 1000); last = t; drawMap(t); drawFx(t, dt0); return; }
        if (!L || !me) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        pr1 = pressed(1); pr2 = pressed(2);
        if ((pr1 && !opr1) || (pr2 && !opr2)) sfx("btn"); opr1 = pr1; opr2 = pr2;
        if (kutlama) { const k = (t - kutlama.t0) / 1000; const hop = Math.abs(Math.sin(k * 6)) * 0.6; draw(t, hop); drawFx(t, dt); return; }
        if (!dying) {
          acc += dt;
          while (acc >= 1 / 120) {
            if (SOLO) {
              const act = myC;
              for (const c of ["A", "B"]) { myC = c; me = bodies[c]; stepPhys(1 / 120, c === act ? keys : NOKEYS); if (dying) break; }
              if (!dying) { myC = act; me = bodies[act]; }
            } else stepPhys(1 / 120, keys);
            acc -= 1 / 120; if (dying) break;
          }
          if (!dying) {
            if (SOLO) { const act = myC; for (const c of ["A", "B"]) { myC = c; me = bodies[c]; interact(); } myC = act; me = bodies[act]; }
            else { interact(); send(); }
          }
        }
        if (lvl === -1 || !L || !me) return;
        if (remote) { const k = Math.min(1, dt * 14); rx += (remote.x - rx) * k; ry += (remote.y - ry) * k; }
        flash = Math.max(0, flash - dt * 1.5);
        draw(t, 0); drawFx(t, dt);
      }
      raf = requestAnimationFrame(frame);

      return {
        _b: bodies,
        update(d) {
          cur = Object.assign({}, d);
          const n = d.lvl == null ? 0 : Math.min(GA_LEVELS.length - 1, d.lvl);
          if (n === -1) {
            if (lvl !== -1) {
              lvl = -1; L = null; hostBusy = -1; resetNo = d.reset;
              tip.textContent = "Açık bir bölüme dokunun. Biten her bölüm ağaçta yeni dallar açar 🌱";
              if (d.son != null) { banner = { t0: performance.now(), ust: `Bölüm ${d.son + 1} tamam! ✨`, alt: GA_LEVELS[d.son].ad }; sfx("level"); }
            }
            mapHud(); return;
          }
          if (n !== lvl) { lvl = n; loadLevel(n); spawn(); rseen = false; resetNo = d.reset; gemSay = -1;
            banner = { t0: performance.now(), ust: n === GA_LEVELS.length - 1 ? "👑 Son Bölüm" : `Bölüm ${n + 1}`, alt: GA_LEVELS[n].ad }; }
          else if (d.reset !== resetNo) { resetNo = d.reset; spawn(); flash = 1; if (d.neden) sfx("die"); }
          { const gs = Object.keys(d.gems || {}).filter(k => k.indexOf(lvl + "_") === 0).length; if (gemSay >= 0 && gs > gemSay) sfx("gem"); gemSay = gs; }
          if (d.bitti) kutla();
          const tot = L.gems.length, got = L.gems.filter(g => (d.gems || {})[lvl + "_" + g.i]).length;
          api.hud(`Bölüm ${lvl + 1}/${GA_LEVELS.length} · 💖 ${got}/${tot}${d.olum ? ` · 🔥 ${d.olum}` : ""}`);
          if (d.neden && d.reset && api.now() - d.reset < 2500) tip.textContent = `💜 ${d.neden}! Baştan... ${SOLO ? "Yine dene." : "Birlikte yine deneyin."}`;
          if (api.host && d.kapi_yonetici === lvl && d.kapi_kullanici === lvl && hostBusy !== lvl) {
            hostBusy = lvl;
            const allGems = Object.keys(d.gems || {}).length, total = GA_LEVELS.reduce((s, g) => s + g.map.join("").replace(/[^hj]/g, "").length, 0);
            const prev = prog[lvl]; if (prev == null || got > prev) ilerRef.child(String(lvl)).set(got);
            if (!SOLO) log("Lilyum ile Yağmur", `Bölüm ${lvl + 1} (${GA_LEVELS[lvl].ad}) geçildi · 💖 ${got}/${tot}`);
            if (lvl >= GA_LEVELS.length - 1) { api.set({ bitti: api.now() }); const det = `Birlikte başardınız! 💞 ${allGems}/${total} kalp · ${d.olum || 0} kez yandınız`; setTimeout(() => api.finish("berabere", det), 3200); }
            else api.set({ lvl: -1, son: lvl, kapi_yonetici: null, kapi_kullanici: null, reset: api.now(), neden: null });
          }
        },
        destroy() {
          cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
          ["pointerdown", "keydown", "touchend", "click"].forEach(ev => removeEventListener(ev, unlock, true)); if (ilerRef) ilerRef.off("value"); cv.removeEventListener("pointerdown", mapTik); if (actx) { try { actx.close(); } catch (e) {} }
          if (opRef) { opRef.off("value"); myRef.remove(); }
        }
      };
    }
  };

  /* FK_BASLA — İki kişilik: Fener ile Kayık (kimlik "fener")
   * Sude (kullanici) = ⛵ Kayık: karanlıkta kürek çeker; sadece kendi küçük fenerini ve Fener'in ışığını görür.
   * Enes (yonetici) = 🗼 Fener: denizi soluk görür, ışığı çevirip yolu gösterir, şamandıraları yakar. */
  const FK_LEVELS = [
    { ad: "İlk Işık", ipucu: "Fener ışığı çevirir, Kayık ışığın düştüğü yerden limana gider. Kayalara çarpmayın!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#......h.......................#",
      "#.........##........##.........#",
      "#.........##........##.........#",
      "#.........................######",
      "#.........................######",
      "#..S..........h...........LLLF##",
      "#.........................LLL###",
      "#.........................######",
      "#...............##........######",
      "#...............##.............#",
      "#.......##............h........#",
      "#.......##.....................#",
      "#..............................#",
      "#..............................#",
      "################################"] },
    { ad: "Kayalık", ipucu: "Kayalar sıklaştı. Fener önden yolu taramalı.", map: [
      "################################",
      "#..............................#",
      "#.S............................#",
      "#.....##............##.........#",
      "#.....##.h..##......##....h....#",
      "#...........##.................#",
      "#...............##.....##......#",
      "#........##.....##.....##......#",
      "#........##....................#",
      "#..............h....##.........#",
      "#............##.....##....######",
      "#.....##.....##...........######",
      "#.....##.............h....LLLF##",
      "#................##.......LLL###",
      "#..........##....##....##.######",
      "#..........##..........##.######",
      "#..............................#",
      "################################"] },
    { ad: "Dar Boğaz", ipucu: "Kayalıkta tek bir geçit var. Fener onu bulsun, Kayık yavaşça geçsin.", map: [
      "################################",
      "#..............##..............#",
      "#..............##.........######",
      "#.....h........##.........######",
      "#..............##.........LLLF##",
      "#......##......##.........LLL###",
      "#......##......##.........######",
      "#..............##.........######",
      "#..............##....##........#",
      "#..............##....##........#",
      "#..............##..............#",
      "#...........h..................#",
      "#........##.......h............#",
      "#........##....##...##.........#",
      "#..S...........##...##.........#",
      "#..............##..............#",
      "#..............##..............#",
      "################################"] },
    { ad: "Şamandıralar", ipucu: "Feneri bir süre şamandıranın üstünde tut: yanar ve Kayık'a ışık olur. Çarpınca en son geçtiğiniz yanan şamandıradan devam edersiniz.", map: [
      "################################",
      "#..............................#",
      "#..S...........................#",
      "#.............h............b...#",
      "#..............................#",
      "#########################......#",
      "#########################......#",
      "#..............................#",
      "#..............h...........b...#",
      "#..b...........................#",
      "#..............................#",
      "#......#########################",
      "#......#########################",
      "#.........................######",
      "#.......h.................LLLF##",
      "#...................h.....LLL###",
      "#.........................######",
      "################################"] },
    { ad: "Akıntı", ipucu: "Ortadaki akıntı kayığı aşağı itiyor. Fener, akıntının bittiği yeri göster!", map: [
      "################################",
      "#..........vvvvvvvv............#",
      "#..........vvvvvvvv............#",
      "#..S.......vvvvvvvv............#",
      "#..........vvvvvvvv...##...b...#",
      "#..........vvvhvvvv...##.......#",
      "#....##....vvvvvvvv............#",
      "#....##....vvvvvvvv..h.........#",
      "#..........vvvvvvvv............#",
      "#..........vvvvvvvv....##......#",
      "#..........vvvvvvvv....##......#",
      "#.......h..vvvvvvvv.......######",
      "#..........vvvvvvvv.......######",
      "#..........vvvvvvvv.......LLLF##",
      "#..........vvvvvvvv.......LLL###",
      "#........############.....######",
      "#........############.....######",
      "################################"] },
    { ad: "Labirent", ipucu: "Kayaların arasındaki dar yollar. Fener her dönemeci tek tek aydınlatmalı.", map: [
      "################################",
      "#....##..........##............#",
      "#.S..##..........##............#",
      "#....##.h.....b..##........h...#",
      "#....##..........##............#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##....##......#",
      "#....##....##....##.......######",
      "#..........##.............######",
      "#.......b..##.h.....h.....LLLF##",
      "#..........##.............LLL###",
      "#..........##.............######",
      "################################"] },
    { ad: "Girdap", ipucu: "Girdaplar kayığı içine çeker. Ortasına yaklaşma, kürek çekip uzaklaş!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............h.....o.........#",
      "#........o.....................#",
      "#.........................######",
      "#...........##............######",
      "#...........##....##......LLLF##",
      "#.S...............##....h.LLL###",
      "#.........................######",
      "#.........................######",
      "#........h.....o...............#",
      "#.....................o........#",
      "#..............................#",
      "#..............................#",
      "#...............b..............#",
      "################################"] },
    { ad: "Uzun Gece", ipucu: "Liman çok uzakta. Şamandıraları yakarak ilerleyin, yol uzun ama ışık hep yanında.", map: [
      "################################",
      "#..............................#",
      "#.S............h.............b.#",
      "#..............................#",
      "#...########################...#",
      "#...########################...#",
      "#...##....#...........#........#",
      "#...##.b..#........h..#........#",
      "#...##....#.....#.....#........#",
      "#...##....#.....#.....#..h..b..#",
      "#...##.......h..#..............#",
      "#...##..........#..............#",
      "#...############################",
      "#...############################",
      "#.........................LLLF##",
      "#.b.........h.............LLL###",
      "#.........................######",
      "################################"] },
    { ad: "Fırtına", ipucu: "Akıntılar ve girdaplar bir arada. Fener sakin olsun, Kayık acele etmesin.", map: [
      "################################",
      "#.........................######",
      "#........h................######",
      "#...........##.....b......LLLF##",
      "#.....o.....##............LLL###",
      "#...........##...##.......######",
      "#...........##...##..^^^^.######",
      "#................##..^^^^......#",
      "#>>>>>>>>>.....h.....^^^^......#",
      "#>>>>>>>>>...........^^^^..h...#",
      "#.........<<<<<<<<<<<^^^^......#",
      "#...h.....<<<<<<<<<<<^^^^......#",
      "#....................^^^^......#",
      "#.....##.............^^^^......#",
      "#.....##.......o.....^^^^......#",
      "#.S...##..b..........^^^^......#",
      "#..............................#",
      "################################"] },
    { ad: "Sis", sis: true, ipucu: "Sis çöktü: ışık daha dar, kayığın feneri daha zayıf. Birbirinizi kaybetmeyin.", map: [
      "################################",
      "#.......##..........##.........#",
      "#.......##..........##.......S.#",
      "#.......##.......b..##.........#",
      "#.......##.h........##.h.......#",
      "#...h...##..........##.........#",
      "#.......##....##....##.........#",
      "#.......##....##....##...##....#",
      "######..##....##....##...##....#",
      "#.......##....##....##...##....#",
      "#.......##....##....##...##....#",
      "######........##.........##....#",
      "######........##.........##....#",
      "##FLLL........##.h.......##....#",
      "###LLL.....b..##.......b.##....#",
      "######........##.........##....#",
      "######........##.........##....#",
      "################################"] },
    { ad: "Kırık Kayalar", ipucu: "Her yer küçük kayalarla dolu. Yavaş ve dikkatli...", map: [
      "################################",
      "#..............................#",
      "#.......#...#...#...#...#......#",
      "#.......#...#...#...#...#......#",
      "#.......................h......#",
      "#..............................#",
      "######....#...#...#...#...#....#",
      "######....#...#...#...#...#....#",
      "##FLLL......h..................#",
      "###LLL.........................#",
      "######..#...#...#...#...#......#",
      "######..#...#...#...#...#......#",
      "#........b..........h..........#",
      "#..............................#",
      "#.........#...#...#...#...#....#",
      "#.........#...#.b.#...#...#.S..#",
      "#..............................#",
      "################################"] },
    { ad: "Yakamoz", ipucu: "Uzun koridorlar, kıvrılan bir yol. Akıntı bu sefer yardım ediyor, ona güven.", map: [
      "################################",
      "#...........##.................#",
      "#...........##...............S.#",
      "#..b............h...##.........#",
      "#...................##.........#",
      "#.....##########################",
      "#.......>>>>>>>>>>>>>>>........#",
      "#..h....>>>>>>>>>>>>>>>....h...#",
      "#.......>>>>>>>>>>>>>>>........#",
      "##########################.....#",
      "#..............................#",
      "######................h.##.....#",
      "######....##............##..b..#",
      "##FLLL....##...................#",
      "###LLL............##...........#",
      "######.........h..##...........#",
      "######............##...........#",
      "################################"] },
    { ad: "Ters Labirent", ipucu: "Labirent aynada: dönemeçler ters tarafta. Fener önden gitsin.", map: [
      "################################",
      "#............##..........##....#",
      "#............##..........##..S.#",
      "#...h........##..b.....h.##....#",
      "#............##..........##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "#......##....##....##....##....#",
      "######.......##....##....##....#",
      "######.............##..........#",
      "##FLLL.....h.....h.##..b.......#",
      "###LLL.............##..........#",
      "######.............##..........#",
      "################################"] },
    { ad: "İki Girdap", ipucu: "Girdapların tam ortasından geçen dar bir yol var. Fener onu göstersin.", map: [
      "################################",
      "#..............##..............#",
      "#..............##..............#",
      "#..............##..............#",
      "#........o.....##....o.........#",
      "#..............##..............#",
      "#..............##..............#",
      "#.........................######",
      "#........h................######",
      "#.S.........b..h..........LLLF##",
      "#....................h....LLL###",
      "#.........................######",
      "#..............##.........######",
      "#..............##..............#",
      "#........o.....##....o.........#",
      "#...h..........##..............#",
      "#..............##..............#",
      "################################"] },
    { ad: "Ters Fırtına", ipucu: "Fırtına geri döndü, ama bu sefer öbür kıyıdan.", map: [
      "################################",
      "######.........................#",
      "######................h........#",
      "##FLLL......b.....##...........#",
      "###LLL............##.....o.....#",
      "######.......##...##...........#",
      "######.^^^^..##...##...........#",
      "#......^^^^..##................#",
      "#......^^^^.....h.....<<<<<<<<<#",
      "#...h..^^^^...........<<<<<<<<<#",
      "#......^^^^>>>>>>>>>>>.........#",
      "#......^^^^>>>>>>>>>>>.....h...#",
      "#......^^^^....................#",
      "#......^^^^.............##.....#",
      "#......^^^^.....o.......##.....#",
      "#......^^^^..........b..##...S.#",
      "#..............................#",
      "################################"] },
    { ad: "Kayalık Koy", ipucu: "Koy küçük kayalarla dolu ve ortada bir girdap var. Şamandıraları yakmadan acele etme.", map: [
      "################################",
      "#.........................######",
      "#.........................######",
      "#.........................LLLF##",
      "#....#.......#.......#....LLL###",
      "#....#.....h.#.......#....######",
      "#.........................######",
      "#................#.............#",
      "#........#.......#.......#.....#",
      "#......h.#.............h.#.....#",
      "#..............................#",
      "#.........b.....o..............#",
      "#....#...............#.........#",
      "#....#.......#.......#.....h...#",
      "#........#...#.................#",
      "#.S......#.........h....b......#",
      "#..............................#",
      "################################"] },
    { ad: "Ters Uzun Gece", ipucu: "Gece uzun ve yol ters. Şamandıralar yine yolunu aydınlatacak.", map: [
      "################################",
      "#..............................#",
      "#.b.............h............S.#",
      "#..............................#",
      "#...########################...#",
      "#...########################...#",
      "#........#...........#....##...#",
      "#........#..h........#..b.##...#",
      "#........#.....#.....#....##...#",
      "#..b..h..#.....#.....#....##...#",
      "#..............#..h.......##...#",
      "#..............#..........##...#",
      "############################...#",
      "############################...#",
      "##FLLL.........................#",
      "###LLL.............h.........b.#",
      "######.........................#",
      "################################"] },
    { ad: "Ters Sis", sis: true, ipucu: "Sis öbür kıyıyı da sardı. Birbirinizi kaybetmeyin.", map: [
      "################################",
      "#.........##..........##.......#",
      "#.S.......##..........##.......#",
      "#.........##..b.......##.......#",
      "#.......h.##........h.##.......#",
      "#.........##..........##...h...#",
      "#.........##....##....##.......#",
      "#....##...##....##....##.......#",
      "#....##...##....##....##..######",
      "#....##...##....##....##.......#",
      "#....##...##....##....##.......#",
      "#....##.........##........######",
      "#....##.........##........######",
      "#....##.......h.##........LLLF##",
      "#....##.b.......##..b.....LLL###",
      "#....##.........##........######",
      "#....##.........##........######",
      "################################"] },
    { ad: "Ters Kırık Kayalar", ipucu: "Kırık kayaların aynası. Yavaş ve dikkatli...", map: [
      "################################",
      "#..............................#",
      "#......#...#...#...#...#.......#",
      "#......#...#...#...#...#.......#",
      "#......h.......................#",
      "#..............................#",
      "#....#...#...#...#...#....######",
      "#....#...#...#...#...#....######",
      "#..................h......LLLF##",
      "#.........................LLL###",
      "#......#...#...#...#...#..######",
      "#......#...#...#...#...#..######",
      "#..........h..........b........#",
      "#..............................#",
      "#....#...#...#...#...#.........#",
      "#..S.#...#...#.b.#...#.........#",
      "#..............................#",
      "################################"] },
    { ad: "Eve Dönüş", sis: true, ipucu: "Son yolculuk! Akıntı, girdap, sis... Fener'in ışığını takip et ve eve dön 🗼", map: [
      "################################",
      "######............##...........#",
      "######...##.......##.........S.#",
      "##FLLL...##.......##......h....#",
      "###LLL......h..b..##...........#",
      "######............##...........#",
      "##############....##...<<<<<<<<#",
      "##############....##...<<<<<<<<#",
      "#.................##...........#",
      "#.....h...........##...........#",
      "#.......................b......#",
      "#.......##################.....#",
      "#.......##################.....#",
      "#.............vv...............#",
      "#..b..........vv...........o...#",
      "#............hvv......h........#",
      "#.............vv...............#",
      "################################"] }
  ];
  const FK_SIM = {
    parse(n) {
      const lv = FK_LEVELS[n], g = lv.map.map(r => r.split(""));
      const L = { n, g, sis: !!lv.sis, kalp: [], sam: [], girdap: [], liman: [], start: null, fener: null };
      g.forEach((row, y) => row.forEach((c, x) => {
        if (c === "S") { L.start = { x: x + 0.5, y: y + 0.5 }; row[x] = "."; }
        else if (c === "h") { L.kalp.push({ x: x + 0.5, y: y + 0.5, i: L.kalp.length }); row[x] = "."; }
        else if (c === "b") { L.sam.push({ x: x + 0.5, y: y + 0.5, i: L.sam.length }); row[x] = "."; }
        else if (c === "o") { L.girdap.push({ x: x + 0.5, y: y + 0.5 }); row[x] = "."; }
        else if (c === "F") L.fener = { x: x + 0.5, y: y + 0.5 };
        else if (c === "L") L.liman.push({ x, y });
      }));
      L.yarim = L.sis ? 0.14 : 0.21;
      L.isikBoy = 34;
      return L;
    },
    at(L, x, y) { return (y < 0 || y >= 18 || x < 0 || x >= 32) ? "#" : L.g[y][x]; },
    kaya(c) { return c === "#" || c === "F"; },
    carpti(L, b) {
      const r = 0.3;
      for (let y = Math.floor(b.y - r); y <= Math.floor(b.y + r); y++) for (let x = Math.floor(b.x - r); x <= Math.floor(b.x + r); x++) {
        if (!this.kaya(this.at(L, x, y))) continue;
        const nx = Math.max(x, Math.min(b.x, x + 1)), ny = Math.max(y, Math.min(b.y, y + 1));
        if ((nx - b.x) ** 2 + (ny - b.y) ** 2 < r * r) return true;
      }
      return false;
    },
    aci(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; },
    /* k: { l, r, u, d } ya da { hx, hy } (parmağın basılı olduğu hedef) */
    adim(L, b, k, dt) {
      if (k.hx != null) {
        const dx = k.hx - b.x, dy = k.hy - b.y, dist = Math.hypot(dx, dy);
        if (dist > 0.25) {
          const da = this.aci(Math.atan2(dy, dx) - b.a);
          b.a += Math.max(-2.8 * dt, Math.min(2.8 * dt, da));
          const hiz = 3.2 * Math.max(0.2, Math.cos(da)) * Math.min(1, dist / 1.6 + 0.25);
          if (Math.abs(da) < 1.1 && b.v < hiz) b.v += 4.5 * dt; else if (b.v > hiz) b.v -= 5 * dt;
        }
      } else {
        b.a += ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 2.6 * dt;
        if (k.u) b.v += 4.5 * dt;
        if (k.d) b.v -= 5 * dt;
      }
      b.v *= Math.max(0, 1 - 1.1 * dt);
      b.v = Math.max(-1.2, Math.min(3.2, b.v));
      let vx = Math.cos(b.a) * b.v, vy = Math.sin(b.a) * b.v;
      const c = this.at(L, Math.floor(b.x), Math.floor(b.y));
      if (c === ">") vx += 1.5; else if (c === "<") vx -= 1.5; else if (c === "v") vy += 1.5; else if (c === "^") vy -= 1.5;
      for (const o of L.girdap) {
        const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy);
        if (d < 0.45) return "girdap";
        if (d < 2.8) { const f = 2.3 * (1 - d / 2.8); vx += (dx / d - dy / d * 0.6) * f; vy += (dy / d + dx / d * 0.6) * f; }
      }
      b.x += vx * dt; b.y += vy * dt;
      if (this.carpti(L, b)) return "kaya";
      if (L.liman.some(t => b.x > t.x && b.x < t.x + 1 && b.y > t.y && b.y < t.y + 1)) return "liman";
      return null;
    },
    isikta(L, a, px, py, pay) {
      const f = L.fener, dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy);
      if (d < 1.6) return true; if (d > L.isikBoy) return false;
      return Math.abs(this.aci(Math.atan2(dy, dx) - a)) < L.yarim + (pay || 0) / d;
    }
  };
  /* deniz haritası: 7'şerli üç sıra, yılan gibi kıvrılan bir yol */
  const FK_YOL = FK_LEVELS.map((_, i) => { const sira = Math.floor(i / 7), k = i % 7, ters = sira % 2 === 1;
    return { x: 3 + (ters ? 6 - k : k) * 4, y: 15 - sira * 5 + Math.sin(i * 1.7) * 0.7 }; });
  const FK = {
    tek: true,
    init: () => ({ lvl: -1, reset: 0, olum: 0 }),
    mount(api) {
      const sh = duoShell(api);
      const SOLO = !!api.solo;
      const KAYIK = SOLO || api.me.rol === "kullanici", FENER = SOLO || api.me.rol === "yonetici";
      const adK = api.names.kullanici || "Sude", adF = api.names.yonetici || "Enes";
      sh.status.textContent = SOLO ? "🎮 Tek başına: ⛵ ok tuşları / parmak · 🗼 A-D ya da 🗼 tuşları" : KAYIK ? `Sen: ⛵ Kayık · ${adF}: 🗼 Fener` : `Sen: 🗼 Fener · ${adK}: ⛵ Kayık`;
      const wrap = el("div"); wrap.style.cssText = "position:relative;width:100%;flex:1;min-height:0;display:flex;align-items:center;justify-content:center";
      const cv = document.createElement("canvas"); cv.style.cssText = "display:block;border-radius:14px;touch-action:none";
      wrap.appendChild(cv); sh.body.appendChild(wrap);
      const ctx = cv.getContext("2d");
      const dk = document.createElement("canvas"), dctx = dk.getContext("2d");
      const tip = el("div", "ek-sub"); tip.style.cssText = "font-size:.8rem;text-align:center;min-height:1.2em";
      sh.body.appendChild(tip);

      /* sesler */
      let actx = null, sesAcik = localStorage.getItem("ga_ses") !== "0";
      const audio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === "suspended") actx.resume(); return actx; };
      function tone(f, d, type, vol, at, f2) {
        const a = actx; if (!a || !sesAcik) return; const t0 = a.currentTime + (at || 0);
        const o = a.createOscillator(), g = a.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02);
      }
      const SFX = {
        gem: () => { tone(988, 0.09, "sine", 0.1); tone(1480, 0.16, "sine", 0.09, 0.07); },
        carp: () => { tone(160, 0.5, "sawtooth", 0.08, 0, 50); tone(90, 0.5, "triangle", 0.09, 0.03, 40); },
        sam: () => { tone(660, 0.3, "sine", 0.08); tone(990, 0.45, "sine", 0.07, 0.12); },
        korna: () => { tone(110, 0.9, "sawtooth", 0.05); tone(147, 0.9, "triangle", 0.05); },
        level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, i * 0.11)),
        win: () => { [392, 523, 659, 784, 659, 784, 1047, 1047].forEach((f, i) => tone(f, i === 7 ? 0.8 : 0.2, "triangle", 0.11, i * 0.16)); tone(110, 1.2, "sawtooth", 0.04, 1.5); }
      };
      const sfx = (k) => { if (sesAcik && actx) SFX[k](); };
      let acildi = false;
      const unlock = () => { const a = audio(); if (a && !acildi) { try { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); acildi = true; } catch (e) {} } };
      ["pointerdown", "keydown", "touchend", "click"].forEach(ev => addEventListener(ev, unlock, true));
      const sesBtn = el("button", "ek-btn", ""); sesBtn.type = "button"; sesBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:8px";
      const sesYaz = () => { sesBtn.textContent = sesAcik ? "🔊" : "🔇"; };
      sesBtn.addEventListener("click", () => { sesAcik = !sesAcik; localStorage.setItem("ga_ses", sesAcik ? "1" : "0"); sesYaz(); if (sesAcik) { audio(); sfx("gem"); } });
      sesYaz();
      const harBtn = el("button", "ek-btn", "🗺️"); harBtn.type = "button"; harBtn.title = "Deniz haritası"; harBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:6px";
      harBtn.addEventListener("click", () => { if (lvl >= 0 && !kutlama) api.set({ lvl: -1, son: null, vardi: null, cp: null, neden: null, reset: api.now() }); });
      setTimeout(() => { sh.status.appendChild(sesBtn); sh.status.appendChild(harBtn); }, 0);

      /* kontroller */
      const keys = { l: false, r: false, u: false, d: false, bl: false, br: false };
      const pad = el("div"); pad.style.cssText = "display:flex;justify-content:space-between;width:100%;gap:8px;padding:0 4px;flex-wrap:wrap";
      const mk = (txt, k) => { const b = el("button", "ek-btn", txt); b.type = "button"; b.style.cssText = "min-width:56px;min-height:50px;font-size:1.2rem;touch-action:none";
        const on = (e) => { e.preventDefault(); keys[k] = true; }, off = () => { keys[k] = false; };
        b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, off)); return b; };
      const grp = (...bs) => { const g = el("div"); g.style.cssText = "display:flex;gap:8px"; g.append(...bs); return g; };
      if (SOLO) pad.append(grp(mk("◀", "l"), mk("▲", "u"), mk("▶", "r"), mk("▼", "d")), grp(mk("🗼◀", "bl"), mk("🗼▶", "br")));
      else if (KAYIK) pad.append(grp(mk("◀", "l"), mk("▶", "r")), grp(mk("▼", "d"), mk("▲", "u")));
      else pad.append(grp(mk("◀ 🗼", "bl")), grp(mk("🗼 ▶", "br")));
      sh.body.appendChild(pad);
      if (SOLO) { const ex = el("button", "ek-btn", "Odaya dön"); ex.type = "button"; ex.style.cssText = "font-size:.75rem;padding:4px 10px;align-self:center;margin-top:4px";
        ex.addEventListener("click", () => api.exit && api.exit()); sh.body.appendChild(ex); }
      const km = SOLO ? { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "bl", A: "bl", q: "bl", Q: "bl", d: "br", D: "br", e: "br", E: "br" }
        : KAYIK ? { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "u", w: "u", W: "u", ArrowDown: "d", s: "d", S: "d" }
        : { ArrowLeft: "bl", a: "bl", A: "bl", ArrowRight: "br", d: "br", D: "br" };
      const kd = (e) => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = km[e.key]; if (k) { e.preventDefault(); keys[k] = true; } };
      const ku = (e) => { const k = km[e.key]; if (k) keys[k] = false; };
      addEventListener("keydown", kd); addEventListener("keyup", ku);
      let hedef = null, basili = false;
      const nokta = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / T, y: (e.clientY - r.top) / T }; };
      function pDown(e) {
        if (lvl === -1) return mapTik(e);
        if (lvl < 0 || !L) return;
        basili = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        pMove(e);
      }
      function pMove(e) {
        if (lvl < 0 || !L) return;
        const p = nokta(e);
        if (KAYIK) { if (basili) hedef = p; }
        else if (basili || e.pointerType === "mouse") beam = Math.atan2(p.y - L.fener.y, p.x - L.fener.x);
      }
      function pUp() { basili = false; hedef = null; }
      cv.addEventListener("pointerdown", pDown); cv.addEventListener("pointermove", pMove);
      ["pointerup", "pointercancel"].forEach(ev => cv.addEventListener(ev, pUp));

      /* ağ */
      const canli = SOLO ? null : games.opts.db.ref("oyun_odalari/" + api.g.id + "/canli");
      const myRef = SOLO ? null : canli.child(api.me.rol), opRef = SOLO ? null : canli.child(api.opp);
      let remote = null;
      if (opRef) opRef.on("value", (s) => { remote = s.val(); if (remote) remote.rt = Date.now(); });
      let lastSend = 0, lastSent = "";
      function send() {
        if (SOLO) return;
        const t = Date.now(); if (t - lastSend < 70) return;
        const o = KAYIK ? { x: +boat.x.toFixed(3), y: +boat.y.toFixed(3), a: +boat.a.toFixed(3), l: lvl } : { b: +beam.toFixed(3), l: lvl };
        const s = JSON.stringify(o); if (s === lastSent && t - lastSend < 2000) return;
        lastSend = t; lastSent = s; o.t = t; myRef.set(o);
      }

      let cur = {}, lvl = -2, resetNo = null, L = null, boat = null, beam = 0, dying = false, varildi = -1, hostBusy = -1, flash = 0;
      const samSure = {};
      let rb = null, rbeam = null;
      const kaynak = (n) => FK_LEVELS[n];
      function loadLevel(n) {
        L = FK_SIM.parse(n);
        beam = Math.atan2(L.start.y - L.fener.y, L.start.x - L.fener.x); rbeam = null; rb = null;
        Object.keys(samSure).forEach(k => delete samSure[k]);
        tip.textContent = `Bölüm ${n + 1}/${FK_LEVELS.length} · ${kaynak(n).ad} — ${kaynak(n).ipucu}`;
      }
      function spawn() {
        let p = L.start;
        if (cur.cp && String(cur.cp).split("_")[0] === String(lvl)) { const s = L.sam[+String(cur.cp).split("_")[1]]; if (s) p = s; }
        boat = { x: p.x, y: p.y, a: p.x > 16 ? Math.PI : 0, v: 0 };
        dying = false; hedef = null;
      }
      function die(neden) {
        if (dying) return; dying = true; flash = 1; sfx("carp");
        api.set({ reset: api.now(), olum: (cur.olum || 0) + 1, neden });
        if (!SOLO) log("Fener ile Kayık", `Bölüm ${lvl + 1}: ${neden}`);
      }
      function etkiles(dt) {
        if (!L || lvl < 0) return;
        if (KAYIK && boat && !dying) {
          const gems = cur.gems || {};
          L.kalp.forEach(h => { const k = lvl + "_" + h.i; if (!gems[k] && Math.hypot(h.x - boat.x, h.y - boat.y) < 0.65) { gems[k] = true; cur.gems = gems; api.set({ ["gems/" + k]: true }); } });
          const sam = cur.sam || {};
          L.sam.forEach(s => { const k = lvl + "_" + s.i; if (sam[k] && cur.cp !== k && Math.hypot(s.x - boat.x, s.y - boat.y) < 1.4) { cur.cp = k; api.set({ cp: k }); } });
        }
        if (FENER) {
          const sam = cur.sam || {};
          L.sam.forEach(s => { const k = lvl + "_" + s.i; if (sam[k]) return;
            if (FK_SIM.isikta(L, beam, s.x, s.y, 0.35)) { samSure[k] = (samSure[k] || 0) + dt; if (samSure[k] >= 0.8) { sam[k] = true; cur.sam = sam; api.set({ ["sam/" + k]: true }); } }
            else samSure[k] = Math.max(0, (samSure[k] || 0) - dt * 0.5); });
        }
      }

      /* çizim */
      let T = 1;
      const COLS = 32, ROWS = 18;
      function resize() {
        const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
        T = Math.max(6, Math.floor(Math.min(w / COLS, h / ROWS)));
        const dpr = Math.min(2, devicePixelRatio || 1);
        cv.style.width = T * COLS + "px"; cv.style.height = T * ROWS + "px";
        cv.width = dk.width = T * COLS * dpr; cv.height = dk.height = T * ROWS * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      api.onResize(resize); setTimeout(resize, 30);
      function heart(x, y, s, fill) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0.35);
        ctx.bezierCurveTo(-0.55, -0.05, -0.3, -0.55, 0, -0.25); ctx.bezierCurveTo(0.3, -0.55, 0.55, -0.05, 0, 0.35);
        ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      }
      function drawBoat(b, tm, etiket) {
        const px = b.x * T, py = b.y * T + Math.sin(tm / 380) * T * 0.04;
        ctx.save(); ctx.translate(px, py); ctx.rotate(b.a);
        ctx.fillStyle = "#8b5a2b"; ctx.beginPath(); ctx.moveTo(T * 0.5, 0); ctx.quadraticCurveTo(T * 0.15, T * 0.3, -T * 0.42, T * 0.22); ctx.lineTo(-T * 0.42, -T * 0.22); ctx.quadraticCurveTo(T * 0.15, -T * 0.3, T * 0.5, 0); ctx.fill();
        ctx.fillStyle = "#5b3a1a"; ctx.fillRect(-T * 0.05, -T * 0.04, T * 0.08, T * 0.08);
        ctx.fillStyle = "#f9a8d4"; ctx.beginPath(); ctx.moveTo(T * 0.02, -T * 0.02); ctx.lineTo(-T * 0.32, T * 0.02); ctx.lineTo(T * 0.02, -T * 0.42); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "rgba(253,230,138,.95)"; ctx.beginPath(); ctx.arc(px, py, T * 0.08, 0, 7); ctx.fill();
        if (etiket) { ctx.font = `600 ${Math.max(9, Math.round(T * 0.34))}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.fillText(etiket, px, py - T * 0.75); }
      }
      function drawFener(tm) {
        const f = L.fener, px = f.x * T, py = f.y * T;
        ctx.fillStyle = "#e5e7eb"; ctx.beginPath(); ctx.moveTo(px - T * 0.32, py + T * 0.5); ctx.lineTo(px - T * 0.2, py - T * 0.75); ctx.lineTo(px + T * 0.2, py - T * 0.75); ctx.lineTo(px + T * 0.32, py + T * 0.5); ctx.fill();
        ctx.fillStyle = "#dc2626"; ctx.fillRect(px - T * 0.28, py - T * 0.1, T * 0.56, T * 0.2); ctx.fillRect(px - T * 0.23, py - T * 0.55, T * 0.46, T * 0.16);
        ctx.fillStyle = "#1f2937"; ctx.fillRect(px - T * 0.24, py - T * 1.0, T * 0.48, T * 0.08);
        ctx.fillStyle = `rgba(253,230,138,${0.85 + 0.15 * Math.sin(tm / 200)})`; ctx.beginPath(); ctx.arc(px, py - T * 0.82, T * 0.15, 0, 7); ctx.fill();
      }
      function koni(c, a, boy, renk0, renk1) {
        const f = L.fener, px = f.x * T, py = f.y * T, w = L.yarim;
        const g = c.createRadialGradient(px, py, 0, px, py, boy * T); g.addColorStop(0, renk0); g.addColorStop(1, renk1);
        c.fillStyle = g; c.beginPath(); c.moveTo(px, py); c.arc(px, py, boy * T, a - w, a + w); c.closePath(); c.fill();
      }
      function delik(x, y, r, guc) {
        const g = dctx.createRadialGradient(x * T, y * T, 0, x * T, y * T, r * T);
        g.addColorStop(0, `rgba(0,0,0,${guc})`); g.addColorStop(0.6, `rgba(0,0,0,${guc * 0.75})`); g.addColorStop(1, "rgba(0,0,0,0)");
        dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x * T, y * T, r * T, 0, 7); dctx.fill();
      }
      function draw(tm) {
        const W = T * COLS, H = T * ROWS;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0b2a4a"); bg.addColorStop(1, "#061a30");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(147,197,253,.10)"; ctx.lineWidth = Math.max(1, T * 0.05);
        for (let y = 1; y < ROWS; y += 2) { ctx.beginPath(); for (let x = 0; x <= COLS; x += 0.5) { const yy = (y + Math.sin(x * 1.3 + tm / 700 + y) * 0.12) * T; if (x === 0) ctx.moveTo(0, yy); else ctx.lineTo(x * T, yy); } ctx.stroke(); }
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const c = L.g[y][x], px = x * T, py = y * T;
          if (c === "#" || c === "F") {
            ctx.fillStyle = "#2b3448"; ctx.fillRect(px, py, T, T);
            ctx.fillStyle = "#3c4862"; ctx.fillRect(px + T * 0.12, py + T * 0.12, T * 0.5, T * 0.38);
            ctx.fillStyle = "rgba(226,232,240,.35)";
            if (!FK_SIM.kaya(FK_SIM.at(L, x, y - 1))) ctx.fillRect(px, py, T, Math.max(1, T * 0.08));
            if (!FK_SIM.kaya(FK_SIM.at(L, x, y + 1))) ctx.fillRect(px, py + T - Math.max(1, T * 0.08), T, Math.max(1, T * 0.08));
            if (!FK_SIM.kaya(FK_SIM.at(L, x - 1, y))) ctx.fillRect(px, py, Math.max(1, T * 0.08), T);
            if (!FK_SIM.kaya(FK_SIM.at(L, x + 1, y))) ctx.fillRect(px + T - Math.max(1, T * 0.08), py, Math.max(1, T * 0.08), T);
          } else if (c === "L") {
            ctx.fillStyle = "rgba(180,120,60,.55)"; for (let i = 0; i < 3; i++) ctx.fillRect(px + T * 0.05, py + T * (0.12 + i * 0.3), T * 0.9, T * 0.16);
          } else if (c === ">" || c === "<" || c === "^" || c === "v") {
            const k = ((tm / 600) % 1), dx = c === ">" ? 1 : c === "<" ? -1 : 0, dy = c === "v" ? 1 : c === "^" ? -1 : 0;
            ctx.fillStyle = "rgba(147,197,253,.07)"; ctx.fillRect(px, py, T, T);
            ctx.strokeStyle = "rgba(186,230,253,.35)"; ctx.lineWidth = Math.max(1, T * 0.06);
            const cx = px + T / 2 + dx * (k - 0.5) * T * 0.6, cy = py + T / 2 + dy * (k - 0.5) * T * 0.6;
            ctx.beginPath(); ctx.moveTo(cx - dx * T * 0.18 - dy * T * 0.14, cy - dy * T * 0.18 - dx * T * 0.14); ctx.lineTo(cx, cy); ctx.lineTo(cx - dx * T * 0.18 + dy * T * 0.14, cy - dy * T * 0.18 + dx * T * 0.14); ctx.stroke();
          }
        }
        L.girdap.forEach(o => { ctx.strokeStyle = "rgba(186,230,253,.35)"; ctx.lineWidth = Math.max(1, T * 0.07);
          for (let i = 0; i < 4; i++) { const r = (0.5 + i * 0.6) * T, a0 = tm / (380 + i * 90) + i; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, r, a0, a0 + 3.6); ctx.stroke(); }
          ctx.fillStyle = "#020617"; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, T * 0.38, 0, 7); ctx.fill(); });
        const gems = cur.gems || {}, sam = cur.sam || {};
        L.kalp.forEach(h => { if (!gems[lvl + "_" + h.i]) heart(h.x * T, h.y * T + Math.sin(tm / 400 + h.i) * T * 0.08, T * 0.75, "#f472b6"); });
        L.sam.forEach(s => { const on = sam[lvl + "_" + s.i], k = samSure[lvl + "_" + s.i] || 0, by = s.y * T + Math.sin(tm / 500 + s.i) * T * 0.06;
          ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(s.x * T, by, T * 0.26, 0, 7); ctx.fill();
          ctx.fillStyle = "#f8fafc"; ctx.fillRect(s.x * T - T * 0.26, by - T * 0.06, T * 0.52, T * 0.12);
          ctx.fillStyle = on ? "#fde68a" : `rgba(253,230,138,${0.2 + k})`; ctx.beginPath(); ctx.arc(s.x * T, by - T * 0.32, T * 0.12, 0, 7); ctx.fill();
          if (!on && k > 0) { ctx.strokeStyle = "#fde68a"; ctx.lineWidth = Math.max(1, T * 0.07); ctx.beginPath(); ctx.arc(s.x * T, by, T * 0.45, -Math.PI / 2, -Math.PI / 2 + k / 0.8 * 6.283); ctx.stroke(); } });
        drawFener(tm);
        /* karanlık */
        const kv = KAYIK;
        const b = kv ? boat : rb;
        const a = FENER ? beam : (rbeam == null ? beam : rbeam);
        const sisK = L.sis ? 1 : 0;
        dctx.globalCompositeOperation = "source-over"; dctx.clearRect(0, 0, W, H);
        dctx.fillStyle = kv ? `rgba(2,6,18,${SOLO ? 0.9 : 0.95 + sisK * 0.02})` : `rgba(2,6,18,${0.62 + sisK * 0.1})`; dctx.fillRect(0, 0, W, H);
        dctx.globalCompositeOperation = "destination-out";
        koni(dctx, a, L.isikBoy, "rgba(0,0,0,1)", L.sis ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.7)");
        delik(L.fener.x, L.fener.y, 2.2, 1);
        L.liman.forEach(t => delik(t.x + 0.5, t.y + 0.5, 1.2, 0.6));
        L.sam.forEach(s => { if (sam[lvl + "_" + s.i]) delik(s.x, s.y, L.sis ? 1.8 : 2.4, 0.95); });
        if (b) delik(b.x, b.y, kv ? (L.sis ? 1.1 : 1.8) : 1.1, kv ? 1 : 0.8);
        dctx.globalCompositeOperation = "source-over";
        ctx.drawImage(dk, 0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = "lighter"; koni(ctx, a, L.isikBoy, "rgba(253,230,138,.22)", "rgba(253,230,138,0)"); ctx.restore();
        drawFener(tm);
        if (b) {
          const gorunur = kv || FK_SIM.isikta(L, a, b.x, b.y, 0.4) || L.sam.some(s => sam[lvl + "_" + s.i] && Math.hypot(s.x - b.x, s.y - b.y) < 2.2);
          if (gorunur) drawBoat(b, tm, SOLO ? null : kv ? "Sen" : adK);
          else { const fl = 0.55 + 0.45 * Math.sin(tm / 160); ctx.fillStyle = `rgba(253,230,138,${fl})`; ctx.beginPath(); ctx.arc(b.x * T, b.y * T, T * 0.19, 0, 7); ctx.fill();
            ctx.fillStyle = `rgba(253,230,138,${0.15 + fl * 0.3})`; ctx.beginPath(); ctx.arc(b.x * T, b.y * T, T * 0.7, 0, 7); ctx.fill(); }
        }
        if (FENER && !SOLO) { ctx.font = `600 ${Math.max(9, Math.round(T * 0.34))}px sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.fillText("Sen", L.fener.x * T, L.fener.y * T - T * 1.35); }
        if (flash > 0) { ctx.fillStyle = `rgba(248,113,113,${flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
      }

      /* deniz haritası */
      const ilerRef = games.opts.db.ref("oyun_odalari/" + api.g.id + "/ilerleme/" + (SOLO ? "tek_" + api.me.rol : "birlikte"));
      let prog = {};
      ilerRef.on("value", (snap) => { prog = snap.val() || {}; if (lvl === -1) mapHud(); });
      const acik = (i) => i === 0 || prog[i - 1] != null || prog[i] != null;
      const kalpSay = (i) => FK_LEVELS[i].map.join("").replace(/[^h]/g, "").length;
      function mapHud() { api.hud(`🗺️ Deniz Yolu · ✓ ${Object.keys(prog).length}/${FK_LEVELS.length}`); }
      function drawMap(tm) {
        const W = T * COLS, H = T * ROWS;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0a1a33"); bg.addColorStop(1, "#08304f"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 36; i++) { const sx = (i * 73 % 32), sy = (i * 37 % 6); ctx.fillStyle = `rgba(238,244,255,${0.15 + 0.25 * Math.abs(Math.sin(tm / 900 + i))})`; ctx.fillRect(sx * T, sy * T * 0.6, Math.max(1, T * 0.08), Math.max(1, T * 0.08)); }
        ctx.strokeStyle = "rgba(147,197,253,.12)"; ctx.lineWidth = Math.max(1, T * 0.05);
        for (let y = 5; y < ROWS; y += 1.5) { ctx.beginPath(); for (let x = 0; x <= COLS; x += 0.5) { const yy = (y + Math.sin(x * 1.1 + tm / 800 + y) * 0.15) * T; if (x === 0) ctx.moveTo(0, yy); else ctx.lineTo(x * T, yy); } ctx.stroke(); }
        const son = FK_YOL[FK_YOL.length - 1], fx = 30.2, fy = 2.6;
        ctx.fillStyle = "#2b3448"; ctx.beginPath(); ctx.ellipse(fx * T, (fy + 1.2) * T, T * 1.6, T * 0.7, 0, 0, 7); ctx.fill();
        L = { fener: { x: fx, y: fy } }; drawFener(tm); L = null;
        ctx.save(); ctx.globalCompositeOperation = "lighter"; const ba = Math.PI + Math.sin(tm / 1400) * 0.5;
        const g = ctx.createRadialGradient(fx * T, (fy - 0.8) * T, 0, fx * T, (fy - 0.8) * T, 14 * T); g.addColorStop(0, "rgba(253,230,138,.25)"); g.addColorStop(1, "rgba(253,230,138,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx * T, (fy - 0.8) * T); ctx.arc(fx * T, (fy - 0.8) * T, 14 * T, ba - 0.2, ba + 0.2); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.setLineDash([T * 0.25, T * 0.25]); ctx.strokeStyle = "rgba(253,230,138,.35)"; ctx.lineWidth = Math.max(1, T * 0.08);
        ctx.beginPath(); FK_YOL.forEach((n, i) => i ? ctx.lineTo(n.x * T, n.y * T) : ctx.moveTo(n.x * T, n.y * T)); ctx.lineTo(fx * T, (fy + 1) * T); ctx.stroke(); ctx.setLineDash([]);
        FK_YOL.forEach((n, i) => {
          const px = n.x * T, py = n.y * T, R = T * 0.82, bitti = prog[i] != null, ac = acik(i);
          if (ac && !bitti) { ctx.fillStyle = `rgba(253,230,138,${0.18 + 0.15 * Math.sin(tm / 300)})`; ctx.beginPath(); ctx.arc(px, py, R * 1.5, 0, 7); ctx.fill(); }
          if (bitti) { const gg = ctx.createLinearGradient(px - R, py - R, px + R, py + R); gg.addColorStop(0, "#f472b6"); gg.addColorStop(1, "#fbbf24"); ctx.fillStyle = gg; }
          else ctx.fillStyle = ac ? "#fef3c7" : "#24324a";
          ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill();
          ctx.lineWidth = Math.max(1, T * 0.08); ctx.strokeStyle = i === FK_LEVELS.length - 1 ? "#fde68a" : "rgba(255,255,255,.35)"; ctx.stroke();
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          if (!ac) { ctx.font = `${Math.round(T * 0.7)}px serif`; ctx.fillText("🔒", px, py); }
          else { ctx.fillStyle = bitti ? "#fff" : "#7c2d12"; ctx.font = `700 ${Math.round(T * 0.78)}px sans-serif`; ctx.fillText(i === FK_LEVELS.length - 1 ? "🏠" : String(i + 1), px, py + T * 0.04); }
          if (bitti) { ctx.font = `${Math.max(8, Math.round(T * 0.42))}px sans-serif`; ctx.fillStyle = "#fbcfe8"; ctx.fillText(`💖${prog[i]}/${kalpSay(i)}`, px, py + R + T * 0.4); }
        });
        ctx.textAlign = "left"; ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.font = `700 ${Math.round(T * 0.7)}px sans-serif`; ctx.fillText("🗺️ Deniz Yolu", T * 0.6, T * 1.0);
      }
      function mapTik(e) {
        if (lvl !== -1 || kutlama) return;
        const p = nokta(e), i = FK_YOL.findIndex(n => (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 1.3);
        if (i < 0) return;
        if (!acik(i)) { tip.textContent = "🔒 Bu bölüm henüz kapalı — önce bir öncekini bitirin."; return; }
        audio(); api.set({ lvl: i, son: null, vardi: null, cp: null, neden: null, reset: api.now() });
      }

      let raf = 0, last = 0, acc = 0, banner = null, kutlama = null, gemSay = -1, samSay = -1;
      const parts = [];
      function kutla() {
        if (kutlama) return; kutlama = { t0: performance.now() }; sfx("win");
        for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * COLS, y: ROWS + Math.random() * 6, vx: (Math.random() - 0.5) * 3, vy: -(4 + Math.random() * 7), s: 0.35 + Math.random() * 0.6, c: ["#f472b6", "#fbbf24", "#fde68a", "#93c5fd", "#f9a8d4"][i % 5], kalp: i % 3 !== 0, r: Math.random() * 6 });
      }
      function drawFx(tm, dt) {
        const W = T * COLS, H = T * ROWS;
        if (banner) {
          const k = (tm - banner.t0) / 1900; if (k >= 1) banner = null; else {
            const a = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1;
            ctx.globalAlpha = a; ctx.fillStyle = "rgba(5,11,29,.72)"; ctx.fillRect(0, H * 0.36, W, H * 0.26);
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fde68a"; ctx.font = `700 ${Math.round(T * 1.1)}px sans-serif`;
            ctx.fillText(banner.ust, W / 2, H * 0.45); ctx.fillStyle = "rgba(238,244,255,.85)"; ctx.font = `${Math.round(T * 0.6)}px sans-serif`; ctx.fillText(banner.alt, W / 2, H * 0.55);
            ctx.globalAlpha = 1;
          }
        }
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 3; if (p.y > ROWS + 8) { parts.splice(i, 1); continue; }
          if (p.kalp) heart(p.x * T, p.y * T, T * p.s, p.c); else { ctx.save(); ctx.translate(p.x * T, p.y * T); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-T * 0.15, -T * 0.07, T * 0.3, T * 0.14); ctx.restore(); } }
        if (kutlama) {
          const k = Math.min(1, (tm - kutlama.t0) / 700);
          ctx.globalAlpha = k; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = `700 ${Math.round(T * 1.2)}px sans-serif`; ctx.fillStyle = "#fde68a"; ctx.fillText("⛵ Kayık eve döndü! 🗼", W / 2, H * 0.3 + Math.sin(tm / 260) * T * 0.15);
          ctx.globalAlpha = 1;
        }
      }
      const yumusat = (a, b, k) => a + FK_SIM.aci(b - a) * k;
      function frame(t) {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        if (lvl === -1) { drawMap(t); drawFx(t, dt); return; }
        if (!L || lvl < 0) return;
        if (FENER) beam += ((keys.br ? 1 : 0) - (keys.bl ? 1 : 0)) * 1.7 * dt;
        if (!kutlama && KAYIK && boat && !dying) {
          acc += dt;
          while (acc >= 1 / 120) {
            const k = hedef ? { hx: hedef.x, hy: hedef.y } : keys;
            const sonuc = FK_SIM.adim(L, boat, k, 1 / 120);
            acc -= 1 / 120;
            if (sonuc === "kaya") { die("Kayık kayaya çarptı"); break; }
            if (sonuc === "girdap") { die("Kayık girdaba kapıldı"); break; }
            if (sonuc === "liman" && varildi !== lvl) { varildi = lvl; api.set({ vardi: lvl }); break; }
          }
        } else acc = 0;
        if (!L || lvl < 0) return;
        if (!kutlama) etkiles(dt);
        if (!L || lvl < 0) return;
        if (!SOLO && (KAYIK ? boat : true)) send();
        if (lvl < 0 || !L) return;
        if (!SOLO && remote && remote.l === lvl && Date.now() - (remote.rt || 0) < 8000) {
          const k = Math.min(1, dt * 12);
          if (KAYIK && remote.b != null) rbeam = rbeam == null ? remote.b : yumusat(rbeam, remote.b, k);
          if (!KAYIK && remote.x != null) { if (!rb) rb = { x: remote.x, y: remote.y, a: remote.a }; else { rb.x += (remote.x - rb.x) * k; rb.y += (remote.y - rb.y) * k; rb.a = yumusat(rb.a, remote.a, k); } }
        }
        flash = Math.max(0, flash - dt * 1.5);
        draw(t); drawFx(t, dt);
      }
      raf = requestAnimationFrame(frame);

      return {
        _sim: () => ({ boat, L, lvl, beam, cur }),
        _keys: keys,
        _aim: (a) => { beam = a; },
        _hedef: (p) => { hedef = p; },
        update(d) {
          cur = Object.assign({}, d);
          const n = d.lvl == null ? 0 : Math.min(FK_LEVELS.length - 1, d.lvl);
          if (n === -1) {
            if (lvl !== -1) {
              lvl = -1; L = null; boat = null; hostBusy = -1; varildi = -1; resetNo = d.reset;
              tip.textContent = "Açık bir bölüme dokunun. Her bitirdiğiniz bölüm kayığı eve biraz daha yaklaştırır 🗼";
              if (d.son != null) { banner = { t0: performance.now(), ust: `Bölüm ${d.son + 1} tamam! ⚓`, alt: FK_LEVELS[d.son].ad }; sfx("level"); }
            }
            mapHud(); return;
          }
          if (n !== lvl) { lvl = n; loadLevel(n); spawn(); resetNo = d.reset; varildi = -1; gemSay = -1; samSay = -1; sfx("korna");
            banner = { t0: performance.now(), ust: n === FK_LEVELS.length - 1 ? "🏠 Son Yolculuk" : `Bölüm ${n + 1}`, alt: FK_LEVELS[n].ad }; }
          else if (d.reset !== resetNo) { resetNo = d.reset; spawn(); flash = 1; if (d.neden && !KAYIK) sfx("carp"); }
          { const gs = Object.keys(d.gems || {}).filter(k => k.indexOf(lvl + "_") === 0).length; if (gemSay >= 0 && gs > gemSay) sfx("gem"); gemSay = gs; }
          { const ss = Object.keys(d.sam || {}).filter(k => k.indexOf(lvl + "_") === 0).length; if (samSay >= 0 && ss > samSay) sfx("sam"); samSay = ss; }
          if (d.bitti) kutla();
          const tot = L.kalp.length, got = L.kalp.filter(h => (d.gems || {})[lvl + "_" + h.i]).length;
          const sTot = L.sam.length, sGot = L.sam.filter(s => (d.sam || {})[lvl + "_" + s.i]).length;
          api.hud(`Bölüm ${lvl + 1}/${FK_LEVELS.length} · 💖 ${got}/${tot}${sTot ? ` · 🕯️ ${sGot}/${sTot}` : ""}${d.olum ? ` · 💥 ${d.olum}` : ""}`);
          if (d.neden && d.reset && api.now() - d.reset < 2500) tip.textContent = `💥 ${d.neden}! ${cur.cp && String(cur.cp).split("_")[0] === String(lvl) ? "Son yanan şamandıradan" : "Baştan"} devam...`;
          if (api.host && d.vardi === lvl && hostBusy !== lvl) {
            hostBusy = lvl;
            const allGems = Object.keys(d.gems || {}).length, total = FK_LEVELS.reduce((s, g) => s + g.map.join("").replace(/[^h]/g, "").length, 0);
            const prev = prog[lvl]; if (prev == null || got > prev) ilerRef.child(String(lvl)).set(got);
            if (!SOLO) log("Fener ile Kayık", `Bölüm ${lvl + 1} (${FK_LEVELS[lvl].ad}) geçildi · 💖 ${got}/${tot}`);
            if (lvl >= FK_LEVELS.length - 1) { api.set({ bitti: api.now() }); const det = `Kayık eve döndü! 🗼 ${allGems}/${total} kalp · ${d.olum || 0} kez çarptınız`; setTimeout(() => api.finish("berabere", det), 3200); }
            else api.set({ lvl: -1, son: lvl, vardi: null, cp: null, reset: api.now(), neden: null });
          }
        },
        destroy() {
          cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
          ["pointerdown", "keydown", "touchend", "click"].forEach(ev => removeEventListener(ev, unlock, true)); ilerRef.off("value");
          if (actx) { try { actx.close(); } catch (e) {} }
          if (opRef) { opRef.off("value"); myRef.remove(); }
        }
      };
    }
  };
  /* FK_BITIS */

  /* UG_BASLA — İki kişilik: Usta ile Gezgin (kimlik "usta")
   * Sude (kullanici) = 🏮 Gezgin: yürür, zıplar, köprüden karşıya geçer.
   * Enes (yonetici) = 🔨 Usta: elindeki birkaç tahtayı boş yerlere çakar ya da söker; köprüyü Gezgin'in önüne kurar. */
  const UG_LEVELS = [
    { ad: "İlk Tahta", tahta: 4, ipucu: "Usta boş tahta yerlerine dokunup tahta çakar, Gezgin üstünden yürür. Karşıdaki eve ulaşın!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.....h.....h........h.........#",
      "#.S..........................E.#",
      "##########____##################",
      "##########....##################",
      "##########....##################",
      "##########....##################"] },
    { ad: "Az Tahta", tahta: 3, ipucu: "Uçurum geniş ama Usta'nın elinde 3 tahta var. Gezgin geçtikçe arkadaki tahtayı sök, önüne çak!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..........h..h........h.......#",
      "#.S..........................E.#",
      "########________################",
      "########........################",
      "########........################",
      "########........################"] },
    { ad: "Basamaklar", tahta: 3, ipucu: "Yol yukarı çıkıyor. Gezgin basamaklara zıplasın, Usta önünü hazırlasın.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#........................h.....#",
      "#............................E.#",
      "#................h..############",
      "#...................############",
      "#.......h..####_____############",
      "#.S........####.....############",
      "#######____####.....############",
      "#######....####.....############",
      "#######....####.....############"] },
    { ad: "Dikenli Yol", tahta: 3, ipucu: "Mor dikenlerin üstünden zıpla, uçurumda Usta'nın tahtalarına güven.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.....h.................h......#",
      "#...............h..............#",
      "#.S..........................E.#",
      "######x######______#####xx######",
      "#############......#############",
      "#############......#############",
      "#############......#############"] },
    { ad: "Çürük Tahtalar", tahta: 3, ipucu: "Koyu tahtalar çürük: üstüne basılınca bir saniye sonra kırılır ve Usta'nın eline geri döner. Durmadan yürü!", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.........h...h.........h......#",
      "#.S..........................E.#",
      "########ccccccccc###############",
      "########.........###############",
      "########.........###############",
      "########.........###############"] },
    { ad: "Dikenli Vadi", tahta: 3, ipucu: "Köprünün altı diken dolu. Usta acele etmesin, Gezgin de.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.......h.....h.....h..........#",
      "#............................E.#",
      "#.....####_______________#######",
      "#.S...####...............#######",
      "##########...............#######",
      "##########xxxxxxxxxxxxxxx#######",
      "################################"] },
    { ad: "Uzun Köprü", tahta: 3, ipucu: "Upuzun bir köprü. Ortadaki bayrağa ulaşırsanız düşseniz bile oradan devam edersiniz.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.........h..........h......h..#",
      "#.S............k.............E.#",
      "######_________##_________######",
      "######.........##.........######",
      "######.........##.........######",
      "######.........##.........######",
      "######.........##.........######"] },
    { ad: "İki Tahta", tahta: 2, ipucu: "Sadece 2 tahta! Gezgin tam tahtanın üstünde dursun, Usta arkadakini sökene kadar beklesin.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#.........h........h......h....#",
      "#.S...........k..............E.#",
      "#######______###_______#########",
      "#######......###.......#########",
      "#######......###.......#########",
      "#######......###.......#########"] },
    { ad: "Dikenli Çürük", tahta: 3, ipucu: "Önce çürük tahtalar, sonra dikenler, sonra yine uçurum.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............h...............#",
      "#........h...........h.........#",
      "#.S..........k...............E.#",
      "######cccccc###x##_______#######",
      "######......######.......#######",
      "######......######.......#######",
      "######......######.......#######"] },
    { ad: "Merdiven Köprü", tahta: 3, ipucu: "Tahtalar basamak gibi yukarı çıkıyor, sonra aşağı iniyor. Her basamağa zıpla.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#................h.............#",
      "#...............k..............#",
      "#.........h..__####............#",
      "#..........__..####__..h.......#",
      "#........__....####..__......E.#",
      "#.S....__......####....__#######",
      "#####__........####......#######",
      "#####..........####......#######",
      "#####..........####......#######"] },
    { ad: "Uzun Yol", tahta: 3, ipucu: "Tahta, çürük tahta, diken... hepsi bir arada. Sabırla.", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#....................h.........#",
      "#......h.........h........h....#",
      "#.S........k.................E.#",
      "#####_____####cccccc#x##____####",
      "#####.....####......####....####",
      "#####.....####......####....####",
      "#####.....####......####....####"] },
    { ad: "Kavuşma", tahta: 3, ipucu: "Son köprü! Bunu da birlikte tamamlayın, karşıda ev sizi bekliyor 🏠", map: [
      "################################",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#..............................#",
      "#...........h...h......h....h..#",
      "#.................k..........E.#",
      "#.......h..###cccc##_______#####",
      "#.S........###....##.......#####",
      "#####______###....##.......#####",
      "#####......###....##.......#####",
      "#####......###....##.......#####"] }
  ];
  const UG_YOL = UG_LEVELS.map((_, i) => { const sira = Math.floor(i / 6), k = i % 6, ters = sira % 2 === 1;
    return { x: 4 + (ters ? 5 - k : k) * 4.8, y: 14.6 - sira * 5.4 + Math.sin(i * 1.7) * 0.6 }; });
  const UG = {
    tek: true,
    init: () => ({ lvl: -1, reset: 0, olum: 0 }),
    mount(api) {
      const sh = duoShell(api);
      const SOLO = !!api.solo;
      const GEZ = SOLO || api.me.rol === "kullanici", USTA = SOLO || api.me.rol === "yonetici";
      const adG = api.names.kullanici || "Sude", adU = api.names.yonetici || "Enes";
      sh.status.textContent = SOLO ? "🎮 Tek başına: 🏮 ok tuşları · 🔨 tahta yerlerine dokun" : GEZ ? `Sen: 🏮 Gezgin · ${adU}: 🔨 Usta` : `Sen: 🔨 Usta · ${adG}: 🏮 Gezgin`;
      const wrap = el("div"); wrap.style.cssText = "position:relative;width:100%;flex:1;min-height:0;display:flex;align-items:center;justify-content:center";
      const cv = document.createElement("canvas"); cv.style.cssText = "display:block;border-radius:14px;touch-action:none";
      wrap.appendChild(cv); sh.body.appendChild(wrap);
      const ctx = cv.getContext("2d");
      const tip = el("div", "ek-sub"); tip.style.cssText = "font-size:.8rem;text-align:center;min-height:1.2em";
      sh.body.appendChild(tip);

      /* sesler */
      let actx = null, sesAcik = localStorage.getItem("ga_ses") !== "0";
      const audio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === "suspended") actx.resume(); return actx; };
      function tone(f, d, type, vol, at, f2) {
        const a = actx; if (!a || !sesAcik) return; const t0 = a.currentTime + (at || 0);
        const o = a.createOscillator(), g = a.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02);
      }
      const SFX = {
        jump: () => tone(380, 0.12, "square", 0.04, 0, 620),
        gem: () => { tone(988, 0.09, "sine", 0.1); tone(1480, 0.16, "sine", 0.09, 0.07); },
        cekic: () => { tone(220, 0.06, "square", 0.08); tone(180, 0.08, "triangle", 0.08, 0.07); },
        sok: () => tone(300, 0.12, "triangle", 0.06, 0, 160),
        kir: () => { tone(140, 0.25, "sawtooth", 0.06, 0, 60); },
        die: () => { tone(420, 0.45, "sawtooth", 0.07, 0, 70); tone(300, 0.35, "triangle", 0.06, 0.05, 60); },
        hata: () => tone(150, 0.15, "square", 0.05),
        bayrak: () => { tone(660, 0.15, "triangle", 0.08); tone(880, 0.2, "triangle", 0.07, 0.1); },
        level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, i * 0.11)),
        win: () => { [523, 659, 784, 659, 784, 1047, 988, 1047].forEach((f, i) => tone(f, i === 7 ? 0.7 : 0.2, "triangle", 0.11, i * 0.16)); }
      };
      const sfx = (k) => { if (sesAcik && actx) SFX[k](); };
      let acildi = false;
      const unlock = () => { const a = audio(); if (a && !acildi) { try { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); acildi = true; } catch (e) {} } };
      ["pointerdown", "keydown", "touchend", "click"].forEach(ev => addEventListener(ev, unlock, true));
      const sesBtn = el("button", "ek-btn", ""); sesBtn.type = "button"; sesBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:8px";
      const sesYaz = () => { sesBtn.textContent = sesAcik ? "🔊" : "🔇"; };
      sesBtn.addEventListener("click", () => { sesAcik = !sesAcik; localStorage.setItem("ga_ses", sesAcik ? "1" : "0"); sesYaz(); if (sesAcik) { audio(); sfx("gem"); } });
      sesYaz();
      const harBtn = el("button", "ek-btn", "🗺️"); harBtn.type = "button"; harBtn.title = "Köprü yolu"; harBtn.style.cssText = "font-size:.8rem;padding:3px 9px;margin-left:6px";
      harBtn.addEventListener("click", () => { if (lvl >= 0 && !kutlama) api.set({ lvl: -1, son: null, vardi: null, cp: null, neden: null, reset: api.now() }); });
      setTimeout(() => { sh.status.appendChild(sesBtn); sh.status.appendChild(harBtn); }, 0);

      /* kontroller */
      const keys = { l: false, r: false, j: false };
      const NOKEYS = { l: false, r: false, j: false };
      if (GEZ) {
        const pad = el("div"); pad.style.cssText = "display:flex;justify-content:space-between;width:100%;gap:10px;padding:0 4px";
        const mk = (txt, k) => { const b = el("button", "ek-btn", txt); b.type = "button"; b.style.cssText = "min-width:64px;min-height:52px;font-size:1.3rem;touch-action:none";
          const on = (e) => { e.preventDefault(); keys[k] = true; }, off = () => { keys[k] = false; };
          b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, off)); return b; };
        const lr = el("div"); lr.style.cssText = "display:flex;gap:10px"; lr.append(mk("◀", "l"), mk("▶", "r"));
        pad.append(lr, mk("⤒", "j")); sh.body.appendChild(pad);
      }
      if (SOLO) { const ex = el("button", "ek-btn", "Odaya dön"); ex.type = "button"; ex.style.cssText = "font-size:.75rem;padding:4px 10px;align-self:center;margin-top:4px";
        ex.addEventListener("click", () => api.exit && api.exit()); sh.body.appendChild(ex); }
      const km = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "j", w: "j", W: "j", " ": "j" };
      const kd = (e) => { if (!GEZ || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; const k = km[e.key]; if (k) { e.preventDefault(); keys[k] = true; } };
      const ku = (e) => { const k = km[e.key]; if (k) keys[k] = false; };
      addEventListener("keydown", kd); addEventListener("keyup", ku);

      /* ağ */
      const canli = SOLO ? null : games.opts.db.ref("oyun_odalari/" + api.g.id + "/canli");
      const myRef = SOLO ? null : canli.child(api.me.rol), opRef = SOLO ? null : canli.child(api.opp);
      let remote = null, rx = 0, ry = 0, rseen = false;
      if (opRef) opRef.on("value", (s) => { remote = s.val(); if (remote) remote.rt = Date.now(); });
      let lastSend = 0, lastSent = "";
      function send() {
        if (SOLO || !GEZ || !me) return;
        const t = Date.now(); if (t - lastSend < 70) return;
        const o = { x: +me.x.toFixed(3), y: +me.y.toFixed(3), f: me.f, l: lvl };
        const s = JSON.stringify(o); if (s === lastSent && t - lastSend < 2000) return;
        lastSend = t; lastSent = s; o.t = t; myRef.set(o);
      }

      let cur = {}, lvl = -2, resetNo = null, L = null, me = null, dying = false, varildi = -1, hostBusy = -1, flash = 0, cekicFx = null;
      const ROWS = 18, COLS = 32, PW = 0.7, PH = 0.9;
      const curukT = {};
      function loadLevel(n) {
        const lv = UG_LEVELS[n], g = lv.map.map(r => r.split(""));
        L = { n, g, butce: lv.tahta, yer: [], kalp: [], bayrak: [], start: null, ev: null };
        const idx = {};
        g.forEach((row, y) => row.forEach((c, x) => {
          if (c === "S") { L.start = { x, y }; row[x] = "."; }
          else if (c === "E") { L.ev = { x, y }; row[x] = "."; }
          else if (c === "h") { L.kalp.push({ x, y, i: L.kalp.length }); row[x] = "."; }
          else if (c === "k") { L.bayrak.push({ x, y, i: L.bayrak.length }); row[x] = "."; }
          else if (c === "_" || c === "c") { idx[x + "," + y] = L.yer.length; L.yer.push({ x, y, c: c === "c", i: L.yer.length }); }
        }));
        L.idx = idx;
        Object.keys(curukT).forEach(k => delete curukT[k]);
        tip.textContent = `Bölüm ${n + 1}/${UG_LEVELS.length} · ${lv.ad} — ${lv.ipucu}`;
      }
      const tKey = (i) => lvl + "_" + i;
      const var_ = (i) => !!(cur.tahta || {})[tKey(i)];
      const kullanilan = () => L ? L.yer.filter(y => var_(y.i)).length : 0;
      function spawn() {
        let p = L.start;
        if (cur.cp && String(cur.cp).split("_")[0] === String(lvl)) { const b = L.bayrak[+String(cur.cp).split("_")[1]]; if (b) p = b; }
        me = { x: p.x + 0.15, y: p.y + 0.1, vx: 0, vy: 0, g: false, f: 1 };
        dying = false;
      }
      const at = (x, y) => (y < 0 || x < 0 || x >= COLS) ? "#" : y >= ROWS ? "." : L.g[y][x];
      function solid(x, y) {
        const c = at(x, y);
        if (c === "#" || c === "x") return true;
        if (c === "_" || c === "c") { const i = L.idx[x + "," + y]; return i != null && var_(i); }
        return false;
      }
      function overlapTiles(p, fn) { for (let y = Math.floor(p.y); y <= Math.floor(p.y + PH - 1e-4); y++) for (let x = Math.floor(p.x); x <= Math.floor(p.x + PW - 1e-4); x++) fn(x, y); }
      function die(why) {
        if (dying) return; dying = true; flash = 1; sfx("die");
        api.set({ reset: api.now(), olum: (cur.olum || 0) + 1, neden: why });
        if (!SOLO) log("Usta ile Gezgin", `Bölüm ${lvl + 1}: ${why}`);
      }
      function stepPhys(dt, k) {
        if (!L || lvl < 0 || !me) return;
        const sp = 5.5, acc = 70;
        const want = (k.r ? 1 : 0) - (k.l ? 1 : 0);
        if (want) me.f = want;
        const dv = want * sp - me.vx, mx = (me.g ? acc : acc * 0.7) * dt; me.vx += Math.max(-mx, Math.min(mx, dv));
        if (k.j && me.g) { me.vy = -16.5; me.g = false; sfx("jump"); }
        me.vy = Math.min(me.vy + 40 * dt, 22);
        const inside = new Set(); overlapTiles(me, (x, y) => inside.add(x + "," + y));
        const hit = (x, y) => solid(x, y) && !inside.has(x + "," + y);
        me.x += me.vx * dt;
        overlapTiles(me, (x, y) => { if (hit(x, y)) { if (me.vx > 0) me.x = x - PW; else if (me.vx < 0) me.x = x + 1; me.vx = 0; } });
        me.y += me.vy * dt; me.g = false;
        overlapTiles(me, (x, y) => { if (hit(x, y)) { if (me.vy > 0) { me.y = y - PH; me.g = true; } else if (me.vy < 0) me.y = y + 1; me.vy = 0; } });
        if (me.g) {
          const fy = Math.floor(me.y + PH + 0.02);
          for (let x = Math.floor(me.x); x <= Math.floor(me.x + PW - 1e-4); x++) {
            const c = at(x, fy);
            if (c === "x") return die(`${adG} dikenlere bastı`);
            if (c === "c") { const i = L.idx[x + "," + fy]; if (i != null && var_(i) && curukT[tKey(i)] == null) { curukT[tKey(i)] = 0; } }
          }
        }
        if (me.y > ROWS + 0.5) die(`${adG} uçuruma düştü`);
      }
      function etkiles(dt) {
        if (!L || lvl < 0 || !me || dying) return;
        const gems = cur.gems || {};
        L.kalp.forEach(h => { const k = tKey(h.i); if (!gems[k] && me.x < h.x + 0.85 && me.x + PW > h.x + 0.15 && me.y < h.y + 0.85 && me.y + PH > h.y + 0.15) { gems[k] = true; cur.gems = gems; api.set({ ["gems/" + k]: true }); } });
        L.bayrak.forEach(b => { const k = tKey(b.i); if (cur.cp !== k && Math.abs(me.x + PW / 2 - (b.x + 0.5)) < 0.6 && Math.abs(me.y + PH / 2 - (b.y + 0.5)) < 1) { cur.cp = k; api.set({ cp: k }); sfx("bayrak"); } });
        Object.keys(curukT).forEach(k => { curukT[k] += dt; if (curukT[k] >= 1.0) { delete curukT[k]; if ((cur.tahta || {})[k]) { const t = Object.assign({}, cur.tahta); delete t[k]; cur.tahta = t; api.set({ ["tahta/" + k]: null }); sfx("kir"); } } });
        const e = L.ev, cx = me.x + PW / 2, cy = me.y + PH / 2;
        if (e && me.g && cx > e.x - 0.2 && cx < e.x + 1.2 && cy > e.y - 0.5 && cy < e.y + 1 && varildi !== lvl) { varildi = lvl; api.set({ vardi: lvl }); }
      }
      /* usta: tahta çak / sök */
      function gezginKonum() { if (GEZ) return me; if (remote && remote.l === lvl && Date.now() - (remote.rt || 0) < 8000) return { x: remote.x, y: remote.y }; return null; }
      function ustundeMi(y) { const p = gezginKonum(); if (!p) return false; return p.x < y.x + 1 && p.x + PW > y.x && p.y + PH > y.y - 0.15 && p.y < y.y + 1; }
      function yerTik(i) {
        if (!L || lvl < 0 || i == null) return;
        const y = L.yer[i], k = tKey(i);
        if (var_(i)) {
          if (ustundeMi(y)) { tip.textContent = `🔨 ${GEZ && !SOLO ? "Üstündesin" : adG + " bu tahtanın üstünde"}, şimdi sökemezsin!`; sfx("hata"); return; }
          const t = Object.assign({}, cur.tahta || {}); delete t[k]; cur.tahta = t; api.set({ ["tahta/" + k]: null }); sfx("sok");
        } else {
          if (kullanilan() >= L.butce) { tip.textContent = "🪵 Elinde tahta kalmadı! Arkada kalan bir tahtaya dokunup sök, sonra önüne çak."; sfx("hata"); return; }
          const t = Object.assign({}, cur.tahta || {}); t[k] = true; cur.tahta = t; api.set({ ["tahta/" + k]: true }); sfx("cekic");
          cekicFx = { x: y.x, y: y.y, t0: performance.now() };
        }
      }
      function nokta(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / T, y: (e.clientY - r.top) / T }; }
      function pDown(e) {
        if (lvl === -1) return mapTik(e);
        if (!USTA || !L || lvl < 0) return;
        const p = nokta(e); let best = null, bd = 1.2;
        L.yer.forEach(y => { const d = Math.hypot(y.x + 0.5 - p.x, y.y + 0.5 - p.y); if (d < bd) { bd = d; best = y.i; } });
        yerTik(best);
      }
      cv.addEventListener("pointerdown", pDown);

      /* çizim */
      let T = 1;
      function resize() {
        const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
        T = Math.max(6, Math.floor(Math.min(w / COLS, h / ROWS)));
        const dpr = Math.min(2, devicePixelRatio || 1);
        cv.style.width = T * COLS + "px"; cv.style.height = T * ROWS + "px";
        cv.width = T * COLS * dpr; cv.height = T * ROWS * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      api.onResize(resize); setTimeout(resize, 30);
      function heart(x, y, s, fill) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0.35);
        ctx.bezierCurveTo(-0.55, -0.05, -0.3, -0.55, 0, -0.25); ctx.bezierCurveTo(0.3, -0.55, 0.55, -0.05, 0, 0.35);
        ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      }
      function gok(tm) {
        const W = T * COLS, H = T * ROWS;
        const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1e1b4b"); bg.addColorStop(0.55, "#7c2d5e"); bg.addColorStop(1, "#f59e6b");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 30; i++) { const sx = (i * 73 % 32), sy = (i * 37 % 7); ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.3 * Math.abs(Math.sin(tm / 900 + i))})`; ctx.fillRect(sx * T, sy * T, Math.max(1, T * 0.08), Math.max(1, T * 0.08)); }
        ctx.fillStyle = "rgba(49,23,60,.55)"; ctx.beginPath(); ctx.moveTo(0, H * 0.62);
        for (let x = 0; x <= COLS; x += 2) ctx.lineTo(x * T, H * (0.5 + 0.1 * Math.sin(x * 0.7) + 0.05 * Math.sin(x * 1.9)));
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      }
      function drawChar(x, y, f, label, ghost) {
        const px = x * T, py = y * T, w = PW * T, h = PH * T;
        ctx.globalAlpha = ghost ? 0.85 : 1;
        ctx.fillStyle = "#f9a8d4"; rrect(ctx, px, py + h * 0.12, w, h * 0.88, w * 0.32); ctx.fill();
        ctx.fillStyle = "#0b1430"; const ex = px + w / 2 + f * w * 0.12;
        ctx.beginPath(); ctx.arc(ex - w * 0.14, py + h * 0.45, T * 0.06, 0, 7); ctx.arc(ex + w * 0.14, py + h * 0.45, T * 0.06, 0, 7); ctx.fill();
        ctx.fillStyle = "#db2777"; ctx.beginPath(); ctx.arc(ex, py + h * 0.62, T * 0.07, 0, Math.PI); ctx.fill();
        const lx = px + w / 2 + f * w * 0.75, ly = py + h * 0.55;
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, T * 1.2); g.addColorStop(0, "rgba(253,186,116,.45)"); g.addColorStop(1, "rgba(253,186,116,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, T * 1.2, 0, 7); ctx.fill();
        ctx.fillStyle = "#fb923c"; rrect(ctx, lx - T * 0.1, ly - T * 0.12, T * 0.2, T * 0.26, T * 0.06); ctx.fill();
        ctx.font = `600 ${Math.max(9, Math.round(T * 0.34))}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(255,247,237,.9)"; ctx.fillText(label, px + w / 2, py - T * 0.4);
        ctx.globalAlpha = 1;
      }
      function draw(tm) {
        const W = T * COLS, H = T * ROWS;
        gok(tm);
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const c = L.g[y][x], px = x * T, py = y * T;
          if (c === "#") {
            ctx.fillStyle = "#4a2f2a"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "#5c3b33"; ctx.fillRect(px + T * 0.15, py + T * 0.2, T * 0.45, T * 0.3);
            if (at(x, y - 1) !== "#" && at(x, y - 1) !== "x") { ctx.fillStyle = "#4d7c3a"; ctx.fillRect(px, py, T, Math.max(2, T * 0.18)); }
          } else if (c === "x") {
            ctx.fillStyle = "#4a2f2a"; ctx.fillRect(px, py, T, T); ctx.fillStyle = "#a855f7";
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + i * T / 3, py + T * 0.45); ctx.lineTo(px + (i + 0.5) * T / 3, py - T * 0.05); ctx.lineTo(px + (i + 1) * T / 3, py + T * 0.45); ctx.fill(); }
          }
        }
        L.yer.forEach(yy => {
          const px = yy.x * T, py = yy.y * T, on = var_(yy.i);
          if (on) {
            const kir = curukT[tKey(yy.i)];
            const sall = kir != null ? Math.sin(tm / 30) * T * 0.04 : 0;
            ctx.fillStyle = yy.c ? "#6b4a2b" : "#b07a45"; ctx.fillRect(px + 1 + sall, py, T - 2, T * 0.34);
            ctx.fillStyle = yy.c ? "#4a3220" : "#8a5a2e"; ctx.fillRect(px + 1 + sall, py + T * 0.26, T - 2, T * 0.08);
            ctx.fillStyle = "#2d1b10"; ctx.fillRect(px + T * 0.15, py + T * 0.1, T * 0.07, T * 0.07); ctx.fillRect(px + T * 0.78, py + T * 0.1, T * 0.07, T * 0.07);
            if (yy.c) { ctx.strokeStyle = "#2d1b10"; ctx.lineWidth = Math.max(1, T * 0.04); ctx.beginPath(); ctx.moveTo(px + T * 0.4, py); ctx.lineTo(px + T * 0.5, py + T * 0.18); ctx.lineTo(px + T * 0.45, py + T * 0.34); ctx.stroke(); }
          } else {
            ctx.setLineDash([T * 0.12, T * 0.1]); ctx.strokeStyle = yy.c ? "rgba(180,140,100,.45)" : "rgba(253,230,138,.55)"; ctx.lineWidth = Math.max(1, T * 0.05);
            ctx.strokeRect(px + 2, py + 1, T - 4, T * 0.32); ctx.setLineDash([]);
            if (USTA) { ctx.fillStyle = `rgba(253,230,138,${0.05 + 0.05 * Math.sin(tm / 300 + yy.i)})`; ctx.fillRect(px + 2, py + 1, T - 4, T * 0.32); }
          }
        });
        L.bayrak.forEach(b => { const on = cur.cp === tKey(b.i), px = b.x * T, py = b.y * T;
          ctx.fillStyle = "#d6d3d1"; ctx.fillRect(px + T * 0.45, py - T * 0.3, T * 0.07, T * 1.3);
          ctx.fillStyle = on ? "#f472b6" : "#a8a29e"; ctx.beginPath(); ctx.moveTo(px + T * 0.52, py - T * 0.3); ctx.lineTo(px + T * 1.05, py - T * 0.1 + Math.sin(tm / 200) * T * 0.05); ctx.lineTo(px + T * 0.52, py + T * 0.1); ctx.fill(); });
        if (L.ev) { const px = L.ev.x * T, py = L.ev.y * T;
          ctx.fillStyle = "#7c4a2d"; ctx.fillRect(px - T * 0.1, py - T * 0.3, T * 1.2, T * 1.3);
          ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(px - T * 0.35, py - T * 0.25); ctx.lineTo(px + T * 0.5, py - T * 1.0); ctx.lineTo(px + T * 1.35, py - T * 0.25); ctx.fill();
          ctx.fillStyle = `rgba(253,224,71,${0.75 + 0.2 * Math.sin(tm / 400)})`; ctx.fillRect(px + T * 0.1, py, T * 0.32, T * 0.3);
          ctx.fillStyle = "#3f2414"; ctx.fillRect(px + T * 0.6, py + T * 0.2, T * 0.35, T * 0.8);
          if (cur.vardi === lvl) { ctx.font = `${Math.round(T * 0.6)}px serif`; ctx.textAlign = "center"; ctx.fillText("✨", px + T * 0.5, py - T * 1.3); } }
        const gems = cur.gems || {};
        L.kalp.forEach(h => { if (!gems[tKey(h.i)]) heart((h.x + 0.5) * T, (h.y + 0.5) * T + Math.sin(tm / 400 + h.i) * T * 0.08, T * 0.75, "#f472b6"); });
        if (cekicFx) { const k = (tm - cekicFx.t0) / 450; if (k >= 1) cekicFx = null; else { ctx.globalAlpha = 1 - k; ctx.font = `${Math.round(T * 0.8)}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.save(); ctx.translate((cekicFx.x + 0.7) * T, (cekicFx.y - 0.5) * T); ctx.rotate(-0.8 + k * 1.2); ctx.fillText("🔨", 0, 0); ctx.restore(); ctx.globalAlpha = 1; } }
        if (GEZ && me) drawChar(me.x, me.y, me.f, SOLO ? adG : "Sen", false);
        else if (remote && remote.l === lvl) { if (!rseen) { rx = remote.x; ry = remote.y; rseen = true; } drawChar(rx, ry, remote.f || 1, adG, true); }
        ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.font = `700 ${Math.round(T * 0.6)}px sans-serif`; ctx.fillStyle = "rgba(255,247,237,.9)";
        ctx.fillText(`🔨 ${SOLO ? "" : (USTA ? "Sen" : adU) + " · "}🪵 ${L.butce - kullanilan()}/${L.butce}`, T * 0.6, T * 0.9);
        if (flash > 0) { ctx.fillStyle = `rgba(168,85,247,${flash * 0.45})`; ctx.fillRect(0, 0, W, H); }
      }

      /* köprü yolu haritası */
      const ilerRef = games.opts.db.ref("oyun_odalari/" + api.g.id + "/ilerleme/" + (SOLO ? "tek_" + api.me.rol : "birlikte"));
      let prog = {};
      ilerRef.on("value", (snap) => { prog = snap.val() || {}; if (lvl === -1) mapHud(); });
      const acik = (i) => i === 0 || prog[i - 1] != null || prog[i] != null;
      const kalpSay = (i) => UG_LEVELS[i].map.join("").replace(/[^h]/g, "").length;
      function mapHud() { api.hud(`🗺️ Köprü Yolu · ✓ ${Object.keys(prog).length}/${UG_LEVELS.length}`); }
      function drawMap(tm) {
        gok(tm);
        ctx.strokeStyle = "rgba(176,122,69,.8)"; ctx.lineWidth = Math.max(2, T * 0.22); ctx.setLineDash([T * 0.35, T * 0.12]);
        ctx.beginPath(); UG_YOL.forEach((n, i) => i ? ctx.lineTo(n.x * T, n.y * T) : ctx.moveTo(n.x * T, n.y * T)); ctx.stroke(); ctx.setLineDash([]);
        UG_YOL.forEach((n, i) => {
          const px = n.x * T, py = n.y * T, R = T * 0.85, bitti = prog[i] != null, ac = acik(i);
          if (ac && !bitti) { ctx.fillStyle = `rgba(253,230,138,${0.2 + 0.15 * Math.sin(tm / 300)})`; ctx.beginPath(); ctx.arc(px, py, R * 1.5, 0, 7); ctx.fill(); }
          if (bitti) { const g = ctx.createLinearGradient(px - R, py - R, px + R, py + R); g.addColorStop(0, "#f472b6"); g.addColorStop(1, "#fb923c"); ctx.fillStyle = g; }
          else ctx.fillStyle = ac ? "#fef3c7" : "#3b2a3f";
          ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill();
          ctx.lineWidth = Math.max(1, T * 0.08); ctx.strokeStyle = i === UG_LEVELS.length - 1 ? "#fde68a" : "rgba(255,255,255,.35)"; ctx.stroke();
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          if (!ac) { ctx.font = `${Math.round(T * 0.7)}px serif`; ctx.fillText("🔒", px, py); }
          else { ctx.fillStyle = bitti ? "#fff" : "#7c2d12"; ctx.font = `700 ${Math.round(T * 0.78)}px sans-serif`; ctx.fillText(i === UG_LEVELS.length - 1 ? "🏠" : String(i + 1), px, py + T * 0.04); }
          if (bitti) { ctx.font = `${Math.max(8, Math.round(T * 0.42))}px sans-serif`; ctx.fillStyle = "#fde68a"; ctx.fillText(`💖${prog[i]}/${kalpSay(i)}`, px, py + R + T * 0.4); }
        });
        ctx.textAlign = "left"; ctx.fillStyle = "rgba(255,247,237,.9)"; ctx.font = `700 ${Math.round(T * 0.7)}px sans-serif`; ctx.fillText("🗺️ Köprü Yolu", T * 0.6, T * 1.0);
      }
      function mapTik(e) {
        if (lvl !== -1 || kutlama) return;
        const p = nokta(e), i = UG_YOL.findIndex(n => (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 1.4);
        if (i < 0) return;
        if (!acik(i)) { tip.textContent = "🔒 Bu bölüm henüz kapalı — önce bir öncekini bitirin."; return; }
        audio(); api.set({ lvl: i, son: null, vardi: null, cp: null, neden: null, tahta: null, reset: api.now() });
      }

      let raf = 0, last = 0, acc = 0, banner = null, kutlama = null, gemSay = -1, tahtaSay = -1;
      const parts = [];
      function kutla() {
        if (kutlama) return; kutlama = { t0: performance.now() }; sfx("win");
        for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * COLS, y: ROWS + Math.random() * 6, vx: (Math.random() - 0.5) * 3, vy: -(4 + Math.random() * 7), s: 0.35 + Math.random() * 0.6, c: ["#f472b6", "#fb923c", "#fde68a", "#f9a8d4", "#fdba74"][i % 5], kalp: i % 3 !== 0, r: Math.random() * 6 });
      }
      function drawFx(tm, dt) {
        const W = T * COLS, H = T * ROWS;
        if (banner) {
          const k = (tm - banner.t0) / 1900; if (k >= 1) banner = null; else {
            const a = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1;
            ctx.globalAlpha = a; ctx.fillStyle = "rgba(30,27,75,.72)"; ctx.fillRect(0, H * 0.36, W, H * 0.26);
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fdba74"; ctx.font = `700 ${Math.round(T * 1.1)}px sans-serif`;
            ctx.fillText(banner.ust, W / 2, H * 0.45); ctx.fillStyle = "rgba(255,247,237,.9)"; ctx.font = `${Math.round(T * 0.6)}px sans-serif`; ctx.fillText(banner.alt, W / 2, H * 0.55);
            ctx.globalAlpha = 1;
          }
        }
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 3; if (p.y > ROWS + 8) { parts.splice(i, 1); continue; }
          if (p.kalp) heart(p.x * T, p.y * T, T * p.s, p.c); else { ctx.save(); ctx.translate(p.x * T, p.y * T); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-T * 0.15, -T * 0.07, T * 0.3, T * 0.14); ctx.restore(); } }
        if (kutlama) {
          const k = Math.min(1, (tm - kutlama.t0) / 700);
          ctx.globalAlpha = k; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = `700 ${Math.round(T * 1.2)}px sans-serif`; ctx.fillStyle = "#fde68a"; ctx.fillText("🌉 Köprü tamamlandı! 💞", W / 2, H * 0.3 + Math.sin(tm / 260) * T * 0.15);
          ctx.globalAlpha = 1;
        }
      }
      function frame(t) {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        if (lvl === -1) { drawMap(t); drawFx(t, dt); return; }
        if (!L || lvl < 0) return;
        if (!kutlama && GEZ && me && !dying) {
          acc += dt;
          while (acc >= 1 / 120) { stepPhys(1 / 120, keys); acc -= 1 / 120; if (dying || !L || lvl < 0) break; }
        } else acc = 0;
        if (!L || lvl < 0) return;
        if (!kutlama && GEZ) etkiles(dt);
        if (!L || lvl < 0) return;
        send();
        if (remote && !GEZ) { const k = Math.min(1, dt * 14); rx += (remote.x - rx) * k; ry += (remote.y - ry) * k; }
        flash = Math.max(0, flash - dt * 1.5);
        draw(t); drawFx(t, dt);
      }
      raf = requestAnimationFrame(frame);

      return {
        _sim: () => ({ me, L, lvl, cur }),
        _keys: keys,
        _tik: (i) => yerTik(i),
        update(d) {
          cur = Object.assign({}, d);
          const n = d.lvl == null ? 0 : Math.min(UG_LEVELS.length - 1, d.lvl);
          if (n === -1) {
            if (lvl !== -1) {
              lvl = -1; L = null; me = null; hostBusy = -1; varildi = -1; resetNo = d.reset;
              tip.textContent = "Açık bir bölüme dokunun. Her biten köprü sizi eve biraz daha yaklaştırır 🏠";
              if (d.son != null) { banner = { t0: performance.now(), ust: `Bölüm ${d.son + 1} tamam! 🌉`, alt: UG_LEVELS[d.son].ad }; sfx("level"); }
            }
            mapHud(); return;
          }
          if (n !== lvl) { lvl = n; loadLevel(n); spawn(); rseen = false; resetNo = d.reset; varildi = -1; gemSay = -1; tahtaSay = -1;
            banner = { t0: performance.now(), ust: n === UG_LEVELS.length - 1 ? "🏠 Son Köprü" : `Bölüm ${n + 1}`, alt: UG_LEVELS[n].ad }; }
          else if (d.reset !== resetNo) { resetNo = d.reset; spawn(); flash = 1; if (d.neden && !GEZ) sfx("die"); }
          { const gs = Object.keys(d.gems || {}).filter(k => k.indexOf(lvl + "_") === 0).length; if (gemSay >= 0 && gs > gemSay) sfx("gem"); gemSay = gs; }
          { const ts = kullanilan(); if (!USTA && tahtaSay >= 0 && ts > tahtaSay) sfx("cekic"); tahtaSay = ts; }
          if (d.bitti) kutla();
          const tot = L.kalp.length, got = L.kalp.filter(h => (d.gems || {})[tKey(h.i)]).length;
          api.hud(`Bölüm ${lvl + 1}/${UG_LEVELS.length} · 💖 ${got}/${tot} · 🪵 ${L.butce - kullanilan()}/${L.butce}${d.olum ? ` · 💜 ${d.olum}` : ""}`);
          if (d.neden && d.reset && api.now() - d.reset < 2500) tip.textContent = `💜 ${d.neden}! ${cur.cp && String(cur.cp).split("_")[0] === String(lvl) ? "Bayraktan" : "Baştan"} devam... Tahtalar yerinde duruyor.`;
          if (api.host && d.vardi === lvl && hostBusy !== lvl) {
            hostBusy = lvl;
            const allGems = Object.keys(d.gems || {}).length, total = UG_LEVELS.reduce((s, g) => s + g.map.join("").replace(/[^h]/g, "").length, 0);
            const prev = prog[lvl]; if (prev == null || got > prev) ilerRef.child(String(lvl)).set(got);
            if (!SOLO) log("Usta ile Gezgin", `Bölüm ${lvl + 1} (${UG_LEVELS[lvl].ad}) geçildi · 💖 ${got}/${tot}`);
            if (lvl >= UG_LEVELS.length - 1) { api.set({ bitti: api.now() }); const det = `Köprü tamamlandı! 🌉 ${allGems}/${total} kalp · ${d.olum || 0} kez düştünüz`; setTimeout(() => api.finish("berabere", det), 3200); }
            else api.set({ lvl: -1, son: lvl, vardi: null, cp: null, reset: api.now(), neden: null });
          }
        },
        destroy() {
          cancelAnimationFrame(raf); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
          ["pointerdown", "keydown", "touchend", "click"].forEach(ev => removeEventListener(ev, unlock, true)); ilerRef.off("value");
          if (actx) { try { actx.close(); } catch (e) {} }
          if (opRef) { opRef.off("value"); if (myRef) myRef.remove(); }
        }
      };
    }
  };
  /* UG_BITIS */

  GAMES.push(
    { id: "kosu", ozel: true, ad: "Yıldız Koşusu", ikon: "🐰", aciklama: "3 şeritte durmadan koş! 💖 topla, engellere çarpma.", kontrol: "Kaydır: sağ/sol = şerit, yukarı = zıpla, aşağı = eğil. Bilgisayarda ok tuşları / WASD.", birim: "puan", dusukIyi: false, start: startKosu },
    { id: "kalp", ad: "Kalp Yakala", ikon: "💖", aciklama: "Düşen kalpleri sepetle yakala. 💝 3 puan, 💔 can götürür.", kontrol: "Parmağını / fareni sürükle. Bilgisayarda ← → tuşları.", birim: "puan", dusukIyi: false, start: startKalp },
    { id: "yilan", ad: "Tatlı Yılan", ikon: "🐍", aciklama: "Elmaları ye, uzadıkça büyü. Duvara ya da kendine çarpma.", kontrol: "Kaydır ya da ok tuşları / WASD. Telefonda alttaki tuşlar da var.", birim: "elma", dusukIyi: false, start: startYilan },
    { id: "kanat", ad: "Kanat Çırp", ikon: "🐤", aciklama: "Kuşu çırptırarak sütunların arasındaki boşluklardan geçir.", kontrol: "Ekrana dokun / tıkla ya da boşluk tuşu.", birim: "sütun", dusukIyi: false, start: startKanat },
    { id: "birlestir", ad: "Birleştir 2048", ikon: "🔢", aciklama: "Aynı sayıları birleştir, mümkün olduğunca büyük kutuya ulaş.", kontrol: "Kaydır ya da ok tuşları / WASD.", birim: "puan", dusukIyi: false, start: startBirlestir },
    { id: "blok", ad: "Blok Yağmuru", ikon: "🧱", aciklama: "Düşen blokları yerleştir, satırları doldurup patlat.", kontrol: "Dokun = döndür, kaydır = sağ/sol/aşağı (ya da alttaki tuşlar). Bilgisayarda ok tuşları, ↑ döndür, boşluk = hızlı bırak.", birim: "puan", dusukIyi: false, start: startBlok },
    { id: "hafiza", ad: "Hafıza Kartları", ikon: "🃏", aciklama: "8 çifti olabildiğince az hamlede eşleştir.", birim: "hamle", dusukIyi: true, start: startHafiza },
    { id: "refleks", ad: "Refleks", ikon: "⚡", aciklama: "Ekran yeşile dönünce dokun. 5 turun ortalaması sayılır.", birim: "ms", dusukIyi: true, start: startRefleks },
    { id: "balon", ad: "Balon Patlat", ikon: "🎈", aciklama: "30 saniyede olabildiğince çok balon patlat. ⭐ 3 puan.", birim: "puan", dusukIyi: false, start: startBalon },
    { id: "gulay", coop: true, ad: "Lilyum ile Yağmur", ikon: "🌸", aciklama: "24 bölümlük kalp ağacı, ikiniz birlikte: Sude 🌸 pembe Lilyum, Enes 💧 mavi Yağmur. Pembe gölete sadece Sude, maviye sadece Enes basabilir; mor dikenler ikinizi de yakar. Düğmelerle birbirinize yol açın, kalpleri toplayıp kapılara ulaşın. (← → zıpla ↑ / ekrandaki tuşlar)", duo: GA },
    { id: "fener", coop: true, ad: "Fener ile Kayık", ikon: "🗼", aciklama: "20 bölümlük deniz yolu, ikiniz birlikte: Sude ⛵ Kayık, Enes 🗼 Fener. Kayık karanlıkta sadece Fener'in ışığının düştüğü yeri görür; Fener ise kayığı uzaktaki minik ışığından tanır. Işığı çevirip kayalardan, akıntılardan ve girdaplardan geçirerek limana ulaşın. Şamandıralara ışık tutunca yanar. (Kayık: ok tuşları ya da parmağınla gideceğin yere basılı tut · Fener: ← → ya da parmakla/fareyle ışığı çevir)", duo: FK },
    { id: "usta", coop: true, ad: "Usta ile Gezgin", ikon: "🔨", aciklama: "12 bölümlük köprü yolu, ikiniz birlikte: Sude 🏮 Gezgin, Enes 🔨 Usta. Uçurumların üstündeki köprü yıkılmış; Usta'nın elinde sadece birkaç tahta var. Gezgin ilerledikçe Usta arkadaki tahtayı söküp önüne çakıyor. Çürük tahtalara, dikenlere dikkat! (Gezgin: ← → zıpla ↑ · Usta: tahta yerlerine dokun)", duo: UG },
    { id: "xox", ad: "XOX", ikon: "❌", aciklama: "Klasik XOX, sırayla oynanır. Üçünü yan yana getiren kazanır.", duo: XOX },
    { id: "dort", ad: "Dört Kazan", ikon: "🔴", aciklama: "Taşları sütunlara bırak, dört taşı yan yana getiren kazanır.", duo: DORT },
    { id: "tapyaris", ad: "Dokunma Yarışı", ikon: "👆", aciklama: "İkiniz de AYNI ANDA 10 saniye boyunca olabildiğince hızlı dokunun.", duo: TAP },
    { id: "reflekspvp", ad: "Refleks Düellosu", ikon: "⚡", aciklama: "Yeşili ilk gören basar! Erken basan kaybeder.", duo: REFL },
    { id: "hafizapvp", ad: "Hafıza Düellosu", ikon: "🧠", aciklama: "Aynı kartlar, sırayla açılır. Eşleşme bulan tekrar oynar, çok çift bulan kazanır.", duo: HAFD }
  );

  window.Ekstra.mountGames = mountGames;
  window.Ekstra.openGameById = (id, opt) => { const g = GAMES.find(x => x.id === id); if (g && games.opts) { games.autoSolo = !!(opt && opt.solo); openGame(g); games.autoSolo = false; } };
  window.Ekstra.GAMES = GAMES;
})();
