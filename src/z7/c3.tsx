// Видео 3 — шоссе Сухуа (Тайвань, февраль 2018): a dashcam on a coastal mountain road — the rock wall on the left,
// a barrier and the drop to the sea on the right. The car passes a «falling rocks» sign; a boulder the size of a car
// comes down the cliff, glances off the slope's lip, smashes onto our lane 16 m ahead (1.2 s of driving) and bounces
// over the barrier into the drop. The replay puts a ghost of the car where it would have been 1.2 s later. Shots 15–17
// (the rule is in the classroom, shot 18).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Lorry, makeScene, project, Sedan, type Cam3, type Scene3, type V3} from './r3d';
import {arrow, CaseCard, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, HEAVY, INK, Marker, RED, ReplayBadge, RewindLines, ring, rnd, Tag, YEL} from './kit';
import {G_HEAD_L, G_HEAD_R} from './chobiKit';
import {c01, G, L, lerp, pw, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the road -----
// the centreline curves right on a 420 m radius; s — metres along it, l — metres to the right of it
const R = 420;
const rp = (s: number, l: number, y = 0): V3 => {
	const a = s / R;
	return [R * (1 - Math.cos(a)) + l * Math.cos(a), y, R * Math.sin(a) - l * Math.sin(a)];
};
const V0 = 13.9; // 50 km/h
const LANE = 1.75;

// ------------------------------------------------------------------------------------ the clip's clock -----
const T15 = L(15) / 30; // shot 15 is real time from second 0
const fA = w(16, 'вдруг') + 4; // the boulder drops into the frame (still nearly real time)
const fK = Math.max(fA + 20, w(16, 'камень')); // it is in the air over the road: the slow motion
const fL = Math.max(fK + 40, w(16, 'капотом') + 4); // it smashes onto the road
const fO = Math.max(fL + 30, w(16, 'обрыв') + 10); // it is over the barrier: back to real time
const C_A = T15 + fA / 30;
const FALL = 1.6; // seconds of its fall in sight
const C_K = C_A + 0.85;
export const T_L = C_A + FALL;
const OVER = 0.75; // from the road to over the barrier
const C_O = T_L + OVER; // the clip's second at fO
const SLOW = (C_O - C_K) / ((fO - fK) / 30); // the slow motion's rate (≈ 0.3)
const T_BR = T_L - 0.35; // our driver brakes as it comes down
const DEC = 7.5;
const sCam = (c: number) => {
	if (c <= T_BR) return V0 * c;
	const a = Math.min(c - T_BR, V0 / DEC);
	return V0 * T_BR + V0 * a - 0.5 * DEC * a * a;
};
const vCam = (c: number) => (c <= T_BR ? V0 : Math.max(0, V0 - DEC * (c - T_BR)));
const AHEAD = 16; // where it lands: 16 m ahead of the camera (we stop 7.5 m short of it)
export const S_L = sCam(T_L) + AHEAD;
export const GAIN = AHEAD / V0; // ≈ 1.2 s
const S_SIGN = V0 * (T15 - 0.5) + 2; // the «falling rocks» sign: we pass it at the end of shot 15

// the key frames of shots 16–17 (the sound track times its hits on them)
export const ROAD_KEYS = {fA, fK, fL, fO};

export const ROAD_INFO: FootageInfo = {kind: 'dash', n: 3, place: 'ТАЙВАНЬ', date: '2018-02', clock: 10 * 3600 + 24 * 60 + 6, speed: (c) => vCam(c) * 3.6};

export const camAt = (c: number): Cam3 => {
	const s = sCam(c);
	const nod = span(c, T_BR, T_BR + 0.3) * (1 - span(c, T_BR + 1.7, T_BR + 2.4));
	const p = rp(s, LANE, 1.3 + 0.004 * Math.sin(c * 31));
	return {pos: p, yaw: s / R + 0.012, pitch: 0.03 + 0.035 * nod, fl: 900};
};

// ---------------------------------------------------------------------------------------- the boulder -----
// in road terms (s, l, y; y — its bottom): out of the frame's top over the slope → off the lip of the rock face →
// onto our lane → over the barrier and down
type SLY = [number, number, number];
const P0: SLY = [S_L - 5.5, -9.5, 18.6]; // at the frame's top edge, just over the slope (18.1 m there)
const B1: SLY = [S_L - 2.5, -6.6, 12.6]; // the slope's lip (12.4 m)
const LP: SLY = [S_L, 1.1, 0];
const BR = 1.6; // its radius, m: a car-sized rock
const D1 = 0.55;
const D2 = FALL - D1;
const ballistic = (a: SLY, b: SLY, d: number, t: number): SLY => {
	const vy = (b[2] - a[2] + 4.9 * d * d) / d;
	const k = t / d;
	return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + vy * t - 4.9 * t * t];
};
const V3OUT: SLY = [4.5, 5.5, 6.5]; // off the road: forward, right, up (m/s); over the barrier at 0.67 s
export const boulderAt = (c: number): {p: SLY; ang: number; o: number} | null => {
	const t = c - (T_L - FALL);
	if (t < -0.25) return null;
	const ang = t * 480 + (t > D1 ? 60 : 0) + (t > FALL ? 90 : 0);
	if (t <= D1) return {p: ballistic(P0, B1, D1, t), ang, o: 1};
	if (t <= FALL) return {p: ballistic(B1, LP, D2, t - D1), ang, o: 1};
	const a = t - FALL;
	const p: SLY = [LP[0] + V3OUT[0] * a, LP[1] + V3OUT[1] * a, V3OUT[2] * a - 4.9 * a * a];
	const o = p[1] > 4.8 ? 1 - c01((-p[2] - 0.2) / 1.2) : 1;
	return o <= 0 ? null : {p, ang, o};
};
const Boulder: React.FC<{ang: number}> = ({ang}) => {
	const pts = Array.from({length: 11}, (_, i) => {
		const a = (i / 11) * Math.PI * 2;
		const r = 100 * (0.8 + 0.32 * rnd(i * 3.1 + 7));
		return [Math.cos(a) * r, Math.sin(a) * r * 0.88];
	});
	const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(0)},${q[1].toFixed(0)}`).join(' ') + ' Z';
	return (
		<g transform={`translate(0,${-BR * 100 * 0.93}) scale(${BR}) rotate(${ang})`}>
			<path d={d} fill="#6f675d" stroke="#4a443d" strokeWidth={5} strokeLinejoin="round" />
			<path d={`M ${pts[6][0] * 0.9},${pts[6][1] * 0.9} L ${pts[7][0] * 0.9},${pts[7][1] * 0.9} L ${pts[8][0] * 0.85},${pts[8][1] * 0.85} L 10,-20 Z`} fill="#8a8276" />
			<path d={`M ${pts[1][0] * 0.95},${pts[1][1] * 0.95} L ${pts[2][0] * 0.95},${pts[2][1] * 0.95} L ${pts[3][0] * 0.9},${pts[3][1] * 0.9} L 0,30 Z`} fill="#5a534a" />
			<path d="M -40,-30 L -5,5 L 30,-10 M -5,5 L -15,50" stroke="#3e3934" strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
// the small stones knocked off when it hits the road
const BITS = Array.from({length: 12}, (_, i) => ({v: [2 + rnd(i) * 6, -5 + rnd(i + 9) * 10, 2 + rnd(i + 4) * 5] as SLY, r: 10 + rnd(i + 2) * 18}));
const bitAt = (b: (typeof BITS)[number], a: number): SLY => {
	const T = (2 * b.v[2]) / 9.8;
	const t = Math.min(a, T);
	const rest = Math.max(0, a - T);
	const k = Math.min(rest, 0.4);
	return [LP[0] + b.v[0] * t + b.v[0] * 0.3 * (k - (k * k) / 0.8), LP[1] + b.v[1] * t + b.v[1] * 0.3 * (k - (k * k) / 0.8), b.v[2] * t - 4.9 * t * t];
};

// a dust cloud a seconds after a hit: soft puffs (the radial gradients r3DustA/B) that grow, rise, drift and thin out
const dust = (a: number, life: number, size: number, seed: number, drift = 0) => {
	if (a < 0 || a > life) return null;
	const g = 1 - Math.pow(1 - Math.min(1, a / 0.5), 3); // the burst
	const o = Math.pow(1 - a / life, 1.4);
	return (
		<g opacity={o}>
			{Array.from({length: 7}, (_, i) => {
				const r0 = rnd(seed + i * 1.7);
				const x = (rnd(seed + i * 2.3 + 1) - 0.5) * size * 1.2 * g + drift * a * (0.6 + r0);
				const y = -size * (0.25 + 0.45 * rnd(seed + i * 3.1 + 2)) * g - a * size * 0.12;
				const r = size * (0.32 + 0.3 * r0) * (0.35 + 0.65 * g + 0.25 * a);
				return <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? 'url(#r3DustA)' : 'url(#r3DustB)'} />;
			})}
		</g>
	);
};

// ------------------------------------------------------------------------------------------ the scene -----
const ASPH = '#5c5e63';
const fallSign = (
	<g>
		<rect x={-4} y={-250} width={8} height={250} fill="#9a9ea4" />
		<g transform="translate(0,-205)">
			<path d="M 0,-52 L 50,36 L -50,36 Z" fill="#fff" stroke={RED} strokeWidth={11} strokeLinejoin="round" />
			<path d="M -30,28 L -30,-6 L -16,-20 L -14,28 Z" fill="#222" />
			<circle cx={4} cy={-6} r={6} fill="#222" />
			<circle cx={12} cy={10} r={7} fill="#222" />
			<circle cx={22} cy={24} r={5} fill="#222" />
		</g>
	</g>
);
type Marks = {kind: 'drop' | 'ghost'; mf: number; zs: number; end?: number};
const sceneOf = (c: number, ghost: number) => {
	const cam = camAt(c);
	const s0 = sCam(c);
	const sc = makeScene(cam, {fog: '#d8dee3', vis: 260, sun: [-0.5, 0.75, 0.35], amb: 0.7, edge: 1});
	// the sea far below, the drop's rocky edge
	sc.quad(
		[
			[-3000, -55, -800],
			[3000, -55, -800],
			[3000, -55, 3200],
			[-3000, -55, 3200],
		],
		'#58798f',
		{ground: true, edge: null, dz: 5000},
	);
	for (let s = Math.floor((s0 - 6) / 4) * 4; s < s0 + 240; s += 4) {
		const s1 = s + 4;
		const q = (l0: number, l1: number, c0: string, dz = 0, y0 = 0, y1 = 0) => sc.quad([rp(s, l0, y0), rp(s1, l0, y0), rp(s1, l1, y1), rp(s, l1, y1)], c0, {ground: true, edge: null, dz});
		q(-4.3, 4.3, ASPH, 300);
		q(-5, -4.3, '#47494d', 300);
		q(4.9, 13, '#6a6256', 400, 0, -22);
		for (const l of [-0.13, 0.13]) q(l - 0.05, l + 0.05, '#e6c34a', 0, 0.01, 0.01);
		for (const l of [-3.95, 3.95]) q(l - 0.07, l + 0.07, '#ecece6', 0, 0.01, 0.01);
		// the rock wall and the green slope above it
		const k = Math.floor(s / 4);
		const rock = rnd(k) > 0.5 ? '#86796a' : '#7b6e60';
		sc.quad([rp(s, -5, 0), rp(s1, -5, 0), rp(s1, -5.9, 11), rp(s, -5.9, 11)], rock, {edge: null});
		sc.quad([rp(s, -5.9, 11), rp(s1, -5.9, 11), rp(s1, -17, 33), rp(s, -17, 33)], rnd(k + 50) > 0.7 ? '#7d7466' : '#647252', {edge: null, dz: 2});
		sc.quad([rp(s, -17, 33), rp(s1, -17, 33), rp(s1, -40, 62), rp(s, -40, 62)], '#5a684a', {edge: null, dz: 4});
		if (rnd(k + 9) > 0.35) sc.line(rp(s, -5.02, 2 + rnd(k + 3) * 7), rp(s1, -5.02, 2.4 + rnd(k + 5) * 7), '#5f5548', 2, {worldW: 0.06});
		// the concrete barrier on the drop side
		const a = (s + 2) / R;
		sc.box({p: rp(s + 2, 4.55, 0), s: [0.45, 0.85, 4.02], yaw: a, c: '#c9c6bd', top: '#dad7cf', noEdge: true});
	}
	// the falling rocks sign
	if (S_SIGN > s0 - 2) sc.sprite(rp(S_SIGN, 4.95, 0), () => fallSign);
	// the traffic coming the other way (before the rock)
	const sl = 132 - 12 * c;
	if (c < T15 && sl > s0 - 8 && sl < s0 + 200) Lorry(sc, rp(sl, -LANE, 0), {yaw: sl / R + Math.PI, c: '#2f7a5a', box: '#d9d6cc'});
	const sx = 236 - 15 * c;
	if (c < T15 + 0.5 && sx > s0 - 8 && sx < s0 + 200) Sedan(sc, rp(sx, -LANE, 0), {yaw: sx / R + Math.PI, c: '#c8ccd2'});
	// the boulder: dust where it hits, the crater, the knocked-off stones, its shadow
	const t = c - (T_L - FALL);
	if (t > D1 && t - D1 < 2.4) sc.sprite(rp(B1[0], B1[1] + 0.6, B1[2] - 0.3), () => dust(t - D1, 2.4, 260, 3, 30), {dz: 1});
	if (c > T_L) {
		const a = c - T_L;
		// the crater and its cracks
		sc.quad(
			Array.from({length: 11}, (_, i) => {
				const ang = (i / 11) * Math.PI * 2;
				const r = 1.35 * (0.75 + 0.45 * rnd(i + 40));
				return rp(LP[0] + Math.cos(ang) * r, LP[1] + Math.sin(ang) * r * 0.8, 0.02);
			}),
			'#3a3a3c',
			{ground: true, edge: null, dz: -1},
		);
		for (let i = 0; i < 7; i++) {
			const ang = (i / 7) * Math.PI * 2 + rnd(i + 60);
			const r1 = 2.2 + 1.6 * rnd(i + 70);
			sc.line(rp(LP[0] + Math.cos(ang) * 1.1, LP[1] + Math.sin(ang) * 0.85, 0.02), rp(LP[0] + Math.cos(ang) * r1, LP[1] + Math.sin(ang) * r1 * 0.85, 0.02), '#38383a', 2, {worldW: 0.07, ground: true, dz: -1.2});
		}
		BITS.forEach((b, i) => {
			const q = bitAt(b, a);
			sc.sprite(rp(q[0], q[1], Math.max(0, q[2])), () => <path d={`M ${-b.r},0 L ${-b.r * 0.4},${-b.r} L ${b.r},${-b.r * 0.6} L ${b.r * 0.8},0 Z`} fill={i % 2 ? '#6f675d' : '#857c70'} />);
		});
		if (a < 3) sc.sprite(rp(LP[0] + 0.6, LP[1] + 0.4, 0), () => dust(a, 3, 330, 11, 40), {dz: -1.5});
	}
	const B = boulderAt(c);
	if (B) {
		if (B.p[2] < 8 && B.p[1] < 4.6 && B.p[1] > -4.6)
			sc.sprite(rp(B.p[0], B.p[1], 0.01), () => <ellipse cx={0} cy={0} rx={190 * (1 - B.p[2] / 10)} ry={50 * (1 - B.p[2] / 10)} fill="#000" opacity={0.3 * (1 - B.p[2] / 8)} />, {ground: true});
		sc.sprite(
			rp(B.p[0], B.p[1], B.p[2]),
			() => (
				<g opacity={B.o}>
					<Boulder ang={B.ang} />
				</g>
			),
			{dz: t < D1 + 0.15 ? -3 : 0},
		);
	}
	// the ghost of our car where it would have been (the replay): it shows up past the bonnet and slides to the rock
	if (ghost > 0) {
		const sg = lerp(s0 + 7, S_L, sstep(ghost));
		Sedan(sc, rp(sg, LANE, 0), {yaw: sg / R, c: '#ffd34a', op: 0.88 * c01(ghost * 6)});
	}
	return {sc, cam};
};
export const RoadScene: React.FC<{c: number; ghost?: number}> = ({c, ghost = 0}) => {
	const {sc, cam} = sceneOf(c, ghost);
	const hz = 540 - 900 * Math.tan(cam.pitch ?? 0);
	// the far headlands over the sea (at the horizon, they only turn with the camera)
	const head = (az: number, w0: number, h: number, col: string) => {
		const x = 960 + 900 * Math.tan(az - (cam.yaw ?? 0));
		return <path d={`M ${x - w0},${hz} Q ${x - w0 * 0.35},${hz - h} ${x},${hz - h * 0.9} Q ${x + w0 * 0.5},${hz - h * 0.7} ${x + w0},${hz} Z`} fill={col} />;
	};
	return (
		<g>
			<defs>
				<linearGradient id="r3Sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#b9c7d3" />
					<stop offset="1" stopColor="#dde3e8" />
				</linearGradient>
				{[
					['r3DustA', '#b9ae99'],
					['r3DustB', '#a59a85'],
				].map(([id, col]) => (
					<radialGradient key={id} id={id}>
						<stop offset="0" stopColor={col} stopOpacity={0.85} />
						<stop offset="0.55" stopColor={col} stopOpacity={0.55} />
						<stop offset="1" stopColor={col} stopOpacity={0} />
					</radialGradient>
				))}
			</defs>
			<rect x={-400} y={-400} width={2720} height={1900} fill="url(#r3Sky)" />
			{head(0.42, 260, 70, '#b7c2c9')}
			{head(0.62, 340, 110, '#aab7bf')}
			{head(0.85, 300, 60, '#bcc6cc')}
			{sc.render()}
			{/* the bonnet and the dashboard */}
			<path d="M -100,1080 L -100,1010 Q 960,962 2020,1010 L 2020,1080 Z" fill="#2a3a52" />
			<path d="M 160,1000 Q 960,968 1760,1000" stroke="#6a7a92" strokeWidth={4} fill="none" opacity={0.7} />
		</g>
	);
};
const RoadMarks: React.FC<{c: number; marks: Marks}> = ({c, marks}) => {
	const cam = camAt(c);
	const P = (s: number, l: number, y: number) => project(cam, rp(s, l, y));
	const k = 1 / marks.zs;
	const els: React.ReactNode[] = [];
	const B = boulderAt(c);
	if (marks.kind === 'drop') {
		const a0 = w(16, 'камень');
		if (B && marks.mf >= a0 && marks.mf < fL) {
			const q = P(B.p[0], B.p[1], B.p[2] + BR);
			const r = q ? Math.max(60, (900 * BR * 1.45) / q[2]) : 0;
			if (q && q[1] > -r * 0.4) els.push(<Marker key="b" paths={[ring(q[0], q[1], r * k * 1.08, r * k)]} p={span(marks.mf, a0, a0 + 12)} w={8 * k} />);
		}
		const a1 = w(16, 'капотом');
		const lp = P(LP[0], LP[1], 0);
		if (lp && marks.mf >= a1 - 2) els.push(<Marker key="lp" paths={[ring(lp[0], lp[1], 130 * k, 46 * k)]} p={span(marks.mf, a1 - 2, a1 + 10)} w={7 * k} color={YEL} o={1 - span(marks.mf, fO + 10, fO + 24)} />);
		const a2 = w(16, 'улетает');
		if (marks.mf >= a2) {
			const pts: [number, number][] = [];
			for (let t = 0; t <= 1.45; t += 0.05) {
				const q = P(LP[0] + V3OUT[0] * t, LP[1] + V3OUT[1] * t, V3OUT[2] * t - 4.9 * t * t + BR);
				if (q) pts.push([q[0], q[1]]);
			}
			if (pts.length > 2) els.push(<Marker key="out" paths={arrow(pts, 30 * k)} p={span(marks.mf, a2, a2 + 16)} w={8 * k} o={1 - span(marks.mf, fO - 6, fO + 4)} />);
		}
	}
	if (marks.kind === 'ghost') {
		const x = w(17, 'крышу');
		const roof = P(S_L, LANE, 1.5);
		if (roof && marks.mf >= x && marks.mf < (marks.end ?? 1e9))
			els.push(
				<g key="x" transform={`translate(${roof[0]},${roof[1] - 20 * k}) scale(${k})`}>
					<Marker paths={['M -60,-60 L 60,60', 'M 60,-60 L -60,60']} p={span(marks.mf, x, x + 8)} w={18} />
				</g>,
			);
	}
	return <g>{els}</g>;
};

// a timer for the replay: «+0,0 с» … «+1,3 с»
const Timer: React.FC<{v: number; x: number; y: number; p: number}> = ({v, x, y, p}) =>
	p <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-150} y={-50} width={300} height={100} rx={20} fill="#fff" stroke={INK} strokeWidth={7} />
			<circle cx={-92} cy={0} r={28} fill="none" stroke={INK} strokeWidth={6} />
			<path d={`M -92,0 L ${-92 + 18 * Math.sin(v * 4.8)},${-18 * Math.cos(v * 4.8)}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />
			<text x={32} y={20} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={58} fill={INK}>
				{`+${v.toFixed(1).replace('.', ',')} с`}
			</text>
		</g>
	);

// ------------------------------------------------------------------------------------------------ shots -----
// the sign is 28 m … 8 m ahead (the rule in shot 18 points back at it)
const fSg0 = Math.round((T15 - 0.5 - 26 / V0) * 30);
const fSg1 = Math.round((T15 - 0.5 - 6 / V0) * 30);
export const S15: React.FC = () => {
	const f = useCurrentFrame();
	const c = f / 30;
	const sg = project(camAt(c), rp(S_SIGN, 4.95, 2.05));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="r15" info={ROAD_INFO} t={c}>
					<RoadScene c={c} />
				</Footage>
				<Tag f={f} at={w(15, 'обрыва') + 2} x={1460} y={600} text="ОБРЫВ" rot={4} to={w(15, 'регистратор') + 30} />
				{sg && <Tag f={f} at={fSg0} x={Math.min(sg[0], 1700)} y={sg[1] - 630 / sg[2] - 60} text="ЗНАК «КАМНЕПАД»" size={38} rot={-3} to={fSg1} />}
			</svg>
			<CaseCard f={f} n={3} place="suhua" name="ТАЙВАНЬ, ШОССЕ СУХУА" date="ФЕВРАЛЬ 2018" cam="dash" pinAt={Math.max(14, w(15, 'тайвань'))} dateAt={w(15, 'февраль')} out={w(15, 'горное') - 8} />
		</AbsoluteFill>
	);
};

export const S16: React.FC = () => {
	const f = useCurrentFrame();
	const c = pw(f, [
		[0, T15],
		[fA, C_A],
		[fK, C_K],
		[fL, T_L],
		[fO, C_O],
	]);
	const slow = f > fK - 2 && f < fO;
	const pip = span(f, fO + 6, fO + 16) * (1 - span(f, L(16) - 10, L(16)));
	const shake = f >= fL && f < fL + 10 ? [(f % 2 ? 1 : -1) * 7, (f % 3) * 3 - 3] : [0, 0];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="r16" info={ROAD_INFO} t={c} jitter={shake as [number, number]} over={<RoadMarks c={c} marks={{kind: 'drop', mf: f, zs: 1}} />}>
					<RoadScene c={c} />
				</Footage>
				{slow && <ReplayBadge f={f} at={fK} label="ЗАМЕДЛЕНО" speed={`×${SLOW.toFixed(1).replace('.', ',')}`} x={1500} y={150} />}
				<Tag f={f} at={w(16, 'капотом') + 6} x={960} y={790} text="ПРЯМО ПЕРЕД КАПОТОМ" bg={YEL} color={INK} size={46} to={fO + 20} />
				<GogaPip id="r16g" f={G(16) + f} p={pip} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.3, -0.2]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

const fS = w(17, 'секунда'); // the ghost sets off
const fX = Math.max(fS + 36, w(17, 'крышу') + 2); // it is under the rock
const fV = Math.max(fX + 24, w(17, 'водитель') - 4); // back to the real end: the car has stopped
const C_GHOST = T_L - 0.07; // the frozen moment: the rock just over the ghost's roof
export const S17: React.FC = () => {
	const f = useCurrentFrame();
	const endC = C_O + (L(16) - fO) / 30;
	const c =
		f < fV
			? pw(f, [
					[0, endC],
					[10, C_GHOST - 0.5],
					[22, C_GHOST],
					[fV, C_GHOST],
				])
			: T_L + 3.2 + (f - fV) / 30;
	const rew = f < 10 ? 1 - f / 10 : 0;
	const ghost = f < fV ? span(f, fS, fX) : 0;
	const pip = span(f, fV + 10, fV + 20) * (1 - span(f, L(17) - 8, L(17)));
	const cg = camAt(C_GHOST);
	const roof = project(cg, rp(S_L, LANE, 1.5));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="r17" info={ROAD_INFO} t={c} over={<RoadMarks c={c} marks={{kind: 'ghost', mf: f, zs: 1, end: fV}} />}>
					<RoadScene c={c} ghost={ghost} />
				</Footage>
				<RewindLines t={f / 30} k={rew} />
				{f >= 10 && f < fV && <ReplayBadge f={f} at={10} x={420} y={170} />}
				{f >= 22 && f < fV && <FreezeBadge f={f} at={22} label="СТОП-КАДР" x={420} y={280} />}
				{f < fV && <Timer v={GAIN * sstep(span(f, fS, fX))} x={1560} y={300} p={span(f, fS - 6, fS + 4)} />}
				{roof && <Tag f={f} at={fX + 4} x={roof[0] + 300} y={roof[1] - 70} text="НА КРЫШУ" size={56} rot={3} to={fV - 2} />}
				<Tag f={f} at={w(17, 'испугом') + 2} x={960} y={300} text="ОТДЕЛАЛСЯ ИСПУГОМ" bg={GREEN} size={56} rot={-2} />
				{f >= fV && f < fV + 6 && <rect x={0} y={0} width={1920} height={1080} fill="#fff" opacity={1 - (f - fV) / 6} />}
				<GogaPip id="r17g" f={G(17) + f} p={pip} face={{eyes: 'closed', mouth: 'smile', brows: 'worried'}} armL="down" armR="down" />
			</svg>
		</AbsoluteFill>
	);
};
