// the slides on the classroom TV in «Люди, которым невероятно повезло», all drawn in the TV's own 1920×1080: the paper
// with its coloured header (and the chip of the video the rule is about), the captions that pop in on the words at the
// bottom, the ✓ / ✗ marks, and the flat pictures the rules are drawn with — a road from above, cars, a truck, a train
// from above and head-on, rails, a cliff with falling rocks and its road sign, a storm cloud and a bolt, a house, a tree,
// a shark, a life vest, a kayak, a phone, a stopwatch, a ruler, a clover, the icons of the nine videos.
import React from 'react';
import {pop} from '../anim';
import {arrow, GREEN, HEAVY, INK, Marker, RED, rnd, textEm} from './kit';
import {c01, lerp, sstep} from './util';

export const PAPER = '#fbf7ee';
export const ORANGE = '#ef8a1f';
export const BLUE_H = '#2f6fc9';
export const ASPHALT = '#5b5f66';
export const GRASS = '#86c062';
export const SKIN = '#f2c29b';
export const HAIR = '#4a2f1c';
export const GLASS = '#bfe3f2';

// 0…1: in over d frames from a, out over d frames before b
export const vis = (f: number, a: number, b = 1e9, d = 6) => Math.max(0, Math.min(c01((f - a) / d), c01((b - f) / d)));
// 0…1 eased over [a, a + d]
export const ez = (f: number, a: number, d: number) => sstep(c01((f - a) / d));

// --------------------------------------------------------------------------------------------- the slide -----
const HeadBand: React.FC<{f: number; at: number; text: string; bg: string; chip?: string}> = ({f, at, text, bg, chip}) => {
	const d = ez(f, at, 8);
	const size = Math.min(100, (chip ? 1380 : 1760) / textEm(text));
	return (
		<g transform={`translate(0,${-172 * (1 - d)})`}>
			<rect x={0} y={0} width={1920} height={150} fill={bg} />
			<rect x={0} y={150} width={1920} height={10} fill="#000" opacity={0.12} />
			<text x={chip ? 800 : 960} y={75 + size * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={size} fill="#fff">
				{text}
			</text>
			{chip && (
				<g transform="translate(1702,75)">
					<rect x={-160} y={-46} width={320} height={92} rx={46} fill="#fff" />
					<text x={0} y={20} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={56} fill={bg}>
						{chip}
					</text>
				</g>
			)}
		</g>
	);
};
// a slide: the paper, the picture (children), the header bands — each drops in at its moment over the one before
export type Head = [number, string, string?]; // [at, text, colour]
export const Slide: React.FC<{f: number; heads?: Head[]; chip?: string; paper?: string; children?: React.ReactNode}> = ({f, heads = [], chip, paper = PAPER, children}) => (
	<g>
		<rect x={0} y={0} width={1920} height={1080} fill={paper} />
		{children}
		{heads.map(([at, text, bg], i) => (f >= at - 1 && (i + 1 >= heads.length || f < heads[i + 1][0] + 8) ? <HeadBand key={i} f={f} at={at} text={text} bg={bg ?? RED} chip={chip} /> : null))}
	</g>
);
// a rubber stamp slammed onto the slide
export const Stamp: React.FC<{f: number; at: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; out?: number}> = ({
	f,
	at,
	x,
	y,
	text,
	color = RED,
	size = 130,
	rot = -8,
	out = 1e9,
}) => {
	if (f < at || f >= out + 6) return null;
	const k = sstep(c01((f - at) / 6));
	const wd = textEm(text) * size + 90;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${lerp(1.8, 1, k)})`} opacity={Math.min(1, k * 2) * c01((out + 6 - f) / 6)}>
			<rect x={-wd / 2} y={-size * 0.86} width={wd} height={size * 1.72} rx={26} fill={PAPER} fillOpacity={0.94} stroke={color} strokeWidth={size * 0.12} />
			<text x={0} y={size * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={size} fill={color}>
				{text}
			</text>
		</g>
	);
};
// a part of a slide that fades in at a and out before b
export const Phase: React.FC<{f: number; a: number; b?: number; d?: number; children: React.ReactNode}> = ({f, a, b = 1e9, d = 6, children}) => {
	const o = vis(f, a, b, d);
	return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
// a caption: pops in at `at`, goes at `out`, sized down to fit maxW
export const Say: React.FC<{f: number; at: number; out?: number; x?: number; y: number; text: string; size?: number; color?: string; maxW?: number; anchor?: 'middle' | 'start' | 'end'; halo?: string; rot?: number}> = ({
	f,
	at,
	out = 1e9,
	x = 960,
	y,
	text,
	size = 112,
	color = INK,
	maxW = 1780,
	anchor = 'middle',
	halo = PAPER,
	rot = 0,
}) => {
	if (f < at || f >= out + 6) return null;
	const s = Math.min(size, maxW / textEm(text));
	const p = pop(f, at, 13) * c01((out + 6 - f) / 6);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${p})`}>
			<text x={0} y={s * 0.36} textAnchor={anchor} fontFamily={HEAVY} fontWeight={900} fontSize={s} fill={color} stroke={halo} strokeWidth={s * 0.16} strokeLinejoin="round" paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};
// the captions at the bottom of a slide, one after another (each until the next)
export type Line = [number, string, string?];
export const Says: React.FC<{f: number; items: Line[]; y?: number; size?: number; end?: number}> = ({f, items, y = 962, size = 112, end = 1e9}) => (
	<>
		{items.map(([at, text, color], i) => (
			<Say key={i} f={f} at={at} out={i + 1 < items.length ? items[i + 1][0] - 6 : end} y={y} text={text} color={color ?? INK} size={size} />
		))}
	</>
);
// a round mark: a green ✓ or a red ✗
export const Mark: React.FC<{f: number; at: number; x: number; y: number; ok?: boolean; r?: number; out?: number}> = ({f, at, x, y, ok = false, r = 54, out = 1e9}) => {
	if (f < at || f >= out + 6) return null;
	const p = pop(f, at, 11) * c01((out + 6 - f) / 6);
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<circle cx={0} cy={0} r={r} fill={ok ? GREEN : RED} stroke="#fff" strokeWidth={9} />
			{ok ? (
				<path d={`M ${-r * 0.45},${r * 0.02} L ${-r * 0.1},${r * 0.36} L ${r * 0.5},${-r * 0.34}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			) : (
				<path d={`M ${-r * 0.36},${-r * 0.36} L ${r * 0.36},${r * 0.36} M ${r * 0.36},${-r * 0.36} L ${-r * 0.36},${r * 0.36}`} stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" />
			)}
		</g>
	);
};
// a red cross drawn over something
export const Cross: React.FC<{f: number; at: number; x: number; y: number; r: number; out?: number; w?: number}> = ({f, at, x, y, r, out = 1e9, w = 24}) => (
	<Marker paths={[`M ${x - r},${y - r} L ${x + r},${y + r}`, `M ${x + r},${y - r} L ${x - r},${y + r}`]} p={c01((f - at) / 10)} w={w} o={c01((out + 6 - f) / 6)} />
);
// a marker arrow drawn on (green: the way to go; red: the way not to)
export const Go: React.FC<{f: number; at: number; pts: [number, number][]; color?: string; w?: number; dur?: number; out?: number; head?: number; dash?: boolean}> = ({
	f,
	at,
	pts,
	color = GREEN,
	w = 18,
	dur = 14,
	out = 1e9,
	head = 48,
	dash = false,
}) => {
	const [d, h] = arrow(pts, head);
	const p = c01((f - at) / dur);
	const o = c01((out + 6 - f) / 6);
	if (p <= 0 || o <= 0) return null;
	return (
		<g opacity={o}>
			{dash ? (
				<path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${w * 1.6} ${w * 1.3}`} opacity={Math.min(1, p * 3)} />
			) : (
				<Marker paths={[d]} p={Math.min(1, p * 1.15)} color={color} w={w} />
			)}
			{p > 0.8 && <path d={h} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
		</g>
	);
};
// a pulsing ring around something (to point it out)
export const Pulse: React.FC<{f: number; at: number; x: number; y: number; r: number; color?: string; out?: number}> = ({f, at, x, y, r, color = RED, out = 1e9}) => {
	if (f < at || f >= out + 6) return null;
	const p = pop(f, at, 10) * c01((out + 6 - f) / 6);
	const k = 1 + 0.06 * Math.sin((f - at) / 3);
	return <circle cx={x} cy={y} r={r * p * k} fill="none" stroke={color} strokeWidth={12} />;
};

// ------------------------------------------------------------------------------------------- the people -----
// a sign-style person, side view, the feet at (0, 0), about 220 tall; walk — the phase of the stride (none: standing)
export const Pict: React.FC<{x: number; y: number; s?: number; color?: string; walk?: number; arms?: 'down' | 'up' | 'phone' | 'swing'; dir?: number; o?: number; rot?: number}> = ({
	x,
	y,
	s = 1,
	color = INK,
	walk,
	arms = 'swing',
	dir = 1,
	o = 1,
	rot = 0,
}) => {
	if (o <= 0) return null;
	const st = walk === undefined;
	const sw = st ? 0 : Math.sin(walk * Math.PI * 2);
	const f1 = st ? [-18, 0] : [sw * 38, 0];
	const f2 = st ? [18, 0] : [-sw * 38, 0];
	const h1 = arms === 'up' ? [-44, -238] : arms === 'phone' ? [24, -190] : st || arms === 'down' ? [-16, -78] : [-sw * 42, -88];
	const h2 = arms === 'up' ? [44, -238] : st || arms === 'down' ? [16, -78] : [sw * 42, -88];
	const ln = (a: number[], b: number[], wd: number) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={wd} strokeLinecap="round" />;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * dir},${s})`} opacity={o}>
			{ln([0, -88], f1, 26)}
			{ln([0, -88], f2, 26)}
			{ln([0, -92], [0, -148], 50)}
			{ln([0, -148], h1, 21)}
			{ln([0, -148], h2, 21)}
			<circle cx={0} cy={-194} r={28} fill={color} />
			{arms === 'phone' && <rect x={20} y={-226} width={20} height={36} rx={5} fill="#7cc4ef" stroke={color} strokeWidth={5} />}
		</g>
	);
};
// a person seen from above (walking towards +x when ang = 0)
export const PersonTop: React.FC<{x: number; y: number; ang?: number; s?: number; color?: string; o?: number}> = ({x, y, ang = 0, s = 1, color = '#3b6fd6', o = 1}) =>
	o <= 0 ? null : (
		<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`} opacity={o}>
			<ellipse cx={0} cy={0} rx={24} ry={40} fill={color} stroke={INK} strokeWidth={5} />
			<circle cx={4} cy={0} r={20} fill={HAIR} stroke={INK} strokeWidth={4} />
		</g>
	);

// ------------------------------------------------------------------------------------------- the vehicles -----
// a car from above, nose towards +x; hazard — its orange corner lights blink
export const CarTop: React.FC<{x: number; y: number; ang?: number; s?: number; color?: string; hazard?: boolean; f?: number; o?: number}> = ({x, y, ang = 0, s = 1, color = '#e0533d', hazard = false, f = 0, o = 1}) => {
	if (o <= 0) return null;
	const on = hazard && Math.floor(f / 8) % 2 === 0;
	return (
		<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`} opacity={o}>
			{[-74, 74].map((wx) => [-62, 62].map((wy) => <rect key={`${wx},${wy}`} x={wx - 26} y={wy - 13} width={52} height={26} rx={7} fill="#26272b" />))}
			<rect x={-128} y={-62} width={256} height={124} rx={38} fill={color} stroke={INK} strokeWidth={6} />
			<path d="M 32,-50 L 74,-42 Q 86,0 74,42 L 32,50 Z" fill={GLASS} stroke={INK} strokeWidth={4} />
			<path d="M -64,-48 L -90,-42 Q -98,0 -90,42 L -64,48 Z" fill={GLASS} stroke={INK} strokeWidth={4} />
			<rect x={-58} y={-48} width={86} height={96} rx={12} fill="#ffffff" opacity={0.22} />
			<rect x={110} y={-50} width={12} height={24} rx={4} fill="#fff6c0" />
			<rect x={110} y={26} width={12} height={24} rx={4} fill="#fff6c0" />
			{hazard &&
				[
					[-120, -48],
					[-120, 48],
					[116, -52],
					[116, 52],
				].map(([hx, hy], k) => (
					<g key={k}>
						{on && <circle cx={hx} cy={hy} r={36} fill="#ffa21a" opacity={0.35} />}
						<circle cx={hx} cy={hy} r={on ? 17 : 10} fill={on ? '#ffb02e' : '#b8701a'} />
					</g>
				))}
		</g>
	);
};
// a car from the side, facing +x, the wheels standing on y = 0
export const CarSide: React.FC<{x: number; y: number; s?: number; color?: string; rot?: number; spin?: number; o?: number}> = ({x, y, s = 1, color = '#3b6fd6', rot = 0, spin = 0, o = 1}) =>
	o <= 0 ? null : (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
			<path d="M -156,-30 L -156,-72 Q -152,-88 -130,-90 L -84,-92 L -44,-146 L 58,-146 L 104,-94 L 140,-88 Q 160,-84 160,-62 L 160,-30 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M -32,-132 L 52,-132 L 86,-96 L -62,-96 Z" fill={GLASS} stroke={INK} strokeWidth={4} />
			<line x1={10} y1={-132} x2={10} y2={-96} stroke={INK} strokeWidth={4} />
			<rect x={142} y={-80} width={16} height={14} rx={4} fill="#fff6c0" />
			{[-92, 96].map((wx) => (
				<g key={wx} transform={`translate(${wx},-30) rotate(${spin})`}>
					<circle cx={0} cy={0} r={31} fill="#26272b" />
					<circle cx={0} cy={0} r={13} fill="#c4c6ca" />
					<rect x={-3} y={-13} width={6} height={26} fill="#8a8c90" />
				</g>
			))}
		</g>
	);
// a lorry from the side (the box, the cab on the right), wheels on y = 0
export const TruckSide: React.FC<{x: number; y: number; s?: number; color?: string; rot?: number}> = ({x, y, s = 1, color = '#e0533d', rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-310} y={-232} width={410} height={176} rx={8} fill="#e8e6df" stroke={INK} strokeWidth={6} />
		<rect x={-310} y={-60} width={560} height={22} fill="#3a3c44" />
		<path d="M 108,-50 L 108,-196 L 196,-196 L 246,-128 L 256,-50 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M 128,-176 L 186,-176 L 226,-124 L 128,-124 Z" fill={GLASS} stroke={INK} strokeWidth={4} />
		{[-250, -178, 200].map((wx) => (
			<g key={wx}>
				<circle cx={wx} cy={-28} r={30} fill="#26272b" />
				<circle cx={wx} cy={-28} r={12} fill="#c4c6ca" />
			</g>
		))}
	</g>
);
// a train from above, moving towards +x, the nose's tip at (x, y)
export const TrainTop: React.FC<{x: number; y: number; cars?: number}> = ({x, y, cars = 4}) => (
	<g transform={`translate(${x},${y})`}>
		{Array.from({length: cars}).map((_, i) => (
			<g key={i}>
				<rect x={-(i + 1) * 470 - 20} y={-68} width={456} height={136} rx={i === 0 ? 26 : 14} fill={i === 0 ? '#e0533d' : '#7b8794'} stroke={INK} strokeWidth={6} />
				<rect x={-(i + 1) * 470 + 10} y={-38} width={396} height={76} rx={8} fill="#000" opacity={0.13} />
			</g>
		))}
		<path d="M -40,-64 Q 6,-56 26,0 Q 6,56 -40,64 Z" fill="#e0533d" stroke={INK} strokeWidth={6} />
		<circle cx={6} cy={-34} r={10} fill="#fff6a8" />
		<circle cx={6} cy={34} r={10} fill="#fff6a8" />
	</g>
);
// a train head-on (the cab's windows, the headlights), standing on y = 0
export const TrainFront: React.FC<{x: number; y: number; s?: number; lights?: number}> = ({x, y, s = 1, lights = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -124,0 L -124,-236 Q -124,-290 -62,-298 L 62,-298 Q 124,-290 124,-236 L 124,0 Z" fill="#2f6fb5" stroke={INK} strokeWidth={6} />
		<rect x={-94} y={-262} width={188} height={92} rx={14} fill={GLASS} stroke={INK} strokeWidth={5} />
		<rect x={-124} y={-140} width={248} height={30} fill="#f0c330" stroke={INK} strokeWidth={4} />
		{[-72, 72].map((lx) => (
			<g key={lx}>
				{lights > 0 && <circle cx={lx} cy={-60} r={50} fill="#fff6a8" opacity={0.4 * lights} />}
				<circle cx={lx} cy={-60} r={20} fill="#fff6a8" stroke={INK} strokeWidth={4} />
			</g>
		))}
		<rect x={-134} y={-12} width={268} height={22} fill="#3a3c44" />
	</g>
);
// rails seen from above along y (the ballast, the sleepers, two rails)
export const RailsTop: React.FC<{y: number; x0?: number; x1?: number}> = ({y, x0 = -40, x1 = 1960}) => (
	<g>
		<rect x={x0} y={y - 74} width={x1 - x0} height={148} fill="#b3aca0" />
		{Array.from({length: Math.ceil((x1 - x0) / 64)}).map((_, i) => (
			<rect key={i} x={x0 + i * 64} y={y - 64} width={32} height={128} fill="#7a5a3a" stroke={INK} strokeWidth={2} />
		))}
		{[-38, 38].map((d) => (
			<rect key={d} x={x0} y={y + d - 7} width={x1 - x0} height={14} fill="#9a9fa6" stroke={INK} strokeWidth={3} />
		))}
	</g>
);
// rails going away into the distance (the near end at y = 0, the horizon at y = −hz)
export const RailsAway: React.FC<{x: number; y: number; s?: number; hz?: number}> = ({x, y, s = 1, hz = 430}) => {
	const Y = (z: number) => -hz + hz / z;
	const sl = Array.from({length: 16}, (_, i) => 1 + i * 0.42);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<path d={`M -420,0 L 420,0 L 30,${-hz} L -30,${-hz} Z`} fill="#b3aca0" />
			{sl.map((z, i) => (
				<rect key={i} x={-330 / z} y={Y(z) - 16 / z} width={660 / z} height={32 / z} fill="#7a5a3a" stroke={INK} strokeWidth={2 / z + 1} />
			))}
			{[-1, 1].map((sd) => (
				<path key={sd} d={`M ${sd * 230 - 9},0 L ${sd * 230 + 9},0 L ${sd * 4},${-hz} Z`} fill="#8f949b" stroke={INK} strokeWidth={3} />
			))}
		</g>
	);
};

// ------------------------------------------------------------------------------------------- nature -----
// an irregular rock outline around 0, 0
export const rockPath = (r: number, seed: number) => {
	const pts = Array.from({length: 9}, (_, i) => {
		const a = (i / 9) * Math.PI * 2;
		const rr = r * (0.74 + 0.36 * rnd(seed * 13 + i));
		return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr * 0.86).toFixed(1)}`;
	});
	return `M ${pts.join(' L ')} Z`;
};
export const Rock: React.FC<{x: number; y: number; r: number; seed: number; rot?: number; color?: string}> = ({x, y, r, seed, rot = 0, color = '#8d7f70'}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		<path d={rockPath(r, seed)} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d={`M ${-r * 0.3},${-r * 0.2} L ${r * 0.1},${r * 0.15}`} stroke={INK} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
	</g>
);
// the «falling rocks» road sign on its post (the post's foot at 0, 0)
export const RockSign: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-10} y={-190} width={20} height={190} fill="#9aa0a6" stroke={INK} strokeWidth={4} />
		<path d="M 0,-520 L 200,-180 L -200,-180 Z" fill="#fff" stroke={RED} strokeWidth={36} strokeLinejoin="round" />
		<path d="M 0,-548 L 228,-162 L -228,-162 Z" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M -128,-214 L -128,-330 L -40,-214 Z" fill={INK} />
		<circle cx={-14} cy={-300} r={18} fill={INK} />
		<circle cx={32} cy={-350} r={13} fill={INK} />
		<circle cx={48} cy={-238} r={24} fill={INK} />
	</g>
);
// a storm cloud (the dark belly, the puffs)
export const Cloud: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#6e7683'}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path
			d="M -170,46 Q -214,46 -214,4 Q -214,-44 -158,-50 Q -146,-114 -66,-110 Q -22,-160 46,-126 Q 124,-150 146,-70 Q 214,-64 214,2 Q 214,46 168,46 Z"
			fill={color}
			stroke={INK}
			strokeWidth={7}
			strokeLinejoin="round"
		/>
		<path d="M -150,20 Q -60,40 40,22 Q 120,10 170,24" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.18} strokeLinecap="round" />
	</g>
);
// a lightning bolt from its top at (0, 0), about 240 long
export const BOLT = 'M 0,0 L -44,118 L 4,118 L -32,244 L 66,84 L 16,84 L 50,0 Z';
export const Bolt: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) =>
	o <= 0 ? null : (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
			<path d={BOLT} fill="#fff27a" stroke="#fff" strokeWidth={30} strokeLinejoin="round" opacity={0.5} />
			<path d={BOLT} fill="#ffd21f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		</g>
	);
// a house (the floor at 0, 0); door 0…1 — how far its door is open
export const House: React.FC<{x: number; y: number; s?: number; door?: number}> = ({x, y, s = 1, door = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-160} y={-210} width={320} height={210} fill="#f1d9a8" stroke={INK} strokeWidth={7} />
		<path d="M -196,-204 L 0,-350 L 196,-204 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<rect x={-128} y={-168} width={66} height={60} fill={GLASS} stroke={INK} strokeWidth={5} />
		<rect x={62} y={-168} width={66} height={60} fill={GLASS} stroke={INK} strokeWidth={5} />
		<rect x={-44} y={-128} width={88} height={128} fill="#3a2a1e" stroke={INK} strokeWidth={5} />
		<path d={`M -44,0 L -44,-128 L ${-44 + 88 * (1 - door * 0.8)},${-128 - door * 10} L ${-44 + 88 * (1 - door * 0.8)},${door * 10} Z`} fill="#8a5a34" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</g>
);
// a tree (its foot at 0, 0); hit 0…1 — the lightning has struck it (a scorch, the split)
export const Tree: React.FC<{x: number; y: number; s?: number; hit?: number}> = ({x, y, s = 1, hit = 0}) => {
	const crowns: [number, number, number][] = [
		[0, -300, 140],
		[-100, -230, 92],
		[100, -230, 92],
		[0, -190, 100],
	];
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<path d="M -30,0 L -20,-190 L 20,-190 L 30,0 Z" fill="#7a4d2a" stroke={INK} strokeWidth={6} />
			{crowns.map(([cx, cy, r], k) => (
				<circle key={`o${k}`} cx={cx} cy={cy} r={r + 6} fill={INK} />
			))}
			{crowns.map(([cx, cy, r], k) => (
				<circle key={`i${k}`} cx={cx} cy={cy} r={r} fill={hit > 0 ? '#5d8a4a' : '#4f9a55'} />
			))}
			<circle cx={-40} cy={-340} r={40} fill="#ffffff" opacity={0.12} />
			{hit > 0 && <path d="M 0,-170 L -10,-110 L 8,-70 L -6,0" stroke="#2a1a10" strokeWidth={10} fill="none" opacity={hit} />}
		</g>
	);
};
// a shark, side view, facing left (the snout's tip near (−465, 15)); jaw 0…1
export const Shark: React.FC<{x: number; y: number; s?: number; jaw?: number}> = ({x, y, s = 1, jaw = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path
			d="M -470,20 Q -452,-50 -330,-88 Q -140,-140 60,-132 L 150,-292 Q 188,-288 214,-124 Q 420,-102 660,-52 L 660,152 Q 340,172 40,152 Q -230,132 -380,92 Q -452,66 -470,20 Z"
			fill="#7d8b99"
			stroke={INK}
			strokeWidth={7}
			strokeLinejoin="round"
		/>
		<path d="M -456,42 Q -300,102 -60,120 Q 300,142 660,122 L 660,152 Q 340,172 40,152 Q -230,132 -380,92 Q -440,72 -456,42 Z" fill="#eef0f2" />
		<path d={`M -432,50 Q -362,${72 + jaw * 40} -268,${66 + jaw * 30}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
		{[-412, -386, -360, -334, -308, -284].map((tx, i) => (
			<path key={i} d={`M ${tx},${56 + i * 2.8} l 9,17 l 9,-17 Z`} fill="#fff" stroke={INK} strokeWidth={2} />
		))}
		<circle cx={-300} cy={-38} r={18} fill={INK} />
		<circle cx={-306} cy={-44} r={5} fill="#fff" />
		{[-150, -122, -94, -66, -38].map((gx, i) => (
			<path key={i} d={`M ${gx},-50 Q ${gx - 16},10 ${gx},70`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
		))}
		<path d="M -40,112 Q 40,132 124,256 Q 40,236 -62,142 Z" fill="#6c7a88" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
	</g>
);
// a life vest, front view (centred on 0, 0, about 380 tall)
export const Vest: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -44,-200 Q 0,-140 44,-200 L 134,-170 L 162,164 Q 0,194 -162,164 L -134,-170 Z" fill={ORANGE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<path d="M -44,-200 L -22,176 M 44,-200 L 22,176" stroke={INK} strokeWidth={6} />
		{[-26, 74].map((yy) => (
			<g key={yy}>
				<rect x={-158} y={yy} width={316} height={26} fill="#2b2d33" />
				<rect x={-24} y={yy - 7} width={48} height={40} rx={7} fill="#e8e6df" stroke={INK} strokeWidth={4} />
			</g>
		))}
		<rect x={-122} y={-122} width={72} height={18} fill="#f4f6f8" opacity={0.92} />
		<rect x={50} y={-122} width={72} height={18} fill="#f4f6f8" opacity={0.92} />
	</g>
);
// a person in a kayak, side view (the waterline at y = 0); vest — an orange life vest; t — the paddling clock (s)
export const Kayaker: React.FC<{x: number; y: number; s?: number; vest?: boolean; t?: number; hull?: string}> = ({x, y, s = 1, vest = true, t = 0, hull = '#f4c430'}) => {
	const pa = Math.sin(t * 3.4) * 22;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<g transform={`translate(0,-96) rotate(${pa})`}>
				<line x1={-190} y1={0} x2={190} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
				<ellipse cx={-196} cy={0} rx={34} ry={14} fill="#3b6fd6" stroke={INK} strokeWidth={4} />
				<ellipse cx={196} cy={0} rx={34} ry={14} fill="#3b6fd6" stroke={INK} strokeWidth={4} />
			</g>
			<rect x={-38} y={-150} width={76} height={120} rx={26} fill={vest ? ORANGE : '#3b6fd6'} stroke={INK} strokeWidth={6} />
			{vest && <rect x={-38} y={-104} width={76} height={14} fill="#2b2d33" />}
			<circle cx={0} cy={-186} r={32} fill={SKIN} stroke={INK} strokeWidth={5} />
			<path d="M -32,-192 Q -30,-222 0,-222 Q 30,-222 32,-192 Q 10,-206 -32,-192 Z" fill={HAIR} />
			<path d="M -300,-40 Q -160,-18 0,-16 Q 160,-18 300,-40 Q 200,26 0,30 Q -200,26 -300,-40 Z" fill={hull} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the things -----
// a phone (centred on 0, 0)
export const Phone: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-64} y={-116} width={128} height={232} rx={22} fill={INK} />
		<rect x={-52} y={-94} width={104} height={178} rx={8} fill="#7cc4ef" />
		<circle cx={0} cy={100} r={7} fill="#55585d" />
	</g>
);
const wedge = (t: number, r: number) => {
	if (t <= 0) return '';
	if (t >= 0.999) return `M 0,${-r} A ${r},${r} 0 1 1 -0.1,${-r} Z`;
	const a = t * Math.PI * 2;
	return `M 0,0 L 0,${-r} A ${r},${r} 0 ${t > 0.5 ? 1 : 0} 1 ${(r * Math.sin(a)).toFixed(1)},${(-r * Math.cos(a)).toFixed(1)} Z`;
};
// a stopwatch: turn — the hand (0…1 a turn), the swept part tinted; label — under the hand
export const Stopwatch: React.FC<{x: number; y: number; s?: number; turn?: number; label?: string; color?: string}> = ({x, y, s = 1, turn = 0, label, color = RED}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-28} y={-216} width={56} height={42} rx={8} fill={INK} />
		<rect x={-13} y={-184} width={26} height={22} fill={INK} />
		<rect x={112} y={-150} width={34} height={30} rx={6} fill={INK} transform="rotate(42 129 -135)" />
		<circle cx={0} cy={0} r={172} fill="#fff" stroke={INK} strokeWidth={16} />
		{Array.from({length: 12}).map((_, i) => (
			<line key={i} x1={0} y1={-152} x2={0} y2={i % 3 ? -136 : -122} stroke={INK} strokeWidth={i % 3 ? 5 : 9} transform={`rotate(${i * 30})`} />
		))}
		<path d={wedge(turn % 1, 120)} fill={color} opacity={0.25} />
		<line x1={0} y1={0} x2={0} y2={-128} stroke={color} strokeWidth={11} strokeLinecap="round" transform={`rotate(${turn * 360})`} />
		<circle cx={0} cy={0} r={15} fill={INK} />
		{label && (
			<text x={0} y={96} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={64} fill={INK}>
				{label}
			</text>
		)}
	</g>
);
// a ruler in centimetres (the zero at 0, 0); gap — the cm marked off in red from the zero
export const Ruler: React.FC<{x: number; y: number; s?: number; gap?: number; label?: string}> = ({x, y, s = 1, gap = 0, label}) => {
	const CM = 74;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<rect x={-30} y={-60} width={CM * 8 + 60} height={120} rx={10} fill="#f4c430" stroke={INK} strokeWidth={7} />
			{Array.from({length: 17}).map((_, i) => (
				<line key={i} x1={(i * CM) / 2} y1={-60} x2={(i * CM) / 2} y2={i % 2 ? -34 : -12} stroke={INK} strokeWidth={i % 2 ? 4 : 6} />
			))}
			{Array.from({length: 9}).map((_, i) => (
				<text key={i} x={i * CM} y={36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={INK}>
					{i}
				</text>
			))}
			{gap > 0 && (
				<g>
					<rect x={0} y={-60} width={gap * CM} height={120} fill={RED} opacity={0.3} />
					<path d={`M 0,-84 L 0,-104 L ${gap * CM},-104 L ${gap * CM},-84`} stroke={RED} strokeWidth={9} fill="none" strokeLinejoin="round" />
					{label && (
						<text x={(gap * CM) / 2} y={-128} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={64} fill={RED}>
							{label}
						</text>
					)}
				</g>
			)}
		</g>
	);
};
// a four-leaf clover (the middle at 0, 0)
const LEAF = 'M 0,0 C -16,-40 -84,-52 -84,-108 C -84,-150 -30,-160 0,-118 C 30,-160 84,-150 84,-108 C 84,-52 16,-40 0,0 Z';
export const Clover: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M 0,0 Q 30,120 92,204" stroke="#2f7a3f" strokeWidth={22} fill="none" strokeLinecap="round" />
		{[0, 90, 180, 270].map((a) => (
			<path key={a} d={LEAF} transform={`rotate(${a + 45})`} fill="#3fa456" stroke={INK} strokeWidth={6} />
		))}
		{[0, 90, 180, 270].map((a) => (
			<path key={`v${a}`} d="M 0,-14 L 0,-96" transform={`rotate(${a + 45})`} stroke="#2f7a3f" strokeWidth={6} strokeLinecap="round" />
		))}
	</g>
);
// a speech bubble with a few dots (a comment)
export const Bubble: React.FC<{x: number; y: number; s?: number; color?: string; text?: string}> = ({x, y, s = 1, color = '#fff', text}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path
			d="M -170,-90 L 170,-90 Q 200,-90 200,-60 L 200,50 Q 200,80 170,80 L -60,80 L -120,140 L -110,80 L -170,80 Q -200,80 -200,50 L -200,-60 Q -200,-90 -170,-90 Z"
			fill={color}
			stroke={INK}
			strokeWidth={7}
			strokeLinejoin="round"
		/>
		{text ? (
			<text x={0} y={22} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={64} fill={INK}>
				{text}
			</text>
		) : (
			[-70, 0, 70].map((dx) => <circle key={dx} cx={dx} cy={-4} r={20} fill={INK} />)
		)}
	</g>
);

// --------------------------------------------------------------------------------- the nine videos' icons -----
// one icon per video (around 0, 0, inside about ±230 × ±120)
export const CaseIcon: React.FC<{i: number}> = ({i}) => {
	switch (i) {
		case 1: // the bridge in the fog, a pickup stopped on it
			return (
				<g>
					<rect x={-240} y={34} width={480} height={18} fill="#9aa0a6" stroke={INK} strokeWidth={4} />
					{[-130, 130].map((tx) => (
						<g key={tx}>
							<rect x={tx - 9} y={-120} width={18} height={156} fill="#9aa0a6" stroke={INK} strokeWidth={4} />
							{[-1, 1].map((d) => [44, 88].map((dx) => <line key={`${d}${dx}`} x1={tx} y1={-112} x2={tx + d * dx} y2={34} stroke="#9aa0a6" strokeWidth={4} />))}
						</g>
					))}
					<CarSide x={0} y={34} s={0.5} color="#e0533d" />
					<rect x={-240} y={-60} width={480} height={34} fill="#fff" opacity={0.45} />
					<rect x={-240} y={-2} width={480} height={22} fill="#fff" opacity={0.35} />
				</g>
			);
		case 2: // a lorry (seen from the front) tipping over onto the pavement, a bicycle there
			return (
				<g>
					<rect x={-240} y={86} width={480} height={12} fill={INK} />
					<g transform="translate(20,86) rotate(26)">
						<rect x={-210} y={-236} width={210} height={206} rx={10} fill="#e0533d" stroke={INK} strokeWidth={5} />
						<rect x={-190} y={-214} width={170} height={78} rx={8} fill={GLASS} stroke={INK} strokeWidth={4} />
						<rect x={-214} y={-44} width={218} height={20} rx={4} fill="#3a3c44" />
						{[-176, -34].map((wx) => (
							<rect key={wx} x={wx - 22} y={-30} width={44} height={30} rx={6} fill="#26272b" />
						))}
						{[-182, -28].map((lx) => (
							<circle key={lx} cx={lx} cy={-80} r={13} fill="#fff6c0" stroke={INK} strokeWidth={3} />
						))}
					</g>
					<g transform="translate(168,86)">
						<circle cx={-34} cy={-26} r={24} fill="none" stroke={INK} strokeWidth={6} />
						<circle cx={34} cy={-26} r={24} fill="none" stroke={INK} strokeWidth={6} />
						<path d="M -34,-26 L -8,-62 L 22,-62 L 34,-26 M -8,-62 L 0,-26" stroke={INK} strokeWidth={6} fill="none" />
					</g>
				</g>
			);
		case 3: // a boulder dropping onto the road in front of a car
			return (
				<g>
					<path d="M -240,90 L -240,-120 L -150,-120 L -110,-40 L -160,40 L -120,90 Z" fill="#8d7f70" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<rect x={-240} y={86} width={480} height={12} fill={INK} />
					<Rock x={-20} y={30} r={58} seed={3} />
					<CarSide x={150} y={86} s={0.45} color="#f0c330" />
				</g>
			);
		case 4: // a lorry on the level crossing, the train coming
			return (
				<g>
					<rect x={-240} y={86} width={480} height={12} fill={INK} />
					<TruckSide x={90} y={86} s={0.4} />
					<TrainFront x={-140} y={86} s={0.62} lights={1} />
				</g>
			);
		case 5: // lying flat between the rails
			return (
				<g>
					<RailsAway x={0} y={110} s={0.56} hz={330} />
					<rect x={-44} y={48} width={88} height={34} rx={16} fill="#3b6fd6" stroke={INK} strokeWidth={4} />
					<circle cx={0} cy={44} r={15} fill={HAIR} stroke={INK} strokeWidth={3} />
				</g>
			);
		case 6: // the bolt striking right by the door
			return (
				<g>
					<Cloud x={-20} y={-60} s={0.5} />
					<Bolt x={-20} y={-40} s={0.62} />
					<rect x={100} y={-90} width={110} height={190} fill="#8a5a34" stroke={INK} strokeWidth={5} />
					<circle cx={186} cy={10} r={7} fill="#f0c330" />
				</g>
			);
		case 7: // the balcony, the arms that caught
			return (
				<g>
					<rect x={-230} y={-130} width={250} height={250} fill="#e9dcc4" stroke={INK} strokeWidth={5} />
					<rect x={-190} y={-110} width={90} height={80} fill={GLASS} stroke={INK} strokeWidth={4} />
					<rect x={-200} y={-14} width={170} height={12} fill={INK} />
					{[-190, -150, -110, -70].map((bx) => (
						<line key={bx} x1={bx} y1={-14} x2={bx} y2={-60} stroke={INK} strokeWidth={4} />
					))}
					<path d="M -40,-40 Q 40,-20 90,40" stroke={RED} strokeWidth={6} fill="none" strokeDasharray="12 10" />
					<Pict x={140} y={118} s={0.5} arms="up" color="#2f6fc9" />
				</g>
			);
		case 8: // the fin behind the surfer
			return (
				<g>
					<path d="M -240,40 Q -180,10 -120,40 T 0,40 T 120,40 T 240,40 L 240,120 L -240,120 Z" fill="#3b8fd0" stroke={INK} strokeWidth={4} />
					<path d="M -80,44 L -30,-80 Q 0,-30 20,44 Z" fill="#6c7a88" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<path d="M 70,34 L 220,20 Q 236,26 220,34 Z" fill="#f4f1ea" stroke={INK} strokeWidth={4} />
					<Pict x={140} y={30} s={0.42} color={INK} />
				</g>
			);
		default: // the whale's mouth coming up under the kayak
			return (
				<g>
					<path d="M -240,50 Q -180,30 -120,50 T 0,50 T 120,50 T 240,50 L 240,120 L -240,120 Z" fill="#3b8fd0" stroke={INK} strokeWidth={4} />
					<path d="M -150,60 L -40,-110 L 60,60 Z" fill="#2c3440" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<path d="M -40,-110 L 150,40 L 60,60 Z" fill="#c9c2b6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<g transform="translate(40,-80) rotate(-30)">
						<path d="M -70,0 Q 0,14 70,0 Q 0,-8 -70,0 Z" fill="#f4c430" stroke={INK} strokeWidth={3} />
					</g>
				</g>
			);
	}
};
export const CASE_PLACES = ['КАНАДА', 'ЛЮБЕРЦЫ', 'ТАЙВАНЬ', 'ДЖОРДЖИЯ', 'ИНДИЯ', 'НЬЮ-ЙОРК', 'ВЬЕТНАМ', 'ЮАР', 'ЧИЛИ'];
// a video's card: the icon on a tinted panel, its number, the place; dim 0…1 greys it out, lit 0…1 rings it
export const CaseTile: React.FC<{i: number; x: number; y: number; w?: number; h?: number; s?: number; dim?: number; lit?: number; label?: string}> = ({i, x, y, w = 540, h = 270, s = 1, dim = 0, lit = 0, label}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{lit > 0 && <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={30} fill="none" stroke="#ffd34a" strokeWidth={16} opacity={lit} />}
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} fill={['#dff0fb', '#fbe6d6', '#ece4d4', '#e2ecf9', '#efe8dc', '#e6e3f4', '#f7e3e3', '#d9eef5', '#dcecf4'][i - 1]} stroke={INK} strokeWidth={6} />
		<g transform={`translate(0,${-h * 0.07}) scale(${(h / 270) * 0.78})`}>
			<CaseIcon i={i} />
		</g>
		<rect x={-w / 2} y={h / 2 - 58} width={w} height={58} fill={INK} opacity={0.82} />
		<text x={-w / 2 + 20} y={h / 2 - 16} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#ffd34a">
			{i}
		</text>
		<text x={w / 2 - 20} y={h / 2 - 16} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#fff">
			{label ?? CASE_PLACES[i - 1]}
		</text>
		{dim > 0 && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} fill={PAPER} opacity={dim * 0.75} />}
	</g>
);
