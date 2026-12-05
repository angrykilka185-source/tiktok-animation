// Видео 1 — мост Порт-Манн в тумане (Канада, 29.11.2023, 13:02): the dashcam of a car in the left lane behind a
// concrete mixer; out of the fog — a pickup with a trailer stalled in the middle lane, its driver standing in front
// of it; the mixer swerves left and clips the trailer, the man runs left across the lanes, the mixer passes about a
// metre from him. Shots 5–8 (the rule is in the classroom, shot 9).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeScene, Mixer, Pickup, project, Trailer, type Cam3, type V3} from './r3d';
import {Fig, run, STAND} from './fig';
import {arrow, CaseCard, Footage, type FootageInfo, FreezeBadge, GogaPip, GREEN, Marker, ReplayBadge, RewindLines, ring, Tag} from './kit';
import {G_HEAD_L, G_HEAD_R} from './chobiKit';
import {G, L, pw, solve, sstep, span} from './util';
import {w} from './voice';

// ------------------------------------------------------------------------------------------ the clip's clock -----
const V0 = 12.5; // 45 km/h in the fog
const LANE = 3.7;
const T6 = L(5) / 30; // the second of the clip where shot 6 starts
const T7 = T6 + 1.2; // shot 6 runs 1.2 s, then the clip is paused for the analysis
export const B_SW = T7 + w(7, 'замечает') / 30 + 0.15; // the mixer swerves
const T_BR = B_SW + 0.35; // our car brakes
const sPos = (t: number) => {
	if (t <= T_BR) return V0 * t;
	const a = t - T_BR;
	if (a <= 2) return V0 * T_BR + V0 * a - 2 * a * a;
	const s1 = V0 * T_BR + V0 * 2 - 8;
	return s1 + 4.5 * 2.5 * (1 - Math.exp(-(a - 2) / 2.5));
};
const vel = (t: number) => (sPos(t + 0.05) - sPos(t - 0.05)) / 0.1;
const GAP = 30; // our car behind the mixer
const ZP = V0 * B_SW + GAP + 20.2; // the stalled pickup (its centre)
const ZTR = ZP - 5.4; // the trailer's centre
const ZM = ZP + 3.8; // the man, in front of the pickup
const truckZ = (t: number) => {
	if (t <= B_SW) return sPos(t) + GAP;
	const a = t - B_SW;
	const z0 = sPos(B_SW) + GAP;
	return a <= 2 ? z0 + V0 * a - 1.5 * a * a : z0 + 19 + 6.5 * (a - 2);
};
const truckX = (t: number) => LANE - 2.5 * sstep((t - B_SW) / 1.2);
export const B_CLIP = solve((t) => truckZ(t) + 4.3, ZTR - 1.5, B_SW, B_SW + 4);
export const B_PASS = solve((t) => truckZ(t) + 4.3, ZM, B_SW, B_SW + 5);
const T_RUN = B_PASS - 0.75;
const MX0 = 1.95; // he stands at the front left corner of his pickup, facing the traffic
const manX = (t: number) => (t < T_RUN ? MX0 : Math.max(-2.15, MX0 - 4.2 * (t - T_RUN)));
const FOG = '#c9ccd0';

export const BRIDGE_INFO: FootageInfo = {kind: 'dash', n: 1, place: 'КАНАДА', date: '2023/11/29', clock: 13 * 3600 + 2 * 60 + 9 - B_CLIP, speed: (t) => Math.max(0, vel(t) * 3.6)};

// ------------------------------------------------------------------------------------------------ the scene -----
const camAt = (t: number): Cam3 => {
	const brakeK = span(t, T_BR, T_BR + 0.25) * (1 - span(t, T_BR + 1.4, T_BR + 2.2));
	return {pos: [0, 1.35 + 0.004 * Math.sin(t * 37), sPos(t)], pitch: 0.035 + 0.028 * brakeK, fl: 900};
};
// where things are on the screen at second t (before a zoom): the pickup's tail lights, the man, the mixer's back
export const bridgePts = (t: number) => {
	const c = camAt(t);
	const tz = truckZ(t);
	return {pickup: project(c, [LANE, 0.8, ZP - 2.8]), man: project(c, [manX(t), 1.0, ZM]), mixer: project(c, [truckX(t), 2.4, tz - 4.3])};
};
const zp = (p: [number, number, number] | null, z: {s: number; cx: number; cy: number}): [number, number] => (p ? [960 + (p[0] - z.cx) * z.s, 540 + (p[1] - z.cy) * z.s] : [-999, -999]);
type Marks = {kind: 'pause' | 'loupe' | 'replay'; mf: number; zs: number};
export const BridgeScene: React.FC<{t: number; marks?: Marks}> = ({t, marks}) => {
	const s = sPos(t);
	const cam = camAt(t);
	const sc = makeScene(cam, {fog: FOG, vis: 42, sun: [-0.3, 0.9, -0.3], amb: 0.72, edge: 1});
	// the deck in chunks (so the fog can grade it), the markings, the barriers, the light poles
	for (let z0 = Math.floor(s / 20) * 20; z0 < s + 260; z0 += 20) {
		sc.quad(
			[
				[-2.4, 0, z0],
				[10.5, 0, z0],
				[10.5, 0, z0 + 20],
				[-2.4, 0, z0 + 20],
			],
			'#5f6268',
			{ground: true, edge: null},
		);
		for (const x of [-1.95, 9.3])
			sc.quad(
				[
					[x - 0.08, 0.01, z0],
					[x + 0.08, 0.01, z0],
					[x + 0.08, 0.01, z0 + 20],
					[x - 0.08, 0.01, z0 + 20],
				],
				'#e9e9e2',
				{ground: true, edge: null, dz: -0.5},
			);
		sc.box({p: [-2.6, 0, z0 + 10], s: [0.4, 0.9, 20], c: '#a9aaa6', noEdge: true});
		sc.box({p: [10.7, 0, z0 + 10], s: [0.4, 0.9, 20], c: '#a9aaa6', noEdge: true});
	}
	for (let k = Math.floor(s / 12); k * 12 < s + 140; k++) {
		const z = k * 12;
		for (const x of [1.85, 5.55])
			sc.quad(
				[
					[x - 0.08, 0.01, z],
					[x + 0.08, 0.01, z],
					[x + 0.08, 0.01, z + 3],
					[x - 0.08, 0.01, z + 3],
				],
				'#ecece6',
				{ground: true, edge: null, dz: -0.5},
			);
	}
	for (let k = Math.floor(s / 45); k * 45 < s + 200; k++) {
		const z = k * 45 + 20;
		sc.box({p: [10.7, 0.9, z], s: [0.18, 9, 0.18], c: '#8d9096', noEdge: true});
		sc.box({p: [9.9, 9.6, z], s: [1.8, 0.16, 0.16], c: '#8d9096', noEdge: true});
	}
	// the cable-stayed pylon in the median far ahead, its cables fanning down to the deck's edge
	const PZ = ZP + 160;
	sc.box({p: [-3.6, 0, PZ], s: [2.4, 82, 3.2], c: '#b4b7bb', noEdge: true});
	for (let i = 0; i < 16; i++) {
		for (const dir of [-1, 1]) {
			const zc = PZ + dir * (22 + i * 13);
			if (zc < s + 0.5) continue;
			sc.line([-2.7, 1.1, zc], [-3.3, 78 - i * 2.4, PZ], '#e4e6e8', 2, {worldW: 0.11});
		}
	}
	// the stalled pickup and its trailer (knocked aside by the clip), the hazard lights blinking
	const knock = sstep((t - B_CLIP) / 0.35);
	const blink = Math.floor(t * 1.7) % 2 === 0;
	Pickup(sc, [LANE, 0, ZP], {c: '#e6e6ea', hazard: blink});
	Trailer(sc, [LANE + 0.5 * knock, 0, ZTR + 0.3 * knock], {yaw: 0.32 * knock, hazard: blink});
	// the mixer
	const tx = truckX(t);
	const tz = truckZ(t);
	const yaw = Math.atan2(truckX(t + 0.05) - truckX(t - 0.05), truckZ(t + 0.05) - truckZ(t - 0.05) + 1e-6);
	Mixer(sc, [tx, 0, tz], {yaw, brake: t > B_SW - 0.1});
	// the glow of the lamps through the fog
	const glow = (p: V3, c: string, r = 34) =>
		sc.sprite(
			p,
			() => (
				<g>
					<circle cx={0} cy={0} r={r * 1.9} fill={c} opacity={0.18} />
					<circle cx={0} cy={0} r={r} fill={c} opacity={0.55} />
				</g>
			),
			{fogged: false, dz: -0.3},
		);
	if (blink) {
		for (const sx of [-1, 1]) {
			glow([LANE + sx * 0.86, 0.85, ZP - 2.85], '#ffb02a');
			glow([LANE + 0.5 * knock + sx * 0.78, 0.52, ZTR - 1.55], '#ff8a2a', 26);
		}
	}
	if (t > B_SW - 0.1) for (const sx of [-1, 1]) glow([tx + sx * 1.08, 0.86, tz - 4.38], '#ff3a2a', 30);
	// the man: standing in front of his pickup, then running left across the lanes
	const mx = manX(t);
	const running = t >= T_RUN && mx > -2.15;
	sc.sprite([mx, 0, ZM], () =>
		running ? (
			<Fig flip pose={run((t - T_RUN) * 14)} look={{shirt: '#2f5fa8', shirtD: '#244a86', pants: '#2a2c34', cap: '#1d1f26'}} />
		) : (
			<Fig view="front" pose={STAND} look={{shirt: '#2f5fa8', shirtD: '#244a86', pants: '#2a2c34', cap: '#1d1f26'}} face="none" />
		),
	);
	// the debris of the clip
	if (t > B_CLIP && t < B_CLIP + 1.4) {
		const a = t - B_CLIP;
		for (let i = 0; i < 12; i++) {
			const vx = -2 + ((i * 37) % 9) * 0.6;
			const vy = 2 + ((i * 53) % 7) * 0.5;
			const vz = 3 + ((i * 29) % 8);
			const y = 0.8 + vy * a - 4.9 * a * a;
			if (y < 0) continue;
			sc.sprite([2.8 + vx * a, y, ZTR - 1.5 + vz * a], () => <rect x={-9} y={-6} width={18} height={12} fill="#3a3c42" transform={`rotate(${i * 40 + a * 600})`} />);
		}
	}
	// the analyst's marks, in the screen space of this frame (they follow the road)
	let marksEl: React.ReactNode = null;
	if (marks) {
		const k = 1 / marks.zs;
		const P = (p: V3) => sc.project(p);
		const man = P([mx, 0.9, ZM]);
		const els: React.ReactNode[] = [];
		if (marks.kind === 'loupe') {
			const hz = P([LANE, 0.9, ZP - 1]);
			if (hz && marks.mf >= w(6, 'пикап')) els.push(<Marker key="hz" paths={[ring(hz[0] + 4 * k, hz[1], 150 * k, 90 * k)]} p={span(marks.mf, w(6, 'пикап') + 4, w(6, 'пикап') + 16)} w={8 * k} />);
			if (man && marks.mf >= w(6, 'водитель')) els.push(<Marker key="man" paths={[ring(man[0], man[1] - 4 * k, 46 * k, 80 * k)]} p={span(marks.mf, w(6, 'водитель'), w(6, 'водитель') + 12)} w={7 * k} color="#ffd34a" />);
		} else if (marks.kind === 'pause') {
			const mixer = P([tx, 2.2, tz - 4.3]);
			if (mixer && marks.mf >= w(6, 'бетономешалка')) els.push(<Marker key="mx" paths={[ring(mixer[0], mixer[1], 90 * k, 100 * k)]} p={span(marks.mf, w(6, 'бетономешалка'), w(6, 'бетономешалка') + 12)} w={9 * k} />);
		} else {
			// the mixer's path (its front, from the swerve on), the clip, the gap to the man
			const path: [number, number][] = [];
			for (let q = Math.max(t, B_SW - 0.2); q <= B_PASS + 0.35; q += 0.08) {
				const pt = P([truckX(q), 0.4, truckZ(q) + 4.3]);
				if (pt) path.push([pt[0], pt[1]]);
			}
			const a0 = w(8, 'грузовик');
			if (path.length > 2) els.push(<Marker key="path" paths={arrow(path, 30 * k)} p={span(marks.mf, a0, a0 + 20)} w={9 * k} />);
			const corner = P([LANE - 0.9, 0.7, ZTR - 1.5]);
			if (corner && t >= B_CLIP)
				els.push(
					<g key="clip" transform={`translate(${corner[0]},${corner[1]}) scale(${k})`}>
						<path d="M 0,-46 L 12,-14 L 46,-16 L 18,6 L 30,40 L 0,18 L -30,40 L -18,6 L -46,-16 L -12,-14 Z" fill="#ffd34a" stroke="#e8352e" strokeWidth={5} />
					</g>,
				);
			const near = P([tx - 1.22, 1.0, tz + 4.3]);
			const m2 = P([mx, 1.0, ZM]);
			if (near && m2 && marks.mf >= w(8, 'метре') - 4)
				els.push(
					<Marker
						key="gap"
						paths={[
							`M ${near[0]},${near[1]} L ${m2[0]},${m2[1]}`,
							...arrow(
								[
									[near[0], near[1]],
									[m2[0], m2[1]],
								],
								16 * k,
							).slice(1),
						]}
						p={span(marks.mf, w(8, 'метре') - 4, w(8, 'метре') + 6)}
						w={7 * k}
						color="#ffd34a"
					/>,
				);
			if (man && marks.mf >= w(8, 'метре')) els.push(<Marker key="man" paths={[ring(man[0], man[1] - 6 * k, 34 * k, 50 * k)]} p={span(marks.mf, w(8, 'метре'), w(8, 'метре') + 10)} w={7 * k} color="#ffd34a" />);
		}
		marksEl = <g>{els}</g>;
	}
	return (
		<g>
			<defs>
				<linearGradient id="b1Sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#d9dbde" />
					<stop offset="1" stopColor={FOG} />
				</linearGradient>
			</defs>
			<rect x={-400} y={-300} width={2720} height={1680} fill="url(#b1Sky)" />
			{sc.render()}
			{marksEl}
			{/* the bonnet of our car and the dashboard's edge */}
			<path d="M -100,1080 L -100,1012 Q 960,968 2020,1012 L 2020,1080 Z" fill="#2c2f36" />
			<path d="M 120,1004 Q 960,972 1800,1004" stroke="#5a5f6a" strokeWidth={4} fill="none" opacity={0.7} />
		</g>
	);
};

// the screen point of the pickup at second t (for zooming in on it)
const focusAt = (t: number): [number, number] => {
	const s = sPos(t);
	const z = ZP - 4 - s;
	return [960 + (900 * (LANE - 0.6)) / z, 540 - 900 * 0.035 - (900 * (0.6 - 1.35)) / z];
};

// ------------------------------------------------------------------------------------------------- shots -----
export const S05: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="b5" info={BRIDGE_INFO} t={t}>
					<BridgeScene t={t} />
				</Footage>
			</svg>
			<CaseCard f={f} n={1} place="portmann" name="КАНАДА, МОСТ ПОРТ-МАНН" date="29.11.2023" cam="dash" pinAt={16} dateAt={w(5, 'ноябрь')} out={w(5, 'длинный') - 8} />
		</AbsoluteFill>
	);
};

// the analyst's loupe: a round window with the picture around (fx, fy) magnified LZ times
const Loupe: React.FC<{f: number; at: number; t: number; fx: number; fy: number; lx: number; ly: number; r?: number; LZ?: number; tx: number; ty: number}> = ({f, at, t, fx, fy, lx, ly, r = 250, LZ = 4.2, tx, ty}) => {
	if (f < at) return null;
	const p = sstep(span(f, at, at + 10));
	const ang = Math.atan2(ty - ly, tx - lx);
	return (
		<g>
			<defs>
				<clipPath id="b6loupe">
					<circle cx={lx} cy={ly} r={r * p} />
				</clipPath>
			</defs>
			<line x1={lx + Math.cos(ang) * r * p} y1={ly + Math.sin(ang) * r * p} x2={tx} y2={ty} stroke="#fff" strokeWidth={6} opacity={p} />
			<circle cx={tx} cy={ty} r={22} fill="none" stroke="#fff" strokeWidth={5} opacity={p} />
			<g clipPath="url(#b6loupe)">
				<rect x={lx - r} y={ly - r} width={r * 2} height={r * 2} fill="#c9ccd0" />
				<g transform={`translate(${lx},${ly}) scale(${LZ}) translate(${-fx},${-fy})`}>
					<BridgeScene t={t} marks={{kind: 'loupe', mf: f, zs: LZ}} />
				</g>
			</g>
			<circle cx={lx} cy={ly} r={r * p} fill="none" stroke="#fff" strokeWidth={12} />
			<circle cx={lx} cy={ly} r={r * p + 6} fill="none" stroke="#16161c" strokeWidth={3} />
			<g transform={`translate(${lx + r * 0.72 * p},${ly + r * 0.72 * p}) rotate(45)`} opacity={p}>
				<rect x={-16} y={0} width={32} height={110} rx={12} fill="#16161c" />
			</g>
		</g>
	);
};

export const S06: React.FC = () => {
	const f = useCurrentFrame();
	const t = pw(f, [
		[0, T6],
		[36, T7],
		[L(6), T7],
	]);
	const P0 = bridgePts(T7);
	const pk = P0.pickup ?? [1000, 520, 60];
	const mn = P0.man ?? [990, 520, 60];
	const mx = P0.mixer ?? [1100, 420, 30];
	const fx = (pk[0] + mn[0]) / 2 + 6;
	const fy = pk[1] - 8;
	const lx = 560;
	const ly = 400;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="b6" info={BRIDGE_INFO} t={t}>
					<BridgeScene t={t} marks={{kind: 'pause', mf: f, zs: 1}} />
				</Footage>
				<FreezeBadge f={f} at={38} label="ПАУЗА" y={190} />
				<Loupe f={f} at={w(6, 'пикап') - 6} t={t} fx={fx} fy={fy} lx={lx} ly={ly} tx={fx} ty={fy} />
				<Tag f={f} at={w(6, 'пикап') + 8} x={lx} y={ly + 300} text="ПИКАП С ПРИЦЕПОМ" />
				<Tag f={f} at={w(6, 'водитель') + 6} x={lx - 250} y={ly - 220} text="ВОДИТЕЛЬ" bg="#ffd34a" color="#16161c" rot={-4} />
				<Tag f={f} at={w(6, 'бетономешалка') + 6} x={Math.min(1640, mx[0] + 260)} y={Math.max(330, mx[1] - 150)} text="БЕТОНОМЕШАЛКА" rot={3} />
			</svg>
		</AbsoluteFill>
	);
};

export const S07: React.FC = () => {
	const f = useCurrentFrame();
	const fA = w(7, 'замечает');
	const fB = Math.max(fA + 40, w(7, 'туда') + 18);
	const t = pw(f, [
		[0, T7],
		[fA, B_SW - 0.15],
		[fB, B_PASS + 0.4],
	]);
	const slow = f > fA && f < fB;
	const pip = span(f, fB - 30, fB - 18) * (1 - span(f, L(7) - 10, L(7)));
	const zk = sstep(span(f, fA - 10, fA + 14));
	const PZ0 = bridgePts(B_CLIP);
	const zc = PZ0.pickup ?? [1000, 520, 40];
	const zoom = {s: 1 + 0.7 * zk, cx: 960 + (zc[0] - 40 - 960) * zk, cy: 540 + (zc[1] - 30 - 540) * zk};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="b7" info={BRIDGE_INFO} t={t} zoom={zoom}>
					<BridgeScene t={t} />
				</Footage>
				{slow && <ReplayBadge f={f} at={fA + 2} label="ЗАМЕДЛЕНО" speed="×0,3" />}
				<GogaPip id="b7g" f={G(7) + f} p={pip} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.3, -0.2]}} armL={G_HEAD_L} armR={G_HEAD_R} />
			</svg>
		</AbsoluteFill>
	);
};

export const S08: React.FC = () => {
	const f = useCurrentFrame();
	const fC = w(8, 'задевает');
	const fM = w(8, 'метре');
	const t = pw(f, [
		[0, B_SW - 0.7],
		[10, B_SW - 0.7],
		[fC, B_CLIP],
		[fM, B_PASS],
		[fM + 30, B_PASS],
		[L(8), B_PASS + 0.5],
	]);
	const zs = 2.5;
	const [fx, fy] = focusAt(B_CLIP);
	const rew = 1 - span(f, 0, 10);
	const P1 = bridgePts(B_PASS);
	const gp = zp(P1.man, {s: zs, cx: fx - 30, cy: fy - 30});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Footage id="b8" info={BRIDGE_INFO} t={rew > 0 ? B_PASS + 1 - (B_PASS + 1.7 - B_SW) * (1 - rew) : t} zoom={{s: zs, cx: fx - 30, cy: fy - 30}}>
					<BridgeScene t={rew > 0 ? B_PASS + 1 - (B_PASS + 1.7 - B_SW) * (1 - rew) : t} marks={{kind: 'replay', mf: f, zs}} />
				</Footage>
				<RewindLines t={f / 30} k={rew} />
				<ReplayBadge f={f} at={10} />
				<Tag f={f} at={fM + 4} x={gp[0]} y={gp[1] + 120} text="≈ 1 МЕТР" bg="#ffd34a" color="#16161c" size={56} />
				<Tag f={f} at={w(8, 'ни') + 2} x={960} y={300} text="НИ ЦАРАПИНЫ" bg={GREEN} size={58} rot={-2} />
			</svg>
		</AbsoluteFill>
	);
};
