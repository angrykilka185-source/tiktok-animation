// «5 человек, которые пережили невозможное» — the second story: the T-36 barge, January–March 1960. 16 (the Kurils;
// four soldiers on a small barge — their names; twenty years old), 17 (the hurricane snaps the anchor chain; carried
// out to the open ocean; no radio), 18 (the drinking water smashed by the storm; little food; the whole Pacific ahead),
// 19 (what to do? the sergeant brings in a strict ration from the first day — equal and tiny), 20 (water from the
// engine's cooling system — rusty; a sip each), 21 (23 February the food is gone: belts, the accordion's leather, kirza
// boots, cut up and boiled), 22 (weak, together, not giving up), 23 (day 49, 7 March: the carrier «Кирсардж» on the
// horizon), 24 (helicopters take all four — alive).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {Heli} from './air';
import {Big, BLUE, Chip, GREEN, HEAVY, INK, lin, NameTag, Plaque, RadioX, RED, shake, sm, Sky, Stage16, StormSea, StoryCard, WaterBody, WaterFront, YEL} from './kit';
import {headY, P, Sitting} from './people';
import {Accordion, Barge, Belt, Boot, Cabin, CalPage, Carrier, Engine, Mug, Pot, Potato, SnowIsland, Table} from './sea';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const E = Easing.inOut(Easing.sin);
type Cam = {s: number; cx: number; cy: number};
const camT = (c: Cam) => `translate(960,540) scale(${c.s}) translate(${-c.cx},${-c.cy})`;
const toScr = (c: Cam, x: number, y: number): [number, number] => [960 + (x - c.cx) * c.s, 540 + (y - c.cy) * c.s];
const SOLDIERS = ['ziganshin', 'poplavsky', 'kryuchkovsky', 'fedotov'] as const;
const NAMES: [string, string, string][] = [
	['асхат', 'АСХАТ ЗИГАНШИН', 'МЛАДШИЙ СЕРЖАНТ'],
	['филипп', 'ФИЛИПП ПОПЛАВСКИЙ', 'РЯДОВОЙ'],
	['анатолий', 'АНАТОЛИЙ КРЮЧКОВСКИЙ', 'РЯДОВОЙ'],
	['иван', 'ИВАН ФЕДОТОВ', 'РЯДОВОЙ'],
];
const Snow: React.FC<{f: number; n?: number; k?: number; wind?: number}> = ({f, n = 60, k = 1, wind = 1}) => (
	<g opacity={k}>
		{Array.from({length: n}).map((_, i) => {
			const x = ((((i * 173 + f * 2.2 * wind + Math.sin((f + i * 20) / 20) * 20) % 2000) + 2000) % 2000) - 40;
			const y = (i * 97 + f * (2 + (i % 3))) % 1100;
			return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 1.5} fill="#ffffff" opacity={0.85} />;
		})}
	</g>
);

// ============================================================ 16. Story 2: January 1960, the Kurils; four soldiers on a small barge; 20 years old =====
export const S16: React.FC = () => {
	const n = 16;
	const f = useCurrentFrame();
	const out = w(n, 'четверо') - 4;
	const barge = w(n, 'барже') - 6;
	const calls = NAMES.map(([k]) => w(n, k) - 4);
	const twenty = w(n, 'двадцать') - 6;
	const WL = 650;
	const BX0 = 1000;
	const BS = 1.25;
	const xs = [-40, 70, 180, 290].map((u) => BX0 + u * BS);
	const deck = WL - 74 * BS;
	// the camera visits each soldier as he is named, then pulls back
	let cam: Cam = {s: 1, cx: 960, cy: 540};
	const focus = (i: number): Cam => ({s: 2.1, cx: xs[i], cy: deck - 130});
	for (let i = 0; i < 4; i++) {
		const t0 = calls[i];
		if (f >= t0 - 10) {
			const from = i === 0 ? {s: 1, cx: 960, cy: 540} : focus(i - 1);
			const t = sm(f, t0 - 10, t0 + 6);
			const to = focus(i);
			cam = {s: from.s + (to.s - from.s) * t, cx: from.cx + (to.cx - from.cx) * t, cy: from.cy + (to.cy - from.cy) * t};
		}
	}
	if (f >= twenty - 10) {
		const t = sm(f, twenty - 10, twenty + 10);
		const a = focus(3);
		cam = {s: a.s + (1 - a.s) * t, cx: a.cx + (960 - a.cx) * t, cy: a.cy + (540 - a.cy) * t};
	}
	const cur = calls.findIndex((t, i) => f >= t && (i === 3 ? f < twenty - 8 : f < calls[i + 1] - 6));
	return (
		<AbsoluteFill>
			{f >= out - 2 && (
				<Stage16 bg="#9fb3c2">
					<g transform={camT(cam)}>
						<Sky id="z6s16" tone="grey" h={WL + 40} sun={null} f={f} />
						<SnowIsland x0={-200} x1={760} wl={WL} h={330} />
						<WaterBody id="z6s16w" f={f} wl={WL} tone="cold" x0={-200} x1={2200} />
						<g transform={`translate(${BX0},${WL + Math.sin(f / 16) * 4}) rotate(${Math.sin(f / 22) * 1.2})`}>
							<Barge s={BS} f={f}>
								{SOLDIERS.map((who, i) => (
									<P
										key={who}
										who={who}
										id={`z6s16p${i}`}
										x={-40 + i * 110}
										y={-74}
										scale={0.2}
										breathe={f + i * 9}
										face={{eyes: 'open', mouth: cur === i ? 'smile' : 'flat', brows: 'neutral', look: [i < 2 ? 0.3 : -0.3, 0]}}
										armL={{target: [-120, -480], bend: 1}}
										armR={{target: [120, -480], bend: -1}}
									/>
								))}
							</Barge>
						</g>
						<WaterFront f={f} wl={WL} tone="cold" k={0.5} x0={-200} x1={2200} />
						<Snow f={f} n={50} k={0.8} />
					</g>
				</Stage16>
			)}
			{f >= out && f < calls[0] - 10 && <Chip f={f} at={out + 10} x={460} y={180} text="4 СОЛДАТА" color="#4b5236" size={56} />}
			{f >= barge && f < calls[0] - 10 && <Chip f={f} at={barge} x={520} y={290} text="МАЛЕНЬКАЯ БАРЖА Т-36" color={BLUE} size={46} />}
			{NAMES.map(([, name, sub], i) => {
				if (cur !== i) return null;
				const [hx, hy] = toScr(cam, xs[i], deck - headY(SOLDIERS[i]) * 0.2 * BS - 40);
				return <NameTag key={i} f={f} at={calls[i]} x={hx} y={hy} name={name} sub={sub} color={i === 0 ? RED : '#4b5236'} size={44} />;
			})}
			{f >= twenty && <Chip f={f} at={twenty + 4} x={960} y={200} text="ВСЕМ ПО 20 ЛЕТ" color={RED} size={60} />}
			<StoryCard f={f} n={2} place="kurils" name="КУРИЛЫ" date="ЯНВАРЬ 1960" pinAt={w(n, 'курильские')} dateAt={w(n, 'январь')} out={out} zoom={2.4} />
		</AbsoluteFill>
	);
};

// ============================================================ 17. the hurricane snaps the anchor chain; out into the open ocean; no radio =====
export const S17: React.FC = () => {
	const n = 17;
	const f = useCurrentFrame();
	const snap = w(n, 'якоря') - 2;
	const away = w(n, 'уносит') - 6;
	const radio = w(n, 'рации') - 4;
	const help = w(n, 'позвать') - 4;
	const drift = sm(f, snap, len(n)) * 1;
	const bx = 1100 - drift * 420;
	const isl = 1 - sm(f, away, away + 70);
	const cs = interpolate(f, [away, away + 70], [1.16, 1], {...clamp, easing: E});
	const [sx, sy] = shake(f, snap, 1.2, 20);
	const chainEnd = f < snap ? [1100 + 300 * 1.1 + 60, 1000] : [bx + 300 * 1.1 + 40 + Math.sin(f / 3) * 10, 700 + Math.min(1, (f - snap) / 20) * 120];
	return (
		<AbsoluteFill>
			<Stage16 bg="#1d2e3a">
				<g transform={`translate(${sx},${sy}) translate(960,540) scale(${cs}) translate(-960,-540)`}>
					<StormSea id="z6s17" f={f} wl={640} rain />
					{isl > 0 && (
						<g opacity={isl} transform={`translate(${(1 - isl) * 400},0)`}>
							<SnowIsland x0={1300} x1={2300} wl={620} h={260} />
						</g>
					)}
					<g transform={`translate(${bx},${650 + Math.sin(f / 7) * 18}) rotate(${Math.sin(f / 9) * 6})`}>
						<Barge s={1.1} f={f * 2} />
					</g>
					{/* the anchor chain from the bow down into the sea; it snaps */}
					<path
						d={`M ${(f < snap ? 1100 : bx) + 300 * 1.1},${650 - 40 * 1.1} Q ${chainEnd[0] + 30},${(650 + chainEnd[1]) / 2} ${chainEnd[0]},${chainEnd[1]}`}
						stroke="#3a3f47"
						strokeWidth={10}
						strokeDasharray="14 8"
						fill="none"
						opacity={f < snap + 30 ? 1 : 0}
					/>
					{[0, 1].map((k) => (
						<path
							key={k}
							d={`${'M'} -100,${720 + k * 60} q 300,${-40 - k * 20} 600,0 t 600,0 t 600,0 t 600,0`}
							stroke="#c9d6df"
							strokeWidth={6}
							fill="none"
							opacity={0.4}
							transform={`translate(${-((f * 14 + k * 200) % 600)},0)`}
						/>
					))}
				</g>
			</Stage16>
			<Chip f={f} at={snap} x={1500} y={190} text="ЯКОРЬ СОРВАН" color={RED} size={52} />
			{f >= away && <Chip f={f} at={away + 6} x={600} y={190} text="→ В ОТКРЫТЫЙ ОКЕАН" color={BLUE} size={52} />}
			{f >= radio && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<g transform={`translate(1500,470) scale(${pop(f, radio, 12)})`}>
						<RadioX x={0} y={0} s={1} />
					</g>
				</svg>
			)}
			{f >= help && <Chip f={f} at={help} x={1500} y={650} text="НЕ ПОЗВАТЬ НА ПОМОЩЬ" color={INK} size={44} />}
		</AbsoluteFill>
	);
};

// ============================================================ 18. the drinking water smashed; little food; ahead — the whole Pacific =====
const Barrel: React.FC<{x: number; y: number; s?: number; rot?: number; crack?: number}> = ({x, y, s = 1, rot = 0, crack = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -80,-200 Q -100,-100 -80,0 L 80,0 Q 100,-100 80,-200 Z" fill="#8a5a30" />
		{[-170, -100, -30].map((yy) => (
			<rect key={yy} x={-96} y={yy} width={192} height={16} rx={6} fill="#4a4f55" />
		))}
		{[-40, 0, 40].map((xx) => (
			<line key={xx} x1={xx} y1={-196} x2={xx} y2={-4} stroke="#6a4424" strokeWidth={4} />
		))}
		{crack > 0 && <path d="M -30,-190 L -10,-140 L -40,-100 L -6,-60 L -30,-10" stroke="#2a1a0a" strokeWidth={7} fill="none" strokeDasharray={260} strokeDashoffset={260 * (1 - crack)} />}
		<text x={0} y={-118} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#f4e8d0">
			ВОДА
		</text>
	</g>
);
const Loaf: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -110,0 Q -120,-80 -40,-86 L 50,-86 Q 120,-80 110,0 Z" fill="#c8843a" />
		{[-60, -20, 20, 60].map((xx) => (
			<path key={xx} d={`M ${xx},-84 q 10,30 0,60`} stroke="#a8642a" strokeWidth={6} fill="none" />
		))}
	</g>
);
const Can: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-44} y={-90} width={88} height={90} rx={8} fill="#b8bec4" />
		<rect x={-44} y={-70} width={88} height={46} fill="#d8352e" />
		<text x={0} y={-38} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={18} fill="#fff">
			ТУШЁНКА
		</text>
	</g>
);
export const S18: React.FC = () => {
	const n = 18;
	const f = useCurrentFrame();
	const smash = w(n, 'разбило') - 4;
	const food = w(n, 'еды') - 6;
	const ahead = w(n, 'впереди') - 8;
	const phase = f < food ? 0 : f < ahead ? 1 : 2;
	const wave = lin(f, smash - 14, smash + 6);
	const crack = lin(f, smash, smash + 12);
	const tip = sm(f, smash + 4, smash + 24) * 70;
	const zoom = interpolate(f, [ahead, len(n)], [3, 0.7], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill>
			<Stage16 bg="#1d2e3a">
				{phase === 0 && (
					<g>
						<StormSea id="z6s18a" f={f} wl={760} rain />
						<g transform="translate(960,780) scale(2.2)">
							<Barge s={1} f={f}>
								<Barrel x={120} y={-74} s={0.42} rot={tip} crack={crack} />
								{crack > 0.5 &&
									[0, 1, 2, 3, 4].map((k) => {
										const t = ((f + k * 5) % 20) / 20;
										return <ellipse key={k} cx={120 + 40 + t * 60} cy={-110 + t * 40} rx={10} ry={6} fill="#9fd8ff" opacity={1 - t} />;
									})}
							</Barge>
						</g>
						{/* the wave that breaks over the deck */}
						{wave > 0 && wave < 1 && (
							<path
								d={`M ${2100 - wave * 1600},900 C ${1900 - wave * 1600},${300} ${1500 - wave * 1500},${260} ${1300 - wave * 1500},${520} C ${1450 - wave * 1500},${430} ${1700 - wave * 1500},${560} ${2100 - wave * 1500},900 Z`}
								fill="#c9e4f0"
								opacity={0.85}
							/>
						)}
					</g>
				)}
				{phase === 1 && (
					<g>
						<Cabin f={f} />
						<Table x={960} y={640} w={760} />
						<Loaf x={720} y={640} s={1} />
						<Can x={930} y={640} s={1} />
						{[0, 1, 2].map((k) => (
							<ellipse key={k} cx={1100 + k * 50} cy={622 - (k % 2) * 14} rx={30} ry={22} fill="#c8a060" stroke="#9a7840" strokeWidth={3} />
						))}
						<rect x={1260} y={560} width={90} height={80} rx={10} fill="#e8dcc0" />
					</g>
				)}
				{phase === 2 && (
					<g>
						<rect x={0} y={0} width={1920} height={1080} fill="#2a6aa8" />
						<g transform={`translate(960,540) scale(${zoom}) translate(-960,-540)`}>
							{Array.from({length: 26}).map((_, j) =>
								Array.from({length: 24}).map((_, i) => {
									const x = -800 + i * 150 + (j % 2) * 75 + ((f * 0.6) % 150);
									const y = -800 + j * 110;
									return <path key={`${j}-${i}`} d={`M ${x},${y} q 30,-14 60,0`} stroke="#5f9ad0" strokeWidth={6} fill="none" opacity={0.7} />;
								}),
							)}
							<g transform="translate(960,540) scale(0.12)">
								<Barge s={1} f={f} />
							</g>
						</g>
					</g>
				)}
			</Stage16>
			{phase === 0 && f >= smash && <Chip f={f} at={smash + 6} x={600} y={200} text="ПИТЬЕВАЯ ВОДА ✕" color={RED} size={52} />}
			{phase === 1 && <Chip f={f} at={food + 10} x={960} y={330} text="ЕДЫ — СОВСЕМ НЕМНОГО" color={INK} size={56} />}
			{phase === 2 && <Big f={f} at={w(n, 'тихий') - 4} text="ТИХИЙ ОКЕАН" y={300} size={140} />}
			{phase === 2 && <Chip f={f} at={ahead + 30} x={960} y={600} text="ВОТ ОНИ" color={RED} size={36} to={ahead + 70} />}
		</AbsoluteFill>
	);
};

// ============================================================ 19. what to do when food is short and the drift has no end? a strict ration — equal and tiny =====
// the four round the table: two behind it, two at the ends (the sitting people of src/z6/people.tsx)
const AtTable: React.FC<{f: number; faces?: string; stand?: number; id: string; dark?: number; weak?: number; hug?: number; floor?: boolean}> = ({f, stand = -1, id, dark = 0, weak = 0, hug = 0, floor = false}) => {
	const pos: [number, number, number][] = floor
		? [
				[600, 800, 0.36],
				[840, 780, 0.34],
				[1080, 780, 0.34],
				[1320, 800, 0.36],
			]
		: [
				[600, 700, 0.34],
				[840, 640, 0.3],
				[1080, 640, 0.3],
				[1320, 700, 0.34],
			];
	return (
		<g>
			{SOLDIERS.map((who, i) => {
				const [x, y, s] = pos[i];
				const tilt = weak * (i % 2 ? 8 : -8);
				const toward = hug > 0 ? (i < 2 ? 1 : -1) : 0;
				const face = {
					eyes: (weak > 0.5 ? 'narrow' : 'open') as 'narrow' | 'open',
					mouth: (weak > 0.5 ? 'flat' : 'tight') as 'flat' | 'tight',
					brows: 'worried' as const,
					look: [i < 2 ? 0.6 : -0.6, 0.1] as [number, number],
					stubble: weak > 0 || dark > 0,
				};
				if (i === stand)
					return (
						<P
							key={who}
							who={who}
							id={`${id}${i}`}
							x={x}
							y={y + 230}
							scale={s}
							breathe={f}
							face={{...face, mouth: 'flat', brows: 'neutral'}}
							armR={{target: [220, -560], bend: -1}}
							armL={{target: [-120, -500], bend: 1}}
						/>
					);
				return (
					<Sitting
						key={who}
						who={who}
						id={`${id}${i}`}
						x={x + toward * hug * 50}
						y={y}
						scale={s}
						legs={floor ? 'hug' : 'down'}
						breathe={f + i * 7}
						face={face}
						headTilt={tilt + toward * hug * 8}
						armL={hug > 0 && i > 0 ? {target: [-300, -640], bend: 1} : {target: [-90, -470], bend: 1}}
						armR={hug > 0 && i < 3 ? {target: [300, -640], bend: -1} : {target: [90, -470], bend: -1}}
					/>
				);
			})}
		</g>
	);
};
export const S19: React.FC = () => {
	const n = 19;
	const f = useCurrentFrame();
	const q = w(n, 'что');
	const sarge = w(n, 'сержант') - 6;
	const strict = w(n, 'строгий') - 4;
	const equal = w(n, 'поровну') - 4;
	const k = sm(f, equal, equal + 20);
	return (
		<AbsoluteFill>
			<Stage16 bg="#6f7a6a">
				<Cabin f={f} />
				<AtTable f={f} id="z6s19" stand={f >= sarge ? 0 : -1} />
				<Table x={960} y={720} w={820} />
				<rect x={960 - 400} y={742} width={800} height={160} rx={6} fill="#7a5a3a" />
				<rect x={960 - 400} y={742} width={800} height={14} fill="#5a4024" />
				<g transform="translate(960,716)">
					{[-240, -80, 80, 240].map((x, i) => (
						<g key={i}>
							<ellipse cx={x} cy={-4} rx={62} ry={14} fill="#f0ece0" stroke="#c8c0b0" strokeWidth={3} />
							{k > 0.5 && <ellipse cx={x} cy={-12} rx={14} ry={9} fill="#c8a060" stroke="#9a7840" strokeWidth={2} />}
						</g>
					))}
					{f >= strict && k < 0.5 && <Potato x={0} y={-20} s={1.1} k={sm(f, strict + 10, strict + 30)} />}
				</g>
				{f >= q && f < sarge && (
					<g transform={`translate(960,300) scale(${pop(f, q, 12)})`}>
						<CalPage x={0} y={0} day="?" month="ДНЕЙ ДРЕЙФА" s={0.9} />
					</g>
				)}
			</Stage16>
			{f >= sarge && <NameTag f={f} at={sarge} x={600} y={520} name="СЕРЖАНТ ЗИГАНШИН" color={RED} size={40} />}
			<Chip f={f} at={strict} x={1300} y={240} text="СТРОГИЙ ПАЁК" color={RED} size={58} />
			<Chip f={f} at={equal} x={1300} y={350} text="ПОРОВНУ И ПО ЧУТЬ-ЧУТЬ" color={INK} size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 20. water from the engine's cooling system — rusty; a sip each =====
export const S20: React.FC = () => {
	const n = 20;
	const f = useCurrentFrame();
	const sys = w(n, 'системы') - 4;
	const rust = w(n, 'ржавую') - 4;
	const sip = w(n, 'делят') - 8;
	const level = lin(f, 10, sys + 40) * 0.8;
	const passing = f >= sip;
	const passT = sm(f, sip, sip + 40);
	return (
		<AbsoluteFill>
			<Stage16 bg="#5a6458">
				<rect x={0} y={0} width={1920} height={1080} fill="#5f6a5a" />
				<rect x={0} y={860} width={1920} height={220} fill="#4a5048" />
				<Engine x={720} y={860} s={1.1} drip={passing ? 0 : 1} f={f} />
				{!passing && <Mug x={720 + 365 * 1.1} y={860 + 60} s={0.9} level={level} water="#9a5a2a" />}
				{!passing && (
					<Sitting
						who="kryuchkovsky"
						id="z6s20k"
						x={1460}
						y={820}
						scale={0.34}
						legs="hug"
						face={{eyes: 'open', mouth: 'tight', brows: 'worried', look: [-0.8, 0.4], stubble: true}}
						armL={{target: [-250, -330], bend: 1}}
						armR={{target: [60, -330], bend: -1}}
					/>
				)}
				{passing && (
					<g>
						{SOLDIERS.map((who, i) => (
							<Sitting
								key={who}
								who={who}
								id={`z6s20p${i}`}
								x={420 + i * 360}
								y={830}
								scale={0.32}
								legs="hug"
								face={{eyes: 'open', mouth: 'tight', brows: 'worried', look: [0, 0.3], stubble: true}}
								armL={{target: [-60, -330], bend: 1}}
								armR={{target: [60, -330], bend: -1}}
							/>
						))}
						<Mug x={420 + passT * 1080} y={760 - Math.sin(passT * Math.PI * 3) * 40} s={0.7} level={0.5 - passT * 0.4} water="#9a5a2a" />
					</g>
				)}
			</Stage16>
			{!passing && <Chip f={f} at={sys} x={720} y={230} text="СИСТЕМА ОХЛАЖДЕНИЯ ДВИГАТЕЛЯ" color={INK} size={44} />}
			{!passing && <Chip f={f} at={rust} x={1450} y={360} text="РЖАВАЯ" color="#9a5a2a" size={56} />}
			{passing && <Chip f={f} at={sip + 10} x={960} y={260} text="ПО ГЛОТКУ" color={BLUE} size={60} />}
		</AbsoluteFill>
	);
};

// ============================================================ 21. 23 February: the food is gone; leather: belts, the accordion, kirza boots — boiled =====
export const S21: React.FC = () => {
	const n = 21;
	const f = useCurrentFrame();
	const date = w(n, 'двадцать');
	const gone = w(n, 'кончается') - 4;
	const skin = w(n, 'кожа') - 6;
	const belt = w(n, 'ремни') - 4;
	const acc = w(n, 'гармошки') - 10;
	const boot = w(n, 'кирзовые') - 4;
	const cook = w(n, 'режут') - 6;
	const cooking = f >= cook;
	return (
		<AbsoluteFill>
			<Stage16 bg="#6f7a6a">
				<Cabin f={f} dark={0.3} />
				{!cooking && (
					<g>
						<Table x={960} y={720} w={900} />
						<g transform={`translate(560,300) scale(${pop(f, date, 12)}) rotate(-4)`}>
							<CalPage x={0} y={0} day="23" month="ФЕВРАЛЯ" s={1} />
						</g>
						{f >= gone && (
							<g transform={`translate(1360,712) scale(${pop(f, gone, 12)})`}>
								<ellipse cx={0} cy={0} rx={110} ry={24} fill="#f0ece0" stroke="#c8c0b0" strokeWidth={4} />
							</g>
						)}
						{f >= belt && (
							<g transform={`translate(760,690) scale(${pop(f, belt, 12)})`}>
								<Belt x={0} y={0} s={1.3} />
							</g>
						)}
						{f >= acc && (
							<g transform={`translate(1060,560) scale(${pop(f, acc, 12)})`}>
								<Accordion x={0} y={0} s={1.05} open={0.5 + Math.sin(f / 8) * 0.2} />
							</g>
						)}
						{f >= boot && (
							<g transform={`translate(1380,716) scale(${pop(f, boot, 12)})`}>
								<Boot x={0} y={0} s={1.35} />
							</g>
						)}
					</g>
				)}
				{cooking && (
					<g>
						<Pot x={960} y={820} s={1.6} f={f} strips={Math.min(14, Math.floor((f - cook) / 4))} />
						{[0, 1, 2].map((k) => {
							const t = ((f - cook + k * 9) % 28) / 28;
							return <rect key={k} x={920 + k * 30} y={300 + t * 300} width={40} height={12} rx={4} fill="#5a3a22" transform={`rotate(${t * 200} ${940 + k * 30} ${306 + t * 300})`} opacity={1 - t * 0.3} />;
						})}
					</g>
				)}
			</Stage16>
			{!cooking && <Chip f={f} at={gone} x={1360} y={420} text="ЕДА КОНЧИЛАСЬ" color={RED} size={48} to={skin - 4} />}
			{!cooking && <Big f={f} at={skin} text="КОЖА" y={190} x={1300} size={110} color={YEL} />}
			{!cooking && <Chip f={f} at={belt + 6} x={760} y={800} text="РЕМНИ" color="#6a4a2a" size={42} />}
			{!cooking && <Chip f={f} at={acc + 12} x={1060} y={420} text="ГАРМОШКА" color="#8a3a2a" size={42} />}
			{!cooking && <Chip f={f} at={boot + 6} x={1380} y={800} text="САПОГИ" color="#2a2420" size={42} />}
			{cooking && <Chip f={f} at={cook + 10} x={960} y={200} text="РЕЖУТ И ВАРЯТ" color="#6a4a2a" size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 22. so weak they can barely stand; but together — and they don't give up =====
export const S22: React.FC = () => {
	const n = 22;
	const f = useCurrentFrame();
	const tog = w(n, 'держатся') - 6;
	const give = w(n, 'не') - 4;
	const hug = sm(f, tog, tog + 24);
	return (
		<AbsoluteFill>
			<Stage16 bg="#4f5a4c">
				<Cabin f={f} dark={0.75} />
				<AtTable f={f} id="z6s22" weak={1 - hug * 0.4} hug={hug} dark={1} floor />
				<rect x={0} y={0} width={1920} height={1080} fill="#0a0e14" opacity={0.2} />
			</Stage16>
			<Chip f={f} at={w(n, 'слабеют')} x={960} y={170} text="ЕДВА ВСТАЮТ" color="#5a6066" size={52} to={tog - 6} />
			<Chip f={f} at={tog + 6} x={960} y={150} text="ВМЕСТЕ" color={GREEN} size={60} />
			<Big f={f} at={give} text="НЕ СДАЮТСЯ" y={290} size={120} color="#ffffff" />
		</AbsoluteFill>
	);
};

// ============================================================ 23. day 49, 7 March: on the horizon — the American carrier «Кирсардж» =====
export const S23: React.FC = () => {
	const n = 23;
	const f = useCurrentFrame();
	const date = w(n, 'седьмое') - 4;
	const hz = w(n, 'горизонте') - 6;
	const name = w(n, 'кирсардж') - 10;
	const WL = 600;
	const zoom = interpolate(f, [hz, hz + 60], [1, 1.6], {...clamp, easing: E});
	const cam: Cam = {s: zoom, cx: 960 + (1400 - 960) * ((zoom - 1) / 0.6), cy: 540 + (560 - 540) * ((zoom - 1) / 0.6)};
	const [cx, cy] = toScr(cam, 1420, WL - 60);
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc0e0">
				<g transform={camT(cam)}>
					<rect x={-600} y={-400} width={3200} height={1400} fill="#bfe3f6" />
					<Sky id="z6s23" tone="day" h={WL + 40} sun={[300, 170]} f={f} />
					<WaterBody id="z6s23w" f={f} wl={WL} tone="sea" x0={-300} x1={2300} />
					<g transform={`translate(1420,${WL + 6})`} opacity={lin(f, hz - 10, hz + 20)}>
						<Carrier s={0.32} f={f} />
					</g>
					{/* the barge's bow and a soldier at the rail in the front */}
					<g transform={`translate(300,${WL + 330 + Math.sin(f / 14) * 6})`}>
						<rect x={-500} y={-150} width={1000} height={200} fill="#7d8a86" />
						<rect x={-500} y={-156} width={1000} height={12} fill="#9aa8a4" />
						{Array.from({length: 10}).map((_, i) => (
							<line key={i} x1={-460 + i * 100} y1={-156} x2={-460 + i * 100} y2={-220} stroke="#5f6b68" strokeWidth={8} />
						))}
						<line x1={-500} y1={-220} x2={500} y2={-220} stroke="#5f6b68" strokeWidth={8} />
						<P
							who="poplavsky"
							id="z6s23p"
							x={40}
							y={-140}
							scale={0.44}
							face={{eyes: f >= hz ? 'wide' : 'narrow', mouth: f >= hz ? 'o' : 'flat', brows: f >= hz ? 'raised' : 'worried', look: [0.9, -0.2], stubble: true}}
							armR={{target: [70, -1010], bend: -1}}
							armL={{target: [-100, -560], bend: 1}}
						/>
					</g>
					<WaterFront f={f} wl={WL} tone="sea" k={0.4} x0={-300} x1={2300} />
				</g>
			</Stage16>
			<div style={{position: 'absolute', left: 1300, top: 240, transform: `scale(${pop(f, date, 12)}) rotate(4deg)`}}>
				{f >= date && (
					<svg width={260} height={300} viewBox="-130 -160 260 300">
						<CalPage x={0} y={0} day="7" month="МАРТА" s={1} />
					</svg>
				)}
			</div>
			{f >= name && <NameTag f={f} at={name} x={cx} y={cy - 40} name="АВИАНОСЕЦ «КИРСАРДЖ»" sub="США" color={BLUE} size={40} />}
		</AbsoluteFill>
	);
};

// ============================================================ 24. helicopters lift off from the carrier and take all four — alive =====
export const S24: React.FC = () => {
	const n = 24;
	const f = useCurrentFrame();
	const up = w(n, 'поднимаются') - 6;
	const take = w(n, 'забирают') - 10;
	const alive = w(n, 'живых') - 2;
	const WL = 640;
	const hx = interpolate(f, [up, take], [1500, 900], {...clamp, easing: E});
	const hy = interpolate(f, [up, take], [WL - 60, 260], {...clamp, easing: E});
	const lift = lin(f, take + 6, take + 40);
	const count = Math.min(4, 1 + Math.floor(lin(f, take + 10, alive) * 4));
	return (
		<AbsoluteFill>
			<Stage16 bg="#8fc0e0">
				<Sky id="z6s24" tone="day" h={WL + 40} sun={[260, 160]} f={f} />
				<WaterBody id="z6s24w" f={f} wl={WL} tone="sea" x0={-300} x1={2300} />
				<g transform={`translate(1560,${WL + 4})`}>
					<Carrier s={0.6} f={f} helis={f < up ? 2 : 1} />
				</g>
				<g transform={`translate(800,${WL + 70 + Math.sin(f / 14) * 4})`}>
					<Barge s={0.9} f={f} flag={false}>
						{[0, 1, 2].map((i) => (
							<P
								key={i}
								who={SOLDIERS[i + 1]}
								id={`z6s24p${i}`}
								x={60 + i * 90}
								y={-74}
								scale={0.16}
								face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [0, -1], stubble: true}}
								armR={{target: [140, -1000], bend: -1}}
							/>
						))}
					</Barge>
				</g>
				{/* the rescue line and a man going up */}
				{lift > 0 && (
					<g>
						<line x1={hx + 10} y1={hy} x2={hx + 10} y2={hy + 380 - lift * 260} stroke="#3a3f47" strokeWidth={5} />
						<g transform={`translate(${hx + 10},${hy + 380 - lift * 260})`}>
							<P who="ziganshin" id="z6s24z" x={0} y={200} scale={0.16} face={{eyes: 'open', mouth: 'smile', stubble: true, look: [0, -1]}} armL={{target: [-20, -1000], bend: 1}} armR={{target: [20, -1000], bend: -1}} />
						</g>
					</g>
				)}
				<g transform={`translate(${hx},${hy})`}>
					<Heli f={f} s={0.62} kind="navy" />
				</g>
				{f >= up && (
					<g transform={`translate(${2000 - lin(f, up + 30, len(n)) * 700},${WL - 220 - lin(f, up + 30, len(n)) * 150})`}>
						<Heli f={f + 5} s={0.42} kind="navy" />
					</g>
				)}
				<WaterFront f={f} wl={WL} tone="sea" k={0.35} x0={-300} x1={2300} />
			</Stage16>
			<Chip f={f} at={up} x={1500} y={160} text="ВЕРТОЛЁТЫ" color={BLUE} size={52} />
			{f >= take + 10 && <Chip f={f} at={take + 10} x={420} y={340} text={`ЗАБРАЛИ: ${count} ИЗ 4`} color={INK} size={52} to={alive - 6} />}
			<Big f={f} at={alive} text="ЖИВЫ!" y={420} size={170} color="#7cf09a" />
		</AbsoluteFill>
	);
};
export const _S2 = {Plaque, YEL};
