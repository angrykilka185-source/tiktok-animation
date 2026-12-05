// Видео 2 — Люберцы, 19.09.2014: a CCTV camera above a crossroads. A cyclist walks his bike over the zebra; right in
// front of him a car shooting out of the side street hits a box truck; the debris flies at him — and past him; the
// truck tips over onto its side and slides at him: the corner of its roof only just touches him and knocks him over.
// He gets up and runs to help the truck's driver. Shots 10–13 (the rule is in the classroom, shot 14).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Lorry, makeScene, project, rotY, rotZ, Sedan, type Cam3, type Scene3, type V3} from './r3d';
import {Bike, Fig, lerpPose, run, STAND, walk, type Look, type Pose} from './fig';
import {arrow, CaseCard, curve, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, HEAVY, INK, Loupe, Marker, RED, ReplayBadge, ring, Tag, YEL} from './kit';
import {G_HEAD_L, G_HEAD_R} from './chobiKit';
import {c01, G, L, lerp, pw, solve, sstep, span} from './util';
import {w} from './voice';

// ----------------------------------------------------------------------------------------------- the world -----
// x — along the main road (to the right), z — away from the camera along the side street; the main road z 16…28,
// the side street x −5…5, the cyclist's zebra across the side street at z 12…15 (just in front of the crossroads).
// The camera hangs on the near right corner. The truck goes right in the near half; the car shoots down the side
// street (towards us) and rams the front left corner of the truck's cab.
const CAM: Cam3 = {pos: [7, 15, -1], yaw: -0.3, pitch: 0.6, fl: 1050}; // high on the corner house: the car shows over the truck
const C_HIT = 20; // the second of the clip when the car hits the truck
const TRUCK_Z = 20.5; // the truck goes right in the inner lane of the near half
const TRUCK_X_HIT = -5.45; // its centre at the blow (the cab's front at x −1.5)
const TRUCK_V = 9;
const SL_V = 8; // the truck's speed right after the blow (m/s), shoved sideways and on
const SL_DEC = 5;
const SL_DIR: [number, number] = [0.9477, -0.3192];
const YAW_ADD = 0.3; // its front is shoved round towards us
const PIV: V3 = [1.2, 0, 0]; // it tips over its right bottom edge (the right side faces the zebra)
const SED_X = -1.6; // the car comes down the side street (towards the camera); its right half clears the cab
const SED_V = 14;
const H: V3 = [-1.2, 0.8, TRUCK_Z + 1.0]; // where they hit (just off the cab's front left corner)

// the truck: position (the bottom centre), heading, roll
export const truckAt = (t: number) => {
	if (t <= C_HIT) return {x: TRUCK_X_HIT + TRUCK_V * (t - C_HIT), z: TRUCK_Z, yaw: Math.PI / 2, roll: 0};
	const a = t - C_HIT;
	const sa = Math.min(a, SL_V / SL_DEC);
	const s = SL_V * sa - 0.5 * SL_DEC * sa * sa;
	const r = c01((a - 0.3) / 0.7); // it tips from 0.3 s on, faster and faster, and lands at 1.0 s
	const land = a > 1.0 ? 0.06 * Math.exp(-(a - 1.0) * 7) * Math.abs(Math.sin((a - 1.0) * 18)) : 0;
	return {x: TRUCK_X_HIT + SL_DIR[0] * s, z: TRUCK_Z + SL_DIR[1] * s, yaw: Math.PI / 2 + YAW_ADD * sstep(a / 1.2), roll: (Math.PI / 2) * r * r - land};
};
// a point of the truck (its own frame: x — right, y — up, z — forward) in the world at second t
const truckPt = (t: number, q: V3): V3 => {
	const T = truckAt(t);
	let v: V3 = [q[0] - PIV[0], q[1] - PIV[1], q[2] - PIV[2]];
	v = rotZ(v, T.roll);
	v = rotY([v[0] + PIV[0], v[1] + PIV[1], v[2] + PIV[2]], T.yaw);
	return [v[0] + T.x, v[1], v[2] + T.z];
};
// the edges that come down on the zebra side: the box's top right edge and the cab's (every 25 cm)
const EDGE: V3[] = [...Array.from({length: 23}, (_, i) => [1.2, 3.4, -4 + i * 0.25] as V3), ...Array.from({length: 9}, (_, i) => [1.15, 2.85, 2.05 + i * 0.237] as V3)];
const CORNER: V3 = [1.2, 3.4, 1.6]; // the front top corner of the box: what comes nearest to him
const C_END = C_HIT + 2;
const CORNER_END = truckPt(C_END, CORNER);
// the cyclist stops just in front of where that corner comes to rest: the bike (on his far side) gets touched
const BIKE_DZ = 0.35;
const X_STOP = CORNER_END[0] + 0.3;
const BIKE_X0 = X_STOP - 0.81; // the bike's back and front (it stands 5 cm ahead of him, 1.73 m long)
const BIKE_X1 = X_STOP + 0.92;
const nearZ = (t: number) => {
	let m = 99;
	for (const q of EDGE) {
		const p = truckPt(t, q);
		if (p[0] >= BIKE_X0 && p[0] <= BIKE_X1 && p[1] < 1.1) m = Math.min(m, p[2]);
	}
	return m;
};
const CYC_Z = nearZ(C_END) + 0.1 - BIKE_DZ; // the nearest edge ends 10 cm into the bike
const X_HIT = X_STOP - 0.1875; // he brakes over 0.3 s after the blow
export const C_TOUCH = solve((t) => -nearZ(t), -(CYC_Z + BIKE_DZ), C_HIT + 0.6, C_END);

// the car: down the side street, then it glances off the cab, slows and spins
const SED_ZHIT = TRUCK_Z + 1.2 + 2.2;
export const sedanAt = (t: number) => {
	if (t <= C_HIT) return {x: SED_X, z: SED_ZHIT + SED_V * (C_HIT - t), yaw: Math.PI};
	const k = 1 - Math.pow(1 - Math.min(t - C_HIT, 1.0) / 1.0, 2);
	return {x: SED_X - 0.6 * k, z: SED_ZHIT - 2.0 * k, yaw: Math.PI + 0.7 * k};
};

// --------------------------------------------------------------------------------------- the clip's clock -----
// shot 10: he steps off the kerb on «переходит»; shot 11: the blow on «сталкиваются». In between the clock runs at a
// steady rate (≈ real time) so that he is just where he has to be when they hit.
const WALK_V = 1.25;
const X0N = -6.4;
const fW = w(10, 'переходит');
const fHit = w(11, 'сталкиваются') + 3;
const WALK_FR = L(10) - fW + fHit;
const RATE = Math.min(1.45, Math.max(0.75, (X_HIT - X0N) / WALK_V / (WALK_FR / 30)));
const C_W0 = C_HIT - (WALK_FR / 30) * RATE;
const X0 = X_HIT - WALK_V * (C_HIT - C_W0);
const t10 = (f: number) => C_W0 + ((f - fW) / 30) * RATE;
const T11_0 = t10(L(10));
const fM = Math.max(fHit + 40, w(11, 'мимо') + 8); // the debris has flown past: the slow motion ends, a freeze
const C11_END = C_HIT + 0.78;
const clock11 = (f: number) =>
	pw(f, [
		[0, T11_0],
		[fHit, C_HIT],
		[fHit + 3, C_HIT + 0.1],
		[fM, C11_END],
		[L(11), C11_END],
	]);
const fT = Math.max(40, w(12, 'задевает') + 2); // the touch, frozen
const fT2 = Math.max(fT + 36, w(12, 'чуть') + 18);
const clock12 = (f: number) =>
	pw(
		f,
		[
			[0, C11_END],
			[8, C11_END],
			[fT, C_TOUCH],
			[fT2, C_TOUCH],
		],
		0.5,
	);
const T13_0 = clock12(L(12));
const clock13 = (f: number) => T13_0 + f / 30;
const C_UP = Math.max(C_TOUCH + 1.0, clock13(w(13, 'поднимается') - 2));
const C_RUN = Math.max(C_UP + 0.85, clock13(w(13, 'помогать') - 10));

export const CROSS_INFO: FootageInfo = {kind: 'cctv', n: 2, place: 'ЛЮБЕРЦЫ', date: '19-09-2014', clock: 15 * 3600 + 41 * 60 + 20 - C_HIT, label: 'CAM 04'};

// --------------------------------------------------------------------------------------------- the debris -----
type Piece = {v: V3; c: string; w: number; h: number; spin: number; kind?: 'bar' | 'disc'};
const PIECES: Piece[] = [
	{v: [3.4, 4.4, -11], c: '#26282d', w: 70, h: 14, spin: 760, kind: 'bar'}, // a piece of the bumper: in front of his face
	{v: [0.4, 3.4, -11.5], c: '#d8dade', w: 26, h: 16, spin: 640}, // behind his back
	{v: [7.0, 1.2, -10], c: '#202226', w: 36, h: 36, spin: 1300, kind: 'disc'}, // the hubcap: rolls past his front wheel
	{v: [2.2, 6.4, -9], c: '#9aa2ad', w: 22, h: 12, spin: 900}, // over his head
	{v: [0.6, 2.2, -8], c: '#cfd3d8', w: 14, h: 10, spin: 500},
	{v: [8.5, 2.6, -7], c: '#cfd3d8', w: 12, h: 8, spin: 800},
	{v: [-1.0, 3.0, -6], c: '#3a3d44', w: 22, h: 12, spin: 600},
	{v: [5.0, 1.8, -12.5], c: '#e9ecef', w: 10, h: 8, spin: 1100},
	{v: [-0.2, 4.2, -10.5], c: '#e9ecef', w: 10, h: 8, spin: 1000},
	{v: [9.5, 3.6, -9.5], c: '#2c2e33', w: 26, h: 14, spin: 700},
];
// a piece a seconds after the blow: flying, bouncing (three times), then sliding to a stop
const pieceAt = (pc: Piece, a: number): {p: V3; ang: number} => {
	let p: V3 = [H[0], H[1], H[2]];
	let v: V3 = [pc.v[0], pc.v[1], pc.v[2]];
	let left = a;
	let spun = 0;
	for (let b = 0; b < 3; b++) {
		const T = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * p[1])) / 9.8;
		if (left <= T) return {p: [p[0] + v[0] * left, p[1] + v[1] * left - 4.9 * left * left, p[2] + v[2] * left], ang: spun + pc.spin * left};
		p = [p[0] + v[0] * T, 0, p[2] + v[2] * T];
		v = [v[0] * 0.55, -(v[1] - 9.8 * T) * 0.3, v[2] * 0.55];
		spun += pc.spin * T;
		left -= T;
	}
	const sp = Math.hypot(v[0], v[2]) || 1;
	const ts = Math.min(left, sp / 6);
	const d = sp * ts - 3 * ts * ts;
	return {p: [p[0] + (v[0] / sp) * d, 0, p[2] + (v[2] / sp) * d], ang: spun + pc.spin * 0.3 * ts};
};
const PieceShape: React.FC<{pc: Piece; ang: number}> = ({pc, ang}) =>
	pc.kind === 'disc' ? (
		<g transform={`rotate(${ang})`}>
			<ellipse cx={0} cy={-pc.h / 2} rx={pc.w / 2} ry={pc.h / 2} fill={pc.c} stroke="#8a8e96" strokeWidth={3} />
			<circle cx={0} cy={-pc.h / 2} r={pc.w / 6} fill="#8a8e96" />
		</g>
	) : pc.kind === 'bar' ? (
		<rect x={-pc.w / 2} y={-pc.h / 2} width={pc.w} height={pc.h} rx={4} fill={pc.c} transform={`rotate(${ang})`} />
	) : (
		<path d={`M ${-pc.w / 2},${pc.h / 2} L 0,${-pc.h / 2} L ${pc.w / 2},${pc.h / 3} Z`} fill={pc.c} transform={`rotate(${ang})`} />
	);

// ------------------------------------------------------------------------------------------- the cyclist -----
const CYC_LOOK: Look = {shirt: '#e0b030', shirtD: '#b88a20', pants: '#2a2c34', hair: '#3a2a1c', shoes: '#d8d8d8'};
const HOLD: Partial<Pose> = {armB: [40, 2]}; // his left hand on the handlebar
const lieAt = (t: number) => (t <= C_TOUCH ? 0 : sstep((t - C_TOUCH) / 0.4) * (1 - sstep((t - C_UP) / 0.8)));
const xAt = (t: number) => {
	if (t <= C_W0) return X0;
	if (t <= C_HIT) return X0 + WALK_V * (t - C_W0);
	const a = Math.min(t - C_HIT, 0.3);
	return X_HIT + WALK_V * a - (WALK_V / 0.6) * a * a;
};
const LIE_X = X_STOP + 0.3; // the blow shoves him on a little
// where he runs to: just off the front corner of the cab, which lies on its side now
const CAB_FRONT = truckPt(C_END, [1.15, 2.85, 3.95]);
const SPOT: [number, number] = [CAB_FRONT[0] + 0.7, Math.min(CYC_Z, CAB_FRONT[2] - 0.15)];
const RUN_T = Math.hypot(SPOT[0] - LIE_X, SPOT[1] - CYC_Z) / 3.2;
// his position and pose at second t
const cyclist = (t: number): {x: number; z: number; draw: React.ReactNode; bikeX: number; bikeFlat: number} => {
	const bikeFlat = t <= C_TOUCH ? 0 : sstep((t - C_TOUCH) / 0.35);
	const lie = lieAt(t);
	const bikeX = (t <= C_TOUCH ? xAt(t) : X_STOP + 0.25 * bikeFlat) + 0.05;
	if (t >= C_RUN) {
		const a = Math.min(1, (t - C_RUN) / RUN_T);
		const x = lerp(LIE_X, SPOT[0], a);
		const z = lerp(CYC_Z, SPOT[1], a);
		const there = a >= 1;
		const knock = Math.sin((t - C_RUN - RUN_T) * 9);
		return {
			x,
			z,
			bikeX,
			bikeFlat,
			draw: there ? (
				<Fig flip pose={{armF: [150 + 12 * knock, 14], armB: [128 - 10 * knock, 18], legF: [6, 0], legB: [-6, 0], body: -6}} look={CYC_LOOK} face="none" />
			) : (
				<Fig pose={run((t - C_RUN) * 15)} look={CYC_LOOK} face="none" />
			),
		};
	}
	const walking = t > C_W0 && t < C_HIT + 0.3;
	const ph = ((xAt(t) - X0) / 0.66) * Math.PI;
	const base: Pose = walking ? {...walk(ph, Math.min(1, (t - C_W0) * 3) * (t > C_HIT ? 1 - (t - C_HIT) / 0.3 : 1)), ...HOLD} : t > C_HIT ? {...STAND, ...HOLD, body: -7, head: -10} : {...STAND, ...HOLD};
	const fallen: Pose = {armF: [130, 20], armB: [100, 30], legF: [16, 12], legB: [-8, 24], body: 0};
	const pose = lerpPose(base, fallen, lie);
	const x = t > C_TOUCH ? lerp(X_STOP, LIE_X, sstep((t - C_TOUCH) / 0.4)) : xAt(t);
	return {
		x,
		z: CYC_Z,
		bikeX,
		bikeFlat,
		draw: (
			<g>
				{t > C_TOUCH ? null : <Bike x={5} y={-6} c="#2a2c30" />}
				<Fig y={76 * lie} rot={84 * lie} pose={pose} look={CYC_LOOK} face="none" />
			</g>
		),
	};
};

// -------------------------------------------------------------------------------------------- the scene ------
const ASPH = '#56595f';
const PAVE = '#b5b1a8';
const KERB = '#d2cec6';
const LINE = '#e8e8e2';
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
// a block of flats: a box, its windows on the faces that look at the crossroads
const flats = (sc: Scene3, x0: number, x1: number, z0: number, z1: number, floors: number, c: string, sideX?: number) => {
	const h = floors * 3 + 0.6;
	sc.box({p: [(x0 + x1) / 2, 0, (z0 + z1) / 2], s: [x1 - x0, h, z1 - z0], c, top: '#8e9094', noEdge: true});
	for (let k = 0; k < floors; k++) {
		const y = 1.1 + k * 3;
		for (let x = x0 + 1.4; x < x1 - 1.6; x += 3.1)
			sc.quad(
				[
					[x, y, z0 - 0.03],
					[x + 1.5, y, z0 - 0.03],
					[x + 1.5, y + 1.5, z0 - 0.03],
					[x, y + 1.5, z0 - 0.03],
				],
				(k * 7 + Math.round(x)) % 5 === 0 ? '#9aa6b2' : '#5f6b78',
				{edge: '#f0eee8', sw: 1.5},
			);
		if (sideX !== undefined)
			for (let z = z0 + 1.4; z < z1 - 1.6; z += 3.1)
				sc.quad(
					[
						[sideX, y, z],
						[sideX, y, z + 1.5],
						[sideX, y + 1.5, z + 1.5],
						[sideX, y + 1.5, z],
					],
					'#5f6b78',
					{edge: '#f0eee8', sw: 1.5},
				);
	}
};
const Tree: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-14} y={-260} width={28} height={260} fill="#5a4a3c" />
		<circle cx={-90} cy={-430} r={150} fill="#56704a" />
		<circle cx={90} cy={-450} r={160} fill="#4e6843" />
		<circle cx={0} cy={-560} r={170} fill="#5d784f" />
	</g>
);

type Marks = {kind: 'cyc' | 'debris' | 'tip' | 'help'; mf: number; zs: number};
export const CrossScene: React.FC<{t: number}> = ({t}) => {
	const sc = makeScene(CAM, {fog: '#c4c6c8', vis: 700, sun: [-0.45, 0.8, -0.4], amb: 0.66, edge: 1});
	// the ground: paving everywhere, a lawn, the roads, the markings
	quadXZ(sc, -140, 140, -30, 180, PAVE, 3000);
	quadXZ(sc, -60, -9, -30, 11, '#7c8a68', 2500);
	quadXZ(sc, -140, 140, 16, 28, ASPH, 2000);
	quadXZ(sc, -5, 5, -30, 16, ASPH, 2000);
	quadXZ(sc, -5, 5, 28, 180, ASPH, 2000);
	for (let x = -140; x < 140; x += 9) {
		if (x > -9 && x < 6) continue;
		for (const z of [19, 25]) quadXZ(sc, x, x + 3, z - 0.07, z + 0.07, LINE, 0, 0.01);
	}
	for (const z of [21.88, 22.12]) {
		quadXZ(sc, -140, -9, z - 0.06, z + 0.06, LINE, 0, 0.01);
		quadXZ(sc, 9, 140, z - 0.06, z + 0.06, LINE, 0, 0.01);
	}
	for (let z = -30; z < 180; z += 8) {
		if (z > 8 && z < 33) continue;
		quadXZ(sc, -0.07, 0.07, z, z + 3, LINE, 0, 0.01);
	}
	// the zebras: across the side street (near and far) and across the main road (left and right)
	for (let k = 0; k < 10; k++) {
		const x = -4.7 + k * 1.0;
		quadXZ(sc, x, x + 0.5, 12, 15, LINE, 0, 0.01);
		quadXZ(sc, x, x + 0.5, 29, 32, LINE, 0, 0.01);
	}
	for (let k = 0; k < 12; k++) {
		const z = 16.3 + k * 1.0;
		quadXZ(sc, -8.6, -5.6, z, z + 0.5, LINE, 0, 0.01);
		quadXZ(sc, 5.6, 8.6, z, z + 0.5, LINE, 0, 0.01);
	}
	quadXZ(sc, 0, 5, 10.9, 11.3, LINE, 0, 0.01); // the stop lines
	quadXZ(sc, -5, 0, 32.7, 33.1, LINE, 0, 0.01);
	// the kerbs, in pieces
	for (let x = -140; x < 140; x += 10) {
		if (x >= -5 && x < 5) continue;
		const x1 = x === -10 ? -5 : x + 10;
		for (const z of [15.9, 28.1]) sc.box({p: [(x + x1) / 2, 0, z], s: [x1 - x, 0.15, 0.2], c: KERB, noEdge: true});
	}
	for (let z = -30; z < 180; z += 10) {
		if (z >= 16 && z < 28) continue;
		const z1 = z === 10 ? 16 : z + 10;
		for (const x of [-5.1, 5.1]) sc.box({p: [x, 0, (z + z1) / 2], s: [0.2, 0.15, z1 - z], c: KERB, noEdge: true});
	}
	// the blocks of flats, the bus stop, the trees, the lamps, the traffic lights
	flats(sc, -46, -9, 34, 46, 5, '#cfc6b6', undefined);
	flats(sc, 9, 46, 34, 46, 9, '#d6d2c8', 9 - 0.03);
	flats(sc, -34, -9, 62, 74, 9, '#cbc8c0');
	flats(sc, 9, 32, 58, 70, 5, '#d2c8b8', 9 - 0.03);
	sc.box({p: [-17.5, 0, 31], s: [5, 2.5, 1.4], c: '#9fb0bc', op: 0.55, noEdge: true});
	sc.box({p: [-17.5, 2.5, 31], s: [5.4, 0.15, 1.8], c: '#6a6e74', noEdge: true});
	for (const [x, z, s] of [
		[-38, 31, 1],
		[-29, 31.2, 0.9],
		[-24, 31, 1.05],
		[13, 31, 1],
		[21, 31.3, 0.95],
		[30, 31, 1.05],
		[39, 31.2, 1],
		[-12, 10, 1.1],
		[-19, 9, 1],
		[-26, 10.5, 0.95],
	] as [number, number, number][])
		sc.sprite([x, 0, z], () => <Tree s={s} />);
	for (const [x, z] of [
		[-7.5, 30],
		[7.5, 30],
		[-8.2, 12],
	] as [number, number][]) {
		sc.box({p: [x, 0, z], s: [0.18, 8, 0.18], c: '#7d8086', noEdge: true});
		sc.box({p: [x + (x < 0 ? 0.8 : -0.8), 7.8, z], s: [1.6, 0.14, 0.14], c: '#7d8086', noEdge: true});
	}
	for (const [x, z] of [
		[-6, 15.4],
		[6, 15.4],
		[6, 28.6],
		[-6, 28.6],
	] as [number, number][]) {
		sc.box({p: [x, 0, z], s: [0.14, 3.0, 0.14], c: '#4a4d52', noEdge: true});
		sc.box({p: [x, 3.0, z], s: [0.34, 0.95, 0.3], c: '#2a2c30'});
	}
	// the other traffic: a car waiting at the stop line, two passing before, one stopping after the crash, two parked
	Sedan(sc, [3.6, 0, 41], {yaw: Math.PI, c: '#5a6068'});
	Sedan(sc, [3.6, 0, 47.5], {yaw: Math.PI, c: '#c8ccd2'});
	const xa = 60 - 12 * (t - (C_HIT - 9));
	if (xa > -60 && xa < 70) Sedan(sc, [xa, 0, 23.6], {yaw: -Math.PI / 2, c: '#7a7f88'});
	const xb = -60 + 11 * (t - (C_HIT - 10));
	if (xb > -70 && xb < 60) Sedan(sc, [xb, 0, 17.7], {yaw: Math.PI / 2, c: '#4a4f58'});
	const tb = C_HIT + 0.3;
	const xc = t < tb ? 23 + 10 * (tb - t) : 23 - 10 * Math.min(t - tb, 2) + 2.5 * Math.min(t - tb, 2) ** 2;
	if (xc < 70) Sedan(sc, [xc, 0, 26.5], {yaw: -Math.PI / 2, c: '#6c7078'});
	// the truck and the car
	const T = truckAt(t);
	Lorry(sc, [T.x, 0, T.z], {yaw: T.yaw, roll: T.roll, piv: PIV, c: '#3c6fa8', box: '#ecebe6'});
	const S = sedanAt(t);
	Sedan(sc, [S.x, 0, S.z], {yaw: S.yaw, c: '#e4e6e9'});
	// the blow: a puff of dust and the debris
	if (t > C_HIT) {
		const a = t - C_HIT;
		if (a < 1.8)
			sc.sprite(
				[H[0], 0, H[2]],
				() => (
					<g opacity={0.42 * (1 - a / 1.8)}>
						<circle cx={-50 - a * 120} cy={-80 - a * 60} r={30 + a * 200} fill="#bdb7aa" />
						<circle cx={70 + a * 140} cy={-60 - a * 50} r={26 + a * 180} fill="#b3ada0" />
					</g>
				),
				{dz: -0.5},
			);
		PIECES.forEach((pc) => {
			const q = pieceAt(pc, a);
			sc.sprite(q.p, () => <PieceShape pc={pc} ang={q.ang} />, {dz: -0.2});
		});
	}
	// the cyclist, and his bike once it has dropped
	const cy = cyclist(t);
	if (t > C_TOUCH) sc.sprite([cy.bikeX, 0, CYC_Z + BIKE_DZ], () => <Bike flat={cy.bikeFlat} rot={-8 * cy.bikeFlat} c="#2a2c30" />);
	sc.sprite([cy.x, 0, cy.z], () => cy.draw);
	// people come running from the far side
	for (const [x0, z0, x1, z1, t0] of [
		[-12, 30.5, -4.2, 24.6, C_HIT + 2.0],
		[9, 31, 2.6, 25.2, C_HIT + 2.6],
	] as [number, number, number, number, number][]) {
		const d = Math.hypot(x1 - x0, z1 - z0);
		const a = c01((t - t0) / (d / 3));
		if (t < t0 - 3) continue;
		sc.sprite([lerp(x0, x1, a), 0, lerp(z0, z1, a)], () =>
			a > 0 && a < 1 ? (
				<Fig flip={x1 < x0} pose={run((t - t0) * 14)} look={{shirt: x0 < 0 ? '#5a6a8a' : '#8a5a5a', pants: '#2a2c34'}} face="none" />
			) : (
				<Fig view="front" pose={STAND} look={{shirt: x0 < 0 ? '#5a6a8a' : '#8a5a5a', pants: '#2a2c34'}} face="none" />
			),
		);
	}
	return (
		<g>
			<rect x={-400} y={-300} width={2720} height={1680} fill="#c9cbcd" />
			{sc.render()}
		</g>
	);
};

// the analyst's marks over the footage (the screen space of this frame, before the zoom)
const CrossMarks: React.FC<{t: number; marks: Marks}> = ({t, marks}) => {
	const cy = cyclist(t);
	const k = 1 / marks.zs;
	const P = (p: V3) => project(CAM, p);
	const els: React.ReactNode[] = [];
	const me = P([cy.x, 0.9, cy.z]);
	if (marks.kind === 'cyc' && me) {
		const a0 = w(10, 'велосипедист');
		els.push(<Marker key="me" paths={[ring(me[0] + 6 * k, me[1], 70 * k, 84 * k)]} p={span(marks.mf, a0, a0 + 14)} w={7 * k} color={YEL} />);
	}
	if (marks.kind === 'debris') {
		const hp = P(H);
		if (hp && marks.mf >= fHit && marks.mf < fHit + 70)
			els.push(<Marker key="hit" paths={[ring(hp[0], hp[1], 120 * k, 80 * k)]} p={span(marks.mf, fHit, fHit + 10)} w={8 * k} o={1 - span(marks.mf, fHit + 50, fHit + 70)} />);
		const a0 = w(11, 'обломки') - 4;
		[0, 1, 3].forEach((i, j) => {
			const pts: [number, number][] = [];
			for (let a = 0.04; a <= 1.3; a += 0.04) {
				const pp = pieceAt(PIECES[i], a).p;
				const q = P(pp);
				if (q) pts.push([q[0], q[1]]);
				if (pp[2] < CYC_Z - 1.4) break;
			}
			if (pts.length > 3) els.push(<Marker key={`d${i}`} paths={arrow(pts, 26 * k)} p={span(marks.mf, a0 + j * 6, a0 + j * 6 + 22)} w={7 * k} />);
		});
		if (me && marks.mf >= w(11, 'мимо')) els.push(<Marker key="me" paths={[ring(me[0] + 6 * k, me[1], 70 * k, 84 * k)]} p={span(marks.mf, w(11, 'мимо'), w(11, 'мимо') + 12)} w={7 * k} color={YEL} />);
	}
	if (marks.kind === 'tip') {
		// the roll (an arc from the top of the box down towards the zebra) and the slide
		const a0 = w(12, 'валится');
		const top = P(truckPt(C11_END, [0, 3.6, -1.2]));
		const down = P([CORNER_END[0] - 1.6, 0.6, CORNER_END[2] + 0.4]);
		if (top && down) {
			const mid: [number, number] = [(top[0] + down[0]) / 2 + 160 * k, (top[1] + down[1]) / 2 - 40 * k];
			const arc = curve([top[0], top[1] - 30 * k], mid, [down[0], down[1]]);
			els.push(<Marker key="roll" paths={[arc, arrow([mid, [down[0], down[1]]], 30 * k)[1]]} p={span(marks.mf, a0, a0 + 18)} w={8 * k} />);
		}
		const a1 = w(12, 'прямо');
		const from = P(truckPt(C11_END, [1.2, 0.2, 1.6]));
		if (from && me)
			els.push(
				<Marker
					key="slide"
					paths={arrow(
						[
							[from[0], from[1]],
							[me[0] - 20 * k, me[1] + 30 * k],
						],
						30 * k,
					)}
					p={span(marks.mf, a1, a1 + 14)}
					w={8 * k}
					color={YEL}
				/>,
			);
		const touch = P([CORNER_END[0], 0.4, CYC_Z + BIKE_DZ]);
		if (touch && marks.mf >= fT) els.push(<Marker key="touch" paths={[ring(touch[0], touch[1], 46 * k, 36 * k)]} p={span(marks.mf, fT, fT + 10)} w={7 * k} />);
	}
	if (marks.kind === 'help' && me) {
		const a0 = w(13, 'помогать') - 4;
		const cab = P([SPOT[0], 1.0, SPOT[1]]);
		const from = P([LIE_X, 0.9, CYC_Z]);
		if (cab && from && marks.mf >= a0)
			els.push(
				<Marker
					key="help"
					paths={arrow(
						[
							[from[0], from[1] - 40 * k],
							[(from[0] + cab[0]) / 2, Math.min(from[1], cab[1]) - 90 * k],
							[cab[0] + 10 * k, cab[1] - 50 * k],
						],
						26 * k,
					)}
					p={span(marks.mf, a0, a0 + 16)}
					w={7 * k}
					color={YEL}
				/>,
			);
	}
	return <g>{els}</g>;
};

// where something is on the screen (before a zoom), and through a zoom
const scr = (p: V3): [number, number] => {
	const q = project(CAM, p);
	return q ? [q[0], q[1]] : [960, 540];
};
const thruZoom = (p: [number, number], z: {s: number; cx: number; cy: number}): [number, number] => [960 + (p[0] - z.cx) * z.s, 540 + (p[1] - z.cy) * z.s];
const zoomTo = (k: number, s: number, c: [number, number]) => ({s: 1 + (s - 1) * k, cx: lerp(960, c[0], k), cy: lerp(540, c[1], k)});

// «повезло ×2 — за 3 секунды»
const TwiceIn3: React.FC<{f: number; a: number; b: number; c: number}> = ({f, a, b, c}) => {
	if (f < a) return null;
	const pa = Math.min(1, (f - a) / 8);
	const pb = f < b ? 0 : Math.min(1, (f - b) / 8);
	const pc = f < c ? 0 : Math.min(1, (f - c) / 8);
	return (
		<g transform="translate(960,250)">
			<g transform={`scale(${0.6 + 0.4 * pa})`} opacity={pa}>
				<rect x={-330} y={-70} width={480} height={124} rx={22} fill="#fff" stroke={INK} strokeWidth={7} />
				<text x={-90} y={22} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={78} fill={INK}>
					ПОВЕЗЛО
				</text>
			</g>
			{pb > 0 && (
				<g transform={`translate(240,-8) scale(${(0.5 + 0.5 * pb) * (1 + 0.15 * Math.sin(pb * Math.PI))}) rotate(${-8 + 8 * pb})`}>
					<circle cx={0} cy={0} r={92} fill={YEL} stroke={INK} strokeWidth={7} />
					<text x={0} y={30} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={96} fill={INK}>
						×2
					</text>
				</g>
			)}
			{pc > 0 && (
				<g transform={`translate(0,130) scale(${0.6 + 0.4 * pc})`} opacity={pc}>
					<rect x={-250} y={-46} width={500} height={92} rx={18} fill={RED} stroke="#fff" strokeWidth={6} />
					<circle cx={-190} cy={0} r={28} fill="#fff" />
					<path d="M -190,-14 L -190,0 L -178,8" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
					<text x={30} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={52} fill="#fff">
						ЗА 3 СЕКУНДЫ
					</text>
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------------------------------------- shots -----
export const S10: React.FC = () => {
	const f = useCurrentFrame();
	const t = t10(f);
	const a0 = w(10, 'велосипедист');
	const me = scr([xAt(t), 0.9, CYC_Z]);
	const zk = sstep(span(f, a0 - 12, a0 + 30));
	const zoom = zoomTo(zk, 1.25, [lerp(960, me[0], 0.7), lerp(540, me[1], 0.7)]);
	const tp = thruZoom(me, zoom);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="c10" info={CROSS_INFO} t={t} zoom={zoom} over={<CrossMarks t={t} marks={{kind: 'cyc', mf: f, zs: zoom.s}} />}>
					<CrossScene t={t} />
				</Footage>
				<Tag f={f} at={a0 + 8} x={tp[0] - 40} y={tp[1] - 190} text="ВЕЛОСИПЕДИСТ" bg={YEL} color={INK} />
			</svg>
			<CaseCard f={f} n={2} place="lyubertsy" name="ЛЮБЕРЦЫ, ПОДМОСКОВЬЕ" date="19.09.2014" cam="cctv" pinAt={Math.max(14, w(10, 'люберцы'))} dateAt={w(10, 'сентябрь')} out={w(10, 'камера') - 8} />
		</AbsoluteFill>
	);
};

const Z11: [number, number] = (() => {
	const a = scr(H);
	const b = scr([X_HIT, 0.9, CYC_Z]);
	return [(a[0] + b[0]) / 2 + 30, (a[1] + b[1]) / 2 - 10];
})();
export const S11: React.FC = () => {
	const f = useCurrentFrame();
	const t = clock11(f);
	const zoom = zoomTo(sstep(span(f, fHit + 2, fHit + 16)), 1.55, Z11);
	const slow = f > fHit + 3 && f < fM;
	const me = thruZoom(scr([X_STOP, 0.9, CYC_Z]), zoom);
	const hp = thruZoom(scr(H), zoom);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="c11" info={CROSS_INFO} t={t} zoom={zoom} jitter={f >= fHit && f < fHit + 6 ? [(f % 2 ? 1 : -1) * 6, (f % 3) * 3 - 3] : [0, 0]} over={<CrossMarks t={t} marks={{kind: 'debris', mf: f, zs: zoom.s}} />}>
					<CrossScene t={t} />
				</Footage>
				{slow && <ReplayBadge f={f} at={fHit + 5} label="ЗАМЕДЛЕНО" speed="×0,2" />}
				{f >= fM && <FreezeBadge f={f} at={fM} label="СТОП-КАДР" />}
				<Tag f={f} at={fHit + 4} x={hp[0] + 230} y={hp[1] - 40} text="УДАР" to={fHit + 46} rot={4} />
				<Tag f={f} at={w(11, 'обломки') + 2} x={me[0] + 420} y={me[1] - 40} text="ОБЛОМКИ" rot={4} />
				<Tag f={f} at={w(11, 'мимо') + 4} x={me[0] - 40} y={me[1] + 200} text="МИМО!" bg={YEL} color={INK} size={54} />
			</svg>
		</AbsoluteFill>
	);
};

const TOUCH_PT: [number, number] = scr([CORNER_END[0], 0.45, CYC_Z + BIKE_DZ]);
export const S12: React.FC = () => {
	const f = useCurrentFrame();
	const t = clock12(f);
	const zk = sstep(span(f, 0, fT));
	const zoom = {s: 1.55 + 0.35 * zk, cx: lerp(Z11[0], TOUCH_PT[0] - 60, zk), cy: lerp(Z11[1], TOUCH_PT[1] - 40, zk)};
	const frozen = f >= fT && f < fT2;
	const tp = thruZoom(TOUCH_PT, zoom);
	const pip = span(f, fT + 6, fT + 16) * (1 - span(f, L(12) - 10, L(12)));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="c12" info={CROSS_INFO} t={t} zoom={zoom} over={<CrossMarks t={t} marks={{kind: 'tip', mf: f, zs: zoom.s}} />}>
					<CrossScene t={t} />
				</Footage>
				{f < fT && <ReplayBadge f={f} at={2} label="ЗАМЕДЛЕНО" speed="×0,3" />}
				{frozen && <FreezeBadge f={f} at={fT} label="СТОП-КАДР" />}
				<Loupe id="c12" f={f} at={fT + 4} fx={TOUCH_PT[0]} fy={TOUCH_PT[1]} lx={560} ly={430} r={230} LZ={2.4 * zoom.s} tx={tp[0]} ty={tp[1]} filter="c12-gray" bg="#b5b1a8">
					<CrossScene t={t} />
				</Loupe>
				<Tag f={f} at={fT + 10} x={560} y={720} text="ЗАДЕЛ — ЧУТЬ-ЧУТЬ" size={46} />
				<GogaPip id="c12g" f={G(12) + f} p={pip} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

export const S13: React.FC = () => {
	const f = useCurrentFrame();
	const t = clock13(f);
	const zk = sstep(span(f, 0, 40));
	const c0: [number, number] = [TOUCH_PT[0] - 60, TOUCH_PT[1] - 40];
	const c1 = scr([(LIE_X + SPOT[0]) / 2, 1.0, CYC_Z + 1.5]);
	const zoom = {s: 1.9 - 0.45 * zk, cx: lerp(c0[0], c1[0], zk), cy: lerp(c0[1], c1[1], zk)};
	const me = thruZoom(scr([SPOT[0], 1.0, SPOT[1]]), zoom);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="c13" info={CROSS_INFO} t={t} zoom={zoom} over={<CrossMarks t={t} marks={{kind: 'help', mf: f, zs: zoom.s}} />}>
					<CrossScene t={t} />
				</Footage>
				<Tag f={f} at={w(13, 'помогать') + 4} x={Math.min(1600, me[0] + 120)} y={me[1] + 210} text="БЕЖИТ ПОМОГАТЬ" bg={GREEN} rot={3} />
				<TwiceIn3 f={f} a={w(13, 'повезло')} b={w(13, 'два')} c={w(13, 'три')} />
			</svg>
		</AbsoluteFill>
	);
};
