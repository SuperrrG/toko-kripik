window.CREAZ_HELP = (function () {
  const FB_URL = "https://" + "creaz-visitor-default-rtdb.asia-southeast1.firebasedatabase.app";
  const LS_MY_TICKETS = "creaz_my_feedback_ids_v1", MAX_TICKETS = 50, MAX_MSGS = 30;
  const FAQ_LIST = [
    { q: "Bagaimana cara memesan Keripik Crea'z lewat website?", a: "Pilih varian rasa di katalog, tekan '+ Keranjang', buka ikon keranjang 🛒 di pojok kanan atas, isi Nama, Alamat, dan Tanggal dibutuhkan, lalu tekan 'Beli via WhatsApp'." },
    { q: "Bagaimana syarat mendapatkan Diskon 20%?", a: "Diskon 20% otomatis aktif jika membeli minimal 10 bungkus pada 1 varian produk yang sama (tidak berlaku untuk pembelian campur)." },
    { q: "Dari mana pengiriman dilakukan & jam layanan?", a: "Dikirim segar dari Desa Kaligending, Kec. Karangsambung, Kab. Kebumen. Layanan pesanan buka setiap hari pukul 08.00 – 21.00 WIB." },
    { q: "Bagaimana cara membagikan QR Code katalog?", a: "Ketuk logo profil 'Keripik Crea'z' di pojok kiri atas, lalu pilih '📲 Tampilkan QR Code Katalog'." }
  ];
  const QUICK_CHATS = ["Cara pesan & pilih tanggal pengiriman", "Syarat mendapatkan Diskon 20%", "Cek stok & jadwal produksi terbaru"];
  function tampilLoadingSuperGM(labelTeks, durasiMs, selesaiCb) {
    injectStyle();
    let ov = document.getElementById("creaz-sgm-loader");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "creaz-sgm-loader";
      ov.style.cssText = "position:fixed;inset:0;background:rgba(45,22,6,.85);backdrop-filter:blur(6px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(ov);
    }
    let sisaDetik = Math.max(1, Math.round(durasiMs / 1000));
    ov.innerHTML = `<div style="background:#fef7dc;border:3px solid #5a2d0c;border-radius:24px;box-shadow:0 10px 0 #5a2d0c;padding:24px 22px;text-align:center;max-width:320px;width:100%;">
      <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:14px;">
        <div class="sgm-badge-sg"><span>⚡</span><span>SuperG</span></div>
        <div style="display:inline-flex;align-items:center;height:18px;"><span class="may-wave-bar"></span><span class="may-wave-bar"></span><span class="may-wave-bar"></span></div>
        <div class="sgm-badge-may"><span>M.A.Y</span>${VERIFIED_SVG}</div>
      </div>
      <div style="font-weight:900;font-size:13.5px;color:#5a2d0c;">${labelTeks}</div>
      <div style="font-size:11.5px;color:#8c5228;font-weight:800;margin-top:4px;">Mohon tunggu <span id="sgm-cd-num">${sisaDetik}</span> detik...</div>
      <div style="width:100%;height:7px;background:#e6dec8;border-radius:99px;overflow:hidden;margin-top:12px;border:1px solid #5a2d0c;">
        <div id="sgm-prog-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#f4be2c,#16a34a);transition:width ${durasiMs}ms linear;"></div>
      </div>
    </div>`;
    requestAnimationFrame(() => {
      const bar = document.getElementById("sgm-prog-bar");
      if (bar) bar.style.width = "100%";
    });
    const cdInt = setInterval(() => {
      sisaDetik--;
      const el = document.getElementById("sgm-cd-num");
      if (el && sisaDetik > 0) el.innerText = sisaDetik;
    }, 1000);
    setTimeout(() => {
      clearInterval(cdInt);
      if (ov) ov.remove();
      if (typeof selesaiCb === "function") selesaiCb();
    }, durasiMs);
  }
  function tutupDenganLoadingSuperGM(wrapEl) {
    if (window._creazChatPoll) clearInterval(window._creazChatPoll);
    if (window._creazCallStatePoll) clearInterval(window._creazCallStatePoll);
    if (wrapEl) wrapEl.remove();
    tampilLoadingSuperGM("Menutup Ruang Obrolan...", 5000);
  }
  function mulaiPantauStatusCall() {
    if (window._creazCallStatePoll) clearInterval(window._creazCallStatePoll);
    const cek = async () => {
      if (!document.getElementById("creaz-help-modal")) { clearInterval(window._creazCallStatePoll); return; }
      try {
        const r = await fetch(`${FB_URL}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const val = await r.json();
        window._creazCallEnabled = (val === false) ? false : true;
        document.querySelectorAll(".ch-call-btn").forEach(b => {
          b.style.display = window._creazCallEnabled ? "inline-flex" : "none";
        });
      } catch (e) {}
    };
    cek();
    window._creazCallStatePoll = setInterval(cek, 2000);
  }
  function waktuChat() { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${p(d.getHours())}:${p(d.getMinutes())} WIB`; }
  function tanggalChip() { const d = new Date(), bln = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"]; return `${String(d.getDate()).padStart(2, "0")} ${bln[d.getMonth()]}`; }
  function buatBalasanOtomatis(teks) {
    const t = String(teks || "").toLowerCase();
    if (t.includes("diskon") || t.includes("promo")) return "Halo Kak! M.A.Y siap bantu info promo ya 😊 Diskon 20% otomatis aktif saat kakak membeli minimal 10 pcs pada 1 varian rasa yang sama. Ada lagi yang ingin ditanyakan?";
    if (t.includes("ongkir") || t.includes("kirim") || t.includes("alamat") || t.includes("kebumen")) return "Halo Kak! Pengiriman Keripik Crea'z dari Desa Kaligending, Karangsambung, Kebumen. Rincian ongkir terbaik akan diinfokan setelah checkout ya!";
    if (t.includes("stok") || t.includes("habis") || t.includes("produksi")) return "Halo Kak! M.A.Y sudah meneruskan pengecekan stok & jadwal produksi ke Owner Crea'z. Mohon ditunggu sebentar di ruang obrolan ini ya 🙏";
    if (t.includes("pesan") || t.includes("beli") || t.includes("cara") || t.includes("tanggal")) return "Halo Kak! Caranya mudah: tekan '+ Keranjang' pada varian pilihan, buka ikon 🛒 di pojok kanan atas, isi Nama, Alamat, dan Tanggal dibutuhkan, lalu tekan 'Beli via WhatsApp'.";
    return "Halo Kak! Terima kasih sudah menghubungi Keripik Crea'z. Pesan kakak sudah M.A.Y teruskan ke Owner kami, silakan tunggu balasan langsung di obrolan ini ya 🙏";
  }
  function getMyIds() { try { return JSON.parse(localStorage.getItem(LS_MY_TICKETS) || "[]"); } catch (e) { return []; } }
  function saveMyId(id) { const a = getMyIds().filter(x => x !== id); a.unshift(id); try { localStorage.setItem(LS_MY_TICKETS, JSON.stringify(a.slice(0, 15))); } catch (e) {} }
  function injectStyle() {
    if (document.getElementById("creaz-help-style")) return;
    const st = document.createElement("style"); st.id = "creaz-help-style";
    st.textContent = `.ch-overlay{position:fixed;inset:0;background:rgba(45,22,6,.75);backdrop-filter:blur(4px);z-index:99990;display:flex;align-items:center;justify-content:center;padding:12px}.ch-box{width:100%;max-width:420px;max-height:90vh;overflow-y:auto;background:#fef7dc;border:3px solid #5a2d0c;border-radius:22px;box-shadow:0 10px 0 #5a2d0c;padding:16px;color:#5a2d0c;box-sizing:border-box;text-align:left}.ch-top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px dashed #5a2d0c;padding-bottom:10px;margin-bottom:12px}.ch-back,.ch-close{background:#fff;color:#5a2d0c;border:2px solid #5a2d0c;border-radius:50%;width:32px;height:32px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.ch-close{background:#fee2e2;color:#b91c1c}.ch-faq-item{background:#fff;border:1.5px solid #5a2d0c;border-radius:12px;margin-bottom:8px;overflow:hidden}.ch-faq-q{width:100%;background:none;border:none;padding:11px 12px;text-align:left;font-weight:800;font-size:12.5px;color:#5a2d0c;display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;font-family:inherit}.ch-faq-a{display:none;padding:8px 12px 11px;font-size:12px;color:#7c4722;line-height:1.5;border-top:1px dashed #e6dec8}.ch-faq-item.open .ch-faq-a{display:block}.ch-btn{width:100%;background:#f4be2c;color:#5a2d0c;border:2px solid #5a2d0c;border-radius:14px;padding:11px 14px;font-weight:900;font-size:13px;box-shadow:0 3px 0 #5a2d0c;cursor:pointer;font-family:inherit}.ch-btn.dark{background:#5a2d0c;color:#fef7dc}@keyframes sgmPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}.sgm-badge-sg{display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#5a2d0c,#8c4714);color:#f4be2c;border:2px solid #f4be2c;border-radius:14px;padding:7px 12px;font-weight:900;font-size:14px;letter-spacing:.5px;box-shadow:0 4px 12px rgba(90,45,12,.25);animation:sgmPulse 1.2s infinite ease-in-out}.sgm-badge-may{display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#15803d,#16a34a);color:#fff;border:2px solid #bbf7d0;border-radius:14px;padding:7px 12px;font-weight:900;font-size:14px;letter-spacing:.5px;box-shadow:0 4px 12px rgba(22,163,74,.25);animation:sgmPulse 1.2s infinite ease-in-out .3s}@keyframes mayWave{0%,100%{transform:scaleY(0.35);opacity:.5}50%{transform:scaleY(1);opacity:1}}.may-wave-bar{display:inline-block;width:3px;height:13px;border-radius:99px;background:linear-gradient(180deg,#16a34a,#f4be2c);margin:0 1.5px;animation:mayWave .9s infinite ease-in-out}.may-wave-bar:nth-child(2){animation-delay:.15s}.may-wave-bar:nth-child(3){animation-delay:.3s}.may-wave-bar:nth-child(4){animation-delay:.45s}.may-wave-bar:nth-child(5){animation-delay:.6s}@keyframes waTypingDot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-4px);opacity:1}}.wa-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#16a34a;margin:0 2px;animation:waTypingDot 1.2s infinite ease-in-out}.wa-dot:nth-child(2){animation-delay:.2s}.wa-dot:nth-child(3){animation-delay:.4s}`;
    document.head.appendChild(st);
  }
  async function pangkasTiketLama() {
    try { const res = await fetch(`${FB_URL}/feedback_tickets.json?t=${Date.now()}`, { cache: "no-store" }); const obj = await res.json(); if (!obj || typeof obj !== "object") return; const keys = Object.keys(obj); if (keys.length > MAX_TICKETS) { const urut = keys.sort((a, b) => (obj[a].updatedAt || 0) - (obj[b].updatedAt || 0)); for (const k of urut.slice(0, keys.length - MAX_TICKETS)) await fetch(`${FB_URL}/feedback_tickets/${k}.json`, { method: "DELETE" }); } } catch (e) {}
  }
  const VERIFIED_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" style="vertical-align:middle;flex-shrink:0;"><circle cx="12" cy="12" r="10" fill="#16a34a"/><path d="M8 12.3l2.7 2.7L16.5 9.2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function headerMayaHTML(subText, showAkhiri) {
    return `<div style="display:flex;align-items:center;justify-content:space-between;background:#5a2d0c;color:#fef7dc;padding:11px 14px;border-radius:18px 18px 0 0;"><div style="display:flex;align-items:center;gap:10px;"><button id="ch-back-home" style="background:none;border:none;color:#fef7dc;font-size:19px;font-weight:900;cursor:pointer;padding:0 4px;">←</button><div><div style="display:flex;align-items:center;gap:5px;font-weight:900;font-size:15.5px;line-height:1.1;"><span>M.A.Y</span>${VERIFIED_SVG}</div><div id="ch-maya-sub" style="font-size:11px;color:#86efac;font-weight:700;margin-top:2px;">${subText}</div></div></div><div style="display:flex;align-items:center;gap:7px;"><button type="button" class="ch-call-btn" onclick="window.CREAZ_CALL && window.CREAZ_CALL.mulaiPanggilanPembeli()" title="Telepon Suara" style="width:32px;height:32px;border-radius:50%;background:#16a34a;color:#fff;border:1.5px solid #fef7dc;font-size:14px;cursor:pointer;display:${window._creazCallEnabled === false ? "none" : "inline-flex"};align-items:center;justify-content:center;">📞</button>${showAkhiri ? `<button id="ch-mark-done" style="background:rgba(22,163,74,0.2);color:#86efac;border:1.5px solid #22c55e;border-radius:99px;padding:5px 13px;font-size:11.5px;font-weight:800;cursor:pointer;">Akhiri</button>` : ``}<button id="ch-x" style="background:rgba(255,255,255,0.14);color:#fef7dc;border:none;border-radius:50%;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button></div></div>`;
  }
  function quickChatBoxHTML() {
    return `<div style="margin:10px 0 6px;border:1.5px solid #5a2d0c;border-radius:14px;overflow:hidden;background:#fff;"><div id="ch-qc-toggle" style="background:#f4be2c;color:#5a2d0c;padding:9px 12px;font-weight:900;font-size:12.5px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;"><span>💬 Quick Chat</span><span id="ch-qc-arrow">⌃</span></div><div id="ch-qc-body" style="padding:4px 10px;">${QUICK_CHATS.map(q => `<button type="button" class="ch-qc-item" data-q="${q}" style="width:100%;background:none;border:none;border-bottom:1px dashed #e6dec8;padding:9px 4px;text-align:left;font-size:12px;font-weight:800;color:#15803d;display:flex;align-items:center;gap:8px;cursor:pointer;font-family:inherit;"><span>💬</span><span>${q}</span></button>`).join("")}</div></div>`;
  }
  async function bukaDetailTiket(ticketId) {
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    wrap.innerHTML = `<div class="ch-box" style="text-align:center;padding:30px 20px;"><div style="display:inline-flex;align-items:center;justify-content:center;height:22px;margin-bottom:8px;"><span class="may-wave-bar"></span><span class="may-wave-bar"></span><span class="may-wave-bar"></span><span class="may-wave-bar"></span><span class="may-wave-bar"></span></div><div style="font-weight:900;font-size:13px;color:#5a2d0c;letter-spacing:.4px;">M.A.Y • Menghubungkan Jalur...</div></div>`;
    let tiket = null;
    try { const res = await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json?t=${Date.now()}`, { cache: "no-store" }); tiket = await res.json(); } catch (e) {}
    if (!tiket || !tiket.messages) { bukaPusatBantuan(); return; }
    const msgs = Array.isArray(tiket.messages) ? tiket.messages : Object.values(tiket.messages), closed = tiket.status === "resolved";
    const isTyping = !closed && (Date.now() - (Number(tiket.ownerTyping) || 0) < 6000);
    const listHTML = msgs.map(m => m.sender === "call_log"
      ? `<div style="text-align:center;margin:10px 0;"><span style="display:inline-block;background:#fff;border:1.5px solid #5a2d0c;color:#5a2d0c;font-size:11.5px;font-weight:800;padding:5px 13px;border-radius:99px;box-shadow:0 2px 0 rgba(90,45,12,.12);">${m.text} • <span style="color:#8c5228;font-weight:700;">${m.time || ""}</span></span></div>`
      : m.sender === "store"
      ? `<div style="margin-bottom:12px;"><div style="font-weight:900;font-size:11.5px;color:#5a2d0c;margin:0 0 4px 4px;display:flex;align-items:center;gap:4px;"><span>M.A.Y</span>${VERIFIED_SVG}</div><div style="max-width:85%;background:#fff;border:1.5px solid #d6c7a1;border-radius:16px 16px 16px 4px;padding:10px 13px;box-shadow:0 2px 4px rgba(90,45,12,.08);"><div style="font-size:12.5px;line-height:1.5;color:#2d1606;white-space:pre-line;">${m.text}</div><div style="font-size:10px;color:#8c5228;text-align:right;margin-top:5px;">${m.time || ""}</div></div></div>`
      : `<div style="display:flex;justify-content:flex-end;margin-bottom:12px;"><div style="max-width:82%;background:#f4be2c;border:1.5px solid #5a2d0c;border-radius:16px 16px 4px 16px;padding:10px 13px;box-shadow:0 2px 0 rgba(90,45,12,.15);"><div style="font-size:12.5px;line-height:1.45;color:#2d1606;font-weight:700;white-space:pre-line;">${m.text}</div><div style="font-size:10px;color:#5a2d0c;text-align:right;margin-top:5px;">${m.time || ""}</div></div></div>`).join("");
    const typingHTML = isTyping ? `<div style="display:inline-flex;align-items:center;background:#fff;border:1.5px solid #d6c7a1;border-radius:16px;padding:10px 14px;margin-bottom:8px;"><span class="wa-dot"></span><span class="wa-dot"></span><span class="wa-dot"></span></div>` : "";
    const footerHTML = closed
      ? `<div style="background:#f0fdf4;border-top:1.5px solid #16a34a;padding:11px;text-align:center;font-size:12px;color:#166534;border-radius:0 0 18px 18px;">✅ <b>Sesi diakhiri</b> — Terima kasih telah menghubungi M.A.Y.</div>`
      : `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fef7dc;border-top:1.5px solid #e0cfa8;border-radius:0 0 18px 18px;"><input type="text" id="ch-reply-input" placeholder="Ketik pesan..." style="flex:1;padding:10px 14px;border:1.5px solid #5a2d0c;border-radius:99px;font-size:12.5px;background:#fff;color:#2d1606;font-family:inherit;"><button id="ch-send-reply" style="width:38px;height:38px;border-radius:50%;background:#16a34a;color:#fff;border:1.5px solid #5a2d0c;font-size:15px;font-weight:900;cursor:pointer;flex-shrink:0;">➤</button></div>`;
    wrap.innerHTML = `<div class="ch-box" style="padding:0;display:flex;flex-direction:column;overflow:hidden;">${headerMayaHTML(isTyping ? "Sedang mengetik..." : "Aktif", !closed)}<div id="ch-chat-scroll" style="background:#f7efd8;padding:12px;max-height:56vh;overflow-y:auto;"><div style="text-align:center;margin-bottom:12px;"><span style="background:rgba(90,45,12,0.12);color:#5a2d0c;font-size:10.5px;font-weight:800;padding:3px 11px;border-radius:99px;">${tiket.dateChip || tanggalChip()}</span></div><div id="ch-msgs-inner">${listHTML}</div>${!closed ? quickChatBoxHTML() : ""}<div id="ch-typing-slot">${typingHTML}</div></div>${footerHTML}</div>`;
    const sc = document.getElementById("ch-chat-scroll"); if (sc) sc.scrollTop = sc.scrollHeight;
    const qcTog = document.getElementById("ch-qc-toggle");
    if (qcTog) qcTog.onclick = () => { const b = document.getElementById("ch-qc-body"), a = document.getElementById("ch-qc-arrow"); const hide = b.style.display === "none"; b.style.display = hide ? "block" : "none"; a.innerText = hide ? "⌃" : "⌄"; };
    mulaiPantauStatusCall();
    if (window._creazChatPoll) clearInterval(window._creazChatPoll);
    let lastCount = msgs.length, lastTyp = isTyping, lastSt = tiket.status;
    window._creazChatPoll = setInterval(async () => {
      if (!document.getElementById("creaz-help-modal")) { clearInterval(window._creazChatPoll); return; }
      try {
        const r = await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json?t=${Date.now()}`, { cache: "no-store" });
        const d = await r.json(); if (!d || !d.messages) return;
        const mArr = Array.isArray(d.messages) ? d.messages : Object.values(d.messages);
        const typNow = (d.status !== "resolved") && (Date.now() - (Number(d.ownerTyping) || 0) < 6000);
        if (d.status !== lastSt) { clearInterval(window._creazChatPoll); bukaDetailTiket(ticketId); return; }
        if (mArr.length !== lastCount) {
          lastCount = mArr.length;
          const inner = document.getElementById("ch-msgs-inner");
          if (inner) {
            inner.innerHTML = mArr.map(m => m.sender === "call_log"
              ? `<div style="text-align:center;margin:10px 0;"><span style="display:inline-block;background:#fff;border:1.5px solid #5a2d0c;color:#5a2d0c;font-size:11.5px;font-weight:800;padding:5px 13px;border-radius:99px;box-shadow:0 2px 0 rgba(90,45,12,.12);">${m.text} • <span style="color:#8c5228;font-weight:700;">${m.time || ""}</span></span></div>`
              : m.sender === "store"
              ? `<div style="margin-bottom:12px;"><div style="font-weight:900;font-size:11.5px;color:#5a2d0c;margin:0 0 4px 4px;display:flex;align-items:center;gap:4px;"><span>M.A.Y</span>${VERIFIED_SVG}</div><div style="max-width:85%;background:#fff;border:1.5px solid #d6c7a1;border-radius:16px 16px 16px 4px;padding:10px 13px;box-shadow:0 2px 4px rgba(90,45,12,.08);"><div style="font-size:12.5px;line-height:1.5;color:#2d1606;white-space:pre-line;">${m.text}</div><div style="font-size:10px;color:#8c5228;text-align:right;margin-top:5px;">${m.time || ""}</div></div></div>`
              : `<div style="display:flex;justify-content:flex-end;margin-bottom:12px;"><div style="max-width:82%;background:#f4be2c;border:1.5px solid #5a2d0c;border-radius:16px 16px 4px 16px;padding:10px 13px;box-shadow:0 2px 0 rgba(90,45,12,.15);"><div style="font-size:12.5px;line-height:1.45;color:#2d1606;font-weight:700;white-space:pre-line;">${m.text}</div><div style="font-size:10px;color:#5a2d0c;text-align:right;margin-top:5px;">${m.time || ""}</div></div></div>`).join("");
            const scEl = document.getElementById("ch-chat-scroll"); if (scEl) scEl.scrollTop = scEl.scrollHeight;
          }
        }
        if (typNow !== lastTyp) {
          lastTyp = typNow;
          const slot = document.getElementById("ch-typing-slot"), sub = document.getElementById("ch-maya-sub");
          if (slot) slot.innerHTML = typNow ? `<div style="display:inline-flex;align-items:center;background:#fff;border:1.5px solid #d6c7a1;border-radius:16px;padding:10px 14px;margin-bottom:8px;"><span class="wa-dot"></span><span class="wa-dot"></span><span class="wa-dot"></span></div>` : "";
          if (sub) sub.innerText = typNow ? "Sedang mengetik..." : "Aktif";
          const scEl = document.getElementById("ch-chat-scroll"); if (scEl && typNow) scEl.scrollTop = scEl.scrollHeight;
        }
      } catch (e) {}
    }, 1500);
    document.getElementById("ch-x").onclick = () => tutupDenganLoadingSuperGM(wrap);
    document.getElementById("ch-back-home").onclick = () => { clearInterval(window._creazChatPoll); bukaPusatBantuan(); };
    if (!closed) {
      const kirimTeks = async (val, autoBalas = false) => {
        if (!val) return;
        const inpEl = document.getElementById("ch-reply-input"), btnEl = document.getElementById("ch-send-reply");
        if (inpEl) { inpEl.value = ""; inpEl.disabled = true; }
        if (btnEl) btnEl.disabled = true;
        try {
          const rLatest = await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json?t=${Date.now()}`, { cache: "no-store" });
          const tkLatest = await rLatest.json();
          const curMsgs = (tkLatest && tkLatest.messages) ? (Array.isArray(tkLatest.messages) ? tkLatest.messages : Object.values(tkLatest.messages)) : msgs;
          const tambahan = [{ sender: "user", text: val, time: waktuChat() }];
          if (autoBalas) tambahan.push({ sender: "store", label: "M.A.Y", text: buatBalasanOtomatis(val), time: waktuChat() });
          const baru = curMsgs.concat(tambahan).slice(-MAX_MSGS);
          await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: baru, userTyping: 0, updatedAt: Date.now() }) });
        } finally {
          if (inpEl) inpEl.disabled = false;
          if (btnEl) btnEl.disabled = false;
        }
        bukaDetailTiket(ticketId);
      };
      document.getElementById("ch-send-reply").onclick = () => kirimTeks(document.getElementById("ch-reply-input").value.trim(), false);
      document.getElementById("ch-reply-input").onkeydown = e => { if (e.key === "Enter") kirimTeks(document.getElementById("ch-reply-input").value.trim(), false); };
      let uTmr = null;
      const setUserTyping = (v) => fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userTyping: v }) }).catch(() => {});
      const rInp = document.getElementById("ch-reply-input");
      rInp.oninput = () => { clearTimeout(uTmr); if (!rInp.value.trim()) { setUserTyping(0); return; } setUserTyping(Date.now()); uTmr = setTimeout(() => setUserTyping(0), 2500); };
      rInp.onblur = () => { clearTimeout(uTmr); setUserTyping(0); };
      wrap.querySelectorAll(".ch-qc-item").forEach(btn => { btn.onclick = () => kirimTeks(btn.dataset.q, true); });
      document.getElementById("ch-mark-done").onclick = () => {
        const akhiriSesi = async () => { await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved", resolvedAt: waktuChat(), updatedAt: Date.now() }) }); bukaDetailTiket(ticketId); };
        if (typeof window.creazConfirm === "function") window.creazConfirm("Apakah masalahmu sudah benar-benar terpecahkan? Setelah diakhiri, sesi obrolan ini akan ditutup.", "Akhiri Obrolan dengan M.A.Y?", akhiriSesi, "✅");
        else if (confirm("Akhiri sesi obrolan ini?")) akhiriSesi();
      };
    }
  }
  function bukaFormLapor(skipLoad) {
    if (!skipLoad) {
      const wOld = document.getElementById("creaz-help-modal"); if (wOld) wOld.remove();
      tampilLoadingSuperGM("Menghubungkan ke Ruang Chat M.A.Y...", 5000, () => bukaFormLapor(true));
      return;
    }
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    {
    wrap.innerHTML = `<div class="ch-box" style="padding:0;display:flex;flex-direction:column;overflow:hidden;">${headerMayaHTML("Aktif", false)}<div style="background:#f7efd8;padding:12px;min-height:240px;max-height:56vh;overflow-y:auto;"><div style="text-align:center;margin-bottom:12px;"><span style="background:rgba(90,45,12,0.12);color:#5a2d0c;font-size:10.5px;font-weight:800;padding:3px 11px;border-radius:99px;">${tanggalChip()}</span></div><div style="margin-bottom:10px;"><div style="font-weight:900;font-size:11.5px;color:#5a2d0c;margin:0 0 4px 4px;display:flex;align-items:center;gap:4px;"><span>M.A.Y</span>${VERIFIED_SVG}</div><div style="max-width:85%;background:#fff;border:1.5px solid #d6c7a1;border-radius:16px 16px 16px 4px;padding:10px 13px;"><div style="font-size:12.5px;line-height:1.5;color:#2d1606;">Halo Kak! 👋 Aku <b>M.A.Y</b>, asisten Keripik Crea'z. Pilih topik di Quick Chat atau langsung tulis pertanyaanmu di bawah ya!</div><div style="font-size:10px;color:#8c5228;text-align:right;margin-top:5px;">${waktuChat()}</div></div></div>${quickChatBoxHTML()}</div><div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fef7dc;border-top:1.5px solid #e0cfa8;"><input type="text" id="ch-problem-text" placeholder="Ketik pesan..." style="flex:1;padding:10px 14px;border:1.5px solid #5a2d0c;border-radius:99px;font-size:12.5px;background:#fff;color:#2d1606;font-family:inherit;"><button id="ch-submit-problem" style="width:38px;height:38px;border-radius:50%;background:#16a34a;color:#fff;border:1.5px solid #5a2d0c;font-size:15px;font-weight:900;cursor:pointer;flex-shrink:0;">➤</button></div></div>`;
    document.getElementById("ch-x").onclick = () => tutupDenganLoadingSuperGM(wrap); document.getElementById("ch-back-home").onclick = bukaPusatBantuan;
    const qcTog = document.getElementById("ch-qc-toggle");
    if (qcTog) qcTog.onclick = () => { const b = document.getElementById("ch-qc-body"), a = document.getElementById("ch-qc-arrow"); const hide = b.style.display === "none"; b.style.display = hide ? "block" : "none"; a.innerText = hide ? "⌃" : "⌄"; };
    const mulaiDenganTeks = async (teks) => {
      if (!teks) return;
      const btn = document.getElementById("ch-submit-problem"); if (btn) btn.disabled = true;
      const ticketId = "tk_" + Date.now() + "_" + Math.floor(Math.random() * 999), nowStr = waktuChat();
      const tiketAwal = { id: ticketId, status: "open", ownerTyping: Date.now(), dateChip: tanggalChip(), createdAt: nowStr, updatedAt: Date.now(), messages: [{ sender: "user", text: teks, time: nowStr }] };
      await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tiketAwal) });
      saveMyId(ticketId); pangkasTiketLama(); bukaDetailTiket(ticketId);
      setTimeout(async () => {
        const balasan = [{ sender: "user", text: teks, time: nowStr }, { sender: "store", label: "M.A.Y", text: buatBalasanOtomatis(teks), time: waktuChat() }];
        await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: balasan, ownerTyping: 0, updatedAt: Date.now() }) });
      }, 1500);
    };
    document.getElementById("ch-submit-problem").onclick = () => mulaiDenganTeks(document.getElementById("ch-problem-text").value.trim());
    document.getElementById("ch-problem-text").onkeydown = e => { if (e.key === "Enter") mulaiDenganTeks(document.getElementById("ch-problem-text").value.trim()); };
    wrap.querySelectorAll(".ch-qc-item").forEach(b => { b.onclick = () => mulaiDenganTeks(b.dataset.q); });
    mulaiPantauStatusCall();
    }
  }
  async function bukaPusatBantuan(skipIntro) {
    injectStyle();
    const bModal = document.getElementById("brand-modal"); if (bModal) bModal.classList.remove("active");
    const ov = document.getElementById("overlay"); if (ov) ov.classList.remove("active");
    if (!skipIntro) {
      tampilLoadingSuperGM("Menghubungkan SuperG × M.A.Y...", 5000, () => bukaPusatBantuan(true));
      return;
    }
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }

    let myIds = getMyIds();
    if (myIds.length > 0) {
      try {
        const res = await fetch(`${FB_URL}/feedback_tickets.json?t=${Date.now()}`, { cache: "no-store" });
        const allTk = await res.json();
        myIds = (allTk && typeof allTk === "object") ? myIds.filter(id => Boolean(allTk[id] && allTk[id].messages)) : [];
        localStorage.setItem(LS_MY_TICKETS, JSON.stringify(myIds));
      } catch (e) {}
    }

    const tombolRiwayat = myIds.length > 0 ? `<button id="ch-open-last" class="ch-btn dark" style="margin-bottom:8px;">💬 Lanjutkan Obrolan dengan M.A.Y (${myIds.length})</button>` : "";
    wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><div style="display:flex;align-items:center;gap:8px;"><img src="logo.jpg" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #5a2d0c;object-fit:cover;"><span style="font-weight:900;font-size:15.5px;">Pusat Bantuan Crea'z</span></div><button class="ch-close" id="ch-x">✕</button></div><input type="text" id="ch-search-faq" placeholder="🔍 Cari jawaban atau petunjuk..." style="width:100%;padding:9px 12px;border:2px solid #5a2d0c;border-radius:99px;font-size:12.5px;box-sizing:border-box;margin-bottom:12px;font-family:inherit;"><div style="font-weight:900;font-size:12.5px;margin-bottom:8px;color:#8c5228;">📖 Petunjuk Penggunaan & FAQ</div><div id="ch-faq-list"></div><div style="border-top:2px dashed #5a2d0c;margin-top:12px;padding-top:12px;text-align:center;"><div style="font-size:11.5px;color:#8c5228;font-weight:700;margin-bottom:8px;">Butuh bantuan langsung dari M.A.Y &amp; Owner?</div>${tombolRiwayat}<button id="ch-go-report" class="ch-btn">💬 Chat M.A.Y Sekarang</button></div></div>`;
    const renderFaq = (filter = "") => { const q = filter.trim().toLowerCase(), listEl = document.getElementById("ch-faq-list"), cocok = FAQ_LIST.filter(item => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)); listEl.innerHTML = cocok.length === 0 ? `<div style="font-size:12px;text-align:center;padding:10px;color:#8c5228;">Tidak ditemukan. Tekan tombol di bawah untuk langsung chat M.A.Y!</div>` : cocok.map(item => `<div class="ch-faq-item"><button type="button" class="ch-faq-q"><span>${item.q}</span><span>›</span></button><div class="ch-faq-a">${item.a}</div></div>`).join(""); listEl.querySelectorAll(".ch-faq-q").forEach(btn => { btn.onclick = () => btn.parentElement.classList.toggle("open"); }); };
    renderFaq(); document.getElementById("ch-search-faq").oninput = e => renderFaq(e.target.value); document.getElementById("ch-x").onclick = () => tutupDenganLoadingSuperGM(wrap); document.getElementById("ch-go-report").onclick = () => bukaFormLapor(false);
    if (myIds.length > 0) document.getElementById("ch-open-last").onclick = () => { wrap.remove(); tampilLoadingSuperGM("Membuka Riwayat Chat M.A.Y...", 5000, () => bukaDetailTiket(myIds[0])); };
  }
  return { bukaPusatBantuan, bukaDetailTiket };
})();
