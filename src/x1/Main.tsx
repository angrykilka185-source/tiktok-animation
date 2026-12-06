import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, remapCaptions, Retimed} from '../edit';
import edit from './edit.json';
import {FACTS} from './scenes';
import {SFXX1} from './SFX';
import {shotStart, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS} from './voice';
import {INTRO, Intro, IntroAudio} from './intro';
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
	</KickLayer>
);

// the signature intro is spliced in after the hook (the first paragraph): everything after it moves by INTRO frames
export const HOOK_END = Math.round(RX1.fwd(shotStart(2)));
export const FAKTY_TOTAL = RX1.total + INTRO;
const Splice: React.FC<{body: React.ReactNode; intro: React.ReactNode}> = ({body, intro}) => (
	<>
		<Sequence from={0} durationInFrames={HOOK_END} name="Хук">
			{body}
		</Sequence>
		<Sequence from={HOOK_END} durationInFrames={INTRO} name="Интро">
			{intro}
		</Sequence>
		<Sequence from={HOOK_END + INTRO} durationInFrames={RX1.total - HOOK_END} name="Факты">
			<Sequence from={-HOOK_END}>{body}</Sequence>
		</Sequence>
	</>
);

export const Fakty: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Splice
			body={
				<AbsoluteFill>
					<FaktyScenes />
					<Retimed r={RX1} newFrom={0} oldFrom={0} oldDur={TOTAL}>
						<ChobiPeeks />
					</Retimed>
					<Captions captions={CAPS} wide solid />
				</AbsoluteFill>
			}
			intro={<Intro />}
		/>
	</AbsoluteFill>
);

export const FaktyAudio: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Splice body={<SFXX1 r={RX1} />} intro={<IntroAudio />} />
	</AbsoluteFill>
);
