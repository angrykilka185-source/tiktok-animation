// «Каково это — утонуть» — the set: sky and far shore, a lake with a wooden pier (and its cross-section: the bottom,
// rocks, a snag, old piles), the sea with a beach, water drawn in two layers — the body behind a swimmer and a
// see-through front over him (so everything under the surface shows through the water), the underwater view (light
// from above, rays, specks, bubbles), a pool at dusk, a storm and a tugboat, the seabed cross-section with a depth
// scale, the rip current from above, things to throw to someone in the water, beer cans, a stopwatch; Гога's friend and
// his little sister (the same family of cute skeletons); the mistakes counter. Real people (Harrison Okene, the divers)
// are people (src/components/Person.tsx).
import React from 'react';
import {interpolate} from 'remotion';
import {clamp} from '../anim';
import {Choby, type ArmSpec, type Pose} from '../components/Choby';
import {HEAVY} from '../components/Overlays';

export {BigTitle, camAt, camT, ICE, INK, Layer, mix, Plaque, RED, rnd, Stage16, YEL} from '../z1/kit';
export {arm, armTo, Chip, hangTo, You} from '../z2/kit';
export {Phone, Vig} from '../z3/kit';
export {HUDB} from '../z4/kit';
export {HEAVY};

export const WL = 600; // where the water surface is in the side views
export const SAND = '#f0d9a6';
export const SAND_D = '#dcc086';
export const WOOD = '#b07a46';
export const WOOD_D = '#8a5a30';
export const WOOD_L = '#c89260';
const INKC = '#16161c';

// ------------------------------------------------------------------------------------------------- water ----
// the surface: a few slow sines (amp — how rough; k — the wave length scale)
export const surfY = (x: number, f: number, wl = WL, amp = 6, k = 1) => wl + amp * (Math.sin(x / (90 * k) + f / 11) * 0.6 + Math.sin(x / (37 * k) - f / 7) * 0.3 + Math.sin(x / (210 * k) + f / 23) * 0.4);
export const surfPath = (f: number, x0: number, x1: number, wl = WL, amp = 6, k = 1, step = 24) => {
	let d = `M ${x0},${surfY(x0, f, wl, amp, k).toFixed(1)}`;
	for (let x = x0 + step; x <= x1 + step; x += step) d += ` L ${Math.min(x, x1)},${surfY(Math.min(x, x1), f, wl, amp, k).toFixed(1)}`;
	return d;
};
export type WaterTone = 'lake' | 'sea' | 'cold' | 'pool' | 'storm' | 'dusk';
const WATER: Record<WaterTone, {top: string; bot: string; front: string; line: string}> = {
	lake: {top: '#4f9cc4', bot: '#1f5a7a', front: '#3d8bb8', line: '#dff3ff'},
	sea: {top: '#3aa0d4', bot: '#145d8f', front: '#2f8fc8', line: '#e8fbff'},
	cold: {top: '#6f9fb8', bot: '#28485e', front: '#5f8ea8', line: '#e6f4fb'},
	pool: {top: '#5fd0e8', bot: '#2b93bd', front: '#46c0e0', line: '#f0feff'},
	storm: {top: '#3b5566', bot: '#16242e', front: '#2e4655', line: '#c9dbe4'},
	dusk: {top: '#3f6f97', bot: '#1a3654', front: '#33618a', line: '#ffd9a8'},
};
// the water behind everything that is in it
export const WaterBody: React.FC<{id: string; f: number; wl?: number; tone?: WaterTone; x0?: number; x1?: number; amp?: number; bottom?: number}> = ({
	id,
	f,
	wl = WL,
	tone = 'lake',
	x0 = -40,
	x1 = 1960,
	amp = 6,
	bottom = 1100,
}) => {
	const c = WATER[tone];
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-wb`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c.top} />
					<stop offset="1" stopColor={c.bot} />
				</linearGradient>
			</defs>
			<path d={`${surfPath(f, x0, x1, wl, amp)} L ${x1},${bottom} L ${x0},${bottom} Z`} fill={`url(#${id}-wb)`} />
			{/* glints */}
			{Array.from({length: 14}).map((_, i) => {
				const x = ((i * 157 + f * 0.6) % (x1 - x0)) + x0;
				const y = surfY(x, f, wl, amp) + 14 + ((i * 37) % 60);
				return <rect key={i} x={x} y={y} width={26 + (i % 3) * 14} height={4} rx={2} fill="#fff" opacity={0.22} />;
			})}
		</g>
	);
};
// the see-through water over a swimmer: whatever is under the surface shows through, a little blue and dim
export const WaterFront: React.FC<{f: number; wl?: number; tone?: WaterTone; x0?: number; x1?: number; amp?: number; k?: number; bottom?: number}> = ({
	f,
	wl = WL,
	tone = 'lake',
	x0 = -40,
	x1 = 1960,
	amp = 6,
	k = 0.55,
	bottom = 1100,
}) => {
	const c = WATER[tone];
	return (
		<g>
			<path d={`${surfPath(f, x0, x1, wl, amp)} L ${x1},${bottom} L ${x0},${bottom} Z`} fill={c.front} opacity={k} />
			<path d={surfPath(f, x0, x1, wl, amp)} stroke={c.line} strokeWidth={5} fill="none" opacity={0.85} />
			<path d={surfPath(f + 9, x0, x1, wl + 12, amp * 0.7)} stroke={c.line} strokeWidth={2.5} fill="none" opacity={0.35} />
		</g>
	);
};
// rings on the water where something moves (x at the surface, p 0…1 how far they have spread)
export const Ripples: React.FC<{x: number; y: number; p: number; n?: number; w?: number}> = ({x, y, p, n = 3, w = 160}) => (
	<g fill="none" stroke="#fff" strokeLinecap="round">
		{Array.from({length: n}).map((_, i) => {
			const t = Math.max(0, Math.min(1, p - i * 0.18));
			if (t <= 0 || t >= 1) return null;
			return <ellipse key={i} cx={x} cy={y} rx={w * (0.3 + t)} ry={w * (0.3 + t) * 0.12} strokeWidth={4 * (1 - t)} opacity={0.8 * (1 - t)} />;
		})}
	</g>
);
// a splash: drops thrown up and out (p 0…1)
export const Splash: React.FC<{x: number; y: number; p: number; s?: number; n?: number}> = ({x, y, p, s = 1, n = 12}) =>
	p <= 0 || p >= 1 ? null : (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const a = Math.PI * (0.12 + (0.76 * i) / (n - 1));
				const v = (90 + ((i * 53) % 70)) * s;
				const dx = Math.cos(a) * v * p;
				const dy = -Math.sin(a) * v * p * 1.6 + 260 * s * p * p;
				return <ellipse key={i} cx={x + dx} cy={y + dy} rx={9 * s * (1 - p * 0.5)} ry={13 * s * (1 - p * 0.5)} fill="#eaf8ff" opacity={1 - p} />;
			})}
			<ellipse cx={x} cy={y} rx={80 * s * (0.5 + p)} ry={14 * s} fill="#fff" opacity={0.7 * (1 - p)} />
		</g>
	);
// bubbles rising from (x, y): n of them, every one on its own loop (spread — how wide they wander)
export const Bubbles: React.FC<{f: number; x: number; y: number; n?: number; rise?: number; spread?: number; s?: number; seed?: number; on?: number}> = ({
	f,
	x,
	y,
	n = 8,
	rise = 360,
	spread = 40,
	s = 1,
	seed = 0,
	on = 1,
}) => (
	<g opacity={on}>
		{Array.from({length: n}).map((_, i) => {
			const per = 40 + ((i * 17 + seed * 7) % 30);
			const t = ((f + i * 13 + seed * 29) % per) / per;
			const bx = x + Math.sin((f + i * 40) / 9) * spread * 0.3 + (((i * 37 + seed * 11) % 100) / 100 - 0.5) * spread;
			const by = y - t * rise;
			const r = (5 + ((i * 7) % 9)) * s * (0.7 + t * 0.5);
			return <circle key={i} cx={bx} cy={by} r={r} fill="none" stroke="#e8fbff" strokeWidth={3 * s} opacity={0.85 * (1 - t * 0.6)} />;
		})}
	</g>
);
// one burst of bubbles out of a mouth (p 0…1)
export const BubbleBurst: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) =>
	p <= 0 || p >= 1 ? null : (
		<g>
			{Array.from({length: 16}).map((_, i) => {
				const ang = -Math.PI / 2 + ((i % 7) - 3) * 0.22;
				const v = (120 + ((i * 41) % 160)) * s;
				const r = (8 + ((i * 13) % 18)) * s;
				return <circle key={i} cx={x + Math.cos(ang) * v * p * 0.6} cy={y + Math.sin(ang) * v * p * 2.2} r={r * (1 - p * 0.3)} fill="none" stroke="#e8fbff" strokeWidth={3.5 * s} opacity={1 - p} />;
			})}
		</g>
	);

// ---------------------------------------------------------------------------------------------- the land ----
export type SkyTone = 'day' | 'evening' | 'sunset' | 'storm' | 'grey';
const SKY: Record<SkyTone, [string, string]> = {
	day: ['#7cc4ef', '#d9f0fb'],
	evening: ['#f29a62', '#ffd9a0'],
	sunset: ['#5a4a8e', '#ff9e6a'],
	storm: ['#2c3540', '#5a6a76'],
	grey: ['#9fb3c2', '#dbe5ec'],
};
export const Sky: React.FC<{id: string; tone?: SkyTone; h?: number; sun?: [number, number] | null; f?: number}> = ({id, tone = 'day', h = WL + 40, sun = [1560, 180], f = 0}) => {
	const [a, b] = SKY[tone];
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={a} />
					<stop offset="1" stopColor={b} />
				</linearGradient>
			</defs>
			<rect x={-40} y={-40} width={2000} height={h + 40} fill={`url(#${id}-sky)`} />
			{sun && tone !== 'storm' && (
				<g>
					<circle cx={sun[0]} cy={sun[1]} r={110} fill="#fff6c8" opacity={0.35} />
					<circle cx={sun[0]} cy={sun[1]} r={70} fill={tone === 'sunset' ? '#ffb26a' : '#fff2a8'} />
				</g>
			)}
			{tone !== 'storm' &&
				[0, 1, 2].map((i) => {
					const x = ((i * 690 + f * 0.25) % 2300) - 200;
					const y = 90 + i * 70;
					return (
						<g key={i} opacity={0.85} transform={`translate(${x},${y})`}>
							<ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" />
							<ellipse cx={70} cy={-18} rx={70} ry={30} fill="#fff" />
							<ellipse cx={-60} cy={-8} rx={60} ry={26} fill="#fff" />
						</g>
					);
				})}
		</g>
	);
};
// the far shore of a lake: a band of trees on the horizon
export const FarShore: React.FC<{y?: number; c?: string; d?: string; seed?: number}> = ({y = WL, c = '#4f8a5a', d = '#3d7349', seed = 1}) => {
	let path = `M -40,${y + 6} L -40,${y - 40}`;
	for (let x = -40; x <= 1960; x += 34) {
		const hh = 46 + ((x * 7 + seed * 13) % 37) + Math.sin(x / 120 + seed) * 18;
		path += ` Q ${x + 17},${y - hh - 22} ${x + 34},${y - 40}`;
	}
	path += ` L 1960,${y + 6} Z`;
	return (
		<g>
			<path d={path} fill={c} />
			<rect x={-40} y={y - 14} width={2000} height={20} fill={d} />
		</g>
	);
};
// a wooden pier coming out from the left: deck at `deck`, from x0 to x1, posts down into the water
export const Pier: React.FC<{x0?: number; x1: number; deck: number; post?: number}> = ({x0 = -40, x1, deck, post = 260}) => (
	<g>
		{Array.from({length: Math.floor((x1 - x0) / 150) + 1}).map((_, i) => {
			const x = Math.min(x1 - 22, x0 + 60 + i * 150);
			return <rect key={i} x={x} y={deck + 10} width={22} height={post} rx={5} fill={WOOD_D} />;
		})}
		<rect x={x0} y={deck - 6} width={x1 - x0} height={28} rx={6} fill={WOOD} stroke={WOOD_D} strokeWidth={4} />
		{Array.from({length: Math.floor((x1 - x0) / 46)}).map((_, i) => (
			<line key={i} x1={x0 + 46 * (i + 1)} y1={deck - 4} x2={x0 + 46 * (i + 1)} y2={deck + 20} stroke={WOOD_D} strokeWidth={3} opacity={0.7} />
		))}
	</g>
);
// a grassy bank on the left (a lake or a river) ending at x1, sloping into the water
// the ground of a shore on the left: flat at `top` up to x1 − 160, curving down to the water line at x1 and on under the
// water as a slope that reaches the bottom of the frame 500 px further (the feet of someone wading in follow it)
export const shoreY = (x: number, x1: number, top: number, wl = WL) => {
	if (x <= x1 - 160) return top;
	if (x <= x1) {
		const t = (x - (x1 - 160)) / 160;
		return top + (wl + 60 - top) * t * t;
	}
	return Math.min(1100, wl + 60 + ((x - x1) / 500) * (1100 - wl - 60));
};
// The shore is drawn over the water front: it is the ground in section, so the water does not tint it. Under the water
// line the sand is wet and darker, with a dark edge along the slope where the water meets it.
const WET = '#c9a464';
const Ground: React.FC<{d: string; x1: number; wl: number}> = ({d, x1, wl}) => {
	const id = `gr${Math.round(x1)}w${Math.round(wl)}`;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<path d={d} />
				</clipPath>
			</defs>
			<path d={d} fill={SAND} />
			<g clipPath={`url(#${id})`}>
				<rect x={-40} y={wl + 4} width={x1 + 600} height={1100} fill={WET} />
				<rect x={-40} y={wl + 4} width={x1 + 600} height={10} fill="#ffffff" opacity={0.25} />
				{Array.from({length: 7}).map((_, i) => (
					<ellipse key={i} cx={x1 - 100 + i * 80} cy={wl + 110 + i * 55} rx={14} ry={8} fill="#a88850" />
				))}
			</g>
			<path d={`M ${x1},${wl + 60} L ${x1 + 500},1100`} stroke="#a88850" strokeWidth={8} />
		</g>
	);
};
export const Bank: React.FC<{x1: number; y?: number; wl?: number}> = ({x1, y = WL - 50, wl = WL}) => (
	<g>
		<Ground x1={x1} wl={wl} d={`M -40,${y} L ${x1 - 120},${y} C ${x1 - 60},${y} ${x1 - 40},${wl - 6} ${x1},${wl + 60} L ${x1 + 500},1100 L -40,1100 Z`} />
		<path d={`M -40,${y} L ${x1 - 140},${y} C ${x1 - 100},${y} ${x1 - 90},${y + 6} ${x1 - 70},${y + 14} L -40,${y + 30} Z`} fill="#6faa58" />
		{Array.from({length: 9}).map((_, i) => (
			<path key={i} d={`M ${30 + i * (Math.max(0, x1 - 200) / 9)},${y + 2} l 6,-26 l 6,26`} stroke="#4f8a44" strokeWidth={5} fill="none" strokeLinecap="round" />
		))}
	</g>
);
// a sandy beach on the left of a sea view, with a sunshade
export const Beach: React.FC<{x1: number; wl?: number; shade?: boolean}> = ({x1, wl = WL, shade = true}) => (
	<g>
		<Ground x1={x1} wl={wl} d={`M -40,${wl - 30} L ${x1 - 160},${wl - 30} C ${x1 - 80},${wl - 30} ${x1 - 40},${wl + 10} ${x1},${wl + 60} L ${x1 + 500},1100 L -40,1100 Z`} />
		<path d={`M -40,${wl - 30} L ${x1 - 160},${wl - 30} C ${x1 - 110},${wl - 30} ${x1 - 80},${wl - 20} ${x1 - 60},${wl - 8}`} stroke={SAND_D} strokeWidth={6} fill="none" />
		{shade && (
			<g transform={`translate(${Math.max(140, x1 - 360)},${wl - 30})`}>
				<line x1={0} y1={0} x2={0} y2={-230} stroke="#7a5a3a" strokeWidth={8} />
				<path d="M -150,-200 Q 0,-300 150,-200 Z" fill="#e8413f" />
				<path d="M -50,-262 Q 0,-300 50,-262 L 30,-200 L -30,-200 Z" fill="#fff" />
			</g>
		)}
	</g>
);

// ------------------------------------------------------------------------------------------ under the water ----
// the full-frame view under the water: light from above, slanting rays, drifting specks; depth 0…1 darkens it
export const Underwater: React.FC<{id: string; f: number; depth?: number; surface?: number | null; tone?: 'lake' | 'sea' | 'dark'}> = ({id, f, depth = 0, surface = 120, tone = 'lake'}) => {
	const [a, b] = tone === 'sea' ? ['#4fb4e0', '#0e3f66'] : tone === 'dark' ? ['#1f4a66', '#050f1a'] : ['#5aa9c9', '#0f3a52'];
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-uw`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={a} />
					<stop offset="1" stopColor={b} />
				</linearGradient>
				<linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity={0.35} />
					<stop offset="1" stopColor="#ffffff" stopOpacity={0} />
				</linearGradient>
			</defs>
			<rect x={-40} y={-40} width={2000} height={1160} fill={`url(#${id}-uw)`} />
			{Array.from({length: 7}).map((_, i) => {
				const x = 120 + i * 280 + Math.sin((f + i * 50) / 60) * 40;
				return <path key={i} d={`M ${x - 30},${surface ?? -40} L ${x + 40},${surface ?? -40} L ${x + 260},1100 L ${x + 90},1100 Z`} fill={`url(#${id}-ray)`} opacity={0.55 + 0.25 * Math.sin((f + i * 30) / 25)} />;
			})}
			{surface !== null && (
				<g>
					<path d={`${surfPath(f, -40, 1960, surface, 10, 1.4)} L 1960,-40 L -40,-40 Z`} fill="#bfe8f8" opacity={0.75} />
					<path d={surfPath(f, -40, 1960, surface, 10, 1.4)} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.8} />
				</g>
			)}
			{Array.from({length: 40}).map((_, i) => {
				const x = (i * 211 + f * 0.4) % 1960;
				const y = ((i * 97 + f * (0.3 + (i % 4) * 0.1)) % 1000) + 80;
				return <circle key={i} cx={x} cy={1080 - y} r={1.5 + (i % 3)} fill="#dff6ff" opacity={0.35} />;
			})}
			<rect x={-40} y={-40} width={2000} height={1160} fill="#03101c" opacity={depth * 0.75} />
		</g>
	);
};
// tint over a figure under the water (so the skeleton looks wet and dim)
export const UnderTint: React.FC<{k?: number}> = ({k = 0.35}) => <rect x={-40} y={-40} width={2000} height={1160} fill="#0e4b6e" opacity={k} style={{mixBlendMode: 'multiply'}} />;

// ---------------------------------------------------------------------------------------------- the pool ----
export const Pool: React.FC<{id: string; f: number; deck?: number; wl?: number; x0?: number; x1?: number}> = ({id, f, deck = 520, wl = 560, x0 = 300, x1 = 1960}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-dusk`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#3c3f78" />
				<stop offset="1" stopColor="#f08a6a" />
			</linearGradient>
		</defs>
		<rect x={-40} y={-40} width={2000} height={deck + 40} fill={`url(#${id}-dusk)`} />
		{/* a house wall and a lamp */}
		<rect x={-40} y={140} width={420} height={deck - 140} fill="#e9dcc6" />
		<rect x={80} y={240} width={160} height={150} rx={8} fill="#ffd77a" stroke="#c7a66a" strokeWidth={6} />
		<line x1={160} y1={240} x2={160} y2={390} stroke="#c7a66a" strokeWidth={5} />
		<circle cx={340} cy={210} r={16} fill="#ffe9a8" />
		<circle cx={340} cy={210} r={50} fill="#ffe9a8" opacity={0.25} />
		{/* the deck and the pool walls */}
		<rect x={-40} y={deck} width={x0 + 40} height={1100 - deck} fill="#d9d4cb" />
		<rect x={x0} y={deck} width={x1 - x0} height={1100 - deck} fill="#8fd6ea" />
		{Array.from({length: 40}).map((_, i) => (
			<line key={`v${i}`} x1={x0 + i * 60} y1={deck} x2={x0 + i * 60} y2={1100} stroke="#7cc6dc" strokeWidth={3} />
		))}
		{Array.from({length: 10}).map((_, i) => (
			<line key={`h${i}`} x1={x0} y1={deck + i * 60} x2={x1} y2={deck + i * 60} stroke="#7cc6dc" strokeWidth={3} />
		))}
		<rect x={x0 - 14} y={deck - 14} width={x1 - x0 + 14} height={22} fill="#f3efe7" />
		<WaterBody id={`${id}-w`} f={f} wl={wl} tone="pool" x0={x0} x1={x1} amp={3} />
	</g>
);
// a sun lounger (side view) at x, its legs on y
export const Lounger: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x},${y})`}>
		<path d="M -170,-60 L 90,-60 L 170,-150" stroke="#f3efe7" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		<path d="M -170,-60 L 90,-60 L 170,-150" stroke="#3a9be6" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		{[-150, 60].map((lx) => (
			<line key={lx} x1={lx} y1={-56} x2={lx} y2={0} stroke="#9aa0aa" strokeWidth={8} />
		))}
	</g>
);

// ------------------------------------------------------------------------------------- the storm and the tug ----
export const StormSea: React.FC<{id: string; f: number; wl?: number; rain?: boolean}> = ({id, f, wl = 640, rain = true}) => (
	<g>
		<Sky id={id} tone="storm" h={wl + 60} sun={null} />
		{[0, 1].map((k) => (
			<path key={k} d={`${surfPath(f * 1.6 + k * 40, -40, 1960, wl - 40 + k * 40, 34, 2.2)} L 1960,1100 L -40,1100 Z`} fill={k ? '#1d2e3a' : '#2b4150'} />
		))}
		{rain &&
			Array.from({length: 70}).map((_, i) => {
				const x = (i * 137 + f * 22) % 2100;
				const y = (i * 263 + f * 38) % 1100;
				return <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 46} stroke="#c9d6df" strokeWidth={2} opacity={0.35} />;
			})}
	</g>
);
// a small tugboat (side view, bow to the right), about 520 × 260 at s = 1, its waterline at y = 0
export const Tug: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M -260,-60 L 230,-60 C 262,-60 270,-40 250,-6 L 220,40 L -230,40 C -250,40 -262,20 -260,-60 Z" fill="#c0392b" stroke="#7a1f16" strokeWidth={6} />
		<rect x={-262} y={-74} width={510} height={22} rx={6} fill="#2c2f36" />
		<rect x={-170} y={-190} width={230} height={120} rx={10} fill="#f3efe7" stroke="#9aa0aa" strokeWidth={5} />
		{[-140, -80, -20].map((x) => (
			<rect key={x} x={x} y={-160} width={40} height={34} rx={6} fill="#5aa9c9" />
		))}
		<rect x={-120} y={-250} width={120} height={64} rx={8} fill="#f3efe7" stroke="#9aa0aa" strokeWidth={5} />
		<rect x={30} y={-280} width={22} height={100} fill="#2c2f36" />
		<path d="M 100,-74 L 100,-150 L 200,-110" stroke="#f0c330" strokeWidth={10} fill="none" />
		{[-200, -130, 120, 190].map((x) => (
			<circle key={x} cx={x} cy={-10} r={14} fill="#2c2f36" stroke="#f3efe7" strokeWidth={4} />
		))}
	</g>
);
// the sea in cross-section from the surface down to the bottom: depth marks on the left (0 … max m), sand, rocks
export const SeaSection: React.FC<{id: string; f: number; top?: number; bottom?: number; max?: number; dark?: number}> = ({id, f, top = 150, bottom = 940, max = 30, dark = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-sec`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#2a6f9e" />
				<stop offset="1" stopColor="#061826" />
			</linearGradient>
		</defs>
		<rect x={-40} y={-40} width={2000} height={top + 40} fill="#5a6a76" />
		<path d={`${surfPath(f, -40, 1960, top, 12, 1.8)} L 1960,1100 L -40,1100 Z`} fill={`url(#${id}-sec)`} />
		<path d={`M -40,${bottom} C 400,${bottom - 20} 900,${bottom + 18} 1960,${bottom - 10} L 1960,1100 L -40,1100 Z`} fill="#6d6250" />
		{[
			[300, 18],
			[760, 26],
			[1500, 22],
			[1760, 14],
		].map(([x, r], i) => (
			<ellipse key={i} cx={x} cy={bottom + 6} rx={r * 2.4} ry={r} fill="#4f4738" />
		))}
		{Array.from({length: Math.floor(max / 10) + 1}).map((_, i) => {
			const y = top + ((bottom - top) * i * 10) / max;
			return (
				<g key={i}>
					<line x1={40} y1={y} x2={110} y2={y} stroke="#fff" strokeWidth={4} opacity={0.8} />
					<text x={124} y={y + 14} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff" opacity={0.9}>
						{i * 10} м
					</text>
				</g>
			);
		})}
		<line x1={75} y1={top} x2={75} y2={bottom} stroke="#fff" strokeWidth={3} opacity={0.5} strokeDasharray="10 10" />
		<rect x={-40} y={-40} width={2000} height={1160} fill="#000" opacity={dark} />
	</g>
);

// -------------------------------------------------------------------------- the rip current, seen from above ----
// the beach at the bottom, the sea above; wave crests come in towards the beach, but in the rip (a band at rx, rw wide)
// the water runs back out — calm and darker, foam and bits carried away (arrows). p — how far the arrows have run
export const RipTop: React.FC<{id: string; f: number; rx?: number; rw?: number; shore?: number; arrows?: number; mark?: number}> = ({id, f, rx = 980, rw = 240, shore = 830, arrows = 1, mark = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#1f6fa8" />
				<stop offset="1" stopColor="#4fb4dc" />
			</linearGradient>
		</defs>
		<rect x={-40} y={-40} width={2000} height={shore + 40} fill={`url(#${id}-sea)`} />
		{/* the rip: a darker band, no breaking waves */}
		<path
			d={`M ${rx - rw / 2},${shore} C ${rx - rw / 2 - 10},${shore - 300} ${rx - rw * 0.7},${shore - 520} ${rx - rw * 0.9},${shore - 640} L ${rx + rw * 0.9},${shore - 640} C ${rx + rw * 0.7},${shore - 520} ${rx + rw / 2 + 10},${shore - 300} ${rx + rw / 2},${shore} Z`}
			fill="#0f4f80"
			opacity={0.75}
		/>
		{/* wave crests coming in (they break everywhere except in the rip) */}
		{Array.from({length: 6}).map((_, i) => {
			const y = ((i * 120 + f * 2.2) % 720) + shore - 720;
			const op = Math.min(1, (y - (shore - 720)) / 120) * (y > shore - 40 ? Math.max(0, (shore - y) / 40) : 1);
			return (
				<g key={i} opacity={op}>
					<path d={`M -40,${y} Q ${(rx - rw * 0.8) / 2},${y - 20} ${rx - rw * 0.8},${y}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
					<path d={`M ${rx + rw * 0.8},${y} Q ${(rx + rw * 0.8 + 1960) / 2},${y - 20} 1960,${y}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
				</g>
			);
		})}
		{/* the beach */}
		<path d={`M -40,${shore} C 500,${shore - 14} 1400,${shore + 12} 1960,${shore - 6} L 1960,1100 L -40,1100 Z`} fill={SAND} />
		<path d={`M -40,${shore} C 500,${shore - 14} 1400,${shore + 12} 1960,${shore - 6}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.8} />
		{/* the water running out: arrows up the rip */}
		{arrows > 0 &&
			[0, 1, 2].map((i) => {
				const t = ((f / 45 + i / 3) % 1) * arrows;
				const y = shore - 60 - t * 520;
				return (
					<g key={i} transform={`translate(${rx},${y})`} opacity={Math.min(1, (1 - t) * 3) * Math.min(1, t * 6)}>
						<path d="M 0,40 L 0,-36 M -30,-8 L 0,-40 L 30,-8" stroke="#ffd34a" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					</g>
				);
			})}
		{mark > 0 && (
			<g opacity={mark}>
				<path d={`M ${rx - rw / 2 - 20},${shore - 10} L ${rx - rw * 0.9 - 20},${shore - 640}`} stroke="#ffd34a" strokeWidth={6} strokeDasharray="18 14" fill="none" />
				<path d={`M ${rx + rw / 2 + 20},${shore - 10} L ${rx + rw * 0.9 + 20},${shore - 640}`} stroke="#ffd34a" strokeWidth={6} strokeDasharray="18 14" fill="none" />
			</g>
		)}
	</g>
);
// a swimmer seen from above: a red cap, arms (p — the stroke phase)
export const SwimmerTop: React.FC<{x: number; y: number; s?: number; p?: number; ang?: number}> = ({x, y, s = 1, p = 0, ang = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`}>
		<ellipse cx={0} cy={30} rx={22} ry={40} fill="#f3eee2" stroke="#bdb29c" strokeWidth={4} opacity={0.75} />
		{[-1, 1].map((sd) => {
			const a = Math.sin(p + (sd > 0 ? 0 : Math.PI)) * 50;
			return (
				<line
					key={sd}
					x1={sd * 18}
					y1={10}
					x2={sd * 18 + Math.sin(((a + sd * 40) * Math.PI) / 180) * 52}
					y2={10 - Math.cos(((a + sd * 40) * Math.PI) / 180) * 52}
					stroke="#f3eee2"
					strokeWidth={12}
					strokeLinecap="round"
				/>
			);
		})}
		<circle cx={0} cy={0} r={24} fill="#e8413f" stroke="#c22d2f" strokeWidth={4} />
	</g>
);

// ------------------------------------------------------------------------------------------------- things ----
export const LifeRing: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<circle cx={0} cy={0} r={56} fill="none" stroke="#fff" strokeWidth={34} />
		{[0, 90, 180, 270].map((a) => (
			<path key={a} d="M 39,-14 A 56,56 0 0 1 39,14" transform={`rotate(${a + 45})`} stroke="#e8413f" strokeWidth={34} fill="none" />
		))}
		<circle cx={0} cy={0} r={73} fill="none" stroke="#c9c2b4" strokeWidth={3} />
		<circle cx={0} cy={0} r={39} fill="none" stroke="#c9c2b4" strokeWidth={3} />
	</g>
);
export const BeachBall: React.FC<{s?: number; spin?: number}> = ({s = 1, spin = 0}) => (
	<g transform={`scale(${s}) rotate(${spin})`}>
		<circle cx={0} cy={0} r={50} fill="#fff" stroke="#c9c2b4" strokeWidth={4} />
		{['#e8413f', '#3a9be6', '#ffd34a'].map((c, i) => (
			<path key={c} d="M 0,0 L 0,-50 A 50,50 0 0 1 43,-25 Z" transform={`rotate(${i * 120})`} fill={c} />
		))}
		<circle cx={0} cy={0} r={9} fill="#fff" />
	</g>
);
export const Kickboard: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-70} y={-48} width={140} height={96} rx={34} fill="#ffd34a" stroke="#c9a12a" strokeWidth={5} />
		<rect x={-40} y={-18} width={80} height={14} rx={7} fill="#c9a12a" />
	</g>
);
export const Bottle: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M -22,-60 L 22,-60 L 26,-30 C 30,-22 30,52 26,60 L -26,60 C -30,52 -30,-22 -26,-30 Z" fill="#d6f2ff" stroke="#8fc4dc" strokeWidth={4} opacity={0.95} />
		<rect x={-12} y={-76} width={24} height={18} rx={4} fill="#3a9be6" />
		<rect x={-26} y={-6} width={52} height={26} fill="#3a9be6" opacity={0.85} />
	</g>
);
export const Branch: React.FC<{len?: number}> = ({len = 360}) => (
	<g>
		<path d={`M 0,0 L ${len},0`} stroke="#7a5a3a" strokeWidth={14} strokeLinecap="round" />
		<path d={`M ${len * 0.55},0 l 40,-36 M ${len * 0.75},0 l 30,30`} stroke="#7a5a3a" strokeWidth={9} strokeLinecap="round" />
		{[0.62, 0.8, 0.95].map((t, i) => (
			<ellipse key={i} cx={len * t} cy={i % 2 ? 16 : -16} rx={18} ry={9} fill="#5a9a4a" />
		))}
	</g>
);
export const BeerCan: React.FC<{s?: number; open?: boolean}> = ({s = 1, open = false}) => (
	<g transform={`scale(${s})`}>
		<rect x={-20} y={-46} width={40} height={92} rx={8} fill="#d9a43a" stroke="#9a7020" strokeWidth={4} />
		<rect x={-20} y={-18} width={40} height={30} fill="#f6f1e4" />
		<text x={0} y={4} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={13} fill="#9a7020">
			ПИВО
		</text>
		<ellipse cx={0} cy={-46} rx={20} ry={6} fill="#c9c2b4" />
		{open && <ellipse cx={6} cy={-46} rx={6} ry={3} fill="#5a5a5a" />}
	</g>
);
// a stopwatch: the hand goes round with t (0…1 = a full turn), a label under it
export const Stopwatch: React.FC<{x: number; y: number; r?: number; t: number; label?: string; color?: string}> = ({x, y, r = 110, t, label, color = '#e8413f'}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-18} y={-r - 34} width={36} height={26} rx={6} fill={INKC} />
		<circle cx={0} cy={0} r={r} fill="#fff" stroke={INKC} strokeWidth={12} />
		<path d={`M 0,0 L 0,${-r + 14} A ${r - 14},${r - 14} 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * Math.PI * 2) * (r - 14)},${-Math.cos(t * Math.PI * 2) * (r - 14)} Z`} fill={color} opacity={0.3} />
		{Array.from({length: 12}).map((_, i) => (
			<line key={i} x1={0} y1={-r + 12} x2={0} y2={-r + 28} stroke={INKC} strokeWidth={5} transform={`rotate(${i * 30})`} />
		))}
		<line x1={0} y1={0} x2={Math.sin(t * Math.PI * 2) * (r - 26)} y2={-Math.cos(t * Math.PI * 2) * (r - 26)} stroke={color} strokeWidth={8} strokeLinecap="round" />
		<circle cx={0} cy={0} r={10} fill={INKC} />
		{label && (
			<text x={0} y={r + 62} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={50} fill={INKC}>
				{label}
			</text>
		)}
	</g>
);

// ------------------------------------------------------------------------------------------ Гога's family ----
// green swim shorts (on the bones, under the arms) — his friend's
const FriendShorts: React.FC = () => (
	<g>
		<path d="M -78,-228 L 78,-228 L 86,-140 C 64,-131 28,-131 10,-140 L 0,-174 L -10,-140 C -28,-131 -64,-131 -86,-140 Z" fill="#2f9a5a" stroke="#1f6a3c" strokeWidth={4} strokeLinejoin="round" />
		<path d="M 0,-228 L 78,-228 L 86,-140 C 64,-131 28,-131 10,-140 L 0,-174 Z" fill="#268050" />
		<rect x={-80} y={-236} width={160} height={16} rx={6} fill="#1f6a3c" />
	</g>
);
// his friend: no cap, a yellow sunhat; green swim shorts
const SunHat: React.FC = () => (
	<g>
		<ellipse cx={0} cy={-700} rx={210} ry={34} fill="#f2c94c" stroke="#b8902a" strokeWidth={5} />
		<path d="M -120,-700 C -120,-790 120,-790 120,-700 Z" fill="#f2c94c" stroke="#b8902a" strokeWidth={5} />
		<rect x={-122} y={-726} width={244} height={20} fill="#e8413f" />
	</g>
);
type FamProps = {x: number; y: number; s?: number; f?: number; jaw?: number; blink?: number; tilt?: number; look?: [number, number]; armL?: Pose | ArmSpec; armR?: Pose | ArmSpec; walk?: number; outer?: React.ReactNode};
export const Friend: React.FC<FamProps> = (p) => (
	<Choby
		x={p.x}
		y={p.y}
		s={p.s ?? 1}
		f={p.f ?? 0}
		jaw={p.jaw ?? 0.1}
		blink={p.blink ?? 0}
		tilt={p.tilt ?? 0}
		look={p.look ?? [0, 0]}
		armL={p.armL ?? 'down'}
		armR={p.armR ?? 'down'}
		walk={p.walk}
		glasses={false}
		tie={false}
		cap={false}
		hat={<SunHat />}
		torso={<FriendShorts />}
		outer={p.outer}
	/>
);
// his little sister: pigtails with pink bows, a pink swimsuit, orange armbands
const Pigtails: React.FC = () => (
	<g>
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`translate(${sd * 170},-640)`}>
				<ellipse cx={sd * 30} cy={30} rx={42} ry={64} fill="#6a3d26" transform={`rotate(${sd * -20})`} />
				<path d={`M ${-34},-20 L 0,0 L -34,20 Z M 34,-20 L 0,0 L 34,20 Z`} fill="#ff6fa8" stroke="#d94a86" strokeWidth={4} strokeLinejoin="round" />
				<circle cx={0} cy={0} r={12} fill="#d94a86" />
			</g>
		))}
		<path d="M -150,-690 C -130,-790 130,-790 150,-690 C 100,-730 -100,-730 -150,-690 Z" fill="#6a3d26" />
	</g>
);
const Swimsuit: React.FC = () => (
	<g>
		<path d="M -72,-372 L 72,-372 C 84,-300 92,-240 82,-156 C 50,-138 -50,-138 -82,-156 C -92,-240 -84,-300 -72,-372 Z" fill="#ff7fb2" stroke="#d94a86" strokeWidth={4} strokeLinejoin="round" />
		<path d="M 0,-372 L 72,-372 C 84,-300 92,-240 82,-156 C 50,-140 20,-138 0,-138 Z" fill="#f06aa0" />
		{[-40, 0, 40].map((x) => (
			<circle key={x} cx={x} cy={-280} r={9} fill="#fff" opacity={0.85} />
		))}
	</g>
);
export const Armbands: React.FC<{armL?: ArmSpec; armR?: ArmSpec}> = () => (
	<g>
		{[-1, 1].map((sd) => (
			<rect key={sd} x={sd * 80 - 30} y={-372} width={60} height={46} rx={20} fill="#ff9a2e" stroke="#d8761a" strokeWidth={4} />
		))}
	</g>
);
export const Sister: React.FC<FamProps & {bands?: boolean}> = (p) => (
	<Choby
		x={p.x}
		y={p.y}
		s={p.s ?? 0.45}
		f={p.f ?? 0}
		jaw={p.jaw ?? 0.15}
		blink={p.blink ?? 0}
		tilt={p.tilt ?? 0}
		look={p.look ?? [0, 0]}
		armL={p.armL ?? 'down'}
		armR={p.armR ?? 'down'}
		walk={p.walk}
		glasses={false}
		tie={false}
		cap={false}
		hat={<Pigtails />}
		torso={<Swimsuit />}
		cheek="#ff8fb8"
		outer={
			<>
				{p.bands !== false && <Armbands />}
				{p.outer}
			</>
		}
	/>
);

// the bounce of something floating (bob 0…1 for how much)
export const bob = (f: number, k = 1, seed = 0) => Math.sin((f + seed * 17) / 13) * 6 * k;
export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
