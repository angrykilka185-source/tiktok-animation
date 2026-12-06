// «Факты» — the sound: the voice, a whoosh when a new fact slides in, pops on the key words, and effects timed on the
// words (stamps, the camera's shutter, the stopwatch, the waves, the flame). All sounds are procedural (scripts/make-sfx.mjs).
import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import type {Remap} from '../edit';
import {PEEKS} from './chobi';
import {FACTS, WOMBAT_DROPS} from './scenes';
import {shotStart as s, SHOTS} from './timeline';
import {HAS_VOICE, VOICE, w, w2, wCut, wNth} from './voice';
import {EXTRAS} from './extra';

type Cue = {at: number; file: string; vol?: number; len?: number};
type Bed = {from: number; to: number; file: string; vol: number; fade?: number};
const end = (n: number) => s(n) + SHOTS[n - 1].duration;
const at = (n: number, word: string | number, add = 0) => s(n) + w(n, word, add);
// a word of the new (second) paragraph of shot n's line
const at2 = (n: number, word: string, add = 0, nth = 0) => s(n) + w2(n, word, add, nth);

const CUES: Cue[] = [
	// a new fact slides in; its second paragraph snaps in
	...FACTS.flatMap(([first, count]) => [{at: s(first), file: 'whoosh', vol: 0.3}, ...(count > 1 ? [{at: s(first + 1), file: 'pop', vol: 0.18}] : [])]),
	// 1–2. the hook and the title
	{at: at(1, 'нам'), file: 'pop', vol: 0.25},
	{at: at(1, 'пирамиды'), file: 'pop', vol: 0.25},
	{at: at(1, 'правда'), file: 'stamp', vol: 0.45},
	{at: at(4, 'чушь'), file: 'boom', vol: 0.25},
	{at: at(4, 'правда'), file: 'stamp', vol: 0.45},
	{at: at(4, 'сходится'), file: 'lift_ding', vol: 0.3},
	{at: at(4, 'интернет', 4), file: 'typing', vol: 0.2, len: 40},
	// Клеопатра
	{at: at(2, 'тысячи'), file: 'swell', vol: 0.18, len: 30},
	{at: at(2, 'двух'), file: 'swell', vol: 0.18, len: 30},
	{at: at(2, 'Луну'), file: 'warp', vol: 0.2},
	{at: s(3) + wNth(3, 'она', 1, -18), file: 'steps', vol: 0.15, len: 50},
	{at: at(3, 'туристка'), file: 'pop', vol: 0.25},
	{at: at(3, 'сфоткаться', 4), file: 'shutter', vol: 0.5},
	// акулы
	{at: at(5, 'старше'), file: 'pop', vol: 0.25},
	{at: at(6, 'динозавров'), file: 'roar', vol: 0.18, len: 40},
	{at: at(6, 'динозавров', 6), file: 'snap', vol: 0.3},
	{at: at(6, 'ледниковые', 6), file: 'snap', vol: 0.3},
	// вомбат
	// the wombat's cubes land (≈ 9 frames after they drop)
	...WOMBAT_DROPS.map((d, i) => ({at: d + (i < 4 ? 9 : 12), file: 'thud', vol: i < 4 ? 0.3 : 0.2})),
	{at: at(8, 'Шнобелевскую'), file: 'applause', vol: 0.2, len: 60},
	{at: at(8, 'смешат'), file: 'laugh', vol: 0.18, len: 40},
	// Венера
	{at: at(9, 'оборот'), file: 'whoosh', vol: 0.18},
	{at: at(10, 'западе'), file: 'shimmer', vol: 0.25},
	// банан
	{at: at(11, 'ягода'), file: 'lift_ding', vol: 0.3},
	{at: at(11, 'нет'), file: 'decline', vol: 0.25},
	{at: at(12, 'лицо'), file: 'toon', vol: 0.25},
	// Плутон
	{at: at(14, 'выгнать'), file: 'stamp', vol: 0.45},
	// осьминог
	...[0, 5, 10].map((d) => ({at: at(15, 'три', d), file: 'heart_one', vol: 0.35})),
	{at: at(16, 'останавливается'), file: 'flat', vol: 0.18, len: 30},
	// Оксфорд
	{at: at(17, 'основали'), file: 'stamp', vol: 0.3},
	{at: at(18, 'прогуливает'), file: 'school_bell', vol: 0.15, len: 40},
	// кошки
	{at: at(20, 'было'), file: 'crash', vol: 0.3},
	// мёд
	{at: at(21, 'есть'), file: 'stamp', vol: 0.45},
	{at: at(22, 'засахарился'), file: 'glint', vol: 0.3},
	// деревья и звёзды
	{at: at(24, 'семь'), file: 'pop', vol: 0.2},
	// свечение
	{at: at(25, 'камерой'), file: 'recbeep', vol: 0.3},
	{at: at(25, 'светились'), file: 'shimmer', vol: 0.3},
	{at: at(26, 'сияешь'), file: 'glint', vol: 0.3},
	// лайк
	{at: at(27, 'лайк'), file: 'pop', vol: 0.35},
	// выдры
	{at: at(29, 'милое'), file: 'shimmer', vol: 0.2},
	// война
	{at: at(31, 'закончить'), file: 'stamp', vol: 0.45},
	// верблюды
	// зажигалка и спички
	{at: at(34, 'Зажигалку', 8), file: 'lighter', vol: 0.4},
	{at: at(35, 'горит'), file: 'lighter', vol: 0.4},
	// жираф
	{at: at(36, 'Семь'), file: 'pop', vol: 0.3},
	{at: at(37, 'версия'), file: 'laugh', vol: 0.15, len: 40},
	// слёзы
	{at: at(38, 'шарик'), file: 'blub', vol: 0.3},
	{at: at(39, 'получится'), file: 'stamp', vol: 0.45},
	// бабочки
	{at: at(41, 'суп', 10), file: 'splash', vol: 0.25},
	// шахматы
	{at: at(43, 'сыграна'), file: 'stamp', vol: 0.45},
	// сахар
	{at: at(44, 'поместится'), file: 'whoosh', vol: 0.25},
	{at: at(45, 'тонн'), file: 'ice_crack', vol: 0.3},
	{at: at(45, 'не', 2), file: 'crash', vol: 0.35},
	{at: at(45, 'не', 2), file: 'glass', vol: 0.3},
	// бумага
	{at: at(46, 'пополам'), file: 'cloth', vol: 0.3},
	{at: at(46, 'Потом'), file: 'cloth', vol: 0.3},
	{at: s(46) + wNth(46, 'ещё', 1), file: 'cloth', vol: 0.3},
	{at: at(46, 'сорок'), file: 'swell', vol: 0.25, len: 40},
	{at: at(47, 'подожду'), file: 'tick', vol: 0.25, len: 60},
	// the long version: the new paragraphs come in with a whoosh, and their beats
	...EXTRAS.map(([n]) => ({at: s(n) + wCut(n) - 3, file: 'whoosh', vol: 0.22})),
	{at: at2(2, 'высоким'), file: 'glint', vol: 0.3},
	{at: at2(3, 'египтянкой'), file: 'stamp', vol: 0.4},
	{at: at2(3, 'Рима'), file: 'whoosh', vol: 0.2},
	{at: at2(3, 'последняя'), file: 'bell', vol: 0.3},
	{at: at2(6, 'четырёхсот'), file: 'pop', vol: 0.25},
	{at: at2(7, 'послания'), file: 'message', vol: 0.3},
	{at: at2(7, 'шарика'), file: 'ball', vol: 0.3},
	{at: at2(8, 'погони'), file: 'paws', vol: 0.25, len: 50},
	{at: at2(8, 'дверью'), file: 'bump', vol: 0.4},
	{at: at2(8, 'дверью'), file: 'stamp', vol: 0.35},
	{at: at2(10, 'пятьсот', -8), file: 'sizzle', vol: 0.2, len: 50},
	{at: at2(10, 'рекорд'), file: 'stamp', vol: 0.4},
	{at: at2(11, 'точки'), file: 'glint', vol: 0.3},
	{at: at2(14, 'понравилась'), file: 'lift_ding', vol: 0.3},
	{at: at2(15, 'девять'), file: 'pop', vol: 0.3},
	{at: at2(18, 'пасть'), file: 'crash', vol: 0.3},
	{at: at2(19, 'Причём', 8), file: 'decline', vol: 0.25},
	{at: at2(21, 'выживают'), file: 'hiss', vol: 0.2, len: 30},
	{at: at2(24, 'городов'), file: 'twig', vol: 0.25},
	{at: at2(25, 'клетках'), file: 'shimmer', vol: 0.25},
	{at: at2(29, 'колет'), file: 'knock', vol: 0.3, len: 60},
	{at: at2(30, 'ноль'), file: 'boom', vol: 0.3},
	{at: at2(30, 'обстрел', 6), file: 'boom', vol: 0.25},
	{at: at2(30, 'обстрел', 14), file: 'boom', vol: 0.25},
	{at: at2(30, 'сбежал'), file: 'whoosh', vol: 0.25},
	{at: at2(33, 'пьёт'), file: 'pour', vol: 0.25, len: 60},
	{at: at2(35, 'разбогатели'), file: 'coin', vol: 0.35},
	{at: at2(37, 'сердце'), file: 'heart', vol: 0.3, len: 50},
	{at: at2(39, 'выше'), file: 'pop', vol: 0.25},
	{at: at2(40, 'пробуют'), file: 'rustle', vol: 0.25},
	{at: at2(42, 'восемьдесят'), file: 'abacus', vol: 0.3},
	{at: at2(44, 'стадион'), file: 'whoosh', vol: 0.25},
	{at: at2(46, 'Вселенной'), file: 'swell', vol: 0.25, len: 40},
	// Чоби выглядывает
	...PEEKS.map((p) => ({at: p.from, file: 'pop', vol: 0.3})),
	// финал
	{at: at(48, 'взорвал'), file: 'boom', vol: 0.3},
	{at: at(48, 'подпишись'), file: 'pop', vol: 0.35},
	{at: at(48, 'подпишись', 6), file: 'bell', vol: 0.3},
].filter((c) => c.vol !== 0);

const BEDS: Bed[] = [
	{from: s(28), to: end(29), file: 'sea', vol: 0.12},
	{from: s(30), to: s(31), file: 'tick', vol: 0.12},
	{from: s(38), to: end(39), file: 'drone', vol: 0.06},
];
const SFX_GAIN = HAS_VOICE ? 0.5 : 1;

export const SFXX1: React.FC<{r: Remap}> = ({r}) => (
	<>
		{CUES.map((c, i) => {
			const a = Math.max(0, Math.round(r.fwd(c.at)));
			const l = Math.max(6, Math.min(Math.round(r.fwd(c.at + (c.len ?? 200))) - a, r.total - a));
			const fadeLen = Math.min(18, Math.floor(l / 3));
			const vol = (c.vol ?? 1) * SFX_GAIN;
			return (
				<Sequence key={`c${i}`} from={a} durationInFrames={l} name={`sfx ${c.file}`}>
					<Audio src={staticFile(`sfx/${c.file}.wav`)} volume={(f) => (fadeLen >= 2 ? vol * interpolate(f, [l - fadeLen, l - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : vol)} />
				</Sequence>
			);
		})}
		{BEDS.map((b, i) => {
			const a = Math.round(r.fwd(b.from));
			const l = Math.max(10, Math.round(r.fwd(b.to)) - a);
			const fd = Math.min(b.fade ?? 14, Math.floor(l / 3));
			const vol = b.vol * SFX_GAIN;
			return (
				<Sequence key={`b${i}`} from={a} durationInFrames={l} name={`bed ${b.file}`}>
					<Audio src={staticFile(`sfx/${b.file}.wav`)} loop volume={(f) => vol * interpolate(f, [0, fd, l - fd, l - 1], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
				</Sequence>
			);
		})}
		{VOICE.filter((l) => l.hasAudio).map((l) => (
			<Sequence key={l.id} from={Math.round(r.fwd(l.at))} durationInFrames={Math.min(Math.ceil(l.duration * 30) + 20, r.total - Math.round(r.fwd(l.at)))} name={`voice ${l.id}`}>
				<Audio src={staticFile(l.src)} volume={1} />
			</Sequence>
		))}
	</>
);
