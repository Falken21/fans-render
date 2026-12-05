import React from "react";
import * as THREE from "three";
import { ctex, type V3 } from "./rig";
import { DynTex, drawTV } from "./screens2";
import { woodTex, wallTex } from "./world2";

// ============================================================
// SET TAMBAHAN BAGIAN 2 (di luar geografi warung persisten):
// ruang keluarga + TV (S11), ruang makan keluarga (S13),
// teras malam + jam dinding + rumah tetangga (S14), motor
// melintas (S16). Tiap set digambar di origin grupnya sendiri
// dan digeser lewat prop p di komposisi.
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

const floorTex = () => woodTex("floor2", "#8a6540");

/* ---------- RUANG KELUARGA + TV (S11) ---------- */
export const LivingRoomSet: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[9, 6.4]} />
      <meshStandardMaterial map={floorTex()} roughness={0.9} />
    </mesh>
    <B p={[0, 1.5, -2.5]} s={[9, 3, 0.14]} tex={wallTex("#c9b8a3")} />
    <B p={[-4.45, 1.5, 0]} s={[0.14, 3, 5]} tex={wallTex("#bfae97")} />
    {/* karpet */}
    <B p={[0, 0.008, 0.15]} s={[3.6, 0.016, 2.4]} c="#9c4a3c" rough={1} />
    <B p={[0, 0.012, 0.15]} s={[3.2, 0.008, 2.0]} c="#b85c48" rough={1} />
    {/* meja TV + TV menyala */}
    <B p={[0, 0.24, -1.98]} s={[2.1, 0.48, 0.5]} tex={woodTex("tvstand", "#6d4c2f")} />
    <B p={[0, 1.5, -2.14]} s={[2.0, 1.14, 0.07]} c="#14161c" rough={0.4} />
    <DynTex w={512} h={288} draw={(g, W, H) => drawTV(g, W, H)} size={[1.86, 1.02]} pos={[0, 1.5, -2.1]} />
    {/* sofa menghadap TV */}
    <group position={[0, 0, 0.95]}>
      <B p={[0, 0.26, 0]} s={[2.5, 0.52, 1.0]} c="#5d7a8a" rough={0.98} />
      <B p={[0, 0.78, 0.42]} s={[2.5, 0.62, 0.24]} c="#54707f" rough={0.98} />
      <B p={[-1.32, 0.5, 0]} s={[0.24, 0.5, 1.0]} c="#54707f" rough={0.98} />
      <B p={[1.32, 0.5, 0]} s={[0.24, 0.5, 1.0]} c="#54707f" rough={0.98} />
      <B p={[-0.6, 0.55, 0.3]} s={[0.5, 0.14, 0.4]} c="#c96f2e" rough={1} />
      <B p={[0.62, 0.55, 0.3]} s={[0.5, 0.14, 0.4]} c="#a8b5a0" rough={1} />
    </group>
    {/* meja kecil + lampu lantai hangat */}
    <Cyl p={[1.95, 0.3, 0.9]} a={[0.26, 0.26, 0.04]} c="#6d4c2f" />
    <Cyl p={[1.95, 0.15, 0.9]} a={[0.03, 0.03, 0.3]} c="#4a3b2c" />
    <Cyl p={[3.3, 0.75, -1.7]} a={[0.025, 0.025, 1.5]} c="#3c342a" />
    <mesh position={[3.3, 1.58, -1.7]}>
      <coneGeometry args={[0.24, 0.26, 14, 1, true]} />
      <meshStandardMaterial color="#e8b34b" roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
    <pointLight position={[3.3, 1.45, -1.7]} color="#ffbe78" intensity={7} distance={5.5} decay={1.8} />
    {/* tanaman sudut (lapisan depan) + bingkai dinding */}
    <group position={[-3.3, 0, 1.9]}>
      <Cyl p={[0, 0.22, 0]} a={[0.2, 0.15, 0.44]} c="#a35c36" />
      <mesh position={[0, 0.85, 0]} castShadow>
        <sphereGeometry args={[0.42, 10, 8]} />
        <meshStandardMaterial color="#557f3e" roughness={1} flatShading />
      </mesh>
    </group>
    <B p={[-2.6, 1.9, -2.42]} s={[0.9, 0.7, 0.04]} c="#7a5636" />
    <B p={[-2.6, 1.9, -2.39]} s={[0.76, 0.56, 0.02]} c="#d8cfc0" />
  </group>
);

/* ---------- RUANG MAKAN KELUARGA (S13) ---------- */
export const ChairF: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B p={[0, 0.45, 0]} s={[0.48, 0.05, 0.46]} tex={woodTex("chair", "#7a5636")} />
    <B p={[0, 0.78, -0.21]} s={[0.48, 0.66, 0.05]} tex={woodTex("chairb", "#7a5636")} />
    {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([dx, dz], i) => (
      <B key={i} p={[dx, 0.22, dz]} s={[0.05, 0.45, 0.05]} c="#5d4630" />
    ))}
  </group>
);

export const FamilyRoomSet: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[10, 7.4]} />
      <meshStandardMaterial map={floorTex()} roughness={0.9} />
    </mesh>
    <B p={[0, 1.55, -2.9]} s={[10, 3.1, 0.14]} tex={wallTex("#d3c0a5")} />
    <B p={[-4.95, 1.55, 0]} s={[0.14, 3.1, 5.8]} tex={wallTex("#c4b096")} />
    <B p={[4.95, 1.55, 0]} s={[0.14, 3.1, 5.8]} tex={wallTex("#c4b096")} />
    {/* pintu keluar kiri & kanan (gelap) */}
    <B p={[-4.86, 1.05, 0.6]} s={[0.05, 2.1, 0.95]} c="#4a3826" />
    <B p={[4.86, 1.05, -0.6]} s={[0.05, 2.1, 0.95]} c="#4a3826" />
    {/* karpet + meja makan panjang */}
    <B p={[0, 0.008, 0]} s={[4.4, 0.016, 2.6]} c="#7a4a5e" rough={1} />
    <B p={[0, 0.745, 0]} s={[2.7, 0.07, 1.2]} tex={woodTex("dtable", "#7a5636")} />
    <B p={[0, 0.79, 0]} s={[2.3, 0.02, 0.7]} c="#e8e2d4" rough={1} />
    {[[-1.22, -0.48], [1.22, -0.48], [-1.22, 0.48], [1.22, 0.48]].map(([dx, dz], i) => (
      <B key={i} p={[dx, 0.36, dz]} s={[0.08, 0.72, 0.08]} c="#5d4630" />
    ))}
    {/* kursi: 2 utara (menghadap +z), 2 selatan (menghadap −z) */}
    <ChairF p={[-0.68, 0, -0.92]} rotY={0} />
    <ChairF p={[0.68, 0, -0.92]} rotY={0} />
    <ChairF p={[-0.68, 0, 0.92]} rotY={Math.PI} />
    {/* kursi paman tertarik keluar & miring — bekas ditinggalkan tergesa (S13) */}
    <ChairF p={[0.80, 0, 1.08]} rotY={Math.PI - 0.45} />
    {/* hidangan di meja */}
    {([[-0.95, -0.25], [-0.35, 0.28], [0.3, -0.28], [0.95, 0.22], [0, 0]] as const).map(([dx, dz], i) => (
      <Cyl key={i} p={[dx, 0.8, dz]} a={[0.11, 0.13, 0.025]} c={i === 4 ? "#c96f2e" : "#e8e2d4"} />
    ))}
    <Cyl p={[0.55, 0.86, 0]} a={[0.07, 0.09, 0.16]} c="#b9c0c9" />
    {([[-0.6, -0.3], [0.75, 0.3]] as const).map(([dx, dz], i) => (
      <Cyl key={i} p={[dx, 0.83, dz]} a={[0.035, 0.03, 0.09]} c="#7fb3c8" />
    ))}
    {/* lampu gantung hangat di atas meja */}
    <Cyl p={[0, 2.75, 0]} a={[0.015, 0.015, 0.7]} c="#3c342a" />
    <mesh position={[0, 2.32, 0]}>
      <coneGeometry args={[0.34, 0.3, 16, 1, true]} />
      <meshStandardMaterial color="#b8452f" roughness={0.7} side={THREE.DoubleSide} />
    </mesh>
    <pointLight position={[0, 2.05, 0]} color="#ffc98a" intensity={13} distance={7} decay={1.8} />
    <mesh position={[0, 2.14, 0]}>
      <sphereGeometry args={[0.055, 10, 8]} />
      <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
    </mesh>
    {/* bufet + jam dinding kecil + jendela tirai */}
    <B p={[-2.9, 0.5, -2.78]} s={[1.7, 1.0, 0.24]} tex={woodTex("bufet", "#6d4c2f")} />
    <B p={[2.9, 1.95, -2.8]} s={[1.15, 1.3, 0.05]} c="#5d4630" />
    <B p={[2.9, 1.95, -2.76]} s={[0.95, 1.1, 0.02]} c="#cfe0ee" />
    <B p={[2.42, 1.95, -2.74]} s={[0.14, 1.1, 0.02]} c="#b8452f" />
    <B p={[3.38, 1.95, -2.74]} s={[0.14, 1.1, 0.02]} c="#b8452f" />
  </group>
);

/* ---------- JAM DINDING (S14 — jarum berputar cepat) ---------- */
const clockTex = () => ctex("fans2-clock", 256, 256, (g) => {
  g.fillStyle = "#f4efe4"; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#4a3b2c"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#4a3b2c";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 === 0 ? 8 : 4.5, 0, Math.PI * 2); g.fill();
  }
  g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12", 128, 42); g.fillText("6", 128, 216);
});

export const WallClock: React.FC<{ p: V3; frame: number }> = ({ p, frame }) => (
  <group position={p}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.27, 0.27, 0.045, 24]} />
      <meshStandardMaterial color="#4a3b2c" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0, 0.026]}>
      <circleGeometry args={[0.245, 24]} />
      <meshBasicMaterial map={clockTex()} toneMapped={false} />
    </mesh>
    {/* jarum menit berputar CEPAT (waktu terasa melesat), jarum jam ikut */}
    <group position={[0, 0, 0.034]} rotation={[0, 0, -frame * 0.21]}>
      <B p={[0, 0.085, 0]} s={[0.018, 0.17, 0.006]} c="#26314B" />
    </group>
    <group position={[0, 0, 0.03]} rotation={[0, 0, -frame * 0.21 / 12 - 1.9]}>
      <B p={[0, 0.055, 0]} s={[0.026, 0.11, 0.006]} c="#26314B" />
    </group>
    <mesh position={[0, 0, 0.04]}>
      <circleGeometry args={[0.02, 10]} />
      <meshBasicMaterial color="#B8452F" toneMapped={false} />
    </mesh>
  </group>
);

/* ---------- TERAS MALAM (S14) ---------- */
export const TerraceSet: React.FC<{ p: V3; frame: number }> = ({ p, frame }) => (
  <group position={p}>
    <B p={[0, 0.04, -0.2]} s={[5.6, 0.08, 2.8]} c="#6b5a44" rough={1} />
    <B p={[0, 1.5, -1.35]} s={[5.6, 3.0, 0.14]} tex={wallTex("#8d8272")} />
    {/* pintu + jendela hangat */}
    <B p={[-1.7, 1.02, -1.27]} s={[0.92, 2.04, 0.05]} c="#4a3826" />
    <B p={[1.9, 1.6, -1.27]} s={[1.0, 1.0, 0.05]} c="#3c342a" />
    <mesh position={[1.9, 1.6, -1.24]}>
      <planeGeometry args={[0.86, 0.86]} />
      <meshBasicMaterial color="#ffca7a" toneMapped={false} />
    </mesh>
    {/* atap teras + dua tiang */}
    <B p={[0, 2.62, -0.25]} s={[5.8, 0.07, 2.6]} tex={woodTex("troof", "#5d4630")} r={[0.1, 0, 0]} />
    <Cyl p={[-2.55, 1.3, 0.72]} a={[0.05, 0.05, 2.6]} c="#5d4630" />
    <Cyl p={[2.55, 1.3, 0.72]} a={[0.05, 0.05, 2.6]} c="#5d4630" />
    {/* bohlam teras berkelip hangat */}
    <mesh position={[0.7, 2.34, 0.25]}>
      <sphereGeometry args={[0.05, 10, 8]} />
      <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
    </mesh>
    <pointLight position={[0.7, 2.25, 0.25]} color="#ffb45e"
      intensity={8 + Math.sin(frame * 0.8) * 0.6 + Math.sin(frame * 2.3 + 0.7) * 0.4}
      distance={6.5} decay={1.8} />
    {/* kursi teras + meja kecil + jam dinding */}
    <group position={[0, 0, 0.35]}>
      <B p={[0, 0.45, 0]} s={[0.55, 0.05, 0.5]} tex={woodTex("tchair", "#7a5636")} />
      <B p={[0, 0.8, -0.24]} s={[0.55, 0.7, 0.05]} tex={woodTex("tchairb", "#7a5636")} />
      {[[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]].map(([dx, dz], i) => (
        <B key={i} p={[dx, 0.22, dz]} s={[0.05, 0.45, 0.05]} c="#5d4630" />
      ))}
    </group>
    <Cyl p={[0.62, 0.26, 0.5]} a={[0.2, 0.2, 0.04]} c="#6d4c2f" />
    <Cyl p={[0.62, 0.13, 0.5]} a={[0.03, 0.03, 0.26]} c="#4a3b2c" />
    <Cyl p={[0.62, 0.55, 0.5]} a={[0.04, 0.035, 0.1]} c="#8a4b2a" />
    <WallClock p={[1.15, 1.98, -1.26]} frame={frame} />
    {/* pot tanaman */}
    <group position={[-2.3, 0, 0.55]}>
      <Cyl p={[0, 0.16, 0]} a={[0.16, 0.12, 0.32]} c="#a35c36" />
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.3, 10, 8]} />
        <meshStandardMaterial color="#3f6030" roughness={1} flatShading />
      </mesh>
    </group>
  </group>
);

/* ---------- RUMAH TETANGGA MALAM (S14 — jendela padam satu-satu) ---------- */
export const NightHouses: React.FC<{ p: V3; dark: number }> = ({ p, dark }) => (
  <group position={p}>
    {([-5.6, 0, 5.6] as const).map((hx, hi) => {
      /* padam RUMAH PER RUMAH (dark = jumlah rumah yang sudah gelap);
         rumah dibuat bertingkat agar baris jendela atas (y 3,55) terlihat
         melampaui atap teras Rudi dari kamera selatan */
      const lit = hi >= dark;
      return (
      <group key={hi} position={[hx, 0, 0]}>
        <B p={[0, 2.3, 0]} s={[4.3, 4.6, 3]} c="#3d4657" rough={1} />
        <mesh position={[0, 4.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <cylinderGeometry args={[0.1, 3.4, 1.1, 4]} />
          <meshStandardMaterial color="#2c3242" roughness={1} flatShading />
        </mesh>
        {([1.45, 3.55] as const).map((wy) =>
          ([-1.1, 1.1] as const).map((wx, wi) => (
            <group key={`${wy}-${wi}`} position={[wx, wy, -1.53]}>
              <mesh>
                <planeGeometry args={[0.72, 0.92]} />
                <meshBasicMaterial color={lit ? "#ffd9a0" : "#141a24"} toneMapped={false} />
              </mesh>
              <B p={[0, 0, 0.01]} s={[0.8, 0.05, 0.02]} c="#232936" />
              <B p={[0, 0, 0.01]} s={[0.05, 1.0, 0.02]} c="#232936" />
            </group>
          )),
        )}
        <B p={[0, 0.75, -1.53]} s={[0.8, 1.5, 0.04]} c="#2c3242" />
      </group>
      );
    })}
  </group>
);

/* ---------- MOTOR MELINTAS (S16) ---------- */
export const MotorBike: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[-0.42, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.3, 0.3, 0.09, 18]} />
      <meshStandardMaterial color="#1d1d22" roughness={0.9} />
    </mesh>
    <mesh position={[0.48, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.3, 0.3, 0.09, 18]} />
      <meshStandardMaterial color="#1d1d22" roughness={0.9} />
    </mesh>
    <B p={[0, 0.52, 0]} s={[0.85, 0.2, 0.24]} c="#2e6da4" rough={0.45} />
    <B p={[-0.12, 0.72, 0]} s={[0.5, 0.09, 0.3]} c="#22242a" rough={0.7} />
    <B p={[0.52, 0.78, 0]} s={[0.3, 0.07, 0.2]} c="#2c2f36" r={[0, 0, -0.35]} />
    <Cyl p={[0.62, 0.92, 0]} a={[0.02, 0.02, 0.34]} c="#3a3e46" r={[0, 0, 1.1]} />
    {/* lampu depan menyala */}
    <mesh position={[0.68, 0.72, 0]}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color="#ffe9b0" toneMapped={false} />
    </mesh>
  </group>
);
