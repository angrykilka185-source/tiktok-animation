// «Факты» — Чоби, the channel's host, in the film: he greets right after the first phrase (S02), peeks in from a bottom
// corner now and then on a punchline (talking on the voice: the mouth follows src/x1/env.json, made by
// `python3 scripts/voice-env.py x1 n01 … n48`), and stands by the subscribe button at the end (S48 in scenes.tsx).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {armPose, Choby, mixArm, type ArmSpec, type Pose} from '../components/Choby';
import envJson from './env.json';
import {Emo, c01, ease, sp} from './kit';
import {shotStart} from './timeline';
import {VOICE, w, wCut, wEnd} from './voice';

const ENV = envJson as Record<string, number[]>;

// how far the mouth opens at frame g of the (old) timeline: the loudness of the line being said, smoothed
export const jawG = (g: number) => {
	for (const l of VOICE) {
		const a = ENV[l.id];
		if (!a || g < l.at - 1 || g > l.at + a.length) continue;
		const i = Math.floor(g - l.at);
		const v = (k: number) => (k >= 0 && k < a.length ? a[k] : 0);
		return Math.min(1, ((v(i - 1) + 2 * v(i) + v(i + 1)) / 4) * 0.9);
	}
	return 0;
};
export const blinkAt = (g: number) => {
	const ph = (g + 40) % 113;
	return ph < 6 ? 1 - Math.abs(ph - 2.5) / 3 : 0;
};
const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t));
const mirror = (a: ArmSpec): ArmSpec => ({...a, el: [-a.el[0], a.el[1]], ha: [-a.ha[0], a.ha[1]], hang: -(a.hang ?? 0)});
type Arm = Pose | ArmSpec;
type Key = [number, Arm];
// the arm at frame f (keys: [frame, pose], sorted): it glides from pose to pose; the exact poses are written for the
// right arm (the viewer's right) and mirrored for the left one
const armAt = (side: 1 | -1, f: number, keys: Key[], g: number, dur = 9): ArmSpec => {
	let i = 0;
	while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
	const p = keys[i][1];
	const cur = armPose(side, typeof p === 'object' && side === -1 ? mirror(p) : p, g, 112);
	if (i === 0) return cur;
	const t = sm((f - keys[i][0]) / dur);
	if (t >= 1) return cur;
	return mixArm(armAt(side, keys[i][0], keys.slice(0, i), g, dur), cur, t);
};

// his poses (the right arm; the shoulder at (62, −380))
const PRESENT: ArmSpec = {el: [125, -335], ha: [198, -372], hang: 243}; // an open palm towards the picture: «вот»
const SHRUG: ArmSpec = {el: [100, -320], ha: [168, -372], hang: 232};
const TEN: ArmSpec = {el: [118, -352], ha: [140, -440], hang: 194}; // a hand up, the fingers spread
const RAISE: ArmSpec = {el: [132, -350], ha: [166, -432], hang: 202};
const HEART_PT: ArmSpec = {el: [136, -364], ha: [66, -326], hang: 61, finger: true}; // a finger on the heart: «мне»
const CHIN: ArmSpec = {el: [118, -330], ha: [40, -440], hang: 140, fist: true}; // a fist under the chin: thinking

const gw = (n: number, word: string | number, add = 0) => shotStart(n) + w(n, word, add);
const lineEnd = (n: number, add = 0) => shotStart(n) + wEnd(n) + add;
// the long version appends a second paragraph to some lines: a peek there ducks away as its scene comes in
const oldEnd = (n: number, add = 0) => (wCut(n) ? shotStart(n) + wCut(n) + 4 : lineEnd(n, add));

// a few red hearts float up from (x, y), starting at frame `at` (g — the frame now)
const Hearts: React.FC<{x: number; y: number; at: number; g: number}> = ({x, y, at, g}) => (
	<>
		{[0, 1, 2].map((i) => {
			const t = (g - at - i * 7) / 40;
			if (t < 0 || t > 1) return null;
			return (
				<div key={i} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - c01((t - 0.6) / 0.4)}}>
					<Emo n="red-heart" x={x + (i - 1) * 70 + Math.sin(t * 7 + i) * 18} y={y - t * 260} s={86 - i * 12} noPop />
				</div>
			);
		})}
	</>
);

type Fx = {shake?: number; sy?: number; blink?: number; blush?: boolean; shiver?: number; tilt?: number; jaw?: number};
type Peek = {
	from: number; // he pops up (a frame of the old timeline)
	to: number; // and ducks away
	side: 1 | -1; // 1: the bottom-right corner, −1: the bottom-left
	inner: Key[]; // the arm towards the picture
	outer?: Key[]; // the arm at the edge
	look?: (g: number) => [number, number]; // [−1…1]: −1 — towards the picture, 1 — away from it
	fx?: (g: number) => Fx;
	hearts?: number; // hearts float up from here
	s?: number; // his size (0.85) and where his feet are (off the frame)
	x?: number;
	feet?: number;
};
const between = (g: number, a: number, b: number, ramp = 5) => Math.min(c01((g - a) / ramp), c01((b - g) / ramp));

// the punchlines he peeks in on
export const PEEKS: Peek[] = [
	// the wombat's prize: «сначала смешат» — he laughs, «задуматься» — he thinks
	{
		from: gw(8, 'исследования', -14),
		to: oldEnd(8, 14),
		side: -1,
		inner: [[0, 'down'], [gw(8, 'задуматься', -4), CHIN]],
		outer: [[0, 'down'], [gw(8, 'смешат', -2), 'hip']],
		look: (g) => (g < gw(8, 'задуматься') ? [-0.6, -0.1] : [-0.3, -0.85]),
		fx: (g) => {
			const l = between(g, gw(8, 'смешат', -2), gw(8, 'потом'), 4);
			return {shake: l * Math.sin(g * 1.9) * 7, blink: l, jaw: l * (0.4 + 0.3 * Math.abs(Math.sin(g * 0.8))), tilt: l * (6 + Math.sin(g * 1.3) * 4)};
		},
	},
	// Плутон: «а из планет его уже успели выгнать» — a shrug
	{
		from: gw(14, 'планет', -14),
		to: oldEnd(14, 18),
		side: 1,
		inner: [[0, 'down'], [gw(14, 'выгнать', -4), SHRUG]],
		outer: [[0, 'down'], [gw(14, 'выгнать', -4), SHRUG]],
		look: () => [0, 0],
		fx: (g) => ({tilt: 7 * c01((g - gw(14, 'выгнать', -4)) / 8)}),
	},
	// «неплохо мы устроились» — the hands on the hips, proud
	{
		from: gw(24, 'Неплохо', -12),
		to: oldEnd(24, 18),
		side: 1,
		inner: [[0, 'down'], [gw(24, 'Неплохо'), 'hip']],
		outer: [[0, 'down'], [gw(24, 'Неплохо'), 'hip']],
		look: () => [0, 0],
		fx: (g) => ({sy: 1 + 0.035 * c01((g - gw(24, 'Неплохо')) / 8)}),
	},
	// the like: «поставь лайк» — he shows the button; «а мне приятно» — a finger on his heart, the hearts, the blush
	{
		from: gw(27, 'поставь', -10),
		to: lineEnd(27, 10),
		side: 1,
		inner: [[0, 'down'], [gw(27, 'поставь'), PRESENT], [gw(27, 'приятно', -6), HEART_PT]],
		outer: [[0, 'down'], [gw(27, 'Идём', -2), 'wave']],
		look: (g) => (g < gw(27, 'Тебе') ? [-0.7, -0.1] : [0, 0]),
		fx: (g) => ({blush: g >= gw(27, 'приятно', -6)}),
		hearts: gw(27, 'приятно'),
	},
	// «у тебя шея жирафа. Просто очень короткая версия» — he stretches up, then ducks his head in
	{
		from: gw(37, 'шея', -14),
		to: oldEnd(37, 16),
		side: 1,
		inner: [[0, 'down'], [gw(37, 'шея', -2), RAISE], [gw(37, 'короткая', -4), 'down']],
		look: () => [0, 0],
		fx: (g) => {
			const up = between(g, gw(37, 'шея', -2), gw(37, 'Просто'), 6);
			const down = between(g, gw(37, 'короткая', -3), lineEnd(37, 30), 5);
			return {sy: 1 + 0.08 * up - 0.12 * down};
		},
	},
	// «представь, что пробуешь суп ногой» — he shows the bowl, then shudders
	{
		from: gw(41, 'пробуешь', -12),
		to: lineEnd(41, 16),
		side: 1,
		inner: [[0, 'down'], [gw(41, 'суп', -4), PRESENT], [gw(41, 'ногой', 6), 'down']],
		look: (g) => (g < gw(41, 'ногой') ? [-0.7, 0.2] : [0.7, -0.2]),
		fx: (g) => {
			const s = between(g, gw(41, 'ногой'), gw(41, 'ногой', 30), 4);
			return {shiver: s * 0.8, tilt: s * -8};
		},
	},
	// «можешь проверить прямо сейчас — я подожду» — a fist under the chin: he waits
	{
		from: gw(47, 'Можешь', -10),
		to: lineEnd(47, 12),
		side: -1,
		s: 0.76,
		x: 150,
		feet: 1250,
		inner: [[0, 'down'], [gw(47, 'подожду', -6), CHIN]],
		outer: [[0, 'down'], [gw(47, 'подожду', -6), 'hip']],
		look: () => [0, 0],
		fx: (g) => ({tilt: -5 * c01((g - gw(47, 'подожду', -6)) / 8)}),
	},
];

const S = 0.85;
const FEET = 1230;
const cornerX = (side: 1 | -1) => (side === 1 ? 1745 : 175);

// one peek at frame g
const PeekView: React.FC<{p: Peek; g: number}> = ({p, g}) => {
	const x = p.x ?? cornerX(p.side);
	const s = p.s ?? S;
	const feet = p.feet ?? FEET;
	const rise = sp(g, p.from, 160);
	const duck = ease((g - p.to) / 10);
	const dy = (1 - rise) * 620 + duck * 660;
	const fx = p.fx?.(g) ?? {};
	const jaw = Math.max(jawG(g), fx.jaw ?? 0);
	const lean = -p.side * 10 + (fx.shake ?? 0) * 0.3;
	const look = p.look?.(g) ?? [-0.5, 0];
	const innerSide = -p.side as 1 | -1;
	const inner = armAt(innerSide, g, p.inner, g);
	const outer = armAt(p.side, g, p.outer ?? [[0, 'down']], g);
	const head = Math.sin(g / 23) * 3 + (jaw - 0.25) * 3 + (fx.tilt ?? 0) * -p.side;
	return (
		<g transform={`translate(${x + (fx.shake ?? 0)},${feet + dy}) rotate(${lean}) scale(1,${fx.sy ?? 1}) translate(${-x},${-feet})`}>
			<Choby
				x={x}
				y={feet}
				s={s}
				jaw={jaw}
				blink={Math.max(blinkAt(g), fx.blink ?? 0)}
				look={[look[0] * p.side, look[1]]}
				tilt={head}
				armR={innerSide === 1 ? inner : outer}
				armL={innerSide === 1 ? outer : inner}
				f={g}
				blush={fx.blush}
				shiver={fx.shiver}
			/>
		</g>
	);
};

// all the peeks (frame = the old timeline: wrap it in Retimed with oldFrom 0)
export const ChobiPeeks: React.FC = () => {
	const g = useCurrentFrame();
	const on = PEEKS.filter((p) => g >= p.from && g < p.to + 12);
	if (!on.length) return null;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
				{on.map((p) => (
					<PeekView key={p.from} p={p} g={g} />
				))}
			</svg>
			{on.map((p) => (p.hearts !== undefined ? <Hearts key={`h${p.from}`} x={cornerX(p.side) - p.side * 110} y={560} at={p.hearts} g={g} /> : null))}
		</AbsoluteFill>
	);
};

// the greeting (S02, right after the first phrase): he pops up on the left and waves «сегодня…», throws a hand up on
// «чушь», raises a finger on «правда», shows the phone on «интернет» and lifts a hand on «сходится»
export const GreetChobi: React.FC<{first: number}> = ({first}) => {
	const f = useCurrentFrame();
	const g = shotStart(first) + f;
	const x = 360;
	const feet = 860;
	const k = sp(f, 2, 170);
	const jaw = jawG(g);
	const look: [number, number] = g < gw(2, 'чушь', -4) ? [0, 0] : [0.6, -0.1];
	return (
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<ellipse cx={x} cy={feet + 6} rx={150 * Math.min(1, k)} ry={16} fill="#000" opacity={0.22} />
			<g transform={`translate(${x},${feet}) scale(${k}) translate(${-x},${-feet})`}>
				<Choby
					x={x}
					y={feet}
					s={0.95}
					jaw={jaw}
					blink={blinkAt(g)}
					look={look}
					tilt={Math.sin(g / 23) * 3 + (jaw - 0.25) * 3}
					armR={armAt(1, g, [[0, 'wave'], [gw(2, 'чушь', -4), TEN], [gw(2, 'правда', -4), 'point'], [gw(2, 'интернет', -4), PRESENT], [gw(2, 'сходится', -4), RAISE]], g)}
					armL={armAt(-1, g, [[0, 'down'], [gw(2, 'чушь', -4), 'hip']], g)}
					f={g}
				/>
			</g>
		</svg>
	);
};

// the end: he stands on the left, talks, shows the comments, points the pointer at the subscribe button and waves
export const OutroChobi: React.FC<{first: number}> = ({first}) => {
	const f = useCurrentFrame();
	const g = shotStart(first) + f;
	const x = 360;
	const feet = 860;
	const sub = gw(48, 'подпишись', -4);
	const more = gw(48, 'много', -2);
	const jaw = jawG(g);
	const brain = between(g, gw(48, 'мозг', -2), gw(48, 'Напиши'), 6);
	const look: [number, number] = g < sub ? [0.55, -0.1] : g < more ? [0.7, 0.45] : [0, 0];
	return (
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<ellipse cx={x} cy={feet + 6} rx={150} ry={16} fill="#000" opacity={0.22} />
			<Choby
				x={x}
				y={feet}
				s={0.95}
				jaw={jaw}
				blink={blinkAt(g)}
				look={look}
				tilt={Math.sin(g / 23) * 3 + (jaw - 0.25) * 3}
				armR={armAt(1, g, [[0, PRESENT], [gw(48, 'взорвал', -4), TEN], [gw(48, 'комментариях', -4), PRESENT], [sub, 'pointer'], [more, 'wave']], g)}
				armL={armAt(-1, g, [[0, 'down'], [sub, 'hip']], g)}
				pointerAng={112}
				brain={brain}
				f={g}
			/>
		</svg>
	);
};
