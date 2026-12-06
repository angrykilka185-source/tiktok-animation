// Видео 7 — Ханой, Вьетнам (28 февраля 2021): a delivery driver, Нгуен, waits in his car for a customer and hears a
// child crying: on the 12th floor of the apartment block above the street a two-year-old girl hangs from the edge of
// a balcony. He climbs onto the tin roof of the low house in front of the block and runs to stand right under the
// balcony. She falls; his foot slips on the tin — and he still catches her. A neighbour films it on a phone from a
// window across the street. Shots 33–37 (the rule is in the classroom, shot 38).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeScene, project, shade, type Cam3, type Scene3, type V3} from './r3d';
import {arrow, CaseCard, Footage, type FootageInfo, GogaPip, GREEN, HEAVY, INK, Marker, RED, ReplayBadge, ring, rnd, Tag, YEL} from './kit';
import {G_CHEEK_L, G_CHEEK_R, G_HEAD_L, G_HEAD_R} from './chobiKit';
import type {YouFace} from '../z2/kit';
import {Fig, lerpPose, run, type Look, type Pose} from './fig';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the place -----
// x — along the street, z — away from the phone (across the street), y — up
const ENV = {fog: '#d3d6d3', vis: 360, sun: [0.3, 0.8, -0.55] as V3, amb: 0.72, edge: 0.9};
const PC: V3 = [-1.5, 15.5, -16]; // the phone: at a window of the house across the street (5th floor)
const ST0 = -12; // the near kerb (the street runs along x)
const ST1 = 0; // the far kerb
const SW1 = 2.5; // the far pavement ends at the fronts of the houses
const AN_X = 6.5; // the low house in front of the block: x −6.5…6.5, two storeys, a tin roof
const FAC_Z = 12.5; // the block's front (and the low house's back)
const roofY = (z: number) => 6.8 + 0.08 * (z - SW1); // the tin roof falls a little towards the street
const FLOOR = 3;
const N_FL = 22;
const BAL_D = 1.3;
const BAL_Z = FAC_Z - BAL_D; // the front edge of the balconies (over the tin roof)
const UNITS = [-10.5, -4.5, 1.5, 7.5, 13.5];
const HER_X = 1.5;
const HER_Y = 11 * FLOOR; // the slab of her balcony, the 12th floor
const CAR_X = -4;
const CAR_Z = -1.15;
const SPOT: [number, number] = [HER_X - 0.3, BAL_Z - 0.12]; // where he stands to catch her
const CLIMB: [number, number] = [0.2, SW1 - 0.12]; // where he climbs onto the roof (the shop's window grille)

// ------------------------------------------------------------------------------------------ the clocks -----
const T33 = L(33) / 30;
// shot 36: real time; ×0.7 from a moment after she lets go till he has caught her; then real time
const fR = w(36, 'срывается'); // she lets go
const T_R = fR / 30;
const DROP = HER_Y - 0.42 - (roofY(SPOT[1]) + 1.3); // from her middle to his arms
const T_FALL = Math.sqrt((2 * DROP) / 9.8);
const T_C = T_R + T_FALL; // he catches her
const SLOW = 0.7;
const fS0 = fR + 6;
const fC = Math.round(fS0 + ((T_C - (T_R + 6 / 30)) / SLOW) * 30);
const K36: [number, number][] = [
	[0, 0],
	[fS0, fS0 / 30],
	[fC, T_C],
];
const at36 = (f: number) => pw(f, K36);
const T_SLIP = at36(w(36, 'поскальзывается') - 2); // his foot goes on the wet tin
const T37_0 = at36(L(36));

// ---------------------------------------------------------------------------------------- the people -----
const NG: Look = {shirt: '#3d6b58', shirtD: '#2f5646', pants: '#2c3340', skin: '#c99a70', hair: '#17120e', shoes: '#222226'};
const GIRL = {dress: '#f0679a', dressD: '#c24e7a', skin: '#ebbb96', hair: '#1f1712'};
// a two-year-old seen from behind (cm, about 85 tall): hanging from her hands at 0,0 (the body below); falling and
// held — turned about her middle
const Girl: React.FC<{mode: 'hang' | 'fall' | 'held'; t: number; rot?: number}> = ({mode, t, rot = 0}) => {
	const kick = Math.sin(t * 6.5);
	const flail = Math.sin(t * 9);
	const arms =
		mode === 'hang'
			? 'M -8,27 L -7,12 L -6,0 M 8,27 L 7,12 L 6,0'
			: mode === 'fall'
				? `M -8,27 L -18,${15 + flail * 4} L -25,${4 + flail * 6} M 8,27 L 18,${15 - flail * 4} L 24,${3 - flail * 6}`
				: 'M -8,27 L -14,38 L -10,48 M 8,27 L 14,38 L 10,48';
	const fig = (
		<g>
			<path d={`M -5,56 L ${-6 + kick * 5},84 M 5,56 L ${6 - kick * 5},84`} stroke={GIRL.skin} strokeWidth={7} strokeLinecap="round" fill="none" />
			<path d="M -9,24 L 9,24 L 15,60 L -15,60 Z" fill={GIRL.dress} stroke={GIRL.dressD} strokeWidth={1.5} strokeLinejoin="round" />
			<path d={arms} stroke={GIRL.skin} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx={0} cy={17} r={9.5} fill={GIRL.hair} />
		</g>
	);
	if (mode === 'hang') return fig;
	return <g transform={`rotate(${rot}) translate(0,-42)`}>{fig}</g>;
};
// the girl: where she is (world; hanging — her hands; else — her middle) and how
const HANG: V3 = [HER_X, HER_Y + 0.02, BAL_Z - 0.05];
type GirlS = {p: V3; mode: 'hang' | 'fall' | 'held'; rot: number};
const girlAt = (shot: number, t: number): GirlS => {
	if (shot < 36 || t < T_R) return {p: HANG, mode: 'hang', rot: 0};
	if (shot === 36 && t < T_C) {
		const tau = t - T_R;
		return {p: [HER_X, HER_Y - 0.42 - 4.9 * tau * tau, BAL_Z - 0.05], mode: 'fall', rot: 25 * tau + 8 * Math.sin(tau * 5)};
	}
	// in his arms: down with him as he falls back
	const k = shot === 36 ? sstep(c01((t - T_C) / 0.5)) : 1;
	const sy = roofY(SPOT[1]);
	return {p: [lerp(HER_X, SPOT[0] + 0.32, k), lerp(sy + 1.3, sy + 0.62, k), SPOT[1] - 0.02], mode: 'held', rot: lerp(0, -78, k)};
};
const CLIMBING: Pose = {armF: [172, 0], armB: [164, 6], legF: [72, -104], legB: [22, -44], body: 0, head: -18};
const READY: Pose = {armF: [160, 12], armB: [150, 12], legF: [14, -6], legB: [-12, -6], body: -8, head: -40};
const SLIPPING: Pose = {armF: [166, 6], armB: [158, 8], legF: [58, -4], legB: [-6, -34], body: -22, head: -36};
const CATCH: Pose = {armF: [96, 62], armB: [84, 60], legF: [56, -10], legB: [12, -40], body: -30, head: -10};
const SIT: Pose = {armF: [62, 76], armB: [54, 76], legF: [84, -12], legB: [80, -24], body: -14, head: 6};
type NgS = {p: V3; draw: React.ReactNode; inCar?: boolean; lookUp?: number};
// in the car (shots 33–34): only his head and shoulders in the open window; he looks up at the crying
const ngCar = (t: number): NgS => {
	const k = sstep(c01((t - (w(33, 'слышит') + 8) / 30) / 0.5));
	return {p: [CAR_X + 0.15, 0.98, CAR_Z - 0.62], inCar: true, lookUp: k, draw: null};
};
const ngAt = (shot: number, t: number): NgS => {
	if (shot <= 34) return ngCar(t);
	const sy = roofY(SPOT[1]);
	if (shot === 35) {
		// up the grille onto the roof, then running back along it to under the balcony
		if (t < 1.1) {
			const k = t / 1.1;
			const ph = Math.sin(t * 9);
			return {
				p: [CLIMB[0], lerp(roofY(SW1) - 2.1, roofY(SW1) - 0.5, sstep(k)), CLIMB[1]],
				draw: <Fig view="back" pose={{...CLIMBING, armF: [172 - ph * 10, 0], armB: [164 + ph * 10, 6]}} look={NG} face="none" />,
			};
		}
		if (t < 1.35) return {p: [CLIMB[0], roofY(SW1 + 0.15), SW1 + 0.15], draw: <Fig view="back" pose={lerpPose(CLIMBING, READY, 0.3)} hipsY={50} look={NG} face="none" />};
		const d = (t - 1.35) * 3.2;
		const len = Math.hypot(SPOT[0] - CLIMB[0], SPOT[1] - SW1 - 0.15);
		if (d < len) {
			const k = d / len;
			const z = lerp(SW1 + 0.15, SPOT[1], k);
			return {p: [lerp(CLIMB[0], SPOT[0], k), roofY(z), z], draw: <Fig view="back" pose={run(d * 2.4, 0.8)} look={NG} face="none" />};
		}
		const u = (d - len) / 3.2;
		return {p: [SPOT[0], sy, SPOT[1]], draw: <Fig pose={lerpPose({...READY, armF: [40, 40], armB: [30, 40], head: -10}, READY, sstep(c01(u / 0.5)))} look={NG} face="none" />};
	}
	if (shot === 36) {
		if (t < T_SLIP) return {p: [SPOT[0] + 0.04 * Math.sin(t * 3), sy, SPOT[1]], draw: <Fig pose={READY} look={NG} face="none" />};
		if (t < T_C) {
			const k = sstep(c01((t - T_SLIP) / 0.25));
			return {p: [SPOT[0], sy, SPOT[1]], draw: <Fig pose={lerpPose(READY, SLIPPING, k)} hipsY={lerp(90, 74, k)} look={NG} face="none" />};
		}
		const k = sstep(c01((t - T_C) / 0.5));
		const pose = k < 0.5 ? lerpPose(SLIPPING, CATCH, k * 2) : lerpPose(CATCH, SIT, (k - 0.5) * 2);
		return {p: [SPOT[0], sy, SPOT[1]], draw: <Fig pose={pose} hipsY={lerp(74, 20, k)} look={NG} face="none" />};
	}
	return {p: [SPOT[0], sy, SPOT[1]], draw: <Fig pose={SIT} hipsY={20} look={NG} face="none" />};
};

// ---------------------------------------------------------------------------------------- the scenery -----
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
// a flat panel on a facade facing the street (the −z side): windows, doors, shutters, signs
const front = (sc: Scene3, x0: number, x1: number, y0: number, y1: number, z: number, c: string, o: {edge?: string | null; dz?: number; sw?: number} = {}) =>
	sc.quad(
		[
			[x0, y0, z],
			[x1, y0, z],
			[x1, y1, z],
			[x0, y1, z],
		],
		c,
		{edge: o.edge === undefined ? null : o.edge, dz: o.dz ?? -0.05, sw: o.sw},
	);
// the apartment block: floors of balconies; some balconies are caged («tiger cages»), hers has only a rail
const CAGED = (k: number, i: number) => rnd(k * 7.3 + i * 3.1) < 0.32;
const LIT = (k: number, i: number) => rnd(k * 2.9 + i * 5.7) < 0.2;
const block = (sc: Scene3) => {
	const X0 = -16.5;
	const X1 = 16.5;
	const top = N_FL * FLOOR;
	const y0 = roofY(FAC_Z) + 0.05;
	sc.box({p: [0, y0, FAC_Z + 9], s: [X1 - X0, top - y0, 18], c: '#e6dcc4', dz: 4});
	for (let k = 4; k <= N_FL; k++) {
		const y = (k - 1) * FLOOR;
		for (let i = 0; i < UNITS.length; i++) {
			const ux = UNITS[i];
			const hers = k === 12 && ux === HER_X;
			// the balcony: the slab, the door behind, the parapet or the rail, the cage
			front(sc, ux - 1.1, ux + 1.1, y + 0.2, y + 2.45, FAC_Z - 0.01, LIT(k, i) ? '#e9d7a6' : '#56616a', {dz: 1.5});
			sc.box({p: [ux, y, BAL_Z + BAL_D / 2], s: [3.4, 0.22, BAL_D], c: '#cfc6b2', dz: 0.4});
			if (hers) {
				sc.line([ux - 1.7, y + 1.1, BAL_Z + 0.04], [ux + 1.7, y + 1.1, BAL_Z + 0.04], '#3a3d42', 2, {worldW: 0.05, dz: -0.1});
				for (let b = 0; b <= 17; b++) sc.line([ux - 1.7 + b * 0.2, y + 0.42, BAL_Z + 0.04], [ux - 1.7 + b * 0.2, y + 1.1, BAL_Z + 0.04], '#3a3d42', 1, {worldW: 0.022, dz: -0.1});
			} else if (CAGED(k, i)) {
				const zc = BAL_Z - 0.55;
				sc.line([ux - 1.7, y + 2.6, zc], [ux + 1.7, y + 2.6, zc], '#4a4d52', 1.5, {worldW: 0.04, dz: -0.2});
				sc.line([ux - 1.7, y + 0.25, zc], [ux + 1.7, y + 0.25, zc], '#4a4d52', 1.5, {worldW: 0.04, dz: -0.2});
				for (let b = 0; b <= 12; b++) sc.line([ux - 1.7 + b * 0.283, y + 0.25, zc], [ux - 1.7 + b * 0.283, y + 2.6, zc], '#4a4d52', 1, {worldW: 0.025, dz: -0.2});
				sc.box({p: [ux, y + 0.2, BAL_Z + 0.05], s: [3.4, 0.9, 0.1], c: '#ddd3bd', dz: -0.05});
			} else sc.box({p: [ux, y + 0.2, BAL_Z + 0.05], s: [3.4, 1.0, 0.1], c: '#ddd3bd', dz: -0.05});
			// a window and an air conditioner between the balconies
			if (i < UNITS.length - 1) {
				const wx = ux + 3;
				front(sc, wx - 0.6, wx + 0.6, y + 1.0, y + 2.3, FAC_Z - 0.01, LIT(k + 9, i) ? '#e9d7a6' : '#5a6670', {dz: 1.5, edge: '#cfc6b2', sw: 1.5});
				if (rnd(k * 4.1 + i) < 0.5) sc.box({p: [wx, y + 0.3, FAC_Z - 0.2], s: [0.8, 0.55, 0.36], c: '#eeeeea', dz: 0.2});
			}
		}
	}
};
// the narrow «tube houses» along the street, either side of the low house
const TUBES: [number, number, number, string][] = [
	[-10.5, 4.2, 12.5, '#e2c26c'],
	[-14.8, 4.4, 18.5, '#e9a8a0'],
	[-19.2, 4.4, 15.5, '#b9cfd8'],
	[-23.6, 4.4, 10.5, '#f0e6d2'],
	[-28, 4.4, 16.5, '#d6b48a'],
	[8.6, 4.2, 15.5, '#a9c7a2'],
	[12.9, 4.4, 11.5, '#f2d79a'],
	[17.3, 4.4, 17.5, '#e8b9c8'],
	[21.7, 4.4, 13.5, '#c8d4e0'],
	[26.1, 4.4, 9.5, '#efe0b8'],
];
const tube = (sc: Scene3, x: number, wd: number, h: number, c: string, seed: number) => {
	sc.box({p: [x, 0, SW1 + 6], s: [wd, h, 12], c, top: shade(c, 0.9)});
	const zf = SW1 - 0.01;
	front(sc, x - wd / 2 + 0.3, x + wd / 2 - 0.3, 0.2, 2.9, zf, '#8d9399', {edge: '#5d6166', sw: 1}); // the shutter
	front(sc, x - wd / 2 + 0.2, x + wd / 2 - 0.2, 3.0, 3.7, zf, rnd(seed) < 0.5 ? '#c8322a' : '#2a62a8'); // the sign
	for (let f = 1; f * 3.2 + 1 < h; f++) {
		front(sc, x - wd / 2 + 0.6, x + wd / 2 - 0.6, f * 3.2 + 0.8, f * 3.2 + 2.6, zf, '#5b6670', {edge: '#e8e4dc', sw: 2});
		sc.box({p: [x, f * 3.2 + 0.7, SW1 - 0.35], s: [wd - 0.6, 0.12, 0.7], c: shade(c, 0.85), dz: -0.1});
	}
};
// the low house: its front (a shop: shutter, sign, a window with a grille) and its tin roof (a surface: drawn first)
const annex = (sc: Scene3) => {
	const zf = SW1;
	front(sc, -AN_X, AN_X, 0, roofY(SW1), zf, '#e9e1cf', {edge: '#b8b0a0', sw: 1.5, dz: 0});
	front(sc, -4.6, 4.6, 0.15, 2.9, zf - 0.01, '#9aa0a6', {edge: '#6c7177', sw: 1.2});
	for (let i = 1; i < 12; i++) sc.line([-4.6, 0.15 + i * 0.23, zf - 0.02], [4.6, 0.15 + i * 0.23, zf - 0.02], '#7d8389', 1, {worldW: 0.02, dz: -0.06});
	front(sc, -6.2, 6.2, 3.05, 3.85, zf - 0.01, '#d23a2e');
	front(sc, -0.6, 1.0, 4.3, 5.9, zf - 0.01, '#4f5a63', {edge: '#e8e2d6', sw: 2});
	for (let b = 0; b <= 8; b++) sc.line([-0.6 + b * 0.2, 4.3, zf - 0.08], [-0.6 + b * 0.2, 5.9, zf - 0.08], '#2e3236', 1, {worldW: 0.025, dz: -0.1});
	front(sc, -4.8, -3.0, 4.3, 5.9, zf - 0.01, '#4f5a63', {edge: '#e8e2d6', sw: 2});
	front(sc, 3.4, 5.2, 4.3, 5.9, zf - 0.01, '#4f5a63', {edge: '#e8e2d6', sw: 2});
	sc.line([-AN_X, roofY(SW1) + 0.02, SW1 - 0.08], [AN_X, roofY(SW1) + 0.02, SW1 - 0.08], '#6f7c86', 2, {worldW: 0.12, dz: -0.1}); // the gutter
	// the roof: corrugated tin, the ribs down the slope
	sc.quad(
		[
			[-AN_X, roofY(SW1), SW1],
			[AN_X, roofY(SW1), SW1],
			[AN_X, roofY(FAC_Z), FAC_Z],
			[-AN_X, roofY(FAC_Z), FAC_Z],
		],
		'#8ea6b6',
		{ground: true, edge: null, dz: 5},
	);
	for (let i = 1; i < 52; i++) {
		const x = -AN_X + i * 0.25;
		sc.line([x, roofY(SW1) + 0.01, SW1], [x, roofY(FAC_Z) + 0.01, FAC_Z], i % 2 ? '#7c94a4' : '#a5bac7', 1, {ground: true, worldW: 0.05});
	}
};
// a scooter (cm, side view, the wheels on 0)
const Scooter: React.FC<{c: string; flip?: boolean}> = ({c, flip}) => (
	<g transform={flip ? 'scale(-1,1)' : undefined}>
		<circle cx={-62} cy={-24} r={24} fill="#1d1e22" />
		<circle cx={64} cy={-24} r={24} fill="#1d1e22" />
		<path d="M -90,-50 Q -80,-86 -20,-84 L 30,-80 L 46,-40 L -40,-38 Z" fill={c} />
		<path d="M -76,-88 L -10,-90 L -6,-80 L -70,-78 Z" fill="#24262a" />
		<path d="M 40,-44 L 62,-120 M 50,-122 L 76,-120" stroke="#3a3d42" strokeWidth={8} strokeLinecap="round" />
		<path d="M 54,-108 Q 80,-104 84,-70 L 70,-40 L 52,-42 Z" fill={c} />
	</g>
);
const SCOOTERS: [number, number, string, boolean][] = [
	[-9.6, 1.0, '#c23a32', false],
	[-8.3, 1.2, '#2c4f86', true],
	[-1.2, 1.1, '#e8e4dc', false],
	[1.4, 1.0, '#1f2024', true],
	[3.1, 1.2, '#b9852f', false],
	[5.2, 1.0, '#6a9a4f', true],
	[10.6, 1.1, '#2a2b2f', false],
	[14.4, 1.0, '#a13a6a', true],
];
// a street tree (cm)
const StreetTree: React.FC<{h: number; seed: number}> = ({h, seed}) => {
	const H = h * 100;
	return (
		<g>
			<path d={`M -16,0 L -10,${-H * 0.55} L 10,${-H * 0.55} L 16,0 Z`} fill="#5d4a3a" />
			{Array.from({length: 11}, (_, i) => {
				const a = rnd(seed + i) * Math.PI * 2;
				const r = Math.sqrt(rnd(seed + i * 2.1)) * 0.8;
				return <circle key={i} cx={Math.cos(a) * r * H * 0.32} cy={-H * 0.75 + Math.sin(a) * r * H * 0.2} r={H * (0.14 + 0.06 * rnd(seed + i * 3.7))} fill={i % 3 ? '#557a3e' : '#476a33'} />;
			})}
		</g>
	);
};
// the driver's car: a white saloon facing +x, glass all round, the driver's window (towards the phone) open
const car = (sc: Scene3, ng: NgS) => {
	const c = '#ecebe6';
	const x = CAR_X;
	const z = CAR_Z;
	sc.box({p: [x, 0.28, z], s: [4.5, 0.7, 1.8], c, dz: 0.2});
	sc.box({p: [x - 0.2, 0.98, z], s: [2.4, 0.55, 1.6], c: '#566676', top: shade(c, 1.04), dz: 0.1});
	for (const px of [-1.38, -0.12, 0.98]) front(sc, x + px - 0.06, x + px + 0.06, 0.98, 1.53, z - 0.81, c, {dz: -0.15});
	for (const wx of [-1.4, 1.4]) for (const wz of [-0.8, 0.8]) sc.box({p: [x + wx, 0, z + wz], s: [0.66, 0.62, 0.22], c: '#222326', noEdge: true, dz: 0.3});
	// the open window and him in it: his elbow on the sill; at the crying he leans out and looks up
	front(sc, x - 0.06, x + 0.92, 1.0, 1.5, z - 0.81, '#23282d', {dz: -0.1});
	if (ng.inCar) {
		const up = ng.lookUp ?? 0;
		sc.sprite(
			[x + 0.42, 1.0, z - 0.84],
			() => (
				<g>
					<path d="M -26,4 L -22,-28 Q 0,-38 22,-28 L 26,4 Z" fill={NG.shirt} />
					<path d={`M 14,-14 L ${34 + up * 8},${-4 - up * 6} L ${50 + up * 6},${-2 - up * 4}`} stroke={NG.shirt} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<circle cx={52 + up * 6} cy={-2 - up * 4} r={5} fill={NG.skin} />
					<g transform={`translate(${4 + up * 14},${-46 - up * 10}) rotate(${-up * 34})`}>
						<circle cx={0} cy={0} r={13} fill={NG.skin} />
						<path d="M -13,-2 C -13,-17 13,-17 13,-2 C 6,-9 -6,-9 -13,-2 Z" fill={NG.hair} />
						<circle cx={7} cy={-1} r={2} fill="#1a1410" />
					</g>
					{up < 0.5 && <rect x={-6} y={-24} width={7} height={12} rx={1.5} fill="#16161c" />}
				</g>
			),
			{fogged: false, dz: -0.3},
		);
	}
};
const street = (sc: Scene3) => {
	quadXZ(sc, -60, 60, ST0 - 3, ST0, '#a7a49c', 40); // the near pavement
	quadXZ(sc, -60, 60, ST0, ST1, '#5c5f63', 50); // the street
	for (let i = -8; i < 8; i++) quadXZ(sc, i * 7, i * 7 + 3, (ST0 + ST1) / 2 - 0.08, (ST0 + ST1) / 2 + 0.08, '#e9e6df', 10);
	quadXZ(sc, -60, 60, ST1, SW1, '#b2aca0', 45); // the far pavement (tiles)
	for (let i = 0; i < 6; i++) quadXZ(sc, -60, 60, ST1 + i * 0.42, ST1 + i * 0.42 + 0.03, '#9d978b', 30);
	quadXZ(sc, -60, 60, ST1 - 0.15, ST1, '#8d8b85', 20);
};
const wires = (sc: Scene3) => {
	const z = ST1 + 0.5;
	for (const x of [-12.5, 9.8]) {
		sc.box({p: [x, 0, z], s: [0.3, 9.5, 0.3], c: '#9c9a94'});
		sc.box({p: [x, 7.2, z - 0.25], s: [0.5, 0.7, 0.3], c: '#6d6e70'}); // a box of junctions
	}
	for (let j = 0; j < 7; j++) {
		const h = 7.0 + j * 0.22;
		const pts: V3[] = [];
		for (let i = 0; i <= 18; i++) {
			const x = -40 + i * 4.5;
			const sag = 0.5 * Math.sin(((x + 12.5) / 22.3) * Math.PI) ** 2 + 0.1 * j;
			pts.push([x, h - sag, z - 0.1 * j]);
		}
		for (let i = 0; i + 1 < pts.length; i++) sc.line(pts[i], pts[i + 1], '#2a2b2e', 1, {worldW: 0.025});
	}
	// the tangle at the pole
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * Math.PI * 2;
		sc.line([-12.5 + Math.cos(a) * 0.6, 7.4 + Math.sin(a) * 0.35, z - 0.3], [-12.5 + Math.cos(a + 2) * 0.7, 7.3 + Math.sin(a + 2) * 0.4, z - 0.3], '#2a2b2e', 1, {worldW: 0.03});
	}
};
const sceneOf = (shot: number, t: number, cam: Cam3) => {
	const sc = makeScene(cam, ENV);
	street(sc);
	block(sc);
	annex(sc);
	TUBES.forEach(([x, wd, h, c], i) => tube(sc, x, wd, h, c, i * 3.3));
	SCOOTERS.forEach(([x, z, c, flip]) => sc.sprite([x, 0, z], () => <Scooter c={c} flip={flip} />, {fogged: false}));
	[-17, 6.8, 19.5].forEach((x, i) => sc.sprite([x, 0, ST1 + 0.9], () => <StreetTree h={i === 1 ? 6.5 : 8} seed={i * 7 + 2} />, {fogged: false}));
	wires(sc);
	const ng = ngAt(shot, t);
	car(sc, ng);
	if (!ng.inCar) sc.sprite(ng.p, () => ng.draw, {fogged: false, dz: -0.2});
	const g = girlAt(shot, t);
	sc.sprite(g.p, () => <Girl mode={g.mode} t={t} rot={g.rot} />, {fogged: false, dz: -0.3});
	return sc;
};
const HanoiScene: React.FC<{shot: number; t: number; cam: Cam3}> = ({shot, t, cam}) => (
	<g>
		<defs>
			<linearGradient id="c7Sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#c9cfd1" />
				<stop offset="1" stopColor="#e4e6e2" />
			</linearGradient>
		</defs>
		<rect x={-600} y={-600} width={3120} height={2280} fill="url(#c7Sky)" />
		{sceneOf(shot, t, cam).render()}
	</g>
);

// ------------------------------------------------------------------------------------------ the camera -----
const look = (aim: V3, fl: number, t: number, wob = 1): Cam3 => {
	const dx = aim[0] - PC[0];
	const dy = aim[1] - PC[1];
	const dz = aim[2] - PC[2];
	const yaw = Math.atan2(dx, dz) + wob * (0.004 * Math.sin(t * 1.7) + 0.0025 * Math.sin(t * 4.3 + 2));
	const pitch = -Math.atan2(dy, Math.hypot(dx, dz)) + wob * 0.003 * Math.sin(t * 2.3 + 1);
	return {pos: PC, yaw, pitch, fl};
};
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const CAR_AIM: V3 = [CAR_X + 0.5, 1.2, CAR_Z];
const GIRL_AIM: V3 = [HER_X, HER_Y - 0.3, BAL_Z];
// both of them in one frame: her (top, world height) and him (bottom) between the HUD and the captions (px)
const FR_TOP = 138;
const FR_BOT = 862;
const framePair = (topY: number, botY: number, flMax: number): {aim: V3; fl: number} => {
	const ax = HER_X - 0.15;
	const az = BAL_Z - 0.06;
	const hd = Math.hypot(ax - PC[0], az - PC[2]);
	const aT = Math.atan2(topY - PC[1], hd);
	const aB = Math.atan2(botY - PC[1], hd);
	const u = 540 - FR_TOP;
	const v = FR_BOT - 540;
	// the pitch at which the top lands on FR_TOP and the bottom on FR_BOT with one focal length
	let lo = aB + 1e-4;
	let hi = aT - 1e-4;
	for (let i = 0; i < 40; i++) {
		const th = (lo + hi) / 2;
		if (u / Math.tan(aT - th) < v / Math.tan(th - aB)) lo = th;
		else hi = th;
	}
	let th = (lo + hi) / 2;
	let fl = u / Math.tan(aT - th);
	if (fl > flMax) {
		// zoom limited: keep the pair centred in the band
		fl = flMax;
		let lo2 = aB - 0.6;
		let hi2 = aT + 0.6;
		for (let i = 0; i < 40; i++) {
			const m = (lo2 + hi2) / 2;
			const yc = 540 - (fl * (Math.tan(aT - m) + Math.tan(aB - m))) / 2;
			if (yc < (FR_TOP + FR_BOT) / 2) lo2 = m;
			else hi2 = m;
		}
		th = (lo2 + hi2) / 2;
	}
	return {aim: [ax, PC[1] + hd * Math.tan(th), az], fl};
};
const HIS_FEET = roofY(SPOT[1]) - 0.15;
const WIDE = framePair(HER_Y + 0.1, HIS_FEET, 1050);
const cam33 = (f: number) => look(CAR_AIM, lerp(3000, 3300, sstep(f / L(33))), f / 30);
// shot 34: up the block from the car to her (the phone zooms out on the way and in on her)
const fTilt0 = 10;
const fTilt1 = Math.max(fTilt0 + 40, w(34, 'двенадцатом') + 8);
const cam34 = (f: number) => {
	const k = sstep(span(f, fTilt0, fTilt1));
	const aim = lerpV(CAR_AIM, GIRL_AIM, k);
	const zIn = sstep(span(f, fTilt1, fTilt1 + 34));
	const flTilt = k < 0.5 ? lerp(3300, 1500, sstep(k / 0.5)) : lerp(1500, 2200, sstep((k - 0.5) / 0.5));
	const fl = lerp(flTilt, 4300, zIn);
	return look(aim, fl, T33 + f / 30, 1.2);
};
// shot 35: on him climbing and running; then out to the whole drop, her above, him below
const cam35 = (f: number) => {
	const t = f / 30;
	const ng = ngAt(35, t);
	const k = sstep(span(f, 46, 140));
	return look(lerpV([ng.p[0], ng.p[1] + 1.0, ng.p[2]], WIDE.aim, k), lerp(2100, WIDE.fl, k), t);
};
// shot 36: the whole drop, both of them always in; it tightens as she comes down; in on him once he has her
const cam36 = (f: number) => {
	const t = at36(f);
	const g = girlAt(36, t);
	const top = g.mode === 'hang' ? HER_Y + 0.1 : g.p[1] + 0.6;
	const pr = framePair(Math.max(top, HIS_FEET + 2.6), HIS_FEET, lerp(1050, 1800, sstep(span(t, T_R + 0.3, T_C))));
	const kz = sstep(span(f, fC + 8, fC + 44));
	const aim = lerpV(pr.aim, [SPOT[0], roofY(SPOT[1]) + 0.9, SPOT[1]], kz);
	return look(aim, lerp(pr.fl, 2600, kz), t, f >= fS0 && f < fC ? 0.5 : 1);
};
const cam37 = (f: number) => look([SPOT[0] + 0.1, roofY(SPOT[1]) + 0.75, SPOT[1]], lerp(3300, 3600, sstep(f / L(37))), T37_0 + f / 30);

export const HANOI_INFO: FootageInfo = {kind: 'phone', n: 7, place: 'ХАНОЙ'};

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
// the yellow rings on the two of them in the wide shot (shots 35–36)
const herRing = (cam: Cam3, p: V3) => ringAt(cam, [p[0], p[1], p[2] - 0.1], 0.7, 0.75, 38);
const hisRing = (cam: Cam3) => ringAt(cam, [SPOT[0], roofY(SPOT[1]) + 0.9, SPOT[1]], 0.75, 1.2, 40);
// the crying from above: arcs coming down from the top of the frame
const Crying: React.FC<{f: number; at: number; to: number; x: number}> = ({f, at, to, x}) => {
	if (f < at || f > to + 8) return null;
	const o = sstep(c01((f - at) / 6)) * (1 - c01((f - to) / 8));
	return (
		<g opacity={o}>
			{[0, 1, 2].map((i) => {
				const ph = ((f - at) / 18 + i / 3) % 1;
				const r = 60 + ph * 200;
				return <path key={i} d={`M ${x - r},${60 + r * 0.35} Q ${x},${60 + r * 0.9} ${x + r},${60 + r * 0.35}`} stroke={YEL} strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - ph} />;
			})}
		</g>
	);
};
// the floor count while the phone goes up the block
const FloorBadge: React.FC<{f: number; at: number; to: number; n: number; hit: number}> = ({f, at, to, n, hit}) => {
	if (f < at || f > to + 8) return null;
	const p = sstep(c01((f - at) / 8)) * (1 - c01((f - to) / 8));
	const pop = f >= hit ? 1 + 0.25 * Math.max(0, 1 - (f - hit) / 8) : 1;
	const red = f >= hit;
	return (
		<g transform={`translate(1660,560) scale(${p * pop})`}>
			<rect x={-150} y={-62} width={300} height={124} rx={20} fill={red ? RED : '#fff'} stroke={INK} strokeWidth={6} />
			<text x={0} y={-12} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill={red ? '#fff' : INK}>
				ЭТАЖ
			</text>
			<text x={0} y={46} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={64} fill={red ? '#fff' : INK}>
				{n}
			</text>
		</g>
	);
};
// what happened to her: fractures — but alive
const GirlCard: React.FC<{f: number; at: number; broke: number; alive: number}> = ({f, at, broke, alive}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const b = sstep(c01((f - broke) / 10));
	const a = sstep(c01((f - alive) / 10));
	const zig = (x: number, y: number, ang: number) => (
		<path d="M -22,0 L -11,-9 L 0,7 L 11,-9 L 22,0" transform={`translate(${x},${y}) rotate(${ang})`} stroke={RED} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
	);
	return (
		<g transform={`translate(320,560) scale(${p})`}>
			<rect x={-200} y={-310} width={400} height={580} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
			<g transform="translate(0,-30)">
				<circle cx={0} cy={-170} r={42} fill="#f4e6ec" stroke="#b9a3ad" strokeWidth={5} />
				<path d="M -38,-122 L 38,-122 L 70,40 L -70,40 Z" fill="#fbd3e2" stroke="#c48aa2" strokeWidth={5} strokeLinejoin="round" />
				<path d="M -40,-112 L -82,-30 M 40,-112 L 82,-30 M -28,40 L -30,150 M 28,40 L 30,150" stroke="#e7c3a8" strokeWidth={18} strokeLinecap="round" />
				<g opacity={b}>
					{zig(-62, -70, 60)}
					{zig(-29, 96, 90)}
				</g>
			</g>
			<text x={0} y={180} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={RED} opacity={b}>
				ПЕРЕЛОМЫ
			</text>
			<g opacity={a}>
				<text x={-24} y={240} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={48} fill={GREEN}>
					ЖИВАЯ
				</text>
				<path d="M 76,214 l 18,20 l 34,-40" stroke={GREEN} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</g>
		</g>
	);
};
// a speech bubble (screen space) pointing at (tx, ty)
const Bubble: React.FC<{f: number; at: number; x: number; y: number; tx: number; ty: number; text: string}> = ({f, at, x, y, tx, ty, text}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 10));
	const W = text.length * 34 + 70;
	return (
		<g opacity={p}>
			<path d={`M ${x - 40},${y + 40} L ${tx},${ty} L ${x + 30},${y + 40} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<g transform={`translate(${x},${y}) scale(${p})`}>
				<rect x={-W / 2} y={-56} width={W} height={112} rx={56} fill="#fff" stroke={INK} strokeWidth={6} />
				<text x={0} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={52} fill={INK}>
					{text}
				</text>
			</g>
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ shots -----
const SHOCK: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.2]};
const WOW: YouFace = {eyes: 'wide', mouth: 'smile', brows: 'raised', look: [-0.3, -0.1]};
const HAPPY: YouFace = {eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.1]};
const Shot: React.FC<{id: string; shot: number; t: number; cam: Cam3; over?: React.ReactNode; children?: React.ReactNode}> = ({id, shot, t, cam, over, children}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<Footage id={id} info={HANOI_INFO} t={t} tilt={0.4 * Math.sin(t * 0.7)} over={over}>
				<HanoiScene shot={shot} t={t} cam={cam} />
			</Footage>
			{children}
		</svg>
	</AbsoluteFill>
);

export const S33: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const cam = cam33(f);
	const head = P2(cam, [CAR_X + 0.35, 1.5, CAR_Z - 0.82]);
	const a = w(33, 'нгуен');
	return (
		<AbsoluteFill>
			<Shot id="g33" shot={33} t={t} cam={cam} over={<Marker paths={[ringAt(cam, [CAR_X + 0.35, 1.3, CAR_Z - 0.82], 0.5, 0.42)]} p={sstep(c01((f - a) / 10))} color={YEL} w={7} />}>
				<Tag f={f} at={a - 2} x={head[0]} y={Math.max(160, head[1] - 120)} text="КУРЬЕР НГУЕН" rot={-3} to={w(33, 'детский') - 4} />
				<Crying f={f} at={w(33, 'детский') - 4} to={L(33) + 20} x={1150} />
				<Tag f={f} at={w(33, 'плач') - 4} x={1150} y={330} text="ПЛАЧ РЕБЁНКА" bg={INK} size={46} rot={2} />
			</Shot>
			<CaseCard f={f} n={7} place="hanoi" name="ХАНОЙ, ВЬЕТНАМ" date="ФЕВРАЛЬ 2021" cam="phone" pinAt={Math.max(14, w(33, 'вьетнам'))} dateAt={w(33, 'февраль')} out={w(33, 'курьер') - 12} />
		</AbsoluteFill>
	);
};

export const S34: React.FC = () => {
	const f = useCurrentFrame();
	const t = T33 + f / 30;
	const cam = cam34(f);
	const k = sstep(span(f, fTilt0, fTilt1));
	const n = Math.round(lerp(1, 12, k));
	const g = P2(cam, [HER_X, HER_Y - 0.45, BAL_Z]);
	const hands = P2(cam, [HER_X, HER_Y + 0.02, BAL_Z]);
	const a = w(34, 'двухлетняя');
	const b = w(34, 'висит');
	return (
		<Shot
			id="g34"
			shot={34}
			t={t}
			cam={cam}
			over={
				<g>
					<Marker paths={[ringAt(cam, [HER_X, HER_Y - 0.45, BAL_Z - 0.1], 0.55, 0.62)]} p={sstep(c01((f - a) / 10))} color={YEL} w={7} o={1 - span(f, b - 4, b + 4)} />
					<Marker paths={[ringAt(cam, [HER_X, HER_Y + 0.02, BAL_Z - 0.1], 0.24, 0.13)]} p={sstep(c01((f - b) / 10))} w={7} />
				</g>
			}
		>
			<Crying f={f} at={0} to={fTilt0 + 10} x={1150} />
			<FloorBadge f={f} at={fTilt0 + 6} to={a + 10} n={n} hit={fTilt1} />
			<Tag f={f} at={a - 2} x={g[0] - 260} y={g[1] + 40} text="2 ГОДА" size={52} rot={-4} to={b - 2} />
			<Tag f={f} at={w(34, 'краю') - 4} x={hands[0] + 300} y={hands[1] - 70} text="ВИСИТ НА КРАЮ" size={48} rot={3} />
			<GogaPip id="g34g" f={G(34) + f} p={span(f, b, b + 10)} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
		</Shot>
	);
};

export const S35: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const cam = cam35(f);
	const ng = ngAt(35, t);
	const roof = P2(cam, [-3, roofY(6), 6]);
	const me = P2(cam, [ng.p[0], ng.p[1] + 2.1, ng.p[2]]);
	const a = w(35, 'прямо');
	const top = P2(cam, [HER_X, HER_Y - 0.9, BAL_Z]);
	const bot = P2(cam, [SPOT[0] + 0.2, roofY(SPOT[1]) + 2.0, SPOT[1]]);
	const pd = sstep(c01((f - a) / 14));
	return (
		<Shot
			id="g35"
			shot={35}
			t={t}
			cam={cam}
			over={
				<g>
					<Marker paths={[herRing(cam, [HER_X, HER_Y - 0.45, BAL_Z]), hisRing(cam)]} p={sstep(c01((f - w(35, 'встаёт')) / 14))} color={YEL} w={6} />
					{pd > 0 && (
						<g opacity={pd}>
							<line x1={top[0]} y1={top[1]} x2={lerp(top[0], bot[0], pd)} y2={lerp(top[1], bot[1], pd)} stroke={RED} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" />
						</g>
					)}
				</g>
			}
		>
			<Tag f={f} at={w(35, 'крышу') - 4} x={Math.max(380, Math.min(1540, roof[0]))} y={Math.min(840, roof[1] + 90)} text="КРЫША СОСЕДНЕГО ДОМА" bg={INK} size={40} rot={-2} to={a - 6} />
			<Tag f={f} at={a + 4} x={Math.min(1600, me[0] + 300)} y={Math.max(170, Math.min(820, me[1] - 60))} text="ПРЯМО ПОД НЕЙ" size={48} rot={-3} />
			<GogaPip id="g35g" f={G(35) + f} p={1 - span(f, 20, 30)} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
		</Shot>
	);
};

export const S36: React.FC = () => {
	const f = useCurrentFrame();
	const t = at36(f);
	const cam = cam36(f);
	const g = girlAt(36, t);
	const gq = P2(cam, g.p);
	const feet = P2(cam, [SPOT[0] + 0.3, roofY(SPOT[1]), SPOT[1]]);
	const me = P2(cam, [SPOT[0], roofY(SPOT[1]) + 1.6, SPOT[1]]);
	const slow = f >= fS0 && f < fC;
	const fSl = w(36, 'поскальзывается');
	const [s1, s2] = arrow(
		[
			[feet[0] - 30, feet[1] + 10],
			[feet[0] + 70, feet[1] + 40],
		],
		22,
	);
	const pip = span(f, fR, fR + 10);
	return (
		<Shot
			id="g36"
			shot={36}
			t={t}
			cam={cam}
			over={
				<g>
					<Marker paths={[s1, s2]} p={sstep(c01((f - fSl) / 10))} w={8} o={1 - span(f, fC - 4, fC + 4)} />
					{f < fC && <Marker paths={[herRing(cam, g.mode === 'hang' ? [HER_X, HER_Y - 0.45, BAL_Z] : g.p)]} p={1} color={YEL} w={6} o={1 - span(f, fC - 6, fC)} />}
					{f < fSl + 6 && <Marker paths={[hisRing(cam)]} p={1} color={YEL} w={6} o={1 - span(f, fSl - 2, fSl + 6)} />}
				</g>
			}
		>
			{slow && <ReplayBadge f={f} at={fS0 + 2} label="ЗАМЕДЛЕНО" speed="×0,7" x={380} y={150} />}
			<Tag f={f} at={fR - 2} x={Math.min(1500, gq[0] + 280)} y={Math.max(260, Math.min(820, gq[1]))} text="СРЫВАЕТСЯ" size={48} rot={-3} to={fSl - 6} />
			<Tag f={f} at={fSl - 2} x={Math.max(360, feet[0] - 330)} y={Math.min(830, feet[1] - 20)} text="ПОСКАЛЬЗЫВАЕТСЯ" bg={INK} size={44} rot={2} to={fC - 2} />
			<Tag f={f} at={fC - 2} x={Math.min(1550, me[0] + 300)} y={Math.max(170, Math.min(800, me[1] - 60))} text="ЛОВИТ!" bg={GREEN} size={64} rot={-4} />
			<GogaPip id="g36g" f={G(36) + f} p={pip * (1 - span(f, fC, fC + 1))} face={SHOCK} armL={G_HEAD_L} armR={G_HEAD_R} />
			<GogaPip id="g36h" f={G(36) + f} p={span(f, fC, fC + 1)} face={WOW} armL={G_CHEEK_L} armR={G_CHEEK_R} />
		</Shot>
	);
};

export const S37: React.FC = () => {
	const f = useCurrentFrame();
	const t = T37_0 + f / 30;
	const cam = cam37(f);
	const head = P2(cam, [SPOT[0] + 0.1, roofY(SPOT[1]) + 1.05, SPOT[1]]);
	return (
		<Shot id="g37" shot={37} t={t} cam={cam}>
			<GirlCard f={f} at={w(37, 'выжила') - 6} broke={w(37, 'переломами') - 2} alive={w(37, 'живая') - 2} />
			<Bubble f={f} at={w(37, 'героем') - 2} x={Math.min(1500, head[0] + 330)} y={Math.max(180, head[1] - 230)} tx={head[0] + 40} ty={head[1] - 40} text="Я НЕ ГЕРОЙ" />
			<GogaPip id="g37g" f={G(37) + f} p={1} face={f < w(37, 'героем') ? WOW : HAPPY} armL={f < w(37, 'героем') ? G_CHEEK_L : 'down'} armR={f < w(37, 'героем') ? G_CHEEK_R : 'down'} />
		</Shot>
	);
};

export const CATCH_KEYS = {fR, fS0, fC, T_R, T_C, T_SLIP};
