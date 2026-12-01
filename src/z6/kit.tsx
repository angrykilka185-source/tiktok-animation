// «5 человек, которые пережили невозможное» — the shared set: what the stories share (the stage, the camera, chips,
// plaques; the water of «утонуть»), the opening card of each story (the world map flies to the place, a pin drops, the
// date), the story badge with its counter (top left), name tags, round close-ups, a memory bubble, X-ray panels of the
// injuries, and small things: a bag of sweets, a radio, a wristwatch, a water bottle, a film clapper, a book.
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {HEAVY} from '../components/Overlays';
import {INK, RED, YEL} from '../z1/kit';
import {Pin, PLACES, proj, WorldMap} from './map';

export {BigTitle, camAt, camT, ColdGrade, Flash, ICE, INK, Layer, mix, Plaque, RED, rnd, Stage16, YEL} from '../z1/kit';
export {Chip} from '../z2/kit';
export {Vig} from '../z3/kit';
export {Bubbles, Ripples, Sky, Splash, Stopwatch, StormSea, surfPath, surfY, WaterBody, WaterFront} from '../z5/kit';
export {HEAVY};

export const ss = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(f, [a, b], [v0, v1], clamp);
export const sm = (f: number, a: number, b: number, v0 = 0, v1 = 1) => v0 + (v1 - v0) * ss((f - a) / (b - a));
// a camera shake that dies down (frames since the hit)
// (slow enough not to strobe: about a quarter turn of the phase a frame, not a flip every frame)
export const shake = (f: number, at: number, k = 1, len = 18) => {
	const t = f - at;
	if (t < 0 || t > len) return [0, 0];
	const a = (1 - t / len) * 16 * k;
	return [Math.sin(t * 1.6) * a, Math.cos(t * 2.1) * a * 0.7];
};
export const GREEN = '#3aa86a';
export const BLUE = '#2f86e0';
export const ORANGE = '#f08a2a';

// ------------------------------------------------------------------------------------------ the story card -----
export type PlaceKey = keyof typeof PLACES;
// the opening of a story: «ИСТОРИЯ N» and the world map that flies to the place, a pin drops, the place's name and
// the date; out — when the card wipes away (the shot's own picture is under it)
const MAP: [number, number, number, number] = [140, 170, 1640, 646];
export const StoryCard: React.FC<{f: number; n: number; place: PlaceKey; name: string; date: string; pinAt: number; dateAt: number; out: number; zoom?: number}> = ({
	f,
	n,
	place,
	name,
	date,
	pinAt,
	dateAt,
	out,
	zoom = 2.6,
}) => {
	if (f > out + 14) return null;
	const [px, py] = proj(PLACES[place], MAP);
	const z = interpolate(f, [pinAt - 30, pinAt + 6], [1, zoom], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	// the pin moves from where it is on the map to the middle of the frame as the map zooms in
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
					<WorldMap box={MAP} />
					<Pin x={px} y={py} s={1.2 / z} p={interpolate(f, [pinAt, pinAt + 10], [0, 1], clamp)} />
				</g>
			</svg>
			{/* the title */}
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
				ИСТОРИЯ <span style={{color: YEL}}>{n}</span>
			</div>
			{/* the place's name under the pin, the date */}
			{f >= pinAt + 6 && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 520 + 40,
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
			{wipe > 0 && <div style={{position: 'absolute', left: `${wipe * 100}%`, top: 0, width: 14, height: 1080, marginLeft: -7, background: INK}} />}
		</AbsoluteFill>
	);
};

// --------------------------------------------------------------------------------------------- the story HUD -----
// the story badge (top left): the number, the name of the place, the icon; a counter under it (days / hours)
// counter: keys [frame, value] — the value rolls to each new key over 20 frames (lerp: it runs evenly from one key to
// the next instead, e.g. the altitude while falling); from / to — when the counter shows
export type HudStory = {n: number; label: string; color: string; from: number; to: number; counter?: {keys: [number, number][]; fmt: (v: number) => string; from?: number; to?: number; lerp?: boolean}};
export const StoryHud: React.FC<{f: number; stories: HudStory[]}> = ({f, stories}) => {
	const idx = stories.findIndex((s) => f >= s.from && f < s.to);
	if (idx < 0) return null;
	const st = stories[idx];
	const prevSt = idx > 0 ? stories[idx - 1] : undefined;
	const next = stories[idx + 1];
	const cont = prevSt && prevSt.n === st.n && prevSt.to === st.from; // the same story goes on: no new pop
	const inP = cont ? 1 : pop(f, st.from, 12);
	const outK = next && next.n === st.n && next.from === st.to ? 1 : interpolate(f, [st.to - 10, st.to], [1, 0], clamp);
	const c = st.counter;
	let val: number | null = null;
	let bump = 0;
	if (c && f >= (c.from ?? c.keys[0][0]) && (c.to === undefined || f < c.to)) {
		let i = 0;
		while (i + 1 < c.keys.length && f >= c.keys[i + 1][0]) i++;
		const [k0, v0] = c.keys[i];
		if (c.lerp) {
			const k1 = c.keys[i + 1];
			val = k1 ? Math.round(v0 + (k1[1] - v0) * Math.max(0, Math.min(1, (f - k0) / (k1[0] - k0)))) : v0;
		} else {
			const prev = i > 0 ? c.keys[i - 1][1] : v0;
			const t = Math.min(1, (f - k0) / 20);
			val = Math.round(prev + (v0 - prev) * (t * t * (3 - 2 * t)));
			bump = f - k0 < 20 ? Math.exp(-(f - k0) / 6) : 0;
		}
	}
	return (
		<div style={{position: 'absolute', left: 36, top: 30, transform: `scale(${inP * outK})`, transformOrigin: 'left top'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(14,16,24,0.88)', borderRadius: 20, padding: '8px 22px 8px 8px', boxShadow: '0 8px 22px rgba(0,0,0,0.35)'}}>
				<div style={{width: 58, height: 58, borderRadius: 14, background: st.color, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 40, lineHeight: '60px', textAlign: 'center'}}>{st.n}</div>
				<div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 36, color: '#fff', whiteSpace: 'nowrap', letterSpacing: 1}}>{st.label}</div>
			</div>
			{val !== null && c && (
				<div
					style={{
						marginTop: 10,
						display: 'inline-block',
						background: '#fff',
						color: INK,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 40,
						padding: '4px 20px 6px',
						borderRadius: 14,
						border: `5px solid ${st.color}`,
						whiteSpace: 'nowrap',
						transform: `scale(${1 + bump * 0.25})`,
						transformOrigin: 'left center',
						boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
					}}
				>
					{c.fmt(val)}
				</div>
			)}
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- labels -----
// a name tag over a person (x, y — where the pointer points: above the head)
export const NameTag: React.FC<{f: number; at: number; x: number; y: number; name: string; sub?: string; color?: string; to?: number; size?: number}> = ({f, at, x, y, name, sub, color = INK, to, size = 44}) => {
	if (f < at || (to !== undefined && f > to + 10)) return null;
	const p = pop(f, at, 12) * (to !== undefined ? interpolate(f, [to, to + 10], [1, 0], clamp) : 1);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{background: '#fff', border: `6px solid ${color}`, borderRadius: 18, padding: '6px 22px 8px', textAlign: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.3)', whiteSpace: 'nowrap'}}>
				<div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: size, color: INK, lineHeight: 1.05}}>{name}</div>
				{sub && <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: size * 0.6, color, lineHeight: 1.1, marginTop: 2}}>{sub}</div>}
			</div>
			<div style={{width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `18px solid ${color}`}} />
		</div>
	);
};
// a big word that pops in the middle of the frame (with an outline)
export const Big: React.FC<{f: number; at: number; text: string; x?: number; y?: number; size?: number; color?: string; to?: number; rot?: number}> = ({
	f,
	at,
	text,
	x = 960,
	y = 420,
	size = 150,
	color = '#fff',
	to,
	rot = 0,
}) => {
	if (f < at || (to !== undefined && f > to + 10)) return null;
	const p = pop(f, at, 12) * (to !== undefined ? interpolate(f, [to, to + 10], [1, 0], clamp) : 1);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${p})`,
				fontFamily: HEAVY,
				fontWeight: 900,
				fontSize: size,
				color,
				whiteSpace: 'nowrap',
				textShadow: '0 10px 0 rgba(0,0,0,0.35), 6px 6px 0 #12141c, -6px 6px 0 #12141c, 6px -6px 0 #12141c, -6px -6px 0 #12141c',
				lineHeight: 1,
			}}
		>
			{text}
		</div>
	);
};

// ------------------------------------------------------------------------------------------ insets & memory -----
// a round close-up (svg): the content is drawn around (0, 0) and scaled by s; p — how far it has popped in
export const Inset: React.FC<{id: string; x: number; y: number; r: number; p: number; s?: number; bg?: string; ring?: string; children: React.ReactNode}> = ({
	id,
	x,
	y,
	r,
	p,
	s = 1,
	bg = '#ffffff',
	ring = '#ffffff',
	children,
}) =>
	p <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${p})`}>
			<defs>
				<clipPath id={`${id}-in`}>
					<circle cx={0} cy={0} r={r} />
				</clipPath>
			</defs>
			<circle cx={8} cy={14} r={r + 12} fill="#000" opacity={0.3} />
			<circle cx={0} cy={0} r={r} fill={bg} />
			<g clipPath={`url(#${id}-in)`}>
				<g transform={`scale(${s})`}>{children}</g>
			</g>
			<circle cx={0} cy={0} r={r} fill="none" stroke={ring} strokeWidth={12} />
		</g>
	);
// a memory: a soft cloud with a sepia picture inside (children around (0, 0)); tail — where it comes from (the head)
export const Memory: React.FC<{id: string; x: number; y: number; w: number; h: number; p: number; tail: [number, number]; children: React.ReactNode; s?: number}> = ({id, x, y, w, h, p, tail, children, s = 1}) => {
	if (p <= 0.01) return null;
	const blobs: [number, number, number][] = [];
	const N = 10;
	for (let i = 0; i < N; i++) {
		const a = (i / N) * Math.PI * 2;
		blobs.push([Math.cos(a) * w * 0.42, Math.sin(a) * h * 0.4, Math.min(w, h) * 0.22]);
	}
	const cloud = (
		<>
			<ellipse cx={0} cy={0} rx={w * 0.44} ry={h * 0.42} />
			{blobs.map(([bx, by, br], k) => (
				<circle key={k} cx={bx} cy={by} r={br} />
			))}
		</>
	);
	const [tx, ty] = tail;
	return (
		<g>
			{[0.25, 0.5, 0.72].map((t, k) => (
				<circle key={k} cx={tx + (x - tx) * t} cy={ty + (y - ty) * t} r={(8 + k * 7) * p} fill="#fbf3e2" stroke="#8a6a44" strokeWidth={4} opacity={Math.min(1, p * 2)} />
			))}
			<g transform={`translate(${x},${y}) scale(${p})`}>
				<defs>
					<clipPath id={`${id}-mem`}>{cloud}</clipPath>
				</defs>
				<g fill="#8a6a44" transform="translate(0,0) scale(1.03)">
					{cloud}
				</g>
				<g fill="#fbf3e2">{cloud}</g>
				<g clipPath={`url(#${id}-mem)`}>
					<g transform={`scale(${s})`}>{children}</g>
					<rect x={-w} y={-h} width={w * 2} height={h * 2} fill="#d8a860" opacity={0.42} style={{mixBlendMode: 'multiply'}} />
					<rect x={-w} y={-h} width={w * 2} height={h * 2} fill="#fff4dc" opacity={0.25} />
				</g>
			</g>
		</g>
	);
};
// an X-ray panel (svg, centre x, y; 360 × 420): the bones of `part` with a red crack (crack 0…1)
export const Xray: React.FC<{x: number; y: number; p: number; part: 'leg' | 'spine' | 'collar'; crack: number; label?: string; s?: number}> = ({x, y, p, part, crack, label, s = 1}) => {
	if (p <= 0.01) return null;
	const bone = '#e6f4ff';
	const B = (d: string, w = 26) => (
		<g>
			<path d={d} stroke="#9fc8e8" strokeWidth={w + 10} fill="none" strokeLinecap="round" opacity={0.35} />
			<path d={d} stroke={bone} strokeWidth={w} fill="none" strokeLinecap="round" />
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) scale(${p * s})`}>
			<rect x={-180} y={-210} width={360} height={420} rx={26} fill="#0c1a2e" stroke="#ffffff" strokeWidth={10} />
			<rect x={-160} y={-190} width={320} height={380} rx={14} fill="#12284a" />
			{part === 'leg' && (
				<g>
					{B('M -20,-170 L -10,-20', 34)}
					<ellipse cx={-8} cy={-6} rx={36} ry={24} fill={bone} />
					{B('M -14,20 L -18,170', 26)}
					{B('M 18,24 L 22,170', 14)}
					{crack > 0 && <path d="M -44,80 L -14,70 L -26,96 L 6,88" stroke="#ff3b30" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 * (1 - crack)} />}
				</g>
			)}
			{part === 'spine' && (
				<g>
					{Array.from({length: 8}).map((_, i) => (
						<g key={i}>
							<rect x={-34} y={-170 + i * 44} width={68} height={32} rx={10} fill={bone} />
							<rect x={-10} y={-140 + i * 44} width={20} height={14} fill="#9fc8e8" opacity={0.5} />
						</g>
					))}
					{crack > 0 && (
						<path d="M -60,44 L -10,30 L -24,60 L 40,46" stroke="#ff3b30" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={160} strokeDashoffset={160 * (1 - crack)} />
					)}
				</g>
			)}
			{part === 'collar' && (
				<g>
					{B('M -140,-60 Q -60,-90 0,-70', 20)}
					{B('M 140,-60 Q 60,-90 0,-70', 20)}
					{Array.from({length: 5}).map((_, i) => (
						<path key={i} d={`M -12,${-40 + i * 40} Q -110,${-30 + i * 44} -130,${10 + i * 44}`} stroke={bone} strokeWidth={12} fill="none" opacity={0.7} />
					))}
					{Array.from({length: 5}).map((_, i) => (
						<path key={`r${i}`} d={`M 12,${-40 + i * 40} Q 110,${-30 + i * 44} 130,${10 + i * 44}`} stroke={bone} strokeWidth={12} fill="none" opacity={0.7} />
					))}
					<rect x={-10} y={-60} width={20} height={240} rx={8} fill={bone} />
					{crack > 0 && (
						<path d="M -96,-104 L -84,-72 L -100,-60 L -86,-34" stroke="#ff3b30" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 * (1 - crack)} />
					)}
				</g>
			)}
			{label && (
				<text x={0} y={250} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#ffffff" stroke="#0c1a2e" strokeWidth={10} paintOrder="stroke">
					{label}
				</text>
			)}
		</g>
	);
};

// -------------------------------------------------------------------------------------------- small things -----
// a paper bag of sweets (n sweets left)
export const CandyBag: React.FC<{x: number; y: number; s?: number; n?: number; rot?: number}> = ({x, y, s = 1, n = 6, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -70,-120 L 70,-120 L 84,0 L -84,0 Z" fill="#f0e2c0" stroke="#c8a878" strokeWidth={5} />
		<path d="M -70,-120 L -60,-140 L 60,-140 L 70,-120 Z" fill="#e0ccA0" />
		{Array.from({length: n}).map((_, i) => {
			const cx = -40 + (i % 3) * 40;
			const cy = -150 - Math.floor(i / 3) * 26;
			const col = ['#e8352e', '#3aa86a', '#f0c330', '#2f86e0', '#d65ab0', '#f08a2a'][i % 6];
			return (
				<g key={i} transform={`translate(${cx},${cy}) rotate(${i * 37})`}>
					<path d="M -26,-10 L -16,0 L -26,10 Z M 26,-10 L 16,0 L 26,10 Z" fill={col} />
					<ellipse cx={0} cy={0} rx={18} ry={12} fill={col} />
					<ellipse cx={-5} cy={-4} rx={6} ry={3} fill="#fff" opacity={0.5} />
				</g>
			);
		})}
		<text x={0} y={-44} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={28} fill="#a8784a">
			КОНФЕТЫ
		</text>
	</g>
);
// a radio set crossed out
export const RadioX: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<circle cx={0} cy={0} r={110} fill="#fff" stroke={INK} strokeWidth={10} />
		<rect x={-60} y={-30} width={120} height={80} rx={12} fill="#5a6066" />
		<circle cx={-26} cy={10} r={18} fill="#2c2f36" />
		<rect x={6} y={-6} width={40} height={10} rx={4} fill="#9fd8ff" />
		<line x1={30} y1={-30} x2={50} y2={-80} stroke="#5a6066" strokeWidth={6} />
		<line x1={-78} y1={-78} x2={78} y2={78} stroke={RED} strokeWidth={16} strokeLinecap="round" />
	</g>
);
// a wristwatch, big (t — minutes 0…60 on the dial's red sweep), the face up
export const Watch: React.FC<{x: number; y: number; s?: number; mins: number; color?: string; label?: string}> = ({x, y, s = 1, mins, color = RED, label}) => {
	const a = (mins / 60) * Math.PI * 2;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<rect x={-60} y={-200} width={120} height={400} rx={30} fill="#3a3f47" />
			<circle cx={0} cy={0} r={130} fill="#c8ccd0" />
			<circle cx={0} cy={0} r={112} fill="#ffffff" />
			{mins > 0 && <path d={`M 0,0 L 0,-100 A 100,100 0 ${mins > 30 ? 1 : 0} 1 ${Math.sin(a) * 100},${-Math.cos(a) * 100} Z`} fill={color} opacity={0.3} />}
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={0} y1={-100} x2={0} y2={-86} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={Math.sin(a) * 90} y2={-Math.cos(a) * 90} stroke={color} strokeWidth={8} strokeLinecap="round" />
			<circle cx={0} cy={0} r={10} fill={INK} />
			{label && (
				<text x={0} y={60} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill={INK}>
					{label}
				</text>
			)}
		</g>
	);
};
// a plastic water bottle, level 0…1
export const Bottle: React.FC<{x: number; y: number; s?: number; level?: number; rot?: number}> = ({x, y, s = 1, level = 0.5, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-50} y={-200} width={100} height={200} rx={24} fill="#dff4ff" stroke="#8ac0e0" strokeWidth={6} />
		{level > 0 && <rect x={-44} y={-6 - 188 * level} width={88} height={188 * level} rx={18} fill="#4aa8e8" opacity={0.8} />}
		<rect x={-24} y={-240} width={48} height={44} rx={8} fill="#2f86e0" />
		<rect x={-50} y={-130} width={100} height={46} fill="#ffffff" opacity={0.7} />
	</g>
);
// a film clapperboard with a title
export const Clapper: React.FC<{x: number; y: number; s?: number; title: string; open?: number}> = ({x, y, s = 1, title, open = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-200} y={-100} width={400} height={220} rx={10} fill="#22252b" />
		<text x={0} y={36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={50} fill="#ffffff">
			{title}
		</text>
		<g transform={`rotate(${-open * 25} -200 -100)`}>
			<rect x={-200} y={-150} width={400} height={50} rx={6} fill="#ffffff" />
			{Array.from({length: 6}).map((_, i) => (
				<path key={i} d={`M ${-180 + i * 70},-150 l 40,0 l -30,50 l -40,0 Z`} fill="#22252b" />
			))}
		</g>
	</g>
);
export const _K = {interpolate};
