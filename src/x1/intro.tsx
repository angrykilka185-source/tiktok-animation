// The channel's own intro (≈ 7 s), right after «Сегодня — факты…», before the first fact. It opens in a yellow ring over
// the last picture: Чоби reads something on his phone, his eyes grow, the jaw drops (the phone flies off, the hands go to
// the cheeks), the top of his skull pops off like a lid — cap and all — and the facts burst out of his head at the camera
// in a beam of light (a shark, a rocket, an octopus, a planet…), a giant «?!» flies into the lens, a white flash, and the
// name: CHOBI, the «O» a yellow disc with his face, the channel's slogan under it; he winks. The way out is no cut: the
// face sinks into the «O», the camera dives into it, and through it opens the first fact (the intro's last OUT_LEN frames
// lie over the video). Our own: the host, the sounds (scripts/make-intro-sfx.mjs) and the look are the channel's — no
// tunnel, no other channel's character or logo.
// Preview: npx remotion render FaktyIntro out/fakty-intro.mp4   (the picture and its sound)
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BONE, BONE_D, BONE_SH, Choby, Mortarboard, mixArm, type ArmSpec} from '../components/Choby';
import {EmoG} from './anim';
import {c01, ease, sp} from './kit';

// the intro takes INTRO_LEN frames; the video waits INTRO_GAP of them — the last OUT_LEN lie over the next picture
export const INTRO_LEN = 222;
export const OUT_LEN = 18;
export const INTRO_GAP = INTRO_LEN - OUT_LEN;
const YEL = '#ffd60a';
const INK = '#111111';
const DISPLAY = "'Inter Display', 'Inter', sans-serif";

// the beats (frames of the intro)
const IN_LEN = 10; // a yellow ring opens from the middle over the last picture
const T_DING = 6; // the phone buzzes
const T_UP = 26; // he looks up from the phone
const T_DROP = 34; // the jaw drops
const T_POP = 50; // the top of the skull pops off
const T_LAST = 134; // the giant «?!» leaves his head
const T_FLASH = 144; // white
const T_LOGO = 147; // the name
const T_OUT = INTRO_GAP; // the dive into the «O»

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
	const x = c01(t);
	return x * x * (3 - 2 * x);
};
const hash = (i: number, k: number) => {
	const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return v - Math.floor(v);
};
const kick = (f: number, at: number, a: number, tau: number) => (f < at ? 0 : a * Math.exp(-(f - at) / tau));

// Чоби on the stage (world units = px before the camera): feet at (CX, CY), scale S; the lid is cut off at YCUT (his units)
const CX = 960;
const CY = 1350;
const S = 1.5;
const YCUT = -630;
const HOLE: [number, number] = [CX, CY + YCUT * S]; // where the facts come out (world)
const HEAD: [number, number] = [CX, CY - 560 * S];

// the camera: zoom z around the focus point, plus shake
const camAt = (f: number) => {
	let z: number;
	let fy: number;
	if (f < T_DROP) {
		z = lerp(1, 1.08, smooth(f / (T_DROP - 2)));
		fy = 520;
	} else if (f < T_POP) {
		z = lerp(1.08, 1.3, sp(f, T_DROP, 260));
		fy = 520;
	} else if (f < T_LAST) {
		const t = ease((f - T_POP) / 9);
		z = lerp(1.3, 0.9, t) + 0.08 * smooth((f - T_POP - 9) / (T_LAST - T_POP - 9));
		fy = lerp(520, 362, t);
	} else {
		const t = c01((f - T_LAST) / (T_FLASH - T_LAST + 2));
		z = lerp(0.98, 1.45, t * t);
		fy = lerp(362, HOLE[1], t);
	}
	const amp = kick(f, T_DROP, 14, 5) + kick(f, T_POP, 30, 9) + (f > T_POP && f < T_LAST ? 5 : 0) + kick(f, T_FLASH - 1, 24, 5);
	const sx = amp * 0.6 * (Math.sin(f * 2.3) + 0.6 * Math.sin(f * 5.1 + 1));
	const sy = amp * 0.6 * (Math.cos(f * 2.9) + 0.5 * Math.sin(f * 4.3 + 2));
	return {z, fy, sx, sy};
};

// ------------------------------------------------------------------------------------------------- the background
type Doodle = {x: number; y: number; r: number; s: number; k: string};
const DOODLES: Doodle[] = [
	{x: 170, y: 190, r: -12, s: 1, k: '?'},
	{x: 1730, y: 230, r: 14, s: 1.1, k: '!'},
	{x: 300, y: 820, r: 8, s: 0.9, k: 'atom'},
	{x: 1640, y: 860, r: -10, s: 1, k: 'E=mc²'},
	{x: 520, y: 150, r: 10, s: 0.8, k: 'star'},
	{x: 1420, y: 120, r: -6, s: 0.9, k: '2+2=5?'},
	{x: 120, y: 520, r: 4, s: 0.9, k: 'π'},
	{x: 1830, y: 560, r: -8, s: 0.9, k: '?'},
	{x: 700, y: 960, r: -14, s: 0.8, k: 'bolt'},
	{x: 1260, y: 980, r: 10, s: 0.8, k: 'star'},
	{x: 1880, y: 980, r: 6, s: 0.8, k: '°C'},
	{x: 60, y: 1000, r: -6, s: 0.8, k: '!'},
];
const DoodleG: React.FC<{d: Doodle; f: number; op: number}> = ({d, f, op}) => {
	const y = d.y - f * 0.35;
	const r = d.r + Math.sin(f / 20 + d.x) * 4;
	const stroke = {stroke: '#eef3ea', strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	let body: React.ReactNode;
	if (d.k === 'atom')
		body = (
			<g {...stroke}>
				{[0, 60, 120].map((a) => (
					<ellipse key={a} rx={70} ry={26} transform={`rotate(${a})`} />
				))}
				<circle r={9} fill="#eef3ea" />
			</g>
		);
	else if (d.k === 'star') body = <path d="M 0,-50 L 13,-16 L 50,-14 L 21,9 L 31,46 L 0,25 L -31,46 L -21,9 L -50,-14 L -13,-16 Z" {...stroke} />;
	else if (d.k === 'bolt') body = <path d="M 14,-56 L -24,6 L 2,6 L -12,56 L 28,-8 L 2,-8 Z" {...stroke} />;
	else
		body = (
			<text textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY} fontWeight={800} fontSize={d.k.length > 2 ? 62 : 110} {...stroke} strokeWidth={4}>
				{d.k}
			</text>
		);
	return (
		<g transform={`translate(${d.x},${y}) rotate(${r}) scale(${d.s})`} opacity={op}>
			{body}
		</g>
	);
};

const Backdrop: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #2c4380 0%, #15224a 48%, #070c1c 100%)'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			{DOODLES.map((d, i) => (
				<DoodleG key={i} d={d} f={f} op={0.16} />
			))}
		</svg>
	</AbsoluteFill>
);

// yellow rays turning around (x, y)
const Rays: React.FC<{x: number; y: number; rot: number; op: number; n?: number}> = ({x, y, rot, op, n = 16}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`} opacity={op}>
		{Array.from({length: n}, (_, i) => {
			const a = ((i * 360) / n) * (Math.PI / 180);
			const b = (((i + 0.5) * 360) / n) * (Math.PI / 180);
			return <path key={i} d={`M 0,0 L ${Math.cos(a) * 2600},${Math.sin(a) * 2600} L ${Math.cos(b) * 2600},${Math.sin(b) * 2600} Z`} fill={YEL} />;
		})}
	</g>
);

// ------------------------------------------------------------------------------------------------------ Чоби
// the phone in his hand, its back to us (his units, around the hand)
const PHONE_BACK = (
	<g>
		<rect x={-30} y={-96} width={60} height={112} rx={13} fill="#22252e" stroke="#5b616d" strokeWidth={4} />
		<rect x={-22} y={-88} width={24} height={30} rx={8} fill="#343944" />
		<circle cx={-10} cy={-80} r={5} fill="#0b0d12" />
		<circle cx={-10} cy={-66} r={5} fill="#0b0d12" />
		<rect x={-34} y={-100} width={68} height={120} rx={16} fill="none" stroke="#9fd3ff" strokeWidth={3} opacity={0.5} />
	</g>
);
// the phone's face (world px), as it flies off: a bright screen with «?!»
const PhoneFront: React.FC<{x: number; y: number; rot: number; s: number}> = ({x, y, rot, s}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-50} y={-92} width={100} height={184} rx={20} fill="#22252e" stroke="#5b616d" strokeWidth={5} />
		<rect x={-41} y={-80} width={82} height={160} rx={10} fill="#eaf5ff" />
		<text x={0} y={22} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={70} fill="#ff2d3a">
			?!
		</text>
	</g>
);

const sideOf = (a: ArmSpec): ArmSpec => ({...a, el: [-a.el[0], a.el[1]], ha: [-a.ha[0], a.ha[1]], hang: -(a.hang ?? 0)});
const HOLD: ArmSpec = {el: [134, -298], ha: [70, -336], hang: 180, fist: true, item: PHONE_BACK, itemAng: -6};
const REST: ArmSpec = {el: [86, -300], ha: [90, -226]};
const CHEEK: ArmSpec = {el: [150, -380], ha: [112, -486], hang: 196, front: true}; // a palm on the cheek: «ой!»
const FLING: ArmSpec = {el: [196, -430], ha: [300, -540], hang: 238}; // flung out: «мозг взорвался»
// the arm (viewer's right; the left is mirrored) at frame f
const armAt = (f: number, side: 1 | -1): ArmSpec => {
	const m = (a: ArmSpec) => (side > 0 ? a : sideOf(a));
	const tw = f >= T_POP ? Math.sin(f * 1.9 + side) * 10 : 0;
	if (f < T_DROP) return side > 0 ? HOLD : m(REST);
	if (f < T_POP) return mixArm(side > 0 ? {...HOLD, item: undefined} : m(REST), m(CHEEK), smooth((f - T_DROP) / 4));
	const fl = m(FLING);
	return mixArm(m(CHEEK), {...fl, ha: [fl.ha[0], fl.ha[1] + tw]}, smooth((f - T_POP) / 4));
};

// the skull's top (his units): the dome above YCUT with its shading, and the mortarboard on it
const Lid: React.FC = () => (
	<g>
		<g clipPath="url(#inLid)">
			<path d="M -150,-560 C -150,-650 -85,-698 0,-698 C 85,-698 150,-650 150,-560 Z" fill={BONE} stroke={BONE_D} strokeWidth={6} />
			<path d="M 0,-698 C 85,-698 150,-650 150,-560 L 0,-560 Z" fill={BONE_SH} />
			<ellipse cx={-70} cy={-650} rx={34} ry={16} fill="#fff" opacity={0.5} transform="rotate(-22 -70 -650)" />
		</g>
		<ellipse cx={0} cy={YCUT} rx={134} ry={12} fill={BONE_D} />
		<Mortarboard />
	</g>
);

const ChobiStage: React.FC<{f: number}> = ({f}) => {
	const popped = f >= T_POP;
	const look: [number, number] = f < T_UP ? [0.28, 0.78] : f < T_UP + 4 ? [lerp(0.28, 0, (f - T_UP) / 4), lerp(0.78, 0, (f - T_UP) / 4)] : [Math.sin(f * 1.3) * (popped ? 0.15 : 0), 0];
	const eyeS = f < T_DROP ? lerp(1, 1.1, smooth((f - T_DING - 4) / (T_UP - T_DING - 4))) : lerp(1.1, 1.32, sp(f, T_DROP, 300)) + (popped ? Math.sin(f * 2.1) * 0.03 : 0);
	const gape = f < T_DROP ? 0 : 150 * sp(f, T_DROP, 260) + (popped ? Math.sin(f * 1.7) * 6 : 0);
	const jaw = f < T_UP + 2 ? 0.15 : f < T_DROP ? 0.55 : 0.2;
	// he nods a little as he reads, then tilts his head at what he has read
	const nod = 2.5 * Math.sin(f / 5) * (1 - smooth((f - T_UP + 6) / 6));
	const tilt = nod + (f < T_DROP ? -5 * smooth((f - T_UP) / 5) : f < T_POP ? -5 * (1 - smooth((f - T_DROP) / 8)) : 0);
	// the cap jumps before it goes, the lid flies off after
	const capHop = f >= T_POP - 7 && f < T_POP ? [Math.sin(f * 3) * 4, -14 * Math.abs(Math.sin((f - T_POP) * 1.2)), Math.sin(f * 2.4) * 6] : [0, 0, 0];
	const g = f - T_POP;
	const beam = popped ? ease(g / 5) : 0;
	const flick = 0.82 + 0.12 * Math.sin(f * 1.7) + 0.06 * Math.sin(f * 4.1);
	const body = (
		<Choby
			x={0}
			y={0}
			s={1}
			bust
			jaw={jaw}
			gape={gape}
			eyeS={eyeS}
			look={look}
			tilt={tilt}
			armR={armAt(f, 1)}
			armL={armAt(f, -1)}
			cap={!popped}
			capAt={capHop[1] ? (capHop as [number, number, number]) : undefined}
			shiver={popped ? 0.45 : 0}
			f={f}
		/>
	);
	return (
		<g transform={`translate(${CX},${CY}) scale(${S})`}>
			{popped ? <g clipPath="url(#noLid)">{body}</g> : body}
			{popped && (
				<>
					{/* the beam out of the head, then the hole on top of it */}
					<g transform={`translate(0,${YCUT}) scale(${0.6 + 0.4 * beam},${beam})`} opacity={flick}>
						<path d="M -118,0 L 118,0 L 560,-1150 L -560,-1150 Z" fill="url(#beamG)" />
					</g>
					<ellipse cx={0} cy={YCUT} rx={134} ry={26} fill="#2a1420" stroke={BONE_D} strokeWidth={6} />
					<ellipse cx={0} cy={YCUT - 2} rx={104} ry={16} fill="#fff3b0" opacity={0.85 * flick} />
					{/* the lid flies away, spinning */}
					{g < 16 && (
						<g transform={`translate(${-20 * g},${-92 * g + 2.4 * g * g}) rotate(${-24 * g} 0 ${YCUT}) scale(${1 + 0.03 * g})`}>
							<Lid />
						</g>
					)}
				</>
			)}
		</g>
	);
};

// shock lines around his head while the jaw hangs
const ShockLines: React.FC<{f: number}> = ({f}) => {
	if (f < T_DROP || f >= T_POP) return null;
	const k = sp(f, T_DROP, 220);
	return (
		<g transform={`translate(${HEAD[0]},${HEAD[1] - 40})`}>
			{Array.from({length: 12}, (_, i) => {
				if ((i + Math.floor(f / 2)) % 3 === 0) return null;
				const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
				const r0 = 280 + 20 * k;
				const r1 = r0 + 70 * k;
				return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />;
			})}
		</g>
	);
};

// ------------------------------------------------------------------------------------------- what flies out of his head
const THINGS = [
	'rocket', 'shark', 'octopus', 'ringed-planet', 't-rex', 'brain', 'crown', 'atom-symbol', 'banana', 'globe-showing-europe-africa', 'giraffe',
	'dna', 'honey-pot', 'otter', 'telescope', 'butterfly', 'volcano', 'full-moon', 'tiger-face', 'chess-pawn', 'camel', 'test-tube', 'milky-way',
	'comet', 'strawberry', 'astronaut', 'hourglass-not-done', 'sauropod', 'anatomical-heart', 'watermelon', 'crossed-swords', 'trophy',
];
const GLYPHS = ['?', '!', '?', '!', '?!', '?', '!', '?!'];
const FLY_N = THINGS.length + GLYPHS.length; // a glyph in every five (the 3rd): all of them get used
const FLY_STEP = (T_LAST - 8 - T_POP) / (FLY_N - 1); // they keep coming until the last one
type Fly = {kind: 'emoji' | 'glyph'; n: string; t: number; th: number; v: number; k: number; s0: number; spin: number};
const FLIES: Fly[] = (() => {
	const out: Fly[] = [];
	let gi = 0;
	for (let i = 0; i < FLY_N; i++) {
		const glyph = i % 5 === 2 && gi < GLYPHS.length;
		const side = i % 2 ? 1 : -1;
		out.push({
			kind: glyph ? 'glyph' : 'emoji',
			n: glyph ? GLYPHS[gi++] : THINGS[i - gi],
			t: T_POP + 2 + i * FLY_STEP,
			th: side * (10 + 62 * hash(i, 1)),
			v: 24 + 14 * hash(i, 2),
			k: 0.085 + 0.075 * hash(i, 3),
			s0: 48 + 22 * hash(i, 4),
			spin: (hash(i, 5) - 0.5) * 16,
		});
	}
	return out;
})();
const flyAt = (o: Fly, tau: number): [number, number, number] => {
	const a = (o.th * Math.PI) / 180;
	const d = o.v * tau * (1 + 0.025 * tau);
	return [HOLE[0] + Math.sin(a) * d, HOLE[1] - Math.cos(a) * d + 0.5 * tau * tau, o.s0 * (1 + o.k * tau) ** 2];
};
const Glyph: React.FC<{x: number; y: number; s: number; rot: number; text: string; op?: number}> = ({x, y, s, rot, text, op = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`} opacity={op}>
		<text textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY} fontWeight={900} fontSize={s} fill={YEL} stroke={INK} strokeWidth={s * 0.08} strokeLinejoin="round" paintOrder="stroke">
			{text}
		</text>
	</g>
);
const Flyers: React.FC<{f: number}> = ({f}) => {
	const live = FLIES.map((o) => ({o, tau: f - o.t}))
		.filter(({tau}) => tau >= 0 && tau < 34)
		.map(({o, tau}) => ({o, tau, p: flyAt(o, tau)}))
		.filter(({p}) => p[2] < 1100 && p[1] < 1500 && Math.abs(p[0] - CX) < 1500)
		.sort((a, b) => a.p[2] - b.p[2]);
	return (
		<>
			{live.map(({o, tau, p}, i) => {
				const [x, y, s] = p;
				const op = 1 - c01((s - 620) / 360);
				const q = flyAt(o, Math.max(0, tau - 2.5));
				const rot = o.spin * tau;
				return (
					<g key={i}>
						<line x1={q[0]} y1={q[1]} x2={x} y2={y} stroke="#fffbe6" strokeWidth={s * 0.22} strokeLinecap="round" opacity={0.22 * op} />
						{o.kind === 'emoji' ? <EmoG n={o.n} x={x} y={y} s={s} rot={rot} op={op} /> : <Glyph x={x} y={y} s={s} rot={rot} text={o.n} op={op} />}
					</g>
				);
			})}
		</>
	);
};

// sparks and confetti out of the head
const SPARKS = Array.from({length: 110}, (_, j) => ({
	t: T_POP + 1 + j * ((T_LAST - T_POP - 6) / 110),
	a: (hash(j, 7) - 0.5) * 170,
	v: 16 + 26 * hash(j, 8),
	life: 14 + 12 * hash(j, 9),
	r: 5 + 7 * hash(j, 10),
	c: [YEL, '#ffffff', '#ff5fa2', '#4cc9f0', '#7bf1a8'][j % 5],
	star: j % 3 === 0,
}));
const Sparks: React.FC<{f: number}> = ({f}) => (
	<>
		{SPARKS.map((p, j) => {
			const tau = f - p.t;
			if (tau < 0 || tau > p.life || p.t > T_LAST) return null;
			const a = (p.a * Math.PI) / 180;
			const x = HOLE[0] + Math.sin(a) * p.v * tau;
			const y = HOLE[1] - Math.cos(a) * p.v * tau + 0.8 * tau * tau;
			const r = p.r * (1 + 0.06 * tau);
			const op = 1 - c01((tau - p.life * 0.6) / (p.life * 0.4));
			return p.star ? (
				<path key={j} d={`M 0,${-r * 2} L ${r * 0.5},${-r * 0.5} L ${r * 2},0 L ${r * 0.5},${r * 0.5} L 0,${r * 2} L ${-r * 0.5},${r * 0.5} L ${-r * 2},0 L ${-r * 0.5},${-r * 0.5} Z`} fill={p.c} opacity={op} transform={`translate(${x},${y}) rotate(${tau * 9})`} />
			) : (
				<circle key={j} cx={x} cy={y} r={r} fill={p.c} opacity={op} />
			);
		})}
	</>
);

// the last one: a giant «?!» straight into the lens
const LastOne: React.FC<{f: number}> = ({f}) => {
	if (f < T_LAST || f > T_FLASH + 3) return null;
	const t = f - T_LAST;
	const s = 70 * Math.exp(0.36 * t);
	const y = lerp(HOLE[1], 560, c01(t / 10));
	return <Glyph x={CX} y={y} s={s} rot={-8 + 1.5 * t} text="?!" />;
};

// ------------------------------------------------------------------------------------------------------- the name
// widths of the letters at 250 px (Inter Display Black, measured in Chrome); the «O» is a yellow disc 250 px across
const LOGO_Y = 560; // the baseline
const LETTERS: [string, number, number][] = [
	['C', 592, T_LOGO + 2],
	['H', 792, T_LOGO + 5],
	['B', 1250, T_LOGO + 11],
	['I', 1384, T_LOGO + 14],
];
const O_X = 1026;
const O_Y = 469;
const T_O = T_LOGO + 8;
const T_TAG = T_LOGO + 18;
const T_WINK = T_TAG + 16;
// the slow push on the name, until the dive
const logoPush = (f: number) => 1 + 0.06 * smooth((f - T_TAG) / (T_OUT - T_TAG));

const Logo: React.FC<{f: number; tag: string}> = ({f, tag}) => {
	const push = logoPush(f);
	const o = sp(f, T_O, 170);
	const tg = sp(f, T_TAG, 150);
	const wink = c01(1.25 * (1 - Math.abs(f - T_WINK - 4) / 4));
	// on the way out the face sinks into the «O»: it is about to become a window
	const sink = smooth((f - T_OUT) / 6);
	return (
		<g transform={`translate(960,540) scale(${push}) translate(-960,-540)`}>
			{LETTERS.map(([ch, x, at]) => {
				if (f < at) return null;
				const k = sp(f, at, 230);
				const dy = -420 * (1 - k);
				return (
					<g key={ch} fontFamily={DISPLAY} fontWeight={900} fontSize={250} textAnchor="middle">
						<text x={x + 9} y={LOGO_Y + 14 + dy} fill="#050915" opacity={0.55}>
							{ch}
						</text>
						<text x={x} y={LOGO_Y + dy} fill={YEL} stroke={INK} strokeWidth={24} strokeLinejoin="round" paintOrder="stroke">
							{ch}
						</text>
					</g>
				);
			})}
			{f >= T_O && (
				<g transform={`translate(${O_X},${O_Y}) scale(${o}) rotate(${(1 - Math.min(1, o)) * -40})`}>
					<circle cx={9} cy={14} r={125} fill="#050915" opacity={0.55} />
					<circle r={125} fill={YEL} stroke={INK} strokeWidth={12} />
					<g clipPath="url(#oHead)">
						<g opacity={1 - sink} transform={`scale(${1 - 0.6 * sink})`}>
							<Choby x={0} y={11 + 560 * 0.78} s={0.78} bust jaw={0.32} look={[0, 0.05]} wink={wink} armR="down" armL="down" f={f} />
						</g>
					</g>
				</g>
			)}
			{f >= T_TAG && (
				<g transform={`translate(960,${700 + (1 - tg) * 60})`} opacity={c01(tg * 1.5)}>
					<rect x={-480} y={-40} width={960} height={80} rx={40} fill="#050915" opacity={0.5} transform="translate(6,8)" />
					<rect x={-480} y={-40} width={960} height={80} rx={40} fill="#ff2d3a" stroke={INK} strokeWidth={8} />
					<text x={0} y={16} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={46} fill="#ffffff">
						{tag}
					</text>
				</g>
			)}
			{/* sparkles around the name */}
			{[
				[470, 360, 0],
				[1500, 330, 5],
				[1450, 600, 9],
				[430, 610, 13],
				[1160, 300, 3],
			].map(([x, y, d], i) => {
				const t = f - (T_O + d);
				if (t < 0) return null;
				const s = 26 * Math.max(0, Math.sin(t / 5)) + 8;
				return <path key={i} d={`M 0,${-s} Q 0,0 ${s},0 Q 0,0 0,${s} Q 0,0 ${-s},0 Q 0,0 0,${-s} Z`} fill="#fff7c2" transform={`translate(${x},${y}) rotate(${t * 3})`} />;
			})}
		</g>
	);
};

// ------------------------------------------------------------------------------------------------------- the intro
export const FaktyIntro: React.FC<{tag?: string}> = ({tag = 'ФАКТЫ, КОТОРЫЕ ВЗРЫВАЮТ МОЗГ'}) => {
	const f = useCurrentFrame();
	const cam = camAt(f);
	const popped = f >= T_POP;
	const flash = f < T_FLASH - 3 ? 0 : f < T_FLASH ? (f - T_FLASH + 3) / 3 : f < T_FLASH + 4 ? 1 : 1 - c01((f - T_FLASH - 4) / 8);
	const stage = f < T_LOGO;
	// the phone flies off when the jaw drops
	const pt = f - T_DROP;
	const hand: [number, number] = [CX + 70 * S, CY - 336 * S];
	// the way in: the intro shows inside a circle that opens from the middle, a yellow ring on its edge
	const rIn = f < IN_LEN ? 1250 * (1 - (1 - (f + 1) / IN_LEN) ** 3) : 0;
	// the way out: the camera dives into the «O» (it comes to the middle of the screen and grows), and its middle
	// opens onto the video under the intro — the yellow rim flies past the edges
	const fo = f - T_OUT;
	const tO = c01((fo + 1) / OUT_LEN);
	const push = logoPush(f);
	const ox = 960 + (O_X - 960) * push;
	const oy = 540 + (O_Y - 540) * push;
	const zs = 1 + 11.5 * tO ** 2.6;
	const cx = lerp(ox, 960, smooth(tO));
	const cy = lerp(oy, 540, smooth(tO));
	const rOut = 97 * push * zs;
	const aOut = 1 - smooth((fo - 3) / 5);
	const dive = fo >= 0 ? `translate(${cx},${cy}) scale(${zs}) translate(${-ox},${-oy})` : undefined;
	const mask =
		f < IN_LEN
			? `radial-gradient(circle at 960px 470px, #000 ${rIn}px, transparent ${rIn + 1}px)`
			: fo >= 0
				? `radial-gradient(circle at ${cx}px ${cy}px, rgba(0,0,0,${aOut}) ${rOut}px, #000 ${rOut + 1}px)`
				: undefined;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: '#070c1c', overflow: 'hidden', WebkitMaskImage: mask, maskImage: mask}}>
				<AbsoluteFill style={fo >= 0 ? {transform: `translate(${cx - ox}px, ${cy - oy}px) scale(${zs})`, transformOrigin: `${ox}px ${oy}px`} : undefined}>
					<Backdrop f={f} />
				</AbsoluteFill>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<defs>
						<clipPath id="noLid" clipPathUnits="userSpaceOnUse">
							<path d={`M -2000,-3000 L 2000,-3000 L 2000,3000 L -2000,3000 Z M -175,-780 L -175,${YCUT} L 175,${YCUT} L 175,-780 Z`} clipRule="evenodd" />
						</clipPath>
						<clipPath id="inLid" clipPathUnits="userSpaceOnUse">
							<rect x={-200} y={-800} width={400} height={800 + YCUT} />
						</clipPath>
						{/* the face in the «O»: inside the disc, and anything above its middle (the cap sticks out) */}
						<clipPath id="oHead" clipPathUnits="userSpaceOnUse">
							<path d="M -125,0 A 125,125 0 0 0 125,0 L 200,0 L 200,-400 L -200,-400 L -200,0 Z" />
						</clipPath>
						<linearGradient id="beamG" x1="0" y1="1" x2="0" y2="0">
							<stop offset="0" stopColor="#fffbe0" stopOpacity={0.95} />
							<stop offset="0.35" stopColor="#ffe066" stopOpacity={0.6} />
							<stop offset="1" stopColor="#ffd60a" stopOpacity={0} />
						</linearGradient>
						<radialGradient id="glowG">
							<stop offset="0" stopColor="#fff7c2" stopOpacity={0.9} />
							<stop offset="0.5" stopColor="#ffd60a" stopOpacity={0.25} />
							<stop offset="1" stopColor="#ffd60a" stopOpacity={0} />
						</radialGradient>
					</defs>
					{stage && (
						<g transform={`translate(${960 + cam.sx},${540 + cam.sy}) scale(${cam.z}) translate(-960,${-cam.fy})`}>
							{popped && (
								<>
									<Rays x={HOLE[0]} y={HOLE[1]} rot={(f - T_POP) * 2.4} op={0.22 * ease((f - T_POP) / 6)} />
									<circle cx={HOLE[0]} cy={HOLE[1]} r={560} fill="url(#glowG)" opacity={ease((f - T_POP) / 6)} />
								</>
							)}
							<ChobiStage f={f} />
							<ShockLines f={f} />
							{pt >= 0 && pt < 24 && <PhoneFront x={hand[0] + 34 * pt} y={hand[1] - 46 * pt + 1.9 * pt * pt} rot={-6 + 28 * pt} s={1.1 + 0.05 * pt} />}
							{popped && <Sparks f={f} />}
							{popped && <Flyers f={f} />}
							<LastOne f={f} />
						</g>
					)}
					{!stage && (
						<g transform={dive}>
							<Rays x={960} y={470} rot={f * 0.6} op={0.12} n={20} />
							<circle cx={960} cy={470} r={620} fill="url(#glowG)" opacity={0.55} />
							<Logo f={f} tag={tag} />
						</g>
					)}
				</svg>
				{flash > 0 && <AbsoluteFill style={{background: '#ffffff', opacity: flash}} />}
			</AbsoluteFill>
			{/* the ring on the edge of the opening circle, over the picture before the intro */}
			{f < IN_LEN && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<circle cx={960} cy={470} r={rIn + 14} fill="none" stroke={INK} strokeWidth={36} />
					<circle cx={960} cy={470} r={rIn + 14} fill="none" stroke={YEL} strokeWidth={22} />
				</svg>
			)}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------------- the sound
// [frame of the intro, file in public/sfx, volume, frames to skip at the start of the file]
export const INTRO_CUES: [number, string, number, number?][] = [
	[0, 'whoosh', 0.22],
	[T_DING, 'message', 0.35],
	[T_DROP - 16, 'swell', 0.3, 26],
	[T_DROP, 'boing', 0.55],
	[T_DROP + 1, 'whoosh', 0.2],
	[T_POP - 6, 'swell', 0.25, 36],
	[T_POP, 'cork', 0.6],
	[T_POP, 'fwoosh', 0.55],
	[T_POP + 1, 'boom', 0.4],
	[T_POP + 3, 'twinkle', 0.3],
	...Array.from({length: 8}, (_, k) => [T_POP + 11 + Math.round((k * (T_LAST - T_POP - 20)) / 7), 'whoosh', k % 2 ? 0.16 : 0.22] as [number, string, number]),
	[T_POP + 32, 'twinkle', 0.2],
	[T_POP + 62, 'twinkle', 0.18],
	[T_LAST, 'whoosh', 0.35],
	[T_FLASH - 12, 'swell', 0.35, 30],
	[T_FLASH, 'boom', 0.5],
	[T_LOGO + 1, 'tada', 0.5],
	...LETTERS.map(([, , at]) => [at, 'pop', 0.12] as [number, string, number]),
	[T_O, 'glint', 0.3],
	[T_TAG, 'pop', 0.22],
	[T_WINK, 'glint', 0.25],
	// the dive into the «O»
	[T_OUT - 4, 'whoosh', 0.32],
];

// the intro's sound, from frame `from` of the parent; the tails die away during the dive (the video's own whoosh and
// voice come in under it)
export const IntroSound: React.FC<{from?: number; gain?: number}> = ({from = 0, gain = 1}) => (
	<>
		{INTRO_CUES.map(([at, file, vol, skip], i) => (
			<Sequence key={i} from={from + at} durationInFrames={Math.max(10, INTRO_LEN + 4 - at)} name={`intro ${file}`}>
				<Audio
					src={staticFile(`sfx/${file}.wav`)}
					startFrom={skip ?? 0}
					volume={(fr) => vol * gain * interpolate(at + fr, [T_OUT + 4, INTRO_LEN + 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
				/>
			</Sequence>
		))}
	</>
);

export const FaktyIntroPreview: React.FC = () => (
	<AbsoluteFill>
		<FaktyIntro />
		<IntroSound />
	</AbsoluteFill>
);
