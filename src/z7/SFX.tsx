// «Люди, которым невероятно повезло» — the sound: the voice (Чоби), quiet beds under the reconstructions (the sea, the
// traffic, the wind in the mountains, the rain) and the effects timed on the words (the hits, the thunder, the train's
// horn, the splash of the whale, the stamps of the rules, the visits to the classroom). All sounds are procedural
// (scripts/make-sfx.mjs): no music, no samples.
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

// a video's opening card: the map flies in (whoosh), the pin drops (stamp), the date (pop)
const card = (n: number, place: string, date: string): Cue[] => [
	{at: s(n) + 2, file: 'whoosh', vol: 0.26},
	{at: Math.max(s(n) + 14, at(n, place, 4)), file: 'stamp', vol: 0.3},
	{at: at(n, date), file: 'pop', vol: 0.22},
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
const rule = (n: number, word = 'правило') => ({at: at(n, word, -2), file: 'stamp', vol: 0.34});

const CUES: Cue[] = [
	...VISITS,
	...[9, 14, 18, 23, 32, 38, 43, 48].map((n) => rule(n)),
	rule(28, 'повторяй'),
	// 1–2. the hook: the whale; the freeze, «это не кино», the REC, «в конце»
	{at: at(1, 'поднимается', -8), file: 'whoosh', vol: 0.3, len: 40},
	{at: at(1, 'поднимается'), file: 'splash', vol: 0.55},
	{at: at(1, 'кит'), file: 'heart_big', vol: 0.4},
	{at: at(1, 'пастью', 6), file: 'thud', vol: 0.45},
	{at: s(2), file: 'shutter', vol: 0.45},
	{at: at(2, 'не', -3), file: 'stamp', vol: 0.42},
	{at: at(2, 'случилось', -4), file: 'pop', vol: 0.24},
	{at: at(2, 'камеру', -4), file: 'recbeep', vol: 0.3},
	{at: at(2, 'что', -2), file: 'pop', vol: 0.24},
	{at: at(2, 'конце', -2), file: 'whoosh', vol: 0.28},
	// 3–4. the class: the title, the nine videos, the pencil, the links; the stopwatch, the ruler, «поехали»
	{at: at(3, 'девять', -2), file: 'pop', vol: 0.22},
	...rep(at(3, 'девять'), 9, 3, 'pop', 0.12, 12),
	{at: at(3, 'повезло', -2), file: 'stamp', vol: 0.32},
	{at: at(3, 'перерисовали'), file: 'scrape', vol: 0.16, len: 40},
	{at: at(3, 'ссылки', -2), file: 'pop', vol: 0.22},
	{at: at(4, 'секунда', -2), file: 'tick', vol: 0.24, len: 34},
	{at: at(4, 'пара'), file: 'pop', vol: 0.22},
	{at: at(4, 'кончиться', -4), file: 'heart_big', vol: 0.4},
	...[w(4, 'каждого') - 4, w(4, 'разберём') - 4, w(4, 'тебе') - 6].map((x) => ({at: s(4) + x, file: 'pop', vol: 0.22})),
	{at: at(4, 'поехали', -4), file: 'whoosh', vol: 0.3},
	// 5–8. the bridge in the fog: the mixer's horn, the swerve, the trailer clipped
	...card(5, 'канада', 'ноябрь'),
	{at: at(6, 'бетономешалка'), file: 'horn', vol: 0.18},
	{at: at(7, 'замечает'), file: 'horn', vol: 0.3},
	{at: at(7, 'уходит'), file: 'whoosh', vol: 0.34},
	{at: at(8, 'задевает', 4), file: 'crash', vol: 0.55},
	{at: at(8, 'проносится'), file: 'whoosh', vol: 0.3},
	{at: at(8, 'царапины'), file: 'shimmer', vol: 0.28},
	// 10–13. the crossroads: the crash, the debris, the lorry on its side
	...card(10, 'люберцы', 'сентябрь'),
	{at: at(11, 'сталкиваются', 4), file: 'crash', vol: 0.6},
	{at: at(11, 'обломки'), file: 'glass', vol: 0.3},
	{at: at(11, 'пролетают'), file: 'whoosh', vol: 0.28},
	{at: at(12, 'бок'), file: 'boom', vol: 0.45},
	{at: at(12, 'едет'), file: 'scrape', vol: 0.3, len: 50},
	{at: at(13, 'повезло'), file: 'shimmer', vol: 0.28},
	// 15–17. the mountain road: the boulder
	...card(15, 'тайвань', 'февраль'),
	{at: at(16, 'летит'), file: 'whoosh', vol: 0.34, len: 40},
	{at: at(16, 'падает', 6), file: 'boom', vol: 0.6},
	{at: at(16, 'обрыв', 10), file: 'thud', vol: 0.25},
	{at: at(17, 'испугом'), file: 'shimmer', vol: 0.26},
	// 19–22. the level crossing: the train's horn, the cab door, the hit
	...card(19, 'америка', 'июнь'),
	{at: at(20, 'машинист'), file: 'steam_horn', vol: 0.3},
	{at: at(20, 'остановить'), file: 'steam_horn', vol: 0.26},
	{at: at(21, 'выскакивает'), file: 'slam', vol: 0.3},
	{at: at(21, 'разносит'), file: 'crash', vol: 0.7},
	{at: at(21, 'разносит', 2), file: 'boom', vol: 0.45},
	{at: at(22, 'оштрафовали', -4), file: 'stamp', vol: 0.3},
	// 24–27. the man between the rails
	...card(24, 'индия', 'декабрь'),
	{at: at(25, 'поезд'), file: 'steam_horn', vol: 0.34},
	{at: at(25, 'ложится'), file: 'thud', vol: 0.3},
	...rep(at(26, 'грохотом'), 12, 7, 'clank', 0.18, 20),
	{at: at(27, 'уходит'), file: 'shimmer', vol: 0.26},
	// 29–31. the storm: the bolt
	...card(29, 'ньюйорк', 'август'),
	{at: at(29, 'гроза'), file: 'thunder', vol: 0.3},
	{at: at(30, 'вспышка'), file: 'thunder', vol: 0.8},
	{at: at(30, 'вспышка'), file: 'boom', vol: 0.4},
	{at: at(30, 'падает'), file: 'thud', vol: 0.3},
	{at: at(31, 'встаёт'), file: 'shimmer', vol: 0.26},
	// 33–37. the balcony: the cry, the slip, the catch
	...card(33, 'вьетнам', 'февраль'),
	{at: at(33, 'плач'), file: 'cries', vol: 0.22},
	{at: at(34, 'висит'), file: 'heart_big', vol: 0.36},
	{at: at(36, 'срывается'), file: 'whoosh', vol: 0.32},
	{at: at(36, 'поскальзывается'), file: 'scrape', vol: 0.3},
	{at: at(36, 'ловит'), file: 'thud', vol: 0.4},
	{at: at(36, 'ловит', 4), file: 'shimmer', vol: 0.3},
	// 39–42. the shark on live TV
	...card(39, 'южная', 'июль'),
	{at: at(40, 'плавник'), file: 'heart_big', vol: 0.4},
	{at: at(40, 'сбрасывает'), file: 'splash', vol: 0.5},
	{at: at(41, 'бьёт'), file: 'thud', vol: 0.35},
	{at: at(41, 'перекусывает'), file: 'snap', vol: 0.35},
	{at: at(42, 'катер'), file: 'engine', vol: 0.18, len: 80},
	{at: at(42, 'царапины'), file: 'shimmer', vol: 0.28},
	// 44–47. the whale
	...card(44, 'чили', 'февраль'),
	{at: at(45, 'всплывает', -2), file: 'whoosh', vol: 0.3, len: 40},
	{at: at(45, 'всплывает', 8), file: 'splash', vol: 0.6},
	{at: at(45, 'пастью', 6), file: 'thud', vol: 0.45},
	{at: at(46, 'темноте'), file: 'underwater', vol: 0.3, len: 50},
	{at: at(46, 'вылетает'), file: 'splash', vol: 0.5},
	{at: at(46, 'поверхность'), file: 'bubbles', vol: 0.25, len: 40},
	// 9–52. the rule slides
	{at: at(9, 'аварийку'), file: 'tick', vol: 0.18, len: 40},
	{at: at(9, 'уходи'), file: 'pop', vol: 0.22},
	{at: at(9, 'не'), file: 'pop', vol: 0.22},
	{at: at(14, 'выносит'), file: 'scrape', vol: 0.3, len: 30},
	{at: at(14, 'выносит', 10), file: 'thud', vol: 0.32},
	{at: at(18, 'землетрясений'), file: 'boom', vol: 0.25},
	{at: at(18, 'камни'), file: 'thud', vol: 0.3},
	{at: at(18, 'знак'), file: 'pop', vol: 0.22},
	{at: at(23, 'переезде'), file: 'tick', vol: 0.18, len: 40},
	{at: at(23, 'обломки'), file: 'crash', vol: 0.45},
	{at: at(28, 'снизу'), file: 'pop', vol: 0.22},
	{at: at(28, 'рельсы'), file: 'pop', vol: 0.22},
	{at: at(32, 'гром'), file: 'thunder', vol: 0.4},
	{at: at(32, 'достать'), file: 'thunder', vol: 0.3},
	{at: at(32, 'деревом'), file: 'thunder', vol: 0.55},
	{at: at(38, 'малыши'), file: 'pop', vol: 0.22},
	{at: at(38, 'замками'), file: 'lock', vol: 0.3},
	{at: at(43, 'носу'), file: 'pop', vol: 0.24},
	{at: at(43, 'глазам'), file: 'pop', vol: 0.24},
	{at: at(43, 'жабрам'), file: 'pop', vol: 0.24},
	{at: at(48, 'вытолкнул'), file: 'splash', vol: 0.35},
	{at: at(48, 'всегда', -2), file: 'stamp', vol: 0.3},
	{at: at(49, 'полсекунды', -2), file: 'tick', vol: 0.24, len: 20},
	...[w(49, 'выскочить'), w(49, 'лечь'), w(49, 'не')].map((x) => ({at: s(49) + x - 2, file: 'pop', vol: 0.24})),
	{at: at(50, 'запомни'), file: 'tick', vol: 0.16, len: 40},
	{at: at(50, 'пусть', -2), file: 'shimmer', vol: 0.32},
	{at: at(51, 'пиши', -2), file: 'pop', vol: 0.24},
	{at: at(51, 'гога', -4), file: 'whoosh', vol: 0.24},
	{at: at(51, 'забыл', 4), file: 'toon', vol: 0.3},
	{at: at(52, 'пропустить'), file: 'pop', vol: 0.3},
	{at: at(52, 'пропустить', 2), file: 'bell', vol: 0.24},
	{at: at(52, 'новое', -4), file: 'message', vol: 0.24},
	{at: at(52, 'ранний', -4), file: 'pop', vol: 0.24},
];

const BEDS: Bed[] = [
	{from: s(1), to: s(2) + 6, file: 'sea', vol: 0.12},
	{from: s(1), to: s(2) + 6, file: 'wind', vol: 0.05},
	{from: s(5), to: end(8), file: 'engine', vol: 0.07},
	{from: s(5), to: end(8), file: 'wind', vol: 0.05},
	{from: s(10), to: end(13), file: 'engine', vol: 0.07},
	{from: s(15), to: end(17), file: 'engine', vol: 0.07},
	{from: s(15), to: end(17), file: 'wind', vol: 0.05},
	{from: s(19), to: end(22), file: 'engine', vol: 0.05},
	{from: s(24), to: end(27), file: 'wind', vol: 0.05},
	{from: s(29), to: end(31), file: 'rain', vol: 0.13},
	{from: s(33), to: end(37), file: 'engine', vol: 0.04},
	{from: s(39), to: end(42), file: 'sea', vol: 0.12},
	{from: s(44), to: end(47), file: 'sea', vol: 0.12},
	{from: s(44), to: end(47), file: 'wind', vol: 0.05},
];
const SFX_GAIN = HAS_VOICE ? 0.5 : 1;

export const SFXZ7: React.FC<{r: Remap}> = ({r}) => (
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
