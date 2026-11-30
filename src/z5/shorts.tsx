// Vertical shorts (1080×1920) cut from «Каково это — утонуть» — teasers for the full film (the layout:
// src/components/FilmShorts.tsx). The counter «ОШИБКИ ГОГИ» sits in the band's top-left corner where it ticks; under
// the water the timer «ПОД ВОДОЙ» (O₂, CO₂) sits in its top-right one. On the end card, the film's cover «ТОНУТ МОЛЧА».
// The framing keeps every label, Чоби and Гога inside the band (the band shows ≈ 1576 of the film's 1920 px; a shot
// whose labels reach further is shown slightly smaller, the thin strips above and below in its edge colours).
// Render: scripts/render-parallel.sh UtonutShort1 UtonutShort1Audio out/utonut-short-1.mp4   (… up to 7)
import React from 'react';
import {makeFilmShorts, type FilmShortSpec} from '../components/FilmShorts';
import {CoverUtonut} from '../covers/Utonut';
import {RZ5, UtonutHuds, UtonutScenes} from './Main';
import {SFXZ5} from './SFX';
import {shotStart, SHOTS} from './timeline';
import {VOICE_CAPTIONS, w} from './voice';

// the colours at the top and bottom edges of a zoomed-out shot
const SKY = '#7cc4ef';
const LAKE = '#2a6a8c';
const SAND = '#f0d9a6';
const TOPSEA = '#2f8fc8'; // the sea seen from above
const RIP = '#1f6fa8'; // the rip seen from above: the open sea at the top
const UNDER = {top: '#48a6cf', bottom: '#0d3a5d'}; // under the water, no surface in sight
const POOL = {top: '#3c3f78', bottom: '#7fcfe6'};

const RUNS: FilmShortSpec[] = [
	// it is not like in the films: no shouting, no waving; 20–60 seconds; «Ты в порядке?». Pia's page: the stopwatch
	// by the right edge; the last shot: the stopwatch on the right, Гога on the shore on the left
	{
		shots: [6, 11],
		hook: ['ТОНУЩИЙ', '*НЕ ЗОВЁТ', '*НА ПОМОЩЬ'],
		cta: ['А КАКИЕ ОШИБКИ', '*УБИВАЮТ НА ВОДЕ?'],
		framing: {6: 920, 9: {cx: 940, zoom: 0.95, top: SKY, bottom: LAKE}, 10: 1050, 11: 1000},
		hud: false,
	},
	// the rip: carried out, «Стоп, Гога!», what it is, how fast, how narrow, how to spot it. «ПОТОМ — К ПЛЯЖУ» and the
	// strength bar reach the right edge; the spotting shot spans the whole width
	{
		shots: [19, 24],
		hook: ['ТЕБЯ', '*УНОСИТ', '*В МОРЕ'],
		cta: ['А ЕСЛИ НЕТ', '*СИЛ ПЛЫТЬ?'],
		framing: {
			19: 1010,
			20: 1010,
			21: {cx: 990, zoom: 0.9, top: RIP, bottom: SAND},
			22: {from: {cx: 927, zoom: 0.97}, to: 1030, word: 'против', add: -6, top: '#2a83bd', bottom: '#2a83bd'},
			23: 1100,
			24: {cx: 955, zoom: 0.97, top: RIP, bottom: SAND},
		},
		hud: [19, 20], // it ticks at «ошибка номер три»; later it would cover the rip's titles
	},
	// panic → lie back like a starfish; a minute and a half; «float to live». The starfish's labels on both sides
	{
		shots: [25, 30],
		hook: ['НЕТ СИЛ ПЛЫТЬ?', '*ЛЯГ', '*«ЗВЕЗДОЙ»'],
		cta: ['КАКОВО ЭТО —', '*ТОНУТЬ?'],
		framing: {
			25: 1000,
			26: 1010,
			27: 1080,
			28: {cx: 996, zoom: 0.85, top: TOPSEA, bottom: TOPSEA},
			29: 1080,
			30: 1080,
		},
		hud: [25, 26], // it ticks at «ошибка номер четыре»
	},
	// under the water, second by second: quiet, the surface out of reach, «ДЫШИ!», the diaphragm, the breaking point.
	// The first shot shows the whole width (the beach's voices above the surface, clear of the two counters)
	{
		shots: [33, 37],
		hook: ['КАКОВО ЭТО —', '*ТОНУТЬ', 'СЕКУНДА ЗА СЕКУНДОЙ'],
		cta: ['ЧТО БЫЛО', '*ДАЛЬШЕ?'],
		framing: {
			33: {cx: 960, zoom: 0.82, top: '#a6dcf2', bottom: '#0c3a5e'},
			34: {cx: 963, zoom: 0.97, top: '#a6dcf2', bottom: '#0c3a5e'},
			35: {cx: 960, zoom: 0.86, ...UNDER},
			36: {cx: 960, zoom: 0.85, ...UNDER}, // «ДЁРГАЕТСЯ САМА — КАК ИКОТА» clear of the timer
			37: {cx: 905, zoom: 0.95, ...UNDER},
		},
	},
	// the friend drowning; Гога jumps in — two drown; help from the shore; the branch, lying down; «брось, а не прыгай»
	{
		shots: [43, 46],
		hook: ['ДРУГ ТОНЕТ —', '*НЕ ПРЫГАЙ', '*СПАСАТЬ!'],
		cta: ['ЧЕЛОВЕК НЕ ДЫШИТ —', '*ЧТО ДЕЛАТЬ?'],
		framing: {
			43: 1050,
			44: {cx: 960, zoom: 0.9, top: SKY, bottom: LAKE},
			45: {from: 960, to: 1120, word: 'круг', add: -10},
			46: {cx: 981, zoom: 0.88, top: SKY, bottom: LAKE},
		},
		hud: false, // the counter would cover «ОШИБКА №5 · ПРЫГНУЛ СПАСАТЬ»
	},
	// the pool: the phone; children drown quietly; the bath; one adult watching, a vest and not armbands
	{
		shots: [47, 49],
		hook: ['ДЕТИ ТОНУТ', '*ТИХО'],
		cta: ['А ЕЩЁ', '*5 ОШИБОК'],
		framing: {47: {cx: 988, zoom: 0.96, ...POOL}, 48: {cx: 1000, zoom: 0.94, ...POOL}, 49: 1115},
		hud: [48, 48], // it ticks at «ошибка номер шесть»
	},
	// Harrison Okene: the map, the tug, the air pocket at 30 m, almost 60 hours, the hand on the divers' camera, one of
	// twelve, the chamber. The map and the camera's REC show the whole width
	{
		shots: [50, 55],
		hook: ['60 ЧАСОВ', '*НА ДНЕ', '*ОКЕАНА'],
		cta: ['КАК ВЫЖИТЬ', '*НА ВОДЕ?'],
		framing: {
			50: {from: 960, to: {cx: 932, zoom: 0.9}, word: 'атлантический', add: -6, top: '#d9c08a', bottom: '#2a6f9e'},
			51: {cx: 941, zoom: 0.9, top: '#2c3540', bottom: '#1d2e3a'},
			52: {from: 1040, to: 830, word: 'ложится', add: -6},
			53: {cx: 1041, zoom: 0.93, top: '#05101a', bottom: '#05101a'},
			54: {from: 960, to: {cx: 960, zoom: 0.82}, word: 'записи', add: -6, top: '#0b1a12', bottom: '#0b1a12'},
			55: 1100,
		},
		hud: false,
	},
];

export const {
	SHORTS,
	shortRange,
	shortDuration,
	Short: UtonutShort,
	ShortAudio: UtonutShortAudio,
} = makeFilmShorts(
	{
		kicker: ['КАКОВО ЭТО —', 'УТОНУТЬ'],
		tint: '#1f6fa8', // the water
		r: RZ5,
		shots: SHOTS,
		shotStart,
		w,
		captions: VOICE_CAPTIONS,
		Scenes: UtonutScenes,
		Hud: UtonutHuds,
		Sound: () => <SFXZ5 r={RZ5} />,
		Cover: CoverUtonut,
		coverSize: [1280, 720],
	},
	RUNS,
);
