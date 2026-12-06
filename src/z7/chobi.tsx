// Чоби's classroom pages in «Люди, которым невероятно повезло»: the intro (I am Чоби, this is Гога; nine real videos,
// each redrawn frame by frame, the links in the description), the promise (a second, a couple of centimetres; after each
// video — what to do if it were you), a rule after each video on the wall TV (the slides: a road from above, a crossing,
// a cliff, rails, a storm, a facade, a shark, a life vest), what the nine share (half a second in which a man did
// something), «luck can come to anyone — the rules can be known in advance», the comments (Гога forgot to blink),
// «подпишись» and the ТГК. Гога sits at his desk the whole time and reacts.
import React from 'react';
import {Choby, type ArmSpec, type Pose} from '../components/Choby';
import type {YouFace} from '../z2/kit';
import {UnderCoach} from './c5';
import {
	armAt,
	FEET,
	G_CHEEK_L,
	G_CHEEK_R,
	G_CHIN_R,
	G_GRIP_L,
	G_GRIP_R,
	G_HEAD_L,
	G_HEAD_R,
	G_MOUTH_R,
	G_REST_L,
	G_REST_R,
	G_UP_R,
	GX,
	type GogaSpec,
	HEART_PT,
	HX,
	type Key,
	len,
	mirror,
	Page,
	PRESENT,
	RAISE,
	S,
	SHRUG,
	SPREAD,
	Stand,
	Sticker,
	TEN,
	useHost,
	WRITE,
} from './chobiKit';
import {GREEN, HEAVY, INK, RED, rnd, textEm, YEL} from './kit';
import {
	ASPHALT,
	BLUE_H,
	Bolt,
	Bubble,
	CarSide,
	CarTop,
	CaseTile,
	Clover,
	Cloud,
	Cross,
	ez,
	GLASS,
	Go,
	GRASS,
	HAIR,
	House,
	Kayaker,
	type Line,
	Mark,
	ORANGE,
	PAPER,
	PersonTop,
	Phase,
	Pict,
	Pulse,
	RailsAway,
	RailsTop,
	Rock,
	RockSign,
	Ruler,
	Say,
	Says,
	Shark,
	SKIN,
	Slide,
	Stamp,
	Stopwatch,
	TrainFront,
	TrainTop,
	Tree,
	Vest,
	vis,
} from './slides';
import {c01, lerp, span, sstep} from './util';
import {w, wNth} from './voice';

// ------------------------------------------------------------------------------------------- the helpers -----
type H = ReturnType<typeof useHost>;
// Чоби at his place (the arms from armAt, the look: [0.7, −0.2] — at the TV)
const Host: React.FC<{h: H; armR: Pose | ArmSpec; armL?: Pose | ArmSpec; look?: [number, number]; tilt?: number}> = ({h, armR, armL = 'hip', look = [0.7, -0.2], tilt = 0}) => (
	<Stand k={h.k} b={h.b}>
		<Choby x={HX} y={FEET} s={S} jaw={h.jaw} blink={h.blink} tilt={h.tilt + tilt} f={h.g} look={look} armR={armR} armL={armL} />
	</Stand>
);
// Гога's face and arms by keys: the face jumps, the arms glide
type GKey = [number, {face?: YouFace; armL?: Pose | ArmSpec; armR?: Pose | ArmSpec; tilt?: number; dy?: number; blink?: number}];
const gogaAt = (f: number, g: number, keys: GKey[]): GogaSpec => {
	let i = 0;
	while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
	const cur = keys[i][1];
	const armKeys = (side: 'armL' | 'armR'): Key[] => keys.map(([t, k]) => [t, k[side] ?? (side === 'armL' ? G_REST_L : G_REST_R)] as Key);
	const dyPrev = i > 0 ? (keys[i - 1][1].dy ?? 0) : (cur.dy ?? 0);
	const dy = dyPrev + ((cur.dy ?? 0) - dyPrev) * Math.min(1, (f - keys[i][0]) / 8);
	return {face: cur.face, armL: armAt(-1, f, armKeys('armL'), g, 9), armR: armAt(1, f, armKeys('armR'), g, 9), tilt: cur.tilt ?? 0, dy, blink: cur.blink};
};
const LISTEN: YouFace = {eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.8, -0.15]};
const TV_LOOK: YouFace = {eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.6, -0.55]};
const WOW: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.7, -0.3]};
const THINK: YouFace = {eyes: 'open', mouth: 'tight', brows: 'neutral', look: [-0.4, -0.8]};
const SMILE: YouFace = {eyes: 'open', mouth: 'smile', brows: 'neutral', look: [-0.7, -0.2]};
const SCARED: YouFace = {eyes: 'wide', mouth: 'tight', brows: 'worried', look: [-0.6, -0.3]};
const WORRY: YouFace = {eyes: 'open', mouth: 'tight', brows: 'worried', look: [-0.6, -0.5]};
const GLUED: YouFace = {eyes: 'wide', mouth: 'flat', brows: 'raised', look: [-0.6, -0.5]}; // can't look away (and forgot to blink)
const easeOut = (k: number) => 1 - (1 - c01(k)) ** 3;
// a point along a polyline (k 0…1) and the direction there (degrees)
const along = (pts: [number, number][], k: number): [number, number, number] => {
	const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	const total = segs.reduce((a, b) => a + b, 0);
	let d = c01(k) * total;
	for (let i = 0; i < segs.length; i++) {
		if (d <= segs[i] || i === segs.length - 1) {
			const t = segs[i] ? Math.min(1, d / segs[i]) : 0;
			const [a, b] = [pts[i], pts[i + 1]];
			return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
		}
		d -= segs[i];
	}
	return [pts[0][0], pts[0][1], 0];
};

// ------------------------------------------------------------------------------- the pictures of the slides -----
// a road from above across the TV: grass above it, the lanes (traffic goes → +x), an optional guardrail along its top
const RoadTop: React.FC<{top: number; lanes: number; lane: number; rail?: boolean}> = ({top, lanes, lane, rail = false}) => {
	const bot = top + lane * lanes;
	return (
		<g>
			<rect x={0} y={150} width={1920} height={top - 150} fill={GRASS} />
			<rect x={0} y={top} width={1920} height={bot - top} fill={ASPHALT} />
			<rect x={0} y={top + 10} width={1920} height={8} fill="#fff" />
			<rect x={0} y={bot - 18} width={1920} height={8} fill="#fff" />
			{Array.from({length: lanes - 1}, (_, i) => (
				<line key={i} x1={0} x2={1920} y1={top + lane * (i + 1)} y2={top + lane * (i + 1)} stroke="#fff" strokeWidth={8} strokeDasharray="70 60" />
			))}
			{rail && (
				<g>
					{Array.from({length: 17}, (_, i) => (
						<rect key={i} x={i * 120 + 20} y={top - 34} width={18} height={28} fill="#6b6f76" stroke={INK} strokeWidth={3} />
					))}
					<rect x={0} y={top - 26} width={1920} height={14} fill="#c4c8cc" stroke={INK} strokeWidth={3} />
				</g>
			)}
		</g>
	);
};
const CAR_COLORS = ['#3b6fd6', '#f0c330', '#7b8794', '#3aa86a', '#9b59b6'];
// a lane of traffic from above: n cars gap px apart going +x at v px a frame (they wrap round off the TV)
const Traffic: React.FC<{f: number; y: number; v?: number; n?: number; gap?: number; seed?: number; s?: number}> = ({f, y, v = 24, n = 3, gap = 840, seed = 0, s = 0.86}) => (
	<g>
		{Array.from({length: n}, (_, k) => {
			const x = ((((f * v + k * gap + seed * 331) % (n * gap)) + n * gap) % (n * gap)) - 320;
			return <CarTop key={k} x={x} y={y} s={s} color={CAR_COLORS[(k + seed) % CAR_COLORS.length]} />;
		})}
	</g>
);
// a padlock (centred on 0, 0)
const Padlock: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -26,-6 L -26,-34 Q -26,-64 0,-64 Q 26,-64 26,-34 L 26,-6" stroke={INK} strokeWidth={12} fill="none" />
		<rect x={-42} y={-10} width={84} height={70} rx={12} fill={YEL} stroke={INK} strokeWidth={7} />
		<circle cx={0} cy={18} r={9} fill={INK} />
		<rect x={-4} y={20} width={8} height={20} fill={INK} />
	</g>
);
// a white arrow cursor (its tip at 0, 0)
const Cursor: React.FC<{x: number; y: number; s?: number; press?: number}> = ({x, y, s = 1.6, press = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s * (1 - 0.12 * press)})`}>
		<path d="M 0,0 L 0,62 L 16,48 L 28,74 L 40,69 L 28,43 L 48,43 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</g>
);
// the burst of a hit
const Boom: React.FC<{f: number; at: number; x: number; y: number; r?: number}> = ({f, at, x, y, r = 120}) => {
	const k = (f - at) / 12;
	if (k < 0 || k > 1) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${0.6 + 0.6 * k})`} opacity={1 - k}>
			{Array.from({length: 10}, (_, i) => {
				const a = (i / 10) * Math.PI * 2;
				return <line key={i} x1={Math.cos(a) * r * 0.45} y1={Math.sin(a) * r * 0.45} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke="#ffb02e" strokeWidth={16} strokeLinecap="round" />;
			})}
			<circle cx={0} cy={0} r={r * 0.36} fill="#fff27a" />
		</g>
	);
};
// a child, small (the feet at 0, 0)
const Kid: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) =>
	o <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
			<rect x={-26} y={-96} width={52} height={66} rx={20} fill="#e86a8a" stroke={INK} strokeWidth={5} />
			<line x1={-12} y1={-32} x2={-14} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
			<line x1={12} y1={-32} x2={14} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
			<line x1={-22} y1={-86} x2={-46} y2={-118} stroke={INK} strokeWidth={10} strokeLinecap="round" />
			<line x1={22} y1={-86} x2={46} y2={-118} stroke={INK} strokeWidth={10} strokeLinecap="round" />
			<circle cx={0} cy={-128} r={34} fill={SKIN} stroke={INK} strokeWidth={5} />
			<path d="M -32,-136 Q -28,-166 0,-166 Q 28,-166 32,-136 Q 8,-150 -32,-136 Z" fill={HAIR} />
		</g>
	);

// ============================================================ 3. Я — Чоби, это Гога; 9 real videos where people were incredibly lucky; redrawn frame by frame; the links in the description =====
export const C03: React.FC = () => {
	const n = 3;
	const h = useHost(n);
	const {f, g} = h;
	const him = w(n, 'это');
	const today = w(n, 'сегодня');
	const nine = w(n, 'девять');
	const lucky = w(n, 'повезло');
	const each = w(n, 'каждое');
	const redraw = w(n, 'перерисовали');
	const frame = w(n, 'кадр');
	const links = w(n, 'ссылки');
	const desc = w(n, 'описании');
	const armR = armAt(
		1,
		f,
		[
			[0, HEART_PT],
			[him - 4, PRESENT],
			[today - 4, 'point'],
			[nine - 6, TEN],
			[lucky - 8, RAISE],
			[each - 4, 'point'],
			[redraw - 2, WRITE],
			[links - 6, 'point'],
		],
		g,
	);
	const armL = armAt(
		-1,
		f,
		[
			[0, 'down'],
			[nine - 6, 'hip'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: LISTEN}],
		[w(n, 'гога') + 2, {face: SMILE, armR: G_UP_R}],
		[today + 8, {face: TV_LOOK}],
		[w(n, 'невероятно'), {face: WOW, dy: -6}],
		[each, {face: TV_LOOK}],
		[redraw + 6, {face: THINK, armR: G_CHIN_R}],
		[links, {face: LISTEN}],
	]);
	// the pencil redraws the frame from left to right; the grey original stays on the right of it
	const rx = lerp(-513, 513, sstep(span(f, redraw - 2, frame + 12)));
	const count = Math.max(1, Math.floor((f - frame + 2) * 7));
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			goga={goga}
			screen={
				<Slide
					f={f}
					heads={[
						[nine - 4, '9 РЕАЛЬНЫХ ВИДЕО', RED],
						[each - 4, 'ПЕРЕРИСОВАЛИ КАДР ЗА КАДРОМ', BLUE_H],
						[links - 4, 'ССЫЛКИ НА ОРИГИНАЛЫ', INK],
					]}
				>
					{/* the title */}
					<Phase f={f} a={-10} b={nine - 2}>
						<Clover x={960} y={330} s={0.95} rot={Math.sin(f / 20) * 6} />
						<Say f={f} at={2} y={650} text="ЛЮДИ, КОТОРЫМ" size={130} />
						<Say f={f} at={8} y={810} text="НЕВЕРОЯТНО ПОВЕЗЛО" size={150} color={GREEN} />
					</Phase>
					{/* the nine videos */}
					<Phase f={f} a={nine - 4} b={each - 2}>
						{Array.from({length: 9}, (_, i) => {
							const at = nine - 2 + i * 3;
							if (f < at) return null;
							return <CaseTile key={i} i={i + 1} x={420 + (i % 3) * 540} y={330 + Math.floor(i / 3) * 260} s={0.86 * Math.min(1, sstep(c01((f - at) / 8)) * 1.06)} />;
						})}
						<Stamp f={f} at={lucky - 2} x={960} y={590} text="ПОВЕЗЛО!" color={GREEN} size={140} />
					</Phase>
					{/* each one redrawn, frame by frame */}
					<Phase f={f} a={each - 4} b={links - 2}>
						<defs>
							<clipPath id="c03orig">
								<rect x={960 + rx} y={300} width={1100} height={530} />
							</clipPath>
						</defs>
						<CaseTile i={9} x={960} y={560} s={1.9} label="ЧИЛИ" />
						<g clipPath="url(#c03orig)">
							<rect x={447} y={303} width={1026} height={513} rx={38} fill="#4a4f57" />
							{Array.from({length: 70}, (_, i) => (
								<rect key={i} x={447 + rnd(i * 3.1 + Math.floor(f / 2)) * 1010} y={303 + rnd(i * 7.7 + Math.floor(f / 2)) * 500} width={6} height={6} fill="#fff" opacity={0.35} />
							))}
							<path d="M 920,500 L 920,620 L 1020,560 Z" fill="#fff" opacity={0.85} />
							<text x={1440} y={380} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={48} fill="#fff">
								ОРИГИНАЛ
							</text>
						</g>
						{rx > -500 && rx < 500 && (
							<g transform={`translate(${960 + rx},${560 + 120 * Math.sin(f / 3)}) rotate(-35)`}>
								<rect x={-18} y={-120} width={36} height={150} fill={YEL} stroke={INK} strokeWidth={5} />
								<path d="M -18,30 L 0,70 L 18,30 Z" fill="#e8c9a0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
								<rect x={-18} y={-142} width={36} height={24} rx={6} fill="#e86a8a" stroke={INK} strokeWidth={5} />
							</g>
						)}
						{rx > -300 && (
							<g transform="translate(480,330)">
								<rect x={0} y={0} width={360} height={64} rx={12} fill={RED} />
								<text x={180} y={46} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff">
									РЕКОНСТРУКЦИЯ
								</text>
							</g>
						)}
						{f >= frame - 2 && <Say f={f} at={frame - 2} y={930} text={`КАДР ${String(Math.min(9999, count)).padStart(4, '0')}`} size={90} />}
					</Phase>
					{/* the links: in the description */}
					<Phase f={f} a={links - 4}>
						<rect x={430} y={220} width={1060} height={560} rx={28} fill="#fff" stroke={INK} strokeWidth={7} />
						<text x={480} y={300} fontFamily={HEAVY} fontWeight={900} fontSize={54} fill={INK}>
							ОПИСАНИЕ
						</text>
						{Array.from({length: 5}, (_, i) => {
							const at = links + i * 3;
							if (f < at) return null;
							const k = sstep(c01((f - at) / 6));
							return (
								<g key={i} opacity={k} transform={`translate(${480 + 30 * (1 - k)},${370 + i * 82})`}>
									<circle cx={22} cy={0} r={22} fill={RED} />
									<text x={22} y={11} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill="#fff">
										{i + 1}
									</text>
									<rect x={64} y={-14} width={240} height={28} rx={8} fill="#c9ccd2" />
									<rect x={330} y={-10} width={560 - (i % 3) * 70} height={20} rx={6} fill="#2f6fc9" />
								</g>
							);
						})}
						<Go
							f={f}
							at={desc - 10}
							pts={[
								[960, 800],
								[960, 900],
							]}
							color={RED}
							w={20}
							head={44}
							dur={8}
						/>
						<Say f={f} at={desc - 6} x={1340} y={880} text="В ОПИСАНИИ" size={90} color={RED} />
					</Phase>
				</Slide>
			}
			html={
				<>
					{f < today + 30 && <Sticker f={f} at={w(n, 'чоби') - 2} x={HX} y={118} text="ЧОБИ" bg={RED} size={46} rot={-4} />}
					{f < today + 30 && <Sticker f={f} at={w(n, 'гога') - 2} x={GX - 20} y={334} text="ГОГА" bg="#2f86e0" size={46} rot={3} />}
				</>
			}
		>
			<Host h={h} armR={armR} armL={armL} look={f < him ? [0.3, 0.1] : f < today ? [0.8, 0.05] : [0.7, -0.2]} />
		</Page>
	);
};

// a card of the plan on the TV: ▶ the video → the analysis → what to do (you)
const FlowCard: React.FC<{f: number; at: number; x: number; y: number; kind: 'video' | 'look' | 'you'}> = ({f, at, x, y, kind}) => {
	if (f < at) return null;
	const k = Math.min(1, sstep(c01((f - at) / 8)) * 1.06);
	const label = kind === 'video' ? 'ВИДЕО' : kind === 'look' ? 'РАЗБОР' : 'ЧТО ДЕЛАТЬ ТЕБЕ';
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-250} y={-200} width={500} height={400} rx={30} fill="#fff" stroke={INK} strokeWidth={7} />
			{kind === 'video' && (
				<g transform="translate(0,-40)">
					<rect x={-130} y={-90} width={260} height={180} rx={30} fill={RED} />
					<path d="M -34,-50 L -34,50 L 52,0 Z" fill="#fff" />
				</g>
			)}
			{kind === 'look' && (
				<g transform="translate(-14,-54)">
					<circle cx={0} cy={0} r={74} fill={GLASS} stroke={INK} strokeWidth={18} />
					<line x1={54} y1={54} x2={120} y2={120} stroke={INK} strokeWidth={26} strokeLinecap="round" />
				</g>
			)}
			{kind === 'you' && <Pict x={0} y={56} s={0.62} color={BLUE_H} />}
			<text x={0} y={150} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={Math.min(64, 440 / textEm(label))} fill={INK}>
				{label}
			</text>
		</g>
	);
};

// ============================================================ 4. a second, a couple of centimetres — and it could all have ended; after each video: what to do if it were you. Поехали! =====
export const C04: React.FC = () => {
	const n = 4;
	const h = useHost(n);
	const {f, g} = h;
	const sec = w(n, 'секунда');
	const cm = w(n, 'пара');
	const all = w(n, 'всё');
	const after = w(n, 'после');
	const each = w(n, 'каждого');
	const look = w(n, 'разберём');
	const you = w(n, 'тебе');
	const ifu = w(n, 'если');
	const go = w(n, 'поехали');
	const armR = armAt(
		1,
		f,
		[
			[0, TEN],
			[cm - 4, 'point'],
			[all - 4, SPREAD],
			[after - 4, 'point'],
			[you - 6, PRESENT],
			[go - 6, RAISE],
		],
		g,
	);
	const armL = armAt(
		-1,
		f,
		[
			[0, 'hip'],
			[all - 4, mirror(SPREAD)],
			[after + 10, 'hip'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[w(n, 'кончиться') - 2, {face: SCARED, armL: G_GRIP_L, armR: G_GRIP_R, dy: 4}],
		[after + 6, {face: LISTEN}],
		[look + 4, {face: THINK, armR: G_CHIN_R}],
		[go - 2, {face: SMILE, armR: G_UP_R, dy: -8}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			goga={goga}
			screen={
				<Slide f={f} heads={[[after - 4, 'ПОСЛЕ КАЖДОГО ВИДЕО', INK]]}>
					<Phase f={f} a={-10} b={after - 2}>
						<Stopwatch x={560} y={500} s={0.95} turn={c01((f - sec) / 30)} label={f >= sec + 10 ? '1 С' : undefined} />
						<Ruler x={1010} y={540} gap={2 * sstep(span(f, cm, cm + 14))} label="2 СМ" />
						<Say f={f} at={all - 4} y={880} text="И ВСЁ МОГЛО КОНЧИТЬСЯ" color={RED} size={120} />
					</Phase>
					<Phase f={f} a={after - 4} b={go - 2}>
						<FlowCard f={f} at={each - 4} x={360} y={480} kind="video" />
						<Go
							f={f}
							at={look - 8}
							pts={[
								[630, 480],
								[700, 480],
							]}
							color={INK}
							w={16}
							head={34}
							dur={6}
						/>
						<FlowCard f={f} at={look - 4} x={960} y={480} kind="look" />
						<Go
							f={f}
							at={you - 10}
							pts={[
								[1230, 480],
								[1300, 480],
							]}
							color={INK}
							w={16}
							head={34}
							dur={6}
						/>
						<FlowCard f={f} at={you - 6} x={1560} y={480} kind="you" />
						<Say f={f} at={ifu - 4} y={860} text="ЕСЛИ ОКАЖЕШЬСЯ НА ИХ МЕСТЕ" size={100} />
					</Phase>
					<Phase f={f} a={go - 4}>
						<g transform={`translate(960,420) scale(${Math.min(1, sstep(c01((f - go + 4) / 8)) * 1.08)})`}>
							<circle cx={0} cy={0} r={170} fill={RED} stroke="#fff" strokeWidth={14} />
							<path d="M -50,-80 L -50,80 L 90,0 Z" fill="#fff" />
						</g>
						<Say f={f} at={go - 2} y={790} text="ПОЕХАЛИ!" size={190} color={RED} />
					</Phase>
				</Slide>
			}
		>
			<Host h={h} armR={armR} armL={armL} look={f < after ? [0.7, -0.2] : f < go ? [0.3, 0] : [0.6, -0.3]} />
		</Page>
	);
};

// ============================================================ 9. rule 1: the car stopped on the highway — hazard lights, then out behind the guardrail; don't stand on the road, don't run across =====
export const C09: React.FC = () => {
	const n = 9;
	const h = useHost(n);
	const {f, g} = h;
	const car = w(n, 'машина');
	const stop = w(n, 'встала');
	const haz = w(n, 'аварийку');
	const go = w(n, 'уходи');
	const rail = w(n, 'ограждение');
	const no1 = w(n, 'не');
	const no2 = w(n, 'перебегай');
	const TOP = 310;
	const LN = 146;
	const ly = (i: number) => TOP + LN * (i + 0.5);
	const cx = lerp(-320, 860, easeOut(span(f, car - 14, stop + 10)));
	const path: [number, number][] = [
		[820, 330],
		[790, 250],
		[650, 214],
	];
	const [px, py, pa] = along(path, span(f, go - 2, rail + 12));
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[car - 4, 'point'],
			[haz - 6, PRESENT],
			[go - 4, 'point'],
			[no1 - 4, TEN],
			[no2 - 6, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[haz + 4, {face: {...TV_LOOK, brows: 'raised'}}],
		[rail + 4, {face: SMILE, tilt: 4}],
		[no1 + 2, {face: WORRY}],
		[no2, {face: SCARED, armR: G_MOUTH_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={1}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 1">
					<RoadTop top={TOP} lanes={3} lane={LN} rail />
					<rect x={0} y={TOP + 3 * LN} width={1920} height={52} fill="#c9c3b5" />
					<Traffic f={f} y={ly(1)} v={26} seed={1} />
					<Traffic f={f} y={ly(2)} v={31} seed={3} gap={760} />
					<CarTop x={cx} y={ly(0)} s={0.86} color={RED} hazard={f >= haz - 6} f={f} />
					<Pulse f={f} at={haz - 2} x={860} y={ly(0)} r={170} color="#ffa21a" out={go - 6} />
					<Go f={f} at={go - 4} pts={path} w={16} head={36} />
					{f >= go - 4 && <PersonTop x={px} y={py} ang={pa} s={0.9} />}
					<Mark f={f} at={rail + 6} x={560} y={212} ok r={42} />
					<PersonTop x={640} y={ly(0) + 6} s={0.9} color={RED} o={vis(f, no1 - 2) * 0.75} />
					<Mark f={f} at={no1} x={640} y={ly(0) - 72} r={44} />
					<Go
						f={f}
						at={no2 - 6}
						pts={[
							[990, 440],
							[1010, 600],
							[1040, 790],
						]}
						color={RED}
						dash
						w={14}
						head={34}
					/>
					<Mark f={f} at={no2 + 6} x={1010} y={600} r={44} />
					<Says
						f={f}
						size={100}
						items={[
							[car - 2, 'МАШИНА ВСТАЛА НА ТРАССЕ'],
							[w(n, 'включи') - 2, 'ВКЛЮЧИ АВАРИЙКУ'],
							[go - 2, 'УХОДИ ЗА ОГРАЖДЕНИЕ', GREEN],
							[no1 - 2, 'НЕ СТОЙ НА ДОРОГЕ', RED],
							[no2 - 6, 'НЕ ПЕРЕБЕГАЙ ПОЛОСЫ', RED],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 14. rule 2: waiting by the road — stand well back from the kerb; in a crash cars are thrown onto the pavement =====
export const C14: React.FC = () => {
	const n = 14;
	const h = useHost(n);
	const {f, g} = h;
	const wait = w(n, 'ждёшь');
	const stand = w(n, 'стой');
	const far = w(n, 'подальше');
	const acc = w(n, 'при');
	const cars = w(n, 'машины');
	const right = w(n, 'прямо');
	const walk = w(n, 'тротуар');
	const TOP = 170;
	const LN = 150;
	const py = lerp(545, 790, sstep(span(f, stand - 2, stand + 22)));
	const skid = cars + 10;
	const k2 = easeOut(span(f, skid, right + 8));
	const sx = f < skid ? lerp(-320, 700, span(f, acc - 4, skid)) : lerp(700, 1010, k2);
	const sy = f < skid ? TOP + LN * 1.5 : lerp(TOP + LN * 1.5, 590, k2);
	const sa = f < skid ? 0 : lerp(0, 38, k2);
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[wait - 4, 'point'],
			[stand - 4, SPREAD],
			[acc - 4, 'point'],
			[right - 4, SHRUG],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[far + 4, {face: THINK}],
		[w(n, 'выносит'), {face: SCARED, armR: G_MOUTH_R}],
		[walk + 8, {face: WORRY}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={2}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 2">
					<RoadTop top={TOP} lanes={2} lane={LN} />
					<rect x={0} y={490} width={1920} height={370} fill="#d9d4c7" />
					{Array.from({length: 12}, (_, i) => (
						<line key={i} x1={i * 170} y1={490} x2={i * 170} y2={860} stroke="#c4bdae" strokeWidth={4} />
					))}
					{[590, 690, 790].map((y) => (
						<line key={y} x1={0} y1={y} x2={1920} y2={y} stroke="#c4bdae" strokeWidth={4} />
					))}
					<rect x={0} y={468} width={1920} height={24} fill="#eeeae1" stroke={INK} strokeWidth={4} />
					<rect x={0} y={860} width={1920} height={46} fill="#b5653e" stroke={INK} strokeWidth={4} />
					<g opacity={vis(f, far - 2)}>
						<rect x={0} y={492} width={1920} height={150} fill={RED} opacity={0.2} />
						<text x={60} y={590} fontFamily={HEAVY} fontWeight={900} fontSize={76} fill={RED}>
							ОПАСНО
						</text>
						<rect x={0} y={700} width={1920} height={156} fill={GREEN} opacity={0.2} />
						<text x={60} y={800} fontFamily={HEAVY} fontWeight={900} fontSize={76} fill={GREEN}>
							ЗДЕСЬ
						</text>
					</g>
					<Traffic f={f} y={TOP + LN * 0.5} v={26} seed={2} />
					{f >= skid && (
						<g opacity={0.35}>
							{[-40, 40].map((d) => (
								<path key={d} d={`M 600,${TOP + LN * 1.5 + d} Q 760,${TOP + LN * 1.5 + d} ${sx},${sy + d}`} stroke="#222" strokeWidth={18} fill="none" />
							))}
						</g>
					)}
					<CarTop x={sx} y={sy} ang={sa} s={0.86} color={RED} />
					<Boom f={f} at={skid + 14} x={880} y={480} />
					<PersonTop x={1000} y={py} ang={-90} s={0.9} o={vis(f, wait - 6)} />
					<Mark f={f} at={walk - 2} x={1110} y={760} ok r={42} />
					<Says
						f={f}
						size={100}
						items={[
							[wait - 4, 'ЖДЁШЬ У ДОРОГИ?'],
							[stand - 2, 'СТОЙ ПОДАЛЬШЕ ОТ КРАЯ', GREEN],
							[acc - 2, 'ПРИ АВАРИИ МАШИНУ ВЫНОСИТ', RED],
							[right - 2, 'ПРЯМО НА ТРОТУАР', RED],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 18. rule 3: in the mountains after rain and quakes rocks fall more often; the «falling rocks» sign — don't stop under the cliff =====
const CLIFF = 'M 1920,150 L 1170,150 L 1090,260 L 1150,380 L 1110,520 L 1190,640 L 1230,780 L 1920,780 Z';
export const C18: React.FC = () => {
	const n = 18;
	const h = useHost(n);
	const {f, g} = h;
	const mount = w(n, 'горах');
	const rain = w(n, 'дождей');
	const quake = w(n, 'землетрясений');
	const rocks = w(n, 'камни');
	const see = w(n, 'видишь');
	const sign = w(n, 'знак');
	const no = w(n, 'не');
	const under = w(n, 'скалой');
	const ROAD = 780;
	const shake = vis(f, quake - 2, quake + 26, 4) * 10;
	const carX = f < no ? lerp(-280, 560, easeOut(span(f, see - 6, see + 30))) : 560 + 0.8 * (f - no) ** 2;
	const rock = (t0: number, x0: number, y0: number, r: number, seed: number, x1: number, o = 1) => {
		if (f < t0 || o <= 0) return null;
		const t = f - t0;
		return (
			<g key={seed} opacity={o}>
				<Rock x={lerp(x0, x1, c01(t / 22))} y={Math.min(ROAD - r * 0.8, y0 + 1.1 * t * t)} r={r} seed={seed} rot={Math.min(t, 22) * 9} />
			</g>
		);
	};
	const fallen = 1 - vis(f, see - 8, see - 2, 6) * 0 - c01((f - see + 8) / 6);
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[mount - 4, 'point'],
			[quake - 4, SPREAD],
			[rocks - 4, 'point'],
			[sign - 4, PRESENT],
			[no - 4, TEN],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[quake + 2, {face: SCARED, armL: G_GRIP_L, armR: G_GRIP_R}],
		[rocks + 8, {face: WOW, armL: G_CHEEK_L, armR: G_CHEEK_R}],
		[sign + 4, {face: THINK, armR: G_CHIN_R}],
		[under, {face: {...LISTEN, brows: 'raised'}}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={3}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 3">
					<g transform={`translate(${Math.sin(f * 2.3) * shake},${Math.cos(f * 3.1) * shake * 0.6})`}>
						<path d="M -40,780 L 260,380 L 470,620 L 660,330 L 980,780 Z" fill="#cfd8df" opacity={vis(f, mount - 6)} />
						<path d={CLIFF} fill="#8d7f70" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
						{['M 1180,300 L 1500,330 L 1920,300', 'M 1160,460 L 1520,440 L 1920,470', 'M 1210,620 L 1600,600 L 1920,640'].map((d) => (
							<path key={d} d={d} stroke={INK} strokeWidth={5} fill="none" opacity={0.35} />
						))}
						<rect x={0} y={ROAD} width={1920} height={60} fill={ASPHALT} />
						<line x1={0} x2={1920} y1={ROAD + 30} y2={ROAD + 30} stroke="#fff" strokeWidth={6} strokeDasharray="60 50" />
						<rect x={0} y={ROAD + 60} width={1920} height={50} fill="#c7b79a" />
						{f >= rain - 4 &&
							f < rocks + 6 &&
							Array.from({length: 46}, (_, i) => {
								const x = ((i * 137 + f * 18) % 2100) - 100;
								const y = ((i * 251 + f * 44) % 640) + 150;
								return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 44} stroke="#4f86c6" strokeWidth={5} opacity={0.7 * vis(f, rain - 4, rocks + 6)} />;
							})}
						{rock(rocks - 4, 1120, 300, 46, 1, 980, fallen)}
						{rock(rocks + 3, 1150, 420, 34, 2, 1060, fallen)}
						{rock(rocks + 9, 1100, 560, 40, 3, 940, fallen)}
						{f >= sign - 4 && (
							<g transform={`translate(800,${ROAD}) scale(${Math.min(1, sstep(c01((f - sign + 4) / 8)) * 1.06)}) translate(-800,${-ROAD})`}>
								<RockSign x={800} y={ROAD} s={0.55} />
							</g>
						)}
						<Pulse f={f} at={w(n, 'камнепад') - 2} x={800} y={ROAD - 190} r={150} out={no - 6} />
						<CarSide x={1440} y={ROAD} s={0.8} color={RED} o={0.35 * vis(f, no - 2)} />
						<Mark f={f} at={no} x={1440} y={ROAD - 210} r={50} />
						{rock(under - 6, 1400, 300, 44, 7, 1440)}
						{f > no + 4 && carX < 2100 && (
							<g opacity={0.5}>
								{[-90, -60, -30].map((d) => (
									<line key={d} x1={carX - 170} y1={ROAD + d} x2={carX - 300} y2={ROAD + d} stroke={INK} strokeWidth={6} strokeLinecap="round" />
								))}
							</g>
						)}
						<CarSide x={carX} y={ROAD} s={0.8} spin={carX * 1.1} />
					</g>
					<Says
						f={f}
						size={100}
						items={[
							[mount - 6, 'В ГОРАХ — ПОСЛЕ ДОЖДЕЙ'],
							[quake - 4, 'И ЗЕМЛЕТРЯСЕНИЙ'],
							[rocks - 2, 'КАМНИ ПАДАЮТ ЧАЩЕ', RED],
							[see - 2, 'ВИДИШЬ ЗНАК «КАМНЕПАД»?'],
							[no - 2, 'НЕ ОСТАНАВЛИВАЙСЯ ПОД СКАЛОЙ', RED],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 23. rule 4: stuck on a level crossing — get out at once and run towards the train, away from the tracks: the debris flies forward =====
export const C23: React.FC = () => {
	const n = 23;
	const h = useHost(n);
	const {f, g} = h;
	const stuck = w(n, 'застрял');
	const cross = w(n, 'переезде');
	const now = w(n, 'сразу');
	const out = w(n, 'выходи');
	const run = w(n, 'беги');
	const side = w(n, 'сторону');
	const away = w(n, 'прочь');
	const tracks = w(n, 'путей');
	const hit = w(n, 'обломки');
	const fly = w(n, 'летят');
	const fwd = w(n, 'вперёд');
	const RY = 540;
	const nose = f <= hit ? 898 + (f - hit) * 30 : 898 + (f - hit) * 22;
	const tc = f - hit;
	const carX = tc <= 0 ? 960 : 960 + 34 * tc - 0.2 * tc * tc;
	const carY = tc <= 0 ? RY : RY - 1.2 * tc;
	const carA = tc <= 0 ? 90 : 90 + 10 * tc;
	const path: [number, number][] = [
		[880, 500],
		[750, 390],
		[610, 270],
	];
	const [px, py, pa] = f < run - 2 ? [895, 540, 180] : along(path, span(f, run - 2, tracks));
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[stuck - 4, 'point'],
			[out - 4, PRESENT],
			[run - 4, 'point'],
			[away - 4, SPREAD],
			[hit - 4, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[stuck + 4, {face: WORRY}],
		[out + 4, {face: THINK}],
		[hit + 2, {face: SCARED, armL: G_HEAD_L, armR: G_HEAD_R, dy: 4}],
		[w(n, 'ходу'), {face: WOW}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={4}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 4">
					<rect x={0} y={150} width={1920} height={930} fill={GRASS} />
					<rect x={850} y={150} width={220} height={930} fill={ASPHALT} />
					<RailsTop y={RY} />
					<rect x={850} y={RY - 74} width={220} height={148} fill="#6b6f76" />
					{[-38, 38].map((d) => (
						<rect key={d} x={850} y={RY + d - 7} width={220} height={14} fill="#9a9fa6" stroke={INK} strokeWidth={3} />
					))}
					{f >= cross - 4 &&
						[
							[850, RY - 112, 150],
							[920, RY + 98, 150],
						].map(([x, y, l], i) => (
							<g key={i} transform={`translate(${x},${y}) scale(${sstep(c01((f - cross + 4) / 8))},1)`}>
								<rect x={0} y={0} width={l} height={18} fill="#fff" stroke={INK} strokeWidth={3} />
								<line x1={0} y1={9} x2={l} y2={9} stroke={RED} strokeWidth={18} strokeDasharray="25 25" />
							</g>
						))}
					<g opacity={vis(f, fly - 6)}>
						<path d={`M 900,${RY} L 1920,${RY - 300} L 1920,${RY + 300} Z`} fill={RED} opacity={0.16} />
						<text x={1560} y={RY + 210} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={66} fill={RED}>
							ОБЛОМКИ
						</text>
					</g>
					{carX < 2200 && <CarTop x={carX} y={carY} ang={carA} s={0.9} color={RED} hazard={f >= stuck + 4} f={f} />}
					{tc > 0 &&
						Array.from({length: 16}, (_, i) => {
							const a = ((rnd(i * 2.3) - 0.5) * 60 * Math.PI) / 180;
							const t = Math.min(tc, 50);
							const d = (16 + rnd(i * 5.1) * 22) * t * (1 - t / 110);
							const x = 900 + Math.cos(a) * d;
							const y = RY + Math.sin(a) * d;
							return <rect key={i} x={x - 9} y={y - 6} width={18} height={12} fill={i % 3 ? '#7b8794' : RED} stroke={INK} strokeWidth={2} transform={`rotate(${tc * (8 + i)} ${x} ${y})`} />;
						})}
					{nose > -100 && <TrainTop x={nose} y={RY} cars={5} />}
					<Boom f={f} at={hit} x={900} y={RY} r={140} />
					<Say f={f} at={side - 2} out={hit - 32} x={240} y={430} text="ПОЕЗД →" size={70} color={RED} />
					{f >= out - 4 && <PersonTop x={px} y={py} ang={pa} s={0.9} />}
					<Go f={f} at={run - 4} pts={path} w={16} head={36} />
					<Mark f={f} at={fwd + 4} x={500} y={300} ok r={44} />
					<Go
						f={f}
						at={fwd}
						pts={[
							[1010, 600],
							[1200, 630],
							[1390, 650],
						]}
						color={RED}
						dash
						w={14}
						head={32}
					/>
					<Mark f={f} at={fwd + 8} x={1390} y={650} r={40} />
					<Says
						f={f}
						size={100}
						items={[
							[stuck - 4, 'ЗАСТРЯЛ НА ПЕРЕЕЗДЕ?'],
							[now - 2, 'СРАЗУ ВЫХОДИ'],
							[run - 2, 'БЕГИ В СТОРОНУ ПОЕЗДА', GREEN],
							[away - 2, 'И ПРОЧЬ ОТ ПУТЕЙ', GREEN],
							[hit - 2, 'ОБЛОМКИ ЛЕТЯТ ВПЕРЁД', RED],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 28. don't repeat: under a train almost nobody survives; the brakes and the iron hang low; rails are not a path; talk on the phone standing still =====
export const C28: React.FC = () => {
	const n = 28;
	const h = useHost(n);
	const {f, g} = h;
	const under = w(n, 'под');
	const almost = w(n, 'почти');
	const below = w(n, 'снизу');
	const hang = w(n, 'висят');
	const rails = w(n, 'рельсы');
	const no3 = wNth(n, 'не', 2);
	const and = w(n, 'а');
	const talk = w(n, 'говори');
	const stand = w(n, 'стоишь');
	const armR = armAt(
		1,
		f,
		[
			[0, TEN],
			[under - 4, 'point'],
			[almost - 4, SPREAD],
			[below - 4, 'point'],
			[rails - 4, TEN],
			[and - 4, PRESENT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: WORRY}],
		[almost + 4, {face: SCARED, armR: G_MOUTH_R}],
		[below + 4, {face: TV_LOOK}],
		[rails + 4, {face: THINK, armR: G_CHIN_R}],
		[stand, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={5}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'НЕ ПОВТОРЯЙ!', ORANGE]]} chip="ВИДЕО 5">
					<Phase f={f} a={-10} b={below - 2}>
						<TrainFront x={960} y={940} s={1.25} lights={0.5 + 0.5 * Math.sin(f / 4)} />
						<Say f={f} at={under - 2} y={270} text="ПОД ПОЕЗДОМ" size={120} />
						<Say f={f} at={almost - 2} y={400} text="ПОЧТИ НИКТО НЕ ВЫЖИВАЕТ" size={110} color={RED} />
					</Phase>
					<Phase f={f} a={below - 4} b={rails - 2}>
						<UnderCoach f={f} at={below - 4} thin={1e9} x={610} y={210} />
					</Phase>
					<Phase f={f} a={rails - 4} b={and - 2}>
						<RailsAway x={960} y={900} hz={560} />
						<Pict x={960} y={780} s={0.8} walk={f / 16} />
						<Cross f={f} at={no3 - 2} x={960} y={660} r={150} />
					</Phase>
					<Phase f={f} a={and - 4}>
						<RailsAway x={520} y={880} s={0.6} hz={420} />
						<Pict x={520} y={800} s={0.7} walk={f / 16} arms="phone" />
						<Mark f={f} at={and + 2} x={520} y={380} r={60} />
						<rect x={1150} y={800} width={500} height={60} fill="#b3aca0" stroke={INK} strokeWidth={5} />
						<Pict x={1400} y={800} s={0.75} arms="phone" />
						<Mark f={f} at={stand - 4} x={1400} y={380} ok r={60} />
					</Phase>
					<Says
						f={f}
						size={100}
						items={[
							[hang - 4, 'СНИЗУ — ТОРМОЗА И ЖЕЛЕЗО', RED],
							[rails - 2, 'РЕЛЬСЫ — НЕ ДОРОЖКА', RED],
							[talk - 4, 'ГОВОРИ ПО ТЕЛЕФОНУ, КОГДА СТОИШЬ', GREEN],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 32. rule 6: thunder — go indoors; if you hear it the lightning can reach you; never hide under a tree =====
const LONG_BOLT = 'M 340,420 L 520,470 L 600,430 L 820,540 L 900,500 L 1150,600 L 1240,560 L 1540,700';
export const C32: React.FC = () => {
	const n = 32;
	const h = useHost(n);
	const {f, g} = h;
	const rumble = w(n, 'гремит');
	const thunder = w(n, 'гром');
	const go = w(n, 'иди');
	const home = w(n, 'дом');
	const ifh = w(n, 'если');
	const hear = w(n, 'слышишь');
	const bolt = w(n, 'молния');
	const reach = w(n, 'достать');
	const never = w(n, 'никогда');
	const hide = w(n, 'прячься');
	const tree = w(n, 'деревом');
	const shake = vis(f, rumble - 2, rumble + 20, 3) * 7;
	const walkA = f >= go - 2 && f < home + 8;
	const walkC = f >= hide - 4 && f < hide + 14;
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[rumble - 4, 'point'],
			[go - 4, PRESENT],
			[ifh - 4, TEN],
			[bolt - 4, 'point'],
			[never - 4, TEN],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[thunder, {face: SCARED, armL: G_HEAD_L, armR: G_HEAD_R}],
		[home + 4, {face: SMILE}],
		[reach, {face: WOW}],
		[tree, {face: SCARED, armR: G_MOUTH_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={6}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 6">
					<rect x={0} y={860} width={1920} height={60} fill={GRASS} />
					<Phase f={f} a={-10} b={ifh - 2}>
						<g transform={`translate(${Math.sin(f * 2.7) * shake},0)`}>
							<Cloud x={420} y={330} s={1.05} />
							<Bolt x={400} y={360} s={0.7} o={vis(f, thunder - 2, thunder + 8, 2)} />
							{[0, 1, 2].map((k) => (
								<path
									key={k}
									d={`M ${650 + k * 44},270 Q ${680 + k * 44},330 ${650 + k * 44},390`}
									stroke={INK}
									strokeWidth={8}
									fill="none"
									strokeLinecap="round"
									opacity={vis(f, rumble, ifh) * (0.5 + 0.5 * Math.sin(f / 2 + k))}
								/>
							))}
							<House x={1450} y={860} s={1.25} door={ez(f, home - 6, 8)} />
							<Pict x={lerp(620, 1450, sstep(span(f, go - 2, home + 8)))} y={860} s={0.9} walk={walkA ? f / 12 : undefined} o={1 - span(f, home + 8, home + 14)} />
							<Mark f={f} at={home + 10} x={1450} y={400} ok r={56} />
						</g>
					</Phase>
					<Phase f={f} a={ifh - 4} b={never - 2}>
						<Cloud x={330} y={330} s={0.85} />
						<Pict x={1560} y={860} s={0.9} />
						{[0, 1, 2].map((k) => {
							const r = 80 + (((f - hear) * 6 + k * 70) % 210);
							return (
								f >= hear - 2 && <path key={k} d={`M ${520 + r * 0.5},${330 - r * 0.6} Q ${520 + r},330 ${520 + r * 0.5},${330 + r * 0.6}`} stroke={INK} strokeWidth={8} fill="none" opacity={0.6 * (1 - (r - 80) / 210)} />
							);
						})}
						<Go
							f={f}
							at={bolt - 4}
							pts={[
								[520, 620],
								[1440, 620],
							]}
							color={INK}
							w={10}
							head={30}
							dur={10}
						/>
						<Say f={f} at={bolt - 2} x={980} y={560} text="ДО 16 КМ" size={90} color={RED} />
						{f >= reach - 4 && (
							<g>
								<path d={LONG_BOLT} pathLength={1} stroke="#fff27a" strokeWidth={40} fill="none" strokeLinejoin="round" opacity={0.5} strokeDasharray={1} strokeDashoffset={1 - c01((f - reach + 4) / 8)} />
								<path d={LONG_BOLT} pathLength={1} stroke="#ffd21f" strokeWidth={16} fill="none" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - c01((f - reach + 4) / 8)} />
							</g>
						)}
					</Phase>
					<Phase f={f} a={never - 4}>
						<Cloud x={1050} y={260} s={0.8} />
						<Tree x={1050} y={870} s={1.3} hit={vis(f, tree, 1e9, 2)} />
						<Pict x={lerp(1560, 1170, sstep(span(f, hide - 4, hide + 14)))} y={870} s={0.8} walk={walkC ? f / 12 : undefined} />
						<Bolt x={1050} y={290} s={1.0} o={vis(f, tree, tree + 10, 1)} />
						<rect x={0} y={150} width={1920} height={930} fill="#fff" opacity={vis(f, tree, tree + 6, 1) * 0.55} />
						<Mark f={f} at={tree + 4} x={1170} y={560} r={56} />
					</Phase>
					<Says
						f={f}
						size={100}
						items={[
							[rumble - 4, 'ГРЕМИТ ГРОМ — ИДИ В ДОМ', GREEN],
							[ifh - 2, 'СЛЫШИШЬ ГРОМ — МОЛНИЯ ДОСТАНЕТ', RED],
							[never - 4, 'НИКОГДА НЕ ПРЯЧЬСЯ ПОД ДЕРЕВОМ', RED],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 38. lucky: a man was near who didn't walk past; the rule for adults — windows and balconies where there are toddlers: only with locks and grilles =====
const HEART = 'M 0,26 C -40,-6 -46,-34 -24,-44 C -10,-50 0,-40 0,-30 C 0,-40 10,-50 24,-44 C 46,-34 40,-6 0,26 Z';
export const C38: React.FC = () => {
	const n = 38;
	const h = useHost(n);
	const {f, g} = h;
	const near = w(n, 'рядом');
	const man = w(n, 'человек');
	const notp = w(n, 'не');
	const past = w(n, 'мимо');
	const rule = w(n, 'правило');
	const win = w(n, 'окна');
	const balc = w(n, 'балконы');
	const kids = w(n, 'малыши');
	const only = w(n, 'только');
	const locks = w(n, 'замками');
	const nets = w(n, 'сетками');
	const heroX = lerp(1250, 470, sstep(span(f, 0, man - 4)));
	const WX = [640, 960, 1280];
	const WY = [320, 540, 760];
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[near - 4, 'point'],
			[notp - 4, HEART_PT],
			[rule - 4, TEN],
			[win - 4, 'point'],
			[only - 4, RAISE],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[man + 4, {face: SMILE}],
		[past, {face: {...SMILE, eyes: 'closed'}, tilt: 5}],
		[rule + 4, {face: LISTEN}],
		[kids + 4, {face: WORRY}],
		[nets + 4, {face: {...TV_LOOK, brows: 'raised'}}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={7}
			goga={goga}
			screen={
				<Slide
					f={f}
					heads={[
						[2, 'ПОВЕЗЛО', GREEN],
						[rule - 2, 'ПРАВИЛО ДЛЯ ВЗРОСЛЫХ', BLUE_H],
					]}
					chip="ВИДЕО 7"
				>
					<Phase f={f} a={-10} b={rule - 2}>
						<rect x={160} y={180} width={600} height={680} fill="#e9dcc4" stroke={INK} strokeWidth={7} />
						{[300, 620].map((x) => [270, 470, 670].map((y) => <rect key={`${x},${y}`} x={x - 70} y={y - 60} width={140} height={120} fill={GLASS} stroke={INK} strokeWidth={5} />))}
						<rect x={210} y={520} width={190} height={18} fill={INK} />
						{[222, 262, 302, 342, 382].map((x) => (
							<line key={x} x1={x} y1={520} x2={x} y2={470} stroke={INK} strokeWidth={6} />
						))}
						<rect x={0} y={860} width={1920} height={50} fill="#c9c3b5" />
						{[0, 1, 2].map((k) => (
							<Pict key={k} x={((f * 6 + k * 640) % 2240) - 160} y={860} s={0.75} color="#9aa0a6" walk={f / 14 + k / 3} />
						))}
						<Pict x={heroX} y={860} s={0.85} color={BLUE_H} walk={f < man - 4 ? f / 12 : undefined} arms={f >= man - 2 ? 'up' : 'swing'} />
						<Pulse f={f} at={man - 2} x={470} y={740} r={150} color={GREEN} out={rule - 6} />
						{f >= past - 2 && (
							<g transform={`translate(470,${560 - 8 * Math.sin((f - past) / 4)}) scale(${1.6 * Math.min(1, sstep(c01((f - past + 2) / 8)) * 1.1)})`}>
								<path d={HEART} fill={RED} stroke={INK} strokeWidth={4} />
							</g>
						)}
					</Phase>
					<Phase f={f} a={rule - 4}>
						<rect x={460} y={190} width={1000} height={690} fill="#efe2c8" stroke={INK} strokeWidth={7} />
						{WX.map((x) =>
							WY.map((y) => (
								<g key={`${x},${y}`}>
									<rect x={x - 90} y={y - 75} width={180} height={150} fill={GLASS} stroke={INK} strokeWidth={6} />
									<line x1={x} y1={y - 75} x2={x} y2={y + 75} stroke={INK} strokeWidth={5} />
								</g>
							)),
						)}
						{[0, 2].map((c) => (
							<g key={c}>
								<rect x={WX[c] - 140} y={WY[1] + 50} width={280} height={30} fill="#9aa0a6" stroke={INK} strokeWidth={5} />
								{Array.from({length: 8}, (_, i) => (
									<line key={i} x1={WX[c] - 130 + i * 37} y1={WY[1] + 50} x2={WX[c] - 130 + i * 37} y2={WY[1] - 10} stroke={INK} strokeWidth={6} />
								))}
								<rect x={WX[c] - 140} y={WY[1] - 16} width={280} height={12} fill={INK} />
							</g>
						))}
						{WX.map((x, i) => WY.map((y, j) => <Pulse key={`${i}${j}`} f={f} at={win - 2 + (i + j) * 2} x={x} y={y} r={110} color="#ffb02e" out={balc - 6} />))}
						{[0, 2].map((c) => (
							<Pulse key={c} f={f} at={balc - 2} x={WX[c]} y={WY[1] + 30} r={170} color="#ffb02e" out={kids - 6} />
						))}
						<Kid x={WX[0] + 40} y={WY[1] + 44} s={0.55} o={vis(f, kids - 2)} />
						<Kid x={WX[1] - 30} y={WY[0] + 70} s={0.45} o={vis(f, kids + 2)} />
						{f >= locks - 2 &&
							[WY[0], WY[1]].map((y, i) => (
								<g key={i} transform={`translate(${WX[1] + 60},${y + 20}) scale(${Math.min(1, sstep(c01((f - locks + 2 - i * 3) / 8)) * 1.1)})`}>
									<Padlock x={0} y={0} s={0.9} />
								</g>
							))}
						{f >= nets - 2 &&
							[0, 2].map((c) => (
								<g key={c} opacity={sstep(c01((f - nets + 2) / 8))}>
									<rect x={WX[c] - 140} y={WY[1] - 90} width={280} height={170} fill="none" stroke={INK} strokeWidth={6} />
									{Array.from({length: 9}, (_, i) => (
										<line key={`v${i}`} x1={WX[c] - 140 + i * 35} y1={WY[1] - 90} x2={WX[c] - 140 + i * 35} y2={WY[1] + 80} stroke={INK} strokeWidth={4} opacity={0.7} />
									))}
									{Array.from({length: 6}, (_, i) => (
										<line key={`h${i}`} x1={WX[c] - 140} y1={WY[1] - 90 + i * 34} x2={WX[c] + 140} y2={WY[1] - 90 + i * 34} stroke={INK} strokeWidth={4} opacity={0.7} />
									))}
								</g>
							))}
						<Stamp f={f} at={nets + 6} x={1300} y={250} text="НЕ МОСКИТНАЯ!" size={62} rot={-6} />
					</Phase>
					<Says
						f={f}
						size={100}
						items={[
							[near - 4, 'РЯДОМ ОКАЗАЛСЯ ЧЕЛОВЕК'],
							[notp - 2, 'КОТОРЫЙ НЕ ПРОШЁЛ МИМО', GREEN],
							[win - 4, 'ОКНА И БАЛКОНЫ, ГДЕ ЕСТЬ МАЛЫШИ'],
							[only - 2, 'ТОЛЬКО С ЗАМКАМИ И СЕТКАМИ', GREEN],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 43. rule 8: a shark attacks — don't freeze; hit the nose, the eyes, the gills and get out of the water =====
export const C43: React.FC = () => {
	const n = 43;
	const h = useHost(n);
	const {f, g} = h;
	const ifs = w(n, 'если');
	const shark = w(n, 'акула');
	const att = w(n, 'нападает');
	const no = w(n, 'не');
	const hit = w(n, 'бей');
	const out = w(n, 'выбирайся');
	const sx = lerp(2500, 1220, easeOut(span(f, shark - 10, att + 8)));
	const SY = 640;
	const SS = 0.85;
	const P = (dx: number, dy: number): [number, number] => [sx + dx * SS, SY + dy * SS];
	const target = (at: number, p: [number, number], label: string, lx: number, ly: number) => {
		if (f < at) return null;
		const k = Math.min(1, sstep(c01((f - at) / 8)) * 1.1);
		return (
			<g>
				<g transform={`translate(${p[0]},${p[1]}) scale(${k}) rotate(${(f - at) * 2})`}>
					<circle cx={0} cy={0} r={58} fill="none" stroke={RED} strokeWidth={10} />
					<circle cx={0} cy={0} r={16} fill={RED} />
					{[0, 90, 180, 270].map((a) => (
						<line key={a} x1={0} y1={-84} x2={0} y2={-62} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a})`} />
					))}
				</g>
				<Say f={f} at={at} x={lx} y={ly} text={label} size={66} color={RED} />
			</g>
		);
	};
	const armR = armAt(
		1,
		f,
		[
			[0, RAISE],
			[shark - 4, 'point'],
			[no - 4, TEN],
			[hit - 4, {...RAISE, fist: true}],
			[out - 4, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[att, {face: SCARED, armL: G_GRIP_L, armR: G_GRIP_R, dy: 4}],
		[hit + 4, {face: {...TV_LOOK, brows: 'angry', mouth: 'tight'}, armR: G_UP_R}],
		[out + 4, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={8}
			goga={goga}
			screen={
				<Slide f={f} heads={[[2, 'ПРАВИЛО', RED]]} chip="ВИДЕО 8">
					<rect x={0} y={150} width={1920} height={160} fill="#cfe8f5" />
					<rect x={0} y={300} width={1920} height={780} fill="#3b8fd0" />
					<path d="M 0,300 Q 80,288 160,300 T 320,300 T 480,300 T 640,300 T 800,300 T 960,300 T 1120,300 T 1280,300 T 1440,300 T 1600,300 T 1760,300 T 1920,300" stroke="#e6f4fb" strokeWidth={8} fill="none" />
					<path d="M 0,250 L 300,250 Q 420,300 560,345 L 0,345 Z" fill="#f0d9a0" stroke={INK} strokeWidth={5} />
					<Shark x={sx} y={SY} s={SS} jaw={ez(f, att - 2, 10) * (1 - 0.6 * ez(f, hit, 10))} />
					{target(w(n, 'носу') - 2, P(-450, 15), 'НОС', 760, 800)}
					{target(w(n, 'глазам') - 2, P(-300, -38), 'ГЛАЗА', 965, 450)}
					{target(w(n, 'жабрам') - 2, P(-94, 10), 'ЖАБРЫ', 1200, 820)}
					<Go
						f={f}
						at={out - 2}
						pts={[
							[640, 430],
							[420, 340],
							[260, 290],
						]}
						w={16}
						head={36}
					/>
					<Pict x={190} y={280} s={0.5} o={vis(f, out + 6)} arms="up" />
					<Mark f={f} at={out + 10} x={330} y={215} ok r={36} />
					<Says
						f={f}
						size={100}
						items={[
							[ifs - 4, 'ЕСЛИ АКУЛА НАПАДАЕТ'],
							[no - 2, 'НЕ ЗАМИРАЙ!', RED],
							[hit - 2, 'БЕЙ ПО НОСУ, ГЛАЗАМ И ЖАБРАМ', RED],
							[out - 2, 'И ВЫБИРАЙСЯ ИЗ ВОДЫ', GREEN],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 48. what saved Адриан: the life vest pushed him up; the rule — on the water, always in a vest, even «just for a ride» by the shore =====
export const C48: React.FC = () => {
	const n = 48;
	const h = useHost(n);
	const {f, g} = h;
	const up = w(n, 'наверх');
	const push = w(n, 'вытолкнул');
	const vest = w(n, 'спасательный');
	const rule = w(n, 'правило');
	const onw = wNth(n, 'на', 1);
	const always = w(n, 'всегда');
	const even = w(n, 'даже');
	const shore = w(n, 'у');
	const sy = lerp(880, 300, easeOut(span(f, up - 2, push + 14)));
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[up - 4, RAISE],
			[vest - 4, 'point'],
			[rule - 4, TEN],
			[even - 4, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: TV_LOOK}],
		[push + 4, {face: WOW, armL: G_CHEEK_L, armR: G_CHEEK_R}],
		[rule + 4, {face: LISTEN}],
		[shore, {face: SMILE, armR: G_UP_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={9}
			goga={goga}
			screen={
				<Slide
					f={f}
					heads={[
						[2, 'ЧТО СПАСЛО АДРИАНА', BLUE_H],
						[rule - 2, 'ПРАВИЛО', RED],
					]}
					chip="ВИДЕО 9"
				>
					<Phase f={f} a={-10} b={rule - 2}>
						<rect x={0} y={150} width={1920} height={180} fill="#d6dcdd" />
						<rect x={0} y={330} width={1920} height={750} fill="#3a646d" />
						<ellipse cx={1250} cy={1060 + f * 0.6} rx={560} ry={170} fill="#1f3338" />
						{[-1, 1].map((sd) =>
							[0, 1, 2].map((k) => {
								const yv = sy + 140 - ((f * 7 + k * 60) % 180);
								return (
									<path
										key={`${sd}${k}`}
										d={`M ${860 + sd * 150 - 22},${yv + 12} L ${860 + sd * 150},${yv - 10} L ${860 + sd * 150 + 22},${yv + 12}`}
										stroke="#fff"
										strokeWidth={10}
										fill="none"
										opacity={0.7}
										strokeLinecap="round"
									/>
								);
							}),
						)}
						<g transform={`translate(860,${sy})`}>
							<line x1={-30} y1={-100} x2={-70} y2={-200} stroke={SKIN} strokeWidth={22} strokeLinecap="round" />
							<line x1={30} y1={-100} x2={70} y2={-200} stroke={SKIN} strokeWidth={22} strokeLinecap="round" />
							<line x1={-18} y1={-10} x2={-30} y2={90} stroke="#2c3440" strokeWidth={26} strokeLinecap="round" />
							<line x1={18} y1={-10} x2={30} y2={90} stroke="#2c3440" strokeWidth={26} strokeLinecap="round" />
							<rect x={-46} y={-120} width={92} height={120} rx={22} fill={ORANGE} stroke={INK} strokeWidth={6} />
							<rect x={-46} y={-70} width={92} height={14} fill="#2b2d33" />
							<circle cx={0} cy={-160} r={36} fill={SKIN} stroke={INK} strokeWidth={5} />
							<path d="M -36,-166 Q -34,-198 0,-198 Q 34,-198 36,-166 Q 10,-182 -36,-166 Z" fill={HAIR} />
						</g>
						<path d="M 0,330 Q 80,318 160,330 T 320,330 T 480,330 T 640,330 T 800,330 T 960,330 T 1120,330 T 1280,330 T 1440,330 T 1600,330 T 1760,330 T 1920,330" stroke="#e6f4fb" strokeWidth={8} fill="none" />
						<Pulse f={f} at={vest - 2} x={860} y={sy - 60} r={110} color={YEL} />
					</Phase>
					<Phase f={f} a={rule - 4} b={even - 2}>
						<g transform={`translate(800,560) scale(${Math.min(1, sstep(c01((f - rule + 4) / 10)) * 1.06)})`}>
							<Vest x={0} y={0} s={1.05} />
						</g>
						<Stamp f={f} at={always - 2} x={1360} y={520} text="ВСЕГДА" color={GREEN} size={110} rot={8} />
					</Phase>
					<Phase f={f} a={even - 4}>
						<rect x={0} y={150} width={1920} height={270} fill="#d9f0fb" />
						<rect x={0} y={420} width={1920} height={660} fill="#3b8fd0" />
						<path d="M 0,380 L 360,380 Q 470,440 560,1080 L 0,1080 Z" fill="#f0d9a0" stroke={INK} strokeWidth={5} />
						<Kayaker x={1040} y={600} s={0.85} t={f / 30} />
						<Mark f={f} at={shore - 4} x={1040} y={290} ok r={56} />
					</Phase>
					<Says
						f={f}
						size={100}
						items={[
							[up - 4, 'НАВЕРХ ЕГО ВЫТОЛКНУЛ'],
							[vest - 2, 'СПАСАТЕЛЬНЫЙ ЖИЛЕТ', GREEN],
							[onw - 2, 'НА ВОДЕ — ВСЕГДА В ЖИЛЕТЕ', GREEN],
							[even - 4, 'ДАЖЕ ЕСЛИ «ПРОСТО ПОКАТАТЬСЯ»'],
							[shore - 4, 'У БЕРЕГА — ТОЖЕ', GREEN],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 49. nine videos — and almost everywhere luck is half a second in which a man managed to do something: jump out, lie down, not walk past =====
const GRID_X = [470, 960, 1450];
const GRID_Y = [300, 540, 780];
export const C49: React.FC = () => {
	const n = 49;
	const h = useHost(n);
	const {f, g} = h;
	const nine = w(n, 'девять');
	const almost = w(n, 'почти');
	const luck = w(n, 'везение');
	const half = w(n, 'полсекунды');
	const which = w(n, 'которые');
	const jump = w(n, 'выскочить');
	const lie = w(n, 'лечь');
	const notp = w(n, 'не');
	const over = vis(f, luck - 4, jump - 4, 8);
	const lit = (i: number) => (i === 4 ? vis(f, jump - 2) : i === 5 ? vis(f, lie - 2) : i === 7 ? vis(f, notp - 2) : 0);
	const dimAll = vis(f, jump - 4, 1e9, 8);
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[almost - 4, 'point'],
			[half - 6, TEN],
			[which - 4, SPREAD],
			[jump - 4, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: GLUED, blink: 0}],
		[half, {face: {...GLUED, mouth: 'o'}, blink: 0}],
		[jump, {face: GLUED, blink: 0, armR: G_CHIN_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={9}
			goga={goga}
			screen={
				<Slide
					f={f}
					heads={[
						[2, 'ДЕВЯТЬ ВИДЕО', INK],
						[luck - 4, 'ВЕЗЕНИЕ — ЭТО ПОЛСЕКУНДЫ', RED],
						[jump - 4, 'ЗА КОТОРЫЕ ЧЕЛОВЕК УСПЕЛ…', GREEN],
					]}
				>
					{Array.from({length: 9}, (_, k) => {
						const i = k + 1;
						const at = nine - 2 + k * 2;
						if (f < at) return null;
						const l = lit(i);
						return (
							<CaseTile
								key={i}
								i={i}
								x={GRID_X[k % 3]}
								y={GRID_Y[Math.floor(k / 3)]}
								s={0.8 * Math.min(1, sstep(c01((f - at) / 8)) * 1.06) * (1 + 0.06 * l)}
								dim={dimAll * (l > 0 ? 0 : 1)}
								lit={l}
								label={i === 4 ? 'ВЫСКОЧИЛ' : i === 5 ? 'ЛЁГ' : i === 7 ? 'НЕ ПРОШЁЛ МИМО' : undefined}
							/>
						);
					})}
					{over > 0 && (
						<g opacity={over}>
							<rect x={0} y={150} width={1920} height={930} fill={PAPER} opacity={0.92} />
							<Stopwatch x={960} y={540} s={0.95} turn={0.5 * ez(f, half - 2, 14)} label={f >= half + 6 ? '0,5 С' : undefined} />
						</g>
					)}
					<Says
						f={f}
						y={975}
						size={92}
						items={[
							[almost - 4, 'И ПОЧТИ ВЕЗДЕ ВЕЗЕНИЕ —'],
							[half - 4, 'ЭТО ПОЛСЕКУНДЫ', RED],
							[which - 4, 'ЗА КОТОРЫЕ ЧЕЛОВЕК УСПЕЛ ЧТО-ТО СДЕЛАТЬ'],
							[jump - 2, 'ВЫСКОЧИТЬ ИЗ КАБИНЫ', GREEN],
							[lie - 2, 'ЛЕЧЬ', GREEN],
							[notp - 2, 'НЕ ПРОЙТИ МИМО', GREEN],
						]}
					/>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 50. luck can come to anyone — the rules can be known in advance; remember at least one of the nine; may you be lucky =====
const RULES: [string, string][] = [
	['АВАРИЙКА —', 'И ЗА ОГРАЖДЕНИЕ'],
	['НА ТРОТУАРЕ —', 'ПОДАЛЬШЕ ОТ КРАЯ'],
	['НЕ СТОЙ', 'ПОД СКАЛОЙ'],
	['С ПЕРЕЕЗДА — К ПОЕЗДУ,', 'ПРОЧЬ ОТ ПУТЕЙ'],
	['РЕЛЬСЫ —', 'НЕ ДОРОЖКА'],
	['ГРЕМИТ ГРОМ —', 'ИДИ В ДОМ'],
	['ОКНА У МАЛЫШЕЙ —', 'С ЗАМКАМИ'],
	['АКУЛА —', 'БЕЙ В НОС И ГЛАЗА'],
	['НА ВОДЕ —', 'В ЖИЛЕТЕ'],
];
const RuleChip: React.FC<{i: number; x: number; y: number; s: number; lit: number}> = ({i, x, y, s, lit}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{lit > 0 && <rect x={-296} y={-116} width={592} height={232} rx={34} fill="none" stroke="#ffd34a" strokeWidth={16} opacity={lit} />}
		<rect x={-280} y={-100} width={560} height={200} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
		<circle cx={-210} cy={0} r={44} fill={RED} />
		<text x={-210} y={17} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={48} fill="#fff">
			{i + 1}
		</text>
		{RULES[i].map((line, k) => (
			<text key={k} x={-150} y={k ? 52 : -14} fontFamily={HEAVY} fontWeight={900} fontSize={Math.min(46, 400 / textEm(line))} fill={k ? GREEN : INK}>
				{line}
			</text>
		))}
	</g>
);
export const C50: React.FC = () => {
	const n = 50;
	const h = useHost(n);
	const {f, g} = h;
	const each = w(n, 'каждому');
	const rules = w(n, 'правила');
	const rem = w(n, 'запомни');
	const of9 = w(n, 'девяти');
	const may = w(n, 'пусть');
	const spin = f < rem ? -1 : Math.floor((Math.min(f, of9) - rem) / 3) % 9;
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[rules - 4, 'point'],
			[rem - 4, TEN],
			[may - 6, RAISE],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: {...GLUED, mouth: 'smile'}, blink: 0}],
		[rem + 4, {face: {...GLUED, mouth: 'flat'}, blink: 0, armR: G_CHIN_R}],
		[may, {face: {...GLUED, mouth: 'smile'}, blink: 0}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={h.k}
			pins={9}
			goga={goga}
			screen={
				<Slide
					f={f}
					heads={[
						[2, 'ПОВЕЗТИ МОЖЕТ КАЖДОМУ', GREEN],
						[rules - 4, 'ПРАВИЛА МОЖНО ЗНАТЬ ЗАРАНЕЕ', BLUE_H],
						[may - 4, 'ПУСТЬ ТЕБЕ ВЕЗЁТ!', GREEN],
					]}
				>
					<Phase f={f} a={-10} b={rules - 2}>
						<Clover x={960} y={470} s={1.1} rot={Math.sin(f / 16) * 8} />
						{Array.from({length: 9}, (_, k) => {
							const at = each - 6 + k * 2;
							return f < at ? null : <Pict key={k} x={160 + k * 200} y={940} s={0.62 * Math.min(1, sstep(c01((f - at) / 6)) * 1.08)} color={CAR_COLORS[k % CAR_COLORS.length]} />;
						})}
					</Phase>
					<Phase f={f} a={rules - 4} b={may - 2}>
						{RULES.map((_, i) => {
							const at = rules - 2 + i * 3;
							if (f < at) return null;
							return <RuleChip key={i} i={i} x={355 + (i % 3) * 605} y={290 + Math.floor(i / 3) * 240} s={Math.min(1, sstep(c01((f - at) / 8)) * 1.06)} lit={spin === i ? 1 : 0} />;
						})}
						<Say f={f} at={rem - 4} y={975} text="ЗАПОМНИ ХОТЯ БЫ ОДНО" size={92} />
					</Phase>
					<Phase f={f} a={may - 4}>
						<Clover x={960} y={560} s={1.6} rot={(f - may) * 1.5} />
						{Array.from({length: 10}, (_, i) => {
							const a = (i / 10) * Math.PI * 2 + f / 30;
							const r = 420 + 30 * Math.sin(f / 5 + i);
							return (
								<path
									key={i}
									d="M 0,-26 L 7,-7 L 26,0 L 7,7 L 0,26 L -7,7 L -26,0 L -7,-7 Z"
									transform={`translate(${960 + Math.cos(a) * r},${560 + Math.sin(a) * r * 0.62}) scale(${1 + 0.3 * Math.sin(f / 4 + i)})`}
									fill="#ffd34a"
									stroke={INK}
									strokeWidth={3}
								/>
							);
						})}
					</Phase>
				</Slide>
			}
		>
			<Host h={h} armR={armR} />
		</Page>
	);
};

// ============================================================ 51. which video scared you most? Write in the comments. Гога — you didn't forget to blink? =====
export const C51: React.FC = () => {
	const n = 51;
	const h = useHost(n);
	const {f, g} = h;
	const which = w(n, 'какое');
	const write = w(n, 'пиши');
	const gg = w(n, 'гога');
	const blinkW = w(n, 'моргать');
	const forgot = w(n, 'забыл');
	const z = 1 + 1.0 * sstep(span(f, gg - 4, gg + 12));
	const cam = {s: z, cx: Math.min(960 + (GX - 60 - 960) * (z - 1), 1920 - 960 / z), cy: 540 - 20 * (z - 1)};
	const tb = f - (forgot + 4);
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[write - 4, 'point'],
			[gg - 4, PRESENT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: GLUED, blink: 0}],
		[write + 6, {face: {...GLUED, mouth: 'smile'}, blink: 0}],
		[blinkW + 4, {face: {...GLUED, mouth: 'o'}, blink: 0, armL: G_GRIP_L, armR: G_GRIP_R}],
		[forgot + 4, {face: {eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.8, -0.1]}, armR: G_HEAD_R}],
	]);
	if (tb >= 0) goga.blink = tb < 24 ? Math.max(0, 1 - Math.abs((tb % 8) - 3) / 3) : undefined;
	return (
		<Page
			n={n}
			f={f}
			pins={9}
			goga={goga}
			cam={z > 1.001 ? cam : undefined}
			screen={
				<Slide f={f} heads={[[2, 'КАКОЕ ВИДЕО НАПУГАЛО ТЕБЯ БОЛЬШЕ ВСЕГО?', RED]]}>
					{Array.from({length: 9}, (_, k) => {
						const at = which + 6 + k * 2;
						return f < at ? null : <CaseTile key={k} i={k + 1} x={520 + (k % 3) * 440} y={300 + Math.floor(k / 3) * 220} s={0.7 * Math.min(1, sstep(c01((f - at) / 8)) * 1.06)} />;
					})}
					{f >= write - 2 && (
						<g>
							<rect x={0} y={150} width={1920} height={930} fill={PAPER} opacity={0.55 * sstep(c01((f - write + 2) / 6))} />
							<g opacity={c01((gg + 2 - f) / 6)} transform={`translate(960,500) scale(${1.3 * Math.min(1, sstep(c01((f - write + 2) / 8)) * 1.06)})`}>
								<Bubble x={0} y={0} text="1 … 9 ?" />
							</g>
						</g>
					)}
					<Says f={f} size={100} end={gg - 4} items={[[write - 2, 'ПИШИ В КОММЕНТАРИЯХ', GREEN]]} />
				</Slide>
			}
			html={f < forgot + 4 && <Sticker f={f} at={blinkW - 2} x={GX - 160} y={330} text="НЕ МОРГАЕТ" bg={RED} size={40} rot={-4} />}
		>
			<Host h={h} armR={armR} look={f < gg ? [0.7, -0.2] : [0.9, 0.05]} />
		</Page>
	);
};

// ============================================================ 52. subscribe so as not to miss a new video; early access in the ТГК, the link in the profile =====
const BELL = 'M -34,22 Q -34,-34 0,-40 Q 34,-34 34,22 L 44,34 L -44,34 Z';
const EARLY = 'РАННИЙ ДОСТУП — В ТГК';
// the biggest font size (up to max) at which the text stays within width
const fitSize = (text: string, width: number, max: number) => Math.min(max, width / textEm(text));
export const C52: React.FC = () => {
	const n = 52;
	const h = useHost(n);
	const {f, g} = h;
	const sub = w(n, 'подпишись');
	const click = w(n, 'пропустить');
	const fresh = w(n, 'новое');
	const early = w(n, 'ранний');
	const link = w(n, 'ссылка');
	const prof = w(n, 'профиле');
	const bye = prof + 14;
	const done = f >= click;
	const btnText = done ? 'ВЫ ПОДПИСАНЫ' : 'ПОДПИСАТЬСЯ';
	const cur = sstep(span(f, sub + 4, click));
	const ring = done ? Math.sin((f - click) / 1.6) * 18 * Math.max(0, 1 - (f - click) / 40) : 0;
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[sub - 4, PRESENT],
			[early - 4, RAISE],
			[bye, 'wave'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SMILE}],
		[click, {face: {...SMILE, brows: 'raised'}}],
		[bye, {face: SMILE, armR: G_UP_R, tilt: 6}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={9}
			goga={goga}
			screen={
				<Slide f={f}>
					{f >= sub - 2 && (
						<g transform={`translate(960,330) scale(${Math.min(1, sstep(c01((f - sub + 2) / 8)) * 1.06) * (f >= click && f < click + 5 ? 0.93 : 1)})`}>
							<rect x={-560} y={-110} width={1120} height={220} rx={60} fill={done ? '#5a5f66' : RED} stroke={INK} strokeWidth={6} />
							<g transform={`translate(-450,-4) rotate(${ring})`}>
								<path d={BELL} fill="#fff" />
								<circle cx={0} cy={46} r={12} fill="#fff" />
							</g>
							<text x={70} y={fitSize(btnText, 820, 88) * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={fitSize(btnText, 820, 88)} fill="#fff">
								{btnText}
							</text>
						</g>
					)}
					{f >= sub + 2 && f < click + 24 && <Cursor x={lerp(1600, 1120, cur)} y={lerp(860, 360, cur)} press={f >= click && f < click + 5 ? 1 : 0} />}
					{f >= fresh - 4 && f < early - 4 && (
						<g transform={`translate(${lerp(2300, 1500, easeOut(span(f, fresh - 4, fresh + 8)))},620)`}>
							<rect x={-360} y={-80} width={720} height={160} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
							<path d={BELL} fill={RED} transform="translate(-282,-6) scale(0.9)" />
							<text x={62} y={fitSize('НОВОЕ ВИДЕО', 500, 58) * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={fitSize('НОВОЕ ВИДЕО', 500, 58)} fill={INK}>
								НОВОЕ ВИДЕО
							</text>
						</g>
					)}
					{f >= early - 4 && (
						<g transform={`translate(960,690) scale(${Math.min(1, sstep(c01((f - early + 4) / 8)) * 1.06)}) rotate(-2)`}>
							<rect x={-770} y={-95} width={1540} height={190} rx={44} fill="#2aa3e0" stroke={INK} strokeWidth={6} />
							<path d="M -700,-6 L -580,-50 L -610,46 L -630,10 Z" fill="#fff" />
							<text x={95} y={fitSize(EARLY, 1180, 84) * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={fitSize(EARLY, 1180, 84)} fill="#fff">
								{EARLY}
							</text>
						</g>
					)}
					<Say f={f} at={link - 4} y={900} text="ССЫЛКА В ПРОФИЛЕ" size={90} />
				</Slide>
			}
		>
			<Host h={h} armR={armR} look={f < early ? [0.7, -0.2] : [0.3, 0]} />
		</Page>
	);
};

export const CHOBI_SHOTS: Record<number, React.FC | undefined> = {
	3: C03,
	4: C04,
	9: C09,
	14: C14,
	18: C18,
	23: C23,
	28: C28,
	32: C32,
	38: C38,
	43: C43,
	48: C48,
	49: C49,
	50: C50,
	51: C51,
	52: C52,
};
