// YouTube covers for «Факты, которые звучат как ложь» (1280×720, no Чоби), two ideas for a thumbnail test
// («Тест и сравнение» in YouTube Studio):
//   CoverFaktyA — Клеопатра drawn close up for the cover (kohl eyes, black wig with a fringe, gold diadem with the
//                 cobra, a broad collar) takes a selfie at the pyramids on a smartphone in a red circle; «ЭТО ПРАВДА?!»
//   CoverFaktyB — the screen split in two: on the left a great white shark with its mouth open in the sea, on the
//                 right a big leafy tree on a meadow; across the top «АКУЛЫ СТАРШЕ ДЕРЕВЬЕВ?» (all drawn here)
// The bottom-right corner stays empty for YouTube's timestamp.
// Render: npx remotion still CoverFaktyA out/cover/fakty-a.png --scale=1.5   (→ 1920×1080)
import React from 'react';
import {AbsoluteFill} from 'remotion';

const YEL = '#ffd60a';
const INK = '#111111';
const RED = '#ff2d2d';
const GOLD = '#f3c437';
const GOLD_D = '#a87a12';
const LAPIS = '#2453c2';
const TURQ = '#22b8b0';
const CARN = '#c8452c';
const SKIN = '#eaa979';
const SKIN_D = '#c07e50';

// big straight words: Inter Display Black at its own proportions, a thick black edge, a drop shadow
const Word: React.FC<{x: number; y: number; size: number; text: string; fill?: string}> = ({x, y, size, text, fill = YEL}) => {
	const common = {x, fontSize: size, textAnchor: 'middle' as const, strokeLinejoin: 'round' as const, letterSpacing: -size * 0.01};
	return (
		<g fontFamily="'Inter Display', 'Inter', sans-serif" fontWeight={900}>
			<text {...common} y={y + size * 0.08} fill="rgba(0,0,0,0.55)" stroke="rgba(0,0,0,0.55)" strokeWidth={size * 0.2}>
				{text}
			</text>
			<text {...common} y={y} fill={fill} stroke={INK} strokeWidth={size * 0.15} paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};

// one centred line of words in different colours, in the same style as Word
const Headline: React.FC<{y: number; size: number; parts: [string, string][]}> = ({y, size, parts}) => {
	const common = {x: 640, fontSize: size, textAnchor: 'middle' as const, strokeLinejoin: 'round' as const, letterSpacing: -size * 0.01, wordSpacing: size * 0.16, style: {whiteSpace: 'pre' as const}};
	return (
		<g fontFamily="'Inter Display', 'Inter', sans-serif" fontWeight={900}>
			<text {...common} y={y + size * 0.08} fill="rgba(0,0,0,0.55)" stroke="rgba(0,0,0,0.55)" strokeWidth={size * 0.2}>
				{parts.map(([t], i) => (
					<tspan key={i}>{t}</tspan>
				))}
			</text>
			<text {...common} y={y} stroke={INK} strokeWidth={size * 0.15} paintOrder="stroke">
				{parts.map(([t, fill], i) => (
					<tspan key={i} fill={fill}>
						{t}
					</tspan>
				))}
			</text>
		</g>
	);
};

// a white «sticker» edge round everything inside, and a soft shadow under it
const StickerDefs: React.FC<{id: string; r: number}> = ({id, r}) => (
	<filter id={id} filterUnits="userSpaceOnUse" x={-400} y={-400} width={2200} height={1600}>
		<feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
		<feGaussianBlur in="d" stdDeviation={8} result="b" />
		<feOffset in="b" dx={0} dy={10} result="bo" />
		<feFlood floodColor="#000" floodOpacity={0.35} />
		<feComposite in2="bo" operator="in" result="sh" />
		<feFlood floodColor="#ffffff" />
		<feComposite in2="d" operator="in" result="o" />
		<feMerge>
			<feMergeNode in="sh" />
			<feMergeNode in="o" />
			<feMergeNode in="SourceGraphic" />
		</feMerge>
	</filter>
);

const Pyramid: React.FC<{x: number; base: number; h: number; w: number}> = ({x, base, h, w}) => (
	<g>
		<path d={`M ${x},${base - h} L ${x + w / 2},${base} L ${x - w / 2},${base} Z`} fill="#f2c46d" />
		<path d={`M ${x},${base - h} L ${x + w / 2},${base} L ${x + w * 0.12},${base} Z`} fill="#c88a3a" />
		{[0.25, 0.5, 0.75].map((t) => (
			<line key={t} x1={x - (w / 2) * t} y1={base - h * (1 - t)} x2={x + (w / 2) * t} y2={base - h * (1 - t)} stroke="#8a5a20" strokeWidth={3} opacity={0.3} />
		))}
	</g>
);

// ------------------------------------------------------------------------------------------------ Клеопатра -----
// one kohl-lined eye at (cx, cy); dir = 1 for the eye on the right of the picture (its wing points right)
const Eye: React.FC<{cx: number; cy: number; dir: 1 | -1; id: string}> = ({cx, cy, dir, id}) => {
	const X = (dx: number) => cx + dir * dx;
	const white = `M ${X(-32)},${cy} C ${X(-18)},${cy - 25} ${X(18)},${cy - 27} ${X(35)},${cy - 5} C ${X(18)},${cy + 18} ${X(-16)},${cy + 19} ${X(-32)},${cy} Z`;
	return (
		<g>
			{/* lapis eye shadow up to the brow */}
			<path d={`M ${X(-34)},${cy - 2} C ${X(-22)},${cy - 40} ${X(24)},${cy - 44} ${X(48)},${cy - 16} C ${X(22)},${cy - 30} ${X(-18)},${cy - 28} ${X(-34)},${cy - 2} Z`} fill="url(#cfaShadow)" />
			<clipPath id={id}>
				<path d={white} />
			</clipPath>
			<path d={white} fill="#fffaf4" />
			<g clipPath={`url(#${id})`}>
				<circle cx={cx + dir * 2} cy={cy - 1} r={18} fill="url(#cfaIris)" />
				<circle cx={cx + dir * 2} cy={cy - 1} r={8} fill="#140b05" />
				<path d={`M ${X(-32)},${cy - 30} L ${X(36)},${cy - 30} L ${X(36)},${cy - 12} C ${X(14)},${cy - 22} ${X(-14)},${cy - 20} ${X(-32)},${cy - 8} Z`} fill="#000" opacity={0.12} />
			</g>
			<circle cx={cx + dir * 2 - 6} cy={cy - 9} r={6} fill="#ffffff" />
			<circle cx={cx + dir * 2 + 7} cy={cy + 5} r={2.6} fill="#ffffff" />
			{/* the kohl: a thick upper line that flicks up into a wing, a thin lower line out to meet it */}
			<path d={`M ${X(-34)},${cy + 1} C ${X(-18)},${cy - 27} ${X(18)},${cy - 30} ${X(37)},${cy - 6}`} fill="none" stroke="#120c0a" strokeWidth={7} strokeLinecap="round" />
			<path d={`M ${X(30)},${cy - 11} L ${X(64)},${cy - 25} L ${X(38)},${cy}  Z`} fill="#120c0a" strokeLinejoin="round" stroke="#120c0a" strokeWidth={3} />
			<path d={`M ${X(-30)},${cy + 3} C ${X(-14)},${cy + 19} ${X(16)},${cy + 19} ${X(37)},${cy - 3} L ${X(58)},${cy - 9}`} fill="none" stroke="#120c0a" strokeWidth={3.5} strokeLinecap="round" />
			{/* the brow, raised: she can't believe it either */}
			<path d={`M ${X(-30)},${cy - 40} Q ${X(2)},${cy - 60} ${X(42)},${cy - 44}`} fill="none" stroke="#120c0a" strokeWidth={10} strokeLinecap="round" />
		</g>
	);
};

// Клеопатра's head and shoulders, the head's centre at (0, 0)
const CleoBust: React.FC = () => {
	const face = 'M 0,-140 C 76,-140 120,-90 120,-8 C 120,72 70,138 0,138 C -70,138 -120,72 -120,-8 C -120,-90 -76,-140 0,-140 Z';
	return (
		<g>
			<defs>
				<radialGradient id="cfaSkin" cx="0.4" cy="0.32" r="0.78">
					<stop offset="0" stopColor="#ffdcb8" />
					<stop offset="0.55" stopColor="#f2b382" />
					<stop offset="1" stopColor="#d58b58" />
				</radialGradient>
				<linearGradient id="cfaNeck" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#c98352" />
					<stop offset="0.5" stopColor="#e29e6c" />
				</linearGradient>
				<linearGradient id="cfaWig" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2e231d" />
					<stop offset="1" stopColor="#100b09" />
				</linearGradient>
				<linearGradient id="cfaGold" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff2a8" />
					<stop offset="0.45" stopColor={GOLD} />
					<stop offset="1" stopColor={GOLD_D} />
				</linearGradient>
				<linearGradient id="cfaLinen" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fffaf0" />
					<stop offset="1" stopColor="#e3d8c0" />
				</linearGradient>
				<linearGradient id="cfaShadow" x1="0" y1="1" x2="0" y2="0">
					<stop offset="0" stopColor="#1f5fd0" />
					<stop offset="1" stopColor="#5ad1ff" stopOpacity={0.7} />
				</linearGradient>
				<radialGradient id="cfaIris" cx="0.4" cy="0.35" r="0.7">
					<stop offset="0" stopColor="#9a6236" />
					<stop offset="0.65" stopColor="#4a2a14" />
					<stop offset="1" stopColor="#24130a" />
				</radialGradient>
				<radialGradient id="cfaBlush" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#ff6b81" stopOpacity={0.55} />
					<stop offset="1" stopColor="#ff6b81" stopOpacity={0} />
				</radialGradient>
				<clipPath id="cfaCollarClip">
					<rect x={-330} y={214} width={660} height={320} />
				</clipPath>
				<clipPath id="cfaMouth">
					<path d="M -46,64 Q 0,76 46,64 Q 40,106 0,110 Q -40,106 -46,64 Z" />
				</clipPath>
			</defs>
			{/* the wig behind: straight black hair to the shoulders */}
			<path d="M -190,232 L -190,-30 C -190,-202 190,-202 190,-30 L 190,232 Z" fill="url(#cfaWig)" />
			{/* the neck and the shadow under the chin */}
			<path d="M -46,80 L -46,250 L 46,250 L 46,80 Z" fill="url(#cfaNeck)" />
			<ellipse cx={0} cy={146} rx={50} ry={16} fill="#8a4a24" opacity={0.3} />
			{/* the white linen dress */}
			<path d="M -310,430 L -310,330 C -305,272 -230,246 -150,240 L 150,240 C 230,246 305,272 310,330 L 310,430 Z" fill="url(#cfaLinen)" />
			{/* the broad collar: gold, carnelian, lapis and turquoise bands with a fringe of gold drops */}
			<g clipPath="url(#cfaCollarClip)">
				{[
					[236, GOLD_D],
					[230, GOLD],
					[212, CARN],
					[192, GOLD],
					[182, LAPIS],
					[156, GOLD],
					[146, TURQ],
					[120, GOLD],
					[108, CARN],
					[94, GOLD],
					[78, '#e29e6c'],
				].map(([r, c]) => (
					<circle key={String(r)} cx={0} cy={200} r={Number(r)} fill={String(c)} />
				))}
				{Array.from({length: 15}, (_, i) => {
					const a = (Math.PI * (12 + i * 11)) / 180;
					return <ellipse key={i} cx={Math.cos(a) * 236} cy={200 + Math.sin(a) * 236} rx={8} ry={12} fill={GOLD} stroke={GOLD_D} strokeWidth={2} transform={`rotate(${(a * 180) / Math.PI - 90} ${Math.cos(a) * 236} ${200 + Math.sin(a) * 236})`} />;
				})}
			</g>
			{/* the face */}
			<path d={face} fill="url(#cfaSkin)" />
			<circle cx={-78} cy={50} r={30} fill="url(#cfaBlush)" />
			<circle cx={78} cy={50} r={30} fill="url(#cfaBlush)" />
			<Eye cx={-50} cy={-2} dir={-1} id="cfaEyeL" />
			<Eye cx={50} cy={-2} dir={1} id="cfaEyeR" />
			{/* the nose */}
			<ellipse cx={-4} cy={22} rx={5} ry={13} fill="#ffffff" opacity={0.28} />
			<path d="M -8,40 Q 0,48 8,40" fill="none" stroke="#b06a40" strokeWidth={4.5} strokeLinecap="round" />
			{/* a big happy grin in red lipstick */}
			<path d="M -46,64 Q 0,76 46,64 Q 40,106 0,110 Q -40,106 -46,64 Z" fill="#5e1020" />
			<g clipPath="url(#cfaMouth)">
				<rect x={-46} y={60} width={92} height={17} rx={5} fill="#ffffff" />
				<ellipse cx={0} cy={106} rx={24} ry={11} fill="#e2546a" />
			</g>
			<path d="M -49,63 Q -24,57 0,66 Q 24,57 49,63" fill="none" stroke="#c22d3d" strokeWidth={6} strokeLinecap="round" />
			<path d="M -46,67 Q -38,110 0,113 Q 38,110 46,67" fill="none" stroke="#c22d3d" strokeWidth={7} strokeLinecap="round" />
			{/* the wig in front: a blunt fringe and straight locks either side of the face, down over the collar */}
			<path fillRule="evenodd" d="M -190,232 L -190,-30 C -190,-202 190,-202 190,-30 L 190,232 L 104,232 L 104,-58 Q 0,-48 -104,-58 L -104,232 Z" fill="url(#cfaWig)" />
			{[-176, -158, -140, -122, 122, 140, 158, 176].map((x) => (
				<line key={x} x1={x} y1={-40} x2={x} y2={228} stroke="#ffffff" strokeOpacity={0.07} strokeWidth={3} />
			))}
			{[-80, -50, -20, 10, 40, 70].map((x) => (
				<line key={x} x1={x} y1={-150} x2={x + 4} y2={-62} stroke="#ffffff" strokeOpacity={0.07} strokeWidth={3} />
			))}
			<path d="M -120,-150 C -70,-188 70,-188 120,-150" fill="none" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={14} strokeLinecap="round" />
			{/* gold tips on the ends of the locks */}
			{[-182, -164, -146, -128, -110, 110, 128, 146, 164, 182].map((x) => (
				<rect key={x} x={x - 7} y={222} width={14} height={14} rx={3} fill={GOLD} stroke={GOLD_D} strokeWidth={2} />
			))}
			{/* the diadem with the cobra */}
			<path d="M -176,-56 C -122,-122 122,-122 176,-56 L 171,-38 C 120,-102 -120,-102 -171,-38 Z" fill="url(#cfaGold)" stroke={GOLD_D} strokeWidth={2} />
			{[-110, -56, 56, 110].map((x) => (
				<rect key={x} x={x - 8} y={x < 0 ? -97 - (110 + x) * 0.05 : -97 - (110 - x) * 0.05} width={16} height={12} rx={3} fill={LAPIS} transform={`rotate(${x * 0.22} ${x} -91)`} />
			))}
			<ellipse cx={0} cy={-101} rx={15} ry={12} fill={CARN} stroke={GOLD_D} strokeWidth={4} />
			<ellipse cx={-4} cy={-105} rx={5} ry={3.5} fill="#ffffff" opacity={0.6} />
			<g>
				<path d="M 0,-188 C 21,-186 27,-166 23,-146 C 19,-130 9,-120 0,-116 C -9,-120 -19,-130 -23,-146 C -27,-166 -21,-186 0,-188 Z" fill="url(#cfaGold)" stroke={GOLD_D} strokeWidth={3} />
				<path d="M 0,-176 C 8,-166 8,-146 0,-132 C -8,-146 -8,-166 0,-176 Z" fill={LAPIS} />
				<circle cx={0} cy={-194} r={9} fill="url(#cfaGold)" stroke={GOLD_D} strokeWidth={3} />
				<circle cx={-3.5} cy={-196} r={1.8} fill={CARN} />
				<circle cx={3.5} cy={-196} r={1.8} fill={CARN} />
			</g>
			{/* big gold hoops */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<circle cx={d * 104} cy={96} r={21} fill="none" stroke={GOLD_D} strokeWidth={9} />
					<circle cx={d * 104} cy={96} r={21} fill="none" stroke={GOLD} strokeWidth={5} />
				</g>
			))}
		</g>
	);
};

// the phone, its back towards us (three lenses and a flash in the camera block), in her hand: four fingers round the
// right edge, the thumb on the left, the wrist out at the bottom (phone-local units, the phone's centre at 0,0)
const PhoneInHand: React.FC = () => (
	<g>
		<defs>
			<linearGradient id="cfaPhone" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#3a3f4a" />
				<stop offset="1" stopColor="#14161b" />
			</linearGradient>
			<radialGradient id="cfaGlass" cx="0.35" cy="0.35" r="0.7">
				<stop offset="0" stopColor="#6f9cff" />
				<stop offset="1" stopColor="#101a36" />
			</radialGradient>
			<linearGradient id="cfaFinger" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#f6bf92" />
				<stop offset="1" stopColor="#d9915e" />
			</linearGradient>
		</defs>
		{/* the wrist behind the phone, coming out at the bottom */}
		<path d="M -4,118 C -6,178 22,206 56,206 C 92,206 110,176 106,118 Z" fill={SKIN} stroke={SKIN_D} strokeWidth={3} />
		<rect x={-76} y={-152} width={152} height={304} rx={24} fill="url(#cfaPhone)" stroke="#7b818e" strokeWidth={5} />
		<rect x={-70} y={-146} width={140} height={292} rx={20} fill="none" stroke="#ffffff" strokeOpacity={0.08} strokeWidth={3} />
		{/* the camera block */}
		<rect x={-64} y={-140} width={70} height={70} rx={18} fill="#2c3038" stroke="#5d6470" strokeWidth={3} />
		{[
			[-45, -121],
			[-45, -89],
			[-17, -105],
		].map(([x, y]) => (
			<g key={`${x}${y}`}>
				<circle cx={x} cy={y} r={14} fill="#090b10" stroke="#9aa2b0" strokeWidth={3} />
				<circle cx={x} cy={y} r={7.5} fill="url(#cfaGlass)" />
				<circle cx={x - 3} cy={y - 3} r={2.5} fill="#ffffff" opacity={0.85} />
			</g>
		))}
		<circle cx={-15} cy={-128} r={5.5} fill="#fff3c4" />
		<circle cx={-15} cy={-82} r={4} fill="#1a1d23" />
		{/* the thumb round the left edge */}
		<rect x={-94} y={24} width={34} height={82} rx={17} fill="url(#cfaFinger)" stroke={SKIN_D} strokeWidth={3} transform="rotate(-6 -77 65)" />
		{/* four fingers round the right edge, red nails */}
		{[
			[-14, 46],
			[20, 52],
			[54, 50],
			[88, 44],
		].map(([y, w], i) => (
			<g key={i}>
				<rect x={58} y={y} width={w} height={32} rx={16} fill="url(#cfaFinger)" stroke={SKIN_D} strokeWidth={3} />
				<ellipse cx={58 + w - 10} cy={y + 16} rx={7} ry={9} fill="#d8344c" />
				<ellipse cx={58 + w - 12} cy={y + 12} rx={2.5} ry={3} fill="#ffffff" opacity={0.5} />
			</g>
		))}
	</g>
);

export const CoverFaktyA: React.FC = () => {
	// the phone: its centre and tilt; her arm comes up from the bottom of the frame to its wrist
	const P = {x: 636, y: 236, r: 9};
	const rad = (P.r * Math.PI) / 180;
	const at = (lx: number, ly: number): [number, number] => [P.x + lx * Math.cos(rad) - ly * Math.sin(rad), P.y + lx * Math.sin(rad) + ly * Math.cos(rad)];
	const wrist = at(54, 186);
	const elbow: [number, number] = [742, 596];
	const shoulder: [number, number] = [560, 640];
	const cam = at(-30, -105);
	return (
		<AbsoluteFill style={{background: '#2a1450', overflow: 'hidden'}}>
			<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="cfaSky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3b1c72" />
						<stop offset="0.45" stopColor="#c8456b" />
						<stop offset="0.8" stopColor="#ff9a4a" />
						<stop offset="1" stopColor="#ffc46b" />
					</linearGradient>
					<radialGradient id="cfaSun" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor="#fff6c9" />
						<stop offset="0.5" stopColor="#ffd36b" stopOpacity={0.9} />
						<stop offset="1" stopColor="#ffb347" stopOpacity={0} />
					</radialGradient>
					<radialGradient id="cfaVig" cx="0.5" cy="0.5" r="0.75">
						<stop offset="0.6" stopColor="#000" stopOpacity={0} />
						<stop offset="1" stopColor="#000" stopOpacity={0.45} />
					</radialGradient>
					<StickerDefs id="cfaEdge" r={7} />
				</defs>
				<rect width={1280} height={720} fill="url(#cfaSky)" />
				{Array.from({length: 18}, (_, i) => (
					<path key={i} d="M 0,0 L 900,-60 L 900,60 Z" fill="#ffe08a" opacity={0.1} transform={`translate(840,470) rotate(${i * 20})`} />
				))}
				<circle cx={840} cy={470} r={220} fill="url(#cfaSun)" />
				<Pyramid x={1010} base={600} h={400} w={640} />
				<Pyramid x={1240} base={610} h={250} w={400} />
				<Pyramid x={70} base={600} h={190} w={300} />
				<path d="M 0,580 Q 320,560 640,585 T 1280,580 L 1280,720 L 0,720 Z" fill="#e9b663" />
				<path d="M 0,640 Q 400,612 800,642 T 1280,636 L 1280,720 L 0,720 Z" fill="#dca350" />
				{/* the selfie flash from the camera */}
				<g transform={`translate(${cam[0]},${cam[1]})`}>
					{Array.from({length: 12}, (_, i) => (
						<path key={i} d="M 0,-16 L 200,0 L 0,16 Z" fill="#ffffff" opacity={0.7} transform={`rotate(${i * 30 + 8})`} />
					))}
					<circle r={120} fill="#ffffff" opacity={0.5} />
				</g>
				{/* Клеопатра: the bust, her arm up, the phone in her hand — one sticker */}
				<g filter="url(#cfaEdge)">
					<g transform="translate(318,318) scale(1.06)">
						<CleoBust />
					</g>
					<path d={`M ${shoulder[0]},${shoulder[1]} L ${elbow[0]},${elbow[1]} L ${wrist[0]},${wrist[1]}`} fill="none" stroke={SKIN_D} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${shoulder[0]},${shoulder[1]} L ${elbow[0]},${elbow[1]} L ${wrist[0]},${wrist[1]}`} fill="none" stroke={SKIN} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" />
					{/* a gold snake armlet and a bracelet */}
					{(
						[
							[shoulder, elbow, 0.45],
							[elbow, wrist, 0.82],
						] as [number[], number[], number][]
					).map(([a, b, t], i) => {
						const mx = a[0] + (b[0] - a[0]) * t;
						const my = a[1] + (b[1] - a[1]) * t;
						const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
						return (
							<g key={i} transform={`translate(${mx},${my}) rotate(${ang})`}>
								<rect x={-11} y={-36} width={22} height={72} rx={8} fill={GOLD} stroke={GOLD_D} strokeWidth={3} />
								<rect x={-3} y={-36} width={6} height={72} fill={LAPIS} />
							</g>
						);
					})}
					<g transform={`translate(${P.x},${P.y}) rotate(${P.r})`}>
						<PhoneInHand />
					</g>
				</g>
				<rect width={1280} height={720} fill="url(#cfaVig)" />
				{/* the phone in a red circle */}
				<g fill="none" stroke={RED} strokeLinecap="round">
					<ellipse cx={P.x + 4} cy={P.y + 4} rx={128} ry={192} strokeWidth={13} transform={`rotate(${P.r} ${P.x + 6} ${P.y + 6})`} />
					<path d={`M ${P.x - 100},${P.y - 168} Q ${P.x - 10},${P.y - 222} ${P.x + 90},${P.y - 196}`} strokeWidth={9} opacity={0.9} />
				</g>
				<Word x={1022} y={178} size={96} text="ЭТО" fill="#ffffff" />
				<Word x={1022} y={296} size={92} text="ПРАВДА?!" />
			</svg>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------ акула -----
// a seeded random, so the tree's crown comes out the same on every render
const rng = (seed: number) => () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 4294967296;
};

// a point and the normal of a cubic Bézier at t
const bez = (p: number[][], t: number) => {
	const u = 1 - t;
	const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
	const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
	const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
	const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
	const l = Math.hypot(dx, dy) || 1;
	return {x, y, tx: dx / l, ty: dy / l};
};

// a row of triangular teeth along a jaw edge (a cubic), pointing to the side `side` of the edge (into the mouth)
const Teeth: React.FC<{edge: number[][]; n: number; from: number; to: number; size: number; side: 1 | -1}> = ({edge, n, from, to, size, side}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const t = from + ((to - from) * (i + 0.5)) / n;
			const b = bez(edge, t);
			// bigger at the front of the mouth (t → 1 is the front for both jaws here)
			const k = 0.55 + 0.45 * t;
			const w = size * 0.9 * k;
			const h = size * 1.5 * k;
			const nx = -b.ty * side;
			const ny = b.tx * side;
			const ax = b.x - b.tx * w * 0.5;
			const ay = b.y - b.ty * w * 0.5;
			const cx = b.x + b.tx * w * 0.5;
			const cy = b.y + b.ty * w * 0.5;
			const tipx = b.x + nx * h - b.tx * w * 0.12;
			const tipy = b.y + ny * h - b.ty * w * 0.12;
			return (
				<path
					key={i}
					d={`M ${ax},${ay} Q ${b.x + nx * h * 0.55 - b.tx * w * 0.25},${b.y + ny * h * 0.55 - b.ty * w * 0.25} ${tipx},${tipy} Q ${b.x + nx * h * 0.5 + b.tx * w * 0.3},${b.y + ny * h * 0.5 + b.ty * w * 0.3} ${cx},${cy} Z`}
					fill="#fbfaf2"
					stroke="#9aa0a6"
					strokeWidth={1.5}
					strokeLinejoin="round"
				/>
			);
		})}
	</g>
);

// a great white shark side on, its mouth open, the nose to the right (about 715 × 450 units, the body's centre at 0,0)
const UPPER_JAW = [
	[178, 48],
	[222, 42],
	[276, 36],
	[312, 26],
];
const LOWER_JAW = [
	[178, 48],
	[238, 84],
	[284, 104],
	[302, 112],
];
const SHARK_BODY =
	'M 340,-18 C 334,-52 276,-80 204,-90 C 134,-100 74,-106 20,-106 C -84,-106 -184,-72 -262,-30 ' +
	'C -292,-64 -332,-142 -374,-198 C -356,-128 -338,-62 -322,-10 C -334,30 -352,82 -368,122 C -324,74 -292,34 -262,18 ' +
	'C -180,52 -60,96 40,102 C 120,108 170,116 214,120 C 250,124 284,124 302,112 ' +
	'C 284,104 238,84 178,48 C 222,42 276,36 312,26 C 330,18 340,4 340,-18 Z';
// where the dark back meets the white belly: an uneven line from the snout to the tail
const COUNTER =
	'M 420,-420 L 420,-4 L 346,-4 L 312,12 L 262,20 L 214,22 L 178,24 L 150,30 L 128,26 L 104,40 L 84,36 L 60,48 ' +
	'L 36,42 L 12,54 L -14,46 L -40,58 L -66,48 L -96,54 L -128,42 L -160,40 L -196,28 L -232,16 L -264,8 L -290,12 ' +
	'L -300,170 L -420,170 L -420,-420 Z';

const Shark: React.FC = () => (
	<g>
		<defs>
			<linearGradient id="cfbBack" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#2f3d4b" />
				<stop offset="0.55" stopColor="#566a7d" />
				<stop offset="1" stopColor="#8697a7" />
			</linearGradient>
			<linearGradient id="cfbBelly" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0.3" stopColor="#ffffff" />
				<stop offset="1" stopColor="#c9d3dc" />
			</linearGradient>
			<linearGradient id="cfbFin" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#5d7084" />
				<stop offset="1" stopColor="#26313c" />
			</linearGradient>
			<linearGradient id="cfbMouth" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#2a0709" />
				<stop offset="1" stopColor="#6e1a20" />
			</linearGradient>
			<clipPath id="cfbBodyClip">
				<path d={SHARK_BODY} />
			</clipPath>
		</defs>
		{/* the fins on the far side and on the back, behind the body */}
		<path d="M 78,-100 C 60,-160 30,-212 -6,-240 C -16,-200 -30,-150 -66,-96 Z" fill="url(#cfbFin)" stroke="#1b232b" strokeWidth={3} strokeLinejoin="round" />
		<path d="M -204,-56 C -210,-74 -220,-88 -234,-96 C -234,-80 -234,-64 -232,-50 Z" fill="url(#cfbFin)" stroke="#1b232b" strokeWidth={2.5} />
		<path d="M -208,40 C -214,56 -224,68 -238,74 C -236,60 -234,48 -232,36 Z" fill="#8a99a8" stroke="#1b232b" strokeWidth={2.5} />
		{/* the inside of the open mouth */}
		<path d="M 176,48 C 230,38 292,28 324,20 L 318,64 C 314,92 308,110 302,118 C 262,102 220,80 176,48 Z" fill="url(#cfbMouth)" />
		<path d="M 196,62 C 236,84 272,100 300,108" fill="none" stroke="#c6505f" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
		{/* the body: white below, the dark back above an uneven line, a light along the back */}
		<path d={SHARK_BODY} fill="url(#cfbBelly)" />
		<g clipPath="url(#cfbBodyClip)">
			<path d={COUNTER} fill="url(#cfbBack)" />
			<path d="M 330,-40 C 260,-96 120,-112 0,-110 C -100,-108 -190,-74 -262,-34" fill="none" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={16} strokeLinecap="round" />
			<path d="M -250,40 C -150,80 -40,112 60,116 C 140,120 200,128 240,130" fill="none" stroke="#7d8d9c" strokeOpacity={0.35} strokeWidth={26} />
			{/* gill slits */}
			{[112, 128, 144, 160, 176].map((x, i) => (
				<path key={x} d={`M ${x},${-36 + i * 2} C ${x - 7},${-6} ${x - 7},${24} ${x - 1},${48 - i * 2}`} fill="none" stroke="#25303a" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
			))}
			<path d="M -232,-6 L -300,-4" stroke="#25303a" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
		</g>
		<path d={SHARK_BODY} fill="none" stroke="#1b232b" strokeWidth={3} strokeLinejoin="round" />
		{/* gums, then the teeth: the upper row points down, the lower row up */}
		<path d="M 180,50 C 224,44 278,38 312,28" fill="none" stroke="#d0606e" strokeWidth={8} strokeLinecap="round" />
		<Teeth edge={UPPER_JAW} n={9} from={0.08} to={0.98} size={15} side={1} />
		<Teeth edge={LOWER_JAW} n={8} from={0.1} to={0.97} size={15} side={-1} />
		{/* the black eye, the nostril */}
		<circle cx={236} cy={-34} r={13} fill="#3a4654" opacity={0.6} />
		<circle cx={236} cy={-34} r={10.5} fill="#07090c" />
		<circle cx={232} cy={-38} r={3.4} fill="#ffffff" />
		<path d="M 312,-26 Q 320,-22 326,-14" fill="none" stroke="#1b232b" strokeWidth={3.5} strokeLinecap="round" />
		{/* the near fins over the body */}
		<path d="M 114,44 C 94,110 46,172 -24,216 C -8,162 16,114 28,76 C 58,66 90,56 114,44 Z" fill="url(#cfbFin)" stroke="#1b232b" strokeWidth={3} strokeLinejoin="round" />
		<path d="M 90,70 C 70,120 34,164 -8,196" fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={8} strokeLinecap="round" />
		<path d="M -116,84 C -124,106 -138,124 -160,134 C -154,114 -150,98 -148,86 Z" fill="url(#cfbFin)" stroke="#1b232b" strokeWidth={2.5} />
	</g>
);

// a leafy tree: a trunk with roots and boughs, a crown of leaf clumps lit from the upper left
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const mix = (a: string, b: string, t: number) => {
	const pa = hex(a);
	const pb = hex(b);
	const k = Math.max(0, Math.min(1, t));
	return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
};

// a single leaf: an almond from tip to tip, centred on (cx, cy)
const leafPath = (cx: number, cy: number, len: number, ang: number) => {
	const c = Math.cos(ang);
	const sn = Math.sin(ang);
	const w = len * 0.4;
	const f = (v: number) => v.toFixed(1);
	return `M ${f(cx - (c * len) / 2)},${f(cy - (sn * len) / 2)} Q ${f(cx - sn * w)},${f(cy + c * w)} ${f(cx + (c * len) / 2)},${f(cy + (sn * len) / 2)} Q ${f(cx + sn * w)},${f(cy - c * w)} ${f(cx - (c * len) / 2)},${f(cy - (sn * len) / 2)} Z`;
};

// big masses of foliage, back to front: each a ball of leaves lit from the sun (up and to the right, a little in front)
const CLUMPS: [number, number, number][] = [
	[-30, -372, 70],
	[62, -378, 66],
	[-112, -338, 66],
	[142, -330, 62],
	[-170, -280, 60],
	[-50, -302, 80],
	[76, -298, 78],
	[176, -262, 58],
	[-142, -214, 58],
	[-34, -244, 62],
	[100, -230, 60],
	[178, -204, 46],
];
const SUN3 = [0.62, -0.55, 0.56];
const GREENS = ['#163817', '#24592a', '#367a32', '#4f9a3c', '#74bb4f', '#a6dc72'];
const green = (v: number) => {
	const k = Math.max(0, Math.min(0.999, v)) * (GREENS.length - 1);
	const i = Math.floor(k);
	return mix(GREENS[i], GREENS[i + 1], k - i);
};

const Tree: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const r = rng(11);
	const clumps = CLUMPS.map(([cx, cy, R], ci) => {
		const glob = (cx / 210) * 0.6 - ((cy + 290) / 150) * 0.4; // the whole crown is lighter towards the sun
		const leaves = Array.from({length: Math.round(R * 8)}, () => {
			const a = r() * Math.PI * 2;
			const d = Math.sqrt(r()) * 1.07;
			const nx = Math.cos(a) * Math.min(d, 1);
			const ny = Math.sin(a) * Math.min(d, 1);
			const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
			const lit = nx * SUN3[0] + ny * SUN3[1] + nz * SUN3[2];
			const v = 0.42 + 0.42 * lit + glob * 0.14 + (r() - 0.5) * 0.22;
			return {x: cx + Math.cos(a) * d * R, y: cy + Math.sin(a) * d * R, a: r() * Math.PI, len: 9 + r() * 5, v};
		});
		return {cx, cy, R, ci, leaves};
	});
	const inner = [-120, -70, -20, 30, 80, 130].flatMap((dx, i) =>
		Array.from({length: 150}, () => {
			const a = r() * Math.PI * 2;
			const d = Math.sqrt(r()) * 50;
			return {x: dx + Math.cos(a) * d, y: -236 + Math.abs(dx) * 0.12 + (i % 2) * 8 + Math.sin(a) * d, a: r() * Math.PI, len: 9 + r() * 5, v: 0.02 + r() * 0.2};
		}),
	);
	const limbs: [string, number][] = [
		['M -12,-122 C -40,-156 -84,-182 -122,-214', 30],
		['M 2,-126 C 8,-176 0,-226 -6,-280', 24],
		['M 14,-120 C 48,-152 92,-178 128,-206', 30],
		['M -66,-168 C -80,-190 -88,-214 -90,-240', 14],
		['M 72,-166 C 88,-188 98,-212 100,-238', 14],
	];
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<defs>
				<linearGradient id="cfbBark" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#3f2a17" />
					<stop offset="0.55" stopColor="#6a4a2c" />
					<stop offset="1" stopColor="#936c45" />
				</linearGradient>
				<radialGradient id="cfbClump" cx="0.64" cy="0.34" r="0.7">
					<stop offset="0" stopColor="#5a9f43" />
					<stop offset="1" stopColor="#1f4d22" />
				</radialGradient>
				<clipPath id="cfbCrownClip">
					{CLUMPS.map(([cx, cy, R], i) => (
						<circle key={i} cx={cx} cy={cy} r={R * 0.94} />
					))}
				</clipPath>
			</defs>
			{/* the shade inside the crown, seen above the limbs */}
			{inner.map((l, k) => (
				<path key={`in${k}`} d={leafPath(l.x, l.y, l.len, l.a)} fill={green(l.v)} />
			))}
			{/* the limbs, outlined, then the trunk, then the limbs over its top */}
			{limbs.map(([d, w], i) => (
				<path key={`lo${i}`} d={d} fill="none" stroke="#2e1d0f" strokeWidth={w + 6} strokeLinecap="round" />
			))}
			<path d={TRUNK} fill="url(#cfbBark)" stroke="#2e1d0f" strokeWidth={3} strokeLinejoin="round" />
			{limbs.map(([d, w], i) => (
				<path key={`lf${i}`} d={d} fill="none" stroke={i < 3 ? '#6a4a2c' : '#5d4127'} strokeWidth={w} strokeLinecap="round" />
			))}
			{limbs.slice(0, 3).map(([d, w], i) => (
				<path key={`ll${i}`} d={d} fill="none" stroke="#9a7349" strokeWidth={w * 0.26} strokeLinecap="round" opacity={0.5} transform={`translate(${w * 0.22},${-w * 0.1})`} />
			))}
			{['M -8,-112 C -12,-80 -10,-50 -14,-20', 'M 8,-98 C 6,-70 10,-44 6,-14', 'M -2,-60 C -6,-44 -4,-30 -8,-8', 'M 22,-70 C 22,-50 26,-30 30,-10'].map((d, i) => (
				<path key={i} d={d} fill="none" stroke="#2e1d0f" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
			))}
			{/* the crown: mass by mass, a soft shadow on what lies behind, a shaded ball, its leaves */}
			{clumps.map((c) => (
				<g key={c.ci}>
					<circle cx={c.cx - 8} cy={c.cy + 12} r={c.R + 4} fill="#0f2b10" opacity={0.35} clipPath="url(#cfbCrownClip)" />
					<circle cx={c.cx} cy={c.cy} r={c.R * 0.9} fill="url(#cfbClump)" />
					{c.leaves.map((l, k) => (
						<path key={k} d={leafPath(l.x, l.y, l.len, l.a)} fill={green(l.v)} />
					))}
				</g>
			))}
		</g>
	);
};

const TRUNK = 'M -62,0 C -38,-8 -28,-36 -26,-74 C -25,-98 -24,-116 -22,-130 L 22,-130 C 24,-114 26,-98 28,-76 C 30,-38 40,-8 66,0 C 30,5 -26,5 -62,0 Z';

// kelp: a tapered strand swaying as it rises
const kelp = (bx: number, by: number, h: number, w: number, amp: number, ph: number) => {
	const pts = Array.from({length: 13}, (_, i) => {
		const t = i / 12;
		return {x: bx + Math.sin(t * Math.PI * 1.6 + ph) * amp * t, y: by - h * t, w: w * (1 - t) + 1.5};
	});
	const f = (v: number) => v.toFixed(1);
	return `M ${pts.map((p) => `${f(p.x - p.w / 2)},${f(p.y)}`).join(' L ')} L ${pts
		.reverse()
		.map((p) => `${f(p.x + p.w / 2)},${f(p.y)}`)
		.join(' L ')} Z`;
};

export const CoverFaktyB: React.FC = () => {
	const M = 640; // the split
	const g = rng(5);
	const blades = Array.from({length: 46}, (_, i) => ({x: M + 8 + i * 14 + g() * 8, h: 18 + g() * 22, lean: (g() - 0.5) * 14, y: 712 + g() * 12}));
	const flowers = Array.from({length: 14}, () => ({x: M + 30 + g() * 590, y: 640 + g() * 64, c: g() < 0.5 ? '#ffffff' : '#ffe04a'}));
	return (
		<AbsoluteFill style={{background: '#0b4fa8', overflow: 'hidden'}}>
			<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="cfbSea" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3cc2f2" />
						<stop offset="0.45" stopColor="#127ac8" />
						<stop offset="1" stopColor="#06306c" />
					</linearGradient>
					<linearGradient id="cfbSurf" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#e6fbff" stopOpacity={0.6} />
						<stop offset="1" stopColor="#e6fbff" stopOpacity={0} />
					</linearGradient>
					<linearGradient id="cfbSand" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#5f93a8" />
						<stop offset="1" stopColor="#2c5a78" />
					</linearGradient>
					<linearGradient id="cfbSky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3a92e0" />
						<stop offset="0.7" stopColor="#bfe6ff" />
					</linearGradient>
					<linearGradient id="cfbMeadow" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#67b84b" />
						<stop offset="1" stopColor="#3a8a32" />
					</linearGradient>
					<radialGradient id="cfbSun" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor="#ffffff" />
						<stop offset="0.3" stopColor="#fff6c9" stopOpacity={0.85} />
						<stop offset="1" stopColor="#fff6c9" stopOpacity={0} />
					</radialGradient>
					<clipPath id="cfbLeft">
						<rect width={M} height={720} />
					</clipPath>
					<clipPath id="cfbRight">
						<rect x={M} width={1280 - M} height={720} />
					</clipPath>
				</defs>

				{/* ---- the left half: the open sea and the shark */}
				<g clipPath="url(#cfbLeft)">
					<rect width={M} height={720} fill="url(#cfbSea)" />
					<rect width={M} height={120} fill="url(#cfbSurf)" />
					{[
						[40, 70],
						[190, 50],
						[330, 90],
						[500, 60],
					].map(([x, w], i) => (
						<path key={i} d={`M ${x},0 L ${x + w},0 L ${x + w + 170},720 L ${x + 90},720 Z`} fill="#ffffff" opacity={0.07} />
					))}
					{/* kelp and the sandy bottom far below */}
					{[
						[28, 724, 300, 16, 20, 0.4],
						[70, 724, 220, 13, 16, 2.2],
						[112, 724, 150, 11, 12, 1.1],
						[600, 724, 170, 12, 14, 3.1],
					].map(([bx, by, h, w, amp, ph], i) => (
						<path key={i} d={kelp(bx, by, h, w, amp, ph)} fill={i % 2 ? '#2f7f62' : '#256f58'} stroke="#17493f" strokeWidth={2} strokeLinejoin="round" />
					))}
					<path d={`M 0,664 C 120,646 240,676 360,660 C 460,648 560,664 ${M},654 L ${M},720 L 0,720 Z`} fill="url(#cfbSand)" />
					{[
						[150, 676, 34],
						[196, 684, 20],
						[470, 672, 28],
					].map(([rx, ry, rr], i) => (
						<ellipse key={i} cx={rx} cy={ry} rx={rr} ry={rr * 0.55} fill="#2a4f68" stroke="#1d3a50" strokeWidth={2} />
					))}
					<g transform="translate(338,460) rotate(-6) scale(0.82)">
						<Shark />
					</g>
					{/* bubbles from the gills */}
					{[
						[440, 330, 8],
						[458, 300, 5],
						[432, 276, 10],
						[470, 250, 4],
						[60, 520, 9],
						[90, 470, 5],
					].map(([bx, by, br], i) => (
						<g key={i}>
							<circle cx={bx} cy={by} r={br} fill="#ffffff" fillOpacity={0.12} stroke="#ffffff" strokeOpacity={0.65} strokeWidth={2} />
							<circle cx={bx - br * 0.35} cy={by - br * 0.35} r={br * 0.25} fill="#ffffff" opacity={0.8} />
						</g>
					))}
				</g>

				{/* ---- the right half: a tree on a meadow */}
				<g clipPath="url(#cfbRight)">
					<rect x={M} width={1280 - M} height={720} fill="url(#cfbSky)" />
					<circle cx={1214} cy={214} r={150} fill="url(#cfbSun)" />
					{[
						[720, 470, 0.8],
						[1226, 446, 0.9],
					].map(([cx, cy, k], i) => (
						<g key={i} transform={`translate(${cx},${cy}) scale(${k})`} opacity={0.95}>
							<ellipse cx={0} cy={10} rx={66} ry={18} fill="#ffffff" />
							<circle cx={-26} cy={0} r={24} fill="#ffffff" />
							<circle cx={10} cy={-10} r={30} fill="#ffffff" />
							<circle cx={40} cy={4} r={20} fill="#ffffff" />
						</g>
					))}
					{/* far hills in the haze with a line of trees, then nearer hills */}
					<path d={`M ${M},520 C 760,486 860,500 960,512 C 1060,522 1160,484 1280,494 L 1280,720 L ${M},720 Z`} fill="#9ccaa6" />
					{[
						[680, 512, 16],
						[700, 508, 12],
						[1150, 494, 15],
						[1172, 492, 18],
						[1196, 494, 13],
						[1250, 494, 16],
					].map(([tx, ty, tr], i) => (
						<g key={i}>
							<circle cx={tx - tr * 0.45} cy={ty - tr * 0.55} r={tr * 0.62} fill="#6fa67a" />
							<circle cx={tx + tr * 0.45} cy={ty - tr * 0.5} r={tr * 0.58} fill="#6fa67a" />
							<circle cx={tx} cy={ty - tr * 0.95} r={tr * 0.72} fill="#80b88a" />
							<circle cx={tx + tr * 0.2} cy={ty - tr * 1.1} r={tr * 0.4} fill="#8fc499" />
						</g>
					))}
					<path d={`M ${M},572 C 740,548 840,556 940,566 C 1060,578 1170,546 1280,552 L 1280,720 L ${M},720 Z`} fill="#79bf5c" />
					<path d={`M ${M},612 C 780,600 900,604 1000,608 C 1100,612 1200,600 1280,604 L 1280,720 L ${M},720 Z`} fill="url(#cfbMeadow)" />
					{/* the tree's shadow falls away from the sun */}
					<ellipse cx={912} cy={668} rx={190} ry={22} fill="#2d6d27" opacity={0.45} />
					<Tree x={966} y={668} s={1.1} />
					{/* grass in front, a few flowers */}
					{flowers.map((f, i) => (
						<g key={i}>
							{[0, 72, 144, 216, 288].map((a) => (
								<circle key={a} cx={f.x + Math.cos((a * Math.PI) / 180) * 3.4} cy={f.y + Math.sin((a * Math.PI) / 180) * 3.4} r={2.8} fill={f.c} />
							))}
							<circle cx={f.x} cy={f.y} r={2} fill="#f2a516" />
						</g>
					))}
					{blades.map((b, i) => (
						<path key={i} d={`M ${b.x - 5},${b.y} L ${b.x + b.lean},${b.y - b.h} L ${b.x + 5},${b.y} Z`} fill={i % 3 ? '#3c8f33' : '#4ea43f'} />
					))}
					{[
						[930, 668],
						[1004, 670],
					].map(([gx, gy], i) => (
						<g key={i}>
							{[-12, -4, 4, 12].map((dx, k) => (
								<path key={k} d={`M ${gx + dx - 4},${gy + 4} L ${gx + dx + (k - 1.5) * 3},${gy - 16 - (k % 2) * 6} L ${gx + dx + 4},${gy + 4} Z`} fill="#3c8f33" />
							))}
						</g>
					))}
				</g>

				{/* ---- the split, and the words over both halves */}
				<rect x={M - 7} y={-10} width={14} height={740} fill="#ffffff" stroke={INK} strokeWidth={4} />
				<Headline y={110} size={80} parts={[['АКУЛЫ ', '#ffffff'], ['СТАРШЕ', YEL], [' ДЕРЕВЬЕВ', '#ffffff'], ['?', YEL]]} />
			</svg>
		</AbsoluteFill>
	);
};
