// «5 человек, которые пережили невозможное» — the sound: the voice (Чоби), quiet beds (the cabin of a plane, the gale,
// the rain, the rainforest and its stream, the sea, the helicopters, the cold wind in the mountains, the desert wind,
// the birch forest) and the effects (the hit in the air, thunder, chalk on the board, the rope snapping, the boulder,
// the stopwatch…), timed on the words of the voice. All sounds are procedural (scripts/make-sfx.mjs): no music, no samples.
import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import type {Remap} from '../edit';
import {CHOBI_VISITS, IRIS} from './chobiKit';
import {shotStart as s, SHOTS} from './timeline';
import {HAS_VOICE, VOICE, w} from './voice';

type Cue = {at: number; file: string; vol?: number; len?: number};
type Bed = {from: number; to: number; file: string; vol: number; fade?: number};
const len = (n: number) => SHOTS[n - 1].duration;
const end = (n: number) => s(n) + len(n);
const at = (n: number, word: string | number, add = 0) => s(n) + w(n, word, add);
const rep = (from: number, count: number, every: number, file: string, vol: number, l?: number): Cue[] => Array.from({length: count}).map((_, k) => ({at: Math.round(from + k * every), file, vol, len: l}));
const pops = (n: number, words: [string, number][], vol = 0.24): Cue[] => words.map(([wd, add]) => ({at: at(n, wd, add), file: 'pop', vol}));
const chalk = (n: number, words: [string, number][], vol = 0.22): Cue[] => words.map(([wd, add]) => ({at: at(n, wd, add), file: 'chalk', vol, len: 30}));
const pulse = (from: number, to: number, per: number, vol: number): Cue[] => {
	const out: Cue[] = [];
	for (let t = from; t < to; t += per) out.push({at: Math.round(t), file: 'heart_one', vol});
	return out;
};
// a story's opening card: the map flies (whoosh), the pin drops (stamp), the date (pop), the card wipes away
const card = (n: number, pin: string, date: string, out: number): Cue[] => [
	{at: s(n) + 2, file: 'whoosh', vol: 0.26},
	{at: at(n, pin, 4), file: 'stamp', vol: 0.32},
	{at: at(n, date), file: 'pop', vol: 0.24},
	{at: out, file: 'whoosh', vol: 0.24},
];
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
const rule = (n: number) => ({at: at(n, 'правило', -4), file: 'stamp', vol: 0.34});

const CUES: Cue[] = [
	...VISITS,
	...[15, 25, 35, 43, 53].map(rule),
	// 1. the An-24; the bomber dives in; the hit; it comes apart
	{at: at(1, 'пять', -2), file: 'pop', vol: 0.24},
	{at: at(1, 'пассажирский'), file: 'pop', vol: 0.2},
	{at: at(1, 'врезается', -6), file: 'whoosh', vol: 0.34, len: 40},
	{at: at(1, 'бомбардировщик', 12), file: 'boom', vol: 0.7},
	{at: at(1, 'бомбардировщик', 14), file: 'crash', vol: 0.6},
	{at: at(1, 'разваливается'), file: 'clank', vol: 0.3},
	// 2. the fall: the stopwatch, «выживает»
	{at: at(2, 'восемь', -4), file: 'tick', vol: 0.22, len: 50},
	{at: at(2, 'выживает'), file: 'heart_big', vol: 0.5},
	{at: at(2, 'выживает'), file: 'shimmer', vol: 0.3},
	// 3–4. the class
	...chalk(3, [
		['как', 0],
		['расскажу', 0],
		['я', 0],
		['это', 0],
		['круче', 0],
		['любого', -4],
	]),
	{at: at(3, 'только', -4), file: 'pop', vol: 0.28},
	...chalk(4, [
		['пять', 0],
		['которые', 6],
		['невозможное', -4],
		['каждой', -4],
	]),
	...pops(4, [
		['вещь', -4],
		['запомни', -4],
	]),
	{at: at(4, 'поехали', -4), file: 'whoosh', vol: 0.3},
	// 5. Story 1: the map; the cabin; the memory of dad and Christmas
	...card(5, 'перу', 'канун', at(5, 'семнадцатилетняя', -4)),
	...pops(5, [
		['джулиана', 0],
		['мамой', 0],
	]),
	{at: at(5, 'папе', -2), file: 'shimmer', vol: 0.26},
	// 6. the storm; the lightning; it breaks up
	{at: s(6) + 30, file: 'thunder', vol: 0.4},
	{at: at(6, 'грозу', 4), file: 'thunder', vol: 0.45},
	{at: at(6, 'бьёт', 0), file: 'sparks', vol: 0.5},
	{at: at(6, 'бьёт', 2), file: 'thunder', vol: 0.75},
	{at: at(6, 'больше'), file: 'pop', vol: 0.22},
	{at: at(6, 'разваливается', 4), file: 'crash', vol: 0.6},
	{at: at(6, 'разваливается', 8), file: 'boom', vol: 0.4},
	// 7. falling in the seat
	...pops(7, [
		['кресле', -4],
		['пристёгнута', 0],
		['джунгли', -4],
	]),
	// 8. she wakes up
	{at: at(8, 'приходит', 4), file: 'gasp', vol: 0.3},
	{at: at(8, 'сломана', 10), file: 'snap', vol: 0.45},
	{at: at(8, 'сломана'), file: 'pop', vol: 0.22},
	{at: at(8, 'руке'), file: 'pop', vol: 0.22},
	{at: at(8, 'девяноста'), file: 'pop', vol: 0.26},
	{at: at(8, 'только', -4), file: 'shimmer', vol: 0.3},
	// 9. the search from the air
	...pops(9, [
		['самые', 0],
		['не', 0],
	]),
	{at: at(9, 'человеке', -10), file: 'whoosh', vol: 0.2},
	// 10. the question
	...chalk(10, [
		['еды', 4],
		['как', -4],
		['сидеть', -4],
		['залезть', -4],
		['или', -4],
	]),
	// 11. father's advice; the water leads to people
	{at: at(11, 'вспоминает', -4), file: 'shimmer', vol: 0.28},
	{at: at(11, 'найди', -4), file: 'pop', vol: 0.26},
	{at: at(11, 'впадает', -16), file: 'whoosh', vol: 0.24},
	...pops(11, [
		['впадает', -8],
		['речку', 0],
		['реку', 0],
		['люди', -4],
	]),
	// 12. wading, swimming; the sweets; the larvae
	{at: at(12, 'плывёт', -4), file: 'splash', vol: 0.35},
	{at: at(12, 'конфеты', -4), file: 'pop', vol: 0.24},
	{at: at(12, 'кончаются', 20), file: 'pop', vol: 0.24},
	{at: at(12, 'рану', -6), file: 'pop', vol: 0.24},
	// 13. the hut; the gasoline
	...pops(13, [
		['мотор', -4],
		['бензина', -6],
	]),
	{at: at(13, 'вспоминает', -4), file: 'shimmer', vol: 0.26},
	{at: at(13, 'льёт', 6), file: 'pour', vol: 0.4},
	{at: at(13, 'вытаскивает'), file: 'pop', vol: 0.24},
	// 14. the loggers; the boat; 11 days
	{at: at(14, 'возвращаются', -10), file: 'engine', vol: 0.18, len: 90},
	{at: at(14, 'семь', 0), file: 'pop', vol: 0.24},
	{at: at(14, 'больницу', -4), file: 'pop', vol: 0.24},
	{at: at(14, 'одиннадцать', -2), file: 'stamp', vol: 0.4},
	// 15. rule 1
	...chalk(15, [
		['мама', 4],
		['выросла', 0],
		['нет', -4],
		['иди', -4],
		['вниз', -4],
		['вода', 16],
	]),
	// 16. Story 2: the Kurils; the barge; the names
	...card(16, 'курильские', 'январь', at(16, 'четверо', -4)),
	...pops(16, [
		['четверо', 6],
		['барже', -6],
		['асхат', -4],
		['филипп', -4],
		['анатолий', -4],
		['иван', -4],
		['двадцать', 0],
	]),
	// 17. the chain snaps; out to sea; no radio
	{at: at(17, 'якоря', -2), file: 'rope_snap', vol: 0.45},
	{at: at(17, 'якоря', 0), file: 'clank', vol: 0.4},
	{at: at(17, 'рации', -4), file: 'pop', vol: 0.26},
	{at: at(17, 'позвать', -4), file: 'pop', vol: 0.22},
	// 18. the water smashed; little food; the Pacific
	{at: at(18, 'разбило', -8), file: 'splash', vol: 0.5},
	{at: at(18, 'разбило', 0), file: 'crash', vol: 0.35},
	{at: at(18, 'еды', 4), file: 'pop', vol: 0.22},
	{at: at(18, 'тихий', -4), file: 'swell', vol: 0.35},
	// 19. the ration
	{at: at(19, 'что'), file: 'pop', vol: 0.22},
	{at: at(19, 'строгий', 6), file: 'scrape', vol: 0.3, len: 40},
	...pops(19, [
		['строгий', 0],
		['поровну', 0],
	]),
	// 20. water from the cooling system
	...rep(s(20) + 8, 8, 18, 'drip', 0.22),
	{at: at(20, 'ржавую', -4), file: 'pop', vol: 0.22},
	{at: at(20, 'делят', 4), file: 'gulp', vol: 0.3},
	{at: at(20, 'глотку', 0), file: 'gulp', vol: 0.26},
	// 21. leather: belts, the accordion, boots — boiled
	{at: at(21, 'двадцать'), file: 'pop', vol: 0.24},
	...pops(21, [
		['кончается', -4],
		['ремни', -4],
		['гармошки', -10],
		['кирзовые', -4],
	]),
	{at: at(21, 'кожа', -6), file: 'stamp', vol: 0.3},
	{at: at(21, 'режут', 0), file: 'scrape', vol: 0.3, len: 40},
	{at: at(21, 'варят', 0), file: 'sizzle', vol: 0.25},
	// 22. together; they don't give up
	...pulse(s(22), at(22, 'держатся'), 26, 0.22),
	{at: at(22, 'не', -4), file: 'stamp', vol: 0.36},
	// 23. day 49: the carrier on the horizon
	{at: at(23, 'седьмое', -4), file: 'pop', vol: 0.24},
	{at: at(23, 'горизонте', 4), file: 'steam_horn', vol: 0.3},
	{at: at(23, 'кирсардж', -10), file: 'pop', vol: 0.24},
	// 24. helicopters; all four — alive
	{at: at(24, 'забирают', 10), file: 'pop', vol: 0.22},
	{at: at(24, 'живых', -2), file: 'shimmer', vol: 0.4},
	// 25. rule 2
	...chalk(25, [
		['дома', 20],
		['если', -4],
		['дели', -4],
		['первого', -4],
		['последнего', -4],
		['держитесь', 12],
	]),
	// 26. Story 3: the Andes; the climbers; Siula Grande
	...card(26, 'анды', 'тысяча', at(26, 'британские', -4)),
	...rep(at(26, 'британские'), 6, 18, 'snowstep', 0.18, 16),
	...pops(26, [
		['джо', -4],
		['саймон', -4],
		['впервые', 6],
	]),
	{at: at(26, 'сиула', -6), file: 'swell', vol: 0.3},
	{at: at(26, 'больше', -4), file: 'pop', vol: 0.24},
	// 27. the fall; the broken leg
	...rep(s(27) + 4, 2, 14, 'snowstep', 0.18, 14),
	{at: at(27, 'срывается', -2), file: 'whoosh', vol: 0.3},
	{at: at(27, 'срывается', 14), file: 'thud', vol: 0.5},
	{at: at(27, 'ломает', 8), file: 'snap', vol: 0.5},
	{at: at(27, 'почти', 14), file: 'pop', vol: 0.22},
	// 28. lowering; over the edge; Simon pulled down
	{at: at(28, 'метр', -4), file: 'pop', vol: 0.22},
	{at: at(28, 'соскальзывает', -4), file: 'scrape', vol: 0.35, len: 40},
	{at: at(28, 'повисает', -4), file: 'creak', vol: 0.4},
	{at: at(28, 'тянет', -10), file: 'scrape', vol: 0.3, len: 40},
	// 29. the knife; the rope
	{at: at(29, 'страшный', -6), file: 'pop', vol: 0.22},
	{at: at(29, 'верёвку', 4), file: 'rope_snap', vol: 0.6},
	{at: at(29, 'иначе', -4), file: 'pop', vol: 0.24},
	// 30. into the crevasse; Simon leaves
	{at: s(30) + 2, file: 'whoosh', vol: 0.35},
	{at: at(30, 'застревает', 0), file: 'thud', vol: 0.5},
	{at: at(30, 'застревает', 2), file: 'ice_crack', vol: 0.3},
	...rep(at(30, 'уходит', -6), 5, 16, 'snowstep', 0.14, 14),
	// 31. deeper — and up to the sun
	{at: at(31, 'наверх', -4), file: 'pop', vol: 0.22},
	{at: at(31, 'спускается', 0), file: 'creak', vol: 0.3},
	{at: at(31, 'солнцу', -10), file: 'shimmer', vol: 0.4},
	// 32–34. crawling; the 20-minute game; the camp
	...pops(32, [
		['восьми', -6],
		['сломанной', -4],
		['почти', -4],
	]),
	{at: at(33, 'выбирает', -4), file: 'pop', vol: 0.24},
	{at: at(33, 'часы', -8), file: 'tick', vol: 0.24, len: 90},
	{at: at(33, 'успел', -6), file: 'shimmer', vol: 0.26},
	{at: at(33, 'не', -4), file: 'beep_final', vol: 0.3},
	{at: at(33, 'злится', 0), file: 'huff', vol: 0.3},
	{at: at(34, 'трёх', -6), file: 'pop', vol: 0.22},
	{at: at(34, 'добирается', 4), file: 'pop', vol: 0.22},
	{at: at(34, 'несколько', -4), file: 'switch', vol: 0.3},
	// 35. rule 3
	...chalk(35, [
		['написал', 6],
		['сказал', 0],
		['если', -4],
		['разбей', -4],
		['двадцать', -4],
	]),
	// 36. Story 4: Utah; alone in the canyon
	...card(36, 'штат', 'двадцать', at(36, 'арон', -4)),
	...rep(at(36, 'арон'), 8, 16, 'steps', 0.16, 12),
	...pops(36, [
		['одиночку', -4],
		['никому', -4],
	]),
	// 37. the boulder pins his arm
	{at: at(37, 'вдруг', -2), file: 'creak', vol: 0.35},
	{at: at(37, 'трёхсот', -6), file: 'pop', vol: 0.24},
	{at: at(37, 'срывается', 0), file: 'whoosh', vol: 0.3},
	{at: at(37, 'прижимает', -2), file: 'crash', vol: 0.55},
	{at: at(37, 'прижимает', 0), file: 'thud', vol: 0.6},
	// 38. it won't move; nobody to call; nobody knows
	{at: at(38, 'сдвинуть', 0), file: 'huff', vol: 0.3},
	{at: at(38, 'сдвинуть', 16), file: 'huff', vol: 0.26},
	{at: at(38, 'звать', -4), file: 'pop', vol: 0.26},
	{at: at(38, 'искать', -8), file: 'whoosh', vol: 0.3},
	{at: at(38, 'знает', -6), file: 'pop', vol: 0.24},
	// 39. hours and days; the water runs out
	{at: s(39) + 4, file: 'tick', vol: 0.2, len: 120},
	...rep(s(39) + 10, 5, 22, 'scrape', 0.12, 16),
	{at: at(39, 'четвёртый', -6), file: 'pop', vol: 0.24},
	{at: at(39, 'кончается', -4), file: 'drip', vol: 0.3},
	// 40. 127 hours; the decision (the heart; then silence)
	...pulse(s(40) + 10, at(40, 'освобождает', -8), 22, 0.28),
	{at: at(40, 'сто', -4), file: 'stamp', vol: 0.4},
	{at: at(40, 'ценой', -4), file: 'heart_one', vol: 0.4},
	// 41. one-handed down the rope; on to the car
	{at: s(41) + 4, file: 'creak', vol: 0.3},
	{at: at(41, 'двадцатиметровой', -10), file: 'pop', vol: 0.22},
	...rep(at(41, 'идёт', -6), 4, 14, 'steps', 0.18, 12),
	// 42. the Dutch family; a helicopter
	...rep(s(42) + 4, 6, 14, 'steps', 0.14, 12),
	...pops(42, [
		['нидерландов', -8],
		['дают', -2],
		['зовут', -2],
	]),
	{at: at(42, 'прилетает', 0), file: 'shimmer', vol: 0.26},
	// 43. rule 4
	...chalk(43, [
		['сняли', 10],
		['идёшь', -4],
		['скажи', -4],
		['когда', -4],
		['ничего', -4],
		['спасти', -4],
	]),
	// 44. back to the start (the tape rewinds); Story 5: the Amur region
	{at: s(44), file: 'rewind', vol: 0.32, len: 60},
	{at: s(44) + 60, file: 'whoosh', vol: 0.26},
	{at: at(44, 'амурская', 4), file: 'stamp', vol: 0.32},
	{at: at(44, 'двадцать'), file: 'pop', vol: 0.24},
	{at: end(44) - 2, file: 'whoosh', vol: 0.24},
	// 45. the couple; the tail of the An-24
	...pops(45, [
		['лариса', -4],
		['владимиром', -4],
		['свадебного', -6],
		['хвосте', 10],
	]),
	{at: at(45, 'свадебного', 0), file: 'shimmer', vol: 0.22},
	// 46. the hit; the cabin torn open
	{at: at(46, 'врезается', -16), file: 'whoosh', vol: 0.34, len: 40},
	{at: at(46, 'бомбардировщик', 6), file: 'boom', vol: 0.7},
	{at: at(46, 'бомбардировщик', 8), file: 'crash', vol: 0.6},
	{at: at(46, 'самолёт', -4), file: 'crash', vol: 0.45},
	// 47. the memory of the film
	{at: at(47, 'вспоминает', -6), file: 'shimmer', vol: 0.3},
	{at: at(47, 'вспоминает', 0), file: 'projector', vol: 0.18, len: 150},
	{at: at(47, 'чудеса', -8), file: 'pop', vol: 0.26},
	// 48. the class: «про Джулиану!»
	...chalk(48, [
		['знаешь', 0],
		['джулиану', -4],
		['вжалась', -4],
		['лариса', -4],
	]),
	// 49. eight minutes; into the birches
	{at: at(49, 'восьми', -6), file: 'tick', vol: 0.22, len: 80},
	{at: at(49, 'рощу', 2), file: 'crash', vol: 0.6},
	{at: at(49, 'рощу', 4), file: 'twig', vol: 0.5},
	{at: at(49, 'рощу', 10), file: 'snap', vol: 0.45},
	{at: at(49, 'рощу', 16), file: 'twig', vol: 0.4},
	{at: at(49, 'ветки', -4), file: 'pop', vol: 0.22},
	// 50. the spine; only she alive
	{at: at(50, 'приходит', 6), file: 'gasp', vol: 0.3},
	{at: at(50, 'сломан', 4), file: 'snap', vol: 0.45},
	{at: at(50, 'всех', -6), file: 'pop', vol: 0.24},
	{at: at(50, 'только', -4), file: 'shimmer', vol: 0.3},
	// 51. she stays; seen from above
	{at: at(51, 'уходит', -6), file: 'pop', vol: 0.22},
	{at: at(51, 'правильно', -4), file: 'pop', vol: 0.24},
	{at: at(51, 'видно', -16), file: 'whoosh', vol: 0.3},
	// 52. found on day three — alive
	...rep(at(52, 'находят', 24), 6, 14, 'steps', 0.14, 12),
	{at: at(52, 'спасатели', -6), file: 'pop', vol: 0.22},
	{at: at(52, 'живая', -2), file: 'shimmer', vol: 0.45},
	// 53–54. rule 5; the five stories
	...chalk(53, [
		['сняли', 10],
		['после', -4],
		['оставайся', -4],
		['найдут', -4],
		['если', -4],
		['иди', -6],
	]),
	...chalk(54, [
		['джунгли', -6],
		['океан', -6],
		['горы', -6],
		['каньон', -6],
		['небо', -6],
		['что', -4],
	]),
	// 55. the five side by side
	...rep(s(55) + 4, 5, 9, 'whoosh', 0.14),
	...rep(at(55, 'следующий', -6), 4, 10, 'steps', 0.18, 12),
	{at: at(55, 'сдавался', -8), file: 'stamp', vol: 0.4},
	// 56–59. knowledge; Гога forgot to blink; the comments; «подпишись»
	...chalk(56, [
		['знания', -6],
		['совет', -4],
		['строгий', -4],
		['двадцать', -4],
		['фильм', -4],
		['ничего', -4],
		['спасают', -4],
	]),
	{at: at(57, 'забыл', -2), file: 'pop', vol: 0.3},
	{at: s(57) + 2, file: 'whoosh', vol: 0.2},
	...chalk(58, [['какая', -4]]),
	{at: at(58, 'пиши', -4), file: 'pop', vol: 0.28},
	{at: at(59, 'подпишись', -4), file: 'pop', vol: 0.28},
	{at: at(59, 'подпишись', 20), file: 'switch', vol: 0.36},
	{at: at(59, 'ранний', -4), file: 'message', vol: 0.4},
	{at: at(59, 'ссылка', -4), file: 'pop', vol: 0.26},
];

const BEDS: Bed[] = [
	// the planes
	{from: s(1), to: s(3), file: 'cabin', vol: 0.12, fade: 14},
	{from: s(1), to: s(3), file: 'gale', vol: 0.08, fade: 14},
	{from: at(5, 'семнадцатилетняя', -4), to: s(6), file: 'cabin', vol: 0.14, fade: 14},
	{from: s(6), to: s(7), file: 'cabin', vol: 0.1, fade: 10},
	{from: s(6), to: s(8), file: 'rain', vol: 0.12, fade: 14},
	{from: s(6), to: s(8), file: 'gale', vol: 0.14, fade: 14},
	{from: s(45), to: at(45, 'хвосте', -10), file: 'cabin', vol: 0.14, fade: 14},
	{from: s(46), to: s(48), file: 'cabin', vol: 0.1, fade: 14},
	{from: at(46, 'самолёт', -4), to: s(48), file: 'gale', vol: 0.18, fade: 10},
	{from: s(49), to: at(49, 'рощу', 2), file: 'gale', vol: 0.16, fade: 10},
	// the rainforest
	{from: s(8), to: s(10), file: 'jungle', vol: 0.12, fade: 20},
	{from: s(11), to: s(15), file: 'jungle', vol: 0.12, fade: 20},
	{from: at(11, 'впадает', -16), to: s(15), file: 'stream', vol: 0.1, fade: 20},
	{from: s(9), to: s(10), file: 'heli', vol: 0.1, fade: 20},
	{from: at(14, 'семь', -8), to: at(14, 'одиннадцать', -6), file: 'engine', vol: 0.1, fade: 10},
	// the sea
	{from: at(16, 'четверо', -4), to: s(17), file: 'sea', vol: 0.1, fade: 20},
	{from: at(16, 'четверо', -4), to: s(17), file: 'wind_cold', vol: 0.08, fade: 20},
	{from: s(17), to: at(18, 'еды', -6), file: 'gale', vol: 0.18, fade: 14},
	{from: s(17), to: at(18, 'еды', -6), file: 'rain', vol: 0.14, fade: 14},
	{from: s(17), to: at(18, 'еды', -6), file: 'sea', vol: 0.16, fade: 14},
	{from: at(18, 'еды', -6), to: s(25), file: 'sea', vol: 0.06, fade: 20},
	{from: s(23), to: s(25), file: 'sea', vol: 0.1, fade: 20},
	{from: at(24, 'поднимаются', -6), to: s(25), file: 'heli', vol: 0.12, fade: 14},
	// the mountains
	{from: at(26, 'британские', -4), to: s(28), file: 'wind_cold', vol: 0.1, fade: 20},
	{from: s(28), to: s(30), file: 'gale', vol: 0.18, fade: 14},
	{from: s(28), to: s(30), file: 'wind_cold', vol: 0.12, fade: 14},
	{from: s(30), to: s(32), file: 'underwater', vol: 0.08, fade: 20},
	{from: s(32), to: s(35), file: 'wind_cold', vol: 0.08, fade: 20},
	// the canyon and the desert
	{from: at(36, 'арон', -4), to: s(41), file: 'desert_wind', vol: 0.08, fade: 20},
	{from: s(41), to: s(43), file: 'desert_wind', vol: 0.1, fade: 20},
	{from: at(42, 'прилетает', -16), to: s(43), file: 'heli', vol: 0.14, fade: 14},
	// the birch grove
	{from: at(49, 'рощу', 2), to: s(53), file: 'forest', vol: 0.1, fade: 20},
	{from: at(51, 'видно', -16), to: s(52), file: 'heli', vol: 0.06, fade: 14},
	{from: s(52), to: s(53), file: 'heli', vol: 0.12, fade: 14},
];

const SFX_GAIN = HAS_VOICE ? 0.5 : 1;

export const SFXZ6: React.FC<{r: Remap}> = ({r}) => (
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
