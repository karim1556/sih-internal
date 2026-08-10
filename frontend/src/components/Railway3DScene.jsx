'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, Environment, Html, OrbitControls, Sky } from '@react-three/drei';
import * as THREE from 'three';

/* ─────────────────────────────────────────
   CONFIG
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
  'Vande Bharat': { body:'#0c3b8c', stripe:'#ffffff', roof:'#1a5cba' },
  'Rajdhani':     { body:'#7f1d1d', stripe:'#fbbf24', roof:'#991b1b' },
  'Superfast':    { body:'#3730a3', stripe:'#a5b4fc', roof:'#4338ca' },
  'Passenger':    { body:'#7c2d12', stripe:'#fed7aa', roof:'#9a3412' },
  'Goods':        { body:'#14532d', stripe:'#86efac', roof:'#166534' },
  'Special':      { body:'#075985', stripe:'#7dd3fc', roof:'#0369a1' },
};
const DEFAULT_COLORS = { body:'#312e81', stripe:'#a5b4fc', roof:'#3730a3' };

/* ─────────────────────────────────────────
   DETAILED ICF COACH (procedural, always works)
   ───────────────────────────────────────── */
function ICFCoach({ xOff = 0, colors, isLoco = false }) {
  const { body, stripe, roof } = colors;
  const L = isLoco ? 0.36 : 0.42;   // length
  const W = 0.13;                    // width
  const H = 0.12;                   // height

  return (
    <group position={[xOff, RAIL_Y + H / 2, 0]}>

      {/* Body shell */}
      <mesh castShadow>
        <boxGeometry args={[L, H, W]} />
        <meshStandardMaterial color={body} roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, H / 2 + 0.012, 0]} castShadow>
        <boxGeometry args={[L + 0.01, 0.024, W + 0.006]} />
        <meshStandardMaterial color={roof} roughness={0.35} metalness={0.4} />
      </mesh>

      {/* White stripe */}
      <mesh position={[0, 0.022, W / 2 + 0.001]}>
        <boxGeometry args={[L, 0.022, 0.002]} />
        <meshStandardMaterial color={stripe} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.022, -W / 2 - 0.001]}>
        <boxGeometry args={[L, 0.022, 0.002]} />
        <meshStandardMaterial color={stripe} roughness={0.6} />
      </mesh>

      {/* Windows */}
      {isLoco ? (
        /* Loco windshield */
        <mesh position={[L / 2 - 0.04, 0.01, W / 2 + 0.001]}>
          <boxGeometry args={[0.06, 0.05, 0.002]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.95} roughness={0.04} transparent opacity={0.8} />
        </mesh>
      ) : (
        /* Passenger windows */
        <>
          {[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((wx, i) => (
            <React.Fragment key={i}>
              <mesh position={[wx, 0.012, W / 2 + 0.001]}>
                <boxGeometry args={[0.038, 0.038, 0.002]} />
                <meshStandardMaterial color="#0c4a6e" metalness={0.9} roughness={0.04} transparent opacity={0.85} />
              </mesh>
              <mesh position={[wx, 0.012, -W / 2 - 0.001]}>
                <boxGeometry args={[0.038, 0.038, 0.002]} />
                <meshStandardMaterial color="#0c4a6e" metalness={0.9} roughness={0.04} transparent opacity={0.85} />
              </mesh>
            </React.Fragment>
          ))}
        </>
      )}

      {/* Yellow doors */}
      {[-L / 2 + 0.038, L / 2 - 0.038].map((dx, i) => (
        <mesh key={i} position={[dx, -0.012, W / 2 + 0.001]}>
          <boxGeometry args={[0.028, 0.075, 0.002]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.5} />
        </mesh>
      ))}

      {/* Underframe */}
      <mesh position={[0, -H / 2 - 0.012, 0]}>
        <boxGeometry args={[L - 0.02, 0.018, W - 0.01]} />
        <meshStandardMaterial color="#1c1917" metalness={0.7} />
      </mesh>

      {/* Bogies (2 per car) */}
      {[-L * 0.33, L * 0.33].map((bx, bi) => (
        <group key={bi} position={[bx, -H / 2 - 0.028, 0]}>
          <mesh>
            <boxGeometry args={[0.1, 0.016, W + 0.01]} />
            <meshStandardMaterial color="#292524" metalness={0.6} />
          </mesh>
          {/* Wheels */}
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

      {/* Pantograph (loco only) */}
      {isLoco && (
        <group position={[-0.05, H / 2 + 0.025, 0]}>
          <Line points={[[-0.022, 0, 0], [0, 0.065, 0], [0.022, 0.125, 0]]} color="#e2e8f0" lineWidth={1.4} />
          <Line points={[[ 0.022, 0, 0], [0, 0.065, 0], [-0.022, 0.125, 0]]} color="#e2e8f0" lineWidth={1.4} />
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[0.06, 0.008, 0.015]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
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

  // Spacing: loco 0.38 wide + 4 coaches 0.44 wide each, gap 0.04
  const LOCO_W  = 0.38;
  const COACH_W = 0.44;
  const GAP     = 0.04;
  const totalLen = LOCO_W / 2 + GAP + COACH_W + GAP + COACH_W + GAP + COACH_W + GAP + COACH_W / 2;

  // Loco at front (positive X = front of train)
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
      // Smoothly move to backend position, but also auto-advance locally
      // so the train always appears to move even between 3-sec polls
      const kmPerSec = speedKmh / 3600;
      const isDown = train.direction === 'DOWN';
      
      if (isDown) {
        localKm.current = localKm.current - kmPerSec * delta * 200; // scaled for world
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
    const mainZ = isDown ? 1.4 : 0; // matching actual track positions
    const loopZ = isDown ? 2.9 : -1.5; 
    const targetZ = train.held_in_loop ? loopZ : mainZ;
    groupRef.current.position.x = worldX;
    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * Math.min(1, 4 * delta);
    groupRef.current.position.y = RAIL_Y - 0.055; // so wheels sit on rail
    groupRef.current.rotation.y = isDown ? Math.PI : 0;

    // Gentle sway while running
    if (isRunning && !train.held_in_loop) {
      const t = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(t * 28) * 0.0025;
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

      {/* Headlight */}
      {isRunning && (
        <group position={[locoX + LOCO_W / 2 + 0.01, RAIL_Y + 0.04, 0]}>
          <pointLight color="#fffde7" intensity={3} distance={6} />
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[1.5, -0.05, 0]}>
            <coneGeometry args={[0.8, 3, 32]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.15} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh><sphereGeometry args={[0.013, 10, 10]} /><meshBasicMaterial color="#fef08a" /></mesh>
        </group>
      )}

      {/* 4 Coaches */}
      {coachXs.map((cx, i) => (
        <ICFCoach key={i} xOff={cx} colors={colors} />
      ))}

      {/* HUD label */}
      <Html position={[0, 0.52, 0]} center distanceFactor={5}>
        <div style={{
          background: 'rgba(15,23,42,0.93)', backdropFilter: 'blur(12px)',
          border: `1px solid ${colors.body}88`, borderRadius: 10,
          padding: '6px 10px', minWidth: 115, pointerEvents: 'none',
          fontFamily: 'monospace', userSelect: 'none',
          boxShadow: `0 4px 24px rgba(0,0,0,0.6), 0 0 12px ${colors.body}44`
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            borderBottom:'1px solid rgba(255,255,255,0.12)', paddingBottom:4, marginBottom:4 }}>
            <span style={{ fontSize:10, fontWeight:900, color:'#f8fafc' }}>
              {(train.id||'').split('-')[0]}
            </span>
            <span style={{ width:8, height:8, borderRadius:'50%', background:colors.body,
              boxShadow:`0 0 8px ${colors.body}` }} />
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
            <span style={{ fontSize:8, color:'#94a3b8', fontWeight:700 }}>SPD</span>
            <span style={{ fontSize:9, color:'#34d399', fontWeight:900 }}>
              {Math.round(train.current_speed||80)} km/h
            </span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <span style={{ fontSize:8, color:'#94a3b8', fontWeight:700 }}>DLY</span>
            <span style={{ fontSize:9, fontWeight:900,
              color:(train.delay_min||0)>5?'#f87171':'#e2e8f0' }}>
              {(train.delay_min||0).toFixed(1)} m
            </span>
          </div>
          {train.held_in_loop && (
            <div style={{ marginTop:4, fontSize:8, fontWeight:900, color:'#fbbf24',
              background:'rgba(120,53,15,0.5)', border:'1px solid #d9770655',
              borderRadius:5, textAlign:'center', padding:'2px 5px' }}>⚠ LOOP HELD</div>
          )}
        </div>
      </Html>

      {train.held_in_loop && (
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI/2,0,0]}>
          <ringGeometry args={[0.30, 0.36, 32]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

/* ─────────────────────────────────────────
   RAILWAY TRACK (detailed procedural)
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
      {/* ── Embankment ── */}
      <mesh position={[TRACK_LEN/2, 0.02, 0.6]} receiveShadow>
        <boxGeometry args={[TRACK_LEN + 3, 0.1, 2.8]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>

      {/* ── Ballast (UP) ── */}
      <mesh position={[TRACK_LEN/2, 0.04, 0]} receiveShadow>
        <boxGeometry args={[TRACK_LEN+2, 0.048, 0.56]} />
        <meshStandardMaterial color="#57534e" roughness={0.98} />
      </mesh>

      {/* ── Ballast (DOWN) ── */}
      <mesh position={[TRACK_LEN/2, 0.04, 1.4]} receiveShadow>
        <boxGeometry args={[TRACK_LEN+2, 0.048, 0.56]} />
        <meshStandardMaterial color="#57534e" roughness={0.98} />
      </mesh>

      {/* ── Sleepers (UP + DOWN) ── */}
      {sleepers.map((x, i) => (
        <React.Fragment key={i}>
          <mesh position={[x, RAIL_Y - 0.005, 0]}>
            <boxGeometry args={[0.02, 0.012, 0.52]} />
            <meshStandardMaterial color="#3d3834" roughness={0.9} />
          </mesh>
          <mesh position={[x, RAIL_Y - 0.005, 1.4]}>
            <boxGeometry args={[0.02, 0.012, 0.52]} />
            <meshStandardMaterial color="#3d3834" roughness={0.9} />
          </mesh>
        </React.Fragment>
      ))}

      {/* ── Rails (UP line, 2 rails) ── */}
      {[-GAUGE/2, GAUGE/2].map((z, i) => (
        <mesh key={`ru${i}`} position={[TRACK_LEN/2, RAIL_Y, z]} castShadow>
          <boxGeometry args={[TRACK_LEN+2, 0.014, 0.012]} />
          <meshStandardMaterial color="#b0b0a8" metalness={0.95} roughness={0.06} />
        </mesh>
      ))}

      {/* ── Rails (DOWN line, offset +1.4 Z) ── */}
      {[-GAUGE/2, GAUGE/2].map((z, i) => (
        <mesh key={`rd${i}`} position={[TRACK_LEN/2, RAIL_Y, z+1.4]} castShadow>
          <boxGeometry args={[TRACK_LEN+2, 0.014, 0.012]} />
          <meshStandardMaterial color="#b0b0a8" metalness={0.95} roughness={0.06} />
        </mesh>
      ))}

      {/* ── OHE masts ── */}
      {ohePoles.map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.62, -0.85]} castShadow>
            <boxGeometry args={[0.02, 1.24, 0.022]} />
            <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.17, -0.62]}>
            <boxGeometry args={[0.013, 0.013, 0.42]} />
            <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.12, -0.52]} rotation={[Math.PI/2,0,0]}>
            <cylinderGeometry args={[0.012,0.012,0.06,8]} />
            <meshStandardMaterial color="#0ea5e9" metalness={0.9} roughness={0.05} />
          </mesh>
        </group>
      ))}
      <Line points={ohePoles.map(x=>[x,1.17,-0.52])} color="#94a3b8" lineWidth={1.3} />
    </group>
  );
}

/* ─────────────────────────────────────────
   LOOP CURVE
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
      <Line points={ptsUp.map(p=>[p.x,p.y+0.004,p.z])} color="#818cf8" lineWidth={0.9} transparent opacity={0.5} />
      <Line points={ptsDown} color="#4b5563" lineWidth={2.5} />
      <Line points={ptsDown.map(p=>[p.x,p.y+0.004,p.z])} color="#818cf8" lineWidth={0.9} transparent opacity={0.5} />
    </>
  );
}

/* ─────────────────────────────────────────
   SIGNAL POST
   ───────────────────────────────────────── */
function SignalPost({ state: sig }) {
  const COLS = { GREEN:'#10b981', YELLOW:'#f59e0b', RED:'#ef4444' };
  const col  = COLS[sig] || COLS.GREEN;
  return (
    <group position={[0.55, 0, 0.42]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.013,0.018,1.1,8]} />
        <meshStandardMaterial color="#374151" metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.065,0.24,0.045]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {['GREEN','YELLOW','RED'].map((s,i)=>(
        <mesh key={s} position={[0,1.19-i*0.09,0.025]}>
          <sphereGeometry args={[0.018,12,12]} />
          <meshStandardMaterial color={sig===s?col:'#1e293b'} emissive={sig===s?col:'#000'} emissiveIntensity={sig===s?3:0} />
        </mesh>
      ))}
      <pointLight position={[0,sig==='GREEN'?1.19:sig==='YELLOW'?1.10:1.01,0.08]} color={col} intensity={0.8} distance={2.5} />
    </group>
  );
}

/* ─────────────────────────────────────────
   STATION PLATFORM
   ───────────────────────────────────────── */
function StationPlatform({ station, signal }) {
  const x = station.km * SCALE;
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0,0.1,-1.0]} castShadow receiveShadow>
        <boxGeometry args={[1.9,0.2,0.65]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
      </mesh>
      <mesh position={[0,0.202,-0.72]}>
        <boxGeometry args={[1.9,0.003,0.04]} />
        <meshStandardMaterial color="#eab308" />
      </mesh>
      <mesh position={[0,0.88,-1.06]} castShadow>
        <boxGeometry args={[2.0,0.032,0.9]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.3} />
      </mesh>
      {[-0.8,0,0.8].map((px,i)=>(
        <mesh key={i} position={[px,0.45,-0.78]} castShadow>
          <boxGeometry args={[0.04,0.9,0.04]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0,0.48,-1.7]} castShadow>
        <boxGeometry args={[1.0,0.75,0.38]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0,0.46,-1.52]}>
        <boxGeometry args={[0.72,0.35,0.015]} />
        <meshStandardMaterial color="#0ea5e9" transparent opacity={0.5} metalness={0.95} roughness={0.04} />
      </mesh>
      <Html position={[0, 1.0, -1.55]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
        <div className="bg-slate-900/90 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-slate-700 whitespace-nowrap shadow-md flex flex-col items-center">
          <span>{station.name}</span>
          <span className="text-[8px] text-slate-400 font-normal">{station.km} KM</span>
        </div>
      </Html>
      <SignalPost state={signal} />
    </group>
  );
}

/* ─────────────────────────────────────────
   GROUND — wide Indian railway plains
   ───────────────────────────────────────── */
function Ground() {
  const W = TRACK_LEN + 60;   // wide panoramic terrain
  const MID = TRACK_LEN / 2;
  return (
    <group>
      {/* Main dry-earth plains */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,-0.02,2]} receiveShadow>
        <planeGeometry args={[W, 80]} />
        <meshStandardMaterial color="#c4a46b" roughness={0.97} />
      </mesh>

      {/* Green farm fields — far side of track */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,-0.01,-9]}>
        <planeGeometry args={[W, 14]} />
        <meshStandardMaterial color="#7a9e52" roughness={0.95} />
      </mesh>
      {/* Yellower wheat strip */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,-0.01,-5.5]}>
        <planeGeometry args={[W, 5]} />
        <meshStandardMaterial color="#cdb96e" roughness={0.95} />
      </mesh>

      {/* Embankment strip next to track */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,0.0,1.4]}>
        <planeGeometry args={[W, 5]} />
        <meshStandardMaterial color="#9e8562" roughness={0.95} />
      </mesh>

      {/* Side road */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,-0.005, 5.5]}>
        <planeGeometry args={[W, 1.6]} />
        <meshStandardMaterial color="#44403c" roughness={0.88} />
      </mesh>
      {/* Road centre-line dashes */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,0.001, 5.5]}>
        <planeGeometry args={[W, 0.06]} />
        <meshStandardMaterial color="#fde68a" roughness={0.9} />
      </mesh>

      {/* Distant green horizon strip */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[MID,-0.01,-22]}>
        <planeGeometry args={[W+40, 18]} />
        <meshStandardMaterial color="#5a7a3a" roughness={0.96} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────
   TREES — procedural greenery along corridor
   ───────────────────────────────────────── */
function Tree({ x, z, h = 0.7, r = 0.22 }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h*0.35, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.055, h*0.7, 6]} />
        <meshStandardMaterial color="#713f12" roughness={0.9} />
      </mesh>
      <mesh position={[0, h*0.8, 0]} castShadow>
        <coneGeometry args={[r, h*0.7, 7]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
      </mesh>
      <mesh position={[0, h*1.05, 0]} castShadow>
        <coneGeometry args={[r*0.65, h*0.5, 7]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
      </mesh>
    </group>
  );
}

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
      {treeData.map(t => <Tree key={t.key} x={t.x} z={t.z} h={t.h} />)}
    </group>
  );
}

/* ─────────────────────────────────────────
   ARRIVAL BEACON — pulses when train arrives at a station
   ───────────────────────────────────────── */
function ArrivalBeacon({ stationKm, label }) {
  const ringRef = useRef();
  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1.0 + Math.sin(clock.elapsedTime * 5) * 0.35;
    ringRef.current.scale.set(s, s, s);
    ringRef.current.material.opacity = 0.55 + Math.sin(clock.elapsedTime * 5) * 0.35;
  });
  return (
    <group position={[stationKm * SCALE, 0.2, 0]}>
      <mesh ref={ringRef} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[0.3, 0.42, 32]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#22c55e" intensity={1.5} distance={3} />
      <Html position={[0, 0.8, 0]} center distanceFactor={8}>
        <div style={{ background:'rgba(21,128,61,0.9)', backdropFilter:'blur(8px)',
          border:'1px solid #16a34a', borderRadius:8, padding:'4px 10px',
          fontSize:9, fontWeight:900, color:'#fff', whiteSpace:'nowrap',
          boxShadow:'0 0 12px rgba(34,197,94,0.6)' }}>
          🚉 ARRIVED — {label}
        </div>
      </Html>
    </group>
  );
}

/* ─────────────────────────────────────────
   PARTICLE DUST
   ───────────────────────────────────────── */
function Dust({ count=90 }) {
  const ref = useRef();
  const pos = useMemo(() => {
    const a = new Float32Array(count*3);
    for (let i=0;i<count;i++) {
      a[i*3]   = Math.random()*TRACK_LEN*1.2;
      a[i*3+1] = Math.random()*6+0.3;
      a[i*3+2] = (Math.random()-0.5)*14;
    }
    return a;
  }, [count]);
  useFrame(()=>{ if(ref.current) ref.current.rotation.y += 0.00015; });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={pos} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.04} color="#fde68a" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

/* ─────────────────────────────────────────
   CAMERA RIG — only used in FOLLOW mode
   ───────────────────────────────────────── */
function CameraRig({ mode, followId, trains }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(TRACK_LEN/2, 0, 0));
  const orbitRef = useRef();

  // Snap to overview or cinematic start position on mode change
  useEffect(() => {
    if (mode === 'OVERVIEW') {
      camera.position.set(TRACK_LEN/2, 9, 17);
      target.current.set(TRACK_LEN/2, 0, 0.5);
      camera.lookAt(target.current);
      if (orbitRef.current) { orbitRef.current.target.set(TRACK_LEN/2, 0, 0.5); orbitRef.current.update(); }
    } else if (mode === 'CINEMATIC') {
      camera.position.set(TRACK_LEN/2 + 3, 3.5, 9);
      target.current.set(TRACK_LEN/2, 0.5, 0.5);
      camera.lookAt(target.current);
      if (orbitRef.current) { orbitRef.current.target.set(TRACK_LEN/2, 0.5, 0.5); orbitRef.current.update(); }
    }
  }, [mode]);

  // Follow-cam: smooth chase of a specific train
  useFrame((_, delta) => {
    if (mode !== 'FOLLOW' || !followId) return;
    const t = trains.find(t => t.id === followId);
    if (!t) return;
    const tx = Math.max(0.5, t.position_km || 0.5) * SCALE;
    const tz = t.held_in_loop ? -1.5 : 0;
    const wantPos    = new THREE.Vector3(tx - 2.0, 1.6, tz + 3.8);
    const wantTarget = new THREE.Vector3(tx + 0.6, 0.3, tz);
    camera.position.lerp(wantPos,   Math.min(1, 2.2 * delta));
    target.current.lerp(wantTarget, Math.min(1, 3.0 * delta));
    camera.lookAt(target.current);
    if (orbitRef.current) { orbitRef.current.target.copy(target.current); orbitRef.current.update(); }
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
      minDistance={1.5}
      maxDistance={28}
      enabled={mode !== 'FOLLOW'}  /* disable orbit in follow-cam; CameraRig steers */
      target={[TRACK_LEN/2, 0.5, 0.5]}
    />
  );
}

const DEFAULT_TRAINS = [
  { id: 'VB-20102',  name: 'Vande Bharat Express',  type: 'Vande Bharat', priority: 1.00, max_speed: 160, current_speed: 148, position_km: 44, status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#4F46E5', signal: 'GREEN' },
  { id: 'RAJ-12302', name: 'Howrah Rajdhani Express', type: 'Rajdhani',    priority: 0.95, max_speed: 130, current_speed: 122, position_km: 30, status: 'RUNNING', held_in_loop: false, delay_min: 0.8, color: '#E11D48', signal: 'DOUBLE_YELLOW' },
  { id: 'SF-12258',  name: 'Kashi Vishwanath SF',     type: 'Superfast',   priority: 0.80, max_speed: 110, current_speed: 98,  position_km: 18, status: 'RUNNING', held_in_loop: false, delay_min: 0.4, color: '#7C3AED', signal: 'GREEN' },
  { id: 'G-901',     name: 'BOXN Coal Freight',       type: 'Goods',       priority: 0.20, max_speed: 65,  current_speed: 0,   position_km: 58, status: 'HOLD',    held_in_loop: true,  delay_min: 7.2, color: '#059669', signal: 'RED' },
  { id: 'PAS-11101', name: 'Jhansi Passenger Local',  type: 'Passenger',   priority: 0.50, max_speed: 80,  current_speed: 74,  position_km: 72, status: 'RUNNING', held_in_loop: false, delay_min: 1.8, color: '#D97706', signal: 'YELLOW' },
];

/* ─────────────────────────────────────────
   MAIN EXPORT
   ───────────────────────────────────────── */
export default function Railway3DScene({ trains = [], onTrainClick, height = '450px' }) {
  const [mode,     setMode]     = useState('CINEMATIC');
  const [followId, setFollowId] = useState('');

  const displayTrains = useMemo(() => (trains && trains.length > 0 ? trains : DEFAULT_TRAINS), [trains]);
  const activeTrains = useMemo(() => displayTrains.filter(t => t.status==='RUNNING' && (t.position_km||0) >= 0), [displayTrains]);
  useEffect(() => {
    if (activeTrains.length > 0 && !followId) setFollowId(activeTrains[0].id);
  }, [activeTrains]);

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
    <div style={{ position:'relative', width:'100%', height, borderRadius:16,
      overflow:'hidden', border:'1px solid rgba(203,213,225,0.5)',
      boxShadow:'0 20px 48px rgba(0,0,0,0.22)' }}>

      {/* HUD */}
      <div style={{ position:'absolute', top:12, left:12, zIndex:10,
        display:'flex', flexWrap:'wrap', gap:8 }}>
        <div style={{ display:'flex', background:'rgba(255,255,255,0.88)',
          backdropFilter:'blur(12px)', border:'1px solid rgba(203,213,225,0.6)',
          borderRadius:12, padding:4, gap:2, boxShadow:'0 4px 16px rgba(0,0,0,0.1)' }}>
          {[['CINEMATIC','🎥'],['OVERVIEW','🌐'],['FOLLOW','🚂']].map(([m,icon])=>(
            <button key={m} onClick={()=>setMode(m)} style={{
              padding:'5px 11px', borderRadius:8, border:'none', cursor:'pointer',
              fontSize:9, fontWeight:900, letterSpacing:0.5,
              background: mode===m?'#4f46e5':'transparent',
              color: mode===m?'#fff':'#64748b',
              transition:'all 0.15s'
            }}>{icon} {m}</button>
          ))}
        </div>
        {mode==='FOLLOW' && activeTrains.length>0 && (
          <select value={followId} onChange={e=>setFollowId(e.target.value)} style={{
            background:'rgba(255,255,255,0.88)', backdropFilter:'blur(12px)',
            border:'1px solid rgba(203,213,225,0.6)', borderRadius:12,
            padding:'5px 10px', fontSize:9, fontWeight:800, color:'#1e293b',
            cursor:'pointer', outline:'none', boxShadow:'0 4px 16px rgba(0,0,0,0.1)'
          }}>
            {activeTrains.map(t=>(
              <option key={t.id} value={t.id}>{(t.id||'').split('-')[0]} — {t.name}</option>
            ))}
          </select>
        )}
      </div>

      <div style={{ position:'absolute', bottom:12, right:12, zIndex:10,
        background:'rgba(255,255,255,0.85)', backdropFilter:'blur(12px)',
        border:'1px solid rgba(203,213,225,0.5)', borderRadius:10,
        padding:'6px 12px', fontSize:9, color:'#64748b', fontWeight:600,
        userSelect:'none', pointerEvents:'none' }}>
        🖱 Drag to orbit · Scroll to zoom · Click train to inspect
      </div>

      <Canvas
        shadows
        camera={{ position:[TRACK_LEN/2, 14, 32], fov:50 }}
        gl={{ antialias:true, alpha:false, powerPreference:'high-performance' }}
        dpr={[1, 1.5]}
        frameloop="always"
      >
        {/* Sky dome — golden hour Indian afternoon */}
        <Sky sunPosition={[80, 12, -40]} turbidity={4} rayleigh={0.5} mieCoefficient={0.005} mieDirectionalG={0.8} />
        <ambientLight intensity={1.8} color="#fff5e0" />
        <directionalLight
          position={[TRACK_LEN*0.6, 30, 12]} intensity={3.5} color="#ffe4a0"
          castShadow
          shadow-mapSize-width={2048} shadow-mapSize-height={2048}
          shadow-camera-near={0.5} shadow-camera-far={120}
          shadow-camera-left={-50} shadow-camera-right={50}
          shadow-camera-top={50} shadow-camera-bottom={-50}
        />
        <directionalLight position={[-10, 8, -8]} intensity={0.8} color="#bfdbfe" />
        <hemisphereLight skyColor="#fde68a" groundColor="#c4a46b" intensity={0.7} />

        <Ground />
        <RailTracks />

        {STATIONS.map(st=>(
          <StationPlatform key={st.id} station={st} signal={signals[st.id]} />
        ))}
        {STATIONS.filter(s=>s.km>0&&s.km<90).map(st=>(
          <LoopLine key={st.id} stationKm={st.km} />
        ))}

        {renderTrains.map(t=>(
          <FullTrain key={t.id} train={t} onClick={()=>onTrainClick&&onTrainClick(t)} />
        ))}

        {/* Arrival beacons — show for any train within 1.5 km of a station */}
        {STATIONS.map(st => {
          const arrived = renderTrains.some(t =>
            t.status === 'RUNNING' && Math.abs((t.position_km||0) - st.km) < 1.5
          );
          return arrived ? <ArrivalBeacon key={st.id} stationKm={st.km} label={st.name} /> : null;
        })}

        <Trees />
        <Dust />
        <fog attach="fog" args={['#d4c9a0', 40, 130]} />
        <CameraRig mode={mode} followId={followId} trains={renderTrains} />
      </Canvas>
    </div>
  );
}
