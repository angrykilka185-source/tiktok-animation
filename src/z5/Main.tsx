import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, Retimed} from '../edit';
import edit from './edit.json';
import {HUDB} from './kit';
import * as Scenes from './scenes';
import {CHOBI_SHOTS} from './chobi';
import {CHOBI_FIRST, CHOBI_LAST, IRIS, OpenPage} from './chobiKit';
import {SFXZ5} from './SFX';
import {UnderHud} from './s3';
import {shotStart as s, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS, w} from './voice';

// «Каково это — утонуть» — 16:9; the picture follows the voice (scripts/fit-voiceover.py --part z5)
export const RZ5 = makeRemap(edit as never, TOTAL);
const KICKS = VOICE_CAPTIONS.map((c) => c.words.find((x) => x.red)?.at).filter((t): t is number => t !== undefined);
const at = (n: number, word: string | number, add = 0) => Math.round(RZ5.fwd(s(n) + w(n, word, add)));

// the frames where Чоби names each of Гога's six mistakes
export const MIST = [at(12, 'ошибка'), at(15, 'ошибка'), at(20, 'ошибка'), at(26, 'ошибка'), at(44, 'ошибка'), at(48, 'ошибка')];
const Hud: React.FC = () => {
	const f = useCurrentFrame();
	return <HUDB f={f} mist={MIST} show={[at(12, 0), Math.round(RZ5.fwd(s(50)))]} />;
};

// the picture alone (the scenes and Чоби's pages, with the camera kicks); `only` keeps just the shots of a run
export const UtonutScenes: React.FC<{only?: [number, number]}> = ({only}) => (
	<OpenPage.Provider value={only?.[0] ?? 0}>
		<KickLayer times={KICKS}>
			{SHOTS.filter((sh) => !only || (sh.index >= only[0] && sh.index <= only[1])).map((sh) => {
				const n = sh.index;
				const ch = CHOBI_SHOTS[n];
				const C = ch ?? (Scenes as unknown as Record<string, React.FC>)[`S${String(n).padStart(2, '0')}`];
				// a scene plays on under the circle that opens onto Чоби's page; his last page of a visit closes over the next shot
				const extra = (!ch && CHOBI_FIRST.has(n + 1)) || (ch && CHOBI_LAST.has(n) && n < SHOTS.length) ? IRIS : 0;
				const from = Math.round(RZ5.fwd(sh.from));
				const to = Math.round(RZ5.fwd(sh.from + sh.duration)) + extra;
				return (
					<Sequence key={n} from={from} durationInFrames={Math.max(1, to - from)} name={`Кадр ${n}${ch ? ' · Чоби' : ''}`} style={ch ? {zIndex: 2} : undefined}>
						<Retimed r={RZ5} newFrom={from} oldFrom={sh.from} oldDur={sh.duration + extra}>
							{C ? <C /> : <AbsoluteFill style={{background: '#223', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center'}}>{n}</AbsoluteFill>}
						</Retimed>
					</Sequence>
				);
			})}
		</KickLayer>
	</OpenPage.Provider>
);
// the time under the water (shots 33–40): [output frame, seconds]
const UNDER: [number, number][] = [
	[at(33, 'смыкается'), 0],
	[at(35, 'двадцать'), 20],
	[at(36, 'несколько'), 30],
	[at(37, 'точкой'), 45],
	[at(38, 'вода'), 52],
	[at(39, 'боль'), 78],
	[at(40, 'темнеет'), 100],
	[at(40, 'минуты'), 120],
];
const Under: React.FC = () => {
	const f = useCurrentFrame();
	return <UnderHud f={f} keys={UNDER} show={[UNDER[0][0], Math.round(RZ5.fwd(s(41)))]} />;
};
export const UtonutHud = Hud;
// both counters (the mistakes, top left; the time under the water, top right) — for the vertical shorts
export const UtonutHuds: React.FC = () => (
	<>
		<Hud />
		<Under />
	</>
);

export const Utonut: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<UtonutScenes />
		<Hud />
		<Under />
		<Captions captions={VOICE_CAPTIONS} wide solid />
		<SFXZ5 r={RZ5} />
	</AbsoluteFill>
);

export const UtonutAudio: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<SFXZ5 r={RZ5} />
	</AbsoluteFill>
);
