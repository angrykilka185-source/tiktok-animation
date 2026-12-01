// A YouTube cover for «5 человек, которые пережили невозможное» (1280×720, the channel's white page): the hook of the
// film — the tail of the An-24 falling with Лариса pressed into her seat, bursting out of a round patch of sky; «УПАЛА
// С 5 КМ / И ВЫЖИЛА» and a stopwatch sticker «8 МИНУТ»; under the words, smaller, «+ ЕЩЁ 4 ИСТОРИИ».
// Render: npx remotion still CoverNevozmozhnoe out/cover/nevozmozhnoe.png --scale=1.5   (→ 1920×1080)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cloud, SeatRow, TailPiece} from '../z6/air';
import {Sitting} from '../z6/people';
import {AliveWord} from './kit';
import {HEAVY} from '../components/Overlays';

export const CoverNevozmozhnoe: React.FC = () => (
	<AbsoluteFill style={{background: '#ffffff', overflow: 'hidden'}}>
		<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="cnSky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2f7fd8" />
					<stop offset="1" stopColor="#bfe3fb" />
				</linearGradient>
				<clipPath id="cnClip">
					<circle cx={930} cy={380} r={300} />
				</clipPath>
			</defs>
			{/* a round patch of sky with clouds rushing up past the fall */}
			<circle cx={930} cy={380} r={300} fill="url(#cnSky)" />
			<g clipPath="url(#cnClip)">
				{[
					[760, 560, 0.7],
					[1080, 250, 0.55],
					[1120, 640, 0.8],
					[700, 220, 0.45],
				].map(([x, y, s], k) => (
					<g key={k} transform={`translate(${x},${y}) scale(${s})`} opacity={0.9}>
						<Cloud w={320} seed={k + 3} />
					</g>
				))}
				{Array.from({length: 12}).map((_, i) => (
					<line key={i} x1={680 + i * 46} y1={120 + ((i * 97) % 480)} x2={680 + i * 46} y2={210 + ((i * 97) % 480)} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
				))}
			</g>
			<circle cx={930} cy={380} r={300} fill="none" stroke="#16161c" strokeWidth={8} />
			{/* the tail section bursting out of the circle */}
			<g transform="translate(975,405) rotate(-18) scale(1.04)">
				<TailPiece s={1}>
					<g transform="translate(70,40)">
						<SeatRow n={1} s={0.62} c="#6f7f92" d="#56657a">
							<Sitting
								who="larisa"
								id="cnL"
								x={0}
								y={-40}
								scale={0.34}
								face={{eyes: 'wide', mouth: 'o', brows: 'worried', look: [0, -0.4]}}
								armL={{target: [-120, -480], bend: 1}}
								armR={{target: [120, -480], bend: -1}}
							/>
						</SeatRow>
					</g>
				</TailPiece>
			</g>
			<AliveWord x={48} y={230} w={560} size={128} text="УПАЛА С 5 КМ" onWhite />
			<AliveWord x={48} y={392} w={560} size={150} text="И ВЫЖИЛА" red onWhite />
			<text x={52} y={486} fontFamily={HEAVY} fontWeight={900} fontSize={48} fill="#16161c">
				+ ЕЩЁ 4 ИСТОРИИ
			</text>
			{/* the stopwatch sticker */}
			<g transform="translate(1110,110) rotate(8)">
				<rect x={-140} y={-52} width={280} height={104} rx={26} fill="#e8352e" stroke="#ffffff" strokeWidth={8} />
				<circle cx={-90} cy={0} r={28} fill="#ffffff" />
				<line x1={-90} y1={0} x2={-90} y2={-18} stroke="#e8352e" strokeWidth={6} strokeLinecap="round" />
				<line x1={-90} y1={0} x2={-76} y2={8} stroke="#e8352e" strokeWidth={6} strokeLinecap="round" />
				<text x={34} y={13} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#ffffff">
					8 МИНУТ
				</text>
			</g>
		</svg>
	</AbsoluteFill>
);
