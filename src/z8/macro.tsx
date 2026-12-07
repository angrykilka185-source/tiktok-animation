// «Пожар» — the close-ups: the power strip on the floor under the curtain (the plugs, the thin cable that heats up,
// the plastic that melts, the spark, the flame on the curtain's hem), the smoke detector seen big (its empty battery
// bay, the chirp), the kettle and the heater side by side.
import React from 'react';
import {clamp} from '../anim';
import {interpolate} from 'remotion';
import {Battery, FireDefs, Flame, Heater, mix, rnd, Spark, Wisps} from './kit';

const FL = 800; // the floor line in the close-up
// ------------------------------------------------------------------------------------- the power strip -----
// heat 0…1 (the thin cable glows), melt 0…1, spark 0…1 (its life), flame 0…1 (the curtain's hem catches), night 0…1
export const StripMacro: React.FC<{f: number; id: string; heat?: number; melt?: number; spark?: number; flame?: number; night?: number; curtain?: number}> = ({
	f,
	id,
	heat = 0,
	melt = 0,
	spark = 0,
	flame = 0,
	night = 0,
	curtain = 1,
}) => {
	const SX = 560; // the strip's left end
	const SW = 640;
	const sy = FL + 70;
	const wire = mix('#f4f4ee', '#ff4a12', heat);
	const body = mix('#f4f4ee', '#4a3226', melt * 0.85);
	const hemY = FL - 70; // the curtain's hem
	return (
		<g>
			<FireDefs />
			{/* the wall, the skirting, the floor */}
			<rect x={-40} y={-40} width={2000} height={FL + 40} fill="#f1d9b5" />
			{Array.from({length: 14}).map((_, i) => (
				<rect key={i} x={i * 150 + 30} y={-40} width={56} height={FL + 40} fill="#e9cca2" opacity={0.6} />
			))}
			<rect x={-40} y={FL - 44} width={2000} height={44} fill="#e8ddc8" />
			<rect x={-40} y={FL} width={2000} height={320} fill="#c08f5e" />
			{Array.from({length: 6}).map((_, i) => (
				<line key={i} x1={-40} y1={FL + 30 + i * 52} x2={1960} y2={FL + 30 + i * 52} stroke="#a87a4c" strokeWidth={4} />
			))}
			{Array.from({length: 18}).map((_, i) => (
				<line key={`v${i}`} x1={(i * 233 + (i % 2) * 120) % 1960} y1={FL + 30 + (i % 6) * 52} x2={(i * 233 + (i % 2) * 120) % 1960} y2={FL + 82 + (i % 6) * 52} stroke="#a87a4c" strokeWidth={4} />
			))}
			{/* the curtain hanging down to just above the strip */}
			{curtain > 0 && (
				<g>
					<path d={`M 380,-40 L 760,-40 L 760,${hemY} ${Array.from({length: 9}).map((_, i) => `L ${760 - (i + 1) * 42},${hemY + (i % 2 ? 12 : 0)}`).join(' ')} Z`} fill="#d9604a" />
					{Array.from({length: 5}).map((_, i) => (
						<rect key={i} x={400 + i * 76} y={-40} width={20} height={hemY + 40} rx={10} fill="#b8452f" opacity={0.75} />
					))}
					<rect x={370} y={hemY - 6} width={400} height={14} rx={7} fill="#c0503c" />
				</g>
			)}
			{/* the wall socket */}
			<g transform="translate(1560,600)">
				<rect x={-70} y={-70} width={140} height={140} rx={22} fill="#f8f8f4" stroke="#b9b3a6" strokeWidth={5} />
				<circle r={44} fill="#ecece6" stroke="#c9c2b2" strokeWidth={3} />
				<circle cx={-16} r={7} fill="#555" />
				<circle cx={16} r={7} fill="#555" />
			</g>
			{/* the heater at the left edge, warm */}
			<g transform={`translate(150,${FL + 40})`}>
				<Heater x={0} y={0} s={3.1} on f={f} ribs={5} />
			</g>
			{/* the cables: the heater's thick black one, the garland's thin green one, the phone's white one */}
			<path d={`M 300,${FL + 20} C 380,${FL + 120} 460,${sy - 40} ${SX + 70},${sy - 150}`} stroke="#2b2d33" strokeWidth={18} fill="none" strokeLinecap="round" />
			<path d={`M ${SX + 330},${sy - 150} C ${SX + 380},${sy - 40} 1300,${FL + 140} 1960,${FL + 120}`} stroke="#1f5a2f" strokeWidth={8} fill="none" />
			<path d={`M ${SX + 500},${sy - 150} C ${SX + 560},${sy - 60} 1100,${FL + 230} 1300,${FL + 250}`} stroke="#f4f4f4" strokeWidth={9} fill="none" />
			{/* the strip's own thin cable to the wall socket — the one that heats up */}
			{heat > 0.25 && <path d={`M ${SX + SW + 70},${sy - 60} C ${SX + SW + 200},${sy - 40} 1500,${FL + 10} 1545,620`} stroke="#ffb02a" strokeWidth={46} fill="none" strokeLinecap="round" opacity={(heat - 0.25) * 0.45} />}
			<path d={`M ${SX + SW + 70},${sy - 60} C ${SX + SW + 200},${sy - 40} 1500,${FL + 10} 1545,620`} stroke={wire} strokeWidth={16} fill="none" strokeLinecap="round" />
			{/* heat shimmer over the cable */}
			{heat > 0.3 &&
				[0, 1, 2, 3].map((k) => {
					const t = ((f + k * 11) % 40) / 40;
					return <path key={k} d={`M ${SX + SW + 120 + k * 90},${sy - 90 - t * 120} q 12,-16 0,-32 q -12,-16 0,-32`} stroke="#ff9a4a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={(heat - 0.3) * Math.sin(Math.PI * t)} />;
				})}
			{/* the strip */}
			<ellipse cx={SX + SW / 2} cy={sy + 10} rx={SW * 0.6} ry={22} fill="#000" opacity={0.25} />
			<path d={`M ${SX},${sy} L ${SX},${sy - 100} Q ${SX + SW / 2},${sy - 116 + melt * 34} ${SX + SW},${sy - 100} L ${SX + SW},${sy} Q ${SX + SW / 2},${sy + 8 + melt * 14} ${SX},${sy} Z`} fill={body} stroke="#8a8a82" strokeWidth={6} />
			<rect x={SX + SW + 6} y={sy - 92} width={70} height={56} rx={14} fill="#e04030" stroke="#8a2018" strokeWidth={5} />
			<circle cx={SX + SW + 41} cy={sy - 64} r={12} fill={night ? '#ff8a4a' : '#ffcf4a'} />
			{/* the plugs */}
			{[
				['#2b2d33', 70],
				['#2e8a4a', 330],
				['#f4f4f4', 500],
			].map(([c, px], i) => (
				<g key={i} transform={`translate(${SX + (px as number)},${sy - 104})`}>
					<rect x={-46} y={-80} width={92} height={86} rx={20} fill={c as string} stroke="#16161c" strokeWidth={5} />
					<rect x={-18} y={-136} width={36} height={60} rx={10} fill={c as string} stroke="#16161c" strokeWidth={5} />
				</g>
			))}
			{/* the empty socket */}
			<g transform={`translate(${SX + 200},${sy - 60})`}>
				<circle r={30} fill="#d8d8d2" />
				<circle cx={-11} r={6} fill="#555" />
				<circle cx={11} r={6} fill="#555" />
			</g>
			{/* the melting plastic drips */}
			{melt > 0.2 &&
				[0, 1, 2].map((k) => {
					const per = 50 + k * 13;
					const t = ((f + k * 19) % per) / per;
					return <ellipse key={k} cx={SX + SW + 90 + k * 40} cy={sy - 40 + t * 60} rx={9} ry={13} fill="#3a2a22" opacity={(melt - 0.2) * (1 - t)} />;
				})}
			{melt > 0.4 && <Wisps x={SX + SW + 100} y={sy - 80} f={f} n={6} dx={-60} dy={-260} s={1.6} o={(melt - 0.4) * 1.2} />}
			{/* the palm-sized flame on the hem */}
			{flame > 0 && <Flame x={600} y={hemY + 16} w={60 + flame * 90} h={70 + flame * 260} f={f} seed={4} glow={1.2} />}
			{/* the night */}
			{night > 0 && <rect x={-40} y={-40} width={2000} height={1160} fill="#0a1030" opacity={0.62 * night} />}
			{night > 0 && flame > 0 && <ellipse cx={600} cy={hemY - 40} rx={420 + flame * 300} ry={380 + flame * 200} fill="url(#fz-glow)" opacity={0.5 + flame * 0.3} style={{mixBlendMode: 'screen'}} />}
			{night > 0 && flame > 0 && <Flame x={600} y={hemY + 16} w={60 + flame * 90} h={70 + flame * 260} f={f} seed={4} glow={0} />}
			{/* the spark at the cable's root */}
			<Spark x={SX + SW + 80} y={sy - 64} p={spark} s={2.6} seed={id.length} />
		</g>
	);
};

// ---------------------------------------------------------------------------------------- the detector -----
// the smoke detector big, on the ceiling, seen from below at an angle; empty — its battery bay is open and empty
export const DetectorBig: React.FC<{f: number; x?: number; y?: number; s?: number; empty?: boolean; led?: 'off' | 'green' | 'red' | 'blink'; chirp?: number; scream?: number}> = ({
	f,
	x = 960,
	y = 330,
	s = 1,
	empty = false,
	led = 'green',
	chirp = 0,
	scream = 0,
}) => {
	const on = led === 'green' || led === 'red' || (led === 'blink' && f % 26 < 5);
	const lc = led === 'green' ? '#3adc6a' : '#ff3b2a';
	// seen from below: a short white cylinder on the ceiling — the arched band of its side, then its round face
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<ellipse cx={0} cy={-6} rx={292} ry={112} fill="#000" opacity={0.06} />
			<path d="M -270,-10 A 270,100 0 0 1 270,-10 L 270,40 A 270,100 0 0 0 -270,40 Z" fill="#e3e0d8" stroke="#b9b3a6" strokeWidth={5} strokeLinejoin="round" />
			<ellipse cx={0} cy={40} rx={270} ry={100} fill="#f7f6f1" stroke="#b9b3a6" strokeWidth={6} />
			<ellipse cx={0} cy={40} rx={178} ry={66} fill="none" stroke="#e2ded4" strokeWidth={8} />
			{/* the vents round the rim */}
			{Array.from({length: 18}).map((_, i) => {
				const a = (i / 18) * Math.PI * 2;
				return <line key={i} x1={Math.cos(a) * 198} y1={40 + Math.sin(a) * 73} x2={Math.cos(a) * 244} y2={40 + Math.sin(a) * 90} stroke="#cfcbc0" strokeWidth={12} strokeLinecap="round" />;
			})}
			{/* the test button and the LED */}
			<ellipse cx={30} cy={34} rx={54} ry={21} fill="#ecebe4" stroke="#c9c6bb" strokeWidth={4} />
			<ellipse cx={30} cy={30} rx={40} ry={14} fill="#f6f5f0" />
			<circle cx={150} cy={10} r={13} fill={on ? lc : '#8a8a84'} />
			{on && <circle cx={150} cy={10} r={34} fill={lc} opacity={0.3} />}
			{/* the battery hatch: open and empty, the snap hanging out on its wires — or shut */}
			{empty ? (
				<g>
					<rect x={-168} y={26} width={112} height={56} rx={10} fill="#2e2e36" stroke="#8a867c" strokeWidth={4} />
					<rect x={-150} y={32} width={16} height={10} rx={3} fill="#c9c6bb" />
					<rect x={-122} y={32} width={16} height={10} rx={3} fill="#c9c6bb" />
					<path d="M -168,82 L -56,82 L -62,128 L -162,128 Z" fill="#e3e0d8" stroke="#b9b3a6" strokeWidth={4} strokeLinejoin="round" />
					<path d="M -136,60 C -150,120 -120,160 -100,186" stroke="#e04030" strokeWidth={8} fill="none" strokeLinecap="round" />
					<path d="M -118,60 C -126,120 -96,156 -84,182" stroke="#16161c" strokeWidth={8} fill="none" strokeLinecap="round" />
					<rect x={-118} y={176} width={46} height={24} rx={6} fill="#2b2d33" transform="rotate(-18 -95 188)" />
				</g>
			) : (
				<g>
					<rect x={-168} y={26} width={112} height={56} rx={10} fill="#eceae3" stroke="#c9c6bb" strokeWidth={4} />
					<rect x={-128} y={46} width={32} height={10} rx={5} fill="#d6d2c8" />
				</g>
			)}
			{/* the chirp — a short peep; the scream — rings */}
			{chirp > 0 &&
				[1, 2, 3].map((k) => <path key={k} d={`M ${284 + k * 34},${-70 - k * 18} q ${30 + k * 10},${60 + k * 18} 0,${120 + k * 36}`} stroke="#ffd34a" strokeWidth={12} fill="none" strokeLinecap="round" opacity={chirp} />)}
			{scream > 0 &&
				[0, 1, 2].map((k) => {
					const t = ((f + k * 8) % 24) / 24;
					return <ellipse key={k} cx={0} cy={40} rx={300 + t * 500} ry={120 + t * 240} fill="none" stroke="#ff3b2a" strokeWidth={20 * (1 - t)} opacity={scream * (1 - t)} />;
				})}
		</g>
	);
};

// a clock face with hands that turn (for «всю ночь» and «две минуты»); spin — how many turns of the big hand
export const Clock: React.FC<{x: number; y: number; r?: number; spin?: number; color?: string}> = ({x, y, r = 80, spin = 0, color = '#16161c'}) => (
	<g transform={`translate(${x},${y})`}>
		<circle r={r} fill="#fff" stroke={color} strokeWidth={r * 0.1} />
		{Array.from({length: 12}).map((_, i) => (
			<line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.7} stroke={color} strokeWidth={r * 0.05} transform={`rotate(${i * 30})`} />
		))}
		<line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={color} strokeWidth={r * 0.07} strokeLinecap="round" transform={`rotate(${spin * 360})`} />
		<line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={color} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${spin * 30 + 90})`} />
		<circle r={r * 0.08} fill={color} />
	</g>
);
// a lightning bolt (power)
export const Bolt: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#ffd23a'}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M 10,-60 L -26,8 L 0,8 L -10,60 L 28,-12 L 2,-12 Z" fill={color} stroke="#16161c" strokeWidth={5} strokeLinejoin="round" />
);
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const _r = rnd;
