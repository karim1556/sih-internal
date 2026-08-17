'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, Html, OrbitControls, Sky, Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';

/* ─────────────────────────────────────────
   CONFIG & CORRIDOR GEOMETRY
   ───────────────────────────────────────── */
const STATIONS = [
  { id: 'GZB',  name: 'Ghaziabad Jn',   km: 0  },
  { id: 'ALJN', name: 'Aligarh Jn',     km: 35 },
  { id: 'TDL',  name: 'Tundla Jn',      km: 60 },
  { id: 'FZD',  name: 'Firozabad',      km: 72 },
  { id: 'CNB',  name: 'Kanpur Central', km: 90 },
];

const SCALE     = 0.45;             // world units per km — stations well separated
const TRACK_LEN = 90 * SCALE;       // = 40.5 world units
const RAIL_Y    = 0.08;

const TRAIN_COLORS = {
  'Vande Bharat': { body:'#0c3b8c', stripe:'#ffffff', roof:'#1a5cba', accent:'#0284c7' },
  'Rajdhani':     { body:'#881337', stripe:'#fbbf24', roof:'#9f1239', accent:'#f59e0b' },
  'Superfast':    { body:'#3730a3', stripe:'#a5b4fc', roof:'#4338ca', accent:'#6366f1' },
  'Passenger':    { body:'#7c2d12', stripe:'#fed7aa', roof:'#9a3412', accent:'#ea580c' },
  'Goods':        { body:'#14532d', stripe:'#86efac', roof:'#166534', accent:'#10b981' },
  'Special':      { body:'#075985', stripe:'#7dd3fc', roof:'#0369a1', accent:'#0284c7' },
};
const DEFAULT_COLORS = { body:'#312e81', stripe:'#a5b4fc', roof:'#3730a3', accent:'#4f46e5' };

/* ─────────────────────────────────────────
   DETAILED ICF / LHB COACH (Crisp Daytime Finish)
   ───────────────────────────────────────── */
function ICFCoach({ xOff = 0, colors, isLoco = false, isLast = false }) {
  const { body, stripe, roof } = colors;
  const L = isLoco ? 0.36 : 0.42;   // length
  const W = 0.13;                    // width
  const H = 0.12;                   // height

  return (
    <group position={[xOff, RAIL_Y + H / 2, 0]}>

      {/* Body shell */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[L, H, W]} />
        <meshStandardMaterial color={body} roughness={0.35} metalness={0.35} />
      </mesh>

      {/* Streamlined Roof */}
      <mesh position={[0, H / 2 + 0.012, 0]} castShadow>
        <boxGeometry args={[L + 0.01, 0.024, W + 0.006]} />
        <meshStandardMaterial color={roof} roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Livery Stripe */}
      <mesh position={[0, 0.022, W / 2 + 0.001]}>
        <boxGeometry args={[L, 0.022, 0.002]} />
        <meshStandardMaterial color={stripe} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.022, -W / 2 - 0.001]}>
        <boxGeometry args={[L, 0.022, 0.002]} />
        <meshStandardMaterial color={stripe} roughness={0.5} />
      </mesh>

      {/* Windows */}
      {isLoco ? (
        /* Loco windshield */
        <mesh position={[L / 2 - 0.04, 0.01, W / 2 + 0.001]}>
          <boxGeometry args={[0.06, 0.05, 0.002]} />
          <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.05} transparent opacity={0.9} />
        </mesh>
      ) : (
        /* Passenger windows */
        <>
          {[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((wx, i) => (
            <React.Fragment key={i}>
              <mesh position={[wx, 0.012, W / 2 + 0.001]}>
                <boxGeometry args={[0.038, 0.038, 0.002]} />
                <meshStandardMaterial color="#0c4a6e" metalness={0.85} roughness={0.05} transparent opacity={0.9} />
              </mesh>
              <mesh position={[wx, 0.012, -W / 2 - 0.001]}>
                <boxGeometry args={[0.038, 0.038, 0.002]} />
                <meshStandardMaterial color="#0c4a6e" metalness={0.85} roughness={0.05} transparent opacity={0.9} />
              </mesh>
            </React.Fragment>
          ))}
        </>
      )}

      {/* Yellow access doors */}
      {[-L / 2 + 0.038, L / 2 - 0.038].map((dx, i) => (
        <mesh key={i} position={[dx, -0.012, W / 2 + 0.001]}>
          <boxGeometry args={[0.028, 0.075, 0.002]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.4} />
        </mesh>
      ))}

      {/* Underframe chassis */}
      <mesh position={[0, -H / 2 - 0.012, 0]}>
        <boxGeometry args={[L - 0.02, 0.018, W - 0.01]} />
        <meshStandardMaterial color="#1c1917" metalness={0.7} />
      </mesh>

      {/* Bogies & Wheels */}
      {[-L * 0.33, L * 0.33].map((bx, bi) => (
        <group key={bi} position={[bx, -H / 2 - 0.028, 0]}>
          <mesh>
            <boxGeometry args={[0.1, 0.016, W + 0.01]} />
            <meshStandardMaterial color="#292524" metalness={0.6} />
          </mesh>
          {[-W / 2 - 0.01, W / 2 + 0.01].map((wz, wi) => (
            <group key={wi} position={[0, 0, wz]}>
              {[-0.03, 0.03].map((ax, ai) => (
                <mesh key={ai} position={[ax, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.026, 0.026, 0.022, 14]} />
                  <meshStandardMaterial color="#44403c" metalness={0.9} roughness={0.08} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Pantograph (Loco only) */}
      {isLoco && (
        <group position={[-0.05, H / 2 + 0.025, 0]}>
          <Line points={[[-0.022, 0, 0], [0, 0.065, 0], [0.022, 0.125, 0]]} color="#64748b" lineWidth={1.5} />
          <Line points={[[ 0.022, 0, 0], [0, 0.065, 0], [-0.022, 0.125, 0]]} color="#64748b" lineWidth={1.5} />
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[0.06, 0.008, 0.015]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* Rear Tail Lamps (Last coach) */}
      {isLast && (
        <group position={[-L / 2 - 0.002, 0, 0]}>
          {[-0.04, 0.04].map((tz, ti) => (
            <mesh key={ti} position={[0, 0, tz]}>
              <sphereGeometry args={[0.009, 12, 12]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/* ─────────────────────────────────────────
   FULL TRAIN = Loco + 4 coaches
   ───────────────────────────────────────── */
function FullTrain({ train, onClick }) {
  const groupRef     = useRef();
  const localKm      = useRef(Math.max(0.5, train.position_km || 0.5));
  const colors       = TRAIN_COLORS[train.type] || DEFAULT_COLORS;
  const isRunning    = train.status === 'RUNNING';
  const speedKmh     = Math.max(20, train.current_speed || 80);

  const LOCO_W  = 0.38;
  const COACH_W = 0.44;
  const GAP     = 0.04;
  const totalLen = LOCO_W / 2 + GAP + COACH_W + GAP + COACH_W + GAP + COACH_W + GAP + COACH_W / 2;

  const locoX   =  totalLen / 2 - LOCO_W / 2;
  const coachXs = [
    locoX - LOCO_W / 2  - GAP - COACH_W / 2,
    locoX - LOCO_W / 2  - GAP - COACH_W * 1.5 - GAP,
    locoX - LOCO_W / 2  - GAP - COACH_W * 2.5 - GAP * 2,
    locoX - LOCO_W / 2  - GAP - COACH_W * 3.5 - GAP * 3,
  ];

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const targetKm = Math.max(0.5, train.position_km || 0.5);

    if (isRunning && !train.held_in_loop) {
      const kmPerSec = speedKmh / 3600;
      const isDown = train.direction === 'DOWN';

      if (isDown) {
        localKm.current = localKm.current - kmPerSec * delta * 200;
        if (targetKm < localKm.current) localKm.current = targetKm;
        if (localKm.current < 0) localKm.current = 90;
      } else {
        localKm.current = localKm.current + kmPerSec * delta * 200;
        if (targetKm > localKm.current) localKm.current = targetKm;
        if (localKm.current > 90) localKm.current = 0.5;
      }
    } else {
      localKm.current += (targetKm - localKm.current) * Math.min(1, 3 * delta);
    }

    const worldX = localKm.current * SCALE;
    const isDown = train.direction === 'DOWN';
    const mainZ = isDown ? 1.4 : 0;
    const loopZ = isDown ? 2.9 : -1.5;
    const targetZ = train.held_in_loop ? loopZ : mainZ;
    groupRef.current.position.x = worldX;
    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * Math.min(1, 4 * delta);
    groupRef.current.position.y = RAIL_Y - 0.055;
    groupRef.current.rotation.y = isDown ? Math.PI : 0;

    // Harmonic track motion
    if (isRunning && !train.held_in_loop) {
      const t = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(t * 26) * 0.0025;
    } else {
      groupRef.current.rotation.z = 0;
    }
  });

  if (train.status === 'COMPLETED') return null;

  const currentKm = Math.max(0.5, train.position_km || 0.5);

  return (
    <group ref={groupRef} position={[currentKm * SCALE, RAIL_Y - 0.055, 0]} onClick={onClick}>

      {/* Loco */}
      <ICFCoach xOff={locoX} colors={colors} isLoco />

      {/* Daytime Headlight Beam */}
      {isRunning && (
        <group position={[locoX + LOCO_W / 2 + 0.01, RAIL_Y + 0.04, 0]}>
          <pointLight color="#fffde7" intensity={2.5} distance={6} />
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[1.5, -0.04, 0]}>
            <coneGeometry args={[0.75, 3.0, 32]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      )}

      {/* 4 Coaches */}
      {coachXs.map((cx, i) => (
        <ICFCoach key={i} xOff={cx} colors={colors} isLast={i === coachXs.length - 1} />
      ))}

      {/* Crisp Light HUD Label */}
      <Html position={[0, 0.54, 0]} center distanceFactor={5.5}>
        <div style={{
          background: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(16px)',
          border: `1.5px solid ${colors.accent || colors.body}`, borderRadius: 10,
          padding: '6px 10px', minWidth: 120, pointerEvents: 'none',
          fontFamily: 'JetBrains Mono, monospace', userSelect: 'none',
          boxShadow: '0 6px 20px rgba(0,0,0,0.12)'
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            borderBottom:'1px solid rgba(15,23,42,0.08)', paddingBottom:4, marginBottom:4 }}>
            <span style={{ fontSize:10, fontWeight:900, color:'#0f172a', letterSpacing:0.5 }}>
              {(train.id||'').split('-')[0]}
            </span>
            <span style={{ width:8, height:8, borderRadius:'50%', background:colors.accent || colors.body }} />
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
            <span style={{ fontSize:8, color:'#64748b', fontWeight:700 }}>SPEED</span>
            <span style={{ fontSize:9, color:'#059669', fontWeight:900 }}>
              {Math.round(train.current_speed||80)} km/h
            </span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <span style={{ fontSize:8, color:'#64748b', fontWeight:700 }}>DELAY</span>
            <span style={{ fontSize:9, fontWeight:900,
              color:(train.delay_min||0)>5?'#e11d48':'#0f172a' }}>
              {(train.delay_min||0).toFixed(1)} min
            </span>
          </div>
          {train.held_in_loop && (
            <div style={{ marginTop:4, fontSize:8, fontWeight:900, color:'#b45309',
              background:'rgba(254,243,199,0.9)', border:'1px solid #f59e0b',
              borderRadius:4, textAlign:'center', padding:'2px 4px' }}>⚠ SIDING HOLD</div>
          )}
        </div>
      </Html>

      {train.held_in_loop && (
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI/2,0,0]}>
          <ringGeometry args={[0.32, 0.38, 32]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

/* ─────────────────────────────────────────
   RAILWAY TRACK & BALLAST
   ───────────────────────────────────────── */
function RailTracks() {
  const sleepers = useMemo(() => {
    const arr = [];
    for (let x = -0.5; x <= TRACK_LEN + 0.5; x += 0.18) arr.push(x);
    return arr;
  }, []);

  const ohePoles = useMemo(() => {
    const arr = [];
    for (let km = 0; km <= 90; km += 5) arr.push(km * SCALE);
    return arr;
  }, []);

  const GAUGE = 0.13;

  return (
    <group>
      {/* ── Sub-ballast Embankment ── */}
      <mesh position={[TRACK_LEN/2, 0.02, 0.6]} receiveShadow>
        <boxGeometry args={[TRACK_LEN + 4, 0.1, 2.9]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>

      {/* ── Ballast Track 1 (UP) ── */}
      <mesh position={[TRACK_LEN/2, 0.04, 0]} receiveShadow>
        <boxGeometry args={[TRACK_LEN+3, 0.048, 0.58]} />
        <meshStandardMaterial color="#57534e" roughness={0.98} />
      </mesh>

      {/* ── Ballast Track 2 (DOWN) ── */}
      <mesh position={[TRACK_LEN/2, 0.04, 1.4]} receiveShadow>
        <boxGeometry args={[TRACK_LEN+3, 0.048, 0.58]} />
        <meshStandardMaterial color="#57534e" roughness={0.98} />
      </mesh>

      {/* ── Concrete Sleepers (UP + DOWN) ── */}
      <Instances limit={sleepers.length * 2}>
        <boxGeometry args={[0.022, 0.014, 0.54]} />
        <meshStandardMaterial color="#3d3834" roughness={0.9} />
        {sleepers.map((x, i) => (
          <React.Fragment key={i}>
            <Instance position={[x, RAIL_Y - 0.005, 0]} />
            <Instance position={[x, RAIL_Y - 0.005, 1.4]} />
          </React.Fragment>
        ))}
      </Instances>

      {/* ── Polished Steel Rails (UP line, 2 rails) ── */}
      {[-GAUGE/2, GAUGE/2].map((z, i) => (
        <mesh key={`ru${i}`} position={[TRACK_LEN/2, RAIL_Y, z]} castShadow>
          <boxGeometry args={[TRACK_LEN+3, 0.014, 0.012]} />
          <meshStandardMaterial color="#b0b0a8" metalness={0.95} roughness={0.06} />
        </mesh>
      ))}

      {/* ── Polished Steel Rails (DOWN line) ── */}
      {[-GAUGE/2, GAUGE/2].map((z, i) => (
        <mesh key={`rd${i}`} position={[TRACK_LEN/2, RAIL_Y, z+1.4]} castShadow>
          <boxGeometry args={[TRACK_LEN+3, 0.014, 0.012]} />
          <meshStandardMaterial color="#b0b0a8" metalness={0.95} roughness={0.06} />
        </mesh>
      ))}

      {/* ── OHE Overhead Electrification Masts ── */}
      <Instances castShadow limit={ohePoles.length}>
        <boxGeometry args={[0.02, 1.24, 0.022]} />
        <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
        {ohePoles.map((x, i) => <Instance key={`mast-${i}`} position={[x, 0.62, -0.85]} />)}
      </Instances>
      <Instances limit={ohePoles.length}>
        <boxGeometry args={[0.013, 0.013, 0.42]} />
        <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
        {ohePoles.map((x, i) => <Instance key={`arm-${i}`} position={[x, 1.17, -0.62]} />)}
      </Instances>
      <Instances limit={ohePoles.length}>
        <cylinderGeometry args={[0.012, 0.012, 0.06, 8]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.9} roughness={0.05} />
        {ohePoles.map((x, i) => <Instance key={`ins-${i}`} position={[x, 1.12, -0.52]} rotation={[Math.PI/2,0,0]} />)}
      </Instances>
      <Line points={ohePoles.map(x=>[x,1.17,-0.52])} color="#94a3b8" lineWidth={1.3} />
    </group>
  );
}

/* ─────────────────────────────────────────
   LOOP CURVE (Station Siding Lines)
   ───────────────────────────────────────── */
function LoopLine({ stationKm }) {
  const cx = stationKm * SCALE;
  const ptsUp = useMemo(() => new THREE.CubicBezierCurve3(
    new THREE.Vector3(cx-2.5, RAIL_Y+0.002, 0),
    new THREE.Vector3(cx-1.0, RAIL_Y+0.002, -1.5),
    new THREE.Vector3(cx+1.0, RAIL_Y+0.002, -1.5),
    new THREE.Vector3(cx+2.5, RAIL_Y+0.002, 0),
  ).getPoints(44), [cx]);

  const ptsDown = useMemo(() => new THREE.CubicBezierCurve3(
    new THREE.Vector3(cx-2.5, RAIL_Y+0.002, 1.4),
    new THREE.Vector3(cx-1.0, RAIL_Y+0.002, 2.9),
    new THREE.Vector3(cx+1.0, RAIL_Y+0.002, 2.9),
    new THREE.Vector3(cx+2.5, RAIL_Y+0.002, 1.4),
  ).getPoints(44), [cx]);

  return (
    <>
      <Line points={ptsUp} color="#4b5563" lineWidth={2.5} />
      <Line points={ptsUp.map(p=>[p.x,p.y+0.004,p.z])} color="#818cf8" lineWidth={1.0} transparent opacity={0.5} />
      <Line points={ptsDown} color="#4b5563" lineWidth={2.5} />
      <Line points={ptsDown.map(p=>[p.x,p.y+0.004,p.z])} color="#818cf8" lineWidth={1.0} transparent opacity={0.5} />
    </>
  );
}

/* ─────────────────────────────────────────
   DAYLIGHT SIGNAL POST
   ───────────────────────────────────────── */
function SignalPost({ state: sig }) {
  const COLS = { GREEN:'#10b981', YELLOW:'#f59e0b', RED:'#ef4444' };
  const col  = COLS[sig] || COLS.GREEN;
  return (
    <group position={[0.55, 0, 0.42]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.013, 0.018, 1.1, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.065, 0.24, 0.045]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {['GREEN','YELLOW','RED'].map((s,i)=>(
        <mesh key={s} position={[0, 1.19 - i * 0.09, 0.025]}>
          <sphereGeometry args={[0.02, 12, 12]} />
          <meshStandardMaterial
            color={sig===s ? col : '#1e293b'}
            emissive={sig===s ? col : '#000000'}
            emissiveIntensity={sig===s ? 3.5 : 0}
          />
        </mesh>
      ))}
      <pointLight position={[0, sig==='GREEN'?1.19 : sig==='YELLOW'?1.10 : 1.01, 0.08]} color={col} intensity={1.2} distance={2.5} />
    </group>
  );
}

/* ─────────────────────────────────────────
   STATION PLATFORM (Crisp Daylight Architecture)
   ───────────────────────────────────────── */
function StationPlatform({ station, signal }) {
  const x = station.km * SCALE;
  return (
    <group position={[x, 0, 0]}>
      {/* Concrete Platform Deck */}
      <mesh position={[0, 0.1, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.2, 0.68]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
      </mesh>
      {/* Yellow Safety Line */}
      <mesh position={[0, 0.202, -0.70]}>
        <boxGeometry args={[2.0, 0.003, 0.04]} />
        <meshStandardMaterial color="#eab308" />
      </mesh>
      {/* Royal Navy Blue Canopy */}
      <mesh position={[0, 0.88, -1.06]} castShadow>
        <boxGeometry args={[2.1, 0.032, 0.92]} />
        <meshStandardMaterial color="#1e3a8a" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Canopy Steel Pillars */}
      {[-0.8, 0, 0.8].map((px, i) => (
        <mesh key={i} position={[px, 0.45, -0.78]} castShadow>
          <boxGeometry args={[0.04, 0.9, 0.04]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
      ))}
      {/* Station Building */}
      <mesh position={[0, 0.48, -1.7]} castShadow>
        <boxGeometry args={[1.1, 0.75, 0.4]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.46, -1.50]}>
        <boxGeometry args={[0.74, 0.35, 0.015]} />
        <meshStandardMaterial color="#0ea5e9" transparent opacity={0.65} metalness={0.9} roughness={0.04} />
      </mesh>

      {/* Station Name HUD Badge */}
      <Html position={[0, 1.05, -1.55]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
        <div style={{
          background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(15,23,42,0.15)',
          borderRadius: 8, padding: '4px 10px', boxShadow: '0 4px 14px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 900, color: '#0f172a', whiteSpace: 'nowrap' }}>
            {station.name}
          </div>
          <div style={{ fontSize: 8, color: '#4f46e5', fontWeight: 800, textAlign: 'center' }}>
            {station.km} KM · IR CONTROL
          </div>
        </div>
      </Html>

      <SignalPost state={signal} />
    </group>
  );
}

/* ─────────────────────────────────────────
   GROUND — Sunny Indian Railway Landscape
   ───────────────────────────────────────── */
function Ground() {
  const W = TRACK_LEN + 80;
  const MID = TRACK_LEN / 2;
  return (
    <group>
      {/* Main Dry Earth Plains */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, -0.02, 2]} receiveShadow>
        <planeGeometry args={[W, 85]} />
        <meshStandardMaterial color="#c4a46b" roughness={0.97} />
      </mesh>

      {/* Lush Green Farm Fields */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, -0.01, -9]}>
        <planeGeometry args={[W, 15]} />
        <meshStandardMaterial color="#65a30d" roughness={0.95} />
      </mesh>
      {/* Golden Wheat Fields Strip */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, -0.01, -5.5]}>
        <planeGeometry args={[W, 5]} />
        <meshStandardMaterial color="#eab308" roughness={0.94} />
      </mesh>

      {/* Embankment Terrain */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, 0.0, 1.4]}>
        <planeGeometry args={[W, 5]} />
        <meshStandardMaterial color="#9e8562" roughness={0.95} />
      </mesh>

      {/* Highway Road Along Corridor */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, -0.005, 5.5]}>
        <planeGeometry args={[W, 1.6]} />
        <meshStandardMaterial color="#44403c" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, 0.001, 5.5]}>
        <planeGeometry args={[W, 0.06]} />
        <meshStandardMaterial color="#fde047" roughness={0.9} />
      </mesh>

      {/* Distant Green Horizon Line */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID, -0.01, -22]}>
        <planeGeometry args={[W+40, 18]} />
        <meshStandardMaterial color="#5a7a3a" roughness={0.96} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────
   DAYTIME TREES (Lush Greenery Along Track)
   ───────────────────────────────────────── */
function Trees() {
  const treeData = useMemo(() => {
    const rng = (seed) => { const s=seed*9301+49297; return (s%233280)/233280; };
    const arr = [];
    for (let i = 0; i < 90; i++) {
      const x = rng(i*7+1) * TRACK_LEN;
      const side = rng(i*3+2) > 0.5 ? 1 : -1;
      const z = side * (3.5 + rng(i*5+3) * 8);
      const h = 0.5 + rng(i*11+4) * 0.7;
      arr.push({ x, z, h, key: i });
    }
    return arr;
  }, []);
  return (
    <group>
      <Instances castShadow limit={90}>
        <cylinderGeometry args={[0.03, 0.055, 1, 6]} />
        <meshStandardMaterial color="#713f12" roughness={0.9} />
        {treeData.map(t => <Instance key={`t1-${t.key}`} position={[t.x, t.h*0.35, t.z]} scale={[1, t.h*0.7, 1]} />)}
      </Instances>
      <Instances castShadow limit={90}>
        <coneGeometry args={[0.22, 1, 7]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
        {treeData.map(t => <Instance key={`t2-${t.key}`} position={[t.x, t.h*0.8, t.z]} scale={[1, t.h*0.7, 1]} />)}
      </Instances>
      <Instances castShadow limit={90}>
        <coneGeometry args={[0.22*0.65, 1, 7]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
        {treeData.map(t => <Instance key={`t3-${t.key}`} position={[t.x, t.h*1.05, t.z]} scale={[1, t.h*0.5, 1]} />)}
      </Instances>
    </group>
  );
}

/* ─────────────────────────────────────────
   DAYTIME ARRIVAL BEACON
   ───────────────────────────────────────── */
function ArrivalBeacon({ stationKm, label }) {
  const ringRef = useRef();
  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1.0 + Math.sin(clock.elapsedTime * 5) * 0.35;
    ringRef.current.scale.set(s, s, s);
    ringRef.current.material.opacity = 0.65 + Math.sin(clock.elapsedTime * 5) * 0.35;
  });
  return (
    <group position={[stationKm * SCALE, 0.2, 0]}>
      <mesh ref={ringRef} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[0.3, 0.44, 32]} />
        <meshBasicMaterial color="#16a34a" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#16a34a" intensity={1.5} distance={3.5} />
      <Html position={[0, 0.8, 0]} center distanceFactor={8}>
        <div style={{
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)',
          border: '1px solid #16a34a', borderRadius: 8, padding: '4px 10px',
          fontSize: 9, fontWeight: 900, color: '#15803d', whiteSpace: 'nowrap',
          boxShadow: '0 4px 14px rgba(22,163,74,0.3)', fontFamily: 'JetBrains Mono, monospace'
        }}>
          🚉 PLATFORM CLEAR — {label}
        </div>
      </Html>
    </group>
  );
}

/* ─────────────────────────────────────────
   SUNNY DUST MOTES
   ───────────────────────────────────────── */
function SunnyDust({ count = 90 }) {
  const ref = useRef();
  const pos = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3]     = Math.random() * TRACK_LEN * 1.2;
      a[i * 3 + 1] = Math.random() * 5 + 0.3;
      a[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    return a;
  }, [count]);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.00015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={pos} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#fde68a" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

/* ─────────────────────────────────────────
   CINEMATIC CAMERA RIG
   ───────────────────────────────────────── */
function CameraRig({ mode, followId, trains }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(TRACK_LEN/2, 0, 0));
  const orbitRef = useRef();

  useEffect(() => {
    if (mode === 'OVERVIEW') {
      camera.position.set(TRACK_LEN/2, 8.5, 16.5);
      target.current.set(TRACK_LEN/2, 0, 0.5);
      camera.lookAt(target.current);
      if (orbitRef.current) { orbitRef.current.target.set(TRACK_LEN/2, 0, 0.5); orbitRef.current.update(); }
    } else if (mode === 'CINEMATIC') {
      camera.position.set(TRACK_LEN/2 + 2.5, 3.2, 8.2);
      target.current.set(TRACK_LEN/2, 0.4, 0.5);
      camera.lookAt(target.current);
      if (orbitRef.current) { orbitRef.current.target.set(TRACK_LEN/2, 0.4, 0.5); orbitRef.current.update(); }
    }
  }, [mode, camera]);

  useFrame((state, delta) => {
    if (mode === 'FOLLOW' && followId) {
      const t = trains.find(t => t.id === followId);
      if (!t) return;
      const tx = Math.max(0.5, t.position_km || 0.5) * SCALE;
      const tz = t.held_in_loop ? -1.5 : 0;
      const wantPos    = new THREE.Vector3(tx - 2.2, 1.6, tz + 3.6);
      const wantTarget = new THREE.Vector3(tx + 0.6, 0.3, tz);
      camera.position.lerp(wantPos,   Math.min(1, 2.5 * delta));
      target.current.lerp(wantTarget, Math.min(1, 3.2 * delta));
      camera.lookAt(target.current);
      if (orbitRef.current) { orbitRef.current.target.copy(target.current); orbitRef.current.update(); }
    } else if (mode === 'CINEMATIC' && orbitRef.current) {
      orbitRef.current.autoRotate = true;
      orbitRef.current.autoRotateSpeed = 0.35;
    } else if (orbitRef.current) {
      orbitRef.current.autoRotate = false;
    }
  });

  return (
    <OrbitControls
      ref={orbitRef}
      enableDamping
      dampingFactor={0.08}
      enablePan
      panSpeed={0.6}
      rotateSpeed={0.55}
      zoomSpeed={0.9}
      minDistance={1.2}
      maxDistance={28}
      enabled={mode !== 'FOLLOW'}
      target={[TRACK_LEN/2, 0.4, 0.5]}
    />
  );
}

const DEFAULT_TRAINS = [
  { id: 'VB-20102',  name: 'Vande Bharat Express',  type: 'Vande Bharat', priority: 1.00, max_speed: 160, current_speed: 152, position_km: 46, status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#4F46E5', signal: 'GREEN' },
  { id: 'RAJ-12302', name: 'Howrah Rajdhani Express', type: 'Rajdhani',    priority: 0.95, max_speed: 130, current_speed: 124, position_km: 32, status: 'RUNNING', held_in_loop: false, delay_min: 0.6, color: '#E11D48', signal: 'DOUBLE_YELLOW' },
  { id: 'SF-12258',  name: 'Kashi Vishwanath SF',     type: 'Superfast',   priority: 0.80, max_speed: 110, current_speed: 102, position_km: 20, status: 'RUNNING', held_in_loop: false, delay_min: 0.2, color: '#7C3AED', signal: 'GREEN' },
  { id: 'G-901',     name: 'BOXN Coal Freight',       type: 'Goods',       priority: 0.20, max_speed: 65,  current_speed: 0,   position_km: 58, status: 'HOLD',    held_in_loop: true,  delay_min: 6.8, color: '#059669', signal: 'RED' },
  { id: 'PAS-11101', name: 'Jhansi Passenger Local',  type: 'Passenger',   priority: 0.50, max_speed: 80,  current_speed: 76,  position_km: 74, status: 'RUNNING', held_in_loop: false, delay_min: 1.4, color: '#D97706', signal: 'YELLOW' },
];

/* ─────────────────────────────────────────
   MAIN 3D SCENE EXPORT (Daylight Edition)
   ───────────────────────────────────────── */
export default function Railway3DScene({ trains = [], onTrainClick, height = '450px' }) {
  const [mode,     setMode]     = useState('CINEMATIC');
  const [followId, setFollowId] = useState('');

  const displayTrains = useMemo(() => (trains && trains.length > 0 ? trains : DEFAULT_TRAINS), [trains]);
  const activeTrains = useMemo(() => displayTrains.filter(t => t.status==='RUNNING' && (t.position_km||0) >= 0), [displayTrains]);
  useEffect(() => {
    if (activeTrains.length > 0 && !followId) setFollowId(activeTrains[0].id);
  }, [activeTrains, followId]);

  const signals = useMemo(() => {
    const s = {};
    STATIONS.forEach(st => {
      const held = displayTrains.some(t=>t.status==='RUNNING'&&t.held_in_loop&&Math.abs(t.position_km-st.km)<1.5);
      const inc  = displayTrains.some(t=>t.status==='RUNNING'&&!held&&t.position_km>st.km-4&&t.position_km<=st.km);
      s[st.id] = held?'YELLOW': inc?'RED':'GREEN';
    });
    return s;
  }, [displayTrains]);

  const renderTrains = useMemo(() => displayTrains.filter(t => t.status !== 'COMPLETED'), [displayTrains]);

  return (
    <div style={{ position:'relative', width:'100%', height, borderRadius:18,
      overflow:'hidden', border:'1px solid rgba(15,23,42,0.1)',
      background:'#e0f2fe', boxShadow:'0 16px 40px rgba(15,23,42,0.08)' }}>

      {/* Tactical Glass HUD Header */}
      <div style={{ position:'absolute', top:14, left:14, zIndex:10,
        display:'flex', flexWrap:'wrap', gap:8 }}>
        <div style={{ display:'flex', background:'rgba(255,255,255,0.92)',
          backdropFilter:'blur(16px)', border:'1px solid rgba(15,23,42,0.12)',
          borderRadius:12, padding:4, gap:2, boxShadow:'0 4px 16px rgba(0,0,0,0.08)' }}>
          {[
            ['CINEMATIC', '🎥'],
            ['OVERVIEW', '🌐'],
            ['FOLLOW', '🚂']
          ].map(([m, icon]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding:'6px 12px', borderRadius:8, border:'none', cursor:'pointer',
                fontSize:10, fontWeight:900, letterSpacing:0.5,
                background: mode === m ? '#4f46e5' : 'transparent',
                color: mode === m ? '#ffffff' : '#64748b',
                transition:'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              {icon} {m}
            </button>
          ))}
        </div>

        {mode === 'FOLLOW' && activeTrains.length > 0 && (
          <select
            value={followId}
            onChange={e => setFollowId(e.target.value)}
            style={{
              background:'rgba(255,255,255,0.94)', backdropFilter:'blur(16px)',
              border:'1px solid rgba(79,70,229,0.3)', borderRadius:12,
              padding:'6px 12px', fontSize:10, fontWeight:800, color:'#0f172a',
              cursor:'pointer', outline:'none', boxShadow:'0 4px 16px rgba(0,0,0,0.08)'
            }}
          >
            {activeTrains.map(t => (
              <option key={t.id} value={t.id}>
                {(t.id||'').split('-')[0]} — {t.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Bottom Right Interaction Guide */}
      <div style={{ position:'absolute', bottom:14, right:14, zIndex:10,
        background:'rgba(255,255,255,0.9)', backdropFilter:'blur(16px)',
        border:'1px solid rgba(15,23,42,0.1)', borderRadius:10,
        padding:'6px 14px', fontSize:10, color:'#64748b', fontWeight:700,
        fontFamily:'JetBrains Mono, monospace', userSelect:'none', pointerEvents:'none' }}>
        <span style={{ color:'#16a34a' }}>●</span> 3D DIGITAL TWIN · GZB-CNB 90KM CORRIDOR
      </div>

      <Canvas
        shadows
        camera={{ position:[TRACK_LEN/2 + 2.5, 3.2, 8.2], fov:50 }}
        gl={{ antialias:true, alpha:false, powerPreference:'high-performance' }}
        dpr={[1, 1.5]}
        frameloop="always"
      >
        {/* Crisp Sunny Sky Dome */}
        <Sky
          sunPosition={[70, 35, -25]}
          turbidity={2.8}
          rayleigh={0.4}
          mieCoefficient={0.005}
          mieDirectionalG={0.8}
        />

        {/* Ambient & Warm Daylight Sun */}
        <ambientLight intensity={1.8} color="#ffffff" />
        <directionalLight
          position={[TRACK_LEN * 0.6, 32, 14]}
          intensity={3.5}
          color="#fffbeb"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={120}
          shadow-camera-left={-50}
          shadow-camera-right={50}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
        />
        <directionalLight position={[-10, 15, -10]} intensity={0.9} color="#bae6fd" />
        <hemisphereLight skyColor="#7dd3fc" groundColor="#d4d4d8" intensity={0.8} />

        <Ground />
        <RailTracks />

        {STATIONS.map(st => (
          <StationPlatform key={st.id} station={st} signal={signals[st.id]} />
        ))}
        {STATIONS.filter(s => s.km > 0 && s.km < 90).map(st => (
          <LoopLine key={st.id} stationKm={st.km} />
        ))}

        {renderTrains.map(t => (
          <FullTrain key={t.id} train={t} onClick={() => onTrainClick && onTrainClick(t)} />
        ))}

        {STATIONS.map(st => {
          const arrived = renderTrains.some(t =>
            t.status === 'RUNNING' && Math.abs((t.position_km||0) - st.km) < 1.5
          );
          return arrived ? <ArrivalBeacon key={st.id} stationKm={st.km} label={st.name} /> : null;
        })}

        <Trees />
        <SunnyDust />
        <fog attach="fog" args={['#e0f2fe', 45, 140]} />
        <CameraRig mode={mode} followId={followId} trains={renderTrains} />
      </Canvas>
    </div>
  );
}
