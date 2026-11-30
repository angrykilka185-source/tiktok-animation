// «Каково это — утонуть» — shots 50–55: a true story (26 May 2013, the Atlantic off Nigeria): the tug Jascon-4
// capsizes in a storm and sinks; the cook Harrison Okene is in the toilet; the water rushes in but an air pocket stays
// under the ceiling; the tug lies on the bottom at 30 m; dark, cold, chest-deep in water he breathes the pocket's air
// for almost sixty hours; divers who came for the bodies find him (the hand out of the water on their camera); one of
// twelve survived; the decompression chamber. Shots 63–64: Гога nods and lies down like a starfish — on the sand; the
// water is not evil, it just does not forgive mistakes.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {Person} from '../components/Person';
import {Starfish} from './s2';
import {arm, Beach, Bubbles, Chip, FarShore, Friend, HEAVY, INK, Pier, RED, SAND, SeaSection, Sister, Sky, Stage16, StormSea, Tug, WaterBody, WaterFront, WL, YEL, You} from './kit';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const GREEN = '#3aa86a';
const BLUE = '#2f86e0';
const ORANGE = '#f08a2a';
const ss = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// Harrison Okene, the ship's cook: dark skin, a white cook's jacket and hat
const HARRISON = {top: '#f3efe7', topDark: '#d9d4cb', pants: '#3a3d44', shoes: '#1f2226', hair: '#1d1410', skin: '#7a4a2c'};
const Harrison: React.FC<{
	x: number;
	y: number;
	s: number;
	f: number;
	face?: React.ComponentProps<typeof Person>['face'];
	hat?: boolean;
	armL?: React.ComponentProps<typeof Person>['armL'];
	armR?: React.ComponentProps<typeof Person>['armR'];
	id: string;
}> = ({x, y, s, f, face, hat = true, armL, armR, id}) => (
	<Person
		kind="dad"
		id={id}
		x={x}
		y={y}
		scale={s}
		breathe={f}
		colors={HARRISON}
		plain
		kneePatch={false}
		hat={hat ? {type: 'chef', color: '#ffffff'} : undefined}
		face={{blush: false, ...(face ?? {})}}
		armL={armL}
		armR={armR}
	/>
);

// ============================================================ 50. a story hard to believe: 26 May 2013, the Atlantic off Nigeria =====
export const S50: React.FC = () => {
	const n = 50;
	const f = useCurrentFrame();
	const date = w(n, 'двадцать') - 6;
	const map = w(n, 'атлантический') - 6;
	if (f < map) {
		return (
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1d3a5c 0%, #0b1626 75%)'}}>
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 330,
						transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(f, 4, 12)})`,
						border: `8px solid ${RED}`,
						color: RED,
						borderRadius: 16,
						padding: '6px 30px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 60,
						letterSpacing: 4,
					}}
				>
					РЕАЛЬНЫЙ СЛУЧАЙ
				</div>
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 392,
						textAlign: 'center',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 70,
						lineHeight: 1.12,
						color: '#fff',
						opacity: interpolate(f, [12, 24], [0, 1], clamp),
					}}
				>
					ИСТОРИЯ, В КОТОРУЮ
					<br />
					ТРУДНО ПОВЕРИТЬ
				</div>
				{f >= date && (
					<div
						style={{
							position: 'absolute',
							left: 960,
							top: 690,
							transform: `translate(-50%,-50%) scale(${pop(f, date, 12)})`,
							background: '#fff',
							borderRadius: 24,
							overflow: 'hidden',
							width: 420,
							boxShadow: '0 16px 34px rgba(0,0,0,0.4)',
							fontFamily: HEAVY,
							fontWeight: 900,
							textAlign: 'center',
						}}
					>
						<div style={{background: RED, color: '#fff', fontSize: 40, padding: '8px 0'}}>МАЙ 2013</div>
						<div style={{fontSize: 150, color: INK, lineHeight: 1.1}}>26</div>
					</div>
				)}
			</AbsoluteFill>
		);
	}
	// the map: the coast of West Africa round the Gulf of Guinea; Nigeria; a pin off the Niger delta
	const coast =
		'M -40,-40 L 1960,-40 L 1960,1120 L 1560,1120 C 1540,980 1530,860 1500,760 C 1480,690 1450,640 1400,590 C 1360,560 1320,560 1280,575 C 1240,590 1200,610 1160,600 C 1120,585 1090,560 1040,545 C 920,515 780,500 640,490 C 480,478 330,450 200,420 C 120,402 40,392 -40,388 Z';
	const pin = interpolate(f, [map + 10, map + 24], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#2a6f9e">
				<rect x={-40} y={-40} width={2000} height={1160} fill="#2a6f9e" />
				{Array.from({length: 12}).map((_, i) => (
					<path key={i} d={`M ${(i * 233) % 1900},${620 + ((i * 97) % 420)} q 30,-12 60,0 q 30,12 60,0`} stroke="#7fc0e6" strokeWidth={4} fill="none" opacity={0.5} />
				))}
				<path d={coast} fill="#d9c08a" stroke="#f3e6c4" strokeWidth={8} />
				{/* Nigeria */}
				<path
					d="M 1010,540 C 1060,450 1080,330 1100,250 L 1380,230 C 1400,330 1420,450 1400,590 C 1360,560 1320,560 1280,575 C 1240,590 1200,610 1160,600 C 1120,585 1080,565 1010,540 Z"
					fill="#7fb069"
					stroke="#f3e6c4"
					strokeWidth={6}
				/>
				<text x={1240} y={420} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={52} fill="#fff">
					НИГЕРИЯ
				</text>
				<text x={520} y={690} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={56} fill="#fff" opacity={0.9} letterSpacing={6}>
					АТЛАНТИЧЕСКИЙ ОКЕАН
				</text>
				<text x={560} y={300} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#8a7550" opacity={0.8}>
					ЗАПАДНАЯ АФРИКА
				</text>
				{pin > 0 && (
					<g transform={`translate(1150,${700 - (1 - pin) * 60}) scale(${pin})`}>
						<circle cx={0} cy={0} r={40 + 20 * Math.sin(f / 5)} fill={RED} opacity={0.25} />
						<path d="M 0,0 C -40,-50 -40,-100 0,-100 C 40,-100 40,-50 0,0 Z" fill={RED} stroke="#fff" strokeWidth={6} />
						<circle cx={0} cy={-68} r={14} fill="#fff" />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={map + 20} x={1480} y={740} text="БУКСИР «JASCON-4»" color={INK} size={44} />
			<div style={{position: 'absolute', left: 150, top: 40, background: '#fff', borderRadius: 16, padding: '6px 20px', fontFamily: HEAVY, fontWeight: 900, fontSize: 36, color: INK}}>26.05.2013</div>
		</AbsoluteFill>
	);
};

// ============================================================ 51. the tug rolls over in the storm and sinks; the cook is in the toilet =====
export const S51: React.FC = () => {
	const n = 51;
	const f = useCurrentFrame();
	const roll = w(n, 'переворачивается') - 6;
	const sink = w(n, 'дну') - 8;
	const cook = w(n, 'кок') - 6;
	const toilet = w(n, 'туалете') - 4;
	const r = interpolate(f, [roll, roll + 34], [0, 180], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const rock = r < 1 ? Math.sin(f / 7) * 14 : 0;
	const down = interpolate(f, [sink, sink + 60], [0, 520], {...clamp, easing: (t) => t * t});
	return (
		<AbsoluteFill>
			<Stage16 bg="#2c3540">
				<StormSea id="u51" f={f} />
				<g transform={`translate(900,${650 + down + Math.sin(f / 9) * 10}) rotate(${r + rock})`}>
					<Tug s={1.05} />
				</g>
				{/* the waves in front */}
				<path d={`M -40,${700 + Math.sin(f / 6) * 10} ${Array.from({length: 21}, (_, i) => `L ${i * 100},${700 + Math.sin(i * 0.9 + f / 6) * 26}`).join(' ')} L 1960,1100 L -40,1100 Z`} fill="#1d2e3a" opacity={0.85} />
				{f >= sink && <Bubbles f={f} x={900} y={760} n={14} rise={140} spread={260} s={1.4} />}
			</Stage16>
			<Chip f={f} at={4} x={420} y={170} text="БУКСИР «JASCON-4»" color={INK} size={46} />
			<Chip f={f} at={w(n, 'волнение') - 4} x={420} y={265} text="СИЛЬНЫЙ ШТОРМ" color={BLUE} size={42} />
			<Chip f={f} at={roll + 10} x={1480} y={170} text="ПЕРЕВОРАЧИВАЕТСЯ" color={RED} size={46} />
			{f >= cook && (
				<div
					style={{
						position: 'absolute',
						left: 1480,
						top: 560,
						transform: `translate(-50%,-50%) scale(${pop(f, cook, 12)})`,
						background: '#fff',
						borderRadius: 26,
						padding: '14px 26px 18px',
						width: 460,
						boxShadow: '0 14px 30px rgba(0,0,0,0.4)',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: INK,
						textAlign: 'center',
					}}
				>
					<svg width={240} height={230} viewBox="-120 -560 240 230">
						<Harrison id="u51h" x={0} y={0} s={0.46} f={f} face={{eyes: f >= toilet ? 'wide' : 'open', mouth: f >= toilet ? 'o' : 'smile', brows: f >= toilet ? 'raised' : 'neutral'}} />
					</svg>
					<div style={{fontSize: 36}}>ХАРРИСОН ОКЕНЕ</div>
					<div style={{fontSize: 26, color: '#6a7280'}}>КОРАБЕЛЬНЫЙ КОК</div>
					{f >= toilet && (
						<div style={{marginTop: 8, display: 'inline-block', background: RED, color: '#fff', borderRadius: 12, padding: '4px 16px', fontSize: 30, transform: `scale(${pop(f, toilet, 10)})`}}>🚽 В ТУАЛЕТЕ</div>
					)}
				</div>
			)}
		</AbsoluteFill>
	);
};

// the room in the capsized tug, upside down: the toilet hangs from what is now the ceiling; lv — the water line (y)
const RX0 = 380;
const RX1 = 1540;
const RY0 = 190;
const RY1 = 900;
const Room: React.FC<{f: number; lv: number; dark?: number; children?: React.ReactNode}> = ({f, lv, dark = 0, children}) => (
	<g>
		<rect x={-40} y={-40} width={2000} height={1160} fill="#0a1a26" />
		<rect x={RX0 - 30} y={RY0 - 30} width={RX1 - RX0 + 60} height={RY1 - RY0 + 60} rx={20} fill="#3a3d44" />
		<rect x={RX0} y={RY0} width={RX1 - RX0} height={RY1 - RY0} fill="#c9c2b4" />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={RX0 + (i + 1) * 116} y1={RY0} x2={RX0 + (i + 1) * 116} y2={RY1} stroke="#b5ad9e" strokeWidth={4} />
		))}
		{/* the toilet, upside down at the top; the door upside down */}
		<g transform={`translate(${RX0 + 230},${RY0}) scale(1,-1)`}>
			<path d="M -70,0 L 70,0 L 60,-60 C 60,-110 -60,-110 -60,-60 Z" fill="#f3f3f3" stroke="#9aa0aa" strokeWidth={5} />
			<rect x={-80} y={-150} width={50} height={90} rx={8} fill="#f3f3f3" stroke="#9aa0aa" strokeWidth={5} />
		</g>
		<g transform={`translate(${RX1 - 240},${RY0})`}>
			<rect x={-90} y={0} width={180} height={420} fill="#8a6a4a" stroke="#5a4028" strokeWidth={6} />
			<circle cx={60} cy={210} r={12} fill="#f0c330" />
		</g>
		{children}
		{/* the water from the line down, see-through */}
		<path d={`M ${RX0},${lv + Math.sin(f / 9) * 4} ${Array.from({length: 13}, (_, i) => `L ${RX0 + i * 97},${lv + Math.sin(i + f / 8) * 5}`).join(' ')} L ${RX1},${RY1} L ${RX0},${RY1} Z`} fill="#1f5a7a" opacity={0.72} />
		<path d={`M ${RX0},${lv} ${Array.from({length: 13}, (_, i) => `L ${RX0 + i * 97},${lv + Math.sin(i + f / 8) * 5}`).join(' ')}`} stroke="#cfeaf6" strokeWidth={5} fill="none" opacity={0.8} />
		<rect x={-40} y={-40} width={2000} height={1160} fill="#020810" opacity={dark} />
	</g>
);
const POCKET = 530; // the water line under the air pocket (≈1.2 m of air in a 2.5 m room)

// ============================================================ 52. water rushes in, an air pocket stays under the ceiling; the tug lies on the bottom at 30 m =====
export const S52: React.FC = () => {
	const n = 52;
	const f = useCurrentFrame();
	const rush = w(n, 'вода') - 4;
	const bubble = w(n, 'пузырь') - 6;
	const metre = w(n, 'метра') - 6;
	const lies = w(n, 'ложится') - 6;
	if (f < lies) {
		const lv = interpolate(f, [rush, rush + 70], [RY1, POCKET], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
		return (
			<AbsoluteFill>
				<Stage16 bg="#0a1a26">
					<Room f={f} lv={lv}>
						<Harrison
							id="u52h"
							x={900}
							y={RY1 - 30}
							s={0.5}
							f={f}
							hat={false}
							face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [0, -0.6]}}
							armL={{target: [-240, -1100], bend: 1}}
							armR={{target: [240, -1100], bend: -1}}
						/>
					</Room>
					{f >= rush && f < rush + 70 && <Bubbles f={f} x={1300} y={RY1 - 20} n={12} rise={RY1 - lv} spread={300} s={1.2} />}
					{f >= bubble && (
						<g opacity={interpolate(f, [bubble, bubble + 10], [0, 1], clamp)}>
							<rect x={RX0 + 8} y={RY0 + 8} width={RX1 - RX0 - 16} height={POCKET - RY0 - 16} rx={20} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="26 16" />
						</g>
					)}
					{f >= metre && (
						<g opacity={interpolate(f, [metre, metre + 10], [0, 1], clamp)}>
							<line x1={RX1 + 70} y1={RY0} x2={RX1 + 70} y2={POCKET} stroke="#fff" strokeWidth={6} />
							<line x1={RX1 + 50} y1={RY0} x2={RX1 + 90} y2={RY0} stroke="#fff" strokeWidth={6} />
							<line x1={RX1 + 50} y1={POCKET} x2={RX1 + 90} y2={POCKET} stroke="#fff" strokeWidth={6} />
						</g>
					)}
				</Stage16>
				<Chip f={f} at={rush} x={960} y={120} text="ВОДА ВРЫВАЕТСЯ ВНУТРЬ" color={BLUE} size={48} to={bubble - 4} />
				<Chip f={f} at={bubble} x={960} y={120} text="ВОЗДУШНЫЙ ПУЗЫРЬ" color="#c98a1a" size={54} />
				<Chip f={f} at={metre} x={1720} y={(RY0 + POCKET) / 2} text="≈1,2 М" color={INK} size={44} />
			</AbsoluteFill>
		);
	}
	// the tug goes down upside down and lies on the bottom
	const t = interpolate(f, [lies, lies + 50], [0, 1], {...clamp, easing: (x) => 1 - (1 - x) * (1 - x)});
	const BOT = 940;
	const ty = interpolate(t, [0, 1], [250, BOT - 270]);
	return (
		<AbsoluteFill>
			<Stage16 bg="#061826">
				<SeaSection id="u52s" f={f} />
				<g transform={`translate(1100,${ty}) rotate(180)`}>
					<Tug s={0.95} />
				</g>
				{/* where the pocket of air is */}
				{t >= 1 && <circle cx={1150} cy={ty - 10} r={24 + 6 * Math.sin(f / 5)} fill="#fff6c0" opacity={0.85} stroke={YEL} strokeWidth={5} />}
				{t < 1 && <Bubbles f={f} x={1100} y={ty - 80} n={10} rise={200} spread={200} />}
			</Stage16>
			<Chip f={f} at={lies + 50} x={1150} y={ty - 140} text="ЗДЕСЬ ХАРРИСОН" color="#c98a1a" size={42} />
			<Chip f={f} at={w(n, 'тридцати') - 4} x={560} y={640} text="ГЛУБИНА 30 М" color={RED} size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 53. dark, cold, only water around; chest-deep he breathes the pocket's air — almost 60 hours =====
export const S53: React.FC = () => {
	const n = 53;
	const f = useCurrentFrame();
	const dark = w(n, 'темно') - 4;
	const cold = w(n, 'холодно') - 4;
	const chest = w(n, 'грудь') - 6;
	const breathe = w(n, 'дышит') - 4;
	const hours = w(n, 'час') - 4;
	const sixty = w(n, 'шестьдесят') - 4;
	const h = Math.round(interpolate(f, [hours, sixty + 10], [1, 60], {...clamp, easing: (t) => t * t}));
	const shiver = f >= cold ? Math.sin(f * 1.7) * 3 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0a1a26">
				<Room f={f} lv={POCKET} dark={interpolate(f, [dark - 6, dark + 10], [0, 0.55], clamp)}>
					<g transform={`translate(${shiver},0)`}>
						<Harrison
							id="u53h"
							x={900}
							y={RY1 + 20}
							s={0.5}
							f={f}
							hat={false}
							face={{eyes: 'open', mouth: f >= breathe && (f >> 4) % 2 ? 'o' : 'flat', brows: 'worried', look: [0, -0.3]}}
							armL={{target: [-200, -760], bend: 1}}
							armR={{target: [200, -760], bend: -1}}
						/>
					</g>
				</Room>
				{/* a faint light: his breath in the cold air */}
				{f >= breathe && (f >> 4) % 2 === 1 && <ellipse cx={900} cy={RY1 + 20 - 1000 * 0.5} rx={60} ry={24} fill="#dfefff" opacity={0.35} />}
			</Stage16>
			<Chip f={f} at={dark} x={330} y={110} text="ТЕМНО" color={INK} size={50} />
			<Chip f={f} at={cold} x={650} y={110} text="ХОЛОДНО" color={BLUE} size={50} />
			<Chip f={f} at={chest} x={1600} y={POCKET - 40} text="ПО ГРУДЬ В ВОДЕ" color={BLUE} size={42} />
			<Chip f={f} at={breathe} x={1540} y={POCKET - 150} text="ДЫШИТ ВОЗДУХОМ ПУЗЫРЯ" color="#c98a1a" size={36} />
			{f >= hours && (
				<div
					style={{
						position: 'absolute',
						left: 1500,
						top: 130,
						transform: `translate(-50%,-50%) scale(${pop(f, hours, 12)})`,
						background: 'rgba(10,12,20,0.88)',
						border: '3px solid rgba(255,255,255,0.2)',
						borderRadius: 18,
						padding: '8px 26px',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: '#fff',
						textAlign: 'center',
					}}
				>
					<div style={{fontSize: 22, letterSpacing: 2, opacity: 0.75}}>ПОД ВОДОЙ</div>
					<div style={{fontSize: 70, lineHeight: 1, color: h >= 60 ? YEL : '#fff'}}>{h} Ч</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

// a scuba diver swimming to the right (local: the body along x), with a lamp and its beam
const Diver: React.FC<{f: number; beam?: number}> = ({f, beam = 1}) => {
	const kick = Math.sin(f / 5) * 12;
	return (
		<g>
			{beam > 0 && <path d="M 240,10 L 900,-160 L 900,200 Z" fill="#fff6c8" opacity={0.22 * beam} />}
			{[-1, 1].map((sd) => (
				<g key={sd} transform={`translate(-110,${sd * 10}) rotate(${sd * kick})`}>
					<rect x={-150} y={-12} width={150} height={24} rx={12} fill="#22252b" />
					<path d="M -150,-12 L -240,-40 L -240,40 L -150,12 Z" fill={YEL} />
				</g>
			))}
			<rect x={-130} y={-42} width={250} height={84} rx={42} fill="#2c2f36" />
			<rect x={-100} y={-82} width={150} height={44} rx={20} fill={YEL} stroke="#b8902a" strokeWidth={4} />
			<path d="M 60,20 L 200,30" stroke="#22252b" strokeWidth={22} strokeLinecap="round" />
			<rect x={196} y={18} width={46} height={26} rx={8} fill="#9aa0aa" />
			<circle cx={150} cy={-18} r={40} fill="#2c2f36" />
			<rect x={150} y={-40} width={44} height={34} rx={10} fill="#9fd8ff" stroke={YEL} strokeWidth={6} />
		</g>
	);
};

// ============================================================ 54. the divers who came for the bodies find him: a hand out of the water grabs the diver =====
export const S54: React.FC = () => {
	const n = 54;
	const f = useCurrentFrame();
	const found = w(n, 'нашли') - 4;
	const rec = w(n, 'записи') - 6;
	const hand = w(n, 'рука') - 6;
	const grab = w(n, 'хватает') - 4;
	if (f < rec) {
		const x = interpolate(f, [0, rec], [-200, 760]);
		return (
			<AbsoluteFill>
				<Stage16 bg="#04101a">
					<rect x={-40} y={-40} width={2000} height={1160} fill="#06141f" />
					{/* the inside of the wreck: pipes and beams */}
					{[220, 860].map((y) => (
						<rect key={y} x={-40} y={y} width={2000} height={40} fill="#14232e" />
					))}
					{Array.from({length: 7}).map((_, i) => (
						<rect key={i} x={i * 300 + 60} y={220} width={30} height={680} fill="#101d27" />
					))}
					<g transform={`translate(${x},540)`}>
						<Diver f={f} />
					</g>
					<g transform={`translate(${x - 380},700) scale(0.8)`}>
						<Diver f={f + 9} />
					</g>
					<Bubbles f={f} x={x + 150} y={500} n={6} rise={300} spread={30} />
				</Stage16>
				<Chip f={f} at={found} x={1400} y={170} text="ВОДОЛАЗЫ" color="#c98a1a" size={50} />
				<Chip f={f} at={w(n, 'погибших') - 6} x={1400} y={265} text="ИСКАЛИ ПОГИБШИХ" color={INK} size={42} />
			</AbsoluteFill>
		);
	}
	// the camera of the diver: a green night picture, REC; a hand comes out of the dark water and grabs his glove
	const reach = interpolate(f, [hand, grab + 6], [0, 1], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
	const held = f >= grab + 6;
	const jolt = held ? Math.max(0, 1 - (f - grab - 6) / 10) * Math.sin(f * 2.4) * 10 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0b1a12">
				<defs>
					<radialGradient id="u54lamp" cx="0.62" cy="0.62" r="0.6">
						<stop offset="0" stopColor="#9fe0a8" stopOpacity={0.55} />
						<stop offset="1" stopColor="#0b1a12" stopOpacity={0} />
					</radialGradient>
				</defs>
				<rect x={-40} y={-40} width={2000} height={1160} fill="url(#u54lamp)" />
				{/* the diver's glove and lamp, bottom right */}
				<g transform={`translate(${1260 + jolt},${700 + jolt * 0.6}) rotate(-20)`}>
					<path d="M 600,300 L 60,30" stroke="#1a2a22" strokeWidth={90} strokeLinecap="round" />
					<ellipse cx={30} cy={10} rx={74} ry={52} fill="#22302a" />
					{[-1, 0, 1].map((k) => (
						<rect key={k} x={-60} y={-22 + k * 26} width={60} height={22} rx={11} fill="#22302a" />
					))}
				</g>
				{/* the hand out of the water, from the left */}
				{f >= hand && (
					<g transform={`translate(${interpolate(reach, [0, 1], [-260, 1150])},${interpolate(reach, [0, 1], [380, 640])}) rotate(18)`}>
						<path d="M -900,-40 L -40,0" stroke="#4a3020" strokeWidth={70} strokeLinecap="round" />
						<ellipse cx={0} cy={0} rx={58} ry={46} fill="#5a3a26" />
						{[-1, 0, 1, 2].map((k) => (
							<rect key={k} x={20} y={-34 + k * 22} width={held ? 40 : 70} height={18} rx={9} fill="#5a3a26" />
						))}
						<rect x={-30} y={-58} width={56} height={18} rx={9} fill="#5a3a26" transform="rotate(-30)" />
					</g>
				)}
				{/* scan lines and grain */}
				{Array.from({length: 54}).map((_, i) => (
					<rect key={i} x={-40} y={i * 20 + ((f * 3) % 20)} width={2000} height={3} fill="#000" opacity={0.18} />
				))}
				<rect x={-40} y={-40} width={2000} height={1160} fill="#3fa05a" opacity={0.08} />
			</Stage16>
			<div style={{position: 'absolute', left: 60, top: 50, fontFamily: HEAVY, fontWeight: 900, fontSize: 44, color: '#fff', display: 'flex', alignItems: 'center', gap: 14}}>
				<span style={{width: 30, height: 30, borderRadius: 15, background: RED, opacity: (f >> 4) % 2 ? 1 : 0.3}} /> REC
			</div>
			<div style={{position: 'absolute', right: 60, top: 54, fontFamily: HEAVY, fontWeight: 900, fontSize: 34, color: '#d8f0dc', opacity: 0.85}}>КАМЕРА ВОДОЛАЗА · 30 М</div>
			{f >= hand && <Chip f={f} at={hand + 6} x={560} y={260} text="РУКА!" color={RED} size={70} />}
			{held && <Chip f={f} at={grab + 6} x={1300} y={260} text="ХВАТАЕТ ВОДОЛАЗА" color={INK} size={50} />}
		</AbsoluteFill>
	);
};

// ============================================================ 55. one of twelve survived; the decompression chamber, the pressure brought down slowly =====
export const S55: React.FC = () => {
	const n = 55;
	const f = useCurrentFrame();
	const only = w(n, 'выжил') - 4;
	const chamber = w(n, 'барокамеру') - 6;
	const slowly = w(n, 'постепенно') - 6;
	if (f < chamber) {
		const grey = interpolate(f, [only, only + 14], [0, 1], clamp);
		return (
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1d3a5c 0%, #0b1626 80%)'}}>
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					{Array.from({length: 12}).map((_, i) => {
						const x = 400 + (i % 6) * 190;
						const y = 470 + Math.floor(i / 6) * 240;
						const me = i === 4;
						const c = me ? ORANGE : grey > 0 ? '#5a6270' : '#e9ecf2';
						const p = pop(f, 4 + i * 2, 10);
						return (
							<g key={i} transform={`translate(${x},${y}) scale(${p * (me && grey > 0 ? 1.15 : 1)})`} opacity={me ? 1 : 1 - grey * 0.55}>
								{me && grey > 0 && <circle cx={0} cy={-20} r={110} fill={ORANGE} opacity={0.22} />}
								<circle cx={0} cy={-80} r={40} fill={c} />
								<path d="M -60,60 C -60,-10 -40,-30 0,-30 C 40,-30 60,-10 60,60 Z" fill={c} />
							</g>
						);
					})}
				</svg>
				<Chip f={f} at={4} x={880} y={160} text="ЭКИПАЖ — 12 ЧЕЛОВЕК" color={INK} size={52} />
				<Chip f={f} at={only + 6} x={880} y={258} text="ВЫЖИЛ ТОЛЬКО ХАРРИСОН" color={ORANGE} size={46} />
				{f >= only + 10 && (
					<div
						style={{position: 'absolute', left: 1700, top: 590, transform: `translate(-50%,-50%) scale(${pop(f, only + 10, 12)})`, fontFamily: HEAVY, fontWeight: 900, fontSize: 90, color: '#fff', whiteSpace: 'nowrap'}}
					>
						1 ИЗ 12
					</div>
				)}
			</AbsoluteFill>
		);
	}
	const p = interpolate(f, [slowly, len(n)], [0.9, 0.35], clamp);
	const needle = -120 + p * 240;
	return (
		<AbsoluteFill>
			<Stage16 bg="#d9dee4">
				<rect x={-40} y={-40} width={2000} height={1160} fill="#d9dee4" />
				<rect x={-40} y={820} width={2000} height={300} fill="#b9c0c8" />
				{/* the chamber: a steel cylinder with a porthole */}
				<rect x={360} y={360} width={1000} height={420} rx={210} fill="#9aa6b2" stroke="#5e6872" strokeWidth={10} />
				{[520, 760, 1000, 1200].map((x) => (
					<line key={x} x1={x} y1={366} x2={x} y2={774} stroke="#7e8994" strokeWidth={6} />
				))}
				<rect x={460} y={780} width={60} height={60} fill="#5e6872" />
				<rect x={1200} y={780} width={60} height={60} fill="#5e6872" />
				<circle cx={860} cy={570} r={150} fill="#1d2e3a" stroke="#5e6872" strokeWidth={22} />
				<clipPath id="u55port">
					<circle cx={860} cy={570} r={140} />
				</clipPath>
				<g clipPath="url(#u55port)">
					<rect x={700} y={420} width={320} height={300} fill="#4a6a80" />
					<Harrison id="u55h" x={860} y={1080} s={0.5} f={f} hat={false} face={{eyes: 'narrow', mouth: 'smile', brows: 'neutral', look: [0.3, 0]}} />
				</g>
				<circle cx={860} cy={570} r={140} fill="#bfe8f8" opacity={0.15} />
				{/* the gauge */}
				<g transform="translate(1560,520)">
					<circle r={150} fill="#fff" stroke="#3a3d44" strokeWidth={14} />
					<path d="M -110,70 A 130,130 0 1 1 110,70" stroke={RED} strokeWidth={14} fill="none" opacity={0.3} />
					<line x1={0} y1={0} x2={Math.sin((needle * Math.PI) / 180) * 110} y2={-Math.cos((needle * Math.PI) / 180) * 110} stroke={INK} strokeWidth={10} strokeLinecap="round" />
					<circle r={16} fill={INK} />
					<text y={95} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={INK}>
						ДАВЛЕНИЕ
					</text>
				</g>
			</Stage16>
			<Chip f={f} at={chamber} x={860} y={250} text="БАРОКАМЕРА" color={INK} size={56} />
			<Chip f={f} at={slowly} x={1560} y={250} text="↓ ПОСТЕПЕННО" color={BLUE} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 63. Гога nods: he got it — and lies down on his back… on the sand =====
export const S63: React.FC = () => {
	const n = 63;
	const f = useCurrentFrame();
	const lies = w(n, 'ложится') - 6;
	if (f < lies) {
		const nod = Math.max(0, Math.sin(((f - 4) / 9) * Math.PI)) * (f < 40 ? 1 : 0);
		return (
			<AbsoluteFill>
				<Stage16 bg="#8fc8ee">
					<Sky id="u63" f={f} sun={[1660, 150]} />
					<WaterBody id="u63w" f={f} tone="sea" amp={8} />
					<WaterFront f={f} tone="sea" amp={8} />
					<Beach x1={1200} />
					<You x={520} y={WL - 30 + nod * 10} s={0.62} f={f} outfit="none" face={{eyes: nod > 0.3 ? 'narrow' : 'open', mouth: 'smile', brows: 'raised', look: [0.2, nod * 0.8]}} />
				</Stage16>
				<Chip f={f} at={w(n, 'запомнил') - 4} x={1100} y={240} text="ЗАПОМНИЛ!" color={GREEN} size={56} />
			</AbsoluteFill>
		);
	}
	// from above: a starfish on the sand
	return (
		<AbsoluteFill>
			<Stage16 bg={SAND}>
				<rect x={-40} y={-40} width={2000} height={1160} fill={SAND} />
				{Array.from({length: 40}).map((_, i) => (
					<circle key={i} cx={(i * 197) % 1920} cy={(i * 131) % 1080} r={3 + (i % 3)} fill="#d8bf86" />
				))}
				<rect x={-40} y={-40} width={420} height={1160} fill="#3aa0d4" opacity={0.9} />
				<path d={`M 380,-40 ${Array.from({length: 12}, (_, i) => `L ${380 + Math.sin(i + f / 8) * 14},${i * 100}`).join(' ')} L 380,1120`} stroke="#fff" strokeWidth={12} fill="none" opacity={0.8} />
				<Starfish f={f} x={1360} y={560} s={0.8} />
			</Stage16>
			<Chip f={f} at={4} x={1000} y={150} text="…НА ПЕСКЕ 😅" color={ORANGE} size={56} />
		</AbsoluteFill>
	);
};

// ============================================================ 64. the water is not evil; it does not forgive mistakes; know its rules — and summer stays summer =====
export const S64: React.FC = () => {
	const n = 64;
	const f = useCurrentFrame();
	const evil = w(n, 'злая') - 6;
	const forgive = w(n, 'прощает') - 6;
	const rules = w(n, 'правила') - 6;
	const summer = w(n, 'лето') - 6;
	const DECK = WL - 70;
	return (
		<AbsoluteFill>
			<Stage16 bg="#5a4a8e">
				<Sky id="u64" f={f} tone="sunset" sun={[1300, 470]} />
				<FarShore c="#3d3a66" d="#2e2c52" seed={12} />
				<WaterBody id="u64w" f={f} tone="dusk" amp={4} />
				<rect x={1180} y={WL + 10} width={240} height={420} fill="#ffb36a" opacity={0.25} />
				<Pier x1={760} deck={DECK} />
				<You x={290} y={DECK - 6} s={0.5} f={f} outfit="none" face={{eyes: 'narrow', mouth: 'smile', brows: 'neutral', look: [0.8, -0.2]}} />
				<Friend x={450} y={DECK - 6} s={0.45} f={f} look={[0.8, -0.2]} />
				<Sister x={590} y={DECK - 6} s={0.32} f={f} look={[0.8, -0.2]} />
				<WaterFront f={f} tone="dusk" amp={4} k={0.3} />
			</Stage16>
			<Chip f={f} at={evil} x={1320} y={150} text="ВОДА НЕ ЗЛАЯ" color={BLUE} size={56} to={summer - 6} />
			<Chip f={f} at={forgive} x={1320} y={250} text="НО НЕ ПРОЩАЕТ ОШИБОК" color={RED} size={50} to={summer - 6} />
			<Chip f={f} at={rules} x={1320} y={350} text="ЗНАЙ ЕЁ ПРАВИЛА" color={GREEN} size={50} to={summer - 6} />
			{f >= summer && (
				<div
					style={{
						position: 'absolute',
						left: 820,
						right: 40,
						top: 150,
						textAlign: 'center',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: '#fff',
						transform: `scale(${0.85 + 0.15 * pop(f, summer, 13)})`,
						opacity: Math.min(1, (f - summer) / 8),
						textShadow: '0 8px 0 rgba(60,30,80,0.45)',
					}}
				>
					<div style={{fontSize: 60}}>И ЛЕТО</div>
					<div style={{fontSize: 96, lineHeight: 1, color: '#ffd98a'}}>ОСТАНЕТСЯ ЛЕТОМ</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
