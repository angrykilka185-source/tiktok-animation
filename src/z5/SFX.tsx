// «Каково это — утонуть» — the sound: the voice (Чоби), quiet beds (the beach and the lake, the sea, the storm, the
// dull hum under the water, the evening pool) and the effects (splashes, bubbles, gasps, the heart under the water, the
// tug's groan, the divers…), timed on the words of the voice. All sounds are procedural (scripts/make-sfx.mjs): no music
// tracks, no samples.
import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import type {Remap} from '../edit';
import {CHOBI_VISITS, IRIS, STOP_WALK} from './chobiKit';
import {shotStart as s, SHOTS} from './timeline';
import {HAS_VOICE, VOICE, w} from './voice';

type Cue = {at: number; file: string; vol?: number; len?: number};
type Bed = {from: number; to: number; file: string; vol: number; fade?: number};
const len = (n: number) => SHOTS[n - 1].duration;
const end = (n: number) => s(n) + len(n);
const at = (n: number, word: string | number, add = 0) => s(n) + w(n, word, add);
// a few of the same cue, `every` frames apart
const rep = (from: number, count: number, every: number, file: string, vol: number, l?: number): Cue[] => Array.from({length: count}).map((_, k) => ({at: Math.round(from + k * every), file, vol, len: l}));
// the heart: one beat every `per` frames from `from` to `to`
const pulse = (from: number, to: number, per: number, vol: number): Cue[] => {
	const out: Cue[] = [];
	for (let t = from; t < to; t += per) out.push({at: Math.round(t), file: 'heart_one', vol});
	return out;
};
// pops of lines and chips on these words
const pops = (n: number, words: [string, number][], vol = 0.26): Cue[] => words.map(([wd, add]) => ({at: at(n, wd, add), file: 'pop', vol}));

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
// Чоби walks in (steps), a referee's whistle, «Стоп, Гога!» pops out; he walks back out at `to` (no steps if he stays)
const stop = (n: number, from: number, to: number): Cue[] => [
	{at: s(n) + from, file: 'steps', vol: 0.2, len: STOP_WALK + 4},
	{at: s(n) + from + STOP_WALK - 2, file: 'whistle', vol: 0.22},
	{at: s(n) + from + STOP_WALK + 2, file: 'pop', vol: 0.3},
	...(to < len(n) ? [{at: s(n) + to, file: 'steps', vol: 0.15, len: STOP_WALK + 4}] : []),
];
// the HUD crosses out one more of Гога's mistakes
const MISTAKE = (n: number) => ({at: at(n, 'ошибка'), file: 'stamp', vol: 0.4});

const CUES: Cue[] = [
	...VISITS,
	...[12, 15, 20, 26, 44, 48].map(MISTAKE),
	// 1. the lake: a can opened, gulps, the run along the pier, the dive
	{at: s(1) + 8, file: 'kids', vol: 0.1},
	{at: s(1) + 40, file: 'gulls', vol: 0.14},
	{at: at(1, 'выпивает', -4), file: 'soda', vol: 0.3, len: 40},
	{at: at(1, 'выпивает', 14), file: 'gulp', vol: 0.28},
	{at: at(1, 'выпивает', 30), file: 'gulp', vol: 0.24},
	{at: at(1, 'выпивает', 0), file: 'pop', vol: 0.22},
	...rep(at(1, 'разбегается', -4), 4, 7, 'steps', 0.22, 10),
	{at: at(1, 'прыгает', -6), file: 'whoosh', vol: 0.3},
	{at: at(1, 'прыгает', 16), file: 'splash', vol: 0.6},
	{at: at(1, 'прыгает', 24), file: 'bubbles', vol: 0.22},
	{at: at(1, 'незнакомом', -4), file: 'pop', vol: 0.26},
	// 2. «Стоп!» — the dive rewinds and freezes
	{at: s(2), file: 'rewind', vol: 0.28, len: 14},
	...stop(2, 2, len(2) + 20),
	...pops(2, [
		['намок', -2],
		['намок', 6],
		['две', -4],
	]),
	// 3–4. Чоби: the title, the numbers
	...pops(3, [
		['каково', -6],
		['утонуть', -4],
		['чувствует', -6],
		['секунда', -6],
		['почему', -6],
	]),
	...pops(4, [['цифры', -6]]),
	...rep(at(4, 'трёхсот', -8), 10, 3, 'tick', 0.16),
	...rep(at(4, 'тридцать', -6), 15, 3, 'pat', 0.1),
	{at: at(4, 'тридцать', -6), file: 'pop', vol: 0.24},
	// 5. a storm out at sea? no — summer, a few metres from the shore
	{at: at(5, 'посреди'), file: 'stamp', vol: 0.32},
	{at: at(5, 'летом', -4), file: 'kids', vol: 0.12},
	{at: at(5, 'летом', 20), file: 'gulls', vol: 0.12},
	...pops(5, [
		['летом', -2],
		['нескольких', 0],
	]),
	// 6. nobody notices — not like in the films
	...rep(s(6) + 10, 3, 6, 'pop', 0.16),
	{at: at(6, 'кино', -6), file: 'snap', vol: 0.35},
	// 7. the film: splashing and waving — «НЕ ТАК!»
	{at: s(7), file: 'projector', vol: 0.14, len: w(7, 'жизни', -6)},
	...rep(s(7) + 6, 6, 20, 'splash', 0.14, 30),
	{at: at(7, 'кричит', -4), file: 'pop', vol: 0.24},
	{at: at(7, 'жизни', -6), file: 'stamp', vol: 0.45},
	// 8–9. the real thing: quiet water, only a breath when the mouth comes up
	{at: s(8), file: 'lake', vol: 0.22},
	{at: s(8) + 150, file: 'lake', vol: 0.2},
	{at: at(8, 'вдохнуть', -2), file: 'gasp', vol: 0.2},
	{at: at(8, 'вдохнуть', 40), file: 'gasp', vol: 0.16},
	...pops(8, [
		['кричать', -4],
		['вдохнуть', -4],
		['давят', -2],
	]),
	{at: s(9), file: 'lake', vol: 0.2},
	{at: s(9) + 30, file: 'gasp', vol: 0.14},
	...pops(9, [
		['голова', -2],
		['рот', -2],
		['тело', -2],
	]),
	{at: at(9, 'стороны', -6), file: 'kids', vol: 0.1},
	{at: at(9, 'стороны', 16), file: 'pop', vol: 0.22},
	// 10. Чоби: Frank Pia, 20–60 seconds
	{at: at(10, 'пиа', -8), file: 'pop', vol: 0.24},
	{at: at(10, 'видеозаписи', -6), file: 'recbeep', vol: 0.22},
	...rep(at(10, 'двадцать', -6), 6, 8, 'tick', 0.18),
	{at: at(10, 'тихо', -6), file: 'bubbles', vol: 0.18},
	// 11. «Ты в порядке?» — less than a minute
	{at: s(11), file: 'lake', vol: 0.18},
	{at: at(11, 'спроси', -2), file: 'pop', vol: 0.26},
	...rep(at(11, 'меньше', -4), 6, 10, 'tick', 0.18),
	// 12. back to Гога: beer
	...stop(12, 2, len(12) + 20),
	{at: s(12) + 8, file: 'gulp', vol: 0.18},
	// 13–14. Чоби: what alcohol does; 30–70 %
	...pops(13, [
		['замедляет', -6],
		['точно', -6],
		['сильнее', -6],
		['дальше', -6],
	]),
	...pops(14, [
		['тридцати', -6],
		['крови', -6],
	]),
	{at: at(14, 'выпил', -6), file: 'stamp', vol: 0.38},
	{at: at(14, 'выпил', 0), file: 'clank', vol: 0.14},
	// 15. the slow replay of the dive
	{at: s(15), file: 'slowdown', vol: 0.28},
	{at: s(15) + 10, file: 'whoosh', vol: 0.16},
	{at: at(15, 'прыжок', -4), file: 'pop', vol: 0.24},
	// 16. what is under the water; the blow to the head
	{at: s(16), file: 'lake', vol: 0.16},
	...pops(16, [
		['камни', -2],
		['коряги', -2],
		['затопленные', -2],
		['мель', -2],
	]),
	{at: at(16, 'удар', -8), file: 'whoosh', vol: 0.22},
	{at: at(16, 'удар', 2), file: 'thud', vol: 0.55},
	{at: at(16, 'удар', 4), file: 'bubbles', vol: 0.25},
	// 17. Чоби: conscious, but nothing moves
	...pops(17, [
		['сознании', -6],
		['рукой', -6],
		['ногой', -6],
		['берега', -6],
	]),
	// 18. lucky — deep here; then walk in feet first
	{at: s(18), file: 'splash', vol: 0.25},
	{at: at(18, 'повезло', -2), file: 'laugh', vol: 0.18, len: 60},
	{at: at(18, 'повезло', -4), file: 'pop', vol: 0.24},
	...rep(at(18, 'ногами', -10), 5, 9, 'steps', 0.15, 10),
	{at: at(18, 'ногами', 30), file: 'lake', vol: 0.16},
	...pops(18, [
		['правило', -2],
		['ногами', -4],
		['проверил', -6],
	]),
	// 19. the sea: swimming, the shore does not come nearer, carried out
	{at: s(19) + 20, file: 'gulls', vol: 0.12},
	...rep(s(19) + 10, 6, 28, 'splash', 0.08, 24),
	{at: at(19, 'уносит', -6), file: 'swell', vol: 0.3},
	{at: at(19, 'уносит', -2), file: 'whoosh', vol: 0.18},
	{at: at(19, 'гребёт', -4), file: 'pant', vol: 0.22},
	...pops(19, [
		['море', -4],
		['приближается', -6],
	]),
	// 20. «Стоп, Гога!» — the rip
	...stop(20, 0, len(20) - 15),
	// 21–24. the rip from above; how fast, how narrow, how to spot it
	{at: at(21, 'уходит', -4), file: 'swell', vol: 0.28},
	{at: at(21, 'уносит', -4), file: 'whoosh', vol: 0.2},
	...pops(21, [
		['тягун', 0],
		['волны', -4],
		['уходит', -4],
	]),
	{at: at(22, 'скоростью', -4), file: 'whoosh', vol: 0.26},
	{at: at(22, 'быстрее', -6), file: 'whistle', vol: 0.2},
	{at: at(22, 'быстрее', -2), file: 'whoosh', vol: 0.22},
	{at: at(22, 'против', -6), file: 'pant', vol: 0.26},
	{at: at(22, 'против', -2), file: 'decline', vol: 0.24},
	...pops(22, [
		['скоростью', -4],
		['против', -6],
	]),
	...pops(23, [
		['узкий', -4],
		['вдоль', -2],
		['поворачивай', -2],
	]),
	{at: at(23, 'вдоль', -6), file: 'whoosh', vol: 0.14},
	...pops(24, [
		['берега', -6],
		['спокойный', -4],
		['разбиваются', -6],
		['пена', -4],
	]),
	// 25–26. Гога slaps the water, gulps air and water; panic
	...rep(s(25), 15, 14, 'splash', 0.12, 20),
	{at: at(25, 'хватает', -4), file: 'gasp', vol: 0.3},
	{at: at(25, 'глотает', -4), file: 'gulp', vol: 0.32},
	{at: at(25, 'бьёт', 10), file: 'pant', vol: 0.2},
	...pops(25, [
		['бьёт', -4],
		['хватает', -4],
		['глотает', -4],
	]),
	...stop(26, 0, len(26) + 20),
	// 27. Чоби: panic eats strength and air; the lungs are a float
	{at: at(27, 'съедает', -6), file: 'decline', vol: 0.28},
	{at: at(27, 'тело', -6), file: 'shimmer', vol: 0.22},
	{at: at(27, 'лёгких', -6), file: 'pop', vol: 0.24},
	// 28–29. lie on your back like a starfish; the breathing calms down
	...pops(28, [
		['спину', -4],
		['уши', -4],
		['небо', -4],
		['звезда', -6],
		['чуть', -6],
	]),
	...rep(s(28) + 20, 4, 70, 'breath', 0.16, 60),
	...rep(at(29, 'дыхание', -4), 3, 80, 'breath', 0.14, 60),
	...rep(s(29) + 4, 8, 30, 'tick', 0.12),
	...pops(29, [
		['дыхание', -4],
		['зови', -4],
		['плыви', -4],
	]),
	// 30. Чоби: float to live
	...pops(30, [
		['британские', -6],
		['многие', -6],
	]),
	{at: at(30, 'держись', -8), file: 'shimmer', vol: 0.24},
	// 31. cold water: the gasp
	{at: at(31, 'холодной', 4), file: 'splash', vol: 0.5},
	{at: at(31, 'хватает', -4), file: 'gasp', vol: 0.45},
	{at: at(31, 'хватает', 18), file: 'gasp', vol: 0.32},
	...pops(31, [
		['холодной', -6],
		['нельзя', -4],
		['лечь', -6],
	]),
	// 32. what if he had not lain back? — under we go
	...rep(s(32), 6, 14, 'splash', 0.12, 20),
	{at: s(32) + 20, file: 'gasp', vol: 0.2},
	{at: at(32, 'лёг', -6), file: 'pop', vol: 0.24},
	{at: at(32, 'каково', -18), file: 'whoosh', vol: 0.3},
	{at: at(32, 'каково', -10), file: 'blub', vol: 0.36},
	{at: at(32, 'секунда', -4), file: 'pop', vol: 0.24},
	// 33. the water closes over the head: the beach goes quiet, the hum, the heart
	{at: s(33), file: 'kids', vol: 0.14, len: w(33, 'тихо', 4)},
	{at: s(33) + 14, file: 'gulls', vol: 0.1, len: w(33, 'тихо', -6)},
	{at: at(33, 'смыкается', -4), file: 'splash', vol: 0.32},
	{at: at(33, 'смыкается', 2), file: 'blub', vol: 0.3},
	{at: at(33, 'гул', -4), file: 'drone', vol: 0.18, len: 150},
	...pulse(at(33, 'сердца', -6), end(33), 24, 0.42),
	// 34. holding the breath, fighting up
	{at: s(34) + 10, file: 'bubbles', vol: 0.14},
	{at: at(34, 'рвёшься', -4), file: 'swell', vol: 0.16},
	...pulse(s(34), end(34), 20, 0.42),
	{at: at(34, 'никак', -4), file: 'pop', vol: 0.2},
	// 35. twenty seconds: the burning, the lump, «дыши!»
	...pulse(s(35), at(35, 'жечь', -4), 20, 0.44),
	...pulse(at(35, 'жечь', -4), end(35), 14, 0.46),
	{at: at(35, 'жечь', -4), file: 'sizzle', vol: 0.1, len: 80},
	{at: at(35, 'ком', -2), file: 'gulp', vol: 0.24},
	{at: at(35, 'дыши', -4), file: 'heart_big', vol: 0.4},
	{at: at(35, 'дыши', -4), file: 'boom', vol: 0.22},
	...pops(35, [
		['двадцать', -4],
		['углекислый', -4],
	]),
	// 36. the diaphragm jerks like hiccups
	...pulse(s(36), end(36), 14, 0.44),
	...rep(at(36, 'дёргаться', -4), 7, 18, 'huff', 0.22, 18),
	{at: at(36, 'диафрагма', -4), file: 'pop', vol: 0.22},
	// 37. the breaking point: the body breathes in
	...pulse(s(37), end(37), 13, 0.46),
	{at: at(37, 'точкой', -20), file: 'swell', vol: 0.24},
	{at: at(37, 'вдох', -4), file: 'blub', vol: 0.55},
	{at: at(37, 'вдох', -4), file: 'boom', vol: 0.26},
	// 38. the water in the throat; the spasm; the cough
	...pulse(s(38), end(38), 12, 0.46),
	{at: at(38, 'врывается', -6), file: 'pour', vol: 0.32},
	{at: at(38, 'врывается', -2), file: 'gulp', vol: 0.3},
	{at: at(38, 'описывают', -4), file: 'pop', vol: 0.22},
	{at: at(38, 'жгут', -4), file: 'fire', vol: 0.12, len: 70},
	{at: at(38, 'спазмом', -6), file: 'gulp', vol: 0.22},
	...rep(at(38, 'кашлять', -4), 3, 14, 'cough', 0.2, 14),
	{at: at(38, 'кашлять', -2), file: 'bubbles', vol: 0.2},
	// 39. panic — then the calm
	...pulse(s(39), at(39, 'боль', -6), 11, 0.48),
	...pulse(at(39, 'боль', -6), end(39), 28, 0.34),
	{at: s(39) + 10, file: 'blub', vol: 0.3},
	{at: s(39) + 70, file: 'bubbles', vol: 0.26},
	{at: at(39, 'боль', -6), file: 'slowdown', vol: 0.2},
	{at: at(39, 'уходит', -4), file: 'shimmer', vol: 0.26},
	// 40. the brain short of oxygen; the edges go dark
	...pulse(s(40), end(40) - 20, 34, 0.26),
	{at: at(40, 'темнеет', -4), file: 'drone', vol: 0.18, len: 160},
	{at: at(40, 'минуты', -8), file: 'tick', vol: 0.2},
	// 41–42. Чоби: unconscious, the heart still beats; minutes and seconds
	{at: at(41, 'теряет', -6), file: 'pop', vol: 0.22},
	...rep(at(41, 'сердце', -6), 3, 100, 'ecg', 0.18),
	{at: at(41, 'четыре', -6), file: 'pop', vol: 0.24},
	{at: at(41, 'погибать', -6), file: 'decline', vol: 0.22},
	{at: at(42, 'минуты', -8), file: 'pop', vol: 0.24},
	{at: at(42, 'поверхности', -6), file: 'pop', vol: 0.24},
	...rep(at(42, 'секунды', -6), 4, 8, 'tick', 0.18),
	// 43. the friend is drowning; Гога jumps in
	{at: s(43) + 10, file: 'gulls', vol: 0.12},
	{at: at(43, 'тонет', -4), file: 'pop', vol: 0.24},
	...rep(at(43, 'бросается', -8), 3, 6, 'steps', 0.2, 8),
	{at: at(43, 'бросается', 6), file: 'whoosh', vol: 0.24},
	{at: at(43, 'бросается', 24), file: 'splash', vol: 0.55},
	// 44. grabbed and pulled under — two drown
	...rep(s(44) + 6, 4, 26, 'splash', 0.1, 20),
	{at: at(44, 'хватается', -6), file: 'splash', vol: 0.32},
	{at: at(44, 'хватается', -2), file: 'gasp', vol: 0.28},
	{at: at(44, 'тянет', -4), file: 'blub', vol: 0.4},
	{at: at(44, 'тянет', 20), file: 'bubbles', vol: 0.26},
	{at: at(44, 'двое', -6), file: 'stamp', vol: 0.42},
	...pops(44, [
		['хватается', -6],
		['спаситель', -4],
	]),
	// 45. help from the shore: shout, call 112, throw a ring
	{at: at(45, 'помогай', -4), file: 'pop', vol: 0.26},
	{at: at(45, 'кричи', -4), file: 'pop', vol: 0.24},
	{at: at(45, 'звони', -4), file: 'dtmf112', vol: 0.3},
	{at: at(45, 'брось', -4), file: 'whoosh', vol: 0.32},
	{at: at(45, 'брось', 22), file: 'splash', vol: 0.3},
	...pops(45, [
		['круг', -4],
		['мяч', -4],
		['доску', -4],
		['бутылку', -6],
	]),
	// 46. the branch, lying down; «брось, а не прыгай»
	{at: at(46, 'палку', -4), file: 'twig', vol: 0.3},
	{at: at(46, 'ляг', -2), file: 'thud', vol: 0.2},
	{at: at(46, 'ляг', -4), file: 'cloth', vol: 0.18},
	{at: at(46, 'утянуло', -4), file: 'pop', vol: 0.22},
	{at: at(46, 'брось', -4), file: 'stamp', vol: 0.42},
	// 47. the pool in the evening; the phone
	{at: s(47) + 6, file: 'laugh', vol: 0.12, len: 70},
	...rep(s(47) + 4, 5, 24, 'splash', 0.08, 20),
	{at: at(47, 'залипает', -8), file: 'message', vol: 0.3},
	{at: at(47, 'залипает', -4), file: 'pop', vol: 0.22},
	{at: at(47, 'минутку', -6), file: 'tick', vol: 0.18},
	// 48. quietly under; Чоби stops it; Гога jumps in; the bath
	...stop(48, 0, w(48, 'дети', -20)),
	{at: at(48, 'дети', 6), file: 'bubbles', vol: 0.08},
	...pops(48, [
		['тихо', -4],
		['быстро', -4],
		['всплесков', -6],
		['криков', -4],
		['рядом', -6],
		['маленькому', -6],
	]),
	{at: at(48, 'рядом', 28), file: 'whoosh', vol: 0.22},
	{at: at(48, 'рядом', 48), file: 'splash', vol: 0.5},
	{at: at(48, 'рядом', 78), file: 'cough', vol: 0.26},
	// 49. Чоби: one adult watching, without the phone; toys and a vest
	...pops(49, [
		['один', -6],
		['телефона', -8],
		['нарукавники', -6],
		['жилет', -6],
		['взгляд', -6],
	]),
	// 50. a true story: 26 May 2013; the map
	{at: s(50) + 4, file: 'stamp', vol: 0.36},
	{at: at(50, 'двадцать', -6), file: 'pat', vol: 0.3},
	{at: at(50, 'атлантический', -6), file: 'whoosh', vol: 0.24},
	{at: at(50, 'атлантический', 6), file: 'pop', vol: 0.26},
	// 51. the storm; the tug rolls over and sinks; the cook
	{at: s(51) + 4, file: 'steam_horn', vol: 0.2},
	{at: at(51, 'переворачивается', -8), file: 'groan', vol: 0.42},
	{at: at(51, 'переворачивается', 10), file: 'crash', vol: 0.28},
	{at: at(51, 'дну', -8), file: 'blub', vol: 0.4},
	{at: at(51, 'дну', 6), file: 'bubbles', vol: 0.36},
	{at: at(51, 'кок', -6), file: 'pop', vol: 0.26},
	{at: at(51, 'туалете', -4), file: 'pop', vol: 0.22},
	// 52. the water rushes in; the air pocket; down to the bottom
	{at: s(52) + 4, file: 'groan', vol: 0.26},
	{at: at(52, 'вода', -4), file: 'pour', vol: 0.36},
	{at: at(52, 'вода', 4), file: 'splash', vol: 0.26},
	{at: at(52, 'пузырь', -6), file: 'pop', vol: 0.22},
	{at: at(52, 'метра', -6), file: 'pop', vol: 0.2},
	{at: at(52, 'ложится', -6), file: 'whoosh', vol: 0.2},
	{at: at(52, 'ложится', 44), file: 'boom', vol: 0.36},
	{at: at(52, 'ложится', 46), file: 'thud', vol: 0.32},
	// 53. dark, cold; drips; his breath; the hours
	...rep(s(53) + 8, 8, 44, 'drip', 0.16),
	...rep(at(53, 'дышит', -4), 3, 32, 'breath', 0.18, 30),
	...rep(at(53, 'час', -4), 16, 5, 'tick', 0.14),
	{at: at(53, 'шестьдесят', 6), file: 'stamp', vol: 0.3},
	{at: at(53, 'темно', -4), file: 'pop', vol: 0.2},
	{at: at(53, 'холодно', -4), file: 'pop', vol: 0.2},
	// 54. the divers; the camera; the hand
	...rep(s(54) + 10, 3, 60, 'bubbles', 0.22),
	...rep(s(54) + 2, 3, 60, 'exhale', 0.12, 40),
	{at: at(54, 'записи', -6), file: 'recbeep', vol: 0.3},
	{at: at(54, 'рука', -6), file: 'heart_big', vol: 0.36},
	{at: at(54, 'рука', 0), file: 'pop', vol: 0.24},
	{at: at(54, 'хватает', 2), file: 'thud', vol: 0.3},
	{at: at(54, 'хватает', 4), file: 'gasp', vol: 0.24},
	// 55. one of twelve; the chamber
	{at: s(55) + 4, file: 'pop', vol: 0.22},
	{at: at(55, 'выжил', -4), file: 'shimmer', vol: 0.22},
	{at: at(55, 'выжил', 6), file: 'stamp', vol: 0.3},
	{at: at(55, 'барокамеру', -6), file: 'clank', vol: 0.26},
	{at: at(55, 'постепенно', -6), file: 'decline', vol: 0.18},
	// 56–62. Чоби: first aid; the rules
	{at: at(56, 'дышит', -6), file: 'pop', vol: 0.24},
	{at: at(56, 'что', -6), file: 'stamp', vol: 0.3},
	{at: at(57, 'звони', -6), file: 'dtmf112', vol: 0.26},
	...pops(57, [
		['положи', -6],
		['запрокинь', -6],
		['пять', -6],
	]),
	...rep(at(57, 'пять', -6), 5, 14, 'exhale', 0.14, 14),
	...rep(at(58, 'тридцать', -6), 13, 16.4, 'thud', 0.12, 10),
	...pops(58, [
		['два', -6],
		['снова', -6],
	]),
	{at: at(58, 'врачи', -6), file: 'siren', vol: 0.08, len: 70},
	{at: at(59, 'вылить', -6), file: 'stamp', vol: 0.34},
	...rep(at(59, 'потеряешь', -6), 4, 8, 'tick', 0.16),
	{at: at(60, 'пришёл', -10), file: 'cough', vol: 0.26},
	{at: at(60, 'врачу', -6), file: 'stamp', vol: 0.3},
	{at: at(60, 'часов', -6), file: 'pop', vol: 0.22},
	...rep(s(61), 3, 7, 'steps', 0.18, 10),
	{at: s(61) + 8, file: 'pop', vol: 0.26},
	...pops(62, [
		['пей', -6],
		['незнакомом', -6],
		['тягун', -6],
		['устал', -6],
		['тонет', -6],
		['смотри', -6],
	]),
	// 63–64. Гога lies down — on the sand; the sunset
	{at: s(63) + 10, file: 'gulls', vol: 0.12},
	{at: at(63, 'запомнил', -4), file: 'pop', vol: 0.26},
	{at: at(63, 'ложится', -6), file: 'whoosh', vol: 0.16},
	{at: at(63, 'ложится', -2), file: 'pop', vol: 0.24},
	...pops(64, [
		['злая', -6],
		['прощает', -6],
		['правила', -6],
	]),
	{at: at(64, 'лето', -6), file: 'shimmer', vol: 0.3},
	// 65–66. the question; «подпишись»
	{at: s(65) + 4, file: 'pop', vol: 0.26},
	{at: at(65, 'пиши', -6), file: 'pop', vol: 0.26},
	{at: s(66) + 6, file: 'pop', vol: 0.26},
	{at: at(66, 'подпишись', -6), file: 'switch', vol: 0.35},
	{at: at(66, 'тгк', -8), file: 'message', vol: 0.4},
	{at: at(66, 'ссылка', -4), file: 'pop', vol: 0.3},
];

const BEDS: Bed[] = [
	// the beach and the lake by day
	{from: s(1), to: s(2), file: 'beach', vol: 0.1, fade: 20},
	{from: at(5, 'летом', -4), to: s(7), file: 'beach', vol: 0.1, fade: 14},
	{from: at(9, 'стороны', -6), to: s(10), file: 'beach', vol: 0.08, fade: 14},
	{from: s(11), to: s(12), file: 'beach', vol: 0.09, fade: 14},
	{from: s(12), to: s(13), file: 'beach', vol: 0.06, fade: 14},
	{from: s(15), to: s(16), file: 'beach', vol: 0.06, fade: 14},
	{from: at(18, 'правило', -6), to: s(19), file: 'beach', vol: 0.09, fade: 14},
	{from: s(43), to: s(47), file: 'beach', vol: 0.09, fade: 20},
	{from: s(63), to: s(65), file: 'beach', vol: 0.1, fade: 20},
	// the sea
	{from: s(19), to: s(27), file: 'sea', vol: 0.12, fade: 20},
	{from: s(28), to: s(30), file: 'sea', vol: 0.07, fade: 20},
	{from: s(31), to: at(32, 'каково', -14), file: 'sea', vol: 0.1, fade: 14},
	// the storm out at sea (5) and the tug (51)
	{from: s(5), to: at(5, 'летом', -4), file: 'desert_wind', vol: 0.12, fade: 10},
	{from: s(5), to: at(5, 'летом', -4), file: 'rain', vol: 0.12, fade: 10},
	{from: s(51), to: s(52), file: 'desert_wind', vol: 0.16, fade: 14},
	{from: s(51), to: s(52), file: 'rain', vol: 0.14, fade: 14},
	{from: s(51), to: s(52), file: 'sea', vol: 0.14, fade: 14},
	// the cold wind
	{from: s(31), to: s(32), file: 'wind_cold', vol: 0.08, fade: 20},
	// under the water
	{from: at(32, 'каково', -14), to: s(41), file: 'underwater', vol: 0.24, fade: 14},
	{from: at(52, 'ложится', -6), to: s(53), file: 'underwater', vol: 0.16, fade: 14},
	{from: s(54), to: at(54, 'записи', -6), file: 'underwater', vol: 0.2, fade: 14},
	// tension: the story, the dark air pocket, the camera
	{from: s(50), to: s(51), file: 'drone', vol: 0.07, fade: 20},
	{from: s(53), to: s(54), file: 'drone', vol: 0.08, fade: 20},
	{from: at(54, 'записи', -6), to: s(55), file: 'drone', vol: 0.08, fade: 14},
	// the chamber hisses softly
	{from: at(55, 'барокамеру', -6), to: s(56), file: 'hiss', vol: 0.05, fade: 14},
	// evening: crickets by the pool and at the sunset
	{from: s(47), to: s(49), file: 'crickets', vol: 0.05, fade: 20},
	{from: s(64), to: s(65), file: 'crickets', vol: 0.05, fade: 20},
	{from: s(64), to: s(65), file: 'beach', vol: 0.06, fade: 20},
];

// the voice-over sits at about -18 LUFS: the effects follow it down
const SFX_GAIN = HAS_VOICE ? 0.5 : 1;

export const SFXZ5: React.FC<{r: Remap}> = ({r}) => (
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
			<Sequence key={l.id} from={l.at} durationInFrames={Math.min(Math.ceil(l.duration * 30) + 20, r.total - l.at)} name={`voice ${l.id}`}>
				<Audio src={staticFile(l.src)} volume={1} />
			</Sequence>
		))}
	</>
);
