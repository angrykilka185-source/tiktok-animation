// A YouTube cover for «Каково это — утонуть» (1280×720, on the channel's white page like the bear's): Гога in the
// water the way people really drown — upright, the head back, the mouth at the water line, the arms pressing on the
// water, no shouting; «ТОНУТ / МОЛЧА» and a stopwatch sticker «20–60 СЕК». Also the end card of the film's shorts.
// Render: npx remotion still CoverUtonut out/cover/utonut.png --scale=1.5   (→ 1920×1080)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {arm, Ripples, WaterBody, WaterFront, You} from '../z5/kit';
import {AliveWord} from './kit';
import {HEAVY} from '../components/Overlays';

const WLC = 452; // the water line on the cover
const GOGA = {x: 905, s: 0.9};

export const CoverUtonut: React.FC = () => (
	<AbsoluteFill style={{background: '#ffffff', overflow: 'hidden'}}>
		<svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
			<WaterBody id="cu" f={20} wl={WLC} tone="sea" x0={-20} x1={1300} amp={7} bottom={740} />
			<You
				x={GOGA.x}
				y={WLC + 505 * GOGA.s + 6}
				s={GOGA.s}
				f={0}
				blink={0}
				outfit="none"
				tilt={-14}
				face={{eyes: 'wide', mouth: 'o', brows: 'worried', look: [0.2, -1], sweat: 1, pupil: 0.75}}
				armL={arm([-160, -365], [-265, -330])}
				armR={arm([160, -365], [265, -330])}
			/>
			<WaterFront f={20} wl={WLC} tone="sea" x0={-20} x1={1300} amp={7} k={0.5} bottom={740} />
			<Ripples x={GOGA.x} y={WLC + 4} p={0.45} w={260} />
			<AliveWord x={54} y={262} w={470} size={160} text="ТОНУТ" onWhite />
			<AliveWord x={48} y={432} w={540} size={176} text="МОЛЧА" red onWhite />
			{/* a stopwatch sticker */}
			<g transform="translate(1135,118) rotate(8)">
				<rect x={-132} y={-52} width={264} height={104} rx={26} fill="#e8352e" stroke="#ffffff" strokeWidth={8} />
				<circle cx={-84} cy={0} r={28} fill="#ffffff" />
				<line x1={-84} y1={0} x2={-84} y2={-18} stroke="#e8352e" strokeWidth={6} strokeLinecap="round" />
				<line x1={-84} y1={0} x2={-70} y2={8} stroke="#e8352e" strokeWidth={6} strokeLinecap="round" />
				<text x={34} y={13} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={32} fill="#ffffff">
					20–60 С
				</text>
			</g>
		</svg>
	</AbsoluteFill>
);
