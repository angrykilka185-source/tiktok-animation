// Видео 5 — Каннур, Керала (декабрь 2024): a man walks along the track talking on the phone; the train comes up behind
// him; too late to jump off, he lies down flat between the rails and the whole train runs over him, coach after coach.
// Then he gets up and walks away. A bystander films it on a phone from beside the line. The replay goes back under a
// coach and draws the cross-section: what hangs under it, and how little room is left. Shots 24–27 (the rule is in
// the classroom, shot 28).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeScene, part, project, shade, wheels, type Cam3, type Scene3, type V3} from './r3d';
import {arrow, CaseCard, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, HEAVY, INK, Marker, RED, ReplayBadge, RewindLines, ring, rnd, Tag, YEL} from './kit';
import {G_CHEEK_L, G_CHEEK_R, G_HEAD_L, G_HEAD_R} from './chobiKit';
import {Fig, Lying, lerpPose, STAND, walk, type Look, type Pose} from './fig';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the place -----
// x — along the track (the train runs towards +x), z — across it (the phone is on the −z side), y — up
const GAUGE = 0.84; // half the broad gauge (1676 mm)
const RAIL_Y = 0.2;
const ENV = {fog: '#dfe6e4', vis: 420, sun: [-0.3, 0.85, -0.42] as V3, amb: 0.66, edge: 1};
const X_LIE = 0; // where he lies down
// the track runs on a low embankment: its top (y = 0) is 2.6 m either side of the centre, the slopes go down 0.7 m
const H_E = 0.7;
const gy = (z: number) => {
	const a = Math.abs(z);
	return a <= 2.6 ? 0 : a >= 4.2 ? -H_E : (-H_E * (a - 2.6)) / 1.6;
};

// ------------------------------------------------------------------------------------------ the clocks -----
const T24 = L(24) / 30;
// shot 25: real time till a moment after he turns; a freeze (the replay draws on it); then ×0.4 through the drop
const fN = w(25, 'замечает');
const fF = fN + 8;
const fU = Math.max(fF + 60, w(25, 'успевает') - 4);
const R25 = 0.4;
const fE = fU + 90;
const T_N = T24 + fN / 30; // he notices the train
const T_F = T24 + fF / 30;
const K25: [number, number][] = [
	[0, T24],
	[fF, T_F],
	[fU, T_F],
	[fE, T_F + ((fE - fU) * R25) / 30],
];
const at25 = (f: number) => pw(f, K25);
const fD = Math.max(fU + 10, w(25, 'ложится') - 4);
const T_D = at25(fD); // he drops
const T_FLAT = T_D + 0.55;
const T_OVER = T_FLAT + 0.2; // the locomotive's nose reaches him

// ------------------------------------------------------------------------------------------- the train -----
const V_TR = 14; // m/s (50 km/h)
const LOCO_LEN = 20.5;
const COACH = 23.6; // the pitch of the coaches
const N_C = 12;
const TRAIN_LEN = LOCO_LEN + N_C * COACH;
const noseX = (t: number) => X_LIE + 1.2 + V_TR * (t - T_OVER);
// shot 26: real time, then fast forward so that the tail clears him as the shot ends
const T26_0 = at25(L(25));
const fFF = w(26, 'вагон') - 4;
const TAIL = T_OVER + (TRAIN_LEN + 1.5) / V_TR;
const FF = Math.max(2, Math.min(8, (TAIL - (T26_0 + fFF / 30)) / ((L(26) - fFF) / 30)));
const K26: [number, number][] = [
	[0, T26_0],
	[fFF, T26_0 + fFF / 30],
	[L(26), T26_0 + fFF / 30 + ((L(26) - fFF) / 30) * FF],
];
const at26 = (f: number) => pw(f, K26);
// shot 27: real time; then the replay goes back under a coach and stops there
const T27_0 = at26(L(26));
const T_UP = T27_0 + Math.max(0.25, w(27, 'встаёт') / 30 - 0.25); // he gets up
const T_WALK = T_UP + 1.3; // and walks off
const fR = Math.min(w(27, 'выжил') - 18, Math.max(w(27, 'полиция') - 4, Math.round((T_WALK - T27_0) * 30) + 30));
const T_X = T_OVER + (LOCO_LEN + COACH * 1.5) / V_TR; // the middle of the second coach is over him
const at27 = (f: number) => (f < fR ? T27_0 + f / 30 : f < fR + 12 ? lerp(T27_0 + fR / 30, T_X, sstep((f - fR) / 12)) : T_X);
// which coach is over him (1…N_C; 0 — the locomotive)
const coachOver = (t: number) => {
	const d = noseX(t) - X_LIE;
	if (d < LOCO_LEN) return 0;
	return Math.min(N_C, Math.floor((d - LOCO_LEN) / COACH) + 1);
};

// --------------------------------------------------------------------------------------------- the man -----
const MAN: Look = {shirt: '#86a9cf', shirtD: '#6a8db3', pants: '#ece8dc', skin: '#9a6446', hair: '#1b1714', shoes: '#5a3d2a'};
const V_M = 1.05;
const PHONE_ARM: [number, number] = [120, 123];
const CROUCH: Pose = {armF: [70, 20], armB: [50, 20], legF: [80, -110], legB: [62, -100], body: 48, head: -20};
// walking away: down the near slope (towards the phone), then along the foot of the bank to the left
const walkPath = (d: number): {x: number; z: number} => (d < 3.2 ? {x: X_LIE - 0.4 * d, z: -0.92 * d} : {x: X_LIE - 1.28 - (d - 3.2), z: -2.94 - 0.15 * (d - 3.2)});
type ManState = {x: number; z: number; draw: React.ReactNode; lying: boolean};
export const manAt = (t: number): ManState => {
	if (t < T_N) {
		const x = X_LIE - V_M * (T_N - t);
		return {x, z: 0, lying: false, draw: <Fig pose={{...walk(x * 2.6, 0.8), armF: PHONE_ARM}} look={MAN} item="phone" face="none" />};
	}
	if (t < T_D) {
		// he turns: the train
		const k = sstep(c01((t - T_N) / 0.25));
		const pose = lerpPose({...STAND, armF: PHONE_ARM}, {...STAND, armF: [50, 40], armB: [-40, 40], body: -6}, k);
		return {x: X_LIE, z: 0, lying: false, draw: <Fig flip={k > 0.5} pose={pose} look={MAN} item={k < 0.5 ? 'phone' : null} face="none" />};
	}
	if (t < T_D + 0.22) {
		const k = sstep((t - T_D) / 0.22);
		return {x: X_LIE, z: 0, lying: false, draw: <Fig flip pose={lerpPose({...STAND, armF: [50, 40], armB: [-40, 40]}, CROUCH, k)} hipsY={lerp(90, 48, k)} look={MAN} face="none" />};
	}
	if (t < T_UP) {
		const k = c01((t - T_D - 0.22) / 0.33);
		return {x: X_LIE, z: 0, lying: true, draw: <Lying flip look={MAN} lift={1 - sstep(k)} />};
	}
	// he gets up: the head, then on his knees, then up; the phone goes back to his ear
	const u = t - T_UP;
	if (u < 0.35) return {x: X_LIE, z: 0, lying: true, draw: <Lying flip look={MAN} lift={sstep(u / 0.35)} />};
	if (u < 0.7) {
		const k = sstep((u - 0.35) / 0.35);
		return {x: X_LIE, z: 0, lying: false, draw: <Fig flip pose={lerpPose(CROUCH, {...STAND, body: 10}, k * 0.4)} hipsY={lerp(48, 62, k)} look={MAN} face="none" />};
	}
	if (t < T_WALK) {
		const k = sstep(c01((u - 0.7) / 0.45));
		const pk = sstep(c01((u - 0.95) / 0.3));
		const up = lerpPose(lerpPose(CROUCH, STAND, 0.4), STAND, k);
		return {
			x: X_LIE,
			z: 0,
			lying: false,
			draw: <Fig flip pose={{...up, armF: [lerp(up.armF?.[0] ?? 6, 120, pk), lerp(up.armF?.[1] ?? 4, 123, pk)]}} hipsY={lerp(62, 90, k)} look={MAN} item={pk > 0.8 ? 'phone' : null} face="none" />,
		};
	}
	const d = (t - T_WALK) * 1.15;
	const q = walkPath(d);
	return {x: q.x, z: q.z, lying: false, draw: <Fig flip pose={{...walk(d * 2.6, 0.85), armF: PHONE_ARM}} look={MAN} item="phone" face="none" />};
};

// ---------------------------------------------------------------------------------------------- vehicles -----
const LOCO_RED = '#a3302a';
const CREAM = '#efe3c8';
const COACH_BLUE = '#3e5f99';
const UNDER = '#2a2c30';
const KIT = '#34373c'; // what hangs under a coach
const yawT = Math.PI / 2; // local z → world +x
// a box of a rail vehicle whose local z = 0 is at world x = x0 (local x is across: + is towards the phone)
const rv = (sc: Scene3, x0: number, local: V3, s: V3, c: string, extra = {}) => part(sc, [x0, 0, 0], yawT, 0, [0, 0, 0], local, s, c, extra);
// a flat panel on a vehicle's near side (the phone is always on the −z side), just proud of its body: windows, bands,
// doors. Flat, so seen from below they show no underside (thin boxes would paint theirs over the body)
const sidePanel = (sc: Scene3, x0: number, x1: number, y0: number, y1: number, c: string, zs: number) =>
	sc.quad(
		[
			[x0, y0, zs],
			[x1, y0, zs],
			[x1, y1, zs],
			[x0, y1, zs],
		],
		c,
		{edge: null},
	);
const bogie = (sc: Scene3, x: number, axles: number[], r: number) => {
	rv(sc, x, [0, r * 0.7, 0], [2.5, 0.5, Math.abs(axles[0]) * 2 + 1.6], UNDER, {noEdge: true});
	wheels(sc, [x, 0, 0], yawT, GAUGE + 0.09, axles, r, 0.18);
};
// the electric locomotive: its nose at x = xn, its body behind it (−x)
const Loco = (sc: Scene3, xn: number, near: boolean) => {
	const R = (local: V3, s: V3, c: string, extra = {}) => rv(sc, xn, local, s, c, extra);
	bogie(sc, xn - 4.2, [-1.7, 0, 1.7], 0.55);
	bogie(sc, xn - 16.3, [-1.7, 0, 1.7], 0.55);
	R([0, 0.95, -10.25], [3.0, 0.5, 19.6], UNDER);
	if (near) R([0, 0.45, -10.25], [2.2, 0.5, 5.0], KIT, {noEdge: true});
	R([0, 1.45, -11.2], [3.15, 2.75, 18.2], LOCO_RED);
	sidePanel(sc, xn - 20.2, xn - 2.2, 2.45, 2.79, shade(CREAM, 0.92), -1.585);
	sidePanel(sc, xn - 1.95, xn - 0.85, 2.95, 3.6, '#2b3644', -1.585);
	R([0, 1.45, -1.05], [3.15, 1.3, 2.1], LOCO_RED, {front: '#e8c33a'});
	R([0, 2.75, -1.35], [3.05, 1.45, 1.5], LOCO_RED, {front: '#2b3644'});
	R([0, 4.2, -10.4], [2.8, 0.3, 18.6], '#8e9399', {dz: 0.05});
	R([0, 3.45, 0.02], [0.7, 0.22, 0.05], '#fff7d8', {noEdge: true, dz: -0.05});
	for (const sx of [-1, 1]) R([sx * 1.05, 1.75, 0.02], [0.3, 0.26, 0.05], '#fff3b8', {noEdge: true, dz: -0.05});
	R([0, 0.85, 0.15], [2.6, 0.3, 0.3], '#26282c');
	// the pantograph up to the wire
	const px = xn - 15;
	sc.line([px, 4.5, 0], [px + 1.1, 5.1, 0], '#2a2c30', 2, {worldW: 0.06});
	sc.line([px + 1.1, 5.1, 0], [px - 0.2, 5.6, 0], '#2a2c30', 2, {worldW: 0.06});
	sc.line([px - 0.2, 5.6, -0.9], [px - 0.2, 5.6, 0.9], '#2a2c30', 2, {worldW: 0.08});
};
// a passenger coach centred on x = xc; near ones get their underside in detail (bogies, boxes, brake cylinders)
const Coach = (sc: Scene3, xc: number, near: boolean) => {
	const R = (local: V3, s: V3, c: string, extra = {}) => rv(sc, xc, local, s, c, extra);
	for (const bz of [-8.1, 8.1]) {
		if (near) bogie(sc, xc + bz, [-1.28, 1.28], 0.46);
		else R([0, 0.3, bz], [2.5, 0.75, 3.4], UNDER, {noEdge: true});
	}
	R([0, 0.95, 0], [3.0, 0.3, 22.6], UNDER);
	if (near) {
		for (const [z, l] of [
			[-4, 1.7],
			[-0.3, 1.4],
			[3.4, 1.9],
		])
			R([0, 0.5, z], [1.6, 0.45, l], KIT, {noEdge: true});
		for (const z of [-5.8, 5.8]) R([0.5, 0.58, z], [0.4, 0.38, 0.8], '#4a4d52', {noEdge: true});
	}
	R([0, 1.25, 0], [3.24, 2.85, 23], COACH_BLUE);
	// the near side: the windows, the band, the doors (flat panels)
	const zs = -1.63;
	if (near) for (let i = 0; i < 9; i++) sidePanel(sc, xc - 9.4 + i * 2.25, xc - 9.4 + i * 2.25 + 1.8, 2.5, 3.22, '#26303c', zs);
	else sidePanel(sc, xc - 9.4, xc + 9.6, 2.5, 3.22, '#26303c', zs);
	sidePanel(sc, xc - 10.1, xc + 10.1, 1.9, 2.06, shade(CREAM, 0.92), zs);
	for (const z of [-10.7, 10.7]) sidePanel(sc, xc + z - 0.45, xc + z + 0.45, 1.3, 3.4, '#2f4a78', zs);
	R([0, 4.1, 0], [2.95, 0.28, 22.8], '#9a9fa5', {dz: 0.05});
	R([0, 1.4, -11.8], [2.2, 2.4, 0.6], UNDER, {noEdge: true});
};
const shadow = (sc: Scene3, x0: number, x1: number) =>
	sc.quad(
		[
			[x0, 0.06, -1.7],
			[x1, 0.06, -1.7],
			[x1, 0.06, 1.7],
			[x0, 0.06, 1.7],
		],
		'#1e2024',
		{ground: true, edge: null, op: 0.38, dz: 1400},
	);
const train = (sc: Scene3, t: number, camX: number) => {
	const xn = noseX(t);
	if (xn < -460) return;
	const near = (x: number) => Math.abs(x - camX) < 70;
	Loco(sc, xn, near(xn - 10));
	shadow(sc, Math.max(xn - LOCO_LEN, -700), xn);
	for (let i = 0; i < N_C; i++) {
		const xc = xn - LOCO_LEN - COACH * i - 11.8;
		if (xc > 160 || xc < -470) continue;
		Coach(sc, xc, near(xc));
		shadow(sc, xc - 11.5, xc + 11.5);
	}
};

// ----------------------------------------------------------------------------------------- the scenery -----
const quadXZ = (sc: Scene3, x0: number, x1: number, z0: number, z1: number, c: string, dz: number, y = 0) =>
	sc.quad(
		[
			[x0, y, z0],
			[x1, y, z0],
			[x1, y, z1],
			[x0, y, z1],
		],
		c,
		{ground: true, edge: null, dz},
	);
// a coconut palm (cm, the foot at 0,0): a leaning, slightly curved trunk and a crown of drooping fronds
const Palm: React.FC<{h: number; bend: number; seed: number}> = ({h, bend, seed}) => {
	const top: [number, number] = [bend, -h];
	const fr = Array.from({length: 11}, (_, i) => {
		const a = (i / 11) * Math.PI * 2 + rnd(seed + i) * 0.4;
		const Lf = 380 + rnd(seed + i * 3) * 140;
		const dx = Math.cos(a) * Lf;
		const up = Math.sin(a) * 0.35;
		const ex = top[0] + dx;
		const ey = top[1] + 150 - up * Lf * 0.2 + Math.abs(Math.cos(a)) * 120;
		const cx = top[0] + dx * 0.5;
		const cy = top[1] - 110 - up * 160;
		return {d: `M ${top[0]},${top[1]} Q ${cx},${cy} ${ex},${ey}`, back: Math.sin(a) > 0.2};
	});
	return (
		<g>
			{fr
				.filter((q) => q.back)
				.map((q, i) => (
					<path key={`b${i}`} d={q.d} stroke="#3f6a34" strokeWidth={46} fill="none" strokeLinecap="round" />
				))}
			<path d={`M -24,0 Q ${bend * 0.25},${-h * 0.55} ${bend - 12},${-h} L ${bend + 12},${-h} Q ${bend * 0.25 + 30},${-h * 0.55} 24,0 Z`} fill="#8a7458" />
			{[0.2, 0.35, 0.5, 0.65, 0.8].map((k) => (
				<path key={k} d={`M ${bend * k * k - 20},${-h * k} l 40,-6`} stroke="#6f5d47" strokeWidth={5} />
			))}
			{[-30, 0, 30].map((dx) => (
				<circle key={dx} cx={bend + dx} cy={-h + 40} r={26} fill="#7a6a3a" />
			))}
			{fr
				.filter((q) => !q.back)
				.map((q, i) => (
					<g key={`f${i}`}>
						<path d={q.d} stroke="#4c7d3c" strokeWidth={50} fill="none" strokeLinecap="round" />
						<path d={q.d} stroke="#5e9147" strokeWidth={18} fill="none" strokeLinecap="round" />
					</g>
				))}
		</g>
	);
};
const Banana: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-16} y={-190} width={32} height={190} fill="#7d8a4a" />
		{[-60, -25, 15, 50, 85].map((a, i) => (
			<ellipse
				key={i}
				cx={Math.sin((a * Math.PI) / 180) * 120}
				cy={-210 - Math.cos((a * Math.PI) / 180) * 70}
				rx={150}
				ry={42}
				fill={i % 2 ? '#5f9a43' : '#6eab4e'}
				transform={`rotate(${a * 0.6} ${Math.sin((a * Math.PI) / 180) * 120} ${-210 - Math.cos((a * Math.PI) / 180) * 70})`}
			/>
		))}
	</g>
);
const Bush: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#4f7d3c'}) => (
	<g transform={`scale(${s})`}>
		<circle cx={-90} cy={-90} r={110} fill={c} />
		<circle cx={80} cy={-100} r={120} fill={c} />
		<circle cx={0} cy={-160} r={130} fill="#5d8d47" />
	</g>
);
// palms, bananas and bushes: [x, z, kind, size, seed]
const FLORA: [number, number, 'palm' | 'banana' | 'bush', number, number][] = [
	...Array.from({length: 34}, (_, i) => [-260 + i * 11 + rnd(i) * 7, 10 + rnd(i + 40) * 26, 'palm', 1200 + rnd(i + 80) * 500, i] as [number, number, 'palm', number, number]),
	...Array.from({length: 18}, (_, i) => [-230 + i * 17 + rnd(i + 5) * 9, 40 + rnd(i + 45) * 40, 'palm', 1300 + rnd(i + 85) * 500, i + 50] as [number, number, 'palm', number, number]),
	...Array.from({length: 16}, (_, i) => [-180 + i * 14 + rnd(i + 9) * 8, -22 - rnd(i + 49) * 30, 'palm', 1200 + rnd(i + 89) * 400, i + 90] as [number, number, 'palm', number, number]),
	...Array.from({length: 20}, (_, i) => [-200 + i * 13 + rnd(i + 3) * 9, 12 + rnd(i + 33) * 6, 'bush', 1 + rnd(i + 63) * 0.8, i] as [number, number, 'bush', number, number]),
	...Array.from({length: 10}, (_, i) => [-120 + i * 15 + rnd(i + 13) * 9, 12.5 + rnd(i + 23) * 5, 'banana', 1 + rnd(i + 73) * 0.5, i] as [number, number, 'banana', number, number]),
	[-30, -8.5, 'bush', 1.3, 1],
	[-46, -10, 'banana', 1.2, 2],
	[-66, -9, 'bush', 1.6, 3],
	[13, -9.5, 'banana', 1.15, 4],
	[17, -12, 'bush', 1.4, 5],
	[-14, -10.5, 'banana', 0.9, 6],
];
const house = (sc: Scene3, x: number, z: number, wdt: number, dep: number, h: number, c: string, roof?: string) => {
	const g = -H_E;
	sc.box({p: [x, g, z], s: [wdt, h, dep], c, top: roof ? c : '#d8d4c8'});
	for (let i = 0; i < Math.floor(wdt / 3); i++) sc.box({p: [x - wdt / 2 + 1.6 + i * 3, g + h * 0.4, z - dep / 2 - 0.02], s: [1.0, 1.1, 0.06], c: '#3b4752', noEdge: true, dz: -0.1});
	if (roof) {
		const y0 = g + h;
		const y1 = g + h + wdt * 0.28;
		const x0 = x - wdt / 2 - 0.4;
		const x1 = x + wdt / 2 + 0.4;
		const z0 = z - dep / 2 - 0.5;
		const z1 = z + dep / 2 + 0.5;
		sc.quad(
			[
				[x0, y0, z0],
				[x, y1, z0],
				[x, y1, z1],
				[x0, y0, z1],
			],
			roof,
		);
		sc.quad(
			[
				[x1, y0, z0],
				[x, y1, z0],
				[x, y1, z1],
				[x1, y0, z1],
			],
			roof,
		);
		sc.poly(
			[
				[x0 + 0.4, y0, z0 + 0.5],
				[x, y1, z0 + 0.5],
				[x1 - 0.4, y0, z0 + 0.5],
			],
			c,
		);
	}
};
const slope = (sc: Scene3, side: number, c: string, dz: number) =>
	sc.quad(
		[
			[-700, -H_E, side * 4.2],
			[700, -H_E, side * 4.2],
			[700, 0, side * 2.6],
			[-700, 0, side * 2.6],
		],
		c,
		{ground: true, edge: null, dz},
	);
const ground = (sc: Scene3, camX: number) => {
	quadXZ(sc, -700, 700, -200, 700, '#7da157', 4000, -H_E);
	quadXZ(sc, -700, 700, 4.2, 6.8, '#a7714d', 3900, -H_E);
	quadXZ(sc, -700, 700, -6.0, -4.2, '#a7714d', 3900, -H_E);
	quadXZ(sc, -60, 80, -8.8, -6.0, '#b0805a', 3850, -H_E); // the path the phone stands on
	slope(sc, 1, '#85817a', 3800);
	slope(sc, -1, '#918c84', 3700);
	quadXZ(sc, -700, 700, -2.6, 2.6, '#8e8b85', 3000);
	quadXZ(sc, -700, 700, -1.75, 1.75, '#9a968f', 2900);
	// the sleepers (concrete) near the camera, and the rails
	for (let x = Math.ceil((camX - 130) / 0.6) * 0.6; x < camX + 60; x += 0.6) quadXZ(sc, x, x + 0.26, -1.38, 1.38, '#a6a49e', 1500, 0.05);
	for (let x = -600; x < 300; x += 6)
		for (const dz of [-GAUGE, GAUGE]) {
			sc.line([x, RAIL_Y - 0.02, dz], [x + 6, RAIL_Y - 0.02, dz], '#7c7f84', 2, {worldW: 0.075, ground: true, dz: 600});
			sc.line([x, RAIL_Y, dz], [x + 6, RAIL_Y, dz], '#d9dcdf', 1, {worldW: 0.03, ground: true, dz: 590});
		}
};
const props = (sc: Scene3) => {
	house(sc, -44, 30, 11, 8, 3.4, '#e9d8a6', '#a8482c');
	house(sc, -8, 34, 9, 7, 3.1, '#c9e0d4');
	house(sc, 22, 28, 10, 8, 3.6, '#f0c9b8', '#9c4a30');
	house(sc, -92, 26, 12, 9, 3.3, '#ece6d6', '#a8482c');
	house(sc, -30, -40, 10, 8, 3.2, '#f2e3b3', '#9c4a30');
	// the overhead line: masts on the far side, the arms, the wire
	for (let x = -350; x <= 120; x += 50) {
		sc.line([x, gy(3.1), 3.1], [x, 7.4, 3.1], '#78818a', 2, {worldW: 0.28});
		sc.line([x, 6.6, 3.1], [x, 6.6, -0.3], '#78818a', 2, {worldW: 0.12});
		sc.line([x, 6.0, 3.1], [x, 5.62, 0.2], '#78818a', 1, {worldW: 0.06});
		if (x + 50 <= 120) {
			sc.line([x, 5.6, 0], [x + 50, 5.6, 0], '#3a3d40', 1, {worldW: 0.025});
			sc.line([x, 6.6, 0], [x + 50, 6.6, 0], '#3a3d40', 1, {worldW: 0.025});
		}
	}
	FLORA.forEach(([x, z, kind, s, seed]) => sc.sprite([x, gy(z), z], () => (kind === 'palm' ? <Palm h={s} bend={(rnd(seed + 7) - 0.5) * 300} seed={seed} /> : kind === 'banana' ? <Banana s={s} /> : <Bush s={s} />)));
};
const SKY = (
	<defs>
		<linearGradient id="c5Sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#b6d1e6" />
			<stop offset="1" stopColor="#ecf1ee" />
		</linearGradient>
	</defs>
);
const sceneOf = (t: number, cam: Cam3) => {
	const sc = makeScene(cam, ENV);
	ground(sc, cam.pos[0]);
	props(sc);
	train(sc, t, cam.pos[0]);
	const m = manAt(t);
	// he is drawn before the train's parts (it is always over or in front of him from here)
	sc.sprite([m.x, gy(m.z) + 0.05, m.z], () => m.draw, {dz: m.lying ? 6 : 0});
	return sc;
};
export const RailScene: React.FC<{t: number; cam: Cam3}> = ({t, cam}) => (
	<g>
		{SKY}
		<rect x={-600} y={-600} width={3120} height={2280} fill="url(#c5Sky)" />
		{sceneOf(t, cam).render()}
	</g>
);

// ------------------------------------------------------------------------------------------ the camera -----
const PC: V3 = [7, 0.85, -7]; // the bystander, on the path at the foot of the bank (the phone at eye height)
const look = (aim: V3, t: number, fl: number, wob = 1): Cam3 => {
	const dx = aim[0] - PC[0];
	const dy = aim[1] - PC[1];
	const dz = aim[2] - PC[2];
	const yaw = Math.atan2(dx, dz) + wob * (0.006 * Math.sin(t * 1.7) + 0.004 * Math.sin(t * 4.3 + 2));
	const pitch = -Math.atan2(dy, Math.hypot(dx, dz)) + wob * 0.005 * Math.sin(t * 2.3 + 1);
	return {pos: PC, yaw, pitch, fl};
};
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// following him as he walks; then it takes in the train behind him; then it zooms in on him under the train
const camWalk = (t: number): Cam3 => {
	const m = manAt(Math.min(t, T_N));
	const k = sstep(span(t, T_N - 3, T_N + 0.2));
	return look(lerpV([m.x - 3.5, 0.95, 0.4], [X_LIE - 6, 1.3, 0], k), t, lerp(1350, 1300, k));
};
const UNDER_AIM: V3 = [X_LIE - 0.8, 0.55, 0.3];
const UNDER_FL = 1500;
const camUnder = (t: number): Cam3 => look(UNDER_AIM, t, UNDER_FL, 1.4);
const camAfter = (t: number): Cam3 => {
	const m = manAt(t);
	const k = sstep(span(t, T_UP - 0.5, T_UP + 1));
	return look(lerpV(UNDER_AIM, [m.x - 0.5, gy(m.z) + 0.95, m.z], k), t, lerp(UNDER_FL, 1350, k));
};

export const RAIL_INFO: FootageInfo = {kind: 'phone', n: 5, place: 'КЕРАЛА'};

// ------------------------------------------------------------------------------------------- the marks -----
const P2 = (cam: Cam3, p: V3): [number, number] | null => {
	const q = project(cam, p);
	return q ? [q[0], q[1]] : null;
};
const scr = (cam: Cam3, p: V3): [number, number] => P2(cam, p) ?? [960, 540];
type Marks = {kind: 'man' | 'late' | 'under' | 'held'; mf: number; at?: number};
const RailMarks: React.FC<{t: number; cam: Cam3; marks: Marks}> = ({t, cam, marks}) => {
	const els: React.ReactNode[] = [];
	const f = marks.mf;
	const m = manAt(t);
	const ringAt = (p: V3, r: number, ry = r) => {
		const q = project(cam, p);
		return q ? ring(q[0], q[1], (cam.fl * r) / q[2] + 14, (cam.fl * ry) / q[2] + 14) : null;
	};
	if (marks.kind === 'man') {
		const a = w(24, 'мужчина');
		const b = w(24, 'говорит');
		const r1 = ringAt([m.x, 0.95, m.z], 0.9, 1.1);
		if (r1 && f >= a && f < b) els.push(<Marker key="m" paths={[r1]} p={span(f, a, a + 12)} w={7} color={YEL} />);
		const r2 = ringAt([m.x + 0.1, 1.55, m.z], 0.32);
		if (r2 && f >= b) els.push(<Marker key="ph" paths={[r2]} p={span(f, b, b + 10)} w={7} />);
	}
	if (marks.kind === 'late') {
		// on the freeze: the train right behind him; jumping aside — no time (it all goes when the picture runs on)
		const a = w(25, 'отскочить');
		const b = w(25, 'поздно');
		const o = 1 - span(f, fU, fU + 8);
		const g = (x: number, z: number) => P2(cam, [x, gy(z) + 0.25, z]);
		if (f >= a && o > 0) {
			const pts = [g(X_LIE, -0.3), g(X_LIE + 0.4, -1.5), g(X_LIE + 0.8, -2.9)].filter(Boolean) as [number, number][];
			if (pts.length === 3) els.push(<Marker key="j" paths={arrow(pts, 30)} p={span(f, a, a + 10)} w={8} color={YEL} o={o} />);
			const c = g(X_LIE + 0.5, -1.8);
			if (c && f >= a + 12)
				els.push(<Marker key="x" paths={[`M ${c[0] - 34},${c[1] - 34} L ${c[0] + 34},${c[1] + 34}`, `M ${c[0] + 34},${c[1] - 34} L ${c[0] - 34},${c[1] + 34}`]} p={span(f, a + 12, a + 20)} w={11} o={o} />);
		}
		const tr = ringAt([noseX(t) - 2, 2.4, 0], 2.4, 2.2);
		if (tr && f >= b - 4 && o > 0) els.push(<Marker key="tr" paths={[tr]} p={span(f, b - 4, b + 8)} w={8} o={o} />);
	}
	if (marks.kind === 'held') {
		const r = ringAt([X_LIE, 0.2, 0], 1.3, 0.35);
		if (r && marks.at !== undefined && f >= marks.at) els.push(<Marker key="h" paths={[r]} p={span(f, marks.at, marks.at + 10)} w={7} />);
	}
	if (marks.kind === 'under') {
		const r = ringAt([X_LIE, 0.2, 0], 1.3, 0.35);
		if (r) els.push(<Marker key="u" paths={[r]} p={span(f, 6, 18)} w={7} o={1 - span(f, fFF - 6, fFF + 6)} />);
	}
	return <g>{els}</g>;
};

// the coaches go by: «ВАГОН n из 12»
const CoachCount: React.FC<{f: number; at: number; t: number}> = ({f, at, t}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 10));
	const n = coachOver(t);
	return (
		<g transform={`translate(1540,330) scale(${p})`} opacity={p}>
			<rect x={-200} y={-80} width={400} height={170} rx={20} fill="#fff" stroke={INK} strokeWidth={7} />
			<text x={-170} y={-22} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={INK}>
				ВАГОН
			</text>
			<text x={-170} y={66} fontFamily={HEAVY} fontWeight={900} fontSize={96} fill={RED}>
				{n === 0 ? '—' : n}
			</text>
			<text x={170} y={66} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={INK}>
				{`из ${N_C}`}
			</text>
			{Array.from({length: N_C}, (_, i) => (
				<rect key={i} x={30 + (i % 6) * 26} y={-50 + Math.floor(i / 6) * 26} width={20} height={20} rx={4} fill={i < n ? RED : '#e4e1d8'} stroke={INK} strokeWidth={2} />
			))}
		</g>
	);
};

// the cross-section under a coach (seen along the track, between its bogies): the boxes and brakes that hang under the
// floor, the rails, the man flat on the sleepers between them — and the outline of a bigger body that would not fit.
// Shot 27; the rule in the classroom reuses it
export const UnderCoach: React.FC<{f: number; at: number; thin: number; x?: number; y?: number; s?: number}> = ({f, at, thin, x = 1160, y = 236, s = 1}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const pt = sstep(c01((f - thin) / 12));
	const M = 200; // px per metre
	const X = (v: number) => 350 + v * M;
	const Y = (h: number) => 478 - h * M;
	const box = (v0: number, v1: number, h0: number, h1: number, c: string, sw = 3) => <rect x={X(v0)} y={Y(h1)} width={(v1 - v0) * M} height={(h1 - h0) * M} fill={c} stroke={INK} strokeWidth={sw} />;
	return (
		<g transform={`translate(${x},${y}) scale(${s * p})`} opacity={p}>
			<rect x={0} y={0} width={700} height={540} rx={20} fill="#f7f5ef" stroke={INK} strokeWidth={7} />
			<text x={350} y={52} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={38} fill={INK}>
				ПОД ВАГОНОМ
			</text>
			<clipPath id="c5cut">
				<rect x={8} y={68} width={684} height={464} rx={14} />
			</clipPath>
			<g clipPath="url(#c5cut)">
				<rect x={0} y={0} width={700} height={540} fill="#e6ecef" />
				{/* the ballast, a sleeper, the rails */}
				<rect x={0} y={Y(-0.02)} width={700} height={100} fill="#9a968f" />
				{box(-1.38, 1.38, -0.1, 0, '#a6a49e', 2)}
				{[-1, 1].map((sx) => (
					<path
						key={sx}
						d={`M ${X(sx * GAUGE - 0.07)},${Y(0)} L ${X(sx * GAUGE + 0.07)},${Y(0)} L ${X(sx * GAUGE + 0.02)},${Y(0.04)} L ${X(sx * GAUGE + 0.02)},${Y(0.13)} L ${X(sx * GAUGE + 0.04)},${Y(0.17)} L ${X(sx * GAUGE - 0.04)},${Y(0.17)} L ${X(sx * GAUGE - 0.02)},${Y(0.13)} L ${X(sx * GAUGE - 0.02)},${Y(0.04)} Z`}
						fill="#55585d"
						stroke={INK}
						strokeWidth={2}
					/>
				))}
				{/* the coach: the floor, the frame under it and what hangs from the frame */}
				{box(-1.62, 1.62, 1.25, 2.2, COACH_BLUE)}
				{box(-1.5, 1.5, 0.95, 1.25, UNDER)}
				{box(-0.8, 0.8, 0.5, 0.95, RED)}
				{box(0.95, 1.3, 0.56, 0.95, RED)}
				{box(-1.32, -1.0, 0.6, 0.95, RED)}
				{/* the man, seen from his head: his back, the head in front */}
				<rect x={X(-0.24)} y={Y(0.22)} width={0.48 * M} height={0.22 * M} rx={0.09 * M} fill={MAN.shirt} stroke={INK} strokeWidth={3} />
				<circle cx={X(0)} cy={Y(0.1)} r={0.1 * M} fill={MAN.skin} stroke={INK} strokeWidth={3} />
				<path d={`M ${X(-0.1)},${Y(0.1)} A ${0.1 * M},${0.1 * M} 0 0 1 ${X(0.1)},${Y(0.1)} Z`} fill={MAN.hair} />
				{/* the room left over him */}
				<g opacity={1 - pt}>
					<path d={`M ${X(0.42)},${Y(0.25)} L ${X(0.42)},${Y(0.47)}`} stroke={GREEN} strokeWidth={6} />
					<path
						d={`M ${X(0.42) - 12},${Y(0.25) - 14} L ${X(0.42)},${Y(0.25)} L ${X(0.42) + 12},${Y(0.25) - 14} M ${X(0.42) - 12},${Y(0.47) + 14} L ${X(0.42)},${Y(0.47)} L ${X(0.42) + 12},${Y(0.47) + 14}`}
						stroke={GREEN}
						strokeWidth={6}
						fill="none"
						strokeLinecap="round"
					/>
				</g>
				{/* a bigger body would not fit */}
				<g opacity={pt}>
					<rect x={X(-0.36)} y={Y(0.6)} width={0.72 * M} height={0.6 * M} rx={0.22 * M} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="16 11" />
					<path d={`M ${X(0.1) - 34},${Y(0.55) - 34} l 68,68 M ${X(0.1) + 34},${Y(0.55) - 34} l -68,68`} stroke={RED} strokeWidth={11} strokeLinecap="round" />
				</g>
			</g>
			<text x={X(-1.5)} y={Y(1.25) - 22} fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#fff">
				ВАГОН
			</text>
			<g transform={`translate(${X(-1.62)},${Y(0.82)})`}>
				<rect x={-10} y={-40} width={200} height={80} rx={12} fill="#fff" stroke={RED} strokeWidth={5} />
				<text x={90} y={-6} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={26} fill={RED}>
					ТОРМОЗА
				</text>
				<text x={90} y={26} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={26} fill={RED}>
					И ЖЕЛЕЗО
				</text>
			</g>
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ shots -----
export const S24: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const cam = camWalk(t);
	const m = manAt(t);
	const hq = scr(cam, [m.x, 2.1, m.z]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g24" info={RAIL_INFO} t={t} tilt={0.5 * Math.sin(t * 0.8)} over={<RailMarks t={t} cam={cam} marks={{kind: 'man', mf: f}} />}>
					<RailScene t={t} cam={cam} />
				</Footage>
				<Tag f={f} at={w(24, 'говорит') + 4} x={hq[0]} y={Math.max(150, hq[1] - 90)} text="ГОВОРИТ ПО ТЕЛЕФОНУ" rot={-3} />
			</svg>
			<CaseCard f={f} n={5} place="kannur" name="КАННУР, КЕРАЛА, ИНДИЯ" date="ДЕКАБРЬ 2024" cam="phone" pinAt={Math.max(14, w(24, 'индия'))} dateAt={w(24, 'декабрь')} out={w(24, 'мужчина') - 12} />
		</AbsoluteFill>
	);
};

export const S25: React.FC = () => {
	const f = useCurrentFrame();
	const t = at25(f);
	const frozen = f >= fF && f < fU;
	const cam = frozen ? camWalk(T_F) : camWalk(t);
	const slow = f >= fU && f < fE;
	const m = manAt(t);
	const mq = scr(cam, [m.x, 2.2, 0]);
	const tq = scr(cam, [noseX(t) - 3, 4.6, 0]);
	const pip = span(f, fD + 20, fD + 30);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g25" info={RAIL_INFO} t={t} tilt={frozen ? 0 : 0.5 * Math.sin(t * 0.8)} over={<RailMarks t={t} cam={cam} marks={{kind: 'late', mf: f}} />}>
					<RailScene t={t} cam={cam} />
				</Footage>
				<Tag f={f} at={w(25, 'поезд') + 2} x={tq[0]} y={Math.max(150, tq[1] - 40)} text="ПОЕЗД" to={fF - 2} />
				{frozen && <FreezeBadge f={f} at={fF} label="СТОП-КАДР" x={1560} y={150} />}
				{frozen && <Tag f={f} at={w(25, 'поздно') - 2} x={mq[0] + 40} y={Math.max(150, mq[1] - 130)} text="ПОЗДНО" size={64} rot={-4} />}
				{slow && <ReplayBadge f={f} at={fU} label="ЗАМЕДЛЕНО" speed="×0,4" x={1540} y={150} />}
				<GogaPip id="g25g" f={G(25) + f} p={pip} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

export const S26: React.FC = () => {
	const f = useCurrentFrame();
	const t = at26(f);
	const cam = camUnder(t);
	const ff = f >= fFF;
	const e = 0.5 + 0.5 * Math.sin(f * 0.9);
	const shake: [number, number] = [3.5 * Math.sin(f * 1.9) * e, 2.5 * Math.sin(f * 2.7 + 1)];
	const uq = scr(cam, [X_LIE + 1, 0.3, 0]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g26" info={RAIL_INFO} t={t} jitter={shake} over={<RailMarks t={t} cam={cam} marks={{kind: 'under', mf: f}} />}>
					<RailScene t={t} cam={cam} />
				</Footage>
				<Tag f={f} at={10} x={uq[0] + 60} y={Math.min(860, uq[1] + 120)} text="ОН ЗДЕСЬ" to={fFF - 6} />
				{ff && <ReplayBadge f={f} at={fFF} label="ПЕРЕМОТКА" speed={`×${Math.round(FF)}`} x={1540} y={150} />}
				<CoachCount f={f} at={w(26, 'вагон') - 2} t={t} />
				<GogaPip id="g26g" f={G(26) + f} p={span(f, 0, 10) * (1 - span(f, L(26) - 8, L(26)))} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, 0.1]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

export const S27: React.FC = () => {
	const f = useCurrentFrame();
	const t = at27(f);
	const back = f >= fR;
	const k = back ? sstep(c01((f - fR) / 12)) : 0;
	const live = camAfter(T27_0 + Math.min(f, fR) / 30);
	const u = camUnder(T_X);
	const cam: Cam3 = back ? {...live, yaw: lerp(live.yaw ?? 0, u.yaw ?? 0, k), pitch: lerp(live.pitch ?? 0, u.pitch ?? 0, k), fl: lerp(live.fl, u.fl, k)} : live;
	const rew = f >= fR && f < fR + 12 ? 1 - (f - fR) / 12 : 0;
	const pip = span(f, w(27, 'встаёт') + 4, w(27, 'встаёт') + 14) * (1 - span(f, fR - 8, fR));
	const pip2 = span(f, w(27, 'щуплый') - 4, w(27, 'щуплый') + 6);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g27" info={RAIL_INFO} t={t} tilt={back ? 0 : 0.5 * Math.sin(t * 0.8)} over={back ? <RailMarks t={t} cam={cam} marks={{kind: 'held', mf: f, at: fR + 14}} /> : null}>
					<RailScene t={t} cam={cam} />
				</Footage>
				<RewindLines t={f / 30} k={rew} />
				{back && <ReplayBadge f={f} at={fR} speed="" x={400} y={170} />}
				{f >= fR + 12 && <FreezeBadge f={f} at={fR + 12} label="СТОП-КАДР" x={400} y={280} />}
				<UnderCoach f={f} at={w(27, 'выжил') - 6} thin={w(27, 'щуплый') - 2} />
				<Tag f={f} at={w(27, 'щуплый') - 4} x={1510} y={850} text="ОЧЕНЬ ЩУПЛЫЙ" bg={GREEN} size={54} rot={-3} />
				<GogaPip id="g27g" f={G(27) + f} p={pip} face={{eyes: 'wide', mouth: 'smile', brows: 'raised', look: [-0.3, -0.1]}} armL={G_CHEEK_L} armR={G_CHEEK_R} />
				<GogaPip id="g27h" f={G(27) + f} p={pip2 * (1 - pip)} x={240} face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [0.5, -0.1]}} armL="down" armR="down" />
			</svg>
		</AbsoluteFill>
	);
};

export const RAIL_KEYS = {T_OVER, TAIL, fFF, FF};
