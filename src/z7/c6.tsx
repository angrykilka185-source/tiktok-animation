// Видео 6 — Стейтен-Айленд, Нью-Йорк (27 августа 2026): in a thunderstorm a man with an umbrella walks along the
// edge of a road to his car; the lightning strikes the big tree he is about to walk under and jumps to him, and he
// drops onto the asphalt. A few seconds later he gets up by himself and walks across to the neighbours' for help;
// the doctors found not a single burn on him. The doorbell camera of a house films it across its front lawn: a wide
// view, washed-out colours, rain on the lens. The uploader's digital zoom follows him; the strike is slowed down
// (the flicker of the return strokes). Shots 29–31 (the rule is in the classroom, shot 32).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeScene, project, Sedan, shade, tint, type Cam3, type Scene3, type V3} from './r3d';
import {arrow, CaseCard, Footage, type FootageInfo, GogaPip, GREEN, HEAVY, INK, Marker, RED, ReplayBadge, ring, rnd, Tag, YEL} from './kit';
import {G_CHEEK_L, G_CHEEK_R, G_HEAD_L, G_HEAD_R} from './chobiKit';
import type {YouFace} from '../z2/kit';
import {Fig, Lying, lerpPose, STAND, Umbrella, walk, type Look, type Pose} from './fig';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the place -----
// x — along the road (he walks towards +x), z — away from the door, y — up. The camera is by the front door on the
// porch: the lawn, then the road, the houses across it.
const FOG = '#8f989e';
const VIS = 120;
const ENV = {fog: FOG, vis: VIS, sun: [0.15, 0.9, -0.4] as V3, amb: 0.8, edge: 0.7};
const CAM: Cam3 = {pos: [0, 1.85, 0], yaw: 0.06, pitch: 0.1, fl: 760};
const ROAD0 = 6.9; // the near edge of the asphalt
const ROAD1 = 13.3; // the far edge
const MID = (ROAD0 + ROAD1) / 2;
const PATH_Z = 7.5; // he walks on the asphalt, 0.6 m in from its edge
const TREE_X = 2.4;
const TREE_Z = 6.5; // the big oak at the edge of the lawn; its crown hangs over the road
const TREE_H = 9.6;
const X_S = TREE_X - 1.5; // where the lightning gets him: just before the tree
const CAR: V3 = [6.2, 0, ROAD1 - 1.0]; // his car, parked across the road (≈ 7 m — «15–25 feet» — from him)
const HOUSE_X = 4.4;
const HOUSE_Z = 24; // the neighbours' house across the road (its porch light is on)
const fogK = (z: number) => 1 - Math.exp(-Math.max(0, z) / VIS);
const fogC = (c: string, z: number) => tint(c, FOG, fogK(z));

// ------------------------------------------------------------------------------------------ the clocks -----
const T29 = L(29) / 30;
const fS = Math.max(2, w(30, 'вспышка')); // the strike (shot 30)
const T_S = T29 + fS / 30;
const SLOW = 0.15;
const fSl0 = fS + 2;
const fSl1 = Math.max(fSl0 + 40, w(30, 'падает') - 10);
const K30: [number, number][] = [
	[0, T29],
	[fSl0, T_S + 2 / 30],
	[fSl1, T_S + 2 / 30 + ((fSl1 - fSl0) * SLOW) / 30],
];
const at30 = (f: number) => pw(f, K30);
const T_FALL = at30(w(30, 'падает') - 4); // he collapses
const FALL = 0.6;
const T_DOWN = T_FALL + FALL;
const T31_0 = at30(L(30));
const T_UP = Math.max(T_DOWN + 1.5, T31_0 + w(31, 'встаёт') / 30 - 0.5); // he gets up
const UP = 1.3;
const T_GO = Math.max(T_UP + UP + 0.2, T31_0 + w(31, 'идёт') / 30 - 0.1); // and walks across to the neighbours
// the flicker of the strike: the return strokes down the same channel (seconds after T_S)
const STROKES: [number, number][] = [
	[0, 0.035],
	[0.1, 0.125],
	[0.2, 0.222],
	[0.3, 0.325],
	[0.372, 0.405],
];
const boltI = (t: number) => {
	const s = t - T_S;
	if (s < 0) return 0;
	let I = 0;
	for (const [a, b] of STROKES) I = Math.max(I, s <= b ? (s >= a ? 1 : 0) : 0.6 * Math.exp(-(s - b) / 0.012));
	return I;
};
// the white of the frame: the camera is blinded by the first stroke, less by the later ones; then its exposure dips
const flashO = (t: number) => {
	const s = t - T_S;
	if (s < 0) return 0;
	let o = 0;
	STROKES.forEach(([a, b], i) => {
		const top = i === 0 ? 0.93 : 0.42;
		o = Math.max(o, s <= b ? (s >= a ? top : 0) : top * Math.exp(-(s - b) / 0.05));
	});
	return o;
};
const dipO = (t: number) => {
	const s = t - T_S;
	return s < 0.035 ? 0 : 0.34 * Math.exp(-(s - 0.035) / 0.45);
};
// the far flashes of the storm in shot 29 (story seconds; x — where the bolt is on the sky)
const FAR: {t: number; x: number; seed: number}[] = [
	{t: (w(29, 'гроза') + 10) / 30, x: 560, seed: 3.1},
	{t: (w(29, 'дерева') + 44) / 30, x: 720, seed: 7.7},
];
const farI = (t: number, i: number) => {
	const s = t - FAR[i].t;
	if (s < 0 || s > 0.6) return 0;
	const p = (a: number, b: number, top: number) => (s <= b ? (s >= a ? top : 0) : top * Math.exp(-(s - b) / 0.05));
	return Math.max(p(0, 0.07, 1), p(0.13, 0.18, 0.75));
};

// ---------------------------------------------------------------------------------------------- the man -----
const MAN: Look = {shirt: '#34425c', shirtD: '#27324a', pants: '#7a7160', skin: '#d4a27c', hair: '#2a1d14', shoes: '#1d1d22'};
const V_M = 1.35;
const UMB_ARM: [number, number] = [14, 98];
const UMB_ANG = -12;
const walkUmb = (x: number): Pose => ({...walk((x / 1.5) * Math.PI * 2, 0.9), armF: UMB_ARM});
const STIFF: Pose = {armF: [72, 12], armB: [-58, 10], legF: [16, -6], legB: [-16, -4], body: -5, head: -10};
const SAG: Pose = {armF: [38, 30], armB: [12, 30], legF: [58, -96], legB: [34, -88], body: 24, head: 12};
const FLAT: Pose = {armF: [150, 12], armB: [128, 12], legF: [16, -8], legB: [4, -4], body: 8, head: -4};
const CROUCH: Pose = {armF: [70, 20], armB: [50, 20], legF: [80, -110], legB: [62, -100], body: 48, head: -20};
const rad = (a: number) => (a * Math.PI) / 180;
// where the front hand is (cm from the feet), as fig.tsx draws the side view
const handOf = (pose: Pose, hipsY = 90): [number, number] => {
	const body = pose.body ?? 0;
	const sx = Math.sin(rad(body)) * 55;
	const sy = -hipsY - Math.cos(rad(body)) * 55 + 4;
	const [a1, a2] = pose.armF ?? [6, 4];
	const x1 = sx + Math.sin(rad(a1)) * 30;
	const y1 = sy + Math.cos(rad(a1)) * 30;
	return [x1 + Math.sin(rad(a1 + a2)) * 28, y1 + Math.cos(rad(a1 + a2)) * 28];
};
const manX = (t: number) => X_S - V_M * (T_S - Math.min(t, T_S));
const handAt = (t: number): V3 => {
	const x = manX(t);
	const [hx, hy] = handOf(walkUmb(x));
	return [x + hx / 100, -hy / 100, PATH_Z];
};
// the umbrella's tip while he holds it (the lightning jumps to it)
const tipAt = (t: number): V3 => {
	const h = handAt(t);
	return [h[0] + (124 * Math.sin(rad(UMB_ANG))) / 100, h[1] + (124 * Math.cos(rad(UMB_ANG))) / 100, PATH_Z];
};
// after he gets up: across the road and up the neighbours' path
const WALK: [number, number][] = [
	[X_S + 0.1, PATH_Z],
	[3.3, ROAD1 + 0.4],
	[HOUSE_X - 0.2, HOUSE_Z - 5.0],
];
const V_W = 0.85;
const along = (d: number): {x: number; z: number} => {
	let rest = d;
	for (let i = 0; i + 1 < WALK.length; i++) {
		const [x0, z0] = WALK[i];
		const [x1, z1] = WALK[i + 1];
		const len = Math.hypot(x1 - x0, z1 - z0);
		if (rest <= len || i + 2 === WALK.length) {
			const k = Math.min(1, rest / len);
			return {x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k};
		}
		rest -= len;
	}
	return {x: WALK[0][0], z: WALK[0][1]};
};
type ManS = {x: number; z: number; lying: boolean; draw: React.ReactNode};
const T_REL = T_S + 0.045; // the umbrella leaves his hand
const manAt = (t: number): ManS => {
	const at = (draw: React.ReactNode, lying = false): ManS => ({x: X_S, z: PATH_Z, lying, draw});
	if (t < T_REL) {
		const x = manX(t);
		return {x, z: PATH_Z, lying: false, draw: <Fig pose={walkUmb(x)} look={MAN} item="umbrella" umbrellaAng={UMB_ANG} face="none" />};
	}
	if (t < T_FALL) {
		// stunned: the jolt goes through him
		const k = sstep(c01((t - T_S) / 0.05));
		const sh = 2.5 * Math.sin((t - T_S) * 90) * (1 - c01((t - T_S) / 0.5));
		return at(<Fig pose={lerpPose(walkUmb(X_S), STIFF, k)} rot={sh} look={MAN} face="none" />);
	}
	if (t < T_DOWN) {
		const u = (t - T_FALL) / FALL;
		if (u < 0.4) {
			const k = sstep(u / 0.4);
			return at(<Fig pose={lerpPose(STIFF, SAG, k)} hipsY={lerp(90, 62, k)} look={MAN} face="none" />);
		}
		const k = ((u - 0.4) / 0.6) ** 2;
		return at(<Fig pose={lerpPose(SAG, FLAT, k)} hipsY={lerp(62, 20, k)} rot={84 * k} look={MAN} face="none" />);
	}
	if (t < T_UP) return at(<Lying look={MAN} />, true);
	// he gets up: pushes up, on his knees, then up, swaying
	const u = t - T_UP;
	if (u < 0.4) return at(<Lying look={MAN} lift={sstep(u / 0.4)} />, true);
	const half = lerpPose(CROUCH, {...STAND, body: 14}, 0.35);
	if (u < 0.8) {
		const k = sstep((u - 0.4) / 0.4);
		return at(<Fig pose={lerpPose(CROUCH, half, k)} hipsY={lerp(46, 58, k)} look={MAN} face="none" />);
	}
	if (t < T_GO) {
		const k = sstep(c01((u - 0.8) / 0.5));
		const sway = 3 * Math.sin(u * 2.6);
		return at(<Fig pose={lerpPose(half, {...STAND, body: 4, head: 16}, k)} hipsY={lerp(58, 90, k)} rot={sway * k} look={MAN} face="none" />);
	}
	// a limp: his feet are numb
	const d = (t - T_GO) * V_W;
	const q = along(d);
	const ph = (d / 1.3) * Math.PI * 2;
	return {x: q.x, z: q.z, lying: false, draw: <Fig view="back" pose={walk(ph + 0.5 * Math.sin(ph), 0.8)} look={MAN} face="none" />};
};
// the umbrella once it has left his hand: up, over and down onto the road, where the wind rocks it
const H0 = handAt(T_S);
const U_TOP: V3 = [X_S + 0.9, 3.4, PATH_Z - 0.3];
const U_LAND: V3 = [X_S + 1.9, 0.62, PATH_Z - 0.75];
const umbAt = (t: number): {p: V3; ang: number} | null => {
	if (t < T_REL) return null;
	const tau = t - T_REL;
	const FLY = 0.85;
	if (tau < FLY) {
		const u = tau / FLY;
		const b = (a: number, c: number, e: number) => (1 - u) ** 2 * a + 2 * u * (1 - u) * c + u * u * e;
		return {p: [b(H0[0], U_TOP[0], U_LAND[0]), b(H0[1], U_TOP[1], U_LAND[1]), b(H0[2], U_TOP[2], U_LAND[2])], ang: lerp(UMB_ANG, 100, sstep(u)) + 160 * u * (1 - u)};
	}
	const v = tau - FLY;
	const slide = 0.45 * (1 - Math.exp(-v / 1.6));
	return {p: [U_LAND[0] + slide, U_LAND[1], U_LAND[2] - slide * 0.3], ang: 100 + 9 * Math.sin(v * 4.2) * Math.exp(-v / 2.5)};
};

// ------------------------------------------------------------------------------------------ the bolt -----
// a jagged channel between two points (midpoint displacement; flat — keep it on the ground)
const jag = (a: V3, b: V3, depth: number, amp: number, seed: number, flat = false): V3[] => {
	if (depth === 0) return [a, b];
	const m: V3 = [(a[0] + b[0]) / 2 + (rnd(seed) - 0.5) * amp, flat ? a[1] : (a[1] + b[1]) / 2 + (rnd(seed + 1.3) - 0.5) * amp * 0.3, (a[2] + b[2]) / 2 + (rnd(seed + 2.7) - 0.5) * amp];
	return [...jag(a, m, depth - 1, amp * 0.55, seed * 1.7 + 3.1, flat), ...jag(m, b, depth - 1, amp * 0.55, seed * 2.3 + 5.9, flat).slice(1)];
};
const CROWN_TOP: V3 = [TREE_X + 0.25, TREE_H - 0.3, TREE_Z];
const MAIN = jag([TREE_X - 7, 34, TREE_Z + 16], CROWN_TOP, 7, 9, 11.3);
const TRUNK = jag(CROWN_TOP, [TREE_X - 0.05, 2.75, TREE_Z - 0.1], 5, 1.5, 4.7);
const TIP_S = tipAt(T_S);
const SIDE = jag([TREE_X - 0.2, 2.6, TREE_Z + 0.12], TIP_S, 4, 0.75, 9.1);
const BRANCHES = [28, 50, 74, 96].map((i, k) => {
	const p = MAIN[i];
	const s = k % 2 ? 1 : -1;
	return jag(p, [p[0] + s * (2.5 + rnd(k * 3.3) * 2.5), p[1] - 4.5 - rnd(k * 5.1) * 3, p[2] + (rnd(k * 7.9) - 0.5) * 3], 4, 1.6, 21.7 + k * 3.1);
});
const GROUND = Array.from({length: 6}, (_, i) => {
	const a = (i / 6) * Math.PI * 2 + 0.4;
	const r = 1.1 + rnd(i * 4.4) * 1.3;
	return jag([X_S, 0.02, PATH_Z], [X_S + Math.cos(a) * r, 0.02, PATH_Z + Math.sin(a) * r * 0.8], 3, 0.35, 31.3 + i, true);
});
const pathOf = (cam: Cam3, pts: V3[]) => {
	let d = '';
	for (const p of pts) {
		const q = project(cam, p);
		if (!q) continue;
		d += `${d ? ' L' : 'M'} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
	}
	return d;
};
const Bolt: React.FC<{id: string; cam: Cam3; I: number; first: boolean}> = ({id, cam, I, first}) => {
	if (I <= 0.02) return null;
	const main = [MAIN, TRUNK, SIDE].map((p) => pathOf(cam, p));
	const thin = first ? [...BRANCHES, ...GROUND].map((p) => pathOf(cam, p)) : [];
	const P = (d: string, k: string, c: string, sw: number, o: number) => <path key={k} d={d} stroke={c} strokeWidth={sw} fill="none" opacity={o} strokeLinecap="round" strokeLinejoin="round" />;
	const tip = project(cam, TIP_S);
	const knot = project(cam, [TREE_X - 0.2, 2.6, TREE_Z + 0.12]);
	return (
		<g>
			<defs>
				<filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={18} />
				</filter>
				<filter id={`${id}-glow2`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={6} />
				</filter>
				<radialGradient id={`${id}-bloom`}>
					<stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
					<stop offset="0.35" stopColor="#dce8ff" stopOpacity={0.45} />
					<stop offset="1" stopColor="#c4d6ff" stopOpacity={0} />
				</radialGradient>
			</defs>
			<g filter={`url(#${id}-glow)`} opacity={0.95 * I}>
				{main.map((d, i) => P(d, `g${i}`, '#b4ccff', 70, 1))}
			</g>
			<g filter={`url(#${id}-glow2)`} opacity={0.95 * I}>
				{main.map((d, i) => P(d, `h${i}`, '#e4edff', 22, 1))}
			</g>
			{[tip, knot].map((q, i) => (q ? <circle key={`b${i}`} cx={q[0]} cy={q[1]} r={(i ? 130 : 170) * (0.7 + 0.3 * I)} fill={`url(#${id}-bloom)`} opacity={I} /> : null))}
			{thin.map((d, i) => P(d, `t${i}`, '#f2f6ff', 3.6, 0.9 * I))}
			{main.map((d, i) => P(d, `m${i}`, '#eef4ff', 13, I))}
			{main.map((d, i) => P(d, `c${i}`, '#ffffff', 6, I))}
		</g>
	);
};

// ---------------------------------------------------------------------------------------- the scenery -----
// a broad old tree (cm, the foot at 0,0): a trunk with two limbs and a crown of clumps; sway — degrees; fz — its
// distance (the fog tints it); scar — the bark the lightning tore off
const Oak: React.FC<{h: number; r: number; seed: number; sway?: number; fz: number; scar?: number}> = ({h, r, seed, sway = 0, fz, scar = 0}) => {
	const H = h * 100;
	const R = r * 100;
	const cy = -H * 0.66;
	const ry = H * 0.3;
	const tw = Math.max(34, H * 0.05);
	const bark = fogC('#4a3d31', fz);
	const dark = fogC('#33482d', fz);
	const mid = fogC('#40593a', fz);
	const light = fogC('#526d47', fz);
	const clumps = Array.from({length: 18}, (_, i) => {
		const a = rnd(seed + i * 1.9) * Math.PI * 2;
		const rho = Math.sqrt(rnd(seed + i * 2.3)) * 0.78;
		return {x: Math.cos(a) * rho * R * 0.82, y: cy + Math.sin(a) * rho * ry * 0.85, r: (0.26 + 0.16 * rnd(seed + i * 4.1)) * R, up: Math.sin(a) < 0};
	});
	return (
		<g>
			<path d={`M ${-tw / 2},0 L ${-tw * 0.3},${-H * 0.44} L ${tw * 0.3},${-H * 0.44} L ${tw / 2},0 Z`} fill={bark} />
			<path
				d={`M 0,${-H * 0.3} Q ${-R * 0.25},${-H * 0.45} ${-R * 0.42},${-H * 0.58} M 0,${-H * 0.34} Q ${R * 0.2},${-H * 0.5} ${R * 0.38},${-H * 0.62}`}
				stroke={bark}
				strokeWidth={tw * 0.42}
				fill="none"
				strokeLinecap="round"
			/>
			{scar > 0 && <path d={`M ${tw * 0.08},-30 L ${-tw * 0.05},${-H * 0.2} L ${tw * 0.1},${-H * 0.42}`} stroke="#d8c7a6" strokeWidth={tw * 0.22} fill="none" opacity={scar} strokeLinecap="round" />}
			<g transform={`rotate(${sway} 0 ${-H * 0.42})`}>
				{clumps.map((c, i) => (
					<circle key={`d${i}`} cx={c.x} cy={c.y + c.r * 0.18} r={c.r} fill={dark} />
				))}
				{clumps.map((c, i) => (
					<circle key={`m${i}`} cx={c.x - c.r * 0.08} cy={c.y - c.r * 0.04} r={c.r * 0.82} fill={mid} />
				))}
				{clumps
					.filter((c) => c.up)
					.map((c, i) => (
						<circle key={`l${i}`} cx={c.x - c.r * 0.18} cy={c.y - c.r * 0.22} r={c.r * 0.5} fill={light} />
					))}
			</g>
		</g>
	);
};
// a round shrub (cm); dots — blossom (hydrangea)
const Shrub: React.FC<{r: number; c: string; dots?: string; seed: number; fz: number}> = ({r, c, dots, seed, fz}) => {
	const R = r * 100;
	return (
		<g>
			<ellipse cx={0} cy={-R * 0.62} rx={R} ry={R * 0.66} fill={fogC(shade(c, 0.8), fz)} />
			<ellipse cx={-R * 0.12} cy={-R * 0.72} rx={R * 0.82} ry={R * 0.52} fill={fogC(c, fz)} />
			{dots && Array.from({length: 16}, (_, i) => <circle key={i} cx={(rnd(seed + i) - 0.5) * R * 1.5} cy={-R * (0.42 + rnd(seed + i * 2.1) * 0.62)} r={R * 0.075} fill={fogC(dots, fz)} opacity={0.8} />)}
		</g>
	);
};
const quadXZ = (sc: Scene3, x0: number, x1: number, z0: number, z1: number, c: string, dz: number, y = 0, op?: number) =>
	sc.quad(
		[
			[x0, y, z0],
			[x1, y, z0],
			[x1, y, z1],
			[x0, y, z1],
		],
		c,
		{ground: true, edge: null, dz, op},
	);
const blob = (sc: Scene3, x: number, z: number, rx: number, rz: number, c: string, dz: number, op?: number, n = 14) =>
	sc.quad(
		Array.from({length: n}, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx * (0.9 + 0.2 * rnd(x * 3 + i)), 0.005, z + Math.sin((i / n) * Math.PI * 2) * rz] as V3),
		c,
		{ground: true, edge: null, dz, op},
	);
const ground = (sc: Scene3) => {
	quadXZ(sc, -50, 50, 1.4, ROAD0, '#56703f', 40); // the lawn (wet)
	blob(sc, -4.5, 4.5, 2.6, 1.2, '#4d6638', 35);
	blob(sc, 5.5, 5.2, 3.0, 1.0, '#4b6437', 35);
	quadXZ(sc, -0.6, 0.6, 1.9, ROAD0, '#8d887e', 20); // the path from the steps to the road
	for (let i = 0; i < 9; i++) quadXZ(sc, -0.6, 0.6, 2.4 + i * 0.5, 2.43 + i * 0.5, '#6f6b63', 18);
	quadXZ(sc, -60, 60, ROAD0, ROAD1, '#45494e', 50); // the road
	quadXZ(sc, -60, 60, ROAD0, ROAD0 + 0.32, '#3b3e43', 30);
	quadXZ(sc, -60, 60, ROAD1 - 0.32, ROAD1, '#3b3e43', 30);
	quadXZ(sc, -60, 60, MID - 0.17, MID - 0.07, '#b99a3c', 10); // the double yellow
	quadXZ(sc, -60, 60, MID + 0.07, MID + 0.17, '#b99a3c', 10);
	// puddles: the sky in them
	blob(sc, -4.2, 8.6, 1.4, 0.55, '#78838b', 5, 0.9, 18);
	blob(sc, 3.6, 10.9, 1.8, 0.6, '#76818a', 5, 0.9, 18);
	blob(sc, -9.5, 11.6, 1.3, 0.5, '#76818a', 5, 0.85, 18);
	blob(sc, 9.8, 8.3, 1.1, 0.45, '#78838b', 5, 0.85, 18);
	// the street light in the wet road
	quadXZ(sc, -16.25, -15.75, ROAD1 - 3.2, ROAD1, '#b9a57e', 4, 0, 0.22);
	quadXZ(sc, -80, 80, ROAD1, 80, '#5b7444', 60); // across the road
	quadXZ(sc, HOUSE_X - 0.6, HOUSE_X + 0.6, ROAD1, HOUSE_Z - 4.2, '#8d887e', 20);
	quadXZ(sc, -12, -8.8, ROAD1, 21, '#55585c', 20); // a driveway
	quadXZ(sc, 14.2, 17.4, ROAD1, 22, '#55585c', 20);
	// the porch steps (from the camera only their treads show) and the porch's front edge
	for (let i = 0; i < 3; i++) quadXZ(sc, -0.85, 0.85, 1.42 + i * 0.26, 1.68 + i * 0.26, i % 2 ? '#8a8379' : '#938c82', 8 - i, 0.45 - (i + 1) * 0.15);
	quadXZ(sc, -3, 3, 0, 1.42, '#6f6455', 2, 0.45);
};
const HOUSES: {x: number; z: number; w: number; d: number; h: number; c: string; roof: string; lit: number[]; porch?: boolean}[] = [
	{x: -13.5, z: 26, w: 12, d: 9, h: 6.4, c: '#94664f', roof: '#47474d', lit: [1, 5]},
	{x: HOUSE_X, z: HOUSE_Z, w: 10, d: 8, h: 6.0, c: '#c6b696', roof: '#524d49', lit: [0, 2, 4], porch: true},
	{x: 19.5, z: 27, w: 11, d: 9, h: 6.6, c: '#d6d3cc', roof: '#4b4e54', lit: [3]},
	{x: -31, z: 29, w: 12, d: 9, h: 6.2, c: '#b8ab92', roof: '#4a4848', lit: []},
	{x: 36, z: 30, w: 12, d: 9, h: 6.4, c: '#a0715a', roof: '#47474d', lit: [1]},
];
const house = (sc: Scene3, o: (typeof HOUSES)[number]) => {
	const {x, z, w: wd, d, h, c, roof} = o;
	sc.box({p: [x, 0, z], s: [wd, h, d], c});
	const zf = z - d / 2 - 0.03;
	// two rows of windows; the lit ones warm
	const n = Math.max(2, Math.floor(wd / 2.6));
	for (let row = 0; row < 2; row++)
		for (let i = 0; i < n; i++) {
			const id = row * n + i;
			const wx = x - wd / 2 + (wd / n) * (i + 0.5);
			if (row === 0 && o.porch && Math.abs(wx - x) < 1.2) continue;
			const y0 = row === 0 ? 0.95 : 3.6;
			sc.quad(
				[
					[wx - 0.55, y0, zf],
					[wx + 0.55, y0, zf],
					[wx + 0.55, y0 + 1.35, zf],
					[wx - 0.55, y0 + 1.35, zf],
				],
				o.lit.includes(id) ? '#efc685' : '#3b4550',
				{edge: '#ece8e0', sw: 2.5, dz: -0.2},
			);
		}
	if (o.porch) {
		sc.quad(
			[
				[x - 0.55, 0, zf],
				[x + 0.55, 0, zf],
				[x + 0.55, 2.2, zf],
				[x - 0.55, 2.2, zf],
			],
			'#5a3d2c',
			{edge: '#ece8e0', sw: 3, dz: -0.2},
		);
		sc.box({p: [x, 2.45, zf - 0.7], s: [3, 0.18, 1.4], c: '#e8e4dc', dz: -0.3}); // the porch roof
		for (const sx of [-1.35, 1.35]) sc.box({p: [x + sx, 0, zf - 1.3], s: [0.16, 2.45, 0.16], c: '#efece6', dz: -0.3});
		sc.sprite(
			[x + 0.8, 2.1, zf - 0.05],
			() => (
				<g>
					<circle cx={0} cy={0} r={70} fill="#ffd68a" opacity={0.28} />
					<circle cx={0} cy={0} r={16} fill="#fff1c4" />
				</g>
			),
			{fogged: false, dz: -0.5},
		);
	}
	const y0 = h;
	const y1 = h + d * 0.36;
	const x0 = x - wd / 2 - 0.4;
	const x1 = x + wd / 2 + 0.4;
	const z0 = z - d / 2 - 0.5;
	const z1 = z + d / 2 + 0.5;
	sc.quad(
		[
			[x0, y0, z0],
			[x1, y0, z0],
			[x1, y1, z],
			[x0, y1, z],
		],
		roof,
	);
	sc.poly(
		[
			[x - wd / 2, y0, z - d / 2],
			[x - wd / 2, y1 - 0.2, z],
			[x - wd / 2, y0, z + d / 2],
		],
		c,
	);
	sc.poly(
		[
			[x + wd / 2, y0, z - d / 2],
			[x + wd / 2, y1 - 0.2, z],
			[x + wd / 2, y0, z + d / 2],
		],
		c,
	);
	void z1;
};
// the trees: across the road (each between the houses) and the dark wood on the hill behind
const TREES: [number, number, number, number, number][] = [
	[-5.5, 23.5, 11, 4.4, 5],
	[11.8, 23.2, 10, 4, 9],
	[-22.5, 26.5, 12, 4.6, 13],
	[27.5, 25.5, 11, 4.2, 17],
	[-40, 42, 15, 6, 21],
	[-25, 46, 16, 6.5, 23],
	[-8, 44, 15, 6, 25],
	[8, 47, 17, 7, 27],
	[24, 44, 15, 6, 29],
	[42, 46, 16, 6.5, 31],
];
const HEDGES: [number, number][] = [
	[-30, -12.6],
	[-8.2, HOUSE_X - 1.4],
	[HOUSE_X + 1.4, 13.8],
	[17.8, 36],
];
const POLES = [-16, 24];
const scenery = (sc: Scene3, t: number) => {
	ground(sc);
	HOUSES.forEach((o) => house(sc, o));
	for (const [a, b] of HEDGES) sc.box({p: [(a + b) / 2, 0, ROAD1 + 1.6], s: [b - a, 1.15, 0.9], c: '#3f5737', noEdge: true});
	TREES.forEach(([x, z, h, r, seed]) => sc.sprite([x, 0, z], () => <Oak h={h} r={r} seed={seed} sway={0.6 * Math.sin(t * 0.9 + seed)} fz={z} />, {fogged: false}));
	// the utility poles and their wires; a street light on the first one
	for (const x of POLES) {
		const z = ROAD1 + 0.6;
		sc.line([x, 0, z], [x, 9.5, z], '#5a4a3a', 2, {worldW: 0.26});
		sc.line([x - 1.1, 8.9, z], [x + 1.1, 8.9, z], '#4a3d30', 2, {worldW: 0.12});
		if (x === POLES[0]) {
			sc.line([x, 7.2, z], [x, 7.6, z - 1.8], '#5c5f64', 2, {worldW: 0.07});
			sc.sprite(
				[x, 7.45, z - 1.85],
				() => (
					<g>
						<circle cx={0} cy={0} r={90} fill="#ffdc9a" opacity={0.22} />
						<ellipse cx={0} cy={0} rx={26} ry={10} fill="#fff0c6" />
					</g>
				),
				{fogged: false},
			);
		}
	}
	for (const dx of [-0.9, 0, 0.9]) {
		const z = ROAD1 + 0.6;
		const pts: V3[] = [];
		for (let i = 0; i <= 16; i++) {
			const x = -70 + i * 8.75;
			const sag = 0.55 * Math.sin(((x + 16) / 40) * Math.PI) ** 2;
			pts.push([x + dx, 8.9 - sag, z]);
		}
		for (let i = 0; i + 1 < pts.length; i++) sc.line(pts[i], pts[i + 1], '#2e3034', 1.4, {worldW: 0.02});
	}
	Sedan(sc, CAR, {yaw: Math.PI / 2, c: '#6b2e2e'}); // his car
	blob(sc, CAR[0], CAR[2], 2.4, 1.05, '#2c2f33', -2, 0.45);
	Sedan(sc, [-19, 0, ROAD1 - 1.0], {yaw: -Math.PI / 2, c: '#c9ccd0'});
	blob(sc, -19, ROAD1 - 1.0, 2.4, 1.05, '#2c2f33', -2, 0.45);
	// the big oak by the road; it sways in the wind and loses bark to the strike
	sc.sprite([TREE_X, 0, TREE_Z], () => <Oak h={TREE_H} r={4.3} seed={41} sway={1.2 * Math.sin(t * 1.1)} fz={TREE_Z} scar={sstep(c01((t - T_S) / 0.05))} />, {fogged: false});
	// near: the mailbox at the road, the shrubs along the porch, a porch post
	sc.box({p: [-1.4, 0, ROAD0 - 0.35], s: [0.1, 1.0, 0.1], c: '#5a4632'});
	sc.box({p: [-1.4, 1.0, ROAD0 - 0.35], s: [0.24, 0.24, 0.48], c: '#2c2f34'});
	const SHRUBS: [number, number, number, string, string | undefined][] = [
		[-3.4, 3.3, 0.95, '#3f5f37', undefined],
		[-5.6, 4.4, 0.75, '#46663c', undefined],
		[3.3, 2.8, 0.8, '#4a6a3f', '#a9b8d8'],
		[6.4, 3.9, 1.0, '#3f5f37', undefined],
	];
	SHRUBS.forEach(([x, z, r, c, dots], i) => sc.sprite([x, 0, z], () => <Shrub r={r} c={c} dots={dots} seed={i * 5.3} fz={z} />, {fogged: false}));
	sc.box({p: [-1.3, 0.45, 1.3], s: [0.16, 3, 0.16], c: '#e6e3dc', noEdge: true});
};
// the debris of the strike: sparks and bark off the trunk, steam, leaves
const BARK = Array.from({length: 16}, (_, i) => ({
	p: [TREE_X + (rnd(i * 3.1) - 0.5) * 0.3, 2.4 + rnd(i * 5.7) * 3.2, TREE_Z + 0.1] as V3,
	v: [(rnd(i * 7.3) - 0.6) * 5, 1 + rnd(i * 2.9) * 4, -rnd(i * 4.4) * 3] as V3,
}));
const STEAM: V3[] = [
	[TREE_X, 0.3, TREE_Z + 0.2],
	[X_S, 0.15, PATH_Z],
	[TREE_X - 0.1, 2.7, TREE_Z + 0.1],
	[X_S + 0.4, 0.15, PATH_Z + 0.2],
	[TREE_X + 0.2, 1.4, TREE_Z + 0.2],
];
const LEAVES = Array.from({length: 22}, (_, i) => ({
	p: [TREE_X + (rnd(i * 2.2) - 0.5) * 6, 4 + rnd(i * 3.9) * 4, TREE_Z + (rnd(i * 6.1) - 0.3) * 3] as V3,
	t0: 0.05 + rnd(i * 8.3) * 0.5,
}));
const debris = (sc: Scene3, t: number) => {
	const s = t - T_S;
	if (s < 0) return;
	BARK.forEach((b, i) => {
		if (s > 2.5) return;
		const tau = s;
		let y = b.p[1] + b.v[1] * tau - 4.9 * tau * tau;
		const land = y <= 0.02;
		y = Math.max(0.02, y);
		const tl = land ? (b.v[1] + Math.sqrt(b.v[1] * b.v[1] + 19.6 * b.p[1])) / 9.8 : tau;
		const p: V3 = [b.p[0] + b.v[0] * tl, y, b.p[2] + b.v[2] * tl];
		const spark = tau < 0.12;
		sc.sprite(p, () => (spark ? <circle cx={0} cy={0} r={5} fill="#fff4c2" /> : <rect x={-4} y={-2} width={8} height={4} fill="#3b2e24" transform={`rotate(${i * 47 + tau * 900 * (land ? 0 : 1)})`} />), {
			fogged: false,
			dz: -0.1,
		});
	});
	STEAM.forEach((p, i) => {
		const tau = s - 0.05 - i * 0.04;
		if (tau < 0 || tau > 3) return;
		const k = tau / 3;
		const r = 16 + 46 * Math.sqrt(k);
		sc.sprite(
			[p[0] + 0.25 * tau, p[1] + 0.5 * tau, p[2]],
			() => (
				<g opacity={0.75 * (1 - k)}>
					{[-0.7, 0, 0.6].map((o, j) => (
						<circle key={j} cx={o * r} cy={-Math.abs(o) * r * 0.3 - j * 6} r={r * (1 - Math.abs(o) * 0.35)} fill="url(#c6steam)" />
					))}
				</g>
			),
			{fogged: false, dz: -0.2},
		);
	});
	LEAVES.forEach((l, i) => {
		const tau = s - l.t0;
		if (tau < 0 || tau > 5) return;
		const y = Math.max(0.01, l.p[1] - 1.1 * tau);
		sc.sprite([l.p[0] + 0.5 * Math.sin(tau * 2.4 + i) + 0.4 * tau, y, l.p[2]], () => <ellipse cx={0} cy={0} rx={5} ry={2.6} fill="#3d5634" transform={`rotate(${tau * 200 + i * 30})`} />, {fogged: false});
	});
};
const sceneOf = (t: number, cam: Cam3) => {
	const sc = makeScene(cam, ENV);
	scenery(sc, t);
	const m = manAt(t);
	blob(sc, m.lying ? m.x + 0.05 : m.x, m.z, m.lying ? 0.95 : 0.34, m.lying ? 0.3 : 0.18, '#2a2d31', -4, 0.38);
	sc.sprite([m.x, 0, m.z], () => m.draw, {fogged: false});
	const u = umbAt(t);
	if (u) sc.sprite(u.p, () => <Umbrella x={0} y={0} ang={u.ang} c="#1f2128" />, {fogged: false, dz: -0.05});
	debris(sc, t);
	return sc;
};

// ------------------------------------------------------------------- the sky, the rain and the lens -----
const jag2 = (a: [number, number], b: [number, number], depth: number, amp: number, seed: number): [number, number][] => {
	if (depth === 0) return [a, b];
	const m: [number, number] = [(a[0] + b[0]) / 2 + (rnd(seed) - 0.5) * amp, (a[1] + b[1]) / 2 + (rnd(seed + 1.7) - 0.5) * amp * 0.25];
	return [...jag2(a, m, depth - 1, amp * 0.55, seed * 1.9 + 2.3), ...jag2(m, b, depth - 1, amp * 0.55, seed * 2.1 + 4.7).slice(1)];
};
const FAR_BOLTS = FAR.map((o) =>
	jag2([o.x - 60, -40], [o.x + 50, 430], 5, 160, o.seed)
		.map((q) => `${q[0].toFixed(0)},${q[1].toFixed(0)}`)
		.join(' '),
);
const CLOUDS = Array.from({length: 12}, (_, i) => ({x: rnd(i * 3.3) * 2400 - 240, y: 40 + rnd(i * 5.9) * 300, rx: 260 + rnd(i * 7.1) * 260, ry: 60 + rnd(i * 2.7) * 60}));
const Sky: React.FC<{t: number}> = ({t}) => {
	const fi = Math.max(farI(t, 0), farI(t, 1));
	return (
		<g>
			<defs>
				<linearGradient id="c6Sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#555e67" />
					<stop offset="0.55" stopColor="#7d868d" />
					<stop offset="1" stopColor="#959ea4" />
				</linearGradient>
			</defs>
			<rect x={-600} y={-600} width={3120} height={2280} fill="url(#c6Sky)" />
			{CLOUDS.map((c, i) => (
				<ellipse key={i} cx={((c.x + t * 14) % 2400) - 240} cy={c.y} rx={c.rx} ry={c.ry} fill="#4a525a" opacity={0.45} />
			))}
			{fi > 0.02 && <rect x={-600} y={-600} width={3120} height={1300} fill="#e9eef6" opacity={0.6 * fi} />}
			{FAR.map((o, i) => {
				const I = farI(t, i);
				return I > 0.05 ? (
					<g key={i} opacity={I}>
						<polyline points={FAR_BOLTS[i]} stroke="#cfdcff" strokeWidth={16} fill="none" opacity={0.55} />
						<polyline points={FAR_BOLTS[i]} stroke="#ffffff" strokeWidth={4.5} fill="none" />
					</g>
				) : null;
			})}
		</g>
	);
};
const Rain: React.FC<{t: number; cam: Cam3}> = ({t, cam}) => {
	const els: React.ReactNode[] = [];
	for (let i = 0; i < 170; i++) {
		const d = rnd(i * 1.37 + 0.5);
		const v = 900 + 2600 * d;
		const len = 26 + 110 * d;
		const H = 1080 + len + 60;
		const y = ((rnd(i * 5.17 + 1.1) * H + t * v) % H) - len - 30;
		const x = rnd(i * 2.71 + 3.3) * 2160 - 60 - (y / 1080) * 130 * (0.5 + d);
		els.push(<line key={i} x1={x} y1={y} x2={x - len * 0.12} y2={y + len} stroke="#dfe7ec" strokeWidth={0.8 + 2.4 * d} opacity={0.14 + 0.24 * d} strokeLinecap="round" />);
	}
	// the drips off the porch roof, just above the camera: big and soft
	for (let i = 0; i < 4; i++) {
		const per = 0.42 + rnd(i * 9.1) * 0.2;
		const y = (((t + rnd(i * 4.3) * per) % per) / per) * 1500 - 300;
		const x = 240 + i * 470 + rnd(i * 2.2) * 120;
		els.push(<line key={`d${i}`} x1={x} y1={y} x2={x - 6} y2={y + 150} stroke="#e8eef2" strokeWidth={9} opacity={0.2} strokeLinecap="round" />);
	}
	// the splashes on the road
	for (let i = 0; i < 60; i++) {
		const per = 0.45 + rnd(i * 3.3) * 0.4;
		const tt = t + rnd(i * 7.7) * per;
		const ph = (tt % per) / per;
		if (ph > 0.3) continue;
		const cyc = Math.floor(tt / per);
		const x = (rnd(i * 1.1 + cyc * 13.7) - 0.5) * 22;
		const z = ROAD0 + 0.2 + rnd(i * 2.3 + cyc * 5.1) * (ROAD1 - ROAD0 - 0.4);
		const q = project(cam, [x, 0.01, z]);
		if (!q) continue;
		const k = cam.fl / q[2];
		const a = ph / 0.3;
		const rx = k * 0.06 * (0.4 + a);
		els.push(<ellipse key={`s${i}`} cx={q[0]} cy={q[1]} rx={rx} ry={rx * 0.3} stroke="#e6edf0" strokeWidth={1.6} fill="none" opacity={0.55 * (1 - a)} />);
	}
	return <g>{els}</g>;
};
const LENS: [number, number, number][] = [
	[180, 170, 36],
	[1750, 230, 46],
	[1630, 920, 30],
	[270, 880, 42],
	[1000, 80, 22],
	[1430, 560, 17],
	[560, 650, 15],
	[820, 980, 26],
];
const LensDrops: React.FC<{id: string}> = ({id}) => (
	<g>
		<defs>
			<radialGradient id={`${id}-drop`} cx="45%" cy="40%" r="55%">
				<stop offset="0" stopColor="#ffffff" stopOpacity={0.16} />
				<stop offset="0.7" stopColor="#ffffff" stopOpacity={0.05} />
				<stop offset="1" stopColor="#000000" stopOpacity={0.22} />
			</radialGradient>
		</defs>
		{LENS.map(([x, y, r], i) => (
			<g key={i}>
				<circle cx={x} cy={y} r={r} fill={`url(#${id}-drop)`} />
				<ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.35} />
			</g>
		))}
	</g>
);
// the whole picture of the camera at story time t: sky, scene, the strike, rain, the lens, the flash
const DoorView: React.FC<{id: string; t: number}> = ({id, t}) => {
	const I = boltI(t);
	const fi = Math.max(farI(t, 0), farI(t, 1));
	const flash = Math.max(flashO(t), 0.16 * fi);
	const dip = dipO(t);
	return (
		<g>
			<defs>
				<radialGradient id="c6steam">
					<stop offset="0" stopColor="#eef1f3" stopOpacity={0.55} />
					<stop offset="0.6" stopColor="#e2e7ea" stopOpacity={0.25} />
					<stop offset="1" stopColor="#dde2e6" stopOpacity={0} />
				</radialGradient>
			</defs>
			<Sky t={t} />
			{sceneOf(t, CAM).render()}
			<Rain t={t} cam={CAM} />
			<LensDrops id={id} />
			{dip > 0.01 && <rect x={-200} y={-200} width={2320} height={1480} fill="#000" opacity={dip} />}
			{flash > 0.01 && <rect x={-200} y={-200} width={2320} height={1480} fill="#f3f6ff" opacity={flash} />}
			<Bolt id={id} cam={CAM} I={I} first={t - T_S < 0.06} />
		</g>
	);
};

export const STORM_INFO: FootageInfo = {kind: 'door', n: 6, place: 'НЬЮ-ЙОРК', date: '27.08.2026', clock: 16 * 3600 + 41 * 60 + 37};

// ------------------------------------------------------------------------------------------ the zoom -----
// the uploader's digital zoom (the picture is 1920×1080; the zoom keeps inside it)
type Zoom = {s: number; cx: number; cy: number};
const P2 = (p: V3): [number, number] => {
	const q = project(CAM, p);
	return q ? [q[0], q[1]] : [960, 540];
};
const fitZ = (s: number, cx: number, cy: number): Zoom => ({s, cx: Math.min(1920 - 960 / s, Math.max(960 / s, cx)), cy: Math.min(1080 - 540 / s, Math.max(540 / s, cy))});
const TREE_SCR = P2([TREE_X, 2.2, TREE_Z]);
// shots 29–30: from the whole view into him and the tree
const zoomWalk = (t: number): Zoom => {
	const k = sstep(span(t, w(29, 'мужчина') / 30, T29));
	const m = P2([manX(t), 1.1, PATH_Z]);
	return fitZ(lerp(1, 1.24, k), lerp(960, (m[0] + TREE_SCR[0]) / 2, k), lerp(540, 470, k));
};
const Z_HIT = zoomWalk(T_S);
const LIE_SCR = P2([X_S + 0.1, 0.3, PATH_Z]);
// shot 31: closer on him lying; out again as he walks off
const zoomAfter = (f: number): Zoom => {
	const kin = sstep(c01(f / 40));
	const kout = sstep(c01((f - (T_GO - T31_0) * 30) / 75));
	const near = fitZ(1.5, LIE_SCR[0] + 40, LIE_SCR[1] - 60);
	const a = {s: lerp(Z_HIT.s, near.s, kin), cx: lerp(Z_HIT.cx, near.cx, kin), cy: lerp(Z_HIT.cy, near.cy, kin)};
	return fitZ(lerp(a.s, 1.08, kout), lerp(a.cx, 1010, kout), lerp(a.cy, 500, kout));
};
const toScr = (z: Zoom, q: [number, number]): [number, number] => [960 + (q[0] - z.cx) * z.s, 540 + (q[1] - z.cy) * z.s];

// ------------------------------------------------------------------------------------------- the marks -----
const ringAt = (p: V3, rx: number, ry: number) => {
	const c = P2(p);
	const k = CAM.fl / Math.max(0.5, project(CAM, p)?.[2] ?? 10);
	return ring(c[0], c[1], rx * k, ry * k);
};
type Marks = {shot: 29 | 30 | 31; f: number; t: number};
const StormMarks: React.FC<Marks> = ({shot, f, t}) => {
	const els: React.ReactNode[] = [];
	if (shot === 29) {
		const a = w(29, 'мужчина');
		const x = manX(t);
		els.push(<Marker key="man" paths={[ringAt([x, 1.0, PATH_Z], 0.75, 1.2)]} p={sstep(c01((f - a) / 10))} color={YEL} w={7} o={1 - span(f, w(29, 'машине') - 4, w(29, 'машине') + 4)} />);
		const b = w(29, 'машине');
		const m = P2([x + 0.4, 1.0, PATH_Z]);
		const c = P2([CAR[0] - 1.6, 0.9, CAR[2] - 0.5]);
		const pts: [number, number][] = [m, [(m[0] + c[0]) / 2, Math.min(m[1], c[1]) - 50], c];
		const [d1, d2] = arrow(pts, 26);
		els.push(<Marker key="car" paths={[d1, d2]} p={sstep(c01((f - b) / 12))} color={YEL} w={6} o={1 - span(f, w(29, 'дерева') - 2, w(29, 'дерева') + 6)} />);
		const d = w(29, 'дерева');
		els.push(<Marker key="tree" paths={[ringAt([TREE_X, 2.0, TREE_Z], 0.9, 2.1)]} p={sstep(c01((f - d) / 10))} color={RED} w={8} />);
	}
	if (shot === 30) {
		// the path of the current: down the tree, then across into him
		const b = w(30, 'бьёт');
		const o = 1 - span(f, fSl1 + 4, fSl1 + 12);
		const top = P2([TREE_X - 0.6, 7.2, TREE_Z]);
		const mid = P2([TREE_X - 0.5, 3.0, TREE_Z]);
		const hit = P2([X_S + 0.25, 1.9, PATH_Z]);
		const [d1, d2] = arrow([top, mid, hit], 34);
		els.push(<Marker key="path" paths={[d1, d2]} p={sstep(c01((f - b) / 14))} w={10} o={o} />);
		const e = w(30, 'асфальт');
		els.push(<Marker key="down" paths={[ringAt([X_S + 0.1, 0.25, PATH_Z], 1.25, 0.42)]} p={sstep(c01((f - e) / 10))} color={YEL} w={7} />);
	}
	if (shot === 31) {
		const u = w(31, 'встаёт');
		els.push(<Marker key="lie" paths={[ringAt([X_S + 0.1, 0.25, PATH_Z], 1.25, 0.42)]} p={1} color={YEL} w={7} o={1 - span(f, u - 6, u + 2)} />);
		// where he goes: across to the neighbours' door
		const a = w(31, 'соседнему') - 4;
		const pts = [WALK[0], [2.2, 10.4], WALK[1], [HOUSE_X - 0.15, HOUSE_Z - 4.6]].map(([x, z]) => P2([x, 0.05, z]));
		const [d1, d2] = arrow(pts, 26);
		els.push(<Marker key="go" paths={[d1, d2]} p={sstep(c01((f - a) / 18))} color={YEL} w={6} o={1 - span(f, w(31, 'врачи') + 20, w(31, 'врачи') + 30)} />);
	}
	return <g>{els}</g>;
};

// ------------------------------------------------------------------------------------------- the panels -----
// seconds since the strike, on a stopwatch by him
const Stopwatch: React.FC<{f: number; at: number; to: number; t: number; x: number; y: number}> = ({f, at, to, t, x, y}) => {
	if (f < at || f > to + 8) return null;
	const p = sstep(c01((f - at) / 8)) * (1 - c01((f - to) / 8));
	const sec = Math.max(0, Math.floor(t - T_S));
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-118} y={-46} width={236} height={92} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
			<circle cx={-62} cy={4} r={26} fill="none" stroke={INK} strokeWidth={6} />
			<rect x={-70} y={-34} width={16} height={9} rx={3} fill={INK} />
			<path d={`M -62,4 L ${-62 + 18 * Math.sin((t - T_S) * 2 * Math.PI)},${4 - 18 * Math.cos((t - T_S) * 2 * Math.PI)}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
			<text x={30} y={20} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={46} fill={INK}>
				{`${sec} С`}
			</text>
		</g>
	);
};
// the doctors' verdict: a body scanned for burns — none
const BurnCard: React.FC<{f: number; at: number; zero: number; rare: number; x?: number; y?: number}> = ({f, at, zero, rare, x = 330, y = 560}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const scan = c01((f - at - 8) / 36);
	const ok = sstep(c01((f - zero) / 10));
	const st = sstep(c01((f - rare) / 8));
	const body =
		'M 0,-238 m -30,0 a 30,30 0 1 0 60,0 a 30,30 0 1 0 -60,0 M -40,-196 L 40,-196 L 58,-80 L 86,-10 L 70,-2 L 40,-74 L 40,0 L 34,150 L 10,150 L 4,20 L -4,20 L -10,150 L -34,150 L -40,0 L -40,-74 L -70,-2 L -86,-10 L -58,-80 Z';
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-210} y={-330} width={420} height={600} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
			<rect x={-210} y={-330} width={420} height={70} rx={24} fill={INK} />
			<rect x={-210} y={-284} width={420} height={24} fill={INK} />
			<text x={0} y={-280} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff">
				ВРАЧИ
			</text>
			<g transform="translate(0,20) scale(0.92)">
				<path d={body} fill="#eef2f4" stroke="#9aa4ad" strokeWidth={6} strokeLinejoin="round" />
				{scan > 0 && scan < 1 && <line x1={-110} y1={-270 + scan * 430} x2={110} y2={-270 + scan * 430} stroke={GREEN} strokeWidth={7} opacity={0.9} />}
			</g>
			<g opacity={ok}>
				<text x={-30} y={232} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={44} fill={INK}>
					ОЖОГОВ: 0
				</text>
				<path d="M 116,206 l 18,20 l 34,-40" stroke={GREEN} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</g>
			{st > 0 && (
				<g transform={`translate(10,90) rotate(-12) scale(${lerp(1.6, 1, st)})`} opacity={st}>
					<rect x={-170} y={-46} width={340} height={92} rx={12} fill="none" stroke={RED} strokeWidth={8} />
					<text x={0} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={52} fill={RED}>
						РЕДКОСТЬ
					</text>
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ shots -----
const SHOCK: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]};
const WOW: YouFace = {eyes: 'wide', mouth: 'smile', brows: 'raised', look: [-0.3, -0.1]};
export const S29: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const z = zoomWalk(t);
	const tip = toScr(z, P2(tipAt(t)));
	const car = toScr(z, P2([CAR[0], 1.9, CAR[2]]));
	const tree = toScr(z, P2([TREE_X - 0.3, 4.6, TREE_Z]));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g29" info={STORM_INFO} t={t} zoom={z} over={<StormMarks shot={29} f={f} t={t} />}>
					<DoorView id="g29v" t={t} />
				</Footage>
				<Tag f={f} at={w(29, 'зонтом') - 2} x={tip[0]} y={Math.max(150, tip[1] - 60)} text="ЗОНТ" to={w(29, 'дерева') - 4} />
				<Tag f={f} at={w(29, 'машине')} x={car[0]} y={Math.max(150, car[1] - 50)} text="ЕГО МАШИНА" bg={INK} size={38} rot={2} to={w(29, 'дерева') + 20} />
				<Tag f={f} at={w(29, 'дерева') + 2} x={tree[0]} y={Math.max(150, tree[1])} text="ДЕРЕВО" rot={-4} />
			</svg>
			<CaseCard f={f} n={6} place="staten" name="СТЕЙТЕН-АЙЛЕНД, НЬЮ-ЙОРК" date="АВГУСТ 2026" cam="door" pinAt={Math.max(14, w(29, 'нью'))} dateAt={w(29, 'август')} out={w(29, 'гроза') - 4} />
		</AbsoluteFill>
	);
};

export const S30: React.FC = () => {
	const f = useCurrentFrame();
	const t = at30(f);
	const z = Z_HIT;
	const slow = f >= fSl0 && f < fSl1;
	const fT = w(30, 'хлопок');
	const e = f >= fT && f < fT + 10 ? (1 - (f - fT) / 10) ** 2 : 0;
	const jit: [number, number] = [5 * e * Math.sin(f * 2.3), 4 * e * Math.sin(f * 3.1 + 1)];
	const bolt = toScr(z, P2([TREE_X - 1.2, 6.4, TREE_Z]));
	const pip = span(f, w(30, 'падает') + 10, w(30, 'падает') + 20);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g30" info={STORM_INFO} t={t} zoom={z} jitter={jit} over={<StormMarks shot={30} f={f} t={t} />}>
					<DoorView id="g30v" t={t} />
				</Footage>
				{slow && <ReplayBadge f={f} at={fSl0 + 2} label="ЗАМЕДЛЕНО" speed="×0,15" x={1500} y={260} />}
				<Tag f={f} at={w(30, 'молния') - 2} x={bolt[0] - 60} y={Math.max(160, bolt[1])} text="МОЛНИЯ" size={56} rot={-5} to={fSl1 + 6} />
				<GogaPip id="g30g" f={G(30) + f} p={pip} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

export const S31: React.FC = () => {
	const f = useCurrentFrame();
	const t = T31_0 + f / 30;
	const z = zoomAfter(f);
	const lie = toScr(z, P2([X_S + 0.2, 0.9, PATH_Z]));
	const m = manAt(t);
	const mq = toScr(z, P2([m.x, 2.0, m.z]));
	const fUp = w(31, 'встаёт');
	const pip = 1 - span(f, w(31, 'дому') + 10, w(31, 'дому') + 20);
	const pip2 = span(f, w(31, 'почти') - 6, w(31, 'почти') + 4);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g31" info={STORM_INFO} t={t} zoom={z} over={<StormMarks shot={31} f={f} t={t} />}>
					<DoorView id="g31v" t={t} />
				</Footage>
				<Stopwatch f={f} at={w(31, 'несколько') - 4} to={fUp + 10} t={t} x={Math.min(1700, lie[0] + 330)} y={Math.max(200, lie[1] - 120)} />
				<Tag f={f} at={w(31, 'сам') - 2} x={mq[0]} y={Math.max(160, mq[1] - 70)} text="САМ!" bg={GREEN} size={60} rot={-4} to={w(31, 'соседнему') - 4} />
				<Tag f={f} at={w(31, 'соседнему')} x={Math.min(1640, mq[0] + 220)} y={Math.max(170, mq[1] - 40)} text="К СОСЕДЯМ" bg={INK} size={44} rot={3} to={w(31, 'врачи') + 24} />
				<BurnCard f={f} at={w(31, 'врачи') - 4} zero={w(31, 'ожога') - 2} rare={w(31, 'почти') - 2} />
				<GogaPip id="g31g" f={G(31) + f} p={pip * (1 - pip2)} face={f < fUp + 6 ? SHOCK : WOW} armL={f < fUp + 6 ? G_HEAD_L : G_CHEEK_L} armR={f < fUp + 6 ? G_HEAD_R : G_CHEEK_R} />
				<GogaPip id="g31h" f={G(31) + f} p={pip2} face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.1]}} armL="down" armR="down" />
			</svg>
		</AbsoluteFill>
	);
};

export const STORM_KEYS = {T_S, fS, fSl0, fSl1, T_FALL, T_DOWN, T_UP, T_GO, T31_0};
