import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, remapCaptions, Retimed} from '../edit';
import edit from './edit.json';
import * as Scenes from './scenes';
import {CHOBI_SHOTS} from './chobi';
import {CHOBI_FIRST, CHOBI_LAST, ChalkFont, IRIS, OpenPage} from './chobiKit';
import {shotStart as s, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS, w} from './voice';
import {SFXZ7} from './SFX';

// «Люди, которым невероятно повезло» — 16:9; the picture follows the voice (scripts/fit-voiceover.py --part z7)
// (the silent holds after the action lines are squeezed in the remap: scripts/tighten-pauses.py --part z7)
export const RZ7 = makeRemap(edit as never, TOTAL);
// the captions and the camera kicks on the key words go with the voice, at the new timing
const CAPS = remapCaptions(VOICE_CAPTIONS, RZ7);
const KICKS = CAPS.map((c) => c.words.find((x) => x.red)?.at).filter((t): t is number => t !== undefined);
export const at = (n: number, word: string | number, add = 0) => Math.round(RZ7.fwd(s(n) + w(n, word, add)));

// the picture alone (the reconstructions and Чоби's pages, with the camera kicks); `only` keeps just the shots of a run
export const PovezloScenes: React.FC<{only?: [number, number]}> = ({only}) => (
	<OpenPage.Provider value={only?.[0] ?? 0}>
		<KickLayer times={KICKS}>
			{SHOTS.filter((sh) => !only || (sh.index >= only[0] && sh.index <= only[1])).map((sh) => {
				const n = sh.index;
				const ch = CHOBI_SHOTS[n];
				const C = ch ?? (Scenes as unknown as Record<string, React.FC>)[`S${String(n).padStart(2, '0')}`];
				const extra = (!ch && CHOBI_FIRST.has(n + 1)) || (ch && CHOBI_LAST.has(n) && n < SHOTS.length) ? IRIS : 0;
				const from = Math.round(RZ7.fwd(sh.from));
				const to = Math.round(RZ7.fwd(sh.from + sh.duration)) + extra;
				return (
					<Sequence key={n} from={from} durationInFrames={Math.max(1, to - from)} name={`Кадр ${n}${ch ? ' · Чоби' : ''}`} style={ch ? {zIndex: 2} : undefined}>
						<Retimed r={RZ7} newFrom={from} oldFrom={sh.from} oldDur={sh.duration + extra}>
							{C ? <C /> : <AbsoluteFill style={{background: '#223', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center'}}>{n}</AbsoluteFill>}
						</Retimed>
					</Sequence>
				);
			})}
		</KickLayer>
	</OpenPage.Provider>
);

export const Povezlo: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<ChalkFont />
		<PovezloScenes />
		<Captions captions={CAPS} wide solid />
	</AbsoluteFill>
);

export const PovezloAudio: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<SFXZ7 r={RZ7} />
	</AbsoluteFill>
);
