// «5 человек, которые пережили невозможное» — the land: the rainforest of Peru (side on, in layers; the canopy from
// above; a stream; the river with the hut, the canoe with its outboard motor and the fuel can), the way the water leads
// to people (a map), the birch grove in the Amur taiga.
import React from 'react';
import {rnd} from '../z1/kit';
import {Birch, Spruce} from '../z4/kit';

export {Birch, Spruce};
// ---------------------------------------------------------------------------------------------- the jungle -----
const JG = {
	far: '#5f8f6a',
	farD: '#527f5e',
	mid: '#2f6a44',
	midD: '#245a38',
	near: '#1f4f30',
	trunk: '#5a4632',
	trunkD: '#46362a',
	leaf: '#2f7a3f',
	leafL: '#4a9a4f',
	leafD: '#1f5a2c',
	ground: '#3e3424',
	litter: '#6a5232',
};
// a big leaf (a banana / monstera kind), its stem at (0, 0) pointing up at angle a (degrees), length L
export const Leaf: React.FC<{x: number; y: number; a: number; L: number; c?: string; d?: string; sway?: number}> = ({x, y, a, L, c = JG.leaf, d = JG.leafD, sway = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${a + sway})`}>
		<path d={`M 0,0 C ${L * 0.32},${-L * 0.3} ${L * 0.3},${-L * 0.82} 0,${-L} C ${-L * 0.3},${-L * 0.82} ${-L * 0.32},${-L * 0.3} 0,0 Z`} fill={c} />
		<path d={`M 0,0 C ${-L * 0.32},${-L * 0.3} ${-L * 0.3},${-L * 0.82} 0,${-L} L 0,0 Z`} fill={d} opacity={0.5} />
		<path d={`M 0,0 L 0,${-L * 0.96}`} stroke={d} strokeWidth={L * 0.03} />
		{[0.3, 0.5, 0.7].map((t) => (
			<path key={t} d={`M 0,${-L * t} l ${L * 0.2},${-L * 0.1} M 0,${-L * t} l ${-L * 0.2},${-L * 0.1}`} stroke={d} strokeWidth={L * 0.015} />
		))}
	</g>
);
// a rainforest tree: a tall trunk with buttress roots and a broad crown of blobs (x, y = the trunk's foot)
export const JTree: React.FC<{x: number; y: number; h: number; c?: string; d?: string; trunk?: string; seed?: number; crown?: boolean}> = ({
	x,
	y,
	h,
	c = JG.mid,
	d = JG.midD,
	trunk = JG.trunk,
	seed = 1,
	crown = true,
}) => {
	const w = h * 0.07;
	return (
		<g transform={`translate(${x},${y})`}>
			<path d={`M ${-w * 2.2},0 Q ${-w},${-h * 0.06} ${-w * 0.6},${-h * 0.2} L ${-w * 0.5},${-h} L ${w * 0.5},${-h} L ${w * 0.6},${-h * 0.2} Q ${w},${-h * 0.06} ${w * 2.2},0 Z`} fill={trunk} />
			<path d={`M ${w * 0.1},0 L ${w * 0.1},${-h} L ${w * 0.5},${-h} L ${w * 0.6},${-h * 0.2} Q ${w},${-h * 0.06} ${w * 2.2},0 Z`} fill="#000" opacity={0.18} />
			{crown &&
				Array.from({length: 7}).map((_, i) => {
					const t = i / 6;
					const r = h * (0.13 + rnd(seed + i) * 0.07);
					return <circle key={i} cx={(t - 0.5) * h * 0.62} cy={-h - r * 0.2 + Math.sin(t * Math.PI) * -h * 0.1 + rnd(seed * 3 + i) * h * 0.06} r={r} fill={i % 2 ? c : d} />;
				})}
		</g>
	);
};
// a hanging liana
const Liana: React.FC<{x: number; y0: number; L: number; c?: string; sway?: number}> = ({x, y0, L, c = '#3a5a2a', sway = 0}) => (
	<g>
		<path d={`M ${x},${y0} q ${20 + sway},${L * 0.5} ${sway * 2},${L}`} stroke={c} strokeWidth={6} fill="none" />
		{[0.3, 0.55, 0.8].map((t) => (
			<ellipse key={t} cx={x + sway * 2 * t + 10 * Math.sin(t * 3)} cy={y0 + L * t} rx={14} ry={7} fill="#3f7a3a" transform={`rotate(30 ${x + sway * 2 * t} ${y0 + L * t})`} />
		))}
	</g>
);
// the rainforest side on: the green gloom with light coming down, far trees, near trunks, lianas; dx — the camera
// moving along (parallax); ground — where the forest floor is (null: no floor, e.g. over the water)
export const Jungle: React.FC<{id: string; f?: number; dx?: number; ground?: number | null; seed?: number; light?: number; mist?: number}> = ({id, f = 0, dx = 0, ground = 900, seed = 1, light = 1, mist = 0.5}) => {
	const wrap = (x: number, W = 2400) => (((x % W) + W) % W) - 240;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-jg`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#9fc89a" />
					<stop offset="0.5" stopColor="#5f9a6a" />
					<stop offset="1" stopColor="#2f5a3a" />
				</linearGradient>
				<linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff8d0" stopOpacity={0.5} />
					<stop offset="1" stopColor="#fff8d0" stopOpacity={0} />
				</linearGradient>
			</defs>
			<rect x={-200} y={-100} width={2320} height={1300} fill={`url(#${id}-jg)`} />
			{/* light shafts through the canopy */}
			{light > 0 &&
				[260, 820, 1380].map((x, k) => {
					const xx = wrap(x - dx * 0.15 + seed * 97);
					return <path key={k} d={`M ${xx},-60 L ${xx + 120},-60 L ${xx + 380},1100 L ${xx + 180},1100 Z`} fill={`url(#${id}-ray)`} opacity={light * (0.6 + 0.4 * Math.sin(f / 40 + k))} />;
				})}
			{/* far trees */}
			{Array.from({length: 9}).map((_, i) => (
				<JTree key={`f${i}`} x={wrap(i * 270 + rnd(seed + i) * 80 - dx * 0.3)} y={(ground ?? 900) - 120} h={560 + rnd(seed * 5 + i) * 200} c={JG.far} d={JG.farD} trunk="#6f7f5f" seed={seed + i} />
			))}
			{mist > 0 && <rect x={-200} y={(ground ?? 900) - 420} width={2320} height={360} fill="#d8ecd8" opacity={mist * 0.35} />}
			{/* mid trees */}
			{Array.from({length: 6}).map((_, i) => (
				<JTree key={`m${i}`} x={wrap(i * 420 + 120 + rnd(seed * 2 + i) * 120 - dx * 0.6)} y={(ground ?? 900) - 30} h={760 + rnd(seed * 7 + i) * 220} seed={seed * 3 + i} crown={false} />
			))}
			{Array.from({length: 8}).map((_, i) => (
				<Liana key={`l${i}`} x={wrap(i * 300 + 60 - dx * 0.6)} y0={-40} L={300 + rnd(seed + i * 9) * 380} sway={Math.sin(f / 30 + i) * 8} />
			))}
			{/* the canopy band at the top */}
			{Array.from({length: 16}).map((_, i) => (
				<circle key={`c${i}`} cx={wrap(i * 160 - dx * 0.6)} cy={-30 + rnd(seed + i * 3) * 80} r={110 + rnd(seed * 9 + i) * 60} fill={i % 2 ? JG.near : JG.mid} />
			))}
			{ground !== null && (
				<g>
					<path d={`M -200,${ground} Q 400,${ground - 24} 960,${ground} T 2120,${ground} L 2120,1200 L -200,1200 Z`} fill={JG.ground} />
					{Array.from({length: 40}).map((_, i) => (
						<ellipse
							key={i}
							cx={wrap(i * 61 - dx)}
							cy={ground + 14 + rnd(seed + i) * 160}
							rx={14 + rnd(i) * 10}
							ry={6}
							fill={i % 3 ? JG.litter : '#8a6a3a'}
							opacity={0.7}
							transform={`rotate(${rnd(i * 5) * 180} ${wrap(i * 61 - dx)} ${ground + 14 + rnd(seed + i) * 160})`}
						/>
					))}
				</g>
			)}
		</g>
	);
};
// big leaves in the foreground corners (a frame of the jungle)
export const JungleFrame: React.FC<{f?: number; k?: number; seed?: number}> = ({f = 0, k = 1, seed = 1}) => (
	<g>
		{[
			[-40, 1120, 30, 520],
			[60, 1140, 50, 420],
			[-60, 300, 110, 360],
			[1960, 1120, -30, 520],
			[1860, 1140, -50, 440],
			[1980, 260, -110, 380],
		].map(([x, y, a, L], i) => (
			<Leaf key={i} x={x} y={y} a={a} L={L * k} sway={Math.sin(f / 26 + i + seed) * 3} c={i % 2 ? JG.leafD : JG.leaf} d={i % 2 ? '#163f20' : JG.leafD} />
		))}
	</g>
);
// the canopy from above: tree crowns as far as the eye can see; dx, dy — the camera; s — the zoom
export const CanopyTop: React.FC<{dx?: number; dy?: number; seed?: number; river?: boolean}> = ({dx = 0, dy = 0, seed = 1, river = false}) => {
	const cols = ['#2f6a3a', '#3a7a44', '#25592f', '#4a8a4a', '#1f4f2a', '#5a9a52'];
	const crowns = [];
	for (let j = 0; j < 9; j++)
		for (let i = 0; i < 14; i++) {
			const k = j * 14 + i;
			const x = i * 160 + (j % 2) * 80 + (rnd(seed + k) - 0.5) * 60 - (((dx % 160) + 160) % 160) - 80;
			const y = j * 140 + (rnd(seed * 3 + k) - 0.5) * 50 - (((dy % 140) + 140) % 140) - 70;
			const r = 80 + rnd(seed * 7 + k) * 40;
			crowns.push({x, y, r, c: cols[Math.floor(rnd(seed * 5 + k + Math.floor(dx / 160) + Math.floor(dy / 140) * 14) * cols.length)]});
		}
	return (
		<g>
			<rect x={-100} y={-100} width={2120} height={1280} fill="#1d4426" />
			{crowns.map((c, k) => (
				<g key={k}>
					<circle cx={c.x + 10} cy={c.y + 12} r={c.r} fill="#0f2a16" opacity={0.5} />
					<circle cx={c.x} cy={c.y} r={c.r} fill={c.c} />
					<circle cx={c.x - c.r * 0.3} cy={c.y - c.r * 0.3} r={c.r * 0.45} fill="#ffffff" opacity={0.08} />
				</g>
			))}
			{river && <path d={`M -100,${820 - dy} C 400,${700 - dy} 700,${980 - dy} 1100,${860 - dy} S 1700,${700 - dy} 2100,${780 - dy}`} stroke="#8a6a3a" strokeWidth={70} fill="none" opacity={0.9} />}
		</g>
	);
};
// a jungle stream / river side on: the far bank, the water body (muddy green); wl — the water line
export const RiverWater: React.FC<{id: string; f: number; wl: number; deep?: number; tone?: 'stream' | 'river'}> = ({id, f, wl, deep = 1, tone = 'stream'}) => {
	const [a, b] = tone === 'stream' ? ['#7a8a5a', '#4a5a3a'] : ['#8a7a4a', '#5a4a2a'];
	const surf = (x: number) => wl + Math.sin(x / 70 + f / 8) * 4 + Math.sin(x / 31 - f / 6) * 2;
	let d = `M -200,${surf(-200)}`;
	for (let x = -200; x <= 2120; x += 40) d += ` L ${x},${surf(x)}`;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-rw`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={a} />
					<stop offset="1" stopColor={b} />
				</linearGradient>
			</defs>
			<path d={`${d} L 2120,1200 L -200,1200 Z`} fill={`url(#${id}-rw)`} />
			{Array.from({length: 14}).map((_, i) => {
				const x = ((i * 173 + f * 3 * deep) % 2200) - 140;
				const y = wl + 26 + (i % 5) * 40;
				return <path key={i} d={`M ${x},${y} q 30,-8 60,0`} stroke="#d8e8c8" strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />;
			})}
		</g>
	);
};
// the see-through front of the water (it covers what is under the surface, a little)
export const RiverFront: React.FC<{f: number; wl: number; tone?: 'stream' | 'river'; k?: number}> = ({f, wl, tone = 'stream', k = 0.55}) => {
	const surf = (x: number) => wl + Math.sin(x / 70 + f / 8) * 4 + Math.sin(x / 31 - f / 6) * 2;
	let d = `M -200,${surf(-200)}`;
	for (let x = -200; x <= 2120; x += 40) d += ` L ${x},${surf(x)}`;
	return (
		<g>
			<path d={`${d} L 2120,1200 L -200,1200 Z`} fill={tone === 'stream' ? '#5a6a42' : '#6a5a32'} opacity={k} />
			<path d={d} stroke="#e8f0d8" strokeWidth={4} fill="none" opacity={0.6} />
		</g>
	);
};
// a hut on stilts on the river bank: a thatched roof (x, y = the bank level under its middle)
export const Hut: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[-150, -50, 50, 150].map((px) => (
			<rect key={px} x={px - 8} y={-120} width={16} height={130} fill="#6a4a2a" />
		))}
		<rect x={-180} y={-140} width={360} height={24} fill="#8a6a3a" />
		<rect x={-160} y={-300} width={320} height={160} fill="#a8804a" />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={-160 + i * 40} y1={-300} x2={-160 + i * 40} y2={-140} stroke="#8a6a3a" strokeWidth={4} />
		))}
		<rect x={-40} y={-260} width={80} height={120} fill="#3a2a1a" />
		<path d="M -230,-280 L 0,-430 L 230,-280 Z" fill="#c8a85a" />
		{Array.from({length: 12}).map((_, i) => (
			<line key={i} x1={-220 + i * 40} y1={-282} x2={-200 + i * 36} y2={-300} stroke="#a8884a" strokeWidth={4} />
		))}
		<path d="M -230,-280 L 230,-280 L 240,-266 L -240,-266 Z" fill="#a8884a" />
	</g>
);
// a wooden canoe side on, the bow to the right, an outboard motor on the stern (about 520 long at s = 1, the
// waterline at y = 0); kids — what sits in it (drawn inside, over the far side, under the near side)
export const Canoe: React.FC<{x: number; y: number; s?: number; motor?: boolean; f?: number; children?: React.ReactNode; flip?: boolean}> = ({x, y, s = 1, motor = true, f = 0, children, flip = false}) => (
	<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
		<path d="M -260,-50 L 250,-50 L 300,-80 L 270,-20 C 200,10 -200,10 -250,-10 Z" fill="#1f5a80" />
		{children}
		<path d="M -262,-40 L 262,-40 L 296,-72 L 268,-16 C 200,14 -200,14 -252,-6 Z" fill="#2f7aa8" />
		<path d="M -258,-22 L 276,-22 L 272,-12 L -254,-12 Z" fill="#f4f0e8" />
		<path d="M -262,-40 L 262,-40 L 270,-30 L -258,-30 Z" fill="#c89a5a" />
		{motor && (
			<g transform="translate(-270,-56)">
				<rect x={-46} y={-54} width={60} height={56} rx={12} fill="#2c3a5a" />
				<rect x={-40} y={-48} width={30} height={10} rx={4} fill="#e8452e" />
				<rect x={-22} y={0} width={14} height={66} fill="#3a3f47" />
				<ellipse cx={-15} cy={70} rx={6} ry={18 * Math.abs(Math.cos(f * 1.4))} fill="#9aa3ad" />
			</g>
		)}
	</g>
);
// a red fuel can
export const FuelCan: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -40,-100 L 40,-100 L 50,-86 L 50,0 L -50,0 L -50,-86 Z" fill="#d8352e" />
		<path d="M -36,-84 L 36,-10 M 36,-84 L -36,-10" stroke="#b02a24" strokeWidth={6} />
		<rect x={-30} y={-122} width={36} height={14} rx={6} fill="#b02a24" />
		<rect x={18} y={-124} width={16} height={28} rx={4} fill="#ffd34a" transform="rotate(30 26 -110)" />
	</g>
);
// the way the water goes, from above: a stream → a small river → a big river → a village; p 0…1 how far it is drawn
export const WaterMap: React.FC<{p: number; f: number; x?: number; y?: number; s?: number}> = ({p, f, x = 0, y = 0, s = 1}) => {
	const seg = (a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
	const L = 1400;
	const paths = [
		{d: 'M 120,160 C 220,240 200,330 300,400 S 420,520 520,540', w: 10, a: 0, b: 0.3},
		{d: 'M 520,540 C 640,560 700,640 820,660 S 980,640 1080,700', w: 22, a: 0.3, b: 0.6},
		{d: 'M 1080,700 C 1200,760 1300,760 1420,740 S 1640,700 1800,760', w: 44, a: 0.6, b: 0.9},
	];
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{paths.map((pp, k) => {
				const t = seg(pp.a, pp.b);
				return t <= 0 ? null : (
					<g key={k}>
						<path d={pp.d} stroke="#3a8ac8" strokeWidth={pp.w} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - t)} />
						<path d={pp.d} stroke="#9fd8ff" strokeWidth={pp.w * 0.3} fill="none" strokeLinecap="round" strokeDasharray="20 30" strokeDashoffset={-f * 3} opacity={t >= 1 ? 0.8 : 0} />
					</g>
				);
			})}
			{p > 0.9 && (
				<g transform={`translate(1700,660) scale(${Math.min(1, (p - 0.9) * 10)})`}>
					{[-60, 10, 80].map((hx, k) => (
						<g key={k} transform={`translate(${hx},${k === 1 ? -20 : 0})`}>
							<rect x={-28} y={-40} width={56} height={44} fill="#e8d8b8" stroke="#8a6a3a" strokeWidth={4} />
							<path d="M -36,-40 L 0,-72 L 36,-40 Z" fill="#c8643a" />
						</g>
					))}
				</g>
			)}
		</g>
	);
};

// --------------------------------------------------------------------------------------------- the taiga -----
// the birch grove (Amur, August): a far line of trees, birches near and far, grass; dx — parallax
export const BirchGrove: React.FC<{id: string; f?: number; dx?: number; ground?: number; seed?: number; sky?: boolean}> = ({id, f = 0, dx = 0, ground = 860, seed = 1, sky = true}) => {
	const wrap = (x: number, W = 2400) => (((x % W) + W) % W) - 240;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-bs`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7cbbe8" />
					<stop offset="1" stopColor="#d8eef8" />
				</linearGradient>
			</defs>
			{sky && <rect x={-200} y={-100} width={2320} height={ground + 100} fill={`url(#${id}-bs)`} />}
			{/* the far tree line */}
			<path d={`M -200,${ground - 140} ${Array.from({length: 40}, (_, i) => `L ${-200 + i * 60},${ground - 160 - rnd(seed + i) * 80}`).join(' ')} L 2200,${ground} L -200,${ground} Z`} fill="#6a9a5a" />
			{Array.from({length: 10}).map((_, i) => (
				<Spruce key={`s${i}`} x={wrap(i * 240 + 50 - dx * 0.3)} y={ground - 60} h={260 + rnd(seed * 3 + i) * 80} c="#3f6a4a" d="#335a3e" trunk="#4a3a2a" />
			))}
			{Array.from({length: 12}).map((_, i) => (
				<Birch key={`b${i}`} x={wrap(i * 200 + 90 - dx * 0.55)} y={ground - 20} h={420 + rnd(seed * 5 + i) * 120} leaves={i % 2 ? '#8ab84a' : '#a8c85a'} />
			))}
			<rect x={-200} y={ground - 30} width={2320} height={1300 - ground} fill="#7a9a4a" />
			{Array.from({length: 60}).map((_, i) => {
				const gx = wrap(i * 41 - dx);
				const gy = ground - 20 + rnd(seed + i) * 220;
				return (
					<path
						key={i}
						d={`M ${gx},${gy} l -6,-24 M ${gx},${gy} l 4,-28 M ${gx},${gy} l 12,-20`}
						stroke={i % 2 ? '#5a7a32' : '#9aba5a'}
						strokeWidth={4}
						strokeLinecap="round"
						transform={`rotate(${Math.sin(f / 20 + i) * 3} ${gx} ${gy})`}
					/>
				);
			})}
		</g>
	);
};
// a big birch in the foreground (a trunk with marks and a few branches), x, y = its foot, h tall
export const BigBirch: React.FC<{x: number; y: number; h: number; bend?: number; leaves?: string; broken?: number}> = ({x, y, h, bend = 0, leaves = '#9ac04f', broken = 0}) => {
	const w = h * 0.045;
	return (
		<g transform={`translate(${x},${y})`}>
			<g transform={`rotate(${bend * 0.4} 0 ${-h * 0.2})`}>
				<path d={`M ${-w},0 L ${-w * 0.7},${-h} L ${w * 0.7},${-h} L ${w},0 Z`} fill="#f2efe6" />
				<path d={`M 0,0 L 0,${-h} L ${w * 0.7},${-h} L ${w},0 Z`} fill="#d8d2c4" />
				{[0.12, 0.24, 0.33, 0.47, 0.58, 0.7, 0.82].map((t, k) => (
					<path key={k} d={`M ${-w * 0.9 + (k % 2) * w * 0.6},${-h * t} l ${w * 0.8},${-h * 0.006} l -2,${h * 0.012} l ${-w * 0.8},2 Z`} fill="#2a2a2a" />
				))}
				{[
					[0.55, -1, 0.3],
					[0.68, 1, 0.28],
					[0.8, -1, 0.24],
				].map(([t, d, L], k) => (
					<g key={k} transform={`translate(0,${-h * t}) rotate(${d * (50 + bend * 0.8)})`}>
						<line x1={0} y1={0} x2={0} y2={-h * L * (k === 1 ? 1 - broken : 1)} stroke="#e8e2d4" strokeWidth={w * 0.4} strokeLinecap="round" />
						{(k !== 1 || broken < 0.5) && <circle cx={0} cy={-h * L} r={h * 0.12} fill={leaves} />}
					</g>
				))}
				<circle cx={0} cy={-h * 1.02} r={h * 0.16} fill={leaves} />
				<circle cx={-h * 0.1} cy={-h * 0.92} r={h * 0.12} fill="#86ac42" />
			</g>
		</g>
	);
};
