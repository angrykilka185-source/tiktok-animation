// A YouTube cover for «Факты, которые звучат как ложь» (1280×720): the hook of the first fact — Клеопатра takes a
// selfie at the pyramids on a smartphone (she lived closer to the iPhone than to the pyramid's builders). Sunset sky,
// the pyramids, Cleopatra close up (waist up), the phone in a red circle, «ЭТО / ПРАВДА?!» in yellow with a black
// edge. The bottom-right corner stays empty for YouTube's timestamp. No Чоби on this one.
// Render: npx remotion still CoverFakty out/cover/fakty.png --scale=1.5   (→ 1920×1080)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cleo} from '../x1/anim';

const HEAVY = "'Montserrat', 'DejaVu Sans', sans-serif";
const YEL = '#ffd60a';
const INK = '#111111';
const RED = '#ff2d2d';

// the phone in her hand, its back to us: a camera block with three lenses (hand-local units)
const PHONE = (
	<g transform="rotate(196) scale(1.35) translate(0,-58)">
		<rect x={-40} y={-78} width={80} height={156} rx={17} fill="#1d2027" stroke="#6b717d" strokeWidth={5} />
		<rect x={-12} y={-70} width={44} height={50} rx={12} fill="#2e333c" stroke="#555b66" strokeWidth={3} />
		{[
			[20, -57],
			[20, -33],
			[-1, -45],
		].map(([x, y]) => (
			<g key={`${x}${y}`}>
				<circle cx={x} cy={y} r={9} fill="#0b0d12" stroke="#7d8492" strokeWidth={3} />
				<circle cx={x - 2} cy={y - 2} r={3} fill="#5b8def" />
			</g>
		))}
		<circle cx={-22} cy={-62} r={4} fill="#fff3c4" />
	</g>
);

// big words with a thick black edge and a drop shadow
const Word: React.FC<{x: number; y: number; size: number; w: number; text: string; fill?: string; rot?: number}> = ({x, y, size, w, text, fill = YEL, rot = 0}) => {
	const common = {x, y, fontSize: size, textLength: w, lengthAdjust: 'spacingAndGlyphs' as const, textAnchor: 'middle' as const, strokeLinejoin: 'round' as const};
	return (
		<g fontFamily={HEAVY} fontWeight={900} transform={`rotate(${rot},${x},${y})`}>
			<text {...common} y={y + size * 0.08} fill="rgba(0,0,0,0.55)" stroke="rgba(0,0,0,0.55)" strokeWidth={size * 0.2}>
				{text}
			</text>
			<text {...common} fill={fill} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};

const Pyramid: React.FC<{x: number; base: number; h: number; w: number}> = ({x, base, h, w}) => (
	<g>
		<path d={`M ${x},${base - h} L ${x + w / 2},${base} L ${x - w / 2},${base} Z`} fill="#f2c46d" />
		<path d={`M ${x},${base - h} L ${x + w / 2},${base} L ${x + w * 0.12},${base} Z`} fill="#c88a3a" />
		{[0.25, 0.5, 0.75].map((t) => (
			<line key={t} x1={x - (w / 2) * t} y1={base - h * (1 - t)} x2={x + (w / 2) * t} y2={base - h * (1 - t)} stroke="#8a5a20" strokeWidth={3} opacity={0.3} />
		))}
	</g>
);

export const CoverFakty: React.FC = () => {
	// Cleopatra is drawn mirrored around CX, so her left hand (the phone) is on the right of the picture
	const CX = 330;
	const S = 1.3;
	return (
		<AbsoluteFill style={{background: '#2a1450', overflow: 'hidden'}}>
			<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="cfSky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3b1c72" />
						<stop offset="0.45" stopColor="#c8456b" />
						<stop offset="0.8" stopColor="#ff9a4a" />
						<stop offset="1" stopColor="#ffc46b" />
					</linearGradient>
					<filter id="cfEdge" filterUnits="userSpaceOnUse" x={-1600} y={-200} width={3800} height={1400}>
						<feMorphology in="SourceAlpha" operator="dilate" radius={6} result="d" />
						<feFlood floodColor="#ffffff" />
						<feComposite in2="d" operator="in" result="o" />
						<feMerge>
							<feMergeNode in="o" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
					<radialGradient id="cfVig" cx="0.5" cy="0.5" r="0.75">
						<stop offset="0.6" stopColor="#000" stopOpacity={0} />
						<stop offset="1" stopColor="#000" stopOpacity={0.45} />
					</radialGradient>
					<radialGradient id="cfSun" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor="#fff6c9" />
						<stop offset="0.5" stopColor="#ffd36b" stopOpacity={0.9} />
						<stop offset="1" stopColor="#ffb347" stopOpacity={0} />
					</radialGradient>
				</defs>
				<rect width={1280} height={720} fill="url(#cfSky)" />
				{/* the sun and its rays, behind the phone */}
				{Array.from({length: 18}, (_, i) => (
					<path key={i} d="M 0,0 L 900,-60 L 900,60 Z" fill="#ffe08a" opacity={0.1} transform={`translate(760,420) rotate(${i * 20})`} />
				))}
				<circle cx={760} cy={420} r={210} fill="url(#cfSun)" />
				{/* the pyramids */}
				<Pyramid x={1010} base={600} h={400} w={640} />
				<Pyramid x={1240} base={610} h={250} w={400} />
				<Pyramid x={90} base={600} h={190} w={300} />
				{/* the sand */}
				<path d="M 0,580 Q 320,560 640,585 T 1280,580 L 1280,720 L 0,720 Z" fill="#e9b663" />
				<path d="M 0,640 Q 400,612 800,642 T 1280,636 L 1280,720 L 0,720 Z" fill="#dca350" />
				{/* the selfie flash */}
				<g transform="translate(655,205)">
					{Array.from({length: 12}, (_, i) => (
						<path key={i} d="M 0,-16 L 190,0 L 0,16 Z" fill="#ffffff" opacity={0.7} transform={`rotate(${i * 30 + 8})`} />
					))}
					<circle r={118} fill="#ffffff" opacity={0.55} />
				</g>
				{/* Cleopatra, close up */}
				<g transform={`translate(${2 * CX},0) scale(-1,1)`} filter="url(#cfEdge)">
					<Cleo
						id="cfCleo"
						x={CX}
						y={1340}
						s={S}
						f={0}
						face={{eyes: 'happy', mouth: 'grin', look: [-0.7, -0.45]}}
						armL={{target: [-250, -790]}}
						itemL={PHONE}
						tilt={-6}
					/>
				</g>
				<rect width={1280} height={720} fill="url(#cfVig)" />
				{/* the phone in a red circle */}
				<g fill="none" stroke={RED} strokeLinecap="round">
					<ellipse cx={655} cy={210} rx={122} ry={178} strokeWidth={13} transform="rotate(-8 655 210)" />
					<path d="M 560,70 Q 640,22 735,40" strokeWidth={9} opacity={0.9} />
				</g>
				<Word x={1050} y={150} size={118} w={320} text="ЭТО" rot={-4} />
				<Word x={1048} y={290} size={124} w={400} text="ПРАВДА?!" rot={-4} />
			</svg>
		</AbsoluteFill>
	);
};
