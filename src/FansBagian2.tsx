import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, easeInOutSoft, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig, PhoneBody, type FansFace } from "./figures2";
import { drawFeed, drawAlgo, drawNewsCard, drawSilhouette } from "./screens2";
import { WarungSet, GiantScreen, posterTex } from "./world2";
import { LivingRoomSet, FamilyRoomSet, TerraceSet, MotorBike } from "./sets2";

// ============================================================
// FANS TOKOH POLITIK — BAGIAN 2 (S11–S20) versi GEROBAK 3D.
// 883 frame lokal (global 923–1805; 30,7667–60,20 dtk master
// terkunci). Baseline = Bagian 1 v1 yang DITERIMA + semua
// koreksi Falken: TANPA zoom cepat (khususnya awal bagian),
// celana model benar (figures2 v2), plakat Gen kecil di TENGAH
// papan warung (world2 v2), ikon Gen di launcher bila HP tampil.
// Arahan 6 Des 01:46: DUNIA LEBIH RAMAI + KAMERA LEBIH
// SINEMATIK (dolly/arc berparalaks, push-in perlahan, sudut
// bermakna, komposisi berlapis; cut keras antar-adegan tetap).
// Setiap kalimat = tindakan literal tokohnya.
//   S11 wajah tokoh di layar tiap hari (TV → warung)
//   S12 foto dipajang, kaus dipakai bangga
//   S13 grup keluarga retak di meja makan
//   S14 begadang membela (malam, jam berputar, tetangga padam)
//   S15 SISIPAN R1 realistis: kerumunan euforia (AI, label!)
//   S16 semua dipercepat medsos (jalan pagi, semua ber-HP)
//   S17 berita buruk menyebar dalam detik (estafet cahaya)
//   S18 SISIPAN R2 realistis: HP + komentar marah (AI, label!)
//   S19 algoritma mengangkat yang paling memancing emosi
//   S20 kemarahan menular dari layar ke layar
// ============================================================

const TOTAL = 883;

const skyTex = () => ctex("fans-sky", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#6ea3dd"); grd.addColorStop(0.55, "#a9cbe9"); grd.addColorStop(1, "#dcecf7");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
});

const miniFeedTex = () => ctex("fans2-mini-feed", 256, 512, (g) => {
  drawFeed(g, 256, 512, { scroll: 210, heartK: 0, badge: 2, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
});
const badNewsTex = () => ctex("fans2-badnews", 256, 512, (g) => {
  drawFeed(g, 256, 512, { scroll: 486, heartK: 0, badge: 5, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
});
const newsCardTex = () => ctex("fans2-newscard", 256, 168, (g) => drawNewsCard(g, 256, 168));
const printTex = () => ctex("fans2-print", 256, 288, (g) => {
  g.clearRect(0, 0, 256, 288);
  drawSilhouette(g, 128, 112, 118, "#26314B");
  g.fillStyle = "#26314B"; g.font = "900 44px Arial, sans-serif";
  g.textAlign = "center"; g.fillText("IDOLA", 128, 224);
});

/* ---------- kamera: 10 bidikan sinematik, TANPA zoom cepat ---------- */
const SHOTS: ShotDef[] = [
  { // 1a — S11: ruang keluarga, dolly-in perlahan ke TV (lapisan: tanaman–sofa–TV)
    // QA stills: kamera pertama terlalu dekat (kepala menutupi TV) — ditarik mundur
    start: 0, end: 43,
    posA: [37.3, 1.75, 5.6], posB: [37.7, 1.66, 5.05],
    lookA: [40.35, 1.25, -1.5], lookB: [40.3, 1.3, -1.65],
    fov: 46,
  },
  { // 1b — S11: warung, arc perlahan ke layar raksasa (Bimo masuk bingkai kiri)
    start: 43, end: 86,
    posA: [2.1, 1.62, 6.1], posB: [1.65, 1.52, 5.35],
    lookA: [-0.5, 1.35, -0.2], lookB: [-0.1, 1.5, -0.15],
    fov: 48,
  },
  { // 2 — S12: depan rumah, dolly menyamping berparalaks mengikuti Dedi
    // QA stills: kamera pertama menabrak Dedi di akhir bidikan — dijauhkan
    start: 86, end: 184,
    posA: [0.0, 1.45, 5.2], posB: [0.7, 1.5, 5.9],
    lookA: [2.9, 1.3, 10.2], lookB: [3.05, 1.15, 9.0],
    fov: 47,
  },
  { // 3a — S13: meja makan dari sisi BARAT ruangan, keempatnya terbaca
    // mengelilingi meja (QA stills: sudut ruangan selalu menabrak kepala
    // ibu yang duduk di kursi barat-laut — sisi barat adalah satu-satunya
    // sumbu bebas)
    start: 184, end: 246,
    posA: [35.9, 1.8, 24.7], posB: [36.3, 1.74, 24.55],
    lookA: [40.8, 0.9, 23.9], lookB: [40.6, 0.92, 23.95],
    fov: 47,
  },
  { // 3b — S13: sudut tenggara — dua anggota keluar dari dua pintu
    start: 246, end: 281,
    posA: [42.8, 1.8, 27.2], posB: [42.4, 1.72, 26.6],
    lookA: [39.9, 0.95, 23.95], lookB: [40.0, 0.95, 24.0],
    fov: 47,
  },
  { // 4 — S14: teras malam, kamera lurus dari selatan: wajah Rudi diterangi
    // HP terbaca frontal, rumah tetangga menyala TEPAT di latar belakang
    // sumbu pandang (bingkai potret sempit — latar harus se-sumbu)
    start: 281, end: 351,
    posA: [79.7, 1.62, 7.7], posB: [80.1, 1.55, 7.0],
    lookA: [80.15, 1.02, -0.4], lookB: [80.1, 1.0, -0.2],
    fov: 47,
  },
  { // 6 — S16: jalan pagi, tracking dolly dari SELATAN jalan sejajar Bimo
    // (QA stills: sudut pertama hanya memperlihatkan punggung Bimo memenuhi
    // bingkai — kini tiga-perempat depan, wajah + HP terbaca)
    start: 445, end: 539,
    posA: [4.2, 1.6, 8.6], posB: [-3.4, 1.55, 8.0],
    lookA: [6.3, 1.02, 4.25], lookB: [-0.8, 1.0, 3.55],
    fov: 50,
  },
  { // 7 — S17: estafet berita, dolly menyamping mengikuti cahaya
    start: 539, end: 612,
    posA: [-7.8, 1.52, 7.9], posB: [-1.6, 1.46, 7.5],
    lookA: [-1.0, 1.02, 4.35], lookB: [2.6, 1.02, 4.35],
    fov: 48,
  },
  { // 9 — S19: warung, arc + push perlahan ke layar algoritma (warga di depan = lapisan)
    start: 722, end: 814,
    posA: [2.7, 1.72, 6.9], posB: [1.5, 1.56, 5.7],
    lookA: [0.6, 1.65, -0.15], lookB: [0.85, 1.72, -0.15],
    fov: 49,
  },
  { // 10 — S20: deretan warga, dolly menyusuri barisan dari jarak tetap
    // (QA stills: dolly pertama menabrak Bimo di tengah menjadi close-up
    // wajah — kini jarak konstan ±5 m, barisan terbaca utuh)
    start: 814, end: 883,
    posA: [-7.4, 1.35, 9.6], posB: [6.4, 1.5, 9.6],
    lookA: [-2.6, 1.0, 4.55], lookB: [2.6, 1.02, 4.55],
    fov: 50,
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

/* HP di tangan tokoh (bodi + layar statis) */
const HandPhone: React.FC<{ lit?: boolean; jitter?: number }> = ({ lit = true, jitter = 0 }) => (
  <group position={[jitter, 0, 0]}>
    <PhoneBody p={[0, 0, 0]} />
    <mesh position={[0, 0, 0.0095]}>
      <planeGeometry args={[0.104, 0.218]} />
      <meshBasicMaterial map={lit ? badNewsTex() : miniFeedTex()} toneMapped={false} />
    </mesh>
  </group>
);

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const night = f >= 281 && f < 351;
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  const inWarungGeo = (f >= 43 && f < 281) || f >= 445;
  const typingArms = {
    armR: -1.0 + Math.sin(f * 1.9) * 0.05,
    armL: -1.0 + Math.sin(f * 1.9 + Math.PI) * 0.05,
  };

  /* --- S12 Dedi: fase-fase literal --- */
  const dediY = f < 132 ? 0.42 : lerp(0.42, 0, easeInOutSoft(seg(f, 132, 140)));
  const dediWalk = walk(f, 158, 183, [3.0, 0, 10.0], [3.3, 0, 7.9]);
  const dediPos: V3 = f < 146 ? [3.0, dediY, f < 132 ? 10.3 : lerp(10.3, 10.0, seg(f, 132, 146))]
    : f < 158 ? [3.0, 0, 10.0] : dediWalk.p;
  const dediRotY = f < 132 ? Math.PI : f < 146 ? lerp(Math.PI, 3.0, seg(f, 132, 146)) : f < 158 ? 3.0 : dediWalk.rotY;
  const hammering = f >= 90 && f < 127;
  const dediArmR = hammering ? -2.0 + Math.sin(f * 1.5) * 0.28 : f >= 158 ? -0.25 : f >= 146 ? -1.2 : -0.35;
  const dediArmL = f >= 158 ? -0.25 : f >= 146 ? -1.2 : -0.55;

  /* --- S13 keluarga --- */
  const buzz13 = f >= 216 && f < 223 ? Math.sin(f * 2.6) * 0.006 : 0;
  const fatherFace: FansFace = f >= 224 ? "angry" : "calm";
  const uncleFace: FansFace = f >= 231 ? "angry" : "calm";
  const fatherWalk = walk(f, 250, 280, [39.1, 0, 24.7], [37.3, 0, 24.3]);
  const uncleWalk = walk(f, 252, 280, [40.9, 0, 23.3], [42.6, 0, 23.7]);

  /* --- S14 malam --- */

  /* --- S16 Bimo + motor --- */
  const bimoWalk = walk(f, 445, 532, [6.5, 0, 4.3], [-0.6, 0, 3.6]);
  const motorX = lerp(-13.5, 13.5, seg(f, 466, 524));

  /* --- S17 estafet --- */
  const relayX = [-6, -3, 0, 3, 6];
  const litStart = [541, 559, 573, 587, 601];
  const hopIdx = Math.min(3, Math.max(0, Math.floor((f - 545) / 14)));
  const hopT = clamp01((f - 545 - hopIdx * 14) / 14);
  const cardPos: V3 = [
    lerp(relayX[hopIdx], relayX[hopIdx + 1], hopT),
    1.06 + Math.sin(hopT * Math.PI) * 0.38,
    4.62,
  ];
  const cardVisible = f >= 545 && f < 607;

  /* --- S20 barisan marah --- */
  const rowX = [-5.2, -2.6, 0, 2.6, 5.2];
  const buzzAt = [822, 834, 846, 858, 870];
  const rowShirts = ["#E8833A", "#2D9CDB", "#2E7D74", "#3FA34D", "#607080"];
  const rowFaces: FansFace[] = rowX.map((_, i) => (f >= buzzAt[i] + 3 ? "angry" : "calm"));

  const algoDraw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawAlgo(g, W, H, { rise: seg(f, 738, 796), pulse: f / 30 });
  const photoDraw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawFeed(g, W, H, { scroll: 972, heartK: 1, badge: 2, photo: true, typing: null, sentK: 0, warK: 0, blink: f / 30 });

  return (
    <>
      <color attach="background" args={[night ? "#141c2c" : "#a9cbe9"]} />
      <fog attach="fog" args={night ? ["#1d2739", 18, 55] : ["#b8cfe4", 20, 48]} />
      <mesh scale={60} position={[0, 4, 0]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} color={night ? "#2c3a55" : "#ffffff"} />
      </mesh>
      <hemisphereLight args={night ? ["#5a6c94", "#2c2620", 0.35] : ["#cfe5ff", "#8a7a5f", 0.8]} />
      <directionalLight
        position={night ? [-6, 10, 3] : [7, 10, 5]} intensity={night ? 0.35 : 2.1}
        color={night ? "#9db8e8" : "#ffd9a8"} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-15} shadow-camera-right={15}
        shadow-camera-top={15} shadow-camera-bottom={-15}
        shadow-camera-near={1} shadow-camera-far={32}
      />
      <directionalLight position={[-6, 4, -3]} intensity={night ? 0.12 : 0.5} color="#bcd2ff" />
      <RigCam pos={camPos} look={camLook} fov={shot.fov} />

      {/* ================= S11a: RUANG KELUARGA + TV ================= */}
      {f < 43 && (
        <group>
          <LivingRoomSet p={[40, 0, 0]} />
          <Fig p={[39.42, 0, 0.95]} face="calm" shirt="#8a5a44" lowerColor="#5A4632"
            seated rotY={Math.PI} armR={-0.52} armL={-0.2} headRx={-0.04} />
          <Fig p={[40.52, 0, 0.95]} face="calm" shirt="#c96f2e" lowerColor="#4c4238"
            seated rotY={Math.PI} s={0.78} armR={-0.3} armL={-0.3} headRx={-0.02} />
        </group>
      )}

      {/* ================= GEOGRAFI WARUNG/JALAN ================= */}
      {inWarungGeo && <WarungSet frame={f} />}
      {((f >= 43 && f < 86) || (f >= 722 && f < 814)) && (
        <GiantScreen draw={f < 86 ? photoDraw : algoDraw} />
      )}

      {/* penghuni warung: penjaga di kedua jendela; pemakan hanya S11b
          (di S19 kursi meja kedua diisi warga biru di blok S19) */}
      {(f >= 43 && f < 86) || (f >= 722 && f < 814) ? (
        <group>
          <Fig p={[-3.6, 0, -2.62]} face="keeper" gear={{ kind: "kerudung", color: "#7a4a63" }}
            shirt="#8a5a44" lowerColor="#5d4a68" rotY={0.12}
            armR={-0.72 + Math.sin(f * 0.11) * 0.09} armL={-0.25} headRx={0.06} />
          {f < 86 && (
            <Fig p={[-3.7, 0, 0.13]} face="eater" gear={{ kind: "cap", color: "#4a6b8a" }}
              shirt="#b0563a" lowerColor="#6b5136" seated
              armR={-0.82 + Math.sin(f * 0.3) * 0.05} armL={-0.6} headRx={0.24 + Math.sin(f * 0.3) * 0.025} />
          )}
        </group>
      ) : null}

      {/* ================= S11b: Bimo menatap layar raksasa ================= */}
      {f >= 43 && f < 86 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face="soft" shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={-0.55} armL={-0.5} armRz={-0.2} armLz={0.2} headRx={0.02} headRy={0.35} />
          <group position={[-1.48, 0.68, 0.06]} rotation={[-1.1, 0.3, 0]}>
            <PhoneBody p={[0, 0, 0]} />
            <mesh position={[0, 0, 0.0095]}>
              <planeGeometry args={[0.104, 0.218]} />
              <meshBasicMaterial map={miniFeedTex()} toneMapped={false} />
            </mesh>
          </group>
          {/* pelanggan ketiga menyeruput kopi (dunia ramai) */}
          <Fig p={[-4.38, 0, 0.78]} face="eater" shirt="#4a7fa5" lowerColor="#4c4238"
            seated rotY={Math.PI} armR={-0.55 - 0.5 * ((Math.sin(f * 0.045) + 1) / 2)} armL={-0.35}
            headRx={0.18 + Math.sin(f * 0.045) * 0.05} />
        </group>
      )}

      {/* ================= S12: Dedi memasang poster + memakai kaus ================= */}
      {f >= 86 && f < 184 && (
        <group>
          {/* cahaya isi dari arah jalan: muka rumah menghadap utara sehingga
              backlit dari matahari utama — tanpa ini adegan S12 gelap total */}
          <pointLight position={[3.0, 2.3, 8.2]} color="#ffe3c0" intensity={26} distance={11} decay={1.7} />
          {/* peti tumpuan */}
          <mesh position={[3.0, 0.21, 10.3]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.42, 0.52]} />
            <meshStandardMaterial color="#8a6540" roughness={0.95} />
          </mesh>
          {/* poster menempel di dinding rumah (muncul saat dipalu);
              x=3,0 = di antara dua jendela, tidak tumpang-tindih */}
          {f >= 88 && (
            <mesh position={[3.0, 1.66, 10.86]} rotation={[0, Math.PI, 0.05 * (1 - seg(f, 88, 110))]}
              scale={0.7 + 0.3 * seg(f, 88, 96)}>
              <planeGeometry args={[0.88, 1.1]} />
              <meshBasicMaterial map={posterTex()} toneMapped={false} />
            </mesh>
          )}
          <group position={dediPos} rotation={[0, dediRotY, 0]}>
            <Fig p={[0, 0, 0]} face={f >= 146 ? "proud" : "calm"} gear={{ kind: "cap", color: "#E8833A" }}
              shirt="#E8833A" lowerColor="#4c4238"
              armR={dediArmR} armL={dediArmL} armRz={f >= 158 ? -0.85 : 0} armLz={f >= 158 ? 0.85 : 0}
              headRx={f >= 158 ? -0.06 : 0.1}
              legRfwd={f >= 158 ? dediWalk.legR : 0} legLfwd={f >= 158 ? dediWalk.legL : 0}
              bobY={f >= 158 ? dediWalk.bob : 0} />
            {/* cetakan siluet di kaus (muncul saat kaus dipakai, f>=152);
                ditaruh di dada (y 1,33) agar tidak tertelan pinggang celana */}
            {f >= 152 && (
              <mesh position={[0, 1.33, 0.218]} scale={0.6 + 0.4 * seg(f, 152, 160)}>
                <planeGeometry args={[0.32, 0.36]} />
                <meshBasicMaterial map={printTex()} toneMapped={false} transparent />
              </mesh>
            )}
          </group>
        </group>
      )}

      {/* ================= S13: MEJA MAKAN KELUARGA ================= */}
      {f >= 184 && f < 281 && (
        <group>
          <FamilyRoomSet p={[40, 0, 24]} />
          {/* ibu (utara-barat) + kakek (utara-timur): tetap duduk di kedua sudut */}
          <Fig p={[39.32, 0, 23.08]} face={f >= 230 ? "sad" : "calm"} gear={{ kind: "kerudung", color: "#7a4a63" }}
            shirt="#8a5a44" lowerColor="#5d4a68" seated armR={-0.3} armL={-0.3}
            headRx={f >= 246 ? 0.14 : 0.05} headRy={f >= 184 && f < 246 ? Math.sin(f * 0.05) * 0.2 : 0} />
          <Fig p={[40.68, 0, 23.08]} face="calm" gear={{ kind: "peci" }}
            shirt="#6b5136" lowerColor="#4c4238" seated armR={-0.25} armL={-0.25}
            headRy={f >= 226 ? Math.sin(f * 0.08) * 0.07 : 0} headRx={0.08} />
          {f < 246 ? (
            <group>
              {/* ayah (oranye) + paman (biru) duduk membaca HP */}
              <Fig p={[39.32, 0, 24.92]} face={fatherFace} shirt="#E8833A" lowerColor="#4c4238"
                seated rotY={Math.PI} armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.38} />
              <Fig p={[40.68, 0, 24.92]} face={uncleFace} shirt="#2D9CDB" lowerColor="#4c4238"
                seated rotY={Math.PI} armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.38} />
              <group position={[39.32 + buzz13, 0.72, 24.56]} rotation={[-0.5, Math.PI, 0]}>
                <HandPhone lit={false} />
              </group>
              <group position={[40.68 - buzz13, 0.72, 24.56]} rotation={[-0.5, Math.PI, 0]}>
                <HandPhone lit={false} />
              </group>
            </group>
          ) : (
            <group>
              {/* keduanya berdiri & keluar dari pintu berlawanan sambil menatap HP */}
              <group position={fatherWalk.p} rotation={[0, fatherWalk.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="angry" shirt="#E8833A" lowerColor="#4c4238"
                  armR={-0.62} armL={-0.1} headRx={0.4}
                  legRfwd={fatherWalk.legR} legLfwd={fatherWalk.legL} bobY={fatherWalk.bob} />
                <group position={[0.27, 0.8, 0.38]} rotation={[-0.5, 0, 0]}>
                  <HandPhone lit={false} />
                </group>
              </group>
              <group position={uncleWalk.p} rotation={[0, uncleWalk.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="angry" shirt="#2D9CDB" lowerColor="#4c4238"
                  armR={-0.62} armL={-0.1} headRx={0.4}
                  legRfwd={uncleWalk.legR} legLfwd={uncleWalk.legL} bobY={uncleWalk.bob} />
                <group position={[0.27, 0.8, 0.38]} rotation={[-0.5, 0, 0]}>
                  <HandPhone lit={false} />
                </group>
              </group>
            </group>
          )}
        </group>
      )}

      {/* ================= S14: TERAS MALAM — begadang membela ================= */}
      {f >= 281 && f < 351 && (
        <group>
          <TerraceSet p={[80, 0, 0]} frame={f} />
          {/* tanah malam (tanpa ini separuh bawah bingkai kosong gelap) */}
          <mesh position={[80, -0.02, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[46, 34]} />
            <meshStandardMaterial color="#182233" roughness={1} />
          </mesh>
          {/* CATATAN QA: rumah tetangga + jendela padam DICOBA 3 putaran
              stills — selalu tertutup atap teras Rudi dalam bingkai potret
              sempit (sudut horizontal hanya ±13°). Elemen dipotong;
              berlalunya malam dibaca dari jam berputar + wajah mengantuk +
              cahaya HP (tindakan utama kalimat tetap literal). */}
          {/* bulan */}
          <mesh position={[87, 8.2, -32]}>
            <circleGeometry args={[1.05, 24]} />
            <meshBasicMaterial color="#e8eefc" toneMapped={false} fog={false} />
          </mesh>
          <mesh position={[87, 8.2, -31.4]}>
            <circleGeometry args={[1.5, 24]} />
            <meshBasicMaterial color="#aebfd8" transparent opacity={0.25} toneMapped={false} fog={false} />
          </mesh>
          <Fig p={[80, 0, 0.35]} face="sleepy" shirt="#4a7fa5" lowerColor="#4c4238"
            seated {...typingArms} armRz={-0.2} armLz={0.2} headRx={0.42} />
          <group position={[80, 0.68, 0.88]} rotation={[-0.5, 0, 0]}>
            <PhoneBody p={[0, 0, 0]} />
            <mesh position={[0, 0, 0.0095]}>
              <planeGeometry args={[0.104, 0.218]} />
              <meshBasicMaterial map={miniFeedTex()} toneMapped={false} />
            </mesh>
          </group>
          <pointLight position={[80, 0.95, 1.05]} color="#aebfd8" intensity={2.4} distance={2.8} decay={1.8} />
        </group>
      )}

      {/* ================= S16: JALAN PAGI — semua ber-HP ================= */}
      {f >= 445 && f < 539 && (
        <group>
          <group position={bimoWalk.p} rotation={[0, bimoWalk.rotY, 0]}>
            <Fig p={[0, 0, 0]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
              armR={-0.62} armL={-0.1} headRx={0.35}
              legRfwd={bimoWalk.legR} legLfwd={bimoWalk.legL} bobY={bimoWalk.bob} />
            <group position={[0.27, 0.8, 0.38]} rotation={[-0.5, 0, 0]}>
              <HandPhone lit={false} />
            </group>
          </group>
          {/* warga latar: ibu di teras seberang menatap HP */}
          <Fig p={[3.2, 0, 10.3]} face="victim" gear={{ kind: "kerudung", color: "#5e7a4a" }}
            shirt="#7a8a4a" lowerColor="#5d4a68" rotY={Math.PI} armR={-0.85} armL={-0.85} armRz={-0.2} armLz={0.2} headRx={0.38} />
          {/* pria duduk di motor parkir, main HP */}
          <Fig p={[2.9, 0.27, 2.0]} face="type" gear={{ kind: "cap", color: "#333333" }}
            shirt="#607080" lowerColor="#4c4238" seated rotY={0.55}
            armR={-0.95} armL={-0.95} armRz={-0.2} armLz={0.2} headRx={0.4} />
          {/* dua pria berbincang pelan dekat papan poster */}
          <Fig p={[5.6, 0, 0.4]} face="calm" shirt="#b0563a" lowerColor="#6b5136" rotY={-0.7}
            armR={-0.4 + Math.sin(f * 0.05) * 0.15} armL={-0.15} headRx={0.05} />
          <Fig p={[6.35, 0, 1.15]} face="smile" gear={{ kind: "cap", color: "#4a6b8a" }}
            shirt="#3FA34D" lowerColor="#4c4238" rotY={2.25}
            armR={-0.15} armL={-0.45 + Math.sin(f * 0.05 + 2) * 0.15} headRx={0.05} />
          {/* anak duduk di trotoar main HP */}
          <Fig p={[-5.6, -0.31, 3.3]} face="type" shirt="#F2C94C" lowerColor="#4c4238" s={0.8}
            seated rotY={0.3} armR={-0.95} armL={-0.95} armRz={-0.2} armLz={0.2} headRx={0.42} />
          {/* motor melintas di belakang (paralaks) */}
          {f >= 466 && f < 524 && (
            <group position={[motorX, Math.sin(f * 1.3) * 0.008, 3.55]}>
              <MotorBike p={[0, 0, 0]} />
              <Fig p={[-0.05, 0.27, 0]} face="calm" gear={{ kind: "cap", color: "#B8452F" }}
                shirt="#33526b" lowerColor="#333a44" seated rotY={Math.PI / 2}
                armR={-0.9} armL={-0.9} headRx={0.12} />
            </group>
          )}
        </group>
      )}

      {/* ================= S17: ESTAFET BERITA ================= */}
      {f >= 539 && f < 612 && (
        <group>
          {relayX.map((x, i) => {
            const lit = f >= litStart[i];
            const face: FansFace = f >= litStart[i] + 14 ? "angry" : lit ? "shock" : "calm";
            const headRx = lit && f < litStart[i] + 10 ? 0.14 : 0.38;
            return (
              <group key={i} position={[x, 0, 4.35]}>
                <Fig p={[0, 0, 0]} face={face} shirt={rowShirts[i]} lowerColor="#4c4238"
                  armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={headRx} />
                <group position={[0, 1.02, 0.3]} rotation={[-0.35, 0, 0]}>
                  <PhoneBody p={[0, 0, 0]} />
                  <mesh position={[0, 0, 0.0095]}>
                    <planeGeometry args={[0.104, 0.218]} />
                    <meshBasicMaterial map={lit ? badNewsTex() : miniFeedTex()} toneMapped={false} />
                  </mesh>
                </group>
              </group>
            );
          })}
          {/* kartu berita bercahaya melompat dari HP ke HP */}
          {cardVisible && (
            <group position={cardPos}>
              <mesh>
                <planeGeometry args={[0.52, 0.34]} />
                <meshBasicMaterial color="#ffd76a" transparent opacity={0.35} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, 0.006]}>
                <planeGeometry args={[0.42, 0.28]} />
                <meshBasicMaterial map={newsCardTex()} toneMapped={false} />
              </mesh>
              <pointLight color="#ffca7a" intensity={3} distance={3.2} decay={1.8} />
            </group>
          )}
        </group>
      )}

      {/* ================= S19: ALGORITMA di layar raksasa ================= */}
      {f >= 722 && f < 814 && (
        <group>
          <Fig p={[-1.6, 0, -0.42]} face={f >= 780 ? "angry" : "type"} shirt="#2E7D74" lowerColor="#5A4632"
            seated armR={-0.55} armL={-0.5} armRz={-0.2} armLz={0.2} headRx={0.1} headRy={0.32} />
          {/* warga oranye berdiri menunjuk layar */}
          <Fig p={[2.35, 0, 1.9]} face={f >= 770 ? "angry" : "shock"} shirt="#E8833A" lowerColor="#4c4238"
            rotY={-1.9} armR={-1.9} armL={-0.2} headRx={-0.12} />
          {/* warga biru di meja kedua ikut memanas lewat HP-nya */}
          <Fig p={[-3.7, 0, 0.13]} face={f >= 790 ? "angry" : "calm"} shirt="#2D9CDB" lowerColor="#4c4238"
            seated armR={-0.95} armL={-0.95} armRz={-0.2} armLz={0.2} headRx={0.4} />
          <group position={[-3.7, 0.72, 0.5]} rotation={[-0.5, 0, 0]}>
            <HandPhone />
          </group>
        </group>
      )}

      {/* ================= S20: KEMARAHAN MENULAR SEPANJANG BARISAN ================= */}
      {f >= 814 && (
        <group>
          {rowX.map((x, i) => {
            const buzz = buzzAt[i];
            const jit = f >= buzz && f < buzz + 6 ? Math.sin(f * 3.2) * 0.008 : 0;
            return (
              <group key={i} position={[x, 0, 4.55]}>
                <Fig p={[0, 0, 0]} face={rowFaces[i]} shirt={rowShirts[i]} lowerColor="#4c4238"
                  armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2}
                  headRx={f >= buzz + 3 ? 0.12 : 0.38} />
                <group position={[jit, 1.02, 0.3]} rotation={[-0.35, 0, 0]}>
                  <HandPhone lit={false} />
                </group>
              </group>
            );
          })}
        </group>
      )}
    </>
  );
};

const FansBagian2: React.FC = () => {
  const frame = useCurrentFrame();
  const isR1 = frame >= 351 && frame < 445;
  const isR2 = frame >= 612 && frame < 722;
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cbe9" }}>
      {isR1 || isR2 ? (
        <AbsoluteFill>
          <Img
            src={staticFile(isR1 ? "fans/insert-r1.jpg" : "fans/insert-r2.jpg")}
            style={{
              width: "100%", height: "100%", objectFit: "cover",
              transform: `scale(${isR1 ? 1 + 0.07 * seg(frame, 351, 444) : 1.02 + 0.08 * seg(frame, 612, 721)})`,
            }}
          />
        </AbsoluteFill>
      ) : (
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
      )}
    </AbsoluteFill>
  );
};

export default FansBagian2;
