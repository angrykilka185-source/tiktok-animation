// «Факты» (the long version) — the pictures of the new paragraphs. Each fact got one more paragraph, written into
// the line before it (voice-lines.json `cut`: the words of the first paragraph); its picture covers the fact from
// that word to the end of the line, with the fact's own background and header, and comes in like the second
// paragraph does (a quick zoom). Beats are timed on the words of the new paragraph: k('слово').
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cleo, Cube3, EmoG, Otter, Sea, Svg, WombatBody, Zzz} from './anim';
import {Arrow, Bg, Cam, Cross, Emo, FONT, GRN, Head, RED, Ring, Stamp, Txt, YEL, c01, ease, sp} from './kit';
import {w2, wCut} from './voice';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// the picture comes in this many frames before the first word of the paragraph
export const XLEAD = 3;
const useK = (n: number) => (key: string, add = 0, nth = 0) => w2(n, key, add, nth) - wCut(n) + XLEAD;

// an svg group that pops in around (x, y)
const PopG: React.FC<{x: number; y: number; at: number; s?: number; rot?: number; children: React.ReactNode}> = ({x, y, at, s = 1, rot = 0, children}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sp(f, at) * s})`}>{children}</g>;
};

// a clock face showing h:m (hours can be fractional)
const Clock: React.FC<{x: number; y: number; r: number; h: number}> = ({x, y, r, h}) => {
	const ha = ((h % 12) / 12) * 360;
	const ma = ((h % 1) * 360) % 360;
	return (
		<g transform={`translate(${x},${y})`}>
			<circle r={r + 14} fill="#2b2d42" />
			<circle r={r} fill="#fdf6e3" />
			{Array.from({length: 12}, (_, i) => (
				<line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 3 ? 0.78 : 0.7)} stroke="#2b2d42" strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#2b2d42" strokeWidth={14} strokeLinecap="round" transform={`rotate(${ha})`} />
			<line x1={0} y1={0} x2={0} y2={-r * 0.74} stroke="#e63946" strokeWidth={8} strokeLinecap="round" transform={`rotate(${ma})`} />
			<circle r={12} fill="#2b2d42" />
		</g>
	);
};

const Ground: React.FC<{y: number; c: string; edge?: string}> = ({y, c, edge}) => (
	<>
		<rect x={0} y={y} width={1920} height={1080 - y + 60} fill={c} />
		{edge && <rect x={0} y={y} width={1920} height={12} fill={edge} />}
	</>
);

// the frame of a new paragraph's picture: the fact's background and header, the picture zooming in
const XFrame: React.FC<{a: string; b: string; head: string; children: React.ReactNode}> = ({a, b, head, children}) => {
	const f = useCurrentFrame();
	const t = ease(f / 7);
	return (
		<AbsoluteFill style={{opacity: c01(f / 3)}}>
			<Bg a={a} b={b} />
			<AbsoluteFill style={{transform: `scale(${1.12 - 0.12 * t})`}}>
				<Cam>{children}</Cam>
			</AbsoluteFill>
			<Head text={head} at={-60} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------- 1. Клеопатра
const X03: React.FC = () => {
	const k = useK(2);
	return (
		<>
			<Svg>
				<Ground y={720} c="#e9c27a" edge="#d9a85a" />
				<g transform="translate(620,742)">
					<path d="M 0,-480 L 410,0 L -410,0 Z" fill="#f0c063" />
					<path d="M 0,-480 L 410,0 L 96,0 Z" fill="#c98f3c" />
					{[0.2, 0.4, 0.6, 0.8].map((t) => (
						<line key={t} x1={-410 * t} y1={-480 * (1 - t)} x2={410 * t} y2={-480 * (1 - t)} stroke="#8a5a20" strokeWidth={4} opacity={0.35} />
					))}
				</g>
			</Svg>
			<Emo n="1st-place-medal" x={620} y={210} s={140} at={k('высоким')} bob={5} />
			<Txt x={1390} y={270} size={50} at={k('высоким', 2)} box={YEL}>
				{'САМОЕ ВЫСОКОЕ ЗДАНИЕ\n≈ 4000 ЛЕТ'}
			</Txt>
			<Emo n="old-man" x={1300} y={560} s={230} at={k('Геродот')} />
			<Emo n="scroll" x={1510} y={600} s={150} at={k('Геродот', 5)} rot={-10} />
			<Txt x={1390} y={740} size={52} at={k('Геродот', 3)}>
				ГЕРОДОТ
			</Txt>
			<Txt x={1390} y={815} size={42} at={k('четыреста')} box={GRN}>
				ЗА 400 ЛЕТ ДО КЛЕОПАТРЫ
			</Txt>
		</>
	);
};

// hieroglyphs in a speech bubble
const Glyphs: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => (
	<Svg>
		<PopG x={x} y={y} at={at}>
			<rect x={-160} y={-74} width={320} height={148} rx={44} fill="#fff" stroke="#111" strokeWidth={6} />
			<path d="M -118,66 L -168,118 L -78,72" fill="#fff" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
			<rect x={-112} y={62} width={40} height={14} fill="#fff" />
			<g stroke="#7a3b10" strokeWidth={7} fill="none" strokeLinecap="round">
				<path d="M -130,0 Q -103,-28 -76,0 Q -103,24 -130,0 Z" />
				<ellipse cx={-26} cy={-24} rx={14} ry={18} />
				<line x1={-26} y1={-6} x2={-26} y2={44} />
				<line x1={-48} y1={6} x2={-4} y2={6} />
				<path d="M 24,-12 l 12,-11 l 12,11 l 12,-11 l 12,11" />
				<path d="M 24,14 l 12,-11 l 12,11 l 12,-11 l 12,11" />
			</g>
			<circle cx={-103} cy={0} r={8} fill="#7a3b10" />
			<path d="M 104,34 q 8,-52 32,-44 q -6,10 -2,18 l 16,8 l -28,6 Z" fill="#7a3b10" />
		</PopG>
	</Svg>
);

const X04: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(3);
	// «…провинцией Рима. Так что Клеопатра — последняя царица Древнего Египта»: the Greek part clears away
	const tR = k('Рима');
	const tL = k('последняя');
	const gone = 1 - c01((f - tR + 2) / 6);
	return (
		<>
			<Svg>
				<Ground y={760} c="#e9c27a" edge="#d9a85a" />
				<Cleo id="cleoX4" x={500} y={900} s={0.66} f={f} face={f >= tL ? {eyes: 'happy', mouth: 'smile', look: [0, -0.3]} : {eyes: 'happy', mouth: 'smile'}} />
			</Svg>
			{gone > 0 && (
				<AbsoluteFill style={{opacity: gone}}>
					<Stamp x={1460} y={290} at={k('египтянкой')} text="НЕ ЕГИПТЯНКА" color={RED} size={76} rot={-6} />
					<Emo n="classical-building" x={1180} y={520} s={210} at={k('греки')} />
					<Txt x={1520} y={520} size={60} at={k('греки', 4)} box={YEL}>
						ГРЕКИ
					</Txt>
					<Txt x={1350} y={690} size={46} at={k('триста')}>
						≈ 300 ЛЕТ У ВЛАСТИ
					</Txt>
					<Glyphs x={830} y={330} at={k('выучила')} />
					<Txt x={1350} y={812} size={40} at={k('первой')} box={GRN}>
						ПЕРВАЯ В СЕМЬЕ ВЫУЧИЛА ЕГИПЕТСКИЙ
					</Txt>
				</AbsoluteFill>
			)}
			<Txt x={1350} y={300} size={48} at={tR}>
				{'30 г. до н. э.\nЕГИПЕТ — ПРОВИНЦИЯ РИМА'}
			</Txt>
			<Emo n="crown" x={500} y={250} s={170} at={tL} bob={6} />
			<Emo n="sparkles" x={610} y={210} s={90} at={tL + 4} />
			<Txt x={1350} y={560} size={66} at={tL + 2} box={YEL}>
				{'ПОСЛЕДНЯЯ ЦАРИЦА\nДРЕВНЕГО ЕГИПТА'}
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 2. акулы
const X06: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(6);
	return (
		<>
			<Svg>
				<defs>
					<linearGradient id="x6sea" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#1b5e83" />
						<stop offset="1" stopColor="#020d18" />
					</linearGradient>
				</defs>
				<rect width={1920} height={1080} fill="url(#x6sea)" opacity={0.94} />
				{[
					[180, 260],
					[640, 200],
					[1120, 300],
					[1640, 240],
				].map(([x, wd], i) => (
					<path key={i} d={`M ${x - wd / 2},150 L ${x - wd / 2 + 34},${190 + (i % 2) * 8} L ${x + wd / 2 - 24},${186} L ${x + wd / 2},150 Z`} fill="#e8f6ff" opacity={0.9} />
				))}
				{Array.from({length: 9}, (_, i) => {
					const t = ((f * 1.3 + i * 47) % 300) / 300;
					return <circle key={i} cx={200 + ((i * 211) % 1500)} cy={900 - t * 700} r={6 + (i % 3) * 3} fill="#bfe8ff" opacity={0.35 * Math.sin(t * Math.PI)} />;
				})}
			</Svg>
			<Emo n="shark" x={Math.max(470, 700 - f * 0.4)} y={520} s={430} noPop bob={10} />
			<Txt x={640} y={800} size={48} at={k('Гренландская')}>
				ГРЕНЛАНДСКАЯ АКУЛА
			</Txt>
			<Emo n="birthday-cake" x={1460} y={400} s={190} at={k('четырёхсот')} />
			<Txt x={1460} y={580} size={70} at={k('четырёхсот', 4)} box={YEL}>
				≈ 400 ЛЕТ
			</Txt>
			<Emo n="crown" x={1170} y={730} s={110} at={k('Петра')} />
			<Txt x={1530} y={735} size={42} at={k('Петра', 3)} box={GRN}>
				РОДИЛАСЬ ДО ПЕТРА I
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 3. вомбат
const X07: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(7);
	const tb = k('шарика');
	const t = Math.max(0, f - tb);
	const ang = Math.atan2(260, 740);
	const d = 0.5 * 1.5 * t * t;
	const bx = 1420 + Math.cos(ang) * d;
	const by = 560 + (1420 - 1220) * Math.tan(ang) + Math.sin(ang) * d;
	const r = 34;
	return (
		<>
			<Svg>
				<Ground y={720} c="#4f8a2b" edge="#3f7322" />
				<path d="M 1220,560 L 1980,820 L 1980,1140 L 1220,1140 Z" fill="#3f7322" />
				<line x1={1220} y1={560} x2={1980} y2={820} stroke="#2f5a18" strokeWidth={8} />
				{f >= k('кубик', 0, 1) - 20 && (
					<g>
						<Cube3 x={1300 - Math.sin(ang) * 30} y={560 + 80 * Math.tan(ang) - Math.cos(ang) * 30} s={74} rot={(ang * 180) / Math.PI} />
						<g transform={`translate(${bx - Math.sin(ang) * r},${by - Math.cos(ang) * r}) rotate(${(d / r) * 57.3})`}>
							<circle r={r} fill="#8a5a2b" stroke="#5e3b18" strokeWidth={5} />
							<path d={`M ${-r},0 L ${r},0`} stroke="#5e3b18" strokeWidth={5} />
						</g>
					</g>
				)}
			</Svg>
			<Emo n="rock" x={420} y={650} s={230} at={0} noPop />
			<Emo n="wood" x={860} y={668} s={250} at={0} noPop />
			<Svg>
				<Cube3 x={420} y={548} s={80} />
				<Cube3 x={860} y={566} s={80} />
			</Svg>
			<Emo n="envelope" x={640} y={400} s={140} at={k('послания')} bob={6} />
			<Txt x={640} y={260} size={64} at={k('послания', 2)} box={YEL}>
				ПОСЛАНИЯ
			</Txt>
			<Txt x={860} y={470} size={42} at={k('территорию')}>
				«ЭТО МОЁ!»
			</Txt>
			<Ring x={1290} y={560} rx={70} at={k('кубик', 0, 1)} />
			<Txt x={1560} y={330} size={44} at={k('укатится')} box={GRN}>
				КУБИК НЕ УКАТИТСЯ
			</Txt>
		</>
	);
};

const X08: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(8);
	const sw = k('вомбата', -4);
	if (f < sw) {
		// the gut: stiff and soft bands; a lump goes through and comes out with edges
		const p = c01(f / Math.max(1, sw - 6));
		const bx = lerp(220, 1700, p);
		const sq = c01((p - 0.15) / 0.7);
		return (
			<>
				<Svg>
					<rect x={140} y={440} width={1640} height={150} rx={75} fill="#f7c1cc" stroke="#b34d66" strokeWidth={8} />
					{Array.from({length: 11}, (_, i) => (
						<rect key={i} x={230 + i * 140} y={448} width={58} height={134} fill="#d9667f" opacity={0.75} />
					))}
					<rect x={bx - 46} y={469} width={92} height={92} rx={46 * (1 - sq) + 6} fill="#7a4f2a" stroke="#4e3018" strokeWidth={5} />
				</Svg>
				<Txt x={960} y={320} size={56} at={2}>
					КИШЕЧНИК ВОМБАТА
				</Txt>
				<Txt x={960} y={720} size={46} at={k('упругости')} box={YEL}>
					СТЕНКИ ТО ТВЁРДЫЕ, ТО МЯГКИЕ
				</Txt>
				<Txt x={1480} y={820} size={44} at={k('грани')} box={GRN}>
					ВОТ И ГРАНИ!
				</Txt>
			</>
		);
	}
	// the burrow: the wombat runs in and shuts the door with its bottom
	const g = f - sw;
	const tRun = k('гонятся');
	const tIn = k('нору');
	const tDoor = k('дверью');
	const wx = f < tRun ? 640 : lerp(640, 1150, c01((f - tRun) / Math.max(1, tIn - tRun)));
	const inside = f >= tIn;
	const fx = f < tRun ? -300 : lerp(-300, 900, c01((f - tRun) / Math.max(1, tDoor - tRun + 2)));
	const zoom = ease(g / 7);
	return (
		<AbsoluteFill style={{transform: `scale(${1.12 - 0.12 * zoom})`, opacity: c01(g / 3)}}>
			<Svg>
				<Ground y={760} c="#4f8a2b" edge="#3f7322" />
				<path d="M 860,780 Q 1000,360 1400,360 Q 1800,360 1960,700 L 1960,800 Z" fill="#5f9e35" />
				<ellipse cx={1180} cy={680} rx={120} ry={96} fill="#2b1a0e" />
				{!inside && (
					<g transform={`translate(${wx},770) scale(-3,3) translate(-80,-98)`}>
						<WombatBody ph={f >= tRun ? g * 0.6 : 0} />
					</g>
				)}
				{inside && (
					<g>
						<ellipse cx={1180} cy={690} rx={108} ry={84} fill="#8b6b4a" />
						<ellipse cx={1160} cy={662} rx={70} ry={34} fill="#9c7b58" opacity={0.6} />
						<path d="M 1180,616 L 1180,760" stroke="#6e523a" strokeWidth={6} />
					</g>
				)}
			</Svg>
			{f >= tRun && <Emo n="fox" x={fx} y={660} s={210} noPop flip />}
			<Txt x={760} y={300} size={54} at={k('твёрдый')} box={YEL}>
				ОЧЕНЬ ТВЁРДЫЙ ЗАД
			</Txt>
			{f >= tDoor && <Emo n="collision" x={1010} y={640} s={150} at={tDoor} out={tDoor + 14} />}
			<Stamp x={1500} y={470} at={tDoor} text="ВХОД ЗАКРЫТ" color={RED} size={70} rot={-7} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------- 4. Венера
const X10: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(10);
	const heat = c01((f - k('пятьсот', -8)) / 16);
	const melt = c01((f - k('свинец')) / 22);
	return (
		<>
			<Svg>
				<defs>
					<linearGradient id="x10sky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#f6a04d" />
						<stop offset="1" stopColor="#a33a0c" />
					</linearGradient>
				</defs>
				<rect width={1920} height={1080} fill="url(#x10sky)" opacity={0.95} />
				<Ground y={720} c="#5c2410" edge="#7a3416" />
				{[
					[200, 780, 90],
					[980, 820, 70],
					[1300, 760, 110],
					[1760, 800, 80],
				].map(([x, y, r], i) => (
					<ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.35} fill="#3e170a" />
				))}
				{/* the thermometer */}
				<g transform="translate(330,0)">
					<rect x={-34} y={200} width={68} height={470} rx={34} fill="#fff" stroke="#2b2d42" strokeWidth={7} />
					<rect x={-18} y={640 - 420 * heat} width={36} height={420 * heat + 30} rx={18} fill="#e63946" />
					<circle cx={0} cy={690} r={56} fill="#e63946" stroke="#2b2d42" strokeWidth={7} />
				</g>
				{/* the lead */}
				<g transform="translate(760,700)">
					<ellipse cx={0} cy={0} rx={130 + 120 * melt} ry={12 + 10 * melt} fill="#6c757d" opacity={melt} />
					<rect x={-130 + 10 * melt} y={-80 * (1 - melt) - 10} width={260 - 20 * melt} height={80 * (1 - melt) + 10} rx={8} fill="#adb5bd" stroke="#495057" strokeWidth={5} />
				</g>
				{/* «Венера-13» */}
				<PopG x={1600} y={660} at={k('Венера')}>
					<ellipse cx={0} cy={44} rx={150} ry={22} fill="#2b0e04" opacity={0.6} />
					<rect x={-124} y={4} width={248} height={36} rx={12} fill="#9aa3ad" stroke="#495057" strokeWidth={5} />
					<circle cx={0} cy={-62} r={82} fill="#ced4da" stroke="#495057" strokeWidth={6} />
					<rect x={-14} y={-206} width={28} height={70} fill="#6c757d" />
					<ellipse cx={0} cy={-212} rx={64} ry={15} fill="#ced4da" stroke="#495057" strokeWidth={5} />
					<text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#c1121f">
						СССР
					</text>
				</PopG>
			</Svg>
			<Txt x={330} y={812} size={50} at={k('пятьсот')} box={RED} ink="#fff">
				≈ 465 °C
			</Txt>
			<Txt x={760} y={530} size={44} at={k('свинец')}>
				{'СВИНЕЦ\nПЛАВИТСЯ'}
			</Txt>
			<Emo n="diving-mask" x={1180} y={300} s={150} at={k('давление')} />
			<Txt x={1180} y={470} size={40} at={k('давление', 3)} box={YEL}>
				{'КАК НА ГЛУБИНЕ\n≈ 1 КМ'}
			</Txt>
			<Txt x={1600} y={820} size={40} at={k('Венера', 3)}>
				«ВЕНЕРА-13»
			</Txt>
			<Txt x={1620} y={235} size={46} at={k('двух')} box={GRN}>
				2 Ч 7 МИН
			</Txt>
			<Stamp x={1640} y={350} at={k('рекорд')} text="РЕКОРД" color={RED} size={60} rot={7} />
		</>
	);
};

// ------------------------------------------------------------------------------- 5. банан
const X11: React.FC = () => {
	const k = useK(11);
	const ta = k('банана');
	return (
		<>
			<Emo n="hibiscus" x={330} y={420} s={200} at={2} />
			<Arrow x1={450} y1={420} x2={590} y2={420} at={k('плод')} bend={0.1} color="#fff" w={14} />
			<Emo n="banana" x={720} y={420} s={240} at={k('плод', 4)} />
			<Txt x={530} y={640} size={48} at={k('цветка')} box={YEL}>
				1 ЦВЕТОК → 1 ПЛОД
			</Txt>
			<Txt x={530} y={770} size={42} at={k('семена')}>
				{'СЕМЕНА —\nВНУТРИ МЯКОТИ'}
			</Txt>
			<Svg>
				<PopG x={1400} y={480} at={ta}>
					<circle r={232} fill="#f7d74a" stroke="#c9a227" strokeWidth={8} />
					<circle r={204} fill="#fff3c4" />
					<circle r={74} fill="#f3e2a2" />
					{[0, 120, 240].map((a) => (
						<ellipse key={a} cx={0} cy={-34} rx={22} ry={52} fill="#ead18a" transform={`rotate(${a})`} />
					))}
					{Array.from({length: 10}, (_, i) => {
						const a = (i / 10) * Math.PI * 2;
						return <circle key={i} cx={Math.cos(a) * 46} cy={Math.sin(a) * 46} r={7} fill="#3a2a1a" />;
					})}
				</PopG>
			</Svg>
			<Ring x={1400} y={480} rx={92} at={k('точки')} />
			<Emo n="magnifying-glass-tilted-left" x={1620} y={330} s={160} at={k('точки', 2)} />
			<Txt x={1400} y={800} size={46} at={k('точки', 4)} box={GRN}>
				ВОТ ОНИ — СЕМЕНА
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 6. Плутон
const X14: React.FC = () => {
	const k = useK(14);
	return (
		<>
			<Emo n="full-moon" x={500} y={470} s={400} at={2} />
			<Txt x={500} y={720} size={48} at={4}>
				ЛУНА
			</Txt>
			<Svg>
				<PopG x={1000} y={520} at={5}>
					<circle r={140} fill="#d8b48a" stroke="#a9825a" strokeWidth={6} />
					<path d="M 10,10 C -40,-40 -100,20 10,90 C 120,20 60,-40 10,10 Z" fill="#f3e2c7" />
					<circle cx={-70} cy={-60} r={16} fill="#b8946b" />
					<circle cx={60} cy={-80} r={10} fill="#b8946b" />
				</PopG>
			</Svg>
			<Txt x={1000} y={720} size={48} at={6}>
				ПЛУТОН
			</Txt>
			<Txt x={750} y={220} size={54} at={k('меньше')} box={YEL}>
				МЕНЬШЕ ЛУНЫ
			</Txt>
			<Txt x={750} y={815} size={44} at={k('Россия')} box={GRN}>
				ПЛОЩАДЬ ≈ КАК У РОССИИ
			</Txt>
			<Emo n="girl" x={1560} y={520} s={250} at={k('одиннадцатилетняя')} />
			<Txt x={1560} y={720} size={54} at={k('школьница')} box={YEL}>
				11 ЛЕТ
			</Txt>
			<Emo n="speech-balloon" x={1640} y={270} s={260} at={k('предложила')} />
			<Txt x={1640} y={262} size={40} at={k('предложила', 3)} color="#1d3557">
				ПЛУТОН!
			</Txt>
			<Emo n="thumbs-up" x={1790} y={560} s={130} at={k('понравилась')} />
		</>
	);
};

// ------------------------------------------------------------------------------- 7. осьминог
const BRAINS: [number, number][] = [
	[1090, 690],
	[1170, 770],
	[1270, 815],
	[1380, 820],
	[1490, 795],
	[1580, 735],
	[1630, 640],
	[1060, 590],
];
const X15: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(15);
	const t9 = k('девять');
	const free = f >= k('сами');
	return (
		<>
			<Emo n="droplet" x={320} y={360} s={170} at={2} />
			<Txt x={320} y={520} size={52} at={k('медь')} box={YEL}>
				МЕДЬ
			</Txt>
			<Emo n="droplet" x={640} y={360} s={170} at={k('железо')} filter="hue-rotate(155deg) saturate(1.8)" />
			<Txt x={640} y={520} size={44} at={k('железо', 2)}>
				{'ЖЕЛЕЗО\n(У НАС)'}
			</Txt>
			<Emo n="octopus" x={1350} y={500} s={420} at={2} bob={8} />
			<Emo n="brain" x={1350} y={250} s={120} at={t9} />
			{BRAINS.map(([x, y], i) => (
				<Emo key={i} n="brain" x={x} y={y + (free ? Math.sin(f / 4 + i) * 10 : 0)} s={70} at={t9 + 3 + i * 2} />
			))}
			<Txt x={480} y={740} size={50} at={t9 + 6} box={YEL}>
				1 + 8 = 9 МОЗГОВ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 8. Оксфорд
const RUBBLE: [number, number, number, number, number][] = [
	[-170, -22, 100, 46, -10],
	[-60, -26, 120, 54, 7],
	[60, -20, 100, 44, -16],
	[165, -18, 80, 38, 12],
	[-115, -68, 86, 42, 20],
	[5, -76, 92, 42, -5],
	[110, -60, 70, 36, 25],
];
const X18: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(18);
	const tA = k('появиться');
	const tG = k('разрастись');
	const tF = k('пасть');
	const grow = f < tG ? 0.55 : lerp(0.55, 1, ease((f - tG) / 10));
	const fall = c01((f - tF) / 16);
	return (
		<>
			<Svg>
				<line x1={960} y1={170} x2={960} y2={860} stroke="#fff" strokeWidth={4} opacity={0.35} strokeDasharray="18 14" />
				{f >= tA && fall < 1 && (
					<g transform={`translate(${480 + fall * 40},${720 + fall * fall * 260}) rotate(${fall * 22}) scale(${grow * sp(f, tA)})`} opacity={1 - fall * fall}>
						{[520, 430, 340, 250, 160].map((wd, i) => (
							<rect key={i} x={-wd / 2} y={-62 * (i + 1)} width={wd} height={64} fill={i % 2 ? '#b98a52' : '#a87842'} />
						))}
						<rect x={-50} y={-380} width={100} height={70} fill="#8a5a2b" />
						<rect x={-26} y={-310} width={52} height={310} fill="#7d5530" />
					</g>
				)}
				{fall > 0 &&
					[0, 1, 2, 3, 4].map((i) => (
						<circle key={i} cx={380 + i * 55} cy={740 - fall * (40 + i * 12)} r={30 + fall * 40} fill="#d9c3a0" opacity={0.6 * (1 - fall)} />
					))}
				{fall > 0.35 && (
					<g transform="translate(480,722)" opacity={c01((fall - 0.35) / 0.4)}>
						{RUBBLE.map(([x, y, wd, ht, r], i) => (
							<rect key={i} x={x - wd / 2} y={y - ht / 2} width={wd} height={ht} rx={6} fill={i % 2 ? '#b98a52' : '#a87842'} stroke="#7d5530" strokeWidth={4} transform={`rotate(${r},${x},${y})`} />
						))}
					</g>
				)}
			</Svg>
			<Txt x={480} y={230} size={56} at={2} box={YEL}>
				АЦТЕКИ
			</Txt>
			<Txt x={480} y={800} size={46} at={k('испанцы')} box={RED} ink="#fff">
				1521 — ИСПАНЦЫ
			</Txt>
			<Emo n="classical-building" x={1440} y={520} s={330} at={2} />
			<Txt x={1440} y={230} size={56} at={2} box={YEL}>
				ОКСФОРД
			</Txt>
			<Emo n="books" x={1690} y={690} s={140} at={k('лекции')} />
			<Emo n="graduation-cap" x={1190} y={690} s={140} at={k('лекции', 3)} />
			<Txt x={1440} y={800} size={46} at={k('сих')} box={GRN}>
				И ДО СИХ ПОР
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 9. кошки
const X19: React.FC = () => {
	const k = useK(19);
	return (
		<>
			<Emo n="dna" x={400} y={390} s={290} at={2} />
			<Cross x={400} y={390} s={170} at={k('сломан')} />
			<Txt x={400} y={640} size={46} at={k('сломан', 3)} box={YEL}>
				{'ГЕН СЛАДКОГО\nСЛОМАН'}
			</Txt>
			<Emo n="cat" x={1050} y={380} s={240} at={k('домашнего')} />
			<Emo n="tiger-face" x={1460} y={380} s={240} at={k('тигра')} />
			<Txt x={1255} y={590} size={46} at={k('всех')}>
				У ВСЕХ КОШАЧЬИХ
			</Txt>
			<Emo n="meat-on-bone" x={1080} y={760} s={150} at={k('мясе')} />
			<Txt x={1400} y={770} size={48} at={k('сахара')} box={GRN}>
				САХАРА ≈ 0
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 10. мёд
const X21: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(21);
	const tB = k('Бактерии');
	const tD = k('выживают');
	return (
		<>
			<Emo n="honey-pot" x={470} y={520} s={380} at={2} bob={6} />
			{(
				[
					['droplet', 'МАЛО ВОДЫ', 'воды', 260],
					['candy', 'МНОГО САХАРА', 'сахара', 390],
					['lemon', 'КИСЛЫЙ', 'кислый', 520],
				] as const
			).map(([e, t, key, y]) => (
				<React.Fragment key={key}>
					<Emo n={e} x={1000} y={y} s={92} at={k(key)} />
					<Txt x={1070} y={y + 6} size={48} at={k(key, 2)} align="left">
						{t}
					</Txt>
				</React.Fragment>
			))}
			{f >= tB &&
				[
					[1320, 720],
					[1480, 640],
					[1620, 740],
				].map(([x, y], i) => {
					const g = f - tB;
					const die = c01((f - tD - i * 2) / 12);
					const mx = lerp(x, 760 + i * 30, c01(g / 50));
					const my = lerp(y, 600 + i * 30, c01(g / 50));
					return die < 1 ? <Emo key={i} n="microbe" x={mx} y={my} s={110 * (1 - 0.7 * die)} at={tB + i * 3} op={1 - die} filter={die > 0 ? 'grayscale(1)' : undefined} /> : null;
				})}
			<Emo n="adhesive-bandage" x={1560} y={680} s={170} at={k('раны')} rot={-15} />
			<Txt x={1560} y={815} size={42} at={k('раны', 3)} box={GRN}>
				ИМ ЛЕЧИЛИ РАНЫ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 11. деревья
const X24: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(24);
	const t0 = k('деревья');
	const tCity = k('города');
	return (
		<>
			<Emo n="person-standing" x={320} y={500} s={320} at={2} />
			<Txt x={320} y={760} size={46} at={k('трёхсот')} box={YEL}>
				{'300+ ДЕРЕВЬЕВ\nНА КАЖДОГО'}
			</Txt>
			{Array.from({length: 40}, (_, i) => {
				const c = i % 8;
				const r = Math.floor(i / 8);
				const right = c >= 4;
				const gone = right ? c01((f - tCity - (c - 4) * 3) / 10) : 0;
				if (gone >= 1) return null;
				return <Emo key={i} n={(i + r) % 3 ? 'deciduous-tree' : 'evergreen-tree'} x={760 + c * 140 + (r % 2) * 40} y={260 + r * 125} s={120} at={t0 + i * 0.7} op={1 - gone} />;
			})}
			<Emo n="cityscape" x={1490} y={420} s={260} at={tCity + 6} />
			<Emo n="tractor" x={1490} y={690} s={170} at={k('поля')} />
			<Txt x={1240} y={815} size={44} at={k('наполовину')} box={RED} ink="#fff">
				ДЕРЕВЬЕВ — ПОЧТИ ВДВОЕ МЕНЬШЕ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 12. свечение
const X25: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(25);
	const tM = k('Утром');
	const t4 = k('четыре');
	const p = c01((f - tM) / Math.max(1, t4 - tM));
	const h = lerp(10, 16, ease(p));
	const glow = 0.12 + 0.75 * p;
	const tc = k('клеток');
	return (
		<>
			<Svg>
				<defs>
					<radialGradient id="x25glow">
						<stop offset="0" stopColor="#fff7c2" stopOpacity={1} />
						<stop offset="1" stopColor="#fff7c2" stopOpacity={0} />
					</radialGradient>
				</defs>
				<Clock x={470} y={450} r={180} h={h} />
				<circle cx={1000} cy={470} r={280} fill="url(#x25glow)" opacity={glow} />
				{f >= tc && (
					<PopG x={1560} y={450} at={tc}>
						<circle r={150} fill="#7fd4c1" opacity={0.85} stroke="#cffff3" strokeWidth={6} />
						<circle r={52} fill="#2f8f78" />
					</PopG>
				)}
			</Svg>
			<Emo n="bust-in-silhouette" x={1000} y={470} s={300} at={2} />
			<Txt x={470} y={740} size={46} at={tM} out={t4}>
				УТРОМ — СЛАБЕЕ
			</Txt>
			<Txt x={470} y={740} size={46} at={t4} box={YEL}>
				16:00 — ЯРЧЕ ВСЕГО
			</Txt>
			{[
				[1420, 330],
				[1700, 320],
				[1730, 590],
				[1400, 600],
				[1560, 270],
			].map(([x, y], i) => (
				<Emo key={i} n="sparkles" x={x} y={y} s={80} at={tc + 4 + i * 4} />
			))}
			<Txt x={1560} y={700} size={42} at={tc + 4}>
				РЕАКЦИИ В КЛЕТКАХ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 13. выдры
const FUR = Array.from({length: 70}, (_, i) => [((i * 37) % 240) + 10, ((i * 71) % 230) + 15, ((i * 13) % 50) - 25]);
const X29: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(29);
	const tR = k('камень');
	const tC = k('колет');
	const ph = f >= tC ? ((f - tC) % 12) / 12 : 0;
	const hit = f >= tC && ph < 0.15;
	return (
		<>
			<Svg>
				<Otter x={900} y={600} s={1.5} f={f} />
				{f >= tR && <EmoG n="rock" x={882} y={528} s={96} />}
				{f >= tC && <EmoG n="oyster" x={882} y={470 - Math.sin(ph * Math.PI) * 60} s={84} rot={-20} />}
				{hit && <EmoG n="collision" x={882} y={500} s={90} />}
				<Sea y={640} f={f} />
				{f >= k('мех') && (
					<PopG x={1520} y={330} at={k('мех')}>
						<rect x={-130} y={-130} width={260} height={260} rx={30} fill="#6b4226" stroke="#fff" strokeWidth={8} />
						{FUR.map(([x, y, a], i) => (
							<line key={i} x1={x - 130} y1={y - 130} x2={x - 130 + a * 0.3} y2={y - 130 - 26} stroke={i % 2 ? '#8c5a35' : '#3d2414'} strokeWidth={4} strokeLinecap="round" />
						))}
					</PopG>
				)}
			</Svg>
			<Txt x={1520} y={540} size={38} at={k('ста')} box={YEL}>
				{'100 000+ ВОЛОСКОВ\nНА 1 СМ²'}
			</Txt>
			<Txt x={520} y={300} size={48} at={tR} box={GRN}>
				ЛЮБИМЫЙ КАМЕНЬ
			</Txt>
			<Arrow x1={600} y1={350} x2={840} y2={500} at={tR + 3} bend={-0.2} color="#fff" w={12} />
		</>
	);
};

// ------------------------------------------------------------------------------- 14. война
const X30: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(30);
	const tFire = k('ноль');
	const tShell = k('обстрел');
	const tRun = k('сбежал');
	const h = f < tFire ? 8 + 58 / 60 : 9 + 2 / 60;
	const runX = f < tRun ? 1480 : lerp(1480, 2150, c01((f - tRun) / 20));
	return (
		<>
			<Svg>
				<Ground y={700} c="#1f6fb2" edge="#8fd0ff" />
				<Clock x={960} y={300} r={110} h={h} />
			</Svg>
			<Emo n="castle" x={1480} y={560} s={330} at={2} />
			<Emo n="ship" x={420} y={650} s={240} at={2} bob={5} flip />
			<Emo n="ship" x={720} y={700} s={170} at={4} bob={5} flip />
			<Txt x={960} y={480} size={42} at={k('девяти')} out={tFire} box={YEL}>
				УЛЬТИМАТУМ: ДО 9:00
			</Txt>
			<Emo n="person-wearing-turban" x={runX} y={330} s={140} at={k('отказался')} flip={f >= tRun} />
			<Txt x={1640} y={230} size={44} at={k('отказался', 2)} out={tRun}>
				НЕТ!
			</Txt>
			<Txt x={960} y={480} size={48} at={tFire} box={RED} ink="#fff">
				9:02 — ОГОНЬ
			</Txt>
			{[0, 8, 16].map((d, i) => (
				<React.Fragment key={d}>
					<Arrow x1={480 + i * 100} y1={600} x2={1400 + i * 30} y2={500 + i * 40} at={tShell + d} bend={0.35} color="#ffd166" w={8} />
					<Emo n="collision" x={1420 + i * 50} y={520 + i * 50} s={180} at={tShell + d + 6} out={tShell + d + 18} />
				</React.Fragment>
			))}
			<Txt x={1480} y={200} size={46} at={tRun} box={GRN}>
				СБЕЖАЛ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 15. верблюды
const X33: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(33);
	const t0 = k('пить');
	const t1 = k('воды', 0, 0);
	const p = c01((f - t0) / Math.max(1, t1 - t0));
	const lvl = 420 * ease(p);
	return (
		<>
			<Svg>
				<Ground y={730} c="#e9b872" edge="#d39b52" />
				<rect x={1280} y={300} width={240} height={440} rx={22} fill="rgba(255,255,255,0.16)" stroke="#fff" strokeWidth={8} />
				{lvl > 0 && <rect x={1292} y={728 - lvl} width={216} height={lvl} rx={12} fill="#3a9bdc" />}
			</Svg>
			<Emo n="two-hump-camel" x={600} y={510} s={470} at={2} />
			<Emo n="droplet" x={600} y={260} s={100} at={k('вода')} />
			<Cross x={600} y={260} s={110} at={k('вода', 6)} />
			<Txt x={600} y={810} size={44} at={k('жир')} box={YEL}>
				В ГОРБУ — ЖИР
			</Txt>
			<Txt x={1400} y={820} size={54} at={t0} box={GRN}>
				{p >= 1 ? '100+ Л' : `${Math.round(100 * ease(p))} Л`}
			</Txt>
			<Emo n="stopwatch" x={1720} y={330} s={150} at={k('пятнадцать')} />
			<Txt x={1720} y={490} size={50} at={k('пятнадцать', 3)}>
				15 МИН
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 16. спички
const X35: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(35);
	const tR = k('разбогатели');
	return (
		<>
			<Emo n="health-worker" x={420} y={470} s={320} at={2} />
			<Txt x={420} y={720} size={48} at={k('Уокер')} box={YEL}>
				ДЖОН УОКЕР
			</Txt>
			<Emo n="page-facing-up" x={960} y={420} s={220} at={k('патент')} />
			<Txt x={960} y={590} size={46} at={k('патент', 2)}>
				ПАТЕНТ
			</Txt>
			<Cross x={960} y={420} s={200} at={k('патент', 8)} />
			<Svg>
				<PopG x={1480} y={300} at={k('аптеке')}>
					<rect x={-200} y={-64} width={400} height={128} rx={18} fill="#fff" stroke="#1f8a50" strokeWidth={8} />
					<rect x={-176} y={-22} width={64} height={44} fill="#1f8a50" />
					<rect x={-166} y={-32} width={44} height={64} fill="#1f8a50" />
					<text x={40} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#1f8a50">
						АПТЕКА
					</text>
				</PopG>
			</Svg>
			<Emo n="busts-in-silhouette" x={1500} y={640} s={250} at={tR} />
			{[0, 1, 2].map((i) => {
				const t = c01((f - tR - i * 4) / 14);
				if (f < tR + i * 4) return null;
				return <Emo key={i} n="money-bag" x={lerp(980, 1380 + i * 110, t)} y={lerp(520, 520 - i * 20, t) - Math.sin(t * Math.PI) * 140} s={100} noPop />;
			})}
			<Txt x={1500} y={815} size={42} at={tR + 6} box={GRN}>
				РАЗБОГАТЕЛИ ДРУГИЕ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 17. жираф
const X37: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(37);
	const tH = k('сердце');
	const beat = f >= tH ? 1 + 0.07 * Math.max(0, Math.sin(((f - tH) / 16) * Math.PI * 2)) : 1;
	return (
		<>
			<Emo n="giraffe" x={420} y={470} s={560} at={2} />
			<Arrow x1={560} y1={650} x2={500} y2={250} at={k('кровь')} bend={-0.15} color={RED} w={12} />
			{f >= tH && (
				<Svg>
					<g transform={`translate(1080,420) scale(${sp(f, tH) * beat})`}>
						<EmoG n="anatomical-heart" x={0} y={0} s={240} />
					</g>
				</Svg>
			)}
			<Txt x={1080} y={640} size={60} at={k('десяти')} box={RED} ink="#fff">
				≈ 10 КГ
			</Txt>
			<Emo n="sleeping-face" x={1590} y={380} s={200} at={k('спит')} />
			<Txt x={1590} y={580} size={44} at={k('полчаса')} box={YEL}>
				≈ 30 МИН В СУТКИ
			</Txt>
			{f >= k('урывками') && (
				<Svg>
					<Zzz x={1660} y={300} at={k('урывками')} f={f} />
				</Svg>
			)}
		</>
	);
};

// ------------------------------------------------------------------------------- 18. космос
const X39: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(39);
	const tw = k('воды');
	const b = f >= tw ? sp(f, tw, 120) : 0;
	return (
		<>
			<Emo n="astronaut" x={500} y={470} s={400} at={2} />
			{b > 0 && (
				<Svg>
					<circle cx={540} cy={420} r={46 * b} fill="#8fd3ff" opacity={0.55} stroke="#e8f8ff" strokeWidth={4} />
					<circle cx={526} cy={404} r={12 * b} fill="#fff" opacity={0.8} />
				</Svg>
			)}
			<Txt x={500} y={750} size={42} at={k('Хэдфилд')}>
				КРИС ХЭДФИЛД · МКС
			</Txt>
			<Emo n="person-standing" x={1230} y={540} s={290} at={k('выше')} />
			<Emo n="person-standing" x={1560} y={520} s={330} at={k('выше', 4)} />
			<Arrow x1={1700} y1={560} x2={1700} y2={330} at={k('пяти')} bend={0} color={GRN} w={12} />
			<Txt x={1560} y={250} size={64} at={k('пяти')} box={GRN}>
				+5 СМ
			</Txt>
			<Txt x={1400} y={790} size={40} at={k('позвоночник')}>
				{'ПОЗВОНОЧНИК\nРАСТЯГИВАЕТСЯ'}
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 19. бабочки
const X40: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(40);
	const tL = k('Садятся');
	const fly = c01((f - (tL - 14)) / 16);
	const bx = lerp(1760, 880, ease(fly));
	const by = lerp(160, 470, ease(fly)) - Math.sin(fly * Math.PI) * 60;
	const flap = fly < 1 ? 0.55 + 0.45 * Math.abs(Math.sin(f / 2)) : 1;
	const tE = k('проверяют');
	return (
		<>
			<Svg>
				<g transform="translate(900,620) rotate(-8)">
					<path d="M -480,0 Q -220,-250 300,-130 Q 480,-64 540,0 Q 480,64 300,130 Q -220,250 -480,0 Z" fill="#4caf50" stroke="#2e7d32" strokeWidth={8} />
					<path d="M -470,0 L 530,0" stroke="#2e7d32" strokeWidth={8} />
					{[-300, -150, 0, 150, 300].map((x) => (
						<g key={x}>
							<path d={`M ${x},0 Q ${x + 60},-60 ${x + 130},-110`} stroke="#2e7d32" strokeWidth={5} fill="none" />
							<path d={`M ${x},0 Q ${x + 60},60 ${x + 130},110`} stroke="#2e7d32" strokeWidth={5} fill="none" />
						</g>
					))}
					{f >= tE &&
						[-70, -30, 10, 50, 90].map((x, i) => <circle key={x} cx={x} cy={44 + (i % 2) * 14} r={13 * sp(f, tE + i * 2)} fill="#fff8dc" stroke="#d4c79a" strokeWidth={3} />)}
				</g>
				{f >= tL - 14 && (
					<g transform={`translate(${bx},${by}) scale(${flap},1)`}>
						<EmoG n="butterfly" x={0} y={0} s={190} />
					</g>
				)}
			</Svg>
			<Txt x={960} y={200} size={50} at={k('яйца')} box={YEL}>
				КУДА ОТЛОЖИТЬ ЯЙЦА?
			</Txt>
			<Emo n="sparkles" x={880} y={560} s={90} at={k('лапками')} />
			<Txt x={1460} y={380} size={44} at={k('лапками', 2)}>
				ПРОБУЕТ ЛАПКАМИ
			</Txt>
			<Emo n="bug" x={1480} y={700} s={170} at={k('гусеницам')} />
			<Emo n="red-heart" x={1590} y={600} s={80} at={k('гусеницам', 4)} bob={5} />
		</>
	);
};

// ------------------------------------------------------------------------------- 20. шахматы
const fmt = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ');
const X42: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(42);
	const t8 = k('восемьдесят');
	const roll = c01((f - t8) / 18);
	const big = roll >= 1 ? 84998978956 : 400 * Math.pow(84998978956 / 400, ease(roll));
	return (
		<>
			<Svg>
				<g transform="translate(300,270)">
					<rect x={-12} y={-12} width={484} height={484} rx={10} fill="#5a3a1c" />
					{Array.from({length: 64}, (_, i) => (
						<rect key={i} x={(i % 8) * 57.5} y={Math.floor(i / 8) * 57.5} width={57.5} height={57.5} fill={(i + Math.floor(i / 8)) % 2 ? '#7a4f2a' : '#f0d9b5'} />
					))}
				</g>
			</Svg>
			<Emo n="chess-pawn" x={420} y={600} s={90} at={2} />
			<Emo n="chess-pawn" x={590} y={370} s={90} at={4} />
			<Emo n="chart-increasing" x={1700} y={250} s={150} at={k('быстро')} />
			<Txt x={1300} y={300} size={40} at={k('одного')}>
				ПОСЛЕ 1 ХОДА
			</Txt>
			<Txt x={1300} y={430} size={120} at={k('четыреста')} box={YEL}>
				400
			</Txt>
			<Txt x={1300} y={600} size={40} at={k('четырёх')}>
				ПОСЛЕ 4 ХОДОВ
			</Txt>
			<Txt x={1300} y={720} size={78} at={t8} box={RED} ink="#fff">
				{fmt(big)}
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 21. сахар
const X44: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(44);
	const tP = k('горошины');
	const tS = k('стадион');
	const z = f < tS - 4 ? 0 : ease((f - tS + 4) / 18);
	return (
		<>
			<Svg>
				{z > 0 && (
					<g transform={`translate(760,550) scale(${lerp(3.2, 1, z)})`} opacity={c01(z * 3)}>
						<ellipse rx={560} ry={290} fill="#9aa3ad" />
						<ellipse rx={500} ry={250} fill="#6c757d" />
						<ellipse rx={440} ry={205} fill="#3fa34d" />
						{[-300, -150, 0, 150, 300].map((x) => (
							<rect key={x} x={x - 37} y={-190} width={74} height={380} fill="#48b357" opacity={0.6} />
						))}
						<ellipse rx={80} ry={40} fill="none" stroke="#fff" strokeWidth={5} />
						<line x1={0} y1={-205} x2={0} y2={205} stroke="#fff" strokeWidth={5} />
					</g>
				)}
				{f >= tP && <circle cx={760} cy={550} r={11 * sp(f, tP)} fill="#7ed957" stroke="#1b5e20" strokeWidth={4} />}
			</Svg>
			<Ring x={760} y={550} rx={46} at={tP + 2} />
			<Txt x={760} y={215} size={50} at={tP} out={tS} box={YEL}>
				ЯДРО = ГОРОШИНА
			</Txt>
			<Txt x={760} y={215} size={50} at={tS + 2} box={YEL}>
				АТОМ = СТАДИОН
			</Txt>
			<Txt x={1610} y={300} size={44} at={k('пустота')} box={RED} ink="#fff">
				{'ПОЧТИ ВСЁ —\nПУСТОТА'}
			</Txt>
			<Emo n="bust-in-silhouette" x={1500} y={560} s={180} at={k('ты')} />
			<Emo n="chair" x={1720} y={590} s={180} at={k('стул')} />
			<Txt x={1610} y={770} size={42} at={k('вокруг')}>
				И ВСЁ ВОКРУГ
			</Txt>
		</>
	);
};

// ------------------------------------------------------------------------------- 22. бумага
const STARS = Array.from({length: 60}, (_, i) => [(i * 397) % 1920, 150 + ((i * 211) % 760), 2 + (i % 3)]);
const X46: React.FC = () => {
	const f = useCurrentFrame();
	const k = useK(46);
	const tU = k('Вселенной');
	const hh = 660 * ease(c01(f / Math.max(1, tU)));
	return (
		<>
			<Svg>
				{STARS.map(([x, y, r], i) => (
					<circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />
				))}
				<rect x={340} y={830 - hh} width={120} height={hh} fill="#f8f9fa" stroke="#adb5bd" strokeWidth={4} />
				{Array.from({length: Math.floor(hh / 16)}, (_, i) => (
					<line key={i} x1={344} y1={826 - i * 16} x2={456} y2={826 - i * 16} stroke="#ced4da" strokeWidth={2} />
				))}
			</Svg>
			<Emo n="milky-way" x={1280} y={450} s={500} at={2} />
			<Txt x={400} y={200} size={50} at={k('сто')} box={YEL}>
				103 СГИБА
			</Txt>
			<Txt x={1280} y={780} size={52} at={tU} box={RED} ink="#fff">
				БОЛЬШЕ ВСЕЙ ВСЕЛЕННОЙ
			</Txt>
			<Emo n="abacus" x={1700} y={250} s={150} at={k('математика')} />
			<Txt x={1280} y={175} size={46} at={k('математика', 2)}>
				0,1 ММ × 2¹⁰³
			</Txt>
		</>
	);
};

// [the shot whose line holds the new paragraph, its picture, the fact's background colours and header]
export const EXTRAS: [number, React.FC, string, string, string][] = [
	[2, X03, '#f4a261', '#5c2a07', 'КЛЕОПАТРА БЛИЖЕ К НАМ'],
	[3, X04, '#f4a261', '#5c2a07', 'КЛЕОПАТРА БЛИЖЕ К НАМ'],
	[6, X06, '#12b8cc', '#03314a', 'АКУЛЫ СТАРШЕ ДЕРЕВЬЕВ'],
	[7, X07, '#8bd346', '#1d4a12', 'ВОМБАТ КАКАЕТ КУБИКАМИ'],
	[8, X08, '#8bd346', '#1d4a12', 'ВОМБАТ КАКАЕТ КУБИКАМИ'],
	[10, X10, '#3b2a8a', '#05030f', 'НА ВЕНЕРЕ ДЕНЬ ДЛИННЕЕ ГОДА'],
	[11, X11, '#ffc300', '#8a3200', 'БАНАН — ЯГОДА, А КЛУБНИКА — НЕТ'],
	[14, X14, '#16367a', '#030814', 'ПЛУТОН ЕЩЁ НЕ ПРОШЁЛ НИ ОДНОГО КРУГА'],
	[15, X15, '#e0457b', '#3d0420', 'У ОСЬМИНОГА ТРИ СЕРДЦА'],
	[18, X18, '#3a5bd9', '#0c1640', 'ОКСФОРД СТАРШЕ ИМПЕРИИ АЦТЕКОВ'],
	[19, X19, '#ff7eb6', '#5c0a33', 'КОШКИ НЕ ЧУВСТВУЮТ СЛАДКОГО'],
	[21, X21, '#ffb703', '#6b3200', 'МЁД НЕ ПОРТИТСЯ'],
	[24, X24, '#1f8a50', '#071a2e', 'ДЕРЕВЬЕВ БОЛЬШЕ, ЧЕМ ЗВЁЗД'],
	[25, X25, '#1d1d36', '#000000', 'ТЫ СВЕТИШЬСЯ В ТЕМНОТЕ'],
	[29, X29, '#41c7ff', '#053a66', 'ВЫДРЫ СПЯТ, ДЕРЖАСЬ ЗА ЛАПКИ'],
	[30, X30, '#d62839', '#2b0306', 'САМАЯ КОРОТКАЯ ВОЙНА — 40 МИНУТ'],
	[33, X33, '#f4a259', '#6b2d0c', 'АРАВИЯ ПОКУПАЕТ ВЕРБЛЮДОВ У АВСТРАЛИИ'],
	[35, X35, '#ff8a00', '#3a1200', 'ЗАЖИГАЛКА СТАРШЕ СПИЧЕК'],
	[37, X37, '#ffbe0b', '#7a4100', 'У ЖИРАФА И У ТЕБЯ — 7 ПОЗВОНКОВ В ШЕЕ'],
	[39, X39, '#4a35a6', '#05031a', 'В КОСМОСЕ НЕЛЬЗЯ ПОПЛАКАТЬ'],
	[40, X40, '#8a3ffc', '#1f0750', 'БАБОЧКИ ЧУВСТВУЮТ ВКУС НОГАМИ'],
	[42, X42, '#3d405b', '#0b0c14', 'ПАРТИЙ В ШАХМАТЫ БОЛЬШЕ, ЧЕМ АТОМОВ'],
	[44, X44, '#0fcf9f', '#023e33', 'ВСЁ ЧЕЛОВЕЧЕСТВО — В КУСОЧКЕ САХАРА'],
	[46, X46, '#1d3557', '#020713', 'СЛОЖИ ЛИСТ 42 РАЗА — И ДОСТАНЕШЬ ДО ЛУНЫ'],
];
export {XFrame};
