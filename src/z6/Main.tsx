import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Captions} from '../components/Overlays';
import {KickLayer, makeRemap, Retimed} from '../edit';
import edit from './edit.json';
import {type HudStory, StoryHud} from './kit';
import * as Scenes from './scenes';
import {CHOBI_SHOTS} from './chobi';
import {CHOBI_FIRST, CHOBI_LAST, ChalkFont, IRIS, OpenPage} from './chobiKit';
import {SFXZ6} from './SFX';
import {shotStart as s, SHOTS, TOTAL} from './timeline';
import {VOICE_CAPTIONS, w} from './voice';

// «5 человек, которые пережили невозможное» — 16:9; the picture follows the voice (scripts/fit-voiceover.py --part z6)
export const RZ6 = makeRemap(edit as never, TOTAL);
const KICKS = VOICE_CAPTIONS.map((c) => c.words.find((x) => x.red)?.at).filter((t): t is number => t !== undefined);
export const at = (n: number, word: string | number, add = 0) => Math.round(RZ6.fwd(s(n) + w(n, word, add)));
const start = (n: number) => Math.round(RZ6.fwd(s(n)));
const end = (n: number) => Math.round(RZ6.fwd(s(n) + SHOTS[n - 1].duration));
// where each story's opening card wipes away (the badge comes in after it)
export const CARD_OUT: Record<number, [number, string]> = {5: [5, 'семнадцатилетняя'], 16: [16, 'четверо'], 26: [26, 'британские'], 36: [36, 'арон']};
const cardOut = (n: number) => at(CARD_OUT[n][0], CARD_OUT[n][1], -4) + 14;
const day = (v: number) => `ДЕНЬ ${v}`;
// the story badges (top left) and their counters; hidden in the classroom
export const HUD: HudStory[] = [
	{n: 1, label: 'ДЖУНГЛИ', color: '#3aa86a', from: cardOut(5), to: end(9), counter: {keys: [[at(8, 'приходит'), 1]], fmt: day}},
	{
		n: 1,
		label: 'ДЖУНГЛИ',
		color: '#3aa86a',
		from: start(11),
		to: end(14),
		counter: {
			keys: [
				[start(11), 1],
				[at(12, 'идёт'), 2],
				[at(12, 'кончаются'), 4],
				[at(13, 'десятый'), 10],
				[at(14, 'следующий'), 11],
			],
			fmt: day,
		},
	},
	{
		n: 2,
		label: 'ОКЕАН',
		color: '#2f86e0',
		from: cardOut(16),
		to: end(24),
		counter: {
			keys: [
				[at(17, 'срывает'), 1],
				[at(21, 'двадцать'), 36],
				[at(23, 'сорок'), 49],
			],
			fmt: day,
		},
	},
	{n: 3, label: 'ГОРЫ', color: '#7a5af0', from: cardOut(26), to: end(34)},
	{
		n: 4,
		label: 'КАНЬОН',
		color: '#e0702e',
		from: cardOut(36),
		to: end(42),
		counter: {
			keys: [
				[at(37, 'прижимает'), 0],
				[at(39, 'день'), 30],
				[at(39, 'четвёртый'), 72],
				[at(40, 'сто'), 127],
			],
			fmt: (v) => `В ЛОВУШКЕ: ${v} Ч`,
			to: end(40),
		},
	},
	{n: 5, label: 'НЕБО', color: '#e8352e', from: start(45), to: end(47), counter: {keys: [[at(46, 'пять'), 5220]], fmt: (v) => `ВЫСОТА ${v.toLocaleString('ru-RU')} М`, from: at(46, 'пять')}},
	{
		n: 5,
		label: 'НЕБО',
		color: '#e8352e',
		from: start(49),
		to: end(52),
		counter: {
			keys: [
				[at(49, 'падает'), 5220],
				[at(49, 'рощу'), 0],
				[end(49) + 400, 0],
			],
			fmt: (v) => `ВЫСОТА ${v.toLocaleString('ru-RU')} М`,
			lerp: true,
			to: end(49),
		},
	},
];
const DAYS5: HudStory = {
	n: 5,
	label: 'НЕБО',
	color: '#e8352e',
	from: end(49),
	to: end(52),
	counter: {
		keys: [
			[at(50, 'приходит'), 1],
			[at(52, 'третий'), 3],
		],
		fmt: day,
	},
};
HUD[HUD.length - 1] = {...HUD[HUD.length - 1], to: end(49)};
HUD.push(DAYS5);

const Hud: React.FC = () => {
	const f = useCurrentFrame();
	return <StoryHud f={f} stories={HUD} />;
};

// the picture alone (the scenes and Чоби's pages, with the camera kicks); `only` keeps just the shots of a run
export const NevozmozhnoeScenes: React.FC<{only?: [number, number]}> = ({only}) => (
	<OpenPage.Provider value={only?.[0] ?? 0}>
		<KickLayer times={KICKS}>
			{SHOTS.filter((sh) => !only || (sh.index >= only[0] && sh.index <= only[1])).map((sh) => {
				const n = sh.index;
				const ch = CHOBI_SHOTS[n];
				const C = ch ?? (Scenes as unknown as Record<string, React.FC>)[`S${String(n).padStart(2, '0')}`];
				const extra = (!ch && CHOBI_FIRST.has(n + 1)) || (ch && CHOBI_LAST.has(n) && n < SHOTS.length) ? IRIS : 0;
				const from = Math.round(RZ6.fwd(sh.from));
				const to = Math.round(RZ6.fwd(sh.from + sh.duration)) + extra;
				return (
					<Sequence key={n} from={from} durationInFrames={Math.max(1, to - from)} name={`Кадр ${n}${ch ? ' · Чоби' : ''}`} style={ch ? {zIndex: 2} : undefined}>
						<Retimed r={RZ6} newFrom={from} oldFrom={sh.from} oldDur={sh.duration + extra}>
							{C ? <C /> : <AbsoluteFill style={{background: '#223', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center'}}>{n}</AbsoluteFill>}
						</Retimed>
					</Sequence>
				);
			})}
		</KickLayer>
	</OpenPage.Provider>
);
export const NevozmozhnoeHud = Hud;

export const Nevozmozhnoe: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<ChalkFont />
		<NevozmozhnoeScenes />
		<Hud />
		<Captions captions={VOICE_CAPTIONS} wide solid />
		<SFXZ6 r={RZ6} />
	</AbsoluteFill>
);

export const NevozmozhnoeAudio: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<SFXZ6 r={RZ6} />
	</AbsoluteFill>
);
