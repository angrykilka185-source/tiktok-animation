// «Каково это — утонуть» — shots 43–48: Гога's friend swam out too far and is drowning; Гога jumps in to save him
// (mistake five: the drowning man grabs his rescuer and pulls him under — that is why two drown); help from the shore:
// shout, call 112, throw something that floats (a ring, a ball, a board, an empty bottle); hold out a branch — lying
// down; «брось, а не прыгай». The pool in the evening: Гога minds his little sister and gets stuck in his phone;
// mistake six: children drown quietly and fast, even next to adults — a few centimetres of water in a bath are enough.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {StopChobi} from './chobiKit';
import {
	arm,
	Bank,
	BeachBall,
	Bottle,
	Branch,
	Bubbles,
	Chip,
	FarShore,
	Friend,
	HEAVY,
	INK,
	Kickboard,
	LifeRing,
	Lounger,
	Phone,
	Pool,
	RED,
	Ripples,
	Sister,
	Sky,
	Splash,
	Stage16,
	WaterBody,
	WaterFront,
	WL,
	You,
} from './kit';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const GREEN = '#3aa86a';
const BLUE = '#2f86e0';
type YF = React.ComponentProps<typeof You>['face'];
const ss = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// Гога swimming the crawl (dir 1 — to the right, −1 — to the left): the body slants down behind the head
const Swim: React.FC<{f: number; x: number; s?: number; dir?: 1 | -1; rate?: number; face?: YF}> = ({f, x, s = 0.55, dir = 1, rate = 1, face}) => {
	const ph = (f / 9) * rate;
	const cy = WL + 129 * s;
	const stroke = (p: number, side: 1 | -1) => {
		const k = 0.5 + 0.5 * Math.sin(p);
		return arm([side * (70 - 40 * k), -300 - 220 * k], [side * (60 - 50 * k), -190 - 460 * k]);
	};
	return (
		<g transform={`rotate(${45 * dir} ${x} ${cy})`}>
			<You x={x} y={cy + 300 * s} s={s} f={f} outfit="none" face={face ?? {eyes: 'open', mouth: 'tight', brows: 'worried', look: [0.5 * dir, -0.7]}} armL={stroke(ph, -1)} armR={stroke(ph + Math.PI, 1)} />
		</g>
	);
};
// the friend drowning the real way: upright, the head back, the mouth at the water, the arms pressing on the water
const FriendDrowning: React.FC<{f: number; x: number; s?: number; dy?: number; armL?: ReturnType<typeof arm>; armR?: ReturnType<typeof arm>; calm?: boolean}> = ({f, x, s = 0.42, dy = 0, armL, armR, calm}) => {
	const dip = calm ? Math.sin(f / 14) * 4 : Math.sin(f / 9) * 14 * s;
	const push = Math.sin(f / 4.5) * 10;
	return (
		<Friend
			x={x}
			y={WL + 505 * s + dip + dy}
			s={s}
			f={f}
			tilt={calm ? -4 : -14}
			look={calm ? [-0.6, 0] : [0.2, -1]}
			jaw={calm ? 0.1 : 0.5}
			armL={armL ?? arm([-150, -360], [-250, -330 + push])}
			armR={armR ?? arm([150, -360], [250, -330 - push])}
		/>
	);
};
const Lake: React.FC<{f: number; id: string; bank?: number; children?: React.ReactNode; shore?: React.ReactNode; front?: React.ReactNode}> = ({f, id, bank, children, shore, front}) => (
	<Stage16 bg="#8fc8ee">
		<Sky id={id} f={f} sun={[1660, 150]} />
		<FarShore seed={6} />
		<WaterBody id={`${id}-w`} f={f} amp={5} />
		{children}
		<WaterFront f={f} amp={5} />
		{bank !== undefined && <Bank x1={bank} />}
		{shore}
		{front}
	</Stage16>
);

// ============================================================ 43. the friend swam out too far and is drowning; Гога jumps in to save him =====
export const S43: React.FC = () => {
	const n = 43;
	const f = useCurrentFrame();
	const far = w(n, 'заплыл') - 4;
	const drown = w(n, 'тонет') - 4;
	const go = w(n, 'бросается') - 8;
	const run = ss((f - go) / 16);
	const jumpT = interpolate(f, [go + 16, go + 34], [0, 1], clamp);
	const inWater = f >= go + 34;
	const gx = interpolate(run, [0, 1], [360, 560]);
	const jx = interpolate(jumpT, [0, 1], [560, 860]);
	const jy = WL - 50 - Math.sin(jumpT * Math.PI) * 120 + jumpT * 200;
	return (
		<AbsoluteFill>
			<Lake
				f={f}
				id="u43"
				bank={620}
				shore={
					!inWater &&
					(f < go + 16 ? (
						<You x={gx} y={WL - 50} s={0.55} f={f} outfit="none" walk={f >= go ? (f - go) / 2.4 : undefined} face={{eyes: 'wide', mouth: f >= drown ? 'open' : 'flat', brows: 'worried', look: [0.9, 0]}} />
					) : (
						<g transform={`rotate(${jumpT * 70} ${jx} ${jy - 165})`}>
							<You x={jx} y={jy} s={0.55} f={f} outfit="none" face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0.9, 0.2]}} armL={arm([-70, -470], [-30, -580])} armR={arm([70, -470], [30, -580])} />
						</g>
					))
				}
				front={
					<>
						<Splash x={880} y={WL} p={(f - go - 32) / 22} s={1.2} />
						<Ripples x={880} y={WL + 4} p={(f - go - 34) / 40} />
					</>
				}
			>
				<FriendDrowning f={f} x={1450} />
				{inWater && <Swim f={f} x={900 + (f - go - 34) * 3} />}
			</Lake>
			<Chip f={f} at={far} x={1450} y={240} text="ДРУГ ЗАПЛЫЛ ДАЛЕКО" color={INK} size={46} />
			<Chip f={f} at={drown} x={1450} y={335} text="ТОНЕТ" color={RED} size={52} />
			<Chip f={f} at={go + 6} x={860} y={130} text="ГОГА — СПАСАТЬ!" color={BLUE} size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 44. mistake five: the drowning man grabs his rescuer and pulls him under — two drown =====
export const S44: React.FC = () => {
	const n = 44;
	const f = useCurrentFrame();
	const grab = w(n, 'хватается') - 6;
	const pull = w(n, 'тянет') - 4;
	const rescuer = w(n, 'спаситель') - 4;
	const two = w(n, 'двое') - 6;
	const sx = interpolate(f, [0, grab - 6], [560, 880], clamp);
	const held = f >= grab;
	const down = interpolate(f, [pull, pull + 50], [0, 170], {...clamp, easing: (t) => t * (2 - t)});
	const s = 0.55;
	const gy = WL + 470 * s + down; // Гога upright, treading water: his head over the surface until he is pulled under
	return (
		<AbsoluteFill>
			<Lake f={f} id="u44">
				{!held ? (
					<>
						<Swim f={f} x={sx} />
						<FriendDrowning f={f} x={1100} s={0.5} />
					</>
				) : (
					<>
						<You
							x={960}
							y={gy + Math.sin(f / 3) * 6}
							s={s}
							f={f}
							outfit="none"
							tilt={Math.sin(f / 4) * 8}
							face={{eyes: 'wide', mouth: down > 60 ? 'tight' : 'open', brows: 'worried', look: [0.4, -0.6], sweat: 1}}
							armL={arm([-150, -440], [-230, -520 + Math.sin(f / 2) * 50])}
							armR={arm([150, -440], [200, -360])}
						/>
						{/* the friend climbs onto him: the arms over his shoulders */}
						<Friend x={1110} y={gy - 40 + Math.sin(f / 3 + 1) * 6} s={0.5} f={f} tilt={-12} look={[-0.6, -0.4]} jaw={0.5} armL={arm([-170, -470], [-280, -540])} armR={arm([150, -470], [60, -600])} />
						<Bubbles f={f} x={1000} y={WL + 40} n={down > 20 ? 10 : 0} rise={60} spread={200} />
					</>
				)}
			</Lake>
			<Chip f={f} at={w(n, 'ошибка') - 2} x={960} y={130} text="ОШИБКА №5 · ПРЫГНУЛ СПАСАТЬ" color={RED} size={56} />
			<Chip f={f} at={grab} x={1500} y={300} text="ХВАТАЕТСЯ ЗА ВСЁ" color={INK} size={46} to={two - 8} />
			<Chip f={f} at={pull} x={1500} y={395} text="ТЯНЕТ ПОД ВОДУ" color={RED} size={46} to={two - 8} />
			<Chip f={f} at={rescuer} x={420} y={300} text="ДАЖЕ СПАСИТЕЛЯ" color={INK} size={46} to={two - 8} />
			{f >= two && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 300,
						transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(f, two, 10)})`,
						background: RED,
						color: '#fff',
						border: '8px solid #fff',
						borderRadius: 26,
						padding: '12px 40px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 84,
						boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
					}}
				>
					ТОНУТ ДВОЕ
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 45. help from the shore: shout, call 112, throw him something that floats =====
export const S45: React.FC = () => {
	const n = 45;
	const f = useCurrentFrame();
	const help = w(n, 'помогай') - 4;
	const shout = w(n, 'кричи') - 4;
	const call = w(n, 'звони') - 4;
	const throwAt = w(n, 'брось') - 4;
	const items: [string, number, React.ReactNode][] = [
		['КРУГ', w(n, 'круг') - 4, <LifeRing key="r" s={0.62} />],
		['МЯЧ', w(n, 'мяч') - 4, <BeachBall key="b" s={0.8} />],
		['ДОСКА', w(n, 'доску') - 4, <Kickboard key="k" s={0.62} />],
		['БУТЫЛКА', w(n, 'бутылку') - 6, <Bottle key="t" s={0.8} />],
	];
	const fly = interpolate(f, [throwAt, throwAt + 26], [0, 1], clamp);
	const landed = f >= throwAt + 26;
	const rx = landed ? 1360 + Math.sin(f / 14) * 4 : interpolate(fly, [0, 1], [520, 1360]);
	const ry = landed ? WL + Math.sin(f / 10) * 5 : interpolate(fly, [0, 1], [330, WL]) - Math.sin(fly * Math.PI) * 260;
	const PHONE = (
		<Phone s={0.55} glow={1}>
			<text x={0} y={12} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#16161c">
				112
			</text>
		</Phone>
	);
	const armR = f >= throwAt - 6 && f < throwAt + 10 ? arm([118, -430], [150, -560]) : f >= call ? arm([118, -346], [96, -470], {fist: true, item: PHONE, itemAng: -150}) : 'down';
	const armL = f >= shout && f < call ? arm([-120, -360], [-40, -470]) : 'down';
	return (
		<AbsoluteFill>
			<Lake
				f={f}
				id="u45"
				bank={700}
				shore={
					<You
						x={430}
						y={WL - 50}
						s={0.6}
						f={f}
						outfit="none"
						face={{eyes: 'wide', mouth: f >= shout && f < call + 30 ? 'open' : 'tight', brows: 'worried', look: f >= call && f < throwAt ? [0.2, 0.6] : [0.9, 0]}}
						armL={armL}
						armR={armR}
					/>
				}
				front={
					f >= throwAt && (
						<g transform={`translate(${rx},${ry}) rotate(${landed ? 0 : fly * 300}) ${landed ? 'scale(1,0.55)' : ''}`}>
							<LifeRing s={0.62} />
						</g>
					)
				}
			>
				<FriendDrowning f={f} x={1450} calm={landed} armL={landed ? arm([-150, -400], [-200, -330]) : undefined} />
			</Lake>
			<Chip f={f} at={help} x={960} y={130} text="✓ ПОМОГАЙ С БЕРЕГА" color={GREEN} size={56} />
			{f >= shout && f < call && (
				<div
					style={{
						position: 'absolute',
						left: 700,
						top: 250,
						transform: `translate(-50%,-50%) scale(${pop(f, shout, 10)})`,
						background: '#fff',
						border: `7px solid ${INK}`,
						borderRadius: 30,
						padding: '10px 30px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 50,
						color: RED,
					}}
				>
					СПАСАТЕЛИ!
				</div>
			)}
			<Chip f={f} at={call} x={720} y={250} text="📞 ЗВОНИ 112" color={RED} size={50} />
			{/* what floats */}
			{f >= items[0][1] && (
				<div
					style={{
						position: 'absolute',
						left: 1480,
						top: 300,
						transform: `translate(-50%,-50%) scale(${1.25 * pop(f, items[0][1], 12)})`,
						background: '#fff',
						borderRadius: 26,
						padding: '12px 22px 14px',
						boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: INK,
					}}
				>
					<div style={{fontSize: 26, textAlign: 'center', marginBottom: 6}}>ЧТО ДЕРЖИТСЯ НА ВОДЕ</div>
					<div style={{display: 'flex', gap: 14}}>
						{items.map(([t, a, icon]) => (
							<div key={t} style={{width: 140, textAlign: 'center', opacity: f >= a ? 1 : 0.15, transform: `scale(${f >= a ? pop(f, a, 10) : 1})`}}>
								<svg width={120} height={110} viewBox="-60 -55 120 110">
									{icon}
								</svg>
								<div style={{fontSize: 24}}>{t}</div>
							</div>
						))}
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 46. hold out a branch — lying down, so you are not pulled in; «брось, а не прыгай» =====
export const S46: React.FC = () => {
	const n = 46;
	const f = useCurrentFrame();
	const stick = w(n, 'палку') - 4;
	const lie = w(n, 'ляг') - 6;
	const pulled = w(n, 'утянуло') - 4;
	const motto = w(n, 'брось') - 4;
	const s = 0.55;
	const lieT = interpolate(f, [lie, lie + 16], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const lying = lieT >= 1;
	const FX = 1330;
	const fhx = FX - 0.42 * 230; // the friend's hand on the branch
	const fhy = WL - 14;
	// standing: the hands at the chest holding the branch out; lying: the arms out over the head towards the water
	const gx = 600;
	const standHand: [number, number] = [gx + 0.55 * 120, WL - 50 - 0.55 * 420];
	const lieY = WL - 50 - 70 * s;
	const lieHand: [number, number] = [gx + 700 * s, lieY];
	const hand: [number, number] = [standHand[0] + (lieHand[0] - standHand[0]) * lieT, standHand[1] + (lieHand[1] - standHand[1]) * lieT];
	const ang = (Math.atan2(fhy - hand[1], fhx - hand[0]) * 180) / Math.PI;
	const blen = Math.hypot(fhx - hand[0], fhy - hand[1]) + 30;
	return (
		<AbsoluteFill>
			<Lake
				f={f}
				id="u46"
				bank={860}
				shore={
					<>
						{!lying ? (
							<g transform={`rotate(${lieT * 90} ${gx} ${WL - 50})`}>
								<You
									x={gx}
									y={WL - 50}
									s={s}
									f={f}
									outfit="none"
									face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0.9, 0.2]}}
									armR={arm([118, -380], [150, -430], {fist: true})}
									armL={arm([-60, -350], [60, -420], {fist: true})}
								/>
							</g>
						) : (
							<g transform={`rotate(90 ${gx} ${lieY})`}>
								<You
									x={gx}
									y={lieY}
									s={s}
									f={f}
									outfit="none"
									face={{eyes: 'open', mouth: 'tight', brows: 'worried', look: [-0.2, -0.9]}}
									armL={arm([-40, -600], [-20, -720], {fist: true})}
									armR={arm([40, -600], [20, -720], {fist: true})}
								/>
							</g>
						)}
						{f >= stick - 10 && (
							<g transform={`translate(${hand[0]},${hand[1]}) rotate(${ang})`}>
								<Branch len={blen} />
							</g>
						)}
					</>
				}
			>
				<FriendDrowning f={f} x={FX} calm={lying} armL={lying ? arm([-150, -420], [-230, -470], {fist: true}) : undefined} />
			</Lake>
			<Chip f={f} at={stick} x={1420} y={290} text="ПАЛКА ИЛИ ДЛИННАЯ ВЕТКА" color={INK} size={46} to={motto - 10} />
			<Chip f={f} at={lie} x={560} y={200} text="✓ СНАЧАЛА ЛЯГ НА БЕРЕГ" color={GREEN} size={50} to={motto - 10} />
			<Chip f={f} at={pulled} x={560} y={295} text="ЧТОБЫ ТЕБЯ НЕ УТЯНУЛО" color={INK} size={42} to={motto - 10} />
			{f >= motto && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 250,
						transform: `translate(-50%,-50%) rotate(-3deg) scale(${pop(f, motto, 11)})`,
						background: GREEN,
						color: '#fff',
						border: '9px solid #fff',
						borderRadius: 30,
						padding: '16px 50px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 96,
						boxShadow: '0 16px 34px rgba(0,0,0,0.35)',
						whiteSpace: 'nowrap',
					}}
				>
					БРОСЬ, А НЕ ПРЫГАЙ
				</div>
			)}
		</AbsoluteFill>
	);
};

// the pool in the evening: Гога on the deck by the lounger, the little sister in the water
const PoolScene: React.FC<{f: number; id: string; children?: React.ReactNode; deck?: React.ReactNode}> = ({f, id, children, deck}) => (
	<Stage16 bg="#3c3f78">
		<Pool id={id} f={f} />
		<Lounger x={150} y={520} />
		{children}
		<WaterFront f={f} wl={560} tone="pool" x0={300} amp={3} k={0.45} />
		{deck}
	</Stage16>
);
const SIS_X = 980;
const SIS_Y = 760; // her feet when she floats with the head over the water
// Гога on the deck: watching her, or stuck in the phone
const GogaDeck: React.FC<{f: number; phone: boolean; look?: [number, number]; x?: number}> = ({f, phone, look, x = 230}) => (
	<You
		x={x}
		y={520}
		s={0.55}
		f={f}
		outfit="none"
		face={phone ? {eyes: 'narrow', mouth: 'smile', brows: 'neutral', look: look ?? [0.1, 0.9]} : {eyes: 'open', mouth: 'smile', brows: 'neutral', look: look ?? [0.9, 0.3]}}
		armR={
			phone
				? arm([100, -330], [60, -420], {
						fist: true,
						item: <Phone s={0.55} glow={1} />,
						itemAng: -160,
					})
				: 'down'
		}
	/>
);

// ============================================================ 47. evening, the pool: Гога minds his little sister — and gets stuck in his phone =====
export const S47: React.FC = () => {
	const n = 47;
	const f = useCurrentFrame();
	const watch = w(n, 'присматривает') - 4;
	const phone = w(n, 'залипает') - 8;
	const minute = w(n, 'минутку') - 6;
	const play = Math.sin(f / 6);
	return (
		<AbsoluteFill>
			<PoolScene f={f} id="u47" deck={<GogaDeck f={f} phone={f >= phone} />}>
				<Sister x={SIS_X} y={SIS_Y + Math.sin(f / 12) * 6} s={0.45} f={f} look={[-0.5, 0]} jaw={0.4} armL={arm([-130, -420], [-200, -500 + play * 60])} armR={arm([130, -420], [200, -500 - play * 60])} />
				<Splash x={SIS_X - 90} y={560} p={(f % 24) / 24} s={0.5} />
			</PoolScene>
			<Chip f={f} at={4} x={960} y={130} text="ВЕЧЕР · БАССЕЙН" color="#5a4a8e" size={50} />
			<Chip f={f} at={watch} x={1330} y={240} text="ПРИСМАТРИВАЕТ ЗА СЕСТРЁНКОЙ" color={GREEN} size={42} to={phone} />
			<Chip f={f} at={phone + 4} x={820} y={250} text="📱 ЗАЛИПАЕТ В ТЕЛЕФОН" color={RED} size={46} />
			<Chip f={f} at={minute} x={820} y={345} text="«ВСЕГО НА МИНУТКУ»" color={INK} size={44} />
		</AbsoluteFill>
	);
};

// a bath with a few centimetres of water and a rubber duck
const Bath: React.FC = () => (
	<g>
		<path d="M -230,-40 L 230,-40 C 230,60 160,110 0,110 C -160,110 -230,60 -230,-40 Z" fill="#fff" stroke="#9aa6b2" strokeWidth={8} />
		<path d="M -200,62 C -150,96 150,96 200,62 L 196,72 C 150,104 -150,104 -196,72 Z" fill="#7fd0f0" />
		<rect x={-250} y={-56} width={500} height={22} rx={10} fill="#e9eef3" stroke="#9aa6b2" strokeWidth={6} />
		<path d="M 180,-56 L 180,-150 L 120,-150" stroke="#9aa6b2" strokeWidth={14} fill="none" strokeLinecap="round" />
		<g transform="translate(-60,60)">
			<ellipse cx={0} cy={0} rx={34} ry={20} fill="#ffd23a" />
			<circle cx={22} cy={-20} r={16} fill="#ffd23a" />
			<path d="M 36,-20 L 50,-16 L 36,-12 Z" fill="#f08a2a" />
			<circle cx={26} cy={-24} r={3} fill="#16161c" />
		</g>
		<line x1={220} y1={62} x2={220} y2={100} stroke={RED} strokeWidth={5} />
		<line x1={206} y1={62} x2={234} y2={62} stroke={RED} strokeWidth={5} />
		<line x1={206} y1={100} x2={234} y2={100} stroke={RED} strokeWidth={5} />
	</g>
);

// ============================================================ 48. mistake six: children drown quietly and fast, even next to adults; a bath is enough =====
export const S48: React.FC = () => {
	const n = 48;
	const f = useCurrentFrame();
	const kids = w(n, 'дети') - 6;
	const near = w(n, 'рядом') - 6;
	const bath = w(n, 'маленькому') - 6;
	const notice = near + 34;
	// the sister slips under: frozen half-way while Чоби stops it; then quietly under
	const slip = f < kids ? 0.55 : interpolate(f, [kids, kids + 30], [0.55, 1], clamp);
	const saved = interpolate(f, [notice + 20, notice + 44], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const sy = SIS_Y + slip * 150 - saved * 150;
	const fr = f < kids ? 0 : f;
	const gogaIn = f >= notice;
	const gx = interpolate(f, [notice, notice + 20], [230, 860], clamp);
	return (
		<AbsoluteFill>
			<PoolScene
				f={fr}
				id="u48"
				deck={
					!gogaIn ? (
						<GogaDeck f={fr} phone />
					) : f < notice + 20 ? (
						<You
							x={gx}
							y={520 + (gx - 230) * 0.12}
							s={0.55}
							f={f}
							outfit="none"
							face={{eyes: 'wide', mouth: 'open', brows: 'raised', look: [0.9, 0.4]}}
							armL={arm([-70, -470], [-30, -580])}
							armR={arm([70, -470], [30, -580])}
							tilt={20}
						/>
					) : undefined
				}
			>
				<Sister x={SIS_X} y={sy} s={0.45} f={fr} look={[0, -0.8]} jaw={saved > 0.5 ? 0.45 : 0.15} armL={arm([-130, -420], [-170, -520])} armR={arm([130, -420], [170, -520])} />
				{gogaIn && f >= notice + 20 && (
					<You
						x={900}
						y={560 + 470 * 0.55 - saved * 20}
						s={0.55}
						f={f}
						outfit="none"
						face={{eyes: 'wide', mouth: 'open', brows: 'worried', look: [0.6, -0.2]}}
						armR={arm([140, -420], [230, -440])}
						armL={arm([-130, -420], [-190, -360])}
					/>
				)}
				{f >= kids && saved < 0.5 && <Bubbles f={f} x={SIS_X} y={sy - 250} n={3} rise={sy - 250 - 560} spread={20} s={0.7} />}
				{f >= notice + 20 && <Splash x={900} y={560} p={(f - notice - 20) / 20} s={1} />}
			</PoolScene>
			{f < kids && <AbsoluteFill style={{background: '#1a2a3a', opacity: 0.18}} />}
			<StopChobi n={n} f={f} at={0} to={kids - 14} label="ОШИБКА №6 · ТЕЛЕФОН" labelAt={w(n, 'ошибка') - 2} />
			<Chip f={f} at={w(n, 'тихо') - 4} x={1240} y={180} text="ТИХО" color={INK} size={48} to={near - 6} />
			<Chip f={f} at={w(n, 'быстро') - 4} x={1500} y={180} text="БЫСТРО" color={RED} size={48} to={near - 6} />
			<Chip f={f} at={w(n, 'всплесков') - 6} x={1190} y={280} text="БЕЗ ВСПЛЕСКОВ" color={BLUE} size={44} to={near - 6} />
			<Chip f={f} at={w(n, 'криков') - 4} x={1650} y={280} text="БЕЗ КРИКОВ" color={BLUE} size={44} to={near - 6} />
			<Chip f={f} at={near} x={820} y={240} text="РЯДОМ СО ВЗРОСЛЫМ" color={RED} size={48} to={bath - 6} />
			{f >= bath && (
				<div
					style={{
						position: 'absolute',
						left: 1420,
						top: 330,
						width: 640,
						transform: `translate(-50%,-50%) scale(${pop(f, bath, 12)})`,
						background: '#fff',
						borderRadius: 30,
						padding: '18px 24px 20px',
						boxShadow: '0 14px 34px rgba(0,0,0,0.35)',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: INK,
						textAlign: 'center',
					}}
				>
					<svg width={560} height={300} viewBox="-280 -170 560 300">
						<Bath />
					</svg>
					<div style={{fontSize: 34, lineHeight: 1.15}}>
						МАЛЫШУ ХВАТИТ <span style={{color: RED}}>НЕСКОЛЬКИХ СМ</span> ВОДЫ
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
