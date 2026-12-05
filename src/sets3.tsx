import React from "react";
import * as THREE from "three";
import { ctex, lcg, type V3 } from "./rig";
import { DynTex } from "./screens2";
import { PhoneBody } from "./figures2";
import { drawHeadReward, newsPaperTex, notebookTex, policyBoardTex } from "./screens3";
import { woodTex } from "./world2";

// ============================================================
// SET TAMBAHAN BAGIAN 3 & 4:
//   GorgeSet     : jurang kecil melintasi jalan kampung (E3) —
//                  retakan gelap bertepi batu di z jalan (4,15..5,85)
//   ScaleProp    : timbangan meja warung (S27)
//   NewsStackSet : tumpukan koran + tong sampah (S28)
//   NotebookProp : buku catatan terbuka di meja (S23)
//   PolicyBoard  : papan pengumuman kebijakan (S35 Bag.4)
//   HeadRewardViz: visualisasi sinar-X kepala warga (E4, S38)
// ============================================================

const B: React.FC<{ p: V3; s: V3; c?: string; tex?: THREE.Texture; r?: V3; rough?: number }> = ({ p, s, c = "#888", tex, r, rough = 0.92 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    {tex ? <meshStandardMaterial map={tex} roughness={rough} /> : <meshStandardMaterial color={c} roughness={rough} />}
  </mesh>
);
const Cyl: React.FC<{ p: V3; a: [number, number, number]; c: string; r?: V3; seg?: number }> = ({ p, a, c, r, seg = 14 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[a[0], a[1], a[2], seg]} />
    <meshStandardMaterial color={c} roughness={0.92} flatShading />
  </mesh>
);

/* tekstur retakan jurang: pusat gelap pekat, tepi berbatu bergerigi */
const chasmTex = () => ctex("fans3-chasm", 1024, 256, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, "#4a3a28");
  grd.addColorStop(0.16, "#241a10");
  grd.addColorStop(0.5, "#070505");
  grd.addColorStop(0.84, "#241a10");
  grd.addColorStop(1, "#4a3a28");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  const rnd = lcg(1234);
  for (let i = 0; i < 380; i++) { // serpih batu di tepi
    const edge = rnd() < 0.5;
    const y = edge ? rnd() * 34 : 222 + rnd() * 34;
    g.fillStyle = `rgba(${90 + rnd() * 60 | 0},${70 + rnd() * 45 | 0},${45 + rnd() * 30 | 0},${0.35 + rnd() * 0.4})`;
    g.beginPath();
    g.ellipse(rnd() * 1024, y, 4 + rnd() * 13, 3 + rnd() * 7, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(10,8,6,0.85)"; g.lineWidth = 3; // retakan menjalar ke tepi
  for (let i = 0; i < 9; i++) {
    let x = rnd() * 1024; let y = rnd() < 0.5 ? 30 : 226;
    g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 4; j++) { x += rnd() * 60 - 30; y += (y < 128 ? 1 : -1) * (8 + rnd() * 16); g.lineTo(x, y); }
    g.stroke();
  }
});

/* ---------- JURANG DUA KUBU (E3) ---------- */
export const GorgeSet: React.FC<{ p?: V3 }> = ({ p = [0, 0, 5.0] }) => {
  const rnd = lcg(777);
  const rocks: { x: number; z: number; s: number; r: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const north = i % 2 === 0;
    rocks.push({
      x: -4.4 + rnd() * 8.8,
      z: (north ? -1.06 : 1.06) + (rnd() - 0.5) * 0.22,
      s: 0.09 + rnd() * 0.13,
      r: rnd() * 3,
    });
  }
  return (
    <group position={p}>
      {/* bidang retakan (di atas aspal, gaya rumah: trik datar terbaca) */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.6, 1.9]} />
        <meshStandardMaterial map={chasmTex()} roughness={1} />
      </mesh>
      {/* bibir tanah sedikit terangkat di kedua tepi */}
      <B p={[0, 0.03, -1.02]} s={[9.6, 0.07, 0.22]} c="#6d5638" rough={1} />
      <B p={[0, 0.03, 1.02]} s={[9.6, 0.07, 0.22]} c="#6d5638" rough={1} />
      {rocks.map((rk, i) => (
        <mesh key={i} position={[rk.x, rk.s * 0.5, rk.z]} rotation={[rk.r, rk.r * 1.7, 0]} castShadow>
          <icosahedronGeometry args={[rk.s, 0]} />
          <meshStandardMaterial color={i % 3 ? "#7a6748" : "#5d4c33"} roughness={1} flatShading />
        </mesh>
      ))}
      {/* dua patok + tali peringatan sederhana di ujung barat */}
      <Cyl p={[-4.85, 0.3, -1.15]} a={[0.03, 0.03, 0.6]} c="#8a4b2a" />
      <Cyl p={[-4.85, 0.3, 1.15]} a={[0.03, 0.03, 0.6]} c="#8a4b2a" />
    </group>
  );
};

/* ---------- TIMBANGAN MEJA (S27) ---------- */
export const ScaleProp: React.FC<{ p: V3; tilt: number; cardK: number }> = ({ p, tilt, cardK }) => (
  <group position={p}>
    <Cyl p={[0, 0.03, 0]} a={[0.17, 0.2, 0.06]} c="#8a6d1f" />
    <Cyl p={[0, 0.3, 0]} a={[0.025, 0.025, 0.52]} c="#a8871f" />
    <group position={[0, 0.58, 0]} rotation={[0, 0, tilt]}>
      <B p={[0, 0, 0]} s={[0.78, 0.035, 0.035]} c="#a8871f" />
      <mesh position={[0, 0.045, 0]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#c9a227" roughness={0.5} metalness={0.5} />
      </mesh>
      {([-0.36, 0.36] as const).map((dx, i) => (
        <group key={i} position={[dx, 0, 0]} rotation={[0, 0, -tilt]}>
          <Cyl p={[0, -0.09, 0]} a={[0.006, 0.006, 0.18]} c="#5d4c33" />
          <Cyl p={[0, -0.2, 0]} a={[0.11, 0.085, 0.03]} c="#b08d24" />
        </group>
      ))}
      {/* kartu FAKTA di piring kiri (muncul saat diletakkan) */}
      {cardK > 0 && (
        <group position={[-0.36, -0.155, 0]} rotation={[-0.5, 0, 0]} scale={cardK}>
          <mesh>
            <planeGeometry args={[0.15, 0.1]} />
            <meshBasicMaterial map={ctex("fans3-fakta", 128, 84, (g) => {
              g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 84);
              g.strokeStyle = "#26314B"; g.lineWidth = 4; g.strokeRect(3, 3, 122, 78);
              g.fillStyle = "#26314B"; g.font = "900 30px Arial, sans-serif";
              g.textAlign = "center"; g.fillText("FAKTA", 64, 54);
            })} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  </group>
);

/* ---------- TUMPUKAN KORAN + TONG (S28) ---------- */
export const NewsStackSet: React.FC<{ p: V3; kept: boolean; tossed: number }> = ({ p, kept, tossed }) => (
  <group position={p}>
    {[0, 1, 2].map((i) => (
      <group key={i} position={[i * 0.03, 0.018 + i * 0.032, i * -0.02]} rotation={[0, i * 0.16 - 0.1, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.03, 0.32]} />
          <meshStandardMaterial color="#efe9d8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.3]} />
          <meshBasicMaterial map={newsPaperTex()} toneMapped={false} />
        </mesh>
      </group>
    ))}
    {/* koran yang DISIMPAN (dibaca utuh) terlipat rapi di sisi kanan */}
    {kept && (
      <group position={[0.52, 0.02, 0.05]} rotation={[0, -0.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.035, 0.32]} />
          <meshStandardMaterial color="#f4efe2" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.019, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.28, 0.3]} />
          <meshBasicMaterial map={newsPaperTex()} toneMapped={false} />
        </mesh>
      </group>
    )}
    {/* tong sampah di samping meja + koran terbuang */}
    <group position={[0.95, -0.6, 0.25]}>
      <Cyl p={[0, 0.3, 0]} a={[0.21, 0.17, 0.6]} c="#5d6a72" />
      {tossed > 0 && (
        <mesh position={[0.02, 0.64, 0]} rotation={[0.4, 0.3, 0.2]} castShadow>
          <boxGeometry args={[0.36, 0.06, 0.28]} />
          <meshStandardMaterial color="#e6dfca" roughness={1} />
        </mesh>
      )}
      {tossed > 1 && (
        <mesh position={[-0.05, 0.68, 0.03]} rotation={[-0.3, 0.8, -0.15]} castShadow>
          <boxGeometry args={[0.34, 0.06, 0.27]} />
          <meshStandardMaterial color="#ddd5bd" roughness={1} />
        </mesh>
      )}
    </group>
  </group>
);

/* ---------- BUKU CATATAN TERBUKA (S23) ---------- */
export const NotebookProp: React.FC<{ p: V3; r?: V3 }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.54, 0.025, 0.4]} />
      <meshStandardMaterial color="#8a4b2a" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.52, 0.38]} />
      <meshBasicMaterial map={notebookTex()} toneMapped={false} />
    </mesh>
  </group>
);

/* ---------- PAPAN PENGUMUMAN KEBIJAKAN (S35) ---------- */
export const PolicyBoard: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[-0.85, 0.95, -0.05]} s={[0.09, 1.9, 0.09]} c="#5d4630" />
    <B p={[0.85, 0.95, -0.05]} s={[0.09, 1.9, 0.09]} c="#5d4630" />
    <B p={[0, 1.62, -0.03]} s={[1.9, 2.2, 0.06]} tex={woodTex("polbd", "#6d4c2f")} />
    <mesh position={[0, 1.62, 0.005]}>
      <planeGeometry args={[1.66, 2.06]} />
      <meshBasicMaterial map={policyBoardTex()} toneMapped={false} />
    </mesh>
    <B p={[0, 2.82, -0.03]} s={[2.0, 0.09, 0.3]} tex={woodTex("poltop", "#5d4630")} r={[0.12, 0, 0]} />
  </group>
);

/* ---------- HP DI ATAS MEJA dengan layar dinamis (INTI) ---------- */
export const TablePhone: React.FC<{
  p: V3; rotY?: number; tilt?: number; jitter?: number;
  draw: (g: CanvasRenderingContext2D, W: number, H: number) => void;
}> = ({ p, rotY = 0, tilt = -1.15, jitter = 0, draw }) => (
  <group position={[p[0] + jitter, p[1], p[2]]} rotation={[0, rotY, 0]}>
    <group rotation={[tilt, 0, 0]}>
      <PhoneBody p={[0, 0, 0]} />
      <DynTex w={256} h={512} draw={draw} size={[0.104, 0.218]} pos={[0, 0, 0.0095]} />
    </group>
  </group>
);

/* ---------- VISUALISASI KEPALA SINAR-X (E4) ---------- */
export const HeadRewardViz: React.FC<{ p: V3; k: number; tw: number; rotY?: number }> = ({ p, k, tw, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <DynTex
      w={512} h={512}
      draw={(g, W, H) => drawHeadReward(g, W, H, { k, tw })}
      size={[0.95, 0.95]}
      pos={[0, 0, 0]}
    />
    {k > 0.35 && (
      <pointLight color="#ffbe5a" intensity={3.2 * k} distance={3.4} decay={1.8} />
    )}
  </group>
);
