// Видео 9 — Магелланов пролив, Чили (8 февраля 2025): Адриан и его папа плывут на каяках у Пунта-Аренаса; папа снимает
// камерой на своём каяке. Прямо под Адрианом всплывает горбатый кит и накрывает его пастью вместе с жёлтой лодкой;
// пара секунд — и кит выпускает его, жилет выталкивает его наверх. Папа: «Спокойно! Спокойно!».
// Shots 44–47 (the rule is in the classroom, shot 48); the film opens with this same picture (shots 1–2, the hook).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {project, type Cam3, type V3} from './r3d';
import {CaseCard, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, HEAVY, INK, Marker, MONO, RED, ReconBadge, ReplayBadge, ring, rnd, Tag, YEL} from './kit';
import {CaseTile} from './slides';
import {G_CHEEK_L, G_CHEEK_R, G_HEAD_L, G_HEAD_R} from './chobiKit';
import type {YouFace} from '../z2/kit';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w, wNth} from './voice';
import {Water, type WaterObj} from './water';

type Pt = [number, number];
const fp = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const easeOut = (k: number) => 1 - (1 - k) * (1 - k);

// ------------------------------------------------------------------------------------------- the place -----
// x — right, z — ahead of папа's kayak, y — up; the camera on his kayak, 0.8 m over the water
const CAMH = 0.8;
const AX = 0.9; // Адриан in his yellow raft, 7.5 m ahead, a little to the right
const AZ = 7.5;
const UPX = 0.15; // where he comes up
const UPZ = 6.1;
const RX2 = 2.5; // where the empty raft comes up
const RZ2 = 8.8;
const SWIM: [number, number] = [0.75, 4.3]; // he swims to папа

// ------------------------------------------------------------------------------------------ the clocks -----
// 44 — real time; 45 — ×0.35 from the moment the whale starts to come up, on into 46 till he is out of the water;
// then real time
const SLOW = 0.35;
const T45_0 = L(44) / 30;
const fS45 = w(45, 'всплывает') - 4;
const K45: [number, number][] = [
	[0, T45_0],
	[fS45, T45_0 + fS45 / 30],
];
const at45 = (f: number) => pw(f, K45, SLOW);
const f45 = (t: number) => fS45 + ((t - T45_0 - fS45 / 30) * 30) / SLOW; // back: the frame of shot 45 at sim time t
const T_DEEP = at45(w(45, 'под') - 2); // the cut through the water: the whale deep under him, coming up
const T_RISE = at45(w(45, 'всплывает') - 2); // the water bulges under the raft
const T_BREAK = at45(w(45, 'всплывает') + 8); // the jaws break the surface
const T_OUT = at45(w(45, 'кит') + 6); // the head right out, the raft in the open mouth
const T_ENG0 = at45(w(45, 'накрывает') - 2); // the jaws start to close
const T_SHUT = at45(w(45, 'пастью') + 6); // shut
const T_FALL = T_SHUT + 0.95; // the head falls over onto the water
const T46_0 = at45(L(45));
const fF46 = w(46, 'вылетает') + 14;
const K46: [number, number][] = [
	[0, T46_0],
	[fF46, T46_0 + (fF46 * SLOW) / 30],
];
const at46 = (f: number) => pw(f, K46);
const T_REL = at46(w(46, 'выпускает') + 2); // the whale lets him go: the water boils
const T_POP = at46(w(46, 'пробкой') + 4); // he shoots up
const T_RAFT = at46(w(46, 'поверхность') + 2); // the raft comes up
const T47_0 = at46(L(46));

// --------------------------------------------------------------------------------------------- the sea -----
const KA = (2 * Math.PI) / 9; // the wind waves
const KS = (2 * Math.PI) / 28; // a long swell under them
const KB = (2 * Math.PI) / 4.4;
const KC = (2 * Math.PI) / 1.7;
const dome = (x: number, z: number, cx: number, cz: number, s: number, a: number) => (a <= 0 ? 0 : a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (s * s)));
const domes = (x: number, z: number, t: number) => {
	let v = 0;
	if (t > T_RISE && t < T_SHUT + 1.5) v += dome(x, z, AX + 0.3, AZ + 0.3, 2.6, 0.5 * sstep(c01((t - T_RISE) / (T_BREAK - T_RISE + 0.15))) * (1 - sstep(c01((t - T_SHUT) / 1.2))));
	if (t > T_REL - 0.2 && t < T_REL + 1.8) v += dome(x, z, UPX + 0.8, UPZ + 1.1, 2.0, 0.42 * Math.sin(Math.PI * c01((t - T_REL + 0.2) / 2.0)));
	return v;
};
const longW = (x: number, z: number, t: number) => 0.2 * Math.cos(KA * (0.94 * z - 0.34 * x + 3.75 * t)) + 0.12 * Math.cos(KS * (0.99 * z + 0.12 * x + 6.6 * t) + 1.1) + domes(x, z, t);
const chop = (x: number, z: number, t: number) =>
	c01(1 - z / 40) * 0.09 * Math.cos(KB * (0.6 * z + 0.8 * x + 2.6 * t) + 0.7) + c01(1 - z / 16) * 0.04 * (Math.cos(KC * (0.9 * z - 0.44 * x + 1.6 * t) + 2) + Math.cos(KC * 1.3 * (0.3 * z + 0.95 * x + 1.9 * t)));
const sea = (x: number, z: number, t: number) => longW(x, z, t) + chop(x, z, t);
const LOOK = {face: '#223e3e', sky: '#a0adaf', crest: '#ced7d6', far: '#aab5b6', farFrom: 60, farTo: 900, grazing: 0.24, edge: 0.12};

// the grey sky; across the strait the low shore of Огненная Земля, snow on the mountains to the south
const SHORE: Pt[] = [
	[-1.3, 0],
	[-1.0, 0.012],
	[-0.8, 0.019],
	[-0.6, 0.014],
	[-0.42, 0.022],
	[-0.24, 0.016],
	[-0.08, 0.021],
	[0.1, 0.013],
	[0.3, 0.018],
	[0.5, 0.011],
	[0.7, 0.016],
	[0.9, 0.008],
	[1.1, 0.013],
	[1.3, 0],
];
const PEAKS: Pt[] = [
	[-0.62, 0],
	[-0.52, 0.026],
	[-0.45, 0.043],
	[-0.38, 0.03],
	[-0.29, 0.047],
	[-0.2, 0.033],
	[-0.12, 0.039],
	[-0.03, 0.022],
	[0.06, 0],
];
const SNOW: Pt[][] = [
	[
		[-0.47, 0.038],
		[-0.45, 0.043],
		[-0.42, 0.038],
		[-0.44, 0.036],
	],
	[
		[-0.31, 0.041],
		[-0.29, 0.047],
		[-0.26, 0.042],
		[-0.285, 0.039],
	],
	[
		[-0.14, 0.035],
		[-0.12, 0.039],
		[-0.1, 0.035],
		[-0.12, 0.033],
	],
];
const Sky: React.FC<{cam: Cam3}> = ({cam}) => {
	const fl = cam.fl;
	const yH = 540 - fl * Math.tan(cam.pitch ?? 0);
	const sx = (a: number) => 960 + fl * Math.tan(Math.max(-1.45, Math.min(1.45, a - (cam.yaw ?? 0))));
	const sy = (e: number) => yH - fl * Math.tan(e);
	const poly = (pts: Pt[]) => pts.map(([a, e]) => `${sx(a).toFixed(1)},${sy(e).toFixed(1)}`).join(' L ');
	return (
		<g>
			<defs>
				<linearGradient id="c9sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#8f9ca3" />
					<stop offset="1" stopColor="#d3d9da" />
				</linearGradient>
			</defs>
			<rect x={-300} y={-2000} width={2520} height={2000 + yH - 600} fill="#8f9ca3" />
			<rect x={-300} y={yH - 601} width={2520} height={604} fill="url(#c9sky)" />
			{[0.05, 0.12, 0.2].map((e, i) => (
				<rect key={i} x={-300} y={sy(e) - 30} width={2520} height={60} fill="#c4cccf" opacity={0.25} />
			))}
			<path d={`M ${poly(PEAKS)} Z`} fill="#939fa5" />
			{SNOW.map((s, i) => (
				<path key={i} d={`M ${poly(s)} Z`} fill="#eef1f2" />
			))}
			<path d={`M ${poly(SHORE)} Z`} fill="#71817f" />
		</g>
	);
};

// ------------------------------------------------------------------------------------- Адриан, his raft -----
const SKIN = '#d9a882';
const JACKET = '#2c3440';
const VEST = '#e2452f';
const RAFT_D = 'M -100,-2 C -104,-32 -60,-42 0,-42 C 70,-42 112,-32 108,-6 C 104,14 -96,16 -100,-2 Z';
// the yellow raft from behind and a little from the side (cm, the waterline at 0); Адриан in it with his paddle
const Raft: React.FC<{t: number; empty?: boolean; paddle?: boolean}> = ({t, empty = false, paddle = true}) => {
	const th = paddle ? 22 * Math.sin(t * 4.2) : 6;
	const r = (th * Math.PI) / 180;
	return (
		<g>
			<path d={RAFT_D} fill="#f4c21b" stroke="#c99a0c" strokeWidth={2} />
			<path d="M -78,-28 C -60,-36 60,-36 84,-28 C 60,-22 -60,-22 -78,-28 Z" fill="#b88a0a" />
			{!empty && (
				<g>
					<path d="M -22,-26 L -24,-84 Q 0,-94 24,-84 L 22,-26 Z" fill={JACKET} />
					<path d="M -20,-32 L -22,-82 Q 0,-91 22,-82 L 20,-32 Z" fill={VEST} />
					<rect x={-21} y={-58} width={42} height={5} fill={JACKET} />
					<circle cx={0} cy={-102} r={13} fill={SKIN} />
					<path d="M -14,-103 C -14,-122 14,-122 14,-103 Z" fill="#1f252c" />
					<g transform={`translate(0,-66) rotate(${th.toFixed(1)})`}>
						<line x1={-120} y1={0} x2={120} y2={0} stroke="#1d1d1f" strokeWidth={5} />
						<path d="M -120,-9 L -162,-13 L -162,13 L -120,9 Z" fill="#1d1d1f" />
						<path d="M 120,-9 L 162,-13 L 162,13 L 120,9 Z" fill="#1d1d1f" />
					</g>
					<path d={`M -20,-76 L ${(-44 * Math.cos(r)).toFixed(1)},${(-66 - 44 * Math.sin(r)).toFixed(1)}`} stroke={JACKET} strokeWidth={10} strokeLinecap="round" />
					<path d={`M 20,-76 L ${(44 * Math.cos(r)).toFixed(1)},${(-66 + 44 * Math.sin(r)).toFixed(1)}`} stroke={JACKET} strokeWidth={10} strokeLinecap="round" />
				</g>
			)}
		</g>
	);
};
// in the water in his life vest, facing us; flail — how wildly he paddles with his arms
const Floating: React.FC<{t: number; flail?: number}> = ({t, flail = 0}) => {
	const fl = Math.sin(t * 6) * flail;
	const hand = (sx: number): Pt => [sx * (40 + 8 * fl), -30 - 22 * Math.abs(fl) * (sx > 0 ? 1 : 0.6)];
	const a = hand(-1);
	const b = hand(1);
	return (
		<g>
			<path d={`M -22,-24 L ${((-22 + a[0]) / 2 - 10).toFixed(1)},${((-24 + a[1]) / 2 + 6).toFixed(1)} L ${fp(a)}`} fill="none" stroke={JACKET} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
			<path d={`M 22,-24 L ${((22 + b[0]) / 2 + 10).toFixed(1)},${((-24 + b[1]) / 2 + 6).toFixed(1)} L ${fp(b)}`} fill="none" stroke={JACKET} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
			<circle cx={a[0]} cy={a[1]} r={5} fill={SKIN} />
			<circle cx={b[0]} cy={b[1]} r={5} fill={SKIN} />
			<path d="M -27,14 L -28,-20 Q -26,-36 0,-38 Q 26,-36 28,-20 L 27,14 Z" fill={VEST} stroke="#b8331f" strokeWidth={2} />
			<path d="M -6,-36 L -5,10 M 6,-36 L 5,10" stroke="#b8331f" strokeWidth={3} />
			<rect x={-6} y={-46} width={12} height={10} fill={SKIN} />
			<circle cx={0} cy={-57} r={13} fill={SKIN} />
			<path d="M -14,-58 C -14,-77 14,-77 14,-58 Z" fill="#1f252c" />
			<circle cx={-4.5} cy={-56} r={1.7} fill="#2a1a12" />
			<circle cx={4.5} cy={-56} r={1.7} fill="#2a1a12" />
			<ellipse cx={0} cy={-49} rx={3} ry={2.6 + 1.4 * flail} fill="#7a2e26" />
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the whale -----
const WH = '#2b3640';
const WH_HI = '#3d4b57';
const WH_EDGE = '#1a2127';
const PALE = '#c5cdd0';
const GROOVE = '#7f8a91';
const BARN = '#d8d4c8';
// the state of the lunge at time t: rise 0…1 (out of the water), open 1…0, roll 0…1 (over to the left), sink (cm),
// wet (the water streaming off), raftY — the raft: lifted into the open mouth, then pulled down inside (cm)
type WS = {rise: number; open: number; roll: number; sink: number; wet: number; raftY: number};
const whaleAt = (t: number): WS => ({
	rise: easeOut(c01((t - T_BREAK) / (T_OUT - T_BREAK))),
	open: 1 - sstep(c01((t - T_ENG0) / (T_SHUT - T_ENG0))),
	roll: sstep(c01((t - T_SHUT - 0.2) / 1.0)),
	sink: 380 * sstep(c01((t - T_SHUT - 0.85) / 1.0)),
	wet: 1 - c01((t - T_OUT) / 1.2),
	raftY: -80 * sstep(c01((t - T_BREAK) / (T_OUT - T_BREAK))) + 330 * sstep(c01((t - T_ENG0 - 0.08) / (T_SHUT - T_ENG0))),
});
// the whale's own frame (the corner of its mouth at 0,0, the jaws pointing up) → cm from the water line under the raft
const HINGE_Y = 70;
const hingeY = (st: WS) => HINGE_Y + (1 - st.rise) * 560;
const whaleXf = (st: WS) => `translate(0,${st.sink.toFixed(1)}) rotate(${(-78 * st.roll).toFixed(2)},60,0) translate(10,${hingeY(st).toFixed(1)})`;
const whalePt = (st: WS, p: Pt): Pt => {
	const x = p[0] + 10 - 60;
	const y = p[1] + hingeY(st);
	const a = (-78 * st.roll * Math.PI) / 180;
	return [60 + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) + st.sink];
};
// a humpback lunging straight up with its mouth open: the upper jaw (knobby) leaning left, the lower jaw with the pale
// pleated throat leaning right; the raft (children) goes between the far side of the mouth and the near jaws
const Whale: React.FC<{st: WS; children?: React.ReactNode}> = ({st, children}) => {
	const ph = (lerp(-1.5, 31, st.open) * Math.PI) / 180;
	const sn = Math.sin(ph);
	const cs = Math.cos(ph);
	const LU = 290;
	const LL = 312;
	const tU = (f: number) => lerp(88, 38, c01(f));
	const tL = (f: number) => lerp(205, 62, c01(f));
	const pu = (f: number, off: number): Pt => [-sn * LU * f - cs * off, -cs * LU * f + sn * off];
	const pl = (f: number, off: number): Pt => [sn * LL * f + cs * off, -cs * LL * f + sn * off];
	const F = Array.from({length: 11}, (_, i) => i / 10);
	const line = (pts: Pt[]) => pts.map((p) => `L ${fp(p)}`).join(' ');
	const upper = `M 0,0 ${line(F.map((f) => pu(f, 0)))} C ${fp(pu(1.11, 0))} ${fp(pu(1.11, tU(1)))} ${fp(pu(1, tU(1)))} ${line(
		F.slice()
			.reverse()
			.map((f) => pu(f, tU(f))),
	)} L ${fp(pu(-0.35, tU(0)))} L 0,60 Z`;
	const lower = `M 0,0 ${line(F.map((f) => pl(f, 0)))} C ${fp(pl(1.1, 0))} ${fp(pl(1.1, tL(1)))} ${fp(pl(1, tL(1)))} ${line(
		F.slice()
			.reverse()
			.map((f) => pl(f, tL(f))),
	)} L ${fp(pl(-0.35, tL(0)))} L 0,60 Z`;
	const Lb = pu(0, tU(0));
	const Rb = pl(0, tL(0));
	const body = `M ${fp(Lb)} L 0,0 L ${fp(Rb)} C ${Rb[0] + 30},${Rb[1] + 220} 230,520 200,860 L -110,860 C -100,520 ${Lb[0] - 30},${Lb[1] + 220} ${fp(Lb)} Z`;
	const FP = F.filter((f) => f <= 0.92);
	const pale = `M ${fp(pl(-0.35, tL(0) * 0.4))} ${line(FP.map((f) => pl(f, tL(f) * 0.4)))} ${line(
		FP.slice()
			.reverse()
			.map((f) => pl(f, tL(f) - 4)),
	)} L ${fp(pl(-0.35, tL(0) - 4))} Z`;
	const FL = F.filter((f) => f >= 0.1 && f <= 0.9);
	const lip = `M ${fp(pl(0.05, 0))} ${line(FL.map((f) => pl(f, 0)))} ${line(
		FL.slice()
			.reverse()
			.map((f) => pl(f, -24 * st.open)),
	)} Z`;
	const bLen = (f: number) => 48 * (1 - 0.45 * f) * (0.35 + 0.65 * st.open);
	const BF = Array.from({length: 18}, (_, i) => 0.06 + (i / 17) * 0.88);
	const baleen = `M ${fp(pu(0.06, 0))} ${line(BF.map((f) => pu(f, 0)))} ${line(
		BF.slice()
			.reverse()
			.map((f) => pu(f, -bLen(f))),
	)} Z`;
	// the long white flipper slaps up out of the water as it falls over
	const fk = Math.sin(Math.PI * c01(st.roll * 1.15));
	const fa = (lerp(80, -40, fk) * Math.PI) / 180;
	const fb: Pt = [150, 130];
	const fdir: Pt = [Math.cos(fa), Math.sin(fa)];
	const fnr: Pt = [-Math.sin(fa), Math.cos(fa)];
	const pf = (f: number, off: number): Pt => [fb[0] + fdir[0] * 430 * f + fnr[0] * off, fb[1] + fdir[1] * 430 * f + fnr[1] * off];
	const fW = (f: number) => lerp(50, 16, f);
	let lead = '';
	for (let i = 0; i < 7; i++) {
		const f0 = (i + 0.5) / 7;
		const f1 = (i + 1) / 7;
		lead += ` Q ${fp(pf(f0, -fW(f0) - 11))} ${fp(pf(f1 * 0.95, -fW(f1 * 0.95)))}`;
	}
	const flipper = `M ${fp(pf(0, -fW(0)))}${lead} C ${fp(pf(1.03, -8))} ${fp(pf(1.02, 8))} ${fp(pf(0.93, fW(0.93) * 0.8))} C ${fp(pf(0.6, fW(0.6)))} ${fp(pf(0.3, fW(0.3)))} ${fp(pf(0, fW(0)))} Z`;
	const flipDark = `M ${fp(pf(0, fW(0)))} C ${fp(pf(0.3, fW(0.3)))} ${fp(pf(0.6, fW(0.6)))} ${fp(pf(0.85, fW(0.85) * 0.8))} L ${fp(pf(0.75, 0))} C ${fp(pf(0.5, fW(0.5) * 0.1))} ${fp(pf(0.25, fW(0.25) * 0.15))} ${fp(pf(0, fW(0) * 0.1))} Z`;
	const yW = -hingeY(st); // the water line in this frame (while it is upright)
	return (
		<g transform={whaleXf(st)}>
			<path d={body} fill={WH} />
			{fk > 0.02 && (
				<g>
					<path d={flipper} fill="#e1e6e7" stroke={WH_EDGE} strokeWidth={3} strokeLinejoin="round" />
					<path d={flipDark} fill={WH_HI} />
					{[0.18, 0.42, 0.63].map((f, i) => {
						const p = pf(f, fW(f) * 0.45);
						return <ellipse key={f} cx={p[0]} cy={p[1]} rx={9 - i * 2} ry={6 - i} fill={WH} />;
					})}
				</g>
			)}
			{/* the far side of the mouth: the deep of it, the far lip, the baleen hanging from the upper jaw */}
			{st.open > 0.04 && (
				<g>
					<path d={`M 0,0 L ${fp(pu(0.55, 0))} L ${fp(pl(0.5, 0))} Z`} fill="#2c1519" />
					<path d={lip} fill="#a8737a" />
					<path d={baleen} fill="#2a2d31" />
					{BF.map((f) => {
						const a = pu(f, 0);
						const b = pu(f, -bLen(f));
						return <line key={f} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#50555a" strokeWidth={2.5} />;
					})}
				</g>
			)}
			{children}
			{/* the near jaws */}
			<path d={lower} fill={WH} stroke={WH_EDGE} strokeWidth={3} strokeLinejoin="round" />
			<path d={pale} fill={PALE} />
			{[0.55, 0.68, 0.81, 0.94].map((k) => (
				<path key={k} d={`M ${fp(pl(-0.35, tL(0) * k))} ${line(FP.map((f) => pl(f, tL(f) * k)))}`} fill="none" stroke={GROOVE} strokeWidth={4} />
			))}
			<path d={upper} fill={WH} stroke={WH_EDGE} strokeWidth={3} strokeLinejoin="round" />
			{FL.map((f) => {
				const p = pu(f, tU(f) - 3);
				return <circle key={f} cx={p[0]} cy={p[1]} r={8.5 - 3 * f} fill={WH_HI} stroke={WH_EDGE} strokeWidth={2} />;
			})}
			{[0.25, 0.55, 0.8].map((k, i) => {
				const p = pl(0.93 - i * 0.04, tL(0.9) * k);
				return <circle key={k} cx={p[0]} cy={p[1]} r={7} fill={WH_HI} stroke={WH_EDGE} strokeWidth={2} />;
			})}
			{[
				[0.97, 0.45],
				[0.95, 0.6],
				[0.98, 0.7],
				[0.9, 0.35],
			].map(([f, k], i) => {
				const p = pl(f, tL(f) * k);
				return <circle key={i} cx={p[0]} cy={p[1]} r={5 + (i % 2) * 2} fill={BARN} />;
			})}
			{[
				[0.96, 0.4],
				[0.93, 0.7],
			].map(([f, k], i) => {
				const p = pu(f, tU(f) * k);
				return <circle key={i} cx={p[0]} cy={p[1]} r={5} fill={BARN} />;
			})}
			{/* the water streaming off the jaws and pouring from their tips */}
			{st.wet > 0.02 && (
				<g opacity={st.wet} stroke="#eef4f4" strokeLinecap="round" fill="none">
					{[0.35, 0.55, 0.75, 0.92].map((f) => {
						const a = pu(f, tU(f) * 0.6);
						const b = pu(f - 0.22, tU(f) * 0.6);
						const c = pl(f, tL(f) * 0.6);
						const d = pl(f - 0.22, tL(f) * 0.6);
						return (
							<g key={f} strokeWidth={5} opacity={0.6}>
								<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
								<line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
							</g>
						);
					})}
					{[pu(1, tU(1) * 0.5), pu(0.8, tU(0.8)), pl(1, tL(1) * 0.5), pl(0.85, tL(0.85))].map((p, i) => (
						<line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (i < 2 ? -6 : 6)} y2={yW} strokeWidth={9 - i} strokeDasharray="34 14" opacity={0.55} />
					))}
				</g>
			)}
		</g>
	);
};
// white water thrown up and falling back (cm; k 0…1 over its life): a lumpy sheet at the water and the drops
const Burst: React.FC<{k: number; w: number; h: number; seed: number; drops?: number; o?: number}> = ({k, w: hw, h, seed, drops = 24, o: o0 = 1}) => {
	if (k <= 0 || k >= 1) return null;
	const o = o0 * (1 - sstep(c01((k - 0.35) / 0.65)));
	const H = h * Math.sin(Math.PI * Math.min(1, k * 1.5));
	const n = 10;
	const top: Pt[] = Array.from({length: n + 1}, (_, i) => {
		const u = i / n;
		return [-hw + 2 * hw * u, -H * Math.pow(Math.sin(Math.PI * u), 0.7) * (0.7 + 0.6 * rnd(seed + i * 1.7))];
	});
	let d = `M ${-hw - 20},12 L ${fp(top[0])}`;
	for (let i = 1; i < n; i++) d += ` Q ${fp(top[i])} ${fp([(top[i][0] + top[i + 1][0]) / 2, (top[i][1] + top[i + 1][1]) / 2])}`;
	d += ` L ${fp(top[n])} L ${hw + 20},12 Z`;
	return (
		<g opacity={o.toFixed(3)}>
			<path d={d} fill="#eef3f3" opacity={0.88} />
			{Array.from({length: drops}, (_, i) => {
				const an = -Math.PI * (0.1 + 0.8 * rnd(seed + i * 3.1));
				const v = h * (0.9 + 1.6 * rnd(seed + i * 7.7));
				const x0 = (rnd(seed + i * 2.3) - 0.5) * hw * 1.4;
				const x = x0 + Math.cos(an) * v * k * 1.5;
				const y = Math.sin(an) * v * k * 1.9 + h * 5.6 * k * k; // they all fall back by k ≈ 0.85
				return y < 8 ? <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(3 + h * 0.07 * rnd(seed + i * 1.3)).toFixed(1)} fill="#ffffff" /> : null;
			})}
		</g>
	);
};
// the foam left on the water
const Foam: React.FC<{o: number; t: number; w?: number}> = ({o, t, w: wd = 1}) =>
	o <= 0 ? null : (
		<g opacity={o.toFixed(3)} fill="#dfe8e7">
			{Array.from({length: 16}, (_, i) => (
				<ellipse key={i} cx={(rnd(i * 5.3 + 1) - 0.5) * 520 * wd + 8 * Math.sin(t * 0.8 + i)} cy={3 + 8 * rnd(i * 2.9)} rx={18 + 46 * rnd(i * 7.1)} ry={3 + 4 * rnd(i * 3.7)} />
			))}
		</g>
	);

// a humpback from the side, facing left: the snout at 0,0, the tail at +x, the back up (≈ cm); open 0…1 drops the
// lower jaw and swells the pleated throat. For the analyst's cards
const BODY_D =
	'M 0,0 C 60,-34 180,-76 290,-98 C 420,-134 560,-154 690,-144 L 762,-158 L 806,-140 C 920,-106 1060,-58 1190,-18 C 1240,-66 1290,-118 1338,-138 C 1322,-90 1302,-40 1292,-6 C 1302,28 1322,78 1338,126 C 1290,106 1240,56 1190,8 C 1060,46 920,104 760,144 C 640,176 520,186 420,176 L 345,32 C 230,24 110,16 0,0 Z';
const FLIP_D = 'M 410,150 C 500,230 640,380 772,470 C 700,462 560,330 468,196 Z';
const HumpbackSide: React.FC<{open?: number; flipper?: boolean}> = ({open = 0, flipper = true}) => {
	const a = (-36 * open * Math.PI) / 180;
	const C: Pt = [345, 32];
	const R = (p: Pt): Pt => [C[0] + (p[0] - C[0]) * Math.cos(a) - (p[1] - C[1]) * Math.sin(a), C[1] + (p[0] - C[0]) * Math.sin(a) + (p[1] - C[1]) * Math.cos(a)];
	const chin = R([6, 40]);
	const tip = R([0, 0]);
	return (
		<g>
			<path d={BODY_D} fill={WH} />
			<path d="M 420,176 C 520,186 640,176 760,144 C 690,150 560,166 430,160 Z" fill={PALE} />
			{open > 0.02 && (
				<g>
					<path d={`M 345,32 C 230,24 110,16 0,0 L ${fp(tip)} Z`} fill="#4a2229" />
					<path d={`M 345,32 C 230,24 110,16 0,0 L 0,${(26 * open).toFixed(1)} C 110,${(16 + 30 * open).toFixed(1)} 230,${(24 + 30 * open).toFixed(1)} 345,${(32 + 18 * open).toFixed(1)} Z`} fill="#2a2d31" />
				</g>
			)}
			{/* the throat pouch swells as the jaw drops */}
			<path d={`M ${fp(chin)} C ${chin[0] + 40},${chin[1] + 90 + 70 * open} 300,${230 + 130 * open} 420,176 L 350,60 Z`} fill={PALE} />
			{[0.25, 0.5, 0.75].map((k) => (
				<path
					key={k}
					d={`M ${fp([lerp(chin[0], 350, k * 0.3), lerp(chin[1], 60, k * 0.3)])} C ${chin[0] + 40 + 30 * k},${chin[1] + (90 + 70 * open) * (1 - k * 0.5)} 300,${(230 + 130 * open) * (1 - k * 0.35)} 420,${176 - 20 * k}`}
					fill="none"
					stroke={GROOVE}
					strokeWidth={6}
				/>
			))}
			<g transform={`rotate(${((a * 180) / Math.PI).toFixed(2)},${C[0]},${C[1]})`}>
				<path d="M 345,32 C 230,24 110,16 0,0 C -16,8 -14,30 6,40 C 110,58 240,62 350,60 Z" fill={WH} />
				{[14, 40, 68].map((x, i) => (
					<circle key={i} cx={x} cy={24 + i * 4} r={7} fill={WH_HI} />
				))}
			</g>
			{flipper && <path d={FLIP_D} fill="#dde3e4" stroke={WH_EDGE} strokeWidth={4} />}
			{[
				[20, -12],
				[55, -27],
				[92, -42],
				[130, -55],
				[168, -66],
				[206, -76],
				[244, -86],
			].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={8} fill={WH_HI} stroke={WH_EDGE} strokeWidth={2} />
			))}
			<circle cx={384} cy={14} r={9} fill="#9aa4aa" />
			<circle cx={385} cy={14} r={5} fill="#0f1418" />
		</g>
	);
};

// --------------------------------------------------------------------------------------- the whole scene -----
const AquaScene: React.FC<{cam: Cam3; t: number; shot: number}> = ({cam, t, shot}) => {
	const objs: WaterObj[] = [];
	const put = (x: number, z: number, el: React.ReactNode, dy = 0, rot = 0, dz = 0) => {
		const q = project(cam, [x, longW(x, z, t) + dy, z]);
		if (!q) return;
		const s = cam.fl / q[2] / 100;
		objs.push({z: z + dz, el: <g transform={`translate(${q[0].toFixed(1)},${q[1].toFixed(1)}) scale(${s.toFixed(4)}) rotate(${rot.toFixed(2)})`}>{el}</g>});
	};
	const tilt = (x: number, z: number) => 3 * Math.sin(t * 1.4 + x + z);
	// Адриан in his raft — till the whale
	if (t < T_BREAK) put(AX, AZ, <Raft t={t} paddle={t < T_RISE - 0.3} />, 0, tilt(AX, AZ));
	// the dark shape coming up under him
	if (t >= T_RISE - 0.2 && t < T_BREAK + 0.3) {
		const o = 0.5 * c01((t - T_RISE + 0.2) / 0.3) * (1 - c01((t - T_BREAK) / 0.3));
		put(AX + 0.3, AZ + 0.4, <ellipse cx={0} cy={8} rx={300} ry={30} fill="#0c171b" opacity={o} />, 0, 0, -2.2);
	}
	// the whale's head round the raft: the lunge, the jaws shut, over and down
	if (t >= T_BREAK - 0.02 && t < T_SHUT + 2.0) {
		const st = whaleAt(t);
		const raft =
			st.raftY < 200 ? (
				<g transform={`translate(-10,${(st.raftY - hingeY(st)).toFixed(1)}) rotate(${(-8 * (1 - st.open)).toFixed(1)})`}>
					<Raft t={t} paddle={false} />
				</g>
			) : null;
		put(AX, AZ, <Whale st={st}>{raft}</Whale>, 0, 0, 0.25);
		// the white water behind the head and round it as it breaks out
		put(AX + 0.4, AZ + 0.7, <Burst k={(t - T_BREAK + 0.05) / 1.3} w={300} h={190} seed={5} drops={30} o={0.9} />, 0, 0, 0);
		put(AX + 0.2, AZ - 0.3, <Burst k={(t - T_BREAK) / 1.2} w={300} h={60} seed={11} drops={18} o={0.85} />, 0, 0, 0);
	}
	// the splash where the head falls over, the foam after
	if (t >= T_FALL - 0.15) {
		put(AX - 1.6, AZ - 0.1, <Burst k={(t - T_FALL + 0.15) / 1.3} w={330} h={210} seed={17} drops={34} />, 0, 0, -0.3);
		put(AX - 0.6, AZ - 0.6, <Foam o={0.75 * c01((t - T_FALL) / 0.5) * (1 - c01((t - T_FALL - 6) / 8))} t={t} w={1.2} />, 0, 0, -0.4);
	}
	if (t >= T_REL - 0.2) {
		put(UPX + 0.8, UPZ + 1.0, <Foam o={0.75 * c01((t - T_REL + 0.2) / 0.4) * (1 - c01((t - T_REL - 5) / 8))} t={t} w={0.7} />, 0.02, 0, -0.4);
		put(UPX + 0.9, UPZ + 1.3, <Burst k={(t - T_REL) / 1.1} w={140} h={80} seed={29} />, 0, 0, 0);
	}
	// Адриан shoots up in his life vest (like a cork); later he swims to папа
	if (t >= T_POP) {
		const k = c01((t - T_POP) / 0.35);
		const dy = t < T_POP + 0.35 ? lerp(-0.8, 0.2, easeOut(k)) : 0.2 * (1 - sstep(c01((t - T_POP - 0.35) / 0.6)));
		const sw = shot >= 47 ? sstep(c01((t - T47_0 - 0.5) / 7)) : 0;
		const x = lerp(UPX, SWIM[0], sw);
		const z = lerp(UPZ, SWIM[1], sw);
		put(UPX - 0.05, UPZ + 0.35, <Burst k={(t - T_POP) / 0.8} w={70} h={70} seed={41} drops={16} />, 0, 0, 0);
		put(x, z, <Floating t={t} flail={shot >= 47 ? 0.3 : 1} />, dy);
	}
	if (t >= T_RAFT) {
		const k = c01((t - T_RAFT) / 0.5);
		const dx = 0.12 * (t - T_RAFT);
		put(RX2 + dx, RZ2, <Raft t={t} empty />, t < T_RAFT + 0.5 ? lerp(-0.5, 0.12, sstep(k)) : 0.12 * (1 - sstep(c01((t - T_RAFT - 0.5) / 0.5))), 18 * (1 - k) + tilt(RX2, RZ2));
		put(RX2, RZ2 + 0.3, <Burst k={(t - T_RAFT) / 0.7} w={90} h={50} seed={53} drops={12} />, 0, 0, 0);
	}
	return (
		<g>
			<Sky cam={cam} />
			<Water
				id="c9w"
				cam={cam}
				h={(x, z) => sea(x, z, t)}
				slope={(x, z) => (longW(x, z + 0.25, t) - longW(x, z - 0.25, t)) / 0.5}
				crest={(x, z) => Math.pow((Math.cos(KA * (0.94 * z - 0.34 * x + 3.75 * t)) + 1) / 2, 8) * 0.35}
				look={LOOK}
				objs={objs}
				step={4}
				cols={22}
				colorCols={5}
			/>
		</g>
	);
};

// ------------------------------------------------------------- папа's kayak, his paddle, the drops on the lens -----
const Bow: React.FC<{t: number}> = ({t}) => (
	<g transform={`translate(0,${(4 * Math.sin(t * 1.9)).toFixed(1)})`}>
		<path d="M 690,1110 C 760,1000 880,930 960,904 C 1040,930 1160,1000 1230,1110 Z" fill="#e2562b" />
		<path d="M 960,906 C 958,960 956,1030 954,1110" stroke="#f3916a" strokeWidth={7} fill="none" />
		<path d="M 836,1012 L 1084,1064 M 1084,1012 L 836,1064" stroke="#1d1d20" strokeWidth={5} />
		<path d="M 690,1110 C 760,1000 880,930 960,904 C 1040,930 1160,1000 1230,1110" fill="none" stroke="#b43f1c" strokeWidth={6} />
	</g>
);
// папа paddles: a blade comes in at a bottom corner, digs in and pulls back out under the edge; then the other side
const STROKE = 1.35;
const Paddle: React.FC<{t: number; on: number}> = ({t, on}) => {
	if (on <= 0) return null;
	const n = Math.floor(t / STROKE);
	const ph = t / STROKE - n;
	if (ph > 0.7) return null;
	const side = n % 2 === 0 ? -1 : 1;
	const k = ph / 0.7;
	const kIn = sstep(c01(k / 0.3));
	const kOut = sstep(c01((k - 0.35) / 0.65));
	const x = 960 + side * (lerp(1080, 700, kIn) + 200 * kOut);
	const y = lerp(800, 900, kIn) + 330 * kOut;
	const hx = 960 + side * 240;
	const hy = 1200;
	const ang = (Math.atan2(y - hy, x - hx) * 180) / Math.PI;
	const splash = k > 0.25 && k < 0.6 ? Math.sin(Math.PI * c01((k - 0.25) / 0.35)) : 0;
	return (
		<g opacity={on}>
			<line x1={hx} y1={hy} x2={x} y2={y} stroke="#18181b" strokeWidth={18} strokeLinecap="round" />
			<g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
				<path d="M -10,-30 C 80,-50 170,-40 190,0 C 170,40 80,50 -10,30 Z" fill="#18181b" />
			</g>
			{splash > 0 && (
				<g fill="#eef3f3" opacity={0.8 * splash}>
					<ellipse cx={x + side * 60} cy={y + 34} rx={110 * splash} ry={16 * splash} />
					{[0, 1, 2, 3, 4].map((i) => (
						<circle key={i} cx={x + side * (20 + i * 30)} cy={y + 20 - 50 * splash * rnd(i + n)} r={6} />
					))}
				</g>
			)}
		</g>
	);
};
const DROPS: [number, number, number][] = [
	[180, 320, 26],
	[1680, 260, 18],
	[1500, 860, 30],
	[300, 900, 22],
	[1120, 140, 14],
	[760, 420, 10],
];
const LensDrops: React.FC = () => (
	<g>
		{DROPS.map(([x, y, r], i) => (
			<g key={i} opacity={0.5}>
				<circle cx={x} cy={y} r={r} fill="#ffffff" opacity={0.12} />
				<circle cx={x} cy={y} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={2} />
				<circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#ffffff" opacity={0.6} />
			</g>
		))}
	</g>
);

// ------------------------------------------------------------------------------------------- the camera -----
// on папа's kayak: it rides the waves (up and down, a little pitch and roll); fl — the zoom of the crop
const kayakCam = (t: number, fl = 1050, aimX = AX, calm = 1): {cam: Cam3; roll: number} => {
	const hy = longW(0, 0.4, t) * 0.85;
	const pitch = 0.04 + calm * (0.02 * Math.sin(t * 1.9 + 0.4) + 0.008 * Math.sin(t * 3.3));
	const yaw = Math.atan2(aimX, AZ) + 0.03 * Math.sin(t * 0.55) + 0.012 * Math.sin(t * 1.7);
	return {cam: {pos: [0, CAMH + hy, 0], yaw, pitch, fl}, roll: calm * (2.4 * Math.sin(t * 1.5 + 1) + 1.1 * Math.sin(t * 2.7))};
};

export const MAGELLAN_INFO: FootageInfo = {kind: 'action', n: 9, place: 'ЧИЛИ'};

// ------------------------------------------------------------------------------------- marks and panels -----
const P2 = (cam: Cam3, p: V3): Pt => {
	const q = project(cam, p);
	return q ? [q[0], q[1]] : [960, 540];
};
// a point of the picture on the screen (the picture is tilted by the roll round the centre)
const scr = (p: Pt, roll: number): Pt => {
	const a = (roll * Math.PI) / 180;
	const dx = p[0] - 960;
	const dy = p[1] - 540;
	return [960 + dx * Math.cos(a) - dy * Math.sin(a), 540 + dx * Math.sin(a) + dy * Math.cos(a)];
};
const ringAt = (cam: Cam3, p: V3, rx: number, ry: number, minPx = 0) => {
	const q = project(cam, p);
	if (!q) return '';
	const k = Math.max(cam.fl / q[2], minPx / Math.min(rx, ry));
	return ring(q[0], q[1], rx * k, ry * k);
};
const INSIDE: Pt = [40, -120]; // where the raft is inside the shut mouth (the whale's frame)
// the x-ray of the raft inside the shut mouth (squeezed); it goes over and down with the head
const XRayRaft: React.FC<{cam: Cam3; t: number; o: number}> = ({cam, t, o}) => {
	if (o <= 0) return null;
	const st = whaleAt(t);
	const q = project(cam, [AX, longW(AX, AZ, t), AZ]);
	if (!q) return null;
	const s = cam.fl / q[2] / 100;
	const p = whalePt(st, INSIDE);
	const sw = 5 / s;
	const dash = `${16 / s} ${9 / s}`;
	return (
		<g transform={`translate(${(q[0] + p[0] * s).toFixed(1)},${(q[1] + p[1] * s).toFixed(1)}) scale(${s.toFixed(4)}) rotate(${(-78 * st.roll - 48).toFixed(1)}) scale(0.74)`} opacity={o}>
			<path d={RAFT_D} fill={YEL} fillOpacity={0.3} stroke={YEL} strokeWidth={sw} strokeDasharray={dash} />
			<circle cx={0} cy={-80} r={15} fill={YEL} fillOpacity={0.3} stroke={YEL} strokeWidth={sw} strokeDasharray={dash} />
			<path d="M -20,-30 L -22,-62 Q 0,-70 22,-62 L 20,-30 Z" fill={YEL} fillOpacity={0.3} stroke={YEL} strokeWidth={sw} strokeDasharray={dash} />
		</g>
	);
};
// where the raft is inside the mouth, on the screen
const insidePt = (cam: Cam3, t: number, roll: number): Pt => {
	const q = project(cam, [AX, longW(AX, AZ, t), AZ]);
	if (!q) return [960, 540];
	const s = cam.fl / q[2] / 100;
	const p = whalePt(whaleAt(t), INSIDE);
	return scr([q[0] + p[0] * s, q[1] + p[1] * s], roll);
};
// «прямо под Адрианом всплывает кит»: a cut through the water — the little raft on top, the whale (to scale) coming up
// at it from the deep; k 0…1 — its way up
const UnderCard: React.FC<{f: number; at: number; out: number; k: number}> = ({f, at, out, k}) => {
	if (f < at || f > out + 10) return null;
	const p = sstep(c01((f - at) / 10)) * (1 - sstep(c01((f - out) / 8)));
	const tip: Pt = [lerp(-140, -6, k), lerp(230, -80, k)];
	return (
		<g transform={`translate(340,450) scale(${p})`}>
			<rect x={-220} y={-170} width={440} height={340} rx={20} fill="#fff" stroke={INK} strokeWidth={5} />
			<rect x={-220} y={-170} width={440} height={56} rx={20} fill={INK} />
			<rect x={-220} y={-136} width={440} height={22} fill={INK} />
			<text x={0} y={-130} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={32} fill="#fff">
				ПОД ВОДОЙ
			</text>
			<defs>
				<clipPath id="c9under">
					<rect x={-204} y={-88} width={408} height={242} />
				</clipPath>
			</defs>
			<rect x={-204} y={-110} width={408} height={22} fill="#d6dcdd" />
			<rect x={-204} y={-88} width={408} height={242} fill="#3a646d" />
			<g clipPath="url(#c9under)">
				<g transform={`translate(${tip[0].toFixed(1)},${tip[1].toFixed(1)}) rotate(-64) scale(-0.2,0.2)`}>
					<HumpbackSide open={sstep(c01((k - 0.6) / 0.4))} />
				</g>
			</g>
			<path d="M -204,-88 Q -180,-95 -156,-88 T -108,-88 T -60,-88 T -12,-88 T 36,-88 T 84,-88 T 132,-88 T 180,-88 T 204,-88" stroke="#a9c2c6" strokeWidth={4} fill="none" />
			<path d="M -22,-89 C -23,-99 -10,-102 0,-102 C 12,-102 23,-99 22,-90 C 21,-84 -21,-84 -22,-89 Z" fill="#f4c21b" stroke="#c99a0c" strokeWidth={1.5} />
			<circle cx={0} cy={-112} r={5} fill={SKIN} />
			<rect x={-5} y={-108} width={10} height={9} fill={VEST} />
			<path d={ring(0, -96, 34, 22)} fill="none" stroke={YEL} strokeWidth={4} />
		</g>
	);
};
// how long he has been inside
const Stopwatch: React.FC<{f: number; at: number; to: number; sec: number}> = ({f, at, to, sec}) => {
	if (f < at || f > to + 10) return null;
	const p = sstep(c01((f - at) / 8)) * (1 - sstep(c01((f - to) / 10)));
	return (
		<g transform={`translate(960,300) scale(${p})`}>
			<rect x={-190} y={-62} width={380} height={124} rx={22} fill={INK} opacity={0.92} />
			<circle cx={-112} cy={0} r={36} fill="none" stroke="#fff" strokeWidth={7} />
			<line x1={-112} y1={0} x2={-112 + 26 * Math.sin(sec * 2.6)} y2={-26 * Math.cos(sec * 2.6)} stroke={RED} strokeWidth={6} strokeLinecap="round" />
			<text x={58} y={22} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={62} fill="#fff">
				{`${sec.toFixed(1).replace('.', ',')} С`}
			</text>
		</g>
	);
};
// папа shouts from behind the camera (the tail points down, out of the frame, to him)
const Shout: React.FC<{f: number; at: number; x: number; y: number; text: string; rot?: number}> = ({f, at, x, y, text, rot = 0}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 7));
	const wd = text.length * 34 + 70;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${lerp(0.4, 1, p)})`} opacity={p}>
			<path d={`M ${-wd / 2},-52 L ${wd / 2},-52 L ${wd / 2},40 L 60,40 L 30,120 L 0,40 L ${-wd / 2},40 Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<text x={0} y={12} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={54} fill={INK}>
				{text}
			</text>
		</g>
	);
};
const CardFrame: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
	<g>
		<rect x={-310} y={-280} width={620} height={540} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
		<rect x={-310} y={-280} width={620} height={68} rx={24} fill={INK} />
		<rect x={-310} y={-240} width={620} height={28} fill={INK} />
		<text x={0} y={-232} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={38} fill="#fff">
			{title}
		</text>
		{children}
	</g>
);
// «он ловил рыбу, Адриан оказался на пути»: under the water — a shoal right under the surface, the whale coming up
// into it with its mouth open, the raft right over the shoal
const FishCard: React.FC<{f: number; at: number; lunge: number; path: number; out: number}> = ({f, at, lunge, path, out}) => {
	if (f < at || f > out + 12) return null;
	const p = sstep(c01((f - at) / 12)) * (1 - sstep(c01((f - out) / 10)));
	const k = sstep(c01((f - lunge) / 50));
	const lbl = sstep(c01((f - path) / 8));
	const tip: Pt = [lerp(-150, 52, k), lerp(240, -66, k)];
	return (
		<g transform={`translate(400,500) scale(${p})`}>
			<CardFrame title="ОН ЛОВИЛ РЫБУ">
				<defs>
					<clipPath id="c9fish">
						<rect x={-286} y={-126} width={572} height={360} />
					</clipPath>
				</defs>
				<rect x={-286} y={-196} width={572} height={70} fill="#d6dcdd" />
				<rect x={-286} y={-126} width={572} height={360} fill="#3a646d" />
				<g clipPath="url(#c9fish)">
					{/* the shoal right under the surface */}
					{Array.from({length: 46}, (_, i) => {
						const a = rnd(i * 3.3) * Math.PI * 2 + f * 0.02;
						const r = 70 * Math.sqrt(rnd(i * 5.9)) * (1 + 0.5 * k);
						const fx = 60 + Math.cos(a) * r * 1.5;
						const fy = -78 + Math.sin(a) * r * 0.5;
						return <ellipse key={i} cx={fx} cy={fy} rx={9} ry={3.5} fill="#d6e3e6" />;
					})}
					{/* the whale lunging up from below with its mouth open */}
					<g transform={`translate(${tip[0].toFixed(1)},${tip[1].toFixed(1)}) rotate(-52) scale(-0.36,0.36)`}>
						<HumpbackSide open={lerp(0.25, 1, k)} />
					</g>
				</g>
				<path d="M -286,-126 Q -250,-136 -214,-126 T -142,-126 T -70,-126 T 2,-126 T 74,-126 T 146,-126 T 218,-126 T 286,-126" stroke="#a9c2c6" strokeWidth={5} fill="none" />
				{/* the raft over it */}
				<path d="M 10,-128 C 8,-146 30,-150 60,-150 C 92,-150 112,-146 110,-130 C 108,-120 12,-120 10,-128 Z" fill="#f4c21b" stroke="#c99a0c" strokeWidth={2} />
				<circle cx={58} cy={-170} r={9} fill={SKIN} />
				<path d="M 50,-160 L 66,-160 L 68,-142 L 48,-142 Z" fill={VEST} />
				<g opacity={lbl}>
					<path d={ring(60, -150, 74, 40)} fill="none" stroke={RED} strokeWidth={6} />
					<rect x={-250} y={176} width={500} height={50} rx={10} fill={RED} />
					<text x={0} y={213} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#fff">
						АДРИАН ПРОСТО НА ПУТИ
					</text>
				</g>
			</CardFrame>
		</g>
	);
};
// «горло у него размером с кулак»: the whale's head cut open — a huge mouth, a narrow throat; a fist; a man, crossed out
const ThroatCard: React.FC<{f: number; at: number; man: number; no: number; throat: number; fist: number}> = ({f, at, man, no, throat, fist}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const mk = sstep(c01((f - man) / 8));
	const x1 = sstep(c01((f - no) / 8));
	const tk = sstep(c01((f - throat) / 8));
	const fk = sstep(c01((f - fist) / 8));
	const S = 0.62;
	const TH: Pt = [-250 + 390 * S, -70 + 48 * S]; // the throat on the card
	return (
		<g transform={`translate(400,500) scale(${p})`}>
			<CardFrame title="ПРОГЛОТИТЬ НЕ МОЖЕТ">
				<defs>
					<clipPath id="c9throat">
						<rect x={-300} y={-206} width={600} height={260} />
					</clipPath>
				</defs>
				<g clipPath="url(#c9throat)">
					<g transform={`translate(-250,-70) scale(${S})`}>
						<HumpbackSide flipper={false} />
						{/* cut open: the mouth is huge, the throat behind it narrow */}
						<path d="M 14,8 C 110,26 230,34 340,44 C 250,104 110,98 14,8 Z" fill="#7a3f48" opacity={0.92} />
						<path d="M 336,46 C 400,50 470,58 600,64" stroke="#c07a83" strokeWidth={13} fill="none" strokeLinecap="round" />
					</g>
				</g>
				<g opacity={tk}>
					<circle cx={TH[0]} cy={TH[1]} r={22} fill="none" stroke={RED} strokeWidth={7} />
					<path d={`M ${TH[0] + 16},${TH[1] - 18} L ${TH[0] + 60},${TH[1] - 90}`} stroke={RED} strokeWidth={5} />
					<text x={TH[0] + 66} y={TH[1] - 96} fontFamily={HEAVY} fontWeight={900} fontSize={32} fill={RED}>
						ГОРЛО
					</text>
				</g>
				<line x1={-290} y1={66} x2={290} y2={66} stroke="#dfe3e5" strokeWidth={4} />
				{/* the throat ≈ a fist */}
				<g opacity={fk}>
					<circle cx={-215} cy={150} r={40} fill="none" stroke={RED} strokeWidth={8} />
					<text x={-130} y={170} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={60} fill={INK}>
						≈
					</text>
					<g transform="translate(-40,150)">
						<rect x={-46} y={-40} width={92} height={80} rx={28} fill={SKIN} stroke="#a77450" strokeWidth={4} />
						<path d="M -23,-40 L -22,-2 M 0,-40 L 0,-2 M 23,-40 L 22,-2" stroke="#a77450" strokeWidth={4} fill="none" />
						<path d="M -46,4 C -20,-6 16,4 28,20 C 16,30 -20,32 -44,22 Z" fill={SKIN} stroke="#a77450" strokeWidth={4} />
					</g>
					<text x={-128} y={236} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={INK}>
						ГОРЛО ≈ КУЛАК
					</text>
				</g>
				{/* a man: no way */}
				<g opacity={mk} transform="translate(190,160)">
					<circle cx={0} cy={-68} r={17} fill="#8f9aa3" />
					<path d="M -22,-46 L 22,-46 L 26,14 L 12,14 L 10,72 L -10,72 L -12,14 L -26,14 Z" fill="#8f9aa3" />
					<g opacity={x1}>
						<path d="M -62,-96 L 62,84 M 62,-96 L -62,84" stroke={RED} strokeWidth={13} strokeLinecap="round" />
					</g>
				</g>
			</CardFrame>
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ shots -----
const SHOCK: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]};
const WOW: YouFace = {eyes: 'wide', mouth: 'smile', brows: 'raised', look: [-0.3, -0.1]};
const HAPPY: YouFace = {eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.1]};
const Shot: React.FC<{id: string; t: number; shot: number; kc: {cam: Cam3; roll: number}; paddle?: number; over?: React.ReactNode; children?: React.ReactNode}> = ({id, t, shot, kc, paddle = 0, over, children}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<Footage id={id} info={MAGELLAN_INFO} t={t} tilt={kc.roll} over={over}>
				<AquaScene cam={kc.cam} t={t} shot={shot} />
			</Footage>
			<Paddle t={t} on={paddle} />
			<Bow t={t} />
			<LensDrops />
			{children}
		</svg>
	</AbsoluteFill>
);

export const S44: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const kc = kayakCam(t);
	const a = w(44, 'адриан');
	const me = scr(P2(kc.cam, [AX, longW(AX, AZ, t) + 1.1, AZ]), kc.roll);
	return (
		<AbsoluteFill>
			<Shot
				id="g44"
				t={t}
				shot={44}
				kc={kc}
				paddle={1}
				over={<Marker paths={[ringAt(kc.cam, [AX, longW(AX, AZ, t) + 0.5, AZ], 1.2, 0.85, 40)]} p={sstep(c01((f - a) / 10))} color={YEL} w={7} o={1 - span(f, w(44, 'снимает') - 10, w(44, 'снимает'))} />}
			>
				<Tag f={f} at={a - 2} x={Math.min(1460, me[0] + 250)} y={Math.max(240, me[1] - 90)} text="АДРИАН" size={52} rot={-3} to={w(44, 'снимает') - 6} />
				<Tag f={f} at={w(44, 'папа') - 2} x={960} y={800} text="КАЯК ПАПЫ" bg={INK} size={40} rot={2} to={w(44, 'снимает') - 6} />
				<Tag f={f} at={w(44, 'снимает') - 2} x={380} y={230} text="ПАПА СНИМАЕТ" bg={RED} size={44} rot={-2} />
			</Shot>
			<CaseCard f={f} n={9} place="magellan" name="МАГЕЛЛАНОВ ПРОЛИВ, ЧИЛИ" date="ФЕВРАЛЬ 2025" cam="action" pinAt={Math.max(14, w(44, 'чили'))} dateAt={w(44, 'февраль')} out={w(44, 'адриан') - 12} />
		</AbsoluteFill>
	);
};

export const S45: React.FC = () => {
	const f = useCurrentFrame();
	const t = at45(f);
	const kc = kayakCam(t, lerp(1050, 1250, sstep(span(f, fS45, fS45 + 40))));
	const cam = kc.cam;
	const yA = longW(AX, AZ, t);
	const me = scr(P2(cam, [AX, yA + 1.1, AZ]), kc.roll);
	const base = scr(P2(cam, [AX, yA, AZ]), kc.roll);
	const fU = w(45, 'под');
	const fV = w(45, 'всплывает');
	const fK = w(45, 'кит');
	const fY = w(45, 'жёлтой');
	const fB = f45(T_BREAK);
	const fGone = f45(T_SHUT + 0.2 + 0.7);
	const ins = insidePt(cam, t, kc.roll);
	return (
		<Shot
			id="g45"
			t={t}
			shot={45}
			kc={kc}
			over={
				<g>
					<Marker paths={[ringAt(cam, [AX, yA + 0.5, AZ], 1.2, 0.85, 40)]} p={sstep(c01((f - fU) / 10))} color={YEL} w={7} o={1 - span(f, fV - 4, fV + 2)} />
					<XRayRaft cam={cam} t={t} o={span(f, fY - 4, fY + 4) * (1 - span(f, fGone - 8, fGone))} />
				</g>
			}
		>
			{f >= fS45 && <ReplayBadge f={f} at={fS45 + 2} label="ЗАМЕДЛЕНО" speed="×0,35" x={960} y={170} />}
			<UnderCard f={f} at={fU - 2} out={fB + 2} k={sstep(c01((t - T_DEEP) / (T_BREAK - T_DEEP)))} />
			<Tag f={f} at={fU - 2} x={Math.min(1440, me[0] + 330)} y={Math.max(260, Math.min(800, me[1] + 120))} text="КИТ ПОД НИМ" size={48} rot={-3} to={fB} />
			<Tag f={f} at={fK - 4} x={Math.min(1450, base[0] + 500)} y={Math.max(260, base[1] - 230)} text="ГОРБАТЫЙ КИТ" size={56} rot={-4} to={fY - 6} />
			<Tag f={f} at={fY - 2} x={Math.min(1450, ins[0] + 300)} y={Math.max(250, Math.min(800, ins[1] - 40))} text="ОН ВНУТРИ" bg={INK} size={50} rot={3} to={fGone} />
			<GogaPip id="g45g" f={G(45) + f} p={span(f, fK - 6, fK + 4)} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
		</Shot>
	);
};

export const S46: React.FC = () => {
	const f = useCurrentFrame();
	const t = at46(f);
	const kc = kayakCam(t, lerp(1250, 1050, sstep(span(f, fF46, fF46 + 40))));
	const cam = kc.cam;
	const fOut = w(46, 'вылетает');
	const fS = w(46, 'поверхность');
	const fShout = w(46, 'кричит');
	const me = scr(P2(cam, [UPX, longW(UPX, UPZ, t) + 0.5, UPZ]), kc.roll);
	const vest = scr(P2(cam, [UPX, longW(UPX, UPZ, t) + 0.1, UPZ]), kc.roll);
	return (
		<Shot
			id="g46"
			t={t}
			shot={46}
			kc={kc}
			over={f >= fS - 2 ? <Marker paths={[ringAt(cam, [UPX, longW(UPX, UPZ, t) + 0.12, UPZ], 0.5, 0.42, 40)]} p={sstep(c01((f - fS + 2) / 10))} color={GREEN} w={7} o={1 - span(f, fShout + 4, fShout + 12)} /> : undefined}
		>
			{f < fF46 + 10 && <ReplayBadge f={f} at={-30} label="ЗАМЕДЛЕНО" speed="×0,35" x={960} y={170} />}
			<Stopwatch f={f} at={0} to={w(46, 'выпускает') + 16} sec={Math.max(0, Math.min(t, T_REL) - T_SHUT)} />
			<Tag f={f} at={fOut - 2} x={Math.min(1440, me[0] + 330)} y={Math.max(260, Math.min(780, me[1] - 110))} text="ВЫЛЕТЕЛ ПРОБКОЙ" size={48} rot={-3} to={fS - 4} />
			<Tag f={f} at={fS - 2} x={Math.min(1440, vest[0] + 290)} y={Math.max(260, Math.min(780, vest[1] + 30))} text="ЖИЛЕТ!" bg={GREEN} size={54} rot={-4} to={fShout - 2} />
			<Shout f={f} at={wNth(46, 'спокойно', 0) - 2} x={430} y={560} text="СПОКОЙНО!" rot={-4} />
			<Shout f={f} at={wNth(46, 'спокойно', 1) - 2} x={1250} y={300} text="СПОКОЙНО!" rot={4} />
			<GogaPip id="g46g" f={G(46) + f} p={1} face={f < fOut ? SHOCK : WOW} armL={f < fOut ? G_HEAD_L : G_CHEEK_L} armR={f < fOut ? G_HEAD_R : G_CHEEK_R} />
		</Shot>
	);
};

export const S47: React.FC = () => {
	const f = useCurrentFrame();
	const t = T47_0 + f / 30;
	const kc = kayakCam(t, 1050, AX - 0.4, 0.7);
	const fSw = w(47, 'проглотить');
	return (
		<Shot id="g47" t={t} shot={47} kc={kc}>
			<Tag f={f} at={w(47, 'охотился') - 8} x={420} y={330} text="НЕ ОХОТИЛСЯ" size={52} rot={-3} to={w(47, 'он') - 6} />
			<FishCard f={f} at={w(47, 'он') - 6} lunge={w(47, 'ловил') - 4} path={w(47, 'оказался') - 2} out={fSw - 8} />
			<ThroatCard f={f} at={fSw - 4} man={w(47, 'человека') - 2} no={w(47, 'может') - 2} throat={w(47, 'горло') - 2} fist={w(47, 'кулак') - 4} />
			<GogaPip id="g47g" f={G(47) + f} p={1} face={f < fSw ? WOW : HAPPY} armL={f < fSw ? G_CHEEK_L : 'down'} armR={f < fSw ? G_CHEEK_R : 'down'} />
		</Shot>
	);
};

export const WHALE_KEYS = {fS45, fF46, T_DEEP, T_RISE, T_BREAK, T_OUT, T_ENG0, T_SHUT, T_FALL, T_REL, T_POP, T_RAFT, T45_0, T46_0, T47_0};

// ============================================================ 1. the hook: this same reconstruction, from папа's kayak =====
// real time till «вдруг», then slowed down on the words: the jaws break out on «поднимается», the head is right out on
// «кит», shut on «пастью»; «вместе с лодкой» — the x-ray of the raft inside
const H1: [number, number][] = [
	[w(1, 'вдруг'), T_RISE],
	[w(1, 'поднимается'), T_BREAK],
	[w(1, 'кит') + 6, T_OUT],
	[w(1, 'пастью') + 6, T_SHUT],
];
const atH = (f: number) => pw(f, H1, SLOW);
const T_HOOK = atH(L(1)); // where the hook stops (shot 2 holds it)
const hookCam = (f: number) => kayakCam(atH(f), lerp(1050, 1250, sstep(span(f, w(1, 'вдруг'), w(1, 'вдруг') + 40))));
export const S01: React.FC = () => {
	const f = useCurrentFrame();
	const t = atH(f);
	const fV = w(1, 'вдруг');
	const kc = hookCam(f);
	const cam = kc.cam;
	const yA = longW(AX, AZ, t);
	const me = scr(P2(cam, [AX, yA + 1.1, AZ]), kc.roll);
	const base = scr(P2(cam, [AX, yA, AZ]), kc.roll);
	const fIn = w(1, 'вместе');
	const ins = insidePt(cam, t, kc.roll);
	return (
		<Shot
			id="g01"
			t={t}
			shot={45}
			kc={kc}
			paddle={1 - span(f, fV - 8, fV)}
			over={
				<g>
					<Marker paths={[ringAt(cam, [AX, yA + 0.5, AZ], 1.2, 0.85, 40)]} p={sstep(c01((f - w(1, 'парень')) / 10))} color={YEL} w={7} o={1 - span(f, fV - 6, fV + 2)} />
					<XRayRaft cam={cam} t={t} o={span(f, fIn - 4, fIn + 4)} />
				</g>
			}
		>
			<Tag f={f} at={w(1, 'парень') - 2} x={Math.min(1460, me[0] + 250)} y={Math.max(240, me[1] - 90)} text="ПАРЕНЬ" size={52} rot={-3} to={w(1, 'папа') - 4} />
			<Tag f={f} at={w(1, 'папа') - 2} x={420} y={250} text="ПАПА СНИМАЕТ" bg={RED} size={46} rot={-2} to={fV - 4} />
			<Tag f={f} at={w(1, 'горбатый') - 4} x={Math.min(1450, base[0] + 500)} y={Math.max(260, base[1] - 230)} text="ГОРБАТЫЙ КИТ" size={56} rot={-4} to={fIn - 6} />
			<Tag f={f} at={fIn - 2} x={Math.min(1450, ins[0] + 300)} y={Math.max(250, Math.min(780, ins[1] - 40))} text="ОН ВНУТРИ" bg={INK} size={50} rot={3} />
		</Shot>
	);
};

// ============================================================ 2. «Это не кино»: the last picture of the hook frozen =====
// «это не кино» (a crossed-out clapperboard, the stamp) → «это случилось на самом деле» (Чили, февраль 2025) → «и попало на
// камеру» (the REC frame) → «что было дальше» → «покажу в конце»: the film's progress bar, the playhead runs to the end
const Clapper: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-100} y={-40} width={200} height={130} rx={12} fill={INK} stroke="#fff" strokeWidth={7} />
		<line x1={-100} y1={4} x2={100} y2={4} stroke="#fff" strokeWidth={5} />
		<g transform="translate(-100,-44) rotate(-18)">
			<rect x={0} y={-40} width={200} height={40} rx={8} fill={INK} stroke="#fff" strokeWidth={7} />
			{[18, 72, 126].map((sx) => (
				<path key={sx} d={`M ${sx},-37 L ${sx + 30},-37 L ${sx + 8},-3 L ${sx - 22},-3 Z`} fill="#fff" />
			))}
		</g>
	</g>
);
export const S02: React.FC = () => {
	const f = useCurrentFrame();
	const kc = hookCam(L(1));
	const cam = kc.cam;
	const no = w(2, 'не') - 3;
	const again = wNth(2, 'это', 1) - 2;
	const real = w(2, 'случилось') - 4;
	const date = w(2, 'самом') - 2;
	const rec = w(2, 'попало') - 2;
	const camL = w(2, 'камеру') - 4;
	const what = w(2, 'что') - 2;
	const show = w(2, 'покажу') - 4;
	const end = w(2, 'конце') - 2;
	const o1 = 1 - span(f, what - 6, what + 2);
	const up = sstep(span(f, again, again + 10));
	const st = sstep(span(f, no, no + 6));
	const stS = lerp(1.9, 1, st) * lerp(1, 0.7, up);
	const run = sstep(span(f, end, end + 14));
	const bx0 = 300;
	const bx1 = 1620;
	const head = lerp(bx0 + 30, bx1, run);
	return (
		<Shot id="g02" t={T_HOOK} shot={45} kc={kc} over={<XRayRaft cam={cam} t={T_HOOK} o={1} />}>
			<rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={0.5 * sstep(span(f, 0, 10))} />
			<rect x={0} y={0} width={1920} height={1080} fill="#fff" opacity={0.75 * (1 - span(f, 0, 6))} />
			<ReconBadge />
			{f < no + 4 && <FreezeBadge f={f} at={1} x={960} y={200} />}
			{/* «это не кино» */}
			{f >= no && o1 > 0 && (
				<g transform={`translate(960,${lerp(430, 300, up)}) rotate(-4) scale(${stS})`} opacity={o1 * Math.min(1, st * 3)}>
					<Clapper x={-520} y={-14} s={0.9} />
					<path d="M -600,-100 L -440,80 M -440,-100 L -600,80" stroke={RED} strokeWidth={24} strokeLinecap="round" />
					<rect x={-390} y={-82} width={880} height={164} rx={18} fill="#fff" stroke={RED} strokeWidth={14} />
					<text x={50} y={36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={100} fill={RED}>
						ЭТО НЕ КИНО
					</text>
				</g>
			)}
			{/* «это случилось на самом деле» */}
			<g opacity={o1}>
				<Tag f={f} at={real} x={960} y={500} text="ЭТО БЫЛО НА САМОМ ДЕЛЕ" bg={YEL} color={INK} size={66} rot={-1} />
				<Tag f={f} at={date} x={960} y={600} text="ЧИЛИ · ФЕВРАЛЬ 2025" bg={INK} size={44} rot={1} />
			</g>
			{/* «и попало на камеру»: the REC frame */}
			{f >= rec && o1 > 0 && (
				<g opacity={o1 * sstep(span(f, rec, rec + 6))} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round">
					{[
						[200, 230, 1, 1],
						[1720, 230, -1, 1],
						[200, 800, 1, -1],
						[1720, 800, -1, -1],
					].map(([x, y, sx, sy], i) => (
						<path key={i} d={`M ${x},${y + sy * 70} L ${x},${y} L ${x + sx * 70},${y}`} />
					))}
					{Math.floor(f / 10) % 2 === 0 && <circle cx={262} cy={286} r={16} fill="#ff2a2a" stroke="none" />}
					<text x={292} y={302} fontFamily={HEAVY} fontWeight={900} fontSize={46} fill="#fff" stroke="none">
						REC
					</text>
				</g>
			)}
			<g opacity={o1}>
				<Tag f={f} at={camL} x={960} y={700} text="ВСЁ СНЯЛА КАМЕРА НА КАЯКЕ ПАПЫ" bg={RED} size={46} rot={-1} />
			</g>
			{/* «что было дальше — покажу в конце» */}
			{f >= what && (
				<g>
					<Tag f={f} at={what} x={960} y={330} text="ЧТО БЫЛО ДАЛЬШЕ?" bg="#fff" color={INK} size={92} rot={-2} />
					{f >= show && (
						<g opacity={sstep(span(f, show, show + 6))}>
							<rect x={bx0} y={622} width={bx1 - bx0} height={26} rx={13} fill="#ffffff" opacity={0.35} />
							<rect x={bx0} y={622} width={head - bx0} height={26} rx={13} fill={RED} />
							{Array.from({length: 8}, (_, i) => (
								<rect key={i} x={bx0 + ((bx1 - bx0) * (i + 1)) / 9 - 3} y={618} width={6} height={34} fill="#000" opacity={0.45} />
							))}
							<circle cx={head} cy={635} r={26} fill={RED} stroke="#fff" strokeWidth={7} />
							<CaseTile i={9} x={bx1 - 60} y={500} s={0.42} lit={run} label="ВИДЕО 9" />
							<path d={`M ${bx1 - 22},572 L ${bx1 + 22},572 L ${bx1},604 Z`} fill="#ffd34a" opacity={run} />
						</g>
					)}
					<Tag f={f} at={end + 8} x={960} y={740} text="ОТВЕТ — В КОНЦЕ ВИДЕО" bg={RED} size={56} rot={1} />
				</g>
			)}
		</Shot>
	);
};
export const HOOK_KEYS = {T_HOOK};
