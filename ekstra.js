/* Senin Alanın — ekstra.js
 * Sohbet: emoji paneli, sticker paketi (yüklenebilir), mesaja yanıt, tepki emojileri
 * Oyunlar: Kalp Yakala, Hafıza Kartları, Refleks, Balon Patlat + ortak skor tablosu
 * Hem index.html hem admin.html bu dosyayı kullanır.
 */
(function () {
  "use strict";

  /* ---------------- CSS ---------------- */
  const CSS = `
  .ek-hidden{display:none!important}
  .ek-icon-btn{flex-shrink:0;width:42px;height:42px;border-radius:50%;border:1px solid rgba(147,197,253,.22);background:rgba(15,31,68,.68);color:var(--text-secondary,#b7c9e8);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .25s ease;font-size:1.15rem;line-height:1}
  .ek-icon-btn:hover,.ek-icon-btn.on{background:rgba(31,58,120,.85);color:#fff;border-color:rgba(155,214,255,.45)}
  .ek-attach-btn{display:none}
  .ek-attach-menu{display:none;gap:8px;flex-wrap:wrap}
  .ek-attach-menu.open{display:flex}
  @media (max-width:560px){
    .ek-hide-narrow{display:none!important}
    .ek-attach-btn{display:flex}
    .ek-icon-btn,.composer-row .icon-btn,.composer-row .send-circle-btn{width:38px;height:38px}
    .composer-row{gap:5px!important}
  }
  .ek-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 16px;border-radius:999px;border:1px solid rgba(147,197,253,.24);background:rgba(14,29,64,.6);color:var(--text-secondary,#b7c9e8);font-family:var(--font-sans,sans-serif);font-size:.84rem;font-weight:500;cursor:pointer;transition:all .25s ease}
  .ek-btn:hover{background:rgba(24,46,96,.8);color:#fff;border-color:rgba(147,197,253,.45)}
  .ek-btn-pri{background:linear-gradient(135deg,rgba(84,148,245,.9),rgba(56,114,218,.9));border-color:rgba(173,213,255,.4);color:#fff;box-shadow:0 8px 22px rgba(37,99,235,.3)}
  .ek-btn-sm{padding:5px 11px;font-size:.76rem}

  /* yanıt çubuğu */
  .ek-reply-bar{display:none;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;background:rgba(122,179,255,.1);border-left:3px solid var(--accent-cyan,#9bd6ff)}
  .ek-reply-bar.open{display:flex}
  .ek-reply-bar .ek-rb-text{flex:1;min-width:0;font-size:.82rem;color:var(--text-secondary,#b7c9e8);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ek-reply-bar .ek-rb-text b{color:var(--accent-cyan,#9bd6ff);font-weight:600;margin-right:6px}
  .ek-x{background:transparent;border:none;color:var(--text-muted,#7f97c0);cursor:pointer;font-size:1rem;padding:2px 6px;border-radius:6px}
  .ek-x:hover{color:#fff;background:rgba(255,255,255,.08)}

  /* emoji/sticker paneli */
  .ek-panel{display:none;flex-direction:column;height:270px;border-radius:16px;background:rgba(7,15,38,.92);border:1px solid rgba(147,197,253,.2);overflow:hidden}
  .ek-panel.open{display:flex}
  .ek-tabs{display:flex;gap:4px;padding:8px 8px 0;border-bottom:1px solid rgba(147,197,253,.12);flex-wrap:wrap}
  .ek-tab{border:none;background:transparent;color:var(--text-muted,#7f97c0);font-family:var(--font-sans,sans-serif);font-size:.8rem;padding:6px 11px 8px;cursor:pointer;border-bottom:2px solid transparent}
  .ek-tab.active{color:#fff;border-bottom-color:var(--accent-cyan,#9bd6ff)}
  .ek-panel-body{flex:1;overflow-y:auto;padding:8px 10px 12px}
  .ek-panel-body::-webkit-scrollbar{width:6px}
  .ek-panel-body::-webkit-scrollbar-thumb{background:rgba(147,197,253,.22);border-radius:999px}
  .ek-sec-title{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted,#7f97c0);margin:8px 2px 6px;display:flex;align-items:center;justify-content:space-between;gap:8px}
  .ek-emoji-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:2px}
  .ek-emoji{border:none;background:transparent;font-size:1.45rem;line-height:1;padding:6px 0;border-radius:10px;cursor:pointer}
  .ek-emoji:hover{background:rgba(122,179,255,.16)}
  .ek-sticker-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px}
  .ek-st{position:relative;aspect-ratio:1;border:1px solid transparent;background:rgba(255,255,255,.03);border-radius:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:6px;transition:background .2s,transform .2s}
  .ek-st:hover{background:rgba(122,179,255,.14);transform:scale(1.04)}
  .ek-st img,.ek-st video{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none;border-radius:8px}
  .ek-st .ek-st-emo{font-size:2.6rem;line-height:1}
  .ek-st-add{border:1px dashed rgba(147,197,253,.4);color:var(--accent-cyan,#9bd6ff);font-size:.74rem;flex-direction:column;gap:4px}
  .ek-st-add span:first-child{font-size:1.6rem;line-height:1}
  .ek-st-del{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:none;background:#fb7185;color:#fff;font-size:.8rem;cursor:pointer;display:none;align-items:center;justify-content:center}
  .ek-editing .ek-st-del{display:flex}
  .ek-hint{font-size:.74rem;color:var(--text-muted,#7f97c0);margin-top:10px;line-height:1.5}

  /* mesaj süslemeleri */
  .msg-row{position:relative}
  .msg-row.is-sticker .msg-bubble{background:transparent!important;border:none!important;padding:0!important;box-shadow:none!important}
  video.ek-sticker-img{border-radius:14px}
  .ek-sticker-img{width:150px;max-width:46vw;height:auto;display:block;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}
  .ek-sticker-emo{font-size:5rem;line-height:1.1;display:block;animation:ekPop .45s cubic-bezier(.22,1,.36,1)}
  @keyframes ekPop{from{transform:scale(.5);opacity:0}to{transform:scale(1);opacity:1}}
  .ek-quote{display:block;margin:0 0 6px;padding:6px 10px;border-radius:10px;background:rgba(2,8,24,.35);border-left:3px solid var(--accent-cyan,#9bd6ff);font-size:.8rem;line-height:1.4;cursor:pointer;white-space:normal;max-width:100%}
  .msg-row.is-sticker .ek-quote{background:rgba(17,34,74,.8)}
  .ek-quote b{display:block;color:var(--accent-cyan,#9bd6ff);font-weight:600;font-size:.74rem}
  .ek-quote span{display:block;color:rgba(230,240,255,.82);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:280px}
  .ek-meta{display:flex;align-items:center;gap:6px;margin-top:3px;padding:0 6px}
  .ek-meta .msg-time{margin:0;padding:0}
  .ek-act{background:transparent;border:none;color:rgba(183,201,232,.5);cursor:pointer;font-size:.8rem;padding:2px 6px;border-radius:6px;line-height:1.2}
  .ek-act:hover{color:#fff;background:rgba(122,179,255,.14)}
  .ek-reacts{display:flex;gap:4px;margin-top:-6px;padding:0 8px;position:relative;z-index:1}
  .ek-react-chip{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;background:rgba(10,22,52,.95);border:1px solid rgba(147,197,253,.28);font-size:.9rem;cursor:pointer;line-height:1.5}
  .ek-react-chip.mine{border-color:var(--accent-cyan,#9bd6ff)}
  .ek-react-strip{display:flex;gap:2px;padding:4px 6px;margin-top:4px;border-radius:999px;background:rgba(10,22,52,.96);border:1px solid rgba(147,197,253,.28);box-shadow:0 8px 22px rgba(0,0,0,.4);animation:ekPop .25s ease}
  .ek-react-strip button{border:none;background:transparent;font-size:1.3rem;cursor:pointer;padding:2px 4px;border-radius:8px;transition:transform .15s}
  .ek-react-strip button:hover{transform:scale(1.25)}
  .ek-react-strip button.sel{background:rgba(122,179,255,.22)}
  .msg-row.ek-flash .msg-bubble{animation:ekFlash 1.3s ease}
  @keyframes ekFlash{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 3px rgba(155,214,255,.75)}}
  .ek-swipe-icon{position:absolute;left:-30px;top:50%;transform:translateY(-50%);opacity:0;color:var(--accent-cyan,#9bd6ff);font-size:1.1rem}

  /* oyunlar */
  .ek-games{display:flex;flex-direction:column;gap:18px;font-family:var(--font-sans,sans-serif)}
  .ek-game-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  @media (max-width:720px){.ek-game-grid{grid-template-columns:1fr}}
  .ek-game-card{padding:20px;border-radius:22px;background:rgba(13,25,54,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid var(--glass-border,rgba(138,180,248,.16));display:flex;flex-direction:column;gap:10px;transition:transform .35s cubic-bezier(.22,1,.36,1),border-color .35s}
  .ek-game-card:first-child{grid-column:1/-1;background:linear-gradient(140deg,rgba(30,52,110,.62),rgba(13,25,54,.6))}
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

  .ek-gm{position:fixed;inset:0;z-index:300;background:rgba(2,6,18,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:14px}
  .ek-gm[hidden]{display:none}
  .ek-gm-card{width:min(100%,460px);border-radius:24px;background:linear-gradient(160deg,rgba(15,30,68,.96),rgba(8,17,42,.98));border:1px solid rgba(155,214,255,.3);box-shadow:0 28px 70px rgba(1,4,14,.8);overflow:hidden;display:flex;flex-direction:column;font-family:var(--font-sans,sans-serif);color:var(--text-primary,#eef4ff)}
  .ek-gm-head{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 18px;border-bottom:1px solid rgba(147,197,253,.14)}
  .ek-gm-title{font-family:var(--font-serif,serif);font-size:1.3rem;font-weight:500;flex:1}
  .ek-gm-hud{font-size:.88rem;color:var(--accent-cyan,#9bd6ff);font-weight:600;white-space:nowrap}
  .ek-gm-stage{position:relative;height:min(68vh,540px);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}
  .ek-canvas{display:block}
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

  .ek-balloon{position:absolute;font-size:2.6rem;line-height:1;cursor:pointer;will-change:transform;touch-action:none}
  .ek-pop{position:absolute;font-size:.95rem;font-weight:700;color:#fde68a;pointer-events:none;animation:ekRise .7s ease forwards}
  @keyframes ekRise{to{transform:translateY(-34px);opacity:0}}
  `;

  function injectCSS() {
    if (document.getElementById("ekstra-css")) return;
    const s = document.createElement("style");
    s.id = "ekstra-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- yardımcılar ---------------- */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ts = () => firebase.database.ServerValue.TIMESTAMP;
  function trDate(d = new Date()) {
    return new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(d);
  }
  function shortTime(t) {
    if (typeof t !== "number") return "";
    const d = new Date(t);
    const today = new Date();
    const sameDay = d.toDateString() === today.toDateString();
    return new Intl.DateTimeFormat("tr-TR", sameDay ? { hour: "2-digit", minute: "2-digit" } : { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
  }
  function readAsDataURL(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  }
  function loadImg(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  const isVideo = (d) => typeof d === "string" && d.startsWith("data:video");
  function stickerMedia(data, cls) {
    if (isVideo(data)) {
      const v = el("video", cls);
      v.src = data; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.play && v.play().catch(() => {});
      return v;
    }
    const img = el("img", cls); img.src = data; img.alt = "Sticker"; img.loading = "lazy";
    return img;
  }

  const SVG_SMILE = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>';
  const SVG_PLUS = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';

  /* ---------------- emoji verisi ---------------- */
  const EMOJI_GROUPS = [
    { ad: "Yüzler", list: "😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🤫 😶 😐 😑 😬 🙄 😯 😮 😲 🥱 😴 🤤 😪 😵 🥴 🤢 🤧 😷 🤒 🤕 😈 👻 💀 🤡 💩 🙈 🙉 🙊 🫠" },
    { ad: "Kalpler", list: "❤️ 🩷 🧡 💛 💚 💙 🩵 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❤️‍🩹 💕 💞 💓 💗 💖 💘 💝 💟 💌 💋 🫶 😻 💐 🌹 🥀 🌷 🌸 🌼 🌻" },
    { ad: "Eller", list: "👍 👎 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🖐️ 👋 🫡 👏 🙌 👐 🤲 🙏 💪 🫂 👀 👄" },
    { ad: "Diğer", list: "✨ ⭐ 🌟 💫 🌙 ☀️ 🌈 ☁️ 🌧️ ❄️ 🔥 💧 🌊 🍀 🌿 🦋 🐝 🐱 🐶 🐰 🐻 🐼 🐨 🦊 🐧 🐥 🧸 🍓 🍒 🍑 🍫 🍰 🧁 🍩 🍕 🍟 ☕ 🧋 🍿 🎈 🎉 🎁 🎀 🎵 🎶 🎮 📚 ✏️ 💤 💯 ✅ ❌ ❓ ❗" }
  ].map(g => ({ ad: g.ad, list: g.list.split(" ") }));
  const QUICK_REACTS = ["❤️", "😂", "😮", "😢", "🥺", "👍"];
  const EMOJI_STICKERS = ["🥰", "🥺", "😘", "🤗", "😂", "😭", "😴", "🫶", "💖", "🌹", "🧸", "🐱", "🎉", "✨", "🙈", "😤", "😌", "🫠"];
  const RECENT_KEY = "ek_son_emoji";

  function getRecent() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; } }
  function pushRecent(e) {
    const list = [e, ...getRecent().filter(x => x !== e)].slice(0, 24);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* yoksay */ }
  }

  /* ================= SOHBET ================= */
  const chat = {
    opts: null,
    reply: null,
    stickers: [],
    panel: null,
    panelTab: "emoji",
    emojiGroup: 0,
    editing: false,
    openReactFor: null
  };

  function ozetle(msg) {
    if (msg.tur === "foto") return "📷 Fotoğraf" + (msg.metin ? " · " + msg.metin : "");
    if (msg.tur === "video") return "🎬 Video";
    if (msg.tur === "ses") return "🎤 Sesli mesaj";
    if (msg.tur === "sticker") return (msg.emoji ? msg.emoji + " " : "") + "Sticker";
    const t = String(msg.metin || "").replace(/\s+/g, " ").trim();
    return t.length > 90 ? t.slice(0, 90) + "…" : (t || "Mesaj");
  }

  function insertAtCursor(input, text) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    const pos = start + text.length;
    input.setSelectionRange(pos, pos);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function initChat(opts) {
    injectCSS();
    chat.opts = opts;
    const { composerEl, rowEl, inputEl, attachButtons = [] } = opts;

    // yanıt çubuğu
    const bar = el("div", "ek-reply-bar");
    const barText = el("div", "ek-rb-text");
    const barX = el("button", "ek-x", "✕");
    barX.type = "button";
    barX.title = "Yanıtı iptal et";
    barX.addEventListener("click", clearReply);
    bar.append(barText, barX);
    composerEl.insertBefore(bar, composerEl.firstChild);
    chat.bar = bar; chat.barText = barText;

    // panel
    const panel = el("div", "ek-panel");
    composerEl.insertBefore(panel, rowEl);
    chat.panel = panel;

    // mobilde fotoğraf/video "+" menüsüne toplanır
    if (attachButtons.length) {
      const menu = el("div", "ek-attach-menu");
      attachButtons.forEach(b => {
        b.classList.add("ek-hide-narrow");
        const m = el("button", "ek-btn ek-btn-sm", b.getAttribute("title") || "Ekle");
        m.type = "button";
        m.addEventListener("click", () => { menu.classList.remove("open"); b.click(); });
        menu.appendChild(m);
      });
      composerEl.insertBefore(menu, rowEl);
      const plus = el("button", "ek-icon-btn ek-attach-btn");
      plus.type = "button"; plus.title = "Ekle"; plus.setAttribute("aria-label", "Fotoğraf veya video ekle");
      plus.innerHTML = SVG_PLUS;
      plus.addEventListener("click", () => menu.classList.toggle("open"));
      rowEl.insertBefore(plus, rowEl.firstChild);
    }

    const btn = el("button", "ek-icon-btn");
    btn.type = "button"; btn.title = "Emoji ve sticker"; btn.setAttribute("aria-label", "Emoji ve sticker");
    btn.innerHTML = SVG_SMILE;
    rowEl.insertBefore(btn, inputEl);
    chat.toggleBtn = btn;
    btn.addEventListener("click", () => togglePanel());

    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { togglePanel(false); clearReply(); } });

    // sticker paketi dosya seçici
    const file = el("input");
    file.type = "file"; file.accept = "image/*,.webp,.gif,video/mp4,video/webm"; file.multiple = true; file.hidden = true;
    document.body.appendChild(file);
    chat.fileInput = file;
    file.addEventListener("change", async () => {
      const files = Array.from(file.files || []);
      file.value = "";
      for (const f of files) await addStickerFromFile(f);
    });

    chat.packLoaded = false;
    chat.loadPack = () => {
      if (chat.packLoaded || !opts.db) return;
      chat.packLoaded = true;
      opts.db.ref("stickerlar").on("value", (snap) => {
        const list = [];
        snap.forEach(c => { const v = c.val() || {}; if (v.data) list.push({ id: c.key, ...v }); });
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        chat.stickers = list;
        if (chat.panel.classList.contains("open") && chat.panelTab === "sticker") renderPanel();
      });
    };
  }

  function status(msg) { if (chat.opts && chat.opts.status) chat.opts.status(msg); }

  function togglePanel(force) {
    const open = force ?? !chat.panel.classList.contains("open");
    chat.panel.classList.toggle("open", open);
    chat.toggleBtn.classList.toggle("on", open);
    if (open) renderPanel();
    else chat.editing = false;
    const box = chat.opts.messagesEl;
    if (box) setTimeout(() => { box.scrollTop = box.scrollHeight; }, 30);
  }

  function renderPanel() {
    const p = chat.panel;
    p.innerHTML = "";
    const tabs = el("div", "ek-tabs");
    [["emoji", "😊 Emoji"], ["sticker", "🧸 Sticker"]].forEach(([k, label]) => {
      const t = el("button", "ek-tab" + (chat.panelTab === k ? " active" : ""), label);
      t.type = "button";
      t.addEventListener("click", () => { chat.panelTab = k; chat.editing = false; renderPanel(); });
      tabs.appendChild(t);
    });
    p.appendChild(tabs);
    const body = el("div", "ek-panel-body");
    p.appendChild(body);
    if (chat.panelTab === "emoji") renderEmojiBody(body, tabs); else renderStickerBody(body);
  }

  function renderEmojiBody(body) {
    const recent = getRecent();
    const groups = recent.length ? [{ ad: "Son", list: recent }, ...EMOJI_GROUPS] : EMOJI_GROUPS;
    const chips = el("div");
    chips.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px";
    if (chat.emojiGroup >= groups.length) chat.emojiGroup = 0;
    groups.forEach((g, i) => {
      const c = el("button", "ek-btn ek-btn-sm", g.ad);
      c.type = "button";
      if (i === chat.emojiGroup) c.classList.add("ek-btn-pri");
      c.addEventListener("click", () => { chat.emojiGroup = i; renderPanel(); });
      chips.appendChild(c);
    });
    body.appendChild(chips);
    const grid = el("div", "ek-emoji-grid");
    groups[chat.emojiGroup].list.forEach(e => {
      const b = el("button", "ek-emoji", e);
      b.type = "button";
      b.addEventListener("click", () => { insertAtCursor(chat.opts.inputEl, e); pushRecent(e); });
      grid.appendChild(b);
    });
    body.appendChild(grid);
  }

  function renderStickerBody(body) {
    if (chat.loadPack) chat.loadPack();
    body.classList.toggle("ek-editing", chat.editing);
    const t1 = el("div", "ek-sec-title");
    t1.appendChild(el("span", null, "Bizim Paket"));
    if (chat.stickers.length) {
      const edit = el("button", "ek-btn ek-btn-sm", chat.editing ? "Bitti" : "Düzenle");
      edit.type = "button";
      edit.addEventListener("click", () => { chat.editing = !chat.editing; renderPanel(); });
      t1.appendChild(edit);
    }
    body.appendChild(t1);

    const grid = el("div", "ek-sticker-grid");
    const add = el("button", "ek-st ek-st-add");
    add.type = "button";
    add.append(el("span", null, "+"), el("span", null, "Sticker ekle"));
    add.addEventListener("click", () => chat.fileInput.click());
    grid.appendChild(add);

    chat.stickers.forEach(s => {
      const b = el("div", "ek-st");
      b.setAttribute("role", "button");
      b.title = s.ekleyen ? `${s.ekleyen} ekledi` : "Sticker";
      b.appendChild(stickerMedia(s.data));
      const del = el("button", "ek-st-del", "✕");
      del.type = "button"; del.title = "Paketten kaldır";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm("Bu sticker paketten kaldırılsın mı? (Gönderilmiş mesajlar etkilenmez)")) chat.opts.db.ref(`stickerlar/${s.id}`).remove();
      });
      b.appendChild(del);
      b.addEventListener("click", () => { if (!chat.editing) sendSticker({ medyaData: s.data }); });
      grid.appendChild(b);
    });
    body.appendChild(grid);

    const t2 = el("div", "ek-sec-title");
    t2.appendChild(el("span", null, "Hazır"));
    body.appendChild(t2);
    const g2 = el("div", "ek-sticker-grid");
    EMOJI_STICKERS.forEach(e => {
      const b = el("button", "ek-st");
      b.type = "button";
      b.appendChild(el("span", "ek-st-emo", e));
      b.addEventListener("click", () => sendSticker({ emoji: e }));
      g2.appendChild(b);
    });
    body.appendChild(g2);

    body.appendChild(el("p", "ek-hint", "İpucu: WhatsApp Web'de bir sticker'a sağ tıklayıp \"Resmi farklı kaydet\" diyerek .webp olarak indirebilir, sonra \"Sticker ekle\" ile buraya yükleyebilirsin. Hareketli webp/gif'ler 400 KB altındaysa, kısa mp4 GIF'ler 1.5 MB altındaysa hareketli kalır. Eklenen sticker'ları ikiniz de görürsünüz."));
  }

  async function addStickerFromFile(file) {
    const video = file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name);
    if (!video && !file.type.startsWith("image/") && !/\.webp$/i.test(file.name)) { status("Sadece resim, GIF veya kısa video eklenebilir."); return; }
    if (video && file.size > 1.5 * 1024 * 1024) { status("Video sticker en fazla 1.5 MB olabilir."); return; }
    status("Sticker hazırlanıyor...");
    try {
      let data;
      if (video) data = await readAsDataURL(file);
      const animated = /gif|webp/i.test(file.type) || /\.(webp|gif)$/i.test(file.name);
      if (data) {
        /* video: olduğu gibi */
      } else if (animated && file.size <= 400 * 1024) {
        data = await readAsDataURL(file);
      } else {
        const img = await loadImg(await readAsDataURL(file));
        const max = 320;
        let { width: w, height: h } = img;
        if (w > max || h > max) { const r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        data = c.toDataURL("image/webp", 0.85);
        if (!data.startsWith("data:image/webp")) data = c.toDataURL("image/png");
      }
      if (!video && data.length > 900 * 1024) { status("Sticker çok büyük (en fazla ~600 KB)."); return; }
      const me = chat.opts.me();
      await chat.opts.db.ref("stickerlar").push({ data, ekleyen: me.ad, rol: me.rol, timestamp: ts() });
      status("Sticker pakete eklendi ✨");
    } catch (err) {
      console.error(err);
      status("Sticker eklenemedi.");
    }
  }

  async function sendSticker(extra) {
    togglePanel(false);
    try {
      await chat.opts.send({ tur: "sticker", metin: "", ...extra });
    } catch (err) {
      console.error(err);
      status("Sticker gönderilemedi.");
    }
  }

  /* --- yanıt --- */
  function setReply(msg) {
    chat.reply = { id: msg.id, gonderen: msg.gonderen || "", ozet: ozetle(msg) };
    chat.barText.innerHTML = "";
    chat.barText.append(el("b", null, chat.reply.gonderen), document.createTextNode(chat.reply.ozet));
    chat.bar.classList.add("open");
    chat.opts.inputEl.focus();
  }
  function clearReply() {
    chat.reply = null;
    if (chat.bar) chat.bar.classList.remove("open");
  }
  function takeReply() {
    const r = chat.reply;
    clearReply();
    return r;
  }

  function jumpTo(id) {
    const box = chat.opts.messagesEl;
    const row = Array.from(box.querySelectorAll("[data-msg-id]")).find(r => r.dataset.msgId === id);
    if (!row) return;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.classList.remove("ek-flash");
    void row.offsetWidth;
    row.classList.add("ek-flash");
  }

  /* --- mesaj süsleme: sayfanın render döngüsü bubble'ı oluşturduktan sonra çağırır --- */
  function decorate(msg, row, bubble, metaEl) {
    row.dataset.msgId = msg.id;
    const me = chat.opts.me();

    if (msg.tur === "sticker") {
      row.classList.add("is-sticker");
      if (msg.medyaData) {
        bubble.insertBefore(stickerMedia(msg.medyaData, "ek-sticker-img"), bubble.firstChild);
      } else if (msg.emoji) {
        bubble.insertBefore(el("span", "ek-sticker-emo", msg.emoji), bubble.firstChild);
      }
    }

    if (msg.yanitlanan && msg.yanitlanan.id) {
      const q = el("div", "ek-quote");
      q.append(el("b", null, msg.yanitlanan.gonderen || ""), el("span", null, msg.yanitlanan.ozet || ""));
      q.addEventListener("click", () => jumpTo(msg.yanitlanan.id));
      bubble.insertBefore(q, bubble.firstChild);
    }

    // tepkiler
    const tepkiler = msg.tepkiler || {};
    const keys = Object.keys(tepkiler).filter(k => tepkiler[k]);
    if (keys.length) {
      const wrap = el("div", "ek-reacts");
      keys.forEach(k => {
        const chip = el("span", "ek-react-chip" + (k === me.rol ? " mine" : ""), tepkiler[k]);
        chip.title = k === me.rol ? "Senin tepkin (kaldırmak için dokun)" : "";
        if (k === me.rol) chip.addEventListener("click", () => setReaction(msg, null));
        wrap.appendChild(chip);
      });
      bubble.after(wrap);
    }

    // aksiyonlar
    const host = metaEl || row;
    const replyBtn = el("button", "ek-act", "↩ Yanıtla");
    replyBtn.type = "button";
    replyBtn.addEventListener("click", () => setReply(msg));
    const reactBtn = el("button", "ek-act", "☺");
    reactBtn.type = "button"; reactBtn.title = "Tepki ver";
    reactBtn.addEventListener("click", () => {
      chat.openReactFor = chat.openReactFor === msg.id ? null : msg.id;
      const existing = row.querySelector(".ek-react-strip");
      if (existing) { existing.remove(); return; }
      chat.opts.messagesEl.querySelectorAll(".ek-react-strip").forEach(s => s.remove());
      row.appendChild(buildReactStrip(msg));
    });
    host.append(replyBtn, reactBtn);
    if (chat.openReactFor === msg.id) row.appendChild(buildReactStrip(msg));

    // mobilde sağa kaydırarak yanıtla
    let sx = 0, sy = 0, dx = 0, active = false;
    row.addEventListener("touchstart", (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; active = true; row.style.transition = "none"; }, { passive: true });
    row.addEventListener("touchmove", (e) => {
      if (!active) return;
      const t = e.touches[0];
      const ddx = t.clientX - sx, ddy = t.clientY - sy;
      if (Math.abs(ddy) > 30) { active = false; row.style.transform = ""; return; }
      dx = clamp(ddx, 0, 80);
      if (dx > 8) row.style.transform = `translateX(${dx}px)`;
    }, { passive: true });
    row.addEventListener("touchend", () => {
      row.style.transition = "transform .25s ease";
      row.style.transform = "";
      if (active && dx > 60) setReply(msg);
      active = false;
    });
  }

  function buildReactStrip(msg) {
    const me = chat.opts.me();
    const current = (msg.tepkiler || {})[me.rol];
    const strip = el("div", "ek-react-strip");
    QUICK_REACTS.forEach(e => {
      const b = el("button", e === current ? "sel" : "", e);
      b.type = "button";
      b.addEventListener("click", () => { chat.openReactFor = null; setReaction(msg, e === current ? null : e); strip.remove(); });
      strip.appendChild(b);
    });
    return strip;
  }

  function setReaction(msg, emoji) {
    const me = chat.opts.me();
    const ref = chat.opts.db.ref(`mesajlasma/${msg.id}/tepkiler/${me.rol}`);
    (emoji ? ref.set(emoji) : ref.remove()).catch(err => { console.error(err); status("Tepki kaydedilemedi."); });
  }

  /* ================= OYUNLAR ================= */
  const GAMES = [
    { id: "kosu", ad: "Yıldız Koşusu", ikon: "🐰", aciklama: "3 şeritte durmadan koş! Sağa-sola kaydır, yukarı kaydırıp zıpla, aşağı kaydırıp eğil. 💖 topla, engellere çarpma.", birim: "puan", dusukIyi: false, start: startKosu },
    { id: "kalp", ad: "Kalp Yakala", ikon: "💖", aciklama: "Düşen kalpleri sepetle yakala. 💝 3 puan, 💔 can götürür.", birim: "puan", dusukIyi: false, start: startKalp },
    { id: "hafiza", ad: "Hafıza Kartları", ikon: "🃏", aciklama: "8 çifti olabildiğince az hamlede eşleştir.", birim: "hamle", dusukIyi: true, start: startHafiza },
    { id: "refleks", ad: "Refleks", ikon: "⚡", aciklama: "Ekran yeşile dönünce dokun. 5 turun ortalaması sayılır.", birim: "ms", dusukIyi: true, start: startRefleks },
    { id: "balon", ad: "Balon Patlat", ikon: "🎈", aciklama: "30 saniyede olabildiğince çok balon patlat. ⭐ 3 puan.", birim: "puan", dusukIyi: false, start: startBalon }
  ];

  const games = { opts: null, scores: [], modal: null, cleanup: null, current: null, cardsEl: null, feedEl: null };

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

  function mountGames(opts) {
    injectCSS();
    games.opts = opts;
    const root = el("div", "ek-games");
    games.cardsEl = el("div", "ek-game-grid");
    const feed = el("div", "ek-feed");
    feed.appendChild(el("h3", null, "Son Skorlar"));
    games.feedEl = el("div", "ek-feed-list");
    feed.appendChild(games.feedEl);
    root.append(games.cardsEl, feed);
    opts.container.innerHTML = "";
    opts.container.appendChild(root);
    renderCards();
    renderFeed();

    // modal
    const m = el("div", "ek-gm");
    m.hidden = true;
    m.innerHTML = '<div class="ek-gm-card"><div class="ek-gm-head"><span class="ek-gm-title"></span><span class="ek-gm-hud"></span><button type="button" class="ek-x" aria-label="Kapat">✕</button></div><div class="ek-gm-stage"></div></div>';
    document.body.appendChild(m);
    games.modal = m;
    m.querySelector(".ek-x").addEventListener("click", closeGame);
    m.addEventListener("click", (e) => { if (e.target === m) closeGame(); });

    if (opts.db) {
      opts.db.ref("oyun_skorlari").on("value", (snap) => {
        const list = [];
        snap.forEach(c => { list.push({ id: c.key, ...(c.val() || {}) }); });
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        games.scores = list;
        renderCards();
        renderFeed();
      });
    }
  }

  function renderCards() {
    const me = games.opts.me();
    const opp = otherRol(me.rol);
    games.cardsEl.innerHTML = "";
    GAMES.forEach(g => {
      const card = el("div", "ek-game-card");
      const top = el("div", "ek-gc-top");
      top.append(el("div", "ek-gc-icon", g.ikon), el("div", "ek-gc-title", g.ad));
      card.append(top, el("p", "ek-gc-desc", g.aciklama));

      const myB = bestFor(g.id, me.rol), opB = bestFor(g.id, opp);
      let lead = null;
      if (myB && opB) lead = better(g, myB.skor, opB.skor) ? me.rol : (better(g, opB.skor, myB.skor) ? opp : null);
      else if (myB) lead = me.rol; else if (opB) lead = opp;

      const sc = el("div", "ek-gc-scores");
      [[me.rol, myB, "Sen"], [opp, opB, nameOf(opp)]].forEach(([rol, b, label]) => {
        const r = el("div", "ek-gc-row" + (lead === rol ? " lead" : ""));
        r.append(el("span", null, (lead === rol ? "👑 " : "") + label), el("strong", null, b ? `${b.skor} ${g.birim}` : "—"));
        sc.appendChild(r);
      });
      card.appendChild(sc);

      const play = el("button", "ek-btn ek-btn-pri", "Oyna");
      play.type = "button";
      play.addEventListener("click", () => openGame(g));
      card.appendChild(play);
      games.cardsEl.appendChild(card);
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

  function openGame(g) {
    games.current = g;
    games.modal.hidden = false;
    games.modal.querySelector(".ek-gm-title").textContent = `${g.ikon} ${g.ad}`;
    document.body.style.overflow = "hidden";
    showIntro(g);
  }

  function closeGame() {
    if (games.cleanup) { games.cleanup(); games.cleanup = null; }
    games.modal.hidden = true;
    stage().innerHTML = "";
    hud("");
    document.body.style.overflow = "";
  }

  function showIntro(g) {
    if (games.cleanup) { games.cleanup(); games.cleanup = null; }
    const st = stage();
    st.innerHTML = "";
    hud("");
    const c = el("div", "ek-center");
    c.append(el("div", "ek-big", g.ikon), el("p", "ek-sub", g.aciklama));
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
    const st = stage();
    st.innerHTML = "";
    let finished = false;
    const ui = {
      hud,
      finish: (score, detail) => {
        if (finished) return;
        finished = true;
        if (games.cleanup) { games.cleanup(); games.cleanup = null; }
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

  /* --- Oyun 0: Yıldız Koşusu (3 şeritli sonsuz koşu) --- */
  function startKosu(st, ui) {
    const W = st.clientWidth, H = st.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const c = el("canvas", "ek-canvas");
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
    st.appendChild(c);
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);

    const horizon = H * 0.3, bottom = H * 0.93, cx = W / 2;
    const laneW = W * 0.3, unit = Math.min(H * 0.2, W * 0.26), FAR = 60;
    const stars = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * horizon * 0.95, r: Math.random() * 1.4 + 0.3, a: Math.random() }));
    const S = (z) => 1 / (1 + Math.max(z, -0.9) * 0.12);
    const P = (lx, z, h) => { const s = S(z); return { x: cx + lx * laneW * s, y: horizon + (bottom - horizon) * s - h * unit * s, s }; };

    let lane = 0, px = 0, jumpH = 0, jumpV = 0, slideT = 0;
    let speed = 12, elapsed = 0, dist = 0, coins = 0, sinceRow = -18, stripe = 0;
    let items = [], pops = [], over = false, flash = 0, raf = 0, endTimer = 0, last = performance.now();
    const G = 26;

    const hud = () => ui.hud(`🏃 ${Math.floor(dist)}  💖 ${coins}`);
    hud();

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
      ctx.shadowBlur = 14 * p.s;
      if (o.type === "low") {
        const h = unit * 0.5 * p.s;
        ctx.shadowColor = "#f472b6";
        const g = ctx.createLinearGradient(0, p.y - h, 0, p.y); g.addColorStop(0, "#f9a8d4"); g.addColorStop(1, "#be185d");
        ctx.fillStyle = g; ctx.fillRect(x, p.y - h, w, h);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        for (let i = 0; i < 4; i++) ctx.fillRect(x + (i + 0.3) * w / 4, p.y - h, w / 10, h);
      } else if (o.type === "high") {
        const top = unit * 1.55 * p.s, low = unit * 0.85 * p.s, post = w * 0.08;
        ctx.shadowColor = "#38bdf8";
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(x, p.y - top, post, top); ctx.fillRect(x + w - post, p.y - top, post, top);
        const g = ctx.createLinearGradient(0, p.y - top, 0, p.y - low); g.addColorStop(0, "#bae6fd"); g.addColorStop(1, "#0284c7");
        ctx.fillStyle = g; ctx.fillRect(x, p.y - top, w, top - low);
      } else {
        const h = unit * 1.7 * p.s;
        ctx.shadowColor = "#a78bfa";
        const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#7c3aed"); g.addColorStop(0.5, "#c4b5fd"); g.addColorStop(1, "#6d28d9");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x + w * 0.1, p.y - h); ctx.lineTo(x + w * 0.9, p.y - h); ctx.lineTo(x + w, p.y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#050b1f"); sky.addColorStop(1, "#1e2a5c");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 2);
      stars.forEach(s => { ctx.fillStyle = `rgba(220,235,255,${0.35 + 0.5 * Math.abs(Math.sin(s.a + elapsed))})`; ctx.fillRect(s.x, s.y, s.r, s.r); });
      ctx.font = `${unit * 0.4}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🌙", W * 0.82, horizon * 0.35);
      ctx.fillStyle = "#081230"; ctx.fillRect(0, horizon, W, H - horizon);

      const a = P(-1.5, FAR, 0), b = P(1.5, FAR, 0), c2 = P(1.5, -0.6, 0), d = P(-1.5, -0.6, 0);
      const road = ctx.createLinearGradient(0, horizon, 0, H);
      road.addColorStop(0, "#1b2b63"); road.addColorStop(1, "#24387a");
      ctx.fillStyle = road;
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
          ctx.font = `${unit * 0.42 * p.s}px serif`;
          ctx.fillText("💖", p.x, p.y);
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
      ctx.font = `${unit * 0.72}px serif`;
      ctx.fillText("🐰", 0, 0);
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

  /* --- Oyun 1: Kalp Yakala --- */
  function startKalp(st, ui) {
    const W = st.clientWidth, H = st.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const c = el("canvas", "ek-canvas");
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
    st.appendChild(c);
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";

    const by = H - 42;
    let bx = W / 2, target = W / 2, score = 0, lives = 3, items = [], pops = [], spawnT = 0.4, elapsed = 0, hitFlash = 0;
    let last = performance.now(), raf = 0;
    const keys = {};
    const setT = (e) => { const r = c.getBoundingClientRect(); target = clamp(e.clientX - r.left, 26, W - 26); };
    const kd = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { keys[e.key] = e.type === "keydown"; e.preventDefault(); } };
    c.addEventListener("pointermove", setT);
    c.addEventListener("pointerdown", setT);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", kd);

    const draw = () => ui.hud(`💖 ${score}   ${"❤️".repeat(Math.max(0, lives))}${"🤍".repeat(3 - Math.max(0, lives))}`);
    draw();

    function spawn() {
      const r = Math.random();
      const badChance = Math.min(0.34, 0.14 + elapsed / 150);
      const type = r < 0.1 ? "gold" : r < 0.1 + badChance ? "bad" : "heart";
      const speed = (120 + Math.min(elapsed * 6, 280)) * (0.85 + Math.random() * 0.3);
      items.push({ x: 22 + Math.random() * (W - 44), y: -20, vy: speed, type, rot: (Math.random() - 0.5) * 0.6 });
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; elapsed += dt;
      if (keys.ArrowLeft) target -= 440 * dt;
      if (keys.ArrowRight) target += 440 * dt;
      target = clamp(target, 26, W - 26);
      bx += (target - bx) * Math.min(1, dt * 16);

      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.3, 0.85 - elapsed * 0.012); }

      items = items.filter(it => {
        it.y += it.vy * dt;
        if (it.y > by - 18 && it.y < by + 14 && Math.abs(it.x - bx) < 36) {
          if (it.type === "bad") { lives--; hitFlash = 0.35; pops.push({ x: it.x, y: by - 30, t: 0.8, txt: "-1 ❤️" }); }
          else { const p = it.type === "gold" ? 3 : 1; score += p; pops.push({ x: it.x, y: by - 30, t: 0.7, txt: "+" + p }); }
          draw();
          return false;
        }
        return it.y < H + 30;
      });

      ctx.clearRect(0, 0, W, H);
      if (hitFlash > 0) { hitFlash -= dt; ctx.fillStyle = `rgba(244,63,94,${hitFlash * 0.5})`; ctx.fillRect(0, 0, W, H); }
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
        ctx.fillStyle = `rgba(253,230,138,${Math.max(0, p.t)})`;
        ctx.fillText(p.txt, p.x, p.y);
        return p.t > 0;
      });

      if (lives <= 0) { ui.finish(score, `${Math.round(elapsed)} saniye dayandın`); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", kd);
    };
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
    const W = st.clientWidth, H = st.clientHeight;
    let score = 0, balloons = [], spawnT = 0, elapsed = 0, last = performance.now(), raf = 0;
    const hues = [0, 40, 90, 180, 220, 280, 320];
    const draw = () => ui.hud(`🎈 ${score} · ⏱ ${Math.max(0, Math.ceil(DURATION - elapsed))} sn`);
    draw();

    function spawn() {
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

  window.Ekstra = { initChat, decorate, takeReply, clearReply, ozetle, mountGames, GAMES };
})();
