// Чоби's own pages in «Каково это — утонуть»: the intro and the numbers (300 000 a year, 30 an hour); Frank Pia's 20–60
// seconds; what alcohol does and «выпил — не купайся»; a broken neck: conscious but unable to move; panic eats strength
// and air — the body floats by itself, the lungs are a float; «держись на воде, чтобы жить»; unconscious, the heart
// still beats, the brain dies in 4–6 minutes; minutes under the water, seconds on the surface; one adult watching,
// without the phone, a vest and not armbands; first aid (112, on the back, the head back, five breaths, 30 presses and 2
// breaths, not over the knee, to the doctor anyway); the rules with Гога; the question; «подпишись».
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {Choby, type ArmSpec} from '../components/Choby';
import {HEAVY} from '../components/Overlays';
import {armAt, FEET, HX, INK, len, Line, mirror, Page, PRESENT, S, SHRUG, Stand, TEN, Title, useHost} from './chobiKit';
import {arm, BeerCan, Friend, LifeRing, RED, Stopwatch, YEL, You} from './kit';
import {w} from './voice';

const BLUE = '#2f86e0';
const GREEN = '#3aa86a';
const ORANGE = '#f08a2a';
const GX = 1720; // Гога on the page (the same spot on every page)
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
const spaced = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const Shadow: React.FC<{x: number; r?: number}> = ({x, r = 104}) => <ellipse cx={x} cy={FEET + 6} rx={r} ry={14} fill="#000" opacity={0.09} />;
// Гога on the page, in his swim shorts
const Goga: React.FC<{
	g: number;
	x?: number;
	s?: number;
	face?: React.ComponentProps<typeof You>['face'];
	armL?: React.ComponentProps<typeof You>['armL'];
	armR?: React.ComponentProps<typeof You>['armR'];
	walk?: number;
	tilt?: number;
	brain?: number;
	outer?: React.ReactNode;
}> = ({g, x = GX, s = 0.8, face, armL, armR, walk, tilt, brain, outer}) => (
	<>
		<Shadow x={x} />
		<You x={x} y={FEET} s={s} f={g} outfit="none" walk={walk} tilt={tilt} face={face} armL={armL} armR={armR} brain={brain} outer={outer} />
	</>
);
// bubbles rising on the page (blue rings: the page is white)
const PageBubbles: React.FC<{g: number; x0: number; x1: number; n?: number}> = ({g, x0, x1, n = 10}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const per = 120 + ((i * 37) % 80);
			const t = ((g + i * 41) % per) / per;
			const x = x0 + ((i * 173) % (x1 - x0)) + Math.sin((g + i * 30) / 14) * 12;
			return <circle key={i} cx={x} cy={820 - t * 640} r={8 + (i % 4) * 4} fill="none" stroke="#9fd0ee" strokeWidth={4} opacity={0.7 * (1 - t)} />;
		})}
	</g>
);
// the friend lying on his back on the page floor, the head to the left (shots 56–60); up 0…1 — he gets up again
const PX = 1640;
const Patient: React.FC<{g: number; up?: number; jaw?: number; look?: [number, number]}> = ({g, up = 0, jaw = 0.05, look = [0, -1]}) => (
	<g>
		<ellipse cx={PX - 220 * (1 - up)} cy={FEET + 6} rx={240 * (1 - up) + 90 * up} ry={14} fill="#000" opacity={0.09} />
		<g transform={`rotate(${-90 * (1 - up)} ${PX} ${FEET - 50 * (1 - up)})`}>
			<Friend x={PX} y={FEET - 50 * (1 - up)} s={0.6} f={g} jaw={jaw} blink={up > 0.5 ? 0 : 1} look={look} armL={arm([-110, -330], [-120, -240])} armR={arm([110, -330], [120, -240])} />
		</g>
	</g>
);
// where the patient's chest and mouth are while he lies (page coordinates)
const CHEST: [number, number] = [PX - 0.6 * 330, FEET - 50 - 30];
const MOUTH: [number, number] = [PX - 0.6 * 505, FEET - 50 - 20];

// ============================================================ 3. «Я — Чоби»: how it feels to drown, second by second; why they drown in silence =====
export const C03: React.FC = () => {
	const n = 3;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const t = w(n, 'каково') - 6;
	const feel = w(n, 'чувствует') - 6;
	const sec = w(n, 'секунда') - 6;
	const why = w(n, 'почему') - 6;
	const go = w(n, 'поехали') - 6;
	const armR = armAt(
		1,
		f,
		[
			[0, 'wave'],
			[t - 8, PRESENT],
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
					<Title f={f} at={t} x={1290} y={200} size={66} text="КАКОВО ЭТО —" />
					<Title f={f} at={t + 10} x={1290} y={310} size={120} color={BLUE} text="УТОНУТЬ" />
					{f >= feel && <div style={html(1290, 500, pop(f, feel, 11), {...pill(BLUE), fontSize: 38})}>ЧТО ЧУВСТВУЕШЬ ПОД ВОДОЙ</div>}
					{f >= sec && <div style={html(1290, 590, pop(f, sec, 11), {...pill(INK), fontSize: 38})}>⏱ СЕКУНДА ЗА СЕКУНДОЙ</div>}
					{f >= why && <div style={html(1290, 680, pop(f, why, 11), {...pill(RED), fontSize: 38})}>ПОЧЕМУ ТОНУТ МОЛЧА</div>}
				</>
			}
		>
			<PageBubbles g={g} x0={920} x1={1860} />
			{f >= t + 10 && (
				<path
					d={`M 1000,392 ${Array.from({length: 15}, (_, i) => `Q ${1000 + i * 40 + 20},${392 + (i % 2 ? 14 : -14)} ${1000 + (i + 1) * 40},392`).join(' ')}`}
					stroke={BLUE}
					strokeWidth={9}
					fill="none"
					strokeLinecap="round"
					opacity={interpolate(f, [t + 10, t + 20], [0, 1], clamp)}
				/>
			)}
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < t ? [0.1, 0.1] : [0.75, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 4. the numbers: about 300 000 a year in the world — about 30 every hour =====
export const C04: React.FC = () => {
	const n = 4;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const nums = w(n, 'цифры') - 6;
	const big = w(n, 'трёхсот') - 8;
	const hour = w(n, 'тридцать') - 6;
	const cnt = Math.round(interpolate(f, [big, big + 30], [0, 300000], {...clamp, easing: Easing.out(Easing.cubic)}) / 1000) * 1000;
	const shown = Math.min(30, Math.max(0, Math.floor((f - hour) / 1.5)));
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Title f={f} at={nums} x={1250} y={160} size={58} text="ЦИФРЫ" />
					{f >= big && <div style={html(1250, 300, pop(f, big, 12), {fontSize: 120, color: BLUE})}>≈ {spaced(cnt)}</div>}
					{f >= big + 8 && <div style={html(1250, 400, pop(f, big + 8, 11), {fontSize: 38, color: INK})}>ТОНУТ В МИРЕ КАЖДЫЙ ГОД</div>}
					{f >= hour && <div style={html(1250, 770, pop(f, hour, 11), {...pill(RED), fontSize: 40})}>≈ 30 ЧЕЛОВЕК КАЖДЫЙ ЧАС</div>}
				</>
			}
		>
			{/* thirty little people, one after another */}
			{Array.from({length: shown}).map((_, i) => {
				const x = 1000 + (i % 10) * 56;
				const y = 500 + Math.floor(i / 10) * 72;
				return (
					<g key={i} transform={`translate(${x},${y})`}>
						<circle cx={0} cy={-26} r={13} fill={BLUE} />
						<path d="M -18,14 C -18,-6 -10,-12 0,-12 C 10,-12 18,-6 18,14 Z" fill={BLUE} />
					</g>
				);
			})}
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[big, TEN],
							[hour, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 10. Frank Pia: on the surface 20–60 seconds — then quietly under =====
export const C10: React.FC = () => {
	const n = 10;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const pia = w(n, 'пиа') - 8;
	const video = w(n, 'видеозаписи') - 6;
	const range = w(n, 'двадцать') - 6;
	const quiet = w(n, 'тихо') - 6;
	const sink = interpolate(f, [quiet, quiet + 30], [0, 1], clamp);
	const SX = 1060;
	const SY = 300;
	const SW = 460;
	const SH = 280;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= pia && <div style={html(1300, 150, pop(f, pia, 11), {...pill(INK), fontSize: 40})}>ФРЭНК ПИА · СПАСАТЕЛЬ</div>}
					{f >= video && <div style={html(SX + SW / 2, SY + SH + 50, pop(f, video, 11), {fontSize: 30, color: '#6a7280'})}>ЗАПИСИ НАСТОЯЩИХ УТОПЛЕНИЙ</div>}
					{f >= range && <div style={html(1700, 670, pop(f, range, 11), {fontSize: 54, color: RED})}>20–60 СЕК</div>}
					{f >= quiet && <div style={html(SX + SW / 2, 760, pop(f, quiet, 11), {...pill(BLUE), fontSize: 36})}>…И ТИХО УХОДИТ ПОД ВОДУ</div>}
				</>
			}
		>
			{f >= video && (
				<g transform={`translate(${SX},${SY}) scale(${pop(f, video, 11)})`}>
					<rect x={-14} y={-14} width={SW + 28} height={SH + 28} rx={22} fill={INK} />
					<clipPath id="c10scr">
						<rect x={0} y={0} width={SW} height={SH} rx={10} />
					</clipPath>
					<g clipPath="url(#c10scr)">
						<rect x={0} y={0} width={SW} height={SH} fill="#bfe3f5" />
						<rect x={0} y={150} width={SW} height={SH} fill="#3d8bb8" />
						{/* a head at the water, then under it */}
						<g transform={`translate(${SW / 2},${150 + sink * 130 + Math.sin(g / 8) * 5 * (1 - sink)})`}>
							<circle cx={0} cy={-8} r={34} fill="#efe6d4" />
							<circle cx={-12} cy={-14} r={7} fill={INK} />
							<circle cx={12} cy={-14} r={7} fill={INK} />
						</g>
						<rect x={0} y={150} width={SW} height={SH} fill="#3d8bb8" opacity={0.55} />
						<line x1={0} y1={150} x2={SW} y2={150} stroke="#fff" strokeWidth={4} />
						{sink > 0.6 && <ellipse cx={SW / 2} cy={150} rx={60 + sink * 40} ry={8} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - sink * 0.6} />}
					</g>
					<circle cx={30} cy={26} r={9} fill={RED} opacity={(g >> 4) % 2 ? 1 : 0.3} />
				</g>
			)}
			{f >= range && <Stopwatch x={1700} y={470} r={105} t={interpolate(f, [range, range + 40], [0.33, 1], clamp)} color={RED} />}
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[video, PRESENT],
							[range, TEN],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// Гога's arm with a can of beer
const CAN_ARM: ArmSpec = arm([118, -346], [130, -440], {fist: true, item: <BeerCan s={1.2} open />, itemAng: 180});
// ============================================================ 13. alcohol: slower, clumsier, «stronger than he is» — and too far out =====
export const C13: React.FC = () => {
	const n = 13;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const slow = w(n, 'замедляет') - 6;
	const exact = w(n, 'точно') - 6;
	const strong = w(n, 'сильнее') - 6;
	const far = w(n, 'дальше') - 6;
	const G = gogaIn(f, 0, GX);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					<Title f={f} at={4} x={1180} y={160} size={64} color={RED} text="АЛКОГОЛЬ" />
					<Line f={f} at={slow} x={830} y={290} size={36} ok={false} text="РЕАКЦИЯ МЕДЛЕННЕЕ" />
					<Line f={f} at={exact} x={830} y={385} size={36} ok={false} text="ДВИЖЕНИЯ НЕТОЧНЫЕ" />
					<Line f={f} at={strong} x={830} y={480} size={36} ok={false} text="КАЖЕТСЯ, ЧТО ТЫ СИЛЬНЕЕ" />
					<Line f={f} at={far} x={830} y={575} size={36} ok={false} text="ЗАПЛЫВАЕШЬ СЛИШКОМ ДАЛЕКО" />
				</>
			}
		>
			<Goga
				g={g}
				x={G.x}
				walk={G.walk}
				face={f >= strong ? {eyes: 'narrow', mouth: 'smile', brows: 'raised', look: [-0.6, 0]} : {eyes: 'open', mouth: 'smile', brows: 'neutral', look: [-0.6, 0]}}
				armR={CAN_ARM}
				armL={f >= strong ? arm([-130, -430], [-110, -520], {fist: true}) : 'down'}
			/>
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[slow, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 14. 30–70 % of drowned adults had alcohol in the blood: drank — do not swim =====
export const C14: React.FC = () => {
	const n = 14;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const pct = w(n, 'тридцати') - 6;
	const blood = w(n, 'крови') - 6;
	const rule = w(n, 'выпил') - 6;
	const lo = interpolate(f, [pct, pct + 16], [0, 0.3], clamp);
	const hi = interpolate(f, [pct + 6, pct + 26], [0, 0.7], clamp);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= pct && <div style={html(1190, 230, pop(f, pct, 12), {fontSize: 130, color: RED})}>30–70 %</div>}
					{f >= pct + 6 && <div style={html(1190, 340, pop(f, pct + 6, 11), {fontSize: 34, color: INK})}>УТОНУВШИХ ВЗРОСЛЫХ</div>}
					{f >= blood && <div style={html(1190, 390, pop(f, blood, 11), {fontSize: 34, color: INK})}>— С АЛКОГОЛЕМ В КРОВИ</div>}
					{f >= rule && (
						<div style={html(1190, 650, pop(f, rule, 12), {background: RED, color: '#fff', border: '8px solid #fff', outline: `6px solid ${RED}`, borderRadius: 24, padding: '14px 36px', fontSize: 54})}>
							ВЫПИЛ — НЕ КУПАЙСЯ
						</div>
					)}
				</>
			}
		>
			{/* the range on a bar 0…100 % */}
			{f >= pct && (
				<g>
					<rect x={900} y={460} width={580} height={36} rx={18} fill="#eceef2" />
					<rect x={900 + 580 * lo} y={460} width={Math.max(0, 580 * (hi - lo))} height={36} rx={18} fill={RED} opacity={0.85} />
					<text x={900} y={530} fontFamily={HEAVY} fontWeight={900} fontSize={26} fill="#9aa0aa">
						0
					</text>
					<text x={1480} y={530} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={26} fill="#9aa0aa">
						100 %
					</text>
				</g>
			)}
			<Goga g={g} face={f >= rule ? {eyes: 'open', mouth: 'tight', brows: 'worried', look: [-0.6, 0.2]} : {eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.6, 0]}} armR={f >= rule ? 'down' : CAN_ARM} />
			{f >= rule && (
				<g transform={`translate(${GX - 170},${FEET - 18}) rotate(90)`}>
					<BeerCan s={1} />
				</g>
			)}
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[rule, 'point'],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 17. a broken neck: conscious, but no arm or leg moves — he drowns right by the shore =====
export const C17: React.FC = () => {
	const n = 17;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const mind = w(n, 'сознании') - 6;
	const arms = w(n, 'рукой') - 6;
	const legs = w(n, 'ногой') - 6;
	const shore = w(n, 'берега') - 6;
	const X = 1250;
	const s = 0.85;
	const X_ = (u: number) => X + u * s;
	const Y_ = (v: number) => FEET + v * s;
	const Cross: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) =>
		f < at ? null : (
			<g transform={`translate(${x},${y}) scale(${pop(f, at, 9)})`}>
				<circle r={34} fill="#fff" stroke={RED} strokeWidth={6} />
				<path d="M -14,-14 L 14,14 M 14,-14 L -14,14" stroke={RED} strokeWidth={9} strokeLinecap="round" />
			</g>
		);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= mind && <div style={html(X, 130, pop(f, mind, 11), {...pill(GREEN), fontSize: 38})}>В СОЗНАНИИ</div>}
					{f >= arms && <div style={html(1640, 420, pop(f, arms, 11), {fontSize: 34, color: RED})}>РУКИ НЕ ДВИГАЮТСЯ</div>}
					{f >= legs && <div style={html(1640, 760, pop(f, legs, 11), {fontSize: 34, color: RED})}>НОГИ НЕ ДВИГАЮТСЯ</div>}
					{f >= shore && <div style={html(1640, 590, pop(f, shore, 11), {...pill(RED), fontSize: 32})}>ТОНЕТ ПРЯМО У БЕРЕГА</div>}
				</>
			}
		>
			<Goga g={g} x={X} s={s} face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [-0.3, 0]}} brain={f >= mind ? 0.9 : 0} />
			{/* the neck: a crack */}
			<path d={`M ${X_(-40)},${Y_(-452)} l 20,-10 l 10,18 l 22,-12 l 10,16 l 18,-8`} stroke={RED} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
			<circle cx={X} cy={Y_(-448)} r={58} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 10" opacity={0.8} />
			<Cross x={X_(-120)} y={Y_(-235)} at={arms} />
			<Cross x={X_(120)} y={Y_(-235)} at={arms + 4} />
			<Cross x={X_(-60)} y={Y_(-60)} at={legs} />
			<Cross x={X_(60)} y={Y_(-60)} at={legs + 4} />
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[mind, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// two light-pink lungs drawn inside his ribcage (his own units); glow 0…1
const Lungs: React.FC<{glow?: number}> = ({glow = 0}) => (
	<g>
		{glow > 0 && <circle cx={0} cy={-345} r={150} fill="#9fd8ff" opacity={0.35 * glow} />}
		{[-1, 1].map((sd) => (
			<ellipse key={sd} cx={sd * 42} cy={-345} rx={40} ry={88} fill="#ffb3c0" stroke="#e07a8e" strokeWidth={5} />
		))}
	</g>
);
// ============================================================ 27. panic eats strength and air; the body floats by itself — the lungs are a float =====
export const C27: React.FC = () => {
	const n = 27;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const eats = w(n, 'съедает') - 6;
	const waves = w(n, 'волны') - 6;
	const body = w(n, 'тело') - 6;
	const lungs = w(n, 'лёгких') - 6;
	const drain = interpolate(f, [eats, body - 10], [1, 0.12], clamp);
	const Bar: React.FC<{label: string; y: number; at: number; v: number}> = ({label, y, at, v}) =>
		f < at ? null : (
			<div style={html(1250, y, pop(f, at, 11), {display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, color: INK})}>
				<div style={{width: 200, textAlign: 'right'}}>{label}</div>
				<div style={{width: 440, height: 40, borderRadius: 20, background: '#eceef2', overflow: 'hidden'}}>
					<div style={{width: `${v * 100}%`, height: '100%', background: v > 0.4 ? GREEN : RED}} />
				</div>
			</div>
		);
	if (f < body) {
		return (
			<Page
				n={n}
				f={f}
				shadow={k}
				html={
					<>
						<Title f={f} at={2} x={1250} y={170} size={74} color={RED} text="ПАНИКА СЪЕДАЕТ" />
						<Bar label="СИЛЫ" y={330} at={eats} v={drain} />
						<Bar label="ВОЗДУХ" y={420} at={eats + 6} v={drain * 0.9} />
						{f >= waves && <div style={html(1250, 560, pop(f, waves, 11), {...pill(INK), fontSize: 38})}>БЫСТРЕЕ, ЧЕМ ЛЮБЫЕ ВОЛНЫ</div>}
					</>
				}
			>
				<Stand k={k} b={b}>
					<Choby
						x={HX}
						y={FEET}
						s={S}
						jaw={jaw}
						blink={blink}
						tilt={tilt}
						f={g}
						look={[0.8, -0.1]}
						armR={armAt(
							1,
							f,
							[
								[0, 'point'],
								[eats, PRESENT],
							],
							g,
						)}
						armL="hip"
					/>
				</Stand>
			</Page>
		);
	}
	// a pool of water on the page: Гога floats on his back, the lungs glow — they keep him up
	const s = 0.6;
	const WY = 640;
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Title f={f} at={body} x={1300} y={170} size={54} color={GREEN} text="ТЕЛО САМО ДЕРЖИТСЯ НА ВОДЕ" />
					{f >= lungs && <div style={html(1300, 290, pop(f, lungs, 11), {...pill(BLUE), fontSize: 38})}>ЛЁГКИЕ С ВОЗДУХОМ — КАК ПОПЛАВОК</div>}
				</>
			}
		>
			<rect x={880} y={WY} width={1000} height={FEET - WY + 20} rx={30} fill="#3d8bb8" opacity={0.25} />
			<g transform={`translate(0,${Math.sin(g / 16) * 5}) rotate(-90 1700 ${WY + 10})`}>
				<You
					x={1700}
					y={WY + 10}
					s={s}
					f={g}
					outfit="none"
					face={{eyes: 'narrow', mouth: 'smile', brows: 'neutral', look: [0, 0]}}
					armL={arm([-170, -420], [-270, -460])}
					armR={arm([170, -420], [270, -460])}
					inner={<Lungs glow={f >= lungs ? 0.6 + 0.4 * Math.sin(g / 6) : 0} />}
				/>
			</g>
			<rect x={880} y={WY + 12} width={1000} height={FEET - WY + 8} rx={0} fill="#3d8bb8" opacity={0.35} />
			<path d={`M 880,${WY + 12} ${Array.from({length: 26}, (_, i) => `L ${880 + i * 40},${WY + 12 + Math.sin(i + g / 8) * 4}`).join(' ')}`} stroke="#fff" strokeWidth={5} fill="none" />
			<Stand k={1} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.8, -0.1]} armR={PRESENT} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 30. «float to live»: British lifeguards' rule; many survived just like that =====
export const C30: React.FC = () => {
	const n = 30;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const uk = w(n, 'британские') - 6;
	const rule = w(n, 'держись') - 8;
	const many = w(n, 'многие') - 6;
	const survived = w(n, 'выжили') - 6;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= uk && <div style={html(1300, 140, pop(f, uk, 11), {...pill(INK), fontSize: 38})}>🇬🇧 БРИТАНСКИЕ СПАСАТЕЛИ</div>}
					{f >= rule && (
						<div style={html(1300, 560, pop(f, rule, 12), {textAlign: 'center', color: INK})}>
							<div style={{fontSize: 70, lineHeight: 1.05}}>ДЕРЖИСЬ НА ВОДЕ,</div>
							<div style={{fontSize: 70, lineHeight: 1.05, color: GREEN}}>ЧТОБЫ ЖИТЬ</div>
							<div style={{fontSize: 30, color: '#9aa0aa', letterSpacing: 6, marginTop: 6}}>FLOAT TO LIVE</div>
						</div>
					)}
					{f >= many && <div style={html(1300, 770, pop(f, many, 11), {...pill(GREEN), fontSize: 36, opacity: f >= survived ? 1 : 0.85})}>✓ МНОГИЕ ВЫЖИЛИ ИМЕННО ТАК</div>}
				</>
			}
		>
			{f >= rule && (
				<g transform={`translate(1300,330) rotate(${Math.sin(g / 20) * 8}) scale(${1.5 * pop(f, rule, 12)})`}>
					<LifeRing s={1} />
				</g>
			)}
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[rule, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// a pink brain (page units around 0,0, about 200 wide); grey 0…1 — it fades
const Brain: React.FC<{grey?: number}> = ({grey = 0}) => {
	const c = grey > 0.5 ? '#b9bcc4' : '#ff9fb8';
	const d = grey > 0.5 ? '#8a8e98' : '#e0708e';
	return (
		<g>
			{[
				[-50, -20, 52],
				[0, -40, 56],
				[50, -20, 52],
				[-36, 26, 48],
				[36, 26, 48],
			].map(([x, y, r], i) => (
				<circle key={i} cx={x} cy={y} r={r} fill={c} stroke={d} strokeWidth={6} />
			))}
			<path d="M 0,-80 C -10,-40 10,0 0,60" stroke={d} strokeWidth={6} fill="none" />
			<path d="M -70,-10 C -50,0 -40,-20 -20,-10 M 30,-30 C 46,-20 56,-36 76,-24 M -40,40 C -20,30 -14,48 4,40" stroke={d} strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
// ============================================================ 41. unconscious; the heart still beats, weakly; in 4–6 minutes without oxygen the brain dies =====
export const C41: React.FC = () => {
	const n = 41;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const out = w(n, 'теряет') - 6;
	const heart = w(n, 'сердце') - 6;
	const four = w(n, 'четыре') - 6;
	const dies = w(n, 'погибать') - 6;
	const ring = interpolate(f, [four, dies + 20], [0, 1], clamp);
	// a slow, weak ECG trace moving left
	const ecg = Array.from({length: 60}, (_, i) => {
		const x = 990 + i * 9;
		const ph = (i * 9 + g * 3) % 300;
		const y = 365 - (ph > 140 && ph < 150 ? 40 : ph > 150 && ph < 158 ? -18 : 0);
		return `${i ? 'L' : 'M'} ${x},${y}`;
	}).join(' ');
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= out && <div style={html(1260, 150, pop(f, out, 11), {...pill(INK), fontSize: 40})}>ТЕРЯЕТ СОЗНАНИЕ</div>}
					{f >= heart && <div style={html(1260, 500, pop(f, heart, 11), {fontSize: 36, color: RED})}>♥ СЕРДЦЕ ЕЩЁ БЬЁТСЯ — СЛАБО</div>}
					{f >= four && <div style={html(1480, 650, pop(f, four, 11), {fontSize: 64, color: RED})}>4–6 МИН</div>}
					{f >= dies && <div style={html(1260, 830, pop(f, dies, 11), {...pill(RED), fontSize: 36})}>БЕЗ КИСЛОРОДА ПОГИБАЕТ МОЗГ</div>}
				</>
			}
		>
			{f >= heart && (
				<g opacity={interpolate(f, [heart, heart + 8], [0, 1], clamp)}>
					<rect x={970} y={250} width={580} height={200} rx={24} fill="#0f1a14" />
					<path d={ecg} stroke="#5fe08a" strokeWidth={5} fill="none" strokeLinejoin="round" />
				</g>
			)}
			{f >= four && (
				<g transform={`translate(1130,650) scale(${0.85 * pop(f, four, 11)})`}>
					<circle r={130} fill="none" stroke="#eceef2" strokeWidth={18} />
					<circle r={130} fill="none" stroke={RED} strokeWidth={18} strokeDasharray={`${ring * 817} 900`} transform="rotate(-90)" strokeLinecap="round" />
					<Brain grey={f >= dies ? 1 : 0} />
				</g>
			)}
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[four, 'point'],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 42. under the water it is minutes; on the surface — only seconds =====
export const C42: React.FC = () => {
	const n = 42;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const mins = w(n, 'минуты') - 8;
	const surf = w(n, 'поверхности') - 6;
	const secs = w(n, 'секунды') - 6;
	const Card: React.FC<{x: number; at: number; top: string; big: string; color: string; t: number}> = ({x, at, top, big, color, t}) =>
		f < at ? null : (
			<>
				<div style={html(x, 520, pop(f, at, 12), {width: 400, height: 470, background: '#fff', border: `7px solid ${color}`, borderRadius: 30, boxShadow: '0 14px 30px rgba(0,0,0,0.12)'})} />
				<div style={html(x, 340, pop(f, at, 12), {fontSize: 36, color: INK})}>{top}</div>
				<div style={html(x, 700, pop(f, at, 12), {fontSize: 62, color})}>{big}</div>
				<svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: x - 130, top: 390, transform: `scale(${pop(f, at, 12)})`}}>
					<circle r={110} fill="#fff" stroke={INK} strokeWidth={10} />
					<line x1={0} y1={0} x2={Math.sin(t * Math.PI * 2) * 84} y2={-Math.cos(t * Math.PI * 2) * 84} stroke={color} strokeWidth={9} strokeLinecap="round" />
					<circle r={10} fill={INK} />
				</svg>
			</>
		);
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Card x={1060} at={mins} top="ПОД ВОДОЙ" big="МИНУТЫ" color={BLUE} t={(g / 600) % 1} />
					<Card x={1540} at={surf} top="НА ПОВЕРХНОСТИ" big="СЕКУНДЫ" color={RED} t={(g / 30) % 1} />
					{f >= secs && <div style={html(1540, 170, pop(f, secs, 10), {...pill(RED), fontSize: 36})}>СЧЁТ НА СЕКУНДЫ</div>}
				</>
			}
		>
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[surf, 'point'],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// little drawings for the page about children in the water
const Bands: React.FC = () => (
	<g>
		{[-1, 1].map((sd) => (
			<rect key={sd} x={sd * 46 - 30} y={-40} width={60} height={80} rx={26} fill="#ff9a2e" stroke="#d8761a" strokeWidth={5} />
		))}
	</g>
);
const SwimRing: React.FC = () => (
	<g>
		<circle r={62} fill="none" stroke="#ff7fb2" strokeWidth={34} />
		{[0, 90, 180, 270].map((a) => (
			<path key={a} d="M 44,-16 A 62,62 0 0 1 44,16" transform={`rotate(${a})`} stroke="#ffd23a" strokeWidth={34} fill="none" />
		))}
	</g>
);
const Vest: React.FC = () => (
	<g>
		<path d="M -70,-80 L -30,-90 C -20,-60 20,-60 30,-90 L 70,-80 L 80,70 C 40,84 -40,84 -80,70 Z" fill="#ff7a1a" stroke="#c85a0a" strokeWidth={6} strokeLinejoin="round" />
		<path d="M -6,-62 L -6,76 M 6,-62 L 6,76" stroke="#c85a0a" strokeWidth={5} />
		{[-10, 30].map((y) => (
			<rect key={y} x={-78} y={y} width={156} height={14} rx={6} fill="#2c2f36" />
		))}
		<rect x={-60} y={-40} width={30} height={10} rx={4} fill="#e8f0f4" />
		<rect x={30} y={-40} width={30} height={10} rx={4} fill="#e8f0f4" />
	</g>
);
const Eye: React.FC = () => (
	<g>
		<path d="M -80,0 C -40,-56 40,-56 80,0 C 40,56 -40,56 -80,0 Z" fill="#fff" stroke={INK} strokeWidth={8} />
		<circle r={30} fill={BLUE} />
		<circle r={14} fill={INK} />
		<circle cx={10} cy={-10} r={6} fill="#fff" />
	</g>
);
const Mark: React.FC<{ok: boolean; x: number; y: number; at: number; f: number}> = ({ok, x, y, at, f}) =>
	f < at ? null : (
		<g transform={`translate(${x},${y}) scale(${pop(f, at, 9)})`}>
			<circle r={30} fill={ok ? GREEN : RED} />
			<path d={ok ? 'M -13,0 L -3,11 L 15,-11' : 'M -11,-11 L 11,11 M 11,-11 L -11,11'} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		</g>
	);
// ============================================================ 49. one adult watches all the time, without the phone; armbands are toys — a vest and an adult's eyes save =====
export const C49: React.FC = () => {
	const n = 49;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const one = w(n, 'один') - 6;
	const phone = w(n, 'телефона') - 8;
	const toys = w(n, 'нарукавники') - 6;
	const vest = w(n, 'жилет') - 6;
	const eyes = w(n, 'взгляд') - 6;
	const G = gogaIn(f, 4, GX);
	const badge =
		f >= one ? (
			<g transform={`translate(70,-330) scale(${pop(f, one, 10)})`}>
				<rect x={-56} y={-30} width={112} height={60} rx={10} fill={YEL} stroke={INK} strokeWidth={5} />
				<text y={10} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={22} fill={INK}>
					ДЕЖУРНЫЙ
				</text>
			</g>
		) : undefined;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= one && <div style={html(1210, 150, pop(f, one, 11), {...pill(INK), fontSize: 36})}>👀 ОДИН ВЗРОСЛЫЙ СМОТРИТ ВСЁ ВРЕМЯ</div>}
					{f >= phone && <div style={html(1210, 245, pop(f, phone, 11), {...pill(RED), fontSize: 36})}>📵 БЕЗ ТЕЛЕФОНА</div>}
					{f >= toys && <div style={html(1040, 650, pop(f, toys, 11), {fontSize: 30, color: RED})}>ЭТО ИГРУШКИ</div>}
					{f >= vest && <div style={html(1320, 650, pop(f, vest, 11), {fontSize: 30, color: GREEN})}>ЖИЛЕТ</div>}
					{f >= eyes && <div style={html(1520, 650, pop(f, eyes, 11), {fontSize: 30, color: GREEN})}>ВЗГЛЯД</div>}
				</>
			}
		>
			{f >= toys && (
				<g transform={`scale(${pop(f, toys, 11)})`} style={{transformOrigin: '1040px 470px'}}>
					<g transform="translate(965,470) scale(0.8)">
						<Bands />
					</g>
					<g transform="translate(1110,470) scale(0.75)">
						<SwimRing />
					</g>
				</g>
			)}
			<Mark ok={false} x={1150} y={400} at={toys + 8} f={f} />
			{f >= vest && (
				<g transform={`translate(1320,470) scale(${pop(f, vest, 11)})`}>
					<Vest />
				</g>
			)}
			<Mark ok x={1395} y={400} at={vest + 6} f={f} />
			{f >= eyes && (
				<g transform={`translate(1520,480) scale(${0.8 * pop(f, eyes, 11)})`}>
					<Eye />
				</g>
			)}
			<Mark ok x={1590} y={410} at={eyes + 6} f={f} />
			<Goga g={g} x={G.x} walk={G.walk} face={{eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.6, 0]}} outer={badge} />
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[toys, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 56. first aid: pulled out of the water and not breathing — what to do? =====
export const C56: React.FC = () => {
	const n = 56;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const no = w(n, 'дышит') - 6;
	const what = w(n, 'что') - 6;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					<Title f={f} at={4} x={1250} y={160} size={64} color={RED} text="✚ ПЕРВАЯ ПОМОЩЬ" />
					{f >= no && <div style={html(1420, 640, pop(f, no, 11), {...pill(RED), fontSize: 40})}>НЕ ДЫШИТ</div>}
					{f >= what && <div style={html(1250, 330, pop(f, what, 12), {fontSize: 110, color: INK})}>ЧТО ДЕЛАТЬ?</div>}
				</>
			}
		>
			<Patient g={g} />
			<Stand k={k} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, 0.2]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[what, SHRUG],
						],
						g,
					)}
					armL={f >= what ? mirror(SHRUG) : 'hip'}
				/>
			</Stand>
		</Page>
	);
};

// a numbered step of the first aid (left edge at x)
const Step: React.FC<{f: number; at: number; i: number; y: number; text: string}> = ({f, at, i, y, text}) =>
	f < at ? null : (
		<div
			style={{
				position: 'absolute',
				left: 840,
				top: y,
				transform: `translate(0,-50%) scale(${pop(f, at, 11)})`,
				transformOrigin: 'left center',
				display: 'flex',
				alignItems: 'center',
				gap: 20,
				fontFamily: HEAVY,
				fontWeight: 900,
				fontSize: 40,
				color: INK,
				whiteSpace: 'nowrap',
			}}
		>
			<div style={{width: 62, height: 62, borderRadius: 31, background: BLUE, color: '#fff', textAlign: 'center', lineHeight: '64px', fontSize: 38}}>{i}</div>
			{text}
		</div>
	);
// ============================================================ 57. call 112; on the back on something hard; the head back, the chin up; five breaths =====
export const C57: React.FC = () => {
	const n = 57;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const call = w(n, 'звони') - 6;
	const back = w(n, 'положи') - 6;
	const head = w(n, 'запрокинь') - 6;
	const five = w(n, 'пять') - 6;
	const puffs = f >= five ? Math.min(5, Math.floor((f - five) / 14) + 1) : 0;
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					<Step f={f} at={call} i={1} y={170} text="ЗВОНИ 112 — ИЛИ ПОПРОСИ" />
					<Step f={f} at={back} i={2} y={260} text="НА СПИНУ, НА ТВЁРДОЕ" />
					<Step f={f} at={head} i={3} y={350} text="ГОЛОВУ НАЗАД, ПОДБОРОДОК ВВЕРХ" />
					<Step f={f} at={five} i={4} y={440} text="5 ВДОХОВ РОТ В РОТ" />
					{puffs > 0 && (
						<div style={html(1140, 560, 1, {fontSize: 44, color: BLUE})}>
							{'●'.repeat(puffs)}
							{'○'.repeat(5 - puffs)}
						</div>
					)}
				</>
			}
		>
			<Patient g={g} />
			{/* the head goes back: a curved arrow at his head */}
			{f >= head && (
				<path
					d={`M ${MOUTH[0] - 120},${MOUTH[1] - 70} A 90,90 0 0 0 ${MOUTH[0] - 180},${MOUTH[1] + 40}`}
					stroke={RED}
					strokeWidth={9}
					fill="none"
					strokeLinecap="round"
					opacity={interpolate(f, [head, head + 8], [0, 1], clamp)}
				/>
			)}
			{/* the breaths: puffs of air into the mouth */}
			{f >= five &&
				[0, 1, 2].map((i) => {
					const t = ((f - five + i * 5) % 14) / 14;
					return <circle key={i} cx={MOUTH[0] - 10 + t * 10} cy={MOUTH[1] - 110 + t * 80} r={14 * (1 - t * 0.5)} fill="#9fd8ff" opacity={0.8 * (1 - t)} />;
				})}
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[call, TEN],
							[back, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 58. thirty presses in the middle of the chest and two breaths — again and again until the doctors come =====
export const C58: React.FC = () => {
	const n = 58;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const thirty = w(n, 'тридцать') - 6;
	const two = w(n, 'два') - 6;
	const again = w(n, 'снова') - 6;
	const doctors = w(n, 'врачи') - 6;
	const PER = 16.4; // 110 a minute
	const k = f >= thirty ? Math.floor((f - thirty) / PER) + 1 : 0;
	const press = f >= thirty ? Math.max(0, Math.sin(((f - thirty) / PER) * Math.PI * 2)) : 0;
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= thirty && <div style={html(1150, 230, pop(f, thirty, 11), {fontSize: 120, color: RED})}>30</div>}
					{f >= thirty && <div style={html(1150, 330, pop(f, thirty, 11), {fontSize: 38, color: INK})}>НАЖАТИЙ НА ЦЕНТР ГРУДИ</div>}
					{f >= thirty && <div style={html(1150, 400, 1, {fontSize: 30, color: '#9aa0aa'})}>{Math.min(30, k)} / 30</div>}
					{f >= two && <div style={html(1530, 260, pop(f, two, 11), {fontSize: 56, color: BLUE})}>+ 2 ВДОХА</div>}
					{f >= again && <div style={html(1560, 425, pop(f, again, 11), {...pill(INK), fontSize: 36})}>🔁 СНОВА И СНОВА</div>}
					{f >= doctors && <div style={html(1300, 500, pop(f, doctors, 11), {...pill(GREEN), fontSize: 38})}>ПОКА НЕ ПРИЕДУТ ВРАЧИ</div>}
				</>
			}
		>
			<Patient g={g} />
			{f >= thirty && (
				<g transform={`translate(${CHEST[0]},${CHEST[1] - 70 + press * 22})`}>
					<ellipse cx={0} cy={0} rx={46} ry={26} fill="#f2c3a0" stroke="#c98a6a" strokeWidth={5} />
					<ellipse cx={4} cy={-16} rx={42} ry={22} fill="#f2c3a0" stroke="#c98a6a" strokeWidth={5} />
					<path d="M 0,-40 L 0,-110" stroke="#c98a6a" strokeWidth={26} strokeLinecap="round" />
					<path d="M -30,-150 L 0,-118 L 30,-150" stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" opacity={press} />
				</g>
			)}
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, 0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[two, TEN],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 59. do not turn him over your knee «to pour the water out» — it loses precious seconds =====
export const C59: React.FC = () => {
	const n = 59;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const knee = w(n, 'переворачивай') - 6;
	const pour = w(n, 'вылить') - 6;
	const lose = w(n, 'потеряешь') - 6;
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= pour && <div style={html(1240, 160, pop(f, pour, 11), {...pill(RED), fontSize: 38})}>✕ НЕ «ВЫЛИВАЙ ВОДУ» ЧЕРЕЗ КОЛЕНО</div>}
					{f >= lose && <div style={html(1560, 420, pop(f, lose, 11), {fontSize: 40, color: INK, textAlign: 'center', whiteSpace: 'normal', width: 360})}>⏳ ТЕРЯЕШЬ СЕКУНДЫ</div>}
				</>
			}
		>
			{f >= knee && (
				<g transform={`translate(1120,420) scale(${pop(f, knee, 11)})`}>
					{/* a kneeling helper and someone folded over the knee — a sign */}
					<circle cx={-120} cy={-150} r={40} fill="#9aa0aa" />
					<path d="M -150,-100 L -90,-100 L -70,40 L -150,40 Z" fill="#9aa0aa" />
					<path d="M -90,40 L 20,40 L 20,100" stroke="#9aa0aa" strokeWidth={40} fill="none" strokeLinejoin="round" />
					<path d="M -150,40 L -150,140" stroke="#9aa0aa" strokeWidth={40} strokeLinecap="round" />
					<path d="M -60,20 C 0,-40 80,-30 140,40" stroke="#6a7280" strokeWidth={44} fill="none" strokeLinecap="round" />
					<circle cx={168} cy={84} r={36} fill="#6a7280" />
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M ${180 + i * 12},${130 + i * 6} q 6,14 0,24`} stroke="#3d8bb8" strokeWidth={6} fill="none" strokeLinecap="round" />
					))}
					<circle cx={0} cy={0} r={210} fill="none" stroke={RED} strokeWidth={22} />
					<line x1={-148} y1={-148} x2={148} y2={148} stroke={RED} strokeWidth={22} />
				</g>
			)}
			<Patient g={g} />
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[pour, PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 60. swallowed water but seems fine — to the doctor anyway: cough and breathlessness can start hours later =====
export const C60: React.FC = () => {
	const n = 60;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const fine = w(n, 'пришёл') - 6;
	const doc = w(n, 'врачу') - 6;
	const hours = w(n, 'часов') - 6;
	const up = interpolate(f, [fine - 10, fine + 16], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	return (
		<Page
			n={n}
			f={f}
			html={
				<>
					{f >= fine && <div style={html(1240, 330, pop(f, fine, 11), {fontSize: 40, color: '#6a7280'})}>ВРОДЕ ПРИШЁЛ В СЕБЯ…</div>}
					{f >= doc && (
						<div style={html(1240, 170, pop(f, doc, 12), {background: GREEN, color: '#fff', border: '8px solid #fff', outline: `6px solid ${GREEN}`, borderRadius: 24, padding: '12px 36px', fontSize: 58})}>
							ВСЁ РАВНО К ВРАЧУ
						</div>
					)}
					{f >= hours && <div style={html(1110, 470, pop(f, hours, 11), {...pill(RED), fontSize: 32})}>КАШЕЛЬ, ОДЫШКА — ЧЕРЕЗ ЧАСЫ</div>}
				</>
			}
		>
			<Patient g={g} up={up} jaw={up > 0.5 ? 0.15 : 0.05} look={up > 0.5 ? [-0.7, 0] : [0, -1]} />
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, PRESENT],
							[doc, 'point'],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 61. «Итак, Гога, повторим»: Гога comes in =====
export const C61: React.FC = () => {
	const n = 61;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const G = gogaIn(f, 0, GX);
	return (
		<Page n={n} f={f} html={<>{f >= 8 && <div style={html(1180, 300, pop(f, 8, 11), {fontSize: 80, color: INK, textShadow: `5px 5px 0 ${YEL}`})}>ПОВТОРИМ</div>}</>}>
			{/* the friend gets up and leaves to the right as Гога comes */}
			<g transform={`translate(${interpolate(f, [0, 20], [0, 500], clamp)},0)`}>
				<Patient g={g} up={1} jaw={0.15} look={[0.8, 0]} />
			</g>
			<Goga g={g} x={G.x} walk={G.walk} face={{eyes: 'open', brows: 'neutral', mouth: 'flat', look: [-0.6, 0]}} />
			<Stand k={1} b={b}>
				<Choby
					x={HX}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, 0]}
					armR={armAt(
						1,
						f,
						[
							[0, 'wave'],
							[12, 'point'],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 62. the rules, line by line =====
export const C62: React.FC = () => {
	const n = 62;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const L = [w(n, 'пей') - 6, w(n, 'незнакомом') - 6, w(n, 'тягун') - 6, w(n, 'устал') - 6, w(n, 'тонет') - 6, w(n, 'смотри') - 6];
	const TXT: [string, boolean][] = [
		['НЕ ПЕЙ ПЕРЕД КУПАНИЕМ', false],
		['НЕЗНАКОМОЕ МЕСТО — ЗАХОДИ НОГАМИ', true],
		['ТЯГУН — ПЛЫВИ ВДОЛЬ БЕРЕГА', true],
		['УСТАЛ — ЛЯГ НА СПИНУ, КАК ЗВЕЗДА', true],
		['ТОНЕТ ДРУГОЙ — БРОСЬ, НЕ ПРЫГАЙ', true],
		['ДЕТИ В ВОДЕ — СМОТРИ, БЕЗ ТЕЛЕФОНА', true],
	];
	const sx = stepX(f, HX, HX - 60);
	return (
		<Page
			sx={sx.x}
			n={n}
			f={f}
			html={
				<>
					{TXT.map(([t, ok], i) => (
						<Line key={t} f={f} at={L[i]} x={740} y={200 + i * 96} size={32} ok={ok} text={t} />
					))}
				</>
			}
		>
			<Goga g={g} face={{eyes: 'open', brows: 'neutral', mouth: 'flat', look: [-0.7, -0.1]}} />
			<Stand k={1} b={b}>
				<Choby
					x={sx.x}
					walk={sx.walk}
					y={FEET}
					s={S}
					jaw={jaw}
					blink={blink}
					tilt={tilt}
					f={g}
					look={[0.8, -0.1]}
					armR={armAt(
						1,
						f,
						[
							[0, 'point'],
							[L[0], PRESENT],
						],
						g,
					)}
					armL="hip"
				/>
			</Stand>
		</Page>
	);
};

// ============================================================ 65. can you lie on the water like a starfish? write in the comments =====
export const C65: React.FC = () => {
	const n = 65;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const write = w(n, 'пиши') - 6;
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			html={
				<>
					{f >= 4 && <div style={html(1180, 260, pop(f, 4, 11), {fontSize: 130})}>⭐</div>}
					{f >= 10 && (
						<div style={html(1180, 430, pop(f, 10, 11), {fontSize: 46, color: INK, textAlign: 'center', lineHeight: 1.15})}>
							УМЕЕШЬ ЛЕЖАТЬ НА ВОДЕ,
							<br />
							КАК ЗВЕЗДА?
						</div>
					)}
					{f >= write && <div style={html(1180, 590, pop(f, write, 11), {...pill(INK), fontSize: 44})}>ПИШИ В КОММЕНТАРИЯХ 👇</div>}
				</>
			}
		>
			<Goga g={g} face={{eyes: 'open', mouth: 'smile', brows: 'raised', look: [-0.5, -0.2]}} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.75, -0.2]} armR={SHRUG} armL={mirror(SHRUG)} />
			</Stand>
		</Page>
	);
};

// ============================================================ 66. «подпишись»: CHOBI, the button, early access in the TG channel; Гога waves =====
export const C66: React.FC = () => {
	const n = 66;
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
			<Stand k={1} b={b}>
				<Choby x={sx.x} walk={sx.walk} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f >= press && f < tgk ? [0.8, -0.1] : [0.1, 0.1]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

export const CHOBI_SHOTS: Partial<Record<number, React.FC>> = {
	3: C03,
	4: C04,
	10: C10,
	13: C13,
	14: C14,
	17: C17,
	27: C27,
	30: C30,
	41: C41,
	42: C42,
	49: C49,
	56: C56,
	57: C57,
	58: C58,
	59: C59,
	60: C60,
	61: C61,
	62: C62,
	65: C65,
	66: C66,
};
