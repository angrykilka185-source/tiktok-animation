// YouTube covers for «Факты, которые звучат как ложь» (1280×720, no Чоби), two ideas for a thumbnail test
// («Тест и сравнение» in YouTube Studio):
//   CoverFaktyA — Клеопатра drawn close up for the cover (kohl eyes, black wig with a fringe, gold diadem with the
//                 cobra, a broad collar) takes a selfie at the pyramids on a smartphone in a red circle; «ЭТО ПРАВДА?!»
//   CoverFaktyB — a huge shark next to a small tree, «СТАРШЕ ДЕРЕВЬЕВ?!» (Fluent Emoji, Microsoft, MIT)
// The bottom-right corner stays empty for YouTube's timestamp.
// Render: npx remotion still CoverFaktyA out/cover/fakty-a.png --scale=1.5   (→ 1920×1080)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EmoG} from '../x1/anim';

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
export const CoverFaktyB: React.FC = () => (
	<AbsoluteFill style={{background: '#0b4fa8', overflow: 'hidden'}}>
		<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="cfbBg" cx="0.34" cy="0.5" r="0.85">
					<stop offset="0" stopColor="#5fe6ff" />
					<stop offset="0.4" stopColor="#14a9dc" />
					<stop offset="0.8" stopColor="#0b4fa8" />
					<stop offset="1" stopColor="#072a66" />
				</radialGradient>
				<linearGradient id="cfbGrass" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7be06a" />
					<stop offset="1" stopColor="#2f9a3e" />
				</linearGradient>
				<StickerDefs id="cfbEdge" r={8} />
				<radialGradient id="cfbVig" cx="0.5" cy="0.5" r="0.75">
					<stop offset="0.62" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.4} />
				</radialGradient>
			</defs>
			<rect width={1280} height={720} fill="url(#cfbBg)" />
			{/* light rays from the surface */}
			{[
				[120, 60, -18],
				[330, 80, -10],
				[560, 50, -4],
				[780, 70, 4],
			].map(([x, w, r], i) => (
				<path key={i} d={`M ${x},-20 L ${x + w},-20 L ${x + w + 160},760 L ${x + 40},760 Z`} fill="#ffffff" opacity={0.07} transform={`rotate(${r} ${x} 0)`} />
			))}
			{/* bubbles */}
			{[
				[96, 560, 14],
				[140, 480, 8],
				[640, 610, 12],
				[700, 540, 7],
				[90, 200, 10],
				[620, 120, 9],
				[1180, 360, 11],
				[1130, 300, 6],
			].map(([x, y, r], i) => (
				<g key={i}>
					<circle cx={x} cy={y} r={r} fill="#ffffff" fillOpacity={0.12} stroke="#ffffff" strokeOpacity={0.6} strokeWidth={2.5} />
					<circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill="#ffffff" opacity={0.8} />
				</g>
			))}
			{/* the little tree on its island, under the words */}
			<g filter="url(#cfbEdge)">
				<path d="M 812,600 C 846,540 1092,540 1126,600 C 1104,634 836,634 812,600 Z" fill="url(#cfbGrass)" />
				<EmoG n="deciduous-tree" x={968} y={462} s={252} />
			</g>
			{/* the huge shark, turned to face the tree */}
			<g filter="url(#cfbEdge)">
				<g transform="translate(700,0) scale(-1,1)">
					<EmoG n="shark" x={370} y={418} s={640} rot={-8} />
				</g>
			</g>
			<rect width={1280} height={720} fill="url(#cfbVig)" />
			<Word x={972} y={168} size={106} text="СТАРШЕ" fill="#ffffff" />
			<Word x={972} y={284} size={86} text="ДЕРЕВЬЕВ?!" />
		</svg>
	</AbsoluteFill>
);
