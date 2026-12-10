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

  /* yazıyor göstergesi */
  .ek-typing{display:none;align-items:center;gap:8px;font-size:.8rem;color:var(--accent-cyan,#9bd6ff);padding:0 6px;min-height:18px}
  .ek-typing.on{display:flex}
  .ek-dots{display:inline-flex;gap:3px}
  .ek-dots i{width:6px;height:6px;border-radius:50%;background:currentColor;display:block;animation:ekDot 1.1s infinite ease-in-out}
  .ek-dots i:nth-child(2){animation-delay:.15s}.ek-dots i:nth-child(3){animation-delay:.3s}
  @keyframes ekDot{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}

  /* sağ alttaki mini sohbet düğmesi */
  .ek-mini-fab{position:fixed;right:20px;bottom:20px;z-index:250;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;border:1px solid rgba(155,214,255,.4);background:linear-gradient(135deg,rgba(72,134,232,.92),rgba(45,98,196,.95));color:#fff;font:600 .88rem var(--font-sans,sans-serif);box-shadow:0 12px 32px rgba(1,4,14,.55);cursor:pointer;transition:transform .2s}
  .ek-mini-fab:hover{transform:translateY(-2px)}
  .ek-mini-fab .ek-mini-badge{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4476;font-size:.7rem;line-height:18px;text-align:center;display:none}
  .ek-mini-fab .ek-mini-badge.show{display:inline-block}
  @media (hover:none),(pointer:coarse),(max-width:720px){.ek-mini-fab{display:none}}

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
    initTyping(opts);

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

  /* --- "yazıyor..." göstergesi: yaziyor/<rol> = { ts, ad } --- */
  function initTyping(opts) {
    const db = opts.db, input = opts.inputEl;
    if (!db || !input || !window.firebase) return;
    const typing = el("div", "ek-typing");
    typing.innerHTML = '<span class="ek-dots"><i></i><i></i><i></i></span><span class="ek-typing-t"></span>';
    if (opts.typingHost) opts.typingHost.appendChild(typing);
    else opts.composerEl.insertBefore(typing, opts.composerEl.firstChild);
    let offset = 0, other = null, active = false, lastSent = 0;
    db.ref(".info/serverTimeOffset").on("value", (s) => { offset = s.val() || 0; });
    const me = () => opts.me();
    const myRef = () => db.ref("yaziyor/" + me().rol);
    const stop = () => { if (active) { active = false; myRef().remove().catch(() => {}); } lastSent = 0; };
    input.addEventListener("input", () => {
      if (!input.value.trim()) { stop(); return; }
      const now = Date.now();
      if (now - lastSent < 2500) return;
      lastSent = now; active = true;
      const r = myRef();
      r.set({ ts: firebase.database.ServerValue.TIMESTAMP, ad: me().ad }).catch(() => {});
      r.onDisconnect().remove();
    });
    input.addEventListener("blur", stop);
    window.addEventListener("pagehide", stop);
    const otherRol = () => (me().rol === "yonetici" ? "kullanici" : "yonetici");
    function render() {
      const on = !!(other && other.ts && (Date.now() + offset - other.ts) < 6000);
      typing.classList.toggle("on", on);
      if (on) typing.querySelector(".ek-typing-t").textContent = `${other.ad || "Karşı taraf"} yazıyor...`;
      if (opts.onTyping) opts.onTyping(on, other && other.ad);
    }
    db.ref("yaziyor/" + otherRol()).on("value", (s) => { other = s.val(); render(); });
    setInterval(() => { if (active && !input.value.trim()) stop(); render(); }, 1000);
  }

  /* --- mini sohbet penceresi: Chrome/Edge'de her şeyin üstünde duran pencere, değilse küçük ayrı pencere --- */
  async function openMini(rol) {
    const url = new URL("mini.html", location.href);
    url.searchParams.set("rol", rol);
    if (rol === "yonetici") localStorage.setItem("senin_alanin_mini_yonetici", String(Date.now()));
    const dpip = window.documentPictureInPicture;
    if (dpip) {
      try {
        if (dpip.window) { dpip.window.focus(); return "pip"; }
        const pip = await dpip.requestWindow({ width: 370, height: 560 });
        pip.document.title = "Yazış";
        pip.document.body.style.cssText = "margin:0;background:#040814;height:100vh;overflow:hidden";
        const f = pip.document.createElement("iframe");
        f.src = url.href;
        f.allow = "autoplay";
        f.style.cssText = "border:0;width:100%;height:100%;display:block";
        pip.document.body.appendChild(f);
        return "pip";
      } catch (e) { console.warn("PiP açılamadı, pencereye geçiliyor", e); }
    }
    const w = 380, h = 620;
    const left = (screen.availLeft || 0) + screen.availWidth - w - 16;
    const top = (screen.availTop || 0) + screen.availHeight - h - 48;
    const win = window.open(url.href, "senin_alanin_mini", `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
    if (!win) { alert("Tarayıcı açılır pencereyi engelledi. Adres çubuğundaki uyarıdan bu siteye izin ver."); return null; }
    win.focus();
    return "popup";
  }

  function mountMiniLauncher(rol, label) {
    injectCSS();
    const b = el("button", "ek-mini-fab");
    b.type = "button";
    b.title = "Sohbeti küçük pencerede aç (dizi izlerken üstte kalır)";
    b.innerHTML = '<span>💬</span><span class="ek-mini-label"></span><span class="ek-mini-badge"></span>';
    b.querySelector(".ek-mini-label").textContent = label || "Yazış";
    b.addEventListener("click", () => openMini(rol));
    document.body.appendChild(b);
    return {
      el: b,
      setBadge(n) { const x = b.querySelector(".ek-mini-badge"); x.textContent = n > 9 ? "9+" : String(n); x.classList.toggle("show", n > 0); }
    };
  }

  window.Ekstra = { initChat, decorate, takeReply, clearReply, ozetle, openMini, mountMiniLauncher,
    util: { el, shuffle, clamp, trDate, shortTime, injectCSS } };
})();
