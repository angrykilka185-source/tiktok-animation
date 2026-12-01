// «5 человек, которые пережили невозможное» — rock and ice: Siula Grande and the Andes (the west face with its ice
// flutings), a snow slope and an ice cliff, the crevasse inside (blue walls, a ledge, the light far above), the glacier
// and the moraine on the way to the camp; the slot canyon in Utah (red walls, light from a strip of sky), the boulder,
// the desert with mesas.
import React from 'react';
import {rnd} from '../z1/kit';

// ------------------------------------------------------------------------------------------------ mountains -----
export const MountainSky: React.FC<{id: string; storm?: number; night?: number}> = ({id, storm = 0, night = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-ms`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={night > 0.5 ? '#0a1030' : storm > 0.5 ? '#5a6472' : '#2f6fc8'} />
				<stop offset="1" stopColor={night > 0.5 ? '#2a3a6a' : storm > 0.5 ? '#9aa4b0' : '#bfe0f8'} />
			</linearGradient>
		</defs>
		<rect x={-200} y={-100} width={2320} height={1300} fill={`url(#${id}-ms)`} />
	</g>
);
// a far range of snowy peaks along y (the bottom), c — the rock colour
export const Range: React.FC<{y: number; h?: number; c?: string; snow?: string; seed?: number; dx?: number}> = ({y, h = 260, c = '#8a94a8', snow = '#f4f8fc', seed = 1, dx = 0}) => {
	const pts: [number, number][] = [];
	for (let i = 0; i <= 16; i++) pts.push([-300 + i * 160 - (dx % 160), y - h * (0.35 + rnd(seed + i) * 0.65) * (i % 2 ? 1 : 0.55)]);
	const d = `M -300,${y} ` + pts.map(([x, py]) => `L ${x},${py}`).join(' ') + ` L 2300,${y} Z`;
	return (
		<g>
			<path d={d} fill={c} />
			{pts.map(([x, py], i) => (i % 2 ? <path key={i} d={`M ${x},${py} L ${x + 50},${py + 60} L ${x + 20},${py + 50} L ${x},${py + 70} L ${x - 24},${py + 48} L ${x - 50},${py + 60} Z`} fill={snow} /> : null))}
		</g>
	);
};
// Siula Grande: a steep pyramid of ice with flutings down its west face (x, y = the foot in the middle, h tall)
export const Peak: React.FC<{x: number; y: number; h: number; w?: number}> = ({x, y, h, w = h * 1.3}) => (
	<g transform={`translate(${x},${y})`}>
		<path d={`M ${-w / 2},0 L ${-w * 0.08},${-h * 0.92} L 0,${-h} L ${w * 0.1},${-h * 0.9} L ${w / 2},0 Z`} fill="#e8eef6" />
		<path d={`M 0,${-h} L ${w * 0.1},${-h * 0.9} L ${w / 2},0 L ${w * 0.06},0 Z`} fill="#c8d4e4" />
		{/* the ice flutings */}
		{Array.from({length: 14}).map((_, i) => {
			const t = (i + 0.5) / 14;
			const xb = -w / 2 + w * 0.56 * t;
			return <path key={i} d={`M ${-w * 0.07 + t * w * 0.12},${-h * 0.9 + t * 20} Q ${xb * 0.7},${-h * 0.4} ${xb},0`} stroke="#b8c8dc" strokeWidth={5} fill="none" opacity={0.8} />;
		})}
		{/* rock bands */}
		<path d={`M ${-w * 0.36},${-h * 0.26} L ${-w * 0.2},${-h * 0.34} L ${-w * 0.1},${-h * 0.3} L ${-w * 0.16},${-h * 0.24} Z`} fill="#6a6a78" />
		<path d={`M ${w * 0.2},${-h * 0.36} L ${w * 0.3},${-h * 0.3} L ${w * 0.26},${-h * 0.26} Z`} fill="#6a6a78" />
		{/* a cornice at the top */}
		<path d={`M ${-w * 0.08},${-h * 0.92} Q 0,${-h * 1.02} ${w * 0.1},${-h * 0.9} Q 0,${-h * 0.9} ${-w * 0.08},${-h * 0.92} Z`} fill="#ffffff" />
	</g>
);
// a steep snow slope in the foreground, from (x0, y0) down to (x1, y1), filled below
export const SnowSlope: React.FC<{x0: number; y0: number; x1: number; y1: number; c?: string; d?: string}> = ({x0, y0, x1, y1, c = '#f2f6fa', d = '#d4e0ec'}) => (
	<g>
		<path d={`M ${x0},${y0} Q ${(x0 + x1) / 2},${(y0 + y1) / 2 - 30} ${x1},${y1} L ${x1},1300 L ${x0},1300 Z`} fill={c} />
		<path d={`M ${x0},${y0 + 40} Q ${(x0 + x1) / 2},${(y0 + y1) / 2 + 10} ${x1},${y1 + 40}`} stroke={d} strokeWidth={10} fill="none" opacity={0.7} />
	</g>
);
// blowing snow over the frame (a blizzard: k 0…1)
export const Blizzard: React.FC<{f: number; k: number; n?: number; dir?: number}> = ({f, k, n = 90, dir = 1}) =>
	k <= 0 ? null : (
		<g opacity={k}>
			<rect x={-100} y={-100} width={2120} height={1280} fill="#e8eef4" opacity={0.25 * k} />
			{Array.from({length: n}).map((_, i) => {
				const x = ((((i * 211 + f * 26 * dir) % 2200) + 2200) % 2200) - 140;
				const y = (i * 97 + f * 9 + Math.sin(f / 9 + i) * 20) % 1180;
				return <ellipse key={i} cx={x} cy={y} rx={10 + (i % 3) * 5} ry={3} fill="#ffffff" transform={`rotate(${12 * dir} ${x} ${y})`} />;
			})}
		</g>
	);
// the crevasse from inside: two blue ice walls narrowing up to a slot of sky (light) — depth 0 at the top
export const Crevasse: React.FC<{id: string; f?: number; slot?: number; dy?: number; dark?: number; sun?: number}> = ({id, f = 0, slot = 1, dy = 0, dark = 0, sun = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-cv`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#8fd0f0" />
				<stop offset="0.5" stopColor="#2f78b0" />
				<stop offset="1" stopColor="#0a1c34" />
			</linearGradient>
			<linearGradient id={`${id}-wl`} x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#1f5a8a" />
				<stop offset="1" stopColor="#5fb0e0" />
			</linearGradient>
			<linearGradient id={`${id}-wr`} x1="1" y1="0" x2="0" y2="0">
				<stop offset="0" stopColor="#174a74" />
				<stop offset="1" stopColor="#4a98cc" />
			</linearGradient>
		</defs>
		<rect x={-200} y={-200} width={2320} height={1500} fill={`url(#${id}-cv)`} />
		<g transform={`translate(0,${-dy})`}>
			{/* the slot of sky at the top */}
			<path d={`M ${880 - 60 * slot},-400 L ${1040 + 60 * slot},-400 L ${1010 + 30 * slot},40 L ${910 - 30 * slot},40 Z`} fill="#eaf6ff" />
			{/* the walls with their layers */}
			<path d={`M -200,-400 L ${880 - 60 * slot},-400 L ${910 - 30 * slot},40 L 760,600 L 640,1400 L -200,1400 Z`} fill={`url(#${id}-wl)`} />
			<path d={`M 2120,-400 L ${1040 + 60 * slot},-400 L ${1010 + 30 * slot},40 L 1160,620 L 1300,1400 L 2120,1400 Z`} fill={`url(#${id}-wr)`} />
			{Array.from({length: 12}).map((_, i) => (
				<path key={i} d={`M -200,${-300 + i * 140} Q 400,${-280 + i * 140 + rnd(i) * 40} ${780 - i * 6},${-260 + i * 150}`} stroke="#bfe6ff" strokeWidth={4} fill="none" opacity={0.35} />
			))}
			{Array.from({length: 12}).map((_, i) => (
				<path key={`r${i}`} d={`M 2120,${-280 + i * 140} Q 1500,${-260 + i * 140 + rnd(i + 5) * 40} ${1150 + i * 8},${-240 + i * 150}`} stroke="#bfe6ff" strokeWidth={4} fill="none" opacity={0.3} />
			))}
			{/* icicles on the walls */}
			{Array.from({length: 10}).map((_, i) => {
				const left = i % 2 === 0;
				const yy = 60 + i * 110;
				const xx = left ? 700 - i * 8 : 1210 + i * 8;
				return <path key={`i${i}`} d={`M ${xx - 14},${yy} L ${xx + 14},${yy} L ${xx},${yy + 70 + (i % 3) * 30} Z`} fill="#dff4ff" opacity={0.8} />;
			})}
			{/* a shaft of sunlight (the way out) */}
			{sun > 0 && <path d={`M 1180,${700} L 1400,${640} L 1500,1400 L 1100,1400 Z`} fill="#fff6c8" opacity={0.35 * sun} />}
		</g>
		{dark > 0 && <rect x={-200} y={-200} width={2320} height={1500} fill="#020812" opacity={dark} />}
		{/* falling ice crystals */}
		{Array.from({length: 24}).map((_, i) => {
			const x = 700 + rnd(i) * 520;
			const y = (i * 61 + f * 3) % 1100;
			return <circle key={`c${i}`} cx={x} cy={y} r={2 + (i % 3)} fill="#ffffff" opacity={0.6} />;
		})}
	</g>
);
// the glacier and the moraine (rocks, ice, crevasse lines), the camp far away; dx — the camera
export const Glacier: React.FC<{id: string; f?: number; dx?: number; night?: number; camp?: number}> = ({id, f = 0, dx = 0, night = 0, camp = 0}) => {
	const wrap = (x: number, W = 2600) => (((x % W) + W) % W) - 340;
	return (
		<g>
			<MountainSky id={id} night={night} />
			<Range y={560} h={300} seed={4} dx={dx * 0.2} c={night > 0.5 ? '#3a4466' : '#8a94a8'} snow={night > 0.5 ? '#c8d4ec' : '#f4f8fc'} />
			<rect x={-200} y={540} width={2320} height={800} fill={night > 0.5 ? '#5a6488' : '#d8e2ec'} />
			{Array.from({length: 9}).map((_, i) => (
				<path key={i} d={`M ${wrap(i * 300 - dx * 0.6)},${600 + i * 30} q 80,10 160,-6`} stroke={night > 0.5 ? '#3a4466' : '#9aaabc'} strokeWidth={5} fill="none" />
			))}
			{/* the moraine: rocks scattered */}
			{Array.from({length: 46}).map((_, i) => {
				const y = 600 + rnd(i * 3) * 520;
				const k = (y - 560) / 520;
				const x = wrap(rnd(i) * 2600 - dx * (0.4 + k * 0.8));
				const r = (10 + rnd(i + 7) * 26) * (0.5 + k * 1.6);
				return (
					<path key={`r${i}`} d={`M ${x - r},${y} Q ${x - r * 0.8},${y - r * 0.9} ${x},${y - r} Q ${x + r * 0.9},${y - r * 0.8} ${x + r},${y} Z`} fill={i % 3 ? '#7a7466' : '#5f5a50'} opacity={night > 0.5 ? 0.7 : 1} />
				);
			})}
			{camp > 0 && (
				<g transform={`translate(${wrap(1500 - dx * 0.5)},${590})`} opacity={camp}>
					<path d="M -30,0 C -26,-34 26,-34 30,0 Z" fill={night > 0.5 ? '#ffd27a' : '#e07a2a'} />
					{night > 0.5 && <ellipse cx={0} cy={-14} rx={60} ry={34} fill="#ffd27a" opacity={0.25} />}
				</g>
			)}
			{night > 0.5 && Array.from({length: 50}).map((_, i) => <circle key={`s${i}`} cx={rnd(i) * 1920} cy={rnd(i + 50) * 420} r={1.5 + rnd(i + 3) * 2} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i))} />)}
		</g>
	);
};

// -------------------------------------------------------------------------------------------------- canyon -----
const RED1 = '#c8643a';
const RED2 = '#a84e2e';
const RED3 = '#e08a52';
// the slot canyon: two wavy red walls with a strip of sky high above; gap — how wide the slot is; dy — the camera
export const SlotCanyon: React.FC<{id: string; f?: number; gap?: number; dy?: number; light?: number; night?: number}> = ({id, f = 0, gap = 420, dy = 0, light = 1, night = 0}) => {
	const cx = 960;
	const wall = (side: -1 | 1) => {
		let d = `M ${side < 0 ? -200 : 2120},-400`;
		for (let y = -400; y <= 1400; y += 60) {
			const x = cx + side * (gap / 2 + Math.sin((y + side * 90) / 140) * 70 + Math.sin(y / 53) * 18 + (y > 600 ? (y - 600) * -0.08 : 0));
			d += ` L ${x},${y - dy}`;
		}
		d += ` L ${side < 0 ? -200 : 2120},1400 Z`;
		return d;
	};
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-cs`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={night > 0.5 ? '#0a1030' : '#9fd0f2'} />
					<stop offset="0.35" stopColor={night > 0.5 ? '#1a1a3a' : '#f0b070'} />
					<stop offset="1" stopColor={night > 0.5 ? '#2a1a1a' : '#8a3a1e'} />
				</linearGradient>
			</defs>
			<rect x={-200} y={-200} width={2320} height={1500} fill={`url(#${id}-cs)`} />
			<path d={wall(-1)} fill={night > 0.5 ? '#5a2a1e' : RED1} />
			<path d={wall(1)} fill={night > 0.5 ? '#4a2418' : RED2} />
			{/* the wavy layers on the walls */}
			{Array.from({length: 18}).map((_, i) => {
				const y = -300 + i * 90 - dy;
				return (
					<g key={i} opacity={0.35}>
						<path d={`M -200,${y} Q 300,${y + 30} ${cx - gap / 2 - 40},${y + 10}`} stroke={RED3} strokeWidth={8} fill="none" />
						<path d={`M 2120,${y + 20} Q 1600,${y + 50} ${cx + gap / 2 + 40},${y + 24}`} stroke="#7a3a22" strokeWidth={8} fill="none" />
					</g>
				);
			})}
			{/* the light coming down the slot */}
			{light > 0 && night < 0.5 && <path d={`M ${cx - 60},-200 L ${cx + 60},-200 L ${cx + 200},1300 L ${cx - 140},1300 Z`} fill="#fff2c8" opacity={0.18 * light * (0.85 + 0.15 * Math.sin(f / 30))} />}
			{night > 0 && <rect x={-200} y={-200} width={2320} height={1500} fill="#050818" opacity={night * 0.45} />}
		</g>
	);
};
// a rounded boulder (the chockstone), r — its size; ~360 kg in the story
export const Boulder: React.FC<{x: number; y: number; r: number; rot?: number}> = ({x, y, r, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		<path
			d={`M ${-r},${r * 0.1} C ${-r * 1.05},${-r * 0.7} ${-r * 0.3},${-r * 1.02} ${r * 0.2},${-r * 0.95} C ${r * 0.9},${-r * 0.85} ${r * 1.06},${-r * 0.2} ${r * 0.94},${r * 0.3} C ${r * 0.8},${r * 0.9} ${-r * 0.5},${r * 0.95} ${-r},${r * 0.1} Z`}
			fill="#9a5a36"
		/>
		<path
			d={`M ${r * 0.2},${-r * 0.95} C ${r * 0.9},${-r * 0.85} ${r * 1.06},${-r * 0.2} ${r * 0.94},${r * 0.3} C ${r * 0.8},${r * 0.9} ${r * 0.1},${r * 0.94} ${-r * 0.2},${r * 0.8} C ${r * 0.4},${r * 0.4} ${r * 0.5},${-r * 0.3} ${r * 0.2},${-r * 0.95} Z`}
			fill="#7a4228"
		/>
		<path d={`M ${-r * 0.6},${-r * 0.5} q ${r * 0.3},${-r * 0.2} ${r * 0.6},${-r * 0.1}`} stroke="#c8845a" strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />
		{[
			[-0.3, 0.2],
			[0.4, -0.3],
			[0.1, 0.5],
		].map(([px, py], k) => (
			<circle key={k} cx={r * px} cy={r * py} r={r * 0.05} fill="#6a3a22" />
		))}
	</g>
);
// the desert with mesas (Utah): sky, far red mesas, the plain; dx — parallax
export const Desert: React.FC<{id: string; dx?: number; hz?: number; f?: number}> = ({id, dx = 0, hz = 620, f = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}-ds`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#4f9ae0" />
				<stop offset="1" stopColor="#f6dcb0" />
			</linearGradient>
		</defs>
		<rect x={-200} y={-200} width={2320} height={hz + 200} fill={`url(#${id}-ds)`} />
		{[
			[200, 220, 300],
			[760, 160, 420],
			[1400, 250, 360],
			[1900, 190, 300],
		].map(([x, h, w], k) => {
			const xx = ((((x - dx * 0.2) % 2400) + 2400) % 2400) - 240;
			return (
				<g key={k}>
					<path d={`M ${xx - w / 2},${hz} L ${xx - w / 2 + 40},${hz - h} L ${xx + w / 2 - 40},${hz - h} L ${xx + w / 2},${hz} Z`} fill="#c8744a" />
					<path d={`M ${xx},${hz - h} L ${xx + w / 2 - 40},${hz - h} L ${xx + w / 2},${hz} L ${xx + 20},${hz} Z`} fill="#a85a36" />
					<rect x={xx - w / 2 + 40} y={hz - h} width={w - 80} height={14} fill="#e09a6a" />
				</g>
			);
		})}
		<rect x={-200} y={hz} width={2320} height={1300 - hz} fill="#e0a868" />
		{Array.from({length: 30}).map((_, i) => {
			const x = ((((rnd(i) * 2400 - dx) % 2400) + 2400) % 2400) - 240;
			const y = hz + 20 + rnd(i + 9) * 400;
			return <ellipse key={i} cx={x} cy={y} rx={20 + rnd(i + 3) * 30} ry={8} fill={i % 3 ? '#c8905a' : '#8a9a5a'} opacity={0.8} />;
		})}
		<path d={`M -200,${hz + 60} Q 700,${hz + 40} 960,${hz + 120} T 2120,${hz + 200}`} stroke="#f0c890" strokeWidth={30} fill="none" opacity={0.6} />
		{f < 0 && null}
	</g>
);
// a tall cliff face seen from the front (rock with ledges), x0…x1, the top at y0
export const CliffFace: React.FC<{x0: number; x1: number; y0: number; dy?: number}> = ({x0, x1, y0, dy = 0}) => (
	<g transform={`translate(0,${-dy})`}>
		<path d={`M ${x0},${y0} L ${x1},${y0 - 20} L ${x1 + 40},1600 L ${x0 - 40},1600 Z`} fill={RED1} />
		{Array.from({length: 14}).map((_, i) => (
			<path key={i} d={`M ${x0 + 10},${y0 + 60 + i * 110} Q ${(x0 + x1) / 2},${y0 + 40 + i * 110 + rnd(i) * 40} ${x1 - 10},${y0 + 50 + i * 110}`} stroke={i % 2 ? RED2 : RED3} strokeWidth={10} fill="none" opacity={0.6} />
		))}
	</g>
);
