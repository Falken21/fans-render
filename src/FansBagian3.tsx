import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, easeInOutSoft, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig, PhoneBody, HeartShield, type FansFace } from "./figures2";
import { drawFeed, drawTV } from "./screens2";
import { drawWatchScreen } from "./screens3";
import { WarungSet, GiantScreen } from "./world2";
import { LivingRoomSet, FamilyRoomSet } from "./sets2";
import { GorgeSet, ScaleProp, NewsStackSet, NotebookProp, TablePhone } from "./sets3";

// ============================================================
// FANS TOKOH POLITIK — BAGIAN 3 (S21–S29) versi GEROBAK 3D.
// 780 frame lokal (global 1806–2585; 60,20–86,20 dtk master
// terkunci). Isi: ekor mesin medsos (S21–S22) + napas 1 + blok
// SAINS utuh (S23 parasosial, S24 sahabat layar, S25 identitas
// menyatu, S26 E1 perisai hati UTAMA, S27 otak membela, S28 bias
// konfirmasi, S29 E3 jurang dua kubu) + napas 2 di ekor.
// Baseline Bagian 2: celana benar, plakat Gen tengah papan,
// dunia ramai, kamera sinematik TANPA zoom cepat di awal.
// TANPA SFX lucu di blok sains (audio: synth_audio_b3_3d.py).
// Setiap kalimat = tindakan literal tokohnya.
// ============================================================

const TOTAL = 780;

const skyTex = () => ctex("fans-sky", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#6ea3dd"); grd.addColorStop(0.55, "#a9cbe9"); grd.addColorStop(1, "#dcecf7");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
});
const miniFeedTex = () => ctex("fans3-mini-feed", 256, 512, (g) => {
  drawFeed(g, 256, 512, { scroll: 210, heartK: 0, badge: 2, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
});
const badNewsTex = () => ctex("fans3-badnews", 256, 512, (g) => {
  drawFeed(g, 256, 512, { scroll: 486, heartK: 0, badge: 5, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
});

/* ---------- kamera: 10 bidikan, TANPA zoom cepat ---------- */
const SHOTS: ShotDef[] = [
  { // 1 — S21: jalan depan warung; tetangga menggerutu, Bimo lewat & ikut panas
    start: 0, end: 88,
    posA: [3.1, 1.55, 8.8], posB: [2.2, 1.48, 8.3],
    lookA: [0.9, 1.05, 4.3], lookB: [0.75, 1.05, 4.32],
    fov: 48,
  },
  { // 2 — S22: mulai dekat Bimo + layar raksasa (penghitung), dolly OUT
    // perlahan ke deretan warga berponsel (BUKAN zoom). Jalur kamera
    // berhenti di celah antar-rumah (QA stills: dinding rumah menutup
    // tepi bingkai bila mundur sampai z 13,8)
    start: 88, end: 183,
    posA: [2.75, 1.6, 6.4], posB: [-0.4, 2.2, 12.0],
    lookA: [0.9, 1.45, -0.1], lookB: [0, 1.0, 4.3],
    mids: [{ at: 0.45, pos: [1.2, 1.8, 9.0], look: [0.3, 1.2, 3.4] }],
    fov: 50,
  },
  { // 3 — S23: meja warung, push-in perlahan ke buku catatan
    start: 183, end: 275,
    posA: [-0.15, 1.5, 4.4], posB: [-1.05, 1.12, 1.75],
    lookA: [-1.6, 0.85, 0.1], lookB: [-1.6, 0.66, 0.24],
    fov: 47,
  },
  { // 4 — S24: ruang keluarga dari TENGGARA (QA stills r2: profil murni
    // memotong TV dari bingkai potret) — Bimo 3/4 belakang + lengan
    // melambai terlihat + TV "KABAR" tetap di bingkai
    start: 275, end: 358,
    posA: [41.9, 1.62, 4.7], posB: [41.5, 1.55, 4.2],
    lookA: [40.0, 1.25, -1.2], lookB: [40.05, 1.25, -1.3],
    fov: 47,
  },
  { // 5 — S25: ruang makan, dinding bayangan — bayangan warga & kelompok
    // bertumpuk menjadi SATU bayangan (identitas menyatu). Kamera lebih
    // tinggi/mundur + bayangan diangkat ke atas kepala (QA stills:
    // bayangan tertutup kepala tokoh pada versi pertama)
    start: 358, end: 434,
    posA: [40, 2.25, 28.6], posB: [40, 2.15, 27.6],
    lookA: [40, 1.35, 21.4], lookB: [40, 1.35, 21.4],
    fov: 47,
  },
  { // 6 — S26: papan poster; E1 perisai hati menyala PENUH (bukti utama)
    start: 434, end: 527,
    posA: [4.6, 1.55, 5.1], posB: [4.45, 1.48, 4.35],
    lookA: [4.5, 1.15, -0.1], lookB: [4.42, 1.12, 0.1],
    fov: 48,
  },
  { // 7 — S27: meja warung, timbangan fakta disingkirkan tangan
    start: 527, end: 605,
    posA: [-0.35, 1.38, 3.3], posB: [-0.6, 1.3, 2.8],
    lookA: [-1.45, 0.8, 0.05], lookB: [-1.5, 0.78, 0.1],
    fov: 47,
  },
  { // 8 — S28: meja warung, menyaring koran (bias konfirmasi)
    start: 605, end: 685,
    posA: [-0.5, 1.4, 3.4], posB: [-0.3, 1.34, 2.9],
    lookA: [-1.6, 0.8, 0.15], lookB: [-1.65, 0.78, 0.2],
    fov: 47,
  },
  { // 9a — S29: jurang dua kubu dari sisi timur, dolly perlahan
    // (kamera ditarik jauh: bingkai potret sempit harus memuat dua kubu)
    start: 685, end: 718,
    posA: [9.8, 2.15, 5.2], posB: [9.0, 2.05, 5.1],
    lookA: [-0.5, 0.85, 5.0], lookB: [-0.5, 0.85, 5.0],
    fov: 52,
  },
  { // 9b — S29 ekor/napas 2: HP Bimo di meja mulai bergetar (jembatan INTI
    // ke Bagian 4 — tumpukan notifikasi mulai dari sini)
    start: 718, end: 780,
    posA: [-0.55, 1.18, 2.2], posB: [-0.7, 1.1, 1.95],
    lookA: [-1.38, 0.7, 0.32], lookB: [-1.38, 0.68, 0.32],
    fov: 47,
  },
];
const shotAt = shotAtFactory(SHOTS);

const walk = (f: number, f0: number, f1: number, a: V3, b: V3) => {
  const k = clamp01((f - f0) / (f1 - f0));
  const p: V3 = [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)];
  const rotY = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const ph = f * 0.52;
  return { p, rotY, legR: Math.sin(ph) * 0.5, legL: Math.sin(ph + Math.PI) * 0.5, bob: Math.abs(Math.sin(ph)) * 0.03, k };
};

const HandPhone: React.FC<{ lit?: boolean }> = ({ lit = true }) => (
  <group>
    <PhoneBody p={[0, 0, 0]} />
    <mesh position={[0, 0, 0.0095]}>
      <planeGeometry args={[0.104, 0.218]} />
      <meshBasicMaterial map={lit ? badNewsTex() : miniFeedTex()} toneMapped={false} />
    </mesh>
  </group>
);

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  const inWarungGeo = f < 275 || f >= 434;

  /* --- S21: tetangga menggerutu; Bimo lewat, menoleh, ikut panas --- */
  const bimoWalk21 = walk(f, 8, 58, [3.6, 0, 4.3], [1.1, 0, 4.32]);
  const bimo21Face: FansFace = f >= 64 ? "angry" : "calm";
  const neighShake = f >= 16 ? Math.sin(f * 0.55) * 0.03 : 0;

  /* --- S22: deretan warga; wajah memanas berurutan --- */
  const rowX = [-5.2, -2.6, 0, 2.6, 5.2];
  const rowShirts = ["#E8833A", "#2D9CDB", "#7a5fb0", "#3FA34D", "#607080"];
  const rowAngryAt = [118, 132, 146, 160, 172];

  /* --- S25: bayangan menyatu --- */
  const mergeK = easeInOutSoft(seg(f, 368, 424));
  const shadowFigs = [
    { x: 39.3, shirt: "#2E7D74" },
    { x: 39.85, shirt: "#E8833A" },
    { x: 40.4, shirt: "#2D9CDB" },
    { x: 40.9, shirt: "#3FA34D" },
  ];

  /* --- S26: perisai E1 utama (jendela luas f448–520) --- */
  const shieldK = f < 448 ? 0 : f < 505 ? seg(f, 448, 505) : Math.max(0.55, 1 - seg(f, 505, 526) * 0.45);
  const bimoWalk26 = walk(f, 434, 458, [1.8, 0, 1.9], [4.35, 0, 0.78]);
  const bimo26Face: FansFace = f >= 472 ? "proud" : f >= 450 ? "angry" : "type";

  /* --- S27: timbangan --- */
  const scaleTilt = -0.17 * seg(f, 545, 565) * (1 - seg(f, 572, 598)) + 0.05 * seg(f, 572, 598);
  const scaleSlide = lerp(0, -0.5, easeInOutSoft(seg(f, 572, 598)));
  const bimo27ArmR = f >= 572 && f < 600 ? -1.5 + Math.sin((f - 572) * 0.22) * 0.12 : -0.55;

  /* --- S29b: HP di meja bergetar, lencana naik 3→7 --- */
  const buzzPhase = (f - 718) % 14;
  const buzzJitter = f >= 718 && buzzPhase < 3 ? Math.sin(f * 3.4) * 0.006 : 0;
  const badge29 = 3 + Math.floor(seg(f, 718, 779) * 4.99);
  const phoneDraw29 = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawFeed(g, W, H, { scroll: 486, heartK: 0, badge: badge29, photo: false, typing: null, sentK: 0, warK: 0, blink: f / 30 });

  const watchDraw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawWatchScreen(g, W, H, { sec: 250 + (f - 88) * 2 });

  return (
    <>
      <color attach="background" args={["#a9cbe9"]} />
      <fog attach="fog" args={["#b8cfe4", 20, 48]} />
      <mesh scale={60} position={[0, 4, 0]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
      </mesh>
      <hemisphereLight args={["#cfe5ff", "#8a7a5f", 0.8]} />
      <directionalLight
        position={[7, 10, 5]} intensity={2.1} color="#ffd9a8" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-15} shadow-camera-right={15}
        shadow-camera-top={15} shadow-camera-bottom={-15}
        shadow-camera-near={1} shadow-camera-far={32}
      />
      <directionalLight position={[-6, 4, -3]} intensity={0.5} color="#bcd2ff" />
      <RigCam pos={camPos} look={camLook} fov={shot.fov} />

      {inWarungGeo && <WarungSet frame={f} />}
      {f >= 88 && f < 183 && <GiantScreen draw={watchDraw} />}

      {/* penjaga warung beraktivitas (dunia ramai) */}
      {(f < 88 || (f >= 434 && f < 527)) && (
        <Fig p={[-3.6, 0, -2.62]} face="keeper" gear={{ kind: "kerudung", color: "#7a4a63" }}
          shirt="#8a5a44" lowerColor="#5d4a68" rotY={0.12}
          armR={-0.72 + Math.sin(f * 0.11) * 0.09} armL={-0.25} headRx={0.06} />
      )}

      {/* ================= S21: MELIHAT ORANG MARAH ================= */}
      {f < 88 && (
        <group>
          {/* tetangga oranye menggerutu pada HP-nya (menghadap kamera) */}
          <group position={[0.2, 0, 4.35]} rotation={[0, neighShake, 0]}>
            <Fig p={[0, 0, 0]} face={f >= 16 ? "angry" : "type"} shirt="#E8833A" lowerColor="#4c4238"
              armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.3} />
          </group>
          <group position={[0.2, 1.02, 4.68]} rotation={[-0.35, 0, 0]}>
            <HandPhone />
          </group>
          {/* Bimo berjalan lewat, berhenti, menoleh, ikut panas */}
          <group position={bimoWalk21.p} rotation={[0, f < 58 ? bimoWalk21.rotY : -1.15, 0]}>
            <Fig p={[0, 0, 0]} face={bimo21Face} shirt="#2E7D74" lowerColor="#5A4632"
              armR={-0.62} armL={-0.1} headRx={f >= 58 ? 0.22 : 0.32}
              legRfwd={f < 58 ? bimoWalk21.legR : 0} legLfwd={f < 58 ? bimoWalk21.legL : 0}
              bobY={f < 58 ? bimoWalk21.bob : 0} />
            <group position={[0.27, 0.8, 0.38]} rotation={[-0.5, 0, 0]}>
              <HandPhone lit={false} />
            </group>
          </group>
        </group>
      )}

      {/* ================= S22: MAKIN MARAH, MAKIN UNTUNG APLIKASI ================= */}
      {f >= 88 && f < 183 && (
        <group>
          {rowX.map((x, i) => (
            <group key={i} position={[x, 0, 4.35]}>
              <Fig p={[0, 0, 0]} face={f >= rowAngryAt[i] ? "angry" : "calm"} shirt={rowShirts[i]} lowerColor="#4c4238"
                armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.36} />
              <group position={[0, 1.02, 0.3]} rotation={[-0.35, 0, 0]}>
                <HandPhone lit={false} />
              </group>
            </group>
          ))}
          {/* Bimo di meja warung menatap layar raksasa (penghitung naik) */}
          <Fig p={[-1.6, 0, -0.42]} face={f >= 100 ? "angry" : "type"} shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={-0.55} armL={-0.5} armRz={-0.2} armLz={0.2} headRx={0.04} headRy={0.35} />
        </group>
      )}

      {/* ================= S23: HUBUNGAN PARASOSIAL (buku catatan) ================= */}
      {f >= 183 && f < 275 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face="type" shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={-0.85 + Math.sin(f * 0.35) * 0.045} armL={-0.45} armRz={-0.25} armLz={0.2}
            headRx={0.42} />
          <NotebookProp p={[-1.6, 0.645, 0.28]} r={[0, 0.25, 0]} />
          {/* pelanggan lain menyeruput kopi (latar hidup) */}
          <Fig p={[-3.7, 0, 0.13]} face="eater" gear={{ kind: "cap", color: "#4a6b8a" }}
            shirt="#b0563a" lowerColor="#6b5136" seated
            armR={-0.82 + Math.sin(f * 0.3) * 0.05} armL={-0.6} headRx={0.24 + Math.sin(f * 0.3) * 0.025} />
        </group>
      )}

      {/* ================= S24: TOKOH TERASA SAHABAT (ruang keluarga) ================= */}
      {f >= 275 && f < 358 && (
        <group>
          <LivingRoomSet p={[40, 0, 0]} />
          <Fig p={[39.42, 0, 0.95]} face="soft" shirt="#2E7D74" lowerColor="#5A4632"
            seated rotY={Math.PI}
            armR={f >= 300 && f < 345 ? -2.2 + Math.sin((f - 300) * 0.45) * 0.3 : -0.52}
            armRz={f >= 300 && f < 345 ? -0.5 : 0}
            armL={-0.2} headRx={-0.04} />
          <Fig p={[40.52, 0, 0.95]} face="smile" shirt="#c96f2e" lowerColor="#4c4238"
            seated rotY={Math.PI} s={0.78} armR={-0.3} armL={-0.3} headRx={-0.02} />
        </group>
      )}

      {/* ================= S25: IDENTITAS MENYATU (bayangan di dinding) ================= */}
      {f >= 358 && f < 434 && (
        <group>
          <FamilyRoomSet p={[40, 0, 24]} />
          {shadowFigs.map((sf, i) => (
            <Fig key={i} p={[sf.x, 0, 22.7]} face="calm" shirt={sf.shirt} lowerColor="#4c4238"
              rotY={Math.PI} armR={-0.15} armL={-0.15} headRx={0.05} />
          ))}
          {/* bayangan-bayangan di dinding utara (z=21,03): mulai terpisah,
              lalu bertumpuk menjadi SATU bayangan besar */}
          {shadowFigs.map((sf, i) => {
            const bx = lerp(sf.x + 0.12, 40.05, mergeK);
            const sc = (1 + mergeK * 0.3) * 1.45;
            return (
              <mesh key={i} position={[bx, 2.0, 21.21]} scale={[sc, sc * 1.25, 1]}>
                <circleGeometry args={[0.34, 20]} />
                <meshBasicMaterial color="#14100c" transparent opacity={0.5 * (1 - mergeK * 0.55)} depthWrite={false} />
              </mesh>
            );
          })}
          {mergeK > 0.05 && (
            <mesh position={[40.05, 2.02, 21.20]} scale={[(1 + mergeK * 0.7) * 1.45, (1.3 + mergeK * 0.8) * 1.45, 1]}>
              <circleGeometry args={[0.36, 20]} />
              <meshBasicMaterial color="#14100c" transparent opacity={0.62 * mergeK} depthWrite={false} />
            </mesh>
          )}
        </group>
      )}

      {/* ================= S26: E1 PERISAI HATI — BUKTI UTAMA ================= */}
      {f >= 434 && f < 527 && (
        <group>
          <group position={bimoWalk26.p} rotation={[0, f < 458 ? bimoWalk26.rotY : 0.12, 0]}>
            <Fig p={[0, 0, 0]} face={bimo26Face} shirt="#2E7D74" lowerColor="#5A4632"
              armR={f >= 458 ? -0.25 : -0.62} armL={f >= 458 ? -0.25 : -0.1}
              armRz={f >= 458 ? -0.85 : 0} armLz={f >= 458 ? 0.85 : 0}
              headRx={f >= 458 ? -0.05 : 0.35}
              legRfwd={f < 458 ? bimoWalk26.legR : 0} legLfwd={f < 458 ? bimoWalk26.legL : 0}
              bobY={f < 458 ? bimoWalk26.bob : 0} />
            {f < 458 && (
              <group position={[0.27, 0.8, 0.38]} rotation={[-0.5, 0, 0]}>
                <HandPhone />
              </group>
            )}
          </group>
          {/* perisai hati menyala di dada Bimo (proses f448–505, jendela
              luas sampai f520 sesuai audit PETA-SUARA) */}
          {f >= 448 && (
            <group position={[bimoWalk26.p[0], 0, bimoWalk26.p[2]]} rotation={[0, 0.12, 0]}>
              <HeartShield p={[0, 1.18, 0.27]} k={shieldK} s={1.15} />
            </group>
          )}
        </group>
      )}

      {/* ================= S27: OTAK MEMBELA, BUKAN MENIMBANG ================= */}
      {f >= 527 && f < 605 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face={f >= 560 ? "angry" : "type"} shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={bimo27ArmR} armL={-0.4} armRz={-0.3} armLz={0.2} headRx={0.3} />
          <group position={[scaleSlide, 0, 0]}>
            <ScaleProp p={[-1.08, 0.635, 0.18]} tilt={scaleTilt} cardK={seg(f, 540, 550)} />
          </group>
          {/* perisai masih menyala redup di dada — otak tetap membela */}
          <HeartShield p={[-1.6, 0.8, -0.16]} k={0.3 + 0.06 * Math.sin(f * 0.2)} s={0.8} />
        </group>
      )}

      {/* ================= S28: BIAS KONFIRMASI (menyaring koran) ================= */}
      {f >= 605 && f < 685 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face="type" shirt="#2E7D74" lowerColor="#5A4632"
            seated
            armR={f >= 655 ? -1.3 + Math.sin((f - 655) * 0.3) * 0.15 : -0.8}
            armL={-0.5} armRz={-0.25} armLz={0.2} headRx={f >= 612 && f < 650 ? 0.18 : 0.36} />
          <NewsStackSet p={[-1.95, 0.635, 0.32]} kept={f >= 650} tossed={f >= 676 ? 2 : f >= 662 ? 1 : 0} />
          {/* koran yang sedang dibaca di depan dada (f612–648) */}
          {f >= 612 && f < 650 && (
            <mesh position={[-1.6, 1.06, 0.02]} rotation={[-0.35, 0.1, 0]}>
              <planeGeometry args={[0.44, 0.33]} />
              <meshBasicMaterial map={ctex("fans3-paper-held", 256, 192, (g) => {
                g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 192);
                g.fillStyle = "#26314B"; g.font = "900 25px Arial, sans-serif"; g.textAlign = "center";
                g.fillText("KORAN PAGI", 128, 34); g.fillRect(14, 46, 228, 3);
                g.fillStyle = "#39434f"; g.font = "900 19px Arial, sans-serif";
                g.fillText("HARGA POKOK NAIK?", 128, 72);
                g.fillStyle = "#9aa4ae";
                for (let i = 0; i < 5; i++) g.fillRect(16, 88 + i * 18, i % 2 ? 200 : 224, 7);
              })} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}

      {/* ================= S29a: JURANG DUA KUBU ================= */}
      {f >= 685 && f < 718 && (
        <group>
          <GorgeSet p={[0, 0, 5.0]} />
          {/* kubu oranye (utara) */}
          {[[-2.0, "#E8833A"], [-1.35, "#E8833A"], [-2.65, "#d97a25"]].map(([x, col], i) => (
            <Fig key={i} p={[x as number, 0, 3.25]} face="angry" shirt={col as string} lowerColor="#4c4238"
              rotY={0.15 * (i - 1)}
              armR={i === 1 && f >= 700 ? -1.9 : -0.35} armL={-0.35} armRz={-0.55} armLz={0.55} headRx={0.05} />
          ))}
          {/* kubu biru (selatan) */}
          {[[2.0, "#2D9CDB"], [1.35, "#2D9CDB"], [2.65, "#2478a8"]].map(([x, col], i) => (
            <Fig key={i} p={[x as number, 0, 6.75]} face="angry" shirt={col as string} lowerColor="#4c4238"
              rotY={Math.PI + 0.15 * (i - 1)}
              armR={-0.35} armL={i === 1 && f >= 706 ? -1.9 : -0.35} armRz={-0.55} armLz={0.55} headRx={0.05} />
          ))}
        </group>
      )}

      {/* ================= S29b: HP MULAI BERGETAR (jembatan ke Bag.4) ================= */}
      {f >= 718 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face="sad" shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={-0.4} armL={-0.4} armRz={-0.2} armLz={0.2} headRx={0.34} />
          <TablePhone p={[-1.32, 0.665, 0.34]} rotY={0.5} jitter={buzzJitter} draw={phoneDraw29} />
        </group>
      )}
    </>
  );
};

const FansBagian3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cbe9" }}>
      <ThreeCanvas
        width={1080} height={1920} shadows
        camera={{ fov: 50, position: [2, 1.7, 5], near: 0.1, far: 160 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.06;
        }}
      >
        <Scene frame={frame} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export default FansBagian3;
