// «5 человек, которые пережили невозможное» — the fourth story: Арон Ралстон, Blue John Canyon, Utah, April–May 2003.
// 36 (alone in a narrow canyon; told nobody where he went), 37 (climbing down, a boulder of about 360 kg comes loose
// and pins his right arm to the wall), 38 (it won't move; nobody to call; nobody will look — nobody knows where he is),
// 39 (hour after hour, day after day; on day four the water runs out), 40 (127 hours; he frees himself — at the price
// of his arm: shown only as darkness and words), 41 (one-handed down a rope from a ~20 m cliff; on to the car), 42 (a
// Dutch family: water, biscuits, they call for help; a helicopter).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {Heli} from './air';
import {Big, Bottle, Chip, GREEN, HEAVY, Inset, INK, lin, NameTag, Plaque, RED, rnd, shake, sm, Stage16, StoryCard, YEL} from './kit';
import {headY, P} from './people';
import {Boulder, CliffFace, Desert, SlotCanyon} from './rock';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const E = Easing.inOut(Easing.sin);
// the right arm (his own: the viewer-left arm when he faces us) after the canyon: bandaged, the forearm across the
// chest in a white sling (the bandage covers the end of the arm)
const SLING_ARM = {target: [40, -700] as [number, number], bend: 1 as const};
const BANDAGE = <ellipse cx={0} cy={18} rx={40} ry={44} fill="#f4f2ea" stroke="#d8d4c8" strokeWidth={4} />;
const Sling: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const T = (u: number, v: number) => `${x + u * s},${y + v * s}`;
	return (
		<g>
			<path d={`M ${T(110, -900)} L ${T(140, -880)} L ${T(-40, -660)} L ${T(-80, -690)} Z`} fill="#f4f2ea" stroke="#d8d4c8" strokeWidth={3} />
			<path d={`M ${T(-170, -700)} Q ${T(-40, -600)} ${T(110, -690)} L ${T(100, -740)} Q ${T(-40, -660)} ${T(-150, -750)} Z`} fill="#f4f2ea" stroke="#d8d4c8" strokeWidth={3} />
		</g>
	);
};
// a desert canyon maze seen from far above
const Maze: React.FC<{seed?: number}> = ({seed = 3}) => (
	<g>
		<rect x={-200} y={-200} width={2320} height={1500} fill="#d8945a" />
		{Array.from({length: 40}).map((_, i) => {
			const x0 = rnd(seed + i) * 2000 - 40;
			const y0 = rnd(seed * 3 + i) * 1200 - 60;
			const a = rnd(seed * 7 + i) * Math.PI * 2;
			const L = 120 + rnd(i + 9) * 260;
			const x1 = x0 + Math.cos(a) * L;
			const y1 = y0 + Math.sin(a) * L;
			const cx = (x0 + x1) / 2 + (rnd(i + 2) - 0.5) * 120;
			const cy = (y0 + y1) / 2 + (rnd(i + 4) - 0.5) * 120;
			return <path key={i} d={`M ${x0},${y0} Q ${cx},${cy} ${x1},${y1}`} stroke={i % 3 ? '#7a3a1e' : '#5a2a14'} strokeWidth={6 + rnd(i) * 10} fill="none" strokeLinecap="round" />;
		})}
		{Array.from({length: 26}).map((_, i) => (
			<ellipse key={`m${i}`} cx={rnd(i * 5) * 1920} cy={rnd(i * 5 + 1) * 1080} rx={40 + rnd(i) * 60} ry={20 + rnd(i + 3) * 30} fill="#e8aa6a" opacity={0.6} />
		))}
	</g>
);

// ============================================================ 36. Story 4: Utah, 26 April 2003 — Арон Ралстон alone in a narrow canyon; told nobody =====
export const S36: React.FC = () => {
	const n = 36;
	const f = useCurrentFrame();
	const out = w(n, 'арон') - 4;
	const alone = w(n, 'одиночку') - 4;
	const nobody = w(n, 'никому') - 4;
	const t = lin(f, out, len(n));
	const s = 0.5 + t * 0.12;
	const ax = 960;
	const ay = 980 + t * 40;
	return (
		<AbsoluteFill>
			{f >= out - 2 && (
				<Stage16 bg="#8a3a1e">
					<SlotCanyon id="z6s36" f={f} gap={560} dy={-t * 80} />
					<P who="aron" id="z6s36a" x={ax} y={ay} scale={s} walk={f / 4} backpack face={{eyes: 'open', mouth: 'smile', brows: 'neutral', look: [0.1, -0.2]}} />
				</Stage16>
			)}
			{f >= out && <NameTag f={f} at={out + 4} x={ax} y={ay - headY('aron') * s - 120} name="АРОН РАЛСТОН" sub="27 ЛЕТ" color="#e0702e" size={44} />}
			{f >= alone && <Chip f={f} at={alone} x={1500} y={300} text="В ОДИНОЧКУ" color={INK} size={52} />}
			{f >= nobody && <Chip f={f} at={nobody} x={1500} y={420} text="НИКОМУ НЕ СКАЗАЛ" color={RED} size={52} />}
			<StoryCard f={f} n={4} place="utah" name="ЮТА · США" date="26.04.2003" pinAt={w(n, 'штат')} dateAt={w(n, 'двадцать')} out={out} />
		</AbsoluteFill>
	);
};

// ============================================================ 37. climbing down, a ~360 kg boulder comes loose and pins his right arm to the wall =====
export const S37: React.FC = () => {
	const n = 37;
	const f = useCurrentFrame();
	const sudden = w(n, 'вдруг') - 2;
	const kg = w(n, 'трёхсот') - 6;
	const fall = w(n, 'срывается') - 2;
	const pin = w(n, 'прижимает') - 6;
	const AX = 960;
	const down = lin(f, 0, sudden) * 160;
	const ay = 900 + down;
	// the boulder: wedged above, wobbles, drops onto his raised hand at the wall
	const wob = f >= sudden && f < fall ? Math.sin(f * 1.7) * 3 : 0;
	const drop = sm(f, fall, pin + 4);
	const bx = 700 + drop * 40;
	const by = 200 + drop * 380;
	const pinned = f >= pin + 4;
	const [sx, sy] = shake(f, pin + 4, 1.4, 24);
	const s = 0.52;
	return (
		<AbsoluteFill>
			<Stage16 bg="#8a3a1e">
				<g transform={`translate(${sx},${sy})`}>
					<SlotCanyon id="z6s37" f={f} gap={440} dy={down * 0.5} />
					<P
						who="aron"
						id="z6s37a"
						x={AX}
						y={ay}
						scale={s}
						backpack
						face={{
							eyes: pinned ? 'wide' : f >= sudden ? 'wide' : 'open',
							mouth: pinned ? 'open' : f >= sudden ? 'o' : 'tight',
							brows: pinned ? 'worried' : f >= sudden ? 'raised' : 'neutral',
							look: f >= sudden ? [-0.5, -0.8] : [0, 0.4],
							sweat: pinned ? 1 : 0,
						}}
						armL={pinned ? {target: [-360, -1150], bend: 1} : {target: [-330, -1000], bend: 1}}
						armR={{target: [330, -1000], bend: -1}}
					/>
					<g transform={`rotate(${wob} ${bx} ${by})`}>
						<Boulder x={bx} y={by} r={130} rot={drop * 30} />
					</g>
					{pinned &&
						[0, 1, 2, 3, 4, 5].map((k) => {
							const t = Math.min(1, (f - pin - 4) / 30);
							return <circle key={k} cx={bx - 100 + k * 40 + t * (k - 2.5) * 30} cy={by + 110 - t * 40} r={20 + t * 30} fill="#c8845a" opacity={0.5 * (1 - t)} />;
						})}
				</g>
			</Stage16>
			<Chip f={f} at={8} x={1450} y={200} text="СПУСКАЕТСЯ МЕЖДУ СКАЛ" color={INK} size={44} to={sudden - 4} />
			{f >= kg && <Plaque f={f} at={kg} x={1450} y={240} text="≈ 360 КГ" sub="КАМЕНЬ" color={RED} size={64} />}
			{pinned && <Chip f={f} at={pin + 8} x={480} y={560} text="ПРАВАЯ РУКА ЗАЖАТА" color={RED} size={46} />}
		</AbsoluteFill>
	);
};

// pinned: Арон under the boulder (the arm raised into it), the canyon round him
const Pinned: React.FC<{f: number; face: React.ComponentProps<typeof P>['face']; armR?: React.ComponentProps<typeof P>['armR']; night?: number; id: string; itemR?: React.ReactNode}> = ({
	f,
	face,
	armR,
	night = 0,
	id,
	itemR,
}) => (
	<g>
		<SlotCanyon id={`${id}c`} f={f} gap={440} dy={80} night={night} />
		<P who="aron" id={`${id}a`} x={960} y={1060} scale={0.52} backpack breathe={f} face={face} armL={{target: [-360, -1150], bend: 1}} armR={armR ?? {target: [150, -600], bend: -1}} itemR={itemR} />
		<Boulder x={740} y={580} r={130} rot={30} />
	</g>
);

// ============================================================ 38. it won't move; nobody to call; nobody will look — nobody knows where he is =====
export const S38: React.FC = () => {
	const n = 38;
	const f = useCurrentFrame();
	const push = w(n, 'сдвинуть');
	const call = w(n, 'звать') - 4;
	const look = w(n, 'искать') - 8;
	const where = w(n, 'знает') - 6;
	const aerial = f >= look;
	const z = interpolate(f, [look, look + 40], [3, 1], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#8a3a1e">
				{!aerial && (
					<g>
						<Pinned
							f={f}
							id="z6s38"
							face={{eyes: f >= call ? 'wide' : 'narrow', mouth: f >= call ? 'open' : 'tight', brows: f >= call ? 'worried' : 'angry', look: [-0.4, -0.6], sweat: 1}}
							armR={f < call ? {target: [-80 + Math.sin(f / 2) * 8, -1100], bend: -1} : {target: [180, -980], bend: -1}}
						/>
						{f >= call &&
							[0, 1, 2].map((k) => {
								const t = ((f - call + k * 12) % 36) / 36;
								return <ellipse key={k} cx={960} cy={420 - t * 360} rx={120 + t * 300} ry={40 + t * 80} fill="none" stroke="#fff6e0" strokeWidth={6} opacity={0.7 * (1 - t)} />;
							})}
					</g>
				)}
				{aerial && (
					<g transform={`translate(960,540) scale(${z}) translate(-960,-540)`}>
						<Maze />
						<circle cx={960} cy={540} r={10} fill={RED} />
						<circle cx={960} cy={540} r={26} fill="none" stroke={RED} strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(f / 4)} />
					</g>
				)}
			</Stage16>
			{!aerial && <Chip f={f} at={push + 6} x={1460} y={220} text="НЕ СДВИНУТЬ" color={RED} size={56} to={call - 4} />}
			{!aerial && f >= call && (
				<div
					style={{
						position: 'absolute',
						left: 1400,
						top: 360,
						transform: `translate(-50%,-50%) scale(${pop(f, call, 12)})`,
						background: '#fff',
						border: `6px solid ${INK}`,
						borderRadius: 26,
						padding: '10px 30px',
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 56,
						color: INK,
					}}
				>
					ПОМОГИТЕ!
				</div>
			)}
			{!aerial && f >= call + 30 && <Chip f={f} at={call + 30} x={1400} y={500} text="НЕКОГО ЗВАТЬ" color={INK} size={44} />}
			{aerial && <Big f={f} at={look + 20} text="?" y={300} x={1200} size={240} color={YEL} />}
			{aerial && <Chip f={f} at={where} x={960} y={760} text="НИКТО НЕ ЗНАЕТ, ГДЕ ОН" color={RED} size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 39. hour after hour, day after day he tries to get free; day four — the water runs out =====
const Tool: React.FC = () => (
	<g>
		<rect x={-8} y={-6} width={16} height={46} rx={5} fill="#c8402e" />
		<path d="M -5,40 L -5,80 L 5,76 L 5,40 Z" fill="#dfe6ee" />
	</g>
);
export const S39: React.FC = () => {
	const n = 39;
	const f = useCurrentFrame();
	const water = w(n, 'четвёртый') - 6;
	const gone = w(n, 'кончается') - 4;
	// day and night go by: the light in the slot comes and goes
	const night = water > f ? (1 - Math.cos((f / (water || 1)) * Math.PI * 6)) / 2 : 0;
	const level = interpolate(f, [water, gone + 20], [0.12, 0], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#8a3a1e">
				<Pinned f={f} id="z6s39" night={night} face={{eyes: 'narrow', mouth: 'tight', brows: 'angry', look: [-0.4, -0.7], sweat: 1}} armR={{target: [-60 + Math.sin(f / 3) * 30, -1120], bend: -1}} itemR={<Tool />} />
				{night > 0.05 && <rect x={0} y={0} width={1920} height={1080} fill="#050818" opacity={night * 0.35} />}
				<Inset id="z6s39i" x={1500} y={420} r={210} p={pop(f, water, 14)} s={1} bg="#fbe8d0">
					<rect x={-300} y={-300} width={600} height={600} fill="#f4d8b8" />
					<Bottle x={0} y={130} s={1.1} level={level} />
				</Inset>
			</Stage16>
			<Chip f={f} at={4} x={1460} y={180} text="ЧАС ЗА ЧАСОМ" color={INK} size={48} to={water - 6} />
			<Chip f={f} at={w(n, 'день')} x={1460} y={290} text="ДЕНЬ ЗА ДНЁМ" color={INK} size={48} to={water - 6} />
			{f >= gone && <Chip f={f} at={gone} x={1500} y={720} text="ВОДА: 0" color={RED} size={58} />}
		</AbsoluteFill>
	);
};

// ============================================================ 40. the fifth day, 127 hours; he decides — and frees himself, at the price of his arm =====
export const S40: React.FC = () => {
	const n = 40;
	const f = useCurrentFrame();
	const h = w(n, 'сто') - 4;
	const decide = w(n, 'решается') - 10;
	const free = w(n, 'освобождает') - 8;
	const price = w(n, 'ценой') - 4;
	const dark = lin(f, free, free + 18);
	const close = interpolate(f, [decide - 10, decide + 30], [1, 1.9], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#1a0e0a">
				<g transform={`translate(960,${430}) scale(${close}) translate(-960,-430)`}>
					<Pinned f={f} id="z6s40" night={0.8} face={{eyes: f >= decide ? 'open' : 'narrow', mouth: 'tight', brows: f >= decide ? 'angry' : 'worried', look: f >= decide ? [0, 0] : [-0.3, 0.5], sweat: 1}} />
				</g>
				<rect x={0} y={0} width={1920} height={1080} fill="#050818" opacity={0.3} />
				<rect x={0} y={0} width={1920} height={1080} fill="#000000" opacity={dark} />
			</Stage16>
			<Chip f={f} at={4} x={960} y={170} text="ПЯТЫЕ СУТКИ" color={INK} size={52} to={decide - 6} />
			<Big f={f} at={h} text="127 ЧАСОВ" y={300} size={150} to={decide - 6} />
			<Big f={f} at={w(n, 'освобождает') + 2} text="ОН ОСВОБОЖДАЕТ СЕБЯ САМ" y={420} size={70} />
			<Big f={f} at={price} text="ЦЕНОЙ РУКИ" y={560} size={120} color="#ff6a5a" />
		</AbsoluteFill>
	);
};

// ============================================================ 41. with one hand he abseils down a ~20 m cliff — and walks to the car =====
export const S41: React.FC = () => {
	const n = 41;
	const f = useCurrentFrame();
	const walk = w(n, 'идёт') - 6;
	const t = lin(f, 4, walk - 4);
	const dy = t * 520;
	return (
		<AbsoluteFill>
			<Stage16 bg="#4f9ae0">
				{f < walk && (
					<g>
						<Desert id="z6s41" hz={980} />
						<CliffFace x0={560} x1={1360} y0={60} dy={dy} />
						<line x1={960} y1={-100} x2={960} y2={1200} stroke="#f0c330" strokeWidth={6} />
						<P who="aron" id="z6s41a" x={960} y={760} scale={0.5} back backpack armsBehind armR={{target: [10, -1140], bend: -1}} armL={SLING_ARM} face={{eyes: 'open'}} />
						{/* the measure: about 20 m */}
						<g transform={`translate(1500,${120 - dy * 0.3})`}>
							<line x1={0} y1={0} x2={0} y2={900} stroke="#ffffff" strokeWidth={8} />
							<line x1={-30} y1={0} x2={30} y2={0} stroke="#ffffff" strokeWidth={8} />
							<line x1={-30} y1={900} x2={30} y2={900} stroke="#ffffff" strokeWidth={8} />
						</g>
					</g>
				)}
				{f >= walk && (
					<g>
						<Desert id="z6s41b" dx={(f - walk) * 6} hz={600} />
						<P who="aron" id="z6s41w" x={800} y={900} scale={0.5} walk={f / 4} backpack armL={SLING_ARM} itemL={BANDAGE} face={{eyes: 'narrow', mouth: 'tight', brows: 'worried', look: [0.6, 0]}} />
						<Sling x={800} y={900} s={0.5} />
					</g>
				)}
			</Stage16>
			{f < walk && <Plaque f={f} at={w(n, 'двадцатиметровой') - 10} x={1500} y={520} text="≈ 20 М" sub="СКАЛА" color={YEL} size={60} />}
			{f < walk && <Chip f={f} at={w(n, 'одной') - 2} x={480} y={240} text="ОДНОЙ РУКОЙ" color={RED} size={52} />}
			{f >= walk && <Chip f={f} at={walk + 4} x={1300} y={300} text="→ К МАШИНЕ" color={INK} size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 42. a Dutch family on the trail: water and biscuits; they call for help; a helicopter =====
const Cookies: React.FC = () => (
	<g>
		{[0, 1, 2].map((k) => (
			<g key={k} transform={`translate(${k * 14 - 14},${40 + k * 6})`}>
				<circle cx={0} cy={0} r={22} fill="#d8a060" stroke="#a8743e" strokeWidth={3} />
				<circle cx={-6} cy={-4} r={3} fill="#5a3a22" />
				<circle cx={6} cy={6} r={3} fill="#5a3a22" />
			</g>
		))}
	</g>
);
export const S42: React.FC = () => {
	const n = 42;
	const f = useCurrentFrame();
	const meet = w(n, 'встречает') - 6;
	const nl = w(n, 'нидерландов') - 8;
	const give = w(n, 'дают') - 6;
	const call = w(n, 'зовут') - 6;
	const heli = w(n, 'прилетает') - 16;
	const come = sm(f, meet - 20, meet + 30);
	const hx = interpolate(f, [heli, len(n)], [2300, 1350], {...clamp, easing: E});
	const hy = interpolate(f, [heli, len(n)], [100, 330], {...clamp, easing: E});
	const gave = f >= give + 10;
	return (
		<AbsoluteFill>
			<Stage16 bg="#4f9ae0">
				<Desert id="z6s42" hz={600} />
				<P
					who="aron"
					id="z6s42a"
					x={560}
					y={940}
					scale={0.5}
					backpack
					armL={SLING_ARM}
					itemL={BANDAGE}
					armR={gave ? {target: [60, -1010], bend: -1} : {target: [150, -560], bend: -1}}
					itemR={
						gave ? (
							<g transform="scale(0.5) rotate(180)">
								<Bottle x={0} y={0} level={0.6} />
							</g>
						) : undefined
					}
					face={{eyes: gave ? 'closed' : 'open', mouth: gave ? 'o' : 'tight', brows: 'worried', look: [0.8, 0]}}
				/>
				<Sling x={560} y={940} s={0.5} />
				<g transform={`translate(${(1 - come) * 900},0)`}>
					<P
						who="dutchMom"
						id="z6s42m"
						x={980}
						y={950}
						scale={0.56}
						walk={come < 1 ? f / 4 : undefined}
						face={{eyes: 'wide', mouth: 'o', brows: 'worried', look: [-0.8, 0]}}
						armL={gave ? {target: [-150, -380], bend: 1} : {target: [-260, -560], bend: 1}}
						itemL={
							!gave && f >= give ? (
								<g transform="scale(0.55) rotate(180)">
									<Bottle x={0} y={0} level={0.9} />
								</g>
							) : undefined
						}
					/>
					<P
						who="dutchSon"
						id="z6s42s"
						x={1220}
						y={960}
						scale={0.56}
						walk={come < 1 ? f / 4 : undefined}
						face={{eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.8, 0]}}
						armL={f >= give + 20 ? {target: [-230, -420], bend: 1} : undefined}
						itemL={f >= give + 20 ? <Cookies /> : undefined}
					/>
					<P
						who="dutchDad"
						id="z6s42d"
						x={1460 + (f >= call ? (f - call) * 6 : 0)}
						y={950}
						scale={0.5}
						walk={come < 1 || f >= call ? f / 4 : undefined}
						face={{eyes: 'wide', mouth: 'open', brows: 'worried', look: [f >= call ? 0.8 : -0.8, 0]}}
						armR={f >= call ? {target: [200, -900], bend: -1} : undefined}
					/>
				</g>
				<g transform={`translate(${hx},${hy})`}>
					<Heli f={f} s={0.7} kind="rescue" />
				</g>
			</Stage16>
			<Chip f={f} at={nl} x={1300} y={200} text="🇳🇱 СЕМЬЯ ИЗ НИДЕРЛАНДОВ" color="#e0702e" size={46} to={heli - 4} />
			{f >= give && <Chip f={f} at={give + 4} x={760} y={300} text="ВОДА И ПЕЧЕНЬЕ" color={GREEN} size={48} to={heli - 4} />}
			{f >= call && <Chip f={f} at={call + 4} x={1500} y={330} text="ЗОВУТ ПОМОЩЬ" color={RED} size={48} to={heli - 4} />}
			{f >= heli + 10 && <Chip f={f} at={heli + 14} x={880} y={200} text="ВЕРТОЛЁТ!" color={GREEN} size={60} />}
		</AbsoluteFill>
	);
};
