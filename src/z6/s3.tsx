// «5 человек, которые пережили невозможное» — the third story: Джо Симпсон and Саймон Йейтс, Siula Grande, 1985.
// 26 (the Andes; two British climbers make the first ascent of the west face; 6 344 m), 27 (on the way down Джо falls
// and breaks his leg — almost a death sentence up there), 28 (Саймон lowers him on the rope metre by metre; in the storm
// Джо slides off a cliff and hangs over the drop; Саймон is pulled down too), 29 (he cuts the rope — or both die), 30
// (Джо falls into a crevasse onto a ledge; Саймон believes he is dead and goes down to the camp), 31 (no way up — he
// abseils deeper and finds a snow slope up to the sun), 32 (8 km of ice and rocks to the camp, a broken leg, almost no
// water or food), 33 (the game: a rock ahead, the watch — 20 minutes; made it — a new goal; didn't — angry, on), 34
// (more than three days of crawling; he reaches the camp hours before Саймон was to leave).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {Big, Chip, GREEN, HEAVY, INK, lin, NameTag, Plaque, RED, shake, sm, Stage16, StoryCard, Watch, Xray, YEL} from './kit';
import {Climber, type Limbs, P} from './people';
import {Blizzard, Crevasse, Glacier, MountainSky, Peak, Range, SnowSlope} from './rock';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const E = Easing.inOut(Easing.sin);
const JOE = {coat: '#d8452e', coatD: '#b8382a', hat: '#2e6fd8', pants: '#2a3a5a'};
const SIMON = {coat: '#2e6fd8', coatD: '#2458b0', hat: '#e8b030', pants: '#3a3a3a'};
// climbing: the limbs cycle (ph — the phase)
const climb = (ph: number): Limbs => ({
	body: 20,
	armF: [150 + Math.sin(ph) * 20, 10],
	armB: [120 - Math.sin(ph) * 20, 20],
	legF: [40 + Math.sin(ph) * 20, -50],
	legB: [10 - Math.sin(ph) * 20, -30],
});
// crawling on the belly to the right, dragging the broken leg
const crawl = (ph: number): Limbs => ({
	body: 78,
	head: -20,
	armF: [120 + Math.sin(ph) * 25, -40],
	armB: [100 - Math.sin(ph) * 25, -30],
	legF: [-70, 10],
	legB: [-85 + Math.sin(ph) * 8, -10],
});
const ROPE = '#f0c330';

// ============================================================ 26. Story 3: the Andes, 1985 — Джо and Саймон, the first ascent of the west face; 6 344 m =====
export const S26: React.FC = () => {
	const n = 26;
	const f = useCurrentFrame();
	const out = w(n, 'британские') - 4;
	const joe = w(n, 'джо') - 4;
	const sim = w(n, 'саймон') - 4;
	const first = w(n, 'впервые') - 6;
	const name = w(n, 'сиула') - 6;
	const six = w(n, 'больше') - 4;
	const wide = f >= first;
	const ph = f / 5;
	// close: a steep ice face across the frame; the two climb up and to the right
	const up = (f - out) * 0.9;
	const J = {x: 1060 + up * 0.5, y: 560 - up * 0.42};
	const Sm = {x: 700 + up * 0.5, y: 760 - up * 0.42};
	const pull = interpolate(f, [first, first + 50], [3.2, 1], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			{f >= out - 2 && (
				<Stage16 bg="#2f6fc8">
					{!wide && (
						<g>
							<MountainSky id="z6s26a" />
							<Range y={760} h={260} seed={3} />
							{/* the ice face (the slope runs up to the right) */}
							<path d="M -100,1180 L -100,980 L 2020,-120 L 2020,1180 Z" fill="#e8eef6" />
							{Array.from({length: 18}).map((_, i) => (
								<path key={i} d={`M ${-100 + i * 130},${1000 - i * 60} l ${300},${400}`} stroke="#c8d4e4" strokeWidth={8} opacity={0.7} />
							))}
							<path d={`M ${Sm.x + 20},${Sm.y - 60} Q ${(Sm.x + J.x) / 2},${(Sm.y + J.y) / 2 + 40} ${J.x - 10},${J.y - 60}`} stroke={ROPE} strokeWidth={6} fill="none" />
							<Climber x={J.x} y={J.y} s={1.1} {...JOE} limbs={climb(ph)} axe rot={-28} />
							<Climber x={Sm.x} y={Sm.y} s={1.1} {...SIMON} limbs={climb(ph + 2)} axe rot={-28} />
						</g>
					)}
					{wide && (
						<g transform={`translate(960,540) scale(${pull}) translate(${-960 - (1 - (pull - 1) / 2.2) * 0},${-540 + ((pull - 1) / 2.2) * -80})`}>
							<MountainSky id="z6s26b" />
							<Range y={820} h={360} seed={5} c="#7a86a0" />
							<Peak x={960} y={1000} h={860} />
							<path d="M 900,560 l 14,-20 M 920,530 l 14,-20" stroke={INK} strokeWidth={8} strokeLinecap="round" />
							<circle cx={907} cy={548} r={7} fill="#d8452e" />
							<circle cx={927} cy={520} r={7} fill="#2e6fd8" />
						</g>
					)}
				</Stage16>
			)}
			{!wide && f >= out && <NameTag f={f} at={joe} x={J.x + 50} y={J.y - 240} name="ДЖО СИМПСОН" color="#d8452e" size={42} />}
			{!wide && f >= out && <NameTag f={f} at={sim} x={Sm.x + 40} y={Sm.y - 240} name="САЙМОН ЙЕЙТС" color="#2e6fd8" size={42} />}
			{!wide && f >= out && <Chip f={f} at={out + 10} x={480} y={200} text="🇬🇧 АЛЬПИНИСТЫ ИЗ БРИТАНИИ" color={INK} size={40} />}
			{wide && <Chip f={f} at={first + 30} x={1430} y={480} text="← ЗАПАДНАЯ СТЕНА" color="#2e6fd8" size={44} />}
			{wide && <Chip f={f} at={first + 12} x={500} y={480} text="ВПЕРВЫЕ" color={GREEN} size={56} />}
			{wide && <Big f={f} at={name} text="СИУЛА-ГРАНДЕ" y={150} size={96} />}
			{wide && <Plaque f={f} at={six} x={1500} y={640} text="6 344 М" sub="ВЫСОТА" color={YEL} size={60} />}
			<StoryCard f={f} n={3} place="andes" name="АНДЫ · ПЕРУ" date="1985" pinAt={w(n, 'анды')} dateAt={w(n, 'тысяча')} out={out} />
		</AbsoluteFill>
	);
};

// ============================================================ 27. on the way down Джо falls and breaks his leg — up here almost a death sentence =====
export const S27: React.FC = () => {
	const n = 27;
	const f = useCurrentFrame();
	const slip = w(n, 'срывается') - 2;
	const leg = w(n, 'ломает') - 2;
	const doom = w(n, 'почти') - 6;
	const t = lin(f, slip, slip + 16);
	const fallen = f >= slip + 16;
	const jx = interpolate(f, [0, slip], [560, 760], clamp) + t * 120;
	const jy = (f < slip ? 520 : 520 + t * t * 230) - (f < slip ? Math.abs(Math.sin(f / 6)) * 4 : 0);
	const [sx, sy] = shake(f, slip + 16, 1.2, 18);
	const zoom = interpolate(f, [doom, doom + 50], [1, 0.62], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f6fc8">
				<g transform={`translate(${sx},${sy}) translate(960,600) scale(${zoom}) translate(-960,-600)`}>
					<rect x={-1200} y={-800} width={4400} height={2800} fill="#5f9ad8" />
					<MountainSky id="z6s27" />
					<g transform="translate(0,0)">
						<Range y={700} h={320} seed={8} />
						{zoom < 0.95 && <Range y={1300} h={400} seed={9} c="#7a86a0" />}
					</g>
					{/* the ridge: a ledge, a drop, a lower ledge */}
					<path d="M -1200,520 L 820,520 L 860,560 L 880,760 L 3200,780 L 3200,2400 L -1200,2400 Z" fill="#eef3f8" />
					<path d="M 820,520 L 860,560 L 880,760" stroke="#b8c8dc" strokeWidth={10} fill="none" />
					<Climber
						x={jx}
						y={fallen ? 760 - 30 : jy}
						s={1.1}
						{...JOE}
						face={fallen ? 'pain' : 'calm'}
						broken={f >= leg}
						limbs={
							fallen
								? {body: 70, head: -30, armF: [60, -20], armB: [40, -30], legF: [-60, 80], legB: [-85, 0]}
								: {body: 6, armF: [20, 10], armB: [-20, 0], legF: [Math.sin(f / 5) * 20, -10], legB: [-Math.sin(f / 5) * 20, -10]}
						}
						rot={fallen ? 0 : f >= slip ? t * 80 : 0}
						axe
					/>
				</g>
				<Xray x={1520} y={430} p={pop(f, leg, 12) * (1 - lin(f, doom, doom + 10))} part="leg" crack={lin(f, leg + 6, leg + 22)} label="ПЕРЕЛОМ" s={0.95} />
			</Stage16>
			<Chip f={f} at={slip} x={760} y={300} text="СРЫВАЕТСЯ" color={RED} size={50} to={doom - 6} />
			<Chip f={f} at={doom + 20} x={960} y={200} text="НА ТАКОЙ ВЫСОТЕ — ПОЧТИ ПРИГОВОР" color={INK} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 28. Саймон lowers him metre by metre; in the storm Джо goes over a cliff and hangs; Саймон is pulled down =====
export const S28: React.FC = () => {
	const n = 28;
	const f = useCurrentFrame();
	const lower = w(n, 'спускает') - 4;
	const mm = w(n, 'метр') - 4;
	const storm = w(n, 'метель') - 10;
	const slide = w(n, 'соскальзывает') - 4;
	const hang = w(n, 'повисает') - 4;
	const pulled = w(n, 'тянет') - 10;
	const bz = lin(f, storm, storm + 30) * 0.8;
	// Джо: down the slope to the edge, over it, then hanging below
	const sl = lin(f, lower, slide);
	const over = lin(f, slide, hang);
	const EDGE = {x: 1150, y: 600};
	let jx = 760 + sl * 300;
	let jy = 430 + sl * 130;
	let rot = 70;
	if (f >= slide) {
		jx = EDGE.x - 30 + over * 160;
		jy = EDGE.y - 10 + over * over * 330;
		rot = 70 - over * 60;
	}
	const swing = f >= hang ? Math.sin((f - hang) / 9) * 6 : 0;
	const S0 = {x: 420, y: 330};
	const slip = f >= pulled ? Math.min(60, (f - pulled) * 1.2) : 0;
	const [sx, sy] = shake(f, pulled, 0.8, 30);
	const cam = interpolate(f, [slide, hang + 20], [0, 1], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#5a6472">
				<g transform={`translate(${sx},${sy - cam * 160})`}>
					<rect x={-100} y={-200} width={2120} height={1600} fill="#6a7482" />
					<MountainSky id="z6s28" storm={bz > 0.3 ? 1 : 0} />
					<rect x={-100} y={600} width={2120} height={1000} fill="#3a4250" />
					{/* the slope down to the edge of the ice cliff, the drop beyond */}
					<path d={`M -100,240 L ${EDGE.x},${EDGE.y} L ${EDGE.x + 20},${EDGE.y + 600} L -100,${EDGE.y + 800} Z`} fill="#eef3f8" />
					<path d={`M ${EDGE.x},${EDGE.y} L ${EDGE.x + 20},${EDGE.y + 600}`} stroke="#b8c8dc" strokeWidth={12} />
					{/* Саймон in his snow seat, paying out the rope */}
					<path d={`M ${S0.x - 70},${S0.y + 40 + slip * 0.3} q 70,40 140,0`} stroke="#c8d4e4" strokeWidth={10} fill="none" />
					<Climber x={S0.x + slip} y={S0.y + 26 + slip * 0.33} s={1} {...SIMON} face={f >= pulled ? 'pain' : 'calm'} limbs={{body: -24, armF: [110, -40], armB: [100, -30], legF: [100, 0], legB: [96, 10]}} />
					<path
						d={`M ${S0.x + 70 + slip},${S0.y - 50 + slip * 0.33} L ${f < slide ? jx - 20 : EDGE.x},${f < slide ? jy - 60 : EDGE.y} ${f >= slide ? `L ${jx - 4},${jy - 70}` : ''}`}
						stroke={ROPE}
						strokeWidth={6}
						fill="none"
					/>
					<g transform={`rotate(${swing} ${EDGE.x} ${EDGE.y})`}>
						<Climber
							x={jx}
							y={jy}
							s={1}
							{...JOE}
							face="pain"
							broken
							limbs={f >= slide ? {body: 4, armF: [160, 10], armB: [150, 10], legF: [10, 0], legB: [-20, 0]} : {body: 70, armF: [80, -10], armB: [60, -20], legF: [-50, 30], legB: [-80, 0]}}
							rot={rot - 70}
						/>
					</g>
					{/* metre by metre: the marks running down the rope */}
					{f >= mm &&
						f < slide &&
						[0, 1, 2].map((k) => {
							const t = ((f - mm + k * 14) % 42) / 42;
							return <circle key={k} cx={S0.x + 70 + (jx - 20 - S0.x - 70) * t} cy={S0.y - 50 + (jy - 60 - S0.y + 50) * t} r={7} fill="#e8352e" />;
						})}
					{f >= pulled &&
						[0, 1].map((k) => (
							<path key={k} d={`M ${S0.x + 150 + k * 60},${S0.y - 60} l 0,70 m -20,-20 l 20,20 l 20,-20`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 3 + k)} />
						))}
				</g>
				<Blizzard f={f} k={bz} />
			</Stage16>
			<Chip f={f} at={mm} x={1440} y={200} text="МЕТР ЗА МЕТРОМ" color={INK} size={48} to={slide - 6} />
			{f >= hang && <Chip f={f} at={hang + 4} x={1500} y={260} text="НАД ПРОПАСТЬЮ" color={RED} size={52} />}
			{f >= pulled && <Chip f={f} at={pulled + 10} x={460} y={170} text="САЙМОНА ТЯНЕТ ВНИЗ" color={INK} size={44} />}
		</AbsoluteFill>
	);
};

// ============================================================ 29. a terrible choice: he cuts the rope — otherwise both die =====
const Knife: React.FC = () => (
	<g transform="rotate(180)">
		<rect x={-8} y={-10} width={16} height={60} rx={5} fill="#c8402e" />
		<path d="M -6,-10 L -6,-80 Q 10,-60 8,-10 Z" fill="#dfe6ee" stroke="#9aa3ad" strokeWidth={3} />
	</g>
);
export const S29: React.FC = () => {
	const n = 29;
	const f = useCurrentFrame();
	const choice = w(n, 'страшный') - 6;
	const knife = w(n, 'режет') - 16;
	const cut = w(n, 'верёвку') + 4;
	const both = w(n, 'иначе') - 4;
	const cutDone = f >= cut;
	const tc = Math.max(0, f - cut);
	const hand = interpolate(f, [knife, cut], [0, 1], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#5a6472">
				<MountainSky id="z6s29" storm={1} />
				<rect x={-100} y={720} width={2120} height={500} fill="#e8eef4" />
				<P
					who="simon"
					id="z6s29s"
					x={760}
					y={1520}
					scale={1.12}
					face={{eyes: f >= choice ? 'wide' : 'narrow', mouth: f >= cut ? 'open' : 'tight', brows: 'worried', look: [0.6, 0.4], sweat: f >= choice ? 1 : 0}}
					armL={{target: [-170, -640], bend: 1}}
					armR={{target: [260 - hand * 90, -700 + hand * 40], bend: -1}}
					itemR={f >= knife ? <Knife /> : undefined}
					breathe={f}
				/>
				{/* the taut rope over his lap (cut at x = 1000) */}
				{!cutDone ? (
					<path d="M 380,700 L 1980,920" stroke={ROPE} strokeWidth={14} />
				) : (
					<g>
						<path d={`M 380,700 L ${980 - Math.min(160, tc * 10)},${783 + Math.min(120, tc * 6)}`} stroke={ROPE} strokeWidth={14} fill="none" />
						<path d={`M ${1020 + Math.min(1200, tc * tc * 3)},${838 + Math.min(500, tc * tc * 1.6)} L 1980,920`} stroke={ROPE} strokeWidth={14} fill="none" opacity={Math.max(0, 1 - tc / 20)} />
					</g>
				)}
				<Blizzard f={f} k={0.85} />
			</Stage16>
			{cutDone && tc < 6 && <AbsoluteFill style={{background: '#ffffff', opacity: 0.7 * (1 - tc / 6)}} />}
			<Chip f={f} at={choice} x={1400} y={200} text="СТРАШНЫЙ ВЫБОР" color={INK} size={54} />
			{f >= cut && <Big f={f} at={cut} text="РЕЖЕТ ВЕРЁВКУ" y={360} x={1300} size={86} color={YEL} to={both - 6} />}
			<Chip f={f} at={both} x={1300} y={360} text="ИНАЧЕ ПОГИБНУТ ОБА" color={RED} size={56} />
		</AbsoluteFill>
	);
};

// ============================================================ 30. Джо falls into a crevasse onto a ledge; Саймон thinks he is dead and goes to the camp =====
export const S30: React.FC = () => {
	const n = 30;
	const f = useCurrentFrame();
	const ledge = w(n, 'застревает') - 6;
	const sim = w(n, 'саймон') - 6;
	const camp = w(n, 'уходит') - 6;
	const inside = f < sim;
	const fall = lin(f, 0, ledge + 6);
	const dy = fall * 700;
	const jy = -120 + fall * 1300;
	const walk = lin(f, camp, len(n));
	return (
		<AbsoluteFill>
			<Stage16 bg="#0a1c34">
				{inside && (
					<g>
						<Crevasse id="z6s30" f={f} dy={dy} />
						<g transform={`translate(0,${-dy})`}>
							{/* the ledge, an ice bridge across the crevasse */}
							<path d="M 700,1240 L 1240,1230 L 1220,1270 L 720,1280 Z" fill="#dff4ff" />
							<Climber
								x={960}
								y={Math.min(1210, jy)}
								s={1.2}
								{...JOE}
								face="pain"
								broken
								limbs={f >= ledge ? {body: 60, head: -20, armF: [70, -10], armB: [50, -20], legF: [-50, 60], legB: [-80, 0]} : {body: 0, armF: [160, 0], armB: [-160, 0], legF: [20, -20], legB: [-20, -20]}}
								rot={f >= ledge ? 0 : f * 9}
							/>
						</g>
					</g>
				)}
				{!inside && (
					<g>
						<MountainSky id="z6s30b" storm={0.6} />
						<rect x={-100} y={560} width={2120} height={700} fill="#eef3f8" />
						<path d="M 980,640 Q 1100,620 1240,650 Q 1120,700 980,680 Z" fill="#1a3a5a" />
						<Climber
							x={920 - walk * 700}
							y={640}
							s={0.9}
							{...SIMON}
							face="calm"
							limbs={
								walk > 0
									? {body: 10, armF: [Math.sin(f / 4) * 25, 0], armB: [-Math.sin(f / 4) * 25, 0], legF: [Math.sin(f / 4) * 25, -10], legB: [-Math.sin(f / 4) * 25, -10]}
									: {body: 30, head: 30, armF: [40, 0], armB: [20, 0], legF: [10, -10], legB: [-10, -10]}
							}
							flip={walk > 0}
						/>
						<Blizzard f={f} k={0.4} />
					</g>
				)}
			</Stage16>
			{inside && <Chip f={f} at={4} x={960} y={160} text="ЛЕДЯНАЯ ТРЕЩИНА" color="#2f78b0" size={52} />}
			{inside && <Chip f={f} at={ledge + 4} x={1400} y={700} text="ВЫСТУП" color={INK} size={50} />}
			{!inside && <Chip f={f} at={sim + 14} x={960} y={200} text="«ДРУГ ПОГИБ»" color={INK} size={56} />}
			{!inside && f >= camp && <Chip f={f} at={camp + 6} x={600} y={330} text="← В ЛАГЕРЬ" color="#2e6fd8" size={48} />}
		</AbsoluteFill>
	);
};

// ============================================================ 31. no way up: he abseils deeper — and finds a snow slope up to the sun =====
export const S31: React.FC = () => {
	const n = 31;
	const f = useCurrentFrame();
	const q = w(n, 'как');
	const mad = w(n, 'безумием') - 6;
	const down = w(n, 'спускается') - 4;
	const finds = w(n, 'находит') - 6;
	const sun = w(n, 'солнцу') - 10;
	const dyDown = interpolate(f, [down, finds], [0, 900], {...clamp, easing: E});
	const deep = f >= finds;
	const up = lin(f, finds + 10, len(n));
	return (
		<AbsoluteFill>
			<Stage16 bg="#0a1c34">
				{!deep && (
					<g>
						<Crevasse id="z6s31" f={f} dy={700 + dyDown} dark={dyDown / 1600} />
						<g transform={`translate(0,${-700 - dyDown})`}>
							<path d="M 700,1240 L 1240,1230 L 1220,1270 L 720,1280 Z" fill="#dff4ff" />
							{f < down ? (
								<Climber x={960} y={1210} s={1.2} {...JOE} face="pain" broken limbs={{body: 30, head: f < mad ? -50 : -10, armF: [50, -10], armB: [30, -20], legF: [-50, 60], legB: [-80, 0]}} />
							) : (
								<g>
									<line x1={960} y1={1236} x2={960} y2={1236 + lin(f, down, finds) * 900 + 80} stroke={ROPE} strokeWidth={5} />
									<Climber x={970} y={1236 + lin(f, down, finds) * 900 + 140} s={1.2} {...JOE} face="pain" broken limbs={{body: -8, armF: [170, 0], armB: [160, 10], legF: [30, -20], legB: [10, -30]}} />
								</g>
							)}
						</g>
					</g>
				)}
				{deep && (
					<g>
						<Crevasse id="z6s31b" f={f} dy={0} sun={1} slot={0.4} dark={0.25} />
						{/* the snow slope up to the hole with the sun */}
						<path d="M 400,1100 L 1300,420 L 1460,380 L 1600,420 L 1700,1100 Z" fill="#dfeef8" />
						<circle cx={1460} cy={330} r={110} fill="#fff6c8" />
						<circle cx={1460} cy={330} r={180} fill="#fff6c8" opacity={0.35} />
						<Climber x={600 + up * 560} y={960 - up * 440} s={1} {...JOE} face="pain" broken limbs={crawl(f / 5)} rot={-38} />
					</g>
				)}
			</Stage16>
			{f < mad && <Big f={f} at={q + 6} text="?" y={300} size={260} color={YEL} to={mad - 8} />}
			{f < mad && <Chip f={f} at={w(n, 'наверх') - 4} x={960} y={520} text="НАВЕРХ НЕ ВЫБРАТЬСЯ" color={RED} size={50} to={mad - 8} />}
			{!deep && <Chip f={f} at={mad} x={1450} y={220} text="«БЕЗУМИЕ»" color={INK} size={50} />}
			{!deep && f >= down && <Chip f={f} at={down + 10} x={1450} y={330} text="ЕЩЁ ГЛУБЖЕ ↓" color="#2f78b0" size={56} />}
			{deep && <Chip f={f} at={finds + 8} x={620} y={240} text="СНЕЖНЫЙ СКЛОН" color="#2f78b0" size={52} />}
			{deep && <Chip f={f} at={sun} x={1460} y={560} text="К СОЛНЦУ ☀" color="#e0a020" size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 32. more than 8 km of ice and rocks to the camp; a broken leg; almost no water or food =====
export const S32: React.FC = () => {
	const n = 32;
	const f = useCurrentFrame();
	const km = w(n, 'восьми') - 6;
	const leg = w(n, 'сломанной') - 4;
	const none = w(n, 'почти') - 4;
	const path = lin(f, km, km + 40);
	return (
		<AbsoluteFill>
			<Stage16 bg="#d8e2ec">
				<Glacier id="z6s32" f={f} camp={1} />
				{/* the way: a dashed line from Джо to the camp far off */}
				<path d="M 420,800 C 700,740 900,700 1100,660 S 1400,620 1500,600" stroke={RED} strokeWidth={8} strokeDasharray="22 16" fill="none" pathLength={1} strokeDashoffset={0} opacity={path} />
				<Climber x={380} y={800} s={1.1} {...JOE} face="pain" broken limbs={crawl(f / 6)} />
			</Stage16>
			<Plaque f={f} at={km} x={1100} y={500} text="> 8 КМ" sub="ЛЁД И КАМНИ" color={RED} size={60} />
			<Chip f={f} at={leg} x={420} y={250} text="СЛОМАННАЯ НОГА" color={RED} size={48} />
			<Chip f={f} at={none} x={420} y={360} text="💧 ✕   🍞 ✕" color={INK} size={52} />
		</AbsoluteFill>
	);
};

// ============================================================ 33. the game: a rock ahead, the watch — «20 minutes»; made it — a new goal; didn't — angry, on =====
const Rock: React.FC<{x: number; y: number; r: number; target?: number; ok?: boolean}> = ({x, y, r, target = 0, ok = false}) => (
	<g>
		<path d={`M ${x - r},${y} Q ${x - r * 0.9},${y - r * 0.95} ${x},${y - r} Q ${x + r * 0.95},${y - r * 0.9} ${x + r},${y} Z`} fill="#6f6a5e" />
		<path d={`M ${x},${y - r} Q ${x + r * 0.95},${y - r * 0.9} ${x + r},${y} L ${x + r * 0.2},${y} Z`} fill="#5a564c" />
		{target > 0 && (
			<g opacity={target}>
				<circle cx={x} cy={y - r * 1.9} r={44} fill="none" stroke={ok ? GREEN : RED} strokeWidth={9} />
				<circle cx={x} cy={y - r * 1.9} r={18} fill={ok ? GREEN : RED} />
				{ok && <path d={`M ${x - 24},${y - r * 1.9} l 16,16 l 30,-34`} stroke="#fff" strokeWidth={9} fill="none" />}
			</g>
		)}
	</g>
);
export const S33: React.FC = () => {
	const n = 33;
	const f = useCurrentFrame();
	const game = w(n, 'придумывает') - 4;
	const pick = w(n, 'выбирает') - 4;
	const watch = w(n, 'часы') - 8;
	const twenty = w(n, 'двадцать') - 6;
	const made = w(n, 'успел') - 6;
	const missed = w(n, 'не') - 4;
	const on = w(n, 'ползёт') - 4;
	// the world scrolls left as he crawls; he reaches rock 1 by `made`
	const dx = interpolate(f, [twenty, made, missed, len(n)], [0, 520, 640, 940], {...clamp});
	const mins = f < twenty ? 20 : f < made ? 20 - lin(f, twenty, made) * 14 : f < missed ? 20 - lin(f, made, missed) * 6 : Math.max(0, 14 - lin(f, missed, missed + 20) * 14);
	const angry = f >= missed + 20;
	const showW = f >= watch;
	return (
		<AbsoluteFill>
			<Stage16 bg="#d8e2ec">
				<Glacier id="z6s33" f={f} dx={dx * 0.6} />
				<g transform={`translate(${-dx},0)`}>
					<Rock x={1200} y={780} r={90} target={lin(f, pick, pick + 10)} ok={f >= made} />
					<Rock x={1900} y={790} r={110} target={lin(f, made + 10, made + 20)} ok={false} />
					<Rock x={300} y={980} r={60} />
				</g>
				<Climber x={560 + Math.min(dx, 520) * 0.4} y={800} s={1.25} {...JOE} face={angry ? 'shout' : 'pain'} broken limbs={crawl(f / 5)} />
				{showW && (
					<g transform={`translate(1560,330) scale(${pop(f, watch, 12) * 0.75})`}>
						<Watch x={0} y={0} s={1} mins={mins} color={mins <= 0.5 ? RED : f >= made && f < missed ? GREEN : RED} label={`${Math.ceil(mins)}:00`} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={game} x={560} y={200} text="ИГРА" color="#7a5af0" size={56} to={twenty - 4} />
			<Chip f={f} at={twenty} x={600} y={200} text="«ДОЙДУ ЗА 20 МИНУТ»" color={INK} size={50} to={made - 4} />
			<Chip f={f} at={made} x={600} y={200} text="УСПЕЛ — НОВАЯ ЦЕЛЬ ✓" color={GREEN} size={48} to={missed - 4} />
			<Chip f={f} at={missed} x={600} y={200} text="НЕ УСПЕЛ — ЗЛИТСЯ" color={RED} size={48} to={on - 2} />
			<Chip f={f} at={on} x={600} y={200} text="И ПОЛЗЁТ ДАЛЬШЕ →" color={INK} size={48} />
		</AbsoluteFill>
	);
};

// ============================================================ 34. more than three days of crawling; he reaches the camp hours before Саймон was to leave =====
export const S34: React.FC = () => {
	const n = 34;
	const f = useCurrentFrame();
	const days = w(n, 'трёх') - 6;
	const reach = w(n, 'добирается') - 6;
	const hours = w(n, 'несколько') - 4;
	const night = reach > f ? (Math.sin((f / (reach || 1)) * Math.PI * 3 - Math.PI / 2) + 1) / 2 : 1;
	const lit = f >= reach;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0a1030">
				{!lit && (
					<g>
						<Glacier id="z6s34" f={f} dx={f * 3} night={0} camp={1} />
						<g opacity={night}>
							<Glacier id="z6s34n" f={f} dx={f * 3} night={1} camp={1} />
						</g>
						<Climber x={600} y={800} s={1.1} {...JOE} face="pain" broken limbs={crawl(f / 5)} />
					</g>
				)}
				{lit && (
					<g>
						<Glacier id="z6s34b" f={f} night={1} />
						{/* the camp: two tents, a light inside; Саймон comes out with a torch */}
						{[1180, 1460].map((x, k) => (
							<g key={x} transform={`translate(${x},${760})`}>
								<path d="M -150,0 C -140,-170 140,-170 150,0 Z" fill={k === 0 ? '#ffd27a' : '#e07a2a'} stroke="#7a3a10" strokeWidth={6} />
								{k === 0 && <ellipse cx={0} cy={-60} rx={260} ry={140} fill="#ffd27a" opacity={0.18} />}
							</g>
						))}
						{f >= hours && (
							<g>
								<path d={`M 1120,620 L 640,${820} L 640,${920} Z`} fill="#fff6c8" opacity={0.35} />
								<Climber x={1100} y={760} s={1} {...SIMON} face="shout" flip limbs={{body: 6, armF: [90, -10], armB: [-10, 0], legF: [20, -10], legB: [-20, -10]}} />
							</g>
						)}
						<Climber x={560} y={820} s={1.1} {...JOE} face="shout" broken limbs={crawl(f / 7)} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={days} x={960} y={190} text="БОЛЬШЕ 3 ДНЕЙ" color="#7a5af0" size={56} to={reach - 4} />
			{lit && <Chip f={f} at={reach + 10} x={1320} y={470} text="ЛАГЕРЬ" color={GREEN} size={52} />}
			{lit && <Plaque f={f} at={hours} x={760} y={220} text="ЗА НЕСКОЛЬКО ЧАСОВ" sub="ДО ТОГО, КАК САЙМОН УЕХАЛ БЫ" color={YEL} size={52} />}
		</AbsoluteFill>
	);
};
export const _S3 = {HEAVY, P};
