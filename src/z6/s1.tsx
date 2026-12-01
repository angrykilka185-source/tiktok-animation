// «5 человек, которые пережили невозможное» — shots 1–2 (the hook: 5 220 m, the bomber hits the An-24, the plane comes
// apart; a student falls in a piece of it for eight minutes — and lives) and the first story, Джулиана Кёпке, 1971:
// 5 (Перу, Christmas Eve, the flight with her mum), 6 (the storm, the lightning, the plane comes apart), 7 (she falls
// strapped to her row of seats; the jungle below), 8 (she wakes on the ground: the collarbone, the wound, alone; 92 on
// board — one alive), 9 (the search from the air: the canopy hides everything), 11 (her father's advice: find a stream
// and follow it down; the water leads to people), 12 (she wades and swims; the sweets run out; the larvae in the wound),
// 13 (the hut, the motor and the fuel; she pours it on the wound like her father did for the dog), 14 (the loggers, the
// seven hours by canoe, the hospital; 11 days alone).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {An24, Bolt, CabinView, CloudField, CloudSea, Debris, Electra, HeliTop, Rain, SeatRow, SkyBox, TailPiece, Tu16, WindLines} from './air';
import {Big, CandyBag, Chip, Flash, GREEN, HEAVY, Inset, INK, lin, Memory, NameTag, Plaque, RED, shake, sm, Stage16, StoryCard, Stopwatch, Xray, YEL} from './kit';
import {BigBirch, CanopyTop, Canoe, FuelCan, Hut, Jungle, JungleFrame, Leaf, RiverFront, RiverWater, WaterMap} from './land';
import {headY, P, Sitting} from './people';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const E = Easing.inOut(Easing.sin);
// the camera (s, cx, cy): world → screen
type Cam = {s: number; cx: number; cy: number};
const camT = (c: Cam) => `translate(960,540) scale(${c.s}) translate(${-c.cx},${-c.cy})`;
const toScr = (c: Cam, x: number, y: number): [number, number] => [960 + (x - c.cx) * c.s, 540 + (y - c.cy) * c.s];

// ============================================================ 1. 5 220 m; the bomber; the An-24 comes apart in the air =====
export const S01: React.FC = () => {
	const n = 1;
	const f = useCurrentFrame();
	const alt = w(n, 'пять') - 2;
	const an = w(n, 'пассажирский');
	const tu = w(n, 'врезается') - 6;
	const hit = w(n, 'бомбардировщик') + 14;
	const brk = w(n, 'разваливается');
	const cam: Cam = {s: interpolate(f, [0, hit], [1.22, 1], {...clamp, easing: E}), cx: interpolate(f, [0, hit], [860, 960], {...clamp, easing: E}), cy: 540};
	const [shx, shy] = shake(f, hit, 1.6, 30);
	const AX = 820;
	const AY = 540 + Math.sin(f / 18) * 6;
	const t = Math.max(0, f - hit);
	const grav = (k: number) => 0.014 * k * t * t;
	const parts = t > 0;
	const front = parts ? {dx: 1.6 * t, dy: grav(1) + 0.3 * t, rot: Math.min(55, t * 0.55)} : undefined;
	const tail = parts ? {dx: -1.2 * t, dy: grav(1.1) + 0.2 * t, rot: -Math.min(80, t * 0.75)} : undefined;
	const wing = parts ? {dx: -2.6 * t, dy: -1.8 * t + grav(0.5), rot: t * 2.4} : undefined;
	// the bomber dives in from the top right, clips the An-24's top and goes on down to the left
	const tuT = interpolate(f, [tu, hit], [0, 1], clamp);
	const tuX = 2300 - (2300 - (AX + 30)) * tuT - t * 10;
	const tuY = -280 + (AY - 60 + 280) * tuT + t * 6;
	const smoke = (x: number, y: number, k: number) =>
		Array.from({length: 7}).map((_, i) => <circle key={`${k}${i}`} cx={x + i * 26 * (k % 2 ? 1 : -1)} cy={y - i * 18} r={16 + i * 7} fill="#5a5f66" opacity={0.5 - i * 0.06} />);
	const [ax, ay] = toScr(cam, AX, AY - 70);
	const [tx, ty] = toScr(cam, tuX, tuY - 90);
	return (
		<AbsoluteFill>
			<Stage16 bg="#5fa3e6">
				<SkyBox id="z6s1" kind="high" />
				<g transform={`translate(${shx},${shy})`}>
					<g transform={camT(cam)}>
						<CloudField dx={f * 3} n={6} y0={60} y1={560} s={0.55} seed={3} op={0.9} />
						<CloudSea y={880} dx={f * 7} />
						{parts && smoke(AX + front!.dx + 120, AY + front!.dy, 1)}
						{parts && smoke(AX + tail!.dx - 150, AY + tail!.dy, 2)}
						<g transform={`translate(${AX},${AY})`}>
							<An24 f={f} s={1} broken={parts} front={front} tail={tail} wing={wing} />
						</g>
						<Debris f={f} x={AX + 20} y={AY - 30} t={t / 40} n={18} seed={5} spread={1.6} />
						{f >= tu && (
							<g transform={`translate(${tuX},${tuY}) rotate(${-24 - t * 0.2})`}>
								{t > 0 && smoke(240, 10, 3)}
								<Tu16 s={0.95} />
							</g>
						)}
					</g>
				</g>
				<Flash f={f - hit} len={12} color="#fff6e0" />
			</Stage16>
			{f >= hit && f < hit + 8 && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - (f - hit) / 8)}} />}
			<Plaque f={f} at={alt} x={1560} y={150} text="5 220 М" sub="ВЫСОТА" color={YEL} size={64} />
			{f >= an && f < hit && <NameTag f={f} at={an} x={ax} y={ay} name="АН-24" sub="ПАССАЖИРСКИЙ" color="#2f6fb8" size={38} />}
			{f >= hit - 18 && f < hit && <NameTag f={f} at={hit - 18} x={tx} y={ty} name="ТУ-16" sub="БОМБАРДИРОВЩИК" color={RED} size={38} />}
		</AbsoluteFill>
	);
};

// ============================================================ 2. a student falls in a piece of the plane — 8 minutes — and lives =====
export const S02: React.FC = () => {
	const n = 2;
	const f = useCurrentFrame();
	const st = w(n, 'студентка');
	const eight = w(n, 'восемь') - 4;
	const lives = w(n, 'выживает');
	const rot = -14 + Math.sin(f / 26) * 10;
	const frozen = f >= lives;
	const ff = frozen ? lives : f;
	const mins = Math.min(8, Math.max(0, (f - eight) / 30) * 2.2);
	return (
		<AbsoluteFill>
			<Stage16 bg="#5fa3e6">
				<SkyBox id="z6s2" kind="high" />
				<CloudField dx={ff * 2} dy={-ff * 26} n={9} s={0.8} seed={7} />
				<WindLines f={ff} k={0.55} speed={70} />
				<g transform={`translate(${900},${520 + Math.sin(ff / 12) * 10}) rotate(${rot})`}>
					<TailPiece s={1.25}>
						<g transform="translate(70,40)">
							<SeatRow n={1} s={0.62} c="#5a6a8a" d="#4a5a78">
								<Sitting who="larisa" id="z6s2l" x={0} y={-40} scale={0.34} face={{eyes: 'closed', mouth: 'tight', brows: 'worried'}} armL={{target: [-120, -480], bend: 1}} armR={{target: [120, -480], bend: -1}} />
							</SeatRow>
						</g>
					</TailPiece>
				</g>
				{f >= eight && (
					<g transform={`translate(1520,${380}) scale(${pop(f, eight, 12)})`}>
						<Stopwatch x={0} y={0} r={120} t={(mins % 1 === 0 && mins >= 8 ? 0.9999 : mins / 8.0001) * 1} label={`${Math.floor(mins)} МИН`} color={RED} />
					</g>
				)}
			</Stage16>
			<NameTag f={f} at={st} x={1010} y={300} name="СТУДЕНТКА, 20 ЛЕТ" color="#d8505a" size={40} to={lives - 8} />
			<Big f={f} at={lives} text="ВЫЖИЛА" color="#7cf09a" y={180} size={130} />
		</AbsoluteFill>
	);
};

// ============================================================ 5. Story 1: Перу, Christmas Eve 1971; Джулиана, 17, flies with her mum to her dad =====
const Present: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-70} y={-90} width={140} height={90} rx={8} fill="#e8352e" />
		<rect x={-12} y={-90} width={24} height={90} fill="#ffd34a" />
		<rect x={-70} y={-56} width={140} height={20} fill="#ffd34a" />
		<path d="M 0,-90 C -40,-130 -60,-100 0,-90 C 60,-100 40,-130 0,-90 Z" fill="#ffd34a" />
	</g>
);
const XmasTree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-14} y={-40} width={28} height={40} fill="#6a4a2a" />
		{[0, 1, 2].map((k) => (
			<path key={k} d={`M 0,${-260 + k * 60} L ${90 + k * 20},${-120 + k * 50} L ${-90 - k * 20},${-120 + k * 50} Z`} fill={k % 2 ? '#2f7a3f' : '#3a8a4a'} />
		))}
		<path d="M 0,-290 l 8,18 l 20,2 l -15,13 l 5,20 l -18,-10 l -18,10 l 5,-20 l -15,-13 l 20,-2 Z" fill="#ffd34a" />
		{[
			[-40, -160, '#e8352e'],
			[30, -120, '#2f86e0'],
			[-20, -80, '#ffd34a'],
			[50, -60, '#e8352e'],
			[-60, -40, '#2f86e0'],
		].map(([cx, cy, c], k) => (
			<circle key={k} cx={cx as number} cy={cy as number} r={12} fill={c as string} />
		))}
	</g>
);
export const S05: React.FC = () => {
	const n = 5;
	const f = useCurrentFrame();
	const out = w(n, 'семнадцатилетняя') - 4;
	const name = w(n, 'джулиана');
	const mom = w(n, 'мамой');
	const dad = w(n, 'папе') - 2;
	const cs = interpolate(f, [out, len(n)], [1.06, 1], clamp);
	return (
		<AbsoluteFill>
			{f >= out - 2 && (
				<Stage16 bg="#dfe3e6">
					<g transform={`translate(960,540) scale(${cs}) translate(-960,-540)`}>
						<CabinView id="z6s5c" f={f} />
						{/* the front row: Джулиана at the window, her mum beside her */}
						<SeatRow x={560} y={1010} s={1.45} n={3} c="#3d5a8a" d="#2f4a75">
							<Sitting who="juliane" id="z6s5j" x={-150} y={-40} scale={0.56} face={{eyes: 'open', mouth: 'smile', brows: 'neutral', look: [0.5, -0.1]}} armR={{target: [70, -330], bend: -1}} />
							<Sitting who="maria" id="z6s5m" x={0} y={-40} scale={0.5} face={{eyes: 'happy', mouth: 'smile', look: [-0.5, 0]}} armL={{target: [-60, -330], bend: 1}} armR={{target: [60, -330], bend: -1}} />
						</SeatRow>
						<Present x={560} y={895} s={0.9} />
					</g>
				</Stage16>
			)}
			{f >= out - 2 && <NameTag f={f} at={name} x={343} y={370} name="ДЖУЛИАНА, 17" color="#2f86e0" />}
			{f >= out - 2 && <NameTag f={f} at={mom} x={560} y={430} name="МАМА" color="#5f8a6a" size={38} />}
			{f >= out - 2 && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<Memory id="z6s5d" x={1420} y={420} w={720} h={520} p={pop(f, dad, 14)} tail={[620, 340]}>
						<rect x={-400} y={-300} width={800} height={600} fill="#e8f0e0" />
						<rect x={-400} y={120} width={800} height={200} fill="#c8a878" />
						<XmasTree x={-150} y={150} s={1} />
						<P who="hans" id="z6s5h" x={120} y={240} scale={0.36} face={{eyes: 'happy', mouth: 'grin', glasses: true}} armL={{target: [-150, -760], bend: 1}} armR={{target: [150, -760], bend: -1}} />
					</Memory>
				</svg>
			)}
			{f >= dad + 8 && <NameTag f={f} at={dad + 8} x={1530} y={150} name="ПАПА" sub="ЖДЁТ НА РОЖДЕСТВО" color="#c8a040" size={38} />}
			<StoryCard f={f} n={1} place="peru" name="ПЕРУ" date="24.12.1971" pinAt={w(n, 'перу')} dateAt={w(n, 'канун')} out={out} />
		</AbsoluteFill>
	);
};

// ============================================================ 6. the storm; the lightning; the plane comes apart over 3 km =====
export const S06: React.FC = () => {
	const n = 6;
	const f = useCurrentFrame();
	const storm = w(n, 'грозу');
	const hitAt = w(n, 'бьёт') + 2;
	const km = w(n, 'больше');
	const brk = w(n, 'разваливается') + 4;
	const t = Math.max(0, f - brk);
	const PX = 900;
	const PY = 520 + Math.sin(f / 5) * 12;
	const rot = Math.sin(f / 7) * 4 + (f > hitAt ? 3 : 0);
	const fire = lin(f, hitAt, hitAt + 20);
	const flicker = (f > 30 && f < 34) || (f > storm + 6 && f < storm + 9) ? 0.6 : 0;
	const parts = t > 0;
	const [shx, shy] = shake(f, hitAt, 1, 20);
	const [bx, by] = shake(f, brk, 1.4, 26);
	return (
		<AbsoluteFill>
			<Stage16 bg="#1b2233">
				<SkyBox id="z6s6" kind="storm" />
				<Bolt x0={300} y0={-40} x1={420} y1={420} k={flicker} seed={3} w={6} />
				<CloudField dx={f * 4} n={7} s={0.9} seed={11} c="#3a4458" d="#2a3244" />
				<g transform={`translate(${shx + bx},${shy + by})`}>
					<g transform={`translate(${PX},${PY}) rotate(${rot})`}>
						<Electra
							f={f}
							s={1.1}
							fire={fire}
							broken={parts}
							front={parts ? {dx: t * 1.4, dy: 0.012 * t * t + t * 0.4, rot: t * 0.6} : undefined}
							tail={parts ? {dx: -t * 1.2, dy: 0.014 * t * t, rot: -t * 0.8} : undefined}
							wing={parts ? {dx: -t * 0.6, dy: 0.01 * t * t - t, rot: t * 1.6} : undefined}
						/>
					</g>
					<Debris f={f} x={PX} y={PY} t={t / 36} n={16} seed={9} spread={1.4} />
				</g>
				<Bolt x0={1240} y0={-40} x1={PX + 40} y1={PY + 30} k={f >= hitAt - 2 && f < hitAt + 8 ? 1 : 0} seed={7} w={12} />
				<CloudField dx={f * 9} n={4} s={1.4} seed={13} c="#2e3648" d="#232a3a" op={0.85} y0={600} y1={1100} />
				<Rain f={f} k={0.45} />
			</Stage16>
			{(flicker > 0 || (f >= hitAt - 2 && f < hitAt + 6)) && <AbsoluteFill style={{background: '#dfeaff', opacity: f >= hitAt - 2 ? 0.7 : 0.25}} />}
			<Chip f={f} at={storm} x={330} y={170} text="⛈ ГРОЗА" color="#5a6a8a" size={48} />
			<Chip f={f} at={hitAt} x={1180} y={170} text="⚡ МОЛНИЯ" color="#e0a020" size={52} />
			<Plaque f={f} at={km} x={1580} y={330} text="> 3 КМ" sub="ВЫСОТА" color={YEL} size={60} />
		</AbsoluteFill>
	);
};

// ============================================================ 7. she falls strapped to her row of seats; below — the jungle =====
// the jungle seen from high above: a green floor that rises into the frame (p 0…1)
const JungleBelow: React.FC<{p: number; f: number}> = ({p, f}) => {
	if (p <= 0) return null;
	const top = 1180 - p * 640;
	return (
		<g>
			<rect x={-100} y={top} width={2120} height={1400} fill="#2f6a3a" />
			<rect x={-100} y={top - 40} width={2120} height={60} fill="#9fc8b0" opacity={0.6} />
			{Array.from({length: 7}).map((_, j) =>
				Array.from({length: 26}).map((_, i) => {
					const r = 10 + j * 8;
					const x = i * 84 + (j % 2) * 42 - 80 + ((f * 0.5) % 84);
					const y = top + 20 + j * j * 14;
					return <circle key={`${j}-${i}`} cx={x} cy={y} r={r} fill={(i + j) % 3 ? '#3a7a44' : '#25592f'} />;
				}),
			)}
		</g>
	);
};
export const S07: React.FC = () => {
	const n = 7;
	const f = useCurrentFrame();
	const seat = w(n, 'кресле') - 4;
	const belt = w(n, 'пристёгнута');
	const below = w(n, 'внизу') - 6;
	const pb = sm(f, below, below + 40);
	const rot = Math.sin(f / 20) * 22;
	const y = 470 - pb * 120 + Math.sin(f / 9) * 8;
	return (
		<AbsoluteFill>
			<Stage16 bg="#46566e">
				<SkyBox id="z6s7" kind="storm" />
				<rect x={-100} y={-100} width={2120} height={1300} fill="#8aa0b8" opacity={pb * 0.8} />
				<CloudField dx={f} dy={-f * 30} n={8} s={0.9} seed={17} c={pb > 0.5 ? '#e8eef4' : '#5a6478'} d={pb > 0.5 ? '#c8d4e0' : '#46506a'} />
				<JungleBelow p={pb} f={f} />
				<WindLines f={f} k={0.5} speed={80} />
				<g transform={`translate(960,${y}) rotate(${rot}) scale(${0.85 - pb * 0.15})`}>
					<SeatRow x={0} y={150} s={1.2} n={3} c="#3d5a8a" d="#2f4a75">
						<Sitting
							who="juliane"
							id="z6s7j"
							x={-150}
							y={-40}
							scale={0.56}
							face={{eyes: f < belt ? 'closed' : 'wide', mouth: f < belt ? 'tight' : 'o', brows: 'worried', look: [0, 0.6]}}
							armL={{target: [-150, -520], bend: 1}}
							armR={{target: [110, -330], bend: -1}}
						/>
					</SeatRow>
					{/* the seat belt over her lap, lit up when it is named */}
					<rect x={-150 * 1.2 - 70} y={150 - 40 * 1.2 - 34} width={140} height={22} rx={8} fill="#c8a040" stroke={f >= belt ? '#ffe27a' : '#8a6a20'} strokeWidth={f >= belt ? 8 : 3} />
					<rect x={-150 * 1.2 - 16} y={150 - 40 * 1.2 - 38} width={32} height={30} rx={4} fill="#c8ccd0" />
				</g>
			</Stage16>
			<Chip f={f} at={seat} x={1440} y={250} text="ПРЯМО В КРЕСЛЕ" color="#3d5a8a" size={50} />
			<Chip f={f} at={belt} x={1440} y={360} text="ПРИСТЁГНУТА" color="#e0a020" size={50} />
			<Chip f={f} at={w(n, 'джунгли') - 4} x={960} y={160} text="🌳 СПЛОШНЫЕ ДЖУНГЛИ" color={GREEN} size={56} />
		</AbsoluteFill>
	);
};

// ============================================================ 8. she wakes on the ground: the collarbone, the wound; nobody; 92 → 1 =====
export const S08: React.FC = () => {
	const n = 8;
	const f = useCurrentFrame();
	const wake = w(n, 'приходит');
	const coll = w(n, 'сломана');
	const wound = w(n, 'руке');
	const around = w(n, 'вокруг');
	const num = w(n, 'девяноста');
	const only = w(n, 'только') - 4;
	const awake = f >= wake + 6;
	const s = interpolate(f, [around, around + 50], [1.35, 1], {...clamp, easing: E});
	const cam: Cam = {s, cx: interpolate(f, [around, around + 50], [760, 960], {...clamp, easing: E}), cy: interpolate(f, [around, around + 50], [640, 540], {...clamp, easing: E})};
	const look = f < around ? [0.2, 0.3] : [Math.sin((f - around) / 14) * 0.9, -0.1];
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f5a3a">
				<g transform={camT(cam)}>
					<Jungle id="z6s8" f={f} ground={860} seed={2} light={0.8} />
					{/* the seat row lying on its back, broken */}
					<g transform="translate(1250,880) rotate(14)">
						<SeatRow x={0} y={0} s={0.8} n={3} c="#3d5a8a" d="#2f4a75" />
					</g>
					<Debris f={0} x={1150} y={860} t={0.6} n={10} seed={21} spread={1.2} />
					<Sitting
						who="juliane"
						id="z6s8j"
						x={720}
						y={858}
						scale={0.5}
						legs="hug"
						face={{eyes: awake ? 'open' : 'closed', mouth: awake ? 'o' : 'tight', brows: 'worried', look: look as [number, number], blink: awake ? 0 : 1}}
						armL={{target: [-60, -300], bend: 1}}
						armR={{target: [70, -470], bend: -1}}
						headTilt={awake ? 0 : 14}
					/>
					{/* the wound on her arm */}
					{f >= wound && <ellipse cx={684} cy={830} rx={12} ry={18} fill="#b02a24" opacity={lin(f, wound, wound + 8)} />}
					<JungleFrame f={f} k={1.1} />
				</g>
				<Xray x={1560} y={380} p={pop(f, coll, 12) * (1 - lin(f, num - 14, num - 4))} part="collar" crack={lin(f, coll + 10, coll + 26)} label="КЛЮЧИЦА" s={0.9} />
			</Stage16>
			<Chip f={f} at={wound} x={560} y={260} text="ГЛУБОКАЯ РАНА" color={RED} size={46} to={num - 10} />
			{f >= num && (
				<div style={{position: 'absolute', left: 960, top: 300, transform: `translate(-50%,-50%) scale(${pop(f, num, 12)})`, display: 'flex', gap: 30, alignItems: 'center'}}>
					<div style={{background: 'rgba(14,16,24,0.9)', color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 84, padding: '10px 34px', borderRadius: 20, whiteSpace: 'nowrap'}}>
						92 <span style={{fontSize: 40}}>НА БОРТУ</span>
					</div>
					{f >= only && (
						<div
							style={{
								transform: `scale(${pop(f, only, 12)})`,
								background: GREEN,
								color: '#fff',
								fontFamily: HEAVY,
								fontWeight: 900,
								fontSize: 84,
								padding: '10px 34px',
								borderRadius: 20,
								whiteSpace: 'nowrap',
								border: '6px solid #fff',
							}}
						>
							1 <span style={{fontSize: 40}}>ЖИВА</span>
						</div>
					)}
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 9. the biggest search in Peru's history; the canopy hides even the wreck =====
export const S09: React.FC = () => {
	const n = 9;
	const f = useCurrentFrame();
	const big = w(n, 'самые');
	const dense = w(n, 'густые') - 6;
	const heli = w(n, 'вертолётов');
	const none = w(n, 'не');
	const man = w(n, 'человеке') - 10;
	const s = interpolate(f, [dense, dense + 40], [1, 1.45], {...clamp, easing: E});
	const cone = lin(f, heli, heli + 12) * (1 - lin(f, man, man + 10));
	return (
		<AbsoluteFill>
			<Stage16 bg="#1d4426">
				<g transform={`translate(960,540) scale(${s}) translate(-960,-540)`}>
					<CanopyTop dx={f * 1.2} dy={f * 0.4} seed={4} />
					{/* the view from a helicopter: a cone of looking that finds only leaves */}
					{cone > 0 && <path d="M 1180,330 L 820,760 L 1180,820 Z" fill="#ffffff" opacity={0.18 * cone} />}
					<HeliTop x={-200 + f * 5.2} y={330} s={0.8} ang={6} f={f} />
					<HeliTop x={2200 - f * 4} y={620} s={0.65} ang={190} f={f + 7} c="#d8d8d0" />
					{f > 120 && <HeliTop x={-300 + (f - 120) * 6} y={880} s={0.6} ang={-8} f={f + 3} c="#5f6f46" />}
				</g>
				{/* a look under the leaves: she is down there, too small to see */}
				<Inset id="z6s9i" x={1380} y={700} r={220} p={pop(f, man, 14)} s={0.42} bg="#2f5a3a">
					<g transform="translate(-960,-700)">
						<Jungle id="z6s9j" f={f} ground={880} seed={6} light={1} />
						<P who="juliane" id="z6s9p" x={960} y={880} scale={0.42} face={{eyes: 'open', mouth: 'flat', brows: 'worried', look: [0, -1]}} armR={{target: [80, -620], bend: -1}} />
					</g>
				</Inset>
			</Stage16>
			<Plaque f={f} at={big} x={980} y={150} text="САМЫЕ БОЛЬШИЕ ПОИСКИ" sub="В ИСТОРИИ ПЕРУ" color={YEL} size={54} />
			{f >= none && <Chip f={f} at={none} x={980} y={290} text="👁 НЕ ВИДНО ДАЖЕ ОБЛОМКОВ" color={RED} size={46} />}
		</AbsoluteFill>
	);
};

// ============================================================ 11. the father's advice: find a stream, follow it down; the water leads to people =====
export const S11: React.FC = () => {
	const n = 11;
	const f = useCurrentFrame();
	const mem = w(n, 'вспоминает') - 4;
	const dad = w(n, 'учил');
	const say = w(n, 'найди') - 4;
	const map = w(n, 'впадает') - 16;
	const pm = pop(f, mem, 14) * (1 - lin(f, map - 6, map + 6));
	const mp = lin(f, map, map + 10);
	const wp = interpolate(f, [map + 6, w(n, 'речку'), w(n, 'реку'), w(n, 'люди')], [0, 0.32, 0.62, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f5a3a">
				<Jungle id="z6s11" f={f} ground={900} seed={8} />
				<P who="juliane" id="z6s11j" x={420} y={1240} scale={0.86} face={{eyes: 'open', mouth: 'flat', brows: 'worried', look: [0.8, -0.6]}} armR={{target: [40, -560], bend: -1}} headTilt={-6} />
				<Memory id="z6s11m" x={1220} y={430} w={1100} h={640} p={pm} tail={[520, 230]}>
					<g transform="translate(-960,-560)">
						<Jungle id="z6s11mj" f={f} ground={820} seed={9} light={0.6} mist={0.2} />
						<RiverWater id="z6s11r" f={f} wl={840} />
						<P who="hans" id="z6s11h" x={760} y={850} scale={0.5} face={{eyes: 'open', mouth: f >= say ? 'open' : 'smile', glasses: true, look: [0.7, 0]}} armR={{target: [380, -420], bend: -1}} />
						<path d="M 1000,900 L 1300,900" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={lin(f, say + 10, say + 20)} />
						<path d="M 1270,870 L 1310,900 L 1270,930" stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lin(f, say + 10, say + 20)} />
					</g>
				</Memory>
				{mp > 0 && (
					<g opacity={mp}>
						<rect x={0} y={0} width={1920} height={1080} fill="#f4ecd8" />
						<WaterMap p={wp} f={f} x={60} y={90} s={0.96} />
					</g>
				)}
			</Stage16>
			{pm > 0.3 && <NameTag f={f} at={dad} x={1020} y={118} name="ПАПА — БИОЛОГ" color="#c8a040" size={40} />}
			{pm > 0.3 && f >= say && (
				<div
					style={{
						position: 'absolute',
						left: 1460,
						top: 330,
						transform: `translate(-50%,-50%) scale(${pop(f, say, 12)})`,
						background: '#fff',
						border: `6px solid ${INK}`,
						borderRadius: 24,
						padding: '10px 26px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 38,
						color: INK,
						whiteSpace: 'nowrap',
						textAlign: 'center',
						lineHeight: 1.15,
					}}
				>
					НАЙДИ РУЧЕЙ —<br />
					<span style={{color: '#2f86e0'}}>ИДИ ВНИЗ ПО ТЕЧЕНИЮ</span>
				</div>
			)}
			{mp > 0.5 && (
				<>
					<Chip f={f} at={map + 8} x={420} y={300} text="РУЧЕЙ" color="#3a8ac8" size={46} />
					<Chip f={f} at={w(n, 'речку')} x={620} y={470} text="РЕЧКА" color="#3a8ac8" size={50} />
					<Chip f={f} at={w(n, 'реку')} x={1180} y={600} text="РЕКА" color="#2a6aa8" size={56} />
					<Chip f={f} at={w(n, 'люди') - 4} x={1740} y={520} text="ЛЮДИ" color={GREEN} size={60} />
				</>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 12. she wades and swims down the stream; the sweets run out; the larvae =====
const Larvae: React.FC<{f: number; n: number; x: number; y: number; spread?: number; fall?: number}> = ({f, n, x, y, spread = 40, fall = 0}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const a = i * 2.4;
			const px = x + Math.cos(a) * spread * (0.4 + (i % 3) * 0.3);
			const py = y + Math.sin(a) * spread * 0.5 + fall * (i % 4) * 30;
			return <path key={i} d={`M ${px - 9},${py} q 4,${-6 + Math.sin(f / 3 + i) * 4} 9,0 t 9,0`} stroke="#f4f0dc" strokeWidth={6} fill="none" strokeLinecap="round" />;
		})}
	</g>
);
// a fly that circles
const Fly: React.FC<{f: number; x: number; y: number; r?: number}> = ({f, x, y, r = 60}) => {
	const fx = x + Math.cos(f / 6) * r;
	const fy = y + Math.sin(f / 4) * r * 0.5;
	return (
		<g>
			<ellipse cx={fx} cy={fy} rx={10} ry={7} fill="#22252b" />
			<ellipse cx={fx - 4} cy={fy - 8} rx={8} ry={5} fill="#cfe8ff" opacity={0.7} transform={`rotate(${Math.sin(f * 2) * 30} ${fx} ${fy})`} />
		</g>
	);
};
export const S12: React.FC = () => {
	const n = 12;
	const f = useCurrentFrame();
	const wade = w(n, 'бредёт');
	const deep = w(n, 'глубоко');
	const swim = w(n, 'плывёт') - 6;
	const candy = w(n, 'конфеты') - 4;
	const gone = w(n, 'кончаются');
	const wound = w(n, 'рану') - 6;
	const swimming = f >= swim && f < swim + 90;
	const wl = 720 - lin(f, deep, swim) * 120 + lin(f, swim + 80, swim + 100) * 120;
	const jx = 760 + Math.sin(f / 30) * 20;
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f5a3a">
				<Jungle id="z6s12" f={f} dx={f * 3} ground={null} seed={10} />
				<RiverWater id="z6s12r" f={f} wl={wl} />
				<defs>
					<clipPath id="z6s12clip">
						<rect x={-100} y={-200} width={2200} height={swimming ? wl + 210 : 2000} />
					</clipPath>
				</defs>
				<g clipPath="url(#z6s12clip)">
					<P
						who="juliane"
						id="z6s12j"
						x={jx}
						y={swimming ? wl + 426 + Math.sin(f / 7) * 6 : 1010}
						scale={0.55}
						walk={swimming ? undefined : f / 4}
						face={{eyes: swimming ? 'narrow' : 'open', mouth: swimming ? 'tight' : 'flat', brows: 'worried', look: [0.6, 0.2]}}
						armL={swimming ? {target: [-260, -700 + Math.sin(f / 6) * 60], bend: 1} : {target: [-150, -330], bend: 1}}
						armR={swimming ? {target: [260, -700 - Math.sin(f / 6) * 60], bend: -1} : {target: [150, -330], bend: -1}}
					/>
				</g>
				<RiverFront f={f} wl={wl} k={0.62} />
				<JungleFrame f={f} k={0.9} seed={3} />
				{f >= candy && f < wound + 2 && (
					<g transform={`translate(1560,${360}) scale(${pop(f, candy, 12) * (1 - lin(f, wound - 8, wound + 2))})`}>
						<circle cx={0} cy={-60} r={170} fill="#ffffff" stroke={INK} strokeWidth={10} />
						<CandyBag x={0} y={20} s={0.9} n={Math.max(0, 6 - Math.floor(lin(f, candy + 6, gone + 20) * 6))} />
					</g>
				)}
				<Inset id="z6s12a" x={1500} y={400} r={230} p={pop(f, wound, 14)} s={1} bg="#f0c09c">
					<rect x={-300} y={-300} width={600} height={600} fill="#e8b48e" />
					<path d="M -300,-60 Q 0,-90 300,-40 L 300,120 Q 0,100 -300,140 Z" fill="#f0c09c" />
					<ellipse cx={0} cy={30} rx={110} ry={54} fill="#9a2a24" />
					<ellipse cx={0} cy={30} rx={84} ry={36} fill="#6a1a16" />
					<Larvae f={f} n={9} x={0} y={30} spread={70} />
					<Fly f={f} x={60} y={-140} r={90} />
				</Inset>
			</Stage16>
			<Chip f={f} at={wade} x={1500} y={170} text="ПО ВОДЕ" color="#3a8ac8" size={48} to={candy - 6} />
			<Chip f={f} at={swim} x={1500} y={280} text="ГДЕ ГЛУБОКО — ПЛЫВЁТ" color="#2a6aa8" size={44} to={candy - 6} />
			{f >= gone + 20 && <Chip f={f} at={gone + 20} x={1560} y={600} text="0" color={RED} size={60} to={wound - 4} />}
			{f >= wound + 10 && <Chip f={f} at={wound + 10} x={1500} y={700} text="ЛИЧИНКИ МУХ" color="#8a5a2a" size={46} />}
		</AbsoluteFill>
	);
};

// ============================================================ 13. day 10: the hut; the motor and the fuel; like the dog — gasoline on the wound =====
const Dog: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={-80} rx={120} ry={60} fill="#c8904a" />
		{[-80, -40, 50, 90].map((lx) => (
			<rect key={lx} x={lx - 12} y={-40} width={24} height={50} rx={10} fill="#a8743e" />
		))}
		<circle cx={130} cy={-140} r={52} fill="#c8904a" />
		<ellipse cx={156} cy={-188} rx={18} ry={34} fill="#8a5a2a" transform="rotate(20 156 -188)" />
		<circle cx={146} cy={-150} r={7} fill="#22252b" />
		<ellipse cx={180} cy={-124} rx={12} ry={9} fill="#22252b" />
		<path d="M -120,-100 q -40,-30 -50,-70" stroke="#c8904a" strokeWidth={16} fill="none" strokeLinecap="round" />
		<rect x={-30} y={-130} width={60} height={30} rx={8} fill="#f4f0e8" />
	</g>
);
export const S13: React.FC = () => {
	const n = 13;
	const f = useCurrentFrame();
	const out = w(n, 'выходит');
	const motor = w(n, 'мотор') - 4;
	const fuel = w(n, 'бензина') - 6;
	const mem = w(n, 'вспоминает') - 4;
	const pour = w(n, 'льёт') - 4;
	const pull = w(n, 'вытаскивает');
	const walkT = lin(f, out, out + 60);
	const jx = -120 + walkT * 700;
	const pm = pop(f, mem, 14) * (1 - lin(f, pour - 8, pour + 2));
	const count = Math.round(lin(f, pull, w(n, 'личинок') + 10) * 30);
	const WL = 800;
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f5a3a">
				<Jungle id="z6s13" f={f} ground={null} seed={12} />
				<RiverWater id="z6s13r" f={f} wl={WL} tone="river" />
				{/* the bank */}
				<path d="M -100,780 L 1000,770 Q 1500,760 2020,790 L 2020,830 L -100,840 Z" fill="#6a5232" />
				<Hut x={1300} y={790} s={1} />
				<Canoe x={900} y={WL + 26} s={0.9} f={0} />
				<FuelCan x={1580} y={786} s={0.6} />
				<P
					who="juliane"
					id="z6s13j"
					x={jx}
					y={800}
					scale={0.46}
					walk={f >= out && walkT < 1 ? f / 4 : undefined}
					face={{eyes: 'open', mouth: walkT >= 1 ? 'o' : 'flat', brows: walkT >= 1 ? 'raised' : 'worried', look: [0.8, -0.1]}}
				/>
				<RiverFront f={f} wl={WL} tone="river" k={0.5} />
				<JungleFrame f={f} k={0.8} seed={5} />
				<Memory id="z6s13m" x={1260} y={330} w={760} h={480} p={pm} tail={[jx, 420]}>
					<rect x={-400} y={-300} width={800} height={600} fill="#e8f0e0" />
					<rect x={-400} y={90} width={800} height={200} fill="#c8a878" />
					<Dog x={-160} y={170} s={0.9} />
					<P
						who="hans"
						id="z6s13h"
						x={170}
						y={220}
						scale={0.32}
						face={{eyes: 'open', mouth: 'smile', glasses: true, look: [-0.8, 0.3]}}
						armL={{target: [-260, -560], bend: 1}}
						itemL={
							<g transform="scale(0.5)">
								<FuelCan x={0} y={60} />
							</g>
						}
					/>
				</Memory>
				<Inset id="z6s13a" x={1320} y={420} r={250} p={pop(f, pour, 14)} s={1} bg="#f0c09c">
					<rect x={-300} y={-300} width={600} height={600} fill="#e8b48e" />
					<path d="M -300,0 Q 0,-30 300,20 L 300,180 Q 0,160 -300,200 Z" fill="#f0c09c" />
					<ellipse cx={0} cy={90} rx={110} ry={50} fill="#9a2a24" />
					<ellipse cx={0} cy={90} rx={84} ry={34} fill="#6a1a16" />
					<Larvae f={f} n={Math.max(0, 9 - Math.floor(count / 3.4))} x={0} y={90} spread={66} />
					<Larvae f={f} n={Math.min(8, Math.floor(count / 3.7))} x={0} y={170} spread={110} fall={1} />
					<g transform={`translate(70,${-90}) rotate(${-46 + Math.sin(f / 5) * 4})`}>
						<FuelCan x={0} y={0} s={0.7} />
					</g>
					{f >= pour + 10 &&
						[0, 1, 2, 3, 4].map((k) => {
							const t = ((f + k * 6) % 30) / 30;
							return <ellipse key={k} cx={40 - t * 30} cy={-60 + t * 140} rx={8} ry={14} fill="#e8d870" opacity={0.85 * (1 - t)} />;
						})}
				</Inset>
			</Stage16>
			<Chip f={f} at={motor} x={660} y={640} text="МОТОР" color="#2c3a5a" size={46} to={mem - 6} />
			<Chip f={f} at={fuel} x={1580} y={640} text="БЕНЗИН" color={RED} size={46} to={mem - 6} />
			{pm > 0.3 && <NameTag f={f} at={mem + 10} x={1390} y={130} name="КАК ПАПА ЛЕЧИЛ СОБАКУ" color="#c8a040" size={36} />}
			{f >= pull && (
				<div
					style={{
						position: 'absolute',
						left: 1320,
						top: 760,
						transform: `translate(-50%,-50%) scale(${pop(f, pull, 12)})`,
						background: '#8a5a2a',
						color: '#fff',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 50,
						padding: '8px 26px',
						borderRadius: 16,
						whiteSpace: 'nowrap',
						border: '5px solid #fff',
					}}
				>
					≈ {count} ЛИЧИНОК
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 14. the loggers come back; 7 hours by canoe; the hospital; 11 days alone =====
export const S14: React.FC = () => {
	const n = 14;
	const f = useCurrentFrame();
	const come = w(n, 'возвращаются') - 10;
	const boat = w(n, 'семь') - 8;
	const hosp = w(n, 'больницу') - 4;
	const eleven = w(n, 'одиннадцать') - 6;
	const phase = f < boat ? 0 : f < eleven ? 1 : 2;
	const WL = 800;
	const arrive = sm(f, come, come + 50);
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f5a3a">
				{phase === 0 && (
					<g>
						<Jungle id="z6s14a" f={f} ground={null} seed={12} />
						<RiverWater id="z6s14ar" f={f} wl={WL} tone="river" />
						<path d="M -100,780 L 1000,770 Q 1500,760 2020,790 L 2020,830 L -100,840 Z" fill="#6a5232" />
						<Hut x={1300} y={790} s={1} />
						<Sitting
							who="juliane"
							id="z6s14j"
							x={760}
							y={790}
							scale={0.4}
							legs="hug"
							face={{eyes: f > come + 30 ? 'wide' : 'narrow', mouth: f > come + 30 ? 'o' : 'flat', brows: 'worried', look: [0.9, 0]}}
							armL={{target: [-30, -300], bend: 1}}
							armR={{target: [30, -300], bend: -1}}
						/>
						<Canoe x={2300 - arrive * 900} y={WL + 34} s={0.9} f={f} flip>
							<P who="logger1" id="z6s14l1" x={-120} y={91} scale={0.3} hideLegs face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [0.8, 0]}} />
							<P who="logger2" id="z6s14l2" x={20} y={91} scale={0.3} hideLegs face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [0.8, 0]}} />
							<P who="logger3" id="z6s14l3" x={150} y={91} scale={0.3} hideLegs face={{eyes: 'open', mouth: 'flat', look: [0.8, 0]}} />
						</Canoe>
						<RiverFront f={f} wl={WL} tone="river" k={0.5} />
						<JungleFrame f={f} k={0.8} seed={7} />
					</g>
				)}
				{phase === 1 && (
					<g>
						<Jungle id="z6s14b" f={f} dx={f * 9} ground={null} seed={14} mist={0.6} />
						<RiverWater id="z6s14br" f={f * 2} wl={720} tone="river" deep={3} />
						<Canoe x={900} y={754 + Math.sin(f / 6) * 4} s={1.3} f={f} flip>
							<P who="logger1" id="z6s14m1" x={-180} y={91} scale={0.3} hideLegs face={{eyes: 'open', mouth: 'flat', look: [-0.8, 0]}} />
							<P who="juliane" id="z6s14mj" x={-20} y={69} scale={0.34} hideLegs face={{eyes: 'open', mouth: 'smile', brows: 'neutral', look: [-0.8, 0]}} />
							<P who="logger2" id="z6s14m2" x={150} y={91} scale={0.3} hideLegs face={{eyes: 'open', mouth: 'smile', look: [-0.8, 0]}} />
						</Canoe>
						{/* the wake */}
						{[0, 1, 2].map((k) => (
							<path key={k} d={`M ${1260 + k * 80},${770 + k * 6} q 60,10 120,0`} stroke="#e8f0d8" strokeWidth={6} fill="none" opacity={0.6 - k * 0.15} />
						))}
						<RiverFront f={f * 2} wl={720} tone="river" k={0.4} />
					</g>
				)}
				{phase === 2 && (
					<g>
						<Jungle id="z6s14c" f={f} ground={900} seed={2} light={1} />
						<rect x={0} y={0} width={1920} height={1080} fill="#0c1a10" opacity={0.45} />
						<JungleFrame f={f} k={1} />
					</g>
				)}
			</Stage16>
			{phase === 0 && <NameTag f={f} at={w(n, 'лесорубы') - 4} x={2300 - arrive * 900 - 10} y={560} name="ЛЕСОРУБЫ" color="#c86a3a" size={42} />}
			{phase === 1 && <Plaque f={f} at={boat + 8} x={760} y={180} text="7 ЧАСОВ" sub="НА ЛОДКЕ ДО ДЕРЕВНИ" color={YEL} size={64} />}
			{phase === 1 && <Chip f={f} at={hosp} x={1400} y={200} text="✚ БОЛЬНИЦА" color={RED} size={54} />}
			{phase === 2 && <Big f={f} at={eleven + 4} text="11 ДНЕЙ" y={420} size={190} />}
			{phase === 2 && <Big f={f} at={w(n, 'одна')} text="ОДНА В ДЖУНГЛЯХ" y={600} size={84} color={YEL} />}
		</AbsoluteFill>
	);
};
export const _S1 = {BigBirch, Leaf, headY, Flash};
