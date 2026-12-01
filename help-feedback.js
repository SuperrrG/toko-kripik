window.CREAZ_HELP = (function () {
  const FB_URL = "https://" + "creaz-visitor-default-rtdb.asia-southeast1.firebasedatabase.app";
  const LS_MY_TICKETS = "creaz_my_feedback_ids_v1";
  const MAX_TICKETS = 50;
  const MAX_MSGS = 30;
  const FAQ_LIST = [
    { q: "Bagaimana cara memesan Keripik Crea'z lewat website?", a: "Pilih varian rasa di katalog, tekan '+ Keranjang', lalu buka ikon keranjang 🛒 di pojok kanan atas. Isi Nama, Alamat lengkap, dan Tanggal dibutuhkan, lalu tekan 'Beli via WhatsApp'." },
    { q: "Bagaimana syarat mendapatkan Diskon 20%?", a: "Diskon 20% otomatis aktif jika Anda membeli minimal 10 bungkus pada 1 varian produk yang sama (tidak berlaku untuk pembelian campur antar varian)." },
    { q: "Dari mana pengiriman dilakukan & jam layanan admin?", a: "Produk dikirim dari Desa Kaligending, Kec. Karangsambung, Kab. Kebumen. Layanan pesanan buka setiap hari pukul 08.00 – 21.00 WIB." },
    { q: "Bagaimana cara membagikan katalog ke teman atau keluarga?", a: "Ketuk logo profil 'Keripik Crea'z' di pojok kiri atas, lalu pilih '📲 Tampilkan QR Code Katalog' untuk scan langsung atau mengunduh gambar QR-nya." },
    { q: "Bagaimana jika varian keripik yang saya inginkan statusnya Habis?", a: "Anda bisa menanyakan jadwal produksi berikutnya langsung melalui tombol 'Laporkan Masalah Saya' di bawah ini." }
  ];
  function waktuChat() {
    const d = new Date(), p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function buatBalasanOtomatis(teks) {
    const t = String(teks || "").toLowerCase();
    if (t.includes("diskon") || t.includes("promo")) return "Halo Kak! Diskon 20% otomatis aktif saat kakak membeli minimal 10 pcs pada 1 varian rasa yang sama ya. Jika masih ada pertanyaan, silakan tulis di bawah, Owner Crea'z akan segera membalas 😊";
    if (t.includes("ongkir") || t.includes("kirim") || t.includes("alamat")) return "Halo Kak! Pengiriman kami dari Kaligending, Karangsambung, Kebumen. Setelah checkout, rincian ongkir terbaik ke alamat tujuan akan kami infokan. Owner kami juga siap bantu cek di chat ini ya!";
    if (t.includes("habis") || t.includes("stok") || t.includes("rasa")) return "Halo Kak! Terima kasih sudah menanyakan stok varian Keripik Crea'z. Pesan kakak sudah diteruskan ke Owner Crea'z untuk pengecekan jadwal produksi terbaru ya 🙏";
    return "Halo Kak! Terima kasih telah menghubungi Pusat Bantuan Keripik Crea'z. Laporan/pertanyaan kakak sudah diterima dan diteruskan ke Owner Crea'z. Mohon tunggu balasan langsung dari kami di ruang chat ini ya 🙏";
  }
  function getMyIds() { try { return JSON.parse(localStorage.getItem(LS_MY_TICKETS) || "[]"); } catch (e) { return []; } }
  function saveMyId(id) {
    const arr = getMyIds().filter(x => x !== id); arr.unshift(id);
    try { localStorage.setItem(LS_MY_TICKETS, JSON.stringify(arr.slice(0, 15))); } catch (e) {}
  }
  function injectStyle() {
    if (document.getElementById("creaz-help-style")) return;
    const st = document.createElement("style"); st.id = "creaz-help-style";
    st.textContent = `.ch-overlay{position:fixed;inset:0;background:rgba(45,22,6,.72);backdrop-filter:blur(4px);z-index:99995;display:flex;align-items:center;justify-content:center;padding:14px}.ch-box{width:100%;max-width:420px;max-height:88vh;overflow-y:auto;background:#fef7dc;border:3px solid #5a2d0c;border-radius:22px;box-shadow:0 10px 0 #5a2d0c;padding:18px;color:#5a2d0c;box-sizing:border-box;text-align:left}.ch-top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px dashed #5a2d0c;padding-bottom:10px;margin-bottom:12px}.ch-back,.ch-close{background:#fff;color:#5a2d0c;border:2px solid #5a2d0c;border-radius:50%;width:32px;height:32px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.ch-close{background:#fee2e2;color:#b91c1c}.ch-faq-item{background:#fff;border:1.5px solid #5a2d0c;border-radius:12px;margin-bottom:8px;overflow:hidden}.ch-faq-q{width:100%;background:none;border:none;padding:11px 12px;text-align:left;font-weight:800;font-size:12.5px;color:#5a2d0c;display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;font-family:inherit}.ch-faq-a{display:none;padding:8px 12px 11px;font-size:12px;color:#7c4722;line-height:1.5;border-top:1px dashed #e6dec8}.ch-faq-item.open .ch-faq-a{display:block}.ch-btn{width:100%;background:#f4be2c;color:#5a2d0c;border:2px solid #5a2d0c;border-radius:14px;padding:11px 14px;font-weight:900;font-size:13px;box-shadow:0 3px 0 #5a2d0c;cursor:pointer;font-family:inherit}.ch-btn.dark{background:#5a2d0c;color:#fef7dc}.ch-msg-card{background:#fff;border:1.5px solid #5a2d0c;border-radius:14px;padding:11px 12px;margin-bottom:10px}.ch-msg-head{display:flex;align-items:center;gap:9px;margin-bottom:7px}.ch-avatar{width:32px;height:32px;border-radius:50%;object-fit:cover;border:1.5px solid #5a2d0c;flex-shrink:0;background:#f4be2c;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px}`;
    document.head.appendChild(st);
  }
  async function pangkasTiketLama() {
    try {
      const res = await fetch(`${FB_URL}/feedback_tickets.json?t=${Date.now()}`, { cache: "no-store" });
      const obj = await res.json(); if (!obj || typeof obj !== "object") return;
      const keys = Object.keys(obj);
      if (keys.length > MAX_TICKETS) {
        const urut = keys.sort((a, b) => (obj[a].updatedAt || 0) - (obj[b].updatedAt || 0));
        for (const k of urut.slice(0, keys.length - MAX_TICKETS)) await fetch(`${FB_URL}/feedback_tickets/${k}.json`, { method: "DELETE" });
      }
    } catch (e) {}
  }
  async function bukaDetailTiket(ticketId) {
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    wrap.innerHTML = `<div class="ch-box" style="text-align:center;padding:28px;">⏳ Memuat Detail Umpan Balik...</div>`;
    let tiket = null;
    try { const res = await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json?t=${Date.now()}`, { cache: "no-store" }); tiket = await res.json(); } catch (e) {}
    if (!tiket || !tiket.messages) {
      wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><b>Detail Umpan Balik</b><button class="ch-close" id="ch-x">✕</button></div><p style="font-size:12.5px;">Riwayat tiket tidak ditemukan.</p><button class="ch-btn" id="ch-to-home">Kembali ke Pusat Bantuan</button></div>`;
      document.getElementById("ch-x").onclick = () => wrap.remove(); document.getElementById("ch-to-home").onclick = bukaPusatBantuan; return;
    }
    const msgs = Array.isArray(tiket.messages) ? tiket.messages : Object.values(tiket.messages);
    const closed = tiket.status === "resolved";
    const listHTML = msgs.map(m => {
      const isStore = m.sender === "store";
      const av = isStore ? `<img src="logo.jpg" class="ch-avatar" alt="Crea'z">` : `<div class="ch-avatar">👤</div>`;
      return `<div class="ch-msg-card" style="${isStore ? 'background:#fffdf7;' : ''}"><div class="ch-msg-head">${av}<div><div style="font-weight:900;font-size:12.5px;color:#5a2d0c;">${isStore ? (m.label || "Umpan Balik Crea'z") : "Pengunjung"}</div><div style="font-size:10.5px;color:#8c5228;">${m.time || ""}</div></div></div><div style="font-size:12.5px;line-height:1.5;color:#2d1606;white-space:pre-line;">${m.text}</div></div>`;
    }).join("");
    const penutupHTML = closed
      ? `<div class="ch-msg-card" style="background:#f0fdf4;border-color:#16a34a;"><div class="ch-msg-head"><img src="logo.jpg" class="ch-avatar" alt="Crea'z"><div><div style="font-weight:900;font-size:12.5px;color:#15803d;">Masalah terpecahkan</div><div style="font-size:10.5px;color:#8c5228;">${tiket.resolvedAt || waktuChat()}</div></div></div><div style="font-size:12px;color:#166534;">Sesi ini telah berakhir. Hubungi kami kapan saja jika kamu butuh bantuan.</div></div>`
      : `<div style="margin-top:10px;"><textarea id="ch-reply-input" rows="2" placeholder="Tulis balasan lanjutan jika masih butuh bantuan..." style="width:100%;padding:9px;border:2px solid #5a2d0c;border-radius:12px;font-size:12.5px;box-sizing:border-box;font-family:inherit;margin-bottom:8px;"></textarea><div style="display:flex;gap:8px;"><button id="ch-send-reply" class="ch-btn" style="flex:2;">📩 Kirim Balasan</button><button id="ch-mark-done" class="ch-btn dark" style="flex:1;font-size:11.5px;">✅ Selesai</button></div></div>`;
    wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><button class="ch-back" id="ch-back-home">←</button><div style="font-weight:900;font-size:15px;">Detail Umpan Balik</div><button class="ch-close" id="ch-x">✕</button></div><div>${listHTML}</div>${penutupHTML}</div>`;
    document.getElementById("ch-x").onclick = () => wrap.remove(); document.getElementById("ch-back-home").onclick = bukaPusatBantuan;
    if (!closed) {
      document.getElementById("ch-send-reply").onclick = async () => {
        const val = document.getElementById("ch-reply-input").value.trim(); if (!val) return;
        const baru = msgs.concat([{ sender: "user", text: val, time: waktuChat() }]).slice(-MAX_MSGS);
        await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: baru, updatedAt: Date.now() }) });
        bukaDetailTiket(ticketId);
      };
      document.getElementById("ch-mark-done").onclick = async () => {
        await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved", resolvedAt: waktuChat(), updatedAt: Date.now() }) });
        bukaDetailTiket(ticketId);
      };
    }
  }
  function bukaFormLapor() {
    injectStyle();
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><button class="ch-back" id="ch-back-faq">←</button><div style="font-weight:900;font-size:15px;">📢 Laporkan Masalah Saya</div><button class="ch-close" id="ch-x">✕</button></div><p style="font-size:12px;color:#8c5228;margin:0 0 10px;line-height:1.45;">Tuliskan kendala atau pertanyaanmu di bawah ini (tidak perlu isi nama). Tim Crea'z akan langsung merespons di ruang chat ini:</p><textarea id="ch-problem-text" rows="4" placeholder="Contoh: Kak, kalau pesan 12 bungkus talas balado apakah otomatis diskon?" style="width:100%;padding:10px;border:2px solid #5a2d0c;border-radius:12px;font-size:13px;box-sizing:border-box;font-family:inherit;margin-bottom:12px;"></textarea><button id="ch-submit-problem" class="ch-btn">🚀 Kirim Laporan Sekarang</button></div>`;
    document.getElementById("ch-x").onclick = () => wrap.remove(); document.getElementById("ch-back-faq").onclick = bukaPusatBantuan;
    document.getElementById("ch-submit-problem").onclick = async () => {
      const teks = document.getElementById("ch-problem-text").value.trim(); if (!teks) return;
      const btn = document.getElementById("ch-submit-problem"); btn.disabled = true; btn.innerText = "⏳ Mengirim laporan...";
      const ticketId = "tk_" + Date.now() + "_" + Math.floor(Math.random() * 999); const nowStr = waktuChat();
      const tiketBaru = { id: ticketId, status: "open", createdAt: nowStr, updatedAt: Date.now(), messages: [{ sender: "user", text: teks, time: nowStr }, { sender: "store", label: "Umpan Balik Crea'z", text: buatBalasanOtomatis(teks), time: nowStr }] };
      await fetch(`${FB_URL}/feedback_tickets/${ticketId}.json`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tiketBaru) });
      saveMyId(ticketId); pangkasTiketLama(); bukaDetailTiket(ticketId);
    };
  }
  function bukaPusatBantuan() {
    injectStyle();
    const bModal = document.getElementById("brand-modal"); if (bModal) bModal.classList.remove("active");
    const ov = document.getElementById("overlay"); if (ov) ov.classList.remove("active");
    let wrap = document.getElementById("creaz-help-modal");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "creaz-help-modal"; wrap.className = "ch-overlay"; document.body.appendChild(wrap); }
    const myIds = getMyIds();
    const tombolRiwayat = myIds.length > 0 ? `<button id="ch-open-last" class="ch-btn dark" style="margin-bottom:8px;">💬 Lihat Chat & Balasan Saya (${myIds.length})</button>` : "";
    wrap.innerHTML = `<div class="ch-box"><div class="ch-top"><div style="font-weight:900;font-size:16px;">❓ Pusat Bantuan Crea'z</div><button class="ch-close" id="ch-x">✕</button></div><input type="text" id="ch-search-faq" placeholder="🔍 Cari jawaban atau petunjuk..." style="width:100%;padding:9px 12px;border:2px solid #5a2d0c;border-radius:99px;font-size:12.5px;box-sizing:border-box;margin-bottom:12px;font-family:inherit;"><div style="font-weight:900;font-size:12.5px;margin-bottom:8px;color:#8c5228;">📖 Petunjuk Penggunaan & FAQ</div><div id="ch-faq-list"></div><div style="border-top:2px dashed #5a2d0c;margin-top:12px;padding-top:12px;text-align:center;"><div style="font-size:11.5px;color:#8c5228;font-weight:700;margin-bottom:8px;">Masih tidak bisa menyelesaikan masalah Anda?</div>${tombolRiwayat}<button id="ch-go-report" class="ch-btn">📢 Laporkan masalah saya</button></div></div>`;
    const renderFaq = (filter = "") => {
      const q = filter.trim().toLowerCase(), listEl = document.getElementById("ch-faq-list");
      const cocok = FAQ_LIST.filter(item => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q));
      listEl.innerHTML = cocok.length === 0 ? `<div style="font-size:12px;text-align:center;padding:10px;color:#8c5228;">Pertanyaan tidak ditemukan. Tekan <b>Laporkan masalah saya</b> di bawah untuk chat langsung!</div>` : cocok.map(item => `<div class="ch-faq-item"><button type="button" class="ch-faq-q"><span>${item.q}</span><span>›</span></button><div class="ch-faq-a">${item.a}</div></div>`).join("");
      listEl.querySelectorAll(".ch-faq-q").forEach(btn => { btn.onclick = () => btn.parentElement.classList.toggle("open"); });
    };
    renderFaq();
    document.getElementById("ch-search-faq").oninput = e => renderFaq(e.target.value);
    document.getElementById("ch-x").onclick = () => wrap.remove();
    document.getElementById("ch-go-report").onclick = bukaFormLapor;
    if (myIds.length > 0) document.getElementById("ch-open-last").onclick = () => bukaDetailTiket(myIds);
  }
  return { bukaPusatBantuan, bukaDetailTiket };
})();
