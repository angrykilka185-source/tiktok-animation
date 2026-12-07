// Чоби's own pages in «Каково это — умереть в пожаре»: «Я — Чоби» (4); the numbers — more than 7 000 a year in Russia,
// mostly at home, at night, asleep (5); two of three are killed by the smoke, not by the fire (6); the heater straight
// into the wall socket, a metre from the curtains, the garland off for the night (9); a working detector halves the risk
// and costs as much as a pizza (12); ten minutes from the spark — why so fast? (24); a door gives you minutes (29); a
// story about knowing where the exit is (42); the recap with Гога, who nods and goes off for a battery (55–57); the
// question (59); «подпишись» (60).
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {Choby} from '../components/Choby';
import {HEAVY} from '../components/Overlays';
import {armAt, FEET, HX, INK, len, Line, mirror, Page, PRESENT, S, SHRUG, Stand, TEN, Title, useHost} from './chobiKit';
import {Battery, Cross, Detector, FireDefs, Flame, FlameRow, Heater, PowerStrip, RED, YEL, You} from './kit';
import {ExitSign} from './s5';
import {w} from './voice';

const GREEN = '#3aa86a';
const ORANGE = '#f08a2a';
const SMOKE = '#7c7c88';
const GX = 1730; // Гога on the page
const stepX = (f: number, from: number, to: number, at = 0, dur = 14) => {
	const t = Math.max(0, Math.min(1, (f - at) / dur));
	return {x: from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * t)), walk: f >= at && f < at + dur ? (2 * Math.PI * (f - at)) / dur : undefined};
};
const gogaIn = (f: number, at: number, toX: number, dur = 20) => {
	const t = Math.max(0, Math.min(1, (f - at) / dur));
	return {x: 2180 + (toX - 2180) * t * (2 - t), walk: f >= at && f < at + dur ? (6 * Math.PI * (f - at)) / dur : undefined};
};
const html = (x: number, y: number, s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
	position: 'absolute',
	left: x,
	top: y,
	transform: `translate(-50%,-50%) scale(${s})`,
	fontFamily: HEAVY,
	fontWeight: 900,
	whiteSpace: 'nowrap',
	...extra,
});
const pill = (bg: string): React.CSSProperties => ({background: bg, color: '#fff', padding: '10px 26px', borderRadius: 18, boxShadow: '0 8px 20px rgba(0,0,0,0.18)'});
const Shadow: React.FC<{x: number; r?: number}> = ({x, r = 104}) => <ellipse cx={x} cy={FEET + 6} rx={r} ry={14} fill="#000" opacity={0.09} />;
// Гога on the page
const Goga: React.FC<{
	g: number;
	x?: number;
	s?: number;
	dy?: number;
	face?: React.ComponentProps<typeof You>['face'];
	armL?: React.ComponentProps<typeof You>['armL'];
	armR?: React.ComponentProps<typeof You>['armR'];
	walk?: number;
	turn?: number;
}> = ({g, x = GX, s = 0.8, dy = 0, face, armL, armR, walk, turn}) => (
	<>
		<Shadow x={x} />
		<You x={x} y={FEET + dy} s={s} f={g} walk={walk} turn={turn} face={face} armL={armL} armR={armR} />
	</>
);
const Host: React.FC<{g: number; k?: number; b: number; jaw: number; blink: number; tilt: number; x?: number; walk?: number; look?: [number, number]; armR: React.ComponentProps<typeof Choby>['armR']; armL?: React.ComponentProps<typeof Choby>['armL']}> = ({
	g,
	k = 1,
	b,
	jaw,
	blink,
	tilt,
	x = HX,
	walk,
	look = [0.75, -0.2],
	armR,
	armL = 'hip',
}) => (
	<Stand k={k} b={b}>
		<Choby x={x} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={look} armR={armR} armL={armL} walk={walk} />
	</Stand>
);

// ------------------------------------------------------------------------------------------- the icons -----
const Person: React.FC<{x: number; y: number; s?: number; c: string}> = ({x, y, s = 1, c}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<circle cx={0} cy={-172} r={42} fill={c} />
		<path d="M -64,0 L -64,-72 C -64,-112 -38,-124 0,-124 C 38,-124 64,-112 64,-72 L 64,0 Z" fill={c} />
	</g>
);
const Puffs: React.FC<{x: number; y: number; g: number; k: number; r?: number}> = ({x, y, g, k, r = 70}) =>
	k <= 0.01 ? null : (
		<g opacity={k}>
			{Array.from({length: 7}).map((_, i) => {
				const a = (i / 7) * Math.PI * 2 + g / 40;
				return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.6} r={34 + (i % 3) * 10} fill={SMOKE} opacity={0.55} />;
			})}
		</g>
	);
const Tree: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-13} y={-34} width={26} height={40} fill="#8a5e30" stroke={INK} strokeWidth={4} />
		<path d="M 0,-176 L 58,-104 L 30,-104 L 76,-34 L -76,-34 L -30,-104 L -58,-104 Z" fill={GREEN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M -110,-60 L -70,-120 L -40,-60 Z" fill="#5ac08a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
	</g>
);
const Factory: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={58} y={-196} width={30} height={100} fill="#7a838d" stroke={INK} strokeWidth={5} />
		<path d="M -96,6 L -96,-100 L -46,-140 L -46,-100 L 4,-140 L 4,-100 L 54,-140 L 54,-100 L 96,-100 L 96,6 Z" fill="#aab3bd" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		{[-66, -26, 14, 54].map((wx) => (
			<rect key={wx} x={wx} y={-74} width={26} height={30} fill="#9fd0ee" stroke={INK} strokeWidth={3} />
		))}
	</g>
);
const House: React.FC<{x: number; y: number; g: number; fire?: number}> = ({x, y, g, fire = 0}) => (
	<g transform={`translate(${x},${y})`}>
		<path d="M -92,6 L -92,-96 L 0,-176 L 92,-96 L 92,6 Z" fill="#f2c88a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-26} y={-66} width={50} height={72} fill="#8a5e30" stroke={INK} strokeWidth={4} />
		<rect x={36} y={-84} width={42} height={38} fill={fire > 0 ? '#ff9a3a' : '#9fd0ee'} stroke={INK} strokeWidth={4} />
		{fire > 0 && <Flame x={57} y={-48} w={30} h={42 * fire} f={g} seed={3} glow={0.3} />}
	</g>
);
const Pizza: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<circle r={112} fill="#e0a048" stroke={INK} strokeWidth={6} />
		<circle r={94} fill="#f4d26a" />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 3) * 112} y2={Math.sin((i * Math.PI) / 3) * 112} stroke="#c8862a" strokeWidth={5} />
		))}
		{(
			[
				[-40, -50],
				[36, -44],
				[-56, 18],
				[10, 6],
				[50, 40],
				[-14, 60],
			] as const
		).map(([px, py], i) => (
			<circle key={i} cx={px} cy={py} r={15} fill="#c8362a" stroke="#8a2018" strokeWidth={3} />
		))}
	</g>
);
const Skull: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -40,12 C -64,-8 -64,-74 0,-78 C 64,-74 64,-8 40,12 L 30,34 L -30,34 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={-21} cy={-28} r={14} fill={INK} />
		<circle cx={21} cy={-28} r={14} fill={INK} />
		<path d="M 0,-8 L -8,6 L 8,6 Z" fill={INK} />
		{[-14, 0, 14].map((tx) => (
			<line key={tx} x1={tx} y1={20} x2={tx} y2={34} stroke={INK} strokeWidth={4} />
		))}
	</g>
);
const Spark: React.FC<{x: number; y: number; s?: number; g: number}> = ({x, y, s = 1, g}) => {
	const pts = Array.from({length: 16})
		.map((_, i) => {
			const r = i % 2 ? 22 : 56 + Math.sin(g / 3 + i) * 6;
			const a = (i / 16) * Math.PI * 2;
			return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
		})
		.join(' ');
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<polygon points={pts} fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<circle r={16} fill="#fff" />
		</g>
	);
};
const Clock: React.FC<{x: number; y: number; r?: number; g: number; spin?: number}> = ({x, y, r = 90, g, spin = 1}) => (
	<g transform={`translate(${x},${y})`}>
		<circle r={r} fill="#fff" stroke={INK} strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => {
			const a = (i / 12) * Math.PI * 2;
			return <line key={i} x1={Math.cos(a) * r * 0.78} y1={Math.sin(a) * r * 0.78} x2={Math.cos(a) * r * 0.9} y2={Math.sin(a) * r * 0.9} stroke={INK} strokeWidth={i % 3 ? 3 : 6} />;
		})}
		<line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${g * 6 * spin})`} />
		<line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${g * 0.5 * spin})`} />
		<circle r={8} fill={INK} />
	</g>
);

// ============================================================ 4. «Я — Чоби»: how it feels to die in a fire, minute by minute =====
export const C04: React.FC = () => {
	const n = 4;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const t = w(n, 'каково') - 6;
	const die = w(n, 'умереть') - 6;
	const min = w(n, 'минута') - 6;
	const why = w(n, 'почему') - 6;
	const go = w(n, 'поехали') - 6;
	const armR = armAt(
		1,
		f,
		[
			[0, 'wave'],
			[t - 8, PRESENT],
			[why, SHRUG],
			[go, 'point'],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					<Title f={f} at={t} x={1290} y={190} size={66} text="КАКОВО ЭТО —" />
					<Title f={f} at={die} x={1320} y={305} size={84} color={RED} text="УМЕРЕТЬ В ПОЖАРЕ" />
					{f >= min && <div style={html(1290, 540, pop(f, min, 11), {...pill(INK), fontSize: 40})}>⏱ МИНУТА ЗА МИНУТОЙ</div>}
					{f >= why && <div style={html(1290, 640, pop(f, why, 11), {...pill(ORANGE), fontSize: 40})}>ЧТО УБИВАЕТ НА САМОМ ДЕЛЕ?</div>}
				</>
			}
		>
			<FireDefs />
			{f >= die && (
				<g opacity={interpolate(f, [die, die + 10], [0, 1], clamp)}>
					<FlameRow x0={880} x1={1700} y={420} h={56} f={g} seed={4} glow={0.25} />
				</g>
			)}
			<Host g={g} k={k} b={b} jaw={jaw} blink={blink} tilt={tilt} look={f < t ? [0.1, 0.1] : [0.75, -0.2]} armR={armR} />
		</Page>
	);
};

// ============================================================ 5. the numbers: more than 7 000 a year; at home; at night, asleep =====
export const C05: React.FC = () => {
	const n = 5;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const nums = w(n, 'цифры') - 6;
	const big = w(n, 'больше') - 6;
	const forest = w(n, 'лесу') - 4;
	const plant = w(n, 'заводе') - 4;
	const home = w(n, 'дома') - 4;
	const night = w(n, 'ночью') - 6;
	const cnt = Math.round(interpolate(f, [big, big + 30], [0, 7000], {...clamp, easing: Easing.out(Easing.cubic)}) / 100) * 100;
	const ic = (at: number) => (f >= at ? pop(f, at, 12) : 0);
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[big, TEN],
			[forest, PRESENT],
			[night, SHRUG],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Title f={f} at={nums} x={1300} y={130} size={56} text="ЦИФРЫ" />
					{f >= big && <div style={html(1300, 250, pop(f, big, 12), {fontSize: 110, color: RED})}>{`> ${cnt.toLocaleString('ru-RU').replace(/ /g, ' ')}`}</div>}
					{f >= big + 8 && <div style={html(1300, 345, pop(f, big + 8, 11), {fontSize: 36, color: INK})}>ГИБНУТ ПРИ ПОЖАРАХ В РОССИИ КАЖДЫЙ ГОД</div>}
					{f >= forest && <div style={html(1010, 660, pop(f, forest, 11), {...pill('#6a7280'), fontSize: 30})}>НЕ В ЛЕСУ</div>}
					{f >= plant && <div style={html(1300, 660, pop(f, plant, 11), {...pill('#6a7280'), fontSize: 30})}>НЕ НА ЗАВОДЕ</div>}
					{f >= home && <div style={html(1590, 660, pop(f, home, 11), {...pill(RED), fontSize: 34})}>ДОМА</div>}
					{f >= night && <div style={html(1300, 770, pop(f, night, 11), {...pill(INK), fontSize: 40})}>ЧАСТО — НОЧЬЮ, ВО СНЕ</div>}
				</>
			}
		>
			<FireDefs />
			{[
				[1010, forest, <Tree key="t" x={0} y={0} />],
				[1300, plant, <Factory key="p" x={0} y={0} />],
			].map(([x, at, el], i) => {
				const kk = ic(at as number);
				return kk > 0.01 ? (
					<g key={i} transform={`translate(${x},600) scale(${kk})`}>
						{el as React.ReactNode}
					</g>
				) : null;
			})}
			<Cross f={f} at={forest + 8} x={1010} y={520} r={80} />
			<Cross f={f} at={plant + 8} x={1300} y={520} r={80} />
			{ic(home) > 0.01 && (
				<g transform={`translate(1590,600) scale(${ic(home)})`}>
					<circle cx={0} cy={-80} r={130} fill="none" stroke={RED} strokeWidth={8} opacity={0.9} />
					<House x={0} y={0} g={g} fire={1} />
				</g>
			)}
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 6. two of three are killed not by the fire but by the smoke =====
export const C06: React.FC = () => {
	const n = 6;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const main = w(n, 'главное') - 6;
	const two = w(n, 'двух') - 6;
	const fire = w(n, 'огонь') - 4;
	const smoke = w(n, 'дым') - 4;
	const pk = f >= two ? pop(f, two, 12) : 0;
	const sk = interpolate(f, [smoke, smoke + 12], [0, 1], clamp);
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[two, PRESENT],
			[smoke, 'point'],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Title f={f} at={main} x={1300} y={130} size={56} text="ГЛАВНОЕ" />
					{f >= two && <div style={html(1300, 250, pop(f, two + 4, 12), {fontSize: 110, color: INK})}>2 ИЗ 3</div>}
					{f >= fire && <div style={html(1530, 720, pop(f, fire, 11), {...pill(ORANGE), fontSize: 34})}>ОГОНЬ</div>}
					{f >= smoke && <div style={html(1155, 720, pop(f, smoke, 11), {...pill('#4a4a54'), fontSize: 40})}>ДЫМ</div>}
				</>
			}
		>
			<FireDefs />
			{pk > 0.01 && (
				<g transform={`translate(1300,640) scale(${pk}) translate(-1300,-640)`}>
					<Person x={1040} y={640} s={0.9} c={sk > 0 ? '#5a5a64' : INK} />
					<Person x={1270} y={640} s={0.9} c={sk > 0 ? '#5a5a64' : INK} />
					<Person x={1530} y={640} s={0.9} c={f >= fire ? ORANGE : INK} />
					{f >= fire && <Flame x={1530} y={640} w={120} h={90 * interpolate(f, [fire, fire + 8], [0, 1], clamp)} f={g} seed={6} glow={0.3} />}
					<Puffs x={1040} y={500} g={g} k={sk} />
					<Puffs x={1270} y={500} g={g + 20} k={sk} />
				</g>
			)}
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 9. the heater straight into the socket, a metre away; the garland off =====
export const C09: React.FC = () => {
	const n = 9;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const heater = w(n, 'обогреватель') - 6;
	const direct = w(n, 'прямо') - 4;
	const metre = w(n, 'метра') - 6;
	const garland = w(n, 'гирлянду') - 4;
	const off = w(n, 'выключай') - 2;
	const plug = interpolate(f, [direct, direct + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const arrow = interpolate(f, [metre, metre + 12], [0, 1], clamp);
	const lit = f < off + 4;
	const SOCK: [number, number] = [1010, 620];
	const STRIP: [number, number] = [930, 790];
	const HXH = 1180;
	// the plug: from the strip on the floor up to the wall socket
	const pe: [number, number] = [STRIP[0] + 60 + (SOCK[0] - STRIP[0] - 60) * plug, STRIP[1] - 16 + (SOCK[1] - STRIP[1] + 16) * plug];
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[direct, PRESENT],
			[metre, TEN],
			[garland, 'point'],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= direct + 10 && <div style={html(1090, 430, pop(f, direct + 10, 11), {...pill(GREEN), fontSize: 34})}>✓ ПРЯМО В РОЗЕТКУ</div>}
					{f >= metre && <div style={html(1440, 520, pop(f, metre, 11), {fontSize: 52, color: INK})}>≥ 1 М</div>}
					{f >= metre + 10 && <div style={html(1440, 700, pop(f, metre + 10, 11), {...pill('#6a7280'), fontSize: 28})}>ОТ ШТОР, ДИВАНА, КРОВАТИ</div>}
					{f >= garland && <div style={html(1360, 250, pop(f, garland, 11), {...pill(INK), fontSize: 34})}>{f >= off ? 'ГИРЛЯНДУ НА НОЧЬ — ВЫКЛ' : 'ГИРЛЯНДА'}</div>}
				</>
			}
		>
			{/* the wall, the socket, the curtain */}
			<rect x={880} y={110} width={1000} height={690} rx={20} fill="#f6efe4" />
			<rect x={SOCK[0] - 40} y={SOCK[1] - 40} width={80} height={80} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
			<circle cx={SOCK[0] - 14} cy={SOCK[1]} r={7} fill={INK} />
			<circle cx={SOCK[0] + 14} cy={SOCK[1]} r={7} fill={INK} />
			<rect x={1660} y={140} width={10} height={10} fill="none" />
			<rect x={1640} y={130} width={200} height={12} rx={6} fill="#8a6a4a" />
			<path d="M 1650,142 L 1830,142 L 1830,790 Q 1740,800 1650,790 Z" fill="#d9604a" />
			{[1680, 1720, 1760, 1800].map((x) => (
				<rect key={x} x={x - 4} y={142} width={8} height={640} rx={4} fill="#b8452f" opacity={0.75} />
			))}
			{/* the garland across the top */}
			<path d="M 900,170 Q 1080,220 1260,170 Q 1440,220 1620,170" stroke="#1f5a2f" strokeWidth={5} fill="none" />
			{Array.from({length: 12}).map((_, i) => {
				const x = 920 + i * 60;
				const y = 172 + Math.sin(((x - 900) / 360) * Math.PI) * 24 + 10;
				const c = ['#ff4a4a', '#ffd34a', '#4ac8ff', '#6ae06a'][i % 4];
				const on = lit && (f + i * 5) % 24 < 18;
				return (
					<g key={i}>
						{on && <circle cx={x} cy={y + 8} r={16} fill={c} opacity={0.35} />}
						<ellipse cx={x} cy={y + 8} rx={8} ry={11} fill={lit ? c : '#b9b3a6'} stroke={INK} strokeWidth={2} />
					</g>
				);
			})}
			{/* the strip on the floor (crossed), the heater, its plug */}
			<PowerStrip x={STRIP[0]} y={STRIP[1]} s={0.5} plugs={['', '', '']} led={false} />
			<Cross f={f} at={heater + 10} x={STRIP[0] + 50} y={STRIP[1] - 16} r={46} />
			<Heater x={HXH} y={798} s={1.35} on f={g} />
			<path d={`M ${HXH - 64},${770} C ${HXH - 130},${790} ${pe[0] + 60},${pe[1] + 60} ${pe[0] + 18},${pe[1]}`} stroke="#3a3a42" strokeWidth={6} fill="none" />
			<rect x={pe[0] - 8} y={pe[1] - 18} width={30} height={36} rx={6} fill="#f4f4f0" stroke={INK} strokeWidth={4} />
			{/* a metre from the curtain */}
			{arrow > 0 && (
				<g stroke={INK} strokeWidth={7} strokeLinecap="round" fill={INK}>
					<line x1={HXH + 70} y1={590} x2={HXH + 70 + (1640 - HXH - 80) * arrow} y2={590} />
					<path d={`M ${HXH + 70},590 l 26,-16 l 0,32 Z`} strokeWidth={3} />
					{arrow >= 1 && <path d="M 1630,590 l -26,-16 l 0,32 Z" strokeWidth={3} />}
				</g>
			)}
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 12. a working detector halves the risk; it costs as much as a pizza =====
export const C12: React.FC = () => {
	const n = 12;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const det = w(n, 'датчиком') - 6;
	const chance = w(n, 'шанс') - 4;
	const half = w(n, 'вдвое') - 4;
	const cost = w(n, 'стоит') - 4;
	const pizza = w(n, 'пицца') - 4;
	const dk = f >= det ? pop(f, det, 12) : 0;
	const h1 = interpolate(f, [chance, chance + 14], [0, 360], {...clamp, easing: Easing.out(Easing.cubic)});
	const h2 = interpolate(f, [half, half + 14], [0, 180], {...clamp, easing: Easing.out(Easing.cubic)});
	const pk = f >= pizza ? pop(f, pizza, 12) : 0;
	const BASE = 720;
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[half, PRESENT],
			[pizza, SHRUG],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= det + 6 && <div style={html(1060, 420, pop(f, det + 6, 11), {...pill(GREEN), fontSize: 30})}>РАБОТАЕТ</div>}
					{f >= chance && <div style={html(1440, BASE + 40, pop(f, chance, 11), {fontSize: 26, color: INK})}>БЕЗ ДАТЧИКА</div>}
					{f >= half && <div style={html(1660, BASE + 40, pop(f, half, 11), {fontSize: 26, color: INK})}>С ДАТЧИКОМ</div>}
					{f >= half + 6 && <div style={html(1660, BASE - 250, pop(f, half + 6, 11), {...pill(GREEN), fontSize: 36})}>ВДВОЕ НИЖЕ</div>}
					{f >= cost && <div style={html(1060, 770, pop(f, cost, 11), {...pill(INK), fontSize: 34})}>{f >= pizza ? 'СТОИТ КАК ПИЦЦА' : 'А СТОИТ…'}</div>}
				</>
			}
		>
			{dk > 0.01 && (
				<g transform={`translate(1060,250) scale(${dk})`}>
					<rect x={-190} y={-110} width={380} height={30} rx={8} fill="#e8e4d8" />
					<Detector x={0} y={-80} s={2.4} led="green" f={g} />
				</g>
			)}
			{/* the risk of dying in a house fire: without a detector — with one */}
			<line x1={1320} y1={BASE} x2={1780} y2={BASE} stroke={INK} strokeWidth={6} />
			{h1 > 0 && <rect x={1380} y={BASE - h1} width={120} height={h1} rx={10} fill={RED} />}
			{h2 > 0 && <rect x={1600} y={BASE - h2} width={120} height={h2} rx={10} fill={GREEN} />}
			{h2 > 0 && <line x1={1380} y1={BASE - 360} x2={1740} y2={BASE - 360} stroke={RED} strokeWidth={4} strokeDasharray="12 10" opacity={0.6} />}
			{pk > 0.01 && <Pizza x={1060} y={600} s={pk} />}
			{pk > 0.01 && (
				<text x={1060 - 180} y={620} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={80 * pk} fill={INK}>
					≈
				</text>
			)}
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 24. ten minutes from the spark to death — why so fast? =====
export const C24: React.FC = () => {
	const n = 24;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const ten = w(n, 'десять') - 6;
	const spark = w(n, 'искры') - 6;
	const death = w(n, 'смерти') - 6;
	const why = w(n, 'почему') - 6;
	const bar = interpolate(f, [spark, death + 6], [0, 1], clamp);
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[ten, TEN],
			[why, SHRUG],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= ten && <div style={html(1300, 200, pop(f, ten, 12), {fontSize: 120, color: RED})}>10 МИНУТ</div>}
					{f >= spark && <div style={html(980, 560, pop(f, spark, 11), {fontSize: 30, color: INK})}>ИСКРА</div>}
					{f >= death && <div style={html(1620, 560, pop(f, death, 11), {fontSize: 30, color: INK})}>СМЕРТЬ</div>}
					{f >= why && <div style={html(1300, 720, pop(f, why, 12), {fontSize: 64, color: INK, textShadow: `5px 5px 0 ${YEL}`})}>ПОЧЕМУ ТАК БЫСТРО?</div>}
				</>
			}
		>
			{f >= spark && <Spark x={980} y={420} g={g} s={pop(f, spark, 10)} />}
			{f >= spark && (
				<g>
					<rect x={1050} y={406} width={500} height={28} rx={14} fill="#eee6da" />
					<rect x={1050} y={406} width={500 * bar} height={28} rx={14} fill={ORANGE} />
				</g>
			)}
			{f >= death && <Skull x={1620} y={436} s={pop(f, death, 10) * 1.1} />}
			<Host g={g} k={k} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} armL={f >= why ? mirror(SHRUG) : 'hip'} />
		</Page>
	);
};

// ============================================================ 29. an ordinary door gives you minutes: sleep with it shut, shut it behind you =====
export const C29: React.FC = () => {
	const n = 29;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const door = w(n, 'дверь') - 6;
	const mins = w(n, 'минуты') - 6;
	const sleep = w(n, 'спи') - 6;
	const run = w(n, 'убегая') - 6;
	const dk = f >= door ? pop(f, door, 12) : 0;
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[door, PRESENT],
			[sleep, 'point'],
		],
		g,
	);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= mins && <div style={html(1450, 520, pop(f, mins, 11), {...pill(GREEN), fontSize: 40})}>+ МИНУТЫ</div>}
					<Line f={f} at={sleep} x={900} y={680} size={34} text="СПИ С ЗАКРЫТОЙ ДВЕРЬЮ" />
					<Line f={f} at={run} x={900} y={770} size={34} text="УБЕГАЕШЬ — ЗАКРЫВАЙ ДВЕРИ ЗА СОБОЙ" />
				</>
			}
		>
			{dk > 0.01 && (
				<g transform={`translate(1100,400) scale(${dk})`}>
					<rect x={-118} y={-196} width={236} height={384} fill="#8a5e30" />
					<rect x={-102} y={-180} width={204} height={368} fill="#a8743f" stroke="#6a4626" strokeWidth={5} />
					<rect x={-80} y={-156} width={160} height={140} rx={8} fill="none" stroke="#8a5e30" strokeWidth={6} />
					<rect x={-80} y={10} width={160} height={150} rx={8} fill="none" stroke="#8a5e30" strokeWidth={6} />
					<circle cx={70} cy={0} r={11} fill="#e8c27a" stroke="#8a6a2a" strokeWidth={3} />
					{/* the ribbon and the bow: a present */}
					<rect x={-14} y={-180} width={28} height={368} fill={RED} opacity={0.92} />
					<rect x={-102} y={-34} width={204} height={28} fill={RED} opacity={0.92} />
					<path d="M 0,-20 C -60,-90 -100,-30 -40,-10 Z M 0,-20 C 60,-90 100,-30 40,-10 Z" fill={RED} stroke="#8a1416" strokeWidth={4} strokeLinejoin="round" />
					<circle cx={0} cy={-20} r={14} fill="#8a1416" />
				</g>
			)}
			{f >= mins && <Clock x={1450} y={340} r={100 * pop(f, mins, 12)} g={g} spin={2} />}
			<Host g={g} k={k} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 42. a story about why it matters to know where the exit is =====
export const C42: React.FC = () => {
	const n = 42;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const story = w(n, 'история') - 6;
	const exit = w(n, 'выход') - 6;
	const on = f >= exit ? (f < exit + 10 ? (Math.floor((f - exit) / 2) % 2 ? 0.3 : 1) : 1) : 0;
	const sk = f >= story ? pop(f, story, 12) : 0;
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[story, PRESENT],
			[exit, 'point'],
		],
		g,
	);
	return (
		<Page n={n} f={f} shadow={k} html={<>{f >= exit && <div style={html(1290, 760, pop(f, exit + 4, 11), {...pill(GREEN), fontSize: 40})}>ЗНАЙ, ГДЕ ВЫХОД</div>}</>}>
			<ExitSign x={1290} y={260} s={1.3} on={on} />
			{sk > 0.01 && (
				<g transform={`translate(1290,540) scale(${sk})`}>
					<rect x={-250} y={-90} width={500} height={180} rx={12} fill="#2a2018" />
					{Array.from({length: 10}).map((_, i) => (
						<g key={i}>
							<rect x={-232 + i * 48} y={-80} width={24} height={16} rx={4} fill="#e8dcc0" />
							<rect x={-232 + i * 48} y={64} width={24} height={16} rx={4} fill="#e8dcc0" />
						</g>
					))}
					<rect x={-214} y={-54} width={428} height={108} fill="#c9b48a" />
					<text x={0} y={26} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={76} fill="#4a3a22">
						1903
					</text>
				</g>
			)}
			<Host g={g} k={k} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={armR} />
		</Page>
	);
};

// ============================================================ 55. «Итак, Гога, повторим»: Гога comes in =====
export const C55: React.FC = () => {
	const n = 55;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const G = gogaIn(f, 0, GX);
	const rep = w(n, 'повторим') - 6;
	return (
		<Page n={n} f={f} shadow={k} html={<>{f >= rep && <div style={html(1180, 300, pop(f, rep, 11), {fontSize: 80, color: INK, textShadow: `5px 5px 0 ${YEL}`})}>ПОВТОРИМ</div>}</>}>
			<Goga g={g} x={G.x} walk={G.walk} face={{eyes: 'open', brows: 'neutral', mouth: 'flat', look: [-0.6, 0]}} />
			<Host
				g={g}
				k={k}
				b={b}
				jaw={jaw}
				blink={blink}
				tilt={tilt}
				look={[0.8, 0]}
				armR={armAt(
					1,
					f,
					[
						[0, 'wave'],
						[14, 'point'],
					],
					g,
				)}
			/>
		</Page>
	);
};

// ============================================================ 56. the rules, line by line; Гога nods =====
const RULES: string[] = [
	'ОБОГРЕВАТЕЛЬ — В РОЗЕТКУ, НЕ У ШТОР',
	'В ДАТЧИКЕ — ВСЕГДА БАТАРЕЙКА',
	'СПИ С ЗАКРЫТОЙ ДВЕРЬЮ',
	'В ДЫМУ — ПОЛЗИ',
	'ПЕРЕД ДВЕРЬЮ — ПРОВЕРЬ ЕЁ ЛАДОНЬЮ',
	'ВЫБРАЛСЯ — НЕ ВОЗВРАЩАЙСЯ',
	'ТОЛЬКО ПО ЛЕСТНИЦЕ',
];
// a nod: the gaze dips and comes back, the body gives a little (k 0…1 through the nod)
const nodAt = (f: number, ats: number[]) => {
	let v = 0;
	for (const a of ats) if (f >= a && f < a + 14) v = Math.max(v, Math.sin((Math.PI * (f - a)) / 14));
	return v;
};
export const C56: React.FC = () => {
	const n = 56;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const L = [w(n, 'обогреватель') - 6, w(n, 'датчике') - 8, w(n, 'спи') - 6, w(n, 'дыму') - 6, w(n, 'перед') - 6, w(n, 'выбрался') - 6, w(n, 'только') - 6];
	const nod = nodAt(
		f,
		L.map((a) => a + 16),
	);
	const sx = stepX(f, HX, HX - 60);
	return (
		<Page
			sx={sx.x}
			n={n}
			f={f}
			html={
				<>
					{RULES.map((t, i) => (
						<Line key={t} f={f} at={L[i]} x={760} y={150 + i * 92} size={29} text={t} />
					))}
				</>
			}
		>
			<Goga g={g} x={1770} dy={nod * 6} face={{eyes: 'open', brows: 'neutral', mouth: 'flat', look: [-0.7, -0.1 + nod * 0.9]}} />
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} x={sx.x} walk={sx.walk} look={[0.8, -0.1]} armR={armAt(1, f, [[0, 'point'], [L[0], PRESENT]], g)} />
		</Page>
	);
};

// ============================================================ 57. Гога nods — and goes to the shop for a battery first of all =====
export const C57: React.FC = () => {
	const n = 57;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const nodA = w(n, 'кивает') - 2;
	const go = w(n, 'идёт') - 6;
	const shop = w(n, 'магазин') - 6;
	const bat = w(n, 'батарейкой') - 6;
	const nod = nodAt(f, [nodA, nodA + 14]);
	const walking = f >= go;
	const gx = walking ? GX + ((f - go) / 90) * 560 : GX;
	const bk = f >= bat ? pop(f, bat, 12) : 0;
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= shop && <div style={html(1640, 230, pop(f, shop, 11), {...pill(INK), fontSize: 38})}>В МАГАЗИН →</div>}
					{f >= bat && <div style={html(1180, 640, pop(f, bat + 4, 11), {...pill(GREEN), fontSize: 40})}>ЗА БАТАРЕЙКОЙ</div>}
				</>
			}
		>
			{bk > 0.01 && (
				<g>
					<circle cx={1180} cy={430} r={150 * bk} fill="#fff6c8" />
					<Battery x={1180} y={440} s={2.4 * bk} ang={-12} />
				</g>
			)}
			<Goga
				g={g}
				x={gx}
				dy={nod * 6}
				walk={walking ? (f - go) * 0.3 : undefined}
				turn={walking ? 0.8 : 0}
				face={walking ? {eyes: 'open', mouth: 'smile', brows: 'raised', look: [0.8, 0]} : {eyes: 'open', mouth: 'smile', brows: 'neutral', look: [-0.6, -0.1 + nod * 0.9]}}
			/>
			<Host
				g={g}
				b={b}
				jaw={jaw}
				blink={blink}
				tilt={tilt}
				x={HX - 60}
				look={[0.8, -0.1]}
				armR={armAt(
					1,
					f,
					[
						[0, PRESENT],
						[go, 'point'],
						[bat, 'wave'],
					],
					g,
				)}
			/>
		</Page>
	);
};

// ============================================================ 59. is there a smoke detector in your home? write in the comments =====
export const C59: React.FC = () => {
	const n = 59;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const det = w(n, 'датчик') - 6;
	const write = w(n, 'пиши') - 6;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= 6 && (
						<div style={html(1200, 440, pop(f, 6, 11), {fontSize: 50, color: INK, textAlign: 'center', lineHeight: 1.15})}>
							А У ТЕБЯ ДОМА ЕСТЬ
							<br />
							<span style={{color: RED}}>ДАТЧИК ДЫМА?</span>
						</div>
					)}
					{f >= write && <div style={html(1200, 610, pop(f, write, 11), {...pill(INK), fontSize: 44})}>ПИШИ В КОММЕНТАРИЯХ 👇</div>}
				</>
			}
		>
			{f >= 2 && (
				<g transform={`translate(1200,240) scale(${pop(f, 2, 12)})`}>
					<rect x={-190} y={-110} width={380} height={30} rx={8} fill="#e8e4d8" />
					<Detector x={0} y={-80} s={2.4} led={f >= det ? 'green' : 'off'} f={g} />
					<text x={230} y={10} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={120} fill={YEL} stroke={INK} strokeWidth={8} paintOrder="stroke">
						?
					</text>
				</g>
			)}
			<Goga g={g} face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.2]}} />
			<Host g={g} k={k} b={b} jaw={jaw} blink={blink} tilt={tilt} armR={SHRUG} armL={mirror(SHRUG)} />
		</Page>
	);
};

// ============================================================ 60. «подпишись»: CHOBI, the button, early access in the TG channel; Гога waves =====
export const C60: React.FC = () => {
	const n = 60;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const press = w(n, 'подпишись') - 6;
	const tgk = w(n, 'тгк') - 8;
	const link = w(n, 'ссылка') - 4;
	const armR = armAt(
		1,
		f,
		[
			[0, 'wave'],
			[press, PRESENT],
			[tgk, 'point'],
			[link + 14, 'wave'],
		],
		g,
	);
	const click = press + 22;
	const done = f >= click + 2;
	const cur = interpolate(f, [press + 6, press + 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const pressK = f >= click && f < click + 5 ? 0.93 : 1;
	const L = len(n);
	const XC = 1100;
	const sx = stepX(f, HX, HX - 60);
	return (
		<Page
			sx={sx.x}
			n={n}
			f={f}
			html={
				<>
					{f >= 6 && <div style={html(XC, 240, pop(f, 6, 12), {fontSize: 140, color: INK, textShadow: `9px 9px 0 ${YEL}`})}>CHOBI</div>}
					{f >= press && (
						<div
							style={html(XC, 450, pop(f, press, 12) * pressK, {
								background: done ? '#e4e4ea' : RED,
								color: done ? INK : '#fff',
								fontSize: 58,
								padding: '20px 50px 24px',
								borderRadius: 60,
								boxShadow: done ? 'none' : '0 8px 0 #8f1416',
							})}
						>
							{done ? 'ВЫ ПОДПИСАНЫ ✓' : 'ПОДПИСАТЬСЯ'}
						</div>
					)}
					{f >= press + 6 && f < click + 30 && (
						<svg width={80} height={90} viewBox="0 0 80 90" style={{position: 'absolute', left: 1480 - cur * 330, top: 760 - cur * 270, opacity: interpolate(f, [click + 20, click + 30], [1, 0], clamp)}}>
							<path d="M 6,4 L 6,70 L 22,56 L 34,84 L 46,78 L 34,52 L 56,52 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						</svg>
					)}
					{f >= tgk && <div style={html(XC, 630, pop(f, tgk, 12), {background: '#2a9ad8', color: '#fff', fontSize: 44, padding: '14px 36px', borderRadius: 22})}>РАННИЙ ДОСТУП — В ТГК</div>}
					{f >= link && f < L && <div style={html(XC, 720, pop(f, link, 12), {fontSize: 32, color: '#6a7280', letterSpacing: 2})}>ССЫЛКА В ПРОФИЛЕ</div>}
				</>
			}
		>
			<Goga
				g={g}
				face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.1]}}
				armR={armAt(
					1,
					f,
					[
						[0, 'down'],
						[link, 'wave'],
					],
					g,
				)}
			/>
			<Host g={g} b={b} jaw={jaw} blink={blink} tilt={tilt} x={sx.x} walk={sx.walk} look={f >= press && f < tgk ? [0.8, -0.1] : [0.1, 0.1]} armR={armR} />
		</Page>
	);
};

export const CHOBI_SHOTS: Partial<Record<number, React.FC>> = {
	4: C04,
	5: C05,
	6: C06,
	9: C09,
	12: C12,
	24: C24,
	29: C29,
	42: C42,
	55: C55,
	56: C56,
	57: C57,
	59: C59,
	60: C60,
};
