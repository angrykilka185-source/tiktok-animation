// «Факты» — the pictures. One component per fact (one or two paragraphs = shots); every beat is timed on a word of
// the voice: k(shot, 'слово') is the frame of that word from the start of the fact.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Arrow, Bar, Bg, Cam, Cross, Emo, GRN, Head, RED, Ring, SlideIn, Stamp, Txt, YEL, c01, ease, sp} from './kit';
import {shotStart} from './timeline';
import {w, wNth} from './voice';

const mk = (first: number) => (n: number, key: string | number, add = 0) => shotStart(n) - shotStart(first) + w(n, key, add);
const beatOf = (first: number) => shotStart(first + 1) - shotStart(first);

// ------------------------------------------------------------------ drawings
const Pop: React.FC<{x: number; y: number; s: number; at: number; children: React.ReactNode; vb: string; h?: number; op?: number}> = ({x, y, s, at, children, vb, h = 1, op = 1}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const k = sp(f, at);
	return (
		<svg viewBox={vb} width={s} height={s * h} style={{position: 'absolute', left: x - s / 2, top: y - (s * h) / 2, transform: `scale(${k})`, overflow: 'visible', opacity: op}}>
			{children}
		</svg>
	);
};

const Pyramid: React.FC<{x: number; y: number; s: number; at: number}> = (p) => (
	<Pop {...p} vb="0 0 100 62" h={0.62}>
		<path d="M50 2 L98 60 L2 60 Z" fill="#f0c063" />
		<path d="M50 2 L98 60 L60 60 Z" fill="#c98f3c" />
		{[14, 26, 38, 50].map((y) => (
			<line key={y} x1={50 - (y - 2) * 0.83} y1={y} x2={50 + (y - 2) * 0.83} y2={y} stroke="#8a5a20" strokeWidth={0.8} opacity={0.45} />
		))}
	</Pop>
);

const Aztec: React.FC<{x: number; y: number; s: number; at: number; op?: number}> = (p) => (
	<Pop {...p} vb="0 0 100 74" h={0.74}>
		{[0, 1, 2, 3, 4].map((i) => (
			<rect key={i} x={2 + i * 8} y={62 - i * 11} width={96 - i * 16} height={12} fill={i % 2 ? '#b98a52' : '#a87842'} />
		))}
		<rect x={42} y={18} width={16} height={56} fill="#7d5530" />
		{[22, 28, 34, 40, 46, 52, 58, 64, 70].map((y) => (
			<line key={y} x1={42} y1={y} x2={58} y2={y} stroke="#5a3a1c" strokeWidth={0.8} />
		))}
		<rect x={36} y={4} width={28} height={14} fill="#d9d2c0" />
		<path d="M34 6 L50 -4 L66 6 Z" fill="#c0392b" />
	</Pop>
);

const Wombat: React.FC<{x: number; y: number; s: number; at: number}> = (p) => (
	<Pop {...p} vb="0 0 140 100" h={100 / 140}>
		<ellipse cx={80} cy={64} rx={54} ry={32} fill="#8b6b4a" />
		<rect x={44} y={80} width={16} height={18} rx={6} fill="#6e523a" />
		<rect x={104} y={80} width={16} height={18} rx={6} fill="#6e523a" />
		<circle cx={36} cy={54} r={28} fill="#9c7b58" />
		<ellipse cx={22} cy={30} rx={8} ry={10} fill="#7a5c40" />
		<ellipse cx={44} cy={27} rx={8} ry={10} fill="#7a5c40" />
		<ellipse cx={17} cy={60} rx={13} ry={10} fill="#2b1e14" />
		<circle cx={30} cy={46} r={3.6} fill="#111" />
		<circle cx={46} cy={46} r={3.6} fill="#111" />
		<circle cx={31} cy={45} r={1.2} fill="#fff" />
		<circle cx={47} cy={45} r={1.2} fill="#fff" />
	</Pop>
);

const Cube: React.FC<{x: number; y: number; s: number; at: number; c?: [string, string, string]}> = ({c = ['#8a5a2b', '#6b4420', '#a0703c'], ...p}) => (
	<Pop {...p} vb="0 0 40 40">
		<path d="M20 4 L36 12 L20 20 L4 12 Z" fill={c[2]} />
		<path d="M4 12 L20 20 L20 38 L4 30 Z" fill={c[0]} />
		<path d="M36 12 L20 20 L20 38 L36 30 Z" fill={c[1]} />
	</Pop>
);

const Venus: React.FC<{x: number; y: number; r: number; at: number; spin?: number}> = ({x, y, r, at, spin = 1}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const k = sp(f, at);
	const o = ((f * 0.6 * spin) % 60) - 30;
	return (
		<svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - r, top: y - r, transform: `scale(${k})`}}>
			<defs>
				<radialGradient id="vn" cx="35%" cy="35%" r="70%">
					<stop offset="0%" stopColor="#ffe0a0" />
					<stop offset="60%" stopColor="#e8a24a" />
					<stop offset="100%" stopColor="#9a5a1c" />
				</radialGradient>
				<clipPath id="vc">
					<circle r={48} />
				</clipPath>
			</defs>
			<circle r={48} fill="url(#vn)" />
			<g clipPath="url(#vc)" opacity={0.35}>
				{[-30, -12, 6, 24].map((yy, i) => (
					<path key={i} d={`M ${-80 + o} ${yy} q 20 -8 40 0 t 40 0 t 40 0 t 40 0`} stroke="#fff3d6" strokeWidth={5} fill="none" />
				))}
			</g>
		</svg>
	);
};

const Lamp: React.FC<{x: number; y: number; s: number; at: number; flame?: number}> = ({flame, ...p}) => (
	<>
		<Pop {...p} vb="0 0 60 90" h={1.5}>
			<rect x={8} y={24} width={44} height={60} rx={8} fill="rgba(170,220,255,0.55)" stroke="#e8f6ff" strokeWidth={2} />
			<rect x={16} y={34} width={28} height={36} rx={5} fill="rgba(120,180,230,0.6)" />
			<rect x={4} y={82} width={52} height={6} rx={2} fill="#7a4a1c" />
			<rect x={10} y={16} width={40} height={10} rx={3} fill="#c9a24a" />
			<path d="M40 16 L40 8 L50 4" stroke="#c9a24a" strokeWidth={4} fill="none" strokeLinecap="round" />
		</Pop>
		{flame !== undefined && <Emo n="fire" x={p.x + p.s * 0.36} y={p.y - p.s * 0.82} s={p.s * 0.3} at={flame} />}
	</>
);

const Match: React.FC<{x: number; y: number; s: number; at: number; flame?: number}> = ({flame, ...p}) => (
	<>
		<Pop {...p} vb="0 0 20 100" h={1}>
			<rect x={7} y={14} width={6} height={84} rx={2} fill="#f2d8a7" />
			<ellipse cx={10} cy={12} rx={6} ry={9} fill="#d62828" />
		</Pop>
		{flame !== undefined && <Emo n="fire" x={p.x} y={p.y - p.s * 0.5} s={p.s * 0.42} at={flame} />}
	</>
);

const Sugar: React.FC<{x: number; y: number; s: number; at: number}> = (p) => <Cube {...p} c={['#e9ecef', '#cfd4da', '#ffffff']} />;

const Board: React.FC<{x: number; y: number; s: number; at: number}> = (p) => (
	<Pop {...p} vb="0 0 80 80">
		<rect x={-3} y={-3} width={86} height={86} rx={4} fill="#5a3a1c" />
		{Array.from({length: 64}, (_, i) => (
			<rect key={i} x={(i % 8) * 10} y={Math.floor(i / 8) * 10} width={10} height={10} fill={(i + Math.floor(i / 8)) % 2 ? '#7a4f2a' : '#f0d9b5'} />
		))}
	</Pop>
);

// a white flash (a photo)
const Flash: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const o = f >= at ? Math.exp(-(f - at) / 3) : 0;
	return o > 0.01 ? <AbsoluteFill style={{background: '#fff', opacity: o * 0.85}} /> : null;
};

// the picture of the second paragraph replaces the first one with a quick zoom
const PartB: React.FC<{children: React.ReactNode; at: number}> = ({children, at}) => {
	const f = useCurrentFrame();
	const t = ease((f - at) / 7);
	return <AbsoluteFill style={{transform: `scale(${1.12 - 0.12 * t})`, opacity: c01((f - at) / 3)}}>{children}</AbsoluteFill>;
};

const Fact: React.FC<{a: string; b: string; head?: string; beat?: number; children: React.ReactNode}> = ({a, b, head, beat, children}) => (
	<SlideIn>
		<Bg a={a} b={b} />
		<Cam beat={beat}>{children}</Cam>
		{head && <Head text={head} />}
	</SlideIn>
);

// ------------------------------------------------------------------ the facts
const S01: React.FC = () => {
	const k = mk(1);
	return (
		<Fact a="#7b4dff" b="#1b0b4a">
			<Emo n="crown" x={960} y={330} s={230} at={2} bob={6} />
			<Txt x={960} y={520} size={86} at={6}>
				КЛЕОПАТРА
			</Txt>
			<Emo n="selfie" x={1520} y={420} s={260} at={k(1, 'нам')} />
			<Txt x={1520} y={610} size={64} at={k(1, 'нам', 3)}>
				МЫ
			</Txt>
			<Arrow x1={1130} y1={360} x2={1360} y2={400} at={k(1, 'нам')} bend={-0.25} color={GRN} />
			<Pyramid x={400} y={460} s={340} at={k(1, 'пирамиды')} />
			<Txt x={400} y={640} size={60} at={k(1, 'пирамиды', 3)}>
				ПИРАМИДЫ
			</Txt>
			<Arrow x1={790} y1={360} x2={600} y2={400} at={k(1, 'пирамиды', 4)} bend={0.25} />
			<Emo n="face-with-raised-eyebrow" x={1700} y={190} s={170} at={k(1, 'бред')} />
			<Stamp x={960} y={790} at={k(1, 'правда')} text="ПРАВДА" />
		</Fact>
	);
};

const S02: React.FC = () => {
	const k = mk(2);
	return (
		<Fact a="#ff6a3d" b="#5a0c0c">
			<Txt x={960} y={300} size={104} at={2}>
				{'ФАКТЫ, КОТОРЫЕ\nЗВУЧАТ КАК ЛОЖЬ'}
			</Txt>
			<Emo n="exploding-head" x={260} y={300} s={210} at={k(2, 'чушь')} />
			<Stamp x={960} y={590} at={k(2, 'правда')} text="НО ЭТО ПРАВДА" color={YEL} size={90} />
			<Emo n="mobile-phone" x={560} y={780} s={180} at={k(2, 'интернет')} rot={-10} />
			<Emo n="magnifying-glass-tilted-left" x={700} y={740} s={170} at={k(2, 'проверить')} />
			<Emo n="check-mark-button" x={1360} y={770} s={180} at={k(2, 'сходится')} />
		</Fact>
	);
};

const F01: React.FC = () => {
	const k = mk(3);
	const B = beatOf(3);
	const f = useCurrentFrame();
	return (
		<Fact a="#f4a261" b="#5c2a07" head="КЛЕОПАТРА БЛИЖЕ К НАМ" beat={B}>
			{f < B ? (
				<>
					<div style={{position: 'absolute', left: 200, top: 518, width: 1540, height: 6, background: 'rgba(255,255,255,0.55)', borderRadius: 3}} />
					<Pyramid x={260} y={420} s={250} at={k(3, 'пирамиду')} />
					<Txt x={260} y={620} size={42} at={k(3, 'пирамиду', 4)}>
						{'≈2560 г.\nдо н. э.'}
					</Txt>
					<Bar x1={260} x2={1075} y={520} at={k(3, 'тысячи')} label="≈2500 ЛЕТ" />
					<Emo n="crown" x={1075} y={410} s={160} at={k(3, 'Клеопатры')} />
					<Txt x={1075} y={620} size={42} at={k(3, 'Клеопатры', 4)}>
						{'≈30 г.\nдо н. э.'}
					</Txt>
					<Bar x1={1075} x2={1720} y={520} at={k(3, 'двух')} label="≈2000 ЛЕТ" color="#5ad1ff" />
					<Emo n="full-moon" x={1720} y={400} s={160} at={k(3, 'Луну')} />
					<Emo n="rocket" x={1630} y={450} s={100} at={k(3, 'Луну', 4)} rot={10} />
					<Txt x={1720} y={620} size={42} at={k(3, 'Луну', 4)}>
						1969
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Pyramid x={720} y={520} s={640} at={B} />
					<Txt x={720} y={230} size={70} at={k(4, 'древностью')} box={YEL}>
						ДРЕВНОСТЬ
					</Txt>
					<Emo n="crown" x={1320} y={430} s={200} at={k(4, 'туристка')} bob={5} />
					<Txt x={1320} y={600} size={60} at={k(4, 'туристка', 3)} box="#fff">
						ТУРИСТКА
					</Txt>
					<Emo n="selfie" x={1560} y={420} s={210} at={k(4, 'сфоткаться')} />
					<Flash at={k(4, 'сфоткаться', 4)} />
				</PartB>
			)}
		</Fact>
	);
};

const F02: React.FC = () => {
	const k = mk(5);
	const B = beatOf(5);
	const f = useCurrentFrame();
	return (
		<Fact a="#12b8cc" b="#03314a" head="АКУЛЫ СТАРШЕ ДЕРЕВЬЕВ" beat={B}>
			{f < B ? (
				<>
					<Emo n="shark" x={560} y={460} s={400} at={k(5, 'Акулы')} bob={8} />
					<Txt x={960} y={470} size={64} at={k(5, 'старше')} box={YEL}>
						СТАРШЕ
					</Txt>
					<Emo n="deciduous-tree" x={1370} y={460} s={360} at={k(5, 'деревьев')} />
					<Txt x={560} y={740} size={58} at={k(5, 'четырёхсот')}>
						400+ МЛН ЛЕТ
					</Txt>
					<Txt x={1370} y={740} size={58} at={k(5, 'позже')}>
						≈385 МЛН ЛЕТ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="shark" x={960} y={500} s={380} at={B} bob={10} />
					<Emo n="deciduous-tree" x={330} y={300} s={170} at={k(6, 'лесов')} />
					<Cross x={330} y={300} s={150} at={k(6, 'лесов', 5)} />
					<Emo n="t-rex" x={400} y={660} s={230} at={k(6, 'динозавров')} />
					<Cross x={400} y={660} s={190} at={k(6, 'динозавров', 6)} />
					<Emo n="snowflake" x={1540} y={320} s={170} at={k(6, 'ледниковые')} />
					<Cross x={1540} y={320} s={150} at={k(6, 'ледниковые', 6)} />
					<Emo n="smiling-face-with-sunglasses" x={1500} y={650} s={190} at={k(6, 'отлично')} />
					<Txt x={960} y={790} size={60} at={k(6, 'чувствуют')} box={GRN}>
						ВСЁ ЕЩЁ ТУТ
					</Txt>
				</PartB>
			)}
		</Fact>
	);
};

const F03: React.FC = () => {
	const k = mk(7);
	const B = beatOf(7);
	const f = useCurrentFrame();
	const c1 = k(7, 'кубиками');
	const c2 = k(7, 'Ровными');
	const c3 = k(7, 'сотни');
	return (
		<Fact a="#8bd346" b="#1d4a12" head="ВОМБАТ КАКАЕТ КУБИКАМИ" beat={B}>
			{f < B ? (
				<>
					<Wombat x={700} y={520} s={600} at={k(7, 'вомбат')} />
					<Cube x={1150} y={680} s={110} at={c1} />
					<Cube x={1270} y={690} s={110} at={c2} />
					<Cube x={1210} y={600} s={110} at={c2 + 6} />
					{[0, 1, 2, 3, 4, 5].map((i) => (
						<Cube key={i} x={1380 + (i % 3) * 100} y={700 - Math.floor(i / 3) * 80} s={100} at={c3 + i * 3} />
					))}
					<Txt x={1430} y={340} size={62} at={c3} box={YEL}>
						ДО 100 ЗА НОЧЬ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="scientist" x={480} y={500} s={320} at={B} />
					<Cube x={900} y={560} s={230} at={B + 4} />
					<Emo n="magnifying-glass-tilted-left" x={780} y={470} s={190} at={k(8, 'углы')} />
					<Ring x={900} y={500} rx={150} ry={130} at={k(8, 'углы', 3)} />
					<Emo n="trophy" x={1420} y={430} s={290} at={k(8, 'Шнобелевскую')} />
					<Txt x={1420} y={690} size={52} at={k(8, 'Шнобелевскую', 4)} box={YEL}>
						{'ШНОБЕЛЕВСКАЯ\nПРЕМИЯ'}
					</Txt>
					<Emo n="face-with-tears-of-joy" x={1700} y={230} s={150} at={k(8, 'смешат')} out={k(8, 'задуматься')} />
					<Emo n="thinking-face" x={1700} y={230} s={150} at={k(8, 'задуматься')} />
				</PartB>
			)}
		</Fact>
	);
};

const F04: React.FC = () => {
	const k = mk(9);
	const B = beatOf(9);
	const f = useCurrentFrame();
	const orb = (f / 30) * 1.2;
	return (
		<Fact a="#3b2a8a" b="#05030f" head="НА ВЕНЕРЕ ДЕНЬ ДЛИННЕЕ ГОДА" beat={B}>
			{f < B ? (
				<>
					<Venus x={600} y={500} r={190} at={k(9, 'Венера')} />
					<Arrow x1={440} y1={300} x2={780} y2={300} at={k(9, 'оборот')} bend={-0.35} color={YEL} />
					<Txt x={600} y={790} size={58} at={k(9, 'двести')} box={YEL}>
						1 ОБОРОТ = 243 ДНЯ
					</Txt>
					<Emo n="sun" x={1400} y={480} s={230} at={k(9, 'Солнца')} />
					{f >= k(9, 'Солнца') && (
						<>
							<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
								<ellipse cx={1400} cy={480} rx={260} ry={150} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={5} strokeDasharray="16 14" />
							</svg>
							<div style={{position: 'absolute', left: 1400 + Math.cos(orb) * 260 - 22, top: 480 + Math.sin(orb) * 150 - 22, width: 44, height: 44, borderRadius: 22, background: '#e8a24a', boxShadow: '0 0 0 4px #fff3'}} />
						</>
					)}
					<Txt x={1400} y={790} size={58} at={k(9, 'двадцать')} box="#fff">
						1 ГОД = 225 ДНЕЙ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Txt x={960} y={290} size={130} at={B + 2}>
						243 &gt; 225
					</Txt>
					<Venus x={960} y={600} r={150} at={B} spin={-1.5} />
					<Arrow x1={1110} y1={470} x2={810} y2={470} at={k(10, 'обратную')} bend={0.35} color={YEL} />
					<Txt x={960} y={790} size={54} at={k(10, 'обратную', 3)}>
						КРУТИТСЯ НАОБОРОТ
					</Txt>
					<Emo n="sunrise" x={340} y={600} s={250} at={k(10, 'западе')} />
					<Txt x={340} y={800} size={56} at={k(10, 'западе', 3)} box={YEL}>
						ЗАПАД
					</Txt>
					<Ring x={340} y={600} rx={170} at={k(10, 'западе', 5)} />
				</PartB>
			)}
		</Fact>
	);
};

const F05: React.FC = () => {
	const k = mk(11);
	const B = beatOf(11);
	const f = useCurrentFrame();
	const gone = k(12, 'неси');
	return (
		<Fact a="#ffc300" b="#8a3200" head="БАНАН — ЯГОДА, А КЛУБНИКА — НЕТ" beat={B}>
			{f < B ? (
				<>
					<Emo n="banana" x={580} y={460} s={360} at={k(11, 'Банан')} rot={-8} />
					<Emo n="check-mark-button" x={580} y={750} s={120} at={k(11, 'ягода')} />
					<Emo n="strawberry" x={1340} y={470} s={360} at={k(11, 'клубника')} />
					<Emo n="cross-mark" x={1340} y={750} s={120} at={k(11, 'нет')} />
					<Ring x={1340} y={480} rx={175} at={k(11, 'семечки')} />
					<Txt x={1600} y={220} size={50} at={k(11, 'настоящие')} box="#fff">
						НАСТОЯЩИЕ ПЛОДЫ
					</Txt>
					<Arrow x1={1640} y1={270} x2={1440} y2={400} at={k(11, 'семечки', 2)} bend={-0.2} />
				</>
			) : (
				<PartB at={B}>
					<Emo n="watermelon" x={470} y={460} s={260} at={k(12, 'арбуз')} out={gone} />
					<Emo n="tomato" x={960} y={460} s={240} at={k(12, 'помидор')} out={gone} />
					<Emo n="eggplant" x={1450} y={460} s={260} at={k(12, 'баклажан')} rot={-15} out={gone} />
					<Txt x={960} y={760} size={64} at={k(12, 'ягоды')} box={GRN} out={gone}>
						ТОЖЕ ЯГОДЫ
					</Txt>
					<Emo n="banana" x={760} y={500} s={360} at={gone} rot={-8} />
					<Txt x={760} y={760} size={56} at={gone + 4} box={YEL}>
						ВОТ ТВОИ ЯГОДЫ
					</Txt>
					<Emo n="face-with-raised-eyebrow" x={1320} y={470} s={300} at={k(12, 'лицо')} />
				</PartB>
			)}
		</Fact>
	);
};

const F06: React.FC = () => {
	const k = mk(13);
	const B = beatOf(13);
	const f = useCurrentFrame();
	const cx = 960, cy = 520, rx = 620, ry = 270;
	const a0 = Math.PI * 0.85;
	const prog = 96 / 248;
	const run = c01((f - k(14, 'ни')) / 40);
	const a1 = a0 + Math.PI * 2 * prog * (f >= B ? 1 : c01(f / 200) * 0.2);
	const pt = (a: number) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
	const [px, py] = pt(a1);
	const [sx, sy] = pt(a0);
	const arc = Array.from({length: 41}, (_, i) => pt(a0 + ((a1 - a0) * i) / 40).map((v) => v.toFixed(1)).join(' ')).join(' L ');
	return (
		<Fact a="#16367a" b="#030814" head="ПЛУТОН ЕЩЁ НЕ ПРОШЁЛ НИ ОДНОГО КРУГА" beat={B}>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={5} strokeDasharray="18 16" />
				{f >= B && <path d={`M ${arc}`} fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" opacity={run} />}
			</svg>
			<Emo n="sun" x={cx} y={cy} s={190} at={2} />
			<div style={{position: 'absolute', left: px - 26, top: py - 26, width: 52, height: 52, borderRadius: 26, background: 'radial-gradient(circle at 35% 35%, #f1e3d3, #9c8572)', boxShadow: '0 0 0 5px rgba(255,255,255,0.25)'}} />
			<Txt x={sx} y={sy - 80} size={46} at={k(13, 'тридцатом')} box="#fff">
				ОТКРЫТ В 1930
			</Txt>
			<Emo n="telescope" x={sx - 70} y={sy + 120} s={150} at={k(13, 'открыли')} />
			<Txt x={1560} y={215} size={56} at={k(13, 'двести')} box={YEL}>
				1 КРУГ = 248 ЛЕТ
			</Txt>
			{f >= B && (
				<>
					<Txt x={px + 40} y={py + 90} size={44} at={k(14, 'ни')}>
						ПРОЙДЕНО ≈40%
					</Txt>
					<Txt x={sx + 40} y={sy + 70} size={46} at={k(14, 'семьдесят')} box={GRN}>
						ФИНИШ: 2178
					</Txt>
					<Stamp x={1450} y={300} at={k(14, 'выгнать')} text="НЕ ПЛАНЕТА" color={RED} size={80} />
				</>
			)}
		</Fact>
	);
};

const F07: React.FC = () => {
	const k = mk(15);
	const B = beatOf(15);
	const f = useCurrentFrame();
	const stop = k(16, 'останавливается');
	const beat = f < stop ? 1 + 0.08 * Math.max(0, Math.sin(f / 4)) : 1;
	return (
		<Fact a="#e0457b" b="#3d0420" head="У ОСЬМИНОГА ТРИ СЕРДЦА" beat={B}>
			{f < B ? (
				<>
					<Emo n="octopus" x={640} y={520} s={500} at={2} bob={10} />
					{[0, 1, 2].map((i) => (
						<Emo key={i} n="blue-heart" x={1220 + i * 210} y={380} s={150} at={k(15, 'три', i * 5)} />
					))}
					<Txt x={1325} y={520} size={44} at={k(15, 'Два')}>
						ЖАБРЫ
					</Txt>
					<Txt x={1640} y={520} size={44} at={k(15, 'третье')}>
						ТЕЛО
					</Txt>
					<Emo n="droplet" x={1430} y={690} s={150} at={k(15, 'голубая')} filter="hue-rotate(0deg) saturate(1.4)" />
					<Txt x={1430} y={800} size={54} at={k(15, 'голубая', 3)} box="#5ad1ff">
						КРОВЬ ГОЛУБАЯ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="octopus" x={560 + c01((f - B) / 90) * 160} y={480 - Math.sin((f - B) / 9) * 20} s={420} at={B} rot={-25} />
					<div style={{position: 'absolute', left: 1400 - 120, top: 430 - 120, width: 240, height: 240, transform: `scale(${beat})`, filter: f >= stop ? 'grayscale(1) brightness(0.8)' : undefined}}>
						<Emo n="blue-heart" x={120} y={120} s={220} at={B} />
					</div>
					<Txt x={1400} y={640} size={60} at={stop} box={RED} ink="#fff">
						СТОП
					</Txt>
					<Txt x={960} y={790} size={60} at={k(16, 'ползать')} box={GRN}>
						ПРОЩЕ ПОЛЗАТЬ
					</Txt>
				</PartB>
			)}
		</Fact>
	);
};

const F08: React.FC = () => {
	const k = mk(17);
	const B = beatOf(17);
	const f = useCurrentFrame();
	const built = k(17, 'основали');
	return (
		<Fact a="#3a5bd9" b="#0c1640" head="ОКСФОРД СТАРШЕ ИМПЕРИИ АЦТЕКОВ" beat={B}>
			{f < B ? (
				<>
					<Emo n="classical-building" x={520} y={460} s={340} at={k(17, 'Оксфордском')} />
					<Emo n="graduation-cap" x={650} y={300} s={140} at={k(17, 'лекции')} rot={12} />
					<Txt x={520} y={720} size={72} at={k(17, 'одиннадцатого')} box={YEL}>
						1096
					</Txt>
					<Aztec x={1400} y={490} s={430} at={k(17, 'ацтеков')} op={f < built ? 0.3 : 1} />
					{f < built && (
						<Txt x={1400} y={500} size={170} at={k(17, 'ацтеков', 3)}>
							?
						</Txt>
					)}
					<Txt x={1400} y={720} size={72} at={k(17, 'двадцать')} box="#fff">
						1325
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="sleeping-face" x={600} y={460} s={300} at={k(18, 'студент')} />
					<Emo n="books" x={780} y={620} s={170} at={k(18, 'студент', 4)} />
					<Txt x={600} y={760} size={64} at={k(18, 'прогуливает')} box={YEL}>
						ПРОГУЛ
					</Txt>
					<Emo n="desert" x={1360} y={480} s={320} at={k(18, 'конце')} />
					<Txt x={1360} y={730} size={52} at={k(18, 'империя')}>
						{'ИМПЕРИИ\nЕЩЁ НЕТ'}
					</Txt>
				</PartB>
			)}
		</Fact>
	);
};

const F09: React.FC = () => {
	const k = mk(19);
	const B = beatOf(19);
	const f = useCurrentFrame();
	const push = k(20, 'было');
	const fall = Math.max(0, f - push);
	return (
		<Fact a="#ff7eb6" b="#5c0a33" head="КОШКИ НЕ ЧУВСТВУЮТ СЛАДКОГО" beat={B}>
			{f < B ? (
				<>
					<Emo n="cat" x={620} y={500} s={430} at={2} />
					<Emo n="candy" x={1330} y={460} s={290} at={k(19, 'сладкого')} rot={-15} />
					<Cross x={1330} y={460} s={260} at={k(19, 'Совсем')} />
					<Txt x={1330} y={750} size={58} at={k(19, 'рецептора')} box={YEL}>
						НЕТ РЕЦЕПТОРА
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<div style={{position: 'absolute', left: 900, top: 700, width: 760, height: 26, borderRadius: 8, background: '#6b3a1c', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}} />
					<Emo n="birthday-cake" x={1300 + fall * 6} y={580 + fall * fall * 0.9} s={300} at={k(20, 'торту')} rot={fall * 5} />
					<Emo n="cat-with-wry-smile" x={560 + c01((f - k(20, 'лезет')) / 30) * 220} y={560} s={340} at={k(20, 'кот')} />
					<Txt x={960} y={260} size={58} at={push} box="#fff">
						ТОРТА БОЛЬШЕ НЕТ
					</Txt>
				</PartB>
			)}
		</Fact>
	);
};

const F10: React.FC = () => {
	const k = mk(21);
	const B = beatOf(21);
	const f = useCurrentFrame();
	return (
		<Fact a="#ffb703" b="#6b3200" head="МЁД НЕ ПОРТИТСЯ" beat={B}>
			{f < B ? (
				<>
					<Pyramid x={420} y={560} s={430} at={k(21, 'гробницах')} />
					<Emo n="amphora" x={600} y={650} s={150} at={k(21, 'гробницах', 4)} />
					<Emo n="honey-pot" x={1000} y={470} s={360} at={2} bob={6} />
					<Txt x={1000} y={760} size={66} at={k(21, 'трёх')} box={YEL}>
						≈3000 ЛЕТ
					</Txt>
					<Stamp x={1480} y={420} at={k(21, 'есть')} text="МОЖНО ЕСТЬ" size={74} rot={-10} />
				</>
			) : (
				<PartB at={B}>
					<Emo n="honey-pot" x={720} y={480} s={360} at={B} />
					<Emo n="sparkles" x={880} y={330} s={150} at={k(22, 'засахарился')} />
					<Txt x={960} y={790} size={58} at={k(22, 'испортился')}>
						ЗАСАХАРИЛСЯ ≠ ИСПОРТИЛСЯ
					</Txt>
					<Emo n="hourglass-not-done" x={1380} y={450} s={280} at={k(22, 'пару')} />
					<Txt x={1380} y={650} size={60} at={k(22, 'пару', 4)} box={GRN}>
						+2000 ЛЕТ
					</Txt>
				</PartB>
			)}
		</Fact>
	);
};

const F11: React.FC = () => {
	const k = mk(23);
	const B = beatOf(23);
	const f = useCurrentFrame();
	const t0 = k(23, 'деревьев');
	return (
		<Fact a="#1f8a50" b="#071a2e" head="ДЕРЕВЬЕВ БОЛЬШЕ, ЧЕМ ЗВЁЗД" beat={B}>
			{f < B ? (
				<>
					{Array.from({length: 12}, (_, i) => (
						<Emo key={i} n={i % 2 ? 'evergreen-tree' : 'deciduous-tree'} x={320 + (i % 4) * 130} y={330 + Math.floor(i / 4) * 130} s={130} at={t0 + i * 2} />
					))}
					<Txt x={515} y={760} size={58} at={k(23, 'триллионов')} box={YEL}>
						3 000 000 000 000
					</Txt>
					<Txt x={960} y={470} size={150} at={k(23, 'больше')}>
						&gt;
					</Txt>
					<Emo n="milky-way" x={1400} y={460} s={360} at={k(23, 'звёзд')} />
					<Txt x={1400} y={760} size={58} at={k(23, 'миллиардов')} box="#fff">
						100–400 МЛРД
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="glowing-star" x={480} y={470} s={260} at={B} />
					<Txt x={780} y={480} size={150} at={k(24, 'семь')}>
						=
					</Txt>
					{Array.from({length: 7}, (_, i) => (
						<Emo key={i} n="deciduous-tree" x={1060 + (i % 4) * 170 + (i >= 4 ? 85 : 0)} y={380 + Math.floor(i / 4) * 190} s={170} at={k(24, 'семь', i * 3)} />
					))}
					<Txt x={960} y={790} size={60} at={k(24, 'деревьев')} box={YEL}>
						1 ЗВЕЗДА = 7 ДЕРЕВЬЕВ
					</Txt>
					<Emo n="smiling-face-with-sunglasses" x={1720} y={220} s={150} at={k(24, 'Неплохо')} />
				</PartB>
			)}
		</Fact>
	);
};

const F12: React.FC = () => {
	const k = mk(25);
	const B = beatOf(25);
	const f = useCurrentFrame();
	const g = 0.25 + 0.5 * c01((f - k(25, 'светились')) / 20) + (f >= B ? 0.25 : 0);
	const glow = `drop-shadow(0 0 ${30 * g}px rgba(140,210,255,${0.5 + 0.5 * g})) drop-shadow(0 0 ${70 * g}px rgba(90,170,255,${0.6 * g}))`;
	return (
		<Fact a="#1d1d36" b="#000000" head="ТЫ СВЕТИШЬСЯ В ТЕМНОТЕ" beat={B}>
			{f < B ? (
				<>
					<Emo n="bust-in-silhouette" x={720} y={520} s={470} at={k(25, 'светишься')} filter={glow} />
					<Emo n="video-camera" x={1450} y={500} s={250} at={k(25, 'камерой')} flip />
					<Txt x={1450} y={730} size={56} at={k(25, 'девятом')} box={YEL}>
						2009, ЯПОНИЯ
					</Txt>
					<Emo n="sparkles" x={900} y={300} s={150} at={k(25, 'светились')} />
				</>
			) : (
				<PartB at={B}>
					<Emo n="bust-in-silhouette" x={620} y={520} s={470} at={B} filter={glow} />
					<Ring x={620} y={420} rx={130} ry={140} at={k(26, 'лицо')} color={YEL} />
					<Emo n="eye" x={1400} y={430} s={240} at={k(26, 'глаз')} />
					<Cross x={1400} y={430} s={220} at={k(26, 'глаз', 6)} />
					<Txt x={1400} y={680} size={60} at={k(26, 'тысячу')} box={YEL}>
						В 1000 РАЗ СЛАБЕЕ
					</Txt>
					<Emo n="sparkles" x={830} y={300} s={160} at={k(26, 'сияешь')} />
				</PartB>
			)}
		</Fact>
	);
};

const S27: React.FC = () => {
	const k = mk(27);
	const f = useCurrentFrame();
	const t = k(27, 'лайк');
	const press = f >= t ? 1 - 0.12 * Math.exp(-(f - t) / 4) * Math.sin((f - t) / 1.5) : 1;
	return (
		<Fact a="#ff3b5c" b="#4a0012">
			<div style={{position: 'absolute', left: 960 - 330, top: 330, width: 660, height: 300, borderRadius: 150, background: f >= t ? '#fff' : 'rgba(255,255,255,0.25)', transform: `scale(${press})`, boxShadow: '0 16px 0 rgba(0,0,0,0.3)'}} />
			<Emo n="thumbs-up" x={790} y={480} s={230} at={k(27, 'Кстати')} />
			<Txt x={1060} y={500} size={110} at={k(27, 'лайк')} color={RED}>
				ЛАЙК
			</Txt>
			<Emo n="red-heart" x={1420} y={260} s={150} at={k(27, 'приятно')} bob={8} />
			<Emo n="backhand-index-pointing-down" x={960} y={220} s={150} at={k(27, 'поставь')} bob={10} />
		</Fact>
	);
};

const F13: React.FC = () => {
	const k = mk(28);
	const B = beatOf(28);
	const f = useCurrentFrame();
	const waves = (
		<>
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Emo key={i} n="water-wave" x={160 + i * 320} y={820 + Math.sin(f / 12 + i) * 10} s={300} at={0} noPop />
			))}
		</>
	);
	return (
		<Fact a="#41c7ff" b="#053a66" head="ВЫДРЫ СПЯТ, ДЕРЖАСЬ ЗА ЛАПКИ" beat={B}>
			{f < B ? (
				<>
					{waves}
					<Emo n="otter" x={790} y={580} s={360} at={2} rot={-8} bob={8} />
					<Emo n="otter" x={1130} y={580} s={360} at={k(28, 'держатся')} rot={8} flip bob={8} />
					<Ring x={960} y={600} rx={120} ry={90} at={k(28, 'лапки')} color={YEL} />
					<Emo n="red-heart" x={960} y={420} s={110} at={k(28, 'лапки', 4)} />
					<Arrow x1={260} y1={330} x2={560} y2={330} at={k(28, 'течением')} bend={0.15} color="#fff" />
					<Txt x={410} y={260} size={44} at={k(28, 'течением')}>
						ТЕЧЕНИЕ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					{waves}
					{[0, 1, 2, 3, 4].map((i) => (
						<Emo key={i} n="otter" x={400 + i * 280} y={590 + (i % 2) * 20} s={260} at={k(29, 'компания', i * 4)} flip={i % 2 === 1} bob={6} />
					))}
					<Txt x={960} y={290} size={66} at={k(29, 'плотом')} box={YEL}>
						ПЛОТ ИЗ ВЫДР
					</Txt>
					<Emo n="two-hearts" x={1640} y={300} s={160} at={k(29, 'милое')} />
				</PartB>
			)}
		</Fact>
	);
};

const F14: React.FC = () => {
	const k = mk(30);
	const B = beatOf(30);
	const f = useCurrentFrame();
	const m = Math.min(38, Math.floor(c01(f / Math.max(30, B - 10)) * 38));
	return (
		<Fact a="#d62839" b="#2b0306" head="САМАЯ КОРОТКАЯ ВОЙНА — 40 МИНУТ" beat={B}>
			{f < B ? (
				<>
					<Emo n="stopwatch" x={960} y={440} s={340} at={2} />
					<Txt x={960} y={690} size={80} at={4} box="#fff">
						{`${String(m).padStart(2, '0')}:00`}
					</Txt>
					<Emo n="crossed-swords" x={560} y={300} s={180} at={k(30, 'война')} />
					<Emo n="ship" x={400} y={600} s={260} at={k(30, 'Британии')} />
					<Txt x={400} y={800} size={50} at={k(30, 'Британии', 3)}>
						БРИТАНИЯ
					</Txt>
					<Emo n="ship" x={1520} y={600} s={260} at={k(30, 'Занзибара')} flip />
					<Txt x={1520} y={800} size={50} at={k(30, 'Занзибара', 3)}>
						ЗАНЗИБАР
					</Txt>
					<Txt x={1400} y={300} size={70} at={k(30, 'девяносто')} box={YEL}>
						1896
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="television" x={600} y={460} s={330} at={B} />
					<Txt x={600} y={700} size={52} at={k(31, 'серия')} box="#fff">
						СЕРИЯ ≈ 45 МИН
					</Txt>
					<Emo n="stopwatch" x={1320} y={460} s={280} at={k(31, 'меньше')} />
					<Txt x={1320} y={700} size={52} at={k(31, 'меньше', 3)} box={YEL}>
						ВОЙНА ≈ 40 МИН
					</Txt>
					<Emo n="popcorn" x={960} y={280} s={160} at={k(31, 'выбираешь')} />
					<Stamp x={960} y={470} at={k(31, 'закончить')} text="КОНЕЦ" color={RED} size={96} rot={-8} />
				</PartB>
			)}
		</Fact>
	);
};

const F15: React.FC = () => {
	const k = mk(32);
	const B = beatOf(32);
	const f = useCurrentFrame();
	const go = k(32, 'покупает');
	const cx = 1300 - ease((f - go) / 45) * 620;
	return (
		<Fact a="#f4a259" b="#6b2d0c" head="АРАВИЯ ПОКУПАЕТ ВЕРБЛЮДОВ У АВСТРАЛИИ" beat={B}>
			{f < B ? (
				<>
					<Emo n="desert" x={400} y={470} s={320} at={k(32, 'Саудовская')} />
					<Txt x={400} y={690} size={52} at={k(32, 'Саудовская', 3)} box="#fff">
						АРАВИЯ
					</Txt>
					<Emo n="kangaroo" x={1520} y={470} s={320} at={k(32, 'Австралии')} bob={f >= k(32, 'кенгуру') ? 18 : 0} />
					<Txt x={1520} y={690} size={52} at={k(32, 'Австралии', 3)} box={YEL}>
						АВСТРАЛИЯ
					</Txt>
					<Emo n="camel" x={cx} y={520} s={230} at={go} flip />
					<Arrow x1={1300} y1={300} x2={640} y2={300} at={go + 4} bend={-0.12} />
					<Ring x={400} y={470} rx={190} at={k(32, 'пустыни')} color={YEL} />
				</>
			) : (
				<PartB at={B}>
					{Array.from({length: 15}, (_, i) => (
						<Emo key={i} n="camel" x={300 + (i % 5) * 210 + (Math.floor(i / 5) % 2) * 100} y={400 + Math.floor(i / 5) * 150} s={150} at={k(33, 'стадо', i * 2)} flip={i % 3 === 0} />
					))}
					<Txt x={960} y={230} size={66} at={k(33, 'сотни')} box={YEL}>
						СОТНИ ТЫСЯЧ ДИКИХ
					</Txt>
					<Emo n="ship" x={1560} y={540} s={220} at={k(33, 'завезли')} />
					<Emo n="package" x={1560} y={720} s={150} at={k(33, 'грузы')} />
					<Emo n="smiling-face-with-sunglasses" x={1700} y={300} s={140} at={k(33, 'остались')} />
				</PartB>
			)}
		</Fact>
	);
};

const F16: React.FC = () => {
	const k = mk(34);
	const B = beatOf(34);
	const f = useCurrentFrame();
	return (
		<Fact a="#ff8a00" b="#3a1200" head="ЗАЖИГАЛКА СТАРШЕ СПИЧЕК" beat={B}>
			{f < B ? (
				<>
					<Lamp x={560} y={520} s={300} at={k(34, 'Зажигалку')} flame={k(34, 'Зажигалку', 8)} />
					<Emo n="scientist" x={900} y={330} s={190} at={k(34, 'химик')} />
					<Txt x={560} y={790} size={72} at={k(34, 'двадцать')} box={YEL}>
						1823
					</Txt>
					<Match x={1400} y={520} s={340} at={k(34, 'спичек')} />
					<Txt x={1400} y={790} size={72} at={k(34, 'спичек', 4)} box="#fff">
						?
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Match x={560} y={520} s={360} at={B} flame={k(35, 'горит')} />
					<Txt x={560} y={800} size={60} at={k(35, 'трёх')} box="#fff">
						1826
					</Txt>
					<Lamp x={1320} y={520} s={300} at={k(35, 'зажигалка')} flame={k(35, 'зажигалка', 6)} />
					<Txt x={1320} y={790} size={58} at={k(35, 'водороде')} box={YEL}>
						НА ВОДОРОДЕ
					</Txt>
					<Txt x={1320} y={200} size={50} at={k(35, 'карман')}>
						В КАРМАН НЕ ПОЛОЖИШЬ
					</Txt>
					<Cross x={1320} y={500} s={260} at={k(35, 'карман', 4)} />
				</PartB>
			)}
		</Fact>
	);
};

const F17: React.FC = () => {
	const k = mk(36);
	const B = beatOf(36);
	const f = useCurrentFrame();
	return (
		<Fact a="#ffbe0b" b="#7a4100" head="У ЖИРАФА И У ТЕБЯ — 7 ПОЗВОНКОВ В ШЕЕ" beat={B}>
			{f < B ? (
				<>
					<Emo n="giraffe" x={560} y={480} s={500} at={2} />
					<Emo n="bust-in-silhouette" x={1350} y={540} s={300} at={k(36, 'тебя')} />
					<Txt x={560} y={760} size={120} at={k(36, 'Семь')}>
						7
					</Txt>
					<Txt x={960} y={760} size={120} at={k(36, 'Семь', 3)}>
						=
					</Txt>
					<Txt x={1350} y={760} size={120} at={k(36, 'Семь', 6)}>
						7
					</Txt>
					<Emo n="straight-ruler" x={1500} y={280} s={190} at={k(36, 'линейку')} rot={-30} />
					<Txt x={1500} y={420} size={52} at={k(36, 'двадцати')} box={YEL}>
						ДО 25 СМ КАЖДЫЙ
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Emo n="bust-in-silhouette" x={760} y={500} s={420} at={B} />
					<Emo n="giraffe" x={1300} y={500} s={300} at={B + 4} />
					<Txt x={960} y={790} size={66} at={k(37, 'короткая')} box={YEL}>
						МИНИ-ЖИРАФ
					</Txt>
					<Emo n="face-with-tears-of-joy" x={1620} y={250} s={150} at={k(37, 'версия')} />
				</PartB>
			)}
		</Fact>
	);
};

const F18: React.FC = () => {
	const k = mk(38);
	const B = beatOf(38);
	const f = useCurrentFrame();
	const grow = c01((f - k(38, 'шарик')) / 30);
	return (
		<Fact a="#4a35a6" b="#05031a" head="В КОСМОСЕ НЕЛЬЗЯ ПОПЛАКАТЬ" beat={B}>
			{f < B ? (
				<>
					<Emo n="globe-showing-europe-africa" x={1580} y={780} s={260} at={2} />
					<Emo n="astronaut" x={760} y={520} s={460} at={2} rot={Math.sin(f / 40) * 6} bob={12} />
					{f >= k(38, 'шарик') && <Emo n="droplet" x={930} y={420} s={60 + 70 * grow} at={k(38, 'шарик')} noPop />}
					<Txt x={1380} y={300} size={54} at={k(38, 'шарик', 4)} box={YEL}>
						ШАРИК ИЗ СЛЁЗ
					</Txt>
					<Arrow x1={1220} y1={340} x2={990} y2={400} at={k(38, 'шарик', 6)} bend={0.2} />
				</>
			) : (
				<PartB at={B}>
					<Emo n="loudly-crying-face" x={760} y={500} s={420} at={B} />
					<Emo n="droplet" x={940} y={410} s={120} at={B + 4} bob={6} />
					<Emo n="droplet" x={1340} y={560} s={110} at={k(39, 'щеке')} />
					<Cross x={1340} y={560} s={150} at={k(39, 'щеке', 5)} />
					<Stamp x={960} y={745} at={k(39, 'получится')} text="НЕ ПОЛУЧИТСЯ" color={RED} size={76} rot={-4} />
				</PartB>
			)}
		</Fact>
	);
};

const F19: React.FC = () => {
	const k = mk(40);
	const B = beatOf(40);
	const f = useCurrentFrame();
	const land = k(40, 'Села');
	const t = ease((f - 4) / Math.max(10, land - 4));
	const bx = 300 + (1000 - 300) * t;
	const by = 220 + (470 - 220) * t - Math.sin(t * Math.PI) * 120;
	const dip = c01((f - k(41, 'суп')) / 14);
	return (
		<Fact a="#8a3ffc" b="#1f0750" head="БАБОЧКИ ЧУВСТВУЮТ ВКУС НОГАМИ" beat={B}>
			{f < B ? (
				<>
					<Emo n="hibiscus" x={1000} y={650} s={380} at={2} />
					<Emo n="butterfly" x={bx} y={by} s={230} at={4} rot={Math.sin(f / 3) * 6} />
					<Ring x={1000} y={560} rx={110} ry={55} at={k(40, 'лапках')} color={YEL} />
					<Txt x={1460} y={290} size={52} at={k(40, 'рецепторы')} box={YEL}>
						ВКУСОВЫЕ РЕЦЕПТОРЫ
					</Txt>
					<Arrow x1={1400} y1={340} x2={1080} y2={540} at={k(40, 'рецепторы', 3)} bend={-0.2} />
					<Emo n="check-mark-button" x={1500} y={650} s={150} at={k(40, 'вкусно')} />
				</>
			) : (
				<PartB at={B}>
					<Emo n="bowl-with-spoon" x={1000} y={660} s={360} at={B} />
					<Emo n="foot" x={1000} y={250 + dip * 200} s={260} at={k(41, 'суп')} rot={20} />
					<Emo n="flushed-face" x={1560} y={300} s={190} at={k(41, 'ногой')} />
					<Emo n="butterfly" x={450} y={400} s={250} at={k(41, 'бабочки')} bob={10} />
				</PartB>
			)}
		</Fact>
	);
};

const F20: React.FC = () => {
	const k = mk(42);
	const B = beatOf(42);
	const f = useCurrentFrame();
	return (
		<Fact a="#3d405b" b="#0b0c14" head="ПАРТИЙ В ШАХМАТЫ БОЛЬШЕ, ЧЕМ АТОМОВ" beat={B}>
			{f < B ? (
				<>
					<Emo n="chess-pawn" x={520} y={420} s={300} at={2} />
					<Txt x={960} y={520} size={160} at={k(42, 'больше')}>
						&gt;
					</Txt>
					<Emo n="atom-symbol" x={1400} y={420} s={280} at={k(42, 'атомов')} />
					<Txt x={1400} y={700} size={110} at={k(42, 'восемьдесят')} box="#fff">
						10⁸⁰
					</Txt>
					<Txt x={520} y={700} size={110} at={k(42, 'двадцать')} box={YEL}>
						10¹²⁰
					</Txt>
				</>
			) : (
				<PartB at={B}>
					<Board x={960} y={460} s={440} at={B} />
					<Emo n="chess-pawn" x={1010} y={440} s={160} at={B + 4} />
					<Stamp x={960} y={760} at={k(43, 'сыграна')} text="ТАКОЙ ПАРТИИ ЕЩЁ НЕ БЫЛО" color={YEL} size={64} rot={-3} />
					<Emo n="sparkles" x={1300} y={260} s={150} at={k(43, 'историю')} />
				</PartB>
			)}
		</Fact>
	);
};

const F21: React.FC = () => {
	const k = mk(44);
	const B = beatOf(44);
	const f = useCurrentFrame();
	const squeeze = ease((f - k(44, 'поместится')) / 18);
	return (
		<Fact a="#0fcf9f" b="#023e33" head="ВСЁ ЧЕЛОВЕЧЕСТВО — В КУСОЧКЕ САХАРА" beat={B}>
			{f < B ? (
				<>
					<Emo n="atom-symbol" x={420} y={450} s={290} at={2} />
					<Txt x={420} y={690} size={56} at={k(44, 'пустоты')} box="#fff">
						ПОЧТИ ПУСТОТА
					</Txt>
					{Array.from({length: 8}, (_, i) => {
						const x0 = 860 + (i % 4) * 120;
						const y0 = 380 + Math.floor(i / 4) * 140;
						return <Emo key={i} n="busts-in-silhouette" x={x0 + (1480 - x0) * squeeze} y={y0 + (540 - y0) * squeeze} s={130 * (1 - 0.85 * squeeze)} at={k(44, 'людей', i * 2)} />;
					})}
					<Sugar x={1480} y={540} s={200} at={k(44, 'сахара')} />
					<Ring x={1480} y={540} rx={150} at={k(44, 'сахара', 5)} color={YEL} />
				</>
			) : (
				<PartB at={B}>
					<Sugar x={700} y={500} s={300} at={B} />
					<Txt x={700} y={780} size={56} at={k(45, 'сотни')} box={YEL}>
						СОТНИ МИЛЛИОНОВ ТОНН
					</Txt>
					<Emo n="teacup-without-handle" x={1360} y={540} s={300} at={k(45, 'чай')} />
					<Cross x={1360} y={540} s={260} at={k(45, 'кидать')} />
				</PartB>
			)}
		</Fact>
	);
};

const F22: React.FC = () => {
	const k = mk(46);
	const B = beatOf(46);
	const f = useCurrentFrame();
	const n1 = k(46, 'пополам');
	const n2 = k(46, 'Потом');
	const n3 = wNth(46, 'ещё', 1);
	const n42 = k(46, 'сорок');
	const folds = f >= n42 ? 42 : f >= n3 ? 3 : f >= n2 ? 2 : f >= n1 ? 1 : 0;
	const h = f >= n42 ? ease((f - n42) / 40) * 640 : folds * 12;
	return (
		<Fact a="#1d3557" b="#020713" head="СЛОЖИ ЛИСТ 42 РАЗА — И ДОСТАНЕШЬ ДО ЛУНЫ" beat={B}>
			{f < B ? (
				<>
					<Emo n="page-facing-up" x={520} y={500} s={340} at={k(46, 'лист')} rot={-6} />
					<Txt x={520} y={760} size={60} at={n1} box="#fff">
						{`СЛОЖЕНИЙ: ${folds}`}
					</Txt>
					<div style={{position: 'absolute', left: 1240, top: 860 - h, width: 120, height: h, background: 'linear-gradient(#ffffff, #dfe7ef)', borderRadius: 6, boxShadow: '0 0 0 4px rgba(0,0,0,0.25)'}} />
					<Emo n="full-moon" x={1300} y={200} s={190} at={k(46, 'Луны')} />
				</>
			) : (
				<PartB at={B}>
					<Txt x={960} y={330} size={84} at={B + 2}>
						0,1 мм × 2⁴²
					</Txt>
					<Txt x={960} y={480} size={84} at={k(47, 'четырёхсот')} box={YEL}>
						≈ 440 000 КМ
					</Txt>
					<Txt x={960} y={600} size={50} at={k(47, 'километров')}>
						(ДО ЛУНЫ ≈ 384 000 КМ)
					</Txt>
					<Txt x={960} y={760} size={58} at={k(47, 'семи')} box="#fff">
						РУКАМИ — МАКСИМУМ 7–8 РАЗ
					</Txt>
					<Emo n="alarm-clock" x={1640} y={300} s={190} at={k(47, 'подожду')} rot={Math.sin(f / 2) * 6} />
				</PartB>
			)}
		</Fact>
	);
};

const S48: React.FC = () => {
	const k = mk(48);
	const f = useCurrentFrame();
	const sub = k(48, 'подпишись');
	return (
		<Fact a="#7b2ff7" b="#1a0533">
			<Emo n="exploding-head" x={560} y={420} s={360} at={k(48, 'взорвал')} />
			<Emo n="speech-balloon" x={1300} y={360} s={300} at={k(48, 'комментариях')} />
			<Txt x={1300} y={170} size={50} at={k(48, 'комментариях', 4)} box={YEL}>
				КАКОЙ ФАКТ — ТВОЙ?
			</Txt>
			{f >= sub && (
				<div style={{position: 'absolute', left: 960 - 330, top: 640, width: 660, height: 140, borderRadius: 70, background: RED, transform: `scale(${sp(f, sub)})`, boxShadow: '0 12px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
					<span style={{fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 60, color: '#fff'}}>ПОДПИСАТЬСЯ</span>
				</div>
			)}
			<Emo n="bell" x={1380} y={710} s={150} at={sub + 6} rot={Math.sin(f / 2) * 12} />
			<Txt x={960} y={170} size={50} at={k(48, 'много')} box={YEL}>
				ЧАСТЬ 2 — СКОРО
			</Txt>
		</Fact>
	);
};

// [first shot, number of shots, picture]
export const FACTS: [number, number, React.FC][] = [
	[1, 1, S01], [2, 1, S02], [3, 2, F01], [5, 2, F02], [7, 2, F03], [9, 2, F04], [11, 2, F05], [13, 2, F06], [15, 2, F07],
	[17, 2, F08], [19, 2, F09], [21, 2, F10], [23, 2, F11], [25, 2, F12], [27, 1, S27], [28, 2, F13], [30, 2, F14],
	[32, 2, F15], [34, 2, F16], [36, 2, F17], [38, 2, F18], [40, 2, F19], [42, 2, F20], [44, 2, F21], [46, 2, F22], [48, 1, S48],
];
