// «5 человек, которые пережили невозможное» — the sky: skies (high and clear, the storm), clouds, lightning; the planes
// side on (the An-24, the Tu-16 bomber, the Lockheed Electra of LANSA 508) that can break apart; the tail section that
// fell with Лариса; a row of seats seen from the front; helicopters from the side and from above.
import React from 'react';
import {interpolate} from 'remotion';
import {clamp} from '../anim';
import {rnd} from '../z1/kit';

// ------------------------------------------------------------------------------------------------- skies -----
export type SkyKind = 'high' | 'storm' | 'day' | 'dusk' | 'night';
const SKIES: Record<SkyKind, [string, string, string]> = {
	high: ['#1f5fbf', '#5fa3e6', '#cfe9fb'],
	storm: ['#0f1522', '#232c3f', '#3c4760'],
	day: ['#4fa0e6', '#9fd0f2', '#e6f5fd'],
	dusk: ['#2a2f6a', '#c0607a', '#f6b07a'],
	night: ['#050816', '#0c1534', '#1c2a58'],
};
export const SkyBox: React.FC<{id: string; kind?: SkyKind; y0?: number; y1?: number; stars?: number; f?: number}> = ({id, kind = 'high', y0 = -60, y1 = 1140, stars = 0, f = 0}) => {
	const [a, b, c] = SKIES[kind];
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-sk`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={a} />
					<stop offset="0.6" stopColor={b} />
					<stop offset="1" stopColor={c} />
				</linearGradient>
			</defs>
			<rect x={-200} y={y0} width={2320} height={y1 - y0} fill={`url(#${id}-sk)`} />
			{stars > 0 &&
				Array.from({length: 60}).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 99) * 700} r={1.5 + rnd(i + 7) * 2} fill="#fff" opacity={stars * (0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i)))} />)}
		</g>
	);
};
// one puffy cloud (w wide), its flat bottom at y = 0
export const Cloud: React.FC<{w?: number; c?: string; d?: string; seed?: number}> = ({w = 300, c = '#ffffff', d = '#dfe9f3', seed = 1}) => {
	const n = 4 + (seed % 3);
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const t = i / (n - 1);
				const r = w * (0.16 + 0.12 * Math.sin(Math.PI * t) + rnd(seed * 7 + i) * 0.05);
				return <circle key={`d${i}`} cx={-w / 2 + w * t} cy={-r * 0.7 + 6} r={r} fill={d} />;
			})}
			{Array.from({length: n}).map((_, i) => {
				const t = i / (n - 1);
				const r = w * (0.16 + 0.12 * Math.sin(Math.PI * t) + rnd(seed * 7 + i) * 0.05);
				return <circle key={`c${i}`} cx={-w / 2 + w * t - r * 0.12} cy={-r * 0.8} r={r * 0.92} fill={c} />;
			})}
			<rect x={-w / 2 - w * 0.05} y={-w * 0.12} width={w * 1.1} height={w * 0.12} rx={w * 0.06} fill={d} />
		</g>
	);
};
// a field of clouds drifting by: dx — how far the field has moved (px), dy — vertical drift (a fall: clouds rush up)
export const CloudField: React.FC<{dx?: number; dy?: number; n?: number; y0?: number; y1?: number; s?: number; seed?: number; c?: string; d?: string; op?: number}> = ({
	dx = 0,
	dy = 0,
	n = 8,
	y0 = 0,
	y1 = 1080,
	s = 1,
	seed = 1,
	c,
	d,
	op = 1,
}) => (
	<g opacity={op}>
		{Array.from({length: n}).map((_, i) => {
			const W = 2600;
			const H = y1 - y0 + 600;
			const x = ((((rnd(seed * 31 + i) * W - dx) % W) + W) % W) - 340;
			const y = ((((rnd(seed * 17 + i) * H + dy) % H) + H) % H) + y0 - 300;
			return (
				<g key={i} transform={`translate(${x},${y}) scale(${s * (0.7 + rnd(seed + i * 3) * 0.7)})`}>
					<Cloud w={320} seed={seed * 5 + i} c={c} d={d} />
				</g>
			);
		})}
	</g>
);
// the sea of clouds under a plane flying high: a white rolling floor at y
export const CloudSea: React.FC<{y: number; dx?: number; c?: string; d?: string}> = ({y, dx = 0, c = '#ffffff', d = '#d6e6f4'}) => (
	<g>
		{[0, 1].map((k) => (
			<g key={k}>
				{Array.from({length: 14}).map((_, i) => {
					const x = ((((i * 170 - dx * (k ? 1 : 0.6)) % 2380) + 2380) % 2380) - 230;
					const r = 90 + rnd(i * 3 + k) * 70;
					return <circle key={i} cx={x} cy={y + k * 50 + 30} r={r} fill={k ? c : d} />;
				})}
			</g>
		))}
		<rect x={-200} y={y + 90} width={2320} height={1200} fill={c} />
	</g>
);
// a lightning bolt from (x0, y0) to (x1, y1) with a few zigzags; k 0…1 its brightness
export const Bolt: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; seed?: number; w?: number}> = ({x0, y0, x1, y1, k, seed = 1, w = 10}) => {
	if (k <= 0.01) return null;
	const pts: [number, number][] = [[x0, y0]];
	const N = 7;
	for (let i = 1; i < N; i++) {
		const t = i / N;
		pts.push([x0 + (x1 - x0) * t + (rnd(seed * 13 + i) - 0.5) * 140, y0 + (y1 - y0) * t]);
	}
	pts.push([x1, y1]);
	const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x},${y}`).join(' ');
	return (
		<g opacity={k}>
			<path d={d} stroke="#8fc8ff" strokeWidth={w * 3} fill="none" strokeLinejoin="round" opacity={0.45} />
			<path d={d} stroke="#ffffff" strokeWidth={w} fill="none" strokeLinejoin="round" />
		</g>
	);
};
// rain streaks over the frame (wind leans them)
export const Rain: React.FC<{f: number; n?: number; k?: number; lean?: number; speed?: number}> = ({f, n = 80, k = 0.4, lean = -16, speed = 40}) => (
	<g opacity={k}>
		{Array.from({length: n}).map((_, i) => {
			const x = (i * 137 + f * speed * 0.4) % 2100;
			const y = (i * 263 + f * speed) % 1180;
			return <line key={i} x1={x} y1={y - 40} x2={x + lean} y2={y + 20} stroke="#cfe0ee" strokeWidth={2.5} />;
		})}
	</g>
);
// wind lines (a fall: the lines rush upward)
export const WindLines: React.FC<{f: number; n?: number; k?: number; up?: boolean; speed?: number}> = ({f, n = 22, k = 0.5, up = true, speed = 60}) => (
	<g opacity={k}>
		{Array.from({length: n}).map((_, i) => {
			const x = rnd(i * 7) * 1920;
			const L = 80 + rnd(i * 3) * 160;
			const y = up ? 1200 - ((i * 211 + f * speed) % 1500) : (i * 211 + f * speed) % 1500;
			return up ? (
				<line key={i} x1={x} y1={y} x2={x} y2={y + L} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
			) : (
				<line key={i} x1={1920 - y} y1={x * 0.56} x2={1920 - y - L} y2={x * 0.56} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
			);
		})}
	</g>
);

// ------------------------------------------------------------------------------------------------- planes ----
// a jagged break across a fuselage at x (from y0 to y1)
const jag = (x: number, y0: number, y1: number, dir: 1 | -1, seed = 1) => {
	const N = 6;
	let d = '';
	for (let i = 0; i <= N; i++) {
		const y = y0 + ((y1 - y0) * i) / N;
		d += ` L ${x + dir * (i % 2 ? 14 : -6) + (rnd(seed + i) - 0.5) * 10},${y}`;
	}
	return d;
};
export type Piece = {dx?: number; dy?: number; rot?: number};
const T = (p?: Piece, cx = 0, cy = 0) => (p ? `translate(${p.dx ?? 0},${p.dy ?? 0}) rotate(${p.rot ?? 0} ${cx} ${cy})` : undefined);
// a spinning propeller disc (side on: a thin ellipse)
const Prop: React.FC<{x: number; y: number; r: number; f: number; on?: boolean}> = ({x, y, r, f, on = true}) => (
	<g>
		<ellipse cx={x} cy={y} rx={r * 0.12} ry={r} fill="#dfe6ee" opacity={on ? 0.45 : 0} />
		<line x1={x} y1={y - r * Math.cos(f * (on ? 1.3 : 0))} x2={x} y2={y + r * Math.cos(f * (on ? 1.3 : 0))} stroke="#2c2f36" strokeWidth={6} strokeLinecap="round" opacity={on ? 0.5 : 1} />
		<circle cx={x} cy={y} r={r * 0.16} fill="#9aa3ad" />
	</g>
);
// An-24, side on, the nose to the right, about 640 long at s = 1 (the fuselage centre line at y = 0); Aeroflot-like
// colours: white top, a blue band along the windows, grey belly. The pieces move apart when they are given: front
// (the cockpit and the front cabin), tail (the rear cabin and the fin), wing (the wing with both engines).
export const An24: React.FC<{f?: number; s?: number; front?: Piece; tail?: Piece; wing?: Piece; broken?: boolean; props?: boolean}> = ({f = 0, s = 1, front, tail, wing, broken = false, props = true}) => {
	const B = 40; // where it breaks
	const body = (x0: number, x1: number) => (
		<g>
			<rect x={x0} y={-34} width={x1 - x0} height={68} fill="#f4f6f8" />
			<rect x={x0} y={8} width={x1 - x0} height={26} fill="#c9d0d8" />
			<rect x={x0} y={-12} width={x1 - x0} height={12} fill="#2f6fb8" />
			{Array.from({length: 22}).map((_, i) => {
				const x = -230 + i * 22;
				return x > x0 + 6 && x < x1 - 14 ? <rect key={i} x={x} y={-24} width={11} height={13} rx={5} fill="#3a4b63" /> : null;
			})}
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			{/* the far stabiliser and the wing behind the body */}
			<g transform={T(wing, 0, -40)}>
				<path d="M -60,-44 L 90,-44 L 96,-36 L -64,-36 Z" fill="#b8c2cc" />
			</g>
			<g transform={T(tail, -200, 0)}>
				<path d="M -330,-22 L -250,-26 L -250,-14 L -330,-14 Z" fill="#b8c2cc" />
				{/* the rear fuselage and the fin */}
				{body(-250, B)}
				<path d={`M -250,-34 C -280,-30 -310,-24 -330,-14 L -334,0 C -310,10 -280,24 -250,34 Z`} fill="#f4f6f8" />
				<path d="M -334,0 C -310,10 -280,24 -250,34 L -250,8 C -280,10 -310,6 -334,0 Z" fill="#c9d0d8" />
				<path d="M -300,-26 L -350,-150 L -318,-150 L -246,-34 Z" fill="#f4f6f8" stroke="#c9d0d8" strokeWidth={3} />
				<path d="M -330,-122 L -350,-150 L -318,-150 L -306,-122 Z" fill="#2f6fb8" />
				<rect x={-334} y={-104} width={22} height={14} fill="#d63a2f" transform="rotate(-20 -323 -97)" />
				<path d="M -340,-20 L -250,-30 L -250,-22 L -344,-12 Z" fill="#dfe5ea" />
				{broken && <path d={`M ${B},-34 ${jag(B, -34, 34, 1, 3)} L ${B - 10},34 L ${B - 10},-34 Z`} fill="#55595f" />}
			</g>
			<g transform={T(front, 150, 0)}>
				{body(B, 250)}
				{/* the nose and the cockpit windows */}
				<path d="M 250,-34 C 300,-32 330,-14 334,4 C 330,22 300,34 250,34 Z" fill="#f4f6f8" />
				<path d="M 250,8 L 250,34 C 300,34 330,22 334,4 C 320,10 290,10 250,8 Z" fill="#c9d0d8" />
				<path d="M 290,-24 L 318,-14 L 316,-6 L 288,-10 Z" fill="#3a4b63" />
				<rect x={250} y={-12} width={60} height={12} fill="#2f6fb8" />
				{broken && <path d={`M ${B},-34 ${jag(B, -34, 34, -1, 3)} L ${B + 10},34 L ${B + 10},-34 Z`} fill="#55595f" />}
			</g>
			{/* the near wing (high, on top) with the engines under it */}
			<g transform={T(wing, 0, -40)}>
				<path d="M -70,-40 C -70,-48 92,-50 104,-42 L 100,-32 L -66,-32 Z" fill="#dfe5ea" stroke="#b8c2cc" strokeWidth={3} />
				{[0].map((k) => (
					<g key={k}>
						<path d="M -40,-34 L 108,-34 C 124,-34 130,-24 130,-14 L 110,-6 L -30,-10 Z" fill="#e8ecf0" stroke="#b8c2cc" strokeWidth={3} />
						<rect x={60} y={-30} width={40} height={6} rx={3} fill="#9aa3ad" />
						{props && <Prop x={136} y={-20} r={46} f={f} on={!wing} />}
					</g>
				))}
			</g>
		</g>
	);
};
// the tail section that came down with Лариса (seen side on, the break open to the right so the seat inside shows);
// its fin points up and back; about 380 long at s = 1, the centre at (0, 0)
export const TailPiece: React.FC<{s?: number; children?: React.ReactNode}> = ({s = 1, children}) => (
	<g transform={`scale(${s})`}>
		<path d="M -190,-30 L -280,-170 L -236,-170 L -120,-60 Z" fill="#f4f6f8" stroke="#c9d0d8" strokeWidth={4} />
		<path d="M -262,-142 L -280,-170 L -236,-170 L -220,-142 Z" fill="#2f6fb8" />
		<path d="M -210,-20 L -330,-12 L -330,4 L -210,0 Z" fill="#dfe5ea" />
		{/* the open cabin: dark inside, the seat and Лариса drawn in the children */}
		<path d="M -230,-60 C -120,-70 60,-70 150,-64 L 170,70 C 80,76 -120,76 -220,60 C -250,40 -250,-40 -230,-60 Z" fill="#f4f6f8" />
		<path d="M -220,60 C -120,76 80,76 170,70 L 168,46 C 70,52 -120,52 -226,36 Z" fill="#c9d0d8" />
		<path d="M -120,-52 C -40,-58 80,-58 140,-54 L 156,58 C 90,62 -40,62 -116,56 Z" fill="#2a2e36" />
		{children}
		<path d={`M 140,-54 ${jag(150, -54, 64, 1, 9)} L 170,70 L 176,-66 Z`} fill="#55595f" />
		<rect x={-226} y={-40} width={110} height={14} fill="#2f6fb8" />
	</g>
);
// the Tu-16 bomber, side on, the nose to the LEFT, about 700 long (the swept far wing showing); silver with red stars
export const Tu16: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		{/* the far wing, swept back */}
		<path d="M -60,-6 L 150,-80 L 210,-80 L 120,6 Z" fill="#8f99a3" />
		<path d="M -330,-8 C -330,-30 -300,-40 -250,-40 L 300,-30 C 330,-28 340,-12 340,0 C 340,12 330,22 300,24 L -250,30 C -300,30 -330,18 -330,-8 Z" fill="#c3cbd3" />
		<path d="M -250,10 L 300,6 C 330,6 340,4 340,0 C 340,12 330,22 300,24 L -250,30 C -300,30 -330,18 -330,-8 C -320,4 -290,10 -250,10 Z" fill="#a3adb7" />
		{/* the glazed nose and the cockpit */}
		<path d="M -330,-8 C -330,-24 -314,-34 -290,-36 L -288,10 C -312,8 -330,4 -330,-8 Z" fill="#7fb3d6" stroke="#5a6470" strokeWidth={3} />
		<path d="M -250,-40 C -236,-58 -200,-60 -180,-40 Z" fill="#5f8fb0" stroke="#5a6470" strokeWidth={3} />
		{/* the engine at the wing root and its intake */}
		<path d="M -120,-30 L 80,-34 C 100,-34 110,-20 110,-6 L -110,0 C -126,-4 -130,-24 -120,-30 Z" fill="#b2bbc4" stroke="#8f99a3" strokeWidth={3} />
		<ellipse cx={-120} cy={-15} rx={10} ry={16} fill="#3a3f47" />
		{/* the swept fin and the tail guns */}
		<path d="M 190,-28 L 300,-150 L 340,-150 L 300,-28 Z" fill="#c3cbd3" stroke="#a3adb7" strokeWidth={3} />
		<path d="M 330,-6 L 368,-10 L 368,4 L 330,6 Z" fill="#7fb3d6" stroke="#5a6470" strokeWidth={2} />
		<path d="M 220,-20 L 330,-40 L 350,-40 L 290,-14 Z" fill="#a3adb7" />
		{/* the near wing (swept, coming towards us) */}
		<path d="M -40,6 L 110,110 L 180,110 L 110,2 Z" fill="#b2bbc4" stroke="#8f99a3" strokeWidth={3} />
		{/* red stars */}
		{[
			[250, -100, 18],
			[60, -10, 16],
		].map(([x, y, r], k) => (
			<path
				key={k}
				d={
					Array.from({length: 10})
						.map((_, i) => {
							const a = -Math.PI / 2 + (i * Math.PI) / 5;
							const rr = i % 2 === 0 ? r : r * 0.42;
							return `${i ? 'L' : 'M'} ${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
						})
						.join(' ') + ' Z'
				}
				fill="#d63a2f"
				stroke="#ffffff"
				strokeWidth={2}
			/>
		))}
	</g>
);
// the Lockheed L-188 Electra (LANSA flight 508), side on, the nose to the right, ~620 long: a low wing with four
// turboprops (two show), white with a dark blue band and a red tail
export const Electra: React.FC<{f?: number; s?: number; front?: Piece; tail?: Piece; wing?: Piece; broken?: boolean; fire?: number}> = ({f = 0, s = 1, front, tail, wing, broken = false, fire = 0}) => {
	const B = 20;
	const body = (x0: number, x1: number) => (
		<g>
			<rect x={x0} y={-36} width={x1 - x0} height={72} fill="#f6f6f2" />
			<rect x={x0} y={12} width={x1 - x0} height={24} fill="#cfd3d6" />
			<rect x={x0} y={-6} width={x1 - x0} height={10} fill="#1f3f7a" />
			{Array.from({length: 20}).map((_, i) => {
				const x = -220 + i * 23;
				return x > x0 + 6 && x < x1 - 14 ? <rect key={i} x={x} y={-24} width={12} height={14} rx={4} fill="#3a4b63" /> : null;
			})}
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			<g transform={T(tail, -200, 0)}>
				{body(-240, B)}
				<path d="M -240,-36 C -280,-30 -300,-20 -322,-8 L -322,4 C -300,14 -280,24 -240,36 Z" fill="#f6f6f2" />
				<path d="M -290,-26 L -320,-150 L -282,-150 L -236,-36 Z" fill="#c8302a" />
				<path d="M -330,-10 L -240,-16 L -240,-6 L -332,-2 Z" fill="#dfe2e4" />
				{broken && <path d={`M ${B},-36 ${jag(B, -36, 36, 1, 5)} L ${B - 10},36 L ${B - 10},-36 Z`} fill="#55595f" />}
			</g>
			<g transform={T(front, 150, 0)}>
				{body(B, 250)}
				<path d="M 250,-36 C 296,-34 324,-16 330,4 C 324,24 296,36 250,36 Z" fill="#f6f6f2" />
				<path d="M 286,-26 L 312,-14 L 310,-6 L 284,-10 Z" fill="#3a4b63" />
				<rect x={250} y={-6} width={70} height={10} fill="#1f3f7a" />
				{broken && <path d={`M ${B},-36 ${jag(B, -36, 36, -1, 5)} L ${B + 10},36 L ${B + 10},-36 Z`} fill="#55595f" />}
			</g>
			<g transform={T(wing, 20, 30)}>
				<path d="M -90,26 C -80,40 120,44 140,34 L 136,24 L -86,18 Z" fill="#dfe2e4" stroke="#b8bec4" strokeWidth={3} />
				{[-10, 70].map((x, k) => (
					<g key={k}>
						<path d={`M ${x - 40},14 L ${x + 50},14 C ${x + 62},14 ${x + 66},22 ${x + 66},28 L ${x + 50},36 L ${x - 36},34 Z`} fill="#e8eaec" stroke="#b8bec4" strokeWidth={3} />
						<Prop x={x + 70} y={25} r={40} f={f + k} on={!wing} />
					</g>
				))}
				{fire > 0 && (
					<g opacity={fire}>
						{[0, 1, 2, 3].map((i) => (
							<ellipse key={i} cx={20 - i * 34 - Math.sin(f / 2 + i) * 6} cy={20 - i * 6} rx={26 - i * 3} ry={16 - i * 2} fill={i % 2 ? '#ffb02e' : '#ff6a2a'} />
						))}
					</g>
				)}
			</g>
		</g>
	);
};
// bits of a plane falling
export const Debris: React.FC<{f: number; x: number; y: number; t: number; n?: number; seed?: number; spread?: number}> = ({f, x, y, t, n = 14, seed = 1, spread = 1}) =>
	t <= 0 ? null : (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const a = rnd(seed + i) * Math.PI * 2;
				const v = (40 + rnd(seed * 3 + i) * 160) * spread;
				const dx = Math.cos(a) * v * t;
				const dy = Math.sin(a) * v * t + 260 * t * t;
				const r = 8 + rnd(i + 5) * 18;
				return (
					<rect
						key={i}
						x={x + dx - r / 2}
						y={y + dy - r / 3}
						width={r}
						height={r * 0.6}
						fill={i % 3 ? '#c9d0d8' : '#55595f'}
						transform={`rotate(${f * (4 + i) + i * 40} ${x + dx} ${y + dy})`}
						opacity={Math.max(0, 1 - t * 0.5)}
					/>
				);
			})}
		</g>
	);

// a row of three seats seen from the front (x, y = the middle of the seat cushions' front edge), w — one seat's width
export const SeatRow: React.FC<{x?: number; y?: number; s?: number; c?: string; d?: string; n?: number; head?: boolean; children?: React.ReactNode; front?: React.ReactNode}> = ({
	x = 0,
	y = 0,
	s = 1,
	c = '#3d5a8a',
	d = '#2f4a75',
	n = 3,
	head = true,
	children,
	front,
}) => {
	const W = 150;
	const x0 = (-W * n) / 2;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{/* the backs */}
			{Array.from({length: n}).map((_, i) => (
				<g key={i}>
					<rect x={x0 + i * W + 8} y={-300} width={W - 16} height={300} rx={22} fill={c} />
					<rect x={x0 + i * W + 8} y={-300} width={W - 16} height={300} rx={22} fill="none" stroke={d} strokeWidth={6} />
					{head && <rect x={x0 + i * W + 26} y={-292} width={W - 52} height={60} rx={10} fill="#f3f1ea" />}
				</g>
			))}
			{children}
			{/* the cushions and the armrests */}
			{Array.from({length: n}).map((_, i) => (
				<rect key={`c${i}`} x={x0 + i * W + 6} y={-44} width={W - 12} height={50} rx={14} fill={d} />
			))}
			{Array.from({length: n + 1}).map((_, i) => (
				<rect key={`a${i}`} x={x0 + i * W - 9} y={-110} width={18} height={100} rx={8} fill="#8a96a8" />
			))}
			<rect x={x0 + 10} y={2} width={W * n - 20} height={14} rx={6} fill="#5a6678" />
			{front}
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ helicopters -
// a helicopter side on, the nose to the right (about 420 long at s = 1, the skids at y = 0); kind: 'navy' (an H-34:
// the big round nose, a tail wheel), 'mi8' (Aeroflot orange-and-grey), 'rescue' (white and red)
export const Heli: React.FC<{f: number; s?: number; kind?: 'navy' | 'mi8' | 'rescue' | 'army'}> = ({f, s = 1, kind = 'rescue'}) => {
	const C = {navy: ['#7d8c9c', '#5d6b7a', '#e8e8e8'], mi8: ['#e88a2e', '#8a939c', '#ffffff'], rescue: ['#f2f2ee', '#d8352e', '#2c6fd8'], army: ['#5f6f46', '#4b5838', '#d8dcc4']}[kind];
	const blade = Math.sin(f * 1.7);
	return (
		<g transform={`scale(${s})`}>
			{/* the tail boom, the fin and the tail rotor */}
			<path d="M -60,-90 L -300,-110 L -300,-92 L -60,-56 Z" fill={C[1]} />
			<path d="M -290,-104 L -320,-170 L -294,-170 L -270,-104 Z" fill={C[1]} />
			<circle cx={-300} cy={-150} r={34} fill="#dfe6ee" opacity={0.4} />
			<line x1={-300} y1={-184} x2={-300} y2={-116} stroke="#2c2f36" strokeWidth={5} transform={`rotate(${f * 40} -300 -150)`} />
			{/* the cabin */}
			<path d="M -90,-150 C -90,-176 60,-180 110,-160 C 150,-144 160,-100 150,-70 C 140,-44 110,-36 60,-36 L -80,-36 C -96,-36 -100,-60 -96,-90 Z" fill={C[0]} />
			<path d="M -96,-90 L 154,-90 C 152,-80 150,-74 150,-70 C 140,-44 110,-36 60,-36 L -80,-36 C -96,-36 -100,-60 -96,-90 Z" fill={C[1]} opacity={0.55} />
			<path d="M 96,-150 C 130,-140 146,-118 148,-96 L 100,-96 Z" fill="#9fd3f0" stroke="#3a4b63" strokeWidth={4} />
			{[-60, -16, 28].map((x) => (
				<rect key={x} x={x} y={-140} width={32} height={30} rx={6} fill="#9fd3f0" stroke="#3a4b63" strokeWidth={3} />
			))}
			{kind === 'rescue' && <path d="M -96,-84 L 150,-84 L 150,-72 L -96,-72 Z" fill={C[2]} />}
			{kind === 'navy' && (
				<text x={-30} y={-52} fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={22} fill="#ffffff">
					NAVY
				</text>
			)}
			{/* the skids (or wheels) */}
			{kind === 'navy' ? (
				<g>
					<line x1={60} y1={-36} x2={70} y2={-10} stroke="#3a3f47" strokeWidth={6} />
					<circle cx={70} cy={-8} r={10} fill="#2c2f36" />
					<circle cx={-250} cy={-92} r={7} fill="#2c2f36" />
				</g>
			) : (
				<g stroke="#3a3f47" strokeWidth={6} strokeLinecap="round">
					<line x1={-50} y1={-36} x2={-60} y2={-8} />
					<line x1={80} y1={-36} x2={90} y2={-8} />
					<line x1={-110} y1={-6} x2={140} y2={-6} />
				</g>
			)}
			{/* the main rotor: a mast, a blur and a blade */}
			<rect x={4} y={-196} width={16} height={22} fill="#3a3f47" />
			<ellipse cx={12} cy={-198} rx={290} ry={12} fill="#dfe6ee" opacity={0.45} />
			<line x1={12 - 290 * blade} y1={-198} x2={12 + 290 * blade} y2={-198} stroke="#2c2f36" strokeWidth={7} strokeLinecap="round" />
		</g>
	);
};
// a helicopter from above (the rotor a blurred disc), heading `ang` degrees (0 = to the right)
export const HeliTop: React.FC<{x: number; y: number; s?: number; ang?: number; f: number; c?: string}> = ({x, y, s = 1, ang = 0, f, c = '#e88a2e'}) => (
	<g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`}>
		<ellipse cx={-10} cy={6} rx={60} ry={24} fill="#000" opacity={0.18} transform="translate(30,40)" />
		<rect x={-150} y={-6} width={130} height={12} rx={6} fill={c} />
		<rect x={-160} y={-24} width={10} height={48} rx={4} fill="#3a3f47" />
		<path d="M -40,-26 C 20,-30 60,-22 70,0 C 60,22 20,30 -40,26 C -56,20 -56,-20 -40,-26 Z" fill={c} />
		<path d="M 30,-20 C 52,-16 66,-8 68,0 C 66,8 52,16 30,20 Z" fill="#9fd3f0" />
		<circle cx={0} cy={0} r={130} fill="#ffffff" opacity={0.22} />
		{[0, 1, 2].map((k) => (
			<line key={k} x1={0} y1={0} x2={130} y2={0} stroke="#2c2f36" strokeWidth={6} strokeLinecap="round" transform={`rotate(${f * 37 + k * 120})`} opacity={0.6} />
		))}
	</g>
);

// the cabin seen from the front, looking down the aisle (everyone faces us): the overhead bins, the windows with clouds
// going by, rows of seats with passengers getting smaller towards the back; seatC — the seat colour; side: seats per
// side; the nearest row is left out (the scene draws its own people in front)
export const CabinView: React.FC<{id: string; f?: number; seatC?: string; seatD?: string; side?: number; rows?: number; storm?: number; shake?: [number, number]; empty?: boolean}> = ({
	id,
	f = 0,
	seatC = '#3d5a8a',
	seatD = '#2f4a75',
	side = 3,
	rows = 7,
	storm = 0,
	shake = [0, 0],
	empty = false,
}) => {
	const V = {x: 960, y: 400};
	const P = (x: number, y: number, k: number): [number, number] => [V.x + (x - V.x) * k, V.y + (y - V.y) * k];
	const kOf = (r: number) => 1 / (1 + 0.42 * r);
	const skin = ['#f2c3a0', '#e3b088', '#c89068', '#f0c4a0', '#d8a07a'];
	const hair = ['#3a2a20', '#8a6a3a', '#1a1414', '#c8a062', '#5a3a22'];
	const items = [];
	for (let r = rows; r >= 1; r--) {
		const k = kOf(r);
		for (const sd of [-1, 1]) {
			for (let i = 0; i < side; i++) {
				// the seat's centre at the near plane: left block from x = 60 to 720, right from 1200 to 1860
				const cxN = sd < 0 ? 140 + i * 210 : 1780 - i * 210;
				const [cx, top] = P(cxN, 330, k);
				const [, bot] = P(cxN, 900, k);
				const w = 190 * k;
				const seed = r * 7 + i * 3 + (sd > 0 ? 50 : 0);
				const sitting = !empty && rnd(seed) > 0.25;
				items.push(
					<g key={`${r}-${sd}-${i}`}>
						<rect x={cx - w / 2} y={top} width={w} height={(bot - top) * 0.75} rx={18 * k} fill={seatC} />
						<rect x={cx - w / 2 + 14 * k} y={top + 8 * k} width={w - 28 * k} height={44 * k} rx={8 * k} fill="#f3f1ea" />
						{sitting && (
							<g>
								<rect x={cx - w * 0.36} y={top + 150 * k} width={w * 0.72} height={(bot - top) * 0.42} rx={30 * k} fill={['#5a7a9a', '#9a5a4a', '#6a8a5a', '#8a7a5a', '#4a4a6a'][seed % 5]} />
								<circle cx={cx} cy={top + 110 * k} r={52 * k} fill={skin[seed % 5]} />
								<path
									d={`M ${cx - 54 * k},${top + 104 * k} C ${cx - 58 * k},${top + 40 * k} ${cx + 58 * k},${top + 40 * k} ${cx + 54 * k},${top + 104 * k} C ${cx + 30 * k},${top + 76 * k} ${cx - 30 * k},${top + 76 * k} ${cx - 54 * k},${top + 104 * k} Z`}
									fill={hair[seed % 5]}
								/>
								<circle cx={cx - 18 * k} cy={top + 112 * k} r={6 * k} fill="#22252b" />
								<circle cx={cx + 18 * k} cy={top + 112 * k} r={6 * k} fill="#22252b" />
							</g>
						)}
						<rect x={cx - w / 2} y={top + (bot - top) * 0.62} width={w} height={(bot - top) * 0.16} rx={10 * k} fill={seatD} />
					</g>,
				);
			}
		}
	}
	// the windows between the rows (left and right walls)
	const wins = [];
	for (let r = rows; r >= 0; r--) {
		const k = kOf(r + 0.5);
		for (const sd of [-1, 1]) {
			const [wx, wy] = P(sd < 0 ? -40 : 1960, 300, k);
			const ww = 70 * k;
			const wh = 110 * k;
			wins.push(
				<g key={`w${r}${sd}`}>
					<rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} rx={ww * 0.45} fill="#e8eef4" />
					<rect x={wx - ww * 0.36} y={wy - wh * 0.4} width={ww * 0.72} height={wh * 0.8} rx={ww * 0.34} fill={storm > 0.5 ? '#3a4458' : '#9fd0f2'} />
					<ellipse cx={wx + ((f * 6 + r * 37) % 60) * k - 30 * k} cy={wy} rx={18 * k} ry={8 * k} fill="#ffffff" opacity={storm > 0.5 ? 0.3 : 0.85} />
				</g>,
			);
		}
	}
	const [sx, sy] = shake;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<rect x={-100} y={-100} width={2120} height={1300} fill="#dfe3e6" />
			{/* the ceiling, the walls, the floor converging on V */}
			<path d={`M -100,-100 L 2020,-100 L ${V.x + 260},${V.y - 120} L ${V.x - 260},${V.y - 120} Z`} fill="#f2f4f5" />
			<path d={`M -100,-100 L ${V.x - 260},${V.y - 120} L ${V.x - 260},${V.y + 70} L -100,1200 Z`} fill="#d8dde2" />
			<path d={`M 2020,-100 L ${V.x + 260},${V.y - 120} L ${V.x + 260},${V.y + 70} L 2020,1200 Z`} fill="#cfd5da" />
			<rect x={V.x - 260} y={V.y - 120} width={520} height={190} fill="#c8ced4" />
			<path d={`M ${V.x - 90},${V.y + 70} L ${V.x + 90},${V.y + 70} L 1180,1200 L 740,1200 Z`} fill="#4a5a8a" />
			{wins}
			{/* the overhead bins */}
			<path d={`M -100,40 L ${V.x - 260},${V.y - 90} L ${V.x - 260},${V.y - 40} L -100,260 Z`} fill="#eef1f3" stroke="#c8ced4" strokeWidth={4} />
			<path d={`M 2020,40 L ${V.x + 260},${V.y - 90} L ${V.x + 260},${V.y - 40} L 2020,260 Z`} fill="#e6eaed" stroke="#c8ced4" strokeWidth={4} />
			{items}
			{storm > 0 && <rect x={-100} y={-100} width={2120} height={1300} fill="#101828" opacity={storm * 0.3} />}
		</g>
	);
};
export const _A = {interpolate, clamp};
