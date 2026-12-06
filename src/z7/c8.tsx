// Видео 8 — Джеффрис-Бей, ЮАР (19 июля 2015): the final of a surfing contest, live on air. Мик Фэннинг sits on his
// board waiting for a wave; a fin comes up right behind him and the shark knocks him off the board. He fights it
// off — punches it on the back; it bites through his leash. His rival Джулиан paddles towards him, not away; a boat
// and a jet ski pick them up. Not a scratch on him. The broadcast camera stands on the rocks: a long lens.
// Shots 39–42 (the rule is in the classroom, shot 43).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {project, tint, type Cam3, type V3} from './r3d';
import {arrow, CaseCard, fmt2, Footage, type FootageInfo, GogaPip, GREEN, HEAVY, INK, Marker, MONO, RED, ReplayBadge, ring, rnd, Tag, YEL} from './kit';
import {G_CHEEK_L, G_CHEEK_R, G_HEAD_L, G_HEAD_R} from './chobiKit';
import type {YouFace} from '../z2/kit';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the place -----
// x — along the shore (right +), z — out to sea, y — up; the camera on a tower on the rocks over the origin
const CH = 6.5;
const CAM_P: V3 = [0, CH, 0];
const MX = 0; // Мик waits 120 m out
const MZ = 120;
const JX0 = -9.5; // Джулиан, a little to the left
const JZ = 118.5;

// ------------------------------------------------------------------------------------------ the clocks -----
// shot 39 — real time; 40 — real time till a moment after the hit, then ×0.3 (on into 41, the replay); real time again
// a moment after the leash goes; 42 — real time
const SLOW = 0.3;
const T40 = L(39) / 30;
const fFin = w(40, 'появляется'); // the fin breaks the surface
const fHit = w(40, 'акула') + 4; // the shark hits him
const fSl40 = fHit + 5;
const K40: [number, number][] = [
	[0, T40],
	[fSl40, T40 + fSl40 / 30],
];
const at40 = (f: number) => pw(f, K40, SLOW);
const T_FIN = at40(fFin);
const T_HIT = at40(fHit);
const T41_0 = at40(L(40));
const fPunch0 = w(41, 'бьёт') - 6; // his arm goes up
const fPunch = w(41, 'кулаком') + 2; // the fist lands on its back
const fCut = w(41, 'перекусывает') + 8; // the leash goes
const fFast41 = fCut + 22;
const K41: [number, number][] = [
	[0, T41_0],
	[fFast41, T41_0 + (fFast41 * SLOW) / 30],
];
const at41 = (f: number) => pw(f, K41);
const T_PUNCH0 = at41(fPunch0);
const T_PUNCH = at41(fPunch);
const T_CUT = at41(fCut);
const T_BM = at41(L(41) - 100); // the set wave passes him — then it hides them from the camera
const T42_0 = at41(L(41));
const T_J0 = T_CUT - 0.3; // Джулиан starts paddling to him
const T_BOAT = T42_0 + (w(42, 'катер') + 4) / 30; // the boat stops by Джулиан
const T_JET = T42_0 + (w(42, 'гидроцикл') + 6) / 30; // the jet ski stops by Мик
const T_GO = T42_0 + (w(42, 'мике') - 6) / 30; // off to the shore

// --------------------------------------------------------------------------------------------- the sea -----
const K1 = (2 * Math.PI) / 70; // the groundswell: 70 m from crest to crest, 10 m/s to the shore
const C1 = 10.4;
const K2 = (2 * Math.PI) / 29;
const K3 = (2 * Math.PI) / 7.5;
const B_H = 2.3; // the set wave
const bump = (z: number, t: number) => {
	const u = (z - (MZ - C1 * (t - T_BM))) / 11;
	if (u > 7 || u < -7) return 0;
	const c = Math.cosh(u);
	return B_H / (c * c);
};
// the long swell (what the boards ride); the sea — with its chop
const big = (x: number, z: number, t: number) => {
	const p1 = K1 * (z + 0.05 * x + C1 * t);
	return 0.55 * (Math.cos(p1) + 0.22 * Math.cos(2 * p1)) + 0.2 * Math.cos(K2 * (0.96 * z - 0.28 * x + 6.7 * t) + 1.3) + bump(z, t);
};
const sea = (x: number, z: number, t: number) => big(x, z, t) + 0.05 * (Math.cos(K3 * (0.7 * z + 0.71 * x + 2.3 * t) + 0.4) + Math.cos(K3 * 1.37 * (0.5 * z - 0.87 * x + 2.7 * t) + 2.1));

const W_FACE = '#1b5263';
const W_SKY = '#8eafb9';
const W_CREST = '#b9d2d7';
const W_FAR = '#a7c0c7';

// the sea from the camera: strips of water from the far ones to the near ones, each from its crest line down; the
// things on the water are slipped in between by their distance (so the near swell hides what is behind it)
type Obj = {z: number; el: React.ReactNode};
const Sea: React.FC<{cam: Cam3; t: number; objs: Obj[]}> = ({cam, t, objs}) => {
	const yaw = cam.yaw ?? 0;
	const pitch = cam.pitch ?? 0;
	const fl = cam.fl;
	const yH = 540 - fl * Math.tan(pitch);
	const cosP = Math.cos(pitch);
	const sinP = Math.sin(pitch);
	const sorted = [...objs].sort((a, b) => b.z - a.z);
	const items: React.ReactNode[] = [];
	// the far sea right under the horizon (finer than the strips can go)
	if (yH > -60 && yH < 1100) items.push(<rect key="far" x={-100} y={yH - 1} width={2120} height={90} fill={W_FAR} />);
	let oi = 0;
	const NC = 18;
	let i = 0;
	for (let y = Math.max(yH + 0.8, -40); y < 1330; y += 5, i++) {
		const dy = -(y - 540) / fl;
		const yy = dy * cosP - sinP;
		const zz = dy * sinP + cosP;
		if (yy >= -1e-6) continue;
		const zs = ((CH * zz) / -yy) * Math.cos(yaw);
		if (zs > 30000) continue;
		while (oi < sorted.length && sorted[oi].z > zs) {
			items.push(<g key={`o${oi}`}>{sorted[oi].el}</g>);
			oi++;
		}
		let d = '';
		for (let j = 0; j <= NC; j++) {
			const sx = -80 + (2080 * j) / NC;
			const x = CAM_P[0] + zs * Math.tan(yaw + Math.atan((sx - 960) / fl));
			const q = project(cam, [x, sea(x, zs, t), zs]);
			if (!q) continue;
			d += `${d ? 'L' : 'M'} ${q[0].toFixed(1)},${q[1].toFixed(1)} `;
		}
		if (!d) continue;
		// the colour: the faces of the swell (turned to us) are deep, the grazing water mirrors the sky
		const xc = zs * Math.tan(yaw);
		const sl = (big(xc, zs + 0.4, t) - big(xc, zs - 0.4, t)) / 0.8;
		const g = Math.atan(CH / zs) + Math.atan(sl);
		const R = Math.pow(c01(1 - g / 0.15), 1.5);
		let col = tint(W_FACE, W_SKY, 0.12 + 0.8 * R);
		col = tint(col, W_CREST, Math.pow((Math.cos(K1 * (zs + 0.05 * xc + C1 * t)) + 1) / 2, 6) * 0.4);
		const ub = Math.abs((zs - (MZ - C1 * (t - T_BM))) / 11);
		if (ub < 0.32) col = tint(col, '#e8f1f0', (1 - ub / 0.32) * 0.8);
		col = tint(col, W_FAR, c01((zs - 350) / 1600));
		items.push(<path key={`s${i}`} d={`${d}L 2010,1500 L -90,1500 Z`} fill={col} stroke={W_CREST} strokeOpacity={0.14} strokeWidth={1.1} />);
	}
	while (oi < sorted.length) {
		items.push(<g key={`o${oi}`}>{sorted[oi].el}</g>);
		oi++;
	}
	return <g>{items}</g>;
};

// the sky, the clouds and the far headland (only when the horizon is in the frame)
const HEADLAND: [number, number][] = [
	[-0.56, 0],
	[-0.5, 0.005],
	[-0.43, 0.0105],
	[-0.35, 0.0128],
	[-0.28, 0.0098],
	[-0.22, 0.0068],
	[-0.17, 0.0036],
	[-0.13, 0.0012],
	[-0.115, 0],
];
const CLOUDS: [number, number, number][] = [
	[-0.32, 0.07, 1.2],
	[-0.12, 0.11, 0.8],
	[0.08, 0.06, 1.4],
	[0.27, 0.095, 1],
	[0.42, 0.05, 1.3],
];
const Sky: React.FC<{cam: Cam3}> = ({cam}) => {
	const fl = cam.fl;
	const yH = 540 - fl * Math.tan(cam.pitch ?? 0);
	if (yH < -30) return null;
	const sx = (a: number) => 960 + fl * Math.tan(a - (cam.yaw ?? 0));
	const sy = (e: number) => yH - fl * Math.tan(e);
	const land = HEADLAND.map(([a, e]) => `${sx(a).toFixed(1)},${sy(e).toFixed(1)}`).join(' L ');
	return (
		<g>
			<defs>
				<linearGradient id="c8sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7ea7c9" />
					<stop offset="1" stopColor="#d8e5ea" />
				</linearGradient>
			</defs>
			<rect x={-100} y={-2000} width={2120} height={2000 + yH - 700} fill="#7ea7c9" />
			<rect x={-100} y={yH - 701} width={2120} height={704} fill="url(#c8sky)" />
			{CLOUDS.map(([a, e, s], i) => {
				const r = fl * 0.02 * s;
				return (
					<g key={i} opacity={0.75} fill="#f6f9fa">
						<ellipse cx={sx(a)} cy={sy(e)} rx={r * 1.6} ry={r * 0.32} />
						<ellipse cx={sx(a) - r * 0.5} cy={sy(e) - r * 0.18} rx={r * 0.7} ry={r * 0.3} />
						<ellipse cx={sx(a) + r * 0.45} cy={sy(e) - r * 0.26} rx={r * 0.8} ry={r * 0.36} />
					</g>
				);
			})}
			<path d={`M ${land} Z`} fill="#8aa0a3" />
			<path d={`M ${sx(-0.45)},${sy(0)} L ${sx(-0.4)},${sy(0.0045)} L ${sx(-0.3)},${sy(0.006)} L ${sx(-0.22)},${sy(0.0032)} L ${sx(-0.16)},${sy(0)} Z`} fill="#7b9396" />
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the people -----
const SKIN = '#d6a079';
const SUIT = '#1a1c21';
type Rider = {jersey: string; hair: string};
const MICK: Rider = {jersey: '#f2c230', hair: '#c8a265'};
const JUL: Rider = {jersey: '#e64a3c', hair: '#3a2a1c'};
const BOARD_C = '#f1ede3';
const BOARD_E = '#bdb6a6';
// a board seen almost edge-on (cm, the waterline at 0): the deck a sliver, the nose (right) turned up
const BOARD = 'M -96,1 C -80,-6 -30,-8 20,-8 C 60,-8 86,-10 98,-15 C 92,-6 70,3 20,4 C -30,4 -80,4 -96,1 Z';
const Board: React.FC<{under?: boolean}> = ({under = false}) => (
	<g>
		<path d={BOARD} fill={under ? '#e6e1d4' : BOARD_C} stroke={BOARD_E} strokeWidth={1.4} />
		{under && (
			<g fill="#2a2d33">
				<path d="M -84,-5 L -78,-17 L -72,-6 Z" />
				<path d="M -70,-6 L -64,-15 L -60,-7 Z" />
			</g>
		)}
	</g>
);

// sitting on the board, facing us (cm, the waterline at 0); fall: 0…1 — knocked off to our left
const SitSurfer: React.FC<{r: Rider; t: number; look?: number; fall?: number; board?: boolean}> = ({r, t, look = 0, fall = 0, board = true}) => {
	const bob = Math.sin(t * 1.9) * 1.2;
	return (
		<g>
			{board && <Board />}
			<g transform={`translate(${-30 * fall},${bob * 0.3 + 50 * fall * fall}) rotate(${-80 * fall},0,-10)`}>
				<path d="M -17,-5 Q -18,-17 -6,-17 L 6,-17 Q 18,-17 17,-5 Z" fill={SUIT} />
				<path d="M -17,-12 L -20,-57 Q 0,-66 20,-57 L 17,-12 Z" fill={SUIT} />
				<path d="M -15,-16 L -18,-55 Q 0,-62 18,-55 L 15,-16 Z" fill={r.jersey} />
				<path d="M -9,-59 Q 0,-52 9,-59" fill="none" stroke={SUIT} strokeWidth={5} />
				<path d={`M -19,-54 L -25,-30 L ${-14 - 20 * fall},${-13 - 40 * fall}`} fill="none" stroke={SUIT} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
				<path d={`M 19,-54 L 25,-30 L ${14 + 16 * fall},${-13 - 46 * fall}`} fill="none" stroke={SUIT} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
				<circle cx={-14 - 20 * fall} cy={-13 - 40 * fall} r={4.2} fill={SKIN} />
				<circle cx={14 + 16 * fall} cy={-13 - 46 * fall} r={4.2} fill={SKIN} />
				<rect x={-5} y={-68} width={10} height={8} fill={SKIN} />
				<g transform={`translate(${look * 2.5},0)`}>
					<circle cx={0} cy={-77} r={11} fill={SKIN} />
					<path d="M -11.5,-78 C -12,-93 12,-93 11.5,-78 C 8,-85 -6,-87 -11.5,-78 Z" fill={r.hair} />
					<circle cx={-4 + look * 3} cy={-77} r={1.5} fill="#2a1a12" />
					<circle cx={4 + look * 3} cy={-77} r={1.5} fill="#2a1a12" />
				</g>
			</g>
		</g>
	);
};

// in the water up to the shoulders, facing us; punch: 0 — the arm at rest, 0.55 — up, 1 — down on the shark's back
// (to our right); stroke — swimming; flail — thrashing
const Swimmer: React.FC<{r: Rider; t: number; punch?: number; stroke?: boolean; flail?: number}> = ({r, t, punch = -1, stroke = false, flail = 0}) => {
	const bob = Math.sin(t * 2.6) * 2;
	const ph = t * 5.5;
	const lH: [number, number] = stroke ? [-30 - 10 * Math.cos(ph), -6 - 24 * Math.max(0, Math.sin(ph))] : [-36 + 6 * Math.sin(t * 8) * flail, -24 - 18 * Math.sin(t * 7) * flail];
	let rH: [number, number] = stroke ? [30 + 10 * Math.cos(ph + Math.PI), -6 - 24 * Math.max(0, Math.sin(ph + Math.PI))] : [34 + 4 * Math.sin(t * 6 + 1) * flail, -18 - 10 * Math.sin(t * 9) * flail];
	if (punch >= 0) {
		const a = sstep(c01(punch / 0.55));
		const b = sstep(c01((punch - 0.55) / 0.45));
		rH = [lerp(lerp(34, 22, a), 58, b), lerp(lerp(-18, -68, a), -4, b)];
	}
	const arm = (sx: number, h: [number, number]) => {
		const e: [number, number] = [(sx * 18 + h[0]) / 2 + sx * 9, (-6 + h[1]) / 2 + 3];
		return `M ${sx * 18},-6 L ${e[0].toFixed(1)},${e[1].toFixed(1)} L ${h[0].toFixed(1)},${h[1].toFixed(1)}`;
	};
	return (
		<g transform={`translate(0,${bob.toFixed(2)})`}>
			<path d={arm(-1, lH)} fill="none" stroke={SUIT} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
			<path d={arm(1, rH)} fill="none" stroke={SUIT} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
			<circle cx={lH[0]} cy={lH[1]} r={4.5} fill={SKIN} />
			<circle cx={rH[0]} cy={rH[1]} r={punch >= 0 ? 6 : 4.5} fill={SKIN} />
			<path d="M -21,10 L -21,-3 Q -20,-12 0,-13 Q 20,-12 21,-3 L 21,10 Z" fill={r.jersey} />
			<rect x={-5} y={-20} width={10} height={9} fill={SKIN} />
			<circle cx={0} cy={-28} r={10.5} fill={SKIN} />
			<path d="M -11,-29 C -11.5,-43 11.5,-43 11,-29 C 7,-36 -6,-38 -11,-29 Z" fill={tint(r.hair, '#000000', 0.3)} />
			<circle cx={-4} cy={-28} r={1.5} fill="#2a1a12" />
			<circle cx={4} cy={-28} r={1.5} fill="#2a1a12" />
		</g>
	);
};

// lying on the board, paddling to the right (seen from the side)
const Paddler: React.FC<{r: Rider; t: number}> = ({r, t}) => {
	const ph = t * 6.4;
	const hand = (o: number): [number, number] => [34 + 36 * Math.cos(ph + o), -14 + 30 * Math.sin(ph + o)];
	const a = hand(0);
	const b = hand(Math.PI);
	return (
		<g>
			<path d="M -96,2 C -80,-5 40,-6 80,-5 C 92,-5 98,-8 102,-12 C 96,-2 80,3 40,4 L -96,4 Z" fill={BOARD_C} stroke={BOARD_E} strokeWidth={1.4} />
			<path d={`M ${a[0].toFixed(1)},${a[1].toFixed(1)} L 34,-16`} stroke={SUIT} strokeWidth={8} strokeLinecap="round" />
			<path d="M -22,-9 L -86,-12" stroke={SUIT} strokeWidth={10} strokeLinecap="round" />
			<path d="M -24,-10 Q 8,-20 40,-19" stroke={r.jersey} strokeWidth={18} strokeLinecap="round" fill="none" />
			<circle cx={54} cy={-27} r={10} fill={SKIN} />
			<path d="M 44,-29 C 44,-42 64,-42 64,-29 C 58,-35 50,-36 44,-29 Z" fill={tint(r.hair, '#000000', 0.25)} />
			<path d={`M ${b[0].toFixed(1)},${b[1].toFixed(1)} L 34,-16`} stroke={SUIT} strokeWidth={8} strokeLinecap="round" />
		</g>
	);
};

// lying on the rescue sled (seen from the side, head to the right)
const OnSled: React.FC<{r: Rider}> = ({r}) => (
	<g>
		<path d="M -40,-8 L -90,-10" stroke={SUIT} strokeWidth={10} strokeLinecap="round" />
		<path d="M -42,-10 Q -6,-20 26,-18" stroke={r.jersey} strokeWidth={17} strokeLinecap="round" fill="none" />
		<circle cx={40} cy={-24} r={10} fill={SKIN} />
		<path d="M 30,-26 C 30,-39 50,-39 50,-26 C 44,-32 36,-33 30,-26 Z" fill={tint(r.hair, '#000000', 0.25)} />
	</g>
);

// ------------------------------------------------------------------------------------------ the shark -----
const SHARK = '#3b454c';
const SHARK_L = '#5a666d';
const Fin: React.FC<{h?: number}> = ({h = 1}) => <path d={`M -26,4 C -21,${-22 * h} -9,${-44 * h} 12,${-54 * h} C 6,${-35 * h} 8,${-15 * h} 24,4 Z`} fill={SHARK} stroke={SHARK_L} strokeWidth={1.5} />;
// its back out of the water: the hump with the fin, the tail at the end (tail — the beat, −1…1)
const SharkBack: React.FC<{up: number; tail: number}> = ({up, tail}) => (
	<g>
		<path d={`M -150,8 C -110,${8 - 30 * up} 70,${8 - 36 * up} 150,8 Z`} fill={SHARK} stroke={SHARK_L} strokeWidth={1.5} />
		<g transform={`translate(-20,${(8 - 31 * up).toFixed(1)})`}>
			<Fin h={0.95} />
		</g>
		<g transform={`translate(160,6) rotate(${(tail * 32).toFixed(1)})`}>
			<path d="M 0,0 C 6,-20 14,-46 28,-70 C 22,-40 26,-18 36,-4 C 30,0 26,8 30,22 C 18,10 8,4 0,0 Z" fill={SHARK} stroke={SHARK_L} strokeWidth={1.2} />
		</g>
	</g>
);
// white water thrown up; k — 0…1 over its life
const Splash: React.FC<{k: number; seed?: number}> = ({k, seed = 0}) => {
	if (k <= 0 || k >= 1) return null;
	const o = 1 - sstep(c01((k - 0.4) / 0.6));
	const H = 170 * Math.sin(Math.PI * Math.min(1, k * 1.3));
	return (
		<g opacity={o.toFixed(3)}>
			<path d={`M -90,6 C -70,${-H * 0.5} -40,${-H} -6,${-H * 0.92} C 26,${-H * 1.04} 60,${-H * 0.55} 92,6 Z`} fill="#f2f7f7" />
			<circle cx={-30} cy={-H * 0.8} r={22 + 20 * k} fill="#ffffff" />
			<circle cx={18} cy={-H * 0.9} r={26 + 18 * k} fill="#ffffff" />
			{Array.from({length: 24}, (_, i) => {
				const a = -Math.PI * (0.1 + 0.8 * rnd(seed + i * 3.1));
				const v = 80 + 170 * rnd(seed + i * 7.7);
				const x = Math.cos(a) * v * k * 1.5;
				const y = Math.sin(a) * v * k * 1.7 + 300 * k * k;
				return y < 4 ? <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(3 + 8 * rnd(seed + i * 1.3)).toFixed(1)} fill="#ffffff" /> : null;
			})}
		</g>
	);
};
const Foam: React.FC<{o: number; t: number}> = ({o, t}) =>
	o <= 0 ? null : (
		<g opacity={o.toFixed(3)} fill="#dcebea">
			{Array.from({length: 14}, (_, i) => (
				<ellipse key={i} cx={(rnd(i * 5.3) - 0.5) * 340 + 10 * Math.sin(t * 0.7 + i)} cy={2 + 6 * rnd(i * 2.9)} rx={14 + 34 * rnd(i * 7.1)} ry={2.5 + 3.5 * rnd(i * 3.7)} />
			))}
		</g>
	);

// ---------------------------------------------------------------------------------- the boat and the jet ski -----
// side views facing right (cm, the waterline at 0); v — the speed (the spray)
const JetSki: React.FC<{v: number; sled?: React.ReactNode}> = ({v, sled}) => (
	<g>
		<g transform="translate(-330,0)">
			<path d="M -100,3 C -96,-8 90,-10 104,-7 C 100,3 -80,6 -100,3 Z" fill="#f2a516" stroke="#b9770a" strokeWidth={2} />
			{sled}
		</g>
		<path d="M -150,-14 L -228,-6" stroke="#2a2a2a" strokeWidth={2.5} />
		<path d="M -150,5 L 120,5 C 160,1 176,-15 170,-30 L 110,-36 L 30,-50 L -110,-50 L -150,-34 Z" fill="#f3f3ef" stroke="#a8acae" strokeWidth={2} />
		<path d="M -146,-19 L 150,-19 L 160,-27 L -148,-29 Z" fill={RED} />
		<path d="M -104,-52 L 20,-52 L 30,-62 L -88,-64 Z" fill="#22262b" />
		<path d="M 60,-52 L 72,-84 L 92,-86" stroke="#22262b" strokeWidth={6} fill="none" strokeLinecap="round" />
		{/* the lifeguard */}
		<path d="M -40,-62 L 6,-60 L 22,-24" stroke={SUIT} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		<path d="M -46,-60 L -30,-128 L 2,-126 L 8,-62 Z" fill="#e4342c" />
		<path d="M -20,-118 L 30,-100 L 84,-86" stroke={SUIT} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		<circle cx={-14} cy={-146} r={14} fill={SKIN} />
		<path d="M -29,-148 C -29,-166 1,-166 1,-148 Z" fill="#f4f4f0" />
		{v > 0.4 && (
			<g fill="#ffffff" opacity={c01(v / 4)}>
				<path d="M 150,2 C 180,-30 220,-36 262,-14 C 230,-12 196,-8 170,6 Z" />
				<path d="M -150,2 C -190,-18 -250,-20 -300,-4 C -260,4 -200,8 -150,6 Z" />
			</g>
		)}
	</g>
);
const Boat: React.FC<{v: number; julian: boolean}> = ({v, julian}) => (
	<g>
		<path d="M -300,-24 L -270,-24 L -266,-104 L -306,-100 Z" fill="#1f2328" />
		<path d="M -280,4 L 230,4 C 284,-2 300,-34 276,-60 L -270,-60 C -296,-58 -300,-6 -280,4 Z" fill="#4a535b" stroke="#2f363c" strokeWidth={2} />
		<path d="M -276,-36 L 260,-36" stroke="#5f6a73" strokeWidth={4} />
		<path d="M -40,-60 L 40,-60 L 46,-124 L -30,-124 Z" fill="#eceeea" />
		<path d="M -24,-124 L 36,-124 L 30,-150 L -16,-150 Z" fill="#7d97a6" opacity={0.85} />
		{[
			[-170, '#e4342c'],
			[60, '#e4342c'],
		].map(([x, c], i) => (
			<g key={i} transform={`translate(${x},-60)`}>
				<path d="M -14,0 L -12,-70 L 14,-70 L 16,0 Z" fill={c as string} />
				<circle cx={0} cy={-86} r={13} fill={SKIN} />
				<path d="M -13,-88 C -13,-104 13,-104 13,-88 Z" fill="#2a2420" />
			</g>
		))}
		{julian && (
			<g transform="translate(150,-60)">
				<path d="M -16,0 L -14,-52 L 14,-52 L 16,0 Z" fill={JUL.jersey} />
				<circle cx={0} cy={-66} r={12} fill={SKIN} />
				<path d="M -12,-68 C -12,-82 12,-82 12,-68 Z" fill={JUL.hair} />
			</g>
		)}
		{v > 0.4 && (
			<g fill="#ffffff" opacity={c01(v / 4)}>
				<path d="M 270,2 C 300,-36 350,-40 400,-12 C 360,-10 320,-4 290,8 Z" />
				<path d="M -280,2 C -330,-16 -420,-18 -480,-2 C -420,6 -340,10 -280,6 Z" />
			</g>
		)}
	</g>
);

// ---------------------------------------------------------------------------------- where everything is -----
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const zl = (a: number, b: number, k: number) => a * Math.pow(b / a, k); // a zoom (even in the log)
// Мик in the water after the hit; in shot 42 he swims to Джулиан, who paddles to him — till they meet
const T_MEET = Math.max(T42_0, (MX - 2.15 + 0.32 * T42_0 - JX0 + 1.15 * T_J0) / 1.47);
const mickX = (t: number) => (t < T42_0 ? MX - 0.45 : MX - 0.45 - 0.32 * (Math.min(t, T_MEET) - T42_0));
const julX = (t: number) => (t < T_J0 ? JX0 : Math.min(JX0 + 1.15 * (t - T_J0), mickX(T_MEET) - 1.7));
const BOAT_Z = JZ + 2.5;
const JET_Z = MZ + 3;
const boatX = (t: number) => {
	const stop = julX(T_BOAT) - 2.4;
	if (t < T_BOAT) return stop - 30 * Math.pow(c01((T_BOAT - t) / 5.5), 1.5);
	return stop + (t > T_GO ? 1.6 * (t - T_GO) * (t - T_GO) : 0);
};
const jetX = (t: number) => {
	const stop = mickX(T_JET) + 3.3 - 0.25; // the sled (3.3 m behind it) right by him
	if (t < T_JET) return stop - 34 * Math.pow(c01((T_JET - t) / 5.5), 1.5);
	return stop + (t > T_GO ? 2.4 * (t - T_GO) * (t - T_GO) : 0);
};
const boardX = (t: number) => MX + 2.0 + 0.08 * (t - T_HIT - 0.6) + 0.5 * Math.max(0, t - T_CUT);
const speedOf = (fn: (t: number) => number, t: number) => Math.abs(fn(t + 0.05) - fn(t - 0.05)) * 10;

// the whole scene: t — seconds of the story; shot — which part of it
const SurfScene: React.FC<{cam: Cam3; t: number}> = ({cam, t}) => {
	const objs: Obj[] = [];
	const put = (x: number, z: number, el: React.ReactNode, dy = 0, rot = 0, dz = 0) => {
		const q = project(cam, [x, big(x, z, t) + dy, z]);
		if (!q) return;
		const s = cam.fl / q[2] / 100;
		objs.push({z: z + dz, el: <g transform={`translate(${q[0].toFixed(1)},${q[1].toFixed(1)}) scale(${s.toFixed(4)}) rotate(${rot.toFixed(2)})`}>{el}</g>});
	};
	const roll = (x: number, z: number, k: number) => k * Math.sin(t * 1.3 + x);
	// Мик
	if (t < T_HIT) put(MX, MZ, <SitSurfer r={MICK} t={t} />, 0, roll(MX, MZ, 2));
	else if (t < T_HIT + 0.5) put(MX - 0.1, MZ, <SitSurfer r={MICK} t={t} fall={c01((t - T_HIT) / 0.5)} board={false} />);
	else if (t < T_JET + 0.3) {
		const punch = t >= T_PUNCH0 && t < T_PUNCH + 0.2 ? c01((t - T_PUNCH0) / (T_PUNCH - T_PUNCH0)) : -1;
		put(mickX(t), MZ, <Swimmer r={MICK} t={t} punch={punch} stroke={t > T42_0 + 0.5} flail={t < T_CUT + 1.5 ? 1 : 0.3} />);
	} else if (t < T_JET + 1.2) {
		const k = sstep((t - T_JET - 0.3) / 0.9);
		put(lerp(mickX(T_JET), jetX(t) - 3.3, k), lerp(MZ, JET_Z - 0.05, k), <Swimmer r={MICK} t={t} />, 0.1 * k);
	}
	// his board: on it → thrown up and over → floating upside down, on its leash till the shark bites through it
	if (t >= T_HIT) {
		const k = c01((t - T_HIT) / 0.6);
		if (k < 1) put(MX + 0.3 + 1.7 * k, MZ - 0.2, <Board under={k > 0.5} />, 0.9 * Math.sin(Math.PI * k), -170 * sstep(k) + 30 * Math.sin(Math.PI * k));
		else put(boardX(t), MZ - 0.3, <Board under />, 0, 2 * Math.sin(t * 1.7));
	}
	// the shark: the fin comes up behind him and closes in; the hit; the thrashing; it dives after the leash
	if (t >= T_FIN && t < T_HIT) {
		const k = (t - T_FIN) / (T_HIT - T_FIN);
		const h = sstep(c01((t - T_FIN) / 0.5));
		put(lerp(MX + 3.4, MX + 0.6, k * k), lerp(MZ + 4.5, MZ + 1.0, k * k), <Fin h={h} />, -0.02);
	} else if (t >= T_HIT && t < T_CUT + 0.6) {
		const up = t < T_HIT + 0.5 ? lerp(1.4, 0.8, (t - T_HIT) / 0.5) : 0.45 + 0.4 * Math.abs(Math.sin(t * 4.2));
		put(MX + 0.95 + 0.25 * Math.sin(t * 2.7), MZ + 0.6, <SharkBack up={up} tail={Math.sin(t * 9)} />);
	} else if (t >= T_CUT + 0.6 && t < T_CUT + 1.6) {
		const k = (t - T_CUT - 0.6) / 1.0;
		put(MX + 1.2 + 2.2 * k, MZ + 0.8 + 2 * k, <Fin h={1 - k} />, -0.02);
	}
	// the white water
	if (t >= T_HIT) {
		put(MX + 0.4, MZ - 0.05, <Foam o={0.55 * (1 - c01((t - T_HIT - 4) / 10))} t={t} />, 0, 0, -0.45);
		put(MX + 0.35, MZ + 0.35, <Splash k={(t - T_HIT) / 0.9} seed={3} />, 0, 0, -0.6);
		put(MX - 0.55, MZ - 0.05, <Splash k={(t - T_HIT - 0.38) / 0.7} seed={11} />, 0, 0, -0.1);
		for (let n = 0; n < 7; n++) {
			const s0 = T_HIT + 0.8 + 0.42 * n;
			if (s0 < T_CUT + 0.5 && t >= s0 && t < s0 + 0.6)
				put(
					MX + 2.4 + 0.3 * Math.sin(n),
					MZ + 0.6,
					<g transform="scale(0.55)">
						<Splash k={(t - s0) / 0.6} seed={20 + n} />
					</g>,
					0,
					0,
					-0.2,
				);
		}
		if (t >= T_PUNCH && t < T_PUNCH + 0.5)
			put(
				MX + 0.15,
				MZ + 0.1,
				<g transform="scale(0.4)">
					<Splash k={(t - T_PUNCH) / 0.5} seed={41} />
				</g>,
				0,
				0,
				-0.3,
			);
	}
	// Джулиан: waiting on his board → paddling to Мик → next to him → into the boat
	const jx = julX(t);
	if (t < T_J0) put(JX0, JZ, <SitSurfer r={JUL} t={t + 1.3} look={-0.3} />, 0, roll(JX0, JZ, 2));
	else if (t < T_BOAT + 0.4) put(jx, JZ, <Paddler r={JUL} t={jx < julX(t + 0.1) ? t : 0} />);
	else if (t < T_BOAT + 1.2) put(lerp(jx, boatX(t) + 1.5, sstep((t - T_BOAT - 0.4) / 0.8)), lerp(JZ, BOAT_Z - 0.1, sstep((t - T_BOAT - 0.4) / 0.8)), <Swimmer r={JUL} t={t} />);
	// the rescue
	if (t > T42_0 - 1) {
		put(boatX(t), BOAT_Z, <Boat v={speedOf(boatX, t)} julian={t >= T_BOAT + 1.2} />, 0, 0.6 * Math.sin(t * 1.4));
		put(jetX(t), JET_Z, <JetSki v={speedOf(jetX, t)} sled={t >= T_JET + 1.2 ? <OnSled r={MICK} /> : undefined} />, 0, 0.8 * Math.sin(t * 1.6 + 1));
	}
	return (
		<g>
			<Sky cam={cam} />
			<Sea cam={cam} t={t} objs={objs} />
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the camera -----
const tvCam = (aim: V3, fl: number, t: number, shake = 0): Cam3 => {
	const dx = aim[0] - CAM_P[0];
	const dy = aim[1] - CAM_P[1];
	const dz = aim[2] - CAM_P[2];
	const a = (2.4 + 16 * shake) / fl; // the operator's hands: a few pixels whatever the zoom
	const yaw = Math.atan2(dx, dz) + a * (0.8 * Math.sin(t * 1.3) + 0.45 * Math.sin(t * 3.1 + 1) + shake * Math.sin(t * 21));
	const pitch = -Math.atan2(dy, Math.hypot(dx, dz)) + a * (0.7 * Math.sin(t * 1.7 + 2) + shake * Math.sin(t * 17 + 1));
	return {pos: CAM_P, yaw, pitch, fl};
};
const LINEUP: V3 = [(MX + JX0) / 2, 0.45, (MZ + JZ) / 2];
// 39: the whole bay → in on the two of them → in on Мик
const cam39 = (f: number) => {
	const t = f / 30;
	const a = w(39, 'трёхкратный');
	const b = w(39, 'мик');
	const k1 = sstep(span(f, a - 4, a + 30));
	const k2 = sstep(span(f, b - 4, b + 22));
	const aim = lerpV(lerpV([LINEUP[0] + 2, 1.6, LINEUP[2]], LINEUP, k1), [MX, 0.55 + 0.5 * big(MX, MZ, t), MZ], k2);
	const fl = zl(zl(zl(2300, 2900, span(f, 0, a)), 8000, k1), 19500, k2) * (1 + 0.07 * span(f, b + 22, L(39)));
	return tvCam(aim, fl, t);
};
// 40: on Мик, room on the right for what comes up behind him; the operator jolts at the hit
const cam40 = (f: number) => {
	const t = at40(f);
	const hit = sstep(span(f, fHit, fHit + 10));
	const aim: V3 = [lerp(MX + 0.8, MX + 0.45, hit), lerp(0.55, 0.3, hit) + 0.5 * big(MX, MZ, t), MZ];
	const fl = zl(zl(18000, 20500, sstep(span(f, 0, fHit))), 15500, hit);
	return tvCam(aim, fl, t, span(f, fHit, fHit + 3) * (1 - span(f, fHit + 40, fHit + 110)));
};
// 41: the replay, close; out wide once the leash has gone (the set wave)
const cam41 = (f: number) => {
	const t = at41(f);
	const out = sstep(span(f, fFast41 - 10, fFast41 + 40));
	const aim: V3 = [lerp(MX + 0.6, MX - 2.6, out), lerp(0.3, 0.6, out) + lerp(0.6, 0.25, out) * big(MX, MZ, t), MZ];
	return tvCam(aim, zl(21000, 9500, out), t, 0.3 * (1 - out));
};
// 42: the two of them; then after the jet ski
const cam42 = (f: number) => {
	const t = T42_0 + f / 30;
	const go = sstep(span(t, T_GO - 0.4, T_GO + 2.2));
	const aim: V3 = [lerp((mickX(t) + julX(t)) / 2 + 0.6, jetX(t) - 1.2, go), 0.55, 120];
	return tvCam(aim, lerp(15500, 14500, go), t);
};

export const JBAY_INFO: FootageInfo = {kind: 'tv', n: 8, place: 'ЮАР'};

// ------------------------------------------------------------------------------------- marks and panels -----
const P2 = (cam: Cam3, p: V3): [number, number] => {
	const q = project(cam, p);
	return q ? [q[0], q[1]] : [960, 540];
};
const ringAt = (cam: Cam3, p: V3, rx: number, ry: number, minPx = 0) => {
	const q = project(cam, p);
	if (!q) return '';
	const k = Math.max(cam.fl / q[2], minPx / Math.min(rx, ry));
	return ring(q[0], q[1], rx * k, ry * k);
};
// the broadcast's score bug: the final, the two of them, the heat clock
const Score: React.FC<{f: number; at: number; t: number}> = ({f, at, t}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 10));
	const left = Math.max(0, 33 * 60 + 48 - t);
	const rows = [
		{name: 'М. ФЭННИНГ', c: MICK.jersey},
		{name: 'Д. УИЛСОН', c: JUL.jersey},
	];
	return (
		<g transform={`translate(${lerp(1960, 1500, p)},100)`}>
			<rect x={0} y={0} width={380} height={46} fill={INK} opacity={0.94} />
			<text x={18} y={33} fontFamily={HEAVY} fontWeight={900} fontSize={28} fill="#fff">
				ФИНАЛ
			</text>
			<text x={362} y={33} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={28} fill={YEL}>
				{`${fmt2(left / 60)}:${fmt2(left % 60)}`}
			</text>
			{rows.map((r, i) => (
				<g key={i} transform={`translate(0,${46 + i * 48})`}>
					<rect x={0} y={0} width={380} height={48} fill="#ffffff" opacity={0.95} />
					<rect x={0} y={0} width={16} height={48} fill={r.c} />
					<text x={34} y={34} fontFamily={HEAVY} fontWeight={900} fontSize={28} fill={INK}>
						{r.name}
					</text>
					<text x={362} y={34} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={28} fill={INK}>
						0.00
					</text>
				</g>
			))}
		</g>
	);
};
// the broadcast's lower third with his name
const NameBar: React.FC<{f: number; at: number}> = ({f, at}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 9));
	return (
		<g transform={`translate(${lerp(-760, 60, p)},680)`}>
			<rect x={0} y={0} width={620} height={74} fill="#ffffff" opacity={0.96} />
			<rect x={0} y={0} width={18} height={74} fill={MICK.jersey} />
			<text x={40} y={54} fontFamily={HEAVY} fontWeight={900} fontSize={46} fill={INK}>
				МИК ФЭННИНГ
			</text>
			<rect x={0} y={74} width={460} height={46} fill={INK} opacity={0.94} />
			<text x={40} y={107} fontFamily={HEAVY} fontWeight={900} fontSize={28} fill={YEL}>
				3× ЧЕМПИОН МИРА
			</text>
		</g>
	);
};
// «на Мике — ни царапины»: the body scan, nothing found
const ScanCard: React.FC<{f: number; at: number; zero: number; stamp: number; x?: number; y?: number}> = ({f, at, zero, stamp, x = 330, y = 520}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const scan = c01((f - at - 8) / 30);
	const ok = sstep(c01((f - zero) / 10));
	const st = sstep(c01((f - stamp) / 8));
	const body =
		'M 0,-238 m -30,0 a 30,30 0 1 0 60,0 a 30,30 0 1 0 -60,0 M -40,-196 L 40,-196 L 58,-80 L 86,-10 L 70,-2 L 40,-74 L 40,0 L 34,150 L 10,150 L 4,20 L -4,20 L -10,150 L -34,150 L -40,0 L -40,-74 L -70,-2 L -86,-10 L -58,-80 Z';
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-210} y={-330} width={420} height={600} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
			<rect x={-210} y={-330} width={420} height={70} rx={24} fill={INK} />
			<rect x={-210} y={-284} width={420} height={24} fill={INK} />
			<text x={0} y={-280} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={38} fill="#fff">
				МИК ФЭННИНГ
			</text>
			<g transform="translate(0,20) scale(0.92)">
				<path d={body} fill="#eef2f4" stroke="#9aa4ad" strokeWidth={6} strokeLinejoin="round" />
				{scan > 0 && scan < 1 && <line x1={-110} y1={-270 + scan * 430} x2={110} y2={-270 + scan * 430} stroke={GREEN} strokeWidth={7} opacity={0.9} />}
			</g>
			<g opacity={ok}>
				<text x={-30} y={232} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={42} fill={INK}>
					РАН: 0
				</text>
				<path d="M 96,206 l 18,20 l 34,-40" stroke={GREEN} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</g>
			{st > 0 && (
				<g transform={`translate(10,90) rotate(-12) scale(${lerp(1.6, 1, st)})`} opacity={st}>
					<rect x={-196} y={-44} width={392} height={88} rx={12} fill="none" stroke={RED} strokeWidth={8} />
					<text x={0} y={15} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={RED}>
						НИ ЦАРАПИНЫ
					</text>
				</g>
			)}
		</g>
	);
};
// the «ПРЯМОЙ ЭФИР» bug of the broadcast flashes (rings off it)
const LivePulse: React.FC<{f: number; at: number}> = ({f, at}) => {
	const k = (f - at) / 18;
	if (k < 0 || k > 1) return null;
	return <rect x={40 - 30 * k} y={110 - 14 * k} width={290 + 60 * k} height={54 + 28 * k} rx={8 + 6 * k} fill="none" stroke={RED} strokeWidth={6 * (1 - k)} opacity={1 - k} />;
};

// ------------------------------------------------------------------------------------------------ shots -----
const SHOCK: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]};
const WOW: YouFace = {eyes: 'wide', mouth: 'smile', brows: 'raised', look: [-0.3, -0.1]};
const HAPPY: YouFace = {eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.1]};
const Shot: React.FC<{id: string; t: number; cam: Cam3; over?: React.ReactNode; children?: React.ReactNode}> = ({id, t, cam, over, children}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<Footage id={id} info={JBAY_INFO} t={t} over={over}>
				<SurfScene cam={cam} t={t} />
			</Footage>
			<Score f={99} at={0} t={t} />
			{children}
		</svg>
	</AbsoluteFill>
);

export const S39: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const cam = cam39(f);
	const a = w(39, 'чемпион');
	const b = w(39, 'мик');
	const me = P2(cam, [MX, big(MX, MZ, t) + 0.5, MZ]);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: '#000'}}>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<Footage
						id="g39"
						info={JBAY_INFO}
						t={t}
						over={<Marker paths={[ringAt(cam, [MX, big(MX, MZ, t) + 0.45, MZ - 0.2], 0.95, 0.75, 30)]} p={sstep(c01((f - a) / 10))} color={YEL} w={7} o={1 - span(f, b + 30, b + 40)} />}
					>
						<SurfScene cam={cam} t={t} />
					</Footage>
					<Score f={f} at={w(39, 'финал') - 4} t={t} />
					<LivePulse f={f} at={w(39, 'прямой') - 2} />
					<LivePulse f={f} at={w(39, 'прямой') + 14} />
					<Tag f={f} at={a - 2} x={Math.min(1500, me[0] + 260)} y={Math.max(200, Math.min(620, me[1] - 90))} text="3× ЧЕМПИОН МИРА" size={44} rot={-3} to={b + 6} />
					<NameBar f={f} at={b - 2} />
				</svg>
			</AbsoluteFill>
			<CaseCard f={f} n={8} place="jbay" name="ДЖЕФФРИС-БЕЙ, ЮАР" date="ИЮЛЬ 2015" cam="tv" pinAt={Math.max(14, w(39, 'южная'))} dateAt={w(39, 'июль')} out={w(39, 'финал') - 10} />
		</AbsoluteFill>
	);
};

export const S40: React.FC = () => {
	const f = useCurrentFrame();
	const t = at40(f);
	const cam = cam40(f);
	const fP = w(40, 'плавник');
	const fA = w(40, 'акула');
	const k = c01((t - T_FIN) / (T_HIT - T_FIN));
	const finP: V3 = [lerp(MX + 3.4, MX + 0.6, k * k), 0, lerp(MZ + 4.5, MZ + 1.0, k * k)];
	finP[1] = big(finP[0], finP[2], t) + 0.25;
	const fin = P2(cam, finP);
	const hit = P2(cam, [MX + 0.5, big(MX, MZ, t) + 1.2, MZ + 0.3]);
	return (
		<Shot
			id="g40"
			t={t}
			cam={cam}
			over={
				<g>
					{f < fHit && <Marker paths={[ringAt(cam, finP, 0.42, 0.38, 34)]} p={sstep(c01((f - fP + 4) / 10))} w={8} />}
					{f >= fHit && <Marker paths={[ringAt(cam, [MX + 0.5, big(MX, MZ, t) + 0.6, MZ + 0.3], 1.6, 1.1, 60)]} p={sstep(c01((f - fA) / 8))} w={8} o={1 - span(f, fA + 50, fA + 60)} />}
				</g>
			}
		>
			{f >= fSl40 && <ReplayBadge f={f} at={fSl40 + 2} label="ЗАМЕДЛЕНО" speed="×0,3" x={960} y={170} />}
			<Tag f={f} at={fP - 2} x={Math.min(1480, fin[0] + 230)} y={Math.max(220, Math.min(800, fin[1] - 110))} text="ПЛАВНИК" size={54} rot={-4} to={fHit - 2} />
			<Tag f={f} at={fA - 2} x={Math.min(1480, hit[0] + 330)} y={Math.max(240, Math.min(780, hit[1] - 160))} text="АКУЛА!" size={66} rot={-5} />
			<GogaPip id="g40g" f={G(40) + f} p={span(f, fP, fP + 10)} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
		</Shot>
	);
};

export const S41: React.FC = () => {
	const f = useCurrentFrame();
	const t = at41(f);
	const cam = cam41(f);
	const yM = big(MX, MZ, t);
	// the fist at the moment it lands, the shark's back where it lands
	const fist = P2(cam, [mickX(t) + 0.58, yM + 0.06, MZ]);
	const fUp = P2(cam, [mickX(t) + 0.22, yM + 0.68, MZ]);
	const [a1, a2] = arrow(
		[
			[fUp[0] + 30, fUp[1] - 40],
			[fist[0] + 70, fist[1] - 60],
			[fist[0] + 20, fist[1] - 10],
		],
		26,
	);
	// the leash: from his ankle (under him) to the tail of his board
	const xb = boardX(t);
	const ank = P2(cam, [mickX(t) + 0.2, yM + 0.02, MZ]);
	const tail = P2(cam, [xb - 0.92, big(xb, MZ - 0.3, t) + 0.03, MZ - 0.3]);
	const fL = w(41, 'акула');
	const cut = f >= fCut;
	const mid: [number, number] = [lerp(ank[0], tail[0], 0.5), lerp(ank[1], tail[1], 0.5) + 10];
	const gap = 26 * sstep(c01((f - fCut) / 8));
	return (
		<Shot
			id="g41"
			t={t}
			cam={cam}
			over={
				<g>
					<Marker paths={[ringAt(cam, [mickX(t), yM + 0.2, MZ], 0.45, 0.45, 40)]} p={sstep(c01((f - w(41, 'отбивается') + 4) / 10))} color={YEL} w={7} o={1 - span(f, fPunch0 - 6, fPunch0)} />
					<Marker paths={[a1, a2]} p={sstep(c01((f - fPunch0) / 14))} w={8} o={1 - span(f, fPunch + 30, fPunch + 40)} />
					{f >= fPunch && <Marker paths={[ring(fist[0], fist[1], 42, 42)]} p={sstep(c01((f - fPunch) / 6))} w={8} o={1 - span(f, fPunch + 30, fPunch + 40)} />}
					{f >= fL - 4 && f < fFast41 + 30 && (
						<g opacity={1 - span(f, fFast41 + 20, fFast41 + 30)}>
							{!cut ? (
								<path
									d={`M ${ank[0]},${ank[1]} Q ${mid[0]},${mid[1] + 10} ${tail[0]},${tail[1]}`}
									stroke={RED}
									strokeWidth={6}
									fill="none"
									strokeLinecap="round"
									strokeDasharray={`${sstep(c01((f - fL + 4) / 10)) * 1200} 1200`}
								/>
							) : (
								<g>
									<path d={`M ${ank[0]},${ank[1]} Q ${lerp(ank[0], mid[0], 0.6)},${mid[1] + 4} ${mid[0] - gap},${mid[1] + gap * 0.4}`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
									<path d={`M ${tail[0]},${tail[1]} Q ${lerp(tail[0], mid[0], 0.6)},${mid[1] + 4} ${mid[0] + gap},${mid[1] + gap * 0.4}`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
									<g transform={`translate(${mid[0]},${mid[1] - 44}) scale(${sstep(c01((f - fCut) / 6))})`}>
										<path d="M -22,-22 L 22,22 M 22,-22 L -22,22" stroke={RED} strokeWidth={9} strokeLinecap="round" />
									</g>
								</g>
							)}
						</g>
					)}
				</g>
			}
		>
			{f < fFast41 && <ReplayBadge f={f} at={-30} label="ЗАМЕДЛЕНО" speed="×0,3" x={960} y={170} />}
			<LivePulse f={f} at={w(41, 'прямом') - 2} />
			<Tag f={f} at={fPunch - 2} x={Math.min(1460, fist[0] + 300)} y={Math.max(220, Math.min(790, fist[1] - 150))} text="КУЛАКОМ ПО СПИНЕ" size={50} rot={-3} to={fL - 6} />
			<Tag f={f} at={w(41, 'шнур') - 2} x={Math.max(420, Math.min(1460, mid[0] - 40))} y={Math.max(240, Math.min(800, mid[1] + 130))} text="ШНУР ПЕРЕКУШЕН" bg={INK} size={46} rot={2} to={fFast41 + 26} />
			<GogaPip id="g41g" f={G(41) + f} p={1} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
		</Shot>
	);
};

export const S42: React.FC = () => {
	const f = useCurrentFrame();
	const t = T42_0 + f / 30;
	const cam = cam42(f);
	const jx = julX(t);
	const jul = P2(cam, [jx, big(jx, JZ, t) + 0.3, JZ]);
	const mk = P2(cam, [mickX(t), big(mickX(t), MZ, t) + 0.2, MZ]);
	const boat = P2(cam, [boatX(t), big(boatX(t), BOAT_Z, t) + 1.9, BOAT_Z]);
	const jet = P2(cam, [jetX(t), big(jetX(t), JET_Z, t) + 1.9, JET_Z]);
	const fJ = w(42, 'джулиан');
	const fTo = w(42, 'гребёт');
	const fNot = w(42, 'от');
	const [g1, g2] = arrow(
		[
			[jul[0] + 60, jul[1] - 30],
			[lerp(jul[0], mk[0], 0.5), Math.min(jul[1], mk[1]) - 70],
			[mk[0] - 50, mk[1] - 34],
		],
		26,
	);
	const [r1, r2] = arrow(
		[
			[jul[0] - 40, jul[1] - 20],
			[jul[0] - 200, jul[1] - 30],
		],
		24,
	);
	const fScar = w(42, 'ни');
	return (
		<Shot
			id="g42"
			t={t}
			cam={cam}
			over={
				<g>
					<Marker paths={[ringAt(cam, [jx + 0.1, big(jx, JZ, t) + 0.2, JZ], 1.2, 0.5, 34)]} p={sstep(c01((f - fJ + 2) / 10))} color={YEL} w={7} o={1 - span(f, fTo + 30, fTo + 40)} />
					<Marker paths={[g1, g2]} p={sstep(c01((f - fTo) / 14))} color={GREEN} w={9} o={1 - span(f, w(42, 'через') - 6, w(42, 'через'))} />
					{f >= fNot - 2 && f < w(42, 'через') && (
						<g opacity={1 - span(f, w(42, 'через') - 6, w(42, 'через'))}>
							<Marker paths={[r1, r2]} p={sstep(c01((f - fNot + 2) / 8))} w={8} />
							<path d={`M ${jul[0] - 150},${jul[1] - 60} l 50,50 M ${jul[0] - 100},${jul[1] - 60} l -50,50`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={sstep(c01((f - fNot - 4) / 6))} />
						</g>
					)}
				</g>
			}
		>
			<Tag f={f} at={fJ - 2} x={Math.max(380, jul[0] - 40)} y={Math.max(220, Math.min(780, jul[1] - 130))} text="ДЖУЛИАН УИЛСОН" bg={INK} size={44} rot={-2} to={fTo + 30} />
			<Tag
				f={f}
				at={w(42, 'нему') - 2}
				x={Math.min(1460, lerp(jul[0], mk[0], 0.5) + 40)}
				y={Math.max(220, Math.min(760, Math.min(jul[1], mk[1]) - 160))}
				text="К НЕМУ!"
				bg={GREEN}
				size={56}
				rot={-4}
				to={w(42, 'через') - 4}
			/>
			<Tag f={f} at={w(42, 'катер') - 2} x={Math.max(380, Math.min(1460, boat[0]))} y={Math.max(310, Math.min(780, boat[1] - 60))} text="КАТЕР" bg={INK} size={44} rot={-3} to={fScar - 8} />
			<Tag f={f} at={w(42, 'гидроцикл') - 2} x={Math.max(380, Math.min(1460, jet[0]))} y={Math.max(310, Math.min(780, jet[1] - 60))} text="ГИДРОЦИКЛ" bg={INK} size={44} rot={3} to={fScar - 8} />
			<ScanCard f={f} at={w(42, 'мике') - 6} zero={fScar} stamp={fScar + 10} />
			<GogaPip id="g42g" f={G(42) + f} p={1} face={f < fScar ? WOW : HAPPY} armL={f < fScar ? G_CHEEK_L : 'down'} armR={f < fScar ? G_CHEEK_R : 'down'} />
		</Shot>
	);
};

export const SHARK_KEYS = {fFin, fHit, fSl40, fPunch0, fPunch, fCut, fFast41, T_FIN, T_HIT, T_CUT, T_BM, T42_0, T_BOAT, T_JET, T_GO};
