// «Факты» — the building blocks of every picture: background, headline, emoji (Fluent Emoji, MIT, vector),
// labels, stamps, hand-drawn arrows and rings. Everything appears on a frame `at` (fact-local, old timeline).
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import EMOJI from './emoji.json';

export const FONT = "'Montserrat', 'DejaVu Sans', sans-serif";
export const RED = '#ff2d3a';
export const YEL = '#ffd60a';
export const GRN = '#2bd66b';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - c01(x), 3);
// 0 → 1 with a little overshoot, starting at frame `at`
export const sp = (f: number, at: number, stiff = 170) => (f < at ? 0 : spring({frame: f - at, fps: 30, config: {damping: 11, stiffness: stiff, mass: 0.7}}));

const E = EMOJI as Record<string, {body: string; w: number; h: number}>;

// one emoji, centred on (x, y), `s` px wide
export const Emo: React.FC<{n: string; x: number; y: number; s: number; at?: number; rot?: number; flip?: boolean; bob?: number; out?: number; op?: number; filter?: string; noPop?: boolean}> = ({
	n, x, y, s, at = 0, rot = 0, flip, bob = 0, out, op = 1, filter, noPop,
}) => {
	const f = useCurrentFrame();
	const e = E[n];
	if (!e || f < at) return null;
	const k = noPop ? 1 : sp(f, at);
	const o = out !== undefined ? 1 - c01((f - out) / 6) : 1;
	if (o <= 0) return null;
	const dy = bob ? Math.sin((f - at) / 14) * bob : 0;
	return (
		<svg
			viewBox={`0 0 ${e.w} ${e.h}`}
			width={s}
			height={s}
			style={{position: 'absolute', left: x - s / 2, top: y - s / 2 + dy, transform: `scale(${(flip ? -1 : 1) * k}, ${k}) rotate(${rot}deg)`, opacity: o * op, filter, overflow: 'visible'}}
			dangerouslySetInnerHTML={{__html: e.body}}
		/>
	);
};

// a bold label with a dark outline (the WTF look); `box` puts it on a coloured plate
export const Txt: React.FC<{x: number; y: number; size: number; at?: number; color?: string; box?: string; rot?: number; w?: number; out?: number; children: React.ReactNode; align?: 'center' | 'left' | 'right'; ink?: string}> = ({
	x, y, size, at = 0, color = '#fff', box, rot = 0, w = 1400, out, children, align = 'center', ink,
}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const k = sp(f, at, 200);
	const o = out !== undefined ? 1 - c01((f - out) / 6) : 1;
	if (o <= 0) return null;
	const left = align === 'center' ? x - w / 2 : align === 'left' ? x : x - w;
	return (
		<div style={{position: 'absolute', left, top: y - size * 0.7, width: w, textAlign: align, opacity: o, transform: `rotate(${rot}deg) scale(${k})`, transformOrigin: `${align === 'left' ? 0 : align === 'right' ? '100%' : '50%'} 50%`}}>
			<span
				style={{
					display: 'inline-block',
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: size,
					lineHeight: 1.08,
					color: box ? (ink ?? '#111') : color,
					background: box,
					padding: box ? `${size * 0.12}px ${size * 0.38}px` : 0,
					borderRadius: box ? size * 0.22 : 0,
					WebkitTextStroke: box ? undefined : `${Math.max(3, size * 0.09)}px #111`,
					paintOrder: 'stroke fill',
					boxShadow: box ? '0 10px 0 rgba(0,0,0,0.35)' : undefined,
					textShadow: box ? undefined : '0 8px 0 rgba(0,0,0,0.35)',
					whiteSpace: 'pre-line',
				}}
			>
				{children}
			</span>
		</div>
	);
};

// a stamp that slams onto the picture
export const Stamp: React.FC<{x: number; y: number; at: number; text: string; color?: string; size?: number; rot?: number}> = ({x, y, at, text, color = GRN, size = 96, rot = -8}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const t = c01((f - at) / 7);
	const k = 2.4 - 1.4 * ease(t);
	return (
		<div style={{position: 'absolute', left: x - 900, top: y - size, width: 1800, textAlign: 'center', opacity: c01(t * 3), transform: `rotate(${rot}deg) scale(${k})`}}>
			<span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: size, color, border: `${size * 0.11}px solid ${color}`, borderRadius: size * 0.2, padding: `${size * 0.05}px ${size * 0.35}px`, background: 'rgba(0,0,0,0.25)', letterSpacing: 4}}>
				{text}
			</span>
		</div>
	);
};

// a red marker arrow drawn from (x1, y1) to (x2, y2), bent sideways by `bend`
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; at: number; bend?: number; color?: string; w?: number}> = ({x1, y1, x2, y2, at, bend = 0.2, color = RED, w = 16}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const t = ease((f - at) / 9);
	const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
	const my = (y1 + y2) / 2 + (x2 - x1) * bend;
	const len = Math.hypot(x2 - x1, y2 - y1) * 1.15;
	const ang = Math.atan2(y2 - my, x2 - mx);
	const hx = (a: number) => x2 - Math.cos(ang + a) * 46;
	const hy = (a: number) => y2 - Math.sin(ang + a) * 46;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
			{t > 0.9 && <path d={`M ${hx(0.55)} ${hy(0.55)} L ${x2} ${y2} L ${hx(-0.55)} ${hy(-0.55)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
		</svg>
	);
};

// a red marker ring around (x, y)
export const Ring: React.FC<{x: number; y: number; rx: number; ry?: number; at: number; color?: string; w?: number}> = ({x, y, rx, ry, at, color = RED, w = 14}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const t = ease((f - at) / 10);
	const r2 = ry ?? rx;
	const len = Math.PI * 2 * Math.max(rx, r2) * 1.12;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<ellipse cx={x} cy={y} rx={rx} ry={r2} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - t)} transform={`rotate(-12 ${x} ${y})`} />
		</svg>
	);
};

// a red cross over (x, y)
export const Cross: React.FC<{x: number; y: number; s: number; at: number; color?: string}> = ({x, y, s, at, color = RED}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const a = ease((f - at) / 5);
	const b = ease((f - at - 4) / 5);
	const h = s / 2;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path d={`M ${x - h} ${y - h} L ${x - h + s * a} ${y - h + s * a}`} stroke={color} strokeWidth={s * 0.12} strokeLinecap="round" />
			{b > 0 && <path d={`M ${x + h} ${y - h} L ${x + h - s * b} ${y - h + s * b}`} stroke={color} strokeWidth={s * 0.12} strokeLinecap="round" />}
		</svg>
	);
};

// a bar that grows from x1 to x2 (a stretch of time), with a label above
export const Bar: React.FC<{x1: number; x2: number; y: number; at: number; color?: string; label?: string; h?: number}> = ({x1, x2, y, at, color = YEL, label, h = 22}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const t = ease((f - at) / 14);
	return (
		<>
			<div style={{position: 'absolute', left: x1, top: y - h / 2, width: (x2 - x1) * t, height: h, background: color, borderRadius: h / 2, boxShadow: '0 6px 0 rgba(0,0,0,0.3)'}} />
			{label && (
				<Txt x={(x1 + x2) / 2} y={y - 70} size={58} at={at + 6}>
					{label}
				</Txt>
			)}
		</>
	);
};

// the background of a fact: a radial gradient with drifting dots and a vignette
export const Bg: React.FC<{a: string; b: string}> = ({a, b}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${a} 0%, ${b} 75%)`}}>
			<AbsoluteFill
				style={{
					backgroundImage: 'radial-gradient(rgba(255,255,255,0.13) 3px, transparent 3.5px)',
					backgroundSize: '64px 64px',
					backgroundPosition: `${(f * 0.8) % 64}px ${(f * 0.4) % 64}px`,
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
		</AbsoluteFill>
	);
};

// the headline of a fact, top centre
export const Head: React.FC<{text: string; at?: number; color?: string}> = ({text, at = 2, color = YEL}) => {
	const f = useCurrentFrame();
	const k = sp(f, at, 220);
	return (
		<div style={{position: 'absolute', top: 34, left: 0, width: 1920, textAlign: 'center', transform: `translateY(${(1 - k) * -160}px)`}}>
			<span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: '#111', background: color, padding: '10px 34px', borderRadius: 14, transform: 'rotate(-1.5deg)', boxShadow: '0 9px 0 rgba(0,0,0,0.35)', letterSpacing: 1}}>
				{text}
			</span>
		</div>
	);
};

// the slow push-in of the whole picture plus a snap at the second paragraph (`beat`)
export const Cam: React.FC<{beat?: number; children: React.ReactNode; z?: number}> = ({beat, children, z = 0.06}) => {
	const f = useCurrentFrame();
	const slow = 1 + z * c01(f / 420);
	const snap = beat !== undefined && f >= beat ? 0.04 * (1 - Math.exp(-(f - beat) / 4)) : 0;
	return <AbsoluteFill style={{transform: `scale(${slow + snap})`}}>{children}</AbsoluteFill>;
};

// the whole picture slides in at the start of a fact
export const SlideIn: React.FC<{children: React.ReactNode}> = ({children}) => {
	const f = useCurrentFrame();
	const t = ease(f / 8);
	return <AbsoluteFill style={{transform: `translateX(${(1 - t) * 260}px)`, opacity: c01(f / 4)}}>{children}</AbsoluteFill>;
};

export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
