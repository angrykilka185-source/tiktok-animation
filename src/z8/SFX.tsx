// «Каково это — умереть в пожаре» — the sound: the voice (Чоби), quiet beds (the winter night, the fire growing from a few
// flames to a burning room, the newsreel projector of 1903, the tap water) and the effects (the detector's chirp and its
// scream, sparks, the flashover, coughs, the heart monitor, the lift, the fire engine…), timed on the words of the voice.
// All sounds are procedural (scripts/make-sfx.mjs): no music tracks, no samples.
import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import type {Remap} from '../edit';
import {CHOBI_VISITS, IRIS, STOP_WALK} from './chobiKit';
import {shotStart as s, SHOTS} from './timeline';
import {HAS_VOICE, VOICE, w, wk} from './voice';

type Cue = {at: number; file: string; vol?: number; len?: number};
type Bed = {from: number; to: number; file: string; vol: number; fade?: number};
const len = (n: number) => SHOTS[n - 1].duration;
const end = (n: number) => s(n) + len(n);
const at = (n: number, word: string | number, add = 0) => s(n) + w(n, word, add);
// a few of the same cue, `every` frames apart
const rep = (from: number, count: number, every: number, file: string, vol: number, l?: number): Cue[] => Array.from({length: count}).map((_, k) => ({at: Math.round(from + k * every), file, vol, len: l}));
// pops of lines and chips on these words
const pops = (n: number, words: [string, number][], vol = 0.24): Cue[] => words.map(([wd, add]) => ({at: at(n, wd, add), file: 'pop', vol}));
// a snore every `every` frames from `from` to `to`
const snores = (from: number, to: number, vol: number, every = 112): Cue[] => {
	const out: Cue[] = [];
	for (let t = from; t < to - 60; t += every) out.push({at: Math.round(t), file: 'snore', vol, len: Math.min(104, to - t)});
	return out;
};

// Чоби's page opens with a circle and a soft whoosh (he springs up with a pop) and closes the same way
const VISITS: Cue[] = CHOBI_VISITS.flatMap((v) => {
	const first = v[0];
	const last = v[v.length - 1];
	const close = last === SHOTS.length ? end(last) - IRIS - 4 : end(last);
	return [
		{at: s(first), file: 'whoosh', vol: 0.3},
		{at: s(first) + 4, file: 'pop', vol: 0.25},
		{at: close, file: 'whoosh', vol: 0.22},
	];
});
// Чоби walks into a story shot (steps), a referee's whistle, «Стоп, Гога!» pops out
const stop = (n: number, from: number): Cue[] => [
	{at: s(n) + from, file: 'steps', vol: 0.2, len: STOP_WALK + 4},
	{at: s(n) + from + STOP_WALK - 2, file: 'whistle', vol: 0.22},
	{at: s(n) + from + STOP_WALK + 2, file: 'pop', vol: 0.3},
];
// the HUD crosses out one more of Гога's mistakes
const MISTAKE = (n: number, word = 'ошибка') => ({at: at(n, word), file: 'stamp', vol: 0.4});
// the fire clock jumps on to the next minute
const CLOCK = (n: number): Cue[] => [
	{at: s(n), file: 'whoosh', vol: 0.14},
	{at: s(n) + 2, file: 'tick', vol: 0.22, len: 26},
];

// 2: the detector chirps (twice before Гога gets up); 10: it chirps on, every 22 frames, while it «asks» for a battery
const CHIRP2 = w(2, 'пищит', -2);
const PEEP10 = w(10, 'пищал', -4);
const PEEPS10 = Math.max(1, Math.ceil((w(10, 'просил', -4) + 30 - PEEP10) / 22));
// 22: the beats on the monitor slow down and stop (the same beats as the picture's trace)
const STOP22 = w(22, 'останавливается', 6);
const BEATS22: number[] = [];
for (let b = -60, gap = 22; b < STOP22 - 10; b += gap, gap += 5) if (b >= 0) BEATS22.push(b);
// 30: with a battery it would have screamed — until «но батарейки нет»
const SCREAM30 = at(30, 'закричал', -4);
const NONE30 = s(30) + wk(30, 'батарейк', 1, -4);

const CUES: Cue[] = [
	...VISITS,
	MISTAKE(7),
	MISTAKE(10),
	MISTAKE(27, 'ошибк'),
	MISTAKE(33),
	MISTAKE(38),
	MISTAKE(40),
	// 1. a winter evening: a bauble on the tree, the garland lights up, everything into one strip
	{at: at(1, 'наряжает', 2), file: 'rustle', vol: 0.12},
	{at: at(1, 'наряжает', 24), file: 'glint', vol: 0.16},
	{at: at(1, 'гирлянда', -4), file: 'switch', vol: 0.22},
	{at: at(1, 'гирлянда', -2), file: 'twinkle', vol: 0.18},
	{at: at(1, 'обогреватель', -4), file: 'switch', vol: 0.2},
	...pops(1, [
		['обогреватель', 0],
		['шторы', -2],
		['телефон', 0],
	]),
	...rep(at(1, 'телефон', -44), 2, 26, 'steps', 0.12, 26),
	{at: at(1, 'телефон', -2), file: 'message', vol: 0.18},
	{at: at(1, 'всё', -4), file: 'flicker', vol: 0.12},
	{at: at(1, 'один', 2), file: 'stamp', vol: 0.34},
	// 2. the chirp; the detector comes down, the battery out; to bed with the garland on, the door wide open
	{at: s(2) + CHIRP2, file: 'det_chirp', vol: 0.22},
	...(CHIRP2 + 40 < w(2, 'гога', -6) ? [{at: s(2) + CHIRP2 + 40, file: 'det_chirp', vol: 0.22}] : []),
	{at: at(2, 'снимает', -2), file: 'scrape', vol: 0.08, len: 24},
	{at: at(2, 'снимает', 10), file: 'snap', vol: 0.2},
	{at: at(2, 'вынимает', 2), file: 'snap', vol: 0.24},
	{at: at(2, 'вынимает', 10), file: 'drip', vol: 0.12},
	{at: at(2, 'спать', -6), file: 'exhale', vol: 0.12},
	{at: at(2, 'ложится', -4), file: 'rustle', vol: 0.14},
	{at: at(2, 'ложится', 8), file: 'floorcreak', vol: 0.14},
	...pops(2, [
		['вынимает', 4],
		['гирлянду', -2],
		['дверь', -2],
	]),
	// 3. «Стоп, Гога!» — three mistakes already
	...stop(3, 2),
	{at: at(3, 'три', -4), file: 'stamp', vol: 0.3},
	{at: at(3, 'три', 4), file: 'stamp', vol: 0.26},
	{at: at(3, 'три', 12), file: 'stamp', vol: 0.26},
	// 4–6. Чоби: the title, the numbers, «2 из 3 — дым»
	...pops(4, [
		['каково', -6],
		['минута', -6],
		['почему', -6],
	]),
	{at: at(4, 'умереть', -6), file: 'fwoosh', vol: 0.14},
	{at: at(4, 'умереть', -4), file: 'pop', vol: 0.26},
	{at: at(4, 'поехали', -6), file: 'steps', vol: 0.14, len: 24},
	...pops(5, [
		['цифры', -6],
		['дома', -6],
		['ночью', -6],
	]),
	...rep(at(5, 'больше', -8), 10, 3, 'tick', 0.14, 6),
	{at: at(5, 'больше', 22), file: 'pop', vol: 0.26},
	{at: at(5, 'лесу', -2), file: 'stamp', vol: 0.24},
	{at: at(5, 'заводе', -2), file: 'stamp', vol: 0.24},
	...pops(6, [
		['главное', -6],
		['двух', -6],
	]),
	{at: at(6, 'дым', -8), file: 'whoosh', vol: 0.18},
	{at: at(6, 'дым', -4), file: 'pop', vol: 0.26},
	{at: at(6, 'огонь', -6), file: 'fwoosh', vol: 0.1},
	// 7. mistake one: the heater draws as much as a kettle — the kettle boils a minute, the heater all night
	{at: at(7, 'обогреватель', -6), file: 'switch', vol: 0.2},
	{at: at(7, 'тока', -6), file: 'flicker', vol: 0.12},
	{at: at(7, 'чайник', -4), file: 'kettle', vol: 0.12, len: 60},
	...pops(7, [
		['чайник', -2],
		['пару', -4],
	]),
	{at: at(7, 'всю', -4), file: 'tick', vol: 0.18, len: 40},
	// 8. the thin cable heats, melts — a spark; the curtain right there
	{at: at(8, 'греется', -10), file: 'sizzle', vol: 0.18},
	{at: at(8, 'плавится', -8), file: 'sizzle', vol: 0.24},
	{at: at(8, 'искра', -4), file: 'snap', vol: 0.3},
	{at: at(8, 'искра', -3), file: 'sparks', vol: 0.34},
	{at: at(8, 'штора', -4), file: 'pop', vol: 0.24},
	// 9. Чоби: the heater straight into the wall, a metre from the curtains; the garland off for the night
	...pops(9, [
		['обогреватель', -6],
		['метра', -6],
		['гирлянду', -6],
	]),
	{at: at(9, 'прямо', -4), file: 'whoosh', vol: 0.16},
	{at: at(9, 'прямо', 10), file: 'switch', vol: 0.26},
	{at: at(9, 'выключай', -4), file: 'switch', vol: 0.26},
	// 10. mistake two: the battery — the detector chirped for a new one
	{at: at(10, 'батарейка', -2), file: 'pop', vol: 0.24},
	...rep(s(10) + PEEP10, PEEPS10, 22, 'det_chirp', 0.18),
	{at: at(10, 'новую', -4), file: 'pop', vol: 0.24},
	// 11. a smell does not wake you in deep sleep — a loud beep does
	...pops(11, [
		['запахов', -4],
		['гари', -2],
	]),
	{at: at(11, 'разбудить', -2), file: 'stamp', vol: 0.26},
	{at: at(11, 'разбудит', 0), file: 'gasp', vol: 0.18},
	// 12. Чоби: twice the chance; it costs as much as a pizza
	{at: at(12, 'датчиком', -6), file: 'det_chirp', vol: 0.16},
	...pops(12, [
		['датчиком', -4],
		['шанс', -6],
		['вдвое', -6],
		['стоит', -6],
	]),
	{at: at(12, 'пицца', -6), file: 'coin', vol: 0.24},
	// 13. the night: the flat asleep
	{at: s(13) + 2, file: 'switch', vol: 0.16},
	...snores(s(13) + 24, end(13), 0.1),
	{at: at(13, 'минута', -6), file: 'tick', vol: 0.18, len: 40},
	// 14. zero minutes: the click, the spark, a flame the size of a palm — nobody sees it
	...CLOCK(14),
	{at: at(14, 'щёлкает', -2), file: 'snap', vol: 0.32},
	{at: at(14, 'искра', -2), file: 'sparks', vol: 0.34},
	{at: at(14, 'огонёк', -6), file: 'lighter', vol: 0.3},
	...pops(14, [
		['ладонь', -2],
		['потушить', -4],
	]),
	...snores(at(14, 'никто', -6), end(14), 0.09),
	// 15. thirty seconds: up the curtain; the hot smoke spreads under the ceiling
	...CLOCK(15),
	{at: at(15, 'вверх', -6), file: 'fwoosh', vol: 0.16},
	{at: at(15, 'поднимается', -6), file: 'whoosh', vol: 0.14},
	{at: at(15, 'растекается', -6), file: 'whoosh', vol: 0.12},
	...pops(15, [
		['одеялом', -4],
		['внизу', -4],
	]),
	// 16. one minute: down the corridor, into the open bedroom; Гога asleep
	...CLOCK(16),
	{at: at(16, 'коридору', -8), file: 'whoosh', vol: 0.12},
	{at: at(16, 'открытую', -4), file: 'pop', vol: 0.22},
	...snores(at(16, 'открытую', -6), end(16), 0.1),
	// 17. two minutes: carbon monoxide takes the oxygen's seats in the blood
	...CLOCK(17),
	{at: at(17, 'вдохом', -8), file: 'inhale', vol: 0.12},
	...pops(17, [
		['угарный', -4],
		['цвета', -4],
		['запаха', -4],
	]),
	{at: at(17, 'двести', -6), file: 'lock', vol: 0.3},
	{at: at(17, 'двести', -2), file: 'pop', vol: 0.24},
	{at: at(17, 'перестаёт', -4), file: 'decline', vol: 0.2},
	// 18. the foam and the synthetics: hydrogen cyanide — the cells cannot breathe
	...pops(18, [
		['поролон', -2],
		['синтетика', -2],
		['синильную', -2],
	]),
	{at: at(18, 'клеткам', -10), file: 'shimmer', vol: 0.18},
	{at: at(18, 'дышать', -4), file: 'decline', vol: 0.22},
	// 19. three minutes: a headache; the sleep only deeper; the brain runs out of oxygen
	...CLOCK(19),
	{at: at(19, 'болеть', -4), file: 'pop', vol: 0.2},
	{at: at(19, 'глубже', -6), file: 'snore', vol: 0.08, len: 100},
	{at: at(19, 'мозгу', -4), file: 'lowbat', vol: 0.26},
	// 20. 3:40 — 600° under the ceiling; the tree, the sofa, the carpet, the wardrobe — the flashover
	...CLOCK(20),
	{at: at(20, 'шестьсот', -4), file: 'pop', vol: 0.24},
	{at: at(20, 'жар', -6), file: 'sizzle', vol: 0.26},
	...['ёлка', 'диван', 'ковёр', 'шкаф'].flatMap((x): Cue[] => [
		{at: at(20, x, -4), file: 'fwoosh', vol: 0.14},
		{at: at(20, x, -2), file: 'pop', vol: 0.18},
	]),
	{at: at(20, 'вспышка', -4), file: 'fwoosh', vol: 0.5},
	{at: at(20, 'вспышка', -2), file: 'boom', vol: 0.5},
	{at: at(20, 'вспышка', 4), file: 'glass', vol: 0.22},
	{at: at(20, 'выживает', -6), file: 'stamp', vol: 0.34},
	// 21. five minutes: the smoke down to the bed; out cold; the breath rare and hoarse
	...CLOCK(21),
	{at: at(21, 'опускается', -6), file: 'whoosh', vol: 0.12},
	{at: at(21, 'сознания', -6), file: 'decline', vol: 0.18},
	...rep(at(21, 'дыхание', -6), at(21, 'дыхание', 150) < end(21) ? 2 : 1, 96, 'rasp', 0.2, 90),
	// 22. ten minutes: the heart monitor slows down — the flat line
	...CLOCK(22),
	...BEATS22.flatMap((b): Cue[] => [
		{at: s(22) + b, file: 'ecg', vol: 0.3},
		{at: s(22) + b, file: 'heart_one', vol: 0.22},
	]),
	{at: s(22) + STOP22, file: 'flat', vol: 0.24, len: Math.max(30, len(22) - STOP22 + 30)},
	// 23. it was not the fire
	{at: at(23, 'огонь', 0), file: 'stamp', vol: 0.3},
	...pops(23, [
		['дошёл', -4],
		['узнал', -4],
	]),
	// 24. Чоби: ten minutes from the spark to death — why so fast?
	{at: at(24, 'десять', -6), file: 'pop', vol: 0.24},
	{at: at(24, 'искры', -6), file: 'sparks', vol: 0.22},
	{at: at(24, 'смерти', -6), file: 'stamp', vol: 0.3},
	{at: at(24, 'почему', -6), file: 'pop', vol: 0.24},
	// 25–26. the lab: grandma's room and the modern one — 3:40 against half an hour
	{at: at(25, 'подожгли', -4), file: 'lighter', vol: 0.26},
	{at: at(25, 'подожгли', 8), file: 'lighter', vol: 0.2},
	...pops(25, [
		['дерево', -2],
		['хлопок', -2],
		['шерсть', -2],
		['поролон', -2],
		['синтетика', -2],
		['пластик', -2],
	]),
	{at: at(26, 'вспыхнула', -2), file: 'fwoosh', vol: 0.42},
	{at: at(26, 'вспыхнула', 0), file: 'boom', vol: 0.36},
	{at: at(26, 'бабушкина', -6), file: 'pop', vol: 0.22},
	...rep(at(26, 'полчаса', -2), 6, 4, 'tick', 0.14, 6),
	// 27–28. mistake three: the open door; behind the closed one — under 40°, behind the open one — hundreds
	{at: at(27, 'открытую', -4), file: 'creak', vol: 0.22},
	{at: at(28, 'закрытой', -6), file: 'slam', vol: 0.16},
	...pops(28, [
		['летом', -4],
		['сорока', -4],
		['десятки', -4],
	]),
	{at: at(28, 'открытой', -6), file: 'creak', vol: 0.18},
	{at: at(28, 'сотни', -6), file: 'sizzle', vol: 0.24},
	{at: at(28, 'сотни', -4), file: 'pop', vol: 0.24},
	// 29. Чоби: a door gives you minutes
	{at: at(29, 'дверь', -6), file: 'twinkle', vol: 0.24},
	{at: at(29, 'минуты', -6), file: 'tick', vol: 0.18, len: 30},
	...pops(29, [
		['спи', -6],
		['убегая', -6],
	]),
	// 30. rewind: with a battery it would have screamed at one minute — but there is none; at three minutes, a cough
	{at: at(30, 'отмотаем', -4), file: 'rewind', vol: 0.3, len: 30},
	{at: at(30, 'если', -2), file: 'pop', vol: 0.22},
	{at: NONE30, file: 'glitch', vol: 0.18},
	{at: at(30, 'третьей', -6), file: 'tick', vol: 0.18, len: 26},
	{at: at(30, 'закашлялся', -4), file: 'cough', vol: 0.34},
	{at: at(30, 'закашлялся', 26), file: 'cough', vol: 0.28},
	{at: at(30, 'проснулся', -2), file: 'gasp', vol: 0.26},
	// 31. what it is like: the eyes sting (an onion), the smoke, the head hums, the limbs like cotton wool
	{at: at(31, 'глаза', -4), file: 'sizzle', vol: 0.14},
	{at: at(31, 'лука', -6), file: 'pop', vol: 0.24},
	{at: at(31, 'комната', -8), file: 'whoosh', vol: 0.14},
	{at: at(31, 'комната', 10), file: 'cough', vol: 0.22},
	{at: at(31, 'голова', -8), file: 'shimmer', vol: 0.2},
	{at: at(31, 'мысли', -6), file: 'warp', vol: 0.12},
	{at: at(31, 'угарный', -8), file: 'stamp', vol: 0.28},
	{at: at(31, 'угарный', 20), file: 'cough', vol: 0.2},
	// 32. he jumps up to his full height — and falls, choking
	{at: at(32, 'вскакивает', -4), file: 'whoosh', vol: 0.24},
	{at: at(32, 'рост', -2), file: 'cough', vol: 0.3},
	{at: at(32, 'падает', -2), file: 'whoosh', vol: 0.18},
	{at: at(32, 'падает', 8), file: 'thud', vol: 0.5},
	{at: at(32, 'задыхаясь', -4), file: 'pant', vol: 0.22, len: 70},
	// 33. «Стоп, Гога!» — mistake four
	...stop(33, 2),
	// 34. 40° at the floor, over 300° at eye level: one breath burns the throat, it swells and can close
	...pops(34, [
		['пола', -4],
		['уровне', -4],
	]),
	{at: at(34, 'уровне', 0), file: 'sizzle', vol: 0.2},
	{at: at(34, 'вдох', -8), file: 'inhale', vol: 0.2, len: 40},
	{at: at(34, 'обжигает', -2), file: 'sizzle', vol: 0.24},
	{at: at(34, 'обжигает', 10), file: 'cough', vol: 0.3},
	{at: at(34, 'отекает', -4), file: 'pop', vol: 0.22},
	{at: at(34, 'закрыться', -4), file: 'gasp', vol: 0.2},
	// 35. down — crawl on all fours; the air near the floor is cleaner
	{at: at(35, 'вниз', -6), file: 'whoosh', vol: 0.22},
	{at: at(35, 'вниз', 2), file: 'thud', vol: 0.3},
	...rep(at(35, 'ползи', -4), 3, 20, 'floorcreak', 0.1),
	{at: at(35, 'чище', -6), file: 'inhale', vol: 0.14, len: 50},
	// 36. along the corridor under the heat; the flashover behind; the front door, the landing, fresh air — out!
	...rep(s(36) + 6, 3, 22, 'floorcreak', 0.09),
	{at: at(36, 'жар', -6), file: 'sizzle', vol: 0.18},
	{at: at(36, 'вспышка', -4), file: 'fwoosh', vol: 0.4},
	{at: at(36, 'вспышка', -2), file: 'boom', vol: 0.36},
	{at: at(36, 'входная', -6), file: 'handle', vol: 0.26},
	{at: at(36, 'входная', 4), file: 'creak', vol: 0.18},
	{at: at(36, 'свежий', -6), file: 'inhale', vol: 0.2, len: 60},
	{at: at(36, 'выбрался', -2), file: 'pop', vol: 0.3},
	{at: at(36, 'закрывает', 0), file: 'slam', vol: 0.34},
	{at: at(36, 'стучит', -6), file: 'steps', vol: 0.14, len: 24},
	{at: at(36, 'стучит', 14), file: 'knock', vol: 0.4},
	{at: at(36, 'пожар', -4), file: 'pop', vol: 0.28},
	// 37. the phone! it is left in the flat — he turns back to the door
	{at: at(37, 'вспоминает', -4), file: 'pop', vol: 0.22},
	{at: at(37, 'телефон', -4), file: 'vibrate', vol: 0.2, len: 60},
	{at: at(37, 'разворачивается', -4), file: 'whoosh', vol: 0.2},
	{at: at(37, 'разворачивается', 4), file: 'steps', vol: 0.16, len: 40},
	// 38. «Стоп!» — mistake five: never go back in
	...stop(38, 2),
	...pops(38, [
		['никогда', -4],
		['телефоном', -2],
		['документами', -2],
	]),
	...rep(at(38, 'многие', -6), 2, 30, 'steps', 0.12, 30),
	{at: at(38, 'вернулись', -2), file: 'stamp', vol: 0.3},
	{at: at(38, 'пожарным', -2), file: 'pop', vol: 0.26},
	// 39. the lift button
	{at: at(39, 'жмёт', 4), file: 'switch', vol: 0.3},
	{at: at(39, 'жмёт', 6), file: 'beep', vol: 0.12},
	// 40. mistake six: the lift jams between floors, the shaft draws the smoke like a chimney — only the stairs
	{at: at(40, 'лифт', -6), file: 'lift_doors', vol: 0.16},
	{at: at(40, 'застрять', 0), file: 'clank', vol: 0.3},
	{at: at(40, 'застрять', 2), file: 'thud', vol: 0.3},
	{at: at(40, 'шахта', -6), file: 'whoosh', vol: 0.16},
	{at: at(40, 'труба', -4), file: 'gust', vol: 0.16, len: 70},
	{at: at(40, 'только', -6), file: 'steps', vol: 0.16, len: 60},
	// 41. the neighbours call 101; the fire engine
	{at: at(41, 'сто', -25), file: 'dtmf101', vol: 0.24},
	{at: at(41, 'сто', 2), file: 'gudki', vol: 0.16, len: 70},
	{at: at(41, 'через', -6), file: 'firetruck', vol: 0.3, len: end(41) - at(41, 'через', -6) + 10},
	// 42. Чоби: why you must know where the exit is
	{at: at(42, 'история', -6), file: 'projector', vol: 0.14, len: 50},
	{at: at(42, 'выход', -6), file: 'switch', vol: 0.26},
	{at: at(42, 'выход', -4), file: 'flicker', vol: 0.14},
	// 43. Chicago, 30 December 1903: the winter holidays, the new theatre, the matinee — the mothers and children
	{at: at(43, 'тридцатое', -4), file: 'typing', vol: 0.14, len: 40},
	{at: s(43) + 10, file: 'tram_bell', vol: 0.1},
	...pops(43, [
		['зимние', -4],
		['театре', -4],
	]),
	{at: at(43, 'дневной', -4), file: 'applause', vol: 0.08, len: 70},
	{at: at(43, 'мамы', -6), file: 'kids', vol: 0.1, len: 90},
	// 44. «absolutely fireproof» — and the poster catches fire
	{at: at(44, 'абсолютно', -4), file: 'stamp', vol: 0.26},
	{at: at(44, 'огнестойким', 2), file: 'lighter', vol: 0.26},
	// 45. three o'clock: a lamp sets the curtain alight; the fire curtain comes down and jams
	{at: at(45, 'трёх', -4), file: 'tick', vol: 0.16, len: 26},
	{at: at(45, 'лампы', -4), file: 'flicker', vol: 0.2},
	{at: at(45, 'загорается', -4), file: 'sparks', vol: 0.24},
	{at: at(45, 'загорается', -2), file: 'fwoosh', vol: 0.36},
	{at: at(45, 'пожарный', -4), file: 'scrape', vol: 0.26},
	{at: at(45, 'застревает', 2), file: 'clank', vol: 0.34},
	{at: at(45, 'застревает', 2), file: 'thud', vol: 0.3},
	// 46. smoke fills the hall; people run to the exits; locked doors; doors opening inwards, pressed shut
	{at: at(46, 'заполняется', -6), file: 'whoosh', vol: 0.18},
	{at: at(46, 'бегут', -6), file: 'steps', vol: 0.16, len: 60},
	{at: at(46, 'заперта', -4), file: 'chain', vol: 0.32},
	{at: at(46, 'заперта', 16), file: 'chain', vol: 0.26},
	{at: at(46, 'внутрь', -4), file: 'creak', vol: 0.16},
	...rep(at(46, 'прижимает', -4), 3, 12, 'thud', 0.26),
	// 47. 602 died, most of them in the first fifteen minutes
	{at: s(47) + 2, file: 'boom', vol: 0.4},
	{at: at(47, 'большинство', 0), file: 'pop', vol: 0.2},
	...rep(at(47, 'пятнадцать', -4), 4, 6, 'tick', 0.16, 6),
	// 48. since then: outwards, a light push, the «ВЫХОД» sign; the door in any shopping centre
	{at: s(48) + 2, file: 'whoosh', vol: 0.2},
	{at: at(48, 'наружу', -2), file: 'pop', vol: 0.22},
	{at: at(48, 'толчка', -4), file: 'handle', vol: 0.3},
	{at: at(48, 'толчка', 2), file: 'whoosh', vol: 0.16},
	{at: at(48, 'таблички', -4), file: 'switch', vol: 0.26},
	{at: at(48, 'таблички', -2), file: 'flicker', vol: 0.14},
	{at: at(48, 'посмотри', -6), file: 'steps', vol: 0.14, len: 50},
	{at: at(48, 'урок', -4), file: 'pop', vol: 0.24},
	// 49. the corridor is on fire — no way out?
	{at: at(49, 'нельзя', -2), file: 'stamp', vol: 0.3},
	// 50. the back of the hand on the door, on the handle — hot: do not open
	{at: at(50, 'тыльной', -4), file: 'pat', vol: 0.18},
	{at: at(50, 'ручку', -2), file: 'pat', vol: 0.14},
	{at: at(50, 'горячая', -4), file: 'sizzle', vol: 0.26},
	{at: at(50, 'горячая', -2), file: 'whoosh', vol: 0.18},
	{at: at(50, 'открывай', -4), file: 'stamp', vol: 0.3},
	{at: at(50, 'огонь', -4), file: 'fwoosh', vol: 0.14},
	// 51. shut the door, the wet towels in the gaps; call 101 or 112, the address; signal from the window
	{at: at(51, 'дверь', -2), file: 'slam', vol: 0.24},
	{at: at(51, 'щели', -2), file: 'hiss', vol: 0.1, len: 40},
	{at: at(51, 'мокрыми', -2), file: 'cloth', vol: 0.3},
	{at: at(51, 'мокрыми', 6), file: 'drip', vol: 0.12},
	{at: at(51, 'одеждой', -2), file: 'cloth', vol: 0.24},
	{at: at(51, 'звони', -6), file: 'dtmf101', vol: 0.24},
	{at: at(51, 'двенадцать', -10), file: 'dtmf112', vol: 0.2},
	{at: at(51, 'назови', -4), file: 'pop', vol: 0.26},
	{at: at(51, 'подойди', -6), file: 'whoosh', vol: 0.18},
	...rep(at(51, 'фонариком', -6), 3, 8, 'switch', 0.14),
	...rep(at(51, 'светлой', -4), 3, 16, 'cloth', 0.16),
	{at: at(51, 'светлой', 30), file: 'firetruck', vol: 0.14, len: end(51) - at(51, 'светлой', 30) + 6},
	// 52. never hide under the bed or in the wardrobe — the firefighters do not find you at once
	...pops(52, [
		['кровать', -6],
		['шкаф', -6],
	]),
	{at: at(52, 'никогда', -4), file: 'stamp', vol: 0.3},
	{at: at(52, 'дети', -4), file: 'pop', vol: 0.22},
	{at: at(52, 'пожарные', -6), file: 'breath', vol: 0.16, len: 140},
	{at: at(52, 'находят', -4), file: 'pop', vol: 0.24},
	// 53. clothes on fire: do not run — stop, drop, cover your face, roll
	{at: at(53, 'загорелась', -6), file: 'fwoosh', vol: 0.3},
	{at: at(53, 'беги', -4), file: 'stamp', vol: 0.3},
	{at: at(53, 'бег', 2), file: 'whoosh', vol: 0.2},
	{at: at(53, 'пламя', -4), file: 'stamp', vol: 0.24},
	...pops(53, [
		['остановись', -4],
		['упади', -4],
		['закрой', -4],
	]),
	{at: at(53, 'упади', 2), file: 'thud', vol: 0.2},
	{at: at(53, 'катайся', -4), file: 'rustle', vol: 0.18},
	{at: at(53, 'погаснет', -4), file: 'hiss', vol: 0.14, len: 30},
	{at: at(53, 'погаснет', 4), file: 'pop', vol: 0.28},
	// 54. a burn: cool running water for twenty minutes; no ice, no oil, no sour cream
	{at: at(54, 'обжёгся', -4), file: 'sizzle', vol: 0.18},
	{at: at(54, 'обжёгся', 0), file: 'pop', vol: 0.24},
	{at: at(54, 'двадцать', -6), file: 'tick', vol: 0.14, len: 50},
	{at: at(54, 'никакого', -4), file: 'pop', vol: 0.26},
	{at: at(54, 'никакого', 0), file: 'pop', vol: 0.2},
	{at: at(54, 'никакого', 4), file: 'pop', vol: 0.2},
	{at: at(54, 'льда', -2), file: 'stamp', vol: 0.26},
	{at: at(54, 'масла', -2), file: 'stamp', vol: 0.26},
	{at: at(54, 'сметаны', -2), file: 'stamp', vol: 0.26},
	// 55–57. Чоби: «повторим» — Гога walks in, the seven rules, a nod, off to the shop for a battery
	{at: s(55), file: 'steps', vol: 0.16, len: 24},
	{at: at(55, 'повторим', -4), file: 'pop', vol: 0.26},
	...pops(56, [
		['обогреватель', -6],
		['датчике', -6],
		['спи', -6],
		['дыму', -6],
		['перед', -6],
		['выбрался', -6],
		['только', -6],
	]),
	...rep(at(57, 'идёт', -6), 2, 45, 'steps', 0.14, 46),
	{at: at(57, 'магазин', -4), file: 'pop', vol: 0.24},
	{at: at(57, 'батарейкой', -6), file: 'coin', vol: 0.22},
	// 58. the minutes: the smoke steals them quietly while you sleep — let the detector's beep wake you, not the heat
	...pops(58, [
		['убивает', -6],
		['сначала', -4],
	]),
	...rep(at(58, 'дым', -2), 4, 14, 'tick', 0.12, 8),
	...snores(at(58, 'дым', -6), at(58, 'пусть', -6), 0.1),
	{at: at(58, 'пусть', -4), file: 'shimmer', vol: 0.2},
	{at: at(58, 'писк', 6), file: 'gasp', vol: 0.24},
	// 59–60. the question; «подпишись»
	{at: at(59, 'датчик', -6), file: 'det_chirp', vol: 0.16},
	{at: at(59, 'датчик', -4), file: 'pop', vol: 0.24},
	{at: at(59, 'пиши', -6), file: 'pop', vol: 0.26},
	{at: s(60) + 6, file: 'pop', vol: 0.26},
	{at: at(60, 'подпишись', -6), file: 'switch', vol: 0.35},
	{at: at(60, 'тгк', -8), file: 'message', vol: 0.4},
	{at: at(60, 'ссылка', -4), file: 'pop', vol: 0.3},
];

const BEDS: Bed[] = [
	// the winter outside the windows, the room at night
	{from: s(1), to: s(3), file: 'wind_cold', vol: 0.04, fade: 20},
	{from: s(13), to: s(17), file: 'wind_cold', vol: 0.05, fade: 20},
	{from: s(30), to: s(33), file: 'wind_cold', vol: 0.03, fade: 20},
	{from: s(41), to: s(42), file: 'wind_cold', vol: 0.06, fade: 14},
	{from: at(51, 'подойди', -6), to: s(52), file: 'wind_cold', vol: 0.06, fade: 14},
	// the night: a low tension under the whole fire
	{from: s(13), to: s(24), file: 'drone', vol: 0.05, fade: 30},
	{from: s(30), to: s(37), file: 'drone', vol: 0.05, fade: 30},
	{from: s(49), to: s(52), file: 'drone', vol: 0.04, fade: 20},
	{from: s(58), to: at(58, 'пусть', -4), file: 'drone', vol: 0.05, fade: 20},
	// the fire: a few flames — the curtain — the room
	{from: at(14, 'огонёк', -6), to: s(15), file: 'fire_small', vol: 0.08, fade: 10},
	{from: s(15), to: s(16), file: 'fire_small', vol: 0.13, fade: 6},
	{from: s(16), to: s(17), file: 'fire_small', vol: 0.08, fade: 6},
	{from: s(17), to: s(20), file: 'fire_big', vol: 0.03, fade: 14},
	{from: s(20), to: at(20, 'вспышка', -2), file: 'fire_big', vol: 0.12, fade: 8},
	{from: at(20, 'вспышка', -2), to: s(21), file: 'fire_big', vol: 0.22, fade: 4},
	{from: s(21), to: s(22), file: 'fire_big', vol: 0.06, fade: 10},
	{from: s(22), to: s(24), file: 'fire_big', vol: 0.025, fade: 20},
	{from: at(25, 'подожгли', -4), to: s(26), file: 'fire_small', vol: 0.08, fade: 10},
	{from: s(26), to: at(26, 'вспыхнула', -2), file: 'fire_small', vol: 0.1, fade: 6},
	{from: at(26, 'вспыхнула', -2), to: s(27), file: 'fire_big', vol: 0.14, fade: 6},
	{from: s(30), to: s(33), file: 'fire_big', vol: 0.05, fade: 14},
	{from: s(33), to: s(36), file: 'fire_big', vol: 0.07, fade: 10},
	{from: s(36), to: at(36, 'вспышка', -2), file: 'fire_big', vol: 0.09, fade: 8},
	{from: at(36, 'вспышка', -2), to: at(36, 'лестничная', -4), file: 'fire_big', vol: 0.18, fade: 6},
	{from: at(36, 'лестничная', -4), to: s(39), file: 'fire_big', vol: 0.025, fade: 14},
	{from: at(44, 'огнестойким', 2), to: s(45), file: 'fire_small', vol: 0.08, fade: 10},
	{from: at(45, 'загорается', -2), to: s(46), file: 'fire_big', vol: 0.12, fade: 10},
	{from: s(46), to: s(47), file: 'fire_big', vol: 0.07, fade: 10},
	{from: s(49), to: s(50), file: 'fire_big', vol: 0.1, fade: 10},
	{from: s(50), to: s(51), file: 'fire_big', vol: 0.05, fade: 10},
	{from: s(51), to: at(51, 'звони', -6), file: 'fire_big', vol: 0.04, fade: 10},
	{from: at(51, 'подойди', -6), to: s(52), file: 'fire_small', vol: 0.06, fade: 10},
	{from: at(52, 'пожарные', -6), to: s(53), file: 'fire_small', vol: 0.05, fade: 10},
	{from: at(53, 'загорелась', -6), to: at(53, 'погаснет', -2), file: 'fire_small', vol: 0.12, fade: 8},
	{from: s(58), to: at(58, 'пусть', -4), file: 'fire_small', vol: 0.06, fade: 20},
	// the detector screams
	{from: at(11, 'писк', -4), to: s(12), file: 'det_alarm', vol: 0.1, fade: 4},
	{from: SCREAM30, to: NONE30, file: 'det_alarm', vol: 0.1, fade: 3},
	{from: at(58, 'писк', -4), to: s(59), file: 'det_alarm', vol: 0.11, fade: 4},
	// 1903: the newsreel projector; the street, the hall, the panic
	{from: s(43), to: s(48), file: 'projector', vol: 0.1, fade: 14},
	{from: s(43), to: at(43, 'зимние', -6), file: 'hooves', vol: 0.06, fade: 10},
	{from: at(43, 'театре', -6), to: s(44), file: 'crowd', vol: 0.06, fade: 14},
	{from: at(46, 'бегут', -6), to: s(47), file: 'cries', vol: 0.1, fade: 14},
	{from: at(46, 'бегут', -6), to: s(47), file: 'crowd', vol: 0.08, fade: 14},
	// a shopping centre
	{from: at(48, 'посмотри', -6), to: s(49), file: 'crowd', vol: 0.05, fade: 14},
	// the tap
	{from: s(54), to: at(54, 'никакого', -2), file: 'water', vol: 0.12, fade: 8},
];

// the voice-over sits at about -18 LUFS: the effects follow it down
const SFX_GAIN = HAS_VOICE ? 0.5 : 1;

export const SFXZ8: React.FC<{r: Remap}> = ({r}) => (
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
		{VOICE.filter((l) => l.hasAudio).map((l) => {
			const a = Math.round(r.fwd(l.at));
			return (
				<Sequence key={l.id} from={a} durationInFrames={Math.max(1, Math.min(Math.ceil(l.duration * 30) + 20, r.total - a))} name={`voice ${l.id}`}>
					<Audio src={staticFile(l.src)} volume={1} />
				</Sequence>
			);
		})}
	</>
);
