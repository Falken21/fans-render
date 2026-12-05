import { ctex, clamp01 } from "./rig";
import { drawFeed } from "./screens2";

// ============================================================
// LAYAR TAMBAHAN BAGIAN 3 & 4 — digambar prosedural di kanvas.
//   drawWatchScreen : umpan marah + penghitung WAKTU TONTON naik (S22)
//   notebookTex     : buku catatan warga, istilah "hubungan
//                     parasosial" tertulis + diagram kecil (S23)
//   drawNewsArticle : artikel berita utuh + cek sumber (S32 Bag.4)
//   drawHeadReward  : siluet kepala + bintang hadiah menyala (E4, S38)
//   bubbleTex       : gelembung komentar E4 (S39–S40)
//   policyBoardTex  : papan pengumuman kebijakan (S35 Bag.4)
//   newsPaperTex    : koran di meja warung (S28)
// ============================================================

const FONT = "Arial, Helvetica, sans-serif";
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  (g as any).roundRect(x, y, w, h, r);
};

/* ---------- S22: layar marah + penghitung waktu tonton ---------- */
export const drawWatchScreen = (
  g: CanvasRenderingContext2D, W: number, H: number,
  p: { sec: number },
) => {
  drawFeed(g, W, H, { scroll: 486, heartK: 0, badge: 9, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
  const u = W / 512;
  // chip penghitung di bawah header: waktu tonton naik selama warga marah
  const mm = String(Math.floor(p.sec / 60)).padStart(2, "0");
  const ss = String(Math.floor(p.sec % 60)).padStart(2, "0");
  g.fillStyle = "rgba(16,20,26,0.88)";
  rr(g, W - 252 * u, 108 * u, 228 * u, 64 * u, 14 * u); g.fill();
  g.fillStyle = "#ffb45e"; g.font = `800 ${24 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("⏱ WAKTU TONTON", W - 236 * u, 132 * u);
  g.fillStyle = "#fff"; g.font = `900 ${30 * u}px ${FONT}`; g.textAlign = "right";
  g.fillText(`${mm}:${ss}`, W - 40 * u, 133 * u);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
};

/* ---------- S23: buku catatan warga ---------- */
export const notebookTex = () =>
  ctex("fans3-notebook", 512, 384, (g) => {
    g.fillStyle = "#f7f2e4"; g.fillRect(0, 0, 512, 384);
    // garis buku + lipatan tengah
    g.strokeStyle = "rgba(120,150,190,0.5)"; g.lineWidth = 2;
    for (let y = 64; y < 384; y += 34) { g.beginPath(); g.moveTo(18, y); g.lineTo(494, y); g.stroke(); }
    g.strokeStyle = "rgba(150,90,90,0.6)"; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 384); g.stroke();
    g.fillStyle = "#8a4b2a"; g.font = `italic 700 25px ${FONT}`; g.textAlign = "left";
    g.fillText("Catatan warga:", 30, 44);
    g.fillStyle = "#26314B"; g.font = `italic 900 37px ${FONT}`;
    g.fillText("hubungan", 30, 108);
    g.fillText("parasosial", 30, 150);
    // garis bawah bergelombang pada istilah
    g.strokeStyle = "#E5484D"; g.lineWidth = 4; g.beginPath();
    for (let x = 30; x <= 232; x += 6) g.lineTo(x, 162 + Math.sin(x * 0.22) * 3);
    g.stroke();
    // diagram kecil: layar → hati → warga (satu arah)
    g.fillStyle = "#1f6fb2"; rr(g, 300, 84, 62, 96, 8); g.fill();
    g.fillStyle = "#ffe3ae"; g.fillRect(307, 94, 48, 62);
    g.fillStyle = "#26314B"; g.beginPath(); g.arc(331, 116, 11, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(316, 152); g.quadraticCurveTo(331, 128, 346, 152); g.closePath(); g.fill();
    g.strokeStyle = "#26314B"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(370, 128); g.lineTo(408, 128); g.stroke();
    g.beginPath(); g.moveTo(408, 128); g.lineTo(396, 118); g.moveTo(408, 128); g.lineTo(396, 138); g.stroke();
    g.fillStyle = "#E5484D";
    g.beginPath();
    g.moveTo(436, 148); g.bezierCurveTo(408, 118, 424, 92, 436, 106);
    g.bezierCurveTo(448, 92, 464, 118, 436, 148); g.closePath(); g.fill();
    g.fillStyle = "#5b6b7c"; g.font = `italic 600 22px ${FONT}`;
    g.fillText("tampil tiap hari di layar,", 30, 224);
    g.fillText("terasa seperti sahabat.", 30, 258);
    g.fillText("Padahal satu arah.", 30, 292);
    g.fillStyle = "#8a4b2a"; g.font = `italic 700 22px ${FONT}`;
    g.fillText("— dicatat supaya ingat —", 30, 340);
  });

/* ---------- S32 (Bag.4): artikel berita utuh + cek sumber ---------- */
export const drawNewsArticle = (
  g: CanvasRenderingContext2D, W: number, H: number,
  p: { scrollK: number; sourceGlow: number },
) => {
  const u = W / 512;
  g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, W, H);
  // masthead tetap di atas
  g.fillStyle = "#274b73"; g.fillRect(0, 0, W, 118 * u);
  g.fillStyle = "#fff"; g.font = `900 ${40 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillText("KABAR WARGA", 24 * u, 52 * u);
  g.font = `600 ${22 * u}px ${FONT}`; g.fillStyle = "rgba(255,255,255,0.85)";
  g.fillText("Berita untuk semua warga", 24 * u, 88 * u);
  // baris sumber — yang diperiksa di akhir kalimat
  const sy = 150 * u;
  if (p.sourceGlow > 0) {
    g.strokeStyle = `rgba(242,201,76,${0.55 + 0.45 * p.sourceGlow})`;
    g.lineWidth = 5 * u;
    rr(g, 16 * u, sy - 34 * u, 372 * u, 52 * u, 12 * u); g.stroke();
    g.fillStyle = "rgba(242,201,76,0.20)"; rr(g, 16 * u, sy - 34 * u, 372 * u, 52 * u, 12 * u); g.fill();
  }
  g.fillStyle = "#435364"; g.font = `700 ${24 * u}px ${FONT}`;
  g.fillText("Sumber: Redaksi Kabar Warga", 26 * u, sy);
  g.fillStyle = "#3FA34D"; g.font = `900 ${24 * u}px ${FONT}`;
  g.fillText("✓", 356 * u, sy);
  // badan artikel bergulir
  const bodyTop = 196 * u;
  const shift = p.scrollK * 560 * u;
  g.save();
  g.beginPath(); g.rect(0, bodyTop, W, H - bodyTop); g.clip();
  let y = bodyTop - shift;
  g.fillStyle = "#1c2733"; g.font = `900 ${34 * u}px ${FONT}`;
  g.fillText("Tokoh Mengumumkan", 24 * u, y + 40 * u);
  g.fillText("Kebijakan Baru", 24 * u, y + 82 * u);
  g.fillText("untuk Warga", 24 * u, y + 124 * u);
  y += 158 * u;
  // kotak gambar artikel
  const grd = g.createLinearGradient(0, y, 0, y + 190 * u);
  grd.addColorStop(0, "#ffd98a"); grd.addColorStop(1, "#f2a65a");
  g.fillStyle = grd; g.fillRect(24 * u, y, W - 48 * u, 190 * u);
  g.fillStyle = "#26314B";
  g.beginPath(); g.arc(256 * u, y + 74 * u, 30 * u, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(206 * u, y + 168 * u); g.quadraticCurveTo(256 * u, y + 104 * u, 306 * u, y + 168 * u); g.closePath(); g.fill();
  y += 224 * u;
  // paragraf: campuran baris teks pendek terbaca + bar abu
  const lines = [
    "Kebijakan itu diumumkan pagi ini",
    "di hadapan warga yang hadir.",
    "",
    "Isinya menyangkut harga bahan",
    "pokok dan jadwal bantuan untuk",
    "warga yang membutuhkan.",
    "",
    "Warga diminta membaca pengumuman",
    "resmi sampai selesai sebelum",
    "memberi tanggapan apa pun.",
    "",
    "— selesai —",
  ];
  g.font = `600 ${25 * u}px ${FONT}`;
  for (const ln of lines) {
    if (ln === "") { y += 20 * u; continue; }
    if (ln === "— selesai —") {
      g.fillStyle = "#7b8a99"; g.font = `800 ${25 * u}px ${FONT}`; g.textAlign = "center";
      g.fillText(ln, W / 2, y + 26 * u); g.textAlign = "left";
    } else {
      g.fillStyle = "#435364"; g.fillText(ln, 24 * u, y + 26 * u);
    }
    y += 40 * u;
  }
  g.restore();
  // indikator gulir di tepi kanan
  g.fillStyle = "#d5dce4"; rr(g, W - 14 * u, bodyTop, 6 * u, H - bodyTop - 10 * u, 3 * u); g.fill();
  const thH = 120 * u, thY = bodyTop + p.scrollK * (H - bodyTop - thH - 10 * u);
  g.fillStyle = "#7b8a99"; rr(g, W - 14 * u, thY, 6 * u, thH, 3 * u); g.fill();
};

/* ---------- E4 (S38): siluet kepala + pusat hadiah menyala ---------- */
export const drawHeadReward = (
  g: CanvasRenderingContext2D, W: number, H: number,
  p: { k: number; tw: number },
) => {
  const u = W / 512;
  g.clearRect(0, 0, W, H);
  // pelat sinar-X: latar navy berbingkai tipis agar bidang visualisasi
  // terbaca sebagai pelat yang disengaja, bukan kotak hitam kosong
  // (perbaikan QA stills Bagian 4 v1)
  g.fillStyle = "rgba(15,22,36,0.94)";
  rr(g, 22 * u, 22 * u, W - 44 * u, H - 44 * u, 38 * u); g.fill();
  g.strokeStyle = "rgba(140,170,210,0.55)"; g.lineWidth = 3 * u;
  rr(g, 22 * u, 22 * u, W - 44 * u, H - 44 * u, 38 * u); g.stroke();
  const cx = 246 * u, cy = 256 * u;
  // siluet profil kepala menghadap kiri (bentuk digambar dari jalur)
  g.fillStyle = "rgba(28,38,56,0.82)";
  g.beginPath();
  g.moveTo(cx - 30 * u, cy - 168 * u);                       // dahi atas
  g.quadraticCurveTo(cx - 128 * u, cy - 150 * u, cx - 132 * u, cy - 62 * u); // dahi
  g.quadraticCurveTo(cx - 134 * u, cy - 18 * u, cx - 108 * u, cy - 2 * u);   // hidung atas
  g.lineTo(cx - 88 * u, cy + 22 * u);                        // ujung hidung
  g.quadraticCurveTo(cx - 112 * u, cy + 34 * u, cx - 104 * u, cy + 48 * u);  // bawah hidung
  g.quadraticCurveTo(cx - 88 * u, cy + 58 * u, cx - 96 * u, cy + 74 * u);    // bibir
  g.quadraticCurveTo(cx - 80 * u, cy + 104 * u, cx - 62 * u, cy + 122 * u);  // dagu
  g.quadraticCurveTo(cx - 20 * u, cy + 168 * u, cx + 44 * u, cy + 162 * u);  // rahang
  g.quadraticCurveTo(cx + 128 * u, cy + 140 * u, cx + 132 * u, cy + 40 * u);  // belakang bawah
  g.quadraticCurveTo(cx + 140 * u, cy - 90 * u, cx + 66 * u, cy - 148 * u);   // belakang atas
  g.quadraticCurveTo(cx + 20 * u, cy - 176 * u, cx - 30 * u, cy - 168 * u);
  g.closePath(); g.fill();
  g.strokeStyle = "rgba(160,190,230,0.75)"; g.lineWidth = 4 * u; g.stroke();
  // bintang pusat hadiah menyala bertahap di posisi otak
  const bx = cx + 6 * u, by = cy - 52 * u;
  const k = clamp01(p.k);
  if (k > 0) {
    const glow = g.createRadialGradient(bx, by, 2, bx, by, 120 * u);
    glow.addColorStop(0, `rgba(255,214,90,${0.75 * k})`);
    glow.addColorStop(0.55, `rgba(255,170,60,${0.35 * k})`);
    glow.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(bx, by, 120 * u, 0, Math.PI * 2); g.fill();
    const R = (16 + 44 * k) * u * (1 + 0.06 * Math.sin(p.tw * 6));
    g.fillStyle = `rgba(255,205,60,${0.35 + 0.65 * k})`;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? R : R * 0.45;
      const x = bx + Math.cos(a) * rad, y = by + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    // percik kecil mengelilingi bintang (muncul seiring k)
    g.fillStyle = "rgba(255,225,140,0.9)";
    for (let i = 0; i < 6; i++) {
      if (k < 0.25 + i * 0.12) continue;
      const a = p.tw * 0.7 + (i * Math.PI) / 3;
      const dist = (58 + 14 * Math.sin(p.tw * 2 + i * 2)) * u;
      g.beginPath(); g.arc(bx + Math.cos(a) * dist, by + Math.sin(a) * dist * 0.8, 5 * u, 0, Math.PI * 2); g.fill();
    }
  }
};

/* ---------- E4: gelembung komentar ---------- */
const BUBBLE_TEXTS: Record<string, string[]> = {
  b1: ["Grupku juga pernah", "retak gara-gara ini…"],
  b2: ["Aku banget ini.", "Dulu ikut panas terus."],
  b3: ["Sampai keluar grup", "keluarga, serius."],
  b4: ["Sekarang sudah baikan,", "untung dibicarakan."],
  b5: ["Terima kasih, jadi", "sadar sebelum membalas."],
  b6: ["Keluargaku beda pilihan,", "tapi tetap keluarga."],
  b7: ["Bela yang benar,", "bukan membabi buta."],
  b8: ["Baru tahu ada", "sainsnya juga."],
};
export const bubbleTex = (key: keyof typeof BUBBLE_TEXTS, col: string) =>
  ctex(`fans4-bubble-${key}`, 384, 176, (g) => {
    g.clearRect(0, 0, 384, 176);
    g.fillStyle = "#ffffff";
    rr(g, 8, 8, 368, 128, 26); g.fill();
    g.beginPath(); g.moveTo(70, 132); g.lineTo(70, 168); g.lineTo(112, 132); g.closePath(); g.fill();
    g.strokeStyle = "rgba(38,49,75,0.25)"; g.lineWidth = 3; rr(g, 8, 8, 368, 128, 26); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(48, 52, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(48, 47, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(34, 66); g.quadraticCurveTo(48, 52, 62, 66); g.closePath(); g.fill();
    g.fillStyle = "#1c2733"; g.font = `600 27px ${FONT}`; g.textAlign = "left";
    const lines = BUBBLE_TEXTS[key];
    g.fillText(lines[0], 82, 62);
    if (lines[1]) g.fillText(lines[1], 82, 100);
  });

/* ---------- S35 (Bag.4): papan pengumuman kebijakan ---------- */
export const policyBoardTex = () =>
  ctex("fans4-policy", 512, 640, (g) => {
    g.fillStyle = "#2e2a24"; g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 4; g.strokeRect(16, 16, 480, 608);
    g.fillStyle = "#f2c94c"; g.font = `900 44px ${FONT}`; g.textAlign = "center";
    g.fillText("PENGUMUMAN", 256, 78);
    g.fillStyle = "#fff"; g.font = `900 52px ${FONT}`;
    g.fillText("KEBIJAKAN BARU", 256, 148);
    g.strokeStyle = "#f2c94c"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(70, 178); g.lineTo(442, 178); g.stroke();
    g.font = `600 30px ${FONT}`; g.textAlign = "left";
    const lines = [
      "• Harga bahan pokok",
      "  dijaga tetap terjangkau",
      "• Bantuan dibagikan",
      "  tiap awal bulan",
      "• Jadwal pasar malam",
      "  diperbarui",
      "• Sengketa diselesaikan",
      "  lewat musyawarah",
    ];
    lines.forEach((ln, i) => g.fillText(ln, 56, 238 + i * 44));
    g.fillStyle = "#E5484D";
    g.save(); g.translate(392, 540); g.rotate(-0.16);
    g.strokeStyle = "#E5484D"; g.lineWidth = 5; rr(g, -88, -34, 176, 68, 10); g.stroke();
    g.font = `900 40px ${FONT}`; g.textAlign = "center"; g.fillText("RESMI", 0, 14);
    g.restore();
  });

/* ---------- S28: koran di meja ---------- */
export const newsPaperTex = () =>
  ctex("fans3-paper", 256, 192, (g) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 192);
    g.fillStyle = "#26314B"; g.font = `900 25px ${FONT}`; g.textAlign = "center";
    g.fillText("KORAN PAGI", 128, 34);
    g.fillRect(14, 46, 228, 3);
    g.fillStyle = "#39434f"; g.font = `900 19px ${FONT}`;
    g.fillText("HARGA POKOK NAIK?", 128, 72);
    g.fillStyle = "#9aa4ae";
    for (let i = 0; i < 5; i++) g.fillRect(16, 88 + i * 18, i % 2 ? 200 : 224, 7);
    g.fillStyle = "#c7cfd8"; g.fillRect(150, 130, 90, 48);
  });
