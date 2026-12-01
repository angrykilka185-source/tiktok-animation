// «5 человек, которые пережили невозможное» — the barge story: the T-36 landing barge side on, the snowy shore of
// Iturup (the Kurils), the aircraft carrier «Кирсардж» far out; inside the barge: the cramped cabin with its stove and
// bunks, the engine with its cooling pipes; the things they ate at the end (a belt, an accordion's leather, kirza boots),
// a pot, a mug, a potato, a calendar page.
import React from 'react';
import {HEAVY} from '../components/Overlays';
import {rnd} from '../z1/kit';

const GREY = '#7d8a86';
const GREY_D = '#5f6b68';
const GREY_L = '#9aa8a4';
// the T-36 barge side on, the bow (the ramp) to the right; about 640 long at s = 1, the waterline at y = 0
export const Barge: React.FC<{s?: number; rock?: number; tilt?: number; children?: React.ReactNode; flag?: boolean; f?: number}> = ({s = 1, tilt = 0, children, flag = true, f = 0}) => (
	<g transform={`rotate(${tilt}) scale(${s})`}>
		{/* the hull */}
		<path d="M -320,-70 L 300,-70 L 336,-8 L 330,34 L -310,34 C -326,20 -330,-40 -320,-70 Z" fill={GREY} />
		<path d="M -320,-24 L 318,-24 L 330,34 L -310,34 C -324,22 -326,0 -320,-24 Z" fill={GREY_D} />
		<rect x={-320} y={-74} width={620} height={10} fill={GREY_L} />
		<text x={60} y={-34} fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#e8ece8" textAnchor="middle">
			Т-36
		</text>
		{/* the bow ramp */}
		<path d="M 300,-70 L 336,-8 L 342,-14 L 318,-92 Z" fill={GREY_D} stroke={GREY_L} strokeWidth={3} />
		{/* rails along the deck */}
		{Array.from({length: 13}).map((_, i) => (
			<line key={i} x1={-100 + i * 30} y1={-74} x2={-100 + i * 30} y2={-104} stroke={GREY_D} strokeWidth={4} />
		))}
		<line x1={-100} y1={-104} x2={290} y2={-104} stroke={GREY_D} strokeWidth={4} />
		{children}
		{/* the wheelhouse at the stern, the exhaust pipe, the mast */}
		<rect x={-300} y={-200} width={190} height={130} rx={6} fill={GREY_L} />
		<rect x={-300} y={-206} width={190} height={14} rx={4} fill={GREY_D} />
		{[-280, -220, -160].map((x) => (
			<rect key={x} x={x} y={-180} width={40} height={34} rx={5} fill="#2a3a4a" />
		))}
		<rect x={-130} y={-250} width={18} height={50} fill="#3a3f47" />
		<line x1={-210} y1={-206} x2={-210} y2={-330} stroke={GREY_D} strokeWidth={8} />
		<line x1={-250} y1={-300} x2={-170} y2={-300} stroke={GREY_D} strokeWidth={5} />
		{flag && <path d={`M -210,-330 L -150,${-322 + Math.sin(f / 5) * 4} L -210,-306 Z`} fill="#d8261e" />}
		{/* the anchor chain hole at the bow */}
		<circle cx={300} cy={-40} r={8} fill="#2a2f36" />
	</g>
);
// the snowy coast of Iturup: dark hills with snow, a volcano (x0…x1 at sea level wl)
export const SnowIsland: React.FC<{x0: number; x1: number; wl: number; h?: number}> = ({x0, x1, wl, h = 300}) => {
	const W = x1 - x0;
	return (
		<g>
			<path
				d={`M ${x0},${wl} L ${x0 + W * 0.1},${wl - h * 0.55} L ${x0 + W * 0.3},${wl - h * 0.7} L ${x0 + W * 0.45},${wl - h} L ${x0 + W * 0.55},${wl - h * 0.98} L ${x0 + W * 0.7},${wl - h * 0.6} L ${x0 + W * 0.85},${wl - h * 0.5} L ${x1},${wl} Z`}
				fill="#4a4f5a"
			/>
			<path
				d={`M ${x0 + W * 0.36},${wl - h * 0.82} L ${x0 + W * 0.45},${wl - h} L ${x0 + W * 0.55},${wl - h * 0.98} L ${x0 + W * 0.63},${wl - h * 0.78} L ${x0 + W * 0.56},${wl - h * 0.84} L ${x0 + W * 0.5},${wl - h * 0.76} L ${x0 + W * 0.44},${wl - h * 0.86} Z`}
				fill="#f4f6f8"
			/>
			<path d={`M ${x0 + W * 0.05},${wl - h * 0.3} L ${x0 + W * 0.1},${wl - h * 0.55} L ${x0 + W * 0.3},${wl - h * 0.7} L ${x0 + W * 0.33},${wl - h * 0.56} L ${x0 + W * 0.2},${wl - h * 0.5} Z`} fill="#e8ecf0" />
			<rect x={x0} y={wl - 14} width={W} height={14} fill="#e8ecf0" />
		</g>
	);
};
// the aircraft carrier side on, the bow to the right (about 900 long at s = 1, the waterline at y = 0)
export const Carrier: React.FC<{s?: number; f?: number; helis?: number}> = ({s = 1, f = 0, helis = 0}) => (
	<g transform={`scale(${s})`}>
		<path d="M -440,-40 L 430,-40 L 470,-60 L 440,30 L -420,30 Z" fill="#7d8792" />
		<path d="M -480,-70 L 500,-70 L 500,-52 L -480,-52 Z" fill="#9aa4ae" />
		<rect x={-480} y={-76} width={980} height={8} fill="#5f6974" />
		<path d="M -440,-40 L 430,-40 L 440,-10 L -430,-10 Z" fill="#6f7984" />
		{Array.from({length: 18}).map((_, i) => (
			<rect key={i} x={-400 + i * 46} y={-34} width={14} height={10} fill="#4f5964" />
		))}
		{/* the island */}
		<path d="M 120,-76 L 120,-170 L 150,-200 L 250,-200 L 260,-170 L 260,-76 Z" fill="#8a949e" />
		<rect x={140} y={-188} width={100} height={14} fill="#3a4450" />
		<rect x={182} y={-280} width={10} height={80} fill="#5f6974" />
		<line x1={150} y1={-252} x2={224} y2={-252} stroke="#5f6974" strokeWidth={6} />
		<rect x={160} y={-216} width={50} height={18} fill="#6f7984" />
		<text x={-260} y={-90} fontFamily={HEAVY} fontWeight={900} fontSize={26} fill="#e8ecf0">
			33
		</text>
		{/* planes parked on the deck (tiny), the helicopters on it */}
		{[-380, -300, -220].map((x) => (
			<path key={x} d={`M ${x},-82 l 50,0 l -10,-10 l -30,0 Z`} fill="#4f5964" />
		))}
		{Array.from({length: helis}).map((_, i) => (
			<g key={i} transform={`translate(${-60 + i * 90},-80)`}>
				<path d="M -26,-2 C -26,-20 20,-22 30,-10 L 30,-2 Z" fill="#5f6b7a" />
				<line x1={-40} y1={-26} x2={40} y2={-26} stroke="#2c2f36" strokeWidth={4} transform={`rotate(${Math.sin(f + i) * 10} 0 -26)`} />
			</g>
		))}
	</g>
);
// the cramped cabin inside the barge (a box, 1920 × 1080): the riveted walls, a porthole, the bunks, the stove, a lamp
export const Cabin: React.FC<{f: number; dark?: number; porthole?: string}> = ({f, dark = 0, porthole = '#6a8aa8'}) => (
	<g>
		<rect x={0} y={0} width={1920} height={1080} fill="#6f7a6a" />
		<rect x={0} y={0} width={1920} height={90} fill="#5f6a5a" />
		{Array.from({length: 9}).map((_, i) => (
			<g key={i}>
				<line x1={i * 240} y1={90} x2={i * 240} y2={800} stroke="#5a6556" strokeWidth={6} />
				{Array.from({length: 8}).map((_, j) => (
					<circle key={j} cx={i * 240 + 14} cy={120 + j * 86} r={4} fill="#4f5a4c" />
				))}
			</g>
		))}
		{/* the porthole */}
		<circle cx={1500} cy={300} r={86} fill="#4f5a4c" />
		<circle cx={1500} cy={300} r={68} fill={porthole} />
		<path d={`M 1440,${312 + Math.sin(f / 9) * 18} Q 1500,${290 + Math.sin(f / 9) * 18} 1560,${312 + Math.sin(f / 9) * 18} L 1560,370 L 1440,370 Z`} fill="#2a4a6a" opacity={0.8} />
		{/* the bunks on the left */}
		{[330, 560].map((y) => (
			<g key={y}>
				<rect x={40} y={y} width={420} height={36} rx={6} fill="#4a5446" />
				<rect x={50} y={y - 30} width={400} height={34} rx={14} fill="#8a8470" />
			</g>
		))}
		<rect x={40} y={200} width={14} height={600} fill="#4a5446" />
		<rect x={446} y={200} width={14} height={600} fill="#4a5446" />
		{/* the stove (буржуйка) and its pipe */}
		<rect x={1660} y={560} width={150} height={240} rx={10} fill="#2f3236" />
		<rect x={1690} y={640} width={90} height={60} rx={6} fill={`rgb(${200 + Math.sin(f / 4) * 40},${90 + Math.sin(f / 3) * 30},40)`} opacity={1 - dark * 0.6} />
		<rect x={1720} y={90} width={34} height={470} fill="#2f3236" />
		{/* the floor */}
		<rect x={0} y={800} width={1920} height={280} fill="#4f5448" />
		{Array.from({length: 10}).map((_, i) => (
			<line key={i} x1={i * 220} y1={800} x2={i * 220 - 120} y2={1080} stroke="#454a3f" strokeWidth={5} />
		))}
		{/* the lamp */}
		<line x1={960} y1={0} x2={960} y2={110} stroke="#2f3236" strokeWidth={4} />
		<path d="M 920,110 L 1000,110 L 980,150 L 940,150 Z" fill="#2f3236" />
		<ellipse cx={960} cy={160} rx={22} ry={12} fill="#ffe9a0" opacity={1 - dark * 0.7} />
		<ellipse cx={960} cy={300} rx={520} ry={300} fill="#ffe9a0" opacity={0.07 * (1 - dark)} />
		{dark > 0 && <rect x={0} y={0} width={1920} height={1080} fill="#0a0e14" opacity={dark * 0.45} />}
	</g>
);
// a small table (x, y = the middle of its top)
export const Table: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 520}) => (
	<g>
		<rect x={x - w / 2} y={y} width={w} height={22} rx={4} fill="#8a6a44" />
		<rect x={x - w / 2 + 30} y={y + 22} width={18} height={160} fill="#6a5034" />
		<rect x={x + w / 2 - 48} y={y + 22} width={18} height={160} fill="#6a5034" />
	</g>
);
// the engine with its cooling pipes and the tap the water came from (x, y = its foot, ~600 wide)
export const Engine: React.FC<{x: number; y: number; s?: number; drip?: number; f?: number}> = ({x, y, s = 1, drip = 0, f = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-300} y={-260} width={480} height={260} rx={14} fill="#4f5a62" />
		<rect x={-280} y={-330} width={440} height={80} rx={10} fill="#5f6b74" />
		{Array.from({length: 6}).map((_, i) => (
			<rect key={i} x={-260 + i * 70} y={-322} width={50} height={64} rx={8} fill="#6f7b84" />
		))}
		<rect x={-300} y={-40} width={480} height={40} fill="#3a4248" />
		{/* the radiator and the pipes */}
		<rect x={200} y={-300} width={120} height={300} rx={8} fill="#5a4a3a" />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={210} y1={-280 + i * 30} x2={310} y2={-280 + i * 30} stroke="#3a2e24" strokeWidth={6} />
		))}
		<path d="M 180,-200 L 200,-200" stroke="#7a5a3a" strokeWidth={22} />
		<path d="M 260,0 L 260,60 L 360,60" stroke="#7a5a3a" strokeWidth={20} fill="none" strokeLinejoin="round" />
		{/* the tap */}
		<rect x={350} y={44} width={30} height={40} rx={6} fill="#8a6a3a" />
		<rect x={340} y={30} width={50} height={12} rx={4} fill="#c8402e" />
		{drip > 0 &&
			[0, 1, 2].map((k) => {
				const t = ((f + k * 8) % 24) / 24;
				return <ellipse key={k} cx={365} cy={90 + t * 80} rx={6} ry={9} fill="#9a6a3a" opacity={drip * (1 - t)} />;
			})}
		{/* rust stains */}
		{[
			[230, -120],
			[290, -60],
			[-120, -200],
		].map(([rx, ry], k) => (
			<ellipse key={k} cx={rx} cy={ry} rx={26} ry={14} fill="#8a4a24" opacity={0.5} />
		))}
	</g>
);
// a tin mug (rusty water inside: level 0…1)
export const Mug: React.FC<{x: number; y: number; s?: number; level?: number; rot?: number; water?: string}> = ({x, y, s = 1, level = 0.6, rot = 0, water = '#9a6a3a'}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -40,-90 L 40,-90 L 34,0 L -34,0 Z" fill="#c8ccd0" stroke="#8a9096" strokeWidth={4} />
		{level > 0 && <ellipse cx={0} cy={-90 + 90 * (1 - level) + 6} rx={36} ry={8} fill={water} />}
		<ellipse cx={0} cy={-90} rx={40} ry={9} fill="none" stroke="#8a9096" strokeWidth={4} />
		<path d="M 38,-70 C 70,-70 70,-24 36,-24" stroke="#8a9096" strokeWidth={8} fill="none" />
	</g>
);
// an army belt with a star buckle (laid out flat, ~300 long)
export const Belt: React.FC<{x: number; y: number; s?: number; rot?: number; cut?: number}> = ({x, y, s = 1, rot = 0, cut = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-150} y={-16} width={300 * (1 - cut * 0.5)} height={32} rx={6} fill="#6a4a2a" />
		<rect x={-150} y={-16} width={300 * (1 - cut * 0.5)} height={6} fill="#8a6a3a" />
		<rect x={-180} y={-26} width={52} height={52} rx={6} fill="#c8a84a" stroke="#8a6a2a" strokeWidth={4} />
		<path d="M -154,-14 L -149,-2 L -136,-2 L -146,6 L -142,18 L -154,10 L -166,18 L -162,6 L -172,-2 L -159,-2 Z" fill="#8a6a2a" />
	</g>
);
// a kirza boot side on (the toe to the right), ~180 tall
export const Boot: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -40,-180 L 30,-180 L 34,-50 C 60,-46 96,-36 104,-10 L 104,0 L -46,0 Z" fill="#2a2420" />
		<path d="M -40,-180 L 30,-180 L 30,-160 L -40,-160 Z" fill="#3a3430" />
		{Array.from({length: 6}).map((_, i) => (
			<line key={i} x1={-40} y1={-150 + i * 18} x2={30} y2={-150 + i * 18} stroke="#3a3430" strokeWidth={3} />
		))}
		<rect x={-48} y={-8} width={154} height={12} rx={4} fill="#1a1612" />
	</g>
);
// an accordion (a гармошка): two wooden keyboards and the bellows between them (open 0…1), ~260 wide
export const Accordion: React.FC<{x: number; y: number; s?: number; open?: number; leather?: boolean}> = ({x, y, s = 1, open = 0.6, leather = true}) => {
	const W = 80 + open * 120;
	const n = 7;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<rect x={-W / 2 - 70} y={-90} width={70} height={180} rx={8} fill="#8a3a2a" />
			{Array.from({length: 6}).map((_, i) => (
				<circle key={i} cx={-W / 2 - 35} cy={-70 + i * 28} r={8} fill="#f4f0e8" />
			))}
			<rect x={W / 2} y={-90} width={70} height={180} rx={8} fill="#8a3a2a" />
			{Array.from({length: 6}).map((_, i) => (
				<rect key={i} x={W / 2 + 14} y={-78 + i * 28} width={42} height={16} rx={3} fill="#f4f0e8" />
			))}
			{Array.from({length: n}).map((_, i) => (
				<path
					key={i}
					d={`M ${-W / 2 + (i * W) / n},-80 L ${-W / 2 + ((i + 0.5) * W) / n},-90 L ${-W / 2 + ((i + 1) * W) / n},-80 L ${-W / 2 + ((i + 1) * W) / n},80 L ${-W / 2 + ((i + 0.5) * W) / n},90 L ${-W / 2 + (i * W) / n},80 Z`}
					fill={i % 2 ? '#2a2420' : '#3a3430'}
				/>
			))}
			{leather && <rect x={-W / 2 - 4} y={-12} width={W + 8} height={24} fill="#6a4a2a" stroke="#4a3220" strokeWidth={3} />}
		</g>
	);
};
// a pot on a little stove, steam rising, strips of leather inside (k 0…1 how full)
export const Pot: React.FC<{x: number; y: number; s?: number; f: number; strips?: number; steam?: number}> = ({x, y, s = 1, f, strips = 0, steam = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{steam > 0 &&
			[0, 1, 2].map((k) => {
				const t = ((f + k * 14) % 42) / 42;
				return <ellipse key={k} cx={-40 + k * 40 + Math.sin(f / 7 + k) * 14} cy={-150 - t * 160} rx={26 + t * 20} ry={18 + t * 10} fill="#ffffff" opacity={steam * 0.45 * (1 - t)} />;
			})}
		<path d="M -120,-140 L 120,-140 L 106,0 L -106,0 Z" fill="#5a6066" />
		<ellipse cx={0} cy={-140} rx={120} ry={22} fill="#3a3f44" />
		<ellipse cx={0} cy={-140} rx={104} ry={16} fill="#8a6a3a" />
		{Array.from({length: strips}).map((_, i) => (
			<rect key={i} x={-80 + rnd(i) * 140} y={-150 + rnd(i + 3) * 8} width={40} height={10} rx={4} fill="#5a3a22" transform={`rotate(${rnd(i + 9) * 80 - 40} ${-60 + rnd(i) * 140} -146)`} />
		))}
		<rect x={-150} y={-120} width={36} height={14} rx={5} fill="#3a3f44" />
		<rect x={114} y={-120} width={36} height={14} rx={5} fill="#3a3f44" />
		{/* the stove under it */}
		<rect x={-120} y={0} width={240} height={30} fill="#2f3236" />
		{[-60, 0, 60].map((k) => (
			<path key={k} d={`M ${k - 14},0 Q ${k},${-24 - Math.sin(f / 3 + k) * 6} ${k + 14},0 Z`} fill="#4a8af0" opacity={0.9} />
		))}
	</g>
);
// a potato cut into four equal bits on a plate (k 0…1 how far apart the bits have moved)
export const Potato: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1],
		].map(([dx, dy], i) => (
			<g key={i} transform={`translate(${dx * k * 70},${dy * k * 24})`}>
				<path d={`M 0,0 L ${dx * 40},0 A 40,26 0 0 ${dx * dy > 0 ? 1 : 0} 0,${dy * 26} Z`} fill="#c8a060" stroke="#9a7840" strokeWidth={3} />
			</g>
		))}
	</g>
);
// a tear-off calendar page (big date)
export const CalPage: React.FC<{x: number; y: number; s?: number; day: string; month: string; rot?: number}> = ({x, y, s = 1, day, month, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-140} width={220} height={260} rx={10} fill="#fbf8f0" stroke="#c8c0b0" strokeWidth={4} />
		<rect x={-110} y={-140} width={220} height={50} rx={10} fill="#d8352e" />
		{[-60, 0, 60].map((k) => (
			<circle key={k} cx={k} cy={-150} r={9} fill="#5a5a5a" />
		))}
		<text x={0} y={50} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={120} fill="#22252b">
			{day}
		</text>
		<text x={0} y={100} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#d8352e">
			{month}
		</text>
	</g>
);
