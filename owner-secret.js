(function () {
  const OWNER_KEY = "creazowner";
  const OWNER_PIN = "998877";
  const LS_LOG_KEY = "creaz_owner_visitors_v1";
  const LS_FB_KEY = "creaz_owner_firebase_url";
  const DEFAULT_FB_URL = "https://creaz-visitor-default-rtdb.asia-southeast1.firebasedatabase.app";

  function getFirebaseUrl() {
    const saved = (localStorage.getItem(LS_FB_KEY) || DEFAULT_FB_URL).trim();
    return saved.replace(/\/+$/, "");
  }

  function formatWaktuID(dateObj) {
    const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const h = hari[dateObj.getDay()];
    const tgl = dateObj.getDate();
    const bln = bulan[dateObj.getMonth()];
    const thn = dateObj.getFullYear();
    const jam = String(dateObj.getHours()).padStart(2, "0");
    const mnt = String(dateObj.getMinutes()).padStart(2, "0");
    return `${h}, ${tgl} ${bln} ${thn} • ${jam}:${mnt} WIB`;
  }

  function deteksiPerangkat() {
    const ua = navigator.userAgent || "";
    let os = "Perangkat Lain";
    const mAnd = ua.match(/Android\s([0-9.]+)/i);
    if (mAnd) os = `Android ${mAnd[1]}`;
    else if (/iPhone|iPad|iPod/i.test(ua)) os = "iPhone / iOS";
    else if (/Windows/i.test(ua)) os = "Windows PC";
    else if (/Mac/i.test(ua)) os = "MacBook / macOS";

    let browser = "Browser Web";
    if (/Instagram/i.test(ua)) browser = "Instagram App";
    else if (/musical_ly|TikTok|Bytedance/i.test(ua)) browser = "TikTok App";
    else if (/FBAN|FBAV/i.test(ua)) browser = "Facebook App";
    else if (/Edg/i.test(ua)) browser = "Edge";
    else if (/Chrome/i.test(ua)) browser = "Chrome";
    else if (/Safari/i.test(ua)) browser = "Safari";

    const layar = `${window.screen.width}x${window.screen.height}`;
    return `${os} • ${browser} (${layar})`;
  }

  function deteksiSumber() {
    const ref = (document.referrer || "").toLowerCase();
    if (!ref) return "Buka Link Langsung / WA";
    if (ref.includes("wa.me") || ref.includes("whatsapp")) return "WhatsApp";
    if (ref.includes("instagram")) return "Instagram";
    if (ref.includes("tiktok")) return "TikTok";
    if (ref.includes("facebook") || ref.includes("fb.")) return "Facebook";
    if (ref.includes("google")) return "Pencarian Google";
    return ref.replace(/^https?:\/\//, "").split("/")[0];
  }

  async function rekamKunjungan() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("owner") === OWNER_KEY) return;
    if (sessionStorage.getItem("creaz_visit_recorded")) return;
    sessionStorage.setItem("creaz_visit_recorded", "1");

    const now = new Date();
    const tanggalKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    let baterai = "-";
    try {
      if (navigator.getBattery) {
        const bat = await navigator.getBattery();
        baterai = `${Math.round(bat.level * 100)}%${bat.charging ? " ⚡" : ""}`;
      }
    } catch (e) {}

    let jaringan = "-";
    try {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn && conn.effectiveType) jaringan = conn.effectiveType.toUpperCase();
    } catch (e) {}

    let lokasi = "Indonesia";
    let provider = "-";
    try {
      const res = await fetch("https://ipwho.is");
      const geo = await res.json();
      if (geo && geo.success) {
        lokasi = [geo.city, geo.region].filter(Boolean).join(", ") || geo.country || "Indonesia";
        provider = (geo.connection && geo.connection.isp) ? geo.connection.isp : "-";
      }
    } catch (e) {}

    let zona = "WIB";
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz.includes("Makassar") || tz.includes("Pontianak") || tz.includes("Bali")) zona = "WITA";
      else if (tz.includes("Jayapura")) zona = "WIT";
      else if (tz) zona = `WIB (${tz})`;
    } catch (e) {}

    const record = {
      id: Date.now(), tanggalKey, waktu: formatWaktuID(now), zona,
      perangkat: deteksiPerangkat(), sumber: deteksiSumber(),
      lokasi, provider, baterai, jaringan
    };

    try {
      const list = JSON.parse(localStorage.getItem(LS_LOG_KEY) || "[]");
      list.unshift(record);
      localStorage.setItem(LS_LOG_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (e) {}

    const fbUrl = getFirebaseUrl();
    if (fbUrl) {
      try {
        await fetch(`${fbUrl}/visitors.json`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record)
        });
        const metaRes = await fetch(`${fbUrl}/visitors_meta.json`);
        const meta = (await metaRes.json()) || {};
        const vRes = await fetch(`${fbUrl}/visitors.json`);
        const vObj = (await vRes.json()) || {};
        const keys = Object.keys(vObj);
        const totalBaru = Math.max(Number(meta.total) || 0, keys.length - 1) + 1;
        await fetch(`${fbUrl}/visitors_meta.json`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ total: totalBaru })
        });
        if (keys.length > 100) {
          const urut = keys.sort((a, b) => (vObj[a].id || 0) - (vObj[b].id || 0));
          const hapusKeys = urut.slice(0, keys.length - 100);
          for (const k of hapusKeys) {
            await fetch(`${fbUrl}/visitors/${k}.json`, { method: "DELETE" });
          }
        }
      } catch (e) {}
    }
  }

  function jalankanDenganLoading(pesan, durasi, cb) {
    if (typeof window.tampilLoadingAksi === "function") window.tampilLoadingAksi(pesan, durasi, cb);
    else setTimeout(cb, 300);
  }

  function pesanAlert(teks, judul, ikon) {
    if (typeof window.creazAlert === "function") window.creazAlert(teks, judul, ikon);
    else alert(`${judul}\n${teks}`);
  }

  async function ambilSemuaDataKunjungan() {
    const lokal = JSON.parse(localStorage.getItem(LS_LOG_KEY) || "[]");
    const fbUrl = getFirebaseUrl();
    if (!fbUrl) return { list: lokal, total: lokal.length, totalTerjual: 15 };
    try {
      const [resV, resM, resP] = await Promise.all([
        fetch(`${fbUrl}/visitors.json?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`${fbUrl}/visitors_meta.json?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`${fbUrl}/public_stats/products.json?t=${Date.now()}`, { cache: "no-store" })
      ]);
      const obj = await resV.json();
      const meta = (await resM.json()) || {};
      const prodObj = (await resP.json()) || {};
      const list = (obj && typeof obj === "object")
        ? Object.values(obj).sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 100)
        : lokal;
      const total = Math.max(Number(meta.total) || 0, list.length);
      let extraTerjual = 0;
      if (prodObj && typeof prodObj === "object") {
        Object.values(prodObj).forEach(item => { extraTerjual += Number(item && item.sold_extra) || 0; });
      }
      return { list, total, totalTerjual: 15 + extraTerjual };
    } catch (e) { return { list: lokal, total: lokal.length, totalTerjual: 15 }; }
  }

  function buatStyleOwner() {
    if (document.getElementById("owner-secret-style")) return;
    const st = document.createElement("style");
    st.id = "owner-secret-style";
    st.textContent = `
      .owner-overlay { position: fixed; inset: 0; background: rgba(45, 22, 6, 0.72); backdrop-filter: blur(4px); z-index: 99998; display: flex; align-items: center; justify-content: center; padding: 16px; }
      .owner-box { width: 100%; max-width: 430px; max-height: 88vh; overflow-y: auto; background: #fef7dc; border: 3px solid #5a2d0c; border-radius: 22px; box-shadow: 0 10px 0 #5a2d0c; padding: 20px; color: #5a2d0c; font-family: inherit; box-sizing: border-box; }
      .owner-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed #5a2d0c; padding-bottom: 12px; margin-bottom: 14px; }
      .owner-close { background: #fee2e2; color: #b91c1c; border: 2px solid #5a2d0c; border-radius: 50%; width: 34px; height: 34px; font-weight: 900; cursor: pointer; }
      .owner-stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
      .owner-stat-card { background: #fff; border: 2px solid #5a2d0c; border-radius: 14px; padding: 10px 6px; text-align: center; box-shadow: 0 3px 0 #5a2d0c; }
      .owner-stat-card b { display: block; font-size: 20px; color: #b45309; margin-top: 2px; }
      .owner-visitor-card { background: #fff; border: 1.5px solid #5a2d0c; border-radius: 12px; padding: 10px 12px; margin-bottom: 9px; font-size: 12px; line-height: 1.45; }
      .owner-btn { background: #f4be2c; color: #5a2d0c; border: 2px solid #5a2d0c; border-radius: 12px; padding: 9px 12px; font-weight: 900; font-size: 12.5px; box-shadow: 0 3px 0 #5a2d0c; cursor: pointer; }
      .owner-btn.danger { background: #fee2e2; color: #b91c1c; }
    `;
    document.head.appendChild(st);
  }

  async function bukaDashboardOwner() {
    buatStyleOwner();
    const lama = document.getElementById("owner-secret-modal");
    if (lama) lama.remove();

    const wrap = document.createElement("div");
    wrap.id = "owner-secret-modal";
    wrap.className = "owner-overlay";
    wrap.innerHTML = `
      <div class="owner-box">
        <div class="owner-header">
          <div>
            <span style="background:#f4be2c;border:1.5px solid #5a2d0c;border-radius:99px;padding:2px 9px;font-size:10.5px;font-weight:900;">👑 RUANG KHUSUS OWNER</span>
            <h3 style="margin:6px 0 2px;font-size:17px;">Statistik Pengunjung Crea'z</h3>
            <div style="font-size:10.5px;font-weight:800;color:#8c5228;">Created by SuperG &bull; Designed by M.A.Y</div>
          </div>
          <button id="owner-close-dash" class="owner-close">✕</button>
        </div>
        <div id="owner-dash-body" style="text-align:center;padding:20px 0;font-weight:800;">⏳ Memuat data pengunjung...</div>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById("owner-close-dash").onclick = () => {
      jalankanDenganLoading("👋 Menutup Ruang Khusus Owner...", 1000, () => {
        wrap.remove();
        window.history.replaceState({}, "", window.location.pathname);
      });
    };

    if (window.CREAZ_CALL) window.CREAZ_CALL.pantauPanggilanMasukOwner();
    const { list: data, total: totalSemua, totalTerjual } = await ambilSemuaDataKunjungan();
    const now = new Date();
    const hariIniKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const jmlHariIni = data.filter(d => d.tanggalKey === hariIniKey).length;
    const fbAktif = Boolean(getFirebaseUrl());

    const daftarHTML = data.length === 0
      ? `<div style="background:#fff;border:1.5px dashed #5a2d0c;border-radius:12px;padding:16px;text-align:center;font-size:12.5px;">Belum ada riwayat pengunjung tercatat.</div>`
      : data.slice(0, 40).map((v, i) => `
        <div class="owner-visitor-card">
          <div style="display:flex;justify-content:space-between;font-weight:900;color:#5a2d0c;margin-bottom:3px;">
            <span>#${Math.max(1, totalSemua - i)} • ${v.lokasi || "Indonesia"}</span>
            <span style="font-size:11px;color:#8c5228;">${v.waktu || "-"}</span>
          </div>
          <div>📱 <b>HP:</b> ${v.perangkat || "-"}</div>
          <div>🕒 <b>Zona Waktu:</b> ${v.zona || "WIB"} • 📡 <b>Operator:</b> ${v.provider || "-"}</div>
          <div>🔗 <b>Sumber:</b> ${v.sumber || "-"}</div>
          <div>🔋 <b>Baterai:</b> ${v.baterai || "-"} • 📶 <b>Sinyal:</b> ${v.jaringan || "-"}</div>
        </div>
      `).join("");

    document.getElementById("owner-dash-body").innerHTML = `
      <div class="owner-stat-grid">
        <div class="owner-stat-card"><span style="font-size:11px;font-weight:800;">👁️ Pengunjung</span><b>${totalSemua}</b></div>
        <div class="owner-stat-card"><span style="font-size:11px;font-weight:800;">📅 Hari Ini</span><b>${jmlHariIni}</b></div>
        <div class="owner-stat-card"><span style="font-size:11px;font-weight:800;">🛍️ Terjual</span><b style="color:#15803d;">${totalTerjual}</b></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <button id="owner-refresh-btn" class="owner-btn" style="flex:1;">🔄 Segarkan Data</button>
        <button id="owner-clear-btn" class="owner-btn danger">🗑️ Reset Lokal</button>
      </div>
      <div style="background:#fff;border:2px solid #5a2d0c;border-radius:14px;padding:11px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;">
        <div>
          <div style="font-weight:900;font-size:12.5px;color:#5a2d0c;">📞 Fitur Telepon Suara (M.A.Y)</div>
          <div id="owner-call-status-txt" style="font-size:11px;color:#8c5228;font-weight:700;">⏳ Mengecek status...</div>
        </div>
        <button type="button" id="owner-toggle-call-btn" class="owner-btn" style="padding:7px 14px;font-size:12px;">Memuat...</button>
      </div>
      <div style="background:#fff;border:2px solid #5a2d0c;border-radius:14px;padding:11px;margin-bottom:14px;text-align:left;"><div style="font-weight:900;font-size:13px;margin-bottom:8px;">📩 Umpan Balik &amp; Chat Pembeli (Maks 50):</div><div id="owner-feedback-list" style="font-size:12px;color:#8c5228;">⏳ Memuat laporan masuk...</div></div>
      <div style="text-align:left;font-weight:900;font-size:13px;margin-bottom:8px;">📋 Riwayat Pengunjung Terbaru (Maks 100):</div>
      <div style="text-align:left;">${daftarHTML}</div>

    `;
    document.getElementById("owner-refresh-btn").onclick = () => jalankanDenganLoading("🔄 Memuat ulang statistik...", 900, bukaDashboardOwner);
    async function muatUmpanBalikOwner(){const box=document.getElementById("owner-feedback-list"),fbUrl=getFirebaseUrl();if(!box||!fbUrl)return;try{const res=await fetch(`${fbUrl}/feedback_tickets.json?t=${Date.now()}`,{cache:"no-store"}),obj=await res.json();if(!obj||typeof obj!=="object"){box.innerHTML="Belum ada laporan masuk.";return;}const list=Object.values(obj).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));box.innerHTML=list.map(tk=>{const msgs=Array.isArray(tk.messages)?tk.messages:Object.values(tk.messages||{}),ch=msgs.map(m=>`<div style="margin:4px 0;padding:6px 8px;border-radius:8px;background:${m.sender==="store"?"#fef7dc":"#f3f4f6"};color:#2d1606;"><b>${m.sender==="store"?"🍪 Crea'z":"👤 Pembeli"}</b> <small>(${m.time||""})</small><br>${m.text}</div>`).join(""),st=tk.status==="resolved"?`<span style="color:#15803d;font-weight:900;">✅ Selesai</span>`:`<span style="color:#b45309;font-weight:900;">🟡 Aktif</span>`;return `<div style="border:1.5px solid #5a2d0c;border-radius:10px;padding:8px;margin-bottom:8px;background:#fffdf7;"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;"><span>🆔 ${tk.createdAt||""}</span>${st}</div>${ch}<div style="display:flex;gap:5px;margin-top:6px;"><input type="text" id="rep-${tk.id}" placeholder="Balas sebagai Crea'z..." style="flex:1;padding:6px 8px;border:1.5px solid #5a2d0c;border-radius:8px;font-size:11.5px;"><button type="button" data-tk="${tk.id}" class="owner-btn owner-send-rep" style="padding:5px 9px;font-size:11px;">Kirim</button><button type="button" data-tk="${tk.id}" class="owner-btn owner-done-tk" style="padding:5px 8px;font-size:11px;background:#dcfce7;">✅</button><button type="button" data-tk="${tk.id}" class="owner-btn danger owner-del-tk" style="padding:5px 8px;font-size:11px;">🗑️</button></div></div>`;}).join("");box.querySelectorAll("input[id^='rep-']").forEach(inp => {
          inp.oninput = () => {
            const tkId = inp.id.replace("rep-", "");
            fetch(`${fbUrl}/feedback_tickets/${tkId}.json`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ownerTyping: inp.value.trim().length > 0 })
            }).catch(() => {});
          };
        });
        box.querySelectorAll("input[id^='rep-']").forEach(inp => {
          let oTmr = null;
          const sendOwnerTyp = (val) => {
            const tkId = inp.id.replace("rep-", "");
            fetch(`${fbUrl}/feedback_tickets/${tkId}.json`, {
              method: "PATCH", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ownerTyping: val })
            }).catch(() => {});
          };
          inp.oninput = () => {
            clearTimeout(oTmr);
            if (!inp.value.trim()) { sendOwnerTyp(0); return; }
            sendOwnerTyp(Date.now());
            oTmr = setTimeout(() => sendOwnerTyp(0), 3000);
          };
          inp.onblur = () => { clearTimeout(oTmr); sendOwnerTyp(0); };
        });
        box.querySelectorAll(".owner-send-rep").forEach(b=>b.onclick=async()=>{const id=b.dataset.tk,txt=(document.getElementById("rep-"+id)?.value||"").trim();if(!txt)return;const cur=obj[id],old=Array.isArray(cur.messages)?cur.messages:Object.values(cur.messages||{}),d=new Date(),p=n=>String(n).padStart(2,"0"),tStr=`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;await fetch(`${fbUrl}/feedback_tickets/${id}.json`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:old.concat([{sender:"store",label:"Umpan Balik Crea'z",text:txt,time:tStr}]).slice(-30),status:"open",ownerTyping:0,updatedAt:Date.now()})});async function initToggleCallOwner() {
      const btn = document.getElementById("owner-toggle-call-btn"), txt = document.getElementById("owner-call-status-txt"), fbUrl = getFirebaseUrl();
      if (!btn || !txt || !fbUrl) return;
      let aktif = true;
      try {
        const r = await fetch(`${fbUrl}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const v = await r.json();
        aktif = (v === false) ? false : true;
      } catch (e) {}
      const renderToggle = () => {
        txt.innerHTML = aktif ? "<span style='color:#15803d;'>🟢 AKTIF (Muncul di chat pembeli)</span>" : "<span style='color:#b91c1c;'>🔴 NONAKTIF (Disembunyikan)</span>";
        btn.innerText = aktif ? "Matikan" : "Aktifkan";
        btn.style.background = aktif ? "#fee2e2" : "#dcfce7";
        btn.style.color = aktif ? "#b91c1c" : "#15803d";
      };
      renderToggle();
      btn.onclick = async () => {
        aktif = !aktif;
        renderToggle();
        await fetch(`${fbUrl}/public_settings/call_enabled.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aktif)
        });
      };
    }
    initToggleCallOwner();
    muatUmpanBalikOwner();});box.querySelectorAll(".owner-done-tk").forEach(b=>b.onclick=async()=>{const d=new Date(),p=n=>String(n).padStart(2,"0"),tStr=`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;await fetch(`${fbUrl}/feedback_tickets/${b.dataset.tk}.json`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"resolved",resolvedAt:tStr,updatedAt:Date.now()})});async function initToggleCallOwner() {
      const btn = document.getElementById("owner-toggle-call-btn"), txt = document.getElementById("owner-call-status-txt"), fbUrl = getFirebaseUrl();
      if (!btn || !txt || !fbUrl) return;
      let aktif = true;
      try {
        const r = await fetch(`${fbUrl}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const v = await r.json();
        aktif = (v === false) ? false : true;
      } catch (e) {}
      const renderToggle = () => {
        txt.innerHTML = aktif ? "<span style='color:#15803d;'>🟢 AKTIF (Muncul di chat pembeli)</span>" : "<span style='color:#b91c1c;'>🔴 NONAKTIF (Disembunyikan)</span>";
        btn.innerText = aktif ? "Matikan" : "Aktifkan";
        btn.style.background = aktif ? "#fee2e2" : "#dcfce7";
        btn.style.color = aktif ? "#b91c1c" : "#15803d";
      };
      renderToggle();
      btn.onclick = async () => {
        aktif = !aktif;
        renderToggle();
        await fetch(`${fbUrl}/public_settings/call_enabled.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aktif)
        });
      };
    }
    initToggleCallOwner();
    muatUmpanBalikOwner();});box.querySelectorAll(".owner-del-tk").forEach(b=>b.onclick=async()=>{if(confirm("Hapus tiket ini?")){await fetch(`${fbUrl}/feedback_tickets/${b.dataset.tk}.json`,{method:"DELETE"});async function initToggleCallOwner() {
      const btn = document.getElementById("owner-toggle-call-btn"), txt = document.getElementById("owner-call-status-txt"), fbUrl = getFirebaseUrl();
      if (!btn || !txt || !fbUrl) return;
      let aktif = true;
      try {
        const r = await fetch(`${fbUrl}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const v = await r.json();
        aktif = (v === false) ? false : true;
      } catch (e) {}
      const renderToggle = () => {
        txt.innerHTML = aktif ? "<span style='color:#15803d;'>🟢 AKTIF (Muncul di chat pembeli)</span>" : "<span style='color:#b91c1c;'>🔴 NONAKTIF (Disembunyikan)</span>";
        btn.innerText = aktif ? "Matikan" : "Aktifkan";
        btn.style.background = aktif ? "#fee2e2" : "#dcfce7";
        btn.style.color = aktif ? "#b91c1c" : "#15803d";
      };
      renderToggle();
      btn.onclick = async () => {
        aktif = !aktif;
        renderToggle();
        await fetch(`${fbUrl}/public_settings/call_enabled.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aktif)
        });
      };
    }
    initToggleCallOwner();
    muatUmpanBalikOwner();}});;}catch(e){box.innerHTML="Gagal memuat laporan.";}}async function initToggleCallOwner() {
      const btn = document.getElementById("owner-toggle-call-btn"), txt = document.getElementById("owner-call-status-txt"), fbUrl = getFirebaseUrl();
      if (!btn || !txt || !fbUrl) return;
      let aktif = true;
      try {
        const r = await fetch(`${fbUrl}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const v = await r.json();
        aktif = (v === false) ? false : true;
      } catch (e) {}
      const renderToggle = () => {
        txt.innerHTML = aktif ? "<span style='color:#15803d;'>🟢 AKTIF (Muncul di chat pembeli)</span>" : "<span style='color:#b91c1c;'>🔴 NONAKTIF (Disembunyikan)</span>";
        btn.innerText = aktif ? "Matikan" : "Aktifkan";
        btn.style.background = aktif ? "#fee2e2" : "#dcfce7";
        btn.style.color = aktif ? "#b91c1c" : "#15803d";
      };
      renderToggle();
      btn.onclick = async () => {
        aktif = !aktif;
        renderToggle();
        await fetch(`${fbUrl}/public_settings/call_enabled.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aktif)
        });
      };
    }
    initToggleCallOwner();
    muatUmpanBalikOwner();
    if (window._ownerFbPoll) clearInterval(window._ownerFbPoll);
    window._ownerFbPoll = setInterval(() => {
      if (!document.getElementById("owner-feedback-list")) { clearInterval(window._ownerFbPoll); return; }
      const aktif = document.activeElement;
      if (aktif && aktif.id && aktif.id.startsWith("rep-")) return;
      async function initToggleCallOwner() {
      const btn = document.getElementById("owner-toggle-call-btn"), txt = document.getElementById("owner-call-status-txt"), fbUrl = getFirebaseUrl();
      if (!btn || !txt || !fbUrl) return;
      let aktif = true;
      try {
        const r = await fetch(`${fbUrl}/public_settings/call_enabled.json?t=${Date.now()}`, { cache: "no-store" });
        const v = await r.json();
        aktif = (v === false) ? false : true;
      } catch (e) {}
      const renderToggle = () => {
        txt.innerHTML = aktif ? "<span style='color:#15803d;'>🟢 AKTIF (Muncul di chat pembeli)</span>" : "<span style='color:#b91c1c;'>🔴 NONAKTIF (Disembunyikan)</span>";
        btn.innerText = aktif ? "Matikan" : "Aktifkan";
        btn.style.background = aktif ? "#fee2e2" : "#dcfce7";
        btn.style.color = aktif ? "#b91c1c" : "#15803d";
      };
      renderToggle();
      btn.onclick = async () => {
        aktif = !aktif;
        renderToggle();
        await fetch(`${fbUrl}/public_settings/call_enabled.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aktif)
        });
      };
    }
    initToggleCallOwner();
    muatUmpanBalikOwner();
    }, 1500);
    document.getElementById("owner-clear-btn").onclick = () => {
      if (confirm("Hapus riwayat pengunjung lokal di perangkat ini?")) {
        localStorage.removeItem(LS_LOG_KEY);
        pesanAlert("Riwayat kunjungan lokal berhasil dibersihkan.", "Riwayat Dibersihkan", "🗑️");
        bukaDashboardOwner();
      }
    };
  }

  function tampilkanGerbangPinOwner() {
    buatStyleOwner();
    const wrap = document.createElement("div");
    wrap.id = "owner-pin-modal";
    wrap.className = "owner-overlay";
    wrap.innerHTML = `
      <div class="owner-box" style="max-width:340px;text-align:center;">
        <div style="font-size:38px;margin-bottom:6px;">🔐</div>
        <h3 style="margin:0 0 6px;font-size:18px;">Gerbang Khusus Owner</h3>
        <p style="font-size:12.5px;color:#8c5228;margin:0 0 14px;">Masukkan PIN Rahasia Owner untuk membuka ruang statistik pribadi.</p>
        <input type="password" id="owner-pin-input" inputmode="numeric" maxlength="8" placeholder="••••••" style="width:100%;padding:11px;text-align:center;font-size:18px;letter-spacing:6px;font-weight:900;border:2px solid #5a2d0c;border-radius:12px;margin-bottom:12px;box-sizing:border-box;">
        <div style="display:flex;gap:8px;">
          <button id="owner-pin-batal" class="owner-btn danger" style="flex:1;">Batal</button>
          <button id="owner-pin-masuk" class="owner-btn" style="flex:2;background:#16a34a;color:#fff;">Masuk Owner</button>
        </div>
        <div style="margin-top:12px;font-size:10.5px;font-weight:800;color:#8c5228;">Created by SuperG &bull; Designed by M.A.Y</div>
      </div>
    `;
    document.body.appendChild(wrap);
    const inp = document.getElementById("owner-pin-input");
    inp.focus();

    document.getElementById("owner-pin-batal").onclick = () => {
      wrap.remove();
      window.history.replaceState({}, "", window.location.pathname);
    };

    const verifikasiPin = () => {
      if (inp.value.trim() === OWNER_PIN) {
        try { const ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
        wrap.remove();
        jalankanDenganLoading("👑 Membuka Ruang Rahasia Owner...", 1300, () => {
          pesanAlert("Selamat Datang Owner! Akses ruang rahasia berhasil dibuka.", "Owner Sukses Masuk", "👑");
          bukaDashboardOwner();
        });
      } else {
        inp.value = "";
        inp.focus();
        pesanAlert("PIN Rahasia Owner salah! Akses ditolak.", "Akses Ditolak", "⛔");
      }
    };

    document.getElementById("owner-pin-masuk").onclick = verifikasiPin;
    inp.onkeydown = (e) => { if (e.key === "Enter") verifikasiPin(); };
  }

  window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("owner") === OWNER_KEY) setTimeout(tampilkanGerbangPinOwner, 600);
    else rekamKunjungan();
  });
})();
