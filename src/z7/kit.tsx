// «Люди, которым невероятно повезло» — the shared set: the camera frames the reconstructions are seen through
// (a dashcam, a CCTV camera, a phone, a live TV broadcast, a doorbell camera) with the «РЕКОНСТРУКЦИЯ» badge, the
// replay / freeze / rewind badges, the red marker of the replays (circles, arrows, labels drawn on), the opening card
// of each video (the world map flies to the place), Гога's round reaction window, and the TV slides of the rules.
// Everything a reconstruction draws is plain svg in 1920×1080, so it can also play on the classroom TV.
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {HEAVY} from '../components/Overlays';
import {Pin, proj, WorldMap} from '../z6/map';
import {You, type YouFace} from '../z2/kit';
import type {Pose as ChobyPose, ArmSpec} from '../components/Choby';

export {Big, NameTag, Inset, shake, sm, lin, ss} from '../z6/kit';
export {HEAVY};
export const INK = '#16161c';
export const RED = '#e8352e';
export const YEL = '#ffd34a';
export const BLUE = '#2f86e0';
export const GREEN = '#3aa86a';
export const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";

// a seeded random number 0…1
export const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const fmt2 = (v: number) => String(Math.floor(v)).padStart(2, '0');
export const clockText = (sec: number) => `${fmt2((sec / 3600) % 24)}:${fmt2((sec / 60) % 60)}:${fmt2(sec % 60)}`;

// --------------------------------------------------------------------------------------------- the places -----
export type LL = [number, number];
export const PLACES7 = {
	portmann: [-122.76, 49.22] as LL, // Port Mann Bridge, Metro Vancouver
	lyubertsy: [37.9, 55.68] as LL, // Lyubertsy, Moscow oblast
	suhua: [121.75, 24.3] as LL, // Suhua Highway, Taiwan
	cartersville: [-84.8, 34.17] as LL, // Cartersville, Georgia
	kannur: [75.37, 11.87] as LL, // Kannur, Kerala
	staten: [-74.15, 40.58] as LL, // Staten Island, New York
	hanoi: [105.8, 21.0] as LL, // Thanh Xuan, Hanoi
	jbay: [24.93, -34.05] as LL, // Jeffreys Bay, South Africa
	magellan: [-70.96, -53.6] as LL, // Bahía El Águila, Strait of Magellan
};
export type Place7 = keyof typeof PLACES7;

// ---------------------------------------------------------------------------------------- the camera frames -----
export type CamKind = 'dash' | 'cctv' | 'phone' | 'tv' | 'door' | 'action';
const KIND_NAME: Record<CamKind, string> = {dash: 'ВИДЕОРЕГИСТРАТОР', cctv: 'КАМЕРА НАБЛЮДЕНИЯ', phone: 'ВИДЕО С ТЕЛЕФОНА', tv: 'ПРЯМОЙ ЭФИР', door: 'КАМЕРА ДВЕРНОГО ЗВОНКА', action: 'КАМЕРА НА КАЯКЕ'};
export const kindName = (k: CamKind) => KIND_NAME[k];

const hudText = (x: number, y: number, s: string, o: {size?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; mono?: boolean; weight?: number} = {}) => (
	<text
		x={x}
		y={y}
		textAnchor={o.anchor ?? 'start'}
		fontFamily={o.mono === false ? HEAVY : MONO}
		fontWeight={o.weight ?? 700}
		fontSize={o.size ?? 34}
		fill={o.fill ?? '#ffffff'}
		stroke="#000000"
		strokeWidth={(o.size ?? 34) * 0.16}
		paintOrder="stroke"
		strokeLinejoin="round"
	>
		{s}
	</text>
);

// the grain of a cheap camera: a few hundred specks that change every frame
const Grain: React.FC<{t: number; k?: number; dark?: boolean}> = ({t, k = 1, dark = false}) => {
	const fr = Math.floor(t * 30);
	return (
		<g opacity={0.5 * k}>
			{Array.from({length: 160}).map((_, i) => {
				const x = rnd(fr * 7.1 + i * 3.3) * 1920;
				const y = rnd(fr * 3.7 + i * 9.1) * 1080;
				return <rect key={i} x={x} y={y} width={3} height={3} fill={dark ? '#000' : i % 2 ? '#fff' : '#000'} opacity={0.35} />;
			})}
		</g>
	);
};

export const ReconBadge: React.FC<{x?: number; y?: number; s?: number}> = ({x = 1880, y = 40, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-330} y={0} width={330} height={52} rx={10} fill="#000" opacity={0.55} />
		{/* a pencil */}
		<g transform="translate(-302,26) rotate(-45)">
			<rect x={-16} y={-5} width={26} height={10} fill={YEL} />
			<path d="M 10,-5 L 18,0 L 10,5 Z" fill="#e8c9a0" />
		</g>
		<text x={-165} y={36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#fff" letterSpacing={1}>
			РЕКОНСТРУКЦИЯ
		</text>
	</g>
);
export const CaseChip: React.FC<{n: number; place: string; x?: number; y?: number}> = ({n, place, x = 40, y = 40}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={0} y={0} width={180} height={52} rx={10} fill={RED} />
		<text x={90} y={37} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={32} fill="#fff">
			{`ВИДЕО ${n}`}
		</text>
		<rect x={186} y={0} width={place.length * 21 + 36} height={52} rx={10} fill="#000" opacity={0.55} />
		<text x={204} y={37} fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#fff">
			{place}
		</text>
	</g>
);

export type FootageInfo = {
	kind: CamKind;
	n?: number; // the video's number (the chip, top left)
	place?: string;
	date?: string; // as the camera prints it
	clock?: number; // seconds of the day at t = 0 (the clock ticks); undefined = no clock
	label?: string; // «CAM 03», the lower third of the broadcast…
	speed?: (t: number) => number; // km/h (dashcam)
};
// the frame of a camera around a reconstruction: the picture (children, svg 1920×1080), its grading, the grain and
// vignette, the camera's own HUD and the badges. t — seconds of the clip (the clocks tick on it)
export const Footage: React.FC<{
	id: string;
	info: FootageInfo;
	t: number;
	hud?: boolean;
	zoom?: {s: number; cx: number; cy: number};
	jitter?: [number, number];
	tilt?: number;
	over?: React.ReactNode; // drawn with the picture's zoom but above its grading (the analyst's marks keep their colours)
	children: React.ReactNode;
}> = ({id, info, t, hud = true, zoom, jitter = [0, 0], tilt = 0, over, children}) => {
	const k = info.kind;
	const z = zoom ?? {s: 1, cx: 960, cy: 540};
	const tr = `translate(${960 + jitter[0]},${540 + jitter[1]}) rotate(${tilt}) scale(${z.s}) translate(${-z.cx},${-z.cy})`;
	const filter = k === 'cctv' ? `url(#${id}-gray)` : k === 'door' ? `url(#${id}-door)` : undefined;
	const rec = Math.floor(t * 2) % 2 === 0;
	return (
		<g>
			<defs>
				<clipPath id={`${id}-clip`}>{k === 'door' ? <rect x={0} y={0} width={1920} height={1080} rx={160} /> : <rect x={0} y={0} width={1920} height={1080} />}</clipPath>
				<filter id={`${id}-gray`} colorInterpolationFilters="sRGB">
					<feColorMatrix type="matrix" values="0.36 0.52 0.12 0 0.02  0.36 0.52 0.12 0 0.02  0.34 0.5 0.12 0 0.03  0 0 0 1 0" />
				</filter>
				<filter id={`${id}-door`} colorInterpolationFilters="sRGB">
					<feColorMatrix type="saturate" values="0.55" />
				</filter>
				<radialGradient id={`${id}-vig`} cx="50%" cy="50%" r={k === 'door' ? '62%' : '75%'}>
					<stop offset={k === 'door' ? '55%' : '70%'} stopColor="#000" stopOpacity={0} />
					<stop offset="100%" stopColor="#000" stopOpacity={k === 'door' ? 0.85 : k === 'tv' ? 0 : 0.45} />
				</radialGradient>
				<pattern id={`${id}-scan`} width={4} height={4} patternUnits="userSpaceOnUse">
					<rect x={0} y={0} width={4} height={1.4} fill="#000" opacity={0.18} />
				</pattern>
			</defs>
			<rect x={0} y={0} width={1920} height={1080} fill="#000" />
			<g clipPath={`url(#${id}-clip)`}>
				<g filter={filter}>
					<g transform={tr}>{children}</g>
				</g>
				{k === 'cctv' && <rect x={0} y={0} width={1920} height={1080} fill={`url(#${id}-scan)`} />}
				{(k === 'cctv' || k === 'door' || k === 'dash') && <Grain t={t} k={k === 'dash' ? 0.5 : 1} />}
				<rect x={0} y={0} width={1920} height={1080} fill={`url(#${id}-vig)`} />
				{over && <g transform={tr}>{over}</g>}
			</g>
			{hud && (
				<g>
					{info.n !== undefined && <CaseChip n={info.n} place={info.place ?? ''} />}
					<ReconBadge />
					{k === 'dash' && (
						<g>
							{rec && <circle cx={58} cy={1036} r={11} fill="#ff2a2a" />}
							{hudText(80, 1048, 'REC', {size: 32})}
							{info.speed && hudText(180, 1048, `${Math.round(info.speed(t))} km/h`, {size: 32})}
							{hudText(1880, 1048, `${info.date ?? ''}  ${info.clock !== undefined ? clockText(info.clock + t) : ''}`, {size: 32, anchor: 'end'})}
						</g>
					)}
					{k === 'cctv' && (
						<g>
							{hudText(44, 140, info.label ?? 'CAM 01', {size: 34})}
							{hudText(1876, 140, `${info.date ?? ''} ${info.clock !== undefined ? clockText(info.clock + t) : ''}`, {size: 34, anchor: 'end'})}
							{rec && <circle cx={1858} cy={176} r={10} fill="#ff2a2a" />}
							{hudText(1838, 188, 'REC', {size: 30, anchor: 'end'})}
						</g>
					)}
					{k === 'phone' && (
						<g>
							<rect x={880} y={36} width={160} height={50} rx={25} fill="#000" opacity={0.5} />
							{rec && <circle cx={908} cy={61} r={10} fill="#ff2a2a" />}
							{hudText(1022, 73, `${fmt2(t / 60)}:${fmt2(t % 60)}`, {size: 32, anchor: 'end'})}
							{/* the focus brackets */}
							{[
								[-1, -1],
								[1, -1],
								[-1, 1],
								[1, 1],
							].map(([sx, sy], i) => (
								<path
									key={i}
									d={`M ${960 + sx * 120},${540 + sy * 80 - sy * 26} L ${960 + sx * 120},${540 + sy * 80} L ${960 + sx * 120 - sx * 26},${540 + sy * 80}`}
									stroke="#ffd34a"
									strokeWidth={3}
									fill="none"
									opacity={0.0}
								/>
							))}
						</g>
					)}
					{k === 'tv' && (
						<g>
							<rect x={40} y={110} width={290} height={54} rx={8} fill={RED} />
							{rec && <circle cx={66} cy={137} r={9} fill="#fff" />}
							<text x={84} y={149} fontFamily={HEAVY} fontWeight={900} fontSize={32} fill="#fff">
								ПРЯМОЙ ЭФИР
							</text>
							{info.label && (
								<g>
									<rect x={60} y={760} width={info.label.length * 25 + 60} height={70} fill="#ffffff" opacity={0.94} />
									<rect x={60} y={760} width={14} height={70} fill={BLUE} />
									<text x={96} y={808} fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={INK}>
										{info.label}
									</text>
								</g>
							)}
						</g>
					)}
					{k === 'action' && (
						<g>
							{rec && <circle cx={62} cy={146} r={10} fill="#ff2a2a" />}
							{hudText(82, 158, `${fmt2(t / 60)}:${fmt2(t % 60)}`, {size: 32})}
							<rect x={1770} y={126} width={62} height={30} rx={5} fill="none" stroke="#fff" strokeWidth={4} />
							<rect x={1832} y={135} width={7} height={12} rx={2} fill="#fff" />
							<rect x={1777} y={133} width={34} height={16} fill="#fff" />
							{hudText(1752, 152, 'WIDE', {size: 26, anchor: 'end'})}
						</g>
					)}
					{k === 'door' && (
						<g>
							{hudText(70, 150, 'ДВЕРНОЙ ЗВОНОК', {size: 30, mono: false, weight: 900})}
							{hudText(70, 192, `${info.date ?? ''} ${info.clock !== undefined ? clockText(info.clock + t) : ''}`, {size: 30})}
							{rec && <circle cx={1840} cy={160} r={10} fill="#ff2a2a" />}
							{hudText(1820, 172, 'LIVE', {size: 30, anchor: 'end'})}
						</g>
					)}
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------------------- replay / freeze / rewind -----
export const ReplayBadge: React.FC<{f: number; at?: number; speed?: string; label?: string; x?: number; y?: number}> = ({f, at = 0, speed = '×0,3', label = 'ПОВТОР', x = 960, y = 190}) => {
	if (f < at) return null;
	const p = pop(f, at, 12);
	// the width follows the words: about 0.72 em a capital at 50 px, 0.6 em a sign of the speed at 36 px
	const W = label.length * 36 + (speed ? speed.length * 22 + 30 : 0) + 56;
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-W / 2} y={-42} width={W} height={84} rx={16} fill={YEL} stroke={INK} strokeWidth={6} />
			<text x={-W / 2 + 28} y={18} fontFamily={HEAVY} fontWeight={900} fontSize={50} fill={INK}>
				{label}
			</text>
			{speed ? (
				<text x={W / 2 - 26} y={16} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={36} fill={RED}>
					{speed}
				</text>
			) : null}
		</g>
	);
};
export const FreezeBadge: React.FC<{f: number; at: number; label?: string; x?: number; y?: number}> = ({f, at, label = 'СТОП-КАДР', x = 960, y = 190}) => {
	if (f < at) return null;
	const p = pop(f, at, 12);
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<rect x={-200} y={-42} width={400} height={84} rx={16} fill="#fff" stroke={INK} strokeWidth={6} />
			<rect x={-170} y={-18} width={12} height={36} fill={INK} />
			<rect x={-150} y={-18} width={12} height={36} fill={INK} />
			<text x={20} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={46} fill={INK}>
				{label}
			</text>
		</g>
	);
};
// the lines of a fast rewind over the picture (k 0…1)
export const RewindLines: React.FC<{t: number; k: number}> = ({t, k}) =>
	k <= 0 ? null : (
		<g opacity={k}>
			{Array.from({length: 6}).map((_, i) => {
				const y = (rnd(Math.floor(t * 30) * 1.7 + i) * 1080 + t * 900 * (i + 1)) % 1080;
				return <rect key={i} x={0} y={y} width={1920} height={6 + rnd(i) * 14} fill="#ffffff" opacity={0.35} />;
			})}
			<g transform="translate(960,540)">
				<rect x={-150} y={-70} width={300} height={140} rx={24} fill="#000" opacity={0.5} />
				<path d="M -10,-40 L -90,0 L -10,40 Z M 80,-40 L 0,0 L 80,40 Z" fill="#fff" />
			</g>
		</g>
	);

// ------------------------------------------------------------------------------------------ the red marker -----
// paths drawn on by the analyst's marker: p 0…1 over all of them in turn
export const Marker: React.FC<{paths: string[]; p: number; color?: string; w?: number; o?: number}> = ({paths, p, color = RED, w = 9, o = 1}) => {
	if (p <= 0 || o <= 0) return null;
	const n = paths.length;
	return (
		<g opacity={o}>
			{paths.map((d, i) => {
				const q = Math.max(0, Math.min(1, p * n - i));
				if (q <= 0) return null;
				return <path key={i} d={d} pathLength={1} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - q} />;
			})}
		</g>
	);
};
export const ring = (x: number, y: number, rx: number, ry = rx) => `M ${x + rx},${y} A ${rx},${ry} 0 1 1 ${x + rx * 0.98},${y - ry * 0.2}`;
export const arrow = (pts: [number, number][], head = 34) => {
	const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0]},${q[1]}`).join(' ');
	const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
	const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
	const h1 = [b[0] - head * Math.cos(ang - 0.45), b[1] - head * Math.sin(ang - 0.45)];
	const h2 = [b[0] - head * Math.cos(ang + 0.45), b[1] - head * Math.sin(ang + 0.45)];
	return [d, `M ${h1[0]},${h1[1]} L ${b[0]},${b[1]} L ${h2[0]},${h2[1]}`];
};
export const curve = (a: [number, number], c: [number, number], b: [number, number]) => `M ${a[0]},${a[1]} Q ${c[0]},${c[1]} ${b[0]},${b[1]}`;
// the width of a line of the heavy face, in em (capitals ≈ 0.8, the wide ones ≈ 1, spaces and stops narrow)
export const textEm = (text: string) =>
	[...text].reduce((sum, ch) => sum + (ch === ' ' ? 0.32 : /[ШЩЖФЮЫМ]/.test(ch) ? 0.98 : /[.,:;!?«»"'()]/.test(ch) ? 0.4 : /[—–-]/.test(ch) ? 0.55 : /[0-9]/.test(ch) ? 0.66 : /[a-zа-яё]/.test(ch) ? 0.62 : 0.8), 0);
// a marker label: white letters on a red tag
export const Tag: React.FC<{f: number; at: number; x: number; y: number; text: string; bg?: string; color?: string; size?: number; rot?: number; to?: number}> = ({
	f,
	at,
	x,
	y,
	text,
	bg = RED,
	color = '#fff',
	size = 44,
	rot = -3,
	to,
}) => {
	if (f < at || (to !== undefined && f > to + 8)) return null;
	const p = pop(f, at, 12) * (to !== undefined ? interpolate(f, [to, to + 8], [1, 0], clamp) : 1);
	const w = textEm(text) * size + 44;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${p})`}>
			<rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.36} rx={12} fill={bg} stroke="#fff" strokeWidth={5} />
			<text x={0} y={size * 0.33} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={size} fill={color}>
				{text}
			</text>
		</g>
	);
};

// the analyst's loupe: a round window with the picture around (fx, fy) magnified LZ times (children — the same scene
// in 1920×1080; filter — the id of a grading filter to apply to it, e.g. a CCTV frame's grey), a line to the spot (tx, ty)
export const Loupe: React.FC<{
	id: string;
	f: number;
	at: number;
	fx: number;
	fy: number;
	lx: number;
	ly: number;
	r?: number;
	LZ?: number;
	tx: number;
	ty: number;
	bg?: string;
	filter?: string;
	children: React.ReactNode;
}> = ({id, f, at, fx, fy, lx, ly, r = 250, LZ = 4.2, tx, ty, bg = '#c9ccd0', filter, children}) => {
	if (f < at) return null;
	const p = c01s((f - at) / 10);
	const ang = Math.atan2(ty - ly, tx - lx);
	return (
		<g>
			<defs>
				<clipPath id={`${id}-loupe`}>
					<circle cx={lx} cy={ly} r={r * p} />
				</clipPath>
			</defs>
			<line x1={lx + Math.cos(ang) * r * p} y1={ly + Math.sin(ang) * r * p} x2={tx} y2={ty} stroke="#fff" strokeWidth={6} opacity={p} />
			<circle cx={tx} cy={ty} r={22} fill="none" stroke="#fff" strokeWidth={5} opacity={p} />
			<g clipPath={`url(#${id}-loupe)`}>
				<g filter={filter ? `url(#${filter})` : undefined}>
					<rect x={lx - r} y={ly - r} width={r * 2} height={r * 2} fill={bg} />
					<g transform={`translate(${lx},${ly}) scale(${LZ}) translate(${-fx},${-fy})`}>{children}</g>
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
const c01s = (v: number) => {
	const x = v < 0 ? 0 : v > 1 ? 1 : v;
	return x * x * (3 - 2 * x);
};

// ------------------------------------------------------------------------------------ the opening card -----
const MAPB: [number, number, number, number] = [140, 170, 1640, 646];
// the opening of a video: «ВИДЕО N» and the world map that flies to the place, a pin drops, the place's name, the
// date and the camera it was filmed with; out — when the card wipes away (the footage is under it)
export const CaseCard: React.FC<{f: number; n: number; place: Place7; name: string; date: string; cam: CamKind; pinAt: number; dateAt: number; out: number; zoom?: number}> = ({
	f,
	n,
	place,
	name,
	date,
	cam,
	pinAt,
	dateAt,
	out,
	zoom = 2.6,
}) => {
	if (f > out + 14) return null;
	const [px, py] = proj(PLACES7[place], MAPB);
	const z = interpolate(f, [pinAt - 30, pinAt + 6], [1, zoom], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const k = (z - 1) / (zoom - 1);
	const sx = px + (960 - px) * k;
	const sy = py + (520 - py) * k;
	const wipe = interpolate(f, [out, out + 14], [0, 1], {...clamp, easing: (t) => t * t});
	const clip = wipe > 0 ? `inset(0 0 0 ${wipe * 100}%)` : undefined;
	return (
		<AbsoluteFill style={{clipPath: clip, WebkitClipPath: clip}}>
			<AbsoluteFill style={{background: '#f3ead6'}} />
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${sx - z * px},${sy - z * py}) scale(${z})`}>
					<WorldMap box={MAPB} />
					<Pin x={px} y={py} s={1.2 / z} p={interpolate(f, [pinAt, pinAt + 10], [0, 1], clamp)} />
				</g>
			</svg>
			<div
				style={{
					position: 'absolute',
					left: 80,
					top: 70,
					transform: `scale(${pop(f, 2, 12)})`,
					transformOrigin: 'left center',
					fontFamily: HEAVY,
					fontWeight: 900,
					fontSize: 96,
					color: '#fff',
					background: INK,
					padding: '6px 34px 12px',
					borderRadius: 22,
					whiteSpace: 'nowrap',
					boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
				}}
			>
				ВИДЕО <span style={{color: YEL}}>{n}</span>
			</div>
			{f >= pinAt + 6 && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 560,
						transform: `translate(-50%,0) scale(${pop(f, pinAt + 6, 12)})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 70,
						color: '#fff',
						background: RED,
						padding: '4px 30px 10px',
						borderRadius: 18,
						border: '6px solid #fff',
						whiteSpace: 'nowrap',
						boxShadow: '0 10px 24px rgba(0,0,0,0.3)',
					}}
				>
					{name}
				</div>
			)}
			{f >= dateAt && (
				<div
					style={{
						position: 'absolute',
						right: 90,
						top: 84,
						transform: `scale(${pop(f, dateAt, 12)}) rotate(3deg)`,
						transformOrigin: 'right center',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 58,
						color: INK,
						background: '#fff',
						padding: '8px 30px 12px',
						borderRadius: 16,
						border: `6px solid ${INK}`,
						whiteSpace: 'nowrap',
						boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
					}}
				>
					{date}
				</div>
			)}
			{f >= dateAt + 8 && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 700,
						transform: `translate(-50%,0) scale(${pop(f, dateAt + 8, 12)})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 40,
						color: '#fff',
						background: 'rgba(0,0,0,0.72)',
						padding: '6px 26px 10px',
						borderRadius: 14,
						whiteSpace: 'nowrap',
					}}
				>
					{KIND_NAME[cam]}
				</div>
			)}
			{wipe > 0 && <div style={{position: 'absolute', left: `${wipe * 100}%`, top: 0, width: 14, height: 1080, marginLeft: -7, background: INK}} />}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------ Гога's reaction window -----
// a round window in a corner of the footage with Гога watching (his face and hands); p — how far it has popped in
export const GogaPip: React.FC<{id: string; f: number; p: number; face: YouFace; x?: number; y?: number; r?: number; armL?: ChobyPose | ArmSpec; armR?: ChobyPose | ArmSpec; blink?: number; tilt?: number}> = ({
	id,
	f,
	p,
	face,
	x = 1700,
	y = 760,
	r = 150,
	armL,
	armR,
	blink,
	tilt = 0,
}) => {
	if (p <= 0.01) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<defs>
				<clipPath id={`${id}-pip`}>
					<circle cx={0} cy={0} r={r} />
				</clipPath>
			</defs>
			<circle cx={0} cy={6} r={r + 8} fill="#000" opacity={0.3} />
			<circle cx={0} cy={0} r={r} fill="#f3e6cc" />
			<g clipPath={`url(#${id}-pip)`}>
				<You x={0} y={r * 2.35} s={r / 205} f={f} bust face={face} armL={armL ?? 'down'} armR={armR ?? 'down'} blink={blink} tilt={tilt} />
			</g>
			<circle cx={0} cy={0} r={r} fill="none" stroke="#fff" strokeWidth={10} />
			<circle cx={0} cy={0} r={r + 5} fill="none" stroke={INK} strokeWidth={3} />
		</g>
	);
};

// ----------------------------------------------------------------------------------- the slides on the TV -----
// a rule slide (drawn in 1920×1080, shown on the classroom TV): the red header, an icon (svg around 0, 0, about
// ±300), and up to three lines that appear one by one
export const RuleSlide: React.FC<{f: number; k: number; title?: string; lines: {at: number; text: string; red?: boolean}[]; icon?: React.ReactNode; iconAt?: number}> = ({f, k, title, lines, icon, iconAt = 0}) => (
	<g>
		<rect x={0} y={0} width={1920} height={1080} fill="#fbf7ee" />
		<rect x={0} y={0} width={1920} height={190} fill={RED} />
		<text x={960} y={132} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={110} fill="#fff">
			{title ?? `ПРАВИЛО №${k}`}
		</text>
		{icon && f >= iconAt && <g transform={`translate(430,620) scale(${pop(f, iconAt, 12)})`}>{icon}</g>}
		{lines.map((l, i) =>
			f < l.at ? null : (
				<g key={i} transform={`translate(${icon ? 1310 : 960},${380 + i * 210 - (lines.length - 1) * 40}) scale(${pop(f, l.at, 12)})`}>
					<text x={0} y={0} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={l.text.length > 18 ? 78 : 96} fill={l.red ? RED : INK}>
						{l.text}
					</text>
				</g>
			),
		)}
	</g>
);
