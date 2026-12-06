import cfg from './voice-lines.json';
import timings from './voice-timings.json';
import {makeVoice, Timing, VoiceCfg} from '../voiceCore';
import {shotStart} from './timeline';

// DRAFT: while a version's text is written but not voiced yet, every line gets estimated word timings (old timings
// belong to another timeline); false once the voice-over is fitted (assets/fakty-2.mp3 — the long version)
const DRAFT = false;
const T = (DRAFT ? {} : ((timings as unknown as {lines?: Record<string, Timing>}).lines ?? {})) as Record<string, Timing>;

export const {VOICE, HAS_VOICE, VOICE_CAPTIONS} = makeVoice(cfg as VoiceCfg, T, shotStart, 'voice-x1');

// shot-local frame of a word of shot n's line: the first word starting with `prefix` (case-insensitive), or word #i.
// The scenes time their beats on the words, so they follow the voice whatever its pace.
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const w = (n: number, key: string | number, add = 0) => {
	const line = VOICE.find((l) => l.shot === n);
	if (!line) return 0;
	const s = shotStart(n);
	if (typeof key === 'number') return (line.words[Math.min(key, line.words.length - 1)]?.at ?? s) - s + add;
	const k = clean(key);
	const hit = line.words.find((x) => clean(x.w).startsWith(k));
	return (hit ? hit.at : line.at) - s + add;
};
// the k-th (from 0) word of shot n that starts with key — for a word said twice
export const wNth = (n: number, key: string, k: number, add = 0) => {
	const line = VOICE.find((l) => l.shot === n);
	if (!line) return 0;
	const c = clean(key);
	const hits = line.words.filter((x) => clean(x.w).startsWith(c));
	const hit = hits[Math.min(k, hits.length - 1)];
	return (hit ? hit.at : line.at) - shotStart(n) + add;
};
// where shot n's line ends (shot-local frames)
export const wEnd = (n: number) => {
	const line = VOICE.find((l) => l.shot === n);
	return line ? line.at - shotStart(n) + Math.round(line.duration * 30) : 0;
};

// lines that hold two paragraphs carry `cut` — the number of words of the first one; the second is a new picture
const cutOf = (n: number) => (VOICE.find((l) => l.shot === n) as {cut?: number} | undefined)?.cut ?? 0;
// shot-local frame where the second paragraph of shot n's line starts
export const wCut = (n: number, add = 0) => {
	const line = VOICE.find((l) => l.shot === n);
	const c = cutOf(n);
	if (!line || !c) return 0;
	return (line.words[Math.min(c, line.words.length - 1)]?.at ?? line.at) - shotStart(n) + add;
};
// the first (or the nth, from 0) word of the second paragraph of shot n that starts with key
export const w2 = (n: number, key: string, add = 0, nth = 0) => {
	const line = VOICE.find((l) => l.shot === n);
	if (!line) return 0;
	const c = clean(key);
	const hits = line.words.slice(cutOf(n)).filter((x) => clean(x.w).startsWith(c));
	const hit = hits[Math.min(nth, hits.length - 1)];
	return (hit ? hit.at : line.at) - shotStart(n) + add;
};
