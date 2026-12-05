// The small people of the reconstructions: a plain cartoon figure in centimetres (feet at 0, 0; about 175 tall), seen
// from the side, the front or the back; the limbs as tubes by angles (degrees: 0 = straight down, + = forward), walk
// and run cycles, lying flat, a phone at the ear or an umbrella in the hand. Drawn small (30–200 px), so it keeps to
// a few clear shapes.
import React from 'react';

export type Pose = {armF?: [number, number]; armB?: [number, number]; legF?: [number, number]; legB?: [number, number]; body?: number; head?: number};
export const STAND: Pose = {armF: [6, 4], armB: [-6, 4], legF: [3, 0], legB: [-3, 0], body: 0};
export const walk = (ph: number, k = 1): Pose => {
	const s = Math.sin(ph);
	return {armF: [-24 * s * k, 14], armB: [24 * s * k, 14], legF: [26 * s * k, -6 - 14 * Math.max(0, -s) * k], legB: [-26 * s * k, -6 - 14 * Math.max(0, s) * k], body: 4 * k};
};
export const run = (ph: number, k = 1): Pose => {
	const s = Math.sin(ph);
	return {armF: [-50 * s * k, 70], armB: [50 * s * k, 70], legF: [44 * s * k, -20 - 50 * Math.max(0, -s) * k], legB: [-44 * s * k, -20 - 50 * Math.max(0, s) * k], body: 16 * k};
};
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
	const L = (x: [number, number] | undefined, y: [number, number] | undefined, d: [number, number]): [number, number] => {
		const p = x ?? d;
		const q = y ?? d;
		return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
	};
	return {
		armF: L(a.armF, b.armF, [6, 4]),
		armB: L(a.armB, b.armB, [-6, 4]),
		legF: L(a.legF, b.legF, [3, 0]),
		legB: L(a.legB, b.legB, [-3, 0]),
		body: (a.body ?? 0) + ((b.body ?? 0) - (a.body ?? 0)) * t,
		head: (a.head ?? 0) + ((b.head ?? 0) - (a.head ?? 0)) * t,
	};
};

export type Look = {shirt?: string; shirtD?: string; pants?: string; skin?: string; hair?: string; shoes?: string; cap?: string; vest?: string; skirt?: string};
const rad = (a: number) => (a * Math.PI) / 180;
const limb = (x0: number, y0: number, a1: number, a2: number, l1: number, l2: number) => {
	const x1 = x0 + Math.sin(rad(a1)) * l1;
	const y1 = y0 + Math.cos(rad(a1)) * l1;
	const x2 = x1 + Math.sin(rad(a1 + a2)) * l2;
	const y2 = y1 + Math.cos(rad(a1 + a2)) * l2;
	return {x1, y1, x2, y2, d: `M ${x0.toFixed(1)},${y0.toFixed(1)} L ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)}`};
};
const tube = (d: string, w: number, c: string) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

// side view, facing right (flip to face left)
export const Fig: React.FC<{
	x?: number;
	y?: number;
	s?: number;
	pose?: Pose;
	look?: Look;
	flip?: boolean;
	rot?: number; // the whole figure turns around the hips
	view?: 'side' | 'front' | 'back';
	item?: 'phone' | 'umbrella' | 'bag' | null;
	umbrellaAng?: number;
	face?: 'calm' | 'shout' | 'none';
	hipsY?: number; // where the hips are (default 90 above the feet)
}> = ({x = 0, y = 0, s = 1, pose = STAND, look = {}, flip = false, rot = 0, view = 'side', item = null, umbrellaAng = 0, face = 'calm', hipsY = 90}) => {
	const shirt = look.shirt ?? '#3b6fd6';
	const shirtD = look.shirtD ?? '#2c56aa';
	const pants = look.pants ?? '#2a3346';
	const skin = look.skin ?? '#e9b893';
	const hair = look.hair ?? '#2a1d14';
	const shoes = look.shoes ?? '#1d1d22';
	const body = pose.body ?? 0;
	const hy = -hipsY;
	if (view !== 'side') {
		// front / back: the legs and arms swing in depth, so they only get shorter and longer
		const lf = pose.legF ?? [3, 0];
		const lb = pose.legB ?? [-3, 0];
		const af = pose.armF ?? [6, 4];
		const ab = pose.armB ?? [-6, 4];
		const leg = (sx: number, a: [number, number]) => {
			const k = Math.cos(rad(a[0])) * 0.15 + 0.85;
			const knee = Math.abs(a[1]) / 90;
			return `M ${sx * 9},${hy} L ${sx * (10 + knee * 4)},${hy + 44 * k} L ${sx * 10},${hy + 88 * k}`;
		};
		const arm = (sx: number, a: [number, number]) => {
			const k = Math.cos(rad(a[0])) * 0.25 + 0.75;
			const lift = Math.max(0, Math.abs(a[0]) - 60) / 120;
			return `M ${sx * 19},${hy - 50} L ${sx * (24 + lift * 14)},${hy - 50 + 30 * k * (1 - lift * 1.6)} L ${sx * (24 + lift * 22)},${hy - 50 + 58 * k * (1 - lift * 2)}`;
		};
		return (
			<g transform={`translate(${x},${y}) rotate(${rot} 0 ${hy}) scale(${flip ? -s : s},${s})`}>
				{tube(leg(-1, lf), 15, pants)}
				{tube(leg(1, lb), 15, pants)}
				<ellipse cx={-11} cy={hy + 88} rx={9} ry={5} fill={shoes} />
				<ellipse cx={11} cy={hy + 88} rx={9} ry={5} fill={shoes} />
				{look.skirt && <path d={`M -20,${hy - 6} L 20,${hy - 6} L 26,${hy + 34} L -26,${hy + 34} Z`} fill={look.skirt} />}
				<path d={`M -20,${hy + 4} L -21,${hy - 52} Q 0,${hy - 60} 21,${hy - 52} L 20,${hy + 4} Z`} fill={view === 'back' ? shirtD : shirt} />
				{look.vest && <path d={`M -19,${hy - 2} L -20,${hy - 50} Q 0,${hy - 57} 20,${hy - 50} L 19,${hy - 2} Z`} fill={look.vest} opacity={0.95} />}
				{tube(arm(-1, af), 11, shirt)}
				{tube(arm(1, ab), 11, shirt)}
				<circle cx={0} cy={hy - 70} r={13} fill={skin} />
				{view === 'back' ? <circle cx={0} cy={hy - 72} r={13.5} fill={hair} /> : <path d={`M -13,${hy - 72} C -13,${hy - 88} 13,${hy - 88} 13,${hy - 72} C 8,${hy - 79} -8,${hy - 79} -13,${hy - 72} Z`} fill={hair} />}
				{look.cap && <path d={`M -14,${hy - 74} C -14,${hy - 92} 14,${hy - 92} 14,${hy - 74} Z`} fill={look.cap} />}
				{view === 'front' && face !== 'none' && (
					<g>
						<circle cx={-4.5} cy={hy - 71} r={1.8} fill="#2a1a12" />
						<circle cx={4.5} cy={hy - 71} r={1.8} fill="#2a1a12" />
						{face === 'shout' ? <ellipse cx={0} cy={hy - 63} rx={3} ry={3.6} fill="#7a2e26" /> : <path d={`M -3,${hy - 64} Q 0,${hy - 62} 3,${hy - 64}`} stroke="#7a2e26" strokeWidth={1.6} fill="none" />}
					</g>
				)}
				{item === 'umbrella' && <Umbrella x={22} y={hy - 30} ang={umbrellaAng} />}
			</g>
		);
	}
	const sh = {x: Math.sin(rad(body)) * 55, y: hy - Math.cos(rad(body)) * 55};
	const hd = {x: sh.x + Math.sin(rad(body + (pose.head ?? 0))) * 20, y: sh.y - Math.cos(rad(body + (pose.head ?? 0))) * 20};
	const [lb1, lb2] = pose.legB ?? [-3, 0];
	const [lf1, lf2] = pose.legF ?? [3, 0];
	const [ab1, ab2] = pose.armB ?? [-6, 4];
	const [af1, af2] = pose.armF ?? [6, 4];
	const LB = limb(0, hy, lb1, lb2, 45, 44);
	const LF = limb(0, hy, lf1, lf2, 45, 44);
	const AB = limb(sh.x, sh.y + 4, ab1, ab2, 30, 28);
	const AF = limb(sh.x, sh.y + 4, af1, af2, 30, 28);
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${rot} 0 ${hy})`}>
			{tube(LB.d, 15, pants)}
			<ellipse cx={LB.x2 + 5} cy={LB.y2 + 2} rx={11} ry={5} fill={shoes} />
			{tube(AB.d, 11, shirtD)}
			<circle cx={AB.x2} cy={AB.y2} r={5.5} fill={skin} />
			{look.skirt && <path d={`M -14,${hy - 8} L 14,${hy - 8} L 22,${hy + 32} L -20,${hy + 32} Z`} fill={look.skirt} />}
			<path d={`M -11,${hy + 4} L ${sh.x - 13},${sh.y} L ${sh.x + 12},${sh.y + 2} L 12,${hy + 5} Z`} fill={shirt} stroke={shirt} strokeWidth={8} strokeLinejoin="round" />
			{look.vest && <path d={`M -9,${hy - 2} L ${sh.x - 11},${sh.y + 6} L ${sh.x + 10},${sh.y + 7} L 10,${hy} Z`} fill={look.vest} />}
			{tube(LF.d, 15, pants)}
			<ellipse cx={LF.x2 + 5} cy={LF.y2 + 2} rx={11} ry={5} fill={shoes} />
			<circle cx={hd.x} cy={hd.y} r={13} fill={skin} />
			<path d={`M ${hd.x - 13.5},${hd.y - 1} C ${hd.x - 14},${hd.y - 19} ${hd.x + 12},${hd.y - 19} ${hd.x + 11},${hd.y - 6} C ${hd.x + 2},${hd.y - 10} ${hd.x - 4},${hd.y - 4} ${hd.x - 13.5},${hd.y - 1} Z`} fill={hair} />
			{look.cap && <path d={`M ${hd.x - 14},${hd.y - 4} C ${hd.x - 14},${hd.y - 22} ${hd.x + 12},${hd.y - 22} ${hd.x + 12},${hd.y - 6} L ${hd.x + 22},${hd.y - 4} Z`} fill={look.cap} />}
			{face !== 'none' && <circle cx={hd.x + 7} cy={hd.y - 1} r={1.8} fill="#2a1a12" />}
			{face === 'shout' && <ellipse cx={hd.x + 9} cy={hd.y + 6} rx={2.6} ry={3.2} fill="#7a2e26" />}
			{tube(AF.d, 11, shirt)}
			<circle cx={AF.x2} cy={AF.y2} r={5.5} fill={skin} />
			{item === 'phone' && <rect x={hd.x + 4} y={hd.y - 6} width={5} height={11} rx={1.5} fill="#16161c" />}
			{item === 'bag' && <rect x={AF.x2 - 9} y={AF.y2} width={18} height={22} rx={3} fill="#e8a020" />}
			{item === 'umbrella' && <Umbrella x={AF.x2} y={AF.y2} ang={umbrellaAng} />}
		</g>
	);
};

// an open umbrella held at (x, y) (the handle), leaning by ang degrees
export const Umbrella: React.FC<{x: number; y: number; ang?: number; c?: string; s?: number}> = ({x, y, ang = 0, c = '#1d1f26', s = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`}>
		<line x1={0} y1={6} x2={0} y2={-92} stroke="#3a3a40" strokeWidth={2.5} />
		<path d="M 0,6 q 0,6 -5,6" stroke="#3a3a40" strokeWidth={2.5} fill="none" />
		<path d="M -52,-74 Q -50,-112 0,-116 Q 50,-112 52,-74 Q 39,-82 26,-74 Q 13,-82 0,-74 Q -13,-82 -26,-74 Q -39,-82 -52,-74 Z" fill={c} />
		<line x1={0} y1={-116} x2={0} y2={-124} stroke="#3a3a40" strokeWidth={2.5} />
	</g>
);

// lying flat on the stomach, seen from the side (head to the right): about 180 long, 26 high
export const Lying: React.FC<{x?: number; y?: number; s?: number; look?: Look; flip?: boolean; lift?: number}> = ({x = 0, y = 0, s = 1, look = {}, flip = false, lift = 0}) => {
	const shirt = look.shirt ?? '#e9e4d8';
	const pants = look.pants ?? '#5a6a7a';
	const skin = look.skin ?? '#8a5a3a';
	const hair = look.hair ?? '#1a1410';
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
			{tube(`M -88,-6 L -40,-10 L 0,-12`, 15, pants)}
			<path d={`M -2,-4 L -4,-24 L 52,-${24 + lift * 10} L 56,-6 Z`} fill={shirt} stroke={shirt} strokeWidth={6} strokeLinejoin="round" />
			{tube(`M 50,-14 L 70,-8 L 88,-8`, 10, shirt)}
			<circle cx={70} cy={-14 - lift * 14} r={12} fill={skin} />
			<path d={`M 58,${-16 - lift * 14} C 58,${-30 - lift * 14} 82,${-30 - lift * 14} 82,${-16 - lift * 14} Z`} fill={hair} />
		</g>
	);
};

// a bicycle seen from the side, facing right (cm; the ground at y = 0, wheels 68 across); flat 0…1 — it has fallen
// over onto its side (seen from above it squashes towards the ground)
export const Bike: React.FC<{x?: number; y?: number; s?: number; flat?: number; c?: string; rot?: number}> = ({x = 0, y = 0, s = 1, flat = 0, c = '#c23a2a', rot = 0}) => {
	const R = 34;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s},${s * (1 - 0.6 * flat)})`}>
			{[-52, 53].map((wx, i) => (
				<g key={i}>
					<circle cx={wx} cy={-R} r={R - 3} fill="none" stroke="#1d1d22" strokeWidth={6} />
					<line x1={wx} y1={-2 * R + 6} x2={wx} y2={-6} stroke="#6a6c72" strokeWidth={1.6} />
					<line x1={wx - R + 6} y1={-R} x2={wx + R - 6} y2={-R} stroke="#6a6c72" strokeWidth={1.6} />
					<circle cx={wx} cy={-R} r={4} fill="#1d1d22" />
				</g>
			))}
			<path d="M -52,-34 L -6,-30 L 40,-80 L -20,-78 Z M -6,-30 L -20,-78 M 53,-34 L 40,-80 L 38,-96 M -20,-78 L -23,-90" stroke={c} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
			<path d="M -36,-92 L -12,-93" stroke="#1d1d22" strokeWidth={7} strokeLinecap="round" />
			<path d="M 30,-98 L 47,-96" stroke="#1d1d22" strokeWidth={6} strokeLinecap="round" />
			<circle cx={-6} cy={-30} r={7} fill="none" stroke="#1d1d22" strokeWidth={3} />
		</g>
	);
};
