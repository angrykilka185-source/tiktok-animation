// «Факты» — the signature intro (≈2.8 s, after the hook): a flash, speed lines, a huge «ФАКТЫ» slams in,
// «которые звучат как ложь», the faces, Чоби pops up in the corner and waves, the stamp «НО ЭТО ПРАВДА», and a zoom
// into the first fact.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {IntroChobi} from './chobi';
import {Emo, FONT, GRN, Stamp, YEL, c01, ease, sp} from './kit';

export const INTRO = 84;

export const Intro: React.FC = () => {
	const f = useCurrentFrame();
	const slam = c01((f - 4) / 8);
	const k = 3 - 2 * ease(slam);
	const shake = f >= 12 && f < 22 ? Math.sin(f * 2.3) * (22 - f) * 1.4 : 0;
	const out = ease((f - 70) / 14);
	const flash = Math.max(f < 6 ? 1 - f / 6 : 0, f >= 78 ? (f - 78) / 6 : 0);
	return (
		<AbsoluteFill style={{background: '#120018', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${1 + out * 0.9}) translate(${shake}px, ${shake * 0.4}px)`}}>
				{/* speed lines */}
				<AbsoluteFill
					style={{
						background: `repeating-conic-gradient(from ${f * 1.5}deg at 50% 50%, #ffcc00 0deg 6deg, #ff5a1f 6deg 12deg)`,
						opacity: 0.9,
					}}
				/>
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(18,0,24,0.15) 0%, rgba(18,0,24,0.55) 40%, rgba(18,0,24,0.95) 75%)'}} />
				{/* ФАКТЫ */}
				{f >= 4 && (
					<div style={{position: 'absolute', top: 250, width: 1920, textAlign: 'center', transform: `scale(${k}) rotate(-4deg)`, opacity: c01((f - 4) / 3)}}>
						<span style={{fontFamily: FONT, fontWeight: 900, fontSize: 290, color: YEL, WebkitTextStroke: '22px #111', paintOrder: 'stroke fill', textShadow: '0 18px 0 rgba(0,0,0,0.45)', letterSpacing: 6}}>ФАКТЫ</span>
					</div>
				)}
				<IntroChobi />
				{f >= 14 && (
					<div style={{position: 'absolute', top: 600, width: 1920, textAlign: 'center', transform: `translateY(${(1 - sp(f, 14, 220)) * 80}px) rotate(-2deg)`, opacity: c01((f - 14) / 4)}}>
						<span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: 72, color: '#fff', background: '#111', padding: '10px 36px', borderRadius: 16, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>КОТОРЫЕ ЗВУЧАТ КАК ЛОЖЬ</span>
					</div>
				)}
				<Emo n="exploding-head" x={175} y={250} s={220} at={18} rot={-12} bob={8} />
				<Emo n="face-screaming-in-fear" x={1745} y={250} s={210} at={22} rot={10} bob={8} />
				<Emo n="red-question-mark" x={1765} y={575} s={150} at={26} rot={16} />
				<Emo n="red-exclamation-mark" x={1540} y={770} s={170} at={28} rot={16} />
				<Stamp x={960} y={860} at={34} text="НО ЭТО ПРАВДА" color={GRN} size={84} rot={-6} />
			</AbsoluteFill>
			{flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: Math.min(1, flash)}} />}
		</AbsoluteFill>
	);
};

const CUES: [number, string, number][] = [
	[0, 'whoosh', 0.45],
	[4, 'boom', 0.5],
	[12, 'swell', 0.25],
	[18, 'pop', 0.3],
	[22, 'pop', 0.3],
	[34, 'stamp', 0.55],
	[42, 'glint', 0.35],
	[70, 'whoosh', 0.4],
];

export const IntroAudio: React.FC = () => (
	<>
		{CUES.map(([at, file, vol], i) => (
			<Sequence key={i} from={at} durationInFrames={INTRO - at} name={`intro ${file}`}>
				<Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} />
			</Sequence>
		))}
	</>
);
