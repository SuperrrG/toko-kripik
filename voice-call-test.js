window.CREAZ_CALL = (function () {
  const FB_URL = "https://" + "creaz-visitor-default-rtdb.asia-southeast1.firebasedatabase.app";
  const _hStun = ["stun", "l", "google", "com"].join(".");
  const _hCf = ["stun", "cloudflare", "com"].join(".");
  const _hTurn = ["openrelay", "metered", "ca"].join(".");
  const ICE_CFG = {
    iceCandidatePoolSize: 4,
    iceServers: [
      { urls: "stun:" + _hStun + ":19302" },
      { urls: "stun:" + _hCf + ":3478" },
      { urls: "turn:" + _hTurn + ":80?transport=tcp", username: "openrelayproject", credential: "openrelayproject" },
      { urls: "turn:" + _hTurn + ":443?transport=tcp", username: "openrelayproject", credential: "openrelayproject" },
      { urls: "turns:" + _hTurn + ":443?transport=tcp", username: "openrelayproject", credential: "openrelayproject" }
    ]
  };
  let pc = null, localStream = null, remoteAudio = null, pollTimer = null, ringTimer = null, durTimer = null;
  let isMuted = false, connectedAt = 0, activeTicketId = null, isCallerRole = false;

  function formatDurasi(detik) {
    const m = String(Math.floor(detik / 60)).padStart(2, "0");
    const s = String(detik % 60).padStart(2, "0");
    return `${m}:${s}`;
  }
  function waktuSekarang() {
    const d = new Date(), p = n => String(n).padStart(2, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())} WIB`;
  }
  function bunyiDering(masuk) {
    stopDering();
    const playTone = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.value = masuk ? 520 : 425;
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.65);
      } catch (e) {}
    };
    playTone();
    ringTimer = setInterval(playTone, masuk ? 1400 : 2200);
  }
  function stopDering() { if (ringTimer) { clearInterval(ringTimer); ringTimer = null; } }
  function mulaiTimerDurasi() {
    if (durTimer) return;
    connectedAt = Date.now();
    durTimer = setInterval(() => {
      const stEl = document.getElementById("cc-status");
      const sec = Math.max(1, Math.floor((Date.now() - connectedAt) / 1000));
      if (stEl) stEl.innerText = `🟢 Tersambung • ${formatDurasi(sec)}`;
    }, 1000);
  }
  function tutupUI() {
    stopDering();
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (durTimer) { clearInterval(durTimer); durTimer = null; }
    if (localStream) { localStream.getTracks().forEach(t => t.stop()); localStream = null; }
    if (pc) { try { pc.close(); } catch (e) {} pc = null; }
    if (remoteAudio) { remoteAudio.remove(); remoteAudio = null; }
    const box = document.getElementById("creaz-call-box");
    if (box) box.remove();
  }
  async function catatBekasPanggilan(tkId, durasiDetik) {
    const idTarget = tkId || ("tk_" + Date.now() + "_" + Math.floor(Math.random() * 999));
    const teksLog = durasiDetik > 0
      ? `📞 Panggilan suara selesai • Durasi ${formatDurasi(durasiDetik)}`
      : `📵 Panggilan suara tidak terjawab`;
    try {
      const r = await fetch(`${FB_URL}/feedback_tickets/${idTarget}.json?t=${Date.now()}`, { cache: "no-store" });
      const tk = await r.json();
      const d = new Date(), bln = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
      const chip = `${String(d.getDate()).padStart(2, "0")} ${bln[d.getMonth()]}`;
      if (!tk || !tk.messages) {
        const tiketBaru = {
          id: idTarget, status: "open", ownerTyping: 0, dateChip: chip,
          createdAt: waktuSekarang(), updatedAt: Date.now(),
          messages: [
            { sender: "store", label: "M.A.Y", text: "Halo Kak! 👋 Aku M.A.Y, asisten Keripik Crea'z.", time: waktuSekarang() },
            { sender: "call_log", text: teksLog, time: waktuSekarang() }
          ]
        };
        await fetch(`${FB_URL}/feedback_tickets/${idTarget}.json`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tiketBaru)
        });
      } else {
        const msgs = Array.isArray(tk.messages) ? tk.messages : Object.values(tk.messages);
        const baru = msgs.concat([{ sender: "call_log", text: teksLog, time: waktuSekarang() }]).slice(-30);
        await fetch(`${FB_URL}/feedback_tickets/${idTarget}.json`, {
          method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: baru, updatedAt: Date.now() })
        });
      }
      try {
        const arr = JSON.parse(localStorage.getItem("creaz_my_feedback_ids_v1") || "[]").filter(x => x !== idTarget);
        arr.unshift(idTarget);
        localStorage.setItem("creaz_my_feedback_ids_v1", JSON.stringify(arr.slice(0, 15)));
      } catch (e) {}
      if (window.CREAZ_HELP && document.getElementById("creaz-help-modal")) {
        window.CREAZ_HELP.bukaDetailTiket(idTarget);
      }
    } catch (e) {}
  }
  async function akhiriPanggilan() {
    const durasi = connectedAt > 0 ? Math.max(1, Math.floor((Date.now() - connectedAt) / 1000)) : 0;
    const tkSimpan = activeTicketId, catatOlehPemanggil = isCallerRole;
    connectedAt = 0; activeTicketId = null; isCallerRole = false;
    tutupUI();
    try { await fetch(`${FB_URL}/live_call.json`, { method: "DELETE" }); } catch (e) {}
    if (catatOlehPemanggil) await catatBekasPanggilan(tkSimpan, durasi);
  }
  function tampilLayarPanggilan(judul, statusTeks, modeIncoming) {
    let box = document.getElementById("creaz-call-box");
    if (!box) {
      box = document.createElement("div"); box.id = "creaz-call-box";
      box.style.cssText = "position:fixed;inset:0;background:rgba(45,22,6,0.86);backdrop-filter:blur(6px);z-index:9999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(box);
    }
    const tombolHTML = modeIncoming
      ? `<div style="display:flex;gap:12px;justify-content:center;margin-top:18px;"><button id="cc-accept" style="background:#16a34a;color:#fff;border:2px solid #fef7dc;border-radius:99px;padding:12px 22px;font-weight:900;font-size:14px;cursor:pointer;">✅ Angkat</button><button id="cc-reject" style="background:#dc2626;color:#fff;border:2px solid #fef7dc;border-radius:99px;padding:12px 22px;font-weight:900;font-size:14px;cursor:pointer;">❌ Tolak</button></div>`
      : `<div style="display:flex;gap:12px;justify-content:center;margin-top:18px;"><button id="cc-mute" style="background:#f4be2c;color:#5a2d0c;border:2px solid #fef7dc;border-radius:99px;padding:11px 18px;font-weight:900;font-size:13px;cursor:pointer;">🎙️ Mute</button><button id="cc-hangup" style="background:#dc2626;color:#fff;border:2px solid #fef7dc;border-radius:99px;padding:11px 22px;font-weight:900;font-size:13px;cursor:pointer;">📴 Tutup</button></div>`;
    box.innerHTML = `<div style="width:100%;max-width:340px;background:#5a2d0c;color:#fef7dc;border:3px solid #f4be2c;border-radius:24px;padding:24px 18px;text-align:center;box-shadow:0 12px 30px rgba(0,0,0,0.45);"><img src="logo.jpg" style="width:86px;height:86px;border-radius:50%;object-fit:cover;border:3px solid #f4be2c;margin:0 auto 12px;display:block;"><div style="font-size:18px;font-weight:900;">${judul}</div><div id="cc-status" style="font-size:13px;color:#f4be2c;font-weight:800;margin-top:6px;">${statusTeks}</div>${tombolHTML}</div>`;
    const btnHang = document.getElementById("cc-hangup"); if (btnHang) btnHang.onclick = akhiriPanggilan;
    const btnRej = document.getElementById("cc-reject"); if (btnRej) btnRej.onclick = akhiriPanggilan;
    const btnMute = document.getElementById("cc-mute");
    if (btnMute) btnMute.onclick = () => { if (!localStream) return; isMuted = !isMuted; localStream.getAudioTracks().forEach(t => { t.enabled = !isMuted; }); btnMute.innerText = isMuted ? "🔇 Unmute" : "🎙️ Mute"; };
  }
  function siapkanPeer(role) {
    pc = new RTCPeerConnection(ICE_CFG);
    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    remoteAudio = document.createElement("audio"); remoteAudio.autoplay = true; remoteAudio.playsInline = true; document.body.appendChild(remoteAudio);
    pc.ontrack = e => { if (e.streams && e.streams[0]) { remoteAudio.srcObject = e.streams[0]; remoteAudio.play().catch(() => {}); } };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") { stopDering(); mulaiTimerDurasi(); }
    };
    pc.onicecandidate = async e => {
      if (e.candidate) {
        await fetch(`${FB_URL}/live_call/${role}Candidates.json`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e.candidate.toJSON()) });
      }
    };
  }
  async function mulaiPanggilanPembeli(ticketId) {
    try { localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }); }
    catch (e) { alert("Izin mikrofon ditolak atau sedang dipakai aplikasi lain."); return; }
    isCallerRole = true; connectedAt = 0;
    activeTicketId = ticketId || (JSON.parse(localStorage.getItem("creaz_my_feedback_ids_v1") || "[]")[0]) || null;
    await fetch(`${FB_URL}/live_call.json`, { method: "DELETE" });
    tampilLayarPanggilan("M.A.Y • Keripik Crea'z", "📞 Memanggil M.A.Y...", false);
    bunyiDering(false);
    siapkanPeer("caller");
    const offer = await pc.createOffer();
    await fetch(`${FB_URL}/live_call.json`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ringing", ticketId: activeTicketId, createdAt: Date.now(), offer: { type: offer.type, sdp: offer.sdp } })
    });
    await pc.setLocalDescription(offer);
    const added = new Set();
    pollTimer = setInterval(async () => {
      try {
        const res = await fetch(`${FB_URL}/live_call.json?t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        if (!data) {
          const dur = connectedAt > 0 ? Math.max(1, Math.floor((Date.now() - connectedAt) / 1000)) : 0;
          const tkS = activeTicketId; connectedAt = 0; activeTicketId = null; isCallerRole = false;
          tutupUI();
          await catatBekasPanggilan(tkS, dur);
          return;
        }
        if (data.status === "delivered_ringing" && !data.answer) {
          const stEl = document.getElementById("cc-status");
          if (stEl) stEl.innerText = "🔔 Berdering di HP M.A.Y...";
        }
        if (data.answer && !pc.currentRemoteDescription) {
          stopDering(); mulaiTimerDurasi();
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        }
        if (data.calleeCandidates && pc.remoteDescription) {
          for (const [k, cand] of Object.entries(data.calleeCandidates)) {
            if (!added.has(k)) { added.add(k); await pc.addIceCandidate(new RTCIceCandidate(cand)); }
          }
        }
      } catch (e) {}
    }, 1500);
  }
  async function terimaPanggilanOwner(callData) {
    stopDering(); isCallerRole = false; activeTicketId = callData.ticketId || null;
    try { localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }); }
    catch (e) { alert("Izin mikrofon diperlukan di HP Owner."); akhiriPanggilan(); return; }
    tampilLayarPanggilan("Pembeli Crea'z", "🟢 Menghubungkan suara...", false);
    siapkanPeer("callee");
    await pc.setRemoteDescription(new RTCSessionDescription(callData.offer));
    const answer = await pc.createAnswer();
    await fetch(`${FB_URL}/live_call.json`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "connected", answer: { type: answer.type, sdp: answer.sdp } })
    });
    await pc.setLocalDescription(answer);
    mulaiTimerDurasi();
    const added = new Set();
    pollTimer = setInterval(async () => {
      try {
        const res = await fetch(`${FB_URL}/live_call.json?t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        if (!data) { connectedAt = 0; tutupUI(); return; }
        if (data.callerCandidates) {
          for (const [k, cand] of Object.entries(data.callerCandidates)) {
            if (!added.has(k)) { added.add(k); await pc.addIceCandidate(new RTCIceCandidate(cand)); }
          }
        }
      } catch (e) {}
    }, 1500);
  }
  function pantauPanggilanMasukOwner() {
    if (window._creazOwnerCallWatch) clearInterval(window._creazOwnerCallWatch);
    const cekMasuk = async () => {
      if (pc || document.getElementById("creaz-call-box")) return;
      try {
        const res = await fetch(`${FB_URL}/live_call.json?t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        if (data && (data.status === "ringing" || data.status === "delivered_ringing") && (Date.now() - (data.createdAt || 0) < 45000)) {
          if (data.status === "ringing") {
            fetch(`${FB_URL}/live_call.json`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "delivered_ringing" }) }).catch(() => {});
          }
          tampilLayarPanggilan("📞 Panggilan Masuk ke M.A.Y!", "Pembeli ingin berbicara dengan Anda...", true);
          bunyiDering(true);
          document.getElementById("cc-accept").onclick = () => terimaPanggilanOwner(data);
        }
      } catch (e) {}
    };
    cekMasuk();
    window._creazOwnerCallWatch = setInterval(cekMasuk, 1500);
  }
  return { mulaiPanggilanPembeli, pantauPanggilanMasukOwner };
})();
