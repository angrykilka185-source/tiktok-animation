// «Каково это — утонуть» — shots 19–26 (the sea: the shore does not come nearer; «Стоп, Гога!»; the rip current: what
// it is, how fast, how narrow, swim along the shore, how to spot it from the beach; Гога panics; mistake four), 28–29
// (lie on your back like a starfish; a minute and a half), 31 (cold water: the gasp; lie back and wait).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {StopChobi} from './chobiKit';
import {arm, BeachBall, Chip, HEAVY, INK, RED, RipTop, Sky, Splash, Stage16, Stopwatch, SwimmerTop, Beach, WaterBody, WaterFront, WL, YEL, You, Ripples} from './kit';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const ss = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const GREEN = '#3aa86a';

// the sea from the side: the beach on the left
const SeaSide: React.FC<{f: number; id: string; shore?: number; tone?: 'sea' | 'cold'; sky?: 'day' | 'grey'; children?: React.ReactNode; front?: React.ReactNode; amp?: number}> = ({
	f,
	id,
	shore = 560,
	tone = 'sea',
	sky = 'day',
	children,
	front,
	amp = 9,
}) => (
	<Stage16 bg="#8fc8ee">
		<Sky id={id} f={f} tone={sky} sun={sky === 'day' ? [1660, 150] : null} />
		<WaterBody id={`${id}-w`} f={f} tone={tone} amp={amp} />
		{children}
		<WaterFront f={f} tone={tone} amp={amp} />
		<Beach x1={shore} />
		{front}
	</Stage16>
);
// Гога swimming the crawl towards the shore on the left: the body slants down behind his head (45°), the head just
// over the water; one arm reaches forward over the head while the other pulls back along the body
type YF = React.ComponentProps<typeof You>['face'];
const SwimLeft: React.FC<{f: number; x: number; s?: number; rate?: number; face?: YF; tired?: number}> = ({f, x, s = 0.55, rate = 1, face, tired = 0}) => {
	const ph = (f / 9) * rate;
	const cy = WL + 129 * s;
	const stroke = (p: number, side: 1 | -1) => {
		const k = 0.5 + 0.5 * Math.sin(p); // 1 — forward over the head, 0 — back at the hip
		return arm([side * (70 - 40 * k), -300 - 220 * k], [side * (60 - 50 * k), -190 - 460 * k]);
	};
	return (
		<g transform={`rotate(-45 ${x} ${cy})`}>
			<You
				x={x}
				y={cy + 300 * s}
				s={s}
				f={f}
				outfit="none"
				face={face ?? {eyes: 'open', mouth: tired > 0.5 ? 'open' : 'tight', brows: tired > 0.3 ? 'worried' : 'neutral', look: [-0.5, -0.7], sweat: tired}}
				armL={stroke(ph, -1)}
				armR={stroke(ph + Math.PI, 1)}
			/>
		</g>
	);
};

// ============================================================ 19. a new day; the sea; the shore does not come nearer; he is carried out =====
export const S19: React.FC = () => {
	const n = 19;
	const f = useCurrentFrame();
	const sea = w(n, 'море') - 4;
	const notNear = w(n, 'приближается') - 6;
	const carried = w(n, 'уносит') - 6;
	const harder = w(n, 'гребёт') - 4;
	const drift = interpolate(f, [notNear - 20, len(n)], [0, 330], clamp);
	const shore = interpolate(f, [carried, len(n)], [600, 380], {...clamp, easing: (t) => t * (2 - t)});
	return (
		<AbsoluteFill>
			<SeaSide f={f} id="u19" shore={shore}>
				<SwimLeft f={f} x={1080 + drift} rate={f >= harder ? 1.8 : 1} tired={interpolate(f, [harder, len(n)], [0.2, 0.8], clamp)} />
			</SeaSide>
			<Chip f={f} at={sea} x={960} y={110} text="НОВЫЙ ДЕНЬ · МОРЕ" color="#2f86e0" size={46} />
			<Chip f={f} at={notNear} x={760} y={300} text="БЕРЕГ НЕ ПРИБЛИЖАЕТСЯ" color={INK} size={50} />
			{f >= carried && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<g opacity={interpolate(f, [carried, carried + 8], [0, 1], clamp)} transform={`translate(${1250 + drift},${WL - 160})`}>
						<path d="M 0,0 L 260,0 M 220,-36 L 262,0 L 220,36" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					</g>
				</svg>
			)}
			<Chip f={f} at={carried + 4} x={1500} y={300} text="УНОСИТ В МОРЕ" color={RED} size={52} />
		</AbsoluteFill>
	);
};

// ============================================================ 20. «Стоп, Гога!» — mistake three =====
export const S20: React.FC = () => {
	const n = 20;
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SeaSide f={0} id="u20" shore={380}>
				<SwimLeft f={0} x={1200} tired={0.8} />
			</SeaSide>
			<AbsoluteFill style={{background: '#1a2a3a', opacity: 0.15}} />
			<StopChobi n={n} f={f} at={0} to={len(n) - 15} label="ОШИБКА №3 · ТЯГУН" labelAt={w(n, 'ошибка') - 4} />
		</AbsoluteFill>
	);
};

// ============================================================ 21. the rip: waves come in, the water runs back out in a narrow band =====
export const S21: React.FC = () => {
	const n = 21;
	const f = useCurrentFrame();
	const waves = w(n, 'волны') - 4;
	const out = w(n, 'уходит') - 4;
	const carries = w(n, 'уносит') - 4;
	const arrows = interpolate(f, [out, out + 10], [0, 1], clamp);
	const ballT = interpolate(f, [carries, carries + 70], [0, 1], {...clamp, easing: (t) => t * t});
	return (
		<AbsoluteFill>
			<Stage16 bg="#1f6fa8">
				<RipTop id="u21" f={f} arrows={arrows} />
				{f >= carries - 20 && (
					<g transform={`translate(${980 + Math.sin(f / 9) * 14},${780 - ballT * 560})`}>
						<BeachBall s={0.8} spin={f * 6} />
					</g>
				)}
				{f >= carries && <SwimmerTop x={1040} y={700 - ballT * 420} p={f / 4} />}
			</Stage16>
			<Chip f={f} at={4} x={960} y={110} text="ТЯГУН — ОБРАТНОЕ ТЕЧЕНИЕ" color={RED} size={56} />
			<Chip f={f} at={waves} x={420} y={420} text="ВОЛНЫ — К БЕРЕГУ" color={INK} size={44} />
			<Chip f={f} at={out} x={1480} y={420} text="ВОДА — ОБРАТНО В МОРЕ" color="#c98a1a" size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 22. up to 2.5 m/s — faster than an Olympic champion; swimming against it is useless =====
export const S22: React.FC = () => {
	const n = 22;
	const f = useCurrentFrame();
	const speed = w(n, 'скоростью') - 4;
	const champ = w(n, 'олимпийский') - 6;
	const against = w(n, 'против') - 6;
	const race = w(n, 'быстрее') - 4;
	if (f < against) {
		// the rip flows along its lane; on «быстрее» both start from one line and the rip wins
		const t = Math.max(0, f - race);
		const ax = f < race ? 260 + (((f - speed) * 26) % 1440) : 260 + Math.min(1440, t * 26);
		const sx = 260 + Math.min(1440, t * 21);
		return (
			<AbsoluteFill>
				<Stage16 bg="#1f6fa8">
					<rect x={0} y={0} width={1920} height={1080} fill="#2a83bd" />
					{[330, 650].map((y) => (
						<rect key={y} x={0} y={y - 110} width={1920} height={220} fill="#3a9fd6" />
					))}
					<line x1={260} y1={200} x2={260} y2={780} stroke="#fff" strokeWidth={6} />
					<line x1={1700} y1={200} x2={1700} y2={780} stroke="#fff" strokeWidth={6} strokeDasharray="20 16" />
					{f >= speed && (
						<g transform={`translate(${ax},330)`}>
							<path d="M -180,0 L 40,0 M -10,-50 L 50,0 L -10,50" stroke={YEL} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						</g>
					)}
					{f >= race - 10 && <SwimmerTop x={sx} y={650} s={2} p={f / 3} ang={90} />}
				</Stage16>
				<Chip f={f} at={speed} x={560} y={170} text="ТЯГУН · ДО 2,5 М/С" color={RED} size={50} />
				<Chip f={f} at={race - 10} x={600} y={490} text="ОЛИМПИЙСКИЙ ЧЕМПИОН · ≈2 М/С" color={INK} size={44} />
			</AbsoluteFill>
		);
	}
	// Гога rows hard towards the shore and stays where he is; his strength runs out
	const left = interpolate(f, [against, len(n)], [1, 0.12], clamp);
	return (
		<AbsoluteFill>
			<SeaSide f={f} id="u22" shore={380}>
				<SwimLeft f={f} x={1180 + Math.sin(f / 5) * 8} rate={2} tired={1 - left} />
				{[0, 1, 2].map((i) => (
					<g key={i} transform={`translate(${1280 + ((f * 4 + i * 120) % 360)},${WL + 30})`}>
						<path d="M 0,0 L 60,0 M 40,-16 L 62,0 L 40,16" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
					</g>
				))}
			</SeaSide>
			<Chip f={f} at={against} x={760} y={200} text="ПРОТИВ ТЯГУНА — БЕСПОЛЕЗНО" color={RED} size={52} />
			{/* strength left */}
			<div style={{position: 'absolute', left: 1400, top: 120, width: 400, fontFamily: HEAVY, fontWeight: 900, fontSize: 34, color: INK}}>
				СИЛЫ
				<div style={{marginTop: 8, height: 34, borderRadius: 17, background: '#e3e3ea', border: `5px solid ${INK}`, overflow: 'hidden'}}>
					<div style={{width: `${left * 100}%`, height: '100%', background: left > 0.4 ? GREEN : RED}} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ============================================================ 23. narrow — under 25 m: swim along the shore, then in =====
export const S23: React.FC = () => {
	const n = 23;
	const f = useCurrentFrame();
	const narrow = w(n, 'узкий') - 4;
	const along = w(n, 'вдоль') - 6;
	const turn = w(n, 'поворачивай') - 6;
	const pa = interpolate(f, [along, turn], [0, 1], clamp);
	const pb = interpolate(f, [turn, turn + 50], [0, 1], clamp);
	const sx = 980 + pa * 420;
	const sy = 420 + pb * 330;
	return (
		<AbsoluteFill>
			<Stage16 bg="#1f6fa8">
				<RipTop id="u23" f={f} mark={interpolate(f, [narrow, narrow + 10], [0, 1], clamp)} />
				{/* no: straight to the shore against the rip */}
				{f >= along - 30 && (
					<g opacity={0.9}>
						<path d="M 980,440 L 980,780" stroke={RED} strokeWidth={10} strokeDasharray="20 16" />
						<text x={1010} y={640} fontFamily={HEAVY} fontWeight={900} fontSize={90} fill={RED}>
							✕
						</text>
					</g>
				)}
				{f >= along && <path d={`M 980,420 L ${980 + pa * 420},420`} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />}
				{f >= turn && <path d={`M 1400,420 L 1400,${420 + pb * 330}`} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />}
				<SwimmerTop x={sx} y={sy} p={f / 4} ang={pb > 0 ? 180 : 90} />
			</Stage16>
			<Chip f={f} at={narrow} x={980} y={110} text="ОБЫЧНО НЕ ШИРЕ 25 М" color={INK} size={52} />
			<Chip f={f} at={along + 4} x={1500} y={300} text="✓ ВДОЛЬ БЕРЕГА" color={GREEN} size={48} />
			<Chip f={f} at={turn + 4} x={1665} y={700} text="✓ ПОТОМ — К ПЛЯЖУ" color={GREEN} size={40} />
		</AbsoluteFill>
	);
};

// ============================================================ 24. how to spot it from the beach: a calm dark gap, foam going out =====
export const S24: React.FC = () => {
	const n = 24;
	const f = useCurrentFrame();
	const gap = w(n, 'спокойный') - 4;
	const noBreak = w(n, 'разбиваются') - 6;
	const foam = w(n, 'пена') - 4;
	return (
		<AbsoluteFill>
			<Stage16 bg="#1f6fa8">
				<RipTop id="u24" f={f} arrows={0} mark={interpolate(f, [gap, gap + 10], [0, 1], clamp)} />
				{/* foam and bits drifting out in the rip */}
				{f >= foam &&
					Array.from({length: 8}).map((_, i) => {
						const t = ((f - foam) / 90 + i / 8) % 1;
						return <ellipse key={i} cx={950 + ((i * 37) % 70)} cy={800 - t * 620} rx={16} ry={7} fill="#fff" opacity={0.85 * (1 - t)} />;
					})}
			</Stage16>
			<Chip f={f} at={4} x={960} y={110} text="КАК УЗНАТЬ ТЯГУН С БЕРЕГА" color={INK} size={52} />
			<Chip f={f} at={gap} x={980} y={300} text="СПОКОЙНЫЙ ТЁМНЫЙ ПРОХОД" color="#c98a1a" size={46} />
			<Chip f={f} at={noBreak} x={420} y={600} text="ВОЛНЫ НЕ РАЗБИВАЮТСЯ" color={INK} size={40} />
			<Chip f={f} at={foam} x={1500} y={600} text="ПЕНА УПЛЫВАЕТ В МОРЕ" color={INK} size={40} />
		</AbsoluteFill>
	);
};

// ============================================================ 25. Гога is tired: slapping the water, gulping air and water =====
export const S25: React.FC = () => {
	const n = 25;
	const f = useCurrentFrame();
	const slap = (Math.sin(f / 2.4) + 1) / 2;
	const gulp = w(n, 'глотает') - 4;
	return (
		<AbsoluteFill>
			<SeaSide f={f} id="u25" shore={360} amp={12}>
				<You
					x={1100}
					y={WL + 330 + Math.sin(f / 4) * 14}
					s={0.6}
					f={f}
					outfit="none"
					tilt={Math.sin(f / 5) * 10}
					face={{eyes: 'wide', mouth: f >= gulp && f < gulp + 30 ? 'tight' : 'open', brows: 'worried', look: [0, -0.8], sweat: 1}}
					armL={arm([-140, -470], [-220, -470 + slap * 120])}
					armR={arm([140, -470], [220, -470 + (1 - slap) * 120])}
				/>
			</SeaSide>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Splash x={980} y={WL} p={(f % 14) / 14} s={1} />
				<Splash x={1230} y={WL} p={((f + 7) % 14) / 14} s={1} />
				<Ripples x={1100} y={WL + 4} p={(f % 30) / 30} w={220} />
			</svg>
			<Chip f={f} at={w(n, 'бьёт') - 4} x={600} y={220} text="БЬЁТ РУКАМИ" color={RED} size={46} />
			<Chip f={f} at={w(n, 'хватает') - 4} x={1500} y={220} text="ХВАТАЕТ ВОЗДУХ" color={RED} size={46} />
			<Chip f={f} at={gulp} x={1060} y={130} text="ГЛОТАЕТ ВОДУ" color={INK} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 26. mistake four — panic =====
export const S26: React.FC = () => {
	const n = 26;
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SeaSide f={0} id="u26" shore={360} amp={12}>
				<You
					x={1100}
					y={WL + 330}
					s={0.6}
					f={0}
					outfit="none"
					face={{eyes: 'wide', mouth: 'open', brows: 'worried', look: [0, -0.8], sweat: 1}}
					armL={arm([-140, -470], [-220, -470])}
					armR={arm([140, -470], [220, -360])}
				/>
			</SeaSide>
			<AbsoluteFill style={{background: '#1a2a3a', opacity: 0.15}} />
			<StopChobi n={n} f={f} at={0} to={len(n) + 20} label="ОШИБКА №4 · ПАНИКА" labelAt={w(n, 'ошибка') - 2} />
		</AbsoluteFill>
	);
};

// Гога floating on his back seen from above: a starfish (arms and legs out), the face to the sky, the ears in the water
export const Starfish: React.FC<{f: number; x: number; y: number; s?: number; calm?: number; wave?: number}> = ({f, x, y, s = 0.75, calm = 1, wave = 0}) => {
	const breath = Math.sin(f / (calm > 0.5 ? 16 : 6)) * (calm > 0.5 ? 0.012 : 0.03);
	const scull = Math.sin(f / 10) * 6;
	return (
		<g transform={`translate(${x},${y}) rotate(-90) translate(${-x},${-y - 300 * s})`}>
			<You
				x={x}
				y={y + 300 * s}
				s={s}
				f={f}
				outfit="none"
				noCap
				spread={1}
				chest={1 + breath}
				face={{eyes: calm > 0.5 ? 'narrow' : 'wide', mouth: calm > 0.5 ? 'flat' : 'open', brows: calm > 0.5 ? 'neutral' : 'worried', look: [0, 0]}}
				armL={arm([-170, -420 + scull], [-270, -460 + scull])}
				armR={wave > 0 ? arm([150, -470], [200, -600 - Math.sin(f / 3) * 30]) : arm([170, -420 - scull], [270, -460 - scull])}
			/>
		</g>
	);
};
// the water seen from above, with light ripples
const TopWater: React.FC<{f: number}> = ({f}) => (
	<g>
		<rect x={-40} y={-40} width={2000} height={1160} fill="#2f8fc8" />
		{Array.from({length: 26}).map((_, i) => {
			const x = (i * 173 + f * 0.8) % 2000;
			const y = (i * 97) % 1080;
			return <path key={i} d={`M ${x - 40},${y} q 20,-10 40,0 q 20,10 40,0`} stroke="#bfe6fa" strokeWidth={4} fill="none" opacity={0.5} />;
		})}
	</g>
);

// ============================================================ 28. lie on your back: head back, ears in the water, face to the sky, a starfish =====
export const S28: React.FC = () => {
	const n = 28;
	const f = useCurrentFrame();
	const back = w(n, 'спину') - 4;
	const ears = w(n, 'уши') - 4;
	const sky = w(n, 'небо') - 4;
	const star = w(n, 'звезда') - 6;
	const little = w(n, 'чуть') - 6;
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f8fc8">
				<TopWater f={f} />
				<Starfish f={f} x={1180} y={560} s={0.82} />
			</Stage16>
			<Chip f={f} at={back} x={960} y={110} text="ЛЯГ НА СПИНУ" color={GREEN} size={60} />
			<Chip f={f} at={ears} x={330} y={330} text="УШИ В ВОДЕ" color="#2f86e0" size={46} />
			<Chip f={f} at={sky} x={330} y={430} text="ЛИЦО — В НЕБО" color="#2f86e0" size={46} />
			<Chip f={f} at={star} x={1580} y={300} text="КАК МОРСКАЯ ЗВЕЗДА" color={GREEN} size={46} />
			<Chip f={f} at={little} x={1580} y={400} text="ШЕВЕЛИ ЧУТЬ-ЧУТЬ" color={INK} size={42} />
		</AbsoluteFill>
	);
};

// ============================================================ 29. a minute and a half: the breathing calms down; then call for help or swim in =====
export const S29: React.FC = () => {
	const n = 29;
	const f = useCurrentFrame();
	const calm = w(n, 'дыхание') - 4;
	const think = w(n, 'думать') - 4;
	const call = w(n, 'зови') - 4;
	const t = interpolate(f, [4, call], [0, 0.75], clamp);
	const c = interpolate(f, [calm, think], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#2f8fc8">
				<TopWater f={f} />
				<Starfish f={f} x={900} y={580} s={0.72} calm={c > 0.5 ? 1 : 0} wave={f >= call ? 1 : 0} />
				<Stopwatch x={1600} y={300} r={110} t={t} label="1–1,5 МИН" color={GREEN} />
				{/* the breathing line: jagged → smooth */}
				<path
					d={Array.from({length: 40})
						.map((_, i) => {
							const x = 1380 + i * 11;
							const k = 1 - c;
							const y = 620 + Math.sin(i / 1.2 + f / 4) * (10 + 26 * k) + (i % 2 ? 1 : -1) * 18 * k;
							return `${i ? 'L' : 'M'} ${x},${y}`;
						})
						.join(' ')}
					stroke={c > 0.6 ? GREEN : RED}
					strokeWidth={7}
					fill="none"
					strokeLinejoin="round"
				/>
			</Stage16>
			<Chip f={f} at={calm} x={1600} y={720} text="ДЫХАНИЕ СПОКОЙНЕЕ" color={GREEN} size={40} />
			<Chip f={f} at={call} x={700} y={160} text="ЗОВИ НА ПОМОЩЬ" color={RED} size={48} />
			<Chip f={f} at={w(n, 'плыви') - 4} x={700} y={260} text="ИЛИ ПЛЫВИ К БЕРЕГУ" color="#2f86e0" size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 31. cold water: the first minute he gasps; do not swim — lie back and wait =====
export const S31: React.FC = () => {
	const n = 31;
	const f = useCurrentFrame();
	const cold = w(n, 'холодной') - 6;
	const gasp = w(n, 'хватает') - 4;
	const lie = w(n, 'лечь') - 6;
	const fall = interpolate(f, [cold, cold + 14], [0, 1], clamp);
	const lieT = interpolate(f, [lie, lie + 20], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	return (
		<AbsoluteFill>
			<SeaSide f={f} id="u31" shore={300} tone="cold" sky="grey" amp={5}>
				{lieT < 1 ? (
					<g transform={`translate(0,${-45 * lieT}) rotate(${-lieT * 80} 1100 ${WL + 40})`}>
						<You
							x={1100}
							y={WL + 330 - (1 - fall) * 420}
							s={0.6}
							f={f}
							outfit="none"
							face={{eyes: 'wide', mouth: f >= gasp ? 'o' : 'flat', brows: 'raised', look: [0, -0.2]}}
							armL={arm([-150, -460], [-210, -540])}
							armR={arm([150, -460], [210, -540])}
							cold={0.8}
						/>
					</g>
				) : (
					<g transform={`translate(0,-45) rotate(-80 1100 ${WL + 40})`}>
						<You
							x={1100}
							y={WL + 330}
							s={0.6}
							f={f}
							outfit="none"
							face={{eyes: 'narrow', mouth: 'flat', brows: 'worried', look: [0, 0]}}
							armL={arm([-160, -420], [-240, -440])}
							armR={arm([160, -420], [240, -440])}
							cold={0.8}
						/>
					</g>
				)}
				{fall > 0 && fall < 1 && <Splash x={1100} y={WL} p={fall} s={1.2} />}
			</SeaSide>
			<Chip f={f} at={cold} x={720} y={140} text="ХОЛОДНАЯ ВОДА" color="#2f86e0" size={50} />
			<Chip f={f} at={gasp} x={1460} y={200} text="ХВАТАЕТ РТОМ ВОЗДУХ" color={RED} size={48} />
			<Chip f={f} at={w(n, 'нельзя') - 4} x={1460} y={300} text="✕ НЕ ПЛЫВИ" color={RED} size={46} />
			<Chip f={f} at={lie} x={960} y={420} text="✓ ЛЯГ НА СПИНУ И ПЕРЕЖДИ" color={GREEN} size={52} />
		</AbsoluteFill>
	);
};
