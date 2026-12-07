// «Каково это — умереть в пожаре» — shots 25–28 (the lab: two rooms set on fire — the grandma's room of wood, cotton
// and wool, the modern one of foam, synthetics and plastic; 3:40 against almost half an hour; mistake three — the open
// door: behind a closed one it stayed under 40°, behind an open one hundreds of degrees and tens of times more CO),
// 30–36 (the rewind: with a battery the detector would have screamed in the first minute; at three minutes Гога wakes
// coughing; what it is like in the smoke; he jumps up to his full height and falls; mistake four; 40° at the floor and
// over 300° at eye level, the throat swells; down — crawl; along the corridor under the heat, the flashover behind, the
// front door, the landing, fresh air; he closes the door and knocks on the neighbours' door: «Пожар!»).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {StopChobi} from './chobiKit';
import {BED, CEIL, DET, FDOOR, FLOOR, GogaCrawl, HW, LINTEL, PILLOW, smokeBR, WB} from './flat';
import {arm, Battery, camPath, Chip, Cross, Detector, fade, fadeOut, Flame, FlameRow, HEAVY, INK, Layer, mix, Plaque, punch, RED, Ring, SmokeLayer, Stage16, Tag, Therm, Vig, YEL, You} from './kit';
import {ReachArm, scr} from './s1';
import {CO, Flow, ft, Night} from './s2';
import {SHOTS} from './timeline';
import {w, wk} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const mmss = (t: number) => {
	const s = Math.max(0, Math.floor(t));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export const GREEN = '#3aa86a';

// ============================================================ the lab: two test rooms =====
const RW = 760;
const RH = 500;
// a test room built in the lab hall (screen units, x, y — its top left; RW × RH): a box open to us. old — wood,
// cotton, wool; new — foam, synthetics, plastic. burn 0…1 — from a small flame on the sofa's arm to the room ablaze
// under a thick smoke layer; flash 0…1 — the whole room in flames
const TestRoom: React.FC<{x: number; y: number; kind: 'old' | 'new'; f: number; burn?: number; flash?: number; id: string}> = ({x, y, kind, f, burn = 0, flash = 0, id}) => {
	const old = kind === 'old';
	const wall = old ? '#ead8b4' : '#dde2e8';
	const bx0 = 70;
	const bx1 = RW - 70;
	const by0 = 50;
	const by1 = RH - 90;
	const fl = burn > 0 ? 0.08 + burn * 0.92 : 0;
	return (
		<g transform={`translate(${x},${y})`}>
			<defs>
				<clipPath id={`${id}-c`}>
					<rect x={0} y={0} width={RW} height={RH} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}-c)`}>
				{/* the ceiling, the side walls and the floor in perspective; the back wall */}
				<path d={`M 0,0 L ${RW},0 L ${bx1},${by0} L ${bx0},${by0} Z`} fill={mix(wall, '#000', 0.16)} />
				<path d={`M 0,0 L ${bx0},${by0} L ${bx0},${by1} L 0,${RH} Z`} fill={mix(wall, '#000', 0.08)} />
				<path d={`M ${RW},0 L ${bx1},${by0} L ${bx1},${by1} L ${RW},${RH} Z`} fill={mix(wall, '#000', 0.08)} />
				<rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} fill={wall} />
				<path d={`M 0,${RH} L ${bx0},${by1} L ${bx1},${by1} L ${RW},${RH} Z`} fill={old ? '#9a6a40' : '#c4c6ca'} />
				{old
					? [1, 2, 3, 4].map((k) => <line key={k} x1={(RW / 5) * k} y1={RH} x2={bx0 + ((bx1 - bx0) / 5) * k} y2={by1} stroke="#7a5030" strokeWidth={3} />)
					: [1, 2, 3].map((k) => <line key={k} x1={0} y1={by1 + k * 22} x2={RW} y2={by1 + k * 22} stroke="#b0b3b8" strokeWidth={2} />)}
				{old ? (
					<g>
						{/* a framed picture, the wooden wardrobe, the sofa of wood and cotton, the round table, the wool rug */}
						<rect x={180} y={110} width={150} height={100} rx={4} fill="#c8a868" stroke="#6a4626" strokeWidth={8} />
						<path d="M 190,196 L 240,150 L 270,176 L 300,140 L 320,196 Z" fill="#6a9a5a" />
						<rect x={560} y={120} width={120} height={300} rx={6} fill="#8a5a32" stroke="#5a3618" strokeWidth={5} />
						<line x1={620} y1={126} x2={620} y2={414} stroke="#5a3618" strokeWidth={4} />
						<circle cx={610} cy={270} r={5} fill="#e8c27a" />
						<circle cx={630} cy={270} r={5} fill="#e8c27a" />
						<ellipse cx={360} cy={470} rx={250} ry={24} fill="#a83a32" stroke="#e8b84a" strokeWidth={5} />
						<ellipse cx={360} cy={470} rx={190} ry={15} fill="none" stroke="#e8b84a" strokeWidth={3} strokeDasharray="10 8" />
						<rect x={110} y={300} width={300} height={82} rx={10} fill="#efe4c8" stroke="#a89060" strokeWidth={4} />
						{[0, 1, 2, 3].map((k) => (
							<line key={k} x1={130 + k * 80} y1={304} x2={130 + k * 80} y2={378} stroke="#d8c8a0" strokeWidth={3} />
						))}
						<rect x={110} y={380} width={300} height={46} rx={8} fill="#efe4c8" stroke="#a89060" strokeWidth={4} />
						<rect x={92} y={330} width={30} height={110} rx={8} fill="#7a4a26" />
						<rect x={398} y={330} width={30} height={110} rx={8} fill="#7a4a26" />
						<rect x={112} y={424} width={12} height={30} fill="#5a3418" />
						<rect x={396} y={424} width={12} height={30} fill="#5a3418" />
						<ellipse cx={490} cy={378} rx={56} ry={14} fill="#9a6a3a" stroke="#5a3618" strokeWidth={4} />
						<rect x={484} y={384} width={12} height={70} fill="#7a4a26" />
					</g>
				) : (
					<g>
						{/* a poster, the plastic TV stand with a TV, the puffy foam sofa, the plastic chair, the shaggy synthetic rug */}
						<rect x={190} y={110} width={130} height={90} rx={6} fill="#ff6a8a" />
						<circle cx={255} cy={155} r={26} fill="#ffd24a" />
						<rect x={560} y={330} width={130} height={110} rx={10} fill="#22252c" />
						<rect x={566} y={196} width={118} height={124} rx={8} fill="#111" stroke="#33363e" strokeWidth={5} />
						<rect x={576} y={206} width={98} height={104} fill="#26365a" />
						<ellipse cx={360} cy={474} rx={260} ry={26} fill="#3a7ad0" />
						{Array.from({length: 26}).map((_, k) => (
							<line key={k} x1={110 + k * 20} y1={470} x2={106 + k * 20} y2={496} stroke="#2a5aa0" strokeWidth={4} />
						))}
						<rect x={100} y={286} width={330} height={100} rx={34} fill="#8a93a2" stroke="#6a7280" strokeWidth={5} />
						<rect x={92} y={360} width={346} height={74} rx={30} fill="#9aa4b4" stroke="#6a7280" strokeWidth={5} />
						<rect x={120} y={368} width={140} height={34} rx={16} fill="#aab4c4" />
						<rect x={270} y={368} width={140} height={34} rx={16} fill="#aab4c4" />
						<path d="M 470,300 Q 470,270 500,270 L 520,270 Q 540,270 540,300 L 536,372 L 474,372 Z" fill="#f6f6f4" stroke="#b8bcc2" strokeWidth={4} />
						<rect x={466} y={368} width={80} height={18} rx={8} fill="#f6f6f4" stroke="#b8bcc2" strokeWidth={4} />
						<path d="M 474,386 L 464,454 M 538,386 L 548,454" stroke="#d8dade" strokeWidth={8} strokeLinecap="round" />
					</g>
				)}
				{/* the fire: from the sofa's arm */}
				{burn > 0 && flash < 1 && <Flame x={old ? 112 : 120} y={old ? 330 : 300} w={40 + fl * 200} h={50 + fl * 380} f={f} seed={old ? 3 : 5} glow={1} />}
				{burn > 0.35 && flash < 1 && <FlameRow x0={old ? 110 : 100} x1={old ? 110 + (burn - 0.35) * 460 : 100 + (burn - 0.35) * 500} y={old ? 382 : 362} h={30 + burn * 90} f={f + 4} seed={7} />}
				{burn > 0.1 && <SmokeLayer id={`${id}-s`} x0={-10} x1={RW + 10} top={0} depth={Math.min(330, 20 + burn * 300 + flash * 60)} f={f} k={old ? 0.8 : 0.9} seed={old ? 2 : 5} lit={Math.min(1.6, burn + flash)} />}
				{flash > 0 && (
					<g>
						<rect x={0} y={0} width={RW} height={RH} fill="#ff6a1a" opacity={0.3 * flash} />
						<FlameRow x0={0} x1={RW} y={RH - 6} h={140 + 160 * flash} f={f} seed={9} />
						<FlameRow x0={0} x1={RW} y={150} h={110} f={f + 5} seed={11} lean={0.6} glow={0.6} o={flash} />
						<Flame x={620} y={440} w={180} h={340 * flash} f={f + 3} seed={12} />
					</g>
				)}
			</g>
			<rect x={-8} y={-8} width={RW + 16} height={RH + 16} rx={8} fill="none" stroke="#2c3038" strokeWidth={16} />
		</g>
	);
};
// the lab hall around the two rooms; a digital timer over each
const Lab: React.FC<{f: number; children: React.ReactNode}> = ({f, children}) => (
	<g>
		<rect x={-400} y={-300} width={2720} height={1680} fill="#3a4048" />
		{Array.from({length: 16}).map((_, i) => (
			<rect key={i} x={-400 + i * 180} y={-300} width={6} height={1140} fill="#33383f" />
		))}
		<rect x={-400} y={840} width={2720} height={600} fill="#4a5058" />
		{Array.from({length: 10}).map((_, i) => (
			<line key={i} x1={-400} y1={880 + i * 40} x2={2320} y2={880 + i * 40} stroke="#555c64" strokeWidth={3} />
		))}
		{/* the lights on the rails */}
		<rect x={-400} y={60} width={2720} height={14} fill="#22262c" />
		{[260, 700, 1220, 1660].map((x) => (
			<g key={x}>
				<rect x={x - 40} y={70} width={80} height={26} rx={6} fill="#1c2026" />
				<ellipse cx={x} cy={100} rx={46} ry={10} fill="#fff6d8" opacity={0.85 + 0.1 * Math.sin(f / 9 + x)} />
			</g>
		))}
		{children}
	</g>
);
const Timer: React.FC<{x: number; y: number; t: number; color?: string; label?: string}> = ({x, y, t, color = '#ff5a3a', label}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-130} y={-52} width={260} height={92} rx={14} fill="#0c0e12" stroke="#2c3038" strokeWidth={6} />
		<text x={0} y={22} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={64} fill={color} style={{fontVariantNumeric: 'tabular-nums'}}>
			{mmss(t)}
		</text>
		{label && (
			<text x={0} y={-66} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
				{label}
			</text>
		)}
	</g>
);
const OLDX = 120;
const NEWX = 1040;
const ROOMY = 330;

// ============================================================ 25. the lab: the grandma's room and the modern one =====
export const S25: React.FC = () => {
	const n = 25;
	const f = useCurrentFrame();
	const lit = w(n, 'подожгли') - 4;
	const one = w(n, 'одной') - 6;
	const wood = w(n, 'дерево') - 4;
	const cotton = w(n, 'хлопок') - 4;
	const wool = w(n, 'шерсть') - 4;
	const other = w(n, 'другой') - 6;
	const foam = w(n, 'поролон') - 4;
	const synth = w(n, 'синтетика') - 4;
	const plast = w(n, 'пластик') - 4;
	const cam = camPath(
		f,
		[
			[0, {s: 0.98, cx: 960, cy: 560}],
			[one, {s: 1.55, cx: OLDX + RW / 2, cy: ROOMY + RH / 2 + 10}],
			[other, {s: 1.55, cx: NEWX + RW / 2, cy: ROOMY + RH / 2 + 10}],
			[len(n) - 40, {s: 0.98, cx: 960, cy: 560}],
		],
		26,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const b = f >= lit ? 0.04 + interpolate(f, [lit, len(n)], [0, 0.12], clamp) : 0;
	const labels: [number, string, string, number, number, number][] = [
		[wood, 'ДЕРЕВО', '#8a5a32', OLDX + 620, ROOMY + 110, other],
		[cotton, 'ХЛОПОК', '#b89a5a', OLDX + 260, ROOMY + 280, other],
		[wool, 'ШЕРСТЬ', '#a83a32', OLDX + 360, ROOMY + 440, other],
		[foam, 'ПОРОЛОН', '#6a7280', NEWX + 260, ROOMY + 260, len(n)],
		[synth, 'СИНТЕТИКА', '#3a7ad0', NEWX + 360, ROOMY + 450, len(n)],
		[plast, 'ПЛАСТИК', '#4a4e58', NEWX + 560, ROOMY + 170, len(n)],
	];
	return (
		<AbsoluteFill>
			<Stage16 bg="#3a4048">
				<Layer cam={cam}>
					<Lab f={f}>
						<TestRoom x={OLDX} y={ROOMY} kind="old" f={f} burn={b} id="r25a" />
						<TestRoom x={NEWX} y={ROOMY} kind="new" f={f} burn={b * 1.2} id="r25b" />
						<text x={OLDX + RW / 2} y={ROOMY - 40} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={50} fill="#fff" opacity={fade(f, one, one + 8)}>
							КАК У БАБУШКИ
						</text>
						<text x={NEWX + RW / 2} y={ROOMY - 40} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={50} fill="#fff" opacity={fade(f, other, other + 8)}>
							СОВРЕМЕННАЯ
						</text>
					</Lab>
				</Layer>
			</Stage16>
			<Tag f={f} at={4} x={960} y={170} text="ЛАБОРАТОРИЯ ПОЖАРНОЙ БЕЗОПАСНОСТИ" size={52} to={one - 4} />
			<Chip f={f} at={lit + 4} x={960} y={250} text="ПОДОЖГЛИ ДВЕ ОДИНАКОВЫЕ КОМНАТЫ" color={RED} size={44} to={one - 4} />
			{labels.map(([at, text, color, x, y, to]) => (
				<Chip key={text} f={f} at={at + 2} x={p(x, y)[0]} y={p(x, y)[1]} text={text} color={color} size={46} to={to} />
			))}
		</AbsoluteFill>
	);
};

// ============================================================ 26. 3:40 against almost half an hour =====
export const S26: React.FC = () => {
	const n = 26;
	const f = useCurrentFrame();
	const fl = w(n, 'вспыхнула') + 2;
	const gran = w(n, 'бабушкина') - 6;
	const half = w(n, 'полчаса');
	const tNew = interpolate(f, [0, fl], [30, 220], clamp);
	const tOld = f < gran ? tNew : interpolate(f, [gran, half], [220, 1770], {...clamp, easing: (x) => x * x * (3 - 2 * x)});
	const bNew = interpolate(f, [0, fl], [0.2, 1], clamp);
	const bOld = f < gran ? interpolate(f, [0, fl], [0.14, 0.28], clamp) : interpolate(f, [gran, half], [0.28, 1], clamp);
	const shakeN = f >= fl && f < fl + 12 ? Math.sin(f * 3) * 8 * (1 - (f - fl) / 12) : 0;
	const shakeO = f >= half && f < half + 12 ? Math.sin(f * 3) * 8 * (1 - (f - half) / 12) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#3a4048">
				<Layer cam={{s: 0.98, cx: 960, cy: 580}}>
					<Lab f={f}>
						<g transform={`translate(${shakeO},0)`}>
							<TestRoom x={OLDX} y={ROOMY} kind="old" f={f} burn={bOld} flash={fade(f, half, half + 6)} id="r26a" />
						</g>
						<g transform={`translate(${shakeN},0)`}>
							<TestRoom x={NEWX} y={ROOMY} kind="new" f={f} burn={bNew} flash={fade(f, fl, fl + 6)} id="r26b" />
						</g>
						<Timer x={OLDX + RW / 2} y={ROOMY - 70} t={tOld} color={f >= half ? '#ff5a3a' : '#ffd24a'} label="КАК У БАБУШКИ" />
						<Timer x={NEWX + RW / 2} y={ROOMY - 70} t={tNew} color={f >= fl ? '#ff5a3a' : '#ffd24a'} label="СОВРЕМЕННАЯ" />
					</Lab>
				</Layer>
				{f >= gran && f < half && (
					<g opacity={0.8}>
						{[0, 1].map((k) => (
							<path key={k} d={`M ${430 + k * 70},${560} l 60,40 l -60,40 Z`} fill="#fff" transform={`translate(${((f * 4) % 20) - 10},0)`} />
						))}
					</g>
				)}
			</Stage16>
			<Plaque f={f} at={fl + 8} x={NEWX * 0.98 + 20 + RW / 2} y={830} text="3:40 — ВСЯ КОМНАТА" color={RED} size={44} />
			<Plaque f={f} at={half + 6} x={OLDX + RW / 2 + 20} y={830} text="≈ 30 МИНУТ" color={YEL} size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 27. mistake three: the open door =====
export const S27: React.FC = () => {
	const n = 27;
	const f = useCurrentFrame();
	const mist = w(n, 'ошибку') - 4;
	const door = w(n, 'открытую') - 4;
	const cam = camPath(
		f,
		[
			[0, {s: 1.3, cx: 1180, cy: 540}],
			[mist, {s: 1.75, cx: 1290, cy: 560}],
		],
		22,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const pulse = f >= door ? 0.5 + 0.5 * Math.sin((f - door) / 4) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f27"
						t={100}
						goga={{eyes: 'closed'}}
						over={
							<g>
								<Ring f={f} at={mist} x={WB.x1 + 74} y={610} r={170} n={3} />
								{pulse > 0 && <path d={`M ${WB.x1},384 L ${WB.x1 + 150},410 L ${WB.x1 + 150},${FLOOR - 16} L ${WB.x1},${FLOOR}`} fill="none" stroke={YEL} strokeWidth={9} opacity={pulse} strokeLinejoin="round" />}
							</g>
						}
					/>
				</Layer>
			</Stage16>
			<Chip f={f} at={door + 6} x={p(WB.x1 + 75, 330)[0]} y={p(WB.x1 + 75, 330)[1] - 40} text="ОТКРЫТАЯ ДВЕРЬ" color={RED} size={50} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 28. behind a closed door — under 40°; behind an open one — hundreds =====
const Sun: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
	<g transform={`translate(${x},${y}) scale(${s}) rotate(${f})`}>
		{Array.from({length: 10}).map((_, i) => (
			<line key={i} x1={0} y1={-62} x2={0} y2={-84} stroke="#ffc83a" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 36})`} />
		))}
		<circle r={48} fill="#ffd84a" stroke="#e8a020" strokeWidth={6} />
	</g>
);
export const S28: React.FC = () => {
	const n = 28;
	const f = useCurrentFrame();
	const closed = w(n, 'закрытой') - 6;
	const summer = w(n, 'летом') - 6;
	const forty = w(n, 'сорока') - 6;
	const open = w(n, 'открытой') - 6;
	const hundreds = w(n, 'сотни') - 6;
	const co = w(n, 'десятки') - 6;
	const cam = {s: 1.0, cx: 1440, cy: 520};
	const half = (side: 0 | 1) => {
		const door = side === 0 ? 0 : 1;
		return (
			<g>
				<defs>
					<clipPath id={`half28-${side}`}>
						<rect x={side * 960} y={0} width={960} height={1080} />
					</clipPath>
				</defs>
				<g clipPath={`url(#half28-${side})`}>
					<g transform={`translate(${side === 0 ? -480 : 480},0)`}>
						<Layer cam={cam}>
							<Night f={f} id={`f28${side}`} t={200} bedDoor={door} goga={{eyes: 'closed'}} />
							<Therm x={1300} y={FLOOR - 60} h={260} v={side === 0 ? interpolate(f, [forty, forty + 20], [22, 38], clamp) : interpolate(f, [hundreds, hundreds + 24], [60, 640], clamp)} lo={0} hi={700} s={0.8} />
						</Layer>
					</g>
				</g>
			</g>
		);
	};
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				{half(0)}
				{half(1)}
				<rect x={956} y={0} width={8} height={1080} fill="#fff" />
				{f >= summer && (
					<g opacity={fade(f, summer, summer + 8)}>
						<Sun x={760} y={420} s={0.8} f={f} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={closed} x={480} y={150} text="ДВЕРЬ ЗАКРЫТА" color={GREEN} size={50} />
			<Chip f={f} at={open} x={1440} y={150} text="ДВЕРЬ ОТКРЫТА" color={RED} size={50} />
			<Plaque f={f} at={forty + 4} x={480} y={760} text="МЕНЬШЕ 40°" sub="ТЕПЛО, КАК ЛЕТОМ" color={GREEN} size={48} />
			<Plaque f={f} at={hundreds + 4} x={1440} y={700} text="СОТНИ ГРАДУСОВ" color={RED} size={48} />
			<Chip f={f} at={co + 4} x={1440} y={800} text="УГАРНОГО ГАЗА — В ДЕСЯТКИ РАЗ БОЛЬШЕ" color="#55555f" size={34} />
		</AbsoluteFill>
	);
};

// ============================================================ 30. rewind: with a battery it would have screamed at one minute =====
const RewindIcon: React.FC<{x: number; y: number; s?: number; fwd?: boolean}> = ({x, y, s = 1, fwd = false}) => (
	<g transform={`translate(${x},${y}) scale(${fwd ? -s : s},${s})`}>
		<path d="M 0,-70 L -90,0 L 0,70 Z M 96,-70 L 6,0 L 96,70 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
	</g>
);
export const S30: React.FC = () => {
	const n = 30;
	const f = useCurrentFrame();
	const rew = w(n, 'отмотаем') - 4;
	const ifb = w(n, 'если') - 4;
	const scream = w(n, 'закричал') - 4;
	const first = w(n, 'первой') - 4;
	const touch = w(n, 'коснулся') - 4;
	const none = wk(n, 'батарейк', 1) - 4;
	const third = w(n, 'третьей') - 10;
	const cough = w(n, 'закашлялся') - 4;
	const woke = w(n, 'проснулся') - 2;
	const t = ft(f, [
		[0, 600],
		[w(n, 'отмотаем') + 30, 60],
		[w(n, 'первой') + 30, 60],
		[w(n, 'третьей'), 180],
		[len(n), 186],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 1.0, cx: 960, cy: 540}],
			[ifb, {s: 2.3, cx: DET.x, cy: 360}],
			[none + 14, {s: 2.0, cx: DET.x, cy: 620}],
			[third, {s: 2.4, cx: 1640, cy: 600}],
		],
		24,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const rewinding = f >= rew && f < w(n, 'отмотаем') + 30;
	const ffwd = f >= third && f < w(n, 'третьей') + 4;
	const ghost = f >= ifb && f < none + 24 ? fade(f, ifb, ifb + 10) * fadeOut(f, none + 12, none + 24) : 0;
	const sc = f >= scream && f < none ? 1 : 0;
	const awake = f >= woke;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f30"
						t={t}
						goga={awake ? {eyes: 'wide', mouth: 'open', brows: 'raised', look: [-0.4, -0.3], cough: 0.6} : f >= cough ? {eyes: 'closed', mouth: 'open', brows: 'worried', cough: 1} : {eyes: 'closed'}}
						over={
							ghost > 0 ? (
								<g opacity={ghost}>
									<ellipse cx={DET.x} cy={DET.y + 14} rx={70} ry={32} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="12 9" />
								</g>
							) : null
						}
					/>
					{ghost > 0 && (
						<g opacity={ghost}>
							<Detector x={DET.x} y={DET.y} s={0.7} f={f} led={sc ? 'blink' : 'green'} scream={sc} />
						</g>
					)}
				</Layer>
			</Stage16>
			{(rewinding || ffwd) && (
				<AbsoluteFill>
					<svg width={1920} height={1080} viewBox="0 0 1920 1080">
						{Array.from({length: 8}).map((_, i) => (
							<rect key={i} x={0} y={((f * 41 + i * 150) % 1200) - 60} width={1920} height={8 + (i % 3) * 8} fill="#fff" opacity={0.16} />
						))}
						<RewindIcon x={960} y={470} s={1.2} fwd={ffwd} />
					</svg>
				</AbsoluteFill>
			)}
			<Tag f={f} at={ifb + 2} x={p(DET.x, 200)[0]} y={p(DET.x, 200)[1] + 60} text="ЕСЛИ БЫ БАТАРЕЙКА БЫЛА…" size={52} to={scream - 2} />
			<Tag f={f} at={scream + 4} x={p(DET.x + 200, DET.y + 40)[0]} y={p(DET.x + 200, DET.y + 40)[1]} text="ПИ-ПИ-ПИ!" color={RED} size={74} to={none} />
			<Chip f={f} at={first + 4} x={p(DET.x, 430)[0]} y={p(DET.x, 430)[1]} text="УЖЕ НА 1-Й МИНУТЕ" color={GREEN} size={48} to={none} />
			{f >= none && f < none + 24 && (
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
					<Cross f={f} at={none} x={p(DET.x, DET.y + 14)[0]} y={p(DET.x, DET.y + 14)[1]} r={110} />
				</svg>
			)}
			<Chip f={f} at={none + 18} x={p(HW.x0 + 100, 700)[0]} y={p(HW.x0 + 100, 700)[1] - 140} text="НО БАТАРЕЙКИ НЕТ" color={RED} size={48} to={third} />
			<Tag f={f} at={cough + 2} x={p(PILLOW.x - 200, 520)[0]} y={p(PILLOW.x - 200, 520)[1]} text="КХЕ! КХЕ!" color="#fff" size={64} to={len(n)} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 31. what it is like: the eyes, the smoke, the head, the limbs =====
// an onion, cut in half
const Onion: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M 0,-130 C 20,-90 110,-60 110,20 C 110,90 60,120 0,120 C -60,120 -110,90 -110,20 C -110,-60 -20,-90 0,-130 Z" fill="#b878c8" stroke="#6a3a7a" strokeWidth={8} />
		{[0.72, 0.48, 0.26].map((k) => (
			<ellipse key={k} cx={0} cy={22} rx={100 * k} ry={92 * k} fill="none" stroke="#f0d8f4" strokeWidth={8} />
		))}
		<path d="M -10,-130 L -24,-176 M 10,-130 L 26,-170" stroke="#5a9a4a" strokeWidth={10} strokeLinecap="round" />
	</g>
);
// a dizzy swirl over the head
const Dizzy: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[0, 1, 2].map((k) => {
			const a = f / 8 + (k * Math.PI * 2) / 3;
			return (
				<text key={k} x={Math.cos(a) * 120} y={Math.sin(a) * 34} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={58} fill={k === 1 ? '#7fd0ff' : YEL} stroke={INK} strokeWidth={8} paintOrder="stroke">
					{k === 1 ? '?' : '★'}
				</text>
			);
		})}
		<ellipse cx={0} cy={0} rx={120} ry={34} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={0.6} />
	</g>
);
// Гога sitting up in bed (the bed empty in the flat, he is drawn over it from the waist up, the blanket over his legs)
const SitUp: React.FC<{f: number; face: object; sway?: number; armL?: never; tilt?: number}> = ({f, face, sway = 0, tilt = 0}) => {
	const x = PILLOW.x - 70;
	const droop = arm([96, -280], [120, -190]);
	const droopL = arm([-96, -280], [-120, -190]);
	return (
		<g>
			<g transform={`rotate(${sway} ${x} ${BED.top + 40})`}>
				<You x={x} y={BED.top + 130} s={0.5} f={f} bust face={face as never} tilt={tilt} armR={droop} armL={droopL} />
			</g>
			<path d={`M ${BED.x0 + 14},${BED.top + 30} L ${BED.x0 + 14},${BED.top - 26} C ${BED.x0 + 120},${BED.top - 50} ${x - 120},${BED.top - 40} ${x - 30},${BED.top - 20} C ${x + 40},${BED.top - 10} ${x + 90},${BED.top} ${x + 100},${BED.top + 30} Z`} fill="#e86a4a" stroke="#a8432c" strokeWidth={4} strokeLinejoin="round" />
		</g>
	);
};
export const S31: React.FC = () => {
	const n = 31;
	const f = useCurrentFrame();
	const eyes = w(n, 'глаза') - 6;
	const onion = w(n, 'лука') - 6;
	const room = w(n, 'комната') - 8;
	const hand = w(n, 'руки') - 6;
	const head = w(n, 'голова') - 8;
	const muddled = w(n, 'мысли') - 6;
	const limbs = wk(n, 'руки', 1) - 6;
	const co = w(n, 'угарный') - 8;
	const t = ft(f, [
		[0, 186],
		[len(n), 191],
	]);
	// A: his face, the eyes stinging — like from an onion, a hundred times stronger
	if (f < room) {
		return (
			<AbsoluteFill>
				<Stage16 bg="#2a2226">
					<rect width={1920} height={1080} fill="#2a2226" />
					{Array.from({length: 7}).map((_, i) => (
						<ellipse key={i} cx={((i * 330 + f * (1.2 + (i % 3) * 0.4)) % 2400) - 240} cy={160 + i * 130} rx={300} ry={90} fill="#4a4048" opacity={0.5} />
					))}
					<You
						x={760}
						y={1320}
						s={1.3}
						f={f}
						bust
						face={{eyes: 'narrow', mouth: f % 50 < 12 ? 'open' : 'tight', brows: 'worried', look: [0, 0.2]}}
						tilt={Math.sin(f / 6) * 3}
						outer={
							<g>
								{[-1, 1].map((sd) =>
									[0, 1].map((k) => {
										const ph = ((f + k * 22 + (sd > 0 ? 9 : 0)) % 44) / 44;
										return <ellipse key={`${sd}${k}`} cx={sd * 62} cy={-548 + ph * 120} rx={9} ry={13} fill="#7fd0ff" opacity={1 - ph} />;
									}),
								)}
							</g>
						}
					/>
					{f >= onion && (
						<g opacity={fade(f, onion, onion + 8)}>
							<Onion x={1420} y={500} s={pop(f, onion, 12) * 1.2} />
							<text x={1420} y={760} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={110} fill={YEL} stroke={INK} strokeWidth={12} paintOrder="stroke">
								×100
							</text>
						</g>
					)}
				</Stage16>
				<Chip f={f} at={eyes + 4} x={1400} y={210} text="ГЛАЗА РЕЖЕТ" color={RED} size={54} />
			</AbsoluteFill>
		);
	}
	// B: the room full of smoke — not even your own hand to be seen
	if (f < head) {
		const g = f - room;
		return (
			<AbsoluteFill>
				<Stage16 bg="#3a3a42">
					<rect width={1920} height={1080} fill="#4a4a54" />
					<g transform="translate(960,640) scale(2.6) translate(-960,-560)" opacity={0.85}>
						<ReachArm hx={960 + Math.sin(f / 14) * 8} hy={560 + Math.max(0, 30 - g) * 4} />
					</g>
					{Array.from({length: 9}).map((_, i) => (
						<ellipse key={i} cx={((i * 260 + f * (2 + (i % 3))) % 2500) - 300} cy={120 + i * 110} rx={380} ry={120} fill={i % 2 ? '#5a5a64' : '#3c3c46'} opacity={0.6} />
					))}
					<rect width={1920} height={1080} fill="#55555f" opacity={0.4} />
				</Stage16>
				<Chip f={f} at={hand + 4} x={960} y={220} text="НЕ ВИДНО ДАЖЕ СВОЕЙ РУКИ" color="#2c2c33" size={52} />
			</AbsoluteFill>
		);
	}
	// C, D: sitting up in bed in the smoke: the head hums, the thoughts tangle, the limbs like cotton wool — it is the CO
	const cam = {s: 2.5, cx: 1600, cy: 570};
	const p = (x: number, y: number) => scr(cam, x, y);
	const sway = Math.sin(f / 11) * 6;
	const hx = PILLOW.x - 70;
	const hy = BED.top + 130 - 280;
	const k0 = fade(f, co, co + 12);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f31"
						t={t}
						goga={null}
						br={<SitUp f={f} face={{eyes: 'narrow', mouth: 'open', brows: 'worried', look: [-0.3, 0.1]}} sway={sway} tilt={sway} />}
						over={
							<g>
								{f >= head && <Dizzy x={hx} y={hy - 110} f={f} s={0.7} />}
								{k0 > 0 &&
									Array.from({length: 8}).map((_, k) => {
										const a = f / 20 + (k / 8) * Math.PI * 2;
										return <CO key={k} x={hx + Math.cos(a) * 150} y={hy + 10 + Math.sin(a) * 60} r={16} o={k0} />;
									})}
							</g>
						}
					/>
				</Layer>
			</Stage16>
			<Chip f={f} at={head + 6} x={p(1380, 420)[0]} y={p(1380, 420)[1]} text="ГОЛОВА ГУДИТ" color={RED} size={46} to={co} />
			<Chip f={f} at={muddled + 4} x={p(1380, 500)[0]} y={p(1380, 500)[1]} text="МЫСЛИ ПУТАЮТСЯ" color="#7a5ad0" size={46} to={co} />
			<Chip f={f} at={limbs + 4} x={p(1380, 580)[0]} y={p(1380, 580)[1]} text="РУКИ И НОГИ — ВАТНЫЕ" color="#2c2c33" size={46} to={co} />
			<Chip f={f} at={co + 6} x={p(1400, 470)[0]} y={p(1400, 470)[1]} text="ЭТО УГАРНЫЙ ГАЗ" color="#55555f" size={54} />
			<Vig k={0.4} />
		</AbsoluteFill>
	);
};

// ============================================================ 32. he jumps up to his full height — and falls =====
// Гога standing up in the bedroom (feet at x, FLOOR), falling over sideways (fall 0…1 — he turns about his feet)
const GogaFall: React.FC<{f: number; x: number; up: number; fall: number; face: object}> = ({f, x, up, fall, face}) => {
	const ang = fall * 84;
	const hop = Math.sin(Math.PI * Math.min(1, up)) * -40;
	return (
		<g transform={`translate(0,${hop + fall * -6}) rotate(${ang} ${x + 40 * fall} ${FLOOR})`}>
			<You x={x} y={FLOOR} s={0.5} f={f} face={face as never} armR={fall > 0 ? arm([110, -300], [150, -220]) : arm([100, -330], [60, -470])} armL={fall > 0 ? arm([-110, -300], [-160, -230]) : arm([-100, -330], [-60, -470])} />
		</g>
	);
};
export const S32: React.FC = () => {
	const n = 32;
	const f = useCurrentFrame();
	const jump = w(n, 'вскакивает') - 4;
	const tall = w(n, 'рост') - 6;
	const fall = w(n, 'падает') - 4;
	const choke = w(n, 'задыхаясь') - 4;
	const t = ft(f, [
		[0, 191],
		[len(n), 196],
	]);
	const cam = {s: 1.7, cx: 1500, cy: 660};
	const p = (x: number, y: number) => scr(cam, x, y);
	const up = f >= jump ? interpolate(f, [jump, jump + 10], [0, 1], clamp) : 0;
	const fl = interpolate(f, [fall, fall + 10], [0, 1], {...clamp, easing: (x) => x * x});
	const gx = 1430;
	const sb = CEIL + smokeBR(t);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<g transform={`translate(960,540) scale(${punch(f, fall + 10, 1.4)}) translate(-960,-540)`}>
					<Layer cam={cam}>
						<Night
							f={f}
							id="f32"
							t={t}
							goga={null}
							br={
								f < jump ? (
									<SitUp f={f} face={{eyes: 'narrow', mouth: 'open', brows: 'worried'}} sway={Math.sin(f / 11) * 5} />
								) : (
									<GogaFall f={f} x={gx} up={up} fall={fl} face={fl > 0.5 ? {eyes: 'closed', mouth: 'open', brows: 'worried'} : {eyes: 'wide', mouth: 'open', brows: 'raised', look: [0, -0.4]}} />
								)
							}
							over={
								f >= jump && fl < 1 ? (
									<g>
										<ellipse cx={gx} cy={sb + 30} rx={150} ry={70} fill="#ff3b1a" opacity={0.35 * fade(f, jump + 4, jump + 10) * (1 - fl)} style={{mixBlendMode: 'screen'}} />
										<line x1={1240} y1={sb} x2={1850} y2={sb} stroke={RED} strokeWidth={6} strokeDasharray="20 14" opacity={fade(f, tall, tall + 8) * (1 - fl)} />
									</g>
								) : null
							}
						/>
					</Layer>
				</g>
			</Stage16>
			<Chip f={f} at={tall + 4} x={p(1250, 470)[0]} y={p(1250, 470)[1] - 30} text="ВО ВЕСЬ РОСТ — ГОЛОВОЙ В ДЫМ" color={RED} size={42} to={fall + 4} />
			<Tag f={f} at={choke + 2} x={p(gx + 140, 650)[0]} y={p(gx + 140, 650)[1]} text="КХЕ! КХЕ!" size={64} />
			<Vig k={0.4} />
		</AbsoluteFill>
	);
};

// ============================================================ 33. «Стоп, Гога!» — mistake four =====
export const S33: React.FC = () => {
	const n = 33;
	const f = useCurrentFrame();
	const mist = w(n, 'ошибка') - 4;
	const cam = {s: 1.6, cx: 1560, cy: 700};
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f33"
						t={196}
						goga={null}
						br={<GogaFall f={0} x={1430} up={1} fall={1} face={{eyes: 'closed', mouth: 'open', brows: 'worried'}} />}
						over={<Ring f={f} at={mist} x={1600} y={FLOOR - 60} r={150} n={4} />}
					/>
				</Layer>
				<rect width={1920} height={1080} fill="#2a2a36" opacity={0.25} />
			</Stage16>
			<StopChobi n={n} f={f} at={2} to={len(n) + 30} />
		</AbsoluteFill>
	);
};

// ============================================================ 34. 40° at the floor, over 300° at eye level; the throat =====
export const S34: React.FC = () => {
	const n = 34;
	const f = useCurrentFrame();
	const floor = w(n, 'пола') - 6;
	const eye = w(n, 'уровне') - 6;
	const breath = w(n, 'вдох') - 8;
	const burn = w(n, 'обжигает') - 4;
	const swell = w(n, 'отекает') - 6;
	const shut = w(n, 'закрыться') - 6;
	if (f < breath) {
		const cam = {s: 1.6, cx: 1450, cy: 680};
		const p = (x: number, y: number) => scr(cam, x, y);
		const eyeY = FLOOR - 560 * 0.5 + 10;
		const lowY = FLOOR - 50;
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<Layer cam={cam}>
						<Night
							f={f}
							id="f34"
							t={196}
							goga={null}
							br={
								<g>
									<GogaFall f={f} x={1430} up={1} fall={1} face={{eyes: 'narrow', mouth: 'open', brows: 'worried'}} />
									{f >= eye && (
										<g opacity={0.75 * fade(f, eye, eye + 8)}>
											<g transform={`translate(1300,${FLOOR}) scale(0.5)`}>
												<path d="M -150,-560 a 150,150 0 1 0 300,0 a 150,150 0 1 0 -300,0 Z M -70,-400 L 70,-400 L 90,0 L -90,0 Z" fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="22 14" />
											</g>
										</g>
									)}
								</g>
							}
							over={
								<g>
									{f >= floor && <line x1={1210} y1={lowY} x2={1860} y2={lowY} stroke="#4ac0ff" strokeWidth={6} strokeDasharray="20 14" opacity={fade(f, floor, floor + 8)} />}
									{f >= eye && <line x1={1210} y1={eyeY} x2={1860} y2={eyeY} stroke={RED} strokeWidth={6} strokeDasharray="20 14" opacity={fade(f, eye, eye + 8)} />}
								</g>
							}
						/>
					</Layer>
				</Stage16>
				<Plaque f={f} at={floor + 4} x={p(1640, lowY)[0]} y={p(1640, lowY)[1] + 56} text="У ПОЛА ≈ 40°" color="#4ac0ff" size={44} />
				<Plaque f={f} at={eye + 6} x={p(1660, eyeY)[0]} y={p(1660, eyeY)[1] - 60} text="НА УРОВНЕ ГЛАЗ — 300°+" color={RED} size={44} />
				<Vig k={0.35} />
			</AbsoluteFill>
		);
	}
	// one breath of that air: the throat burns, swells and can close up — a cut through his windpipe in a lens beside him
	const sw = interpolate(f, [swell, shut + 20], [0, 1], clamp);
	const heat = fade(f, breath, breath + 10);
	const io = fade(f, burn - 4, burn + 8);
	const [ix, iy, IR] = [1010, 470, 250];
	const neck: [number, number] = [430, 800];
	// the airway: a round gap that the swelling walls squeeze shut, its edge going lumpy
	const lumen = 118 * (1 - 0.88 * sw);
	const gap =
		Array.from({length: 49})
			.map((_, k) => {
				const a = (k / 48) * Math.PI * 2;
				const r = lumen * (1 + 0.12 * sw * Math.sin(a * 5 + 0.7) + 0.05 * sw * Math.sin(a * 9 + f / 9));
				return `${k ? 'L' : 'M'} ${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
			})
			.join(' ') + ' Z';
	// the cartilage ring, open at the back (the bottom of the cut)
	const ring = (r: number) => `M ${(Math.cos((130 * Math.PI) / 180) * r).toFixed(1)},${(Math.sin((130 * Math.PI) / 180) * r).toFixed(1)} A ${r},${r} 0 1 1 ${(Math.cos((50 * Math.PI) / 180) * r).toFixed(1)},${(Math.sin((50 * Math.PI) / 180) * r).toFixed(1)}`;
	return (
		<AbsoluteFill>
			<Stage16 bg="#2a1414">
				<rect width={1920} height={1080} fill="#2a1414" />
				{Array.from({length: 6}).map((_, i) => (
					<ellipse key={i} cx={((i * 380 + f * 1.6) % 2400) - 240} cy={140 + i * 150} rx={320} ry={90} fill="#5a2a1a" opacity={0.5} />
				))}
				<You
					x={neck[0]}
					y={1300}
					s={1.25}
					f={f}
					bust
					face={{eyes: 'narrow', mouth: 'open', brows: 'worried'}}
					outer={
						<g>
							{/* the throat glows */}
							<ellipse cx={0} cy={-400} rx={58 + sw * 14} ry={34 + sw * 8} fill="#ff4a2a" opacity={heat * (0.35 + 0.35 * sw)} style={{mixBlendMode: 'screen'}} />
							{/* the hot air drawn into his mouth */}
							{heat > 0 &&
								Array.from({length: 10}).map((_, k) => {
									const ph = ((f * 1.3 + k * 11) % 50) / 50;
									const a = k * 2.4;
									const r = (1 - ph) * 230;
									return <circle key={k} cx={Math.cos(a) * r} cy={-470 + Math.sin(a) * r * 0.6} r={10} fill={k % 2 ? '#ff8a2a' : '#ffd24a'} opacity={heat * Math.min(1, ph * 3) * (1 - ph * 0.6) * (1 - sw * 0.6)} />;
								})}
						</g>
					}
				/>
				{io > 0 && (
					<g opacity={io}>
						<circle cx={neck[0]} cy={neck[1]} r={46} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="10 8" opacity={0.75} />
						<line x1={neck[0] + 40} y1={neck[1] - 22} x2={ix - IR * 0.72} y2={iy + IR * 0.72} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" opacity={0.75} />
						<g transform={`translate(${ix},${iy}) scale(${pop(f, burn - 4, 12)})`}>
							<clipPath id="lens34">
								<circle r={IR} />
							</clipPath>
							<circle r={IR + 12} fill="#fff" />
							<g clipPath="url(#lens34)">
								{/* the neck around the windpipe, then its wall: pink, going angry red as it swells */}
								<circle r={IR} fill={mix('#d88a7a', '#b8483a', sw)} />
								<circle r={178 + sw * 8} fill={mix('#f4a6ae', '#e8423a', sw)} stroke="#8a2a2a" strokeWidth={5} />
								<path d={ring(152 + sw * 6)} fill="none" stroke="#f6ece0" strokeWidth={24} strokeLinecap="round" opacity={0.9} />
								<path d={gap} fill="#2a0508" stroke="#6a1018" strokeWidth={4} />
								{/* the hot air in the airway */}
								{heat > 0 &&
									Array.from({length: 7}).map((_, k) => {
										const a = k * 2.2 + f / 10;
										const r = lumen * (0.2 + ((k * 37) % 60) / 100);
										return <circle key={k} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={9} fill={k % 2 ? '#ff8a2a' : '#ffd24a'} opacity={heat * (1 - sw * 0.85) * (0.6 + 0.4 * Math.sin(f / 4 + k))} />;
									})}
							</g>
							<circle r={IR} fill="none" stroke={mix('#ffd24a', '#ff3b1a', sw)} strokeWidth={10} />
						</g>
						<text x={ix} y={iy + IR + 62} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#fff" opacity={0.85}>
							ГОРЛО В РАЗРЕЗЕ
						</text>
					</g>
				)}
			</Stage16>
			<Chip f={f} at={burn + 4} x={1600} y={330} text="ВДОХ ОБЖИГАЕТ ГОРЛО" color={RED} size={40} />
			<Chip f={f} at={swell + 4} x={1600} y={450} text="ОНО ОТЕКАЕТ" color="#e08a2a" size={40} />
			<Chip f={f} at={shut + 4} x={1600} y={570} text="И МОЖЕТ ЗАКРЫТЬСЯ" color={RED} size={40} />
		</AbsoluteFill>
	);
};

// ============================================================ 35. down — crawl on all fours =====
export const S35: React.FC = () => {
	const n = 35;
	const f = useCurrentFrame();
	const down = w(n, 'вниз') - 6;
	const crawl = w(n, 'ползи') - 6;
	const clean = w(n, 'чище') - 6;
	const t = ft(f, [
		[0, 196],
		[len(n), 200],
	]);
	const cam = {s: 1.8, cx: 1450, cy: 686};
	const p = (x: number, y: number) => scr(cam, x, y);
	const go = f >= crawl - 4;
	const x = go ? interpolate(f, [crawl - 4, len(n)], [1640, 1330], clamp) : 1640;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f35"
						t={t}
						goga={null}
						br={
							<g>
								{f >= clean && <rect x={1206} y={FLOOR - 170} width={654} height={170} fill="#7fd0ff" opacity={0.2 * fade(f, clean, clean + 10)} />}
								<GogaCrawl x={x} y={FLOOR} s={0.5} ph={go ? (f - crawl) * 0.26 : 0} dir={-1} f={f} id="c35" low={1} face={{eyes: 'narrow', mouth: 'tight', brows: 'worried', look: [-0.8, 0]}} />
							</g>
						}
						over={
							<Flow
								pts={[
									[1560, 520],
									[1560, 720],
								]}
								f={f}
								color={GREEN}
								o={f >= down ? fade(f, down, down + 6) * fadeOut(f, crawl + 20, crawl + 30) : 0}
							/>
						}
					/>
				</Layer>
			</Stage16>
			<Tag f={f} at={down + 2} x={p(1560, 470)[0]} y={p(1560, 470)[1]} text="ВНИЗ!" color={GREEN} size={90} to={crawl + 2} />
			<Chip f={f} at={crawl + 4} x={p(1480, 470)[0]} y={p(1480, 470)[1]} text="ПОЛЗИ НА ЧЕТВЕРЕНЬКАХ" color={GREEN} size={48} />
			<Chip f={f} at={clean + 4} x={p(1530, FLOOR - 200)[0]} y={p(1530, FLOOR - 200)[1]} text="✓ У ПОЛА ЧИЩЕ И ХОЛОДНЕЕ" color="#2a8ac0" size={44} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};

// ============================================================ 36. along the corridor, the flashover behind, out to the landing =====
// the stairwell landing (screen units): his door on the left (open 0…1, the smoke out of it), the neighbours' on the
// right, a window with the snow between them, the stairs down at the right edge
export const LANDING_Y = 820;
export const Landing: React.FC<{f: number; door: number; smoke: number}> = ({f, door, smoke}) => (
	<g>
		<rect x={0} y={0} width={1920} height={560} fill="#e6e2d6" />
		<rect x={0} y={560} width={1920} height={LANDING_Y - 560} fill="#4f8a7e" />
		<rect x={0} y={552} width={1920} height={12} fill="#2f5a50" />
		<rect x={0} y={LANDING_Y} width={1920} height={1080 - LANDING_Y} fill="#a8927a" />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={i * 240} y1={LANDING_Y} x2={i * 240 - 120} y2={1080} stroke="#8a7660" strokeWidth={4} />
		))}
		{/* the window with the night and the snow */}
		<rect x={700} y={170} width={300} height={330} rx={8} fill="#f4f2ec" />
		<rect x={716} y={186} width={268} height={298} fill="#1a2a50" />
		<circle cx={930} cy={240} r={26} fill="#f4f0d8" />
		{Array.from({length: 18}).map((_, i) => (
			<circle key={i} cx={716 + ((i * 53 + f * 0.6) % 268)} cy={186 + ((i * 71 + f * (1.2 + (i % 3) * 0.4)) % 298)} r={3 + (i % 2)} fill="#fff" />
		))}
		<line x1={850} y1={186} x2={850} y2={484} stroke="#f4f2ec" strokeWidth={10} />
		{/* the bulb */}
		<line x1={850} y1={0} x2={850} y2={70} stroke="#3a3a3a" strokeWidth={4} />
		<circle cx={850} cy={84} r={20} fill="#fff6c8" />
		<ellipse cx={850} cy={84} rx={140} ry={110} fill="#fff6c8" opacity={0.18} />
		{/* the stairs down and the railing */}
		{Array.from({length: 6}).map((_, i) => (
			<rect key={i} x={1560 + i * 64} y={LANDING_Y + i * 36} width={400} height={36} fill={i % 2 ? '#9a846c' : '#a8927a'} />
		))}
		<line x1={1540} y1={LANDING_Y - 150} x2={1920} y2={LANDING_Y + 70} stroke="#5a3a2a" strokeWidth={14} strokeLinecap="round" />
		{Array.from({length: 6}).map((_, i) => (
			<line key={i} x1={1560 + i * 64} y1={LANDING_Y - 138 + i * 37} x2={1560 + i * 64} y2={LANDING_Y + i * 36} stroke="#3a3a3a" strokeWidth={6} />
		))}
		{/* the neighbours' door, «13», the bell */}
		<rect x={1170} y={330} width={280} height={LANDING_Y - 330} fill="#3a2a22" />
		<rect x={1184} y={344} width={252} height={LANDING_Y - 344} fill="#7a4a32" stroke="#4a2a1a" strokeWidth={5} />
		{Array.from({length: 4}).map((_, r) =>
			Array.from({length: 3}).map((_, c) => <circle key={`${r}${c}`} cx={1240 + c * 70} cy={420 + r * 120} r={6} fill="#c8a060" />),
		)}
		<rect x={1286} y={370} width={48} height={30} rx={4} fill="#e8d8a8" />
		<text x={1310} y={394} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={24} fill="#3a2a1a">
			13
		</text>
		<circle cx={1408} cy={630} r={9} fill="#d8c080" stroke="#4a2a1a" strokeWidth={3} />
		<rect x={1476} y={560} width={30} height={44} rx={6} fill="#e8e4d8" stroke="#888" strokeWidth={3} />
		<circle cx={1491} cy={582} r={8} fill="#c84a3a" />
		{/* his door, «12»: the dark smoky flat behind it when open */}
		<rect x={290} y={330} width={280} height={LANDING_Y - 330} fill="#3a2a22" />
		{door > 0 && <rect x={304} y={344} width={252} height={LANDING_Y - 344} fill="#1c1a1e" />}
		{door > 0 && <ellipse cx={430} cy={700} rx={140} ry={220} fill="#ff7a2a" opacity={0.25 * door} />}
		{door < 1 ? (
			<g transform={`translate(304,0) scale(${1 - door * 0.82},1) translate(-304,0)`}>
				<rect x={304} y={344} width={252} height={LANDING_Y - 344} fill="#6a3a2a" stroke="#3a1a10" strokeWidth={5} />
				{Array.from({length: 4}).map((_, r) =>
					Array.from({length: 3}).map((_, c) => <circle key={`${r}${c}`} cx={360 + c * 70} cy={420 + r * 120} r={6} fill="#c8a060" />),
				)}
				<rect x={406} y={370} width={48} height={30} rx={4} fill="#e8d8a8" />
				<text x={430} y={394} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={24} fill="#3a2a1a">
					12
				</text>
				<circle cx={530} cy={630} r={9} fill="#d8c080" stroke="#3a1a10" strokeWidth={3} />
			</g>
		) : (
			<path d={`M 304,344 L 250,326 L 250,${LANDING_Y + 14} L 304,${LANDING_Y}`} fill="#6a3a2a" stroke="#3a1a10" strokeWidth={5} />
		)}
		{/* the smoke out of the top of his doorway, or a thin wisp from under the shut door */}
		{smoke > 0 &&
			Array.from({length: 6}).map((_, k) => {
				const ph = ((f + k * 19) % 80) / 80;
				return <ellipse key={k} cx={430 + Math.sin(k * 2 + f / 10) * 40 + ph * 60} cy={360 - ph * 260} rx={70 + ph * 80} ry={40 + ph * 40} fill="#2c2c33" opacity={smoke * 0.6 * (1 - ph)} />;
			})}
		{door <= 0 &&
			[0, 1, 2].map((k) => {
				const ph = ((f + k * 27) % 80) / 80;
				return <ellipse key={k} cx={330 + k * 90 + ph * 30} cy={LANDING_Y - 6 - ph * 60} rx={30 + ph * 30} ry={10 + ph * 10} fill="#4a4a54" opacity={0.35 * (1 - ph)} />;
			})}
	</g>
);
export const Bubble: React.FC<{f: number; at: number; x: number; y: number; text: string}> = ({f, at, x, y, text}) => {
	if (f < at) return null;
	const k = pop(f, at, 10);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '30% 100%'}}>
			<div style={{background: '#fff', border: `6px solid ${INK}`, borderRadius: 28, padding: '12px 34px', fontFamily: HEAVY, fontWeight: 900, fontSize: 84, color: '#e8352e', whiteSpace: 'nowrap'}}>{text}</div>
			<svg width={80} height={50} style={{position: 'absolute', left: 60, bottom: -44}}>
				<path d="M 0,0 L 30,46 L 60,0" fill="#fff" stroke={INK} strokeWidth={6} />
				<rect x={4} y={-4} width={52} height={8} fill="#fff" />
			</svg>
		</div>
	);
};
export const S36: React.FC = () => {
	const n = 36;
	const f = useCurrentFrame();
	const heat = w(n, 'жар') - 6;
	const flash = w(n, 'вспышка') - 2;
	const front = w(n, 'входная') - 6;
	const land = w(n, 'лестничная') - 4;
	const air = w(n, 'свежий') - 6;
	const out = w(n, 'выбрался') - 4;
	const close = w(n, 'закрывает') - 6;
	const knock = w(n, 'стучит') - 6;
	const fire = w(n, 'пожар') - 4;
	const t = ft(f, [
		[0, 200],
		[w(n, 'вспышка'), 220],
		[len(n), 240],
	]);
	if (f < land) {
		// in the flat: he crawls along the corridor under the heat; the living room flashes over behind; the front door
		const cam = camPath(
			f,
			[
				[0, {s: 1.4, cx: 1220, cy: 640}],
				[flash - 6, {s: 1.3, cx: 900, cy: 630}],
				[front, {s: 1.7, cx: 1090, cy: 680}],
			],
			20,
		);
		const p = (x: number, y: number) => scr(cam, x, y);
		const x = interpolate(f, [0, front + 6], [1400, 1100], clamp);
		const op = interpolate(f, [front, front + 14], [0, 1], clamp);
		const through = interpolate(f, [front + 6, land - 2], [0, 1], clamp);
		const gone = interpolate(f, [land - 12, land - 2], [0, 1], clamp);
		const shake = f >= flash && f < flash + 14 ? (1 - (f - flash) / 14) * 12 : 0;
		const white = interpolate(f, [flash, flash + 3, flash + 16], [0, 0.6, 0], clamp);
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<g transform={`translate(${Math.sin(f * 2.7) * shake},${Math.cos(f * 3.3) * shake})`}>
						<Layer cam={cam}>
							<Night
								f={f}
								id="f36"
								t={t}
								goga={null}
								frontDoor={op}
								over={
									<g>
										{f >= heat && f < front && <ellipse cx={x - 40} cy={CEIL + 150} rx={200} ry={120} fill="#ff3b1a" opacity={0.3 * fade(f, heat, heat + 10)} style={{mixBlendMode: 'screen'}} />}
									{/* the light of the landing through the open front door */}
								{op > 0 && <ellipse cx={(FDOOR.x0 + FDOOR.x1) / 2} cy={FLOOR - 170} rx={120} ry={230} fill="#fff6c8" opacity={0.3 * op} style={{mixBlendMode: 'screen'}} />}
								{/* he crawls below the smoke: drawn over it so he stays in sight; into the doorway, out */}
								<g opacity={1 - gone} transform={`translate(${FDOOR.x0 + 60},${FLOOR}) scale(${1 - through * 0.3}) translate(${-(FDOOR.x0 + 60)},${-FLOOR})`}>
								<GogaCrawl x={x} y={FLOOR} s={0.5} ph={f * 0.26} dir={-1} f={f} id="c36" low={1} face={{eyes: 'narrow', mouth: 'tight', brows: 'worried', look: [-0.8, 0]}} />
									</g>
										</g>
									}
							/>
						</Layer>
					</g>
				</Stage16>
				{white > 0 && <AbsoluteFill style={{background: '#fff2c8', opacity: white}} />}
				<Chip f={f} at={heat + 4} x={p(1180, 420)[0]} y={p(1180, 420)[1]} text="НАД ГОЛОВОЙ — ЖАР" color={RED} size={44} to={flash} />
				<Tag f={f} at={flash + 4} x={p(520, 360)[0]} y={p(520, 360)[1]} text="ВСПЫШКА!" color={YEL} size={90} to={front} />
				<Chip f={f} at={front + 6} x={p(FDOOR.x0 + 62, 0)[0]} y={150} text="ВХОДНАЯ ДВЕРЬ" color={GREEN} size={46} />
			</AbsoluteFill>
		);
	}
	// the landing: fresh air; he stands up, shuts his door, knocks next door
	const door = f < close ? 1 : interpolate(f, [close, close + 12], [1, 0], clamp);
	const crawling = f < air;
	const walk = f >= knock && f < knock + 22;
	const gx = f < knock ? interpolate(f, [land, air], [420, 640], clamp) : interpolate(f, [knock, knock + 22], [640, 1010], clamp);
	const knockArm = f >= knock + 22 ? arm([150, -330], [200 + Math.max(0, Math.sin((f - knock) / 2.2)) * 30, -430]) : undefined;
	const closeArm = f >= close && f < knock ? arm([-130, -330], [-210, -380]) : undefined;
	const face = f >= fire ? {eyes: 'wide', mouth: 'open', brows: 'raised', look: [0.6, 0] as [number, number]} : f >= out ? {eyes: 'open', mouth: 'smile', brows: 'raised', look: [0.3, 0] as [number, number]} : {eyes: 'narrow', mouth: 'o', brows: 'worried', look: [0.2, 0] as [number, number]};
	const breath = f >= air && f < out ? 1 + Math.sin((f - air) / 5) * 0.04 : 1;
	return (
		<AbsoluteFill>
			<Stage16 bg="#e6e2d6">
				<Landing f={f} door={door} smoke={door} />
				{f >= air && f < out + 30 && (
					<g opacity={0.5 * fade(f, air, air + 10) * fadeOut(f, out, out + 30)}>
						{Array.from({length: 10}).map((_, k) => {
							const ph = ((f + k * 17) % 70) / 70;
							return <circle key={k} cx={gx - 200 + ((k * 97) % 420)} cy={700 - ph * 300} r={8} fill="#9adcff" opacity={1 - ph} />;
						})}
					</g>
				)}
				{crawling ? (
					<GogaCrawl x={gx} y={LANDING_Y} s={0.62} ph={f * 0.26} dir={1} f={f} id="c36b" face={{eyes: 'narrow', mouth: 'open', brows: 'worried', look: [0.8, 0]}} />
				) : (
					<g transform={`translate(${gx},${LANDING_Y}) scale(1,${breath}) translate(${-gx},${-LANDING_Y})`}>
						<You x={gx} y={LANDING_Y} s={0.62} f={f} walk={walk ? (f - knock) * 0.42 : undefined} turn={f >= close && f < knock ? -0.8 : f >= knock ? 0.8 : 0} face={face} armR={knockArm ?? 'down'} armL={closeArm ?? 'down'} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={air + 4} x={960} y={130} text="СВЕЖИЙ ВОЗДУХ" color="#2a8ac0" size={50} to={out} />
			<Tag f={f} at={out + 2} x={960} y={140} text="ВЫБРАЛСЯ!" color={GREEN} size={100} to={close + 10} />
			<Chip f={f} at={close + 8} x={430} y={250} text="ДВЕРЬ — ЗАКРЫТЬ ЗА СОБОЙ" color={GREEN} size={44} to={knock + 10} />
			{f >= knock + 22 && [0, 1].map((k) => <Tag key={k} f={f} at={knock + 24 + k * 9} x={1330 + k * 60} y={470 + k * 70} text="ТУК!" size={58} to={fire - 2} />)}
			<Bubble f={f} at={fire + 2} x={1040} y={330} text="ПОЖАР!" />
		</AbsoluteFill>
	);
};
