import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, Retimed} from '../edit';
import edit from './edit.json';
import {fireAt, FireHud, HUDB, type FireKey} from './kit';
import * as Scenes from './scenes';
import {CHOBI_SHOTS} from './chobi';
import {CHOBI_FIRST, CHOBI_LAST, IRIS, OpenPage} from './chobiKit';
import {shotStart as s, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS, w} from './voice';
import {SFXZ8} from './SFX';

// «Каково это — умереть в пожаре» — 16:9; the picture follows the voice (scripts/fit-voiceover.py --part z8)
export const RZ8 = makeRemap(edit as never, TOTAL);
const KICKS = VOICE_CAPTIONS.map((c) => c.words.find((x) => x.red)?.at).filter((t): t is number => t !== undefined);
const at = (n: number, word: string | number, add = 0) => Math.round(RZ8.fwd(s(n) + w(n, word, add)));
const sh = (n: number) => Math.round(RZ8.fwd(s(n)));

// the frames where Чоби names each of Гога's six mistakes
export const MIST = [at(7, 'ошибка'), at(10, 'ошибка'), at(27, 'ошибк'), at(33, 'ошибка'), at(38, 'ошибка'), at(40, 'ошибка')];
const Hud: React.FC = () => {
	const f = useCurrentFrame();
	return <HUDB f={f} mist={MIST} show={[at(7, 0), sh(42)]} />;
};
// the fire clock: [output frame, seconds since the spark] — the night (shots 14–23) and the rewind (30–36)
export const FIRE: FireKey[] = [
	[at(14, 0), 0],
	[sh(15) - 1, 22],
	[at(15, 0), 30],
	[sh(16) - 1, 52],
	[at(16, 0), 60],
	[sh(17) - 1, 100],
	[at(17, 0), 120],
	[sh(19) - 1, 172],
	[at(19, 0), 180],
	[sh(20) - 1, 205],
	[at(20, 0), 205],
	[at(20, 'шестьсот'), 214],
	[at(20, 'вспышка'), 220],
	[sh(21) - 1, 240],
	[at(21, 0), 300],
	[sh(22) - 1, 330],
	[at(22, 0), 600],
	[sh(30), 600],
	[at(30, 'отмотаем', 30), 60],
	[at(30, 'первой', 30), 60],
	[at(30, 'третьей'), 180],
	[sh(31) - 1, 186],
	[sh(33), 196],
	[sh(35), 196],
	[sh(36), 200],
	[at(36, 'вспышка'), 220],
	[sh(37), 240],
];
const FireClock: React.FC = () => {
	const f = useCurrentFrame();
	return <FireHud f={f} t={fireAt(f, FIRE)} show={[[at(14, 0), sh(24)], [sh(30), sh(37)]]} />;
};

// the picture alone (the scenes and Чоби's pages, with the camera kicks); `only` keeps just the shots of a run
export const PozharScenes: React.FC<{only?: [number, number]}> = ({only}) => (
	<OpenPage.Provider value={only?.[0] ?? 0}>
		<KickLayer times={KICKS}>
			{SHOTS.filter((x) => !only || (x.index >= only[0] && x.index <= only[1])).map((x) => {
				const n = x.index;
				const ch = CHOBI_SHOTS[n];
				const C = ch ?? (Scenes as unknown as Record<string, React.FC>)[`S${String(n).padStart(2, '0')}`];
				// a scene plays on under the circle that opens onto Чоби's page; his last page of a visit closes over the next shot
				const extra = (!ch && CHOBI_FIRST.has(n + 1)) || (ch && CHOBI_LAST.has(n) && n < SHOTS.length) ? IRIS : 0;
				const from = Math.round(RZ8.fwd(x.from));
				const to = Math.round(RZ8.fwd(x.from + x.duration)) + extra;
				return (
					<Sequence key={n} from={from} durationInFrames={Math.max(1, to - from)} name={`Кадр ${n}${ch ? ' · Чоби' : ''}`} style={ch ? {zIndex: 2} : undefined}>
						<Retimed r={RZ8} newFrom={from} oldFrom={x.from} oldDur={x.duration + extra}>
							{C ? <C /> : <AbsoluteFill style={{background: '#223', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center'}}>{n}</AbsoluteFill>}
						</Retimed>
					</Sequence>
				);
			})}
		</KickLayer>
	</OpenPage.Provider>
);
export const PozharHuds: React.FC = () => (
	<>
		<Hud />
		<FireClock />
	</>
);

export const Pozhar: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<PozharScenes />
		<Hud />
		<FireClock />
		<Captions captions={VOICE_CAPTIONS} wide solid />
	<SFXZ8 r={RZ8} />
</AbsoluteFill>
);

// the sound alone (scripts/render-parallel.sh renders the picture in parts and lays this under them)
export const PozharAudio: React.FC = () => (
<AbsoluteFill style={{background: '#000'}}>
<SFXZ8 r={RZ8} />
</AbsoluteFill>
);
