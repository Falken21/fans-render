import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, easeInOutSoft, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig, PhoneBody, type FansFace } from "./figures2";
import { drawFeed, drawSilhouette } from "./screens2";
import { drawNewsArticle, bubbleTex } from "./screens3";
import { WarungSet, GiantScreen, posterTex } from "./world2";
import { GorgeSet, PolicyBoard, HeadRewardViz, TablePhone } from "./sets3";
import { DynTex } from "./screens2";

// ============================================================
// FANS TOKOH POLITIK — BAGIAN 4 (S30–S40) versi GEROBAK 3D.
// 1048 frame lokal (global 2586–3633; 86,20–121,12 dtk master
// terkunci). Isi: blok SOLUSI utuh (S30 jeda 10 detik — INTI
// berhenti di ponsel yang sama; S31 pisahkan harga diri; S32
// baca berita utuh + cek sumber; S33 E3 JEMBATAN dibangun —
// proses mulai akhir S32 sesuai penanganan visual yang
// disetujui Falken; S34 tokoh tetap manusia; S35 kritik
// kebijakan; S36 bela yang benar) + napas 3 + ekstensi penutup
// E4 (S37–S40: sains berkomentar → pertanyaan pemancing).
// Baseline Bagian 2/3. TANPA SFX lucu di blok solusi.
// ============================================================

const TOTAL = 1048;

const skyTex = () => ctex("fans-sky", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#6ea3dd"); grd.addColorStop(0.55, "#a9cbe9"); grd.addColorStop(1, "#dcecf7");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
});
const printTex = () => ctex("fans4-print", 256, 288, (g) => {
  g.clearRect(0, 0, 256, 288);
  drawSilhouette(g, 128, 112, 118, "#26314B");
  g.fillStyle = "#26314B"; g.font = "900 44px Arial, sans-serif";
  g.textAlign = "center"; g.fillText("IDOLA", 128, 224);
});

/* ---------- kamera: 13 bidikan, TANPA zoom cepat ---------- */
const SHOTS: ShotDef[] = [
  { // 1 — S30: meja warung; HP bergetar → diletakkan → jeda → minum
    start: 0, end: 86,
    posA: [-0.5, 1.15, 2.3], posB: [-1.15, 1.5, 4.35],
    lookA: [-1.45, 0.72, 0.3], lookB: [-2.3, 1.0, -1.05],
    mids: [{ at: 0.55, pos: [-0.85, 1.38, 3.6], look: [-1.95, 0.95, -0.5] }],
    fov: 47,
  },
  { // 2 — S31: melepas kaus idola, melipat, memakai kaus sendiri
    // (tokoh digeser ke barat: semak warung menutupi kakinya di stills v1)
    start: 86, end: 169,
    posA: [0.55, 1.52, 4.7], posB: [0.48, 1.46, 4.15],
    lookA: [0.4, 1.05, 1.2], lookB: [0.4, 1.02, 1.2],
    fov: 47,
  },
  { // 3 — S32: membaca artikel UTUH di layar raksasa + cek sumber
    start: 169, end: 235,
    posA: [2.7, 1.72, 6.9], posB: [1.6, 1.58, 5.8],
    lookA: [0.6, 1.65, -0.15], lookB: [0.85, 1.7, -0.15],
    fov: 49,
  },
  { // 3b — akhir S32: Bimo mengambil papan di tepi jurang (proses
    // jembatan DIMULAI di sini — penanganan visual S33 yang disetujui)
    start: 235, end: 253,
    posA: [3.5, 1.5, 2.1], posB: [3.3, 1.45, 2.3],
    lookA: [0.9, 0.6, 3.9], lookB: [0.9, 0.62, 3.95],
    fov: 48,
  },
  { // 4 — S33: papan diturunkan, Bimo menyeberang, mendengar seberang
    // (sumbu pandang digeser ke garis lintasan Bimo x 0,9 — stills v1
    // memotong Bimo di tepi kiri pada ketukan mendengar)
    start: 253, end: 326,
    posA: [7.0, 1.95, 5.15], posB: [6.4, 1.85, 5.1],
    lookA: [0.55, 0.85, 5.0], lookB: [0.6, 0.88, 5.0],
    fov: 52,
  },
  { // 5 — S34: poster miring ditegakkan kembali dengan tenang
    start: 326, end: 409,
    posA: [6.95, 1.52, 4.7], posB: [6.85, 1.46, 4.15],
    lookA: [6.8, 1.3, 0.65], lookB: [6.8, 1.28, 0.65],
    fov: 47,
  },
  { // 6 — S35: diskusi menunjuk PAPAN KEBIJAKAN, bukan orang
    // Kamera di UTARA garis jalan (stills v1: motor latar melintas
    // tepat di bidang kamera dan menutupi adegan f434–490)
    start: 409, end: 517,
    posA: [2.3, 1.5, 4.35], posB: [2.2, 1.45, 4.1],
    lookA: [2.3, 1.15, 1.2], lookB: [2.32, 1.15, 1.2],
    fov: 48,
  },
  { // 7 — S36: berjalan pulang melewati dua kubu yang kini satu warung
    start: 517, end: 566,
    posA: [4.9, 1.62, 7.9], posB: [-2.3, 1.6, 7.7],
    lookA: [3.4, 1.0, 3.5], lookB: [-3.2, 1.0, 3.45],
    fov: 50,
  },
  { // 8 — napas 3: warung tenang, dua warga duduk damai
    start: 566, end: 619,
    posA: [1.9, 1.9, 7.7], posB: [1.3, 1.72, 6.5],
    lookA: [-2.2, 1.0, 0.0], lookB: [-2.4, 0.98, 0.0],
    fov: 49,
  },
  { // 9 — S37: Rudi membuka HP dan mengetik ceritanya
    start: 619, end: 757,
    posA: [-2.5, 1.32, 3.3], posB: [-2.75, 1.28, 2.95],
    lookA: [-3.68, 0.85, 0.25], lookB: [-3.7, 0.84, 0.25],
    fov: 47,
  },
  { // 10 — S38: pusat hadiah MENYALA di siluet kepala (E4 utama)
    start: 757, end: 868,
    posA: [-2.7, 1.42, 3.45], posB: [-3.0, 1.36, 2.9],
    lookA: [-4.05, 1.25, 0.32], lookB: [-4.1, 1.22, 0.32],
    fov: 47,
  },
  { // 11 — S39: gelembung komentar berlipat ganda di atas HP
    start: 868, end: 970,
    posA: [-2.9, 1.46, 3.7], posB: [-2.5, 1.56, 4.5],
    lookA: [-3.7, 1.3, 0.35], lookB: [-3.65, 1.35, 0.35],
    fov: 48,
  },
  { // 12 — S40: kamera mundur ke warung utuh; pertanyaan menggantung
    start: 970, end: 1048,
    posA: [-2.5, 1.56, 4.5], posB: [0.6, 2.35, 11.6],
    lookA: [-3.65, 1.35, 0.35], lookB: [-2.0, 1.1, 0.0],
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

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  /* --- S30: INTI berhenti --- */
  const badge30 = 7 + Math.floor(seg(f, 0, 30) * 5.99);
  const buzz30 = f < 38 && (f % 14) < 3 ? Math.sin(f * 3.4) * 0.006 : 0;
  const phoneDraw30 = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawFeed(g, W, H, { scroll: 486, heartK: 0, badge: badge30, photo: false, typing: null, sentK: 0, warK: 0, blink: f / 30 });
  const bimoWalk30 = walk(f, 56, 74, [-1.6, 0, -0.42], [-2.55, 0, -1.15]);
  const bimo30Face: FansFace = f >= 48 ? "calm" : "sad";

  /* --- S31: ganti kaus --- */
  const spinK = seg(f, 122, 134);
  const bimo31Shirt = spinK >= 0.5 ? "#7f9db9" : "#E8833A";

  /* --- S32: artikel --- */
  const articleDraw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawNewsArticle(g, W, H, { scrollK: seg(f, 178, 226), sourceGlow: seg(f, 226, 234) });

  /* --- S33: jembatan (proses f235–325 ≈ 3,0 dtk) --- */
  const plankK = easeInOutSoft(seg(f, 253, 282));
  const plankPos: V3 = [0.9, lerp(0.35, 0.1, plankK), lerp(3.6, 5.0, plankK)];
  const plankRx = lerp(-1.0, 0, plankK);
  const cross = walk(f, 288, 316, [0.9, 0, 3.3], [0.9, 0, 6.7]);
  const onPlank = f >= 290 && f <= 314 ? Math.sin(seg(f, 290, 314) * Math.PI) * 0.13 : 0;

  /* --- S34: poster miring --- */
  const posterTilt = 0.15 * (1 - easeInOutSoft(seg(f, 355, 382)));
  const bimoWalk34 = walk(f, 330, 352, [5.6, 0, 1.6], [6.55, 0, 1.35]);

  /* --- S36: jalan pulang --- */
  const bimoWalk36 = walk(f, 517, 560, [3.4, 0, 3.45], [-3.2, 0, 3.4]);

  /* --- S37–S40: Rudi + E4 --- */
  const typeText = "Dulu grup keluargaku retak gara-gara beda pilihan";
  const typedN = Math.floor(seg(f, 625, 700) * typeText.length);
  const rudiDraw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawFeed(g, W, H, {
      scroll: 210, heartK: 0, badge: 0, photo: false,
      typing: f >= 625 ? typeText.slice(0, typedN) : null,
      sentK: f >= 705 ? seg(f, 705, 720) : 0, warK: 0, blink: f / 30,
    });
  const rudiFace: FansFace = f >= 800 ? "smile" : "type";
  const rewardK = seg(f, 765, 855);
  const bubbles: { key: "b1" | "b2" | "b3" | "b4" | "b5" | "b6" | "b7" | "b8"; at: number; dx: number; dy: number; col: string }[] = [
    { key: "b1", at: 875, dx: -0.55, dy: 1.75, col: "#2D9CDB" },
    { key: "b2", at: 895, dx: 0.5, dy: 1.95, col: "#E8833A" },
    { key: "b3", at: 915, dx: -0.35, dy: 2.3, col: "#3FA34D" },
    { key: "b4", at: 935, dx: 0.62, dy: 2.55, col: "#8E6BC8" },
    { key: "b5", at: 955, dx: -0.6, dy: 2.85, col: "#EB5757" },
    { key: "b6", at: 980, dx: 0.3, dy: 3.2, col: "#2E7D74" },
    { key: "b7", at: 1000, dx: -0.25, dy: 3.55, col: "#607080" },
    { key: "b8", at: 1020, dx: 0.55, dy: 3.85, col: "#d97a25" },
  ];
  const typingArms = {
    armR: -1.0 + Math.sin(f * 1.9) * 0.05,
    armL: -1.0 + Math.sin(f * 1.9 + Math.PI) * 0.05,
  };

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

      <WarungSet frame={f} />
      {f >= 169 && f < 235 && <GiantScreen draw={articleDraw} />}

      {/* penjaga warung */}
      <Fig p={[-3.6, 0, -2.62]} face="keeper" gear={{ kind: "kerudung", color: "#7a4a63" }}
        shirt="#8a5a44" lowerColor="#5d4a68" rotY={0.12}
        armR={-0.72 + Math.sin(f * 0.11) * 0.09} armL={-0.25} headRx={0.06} />

      {/* ================= S30: JEDA SEPULUH DETIK (INTI berhenti) ================= */}
      {f < 86 && (
        <group>
          {f < 54 ? (
            <Fig p={[-1.6, 0, -0.42]} face={bimo30Face} shirt="#2E7D74" lowerColor="#5A4632"
              seated armR={f >= 34 && f < 48 ? -1.15 : -0.4} armL={-0.4} armRz={-0.2} armLz={0.2}
              headRx={f >= 48 ? 0.1 : 0.34} />
          ) : (
            <group position={bimoWalk30.p} rotation={[0, f < 74 ? bimoWalk30.rotY : Math.PI, 0]}>
              <Fig p={[0, 0, 0]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
                armR={f >= 76 ? -2.05 : f >= 74 ? -0.9 : -0.3} armL={-0.2}
                headRx={f >= 78 ? -0.18 : 0.05}
                legRfwd={f < 74 ? bimoWalk30.legR : 0} legLfwd={f < 74 ? bimoWalk30.legL : 0}
                bobY={f < 74 ? bimoWalk30.bob : 0} />
              {f >= 74 && (
                <mesh position={[0.3, f >= 78 ? 1.32 : 0.86, 0.3]}>
                  <cylinderGeometry args={[0.042, 0.036, 0.11, 10]} />
                  <meshStandardMaterial color="#7fb3c8" roughness={0.4} />
                </mesh>
              )}
            </group>
          )}
          {/* HP: bergetar & lencana naik → dibalik menghadap meja → diam */}
          {f < 41 ? (
            <TablePhone p={[-1.32, 0.665, 0.34]} rotY={0.5} jitter={buzz30} draw={phoneDraw30} />
          ) : (
            <group position={[-1.32, 0.645, 0.34]} rotation={[0, 0.5, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.115, 0.016, 0.235]} />
                <meshStandardMaterial color="#14161c" roughness={0.4} metalness={0.3} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ================= S31: PISAHKAN DARI HARGA DIRI ================= */}
      {f >= 86 && f < 169 && (
        <group>
          <group position={[0.35, 0, 1.15]} rotation={[0, 0.1 + spinK * Math.PI * 2, 0]}>
            <Fig p={[0, 0, 0]} face={spinK >= 0.5 ? "calm" : "proud"} shirt={bimo31Shirt} lowerColor="#5A4632"
              armR={spinK > 0 && spinK < 1 ? -1.6 : -0.25} armL={spinK > 0 && spinK < 1 ? -1.6 : -0.25}
              armRz={-0.3} armLz={0.3} headRx={0.02} />
            {spinK < 0.5 && (
              <mesh position={[0, 1.33, 0.218]} scale={1 - spinK}>
                <planeGeometry args={[0.32, 0.36]} />
                <meshBasicMaterial map={printTex()} toneMapped={false} transparent />
              </mesh>
            )}
          </group>
          {/* peti + kaus idola terlipat rapi (muncul sesudah dilepas) */}
          <mesh position={[1.02, 0.21, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.42, 0.52]} />
            <meshStandardMaterial color="#8a6540" roughness={0.95} />
          </mesh>
          {spinK >= 0.5 && (
            <group position={[1.02, 0.45, 1.3]} rotation={[0, 0.2, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.4, 0.07, 0.34]} />
                <meshStandardMaterial color="#E8833A" roughness={0.95} />
              </mesh>
              <mesh position={[0, 0.037, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.55}>
                <planeGeometry args={[0.32, 0.36]} />
                <meshBasicMaterial map={printTex()} toneMapped={false} transparent />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ================= S32: BACA UTUH + CEK SUMBER ================= */}
      {f >= 169 && f < 235 && (
        <Fig p={[-1.6, 0, -0.42]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
          seated armR={-0.55} armL={-0.5} armRz={-0.2} armLz={0.2}
          headRx={f >= 226 ? 0.16 + Math.sin((f - 226) * 0.4) * 0.05 : 0.06} headRy={0.35} />
      )}

      {/* ================= JURANG + JEMBATAN (S32 akhir–S33) ================= */}
      {f >= 235 && f < 326 && (
        <group>
          <GorgeSet p={[0, 0, 5.0]} />
          {/* kubu oranye utara + biru selatan (melunak) */}
          {[[-1.7, "#E8833A"], [-1.15, "#E8833A"]].map(([x, col], i) => (
            <Fig key={i} p={[x as number, 0, 3.25]} face="calm" shirt={col as string} lowerColor="#4c4238"
              armR={-0.2} armL={-0.2} headRx={0.05} />
          ))}
          {[[1.9, "#2D9CDB"], [2.5, "#2D9CDB"]].map(([x, col], i) => (
            <Fig key={i} p={[x as number, 0, 6.75]} face={f >= 319 ? "soft" : "calm"} shirt={col as string} lowerColor="#4c4238"
              rotY={Math.PI} armR={-0.2} armL={-0.2}
              headRx={f >= 320 ? 0.1 + Math.sin((f - 320) * 0.3) * 0.04 : 0.05} />
          ))}
          {/* papan jembatan */}
          <group position={plankPos} rotation={[plankRx, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.55, 0.06, 2.9]} />
              <meshStandardMaterial color="#9a744a" roughness={0.9} />
            </mesh>
            {[-0.9, 0, 0.9].map((dz, i) => (
              <mesh key={i} position={[0, 0.036, dz]}>
                <boxGeometry args={[0.57, 0.012, 0.05]} />
                <meshStandardMaterial color="#7a5a36" roughness={0.95} />
              </mesh>
            ))}
          </group>
          {/* Bimo: membungkuk mengambil papan → menyeberang → mendengar */}
          {f < 253 ? (
            <Fig p={[0.9, 0, 3.3]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
              rotY={0.2} armR={-0.95} armL={-0.8} headRx={0.5} />
          ) : f < 288 ? (
            <Fig p={[0.9, 0, 3.3]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
              rotY={0.2} armR={-0.3} armL={-0.3} headRx={0.12} />
          ) : f < 319 ? (
            <group position={[cross.p[0], onPlank, cross.p[2]]} rotation={[0, cross.rotY, 0]}>
              <Fig p={[0, 0, 0]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
                armR={-0.45} armL={-0.45} armRz={-0.35} armLz={0.35} headRx={0.08}
                legRfwd={cross.legR} legLfwd={cross.legL} bobY={cross.bob} />
            </group>
          ) : (
            <Fig p={[0.95, 0, 6.7]} face="soft" shirt="#2E7D74" lowerColor="#5A4632"
              rotY={2.6} armR={-0.3} armL={-0.3} headRx={0.1} headRy={0.15} />
          )}
        </group>
      )}

      {/* ================= S34: TOKOH TETAP MANUSIA (poster ditegakkan) ================= */}
      {f >= 326 && f < 409 && (
        <group>
          {/* dinding + poster miring di timur kampung */}
          <mesh position={[6.8, 1.3, 0.55]} castShadow receiveShadow>
            <boxGeometry args={[2.3, 2.6, 0.12]} />
            <meshStandardMaterial color="#c4a484" roughness={0.95} />
          </mesh>
          <mesh position={[6.8, 1.55, 0.63]} rotation={[0, 0, posterTilt]}>
            <planeGeometry args={[1.15, 1.44]} />
            <meshBasicMaterial map={posterTex()} toneMapped={false} />
          </mesh>
          <group position={bimoWalk34.p} rotation={[0, f < 352 ? bimoWalk34.rotY : Math.PI, 0]}>
            <Fig p={[0, 0, 0]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
              armR={f >= 355 && f < 385 ? -2.3 : -0.3} armL={f >= 355 && f < 385 ? -2.3 : -0.3}
              armRz={f >= 355 && f < 385 ? -0.25 : 0} armLz={f >= 355 && f < 385 ? 0.25 : 0}
              headRx={f >= 385 ? -0.04 : 0.1}
              legRfwd={f < 352 ? bimoWalk34.legR : 0} legLfwd={f < 352 ? bimoWalk34.legL : 0}
              bobY={f < 352 ? bimoWalk34.bob : 0} />
          </group>
        </group>
      )}

      {/* ================= S35: KRITIK KEBIJAKAN, BUKAN ORANG ================= */}
      {f >= 409 && f < 517 && (
        <group>
          <PolicyBoard p={[2.3, 0, 1.15]} rotY={0.35} />
          <Fig p={[1.5, 0, 2.0]} face="calm" shirt="#2E7D74" lowerColor="#5A4632"
            rotY={2.35} armR={f >= 430 && f < 478 ? -1.85 : -0.3} armL={-0.25}
            headRx={0.02} headRy={f >= 430 && f < 478 ? -0.3 : 0.2} />
          <Fig p={[3.15, 0, 1.95]} face={f >= 478 ? "soft" : "calm"} gear={{ kind: "cap", color: "#E8833A" }}
            shirt="#E8833A" lowerColor="#4c4238" rotY={-2.3}
            armR={-0.25} armL={-0.25}
            headRx={f >= 478 ? 0.1 + Math.sin((f - 478) * 0.25) * 0.055 : 0.03} />
        </group>
      )}

      {/* ================= S36: BELA YANG BENAR (jalan pulang) ================= */}
      {f >= 517 && f < 566 && (
        <group>
          <group position={bimoWalk36.p} rotation={[0, bimoWalk36.rotY, 0]}>
            <Fig p={[0, 0, 0]} face={f >= 538 ? "smile" : "calm"} shirt="#7f9db9" lowerColor="#5A4632"
              armR={-0.2} armL={-0.2} headRx={0.05}
              legRfwd={bimoWalk36.legR} legLfwd={bimoWalk36.legL} bobY={bimoWalk36.bob} />
            {/* HP diam di saku (layar gelap) */}
            <mesh position={[0.24, 0.82, 0.14]}>
              <boxGeometry args={[0.09, 0.17, 0.03]} />
              <meshStandardMaterial color="#101216" roughness={0.5} />
            </mesh>
          </group>
          {/* dua kubu kini duduk SATU meja di warung, tertawa bersama */}
          <Fig p={[-3.95, 0, 0.13]} face="eater" shirt="#E8833A" lowerColor="#4c4238"
            seated armR={-0.7} armL={-0.5} headRx={0.2} />
          <Fig p={[-3.45, 0, 0.13]} face="smile" shirt="#2D9CDB" lowerColor="#4c4238"
            seated armR={-0.5} armL={-0.7} headRx={0.18} />
        </group>
      )}

      {/* ================= NAPAS 3 + S37–S40: RUDI & E4 ================= */}
      {f >= 566 && (
        <group>
          {/* Bimo damai di mejanya (pengamat hangat) */}
          <Fig p={[-1.6, 0, -0.42]} face={f >= 1005 ? "smile" : "soft"} shirt="#7f9db9" lowerColor="#5A4632"
            seated armR={-0.35} armL={-0.35} headRx={f >= 1005 ? -0.06 : 0.12} headRy={-0.25} />
          {/* Rudi (biru) di meja kedua */}
          <Fig p={[-3.7, 0, 0.13]} face={rudiFace} shirt="#2D9CDB" lowerColor="#4c4238"
            seated {...(f >= 619 ? typingArms : { armR: -0.9, armL: -0.9 })}
            armRz={-0.2} armLz={0.2} headRx={f >= 1000 ? -0.1 : 0.38} />
          <group position={[-3.7, 0.72, 0.5]} rotation={[-0.5, 0, 0]}>
            <PhoneBody p={[0, 0, 0]} />
            <DynTex w={256} h={512} draw={rudiDraw} size={[0.104, 0.218]} pos={[0, 0, 0.0095]} />
          </group>
          {/* visualisasi pusat hadiah (S38) */}
          {f >= 757 && f < 868 && (
            <HeadRewardViz p={[-4.78, 1.6, 0.05]} k={rewardK} tw={f / 30} rotY={0.45} />
          )}
          {f >= 800 && f < 868 && (
            <pointLight position={[-3.7, 1.6, 0.6]} color="#ffcf7a" intensity={2.2 * rewardK} distance={3} decay={1.8} />
          )}
          {/* gelembung komentar berlipat ganda (S39–S40) */}
          {f >= 868 && bubbles.map((b, i) => {
            if (f < b.at) return null;
            const pop = 0.5 + 0.5 * (1 - Math.pow(1 - clamp01((f - b.at) / 9), 3));
            const rise = (f - b.at) * 0.0016;
            return (
              <mesh key={i}
                position={[-3.7 + b.dx, b.dy + rise, 0.62 + Math.sin(f * 0.05 + i * 1.7) * 0.02]}
                scale={pop}>
                <planeGeometry args={[0.92, 0.42]} />
                <meshBasicMaterial map={bubbleTex(b.key, b.col)} transparent toneMapped={false} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}
    </>
  );
};

const FansBagian4: React.FC = () => {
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

export default FansBagian4;
