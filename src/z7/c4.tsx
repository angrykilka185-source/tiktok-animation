// Видео 4 — Картерсвилл, Джорджия (июнь 2024): a bystander films a level crossing on a phone. A semi turns left off the
// road beyond the tracks, crosses, and has to stop behind the cars queued at the light — its trailer across the rails.
// The lights flash, the gates come down; the freight train (seen from its own cab camera) is braking from far away; the
// driver jumps out and runs towards the train's side, away from the tracks; the train tears the trailer apart and the
// debris flies on in its direction. The replay draws the room behind the tracks on a plan. Shots 19–22 (the rule is in
// the classroom, shot 23).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeScene, part, Pickup, project, Sedan, wheels, type Cam3, type Scene3, type V3} from './r3d';
import {arrow, CaseCard, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, HEAVY, INK, Marker, RED, ReplayBadge, RewindLines, ring, rnd, Tag, YEL} from './kit';
import {G_HEAD_L, G_HEAD_R} from './chobiKit';
import {Fig, run, STAND, type Look} from './fig';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the place -----
// x — along the track (the train comes from −x), z — along the crossing road (away from the phone), y — up
const ZT = 27; // the track's centre line
const ZP = 37; // the road beyond the tracks (along x)
const XR = -1.8; // the crossing road's lane towards −z (our truck's)
const GAUGE = 0.72; // half the gauge
const ENV = {fog: '#d3dde4', vis: 650, sun: [-0.35, 0.82, -0.45] as V3, amb: 0.64, edge: 1};
const CROSS: V3 = [0.6, 2, ZT];

// ------------------------------------------------------------------------------------------ the clocks -----
const T19 = L(19) / 30;
const T20 = L(20) / 30;
const fStop = w(19, 'рельсах') + 6; // the truck has to stop: its trailer on the rails
const C_STOP = fStop / 30;
const C_LIGHTS = C_STOP + 0.6; // the crossing lights start
const C_GATE0 = C_LIGHTS + 2.5;
const C_GATE1 = C_LIGHTS + 8;
const fJ = w(21, 'выскакивает'); // the driver jumps out
const fH = Math.max(fJ + 60, w(21, 'разносит') + 2); // the train hits
const C_JUMP = T19 + T20 + fJ / 30;
export const C_HIT = T19 + T20 + fH / 30;

// ----------------------------------------------------------------------------------- the truck's path -----
// the rear axle drives along the far road towards −x, turns left on an 8 m radius onto our lane and stops at z = 23.4;
// the trailer's axles follow the kingpin on a tractrix (the table QT)
const RT = 8;
const LZ = ZP + 1.8;
const CX = XR + RT;
const CZ = LZ - RT;
const ARC = (Math.PI / 2) * RT;
const S0 = 140;
const Z_AXLE = 23.4;
const S_END = S0 + ARC + (CZ - Z_AXLE);
const KP = 0.3; // the kingpin, ahead of the rear axle
const L_TR = 12.5; // the kingpin → the trailer's axles
const axle = (s: number): {x: number; z: number; yaw: number} => {
	if (s <= S0) return {x: CX + S0 - s, z: LZ, yaw: -Math.PI / 2};
	if (s <= S0 + ARC) {
		const ph = (s - S0) / RT;
		return {x: CX - RT * Math.sin(ph), z: CZ + RT * Math.cos(ph), yaw: -Math.PI / 2 - ph};
	}
	return {x: XR, z: CZ - (s - S0 - ARC), yaw: -Math.PI};
};
const kingpin = (s: number): [number, number] => {
	const a = axle(s);
	return [a.x + KP * Math.sin(a.yaw), a.z + KP * Math.cos(a.yaw)];
};
const DS = 0.05;
const QT: [number, number][] = (() => {
	const out: [number, number][] = [];
	const k0 = kingpin(0);
	let q: [number, number] = [k0[0] + L_TR, k0[1]];
	for (let i = 0; i * DS <= S_END + DS; i++) {
		const k = kingpin(i * DS);
		const dx = k[0] - q[0];
		const dz = k[1] - q[1];
		const d = Math.hypot(dx, dz);
		q = [k[0] - (L_TR * dx) / d, k[1] - (L_TR * dz) / d];
		out.push(q);
	}
	return out;
})();
const qAt = (s: number): [number, number] => {
	const i = Math.max(0, Math.min(QT.length - 1, s / DS));
	const i0 = Math.floor(i);
	const i1 = Math.min(QT.length - 1, i0 + 1);
	const k = i - i0;
	return [lerp(QT[i0][0], QT[i1][0], k), lerp(QT[i0][1], QT[i1][1], k)];
};
const V_T = 4;
const T_BRK = 1.4;
const sTruck = (t: number) => {
	const d = C_STOP - t;
	if (d <= 0) return S_END;
	if (d < T_BRK) return S_END - (V_T * d * d) / (2 * T_BRK);
	return S_END - V_T * (d - T_BRK / 2);
};
type TruckPose = {p: V3; yaw: number; k: V3; tyaw: number; q: [number, number]};
const poseAtS = (s: number): TruckPose => {
	const a = axle(s);
	const k = kingpin(s);
	const q = qAt(s);
	return {p: [a.x, 0, a.z], yaw: a.yaw, k: [k[0], 0, k[1]], tyaw: Math.atan2(k[0] - q[0], k[1] - q[1]), q};
};
const STOP = poseAtS(S_END);
// a point of the trailer (local: x across, z along from the kingpin, forward +) in the world
const trailerPt = (pose: TruckPose, x: number, z: number): [number, number] => {
	const s = Math.sin(pose.tyaw);
	const c = Math.cos(pose.tyaw);
	return [pose.k[0] + x * c + z * s, pose.k[2] - x * s + z * c];
};
const TR_FRONT = 1.2;
const TR_BACK = -14.95;
const TR_W = 2.6;
// where the locomotive's nose meets the stopped trailer (its envelope: 1.55 m either side of the track)
const X_CONTACT = (() => {
	let m = 1e9;
	for (let i = 0; i <= 400; i++) {
		const z = lerp(TR_FRONT, TR_BACK, i / 400);
		for (const x of [-TR_W / 2, TR_W / 2]) {
			const p = trailerPt(STOP, x, z);
			if (Math.abs(p[1] - ZT) <= 1.55) m = Math.min(m, p[0]);
		}
	}
	return m;
})();

// ------------------------------------------------------------------------------------------- the train -----
const V_HIT = 13; // m/s at the crossing (47 km/h), braking since it came in sight
const A_BR = 0.5;
const A_EM = 1.1; // after the hit
const D_BR = 14; // it brakes for the last 14 s before the hit
const noseX = (t: number) => {
	const d = C_HIT - t;
	if (d >= 0) {
		const e = Math.min(d, D_BR);
		const vb = V_HIT + A_BR * D_BR;
		return X_CONTACT - (V_HIT * e + 0.5 * A_BR * e * e) - vb * Math.max(0, d - D_BR);
	}
	const a = Math.min(-d, V_HIT / A_EM);
	return X_CONTACT + V_HIT * a - 0.5 * A_EM * a * a;
};
const trainV = (t: number) => {
	const d = C_HIT - t;
	return d >= 0 ? V_HIT + A_BR * Math.min(d, D_BR) : Math.max(0, V_HIT + A_EM * d);
};
const LOCO = '#3d434b';
const NOSE = '#f0c02e';
const CARS = ['#8a4a33', '#6f7378', '#7d3f2c', '#5d6a52', '#93683c', '#6f7378', '#8a4a33', '#5f6670', '#7d3f2c', '#93683c', '#6f7378', '#8a4a33', '#5d6a52', '#7d3f2c'];
const Locomotive = (sc: Scene3, x: number, t: number) => {
	const p: V3 = [x, 0, ZT];
	const yaw = Math.PI / 2;
	const piv: V3 = [0, 0, 0];
	const P = (local: V3, s: V3, c: string, extra = {}) => part(sc, p, yaw, 0, piv, local, s, c, extra);
	P([0, 0.12, -3.6], [2.7, 0.75, 4.2], '#1e2023', {noEdge: true});
	P([0, 0.12, -18.4], [2.7, 0.75, 4.2], '#1e2023', {noEdge: true});
	P([0, 0.3, -11], [2.5, 0.85, 6.5], '#26292d');
	P([0, 1.15, -11], [3.15, 0.45, 22], '#25282c');
	P([0, 1.42, -11], [3.17, 0.12, 21.6], '#e9e9e2', {noEdge: true, dz: -0.02});
	P([0, 0.32, -0.25], [3.0, 0.55, 0.5], NOSE);
	P([0, 1.6, -0.8], [2.9, 1.35, 1.6], LOCO, {front: NOSE});
	P([0, 1.6, -3.1], [3.1, 2.3, 3.0], LOCO, {front: '#3a4a5c'});
	P([0, 2.75, -3.3], [3.12, 0.7, 1.7], '#3a4a5c', {noEdge: true, dz: -0.02});
	P([0, 1.6, -12.8], [2.4, 2.25, 16.4], LOCO);
	P([0, 3.85, -12.8], [1.2, 0.3, 3.0], '#2c3137');
	// the headlight and the ditch lights (they flash at a crossing)
	const on = t > C_LIGHTS - 2;
	const fl = Math.floor(t * 3) % 2 === 0;
	P([0, 2.55, 0.02], [0.8, 0.22, 0.06], '#fff6cf', {noEdge: true, dz: -0.05});
	P([1.1, 1.0, 0.02], [0.28, 0.28, 0.06], on && fl ? '#fff3b8' : '#77756a', {noEdge: true, dz: -0.05});
	P([-1.1, 1.0, 0.02], [0.28, 0.28, 0.06], on && !fl ? '#fff3b8' : '#77756a', {noEdge: true, dz: -0.05});
};
const Boxcar = (sc: Scene3, x: number, c: string) => {
	const p: V3 = [x, 0, ZT];
	const yaw = Math.PI / 2;
	const piv: V3 = [0, 0, 0];
	part(sc, p, yaw, 0, piv, [0, 0.12, -2.2], [2.6, 0.7, 2.6], '#1e2023', {noEdge: true});
	part(sc, p, yaw, 0, piv, [0, 0.12, -14.3], [2.6, 0.7, 2.6], '#1e2023', {noEdge: true});
	part(sc, p, yaw, 0, piv, [0, 0.85, -8.25], [2.6, 0.4, 15.6], '#2a2c30');
	part(sc, p, yaw, 0, piv, [0, 1.2, -8.25], [3.1, 3.3, 15.4], c);
};
const train = (sc: Scene3, t: number, withLoco = true) => {
	const x = noseX(t);
	if (x < -340) return;
	if (withLoco) Locomotive(sc, x, t);
	for (let i = 0; i < CARS.length; i++) {
		const cx = x - 22.8 - 17.2 * i;
		if (cx < -360) break;
		Boxcar(sc, cx, CARS[i]);
	}
};

// --------------------------------------------------------------------------------- the hit: the pieces -----
// the trailer breaks in three: the front stays on the kingpin (the tractor is yanked round its front axle), the middle
// rides the locomotive's nose and is thrown off the far side, the rear spins round its axles; boxes and panels fly on
const P_MID: [number, number] = [-8, -3];
const P_REAR: [number, number] = [TR_BACK, -8];
const ease = (v: number) => 1 - Math.pow(1 - c01(v), 3);
const tractorAfter = (tau: number): {p: V3; yaw: number; k: V3} => {
	const a = 0.34 * ease(tau / 0.55);
	const fa: [number, number] = [STOP.p[0] + 5 * Math.sin(STOP.yaw), STOP.p[2] + 5 * Math.cos(STOP.yaw)];
	const yaw = STOP.yaw + a;
	const p: V3 = [fa[0] - 5 * Math.sin(yaw), 0, fa[1] - 5 * Math.cos(yaw)];
	return {p, yaw, k: [p[0] + KP * Math.sin(yaw), 0, p[2] + KP * Math.cos(yaw)]};
};
const midCentre = trailerPt(STOP, 0, (P_MID[0] + P_MID[1]) / 2);
const midAfter = (tau: number) => {
	const ride = 0.45;
	const dRide = noseX(C_HIT + Math.min(tau, ride)) - X_CONTACT;
	const v1 = V_HIT * 0.9;
	const fr = 7;
	const a = Math.max(0, Math.min(tau - ride, v1 / fr));
	const dx = dRide + v1 * a - 0.5 * fr * a * a;
	return {
		x: midCentre[0] + dx,
		z: midCentre[1] + 4.6 * ease(tau / 1.1),
		y: 1.1 * Math.sin(Math.PI * c01(tau / 0.9)),
		yaw: STOP.tyaw + 1.5 * ease(tau / 1.3),
		roll: 1.45 * sstep(c01((tau - 0.25) / 0.85)),
		len: lerp(1, 0.62, ease(tau / 0.25)),
	};
};
const rearAfter = (tau: number) => ({g: -0.75 * ease(tau / 0.9), dx: 2.6 * ease(tau / 0.9), roll: 0.18 * Math.sin(Math.PI * c01(tau / 1.2))});
type Bit = {p0: V3; v: V3; s: V3; c: string; spin: number};
// the debris: the white skin, the cargo (boxes), the frame, bits of the blue stripe
const BIT_KIND: {s: (i: number) => V3; c: (i: number) => string}[] = [
	{s: (i) => [1.0 + rnd(i) * 1.3, 0.06, 0.7 + rnd(i + 3) * 1.1], c: () => '#e9e9e5'},
	{s: (i) => [0.5 + rnd(i) * 0.3, 0.42 + rnd(i + 1) * 0.25, 0.55 + rnd(i + 2) * 0.3], c: (i) => (rnd(i + 9) > 0.5 ? '#b38c5c' : '#c79f68')},
	{s: () => [0.35, 0.25, 0.5], c: () => '#4a4d52'},
	{s: (i) => [0.8 + rnd(i) * 0.6, 0.06, 0.4], c: () => '#2f6fb0'},
];
const BITS: Bit[] = Array.from({length: 64}, (_, i) => {
	const z = lerp(P_MID[0] - 1, P_MID[1] + 1.5, rnd(i * 1.3 + 2));
	const at = trailerPt(STOP, (rnd(i * 2.1 + 5) - 0.5) * 2.2, z);
	const kind = BIT_KIND[i % 4];
	return {
		p0: [at[0], 1.3 + rnd(i * 3.7) * 2.6, at[1]],
		v: [V_HIT * (0.5 + 0.75 * rnd(i * 4.3 + 1)), 1.5 + 7 * rnd(i * 5.9 + 3), -3 + 9 * rnd(i * 6.1 + 7)],
		s: kind.s(i),
		c: kind.c(i),
		spin: (rnd(i * 7.7) - 0.5) * 14,
	};
});
const bitAt = (b: Bit, tau: number): {p: V3; yaw: number; roll: number} => {
	const T = (b.v[1] + Math.sqrt(b.v[1] * b.v[1] + 19.6 * b.p0[1])) / 9.8;
	const tf = Math.min(tau, T);
	const slide = Math.max(0, tau - T);
	const fr = 9;
	const vs = Math.hypot(b.v[0], b.v[2]) * 0.45;
	const a = Math.min(slide, vs / fr);
	const ds = vs * a - 0.5 * fr * a * a;
	const k = vs > 0 ? ds / vs : 0;
	const y = Math.max(0, b.p0[1] + b.v[1] * tf - 4.9 * tf * tf);
	const spinT = tf + a * 0.5;
	return {p: [b.p0[0] + b.v[0] * tf + b.v[0] * 0.45 * k, y, b.p0[2] + b.v[2] * tf + b.v[2] * 0.45 * k], yaw: b.spin * spinT * 0.6, roll: tau < T ? b.spin * tf : 0};
};

// ------------------------------------------------------------------------------------------ the driver -----
const DRV: Look = {shirt: '#8d9196', shirtD: '#6e7277', pants: '#3a4a6a', cap: '#2a2c30', skin: '#d9a982', hair: '#4a3a2c', shoes: '#2a2422'};
const DOOR: [number, number] = [XR + 1.6, Z_AXLE - 2.6];
const LEG1: [number, number] = [0.7, 14.6];
const SPOT: [number, number] = [-6.5, 7.6];
const RUN_LEN = Math.hypot(LEG1[0] - DOOR[0], LEG1[1] - DOOR[1]) + Math.hypot(SPOT[0] - LEG1[0], SPOT[1] - LEG1[1]);
const C_DOWN = C_JUMP + 0.45;
const RUN_V = Math.max(4.6, RUN_LEN / Math.max(1.5, C_HIT + 0.3 - C_DOWN));
const C_THERE = C_DOWN + RUN_LEN / RUN_V;
export const driverAt = (t: number): {x: number; z: number; y: number; draw: React.ReactNode} | null => {
	if (t < C_JUMP) return null;
	if (t < C_DOWN) {
		const k = (t - C_JUMP) / 0.45;
		return {x: DOOR[0] - 0.3 * (1 - k), z: DOOR[1], y: 1.1 * (1 - k * k), draw: <Fig flip pose={{armF: [60, 30], armB: [-30, 20], legF: [30, -40], legB: [-10, -20], body: 10}} look={DRV} face="none" />};
	}
	if (t < C_THERE) {
		const d = (t - C_DOWN) * RUN_V;
		const l1 = Math.hypot(LEG1[0] - DOOR[0], LEG1[1] - DOOR[1]);
		const [a, b, k] = d < l1 ? [DOOR, LEG1, d / l1] : [LEG1, SPOT, (d - l1) / (RUN_LEN - l1)];
		return {x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), y: 0, draw: <Fig flip pose={run(d * 2.4)} look={DRV} face="none" />};
	}
	// there: he turns to the crossing, hands on his head once it hits
	const h = sstep(c01((t - Math.max(C_THERE, C_HIT)) / 0.5));
	return {x: SPOT[0], z: SPOT[1], y: 0, draw: <Fig pose={{...STAND, armF: [lerp(6, 160, h), lerp(4, 40, h)], armB: [lerp(-6, 150, h), lerp(4, 46, h)]}} look={DRV} face="none" />};
};

// ---------------------------------------------------------------------------------------- the vehicles -----
const C_TR = '#b5312a';
const CHROME = '#c9ccd0';
const Tractor = (sc: Scene3, p: V3, yaw: number) => {
	const piv: V3 = [0, 0, 0];
	const P = (local: V3, s: V3, c: string, extra = {}) => part(sc, p, yaw, 0, piv, local, s, c, extra);
	P([0, 0.62, 2.2], [1.0, 0.36, 7.4], '#26282c');
	P([0, 1.0, 0.3], [1.3, 0.12, 1.1], '#1d1f22', {noEdge: true});
	P([0, 1.0, 4.65], [2.0, 1.15, 2.5], C_TR, {front: '#bdbdb8'});
	P([0, 0.45, 6.04], [2.5, 0.42, 0.28], CHROME);
	P([0, 1.05, 2.55], [2.4, 1.7, 1.75], C_TR, {front: '#5d7088'});
	P([0, 2.0, 2.75], [2.42, 0.62, 0.95], '#5d7088', {noEdge: true, dz: -0.02});
	P([0, 1.05, 0.8], [2.4, 2.45, 1.75], C_TR);
	P([0, 2.75, 2.35], [2.3, 0.55, 1.2], C_TR);
	for (const sx of [-1, 1]) P([sx * 1.32, 1.3, 1.62], [0.16, 2.5, 0.16], CHROME, {noEdge: true, dz: -0.03});
	for (const sx of [-1, 1]) sc.prism({p: [p[0] + Math.sin(yaw) * 2.6 + Math.cos(yaw) * sx * 1.05, 0.75, p[2] + Math.cos(yaw) * 2.6 - Math.sin(yaw) * sx * 1.05], r: 0.32, len: 1.3, n: 10, yaw, c: CHROME, dz: -0.02});
	wheels(sc, p, yaw, 1.05, [5.0], 0.52, 0.32);
	wheels(sc, p, yaw, 1.25, [0.65, -0.65], 0.52, 0.55);
};
// the trailer — whole, or one piece of it: z0…z1 along it (from the kingpin), its own centre moved/turned
const TR_BODY = '#ecebe6';
const trailerBox = (sc: Scene3, k: V3, tyaw: number, z0: number, z1: number, o: {len?: number; roll?: number; lift?: number; wheels?: boolean} = {}) => {
	const len = (z1 - z0) * (o.len ?? 1);
	const zc = (z0 + z1) / 2;
	const c: V3 = [k[0] + Math.sin(tyaw) * zc, o.lift ?? 0, k[2] + Math.cos(tyaw) * zc];
	const piv: V3 = [0, 1.25 + 1.42, 0];
	const roll = o.roll ?? 0;
	part(sc, c, tyaw, roll, piv, [0, 1.25, 0], [TR_W, 2.85, len], TR_BODY, {back: z0 <= TR_BACK + 0.01 ? '#d4d3cc' : '#9a9993', front: z1 >= TR_FRONT - 0.01 ? TR_BODY : '#9a9993'});
	part(sc, c, tyaw, roll, piv, [0, 1.45, 0], [TR_W + 0.02, 0.3, len * 0.98], '#2f6fb0', {noEdge: true, dz: -0.02});
	part(sc, c, tyaw, roll, piv, [0, 0.95, 0], [1.0, 0.3, len * 0.96], '#2a2c30');
	if (o.wheels) {
		const wz = -12.5 - zc;
		wheels(sc, [c[0] + Math.sin(tyaw) * wz, 0, c[2] + Math.cos(tyaw) * wz], tyaw, 1.25, [0.65, -0.65], 0.5, 0.5);
	}
	if (z1 >= TR_FRONT - 0.01) for (const sx of [-1, 1]) part(sc, c, tyaw, roll, piv, [sx * 0.9, 0.25, -1.6 - zc], [0.14, 0.75, 0.14], '#3a3c40', {noEdge: true});
};
const truck = (sc: Scene3, t: number) => {
	if (t < C_HIT) {
		const pose = poseAtS(sTruck(t));
		Tractor(sc, pose.p, pose.yaw);
		trailerBox(sc, pose.k, pose.tyaw, TR_BACK, TR_FRONT, {wheels: true});
		return;
	}
	const tau = t - C_HIT;
	const tr = tractorAfter(tau);
	Tractor(sc, tr.p, tr.yaw);
	trailerBox(sc, tr.k, STOP.tyaw + 0.5 * ease(tau / 0.6), P_MID[1], TR_FRONT);
	const m = midAfter(tau);
	const zc = (P_MID[0] + P_MID[1]) / 2;
	trailerBox(sc, [m.x - Math.sin(m.yaw) * zc, 0, m.z - Math.cos(m.yaw) * zc], m.yaw, P_MID[0], P_MID[1], {len: m.len, roll: m.roll, lift: m.y});
	const r = rearAfter(tau);
	const q = STOP.q;
	const ry = STOP.tyaw + r.g;
	// the rear piece turns round its axles q (12.5 m behind the kingpin)
	trailerBox(sc, [q[0] + r.dx + Math.sin(ry) * 12.5, 0, q[1] + Math.cos(ry) * 12.5], ry, P_REAR[0], P_REAR[1], {roll: r.roll, wheels: true});
	BITS.forEach((b) => {
		const s = bitAt(b, tau);
		sc.box({p: s.p, s: b.s, yaw: s.yaw, roll: s.roll, piv: [0, b.s[1] / 2, 0], c: b.c, noEdge: b.s[1] < 0.1});
	});
};

// ----------------------------------------------------------------------------------------- the scenery -----
const ASPH = '#55585d';
const GRASS = '#86a05e';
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
const Tree: React.FC<{s?: number; pine?: boolean}> = ({s = 1, pine = false}) =>
	pine ? (
		<g transform={`scale(${s})`}>
			<rect x={-16} y={-300} width={32} height={300} fill="#5b4636" />
			<path d="M 0,-1250 L 170,-700 L -170,-700 Z M 0,-1000 L 230,-450 L -230,-450 Z M 0,-760 L 270,-260 L -270,-260 Z" fill="#3f5e3c" />
		</g>
	) : (
		<g transform={`scale(${s})`}>
			<rect x={-18} y={-300} width={36} height={300} fill="#5a4a3c" />
			<circle cx={-110} cy={-480} r={180} fill="#5b7a45" />
			<circle cx={110} cy={-500} r={190} fill="#527040" />
			<circle cx={0} cy={-640} r={200} fill="#628250" />
		</g>
	);
const TREES: [number, number, number, boolean][] = [
	...Array.from({length: 26}, (_, i) => [-160 + i * 13 + rnd(i) * 8, 82 + rnd(i + 30) * 14, 1.1 + rnd(i + 60) * 0.5, rnd(i + 90) > 0.45] as [number, number, number, boolean]),
	[-44, 44, 1.0, false],
	[46, 46, 1.15, false],
	[-24, 14, 1.0, false],
	[-34, 4, 1.2, true],
	[34, 18, 1.0, false],
	[42, 6, 1.15, true],
	[-58, 47, 1.2, true],
	[64, 15, 1.1, false],
];
// the crossing's signal: a mast, the crossbuck, two red lamps (they flash in turn) and the gate arm (red and white)
const signal = (sc: Scene3, x: number, z: number, dir: number, t: number) => {
	sc.line([x, 0, z], [x, 4.3, z], '#b9bcc0', 2, {worldW: 0.2});
	const live = t > C_LIGHTS;
	const ph = Math.floor((t - C_LIGHTS) * 2) % 2;
	sc.sprite([x, 2.45, z], () => (
		<g>
			<rect x={-62} y={-14} width={124} height={12} fill="#222" />
			{[-46, 46].map((lx, i) => (
				<g key={i}>
					<circle cx={lx} cy={-8} r={24} fill="#1c1c1e" />
					<circle cx={lx} cy={-8} r={15} fill={live && ph === i ? '#ff3b2a' : '#5a2420'} />
					{live && ph === i && <circle cx={lx} cy={-8} r={34} fill="#ff5a3a" opacity={0.35} />}
				</g>
			))}
		</g>
	));
	sc.sprite([x, 3.55, z], () => (
		<g>
			{[45, -45].map((a) => (
				<rect key={a} x={-66} y={-11} width={132} height={22} fill="#f4f4f0" stroke="#222" strokeWidth={3} transform={`rotate(${a})`} />
			))}
		</g>
	));
	const th = 1.45 * (1 - sstep(span(t, C_GATE0, C_GATE1)));
	const L0 = 5.4;
	for (let i = 0; i < 6; i++) {
		const u0 = (i / 6) * L0;
		const u1 = ((i + 1) / 6) * L0;
		const pt = (u: number): V3 => [x + dir * (0.45 + Math.cos(th) * u), 1.05 + Math.sin(th) * u, z];
		sc.line(pt(u0), pt(u1), i % 2 ? '#f4f4f0' : '#e0322a', 2, {worldW: 0.12});
	}
};
const xingGround = (sc: Scene3, camX: number) => {
	quadXZ(sc, -500, 500, -120, 500, GRASS, 4000);
	quadXZ(sc, -3.6, 3.6, -80, 240, ASPH, 3000);
	quadXZ(sc, -500, 500, ZP - 3.6, ZP + 3.6, ASPH, 3000);
	quadXZ(sc, 3.6, 160, 0, 4.2, ASPH, 3000);
	quadXZ(sc, -500, 500, ZT - 2.3, ZT + 2.3, '#9c958a', 2500);
	quadXZ(sc, -3.9, 3.9, ZT - 1.6, ZT + 1.6, '#a7a49d', 2000);
	// the markings
	for (const [z0, z1] of [
		[-80, ZT - 2.4],
		[ZT + 2.4, ZP - 3.6],
		[ZP + 3.6, 240],
	])
		for (const dx of [-0.13, 0.13]) quadXZ(sc, dx - 0.05, dx + 0.05, z0, z1, '#e2bf45', 1000, 0.01);
	for (const dz of [-0.13, 0.13]) quadXZ(sc, -500, -3.6, ZP + dz - 0.05, ZP + dz + 0.05, '#e2bf45', 1000, 0.01);
	for (const dz of [-0.13, 0.13]) quadXZ(sc, 3.6, 500, ZP + dz - 0.05, ZP + dz + 0.05, '#e2bf45', 1000, 0.01);
	quadXZ(sc, -3.6, 0, 4.4, 4.9, '#efefea', 1000, 0.01);
	for (const z0 of [ZT - 12, ZT + 12]) {
		sc.quad(
			[
				[-3.2, 0.01, z0 - 2.5],
				[-2.9, 0.01, z0 - 2.5],
				[-0.4, 0.01, z0 + 2.5],
				[-0.7, 0.01, z0 + 2.5],
			],
			'#efefea',
			{ground: true, edge: null, dz: 1000},
		);
		sc.quad(
			[
				[-0.7, 0.01, z0 - 2.5],
				[-0.4, 0.01, z0 - 2.5],
				[-2.9, 0.01, z0 + 2.5],
				[-3.2, 0.01, z0 + 2.5],
			],
			'#efefea',
			{ground: true, edge: null, dz: 1000},
		);
	}
	// the sleepers (near the crossing and in front of the cab camera) and the rails
	const xs = new Set<number>();
	for (let x = -60; x < 60; x += 0.6) xs.add(Math.round(x * 10) / 10);
	for (let x = Math.ceil((camX - 1) / 0.6) * 0.6; x < camX + 110; x += 0.6) xs.add(Math.round(x * 10) / 10);
	xs.forEach((x) => quadXZ(sc, x, x + 0.24, ZT - 1.3, ZT + 1.3, '#5c4a3a', 1500, 0.04));
	for (let x = -420; x < 420; x += 6)
		for (const dz of [-GAUGE, GAUGE]) {
			sc.line([x, 0.17, ZT + dz], [x + 6, 0.17, ZT + dz], '#7f8388', 2, {worldW: 0.075, ground: true, dz: 600});
			sc.line([x, 0.19, ZT + dz], [x + 6, 0.19, ZT + dz], '#d2d5d8', 1, {worldW: 0.03, ground: true, dz: 590});
		}
};
const xingProps = (sc: Scene3, t: number) => {
	// the buildings beyond the far road, the poles, the trees
	sc.box({p: [-30, 0, 58], s: [34, 7, 16], c: '#cfc3a8', top: '#b9b2a2'});
	sc.box({p: [-30, 0, 49.9], s: [10, 3.2, 0.3], c: '#4d5a66', noEdge: true, dz: -0.1});
	sc.box({p: [22, 0, 54], s: [22, 5, 12], c: '#a9593b', top: '#8f8a84'});
	sc.box({p: [22, 0, 47.9], s: [18, 1.6, 0.3], c: '#2f3a45', noEdge: true, dz: -0.1});
	sc.box({p: [-62, 0, 54], s: [12, 5.5, 10], c: '#e3ddd0', top: '#7a6e66'});
	sc.box({p: [58, 0, 60], s: [16, 6, 12], c: '#d8d2c2', top: '#9a948a'});
	for (let x = -150; x <= 150; x += 34) {
		sc.line([x, 0, 43], [x, 9.5, 43], '#6d5a48', 2, {worldW: 0.26});
		sc.line([x - 1.2, 9, 43], [x + 1.2, 9, 43], '#6d5a48', 2, {worldW: 0.14});
		if (x + 34 <= 150) for (const dx of [-1, 1]) sc.line([x + dx, 9, 43], [x + 34 + dx, 8.9, 43], '#3a3a3a', 1, {worldW: 0.03});
	}
	TREES.forEach(([x, z, s, pine]) => sc.sprite([x, 0, z], () => <Tree s={s} pine={pine} />));
	// the light at the corner (we see its back) and the crossing's two signals
	sc.line([-4.6, 0, 4], [-4.6, 5.4, 4], '#6b6e72', 2, {worldW: 0.2});
	sc.line([-4.6, 5.3, 4], [-1.4, 5.3, 4], '#6b6e72', 2, {worldW: 0.12});
	sc.box({p: [-1.8, 4.2, 4], s: [0.42, 1.1, 0.32], c: '#2b2d30'});
	signal(sc, -5.6, ZT + 4.5, 1, t);
	signal(sc, 5.6, ZT - 4.5, -1, t);
	// the cars queued at the light
	Sedan(sc, [XR, 0, 7.2], {yaw: Math.PI, c: '#c9ccd2'});
	Pickup(sc, [XR, 0, 13.1], {yaw: Math.PI, c: '#7d2a24', brake: true});
	// a car on the far road before the truck
	const cx = 60 - 13 * t;
	if (cx > -120) Sedan(sc, [cx, 0, LZ], {yaw: -Math.PI / 2, c: '#3a6ea8'});
};
// the dust of the hit (the radial gradients c4DustA/B)
const dust = (a: number, life: number, size: number, seed: number, n = 8) => {
	if (a < 0 || a > life) return null;
	const g = 1 - Math.pow(1 - Math.min(1, a / 0.45), 3);
	const o = Math.pow(1 - a / life, 1.3);
	return (
		<g opacity={o}>
			{Array.from({length: n}, (_, i) => {
				const r0 = rnd(seed + i * 1.7);
				const x = (rnd(seed + i * 2.3 + 1) - 0.3) * size * 1.4 * g + a * size * 0.25;
				const y = -size * (0.2 + 0.5 * rnd(seed + i * 3.1 + 2)) * g - a * size * 0.1;
				const r = size * (0.3 + 0.3 * r0) * (0.35 + 0.65 * g + 0.2 * a);
				return <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? 'url(#c4DustA)' : 'url(#c4DustB)'} />;
			})}
		</g>
	);
};

// the scene from a camera (the phone or the train's cab — then the train itself is behind the lens)
const sceneOf = (t: number, cam: Cam3, cab = false) => {
	const sc = makeScene(cam, ENV);
	xingGround(sc, cam.pos[0]);
	xingProps(sc, t);
	truck(sc, t);
	train(sc, t, !cab);
	const d = driverAt(t);
	if (d) sc.sprite([d.x, d.y, d.z], () => d.draw);
	if (cab) sc.sprite([14, 0, -4], () => <Fig flip pose={{...STAND, armF: [150, 30]}} look={{shirt: '#d8a23a', pants: '#3a3d44'}} item="phone" face="none" />);
	if (t > C_HIT) {
		const a = t - C_HIT;
		sc.sprite([X_CONTACT + 1.5 + a * 2.5, 0, ZT + 0.6], () => dust(a, 3.8, 720, 5, 12), {dz: -2});
		sc.sprite([X_CONTACT + 4 + a * 4, 0, ZT + 3], () => dust(a - 0.12, 3.0, 520, 17, 10), {dz: -1});
		// where the middle piece comes down
		sc.sprite([X_CONTACT + 9, 0, ZT + 4.6], () => dust(a - 0.75, 2.6, 460, 29), {dz: -1});
	}
	return sc;
};
const SKY = (
	<defs>
		<linearGradient id="c4Sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#a8c6e3" />
			<stop offset="1" stopColor="#e2eaf0" />
		</linearGradient>
		{[
			['c4DustA', '#b9ad98'],
			['c4DustB', '#a2978a'],
		].map(([id, col]) => (
			<radialGradient key={id} id={id}>
				<stop offset="0" stopColor={col} stopOpacity={0.88} />
				<stop offset="0.55" stopColor={col} stopOpacity={0.55} />
				<stop offset="1" stopColor={col} stopOpacity={0} />
			</radialGradient>
		))}
	</defs>
);
export const XingScene: React.FC<{t: number; cam: Cam3; cab?: boolean}> = ({t, cam, cab = false}) => {
	const sc = sceneOf(t, cam, cab);
	return (
		<g>
			{SKY}
			<rect x={-600} y={-600} width={3120} height={2280} fill="url(#c4Sky)" />
			{sc.render()}
			{cab && (
				// the cab: the window's frame, the console under it
				<g>
					<path d="M -300,-300 L 2220,-300 L 2220,1380 L -300,1380 Z M 60,60 Q 960,30 1860,60 L 1890,930 L 30,930 Z" fill="#23272c" fillRule="evenodd" />
					<path d="M 30,930 L 1890,930 L 1920,1080 L 0,1080 Z" fill="#30353c" />
					<path d="M 30,930 L 1890,930" stroke="#4a5058" strokeWidth={6} />
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------------------------------ the cameras -----
const PH: V3 = [20, 8, 0]; // a balcony on the corner
const BASE_AIM: V3 = [-1, 2, 22.5];
const HIT_AIM: V3 = [X_CONTACT + 5, 2.2, ZT + 2];
const look = (from: V3, aim: V3, t: number, fl: number, wob = 1): Cam3 => {
	const dx = aim[0] - from[0];
	const dy = aim[1] - from[1];
	const dz = aim[2] - from[2];
	const yaw = Math.atan2(dx, dz) + wob * (0.006 * Math.sin(t * 1.7) + 0.004 * Math.sin(t * 4.3 + 2));
	const pitch = -Math.atan2(dy, Math.hypot(dx, dz)) + wob * 0.005 * Math.sin(t * 2.3 + 1);
	return {pos: from, yaw, pitch, fl};
};
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const cabPt = (t: number): V3 => {
	const p = poseAtS(sTruck(Math.max(0, t)));
	return [p.p[0] + Math.sin(p.yaw) * 2.6, 2.2, p.p[2] + Math.cos(p.yaw) * 2.6];
};
// the phone: it follows the truck (a little late), then holds the crossing; in shot 21 it leans towards the train
const phoneCam = (t: number): Cam3 => {
	const truckAim = lerpV(cabPt(t - 0.5), BASE_AIM, lerp(0.35, 1, sstep(span(t, C_STOP - 1.5, C_STOP + 1))));
	const left = span(t, T19 + T20 - 0.5, T19 + T20 + 1.5) * (1 - span(t, C_HIT + 1.5, C_HIT + 4));
	const d = driverAt(t);
	let aim = lerpV(truckAim, [-7, 2, 22], left);
	if (d && t < C_HIT + 1) aim = lerpV(aim, [d.x, 1.2, d.z], 0.18 * span(t, C_JUMP, C_JUMP + 0.6) * (1 - span(t, C_HIT - 0.4, C_HIT + 0.2)));
	// the hit: the phone swings to the wreck and zooms in
	const hk = sstep(span(t, C_HIT - 0.05, C_HIT + 0.6));
	aim = lerpV(aim, HIT_AIM, hk);
	const fl = lerp(1120, 1250, sstep(span(t, C_STOP - 1, C_STOP + 1.5))) - 110 * left * (1 - hk) + 130 * hk;
	return look(PH, aim, t, fl);
};
// the train's cab camera, in the middle of the windscreen
const cabCam = (t: number): Cam3 => ({pos: [noseX(t) - 1.9, 3.9, ZT], yaw: Math.PI / 2, pitch: 0.035, fl: 1000});

export const XING_INFO: FootageInfo = {kind: 'phone', n: 4, place: 'ДЖОРДЖИЯ'};
const CAB_INFO: FootageInfo = {kind: 'dash', n: 4, place: 'ДЖОРДЖИЯ', date: '2024-06', clock: 15 * 3600 + 52 * 60 + 10, speed: (t) => trainV(t) * 3.6};

// ------------------------------------------------------------------------------------------- the marks -----
type Marks = {kind: 'stuck' | 'cab' | 'run' | 'safe'; mf: number; zs: number};
const XingMarks: React.FC<{t: number; cam: Cam3; marks: Marks}> = ({t, cam, marks}) => {
	const k = 1 / marks.zs;
	const P = (p: V3) => project(cam, p);
	const els: React.ReactNode[] = [];
	if (marks.kind === 'stuck') {
		const a = w(19, 'застревает');
		const c = trailerPt(STOP, 0, -4.6);
		const q = P([c[0], 2.2, c[1]]);
		if (q && marks.mf >= a) els.push(<Marker key="st" paths={[ring(q[0], q[1], (cam.fl * 4.4) / q[2], (cam.fl * 2.6) / q[2])]} p={span(marks.mf, a, a + 12)} w={8 * k} />);
	}
	if (marks.kind === 'cab') {
		const a = w(20, 'видит');
		const q = P([0.8, 2.2, ZT + 1]);
		if (q && marks.mf >= a + 16)
			els.push(<Marker key="tr" paths={[ring(q[0], q[1], Math.max(70, (cam.fl * 9) / q[2]) * 1.1, Math.max(46, (cam.fl * 5) / q[2]))]} p={span(marks.mf, a + 16, a + 28)} w={7 * k} color={YEL} />);
	}
	if (marks.kind === 'run') {
		const d = driverAt(t);
		const a = w(21, 'выскакивает');
		if (d && marks.mf >= a + 4 && t < C_HIT - 0.1) {
			const q = P([d.x, 0.95 + d.y, d.z]);
			if (q) els.push(<Marker key="dr" paths={[ring(q[0], q[1], (cam.fl * 1.3) / q[2] + 14, (cam.fl * 1.4) / q[2] + 14)]} p={span(marks.mf, a + 4, a + 14)} w={7 * k} color={YEL} />);
			// where he runs
			const pts: [number, number][] = [];
			for (let i = 0; i <= 10; i++) {
				const g = P([lerp(LEG1[0], SPOT[0] - 1.5, i / 10), 0.1, lerp(LEG1[1], SPOT[1] - 1.5, i / 10)]);
				if (g) pts.push([g[0], g[1]]);
			}
			if (pts.length > 2) els.push(<Marker key="ra" paths={arrow(pts, 28 * k)} p={span(marks.mf, a + 12, a + 26)} w={7 * k} color={YEL} o={1 - span(t, C_HIT - 0.6, C_HIT - 0.1)} />);
		}
		const b = fH + 8;
		if (marks.mf >= b && marks.mf < fH + 92) {
			// the debris flies on, the way the train goes (about 9 m of it)
			const pts: [number, number][] = [];
			for (let i = 0; i <= 10; i++) {
				const g = P([X_CONTACT + 2.5 + i * 0.85, 2.8 + Math.sin((i / 10) * Math.PI) * 1.2 - i * 0.15, ZT + 0.8 + i * 0.22]);
				if (g) pts.push([g[0], g[1]]);
			}
			if (pts.length > 2) els.push(<Marker key="db" paths={arrow(pts, 38 * k)} p={span(marks.mf, b, b + 14)} w={10 * k} o={1 - span(marks.mf, fH + 78, fH + 92)} />);
		}
	}
	if (marks.kind === 'safe') {
		const q = P([SPOT[0], 0.95, SPOT[1]]);
		const a = w(22, 'никто');
		if (q && marks.mf >= a) els.push(<Marker key="ok" paths={[ring(q[0], q[1], (cam.fl * 1.3) / q[2] + 16, (cam.fl * 1.4) / q[2] + 16)]} p={span(marks.mf, a, a + 12)} w={7 * k} color={GREEN} />);
	}
	return <g>{els}</g>;
};
const scr = (cam: Cam3, p: V3): [number, number] => {
	const q = project(cam, p);
	return q ? [q[0], q[1]] : [960, 540];
};
const thruZoom = (p: [number, number], z: {s: number; cx: number; cy: number}): [number, number] => [960 + (p[0] - z.cx) * z.s, 540 + (p[1] - z.cy) * z.s];
const zoomTo = (k: number, s: number, c: [number, number]) => ({s: 1 + (s - 1) * k, cx: lerp(960, c[0], k), cy: lerp(540, c[1], k)});

// «поезд ≈ 3000 т — тормозит километр и больше»
const TrainFacts: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
	if (f < a) return null;
	const pa = sstep(c01((f - a) / 10));
	const pb = sstep(c01((f - b) / 10));
	return (
		<g transform="translate(60,640)">
			<g opacity={pa} transform={`translate(${(1 - pa) * -60},0)`}>
				<rect x={0} y={0} width={560} height={110} rx={18} fill="#fff" stroke={INK} strokeWidth={6} />
				<g transform="translate(62,58)">
					<path d="M -34,26 L -26,-14 L 26,-14 L 34,26 Z" fill={INK} />
					<circle cx={0} cy={-22} r={12} fill="none" stroke={INK} strokeWidth={6} />
					<text x={0} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={22} fill="#fff">
						Т
					</text>
				</g>
				<text x={120} y={72} fontFamily={HEAVY} fontWeight={900} fontSize={50} fill={INK}>
					≈ 3 000 ТОНН
				</text>
			</g>
			<g opacity={pb} transform={`translate(${(1 - pb) * -60},130)`}>
				<rect x={0} y={0} width={560} height={110} rx={18} fill={RED} stroke="#fff" strokeWidth={6} />
				<text x={30} y={48} fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#fff">
					ТОРМОЗНОЙ ПУТЬ
				</text>
				<text x={30} y={92} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff">
					1–2 КИЛОМЕТРА
				</text>
			</g>
		</g>
	);
};
// «уже 8 раз»: eight little trucks, each struck out
const Eight: React.FC<{f: number; at: number; to: number}> = ({f, at, to}) => {
	if (f < at || f > to + 10) return null;
	const out = 1 - span(f, to, to + 10);
	return (
		<g transform="translate(960,215)" opacity={out}>
			<rect x={-600} y={-90} width={1200} height={180} rx={24} fill="#fff" stroke={INK} strokeWidth={7} />
			<text x={-560} y={-30} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={INK}>
				ЗДЕСЬ ФУРЫ ЗАСТРЕВАЛИ
			</text>
			<text x={560} y={56} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={96} fill={RED}>
				×8
			</text>
			{Array.from({length: 8}, (_, i) => {
				const p = sstep(c01((f - at - 6 - i * 4) / 6));
				return (
					<g key={i} transform={`translate(${-520 + i * 92},34) scale(${p})`}>
						<rect x={-36} y={-20} width={50} height={30} rx={4} fill="#d9d8d2" stroke={INK} strokeWidth={4} />
						<rect x={16} y={-10} width={22} height={20} rx={4} fill={C_TR} stroke={INK} strokeWidth={4} />
						<circle cx={-24} cy={14} r={7} fill={INK} />
						<circle cx={26} cy={14} r={7} fill={INK} />
						<path d="M -38,-28 L 40,26 M 40,-28 L -38,26" stroke={RED} strokeWidth={7} strokeLinecap="round" />
					</g>
				);
			})}
		</g>
	);
};
// the plan, from above: the crossing road runs left → right (the queue on the left, the far road on the right), the
// train comes down the track. Under it two rulers to the same scale: the room behind the tracks, and the truck
const Plan: React.FC<{f: number; at: number; room: number; truck: number}> = ({f, at, room, truck: tk}) => {
	if (f < at) return null;
	const p = sstep(c01((f - at) / 12));
	const S = 17; // px per metre
	const X = (z: number) => 8 + (z - 2.5) * S;
	const Y = (x: number) => 66 + (x + 9) * S;
	const pt = (x: number, z: number) => `${X(z).toFixed(1)},${Y(x).toFixed(1)}`;
	const corner = (x: number, z: number) => {
		const q = trailerPt(STOP, x, z);
		return pt(q[0], q[1]);
	};
	const pa = sstep(c01((f - room) / 12));
	const pb = sstep(c01((f - tk) / 20));
	const Z0 = 15.8; // the pickup's tail
	const Z1 = ZT - 2.3; // the tracks begin
	const LEN = 22;
	const zEnd = Z0 + LEN * pb;
	const MAP_B = 396;
	const sleepers: number[] = [];
	for (let x = -9.4; x < 11; x += 0.9) sleepers.push(x);
	const label = {fontFamily: HEAVY, fontWeight: 900, fontSize: 30} as const;
	return (
		<g transform={`translate(1160,236) scale(${p})`} opacity={p}>
			<rect x={0} y={0} width={700} height={548} rx={20} fill="#f7f5ef" stroke={INK} strokeWidth={7} />
			<text x={350} y={50} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={38} fill={INK}>
				ВИД СВЕРХУ
			</text>
			<clipPath id="c4plan">
				<rect x={8} y={66} width={684} height={MAP_B - 66} rx={12} />
			</clipPath>
			<g clipPath="url(#c4plan)">
				<rect x={0} y={0} width={700} height={MAP_B + 10} fill="#bcd09a" />
				{/* the roads */}
				<rect x={0} y={Y(-3.6)} width={700} height={7.2 * S} fill="#7b7e84" />
				<rect x={X(ZP - 3.6)} y={0} width={7.2 * S} height={MAP_B + 10} fill="#7b7e84" />
				<line x1={0} x2={X(Z1)} y1={Y(0)} y2={Y(0)} stroke="#e2bf45" strokeWidth={3} strokeDasharray="16 10" />
				<line x1={X(ZT + 2.3)} x2={X(ZP - 3.6)} y1={Y(0)} y2={Y(0)} stroke="#e2bf45" strokeWidth={3} strokeDasharray="16 10" />
				<rect x={X(4.4)} y={Y(-3.6)} width={0.5 * S} height={3.6 * S} fill="#efefea" />
				{/* the track */}
				<rect x={X(Z1)} y={0} width={4.6 * S} height={MAP_B + 10} fill="#b3ada2" />
				{sleepers.map((x) => (
					<rect key={x} x={X(ZT - 1.3)} y={Y(x)} width={2.6 * S} height={0.28 * S} fill="#7a6656" />
				))}
				{[-GAUGE, GAUGE].map((dz) => (
					<line key={dz} x1={X(ZT + dz)} x2={X(ZT + dz)} y1={0} y2={MAP_B + 10} stroke="#55585d" strokeWidth={4} />
				))}
				{/* the queue */}
				<rect x={X(5.0)} y={Y(XR - 0.9)} width={4.4 * S} height={1.8 * S} rx={5} fill="#c9ccd2" stroke={INK} strokeWidth={3} />
				<rect x={X(10.4)} y={Y(XR - 0.95)} width={5.4 * S} height={1.9 * S} rx={5} fill="#7d2a24" stroke={INK} strokeWidth={3} />
				{/* the truck: the tractor, the trailer over its back */}
				<rect x={X(17.2)} y={Y(XR - 1.25)} width={7.7 * S} height={2.5 * S} rx={5} fill={C_TR} stroke={INK} strokeWidth={3} />
				<line x1={X(18.4)} x2={X(18.4)} y1={Y(XR - 1.0)} y2={Y(XR + 1.0)} stroke="#5d7088" strokeWidth={6} />
				<polygon points={[corner(-1.3, TR_FRONT), corner(1.3, TR_FRONT), corner(1.3, TR_BACK), corner(-1.3, TR_BACK)].join(' ')} fill={TR_BODY} stroke={INK} strokeWidth={3} />
				{/* the train, coming down the track */}
				<rect x={X(ZT - 1.5)} y={30} width={3 * S} height={Y(-6.9) - 30} fill={LOCO} stroke={INK} strokeWidth={3} />
				<rect x={X(ZT - 1.5)} y={Y(-6.9) - 9} width={3 * S} height={9} fill={NOSE} stroke={INK} strokeWidth={3} />
				<path d={`M ${X(ZT + 3.6)},${Y(-8.6)} L ${X(ZT + 3.6)},${Y(-5.4)}`} stroke={RED} strokeWidth={7} strokeLinecap="round" />
				<path d={`M ${X(ZT + 3.6) - 13},${Y(-5.8)} L ${X(ZT + 3.6)},${Y(-4.4)} L ${X(ZT + 3.6) + 13},${Y(-5.8)} Z`} fill={RED} />
				{/* the room, lit up */}
				<rect x={X(Z0)} y={Y(-3.6)} width={(Z1 - Z0) * S} height={3.6 * S} fill={YEL} opacity={0.5 * pa} />
				<rect x={X(Z0)} y={Y(-3.6)} width={(Z1 - Z0) * S} height={3.6 * S} fill="none" stroke={YEL} strokeWidth={5} opacity={pa} />
			</g>
			{/* the rulers */}
			<g opacity={pa}>
				<line x1={X(Z0)} x2={X(Z0)} y1={Y(-3.6)} y2={512} stroke={INK} strokeWidth={3} strokeDasharray="8 7" />
				<line x1={X(Z1)} x2={X(Z1)} y1={Y(3.6)} y2={512} stroke={INK} strokeWidth={3} strokeDasharray="8 7" />
				<text x={X(Z0) - 14} y={447} textAnchor="end" {...label} fill={INK}>
					МЕСТО 9 М
				</text>
				<rect x={X(Z0)} y={420} width={(Z1 - Z0) * S} height={34} rx={6} fill={YEL} stroke={INK} strokeWidth={4} />
			</g>
			{pb > 0 && (
				<g>
					<text x={X(Z0) - 14} y={505} textAnchor="end" {...label} fill={RED}>
						ФУРА 22 М
					</text>
					<rect x={X(Z0)} y={478} width={(Math.min(zEnd, Z1) - Z0) * S} height={34} rx={6} fill={RED} stroke={INK} strokeWidth={4} />
					{zEnd > Z1 && <rect x={X(Z1)} y={478} width={(zEnd - Z1) * S} height={34} rx={6} fill="#7a1612" stroke={INK} strokeWidth={4} />}
					{zEnd > Z1 + 9 && (
						<text x={(X(Z1) + X(zEnd)) / 2} y={503} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={24} fill="#fff" opacity={c01((zEnd - Z1 - 9) / 2)}>
							НА ПУТЯХ
						</text>
					)}
				</g>
			)}
		</g>
	);
};
// a rubber stamp
const Stamp: React.FC<{f: number; at: number; text: string; x: number; y: number}> = ({f, at, text, x, y}) => {
	if (f < at) return null;
	const k = c01((f - at) / 6);
	const s = lerp(2.2, 1, sstep(k));
	return (
		<g transform={`translate(${x},${y}) rotate(-12) scale(${s})`} opacity={k}>
			<rect x={-180} y={-60} width={360} height={120} rx={14} fill="none" stroke={RED} strokeWidth={12} />
			<text x={0} y={30} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={84} fill={RED} letterSpacing={6}>
				{text}
			</text>
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ shots -----
export const S19: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const cam = phoneCam(t);
	const st = scr(cam, [trailerPt(STOP, 0, -4.6)[0], 4.8, trailerPt(STOP, 0, -4.6)[1]]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g19" info={XING_INFO} t={t} tilt={0.6 * Math.sin(t * 0.9)} over={<XingMarks t={t} cam={cam} marks={{kind: 'stuck', mf: f, zs: 1}} />}>
					<XingScene t={t} cam={cam} />
				</Footage>
				<Tag f={f} at={w(19, 'рельсах') + 2} x={st[0] + 40} y={Math.max(150, st[1] - 120)} text="НА РЕЛЬСАХ" rot={-3} />
			</svg>
			<CaseCard f={f} n={4} place="cartersville" name="КАРТЕРСВИЛЛ, ДЖОРДЖИЯ" date="ИЮНЬ 2024" cam="phone" pinAt={Math.max(14, w(19, 'джорджия'))} dateAt={w(19, 'июнь')} out={w(19, 'фура') - 12} />
		</AbsoluteFill>
	);
};

export const S20: React.FC = () => {
	const f = useCurrentFrame();
	const t = T19 + f / 30;
	const cam = cabCam(t);
	const a = w(20, 'видит');
	const cr = scr(cam, [0.8, 2.4, ZT + 1]);
	const zoom = zoomTo(sstep(span(f, a, a + 24)), 2.3, [cr[0], cr[1] + 40]);
	const tp = thruZoom(cr, zoom);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g20" info={CAB_INFO} t={t} zoom={zoom} over={<XingMarks t={t} cam={cam} marks={{kind: 'cab', mf: f, zs: zoom.s}} />}>
					<XingScene t={t} cam={cam} cab />
				</Footage>
				<Tag f={f} at={a + 22} x={tp[0]} y={Math.max(150, tp[1] - 170)} text="ФУРА НА ПУТЯХ" bg={YEL} color={INK} />
				<TrainFacts f={f} a={w(20, 'тысячи')} b={w(20, 'остановить') - 4} />
			</svg>
		</AbsoluteFill>
	);
};

// shot 21's clock: real time, then ×0.4 from 8 frames before the hit to 50 after; the hit lands on frame fH (the shot
// starts 0.16 s later in the story than shot 20 ended — another camera, it doesn't show)
const SLOW = 0.4;
const K21: [number, number][] = [
	[0, T19 + T20 + (8 / 30) * (1 - SLOW)],
	[fH - 8, C_HIT - (8 * SLOW) / 30],
	[fH + 50, C_HIT + (50 * SLOW) / 30],
];
const endC21 = C_HIT + (50 * SLOW) / 30 + (L(21) - fH - 50) / 30;
export const S21: React.FC = () => {
	const f = useCurrentFrame();
	const t = pw(f, K21);
	const cam = phoneCam(t);
	const slow = f > fH - 6 && f < fH + 50;
	// the jolt: the phone shakes (smoothly, not frame by frame), the picture flashes for an instant
	const e = f >= fH && f < fH + 20 ? Math.pow(1 - (f - fH) / 20, 2) : 0;
	const shake: [number, number] = [16 * e * Math.sin((f - fH) * 2.1), 10 * e * Math.sin((f - fH) * 2.9 + 1)];
	const flash = f >= fH && f < fH + 6 ? 0.5 * (1 - (f - fH) / 6) : 0;
	const d = driverAt(t);
	const dq = d ? scr(cam, [d.x, 2.6 + d.y, d.z]) : null;
	const pip = span(f, fH + 30, fH + 40) * (1 - span(f, L(21) - 8, L(21)));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g21" info={XING_INFO} t={t} jitter={shake} tilt={0.6 * Math.sin(t * 0.9) + 1.4 * e * Math.sin((f - fH) * 1.7)} over={<XingMarks t={t} cam={cam} marks={{kind: 'run', mf: f, zs: 1}} />}>
					<XingScene t={t} cam={cam} />
					{flash > 0 && <rect x={-600} y={-600} width={3120} height={2280} fill="#fffbe8" opacity={flash} />}
				</Footage>
				{dq && <Tag f={f} at={w(21, 'выскакивает') + 8} x={dq[0]} y={Math.max(150, dq[1] - 70)} text="ВОДИТЕЛЬ" bg={YEL} color={INK} size={40} to={fH - 10} />}
				{slow && <ReplayBadge f={f} at={fH - 4} label="ЗАМЕДЛЕНО" speed="×0,4" x={1500} y={150} />}
				<GogaPip id="g21g" f={G(21) + f} p={pip} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.4, -0.1]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

const fR = w(22, 'оштрафовали') - 10; // back to the moment it stopped
const C_FRZ = C_STOP + 1.2;
export const S22: React.FC = () => {
	const f = useCurrentFrame();
	const live = endC21 + f / 30;
	const t = f < fR ? live : f < fR + 10 ? lerp(endC21 + fR / 30, C_FRZ, sstep((f - fR) / 10)) : C_FRZ;
	const cam = f < fR ? look(PH, [-1, 2, 21], t, 1080) : phoneCam(t);
	const rew = f >= fR && f < fR + 10 ? 1 - (f - fR) / 10 : 0;
	const pip = span(f, w(22, 'никто') + 4, w(22, 'никто') + 14) * (1 - span(f, fR - 8, fR));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="g22" info={XING_INFO} t={t} tilt={f < fR ? 0.6 * Math.sin(t * 0.9) : 0} over={f < fR ? <XingMarks t={t} cam={cam} marks={{kind: 'safe', mf: f, zs: 1}} /> : null}>
					<XingScene t={t} cam={cam} />
				</Footage>
				<RewindLines t={f / 30} k={rew} />
				<Tag f={f} at={w(22, 'пострадал') - 4} x={560} y={300} text="НИКТО НЕ ПОСТРАДАЛ" bg={GREEN} size={54} rot={-2} to={w(22, 'восемь') - 12} />
				<Eight f={f} at={w(22, 'восемь') - 8} to={fR - 6} />
				{f >= fR && <ReplayBadge f={f} at={fR} speed="" x={420} y={170} />}
				{f >= fR + 10 && <FreezeBadge f={f} at={fR + 10} label="СТОП-КАДР" x={420} y={280} />}
				<Stamp f={f} at={w(22, 'оштрафовали') + 4} text="ШТРАФ" x={470} y={520} />
				<Plan f={f} at={w(22, 'проверив') - 6} room={w(22, 'место')} truck={w(22, 'путями')} />
				<GogaPip id="g22g" f={G(22) + f} p={pip} face={{eyes: 'closed', mouth: 'smile', brows: 'worried'}} armL="down" armR="down" />
			</svg>
		</AbsoluteFill>
	);
};
