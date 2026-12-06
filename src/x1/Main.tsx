import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, remapCaptions, Retimed} from '../edit';
import edit from './edit.json';
import {EXTRAS, XFrame, XLEAD} from './extra';
import {FACTS} from './scenes';
import {SFXX1} from './SFX';
import {shotStart, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS, wCut} from './voice';
import {ChobiPeeks} from './chobi';

// «Факты, которые звучат как ложь, но это правда» — 16:9; the picture follows the voice (scripts/fit-voiceover.py --part x1)
export const RX1 = makeRemap(edit as never, TOTAL);
const CAPS = remapCaptions(VOICE_CAPTIONS, RX1);
const KICKS = CAPS.map((c) => c.words.find((x) => x.red)?.at).filter((t): t is number => t !== undefined);
const endOf = (first: number, count: number) => (first + count > SHOTS.length ? TOTAL : shotStart(first + count));

export const FaktyScenes: React.FC = () => (
	<KickLayer times={KICKS}>
		{FACTS.map(([first, count, C]) => {
			const oldFrom = shotStart(first);
			const oldTo = endOf(first, count);
			const from = Math.round(RX1.fwd(oldFrom));
			const to = Math.round(RX1.fwd(oldTo));
			return (
				<Sequence key={first} from={from} durationInFrames={Math.max(1, to - from)} name={`Факт · кадр ${first}`}>
					<Retimed r={RX1} newFrom={from} oldFrom={oldFrom} oldDur={oldTo - oldFrom}>
						<C />
					</Retimed>
				</Sequence>
			);
		})}
		{/* the long version: a new paragraph inside a fact covers it with its own picture until the line ends */}
		{EXTRAS.map(([n, C, a, b, head]) => {
			const oldFrom = shotStart(n) + wCut(n) - XLEAD;
			const oldTo = endOf(n, 1);
			const from = Math.round(RX1.fwd(oldFrom));
			const to = Math.round(RX1.fwd(oldTo));
			return (
				<Sequence key={`x${n}`} from={from} durationInFrames={Math.max(1, to - from)} name={`Новый абзац · кадр ${n}`}>
					<Retimed r={RX1} newFrom={from} oldFrom={oldFrom} oldDur={oldTo - oldFrom}>
						<XFrame a={a} b={b} head={head}>
							<C />
						</XFrame>
					</Retimed>
				</Sequence>
			);
		})}
	</KickLayer>
);

export const FAKTY_TOTAL = RX1.total;

export const Fakty: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<FaktyScenes />
		<Retimed r={RX1} newFrom={0} oldFrom={0} oldDur={TOTAL}>
			<ChobiPeeks />
		</Retimed>
		<Captions captions={CAPS} wide solid />
	</AbsoluteFill>
);

export const FaktyAudio: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<SFXX1 r={RX1} />
	</AbsoluteFill>
);
