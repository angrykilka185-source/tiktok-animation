// Чоби's classroom for «Люди, которым невероятно повезло»: the same host as in the other films (talking on the voice,
// blinking, breathing, the arm poses that glide on the words, the circle that opens and closes a visit), the same room
// as in «Пережили невозможное», but the blackboard is a big wall TV now: the videos play on it, then the slides with
// the rules. The world map gets a pin for every video. Гога sits at his desk in front: he watches and reacts.
import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {armPose, Choby, mixArm, type ArmSpec, type Pose} from '../components/Choby';
import {HEAVY} from '../components/Overlays';
import {arm, You, type YouFace} from '../z2/kit';
import envJson from './env.json';
import {Pin, proj, WorldMap} from '../z6/map';
import {PLACES7, type Place7} from './kit';
import {shotStart, SHOTS} from './timeline';
import {VOICE} from './voice';

const ENV = envJson as Record<string, number[]>;
export const len = (n: number) => SHOTS[n - 1].duration;
export const INK = '#16161c';
export const RED = '#e8352e';
// where he stands, and his own units → the screen
export const HX = 400;
export const FEET = 860;
export const S = 0.95;
export const px = (u: number) => HX + u * S;
export const py = (v: number) => FEET + v * S;

// the visits: the shots that join into one stay in the classroom
export const CHOBI_VISITS = [[3, 4], [9], [14], [18], [23], [28], [32], [38], [43], [48], [49, 50, 51, 52]];
export const CHOBI_FIRST = new Set(CHOBI_VISITS.map((v) => v[0]));
export const CHOBI_LAST = new Set(CHOBI_VISITS.map((v) => v[v.length - 1]));
export const IRIS = 12;
export const OpenPage = createContext(0);

// ------------------------------------------------------------------------------------------ the chalk font -----
export const CHALK_FONT = 'NeuchaChalk';
// loads the hand-written font (Neucha, SIL OFL) once for the whole film
export const ChalkFont: React.FC = () => {
	const [handle] = useState(() => delayRender('chalk font'));
	useEffect(() => {
		const faces = [
			new FontFace(CHALK_FONT, `url(${staticFile('fonts/neucha-cyrillic-400-normal.woff2')}) format('woff2')`, {unicodeRange: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'}),
			new FontFace(CHALK_FONT, `url(${staticFile('fonts/neucha-latin-400-normal.woff2')}) format('woff2')`),
		];
		Promise.all(faces.map((x) => x.load()))
			.then((loaded) => {
				loaded.forEach((x) => document.fonts.add(x));
				continueRender(handle);
			})
			.catch((e) => {
				console.error('chalk font failed', String(e));
				continueRender(handle);
			});
	}, [handle]);
	return null;
};
export const CHALK = '#f4f2ea';
export const CHALK_Y = '#ffe27a';
export const CHALK_R = '#ff8f86';
export const CHALK_B = '#9fd8ff';
export const CHALK_G = '#a8e6a0';

// ---------------------------------------------------------------------------------------------- helpers -----
export const jawAt = (n: number, f: number) => {
	const l = VOICE.find((v) => v.shot === n);
	const a = l ? ENV[l.id] : undefined;
	if (!l) return 0;
	if (!a) {
		// no recorded voice yet: the mouth moves through the estimated span of the line (syllables ~ 6 a second)
		const t = f - (l.at - shotStart(n));
		const dur = l.duration * 30;
		if (t < 0 || t > dur) return 0;
		const env = Math.min(1, t / 4, (dur - t) / 4);
		const words = 0.55 + 0.45 * Math.sin(t * 0.31 + 1.3) * Math.sin(t * 0.07 + 0.4);
		return Math.max(0, env * (0.18 + 0.5 * Math.abs(Math.sin(t * 0.62)) * words));
	}
	const i0 = Math.floor(f - (l.at - shotStart(n)));
	const g = (i: number) => (i >= 0 && i < a.length ? a[i] : 0);
	return Math.min(1, ((g(i0 - 1) + 2 * g(i0) + g(i0 + 1)) / 4) * 0.9);
};
export const blinkAt = (g: number) => {
	const ph = (g + 40) % 113;
	return ph < 6 ? 1 - Math.abs(ph - 2.5) / 3 : 0;
};
export const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t));
export const ease = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], {...clamp, easing: Easing.inOut(Easing.sin)});
export type Key = [number, Pose | ArmSpec];
export const armAt = (side: 1 | -1, f: number, keys: Key[], g: number, dur = 9): ArmSpec => {
	let i = 0;
	while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
	const cur = armPose(side, keys[i][1], g);
	if (i === 0) return cur;
	const t = sm((f - keys[i][0]) / dur);
	if (t >= 1) return cur;
	return mixArm(armAt(side, keys[i][0], keys.slice(0, i), g, dur), cur, t);
};
export const mirror = (a: ArmSpec): ArmSpec => ({...a, el: [-a.el[0], a.el[1]], ha: [-a.ha[0], a.ha[1]], hang: -(a.hang ?? 0)});

// his poses (the right arm; the shoulder at (62, −380))
export const PRESENT: ArmSpec = {el: [125, -335], ha: [198, -372], hang: 243}; // an open palm towards the board: «вот»
export const SHRUG: ArmSpec = {el: [100, -320], ha: [168, -372], hang: 232};
export const TEN: ArmSpec = {el: [118, -352], ha: [140, -440], hang: 194}; // a hand up, the fingers spread
export const HEART_PT: ArmSpec = {el: [136, -364], ha: [66, -326], hang: 61, finger: true};
export const SPREAD: ArmSpec = {el: [112, -318], ha: [150, -246], hang: -28};
export const RAISE: ArmSpec = {el: [132, -350], ha: [166, -432], hang: 202};
export const CHIN: ArmSpec = {el: [118, -330], ha: [40, -440], hang: 140, fist: true}; // a fist under the chin: thinking
// the chalk in his hand, writing on the board (up and to the right)
export const CHALK_ITEM = <rect x={-5} y={-26} width={10} height={30} rx={3} fill="#ffffff" stroke="#cfcfcf" strokeWidth={2} />;
export const WRITE: ArmSpec = {el: [130, -400], ha: [205, -470], hang: 220, fist: true, item: CHALK_ITEM, itemAng: 180};

export const useHost = (n: number) => {
	const f = useCurrentFrame();
	const g = shotStart(n) + f;
	const open = useContext(OpenPage) === n;
	const k = CHOBI_FIRST.has(n) && !open ? pop(f, 2, 10) : 1;
	const jaw = jawAt(n, f);
	return {f, g, k, jaw, blink: blinkAt(g), tilt: Math.sin(g / 23) * 3 + (jaw - 0.25) * 3, b: 1 + 0.012 * Math.sin(g / 14)};
};
export const Stand: React.FC<{k: number; b?: number; lean?: number; dy?: number; children: React.ReactNode}> = ({k, b = 1, lean = 0, dy = 0, children}) => (
	<g transform={`translate(${HX},${FEET + dy}) rotate(${lean}) scale(${k},${k * b}) translate(${-HX},${-FEET})`}>{children}</g>
);

// ------------------------------------------------------------------------------------------- the classroom -----
export const BOARD = {x: 600, y: 84, w: 840, h: 472.5}; // the TV (what was the board in «Пережили невозможное»)
export const BX = BOARD.x + BOARD.w / 2;
export const MAPBOX: [number, number, number, number] = [1500, 92, 360, 142];
export const pinAt = (k: Place7) => proj(PLACES7[k], MAPBOX);
// the TV on the wall (16:9): where its picture is
export const SCREEN = {x: 600, y: 84, w: 840, h: 472.5};
export const SCREEN_K = SCREEN.w / 1920;
// Гога at his desk
export const GX = 1690;
export const GS = 0.72;
export const GFEET = 914; // where his feet would be (hidden under the desk)
export const DESK = 752; // the desk top

// Гога's ways of listening (his own units: shoulders at (±62, −380); the hands rest on the desk at y ≈ −225)
export const G_REST_L = arm([-100, -300], [-36, -232], {fist: true});
export const G_REST_R = arm([100, -300], [36, -232], {fist: true});
export const G_CHIN_R = arm([96, -300], [34, -468], {fist: true}); // the chin on a fist
export const G_CHEEK_L = arm([-112, -320], [-82, -476]); // a palm on the cheek: «ого»
export const G_CHEEK_R = arm([112, -320], [82, -476]);
export const G_MOUTH_R = arm([96, -322], [26, -452]); // a hand over the mouth
export const G_HEAD_L = arm([-128, -440], [-96, -560]); // the hands on the head
export const G_HEAD_R = arm([128, -440], [96, -560]);
export const G_UP_R = arm([110, -460], [134, -560]); // a hand up
export const G_GRIP_L = arm([-108, -300], [-70, -236], {fist: true}); // gripping the desk edge
export const G_GRIP_R = arm([108, -300], [70, -236], {fist: true});
export type GogaSpec = {face?: YouFace; armL?: Pose | ArmSpec; armR?: Pose | ArmSpec; tilt?: number; blink?: number; jaw?: number; dy?: number; sweat?: number};
const GogaAtDesk: React.FC<{g: number; spec: GogaSpec}> = ({g, spec}) => {
	const lean = Math.sin(g / 31) * 1.2;
	return (
		<g>
			{/* the chair's back behind him */}
			<rect x={GX - 150} y={DESK - 250} width={300} height={40} rx={14} fill="#8a5a30" />
			<rect x={GX - 150} y={DESK - 250} width={300} height={12} rx={6} fill="#a8743e" />
			<g transform={`translate(0,${spec.dy ?? 0})`}>
				<You
					x={GX}
					y={GFEET}
					s={GS}
					f={g}
					bust
					tilt={(spec.tilt ?? 0) + lean}
					face={spec.face ?? {eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.8, -0.15]}}
					blink={spec.blink}
					jaw={spec.jaw}
					armL={spec.armL ?? G_REST_L}
					armR={spec.armR ?? G_REST_R}
				/>
			</g>
			{/* the desk: the top (a little slanted, seen from the front), the front panel, a notebook and a pencil */}
			<path d={`M ${GX - 300},${DESK} L ${GX + 300},${DESK} L ${GX + 318},${DESK + 26} L ${GX - 318},${DESK + 26} Z`} fill="#c99a62" />
			<rect x={GX - 318} y={DESK + 26} width={636} height={12} fill="#9a6a3a" />
			<rect x={GX - 300} y={DESK + 38} width={600} height={1080 - DESK} fill="#b07a46" />
			{[-200, -60, 80, 220].map((d) => (
				<path key={d} d={`M ${GX + d},${DESK + 60} q 14,90 -6,200 q -10,60 4,140`} stroke="#9a6638" strokeWidth={4} fill="none" opacity={0.6} />
			))}
			<rect x={GX - 300} y={DESK + 38} width={600} height={10} fill="#8a5a30" opacity={0.7} />
			<g transform={`translate(${GX - 190},${DESK + 8}) rotate(-4)`}>
				<rect x={-70} y={-10} width={140} height={16} rx={3} fill="#f4f1ea" stroke="#3b6fd6" strokeWidth={3} />
				<line x1={0} y1={-10} x2={0} y2={6} stroke="#3b6fd6" strokeWidth={2} />
			</g>
			<g transform={`translate(${GX + 190},${DESK + 6}) rotate(6)`}>
				<rect x={-60} y={-5} width={120} height={10} rx={4} fill="#f0c330" />
				<path d="M 60,-5 L 76,0 L 60,5 Z" fill="#e8c9a0" />
				<rect x={-66} y={-5} width={10} height={10} rx={2} fill="#e86a8a" />
			</g>
		</g>
	);
};

const Room: React.FC<{n: number; g: number; pins: number; screen?: React.ReactNode}> = ({n, g, pins, screen}) => {
	const pinKeys = Object.keys(PLACES7) as Place7[];
	return (
		<g>
			<defs>
				<linearGradient id={`clWall${n}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#f7ecd6" />
					<stop offset="100%" stopColor="#eed9b6" />
				</linearGradient>
				<linearGradient id={`clBoard${n}`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="#33523f" />
					<stop offset="100%" stopColor="#264234" />
				</linearGradient>
				<linearGradient id={`clSky${n}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#7cc4ef" />
					<stop offset="100%" stopColor="#d9f0fb" />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={1920} height={800} fill={`url(#clWall${n})`} />
			{/* the wainscot */}
			<rect x={0} y={650} width={1920} height={150} fill="#dcbf92" />
			<rect x={0} y={644} width={1920} height={10} fill="#b98d57" />
			{/* the floor: planks */}
			<rect x={0} y={800} width={1920} height={280} fill="#c08a52" />
			<rect x={0} y={800} width={1920} height={8} fill="#8a5a30" opacity={0.6} />
			{[836, 880, 934, 1000].map((y, k) => (
				<g key={y}>
					<line x1={0} y1={y} x2={1920} y2={y} stroke="#a8743e" strokeWidth={3} />
					{Array.from({length: 7}).map((_, j) => {
						const x = ((j * 331 + k * 157) % 1960) - 20;
						return <line key={j} x1={x} y1={y} x2={x} y2={k ? [836, 880, 934, 1000][k - 1] : 800} stroke="#a8743e" strokeWidth={3} />;
					})}
				</g>
			))}
			{/* the window on the left: the sky and a cloud going by */}
			<rect x={40} y={110} width={210} height={430} rx={6} fill="#ffffff" />
			<rect x={56} y={126} width={178} height={398} fill={`url(#clSky${n})`} />
			<g opacity={0.9} transform={`translate(${56 + ((g * 0.4) % 300) - 60},${220})`}>
				<ellipse cx={0} cy={0} rx={44} ry={16} fill="#fff" />
				<ellipse cx={26} cy={-10} rx={28} ry={14} fill="#fff" />
			</g>
			<rect x={56} y={126} width={178} height={398} fill="none" stroke="#ffffff" strokeWidth={4} />
			<rect x={140} y={126} width={10} height={398} fill="#ffffff" />
			<rect x={56} y={318} width={178} height={10} fill="#ffffff" />
			<rect x={30} y={536} width={230} height={18} rx={4} fill="#e9e1d2" />
			{/* a plant under the window */}
			<g transform="translate(140,800)">
				{[-50, -24, 0, 26, 50].map((a, k) => (
					<path key={k} d={`M 0,-110 Q ${a * 1.2},-200 ${a * 2.4},${-230 - (k % 2) * 40}`} stroke="#3d8b5a" strokeWidth={16} fill="none" strokeLinecap="round" />
				))}
				{[-50, -24, 0, 26, 50].map((a, k) => (
					<ellipse key={`l${k}`} cx={a * 2.4} cy={-230 - (k % 2) * 40} rx={26} ry={14} fill="#4fa86a" transform={`rotate(${a} ${a * 2.4} ${-230 - (k % 2) * 40})`} />
				))}
				<path d="M -60,-120 L 60,-120 L 46,0 L -46,0 Z" fill="#c8643a" />
				<rect x={-66} y={-128} width={132} height={18} rx={4} fill="#d8744a" />
			</g>
			{/* the TV on the wall: the bezel, the picture (the videos, the slides), a glare, the power light */}
			<rect x={SCREEN.x - 26} y={SCREEN.y - 22} width={SCREEN.w + 52} height={SCREEN.h + 44} rx={16} fill="#000" opacity={0.18} transform="translate(8,10)" />
			<rect x={SCREEN.x - 26} y={SCREEN.y - 22} width={SCREEN.w + 52} height={SCREEN.h + 44} rx={16} fill="#17181d" />
			<rect x={SCREEN.x - 26} y={SCREEN.y - 22} width={SCREEN.w + 52} height={6} rx={3} fill="#3a3c44" />
			<rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} fill="#23252c" />
			<svg x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} viewBox="0 0 1920 1080" overflow="hidden">
				{screen}
			</svg>
			<path d={`M ${SCREEN.x},${SCREEN.y} L ${SCREEN.x + SCREEN.w * 0.34},${SCREEN.y} L ${SCREEN.x + SCREEN.w * 0.16},${SCREEN.y + SCREEN.h} L ${SCREEN.x},${SCREEN.y + SCREEN.h} Z`} fill="#ffffff" opacity={0.045} />
			<circle cx={SCREEN.x + SCREEN.w + 12} cy={SCREEN.y + SCREEN.h + 12} r={3.5} fill={screen ? '#4ade80' : '#e8352e'} />
			{/* the shelf under the TV with the remote and a speaker */}
			<rect x={SCREEN.x + 120} y={SCREEN.y + SCREEN.h + 46} width={SCREEN.w - 240} height={14} rx={4} fill="#9a6a3a" />
			<rect x={SCREEN.x + 160} y={SCREEN.y + SCREEN.h + 26} width={150} height={20} rx={6} fill="#2a2c33" />
			<rect x={SCREEN.x + SCREEN.w - 250} y={SCREEN.y + SCREEN.h + 34} width={74} height={12} rx={5} fill="#3a3c44" />
			{/* the world map with the pins of the stories told so far */}
			<rect x={MAPBOX[0] - 12} y={MAPBOX[1] - 12} width={MAPBOX[2] + 24} height={MAPBOX[3] + 24} rx={6} fill="#ffffff" stroke="#c9b48a" strokeWidth={3} />
			<WorldMap box={MAPBOX} />
			{pinKeys.slice(0, pins).map((k) => {
				const [x, y] = pinAt(k);
				return <Pin key={k} x={x} y={y} s={0.42} />;
			})}
			{[
				[MAPBOX[0] - 4, MAPBOX[1] - 4],
				[MAPBOX[0] + MAPBOX[2] + 4, MAPBOX[1] - 4],
			].map(([x, y], k) => (
				<circle key={k} cx={x} cy={y} r={7} fill={k ? '#3b6fd6' : RED} />
			))}
		</g>
	);
};

// the classroom: the room, the board (svg `children` drawn on it and over it, `html` over all), Чоби (in the children),
// Гога at his desk in front; the circle that opens and closes a visit; cam zooms the whole room
export const Page: React.FC<{
	n: number;
	f: number;
	shadow?: number;
	pins?: number;
	screen?: React.ReactNode;
	goga?: GogaSpec | null;
	cam?: {s: number; cx: number; cy: number};
	children?: React.ReactNode;
	html?: React.ReactNode;
}> = ({n, f, shadow = 1, pins = 0, screen, goga = {}, cam, children, html}) => {
	const g = shotStart(n) + f;
	const L = len(n);
	let r = 1e4;
	const open = useContext(OpenPage) === n;
	if (CHOBI_FIRST.has(n) && !open) r = Math.min(r, interpolate(f, [0, IRIS], [0, 1500], {...clamp, easing: Easing.inOut(Easing.cubic)}));
	if (CHOBI_LAST.has(n)) {
		const o = n === SHOTS.length ? L - IRIS - 4 : L;
		r = Math.min(r, interpolate(f, [o, o + IRIS], [1500, 0], {...clamp, easing: Easing.in(Easing.cubic)}));
	}
	const cy = py(-560);
	const clip = r < 1500 ? `circle(${Math.max(0, r).toFixed(1)}px at ${HX}px ${cy}px)` : undefined;
	const camT = cam ? `translate(960px,540px) scale(${cam.s}) translate(${-cam.cx}px,${-cam.cy}px)` : undefined;
	return (
		<>
			<AbsoluteFill style={{clipPath: clip, WebkitClipPath: clip}}>
				<AbsoluteFill style={{background: '#f3e6cc', transform: camT, transformOrigin: '0 0'}}>
					<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
						<Room n={n} g={g} pins={pins} screen={screen} />
						<ellipse cx={HX} cy={FEET + 6} rx={150 * shadow} ry={16 * shadow} fill="#000" opacity={0.12} />
						{CHOBI_FIRST.has(n) &&
							!open &&
							f >= 2 &&
							f < 22 &&
							[-1, -0.4, 0.4, 1].map((d, i) => {
								const t = (f - 2) / 20;
								return <circle key={i} cx={HX + d * (60 + t * 130)} cy={FEET - 6 - t * 26 * (1 - Math.abs(d) * 0.3)} r={20 * (1 - t * 0.5)} fill="#e9d6b4" opacity={1 - t} />;
							})}
						{children}
						{goga && <GogaAtDesk g={g} spec={goga} />}
					</svg>
					{html}
				</AbsoluteFill>
			</AbsoluteFill>
			{clip && r > 2 && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<circle cx={HX} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={10} />
				</svg>
			)}
		</>
	);
};

// chalk writing on the board: it is written on from left to right (`at` … `at + dur`)
export const Chalk: React.FC<{text: React.ReactNode; x: number; y: number; size: number; color?: string; at: number; f: number; dur?: number; align?: 'center' | 'left'; rot?: number; out?: number}> = ({
	text,
	x,
	y,
	size,
	color = CHALK,
	at,
	f,
	dur = 14,
	align = 'center',
	rot = 0,
	out,
}) => {
	if (f < at) return null;
	const p = interpolate(f, [at, at + dur], [0, 100], clamp);
	const o = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
	if (o <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(${align === 'center' ? '-50%' : '0'},-50%) rotate(${rot}deg)`,
				fontFamily: `'${CHALK_FONT}', ${HEAVY}`,
				fontSize: size,
				color,
				whiteSpace: 'nowrap',
				lineHeight: 1.05,
				textAlign: align,
				opacity: 0.94 * o,
				textShadow: `0 0 2px ${color}88`,
				clipPath: `inset(-20% ${100 - p}% -20% -5%)`,
			}}
		>
			{text}
		</div>
	);
};
// a chalk line drawn on (an svg path with its length; p 0…1)
export const ChalkPath: React.FC<{d: string; p: number; color?: string; w?: number; lenHint?: number}> = ({d, p, color = CHALK, w = 7, lenHint = 1200}) =>
	p <= 0 ? null : <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={lenHint} strokeDashoffset={lenHint * (1 - Math.min(1, p))} opacity={0.92} />;

// a card that pops onto the board (a coloured «sticker»)
export const Sticker: React.FC<{f: number; at: number; x: number; y: number; text: string; bg?: string; size?: number; rot?: number}> = ({f, at, x, y, text, bg = RED, size = 46, rot = -2}) =>
	f < at ? null : (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${pop(f, at, 12)})`,
				background: bg,
				color: '#fff',
				fontFamily: HEAVY,
				fontWeight: 900,
				fontSize: size,
				padding: '8px 26px 10px',
				borderRadius: 14,
				whiteSpace: 'nowrap',
				boxShadow: '0 8px 18px rgba(0,0,0,0.35)',
			}}
		>
			{text}
		</div>
	);
