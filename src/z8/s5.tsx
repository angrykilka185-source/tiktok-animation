// «Каково это — умереть в пожаре» — shots 43–48: the Iroquois Theatre, Chicago, 30 December 1903, told like an old
// newsreel (sepia, grain, flicker; only the fire keeps its colour): the winter holidays, the new theatre, the matinee —
// mostly mothers and children (43); «absolutely fireproof» in the ads (44); a stage lamp sets a curtain alight, the
// fire curtain jams part-way (45); smoke fills the hall, people run for the exits — some doors locked, others opening
// inwards, pressed shut by the crowd (46); 602 dead, most in the first fifteen minutes (47); since then exit doors open
// outwards at a light push, with «ВЫХОД» signs over them — look at any shopping centre door (48).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {Chip, Cross, fade, fadeOut, FireDefs, Flame, FlameRow, HEAVY, INK, mix, Plaque, RED, rnd, Ring, Stage16, Tag, Vig, You} from './kit';
import {GREEN} from './s3';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
// the sepia of an old film
const P = {night: '#251c12', ink: '#2a2016', dark: '#3a2c1e', wall: '#6a5640', mid: '#8a6e4c', light: '#c4a678', pale: '#e2cfa6', hi: '#f2e6c6', velvet: '#6e3422', gold: '#b8945a'};
const SEP = '#a8875a';

// ---------------------------------------------------------------------------------------- the old film -----
// grain, a scratch now and then, the flicker, the dark edges (drawn over a scene)
const OldFilm: React.FC<{f: number; k?: number}> = ({f, k = 1}) => {
	const sc = Math.floor(f / 3);
	return (
		<g pointerEvents="none" opacity={k}>
			<defs>
				<radialGradient id="oldvig" cx="0.5" cy="0.5" r="0.75">
					<stop offset="0.55" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#120c06" stopOpacity={0.75} />
				</radialGradient>
			</defs>
			<rect width={1920} height={1080} fill="#140e06" opacity={0.04 + 0.06 * rnd(f * 7.13)} />
			{Array.from({length: 70}).map((_, i) => (
				<circle key={i} cx={rnd(f * 13.1 + i * 3.7) * 1920} cy={rnd(f * 17.3 + i * 5.9) * 1080} r={0.8 + rnd(i * 1.3 + f) * 2} fill={i % 3 ? '#1a1208' : '#f4e8c8'} opacity={0.4} />
			))}
			{rnd(sc * 1.71) > 0.55 && <line x1={rnd(sc * 2.3) * 1920} y1={0} x2={rnd(sc * 2.3) * 1920 + 8} y2={1080} stroke="#f4e8c8" strokeWidth={2} opacity={0.22} />}
			{rnd(sc * 3.9) > 0.8 && <line x1={rnd(sc * 5.1) * 1920} y1={0} x2={rnd(sc * 5.1) * 1920 - 5} y2={1080} stroke="#1a1208" strokeWidth={2} opacity={0.3} />}
			<rect width={1920} height={1080} fill="url(#oldvig)" />
		</g>
	);
};

// ------------------------------------------------------------------------------------------- 1903 people -----
// a woman of 1903 in silhouette: a long skirt, a big hat with a feather; feet at (x, y); ph — the walk
const Lady: React.FC<{x: number; y: number; s?: number; ph?: number; dir?: 1 | -1; c?: string}> = ({x, y, s = 1, ph = 0, dir = 1, c = P.ink}) => (
	<g transform={`translate(${x},${y - Math.abs(Math.sin(ph)) * 4 * s}) scale(${dir * s},${s})`} fill={c}>
		<path d={`M -48,0 C -40,-60 -22,-110 -16,-132 L 16,-132 C 22,-110 40,-60 ${52 + Math.sin(ph) * 6},0 Z`} />
		<path d="M -18,-130 C -22,-160 -16,-182 0,-186 C 16,-182 22,-160 18,-130 Z" />
		<path d={`M -15,-176 C -28,-160 -30,-140 ${-24 + Math.sin(ph) * 4},-122`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />
		<path d={`M 15,-176 C 30,-160 34,-142 ${30 - Math.sin(ph) * 4},-126`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />
		<rect x={-5} y={-198} width={10} height={16} />
		<circle cx={0} cy={-208} r={15} />
		<ellipse cx={3} cy={-222} rx={42} ry={9} />
		<path d="M -16,-224 C -14,-246 20,-248 22,-224 Z" />
		<path d="M 16,-238 C 32,-260 50,-256 54,-242 C 42,-246 30,-242 20,-232 Z" />
	</g>
);
// a child of 1903: a coat, a cap or a bow
const Kid: React.FC<{x: number; y: number; s?: number; ph?: number; dir?: 1 | -1; c?: string; cap?: boolean}> = ({x, y, s = 1, ph = 0, dir = 1, c = P.ink, cap = true}) => (
	<g transform={`translate(${x},${y - Math.abs(Math.sin(ph)) * 3 * s}) scale(${dir * s},${s})`} fill={c}>
		<path d={`M -8,-50 L ${-8 + Math.sin(ph) * 9},0`} stroke={c} strokeWidth={10} strokeLinecap="round" />
		<path d={`M 8,-50 L ${8 - Math.sin(ph) * 9},0`} stroke={c} strokeWidth={10} strokeLinecap="round" />
		<path d="M -22,-44 C -22,-80 -16,-102 0,-106 C 16,-102 22,-80 22,-44 Z" />
		<circle cx={0} cy={-120} r={16} />
		{cap ? <path d="M -17,-126 C -15,-144 16,-144 18,-126 L 28,-123 L 28,-119 L -17,-120 Z" /> : <path d="M 8,-136 L 26,-146 L 24,-128 Z M 8,-136 L -8,-148 L -6,-128 Z" />}
	</g>
);
// an audience seen from behind: rows of heads (hats and children) dark against the lit stage; rise 0…1 — they stand
// up and press to the aisles
const Audience: React.FC<{f: number; y0: number; rise?: number; rows?: number}> = ({f, y0, rise = 0, rows = 6}) => (
	<g fill={P.ink}>
		{Array.from({length: rows}).map((_, r) => {
			const y = y0 + r * 52;
			const n = 16 + r;
			return (
				<g key={r}>
					{Array.from({length: n}).map((_, i) => {
						const k = r * 31 + i;
						const x0 = 960 + (i - (n - 1) / 2) * (120 + r * 6) + (r % 2) * 30;
						const side = x0 < 960 ? -1 : 1;
						const x = x0 + side * rise * (80 + rnd(k) * 220) + Math.sin(f / 3 + k) * rise * 6;
						const up = rise * (24 + rnd(k * 2) * 20);
						const yy = y - up + Math.sin(f / 7 + k) * 1.5;
						const lady = rnd(k * 1.7) > 0.45;
						const sc = 1 + r * 0.12;
						return (
							<g key={i} transform={`translate(${x},${yy}) scale(${sc})`}>
								<ellipse cx={0} cy={34} rx={34} ry={22} />
								{lady ? (
									<g>
										<circle cx={0} cy={0} r={15} />
										<ellipse cx={2} cy={-12} rx={36} ry={9} />
										<path d="M -14,-14 C -12,-32 16,-34 18,-14 Z" />
									</g>
								) : (
									<circle cx={0} cy={8} r={12} />
								)}
							</g>
						);
					})}
				</g>
			);
		})}
	</g>
);
// the hall from the back: the walls, the boxes, the gilded arch round the stage (whatever is on it — `stage` — is drawn
// in the opening, 540…1380 × 190…700)
const Hall: React.FC<{f: number; stage: React.ReactNode; light?: number; children?: React.ReactNode}> = ({f, stage, light = 1, children}) => (
	<g>
		<rect width={1920} height={1080} fill={P.night} />
		<rect x={0} y={0} width={1920} height={760} fill={P.dark} />
		{/* the boxes left and right */}
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`translate(${960 + sd * 760},0) scale(${sd},1)`}>
				{[0, 1].map((k) => (
					<path key={k} d={`M -160,${250 + k * 190} C -80,${236 + k * 190} 0,${240 + k * 190} 40,${270 + k * 190} L 40,${330 + k * 190} C 0,${300 + k * 190} -80,${296 + k * 190} -160,${310 + k * 190} Z`} fill={P.gold} opacity={0.7} />
				))}
			</g>
		))}
		{/* the arch */}
		<rect x={460} y={110} width={1000} height={620} fill={P.gold} />
		<path d="M 480,130 L 1440,130 L 1440,720 L 480,720 Z" fill="none" stroke={P.hi} strokeWidth={4} opacity={0.6} />
		{Array.from({length: 13}).map((_, i) => (
			<circle key={i} cx={500 + i * 77} cy={150} r={9} fill={P.hi} opacity={0.5} />
		))}
		<clipPath id="stage-open">
			<rect x={540} y={190} width={840} height={510} />
		</clipPath>
		<g clipPath="url(#stage-open)">{stage}</g>
		{/* the light of the stage over the stalls */}
		<ellipse cx={960} cy={760} rx={760} ry={160} fill={P.hi} opacity={0.18 * light} />
		{children}
	</g>
);
// the play on the stage: a painted backdrop (a castle, trees), the side drapes, three dancers
const Play: React.FC<{f: number; dancers?: boolean}> = ({f, dancers = true}) => (
	<g>
		<rect x={540} y={190} width={840} height={510} fill={P.pale} />
		<path d="M 540,560 C 700,520 820,540 960,520 C 1100,500 1240,530 1380,510 L 1380,700 L 540,700 Z" fill={P.light} />
		<path d="M 860,520 L 860,380 L 890,380 L 890,350 L 920,380 L 1000,380 L 1030,350 L 1060,380 L 1060,520 Z" fill={P.mid} opacity={0.6} />
		{[620, 700, 1240, 1320].map((x, i) => (
			<g key={x} opacity={0.6}>
				<rect x={x - 6} y={460} width={12} height={90} fill={P.wall} />
				<circle cx={x} cy={440 - (i % 2) * 20} r={50} fill={P.mid} />
			</g>
		))}
		<rect x={540} y={660} width={840} height={40} fill={P.mid} />
		{dancers &&
			[0, 1, 2].map((k) => {
				const x = 820 + k * 140 + Math.sin(f / 9 + k * 2) * 26;
				return <Lady key={k} x={x} y={690} s={0.75} ph={f / 5 + k} c={P.wall} dir={k % 2 ? -1 : 1} />;
			})}
		{/* the red velvet drapes, looped up at the sides; the border along the top */}
		<path d="M 540,190 L 640,190 C 630,330 600,460 560,560 L 540,560 Z" fill={P.velvet} />
		<path d="M 1380,190 L 1280,190 C 1290,330 1320,460 1360,560 L 1380,560 Z" fill={P.velvet} />
		<path d="M 540,190 L 1380,190 L 1380,232 C 1240,262 1100,236 960,258 C 820,236 680,262 540,232 Z" fill={P.velvet} />
	</g>
);

// ============================================================ 43. Chicago, 30 December 1903: the matinee =====
// the city in the snow (silhouettes of brick blocks, a street lamp)
const City: React.FC<{f: number}> = ({f}) => (
	<g>
		<rect width={1920} height={1080} fill={P.mid} />
		{[
			[0, 300, 260],
			[240, 220, 300],
			[520, 340, 240],
			[1180, 260, 280],
			[1440, 200, 260],
			[1680, 320, 240],
		].map(([x, y, wd], i) => (
			<g key={i}>
				<rect x={x} y={y} width={wd} height={900 - y} fill={i % 2 ? P.wall : P.dark} />
				{Array.from({length: Math.floor((900 - y - 60) / 90)}).map((_, r) =>
					Array.from({length: Math.floor((wd - 40) / 60)}).map((_, c) => <rect key={`${r}${c}`} x={x + 30 + c * 60} y={y + 40 + r * 90} width={26} height={44} fill={(r + c + i) % 3 ? P.light : P.hi} opacity={0.7} />),
				)}
			</g>
		))}
		<rect x={0} y={900} width={1920} height={180} fill={P.pale} />
		<rect x={1100} y={520} width={10} height={380} fill={P.ink} />
		<circle cx={1105} cy={510} r={22} fill={P.hi} />
		<circle cx={1105} cy={510} r={70} fill={P.hi} opacity={0.2} />
	</g>
);
const Snow: React.FC<{f: number; n?: number; o?: number}> = ({f, n = 80, o = 0.8}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<circle key={i} cx={(i * 211 + Math.sin(f / 20 + i) * 14) % 1920} cy={((i * 97 + f * (1.6 + (i % 3) * 0.5)) % 1100) - 10} r={2 + (i % 3)} fill={P.hi} opacity={o} />
		))}
	</g>
);
// the theatre front: a tall arch over the doors, columns, the lit entrance
const Facade: React.FC<{f: number}> = ({f}) => (
	<g>
		<rect width={1920} height={1080} fill={P.mid} />
		<rect x={0} y={0} width={1920} height={880} fill={P.wall} />
		{/* the stone face with its windows */}
		{Array.from({length: 4}).map((_, r) =>
			Array.from({length: 12}).map((_, c) => (c >= 4 && c <= 7 ? null : <rect key={`${r}${c}`} x={70 + c * 156} y={60 + r * 120} width={60} height={86} fill={P.dark} opacity={0.8} />)),
		)}
		{/* the great arch */}
		<path d="M 620,880 L 620,360 C 620,150 1300,150 1300,360 L 1300,880 Z" fill={P.light} />
		<path d="M 680,880 L 680,380 C 680,210 1240,210 1240,380 L 1240,880 Z" fill={P.dark} />
		{[700, 820, 1100, 1220].map((x) => (
			<rect key={x} x={x - 22} y={420} width={44} height={460} fill={P.pale} />
		))}
		{/* the lit doors under it */}
		<rect x={760} y={600} width={400} height={280} fill={P.hi} opacity={0.85} />
		{[800, 900, 1000, 1100].map((x) => (
			<rect key={x} x={x - 30} y={620} width={60} height={260} fill={P.light} opacity={0.6} />
		))}
		<rect x={700} y={540} width={520} height={46} fill={P.ink} />
		<text x={960} y={574} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={32} fill={P.hi} letterSpacing={6}>
			IROQUOIS
		</text>
		<rect x={0} y={880} width={1920} height={200} fill={P.pale} />
	</g>
);
export const S43: React.FC = () => {
	const n = 43;
	const f = useCurrentFrame();
	const date = w(n, 'тридцатое') - 4;
	const hol = w(n, 'зимние') - 6;
	const theatre = w(n, 'театре') - 6;
	const mat = w(n, 'дневной') - 4;
	const hall = w(n, 'зале') - 8;
	const moms = w(n, 'мамы') - 4;
	const typed = (s: string, at: number) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - at) / 2))));
	if (f < hol) {
		return (
			<AbsoluteFill>
				<Stage16 bg={P.mid}>
					<City f={f} />
					<Snow f={f} />
					{[0, 1, 2].map((k) => (
						<Lady key={k} x={300 + ((f * 1.6 + k * 520) % 1500)} y={960 + k * 14} s={0.9} ph={f / 6 + k} dir={1} />
					))}
					<Kid x={360 + ((f * 1.6 + 60) % 1500)} y={968} s={0.9} ph={f / 5} dir={1} />
					<OldFilm f={f} />
				</Stage16>
				<div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, color: P.hi, textShadow: '0 6px 0 rgba(20,14,6,0.6)'}}>
					<div style={{fontSize: 170, letterSpacing: 18, opacity: fade(f, 2, 14)}}>ЧИКАГО</div>
					<div style={{fontSize: 64, letterSpacing: 8, marginTop: 10}}>{f >= date ? typed('30 ДЕКАБРЯ 1903', date) : ''}</div>
				</div>
			</AbsoluteFill>
		);
	}
	if (f < hall) {
		const g = f - hol;
		return (
			<AbsoluteFill>
				<Stage16 bg={P.mid}>
					<g transform={`translate(960,540) scale(${1 + g * 0.0012}) translate(-960,-540)`}>
						<Facade f={f} />
						<Snow f={f} />
						{Array.from({length: 7}).map((_, k) => {
							const x = 1900 - ((g * 2.4 + k * 230) % 1100);
							return k % 3 === 2 ? <Kid key={k} x={x} y={968 + (k % 2) * 16} s={0.9} ph={g / 5 + k} dir={-1} cap={k % 2 === 0} /> : <Lady key={k} x={x} y={960 + (k % 2) * 16} s={0.92} ph={g / 6 + k} dir={-1} />;
						})}
					</g>
					<OldFilm f={f} />
				</Stage16>
				<Chip f={f} at={hol + 4} x={960} y={110} text="ЗИМНИЕ КАНИКУЛЫ" color={SEP} size={48} to={theatre - 2} />
				<Plaque f={f} at={theatre + 4} x={960} y={130} text="ТЕАТР «ИРОКЕЗ»" sub="НОВЫЙ · ОТКРЫЛСЯ В НОЯБРЕ 1903" color={P.gold} size={54} />
				<Chip f={f} at={mat + 4} x={960} y={300} text="ДНЕВНОЙ СПЕКТАКЛЬ" color={SEP} size={44} />
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill>
			<Stage16 bg={P.night}>
				<g transform={`translate(960,540) scale(${1.04 - (f - hall) * 0.0006}) translate(-960,-540)`}>
					<Hall f={f} stage={<Play f={f} />}>
						<Audience f={f} y0={700} />
					</Hall>
				</g>
				<OldFilm f={f} />
			</Stage16>
			<Chip f={f} at={moms + 2} x={960} y={90} text="В ЗАЛЕ — МАМЫ И ДЕТИ" color={SEP} size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 44. «absolutely fireproof» =====
export const S44: React.FC = () => {
	const n = 44;
	const f = useCurrentFrame();
	const abs = w(n, 'абсолютно') - 4;
	const proof = w(n, 'огнестойким');
	const L = len(n);
	const burn = interpolate(f, [proof + 4, L + 10], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg={P.night}>
				<FireDefs />
				<rect width={1920} height={1080} fill={P.night} />
				<g transform={`translate(960,500) scale(${1 + f * 0.0016}) rotate(-3) translate(-960,-500)`}>
					<rect x={400} y={150} width={1120} height={700} fill="#000" opacity={0.35} transform="translate(14,18)" />
					<rect x={400} y={150} width={1120} height={700} fill={P.hi} />
					<rect x={430} y={180} width={1060} height={640} fill="none" stroke={P.ink} strokeWidth={6} />
					<rect x={444} y={194} width={1032} height={612} fill="none" stroke={P.ink} strokeWidth={2} />
					<text x={960} y={300} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={84} fill={P.ink} letterSpacing={4}>
						ТЕАТР «ИРОКЕЗ»
					</text>
					<line x1={600} y1={336} x2={1320} y2={336} stroke={P.ink} strokeWidth={3} />
					<text x={960} y={392} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={40} fill={P.dark}>
						Новейший театр Чикаго
					</text>
					{f >= abs && (
						<g transform={`translate(960,560) scale(${pop(f, abs, 10)}) translate(-960,-560)`}>
							<text x={960} y={540} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={96} fill={P.velvet}>
								«АБСОЛЮТНО
							</text>
							<text x={960} y={650} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={96} fill={P.velvet}>
								ОГНЕСТОЙКИЙ»
							</text>
						</g>
					)}
					{[700, 730, 760].map((y, i) => (
						<rect key={y} x={560 + i * 30} y={y} width={800 - i * 60} height={10} rx={5} fill={P.mid} opacity={0.6} />
					))}
					{/* the paper browns and burns from its bottom edge */}
					{burn > 0 && (
						<g>
							<path d={`M 400,850 L 400,${850 - burn * 220} C 600,${830 - burn * 260} 800,${860 - burn * 200} 1000,${840 - burn * 250} C 1200,${830 - burn * 230} 1400,${850 - burn * 210} 1520,${840 - burn * 240} L 1520,850 Z`} fill={P.dark} />
							<FlameRow x0={420} x1={1500} y={850 - burn * 200} h={60 + burn * 120} f={f} seed={5} />
						</g>
					)}
				</g>
				<OldFilm f={f} />
			</Stage16>
		</AbsoluteFill>
	);
};

// ============================================================ 45. a lamp sets the curtain alight; the fire curtain jams =====
// the stage close (screen units): the arch round the frame, the backdrop, the muslin drape by the lamp on the right
const OPEN = {x0: 140, x1: 1780, y0: 70, y1: 860};
const LAMP: [number, number] = [1470, 330];
const SNAG: [number, number] = [1640, 300];
export const S45: React.FC = () => {
	const n = 45;
	const f = useCurrentFrame();
	const three = w(n, 'трёх') - 4;
	const lamp = w(n, 'лампы') - 4;
	const lit = w(n, 'загорается') - 2;
	const curtain = w(n, 'пожарный') - 4;
	const jam = w(n, 'застревает') - 4;
	const end = w(n, 'конца') - 4;
	const L = len(n);
	// the fire: up the drape, then along the border at the top
	const up = interpolate(f, [lit, lit + 60], [0, 1], clamp);
	const along = interpolate(f, [lit + 40, L], [0, 1], clamp);
	// the fire curtain: down from the top, stuck at its height (lower on the left, held up on the right by the reflector)
	const drop = f < curtain ? 0 : f < jam + 6 ? interpolate(f, [curtain, jam + 6], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 1;
	const hL = 60 + drop * 300;
	const hR = 60 + drop * 200;
	const jolt = f >= jam + 6 && f < jam + 14 ? Math.sin((f - jam - 6) * 2.4) * 8 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg={P.night}>
				<FireDefs />
				<rect width={1920} height={1080} fill={P.night} />
				<g transform={`translate(960,465) scale(1.95,1.55) translate(-960,-445)`}>
					<Play f={f} />
				</g>
				{/* the muslin drape by the lamp (pleated), the lamp on its bracket, its beam */}
				<path d={`M 1560,${OPEN.y0} L 1720,${OPEN.y0} L 1720,800 C 1690,810 1600,812 1560,800 Z`} fill={P.light} />
				{Array.from({length: 6}).map((_, i) => (
					<line key={i} x1={1574 + i * 26} y1={OPEN.y0} x2={1574 + i * 26} y2={800} stroke={P.mid} strokeWidth={6} opacity={0.6} />
				))}
				<path d={`M ${LAMP[0]},${LAMP[1]} L 900,600 L 1100,700 Z`} fill={P.hi} opacity={0.2} />
				<rect x={LAMP[0] + 30} y={LAMP[1] - 6} width={140} height={12} fill={P.ink} />
				<g transform={`rotate(24 ${LAMP[0]} ${LAMP[1]})`}>
					<rect x={LAMP[0] - 60} y={LAMP[1] - 34} width={110} height={68} rx={10} fill={P.ink} />
					<circle cx={LAMP[0] - 64} cy={LAMP[1]} r={30} fill={P.hi} />
				</g>
				{/* the spark that jumps to the drape */}
				{f >= lit - 6 && f < lit + 6 && <circle cx={LAMP[0] + 70 + (f - lit + 6) * 6} cy={LAMP[1] + 10 - (f - lit + 6) * 2} r={10} fill="#fff4c2" />}
				{f >= lit && (
					<g>
						<ellipse cx={1640} cy={400} rx={220 + up * 200} ry={260 + up * 200} fill="url(#fz-glow)" opacity={0.5 + up * 0.4} />
						<Flame x={1640} y={420 + (1 - up) * 20} w={60 + up * 120} h={60 + up * 380} f={f} seed={2} />
						{along > 0 && <FlameRow x0={1700 - along * 1500} x1={1720} y={OPEN.y0 + 120} h={70 + along * 50} f={f + 4} seed={7} lean={-0.4} />}
					</g>
				)}
				{/* the fire curtain: asbestos, riveted; the reflector it catches on */}
				<rect x={SNAG[0] - 30} y={SNAG[1] - 10} width={110} height={40} rx={6} fill={P.ink} />
				{drop > 0 && (
					<g transform={`translate(0,${jolt})`}>
						<path d={`M ${OPEN.x0},${OPEN.y0} L ${OPEN.x1},${OPEN.y0} L ${OPEN.x1},${OPEN.y0 + hR} L ${OPEN.x0},${OPEN.y0 + hL} Z`} fill="#b6b0a2" stroke={P.ink} strokeWidth={6} />
						{Array.from({length: 9}).map((_, i) => (
							<line key={i} x1={OPEN.x0 + (i + 1) * 164} y1={OPEN.y0} x2={OPEN.x0 + (i + 1) * 164} y2={OPEN.y0 + hL + ((hR - hL) * (i + 1)) / 10} stroke="#8a8476" strokeWidth={4} />
						))}
						{Array.from({length: 18}).map((_, i) => (
							<circle key={i} cx={OPEN.x0 + 40 + i * 92} cy={OPEN.y0 + 24} r={5} fill="#6a6458" />
						))}
					</g>
				)}
				{f >= end && (
					<g opacity={fade(f, end, end + 10)}>
						<line x1={OPEN.x0} y1={OPEN.y1 - 6} x2={OPEN.x1} y2={OPEN.y1 - 6} stroke={P.hi} strokeWidth={6} strokeDasharray="22 14" />
						<path d={`M 300,${OPEN.y0 + hL + 30} L 300,${OPEN.y1 - 20} M 280,${OPEN.y1 - 44} L 300,${OPEN.y1 - 20} L 320,${OPEN.y1 - 44}`} stroke={P.hi} strokeWidth={8} fill="none" strokeLinecap="round" />
					</g>
				)}
				{/* the arch over it all */}
				<path d={`M 0,0 L 1920,0 L 1920,1080 L 0,1080 Z M ${OPEN.x0},${OPEN.y0} L ${OPEN.x0},${OPEN.y1} L ${OPEN.x1},${OPEN.y1} L ${OPEN.x1},${OPEN.y0} Z`} fill={P.gold} fillRule="evenodd" />
				<rect x={OPEN.x0 - 14} y={OPEN.y0 - 14} width={OPEN.x1 - OPEN.x0 + 28} height={OPEN.y1 - OPEN.y0 + 28} fill="none" stroke={P.hi} strokeWidth={5} opacity={0.6} />
				{f < curtain && <Ring f={f} at={lamp} x={LAMP[0] - 30} y={LAMP[1] + 6} r={90} />}
				{f >= jam + 8 && <Ring f={f} at={jam + 8} x={SNAG[0] + 20} y={SNAG[1] + 10} r={80} />}
				<OldFilm f={f} />
			</Stage16>
			<Plaque f={f} at={three + 2} x={360} y={160} text="≈ 15:00" sub="ДНЁМ, ИДЁТ СПЕКТАКЛЬ" color={P.gold} size={52} to={lamp + 20} />
			<Chip f={f} at={lamp + 6} x={LAMP[0] - 300} y={LAMP[1] - 60} text="ЛАМПА" color={SEP} size={44} to={curtain - 4} />
			<Chip f={f} at={lit + 4} x={1300} y={720} text="ЗАГОРАЕТСЯ ЗАНАВЕС" color={RED} size={44} to={curtain - 4} />
			<Chip f={f} at={curtain + 4} x={760} y={560} text="ПОЖАРНЫЙ ЗАНАВЕС" color="#6a6458" size={48} to={end + 10} />
			<Chip f={f} at={jam + 10} x={1440} y={500} text="ЗАСТРЯЛ!" color={RED} size={56} />
			<Chip f={f} at={end + 4} x={760} y={700} text="ОГОНЬ И ДЫМ — В ЗАЛ" color={RED} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 46. smoke fills the hall; locked doors, doors opening inwards =====
// the plan of a doorway (screen units): the wall, the leaf on its hinge, its swing; the crowd of dots. `out` — the
// door opens outwards (up) and the crowd flows out; otherwise it opens inwards (down) and the crowd presses it shut
const WY = 360;
const DX0 = 860;
const DX1 = 1080;
const PlanDoor: React.FC<{f: number; t: number; out: boolean; colors: {bg: string; wall: string; dot: string; leaf: string; grid: string}}> = ({f, t, out, colors: c}) => {
	const N = 64;
	const leafLen = DX1 - DX0;
	// the leaf's angle: inwards it is pushed shut (only a twitch); outwards it swings open
	const ang = out ? -interpolate(t, [0.05, 0.25], [0, 88], clamp) : Math.max(0, Math.sin(f / 4) * 10 * (1 - t));
	const lx = DX0 + Math.cos((ang * Math.PI) / 180) * leafLen;
	const ly = WY + Math.sin((ang * Math.PI) / 180) * leafLen;
	return (
		<g>
			<rect width={1920} height={1080} fill={c.bg} />
			{Array.from({length: 33}).map((_, i) => (
				<line key={`v${i}`} x1={i * 60} y1={0} x2={i * 60} y2={1080} stroke={c.grid} strokeWidth={2} />
			))}
			{Array.from({length: 19}).map((_, i) => (
				<line key={`h${i}`} x1={0} y1={i * 60} x2={1920} y2={i * 60} stroke={c.grid} strokeWidth={2} />
			))}
			{/* the swing of the leaf */}
			<path d={out ? `M ${DX1},${WY} A ${leafLen},${leafLen} 0 0 0 ${DX0},${WY - leafLen}` : `M ${DX1},${WY} A ${leafLen},${leafLen} 0 0 1 ${DX0},${WY + leafLen}`} fill="none" stroke={c.wall} strokeWidth={4} strokeDasharray="14 10" opacity={0.6} />
			{/* the crowd */}
			{Array.from({length: N}).map((_, i) => {
				const x0 = 420 + (i % 16) * 70 + rnd(i * 3) * 30;
				const y0 = 560 + Math.floor(i / 16) * 80 + rnd(i * 5) * 30;
				let x = x0;
				let y = y0;
				if (out) {
					const s = Math.max(0, Math.min(1, t * 1.7 - (Math.abs(x0 - 960) / 600) * 0.5 - Math.floor(i / 16) * 0.12));
					const door: [number, number] = [DX0 + 110 + (rnd(i) - 0.5) * 120, WY];
					const far: [number, number] = [960 + (rnd(i * 7) - 0.5) * 900, 80 + rnd(i * 11) * 160];
					if (s < 0.5) {
						x = x0 + (door[0] - x0) * s * 2;
						y = y0 + (door[1] - y0) * s * 2;
					} else {
						x = door[0] + (far[0] - door[0]) * (s - 0.5) * 2;
						y = door[1] + (far[1] - door[1]) * (s - 0.5) * 2;
					}
				} else {
					// they press towards the door and pile up against the wall and the shut leaf
					const tx = 970 + ((i % 12) - 5.5) * 44 + rnd(i) * 10;
					const ty = WY + 34 + Math.floor(i / 12) * 40 + rnd(i * 2) * 8;
					const k = Math.min(1, t * 1.4);
					x = x0 + (tx - x0) * k + Math.sin(f / 3 + i) * 3 * k;
					y = y0 + (ty - y0) * k + Math.cos(f / 4 + i) * 2 * k;
				}
				return <circle key={i} cx={x} cy={y} r={16} fill={c.dot} stroke={c.bg} strokeWidth={3} />;
			})}
			{/* the wall, the doorway, the leaf */}
			<rect x={120} y={WY - 14} width={DX0 - 120} height={28} fill={c.wall} />
			<rect x={DX1} y={WY - 14} width={1800 - DX1} height={28} fill={c.wall} />
			<line x1={DX0} y1={WY} x2={lx} y2={ly} stroke={c.leaf} strokeWidth={18} strokeLinecap="round" />
			<circle cx={DX0} cy={WY} r={14} fill={c.wall} />
		</g>
	);
};
// a heavy door of 1903, chained and padlocked
const LockedDoor: React.FC<{f: number}> = ({f}) => (
	<g>
		<rect width={1920} height={1080} fill={P.dark} />
		<rect x={520} y={90} width={880} height={900} fill={P.ink} />
		{[0, 1].map((k) => (
			<g key={k}>
				<rect x={540 + k * 430} y={110} width={410} height={880} fill={P.mid} />
				{[0, 1, 2].map((r) => (
					<rect key={r} x={580 + k * 430} y={150 + r * 280} width={330} height={240} fill="none" stroke={P.dark} strokeWidth={8} />
				))}
			</g>
		))}
		{/* the handles, the chain looped through them, the padlock */}
		<rect x={900} y={470} width={24} height={120} rx={8} fill={P.ink} />
		<rect x={996} y={470} width={24} height={120} rx={8} fill={P.ink} />
		{Array.from({length: 9}).map((_, i) => (
			<ellipse key={i} cx={870 + i * 22} cy={530 + Math.sin(i * 1.4 + f / 30) * 3} rx={14} ry={9} fill="none" stroke={P.hi} strokeWidth={6} />
		))}
		<g transform={`translate(960,${620 + Math.sin(f / 9) * 3})`}>
			<path d="M -30,-20 L -30,-50 C -30,-86 30,-86 30,-50 L 30,-20" fill="none" stroke={P.hi} strokeWidth={12} />
			<rect x={-50} y={-24} width={100} height={90} rx={12} fill={P.gold} stroke={P.ink} strokeWidth={6} />
			<circle cx={0} cy={14} r={10} fill={P.ink} />
			<rect x={-4} y={14} width={8} height={26} fill={P.ink} />
		</g>
	</g>
);
export const S46: React.FC = () => {
	const n = 46;
	const f = useCurrentFrame();
	const smoke = w(n, 'заполняется') - 6;
	const run = w(n, 'бегут') - 6;
	const part = w(n, 'часть') - 6;
	const locked = w(n, 'заперта') - 4;
	const other = w(n, 'другие') - 6;
	const inward = w(n, 'внутрь') - 4;
	const press = w(n, 'прижимает') - 4;
	const L = len(n);
	if (f < part) {
		const sm = interpolate(f, [smoke, part], [0.1, 0.75], clamp);
		const rise = interpolate(f, [run, part], [0, 1], clamp);
		return (
			<AbsoluteFill>
				<Stage16 bg={P.night}>
					<FireDefs />
					<Hall
						f={f}
						light={0.6}
						stage={
							<g>
								<Play f={f} dancers={false} />
								<rect x={540} y={190} width={840} height={200} fill="#b6b0a2" />
								<ellipse cx={1200} cy={560} rx={320} ry={220} fill="url(#fz-glow)" opacity={0.9} />
								<FlameRow x0={700} x1={1380} y={700} h={260} f={f} seed={3} />
							</g>
						}
					>
						{/* the side doors, the people pressing to them */}
						{[-1, 1].map((sd) => (
							<g key={sd}>
								<path d={`M ${960 + sd * 820},780 L ${960 + sd * 820},480 C ${960 + sd * 820},430 ${960 + sd * 700},430 ${960 + sd * 700},480 L ${960 + sd * 700},780 Z`} fill={P.night} />
							</g>
						))}
						<Audience f={f} y0={700} rise={rise} />
					</Hall>
					{/* the smoke coming down from the ceiling */}
					<path d={`M 0,0 L 1920,0 L 1920,${1080 * sm * 0.8} ${Array.from({length: 9})
						.map((_, i) => `Q ${1920 - (i + 0.5) * 213},${1080 * sm * 0.8 + 50 + Math.sin(f / 9 + i) * 26} ${1920 - (i + 1) * 213},${1080 * sm * 0.8}`)
						.join(' ')} L 0,0 Z`} fill="#1c160e" opacity={0.85} />
					<OldFilm f={f} />
				</Stage16>
				<Chip f={f} at={smoke + 4} x={960} y={110} text="ЗАЛ ЗАПОЛНЯЕТСЯ ДЫМОМ" color={SEP} size={46} to={run} />
				<Chip f={f} at={run + 4} x={960} y={110} text="ВСЕ БЕГУТ К ВЫХОДАМ" color={RED} size={46} />
			</AbsoluteFill>
		);
	}
	if (f < other) {
		return (
			<AbsoluteFill>
				<Stage16 bg={P.dark}>
					<g transform={`translate(960,540) scale(${1 + (f - part) * 0.002}) translate(-960,-540)`}>
						<LockedDoor f={f} />
					</g>
					<Cross f={f} at={locked + 8} x={960} y={560} r={180} />
					<OldFilm f={f} />
				</Stage16>
				<Chip f={f} at={locked + 2} x={960} y={110} text="ЗАПЕРТА" color={RED} size={64} />
			</AbsoluteFill>
		);
	}
	const t = interpolate(f, [other, L], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg={P.pale}>
				<PlanDoor f={f} t={t} out={false} colors={{bg: P.pale, wall: P.ink, dot: P.dark, leaf: P.velvet, grid: '#d4bf94'}} />
				{f >= press &&
					[0, 1, 2].map((k) => {
						const x = 900 + k * 90;
						const y = WY + 200 + Math.sin(f / 4 + k) * 8;
						return <path key={k} d={`M ${x},${y + 90} L ${x},${y} M ${x - 22},${y + 26} L ${x},${y} L ${x + 22},${y + 26}`} stroke={RED} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={fade(f, press, press + 8)} />;
					})}
				<text x={DX0 - 380} y={WY - 60} fontFamily={HEAVY} fontWeight={900} fontSize={44} fill={P.ink}>
					УЛИЦА
				</text>
				<text x={DX0 - 380} y={WY + 110} fontFamily={HEAVY} fontWeight={900} fontSize={44} fill={P.ink}>
					ЗАЛ
				</text>
				<OldFilm f={f} k={0.6} />
			</Stage16>
			<Chip f={f} at={inward + 2} x={1460} y={170} text="ОТКРЫВАЕТСЯ ВНУТРЬ" color={RED} size={46} />
			<Chip f={f} at={press + 4} x={1460} y={260} text="ТОЛПА ПРИЖИМАЕТ ЕЁ" color={P.dark} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 47. 602 =====
export const S47: React.FC = () => {
	const n = 47;
	const f = useCurrentFrame();
	const most = w(n, 'большинство') - 6;
	const fif = w(n, 'пятнадцать') - 4;
	const up = ease(f, most, most + 14);
	const sector = interpolate(f, [fif, fif + 24], [0, 1], clamp);
	const a = sector * Math.PI * 0.5;
	return (
		<AbsoluteFill>
			<Stage16 bg="#120c06">
				<rect width={1920} height={1080} fill="#120c06" />
				<text x={960} y={560 - up * 240} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={300 - up * 110} fill={P.hi} opacity={fade(f, 2, 18)}>
					602
				</text>
				<text x={960} y={650 - up * 270} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={54 - up * 10} fill={P.light} letterSpacing={10} opacity={fade(f, 10, 24)}>
					ПОГИБЛИ
				</text>
				{f >= most && (
					<g transform={`translate(960,560) scale(${pop(f, most + 6, 12)})`}>
						<circle r={170} fill="none" stroke={P.light} strokeWidth={10} />
						{Array.from({length: 12}).map((_, i) => {
							const t = (i / 12) * Math.PI * 2;
							return <line key={i} x1={Math.sin(t) * 140} y1={-Math.cos(t) * 140} x2={Math.sin(t) * 158} y2={-Math.cos(t) * 158} stroke={P.light} strokeWidth={i % 3 ? 4 : 8} />;
						})}
						{sector > 0 && <path d={`M 0,0 L 0,-150 A 150,150 0 0 1 ${Math.sin(a) * 150},${-Math.cos(a) * 150} Z`} fill="#8a3a22" opacity={0.85} />}
						<line x1={0} y1={0} x2={Math.sin(a) * 120} y2={-Math.cos(a) * 120} stroke={P.hi} strokeWidth={10} strokeLinecap="round" />
						<circle r={12} fill={P.hi} />
					</g>
				)}
				<OldFilm f={f} />
			</Stage16>
			<Chip f={f} at={fif + 6} x={960} y={800} text="ЗА ПЕРВЫЕ 15 МИНУТ" color="#8a3a22" size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 48. since then: outwards, a light push, «ВЫХОД» =====
// an emergency exit door from the front (screen units): the push bar (push 0…1), the leaf swinging out (open 0…1),
// daylight beyond; the green sign over it (sign 0…1 — lit)
const EX = {x0: 700, x1: 1220, y0: 250, y1: 860};
export const ExitSign: React.FC<{x: number; y: number; s?: number; on: number}> = ({x, y, s = 1, on}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{on > 0 && <ellipse rx={300} ry={110} fill="#3aff8a" opacity={0.25 * on} />}
		<rect x={-210} y={-56} width={420} height={112} rx={10} fill={mix('#5a6a60', '#16a34a', on)} stroke={INK} strokeWidth={6} />
		<g transform="translate(-166,36) scale(0.55)" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.4 + 0.6 * on}>
			<path d="M 0,-62 L 22,-30 L 6,0 M 0,-62 L -18,-30 L -42,-16" />
			<path d="M 0,-62 L 10,-112" />
			<path d="M 8,-104 L -24,-90 M 8,-104 L 36,-86" />
			<circle cx={16} cy={-134} r={14} fill="#fff" stroke="none" />
		</g>
		<rect x={-118} y={-34} width={40} height={68} fill="none" stroke="#fff" strokeWidth={6} opacity={0.4 + 0.6 * on} />
		<text x={66} y={22} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={58} fill="#fff" opacity={0.4 + 0.6 * on}>
			ВЫХОД
		</text>
	</g>
);
const ExitDoor: React.FC<{push: number; open: number}> = ({push, open}) => {
	const W = EX.x1 - EX.x0 - 40;
	return (
		<g>
			<rect x={EX.x0 - 30} y={EX.y0 - 30} width={EX.x1 - EX.x0 + 60} height={EX.y1 - EX.y0 + 30} fill="#5a606a" />
			{/* the daylight outside */}
			<rect x={EX.x0 + 20} y={EX.y0} width={EX.x1 - EX.x0 - 40} height={EX.y1 - EX.y0} fill="#bfe6ff" />
			<rect x={EX.x0 + 20} y={EX.y1 - 160} width={EX.x1 - EX.x0 - 40} height={160} fill="#8acb6a" />
			<ellipse cx={(EX.x0 + EX.x1) / 2} cy={EX.y1 - 160} rx={300} ry={120} fill="#fff6d8" opacity={0.5 * open} />
			{/* the leaf, hinged on the left, swinging away from us */}
			<g transform={`translate(${EX.x0 + 20},0) scale(${1 - open * 0.78},1) translate(${-(EX.x0 + 20)},0)`}>
				<rect x={EX.x0 + 20} y={EX.y0} width={W} height={EX.y1 - EX.y0} fill={mix('#c8ccd2', '#8a9098', open)} stroke="#80868f" strokeWidth={6} />
				<rect x={EX.x0 + 120} y={EX.y0 + 60} width={W - 200} height={160} fill="#9fc8e8" stroke="#80868f" strokeWidth={6} opacity={0.8} />
				{/* the push bar */}
				<rect x={EX.x0 + 60} y={EX.y0 + 330 + push * 6} width={W - 80} height={34} rx={14} fill="#e8ecef" stroke="#5a606a" strokeWidth={5} />
				<rect x={EX.x0 + 40} y={EX.y0 + 318} width={40} height={58} rx={8} fill="#5a606a" />
				<rect x={EX.x0 + W - 40} y={EX.y0 + 318} width={40} height={58} rx={8} fill="#5a606a" />
			</g>
		</g>
	);
};
export const S48: React.FC = () => {
	const n = 48;
	const f = useCurrentFrame();
	const doors = w(n, 'двери') - 4;
	const outw = w(n, 'наружу') - 4;
	const light = w(n, 'лёгкого') - 6;
	const shove = w(n, 'толчка') - 4;
	const over = w(n, 'над') - 6;
	const signs = w(n, 'таблички') - 4;
	const look = w(n, 'посмотри') - 6;
	const lesson = w(n, 'урок') - 4;
	const L = len(n);
	if (f < light) {
		// the plan again, in colour now: the door opens outwards and the crowd flows out
		const t = interpolate(f, [doors, light + 6], [0, 1], clamp);
		const col = fade(f, 0, 16);
		return (
			<AbsoluteFill>
				<Stage16 bg="#eef2f6">
					<PlanDoor f={f} t={t} out colors={{bg: '#eef2f6', wall: '#2c2f36', dot: '#3a6ad0', leaf: '#3aa86a', grid: '#d8e0ea'}} />
					{col < 1 && <rect width={1920} height={1080} fill={P.pale} opacity={1 - col} />}
					<text x={DX0 - 380} y={WY - 60} fontFamily={HEAVY} fontWeight={900} fontSize={44} fill="#2c2f36">
						УЛИЦА
					</text>
					<text x={DX0 - 380} y={WY + 110} fontFamily={HEAVY} fontWeight={900} fontSize={44} fill="#2c2f36">
						ЗАЛ
					</text>
				</Stage16>
				<Chip f={f} at={outw + 2} x={1460} y={460} text="✓ ОТКРЫВАЕТСЯ НАРУЖУ" color={GREEN} size={46} />
			</AbsoluteFill>
		);
	}
	if (f < look) {
		const push = f >= shove ? ease(f, shove, shove + 5) * (1 - ease(f, shove + 14, shove + 20)) : 0;
		const open = ease(f, shove + 4, shove + 22);
		const on = f >= signs ? Math.min(1, (f - signs) / 6) * (f < signs + 10 ? (Math.floor(f / 2) % 2 ? 1 : 0.3) : 1) : 0;
		const ax = interpolate(f, [shove - 14, shove], [1500, EX.x1 - 60], clamp);
		return (
			<AbsoluteFill>
				<Stage16 bg="#d8dde4">
					<rect width={1920} height={1080} fill="#d8dde4" />
					<rect x={0} y={EX.y1} width={1920} height={1080 - EX.y1} fill="#b8bec8" />
					<ExitDoor push={push} open={open} />
					<ExitSign x={960} y={150} on={on} />
					{f >= shove - 14 && f < shove + 24 && (
						<g opacity={fadeOut(f, shove + 14, shove + 24)}>
							<path d={`M ${ax + 200},${EX.y0 + 346} L ${ax + 30},${EX.y0 + 346}`} stroke={INK} strokeWidth={36} strokeLinecap="round" />
							<path d={`M ${ax + 200},${EX.y0 + 346} L ${ax + 30},${EX.y0 + 346}`} stroke="#fff" strokeWidth={22} strokeLinecap="round" />
							<path d={`M ${ax},${EX.y0 + 346} L ${ax + 50},${EX.y0 + 306} L ${ax + 50},${EX.y0 + 386} Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						</g>
					)}
				</Stage16>
				<Chip f={f} at={shove + 2} x={1560} y={420} text="ОТ ЛЁГКОГО ТОЛЧКА" color={GREEN} size={44} />
				<Chip f={f} at={shove + 14} x={1560} y={520} text="РУЧКА «АНТИПАНИКА»" color="#2c2f36" size={40} />
				<Tag f={f} at={signs + 8} x={1560} y={150} text="«ВЫХОД»" color="#3aff8a" size={70} />
			</AbsoluteFill>
		);
	}
	// a shopping centre: the exit door between the shops; Гога walks up, looks at the sign, nods
	const gx = interpolate(f, [look, look + 50], [1800, 1380], clamp);
	const walking = f < look + 50;
	const nod = f >= lesson ? Math.sin(Math.min(1, (f - lesson) / 16) * Math.PI * 2) * 4 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#eef0f4">
				<rect width={1920} height={1080} fill="#eef0f4" />
				<rect x={0} y={0} width={1920} height={90} fill="#c8ccd4" />
				{Array.from({length: 6}).map((_, i) => (
					<rect key={i} x={160 + i * 300} y={30} width={180} height={24} rx={12} fill="#fff" opacity={0.9} />
				))}
				{/* the shops either side */}
				{[
					[60, 'ОДЕЖДА', '#e88a3a'],
					[1260, 'КАФЕ', '#3a8ae8'],
				].map(([x, name, c]) => (
					<g key={name as string}>
						<rect x={x as number} y={200} width={600} height={660} fill="#f8f8fa" stroke="#9aa0a8" strokeWidth={6} />
						<rect x={(x as number) + 20} y={300} width={560} height={540} fill="#cfe6f4" opacity={0.7} />
						<rect x={x as number} y={200} width={600} height={90} fill={c as string} />
						<text x={(x as number) + 300} y={264} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={50} fill="#fff">
							{name as string}
						</text>
					</g>
				))}
				<g transform="translate(960,560) scale(0.62) translate(-960,-560)">
					<ExitDoor push={0} open={0} />
					<ExitSign x={960} y={150} on={1} />
				</g>
				<rect x={0} y={860} width={1920} height={220} fill="#d4d8e0" />
				{Array.from({length: 12}).map((_, i) => (
					<line key={i} x1={i * 180} y1={860} x2={i * 180 - 200} y2={1080} stroke="#c0c6d0" strokeWidth={4} />
				))}
				<g transform={`rotate(${nod} ${gx} 760)`}>
					<You x={gx} y={860} s={0.62} f={f} walk={walking ? (f - look) * 0.42 : undefined} turn={walking ? -0.8 : -0.3} face={{eyes: 'open', mouth: f >= lesson ? 'smile' : 'flat', brows: 'raised', look: walking ? [-0.6, 0] : [-0.5, -0.7]}} />
				</g>
			</Stage16>
			<Plaque f={f} at={lesson + 2} x={960} y={130} text="УРОК 1903 ГОДА" color={GREEN} size={56} />
		</AbsoluteFill>
	);
};
