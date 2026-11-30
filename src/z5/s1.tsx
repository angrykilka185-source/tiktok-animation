// «Каково это — утонуть» — shots 1–2 (the hook: beer on the pier, a dive into unknown water, «Стоп, Гога!»), 5–9 and 11
// (where people drown; it is not like in the films: no shouting, no waving, the head back, the mouth at the water, 20–60
// seconds; «Ты в порядке?»), 12 (mistake one: beer), 15–16 and 18 (mistake two: diving head first into unknown water —
// what may be under it; Гога was lucky; walk in feet first).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {StopChobi} from './chobiKit';
import {arm, armTo, Bank, Beach, BeerCan, Chip, FarShore, Friend, HEAVY, INK, Pier, RED, Ripples, Sister, shoreY, Sky, Splash, Stage16, StormSea, Stopwatch, surfY, Vig, WaterBody, WaterFront, WL, YEL, You} from './kit';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const ss = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const DECK = WL - 70; // the pier's deck
type Face = {eyes?: string; mouth?: string; brows?: string; look?: [number, number]};
const PIER_END = 1000;

// the lake with the pier (the same in shots 1, 2, 12, 15, 18)
const Lake: React.FC<{f: number; id: string; children?: React.ReactNode; front?: React.ReactNode; pier?: boolean}> = ({f, id, children, front, pier = true}) => (
	<Stage16 bg="#8fc8ee">
		<Sky id={id} f={f} />
		<FarShore />
		<WaterBody id={`${id}-w`} f={f} />
		{pier && <Pier x1={PIER_END} deck={DECK} />}
		{children}
		<WaterFront f={f} k={0.5} />
		{front}
	</Stage16>
);
// Гога's arms: holding a can at his mouth / lowered with it; both up over the head for the dive
const CAN = <BeerCan s={1.3} open />;
const DRINK = arm([118, -346], [96, -470], {fist: true, item: CAN, itemAng: -150});
const HOLD = arm([112, -318], [128, -400], {fist: true, item: CAN, itemAng: 0});
const DIVE_R = arm([70, -470], [30, -580]);
const DIVE_L = arm([-70, -470], [-30, -580]);
// where Гога is in the dive (t 0…1 from the end of the pier into the water): feet point, rotation (degrees)
const divePose = (t: number) => {
	const x = interpolate(t, [0, 1], [PIER_END - 40, 1330]);
	const y = DECK - 6 - 140 * 4 * t * (1 - t) + t * 260;
	const rot = interpolate(t, [0, 0.35, 1], [0, 40, 120]);
	return {x, y, rot};
};
const Diver: React.FC<{f: number; t: number; face?: Face}> = ({f, t, face}) => {
	const {x, y, rot} = divePose(t);
	const s = 0.55;
	const cy = y - 300 * s;
	return (
		<g transform={`rotate(${rot} ${x} ${cy})`}>
			<You x={x} y={y} s={s} f={f} outfit="none" face={face ?? {eyes: 'narrow', mouth: 'smile', brows: 'raised'}} armL={DIVE_L} armR={DIVE_R} />
		</g>
	);
};

// ============================================================ 1. a hot day; beer on the pier; the run; the dive =====
export const S01: React.FC = () => {
	const n = 1;
	const f = useCurrentFrame();
	const drink = w(n, 'выпивает') - 4;
	const pair = w(n, 'пару') - 2;
	const run = w(n, 'разбегается') - 4;
	const jump = w(n, 'прыгает') - 6;
	const unknown = w(n, 'незнакомом') - 4;
	const runT = ss((f - run) / (jump - run));
	const gx = interpolate(runT, [0, 1], [330, PIER_END - 40]);
	const diveT = interpolate(f, [jump, jump + 26], [0, 1], clamp);
	const inWater = f >= jump + 22;
	return (
		<AbsoluteFill>
			<Lake
				f={f}
				id="u1"
				front={
					<>
						<Splash x={1320} y={WL} p={(f - (jump + 22)) / 24} s={1.3} />
						<Ripples x={1320} y={WL + 4} p={(f - (jump + 26)) / 50} />
					</>
				}
			>
				{/* the empty cans on the deck */}
				{f >= pair && (
					<g transform={`translate(230,${DECK - 40}) rotate(80) scale(${pop(f, pair, 12)})`}>
						<BeerCan s={1} />
					</g>
				)}
				<g transform={`translate(170,${DECK - 40})`}>
					<BeerCan s={1} />
				</g>
				{f < jump ? (
					<You
						x={gx}
						y={DECK - 6}
						s={0.55}
						f={f}
						outfit="none"
						walk={f >= run ? ((gx - 330) / 26) * 1 : undefined}
						face={{eyes: f < run ? 'narrow' : 'open', mouth: 'smile', brows: 'raised', look: [0.6, 0]}}
						armR={f < run ? (f < drink + 50 ? armTo(1, f, drink, HOLD, DRINK, 8) : armTo(1, f, drink + 50, DRINK, HOLD, 8)) : armTo(1, f, run, HOLD, 'down', 6)}
						armL="down"
					/>
				) : (
					!inWater && <Diver f={f} t={diveT} />
				)}
				{inWater && f < jump + 40 && (
					<g opacity={1 - (f - jump - 22) / 18}>
						<Diver f={f} t={1} />
					</g>
				)}
			</Lake>
			<Chip f={f} at={drink + 4} x={570} y={230} text="ПИВО" color="#c98a1a" size={52} />
			<Chip f={f} at={unknown} x={1330} y={250} text="НЕЗНАКОМОЕ МЕСТО" color={RED} size={50} />
			{f >= unknown + 4 && (
				<div
					style={{
						position: 'absolute',
						left: 1330,
						top: 400,
						transform: `translate(-50%,-50%) scale(${pop(f, unknown + 4, 10)})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 130,
						color: RED,
						textShadow: '0 6px 0 #7a1010',
					}}
				>
					?
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 2. «Стоп, Гога!» — frozen in the air over the water =====
export const S02: React.FC = () => {
	const n = 2;
	const f = useCurrentFrame();
	const L = len(n);
	return (
		<AbsoluteFill>
			<Lake f={0} id="u2">
				<g transform={`translate(230,${DECK - 40}) rotate(80)`}>
					<BeerCan s={1} />
				</g>
				<g transform={`translate(170,${DECK - 40})`}>
					<BeerCan s={1} />
				</g>
				<Diver f={0} t={interpolate(f, [0, 10], [1, 0.42], clamp)} face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [0.8, 0.4]}} />
				{/* speed lines behind him: the moment is frozen */}
				{[0, 1, 2].map((k) => {
					const {x, y} = divePose(0.42);
					return <line key={k} x1={x - 150 - k * 20} y1={y - 230 + k * 50} x2={x - 290 - k * 20} y2={y - 170 + k * 50} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
				})}
			</Lake>
			<AbsoluteFill style={{background: '#1a2a3a', opacity: 0.18}} />
			{f < 12 && (
				<div style={{position: 'absolute', left: 960, top: 420, transform: 'translate(-50%,-50%)', fontFamily: HEAVY, fontWeight: 900, fontSize: 140, color: '#fff', opacity: 0.85, textShadow: '0 6px 0 rgba(0,0,0,0.3)'}}>
					◀◀
				</div>
			)}
			<Chip f={f} at={w(n, 'намок') - 2} x={250} y={390} text="✕ ПИВО" color={RED} size={46} />
			<Chip f={f} at={w(n, 'намок') + 6} x={1130} y={770} text="✕ НЕ ЗНАЕТ ДНА" color={RED} size={46} />
			<StopChobi n={n} f={f} at={2} to={L + 20} label="ДВЕ ОШИБКИ" labelAt={w(n, 'две') - 4} />
		</AbsoluteFill>
	);
};

// ============================================================ 5. not in a storm far out at sea — in summer, a few metres from the shore =====
export const S05: React.FC = () => {
	const n = 5;
	const f = useCurrentFrame();
	const summer = w(n, 'летом') - 4;
	const metres = w(n, 'нескольких') - 4;
	if (f < summer)
		return (
			<AbsoluteFill>
				<Stage16 bg="#2c3540">
					<StormSea id="u5s" f={f} />
				</Stage16>
				<Chip f={f} at={4} x={960} y={300} text="ШТОРМ В ОКЕАНЕ?" color={INK} size={62} />
				{f >= w(n, 'посреди') && (
					<div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%,-50%) rotate(-8deg) scale(${pop(f, w(n, 'посреди'), 10)})`, fontFamily: HEAVY, fontWeight: 900, fontSize: 200, color: RED}}>
						✕
					</div>
				)}
			</AbsoluteFill>
		);
	const g = f - summer;
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u5" f={f} sun={[1640, 150]} />
				<FarShore seed={3} />
				<WaterBody id="u5w" f={f} />
				{/* people in the water close to the shore, and on it */}
				<Friend x={1040} y={WL + 250} s={0.55} f={f} tilt={-4} armL={arm([-120, -400], [-180, -350])} armR={arm([120, -400], [180, -350])} />
				<You x={1500} y={WL + 230} s={0.5} f={f} outfit="none" face={{eyes: 'narrow', mouth: 'smile'}} armL={arm([-120, -400], [-170, -360])} armR={arm([120, -400], [170, -360])} />
				<WaterFront f={f} k={0.55} />
				<Bank x1={640} />
				<Sister x={300} y={WL - 50} s={0.32} f={f} look={[0.6, 0]} />
				{/* a few metres: an arrow from the shore to the swimmer */}
				{f >= metres && (
					<g opacity={interpolate(f, [metres, metres + 8], [0, 1], clamp)}>
						<line x1={650} y1={WL - 120} x2={980} y2={WL - 120} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" />
						<path d={`M 960,${WL - 140} L 990,${WL - 120} L 960,${WL - 100}`} stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					</g>
				)}
			</Stage16>
			<Chip f={g} at={2} x={520} y={190} text="ЛЕТО · РЕЧКА · ОЗЕРО · ПЛЯЖ" color="#2f86e0" size={50} />
			<Chip f={f} at={metres + 4} x={815} y={WL - 190} text="НЕСКОЛЬКО МЕТРОВ" color={RED} size={46} />
		</AbsoluteFill>
	);
};

// a plain swimmer for the demonstrations (Гога's friend without his hat)
const Swimmer: React.FC<{x: number; y: number; s?: number; f: number; tilt?: number; face?: Face; armL?: ReturnType<typeof arm> | 'down'; armR?: ReturnType<typeof arm> | 'down'}> = ({
	x,
	y,
	s = 0.7,
	f,
	tilt = 0,
	face,
	armL,
	armR,
}) => <You x={x} y={y} s={s} f={f} outfit="none" noCap tilt={tilt} face={face ?? {eyes: 'wide', mouth: 'o', brows: 'worried', look: [0, -0.8]}} armL={armL ?? 'down'} armR={armR ?? 'down'} />;

// ============================================================ 6. why nobody helps in time: it is not like in the films =====
export const S06: React.FC = () => {
	const n = 6;
	const f = useCurrentFrame();
	const film = w(n, 'кино') - 6;
	const far = 1500;
	const bobY = Math.sin(f / 7) * 8;
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u6" f={f} sun={[260, 150]} />
				<FarShore seed={5} />
				<WaterBody id="u6w" f={f} />
				{/* somebody far out, quietly going under */}
				<Swimmer x={far} y={WL + 150 + bobY} s={0.36} f={f} tilt={-14} />
				<WaterFront f={f} k={0.6} />
				<Bank x1={760} />
				{/* the beach: the sister builds a castle, the friend looks at his phone */}
				<g transform={`translate(330,${WL - 50})`}>
					<path d="M -60,0 L -40,-60 L 0,-80 L 40,-60 L 60,0 Z" fill="#e8c88a" stroke="#c9a56a" strokeWidth={4} />
				</g>
				<Sister x={230} y={WL - 50} s={0.3} f={f} look={[0.7, 0.4]} />
				<Friend x={560} y={WL - 50} s={0.42} f={f} look={[0, 0.6]} armR={arm([110, -330], [120, -420], {fist: true})} />
			</Stage16>
			{['?', '?', '?'].map((q, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: 260 + i * 160,
						top: 260 - (i % 2) * 40,
						transform: `translate(-50%,-50%) scale(${pop(f, 10 + i * 6, 11)})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 90,
						color: '#2f86e0',
					}}
				>
					{q}
				</div>
			))}
			{f >= film && (
				<div
					style={{
						position: 'absolute',
						left: 1300,
						top: 230,
						transform: `translate(-50%,-50%) rotate(-6deg) scale(${pop(f, film, 10)})`,
						background: INK,
						color: '#fff',
						borderRadius: 18,
						padding: '14px 34px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 60,
						whiteSpace: 'nowrap',
						boxShadow: '0 10px 0 rgba(0,0,0,0.25)',
					}}
				>
					🎬 НЕ КАК В КИНО
				</div>
			)}
		</AbsoluteFill>
	);
};

// a strip of film around a picture (the sprocket holes), sepia
const FilmFrame: React.FC<{children: React.ReactNode}> = ({children}) => (
	<>
		<AbsoluteFill style={{filter: 'sepia(0.55) saturate(0.85)'}}>{children}</AbsoluteFill>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<rect x={0} y={0} width={1920} height={110} fill="#111" />
			<rect x={0} y={970} width={1920} height={110} fill="#111" />
			{Array.from({length: 22}).map((_, i) => (
				<g key={i}>
					<rect x={20 + i * 88} y={36} width={50} height={38} rx={6} fill="#eee" />
					<rect x={20 + i * 88} y={1006} width={50} height={38} rx={6} fill="#eee" />
				</g>
			))}
		</svg>
	</>
);

// ============================================================ 7. in the films they shout and wave — in life it is the other way round =====
export const S07: React.FC = () => {
	const n = 7;
	const f = useCurrentFrame();
	const life = w(n, 'жизни') - 6;
	const wave = Math.sin(f / 4);
	return (
		<AbsoluteFill>
			<FilmFrame>
				<Stage16 bg="#8fc8ee">
					<Sky id="u7" f={f} sun={null} />
					<FarShore seed={7} />
					<WaterBody id="u7w" f={f} amp={14} />
					<Swimmer
						x={960}
						y={WL + 300 + Math.sin(f / 5) * 10}
						s={0.8}
						f={f}
						face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [0, -0.4]}}
						armL={arm([-130, -470], [-190 - wave * 30, -580])}
						armR={arm([130, -470], [190 + wave * 30, -580])}
					/>
					<Splash x={960} y={WL} p={((f % 20) / 20) * 0.9} s={1.1} />
					<WaterFront f={f} amp={14} />
				</Stage16>
			</FilmFrame>
			{f >= w(n, 'кричит') - 4 && f < life && (
				<div
					style={{
						position: 'absolute',
						left: 1320,
						top: 330,
						transform: `translate(-50%,-50%) rotate(4deg) scale(${pop(f, w(n, 'кричит') - 4, 10)})`,
						background: '#fff',
						border: `7px solid ${INK}`,
						borderRadius: 30,
						padding: '10px 32px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 70,
						color: RED,
					}}
				>
					ПОМОГИТЕ!!!
				</div>
			)}
			<Chip f={f} at={8} x={300} y={190} text="КИНО" color={INK} size={60} />
			{f >= life && (
				<>
					<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [life, life + 6], [0.8, 0.25], clamp)}} />
					<div
						style={{
							position: 'absolute',
							left: 960,
							top: 540,
							transform: `translate(-50%,-50%) rotate(-6deg) scale(${pop(f, life, 9)})`,
							fontFamily: HEAVY,
							fontWeight: 900,
							fontSize: 150,
							color: RED,
							textShadow: '0 8px 0 #7a1010',
						}}
					>
						НЕ ТАК!
					</div>
				</>
			)}
		</AbsoluteFill>
	);
};

// the drowning person as it really looks: upright in the water, the head back, the mouth at the water line (it dips
// under and comes up), the arms out to the sides pressing down on the water
const RealDrowning: React.FC<{f: number; x: number; s: number; wl?: number}> = ({f, x, s, wl = WL}) => {
	const dip = Math.sin(f / 9) * 16 * s; // up and down: the mouth above the water, then under it
	// the head sits 560·s above the feet; the mouth a little lower: put the mouth at the water line
	const y = wl + 520 * s + dip;
	const push = Math.sin(f / 4.5) * 10;
	return <Swimmer x={x} y={y} s={s} f={f} tilt={-16} face={{eyes: 'wide', mouth: 'o', brows: 'worried', look: [0.2, -1]}} armL={arm([-150, -360], [-250, -330 + push])} armR={arm([150, -360], [250, -330 - push])} />;
};

// ============================================================ 8. a drowning person cannot shout, cannot wave =====
export const S08: React.FC = () => {
	const n = 8;
	const f = useCurrentFrame();
	const shout = w(n, 'кричать') - 4;
	const breathe = w(n, 'вдохнуть') - 4;
	const press = w(n, 'давят') - 6;
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u8" f={f} sun={null} />
				<FarShore seed={8} />
				<WaterBody id="u8w" f={f} amp={4} />
				<RealDrowning f={f} x={960} s={1.0} />
				<WaterFront f={f} amp={4} />
				{/* the arms pushing down: little arrows under the hands */}
				{f >= press &&
					[-1, 1].map((sd) => (
						<g key={sd} transform={`translate(${960 + sd * 250},${WL + 40})`} opacity={interpolate(f, [press, press + 8], [0, 1], clamp)}>
							<path d="M 0,-10 L 0,70 M -24,46 L 0,72 L 24,46" stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						</g>
					))}
			</Stage16>
			<Chip f={f} at={shout} x={520} y={220} text="НЕ МОЖЕТ КРИЧАТЬ" color={RED} size={54} />
			<Chip f={f} at={breathe} x={520} y={320} text="ТОЛЬКО ВДОХ" color="#2f86e0" size={46} />
			<Chip f={f} at={press + 4} x={1400} y={220} text="РУКИ ДАВЯТ НА ВОДУ" color={RED} size={54} />
		</AbsoluteFill>
	);
};

// ============================================================ 9. the head back, the mouth at the water, upright; from the side — as if playing =====
export const S09: React.FC = () => {
	const n = 9;
	const f = useCurrentFrame();
	const head = w(n, 'голова') - 2;
	const mouth = w(n, 'рот') - 2;
	const body = w(n, 'тело') - 2;
	const side = w(n, 'стороны') - 6;
	if (f < side) {
		// close: what it looks like
		const X = 820;
		return (
			<AbsoluteFill>
				<Stage16 bg="#8fc8ee">
					<Sky id="u9" f={f} sun={[1760, 150]} />
					<FarShore seed={9} />
					<WaterBody id="u9w" f={f} amp={4} />
					<RealDrowning f={f} x={X} s={0.9} />
					<WaterFront f={f} amp={4} />
					{f >= head && <line x1={X + 60} y1={WL - 190} x2={1180} y2={260} stroke={INK} strokeWidth={5} />}
					{f >= mouth && <line x1={X + 90} y1={WL - 20} x2={1220} y2={WL - 130} stroke={INK} strokeWidth={5} />}
					{f >= body && <line x1={X - 30} y1={WL + 70} x2={X - 30} y2={WL + 430} stroke={YEL} strokeWidth={9} strokeDasharray="22 14" />}
				</Stage16>
				<Chip f={f} at={head} x={1420} y={240} text="ГОЛОВА ЗАПРОКИНУТА" color={INK} size={46} />
				<Chip f={f} at={mouth} x={1460} y={WL - 150} text="РОТ У САМОЙ ВОДЫ" color={RED} size={46} />
				<Chip f={f} at={body} x={420} y={WL + 190} text="ТЕЛО ВЕРТИКАЛЬНО" color="#2f86e0" size={46} />
			</AbsoluteFill>
		);
	}
	// from the beach: a friend looks out — he is playing? looking at the sky?
	const think = side + 16;
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u9b" f={f} sun={[300, 150]} />
				<FarShore seed={10} />
				<WaterBody id="u9bw" f={f} amp={4} />
				<RealDrowning f={f} x={640} s={0.42} />
				<WaterFront f={f} amp={4} />
				<g transform="translate(1920,0) scale(-1,1)">
					<Beach x1={640} />
				</g>
				<Friend x={1560} y={WL - 30} s={0.5} f={f} look={[-0.9, -0.1]} armR={arm([110, -330], [150, -420], {fist: true})} />
				{f >= think &&
					[
						[1470, 250, 12],
						[1420, 205, 18],
					].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * pop(f, think + i * 3, 8)} fill="#fff" stroke={INK} strokeWidth={5} />)}
			</Stage16>
			{f >= think + 6 && (
				<div
					style={{
						position: 'absolute',
						left: 1160,
						top: 140,
						transform: `translate(-50%,-50%) scale(${pop(f, think + 6, 10)})`,
						background: '#fff',
						border: `7px solid ${INK}`,
						borderRadius: 60,
						padding: '16px 40px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 54,
						color: INK,
						textAlign: 'center',
						lineHeight: 1.15,
					}}
				>
					Играет?
					<br />
					Смотрит в небо?
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 11. «Ты в порядке?» — no answer: less than a minute =====
export const S11: React.FC = () => {
	const n = 11;
	const f = useCurrentFrame();
	const ask = w(n, 'спроси') - 2;
	const noans = w(n, 'отвечает') - 4;
	const min = w(n, 'меньше') - 4;
	const t = interpolate(f, [min, len(n)], [0, 0.35], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u11" f={f} sun={[1700, 150]} />
				<FarShore seed={11} />
				<WaterBody id="u11w" f={f} amp={4} />
				<RealDrowning f={f} x={1150} s={0.6} />
				<WaterFront f={f} amp={4} />
				<Bank x1={620} />
				<You
					x={380}
					y={WL - 50}
					s={0.6}
					f={f}
					outfit="none"
					face={{eyes: 'open', mouth: f >= ask && f < ask + 50 ? 'open' : 'flat', brows: 'worried', look: [0.9, 0.1]}}
					armR={f >= ask ? arm([118, -400], [60, -500], {}) : 'down'}
				/>
			</Stage16>
			{f >= ask && (
				<div
					style={{
						position: 'absolute',
						left: 780,
						top: 170,
						transform: `translate(-50%,-50%) scale(${pop(f, ask, 10)})`,
						background: '#fff',
						border: `7px solid ${INK}`,
						borderRadius: 34,
						padding: '12px 34px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 58,
						color: INK,
					}}
				>
					Ты в порядке?
				</div>
			)}
			{f >= noans && <div style={{position: 'absolute', left: 1150, top: 250, transform: `translate(-50%,-50%) scale(${pop(f, noans, 10)})`, fontFamily: HEAVY, fontWeight: 900, fontSize: 110, color: '#9aa0aa'}}>…</div>}
			{f >= min && (
				<div style={{position: 'absolute', inset: 0, transform: `scale(${pop(f, min, 11)})`, transformOrigin: '1640px 300px'}}>
					<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
						<Stopwatch x={1640} y={300} r={110} t={t} label="< 1 МИН" />
					</svg>
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 12. back to Гога: mistake one — beer =====
export const S12: React.FC = () => {
	const n = 12;
	const f = useCurrentFrame();
	const L = len(n);
	return (
		<AbsoluteFill>
			<Lake f={f} id="u12">
				<g transform={`translate(230,${DECK - 40}) rotate(80)`}>
					<BeerCan s={1} />
				</g>
				<g transform={`translate(170,${DECK - 40})`}>
					<BeerCan s={1} />
				</g>
				<You x={420} y={DECK - 6} s={0.55} f={f} outfit="none" face={{eyes: 'narrow', mouth: 'smile', brows: 'raised', look: [0.5, 0]}} armR={DRINK} />
			</Lake>
			<StopChobi n={n} f={f} at={2} to={L + 20} label="ОШИБКА №1 · ПИВО" labelAt={w(n, 'ошибка') - 2} />
		</AbsoluteFill>
	);
};

// ============================================================ 15. mistake two: a dive head first into unknown water =====
export const S15: React.FC = () => {
	const n = 15;
	const f = useCurrentFrame();
	// a slow-motion replay of the dive
	const t = interpolate(f, [0, len(n) - 10], [0.05, 0.85], clamp);
	return (
		<AbsoluteFill>
			<Lake f={f * 0.3} id="u15">
				<Diver f={f} t={t} />
			</Lake>
			<AbsoluteFill style={{background: '#000', opacity: 0.12}} />
			<Chip f={f} at={4} x={1730} y={70} text="● ПОВТОР" color={INK} size={40} />
			<Chip f={f} at={w(n, 'прыжок') - 4} x={900} y={120} text="ОШИБКА №2 · ПРЫЖОК РЫБКОЙ" color={RED} size={58} />
		</AbsoluteFill>
	);
};

// the lake cut open under the water: the bottom with rocks, a snag, old piles and a sand bar
const Bottom: React.FC<{f: number; hit?: number}> = ({f, hit = 0}) => (
	<g>
		{/* the bottom */}
		<path d={`M -40,760 C 300,780 500,880 760,900 C 1000,915 1200,760 1400,760 C 1600,760 1760,900 1960,940 L 1960,1100 L -40,1100 Z`} fill="#6d6250" />
		{/* rocks */}
		{[
			[420, 840, 60],
			[560, 880, 40],
			[1500, 800, 54],
			[1700, 880, 44],
		].map(([x, y, r], i) => (
			<ellipse key={i} cx={x} cy={y} rx={r * 1.4} ry={r} fill="#8a8478" stroke="#5e5a52" strokeWidth={5} />
		))}
		{/* a snag */}
		<g transform="translate(980,880) rotate(-24)">
			<path d="M -150,0 L 160,0" stroke="#5a3a22" strokeWidth={26} strokeLinecap="round" />
			<path d="M 40,0 L 110,-80 M -40,0 L -90,-90 M 100,0 L 170,40" stroke="#5a3a22" strokeWidth={14} strokeLinecap="round" />
		</g>
		{/* old piles of a pier that is gone */}
		{[1240, 1300].map((x) => (
			<rect key={x} x={x} y={640} width={26} height={160} rx={6} fill="#4a3a2a" />
		))}
		{/* a sand bar rising almost to the surface */}
		<path d="M 1340,780 C 1380,700 1460,660 1560,700 C 1600,720 1620,760 1640,790 Z" fill="#c9b07a" />
		{hit > 0 && <circle cx={1250} cy={650} r={60 + hit * 60} fill="none" stroke={RED} strokeWidth={10} opacity={1 - hit} />}
	</g>
);

// ============================================================ 16. under the water: rocks, snags, old piles, a sand bar — a blow to the head =====
export const S16: React.FC = () => {
	const n = 16;
	const f = useCurrentFrame();
	const rocks = w(n, 'камни') - 2;
	const snag = w(n, 'коряги') - 2;
	const piles = w(n, 'затопленные') - 2;
	const bar = w(n, 'мель') - 2;
	const blow = w(n, 'удар') - 6;
	const neck = w(n, 'сломать') - 2;
	const diveT = interpolate(f, [blow - 10, blow + 8], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u16" f={f} h={WL + 40} />
				<FarShore />
				<WaterBody id="u16w" f={f} amp={4} />
				<Bottom f={f} hit={f >= blow + 8 ? Math.min(1, (f - blow - 8) / 14) : 0} />
				{/* a ghost of the dive heading for the piles */}
				{f >= blow - 10 && (
					<g opacity={0.85} transform={`translate(${interpolate(diveT, [0, 1], [-120, 0])},${interpolate(diveT, [0, 1], [-260, 0])})`}>
						<g transform="rotate(150 1250 640)">
							<You x={1250} y={640} s={0.42} f={f} outfit="none" face={{eyes: 'closed', mouth: 'tight'}} armL={arm([-70, -470], [-30, -580])} armR={arm([70, -470], [30, -580])} />
						</g>
					</g>
				)}
				<WaterFront f={f} amp={4} k={0.35} />
			</Stage16>
			<Chip f={f} at={rocks} x={480} y={720} text="КАМНИ" color={INK} size={46} />
			<Chip f={f} at={snag} x={980} y={760} text="КОРЯГИ" color={INK} size={46} />
			<Chip f={f} at={piles} x={1270} y={555} text="СВАИ" color={INK} size={46} />
			<Chip f={f} at={bar} x={1560} y={640} text="МЕЛЬ" color={INK} size={46} />
			{f >= neck && (
				<>
					<AbsoluteFill style={{background: RED, opacity: interpolate(f, [neck, neck + 10], [0.35, 0], clamp)}} />
					<Chip f={f} at={neck} x={960} y={200} text="УДАР ГОЛОВОЙ О ДНО" color={RED} size={62} />
				</>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 18. Гога was lucky — deep here; walk in feet first; check the bottom =====
export const S18: React.FC = () => {
	const n = 18;
	const f = useCurrentFrame();
	const lucky = w(n, 'повезло') - 4;
	const rule = w(n, 'правило') - 6;
	const feet = w(n, 'ногами') - 4;
	const check = w(n, 'проверил') - 6;
	if (f < rule) {
		const up = interpolate(f, [0, 30], [80, 0], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
		return (
			<AbsoluteFill>
				<Lake f={f} id="u18">
					<You
						x={1300}
						y={WL + 300 + up}
						s={0.55}
						f={f}
						outfit="none"
						face={{eyes: 'narrow', mouth: 'smile', brows: 'raised', look: [-0.4, -0.2]}}
						armL={arm([-120, -400], [-180, -350])}
						armR={arm([118, -420], [70, -520])}
					/>
				</Lake>
				<Chip f={f} at={lucky} x={1300} y={240} text="ПОВЕЗЛО: ГЛУБОКО" color="#3aa86a" size={52} />
			</AbsoluteFill>
		);
	}
	const g = f - rule;
	// walking into the water from the shore, feet first: he goes deeper step by step
	const wx = interpolate(f, [feet - 10, check], [520, 900], clamp);
	const gy = shoreY(wx, 700, WL - 50);
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc8ee">
				<Sky id="u18b" f={f} />
				<FarShore seed={4} />
				<WaterBody id="u18bw" f={f} amp={4} />
				<You x={wx} y={gy} s={0.58} f={f} outfit="none" walk={(wx - 520) / 30} face={{eyes: 'open', mouth: 'smile', brows: 'neutral', look: [0.5, 0.6]}} />
				<WaterFront f={f} amp={4} />
				<Bank x1={700} />
			</Stage16>
			<Chip f={g} at={4} x={1480} y={190} text="НЕЗНАКОМОЕ МЕСТО?" color={INK} size={52} />
			<Chip f={f} at={feet} x={1480} y={300} text="✓ ЗАХОДИ НОГАМИ" color="#3aa86a" size={56} />
			<Chip f={f} at={check} x={1500} y={410} text="✓ НЫРЯЙ, ГДЕ ПРОВЕРИЛ ДНО" color="#3aa86a" size={46} />
		</AbsoluteFill>
	);
};

export const _unused = {Vig};
