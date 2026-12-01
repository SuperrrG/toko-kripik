window.CREAZ_HELP = (function () {
  const FB_URL = "https://" + "creaz-visitor-default-rtdb.asia-southeast1.firebasedatabase.app";
  const LS_MY_TICKETS = "creaz_my_feedback_ids_v1", MAX_TICKETS = 50, MAX_MSGS = 30;
  const FAQ_LIST = [
    { q: "Bagaimana cara memesan Keripik Crea'z lewat website?", a: "Pilih varian rasa di katalog, tekan '+ Keranjang', buka ikon keranjang 🛒 di pojok kanan atas, isi Nama, Alamat, dan Tanggal dibutuhkan, lalu tekan 'Beli via WhatsApp'." },
    { q: "Bagaimana syarat mendapatkan Diskon 20%?", a: "Diskon 20% otomatis aktif jika membeli minimal 10 bungkus pada 1 varian produk yang sama (tidak berlaku untuk pembelian campur)." },
    { q: "Dari mana pengiriman dilakukan & jam layanan?", a: "Dikirim segar dari Desa Kaligending, Kec. Karangsambung, Kab. Kebumen. Layanan pesanan buka setiap hari pukul 08.00 – 21.00 WIB." },
    { q: "Bagaimana cara membagikan QR Code katalog?", a: "Ketuk logo profil 'Keripik Crea'z' di pojok kiri atas, lalu pilih '📲 Tampilkan QR Code Katalog'." }
  ];
  function waktuChat() { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
  function buatBalasanOtomatis(teks) {
    const t = String(teks || "").toLowerCase();
    if (t.includes("diskon") || t.includes("promo")) return "Halo Kak! Diskon 20% otomatis aktif saat membeli minimal 10 pcs pada 1 varian rasa yang sama ya. Silakan balas di bawah jika masih ada pertanyaan 😊";
    if (t.includes("ongkir") || t.includes("kirim") || t.includes("alamat")) return "Halo Kak! Pengiriman dari Kaligending, Karangsambung, Kebumen. Rincian ongkir terbaik akan kami infokan setelah checkout ya!";
    if (t.includes("pesan") || t.includes("beli") || t.includes("cara")) return "Halo Kak! Caranya mudah: tekan '+ Keranjang' pada varian pilihan, buka ikon 🛒 di pojok kanan atas, isi nama, alamat, dan tanggal dibutuhkan, lalu tekan 'Beli via WhatsApp'.";
    return "Halo Kak! Terima kasih sudah menghubungi Keripik Crea'z. Pesan kakak sudah masuk ke sistem Owner kami. Tunggu balasan langsung dari kami di obrolan ini ya 🙏";
  }
  async function bukaDetailTiket(ticketId) {
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    wrap.innerHTML = `<div class="ch-box" style="text-align:center;padding:28px;">⏳ Membuka ruang obrolan...</div>`;
    let tiket = null;
    try { const res = await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json?t=${Date.now()}`, { cache: "no-store" }); tiket = await res.json(); } catch (e) {}
    if (!tiket || !tiket.messages) { bukaPusatBantuan(); return; }
    const msgs = Array.isArray(tiket.messages) ? tiket.messages : Object.values(tiket.messages), closed = tiket.status === "resolved";
    const listHTML = msgs.map(m => m.sender === "store"
      ? `<div style="display:flex;align-items:flex-end;gap:8px;margin-bottom:12px;"><img src="logo.jpg" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1.5px solid #5a2d0c;flex-shrink:0;"><div style="max-width:80%;background:#fff;border:1.5px solid #5a2d0c;border-radius:16px 16px 16px 4px;padding:9px 12px;box-shadow:0 2px 0 rgba(90,45,12,.12);"><div style="font-weight:900;font-size:11px;color:#b45309;margin-bottom:2px;">🍪 Keripik Crea'z</div><div style="font-size:12.5px;line-height:1.45;color:#2d1606;white-space:pre-line;">${m.text}</div><div style="font-size:9.5px;color:#8c5228;text-align:right;margin-top:4px;">${m.time || ""}</div></div></div>`
      : `<div style="display:flex;justify-content:flex-end;margin-bottom:12px;"><div style="max-width:80%;background:#f4be2c;border:1.5px solid #5a2d0c;border-radius:16px 16px 4px 16px;padding:9px 12px;box-shadow:0 2px 0 rgba(90,45,12,.15);"><div style="font-size:12.5px;line-height:1.45;color:#2d1606;font-weight:600;white-space:pre-line;">${m.text}</div><div style="font-size:9.5px;color:#5a2d0c;text-align:right;margin-top:4px;">${m.time || ""} ✓✓</div></div></div>`).join("");
    const penutupHTML = closed
      ? `<div style="background:#f0fdf4;border:1.5px solid #16a34a;border-radius:14px;padding:10px;text-align:center;font-size:12px;color:#166534;margin-top:8px;">✅ <b>Masalah terpecahkan</b> — Sesi obrolan telah berakhir.</div>`
      : `<div style="display:flex;align-items:center;gap:6px;padding-top:8px;border-top:2px dashed #5a2d0c;margin-top:8px;"><input type="text" id="ch-reply-input" placeholder="Ketik pesan obrolan..." style="flex:1;padding:10px 12px;border:2px solid #5a2d0c;border-radius:99px;font-size:12.5px;background:#fff;color:#2d1606;font-family:inherit;"><button id="ch-send-reply" style="width:40px;height:40px;border-radius:50%;background:#16a34a;color:#fff;border:2px solid #5a2d0c;font-size:15px;font-weight:900;cursor:pointer;flex-shrink:0;">➤</button><button id="ch-mark-done" style="height:40px;padding:0 10px;border-radius:99px;background:#5a2d0c;color:#fef7dc;border:2px solid #5a2d0c;font-size:11px;font-weight:900;cursor:pointer;flex-shrink:0;">Selesai</button></div>`;
    wrap.innerHTML = `<div class="ch-box" style="display:flex;flex-direction:column;padding:14px;"><div class="ch-top" style="margin-bottom:8px;"><button class="ch-back" id="ch-back-home">←</button><div style="display:flex;align-items:center;gap:8px;"><img src="logo.jpg" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #5a2d0c;object-fit:cover;"><div><div style="font-weight:900;font-size:13.5px;line-height:1.1;">Obrolan Crea'z</div><div style="font-size:10px;color:#15803d;font-weight:800;">● Online • Dibalas Otomatis & Owner</div></div></div><button class="ch-close" id="ch-x">✕</button></div><div id="ch-chat-scroll" style="background:#f5ebd1;border:1.5px solid #e0cfa8;border-radius:14px;padding:10px;max-height:52vh;overflow-y:auto;">${listHTML}</div>${penutupHTML}</div>`;
    const sc = document.getElementById("ch-chat-scroll"); if (sc) sc.scrollTop = sc.scrollHeight;
    document.getElementById("ch-x").onclick = () => wrap.remove(); document.getElementById("ch-back-home").onclick = bukaPusatBantuan;
    if (!closed) {
      const kirim = async () => { const val = document.getElementById("ch-reply-input").value.trim(); if (!val) return; const baru = msgs.concat([{ sender: "user", text: val, time: waktuChat() }]).slice(-MAX_MSGS); await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: baru, updatedAt: Date.now() }) }); bukaDetailTiket(ticketId); };
      document.getElementById("ch-send-reply").onclick = kirim; document.getElementById("ch-reply-input").onkeydown = e => { if (e.key === "Enter") kirim(); };
      document.getElementById("ch-mark-done").onclick = async () => { await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved", resolvedAt: waktuChat(), updatedAt: Date.now() }) }); bukaDetailTiket(ticketId); };
    }
  }
  function bukaFormLapor() {
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    wrap.innerHTML = `<div class="ch-box" style="display:flex;flex-direction:column;padding:14px;">
      <div class="ch-top" style="margin-bottom:8px;">
        <button class="ch-back" id="ch-back-faq">←</button>
        <div style="display:flex;align-items:center;gap:8px;"><img src="logo.jpg" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #5a2d0c;object-fit:cover;"><div><div style="font-weight:900;font-size:13.5px;line-height:1.1;">Obrolan Crea'z</div><div style="font-size:10px;color:#15803d;font-weight:800;">● Online • Siap Membantu</div></div></div>
        <button class="ch-close" id="ch-x">✕</button>
      </div>
      <div style="background:#f5ebd1;border:1.5px solid #e0cfa8;border-radius:14px;padding:12px;min-height:220px;max-height:52vh;overflow-y:auto;">
        <div style="display:flex;align-items:flex-end;gap:8px;">
          <img src="logo.jpg" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1.5px solid #5a2d0c;flex-shrink:0;">
          <div style="max-width:82%;background:#fff;border:1.5px solid #5a2d0c;border-radius:16px 16px 16px 4px;padding:9px 12px;box-shadow:0 2px 0 rgba(90,45,12,.12);">
            <div style="font-weight:900;font-size:11px;color:#b45309;margin-bottom:2px;">🍪 Keripik Crea'z</div>
            <div style="font-size:12.5px;line-height:1.45;color:#2d1606;">Halo Kak! 👋 Ada kendala atau pertanyaan soal pesanan, diskon, maupun varian Keripik Crea'z? Langsung tulis pesanmu di bawah ya!</div>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;padding-top:8px;border-top:2px dashed #5a2d0c;margin-top:8px;">
        <input type="text" id="ch-problem-text" placeholder="Ketik pesan ke Keripik Crea'z..." style="flex:1;padding:10px 14px;border:2px solid #5a2d0c;border-radius:99px;font-size:12.5px;background:#fff;color:#2d1606;font-family:inherit;">
        <button id="ch-submit-problem" style="width:42px;height:42px;border-radius:50%;background:#16a34a;color:#fff;border:2px solid #5a2d0c;font-size:16px;font-weight:900;cursor:pointer;flex-shrink:0;">➤</button>
      </div>
    </div>`;
    document.getElementById("ch-x").onclick = () => wrap.remove();
    document.getElementById("ch-back-faq").onclick = bukaPusatBantuan;
    const kirimAwal = async () => {
      const inp = document.getElementById("ch-problem-text"), teks = inp.value.trim(); if (!teks) return;
      const btn = document.getElementById("ch-submit-problem"); btn.disabled = true; inp.disabled = true;
      const ticketId = "tk_" + Date.now() + "_" + Math.floor(Math.random() * 999), nowStr = waktuChat();
      const tiketBaru = { id: ticketId, status: "open", createdAt: nowStr, updatedAt: Date.now(), messages: [{ sender: "user", text: teks, time: nowStr }, { sender: "store", label: "Keripik Crea'z", text: buatBalasanOtomatis(teks), time: nowStr }] };
      await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tiketBaru) });
      saveMyId(ticketId); pangkasTiketLama(); bukaDetailTiket(ticketId);
    };
    document.getElementById("ch-submit-problem").onclick = kirimAwal;
    document.getElementById("ch-problem-text").onkeydown = e => { if (e.key === "Enter") kirimAwal(); };
  }
  function bukaPusatBantuan() {
    injectStyle();
    const bModal = document.getElementById("brand-modal"); if (bModal) bModal.classList.remove("active");
    const ov = document.getElementById("overlay"); if (ov) ov.classList.remove("active");
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    const myIds = getMyIds(), tombolRiwayat = myIds.length > 0 ? `<button id="ch-open-last" class="ch-btn dark" style="margin-bottom:8px;">💬 Lanjutkan Obrolan Saya (${myIds.length})</button>` : "";
    wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><div style="display:flex;align-items:center;gap:8px;"><img src="logo.jpg" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #5a2d0c;object-fit:cover;"><span style="font-weight:900;font-size:15.5px;">Pusat Bantuan Crea'z</span></div><button class="ch-close" id="ch-x">✕</button></div><input type="text" id="ch-search-faq" placeholder="🔍 Cari jawaban atau petunjuk..." style="width:100%;padding:9px 12px;border:2px solid #5a2d0c;border-radius:99px;font-size:12.5px;box-sizing:border-box;margin-bottom:12px;font-family:inherit;"><div style="font-weight:900;font-size:12.5px;margin-bottom:8px;color:#8c5228;">📖 Petunjuk Penggunaan & FAQ</div><div id="ch-faq-list"></div><div style="border-top:2px dashed #5a2d0c;margin-top:12px;padding-top:12px;text-align:center;"><div style="font-size:11.5px;color:#8c5228;font-weight:700;margin-bottom:8px;">Butuh bantuan langsung dari kami?</div>${tombolRiwayat}<button id="ch-go-report" class="ch-btn">💬 Mulai Obrolan / Lapor Kendala</button></div></div>`;
    const renderFaq = (filter = "") => { const q = filter.trim().toLowerCase(), listEl = document.getElementById("ch-faq-list"), cocok = FAQ_LIST.filter(item => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)); listEl.innerHTML = cocok.length === 0 ? `<div style="font-size:12px;text-align:center;padding:10px;color:#8c5228;">Tidak ditemukan. Tekan tombol di bawah untuk langsung mengobrol!</div>` : cocok.map(item => `<div class="ch-faq-item"><button type="button" class="ch-faq-q"><span>${item.q}</span><span>›</span></button><div class="ch-faq-a">${item.a}</div></div>`).join(""); listEl.querySelectorAll(".ch-faq-q").forEach(btn => { btn.onclick = () => btn.parentElement.classList.toggle("open"); }); };
    renderFaq(); document.getElementById("ch-search-faq").oninput = e => renderFaq(e.target.value); document.getElementById("ch-x").onclick = () => wrap.remove(); document.getElementById("ch-go-report").onclick = bukaFormLapor;
    if (myIds.length > 0) document.getElementById("ch-open-last").onclick = () => bukaDetailTiket(myIds[0]);
  }
  return { bukaPusatBantuan, bukaDetailTiket };
})();
