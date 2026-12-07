// «Пожар» — Гога's flat in cross-section (a doll's house cut open): the living room on the left (the wardrobe, the
// sofa, the oil heater right at the curtain, the window, the power strip on the floor with three plugs, the phone
// charging, the fir tree with its garland), the hallway in the middle (the front door on its back wall, the smoke
// detector on the ceiling), the bedroom on the right (the window, the bed with Гога in it, the door wide open).
// The fire grows from the fire time t (seconds): the spark, the curtain, the smoke along the ceiling, the smoke that
// spills over the lintels into the hallway and the bedroom and comes down, the sofa, the flashover at 3:40.
// Гога asleep (his head on the pillow, the blanket breathing) and Гога crawling on all fours (side view) are here too.
import React from 'react';
import {interpolate} from 'remotion';
import {clamp} from '../anim';
import {BONE, BONE_D, BONE_SH} from '../components/Choby';
import {GOGA} from '../components/Goga';
import {Battery, Detector, Embers, FireDefs, FirTree, Flame, FlameRow, Heater, PhoneFlat, Plume, PowerStrip, SmokeLayer, Spark, Wisps} from './kit';
import {mix, rnd, You} from './kit';
import type {YouFace} from '../z2/kit';

export const CEIL = 230; // the ceiling (inside)
export const FLOOR = 830; // the floor (inside)
export const SLAB = 36;
export const LINTEL = 380; // the top of both doorways
export const LR = {x0: 60, x1: 960}; // the living room
export const WA = {x0: 960, x1: 996}; // the wall living room | hallway
export const HW = {x0: 996, x1: 1170}; // the hallway
export const WB = {x0: 1170, x1: 1206}; // the wall hallway | bedroom
export const BR = {x0: 1206, x1: 1860}; // the bedroom
export const DET = {x: 1083, y: CEIL}; // the smoke detector
export const STRIP = {x: 492, y: FLOOR - 2}; // the power strip
export const CURT_L = {x0: 486, x1: 552}; // the curtain next to the heater
export const CURT_R = {x0: 704, x1: 770};
export const WIN_L = {x0: 552, x1: 704, y0: 340, y1: 640};
export const WIN_B = {x0: 1300, x1: 1480, y0: 330, y1: 600};
export const TREE = {x: 850, h: 330, wk: 0.3};
export const SOFA = {x0: 192, x1: 398};
export const WARD = {x0: 72, x1: 182, top: 352};
export const BED = {x0: 1450, x1: 1852, top: 700}; // the mattress top
export const PILLOW = {x: 1738, y: 668}; // where Гога's head lies
export const FDOOR = {x0: 1022, x1: 1146, top: 404}; // the front door on the hallway's back wall
const CUT = '#8c919c';
const CUT_D = '#4a4e58';
const INKC = '#16161c';

// ------------------------------------------------------------------------------------- the fire timeline -----
const I = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, clamp);
export const FLASH = 220; // the flashover (3:40)
// how far down the smoke has come (px below the ceiling) in each room, and how far along the ceiling it has spread
export const smokeLR = (t: number) => I(t, [8, 20, 35, 60, 120, 180, 212, 226], [0, 30, 90, 190, 300, 400, 455, 480]);
export const spreadLR = (t: number) => I(t, [8, 30], [0, 1]);
export const smokeHW = (t: number, door = 1) => I(t, [48, 60, 90, 120, 180, 220, 300], [0, 60, 160, 240, 360, 430, 540]) * (door > 0 ? 1 : 0);
export const spreadHW = (t: number) => I(t, [48, 60], [0, 1]);
export const smokeBR = (t: number, door = 1) => (door > 0 ? I(t, [62, 80, 100, 120, 180, 220, 300, 360, 600], [0, 40, 90, 140, 260, 330, 470, 500, 560]) : 0);
export const spreadBR = (t: number) => I(t, [62, 96], [0, 1]);
// the size of the fire 0…1.4 (how much the living room glows)
export const fireSize = (t: number) => (t < 0 ? 0 : I(t, [0, 5, 30, 60, 120, 200, FLASH, FLASH + 8], [0.1, 0.16, 0.55, 0.65, 0.75, 0.85, 1.3, 1.45]));

// ------------------------------------------------------------------------------------------------ pieces -----
// a cross-section cut (walls, slabs): grey with hatching
const Cut: React.FC<{x: number; y: number; w: number; h: number; id: string}> = ({x, y, w, h, id}) => (
	<g>
		<defs>
			<pattern id={id} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<rect width={18} height={18} fill={CUT} />
				<line x1={0} y1={0} x2={0} y2={18} stroke="#7a7f8b" strokeWidth={4} />
			</pattern>
		</defs>
		<rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} stroke={CUT_D} strokeWidth={4} />
	</g>
);
// the night sky in a window, with snow
const WindowNight: React.FC<{id: string; x0: number; x1: number; y0: number; y1: number; f: number; seed?: number; glow?: number}> = ({id: uid, x0, x1, y0, y1, f, seed = 0, glow = 0}) => {
	const id = `wn-${uid}`;
	const w = x1 - x0;
	const h = y1 - y0;
	return (
		<g>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0d1a3c" />
					<stop offset="1" stopColor="#2a3d6e" />
				</linearGradient>
				<clipPath id={`${id}c`}>
					<rect x={x0} y={y0} width={w} height={h} />
				</clipPath>
			</defs>
			<rect x={x0} y={y0} width={w} height={h} fill={`url(#${id})`} />
			<g clipPath={`url(#${id}c)`}>
				{/* the house across the street with lit windows */}
				<rect x={x0 + w * 0.08} y={y0 + h * 0.45} width={w * 0.55} height={h} fill="#1a2240" />
				{Array.from({length: 6}).map((_, i) => (
					<rect key={i} x={x0 + w * 0.13 + (i % 3) * w * 0.16} y={y0 + h * 0.55 + Math.floor(i / 3) * h * 0.18} width={w * 0.08} height={h * 0.09} fill={rnd(i + seed) > 0.45 ? '#ffd98a' : '#2a3352'} />
				))}
				{Array.from({length: 14}).map((_, i) => {
					const sx = x0 + ((i * 53 + Math.sin(f / 30 + i) * 10 + seed * 17) % w);
					const sy = y0 + ((i * 37 + f * (0.6 + (i % 3) * 0.25)) % h);
					return <circle key={i} cx={sx} cy={sy} r={2 + (i % 3)} fill="#fff" opacity={0.85} />;
				})}
				{glow > 0 && <rect x={x0} y={y0} width={w} height={h} fill="#ff7a2a" opacity={0.35 * glow} />}
			</g>
			{/* the frame and the sill */}
			<rect x={x0} y={y0} width={w} height={h} fill="none" stroke="#f4f2ee" strokeWidth={10} />
			<line x1={(x0 + x1) / 2} y1={y0} x2={(x0 + x1) / 2} y2={y1} stroke="#f4f2ee" strokeWidth={8} />
			<line x1={x0} y1={y0 + h * 0.32} x2={x1} y2={y0 + h * 0.32} stroke="#f4f2ee" strokeWidth={6} />
			<rect x={x0 - 14} y={y1} width={w + 28} height={14} rx={3} fill="#e6e2da" stroke="#b9b3a6" strokeWidth={2} />
		</g>
	);
};
// a curtain hanging from the rod (y0) to y1; folds; burnt from below up to `front` (the fabric left above it)
const Curtain: React.FC<{x0: number; x1: number; y0: number; y1: number; front?: number; color?: string; dark?: string}> = ({x0, x1, y0, y1, front, color = '#d9604a', dark = '#b8452f'}) => {
	const bottom = front ?? y1;
	if (bottom <= y0 + 4) return null;
	const w = x1 - x0;
	const folds = 4;
	const burnt = front !== undefined && front < y1;
	// a ragged charred edge where it burns
	let edge = `L ${x1},${bottom}`;
	if (burnt) {
		edge = '';
		for (let i = folds * 2; i >= 0; i--) {
			const xx = x0 + (i / (folds * 2)) * w;
			edge += ` L ${xx},${bottom + (i % 2 ? -10 : 6) + rnd(i) * 8}`;
		}
	} else edge = `L ${x1},${bottom} Q ${(x0 + x1) / 2},${bottom + 8} ${x0},${bottom}`;
	return (
		<g>
			<path d={`M ${x0},${y0} L ${x1},${y0} ${edge} Z`} fill={color} />
			{Array.from({length: folds}).map((_, i) => (
				<rect key={i} x={x0 + (i + 0.55) * (w / folds) - 4} y={y0} width={8} height={Math.max(0, bottom - y0 - 4)} rx={4} fill={dark} opacity={0.75} />
			))}
			{burnt && <path d={`M ${x0},${bottom - 4} ${edge.replace(/L/g, 'L')}`} stroke="#2a1a14" strokeWidth={8} fill="none" strokeLinejoin="round" />}
		</g>
	);
};
const Sofa: React.FC<{x0: number; x1: number; y: number; burn?: number}> = ({x0, x1, y, burn = 0}) => {
	const c = mix('#4a78c8', '#2a2222', burn);
	const d = mix('#3a62a8', '#1a1616', burn);
	return (
		<g>
			<ellipse cx={(x0 + x1) / 2} cy={y + 2} rx={(x1 - x0) * 0.55} ry={8} fill="#000" opacity={0.22} />
			<rect x={x0 + 10} y={y - 200} width={x1 - x0 - 20} height={120} rx={26} fill={d} stroke="#22385e" strokeWidth={4} />
			<rect x={x0} y={y - 110} width={x1 - x0} height={90} rx={22} fill={c} stroke="#22385e" strokeWidth={4} />
			<rect x={x0 - 8} y={y - 150} width={40} height={130} rx={18} fill={d} stroke="#22385e" strokeWidth={4} />
			<rect x={x1 - 32} y={y - 150} width={40} height={130} rx={18} fill={d} stroke="#22385e" strokeWidth={4} />
			<rect x={x0 + 30} y={y - 160} width={60} height={50} rx={14} fill="#f2c14a" stroke="#b8862a" strokeWidth={3} transform={`rotate(-8 ${x0 + 60} ${y - 135})`} />
			{[x0 + 14, x1 - 24].map((lx) => (
				<rect key={lx} x={lx} y={y - 22} width={10} height={22} fill="#3a2a1e" />
			))}
		</g>
	);
};
const Wardrobe: React.FC<{x0: number; x1: number; top: number; y: number; burn?: number}> = ({x0, x1, top, y, burn = 0}) => {
	const c = mix('#b5824e', '#2a2018', burn);
	const d = mix('#8f6236', '#1a140f', burn);
	return (
		<g>
			<rect x={x0} y={top} width={x1 - x0} height={y - top} rx={6} fill={c} stroke="#6a4626" strokeWidth={4} />
			<line x1={(x0 + x1) / 2} y1={top + 12} x2={(x0 + x1) / 2} y2={y - 26} stroke={d} strokeWidth={4} />
			{[-1, 1].map((sd) => (
				<circle key={sd} cx={(x0 + x1) / 2 + sd * 12} cy={(top + y) / 2} r={5} fill="#e8c27a" />
			))}
			<rect x={x0 + 6} y={y - 24} width={x1 - x0 - 12} height={16} fill={d} />
		</g>
	);
};
// a hanging lamp (on 0…1)
const Lamp: React.FC<{x: number; on: number}> = ({x, on}) => (
	<g>
		<line x1={x} y1={CEIL} x2={x} y2={CEIL + 70} stroke="#3a3a42" strokeWidth={3} />
		<path d={`M ${x - 46},${CEIL + 112} L ${x - 24},${CEIL + 70} L ${x + 24},${CEIL + 70} L ${x + 46},${CEIL + 112} Z`} fill="#f4e2b8" stroke="#b9a27a" strokeWidth={3} />
		{on > 0 && <ellipse cx={x} cy={CEIL + 118} rx={16} ry={8} fill="#fff6d0" opacity={on} />}
	</g>
);
// a stepladder (x = centre) standing on the hallway floor, its top step LADDER_TOP above the floor
export const LADDER_TOP = 250;
export const Ladder: React.FC<{x: number}> = ({x}) => (
	<g>
		<path d={`M ${x - 70},${FLOOR} L ${x - 34},${FLOOR - LADDER_TOP} M ${x + 70},${FLOOR} L ${x + 34},${FLOOR - LADDER_TOP}`} stroke="#9aa3ad" strokeWidth={12} strokeLinecap="round" />
		{[0.25, 0.5, 0.75].map((k) => (
			<line key={k} x1={x - 70 + 36 * k} y1={FLOOR - LADDER_TOP * k} x2={x + 70 - 36 * k} y2={FLOOR - LADDER_TOP * k} stroke="#c9d0d8" strokeWidth={10} strokeLinecap="round" />
		))}
		<rect x={x - 46} y={FLOOR - LADDER_TOP - 10} width={92} height={16} rx={5} fill="#c9d0d8" stroke="#7a838d" strokeWidth={3} />
	</g>
);
// the front door on the hallway's back wall; open 0…1 (the leaf turns in, the bright landing shows)
export const FrontDoor: React.FC<{open?: number; light?: number}> = ({open = 0, light = 1}) => {
	const {x0, x1, top} = FDOOR;
	const w = x1 - x0;
	const lw = w * (1 - open * 0.82);
	return (
		<g>
			<rect x={x0 - 8} y={top - 8} width={w + 16} height={FLOOR - top + 8} fill="#7a5434" />
			{open > 0 && <rect x={x0} y={top} width={w} height={FLOOR - top} fill={mix('#3a3a3a', '#f6efd8', light)} />}
			{open > 0 && <path d={`M ${x0 + lw},${FLOOR} L ${x0 + w * 0.2},${FLOOR} L ${x0 + w * 0.2},${top + 40} Z`} fill="#fff6d8" opacity={0.25 * light} />}
			<path d={`M ${x0},${top} L ${x0 + lw},${top + open * 18} L ${x0 + lw},${FLOOR - open * 10} L ${x0},${FLOOR} Z`} fill="#a8743f" stroke="#6a4626" strokeWidth={4} />
			{open < 0.6 && (
				<g>
					<rect x={x0 + lw * 0.14} y={top + 40} width={lw * 0.72} height={150} rx={6} fill="none" stroke="#8a5e30" strokeWidth={4} />
					<rect x={x0 + lw * 0.14} y={top + 220} width={lw * 0.72} height={170} rx={6} fill="none" stroke="#8a5e30" strokeWidth={4} />
					<circle cx={x0 + lw * 0.84} cy={top + 230} r={8} fill="#e8c27a" stroke="#8a6a2a" strokeWidth={2} />
					<circle cx={x0 + lw * 0.5} cy={top + 22} r={5} fill="#2a2a2a" />
				</g>
			)}
		</g>
	);
};
// the bedroom door: open 1 — the leaf stands open into the bedroom; 0 — it fills the doorway
export const BedDoor: React.FC<{open?: number}> = ({open = 1}) => {
	if (open <= 0.02)
		return (
			<g>
				<rect x={WB.x0} y={LINTEL} width={WB.x1 - WB.x0} height={FLOOR - LINTEL} fill="#a8743f" stroke="#6a4626" strokeWidth={4} />
				<circle cx={WB.x0 + 10} cy={LINTEL + 240} r={7} fill="#e8c27a" />
			</g>
		);
	const k = open;
	const w = 150 * k;
	return <path d={`M ${WB.x1},${LINTEL + 4} L ${WB.x1 + w},${LINTEL + 30 * k} L ${WB.x1 + w},${FLOOR - 16 * k} L ${WB.x1},${FLOOR} Z`} fill="#a8743f" stroke="#6a4626" strokeWidth={4} />;
};

// --------------------------------------------------------------------------------------- Гога asleep -----
// his head on the pillow (upright, the face to us), the blanket over him; the bed is drawn with him
export type Sleep = {eyes?: string; mouth?: string; brows?: string; look?: [number, number]; cough?: number; hurt?: number; pale?: number; breath?: number; jaw?: number};
export const Bed: React.FC<{f: number; id: string; goga?: Sleep | null; burn?: number}> = ({f, id, goga, burn = 0}) => {
	const {x0, x1, top} = BED;
	const s = 0.48;
	const hx = PILLOW.x - 6;
	const cough = goga?.cough ?? 0;
	const shake = cough > 0 ? Math.sin(f * 1.9) * 5 * cough : 0;
	const hy = PILLOW.y - 40 + shake * 0.5 - cough * 10;
	const br = goga?.breath ?? 1;
	const rise = Math.sin(f / (goga?.pale ? 26 : 16)) * 4 * br;
	const face: YouFace = {eyes: goga?.eyes ?? 'closed', mouth: goga?.mouth ?? 'flat', brows: goga?.brows ?? 'neutral', look: goga?.look};
	return (
		<g>
			{/* the headboard and the footboard */}
			<rect x={x1 - 24} y={top - 170} width={26} height={FLOOR - top + 170} rx={8} fill="#c9925a" stroke="#8a5e30" strokeWidth={4} />
			<rect x={x0 - 4} y={top - 70} width={24} height={FLOOR - top + 70} rx={8} fill="#c9925a" stroke="#8a5e30" strokeWidth={4} />
			{/* the mattress, the pillow */}
			<rect x={x0 + 10} y={top} width={x1 - x0 - 30} height={44} rx={14} fill="#f4f1ea" stroke="#c9c2b2" strokeWidth={3} />
			<rect x={PILLOW.x - 70} y={PILLOW.y - 22} width={128} height={56} rx={26} fill="#ffffff" stroke="#c9c2b2" strokeWidth={3} />
			{goga && (
				<g>
					<defs>
						<clipPath id={`${id}-head`}>
							<rect x={hx - 200 * s} y={hy - 220 * s} width={480 * s} height={378 * s} />
						</clipPath>
					</defs>
					<g clipPath={`url(#${id}-head)`}>
						<You x={hx} y={hy + 560 * s} s={s} f={f} bust face={face} jaw={goga.jaw} tilt={-8 + shake} />
					</g>
					{(goga.pale ?? 0) > 0 && <circle cx={hx} cy={hy} r={150 * s} fill="#9fb4c8" opacity={0.28 * (goga.pale ?? 0)} />}
					{(goga.hurt ?? 0) > 0 &&
						[0, 1].map((k) => {
							const t = ((f + k * 15) % 30) / 30;
							return <circle key={k} cx={hx} cy={hy - 10} r={(150 + t * 70) * s} fill="none" stroke="#ff3b2a" strokeWidth={6 * (1 - t)} opacity={(goga.hurt ?? 0) * (1 - t)} />;
						})}
				</g>
			)}
			{/* the blanket over his body (it rises as he breathes), or thrown back */}
			{goga ? (
				<path
					d={`M ${x0 + 14},${top + 30} L ${x0 + 14},${top - 34} C ${x0 + 90},${top - 70 - rise * 0.5} ${hx - 200},${top - 96 - rise} ${hx - 92},${top - 70} C ${hx - 60},${top - 64} ${hx - 40},${top - 30} ${hx - 30},${top + 10} L ${hx - 30},${top + 30} Z`}
					fill={mix('#e86a4a', '#3a2a26', burn)}
					stroke="#a8432c"
					strokeWidth={4}
					strokeLinejoin="round"
				/>
			) : (
				<path d={`M ${x0 + 14},${top + 30} L ${x0 + 14},${top - 20} C ${x0 + 60},${top - 34} ${x0 + 140},${top - 30} ${x0 + 170},${top - 10} L ${x0 + 180},${top + 30} Z`} fill="#e86a4a" stroke="#a8432c" strokeWidth={4} />
			)}
			{goga && <path d={`M ${x0 + 60},${top - 40} C ${x0 + 140},${top - 60} ${hx - 220},${top - 76} ${hx - 120},${top - 64}`} stroke="#f7a07c" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />}
			{/* the frame in front */}
			<rect x={x0} y={top + 34} width={x1 - x0} height={40} rx={10} fill="#d9a066" stroke="#8a5e30" strokeWidth={4} />
			{[x0 + 14, x1 - 30].map((lx) => (
				<rect key={lx} x={lx} y={top + 70} width={18} height={FLOOR - top - 70} fill="#a8743f" />
			))}
		</g>
	);
};

// --------------------------------------------------------------------------------------- Гога crawling -----
// on all fours, seen from the side (dir 1 — to the right): his own head (the face to us, looking where he goes), the
// vest over his back, the blue shorts, bony arms and legs stepping in a crawl; ph — the crawl phase (radians)
const BoneLine: React.FC<{a: [number, number]; b: [number, number]; w?: number; far?: boolean}> = ({a, b, w = 20, far = false}) => (
	<g>
		<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BONE_D} strokeWidth={w + 8} strokeLinecap="round" />
		<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={far ? BONE_SH : BONE} strokeWidth={w} strokeLinecap="round" />
		{[a, b].map(([cx, cy], k) => (
			<circle key={k} cx={cx} cy={cy} r={w * 0.78} fill={far ? BONE_SH : BONE} stroke={BONE_D} strokeWidth={4} />
		))}
	</g>
);
// two-bone reach from a to the target t (lengths l1, l2); bend 1/-1 — which way the joint points
const ik = (a: [number, number], t: [number, number], l1: number, l2: number, bend: number): [number, number] => {
	const dx = t[0] - a[0];
	const dy = t[1] - a[1];
	const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
	const ang = Math.atan2(dy, dx);
	const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
	const off = Math.acos(Math.max(-1, Math.min(1, c))) * bend;
	return [a[0] + Math.cos(ang + off) * l1, a[1] + Math.sin(ang + off) * l1];
};
export const GogaCrawl: React.FC<{x: number; y: number; s?: number; ph?: number; dir?: 1 | -1; f: number; face?: YouFace; id: string; cough?: number; low?: number}> = ({
	x,
	y,
	s = 0.5,
	ph = 0,
	dir = 1,
	f,
	face,
	id,
	cough = 0,
	low = 0,
}) => {
	const bob = -Math.abs(Math.sin(ph)) * 6;
	const dip = low * 30; // the head and shoulders kept lower
	const S: [number, number] = [40, -170 + bob + dip];
	const H: [number, number] = [-190, -102 + bob];
	const limb = (phi: number) => {
		const u = ph + phi;
		return {p: Math.sin(u), lift: Math.max(0, Math.cos(u))};
	};
	const arm = (phi: number, far: boolean) => {
		const {p, lift} = limb(phi);
		const hand: [number, number] = [S[0] + 22 + 52 * p + (far ? 12 : 0), -14 - lift * 26];
		const sh: [number, number] = [S[0] + (far ? 10 : 0), S[1] + (far ? -6 : 0)];
		const el = ik(sh, hand, 78, 92, -1);
		return (
			<g key={`a${phi}`}>
				<BoneLine a={sh} b={el} far={far} />
				<BoneLine a={el} b={hand} far={far} />
				<ellipse cx={hand[0] + 8} cy={hand[1] + 4} rx={22} ry={13} fill={far ? BONE_SH : BONE} stroke={BONE_D} strokeWidth={4} />
			</g>
		);
	};
	const leg = (phi: number, far: boolean) => {
		const {p, lift} = limb(phi);
		const knee: [number, number] = [H[0] + 34 + 46 * p + (far ? 10 : 0), -16 - lift * 20];
		const foot: [number, number] = [knee[0] - 96, -20 - lift * 10];
		const hip: [number, number] = [H[0] + (far ? 10 : 0), H[1] + (far ? -6 : 0)];
		return (
			<g key={`l${phi}`}>
				<BoneLine a={hip} b={knee} w={22} far={far} />
				<BoneLine a={knee} b={foot} w={22} far={far} />
				{/* the trainer lies on its top, the sole up and back */}
				<g transform={`translate(${foot[0]},${foot[1]}) rotate(${-8 + lift * 20})`}>
					<path d="M -46,-6 C -50,-24 -30,-30 -10,-28 L 22,-24 C 30,-22 32,-10 26,-2 L -40,6 Z" fill={far ? GOGA.shoeD : GOGA.shoe} stroke="#b4bac6" strokeWidth={4} />
					<path d="M -48,-10 C -50,-26 -34,-32 -12,-30" stroke={GOGA.sole} strokeWidth={8} fill="none" strokeLinecap="round" />
					<path d="M -30,-12 L 14,-12" stroke={GOGA.stripe} strokeWidth={6} strokeLinecap="round" />
				</g>
			</g>
		);
	};
	// the torso along hip → shoulder
	const ang = (Math.atan2(S[1] - H[1], S[0] - H[0]) * 180) / Math.PI;
	const len = Math.hypot(S[0] - H[0], S[1] - H[1]);
	const hs = 0.84;
	const headC: [number, number] = [S[0] + 112, S[1] - 128 + dip * 0.4 + (cough ? Math.sin(f * 1.8) * 6 * cough : 0)];
	// the head on screen (unmirrored): from the body's local point to the screen
	const hxS = x + dir * headC[0] * s;
	const hyS = y + headC[1] * s;
	const hsS = s * hs;
	return (
		<g>
			<ellipse cx={x + dir * -60 * s} cy={y + 4} rx={260 * s} ry={14 * s} fill="#000" opacity={0.22} />
			<g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
				{/* the far limbs, behind */}
				{arm(Math.PI, true)}
				{leg(0, true)}
				{/* the shorts and the vest */}
				<g transform={`translate(${H[0]},${H[1]}) rotate(${ang})`}>
					<path d={`M -40,-58 C -80,-56 -84,52 -36,58 L 70,54 L 74,-54 Z`} fill={GOGA.shorts} stroke={GOGA.shortsLine} strokeWidth={5} />
					{/* the ribs peeking under the open vest */}
					{[0, 1, 2].map((k) => (
						<path key={k} d={`M ${len - 70 - k * 34},20 q -6,26 -22,34`} stroke={BONE_D} strokeWidth={16} fill="none" strokeLinecap="round" />
					))}
					{[0, 1, 2].map((k) => (
						<path key={`b${k}`} d={`M ${len - 70 - k * 34},20 q -6,26 -22,34`} stroke={BONE} strokeWidth={9} fill="none" strokeLinecap="round" />
					))}
					<path d={`M 40,-62 C 120,-74 ${len - 30},-80 ${len + 34},-50 C ${len + 50},-20 ${len + 30},18 ${len - 10},22 L 50,30 C 40,6 36,-30 40,-62 Z`} fill={GOGA.vest} stroke={GOGA.vestLine} strokeWidth={5} strokeLinejoin="round" />
					<path d={`M 60,24 L ${len - 10},18`} stroke={GOGA.vestEdge} strokeWidth={8} strokeLinecap="round" />
					<path d={`M 70,-50 C 140,-60 ${len - 40},-64 ${len + 10},-44`} stroke="#ffc06a" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
				</g>
				{/* the near limbs */}
				{leg(Math.PI, false)}
				{arm(0, false)}
			</g>
			{/* his head (drawn unmirrored: the face to us, looking ahead) */}
			<defs>
				<clipPath id={`${id}-ch`}>
					<rect x={hxS - 200 * hsS} y={hyS - 240 * hsS} width={480 * hsS} height={410 * hsS} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}-ch)`}>
				<You x={hxS} y={hyS + 560 * hsS} s={hsS} f={f} bust face={{look: [dir * 0.85, 0.35], ...face}} tilt={dir * 6 + Math.sin(ph) * 3} />
			</g>
		</g>
	);
};

// ------------------------------------------------------------------------------------------- the flat -----
export type FlatProps = {
	f: number;
	id: string;
	t?: number; // the fire time (s); undefined — no fire
	night?: number; // 0 — the evening, lamps on … 1 — the night
	garland?: boolean;
	det?: 'on' | 'chirp' | 'off' | 'gone' | 'scream';
	detLed?: 'off' | 'green' | 'red' | 'blink';
	battery?: boolean; // the battery lying on the hallway floor
	bedDoor?: number;
	frontDoor?: number;
	heaterOn?: boolean;
	goga?: Sleep | null; // Гога in bed (null — the bed empty)
	stripHeat?: number;
	lr?: React.ReactNode; // in the living room (before the night falls on it)
	hw?: React.ReactNode;
	br?: React.ReactNode;
	over?: React.ReactNode; // over everything inside (lit)
	smoke?: boolean;
	chirp?: number;
	phone?: boolean;
	balls?: number; // the baubles on the tree
	ladder?: boolean; // the stepladder under the detector
	detFloor?: boolean; // the detector lying on the hallway floor (no battery)
};
export const Flat: React.FC<FlatProps> = ({
	f,
	id,
	t,
	night = 1,
	garland = true,
	det = 'on',
	detLed,
	battery = false,
	bedDoor = 1,
	frontDoor = 0,
	heaterOn = true,
	goga,
	stripHeat = 0,
	lr,
	hw,
	br,
	over,
	smoke = true,
	chirp = 0,
	phone = true,
	balls = 6,
	ladder = false,
	detFloor = false,
}) => {
	const fire = t !== undefined && t >= 0;
	const T = t ?? -1;
	const fs = fire ? fireSize(T) : 0;
	const flash = fire && T >= FLASH;
	const fl = fire ? I(T, [FLASH - 2, FLASH + 6], [0, 1]) : 0; // the flashover coming on
	// the curtains burn from below
	const frontL = fire ? I(T, [3, 30, 60], [FLOOR - 30, 330, 320]) : undefined;
	const frontR = fire ? I(T, [25, 55, 80], [FLOOR - 30, 330, 320]) : undefined;
	const sofaBurn = fire ? I(T, [55, 200, FLASH + 10], [0, 0.4, 0.9]) : 0;
	const dark = night;
	const lamp = 1 - night;
	// how hot the cable is before the spark
	const heat = fire ? I(T, [-1, 0, 20], [1, 1, 0.3]) : stripHeat;
	return (
		<g>
			<FireDefs />
			<defs>
				<clipPath id={`${id}-in`}>
					<rect x={LR.x0} y={CEIL} width={BR.x1 - LR.x0} height={FLOOR - CEIL} />
				</clipPath>
			</defs>
			{/* ---- the neighbours above and below (dark) ---- */}
			<rect x={-20} y={-20} width={1960} height={CEIL - SLAB + 20} fill="#151a2c" />
			<rect x={-20} y={FLOOR + SLAB} width={1960} height={300} fill="#151a2c" />
			{[300, 980, 1600].map((wx, i) => (
				<g key={i}>
					<rect x={wx} y={40} width={150} height={120} fill={i === 1 ? '#3a3318' : '#1e2540'} stroke="#2a3150" strokeWidth={6} />
					<rect x={wx} y={FLOOR + SLAB + 50} width={150} height={120} fill={i === 2 ? '#3a3318' : '#1e2540'} stroke="#2a3150" strokeWidth={6} />
				</g>
			))}
			{/* ---- the walls of the rooms ---- */}
			<rect x={LR.x0} y={CEIL} width={LR.x1 - LR.x0} height={FLOOR - CEIL} fill="#f1d9b5" />
			{Array.from({length: 18}).map((_, i) => (
				<rect key={i} x={LR.x0 + 20 + i * 50} y={CEIL} width={18} height={FLOOR - CEIL} fill="#e9cca2" opacity={0.6} />
			))}
			<rect x={HW.x0} y={CEIL} width={HW.x1 - HW.x0} height={FLOOR - CEIL} fill="#e2cfb0" />
			<rect x={HW.x0} y={FLOOR - 230} width={HW.x1 - HW.x0} height={230} fill="#cdb48c" />
			<rect x={BR.x0} y={CEIL} width={BR.x1 - BR.x0} height={FLOOR - CEIL} fill="#c9dcef" />
			{Array.from({length: 60}).map((_, i) => (
				<circle key={i} cx={BR.x0 + 30 + (i % 12) * 54 + (Math.floor(i / 12) % 2) * 27} cy={CEIL + 40 + Math.floor(i / 12) * 110} r={5} fill="#b3c9e2" />
			))}
			{/* the floors and the skirting */}
			{[LR, HW, BR].map((r, k) => (
				<g key={k}>
					<rect x={r.x0} y={FLOOR - 16} width={r.x1 - r.x0} height={16} fill="#b98a5c" />
					<rect x={r.x0} y={FLOOR - 26} width={r.x1 - r.x0} height={10} fill="#e8ddc8" />
				</g>
			))}
			{/* ---- the living room ---- */}
			<WindowNight id={`${id}-w1`} x0={WIN_L.x0} x1={WIN_L.x1} y0={WIN_L.y0} y1={WIN_L.y1} f={f} seed={1} glow={fire ? Math.min(1, fs) * 0.6 : 0} />
			<rect x={SOFA.x0 - 10} y={FLOOR - 14} width={600} height={12} rx={4} fill="#9a3a3a" opacity={0.85} />
			<Wardrobe x0={WARD.x0} x1={WARD.x1} top={WARD.top} y={FLOOR} burn={fl * 0.8} />
			<Sofa x0={SOFA.x0} x1={SOFA.x1} y={FLOOR} burn={sofaBurn} />
			<Heater x={444} y={FLOOR} s={0.95} on={heaterOn} f={f} />
			{/* the rod and the curtains */}
			<rect x={474} y={312} width={308} height={10} rx={5} fill="#8a6a4a" />
			<Curtain x0={CURT_L.x0} x1={CURT_L.x1} y0={318} y1={FLOOR - 30} front={frontL} />
			<Curtain x0={CURT_R.x0} x1={CURT_R.x1} y0={318} y1={FLOOR - 30} front={frontR} />
			{/* the garland wire from the strip to the tree, the phone charging */}
			<path d={`M ${STRIP.x + 70},${FLOOR - 20} C ${STRIP.x + 140},${FLOOR - 6} ${TREE.x - 160},${FLOOR - 4} ${TREE.x - 30},${FLOOR - 40}`} stroke="#1f5a2f" strokeWidth={4} fill="none" />
			{phone && (
				<g>
					<path d={`M ${STRIP.x + 106},${FLOOR - 22} C ${STRIP.x + 120},${FLOOR - 4} ${STRIP.x + 140},${FLOOR - 4} ${STRIP.x + 150},${FLOOR - 4}`} stroke="#f4f4f4" strokeWidth={3} fill="none" />
					<PhoneFlat x={STRIP.x + 176} y={FLOOR - 2} s={0.9} lit={night ? 0.25 : 1} />
				</g>
			)}
			<PowerStrip x={STRIP.x} y={STRIP.y} s={0.62} heat={heat} melt={fire ? I(T, [0, 30], [0.4, 1]) : stripHeat * 0.4} />
			<rect x={STRIP.x + 158} y={FLOOR - 64} width={30} height={40} rx={6} fill="#f4f4f0" stroke="#b9b3a6" strokeWidth={2} />
			<FirTree x={TREE.x} y={FLOOR} h={TREE.h} wk={TREE.wk} f={f} on={garland && !flash} burn={fl} dark={0} balls={balls} />
			<Lamp x={560} on={lamp} />
			{lr}
			{/* ---- the hallway ---- */}
			<FrontDoor open={frontDoor} />
			<rect x={HW.x0 + 8} y={FLOOR - 10} width={110} height={8} rx={3} fill="#6a5a8a" />
			{ladder && <Ladder x={DET.x} />}
			{detFloor && <Detector x={HW.x0 + 70} y={FLOOR - 4} s={0.5} led="off" f={f} flip />}
			{battery && <Battery x={HW.x0 + 128} y={FLOOR - 14} s={0.45} ang={84} />}
			{hw}
			{/* ---- the bedroom ---- */}
			<WindowNight id={`${id}-w2`} x0={WIN_B.x0} x1={WIN_B.x1} y0={WIN_B.y0} y1={WIN_B.y1} f={f} seed={2} />
			<rect x={WIN_B.x0 - 30} y={WIN_B.y0 - 20} width={40} height={WIN_B.y1 - WIN_B.y0 + 60} rx={8} fill="#7a9ad0" />
			<rect x={WIN_B.x1 - 10} y={WIN_B.y0 - 20} width={40} height={WIN_B.y1 - WIN_B.y0 + 60} rx={8} fill="#7a9ad0" />
			<rect x={1240} y={FLOOR - 12} width={180} height={10} rx={4} fill="#e8d07a" />
			<Bed f={f} id={`${id}-bed`} goga={goga} />
			<BedDoor open={bedDoor} />
			{br}
			{/* ---- the night falls on all three rooms ---- */}
			{dark > 0 && (
				<g opacity={0.66 * dark}>
					<rect x={LR.x0} y={CEIL} width={LR.x1 - LR.x0} height={FLOOR - CEIL} fill="#0a1030" />
					<rect x={HW.x0} y={CEIL} width={HW.x1 - HW.x0} height={FLOOR - CEIL} fill="#0a1030" />
					<rect x={BR.x0} y={CEIL} width={BR.x1 - BR.x0} height={FLOOR - CEIL} fill="#0a1030" />
				</g>
			)}
			<g clipPath={`url(#${id}-in)`}>
			{/* the lights: the garland's glow, the lamps, the fire */}
			{garland && !flash && dark > 0 && <ellipse cx={TREE.x} cy={FLOOR - 160} rx={170} ry={200} fill="url(#fz-glow)" opacity={0.22 * dark * (0.8 + 0.2 * Math.sin(f / 7))} />}
			{lamp > 0 && <ellipse cx={560} cy={FLOOR - 220} rx={420} ry={360} fill="#fff4d0" opacity={0.12 * lamp} />}
			{fire && (
				<g style={{mixBlendMode: 'screen'}}>
					<ellipse cx={520} cy={FLOOR - 160} rx={240 + 340 * fs} ry={200 + 240 * fs} fill="url(#fz-glow)" opacity={Math.min(1, 0.35 + fs * 0.5)} />
					{T > 40 && <ellipse cx={1040} cy={FLOOR - 200} rx={160} ry={300} fill="url(#fz-glow)" opacity={Math.min(0.5, (fs - 0.4) * 0.6)} />}
					{flash && <rect x={LR.x0} y={CEIL} width={LR.x1 - LR.x0} height={FLOOR - CEIL} fill="#ff6a1a" opacity={0.35 * fl} />}
				</g>
			)}
			{/* ---- the fire ---- */}
			{fire && (
				<g>
					{/* the spark in the strip */}
					<Spark x={STRIP.x + 40} y={FLOOR - 26} p={I(T, [-0.6, 0.6], [0, 1])} s={0.8} />
					{/* the left curtain: a palm-sized flame, then up the whole curtain */}
					{T < 70 && (
						<Flame
							x={(CURT_L.x0 + CURT_L.x1) / 2}
							y={FLOOR - 26}
							w={I(T, [0, 5, 15, 30], [26, 34, 64, 86])}
							h={I(T, [0, 5, 30, 60, 70], [36, 50, 560, 560, 120])}
							f={f}
							seed={1}
						/>
					)}
					{T >= 55 && <FlameRow x0={CURT_L.x0 - 20} x1={CURT_L.x1 + 20} y={FLOOR - 4} h={I(T, [55, 80, FLASH], [40, 90, 120])} f={f} seed={3} />}
					{/* the right curtain */}
					{T >= 25 && T < 95 && <Flame x={(CURT_R.x0 + CURT_R.x1) / 2} y={FLOOR - 26} w={I(T, [25, 40, 55], [30, 70, 86])} h={I(T, [25, 55, 85, 95], [40, 540, 540, 100])} f={f + 13} seed={2} />}
					{T >= 80 && <FlameRow x0={CURT_R.x0 - 10} x1={CURT_R.x1 + 10} y={FLOOR - 4} h={I(T, [80, 120], [40, 80])} f={f + 5} seed={4} />}
					{/* the rod burning at the ceiling */}
					{T >= 28 && T < FLASH && <FlameRow x0={480} x1={I(T, [28, 60], [560, 780])} y={326} h={I(T, [28, 50], [30, 70])} f={f + 3} seed={5} lean={0.2} glow={0.5} />}
					{/* the sofa (foam): from its right arm to the left */}
					{T >= 55 && <FlameRow x0={I(T, [55, 170], [SOFA.x1 - 50, SOFA.x0 - 6])} x1={SOFA.x1 + 6} y={FLOOR - 104} h={I(T, [55, 120, 200, FLASH, FLASH + 10], [40, 120, 190, 200, 300])} f={f + 9} seed={6} />}
					{/* the carpet */}
					{T >= 100 && <FlameRow x0={I(T, [100, 200], [480, 260])} x1={I(T, [100, 200], [560, 720])} y={FLOOR - 6} h={I(T, [100, 200, FLASH + 10], [24, 60, 160])} f={f + 2} seed={7} />}
					{!flash && T > 15 && <Embers x={520} y={FLOOR - 200} w={160} h={300} f={f} on={Math.min(1, fs)} seed={2} />}
					{/* the plume rising from the curtain into the ceiling layer */}
					{smoke && T > 2 && T < FLASH && <Plume x={(CURT_L.x0 + CURT_L.x1) / 2} y={I(T, [2, 30], [FLOOR - 70, 560])} top={CEIL + 10} f={f} k={I(T, [2, 8, 30], [0.2, 0.6, 1])} w={I(T, [2, 30], [30, 80])} seed={1} />}
					{smoke && T > 0.5 && T < 8 && <Wisps x={STRIP.x + 40} y={FLOOR - 60} f={f} n={5} dx={20} dy={-200} s={0.7} o={0.8} />}
				</g>
			)}
			{/* ---- the smoke: under the ceilings, spilling over the lintels ---- */}
			{fire && smoke && (
				<g>
					<SmokeLayer id={`${id}-s1`} x0={520 - 460 * spreadLR(T)} x1={520 + 440 * spreadLR(T)} top={CEIL} depth={smokeLR(T)} f={f} k={I(T, [8, 60, FLASH], [0.75, 0.9, 0.97])} seed={1} lit={flash ? 2.5 : Math.min(1, fs)} />
					{smokeHW(T, 1) > 0 && <SmokeLayer id={`${id}-s2`} x0={WA.x0} x1={WA.x1 + (HW.x1 - WA.x1 + 10) * spreadHW(T)} top={CEIL} depth={smokeHW(T, 1)} f={f + 20} k={I(T, [48, 120], [0.7, 0.92])} seed={2} lit={flash ? 0.6 : 0.15} head={spreadHW(T) < 1 ? 1 : undefined} />}
					{smokeBR(T, bedDoor) > 0 && <SmokeLayer id={`${id}-s3`} x0={WB.x0} x1={WB.x0 + (BR.x1 - WB.x0) * spreadBR(T)} top={CEIL} depth={smokeBR(T, bedDoor)} f={f + 40} k={I(T, [62, 160, 300], [0.65, 0.85, 0.92])} seed={3} head={spreadBR(T) < 1 ? 1 : undefined} />}
				</g>
			)}
			{/* the rollover and the flashover burn in the smoke: over it */}
			{fire && <g>
					{/* rollover: the hot smoke catches along the ceiling just before the flashover */}
					{T >= FLASH - 10 && T < FLASH + 4 && (
						<FlameRow x0={I(T, [FLASH - 10, FLASH], [500, LR.x0 + 20])} x1={I(T, [FLASH - 10, FLASH], [560, LR.x1 - 10])} y={CEIL + smokeLR(T) * 0.62} h={smokeLR(T) * 0.34} f={f + 1} seed={8} lean={0.9} glow={0.6} o={0.9} />
					)}
					{/* the flashover: everything at once */}
					{flash && (
						<g>
							<FlameRow x0={LR.x0 + 10} x1={LR.x1 - 10} y={FLOOR - 4} h={I(T, [FLASH, FLASH + 6], [160, 330])} f={f} seed={9} />
							<Flame x={TREE.x} y={FLOOR - 40} w={200} h={I(T, [FLASH, FLASH + 6], [200, 420])} f={f + 4} seed={10} />
							<Flame x={(WARD.x0 + WARD.x1) / 2} y={FLOOR - 10} w={150} h={I(T, [FLASH, FLASH + 8], [200, 470])} f={f + 8} seed={11} />
							<FlameRow x0={LR.x0 + 10} x1={LR.x1 - 10} y={CEIL + 150} h={140} f={f + 6} seed={12} lean={0.6} glow={0.6} o={fl} />
							{/* flames roll out over the lintel into the hallway */}
							<Flame x={WA.x1 + 40} y={LINTEL + 10} w={120} h={I(T, [FLASH + 2, FLASH + 12], [0, 150])} f={f + 2} seed={13} lean={1.4} glow={0.6} />
							<Embers x={500} y={FLOOR - 60} w={800} h={500} f={f} on={1} />
						</g>
					)}
			</g>}
			{over}
			</g>
			{/* ---- the cut: the slabs, the outer walls, the walls between the rooms (with their doorways) ---- */}
			<Cut x={-20} y={CEIL - SLAB} w={1960} h={SLAB} id={`${id}-c1`} />
			<Cut x={-20} y={FLOOR} w={1960} h={SLAB} id={`${id}-c2`} />
			<Cut x={24} y={CEIL} w={LR.x0 - 24} h={FLOOR - CEIL} id={`${id}-c3`} />
			<Cut x={BR.x1} y={CEIL} w={36} h={FLOOR - CEIL} id={`${id}-c4`} />
			<Cut x={WA.x0} y={CEIL} w={WA.x1 - WA.x0} h={LINTEL - CEIL} id={`${id}-c5`} />
			<Cut x={WB.x0} y={CEIL} w={WB.x1 - WB.x0} h={LINTEL - CEIL} id={`${id}-c6`} />
			{/* the smoke detector on the hallway ceiling (taken down: only its mounting plate is left) */}
			{det === 'gone' && <rect x={DET.x - 30} y={DET.y} width={60} height={6} rx={3} fill="#d8d5cc" stroke="#a9a59a" strokeWidth={2} />}
			{det !== 'gone' && (
				<Detector
					x={DET.x}
					y={DET.y}
					s={0.7}
					f={f}
					led={detLed ?? (det === 'off' ? 'off' : det === 'scream' ? 'blink' : 'green')}
					scream={det === 'scream' ? 1 : 0}
					chirp={chirp}
				/>
			)}
		</g>
	);
};
