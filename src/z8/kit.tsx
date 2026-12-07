// «Каково это — умереть в пожаре» — the kit: flames (layered tongues that flicker on their own, a glow, sparks, embers),
// smoke (a layer under the ceiling with a billowing lower edge, a rising plume, wisps), the fire HUD (the time since the
// fire started and the heat under the ceiling), the things of the flat (the power strip with its plugs, the oil heater,
// the kettle, the fir tree with its garland, the smoke detector and its 9-volt battery, the phone), the mistakes counter.
// The flat itself (the cross-section) and Гога asleep / crawling are in flat.tsx.
import React from 'react';
import {interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {HEAVY} from '../components/Overlays';
import {mix, rnd} from '../z1/kit';

export {BigTitle, camAt, camT, ICE, INK, Layer, mix, Plaque, RED, rnd, Stage16, YEL} from '../z1/kit';
export type {Cam} from '../z1/kit';
export {arm, armTo, Chip, hangTo, You} from '../z2/kit';
export {Phone, Vig} from '../z3/kit';
export {HUDB} from '../z4/kit';
export {HEAVY};

export const INKC = '#16161c';
export const FIRE = {deep: '#c8261a', red: '#e8461e', orange: '#ff8a1c', yellow: '#ffd23a', core: '#fff4c2'};
export const SMOKE = {dark: '#16161b', mid: '#2c2c33', light: '#4a4a54', pale: '#7c7c88'};
export const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t));
export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const fadeOut = (f: number, a: number, b: number) => interpolate(f, [a, b], [1, 0], clamp);

// ------------------------------------------------------------------------------------------------- fire -----
// the shared gradients (put once in every svg that draws fire or smoke)
export const FireDefs: React.FC = () => (
	<defs>
		<radialGradient id="fz-glow">
			<stop offset="0" stopColor="#ffcf6a" stopOpacity={0.95} />
			<stop offset="0.35" stopColor="#ff8a2a" stopOpacity={0.55} />
			<stop offset="1" stopColor="#ff5a0a" stopOpacity={0} />
		</radialGradient>
		<radialGradient id="fz-puff">
			<stop offset="0" stopColor={SMOKE.light} stopOpacity={0.95} />
			<stop offset="0.6" stopColor={SMOKE.mid} stopOpacity={0.75} />
			<stop offset="1" stopColor={SMOKE.mid} stopOpacity={0} />
		</radialGradient>
		<radialGradient id="fz-wisp">
			<stop offset="0" stopColor="#9a9aa6" stopOpacity={0.55} />
			<stop offset="1" stopColor="#9a9aa6" stopOpacity={0} />
		</radialGradient>
		<radialGradient id="fz-spark">
			<stop offset="0" stopColor="#ffffff" stopOpacity={1} />
			<stop offset="0.3" stopColor="#fff2a0" stopOpacity={0.9} />
			<stop offset="1" stopColor="#ffb020" stopOpacity={0} />
		</radialGradient>
	</defs>
);
// one tongue of a flame: a teardrop from a round base (cx, y, radius r) up to its tip
const tongue = (cx: number, y: number, r: number, tipX: number, tipY: number) => {
	const th = y - tipY;
	return `M ${cx - r},${y} C ${cx - r},${y - th * 0.42} ${tipX - r * 0.3},${tipY + th * 0.36} ${tipX},${tipY} C ${tipX + r * 0.3},${tipY + th * 0.36} ${cx + r},${y - th * 0.42} ${cx + r},${y} A ${r} ${r * 0.8} 0 0 1 ${cx - r},${y} Z`;
};
// a flame: its base centre (x, y), width w, height h; it flickers with f. lean tilts the tips (+ to the right)
export const Flame: React.FC<{x: number; y: number; w: number; h: number; f: number; seed?: number; lean?: number; glow?: number; n?: number; o?: number}> = ({
	x,
	y,
	w,
	h,
	f,
	seed = 0,
	lean = 0,
	glow = 1,
	n,
	o = 1,
}) => {
	if (w <= 1 || h <= 1) return null;
	const N = n ?? Math.max(2, Math.min(7, Math.round(w / 34)));
	const tips = Array.from({length: N}).map((_, i) => {
		const u = (i + 0.5) / N;
		const mid = 1 - Math.abs(u - 0.5) * 1.3;
		const fl = 0.82 + 0.13 * Math.sin(f * 0.61 + i * 2.13 + seed * 1.7) + 0.07 * Math.sin(f * 1.37 + i * 4.71 + seed * 3.1);
		const th = h * (0.5 + 0.5 * mid) * fl * (0.85 + 0.3 * rnd(i + seed * 13));
		const sway = (Math.sin(f * 0.29 + i * 1.31 + seed) * 0.08 + Math.sin(f * 0.83 + i * 0.7 + seed * 2) * 0.04) * w + lean * th * 0.35;
		const cx = x - w / 2 + u * w;
		return {cx, th, tipX: cx + sway};
	});
	const r = (w / N) * 0.78;
	const layer = (k: number, col: string, op: number) => (
		<g fill={col} opacity={op}>
			{tips.map((t, i) => (
				<path key={i} d={tongue(t.cx + (x - t.cx) * (1 - k) * 0.6, y, r * k, t.cx + (t.tipX - t.cx) * k + (x - t.cx) * (1 - k) * 0.6, y - t.th * k)} />
			))}
		</g>
	);
	// little flicks that break off the tips and rise
	const flicks = Array.from({length: Math.min(4, N)}).map((_, i) => {
		const per = 16 + ((i * 7) % 9);
		const ph = ((f + i * 11 + seed * 5) % per) / per;
		const t = tips[(i * 2 + 1) % N];
		const fx = t.tipX + Math.sin(i * 3 + f * 0.2) * r * 0.4;
		const fy = y - t.th - ph * h * 0.35;
		const rr = r * 0.35 * (1 - ph);
		return rr > 0.5 ? <path key={i} d={tongue(fx, fy, rr, fx + lean * rr, fy - rr * 3.2)} fill={FIRE.orange} opacity={(1 - ph) * 0.9} /> : null;
	});
	return (
		<g opacity={o}>
			{glow > 0 && <ellipse cx={x} cy={y - h * 0.35} rx={Math.max(w, h * 0.6) * 1.25} ry={h * 0.95 + w * 0.3} fill="url(#fz-glow)" opacity={0.55 * glow} />}
			{flicks}
			{layer(1, FIRE.red, 0.95)}
			{layer(0.82, FIRE.orange, 1)}
			{layer(0.58, FIRE.yellow, 1)}
			{layer(0.32, FIRE.core, 0.95)}
		</g>
	);
};
// a band of flames along a line (x0…x1 at y), height h — for a burning edge, the sofa, the ceiling
export const FlameRow: React.FC<{x0: number; x1: number; y: number; h: number; f: number; seed?: number; lean?: number; glow?: number; o?: number}> = ({x0, x1, y, h, f, seed = 0, lean = 0, glow = 1, o = 1}) => {
	const W = x1 - x0;
	if (W <= 2 || h <= 2) return null;
	const k = Math.max(1, Math.round(W / 110));
	return (
		<g>
			{Array.from({length: k}).map((_, i) => {
				const cx = x0 + ((i + 0.5) * W) / k;
				const hh = h * (0.75 + 0.35 * rnd(i * 3 + seed));
				return <Flame key={i} x={cx} y={y} w={(W / k) * 1.25} h={hh} f={f + i * 7} seed={seed + i * 2.3} lean={lean} glow={glow * 0.7} o={o} />;
			})}
		</g>
	);
};
// a spark: a white star with rays thrown out (p 0…1 of its life)
export const Spark: React.FC<{x: number; y: number; p: number; s?: number; seed?: number}> = ({x, y, p, s = 1, seed = 0}) => {
	if (p <= 0 || p >= 1) return null;
	const k = Math.sin(Math.PI * Math.min(1, p * 1.6)) * s;
	return (
		<g>
			<circle cx={x} cy={y} r={60 * k} fill="url(#fz-spark)" />
			{Array.from({length: 9}).map((_, i) => {
				const a = (i / 9) * Math.PI * 2 + rnd(i + seed) * 0.6;
				const l0 = 10 * s + p * 50 * s;
				const l1 = l0 + (22 + rnd(i * 5 + seed) * 30) * s * (1 - p);
				return <line key={i} x1={x + Math.cos(a) * l0} y1={y + Math.sin(a) * l0} x2={x + Math.cos(a) * l1} y2={y + Math.sin(a) * l1} stroke={i % 3 ? '#fff3a0' : '#ffffff'} strokeWidth={4 * s} strokeLinecap="round" opacity={1 - p} />;
			})}
			<circle cx={x} cy={y} r={9 * k} fill="#fff" />
		</g>
	);
};
// embers rising from (x, y) over a width w; on — how many there are 0…1
export const Embers: React.FC<{x: number; y: number; w: number; h: number; f: number; on?: number; seed?: number}> = ({x, y, w, h, f, on = 1, seed = 0}) => (
	<g>
		{Array.from({length: Math.round(14 * on)}).map((_, i) => {
			const per = 40 + ((i * 13) % 30);
			const t = ((f + i * 17 + seed * 7) % per) / per;
			const ex = x - w / 2 + rnd(i + seed) * w + Math.sin(f / 9 + i) * 14;
			const ey = y - t * h;
			return <circle key={i} cx={ex} cy={ey} r={2.5 + (i % 3)} fill={i % 2 ? FIRE.yellow : FIRE.orange} opacity={(1 - t) * 0.95} />;
		})}
	</g>
);

// ------------------------------------------------------------------------------------------------ smoke -----
// the lower edge of a smoke layer: a slow, billowing line
const edgeY = (x: number, f: number, base: number, amp: number, seed: number) => base + amp * (Math.sin(x / 47 + f / 17 + seed) * 0.5 + Math.sin(x / 19 - f / 11 + seed * 2) * 0.25 + Math.sin(x / 113 + f / 29) * 0.4);
// a smoke layer under a ceiling: from x0 to x1, the ceiling at top, its lower edge `depth` below; k — how thick (0…1).
// The lower edge is a row of round billows (a cartoon cloud bottom) that drift and breathe, with a lighter rim; head —
// the layer is still flowing along the ceiling: its front is a big rounded nose (dir — which way it flows)
export const SmokeLayer: React.FC<{id: string; x0: number; x1: number; top: number; depth: number; f: number; k?: number; seed?: number; lit?: number; head?: number; dir?: 1 | -1; drift?: number}> = ({
	id: uid,
	x0,
	x1,
	top,
	depth,
	f,
	k = 0.9,
	seed = 0,
	lit = 0,
	head,
	dir = 1,
	drift = 0.25,
}) => {
	if (depth <= 1 || x1 - x0 < 2) return null;
	const r0 = Math.max(7, Math.min(46, depth * 0.3));
	const amp = Math.min(10, depth * 0.12);
	const base = top + depth - r0 * 0.7;
	const nose = head !== undefined ? Math.min(depth * 0.55, (x1 - x0) * 0.5) : 0;
	const L = x0 - 2 * r0;
	const R = x1 + 2 * r0;
	// the billows: a fixed row (anchored in the world, so it never jumps as the layer spreads); each one breathes
	const bumps: {a: number; b: number; r: number}[] = [];
	let x = -400 + seed * 13;
	let i = 0;
	while (x < R && i < 600) {
		const r = r0 * (0.7 + 0.6 * rnd(i * 3 + seed * 17)) * (1 + 0.07 * Math.sin(f / 13 + i * 1.3));
		if (x + 2 * r > L) bumps.push({a: x, b: x + 2 * r, r});
		x += 2 * r0 * (0.7 + 0.6 * rnd(i * 3 + seed * 17)) * 0.92;
		i++;
	}
	const yAt = (xx: number) => edgeY(xx, f, base, amp, seed);
	let d = `M ${L},${top} L ${R},${top} L ${R},${yAt(R).toFixed(1)}`;
	let rim = '';
	for (let j = bumps.length - 1; j >= 0; j--) {
		const {a, b, r} = bumps[j];
		const ya = yAt(b);
		const yb = yAt(a);
		const seg = ` C ${b.toFixed(1)},${(ya + r * 1.15).toFixed(1)} ${a.toFixed(1)},${(yb + r * 1.15).toFixed(1)} ${a.toFixed(1)},${yb.toFixed(1)}`;
		d += ` L ${b.toFixed(1)},${ya.toFixed(1)}${seg}`;
		rim += ` M ${(b - r * 0.25).toFixed(1)},${(ya + r * 0.55).toFixed(1)} C ${(b - r * 0.4).toFixed(1)},${(ya + r * 0.95).toFixed(1)} ${(a + r * 0.6).toFixed(1)},${(yb + r * 1.0).toFixed(1)} ${(a + r * 0.35).toFixed(1)},${(yb + r * 0.75).toFixed(1)}`;
	}
	d += ` L ${L},${top} Z`;
	const id = `smk-${uid}`;
	return (
		<g>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={SMOKE.dark} stopOpacity={Math.min(1, k + 0.06)} />
					<stop offset="1" stopColor={SMOKE.mid} stopOpacity={k * 0.88} />
				</linearGradient>
				<clipPath id={`${id}c`}>
					<rect x={dir > 0 ? x0 : x0 + nose} y={top} width={Math.max(0, x1 - x0 - nose)} height={depth + r0 * 2} />
					{nose > 0 && <ellipse cx={dir > 0 ? x1 - nose : x0 + nose} cy={top + depth * 0.5} rx={nose} ry={depth * 0.62} />}
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}c)`}>
				<path d={d} fill={`url(#${id})`} />
				<path d={rim} stroke={SMOKE.pale} strokeWidth={Math.max(2, r0 * 0.14)} fill="none" strokeLinecap="round" opacity={0.45 * k} />
				{/* slow swirls inside */}
				{depth > 60 &&
					Array.from({length: Math.round((x1 - x0) / 160)}).map((_, j) => {
						const sx = x0 + ((j * 160 + f * drift * 1.6 * dir + seed * 50) % (x1 - x0 + 160)) - 80;
						const sy = top + depth * (0.35 + 0.3 * rnd(j + seed));
						return <path key={j} d={`M ${sx},${sy} q 30,-${depth * 0.12} 60,0 t 60,0`} stroke={SMOKE.light} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.35 * k} />;
					})}
				{lit > 0 && <path d={d} fill="#ff6a1a" opacity={Math.min(0.5, 0.16 * lit)} />}
			</g>
		</g>
	);
};
// a rising plume of smoke from (x, y) up to `top` (it spreads as it rises); k — how thick
export const Plume: React.FC<{x: number; y: number; top: number; f: number; k?: number; w?: number; seed?: number; drift?: number}> = ({x, y, top, f, k = 1, w = 60, seed = 0, drift = 0}) => {
	if (k <= 0 || y - top < 10) return null;
	const n = 12;
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const t = ((f * 0.9 + i * ((y - top) / n) * 0.9 + seed * 37) % (y - top)) / (y - top);
				const px = x + Math.sin(f / 15 + i * 1.9 + seed) * (8 + t * 26) + drift * t * (y - top);
				const py = y - t * (y - top);
				const rr = (w * 0.35 + t * w * 0.9) * (0.8 + 0.3 * rnd(i + seed));
				return <circle key={i} cx={px} cy={py} r={rr} fill="url(#fz-puff)" opacity={k * (0.45 + 0.5 * t) * Math.min(1, (1 - t) * 6)} />;
			})}
		</g>
	);
};
// thin wisps drifting (the smell of burning; the smoke at the start)
export const Wisps: React.FC<{x: number; y: number; f: number; n?: number; dx?: number; dy?: number; s?: number; o?: number; seed?: number}> = ({x, y, f, n = 6, dx = 160, dy = -60, s = 1, o = 1, seed = 0}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const per = 70 + ((i * 17) % 40);
			const t = ((f + i * 23 + seed * 11) % per) / per;
			const wx = x + dx * t + Math.sin(f / 12 + i * 2) * 12 * s;
			const wy = y + dy * t + Math.cos(f / 15 + i) * 8 * s;
			return <ellipse key={i} cx={wx} cy={wy} rx={(26 + t * 40) * s} ry={(12 + t * 16) * s} fill="url(#fz-wisp)" opacity={o * Math.sin(Math.PI * t)} />;
		})}
	</g>
);

// ---------------------------------------------------------------------------------------------- the HUD -----
// the time since the fire started (m:ss) and the heat under the living-room ceiling
export const ceilTemp = (t: number) => Math.round(interpolate(t, [0, 15, 30, 60, 120, 180, 215, 220, 260, 600], [22, 45, 110, 210, 330, 460, 560, 600, 880, 950], clamp));
export const mmss = (t: number) => {
	const s = Math.max(0, Math.floor(t));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export type FireKey = [number, number]; // [frame, seconds of the fire]
export const fireAt = (f: number, keys: FireKey[]) => {
	if (f <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) if (f <= keys[i + 1][0]) return interpolate(f, [keys[i][0], keys[i + 1][0]], [keys[i][1], keys[i + 1][1]], clamp);
	return keys[keys.length - 1][1];
};
export const FireHud: React.FC<{f: number; t: number; show: [number, number][]; temp?: boolean}> = ({f, t, show, temp = true}) => {
	let o = 0;
	for (const [a, b] of show) o = Math.max(o, interpolate(f, [a, a + 10, b - 10, b], [0, 1, 1, 0], clamp));
	if (o <= 0) return null;
	const T = ceilTemp(t);
	const hot = Math.min(1, Math.max(0, (T - 40) / 560));
	const col = mix('#ffd34a', '#ff3b2a', hot);
	return (
		<div style={{position: 'absolute', top: 24, right: 24, opacity: o, background: 'rgba(10,12,20,0.86)', border: '3px solid rgba(255,255,255,0.14)', borderRadius: 18, padding: '10px 20px 12px', color: '#fff', fontFamily: HEAVY, fontWeight: 900, minWidth: 250}}>
			<div style={{fontSize: 18, letterSpacing: 2, opacity: 0.75}}>С НАЧАЛА ПОЖАРА</div>
			<div style={{fontSize: 64, lineHeight: 1.05, color: t >= 600 ? '#ff5a4a' : '#fff', fontVariantNumeric: 'tabular-nums'}}>{mmss(t)}</div>
			{temp && (
				<div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 4}}>
					<div style={{width: 14, height: 34, borderRadius: 7, background: 'rgba(255,255,255,0.15)', position: 'relative', overflow: 'hidden'}}>
						<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${20 + hot * 80}%`, background: col}} />
					</div>
					<div style={{fontSize: 18, letterSpacing: 1, opacity: 0.8}}>ПОД ПОТОЛКОМ</div>
					<div style={{fontSize: 34, color: col, fontVariantNumeric: 'tabular-nums'}}>{T}°</div>
				</div>
			)}
		</div>
	);
};

// ------------------------------------------------------------------------------------------- the things -----
// a power strip on the floor (x, y = its bottom left), plugs in its sockets: 'heater' | 'garland' | 'phone' | ''
// heat 0…1 — the cable glows and the plastic sags; melt 0…1
export const PowerStrip: React.FC<{x: number; y: number; s?: number; heat?: number; melt?: number; plugs?: string[]; led?: boolean}> = ({x, y, s = 1, heat = 0, melt = 0, plugs = ['heater', 'garland', 'phone'], led = true}) => {
	const W = 150;
	const body = mix('#f2f2ee', '#3a2a22', melt * 0.8);
	const plugCol = (p: string) => (p === 'heater' ? '#2b2d33' : p === 'garland' ? '#2e8a4a' : '#f4f4f4');
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<ellipse cx={W / 2} cy={2} rx={W * 0.6} ry={6} fill="#000" opacity={0.25} />
			{/* the body, a little warped when it melts */}
			<path d={`M 0,-4 L 0,-24 Q ${W * 0.5},${-28 + melt * 8} ${W},-24 L ${W},-4 Q ${W * 0.5},${-2 + melt * 4} 0,-4 Z`} fill={body} stroke="#9a9a94" strokeWidth={3} />
			<rect x={W + 2} y={-22} width={18} height={14} rx={4} fill="#e04030" stroke="#8a2018" strokeWidth={2} />
			{led && <circle cx={W + 11} cy={-15} r={3.4} fill="#ffcf4a" />}
			{plugs.map((p, i) =>
				p ? (
					<g key={i} transform={`translate(${18 + i * 40},-24)`}>
						<rect x={-12} y={-20} width={24} height={22} rx={6} fill={plugCol(p)} stroke="#16161c" strokeWidth={2} />
						<rect x={-5} y={-34} width={10} height={16} rx={3} fill={plugCol(p)} stroke="#16161c" strokeWidth={2} />
					</g>
				) : (
					<g key={i} transform={`translate(${18 + i * 40},-16)`}>
						<circle r={8} fill="#d8d8d2" />
						<circle cx={-3} r={1.6} fill="#555" />
						<circle cx={3} r={1.6} fill="#555" />
					</g>
				),
			)}
			{/* the wire to the wall: thin; it glows when it overheats */}
			<path d={`M ${W + 20},-14 C ${W + 60},-12 ${W + 70},-4 ${W + 110},-6`} stroke={mix('#efefe8', '#ff5a1a', heat)} strokeWidth={6} fill="none" strokeLinecap="round" />
			{heat > 0.2 && <path d={`M ${W + 20},-14 C ${W + 60},-12 ${W + 70},-4 ${W + 110},-6`} stroke="#ffb02a" strokeWidth={16} fill="none" strokeLinecap="round" opacity={(heat - 0.2) * 0.5} />}
		</g>
	);
};
// an oil heater on wheels (x = centre, y = the floor); on — the red lamp, heat waves above
export const Heater: React.FC<{x: number; y: number; s?: number; on?: boolean; f?: number; ribs?: number}> = ({x, y, s = 1, on = true, f = 0, ribs = 7}) => {
	const w = ribs * 13;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<ellipse cx={0} cy={0} rx={w * 0.62} ry={7} fill="#000" opacity={0.22} />
			{[-1, 1].map((sd) => (
				<circle key={sd} cx={sd * w * 0.38} cy={-8} r={8} fill="#2b2d33" />
			))}
			{Array.from({length: ribs}).map((_, i) => (
				<rect key={i} x={-w / 2 + i * 13} y={-118} width={12} height={104} rx={6} fill={i % 2 ? '#e8e6df' : '#f6f4ee'} stroke="#a9a59a" strokeWidth={2} />
			))}
			<rect x={w / 2 - 6} y={-110} width={20} height={30} rx={5} fill="#d9d6cc" stroke="#a9a59a" strokeWidth={2} />
			<circle cx={w / 2 + 4} cy={-102} r={4} fill={on ? '#ff3b2a' : '#6a6a6a'} />
			{on &&
				[0, 1, 2].map((k) => {
					const t = ((f + k * 14) % 42) / 42;
					return <path key={k} d={`M ${-w * 0.3 + k * w * 0.3},${-126 - t * 60} q 8,-10 0,-20 q -8,-10 0,-20`} stroke="#ffb26a" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55 * Math.sin(Math.PI * t)} />;
				})}
		</g>
	);
};
// an electric kettle (x = centre, y = the bottom), boiling 0…1 (steam, bubbles)
export const Kettle: React.FC<{x: number; y: number; s?: number; boil?: number; f?: number}> = ({x, y, s = 1, boil = 0, f = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={0} rx={80} ry={10} fill="#000" opacity={0.2} />
		<rect x={-70} y={-16} width={140} height={16} rx={6} fill="#2b2d33" />
		<path d="M -60,-16 L -52,-150 Q 0,-170 52,-150 L 60,-16 Z" fill="#f4f4f0" stroke="#a9a59a" strokeWidth={4} />
		<path d="M 52,-140 C 96,-136 100,-60 58,-40" stroke="#2b2d33" strokeWidth={14} fill="none" strokeLinecap="round" />
		<path d="M -54,-120 L -96,-150 L -84,-158 L -50,-138 Z" fill="#f4f4f0" stroke="#a9a59a" strokeWidth={4} />
		<rect x={-30} y={-176} width={60} height={14} rx={6} fill="#2b2d33" />
		<rect x={-30} y={-110} width={14} height={70} rx={6} fill="#bfe6ff" opacity={0.8} />
		<circle cx={30} cy={-30} r={5} fill={boil > 0 ? '#4aa8ff' : '#6a6a6a'} />
		{boil > 0 &&
			[0, 1, 2, 3].map((k) => {
				const t = ((f + k * 9) % 36) / 36;
				return <ellipse key={k} cx={-92 + Math.sin(f / 6 + k) * 6 - t * 30} cy={-160 - t * 90} rx={14 + t * 24} ry={10 + t * 14} fill="#ffffff" opacity={0.7 * boil * (1 - t)} />;
			})}
	</g>
);
// a ceiling smoke detector (x, y = the ceiling at its centre); led 'off' | 'green' | 'red' | 'blink'; open — no lid, battery out
export const Detector: React.FC<{x: number; y: number; s?: number; led?: 'off' | 'green' | 'red' | 'blink'; f?: number; scream?: number; chirp?: number; flip?: boolean}> = ({x, y, s = 1, led = 'green', f = 0, scream = 0, chirp = 0, flip = false}) => {
	const ledOn = led === 'green' || led === 'red' || (led === 'blink' && f % 30 < 4);
	return (
		<g transform={`translate(${x},${y}) scale(${s},${flip ? -s : s})`}>
			<path d="M -70,0 L -66,18 Q 0,34 66,18 L 70,0 Z" fill="#f4f4f0" stroke="#a9a59a" strokeWidth={3} />
			<path d="M -46,24 Q 0,44 46,24 L 40,30 Q 0,48 -40,30 Z" fill="#e6e4dc" stroke="#a9a59a" strokeWidth={2} />
			{[-30, -15, 0, 15, 30].map((sx) => (
				<rect key={sx} x={sx - 3} y={14} width={6} height={10} rx={3} fill="#c9c6bb" />
			))}
			<circle cx={50} cy={14} r={5} fill={ledOn ? (led === 'red' || led === 'blink' ? '#ff3b2a' : '#3adc6a') : '#8a8a84'} />
			{ledOn && <circle cx={50} cy={14} r={12} fill={led === 'green' ? '#3adc6a' : '#ff3b2a'} opacity={0.3} />}
			{/* a short chirp: two little arcs; a scream: big rings */}
			{chirp > 0 &&
				[1, 2].map((k) => <path key={k} d={`M ${70 + k * 14},${8 - k * 10} q ${10 + k * 6},${20 + k * 8} 0,${40 + k * 16}`} stroke="#ffd34a" strokeWidth={5} fill="none" strokeLinecap="round" opacity={chirp} transform={`translate(0,${-6})`} />)}
			{scream > 0 &&
				[0, 1, 2].map((k) => {
					const t = ((f + k * 8) % 24) / 24;
					return <ellipse key={k} cx={0} cy={30} rx={60 + t * 160} ry={30 + t * 80} fill="none" stroke="#ff3b2a" strokeWidth={8 * (1 - t)} opacity={scream * (1 - t)} />;
				})}
		</g>
	);
};
// a 9-volt battery (centre x, y), its snaps up; ang — degrees
export const Battery: React.FC<{x: number; y: number; s?: number; ang?: number}> = ({x, y, s = 1, ang = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`}>
		<rect x={-26} y={-40} width={52} height={80} rx={8} fill="#2b2d33" stroke="#16161c" strokeWidth={3} />
		<rect x={-26} y={-40} width={52} height={26} rx={8} fill="#e8b02a" />
		<rect x={-26} y={-20} width={52} height={6} fill="#e8b02a" />
		<rect x={-16} y={-54} width={12} height={14} rx={3} fill="#c9c6bb" stroke="#16161c" strokeWidth={2} />
		<path d="M 6,-54 L 20,-54 L 22,-47 L 20,-40 L 6,-40 L 4,-47 Z" fill="#c9c6bb" stroke="#16161c" strokeWidth={2} />
		<text x={0} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={24} fill="#fff">
			9V
		</text>
	</g>
);
// the phone lying on the floor, its screen lit and charging
export const PhoneFlat: React.FC<{x: number; y: number; s?: number; lit?: number}> = ({x, y, s = 1, lit = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-34} y={-10} width={68} height={10} rx={4} fill="#1d1f26" />
		<rect x={-30} y={-12} width={60} height={4} rx={2} fill={mix('#1d2a44', '#7fd0ff', lit)} />
	</g>
);
// a fir tree with a garland (x = centre, y = the floor, h = height); on — the bulbs twinkle; burn 0…1
export const FirTree: React.FC<{x: number; y: number; h?: number; f?: number; on?: boolean; burn?: number; dark?: number; wk?: number; balls?: number}> = ({x, y, h = 330, f = 0, on = true, burn = 0, dark = 0, wk = 0.42, balls = 0}) => {
	const tiers = 4;
	const green = mix(mix('#2f7a4a', '#1a1a1a', burn * 0.9), '#0d1a14', dark * 0.5);
	const greenD = mix(mix('#235e38', '#121212', burn * 0.9), '#0a140f', dark * 0.5);
	const bulbs = ['#ff4a4a', '#ffd23a', '#4ac8ff', '#7aff6a', '#ff8adc'];
	return (
		<g>
			<rect x={x - 26} y={y - 46} width={52} height={46} rx={6} fill="#c8402a" stroke="#7a2418" strokeWidth={3} />
			<rect x={x - 7} y={y - 70} width={14} height={30} fill="#6a4628" />
			{Array.from({length: tiers}).map((_, i) => {
				const ty = y - 56 - i * (h - 70) * 0.24;
				const tw = h * wk * (1 - i * 0.2);
				const th = (h - 70) * 0.36;
				return (
					<g key={i}>
						<path d={`M ${x - tw},${ty} Q ${x},${ty + 14} ${x + tw},${ty} L ${x},${ty - th} Z`} fill={green} stroke={greenD} strokeWidth={3} strokeLinejoin="round" />
						<path d={`M ${x},${ty - th} L ${x + tw},${ty} Q ${x + tw * 0.5},${ty + 8} ${x},${ty + 7} Z`} fill={greenD} opacity={0.6} />
					</g>
				);
			})}
			{/* the baubles */}
			{Array.from({length: Math.min(6, Math.floor(balls))}).map((_, i) => {
				const P = [[-0.55, 0.16], [0.5, 0.2], [-0.25, 0.42], [0.35, 0.47], [0.05, 0.7], [-0.4, 0.66]][i];
				const by = y - 70 - (h - 70) * P[1];
				const bx = x + P[0] * h * wk * (1 - P[1] * 0.8);
				const c = ['#e8413f', '#ffd23a', '#4ac8ff', '#ff8adc', '#e8413f', '#7aff6a'][i];
				return (
					<g key={`b${i}`}>
						<circle cx={bx} cy={by} r={10} fill={mix(c, '#222222', burn)} stroke="#16161c" strokeWidth={2} />
						<circle cx={bx - 3} cy={by - 3} r={3} fill="#fff" opacity={0.7} />
						<rect x={bx - 3} y={by - 14} width={6} height={5} fill="#c9c6bb" />
					</g>
				);
			})}
			{/* the star */}
			<path d={`M ${x},${y - h - 18} l 9,19 21,3 -15,14 4,21 -19,-10 -19,10 4,-21 -15,-14 21,-3 Z`} fill={burn > 0.5 ? '#5a4a2a' : '#ffd23a'} stroke="#c89a1a" strokeWidth={2} />
			{/* the garland: loops of wire with bulbs */}
			{Array.from({length: 3}).map((_, i) => {
				const gy = y - 90 - i * (h - 70) * 0.27;
				const gw = h * wk * 0.8 * (1 - i * 0.22);
				return (
					<g key={i}>
						<path d={`M ${x - gw},${gy - 18} Q ${x},${gy + 22} ${x + gw},${gy - 30}`} stroke="#1f3a1f" strokeWidth={2.5} fill="none" />
						{Array.from({length: 5}).map((_, j) => {
							const u = (j + 0.5) / 5;
							const bx = x - gw + u * 2 * gw;
							const by = gy - 18 + (u * 2 - 0) * 0 + 40 * u * (1 - u) * 1.1 - 12 * u;
							const c = bulbs[(i * 5 + j) % bulbs.length];
							const tw = on ? 0.55 + 0.45 * Math.sin(f / 6 + i * 2 + j * 1.7) : 0;
							return (
								<g key={j}>
									{on && tw > 0.3 && <circle cx={bx} cy={by} r={15} fill={c} opacity={0.35 * tw} />}
									<circle cx={bx} cy={by} r={5.5} fill={on ? mix('#555555', c, 0.3 + 0.7 * tw) : '#555555'} stroke="#16161c" strokeWidth={1.5} />
								</g>
							);
						})}
					</g>
				);
			})}
		</g>
	);
};
// a big thermometer (x = centre, y = the bulb), its scale from lo to hi; v — the reading; label under it
export const Therm: React.FC<{x: number; y: number; h?: number; v: number; lo?: number; hi?: number; label?: string; s?: number}> = ({x, y, h = 300, v, lo = 0, hi = 700, label, s = 1}) => {
	const k = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
	const col = mix('#3aa0ff', '#ff3b2a', Math.min(1, k * 1.6));
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<rect x={-22} y={-h - 10} width={44} height={h + 10} rx={22} fill="#fff" stroke={INKC} strokeWidth={6} />
			<rect x={-11} y={-h * k - 4} width={22} height={h * k + 4} rx={11} fill={col} />
			<circle cx={0} cy={18} r={36} fill={col} stroke={INKC} strokeWidth={6} />
			<rect x={-11} y={-14} width={22} height={24} fill={col} />
			{label && (
				<text x={0} y={92} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={54} fill="#fff" stroke={INKC} strokeWidth={10} paintOrder="stroke">
					{label}
				</text>
			)}
		</g>
	);
};
// a label that pops (screen coords): white text with a dark outline
export const Tag: React.FC<{f: number; at: number; x: number; y: number; text: string; color?: string; size?: number; to?: number; rot?: number}> = ({f, at, x, y, text, color = '#fff', size = 56, to, rot = 0}) => {
	if (f < at || (to !== undefined && f > to + 10)) return null;
	const p = pop(f, at, 11) * (to !== undefined ? interpolate(f, [to, to + 10], [1, 0], clamp) : 1);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${p})`, fontFamily: HEAVY, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(0,0,0,0.35), 4px 4px 0 #12141c, -4px 4px 0 #12141c, 4px -4px 0 #12141c, -4px -4px 0 #12141c'}}>
			{text}
		</div>
	);
};
// a red cross over something (screen coords, centre, size)
export const Cross: React.FC<{f: number; at: number; x: number; y: number; r?: number}> = ({f, at, x, y, r = 90}) => {
	if (f < at) return null;
	const p = interpolate(f, [at, at + 8], [0, 1], clamp);
	const q = interpolate(f, [at + 4, at + 12], [0, 1], clamp);
	return (
		<g stroke="#e8352e" strokeWidth={r * 0.2} strokeLinecap="round">
			<line x1={x - r} y1={y - r} x2={x - r + 2 * r * p} y2={y - r + 2 * r * p} />
			{q > 0 && <line x1={x + r} y1={y - r} x2={x + r - 2 * r * q} y2={y - r + 2 * r * q} />}
		</g>
	);
};
// a red ring with the mark of a mistake (for the three mistakes in the flat)
export const Ring: React.FC<{f: number; at: number; x: number; y: number; r?: number; n?: number}> = ({f, at, x, y, r = 80, n}) => {
	if (f < at) return null;
	const p = interpolate(f, [at, at + 12], [0, 1], clamp);
	const C = 2 * Math.PI * r;
	return (
		<g>
			<circle cx={x} cy={y} r={r} fill="none" stroke="#ff3b2a" strokeWidth={10} strokeDasharray={`${C * p} ${C}`} transform={`rotate(-90 ${x} ${y})`} strokeLinecap="round" />
			{n !== undefined && p >= 1 && (
				<g transform={`translate(${x + r * 0.75},${y - r * 0.75}) scale(${pop(f, at + 10, 10)})`}>
					<circle r={40} fill="#e8352e" stroke="#fff" strokeWidth={6} />
					<text y={16} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={46} fill="#fff">
						{n}
					</text>
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the camera -----
// a camera that moves through keyed framings: [frame, framing]; each move takes `dur` frames from its key and starts
// from wherever the camera was (so a move that cuts into another never jumps); cut: true — jump at once
export type CamKey = [number, {s: number; cx: number; cy: number}, boolean?];
export const camPath = (f: number, keys: CamKey[], dur = 18): {s: number; cx: number; cy: number} => {
	let i = 0;
	while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
	const cur = keys[i][1];
	if (i === 0 || keys[i][2]) return cur;
	const t = sm((f - keys[i][0]) / dur);
	if (t >= 1) return cur;
	const prev = camPath(keys[i][0], keys.slice(0, i), dur);
	return {s: prev.s + (cur.s - prev.s) * t, cx: prev.cx + (cur.cx - prev.cx) * t, cy: prev.cy + (cur.cy - prev.cy) * t};
};
// a little punch-in right after a cut (k 0…1 how strong)
export const punch = (f: number, at: number, k = 1) => 1 + 0.06 * k * Math.max(0, 1 - (f - at) / 9) ** 2 * (f >= at ? 1 : 0);
