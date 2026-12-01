// Чоби's classroom pages in «5 человек, которые пережили невозможное»: the intro (how is it even possible — at the end;
// I am Чоби, this is Гога — today he only listens), the promise (five people, one thing that saved each), the question
// in the jungle (sit and wait? climb up and look? walk?), the five rules on the board, the film about Джулиана that
// saved Лариса, the five stories and what they share, what saved them (knowledge weighs nothing), «Гога забыл
// моргать», the comments, «подпишись» and the ТГК. Гога sits at his desk the whole time: he only listens.
import React from 'react';
import {interpolate} from 'remotion';
import {clamp, pop} from '../anim';
import {Choby, type ArmSpec, type Pose} from '../components/Choby';
import {HEAVY} from '../components/Overlays';
import type {YouFace} from '../z2/kit';
import {
	armAt,
	BX,
	CHALK,
	CHALK_B,
	CHALK_G,
	CHALK_R,
	CHALK_Y,
	Chalk,
	CHIN,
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
	INK,
	type Key,
	len,
	Page,
	PRESENT,
	RAISE,
	RED,
	S,
	SHRUG,
	SPREAD,
	Stand,
	Sticker,
	TEN,
	useHost,
} from './chobiKit';
import {w} from './voice';

// ------------------------------------------------------------------------------------------- the helpers -----
// chalk lines drawn on over [at, at + dur] (each path normalised with pathLength)
const Draw: React.FC<{f: number; at: number; dur?: number; paths: string[]; color?: string; sw?: number; x?: number; y?: number; s?: number; fill?: string; out?: number}> = ({
	f,
	at,
	dur = 16,
	paths,
	color = CHALK,
	sw = 7,
	x = 0,
	y = 0,
	s = 1,
	fill,
	out,
}) => {
	if (f < at) return null;
	const p = interpolate(f, [at, at + dur], [0, 1], clamp);
	const o = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
	if (o <= 0) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} opacity={0.92 * o}>
			{fill && p >= 1 && paths.map((d, k) => <path key={`f${k}`} d={d} fill={fill} opacity={0.35} />)}
			{paths.map((d, k) => (
				<path key={k} d={d} pathLength={1} stroke={color} strokeWidth={sw / s} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} />
			))}
		</g>
	);
};
// the board is wiped (a sponge stroke) between two states: returns 0…1 of the old state's opacity
const wipe = (f: number, at: number) => interpolate(f, [at, at + 8], [1, 0], clamp);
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
const BOARD_LOOK: YouFace = {eyes: 'open', mouth: 'flat', brows: 'neutral', look: [-0.6, -0.55]};
const WOW: YouFace = {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.7, -0.3]};
const SAD: YouFace = {eyes: 'open', mouth: 'tight', brows: 'worried', look: [-0.6, 0.2]};
const THINK: YouFace = {eyes: 'open', mouth: 'tight', brows: 'neutral', look: [-0.4, -0.8]};
const SMILE: YouFace = {eyes: 'open', mouth: 'smile', brows: 'neutral', look: [-0.7, -0.2]};
const SCARED: YouFace = {eyes: 'wide', mouth: 'tight', brows: 'worried', look: [-0.6, -0.3]};
const ALL_DOWN: Key[] = [[0, 'down']];

// chalk drawings (paths around 0, 0)
const PALM = ['M 0,80 Q 6,20 -4,-60', 'M -4,-60 Q -60,-80 -90,-40', 'M -4,-60 Q 50,-90 90,-50', 'M -4,-60 Q -40,-110 -70,-110', 'M -4,-60 Q 30,-120 70,-110', 'M -60,80 L 60,80'];
const WAVE = ['M -90,20 Q -60,-40 -20,-10 Q 10,10 -10,30', 'M -10,30 Q 30,-50 80,-20', 'M -100,60 Q -50,40 0,60 T 100,60'];
const MOUNT = ['M -100,70 L -30,-70 L 0,-30 L 30,-80 L 100,70 Z', 'M -50,-30 L -30,-70 L -10,-40'];
const CANYON = ['M -100,-70 L -40,-70 Q -50,0 -30,70', 'M 100,-70 L 40,-70 Q 50,0 30,70', 'M -100,70 L 100,70'];
const PLANE = ['M -100,0 L 80,-10 Q 104,0 80,10 L -100,10 Z', 'M -10,-4 L -50,-60 L -26,-60 L 20,-6', 'M -10,10 L -50,66 L -26,66 L 20,10', 'M -90,0 L -110,-36 L -96,-36 L -76,-2'];
const ICONS = [PALM, WAVE, MOUNT, CANYON, PLANE];
const ICON_NAMES = ['ДЖУНГЛИ', 'ОКЕАН', 'ГОРЫ', 'КАНЬОН', 'НЕБО'];
const STICK = (x: number) => [`M ${x},-40 a 16,16 0 1 1 0.1,0`, `M ${x},-8 L ${x},40`, `M ${x},40 L ${x - 16},76`, `M ${x},40 L ${x + 16},76`];
const HOLD = ['M -150,8 L 150,8'];
const HOUSE = (x: number) => [`M ${x - 26},0 L ${x - 26},-40 L ${x},-62 L ${x + 26},-40 L ${x + 26},0 Z`, `M ${x - 6},0 L ${x - 6},-18 L ${x + 6},-18 L ${x + 6},0`];
const RIVER = 'M -300,-40 C -220,-90 -160,10 -80,-20 S 60,-80 140,-30 S 260,20 320,-10';

// ============================================================ 3. «Как такое возможно? — в конце». Я — Чоби, это Гога: сегодня он только слушает =====
export const C03: React.FC = () => {
	const n = 3;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const how = w(n, 'как');
	const end = w(n, 'расскажу');
	const me = w(n, 'я') - 6;
	const him = w(n, 'это') - 4;
	const today = w(n, 'сегодня') - 4;
	const only = w(n, 'только') - 4;
	const cool = w(n, 'круче') - 8;
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[how, SHRUG],
			[end, 'point'],
			[me, 'wave'],
			[him, PRESENT],
			[only, 'hip'],
			[cool, RAISE],
		],
		g,
	);
	const armL = armAt(
		-1,
		f,
		[
			[0, 'down'],
			[how, {...SHRUG, el: [-100, -320], ha: [-168, -372], hang: -232}],
			[end, 'hip'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: LISTEN}],
		[him + 6, {face: SMILE, armR: G_UP_R}],
		[today + 14, {face: LISTEN}],
		[only, {face: {...SMILE, look: [-0.8, -0.1]}, tilt: 4}],
		[cool + 10, {face: WOW, dy: -6}],
	]);
	const s1 = wipe(f, me);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={how} x={BX} y={250} size={300} text="?" color={CHALK_Y} />
							<Chalk f={f} at={end} x={BX} y={470} size={70} text="ответ — в конце" />
						</div>
					)}
					<Chalk f={f} at={me + 6} x={790} y={170} size={92} text="← ЧОБИ" out={cool - 10} />
					<Chalk f={f} at={him + 4} x={1250} y={330} size={92} text="ГОГА →" color={CHALK_Y} out={cool - 10} />
					<Chalk f={f} at={cool} x={BX} y={210} size={110} text="КРУЧЕ" color={CHALK_Y} />
					<Chalk f={f} at={w(n, 'любого') - 4} x={BX} y={340} size={80} text="любого кино" />
					<Sticker f={f} at={only} x={GX - 40} y={318} text="ТОЛЬКО СЛУШАЕТ" bg="#2f86e0" size={38} rot={3} />
				</>
			}
		>
			{f >= cool && (
				<Draw
					f={f}
					at={cool + 6}
					dur={20}
					x={BX}
					y={470}
					paths={['M -300,-50 L 300,-50 L 300,50 L -300,50 Z', ...[-240, -120, 0, 120, 240].map((x) => `M ${x - 40},-34 L ${x + 40},-34 L ${x + 40},34 L ${x - 40},34 Z`)]}
					sw={6}
				/>
			)}
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < me ? [0.4, -0.2] : f < him ? [0, 0.1] : [0.8, 0.1]} armR={armR} armL={armL} />
			</Stand>
		</Page>
	);
};

// ============================================================ 4. five people who survived the impossible; one thing saved each — remember it =====
export const C04: React.FC = () => {
	const n = 4;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const five = w(n, 'пять');
	const imp = w(n, 'невозможное') - 4;
	const each = w(n, 'каждой') - 4;
	const thing = w(n, 'вещь') - 4;
	const rem = w(n, 'запомни') - 4;
	const you = w(n, 'тебя') - 6;
	const go = w(n, 'поехали') - 6;
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[five, TEN],
			[each, PRESENT],
			[rem, 'point'],
			[go, RAISE],
		],
		g,
	);
	const armL = armAt(
		-1,
		f,
		[
			[0, 'hip'],
			[you, {el: [-118, -352], ha: [-140, -440], hang: -194}],
			[go, 'hip'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[imp + 6, {face: WOW}],
		[each + 10, {face: BOARD_LOOK}],
		[rem + 4, {face: {...LISTEN, brows: 'raised'}, armR: G_CHIN_R}],
		[go, {face: SMILE, dy: -8}],
	]);
	return (
		<Page
			n={n}
			f={f}
			shadow={k}
			goga={goga}
			html={
				<>
					<Chalk f={f} at={five} x={BX} y={140} size={104} text="5 ЧЕЛОВЕК," />
					<Chalk f={f} at={five + 14} x={BX} y={240} size={62} text="которые пережили" />
					<Chalk f={f} at={imp} x={BX} y={340} size={96} text="НЕВОЗМОЖНОЕ" color={CHALK_Y} />
					{[0, 1, 2, 3, 4].map((i) => (
						<Chalk key={i} f={f} at={each + i * 5} x={BX - 300 + i * 150} y={452} size={66} text={`${i + 1}`} dur={6} />
					))}
					<Sticker f={f} at={thing} x={BX} y={548} text="🔑 ОДНА ВЕЩЬ, КОТОРАЯ СПАСЛА" bg={RED} size={40} />
					<Sticker f={f} at={rem} x={GX} y={300} text="ЗАПОМНИ!" bg={INK} size={44} rot={-4} />
				</>
			}
		>
			{[0, 1, 2, 3, 4].map((i) => (
				<Draw key={i} f={f} at={each + i * 5} dur={10} x={BX - 300 + i * 150} y={452} paths={['M 0,-48 A 48,48 0 1 1 -0.1,-48']} sw={6} />
			))}
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < rem ? [0.7, -0.3] : [0, 0]} armR={armR} armL={armL} />
			</Stand>
		</Page>
	);
};

// ============================================================ 10. only a bag of sweets. What would you do? Sit and wait? Climb up? Or walk? =====
const CANDY = ['M -70,60 L -84,-60 L 84,-60 L 70,60 Z', 'M -84,-60 L -60,-84 L 60,-84 L 84,-60', 'M -40,-100 a 16,10 0 1 0 0.1,0', 'M 30,-104 a 16,10 0 1 0 0.1,0'];
export const C10: React.FC = () => {
	const n = 10;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const food = w(n, 'еды');
	const q = w(n, 'как') - 4;
	const o1 = w(n, 'сидеть') - 4;
	const o2 = w(n, 'залезть') - 4;
	const o3 = w(n, 'или') - 4;
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[food, PRESENT],
			[q, CHIN],
			[o1, PRESENT],
			[o3 + 20, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[q + 8, {face: THINK, armR: G_CHIN_R}],
		[o1 + 6, {face: {...THINK, look: [-0.7, -0.2]}, armR: G_CHIN_R}],
		[o2 + 6, {face: {...THINK, look: [-0.7, 0.1]}, armR: G_CHIN_R}],
		[o3 + 6, {face: {...THINK, look: [-0.6, 0.35]}, armR: G_CHIN_R, tilt: -4}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={1}
			shadow={k}
			goga={goga}
			html={
				<>
					<Chalk f={f} at={food + 4} x={940} y={170} size={62} text="1 пакетик конфет" align="left" />
					<Chalk f={f} at={q} x={1310} y={330} size={200} text="?" color={CHALK_Y} />
					<Chalk f={f} at={o1} x={660} y={340} size={58} text="1. Сидеть и ждать?" align="left" />
					<Chalk f={f} at={o2} x={660} y={430} size={58} text="2. Залезть повыше?" align="left" />
					<Chalk f={f} at={o3} x={660} y={520} size={58} text="3. Идти?" align="left" color={CHALK_Y} />
				</>
			}
		>
			<Draw f={f} at={food} dur={14} x={780} y={190} s={0.8} paths={CANDY} color={CHALK_R} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < q ? [0.7, -0.2] : [0, 0.05]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 15. her mum didn't survive; she became a biologist. RULE 1: follow the water downstream =====
const FLOWER = ['M 0,60 L 0,-10', 'M 0,-10 m -14,0 a 14,14 0 1 0 28,0 a 14,14 0 1 0 -28,0', 'M 0,-24 a 12,14 0 1 1 0.1,0', 'M 14,-10 a 14,12 0 1 1 0,0.1', 'M -14,-10 a 14,12 0 1 0 0,0.1', 'M 0,30 q 20,-14 30,-4'];
const BUTTERFLY = ['M 0,-30 L 0,30', 'M 0,-10 C -30,-60 -80,-30 -50,0 C -80,30 -30,50 0,10', 'M 0,-10 C 30,-60 80,-30 50,0 C 80,30 30,50 0,10', 'M 0,-30 q -10,-20 -20,-24', 'M 0,-30 q 10,-20 20,-24'];
const RuleSticker: React.FC<{f: number; at: number; k: number}> = ({f, at, k}) => <Sticker f={f} at={at} x={BX} y={128} text={`ПРАВИЛО №${k}`} bg={RED} size={50} rot={-2} />;
export const C15: React.FC = () => {
	const n = 15;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const mum = w(n, 'мама');
	const grew = w(n, 'выросла') - 4;
	const rule = w(n, 'правило') - 4;
	const no = w(n, 'нет') - 4;
	const go = w(n, 'иди') - 4;
	const down = w(n, 'вниз') - 4;
	const ppl = w(n, 'вода') - 4;
	const s1 = wipe(f, rule);
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[grew, PRESENT],
			[rule, TEN],
			[go, PRESENT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SAD}],
		[grew + 10, {face: {...SMILE, brows: 'worried'}}],
		[rule, {face: BOARD_LOOK}],
		[go + 10, {face: {...BOARD_LOOK, brows: 'raised'}, armR: G_CHIN_R}],
		[ppl + 10, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={1}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={mum + 4} x={BX + 40} y={190} size={64} text="мама не выжила" />
							<Chalk f={f} at={grew} x={BX + 60} y={380} size={70} text="Джулиана —" />
							<Chalk f={f} at={grew + 20} x={BX + 60} y={470} size={80} text="БИОЛОГ" color={CHALK_G} />
						</div>
					)}
					<RuleSticker f={f} at={rule} k={1} />
					<Chalk f={f} at={no} x={BX} y={226} size={50} text="нет помощи и не знаешь дороги?" />
					<Chalk f={f} at={go} x={BX} y={320} size={96} text="ИДИ ЗА ВОДОЙ" color={CHALK_B} />
					<Chalk f={f} at={down} x={BX} y={410} size={60} text="вниз по течению ↓" />
					<Chalk f={f} at={ppl + 20} x={1310} y={538} size={50} text="люди" color={CHALK_Y} />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					<Draw f={f} at={mum + 10} dur={14} x={760} y={200} s={1} paths={FLOWER} color={CHALK_R} />
					<Draw f={f} at={grew + 24} dur={16} x={760} y={430} s={0.9} paths={BUTTERFLY} color={CHALK_G} />
				</g>
			)}
			<Draw f={f} at={down + 6} dur={24} x={BX - 60} y={510} s={0.8} paths={[RIVER, 'M 300,-30 l 20,20 l -28,6']} color={CHALK_B} sw={8} />
			<Draw f={f} at={ppl + 6} dur={12} x={0} y={540} paths={[...HOUSE(1220), ...HOUSE(1290)]} color={CHALK_Y} sw={6} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt + (f < grew ? 4 : 0)} f={g} look={f < grew ? [0.1, 0.5] : [0.7, -0.2]} armR={armR} armL={f < grew ? 'down' : 'hip'} />
			</Stand>
		</Page>
	);
};

// ============================================================ 25. welcomed as heroes. RULE 2: share from the first day; stick together =====
const LOAF = ['M -150,30 Q -160,-50 -60,-60 L 80,-60 Q 160,-50 150,30 Z', ...[-90, -40, 10, 60, 110].map((x) => `M ${x},-58 L ${x - 6},28`)];
export const C25: React.FC = () => {
	const n = 25;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const home = w(n, 'дома');
	const rule = w(n, 'правило') - 4;
	const unk = w(n, 'если') - 4;
	const share = w(n, 'дели') - 4;
	const first = w(n, 'первого') - 4;
	const last = w(n, 'последнего') - 4;
	const tog = w(n, 'держитесь') - 4;
	const s1 = wipe(f, rule);
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[rule, TEN],
			[share, PRESENT],
			[tog, SPREAD],
		],
		g,
	);
	const armL = armAt(
		-1,
		f,
		[
			[0, 'hip'],
			[tog, {...SPREAD, el: [-112, -318], ha: [-150, -246], hang: 28}],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SMILE}],
		[rule, {face: BOARD_LOOK}],
		[first + 10, {face: {...BOARD_LOOK, brows: 'raised'}, armR: G_CHIN_R}],
		[tog + 10, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={2}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={home + 20} x={BX} y={420} size={110} text="ГЕРОИ" color={CHALK_Y} />
						</div>
					)}
					<RuleSticker f={f} at={rule} k={2} />
					<Chalk f={f} at={unk} x={BX} y={224} size={48} text="не знаешь, когда придёт помощь?" />
					<Chalk f={f} at={share} x={BX} y={318} size={92} text="ДЕЛИ ЗАПАСЫ" color={CHALK_Y} />
					<Chalk f={f} at={first} x={860} y={414} size={62} text="с первого дня" color={CHALK_G} />
					<Chalk f={f} at={last} x={1260} y={414} size={50} text="с последнего" color={CHALK_R} />
					<Chalk f={f} at={tog + 16} x={BX + 220} y={530} size={56} text="вместе!" />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					{[0, 1, 2, 3].map((i) => (
						<g key={i}>
							<Draw f={f} at={home + i * 5} dur={12} x={BX - 225 + i * 150} y={230} paths={STICK(0)} sw={7} />
							<Draw f={f} at={home + 14 + i * 3} dur={8} x={BX - 225 + i * 150} y={150} s={0.5} paths={['M 0,-30 L 9,-9 L 30,-9 L 13,4 L 19,26 L 0,13 L -19,26 L -13,4 L -30,-9 L -9,-9 Z']} color={CHALK_Y} sw={6} />
						</g>
					))}
				</g>
			)}
			<Draw f={f} at={last + 14} dur={8} x={1260} y={414} paths={['M -150,0 L 150,0']} color={CHALK_R} sw={8} />
			{[0, 1, 2, 3].map((i) => (
				<Draw key={i} f={f} at={tog + i * 3} dur={10} x={BX - 360 + i * 110} y={505} s={0.75} paths={STICK(0)} sw={7} />
			))}
			<Draw f={f} at={tog + 12} dur={10} x={BX - 195} y={505} s={0.75} paths={HOLD} sw={7} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.7, -0.2]} armR={armR} armL={armL} />
			</Stand>
		</Page>
	);
};

// ============================================================ 35. the book «Touching the Void»; he'd have cut the rope too. RULE 3: break the goal into small ones — 20 minutes =====
const BOOK = ['M -110,-80 L 110,-80 L 110,80 L -110,80 Z', 'M -90,-80 L -90,80', 'M -60,-40 L 80,-40', 'M -60,-10 L 80,-10'];
const STEPS = ['M -260,90 L -170,90 L -170,40 L -80,40 L -80,-10 L 10,-10 L 10,-60 L 100,-60 L 100,-110 L 190,-110'];
export const C35: React.FC = () => {
	const n = 35;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const book = w(n, 'написал') - 4;
	const said = w(n, 'сказал') - 4;
	const rule = w(n, 'правило') - 4;
	const goal = w(n, 'если') - 4;
	const small = w(n, 'разбей') - 4;
	const twenty = w(n, 'двадцать') - 4;
	const s1 = wipe(f, rule);
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[book, PRESENT],
			[rule, TEN],
			[small, PRESENT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[said + 20, {face: SCARED, armR: G_MOUTH_R}],
		[rule, {face: BOARD_LOOK}],
		[small + 10, {face: {...BOARD_LOOK, brows: 'raised'}, armR: G_CHIN_R}],
		[twenty + 10, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={3}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={book + 10} x={BX} y={330} size={66} text="«Касаясь пустоты»" />
							<Chalk f={f} at={said} x={BX} y={420} size={58} text="«я бы тоже перерезал»" color={CHALK_Y} />
						</div>
					)}
					<RuleSticker f={f} at={rule} k={3} />
					<Chalk f={f} at={goal} x={BX} y={224} size={50} text="цель кажется невозможной?" />
					<Chalk f={f} at={small} x={BX} y={318} size={82} text="РАЗБЕЙ НА МАЛЕНЬКИЕ" color={CHALK_Y} />
					<Chalk f={f} at={twenty} x={1250} y={480} size={64} text="по 20 минут" color={CHALK_G} />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					<Draw f={f} at={book} dur={14} x={BX} y={190} s={0.8} paths={BOOK} />
					<Draw f={f} at={said + 6} dur={16} x={BX} y={520} paths={['M -260,0 C -150,-30 -60,30 0,0', 'M 30,0 C 100,-30 180,30 260,0', 'M -14,-30 L 14,30', 'M 14,-30 L -14,30']} color={CHALK_R} sw={7} />
				</g>
			)}
			<Draw f={f} at={small + 10} dur={24} x={860} y={470} s={0.8} paths={STEPS} color={CHALK} sw={8} />
			{[0, 1, 2, 3].map((i) => (
				<Draw key={i} f={f} at={small + 30 + i * 6} dur={8} x={860 + (-170 + i * 90) * 0.8} y={470 + (40 - i * 50) * 0.8} s={0.8} paths={['M 0,0 L 0,-50', 'M 0,-50 L 30,-40 L 0,-30']} color={CHALK_G} sw={6} />
			))}
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.7, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 43. the film «127 часов». RULE 4: tell someone where you go and when you are back =====
const CLAP = ['M -130,-50 L 130,-50 L 130,80 L -130,80 Z', 'M -130,-50 L -120,-100 L 130,-100 L 130,-50', 'M -80,-100 L -100,-50', 'M -20,-100 L -40,-50', 'M 40,-100 L 20,-50', 'M 100,-100 L 80,-50'];
const PHONE = ['M -70,-120 L 70,-120 Q 86,-120 86,-104 L 86,104 Q 86,120 70,120 L -70,120 Q -86,120 -86,104 L -86,-104 Q -86,-120 -70,-120 Z', 'M -20,100 L 20,100'];
export const C43: React.FC = () => {
	const n = 43;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const film = w(n, 'сняли') - 4;
	const rule = w(n, 'правило') - 4;
	const hike = w(n, 'идёшь') - 4;
	const tell = w(n, 'скажи') - 4;
	const when = w(n, 'когда') - 4;
	const free = w(n, 'ничего') - 4;
	const life = w(n, 'спасти') - 4;
	const s1 = wipe(f, rule);
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[film, PRESENT],
			[rule, TEN],
			[tell, 'point'],
			[free, PRESENT],
			[life, HEART_PT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[rule, {face: BOARD_LOOK}],
		[tell + 10, {face: {...LISTEN, brows: 'raised'}}],
		[life + 10, {face: SMILE, tilt: 4}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={4}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={film + 14} x={BX} y={420} size={86} text="«127 часов»" color={CHALK_Y} />
						</div>
					)}
					<RuleSticker f={f} at={rule} k={4} />
					<Chalk f={f} at={hike} x={1060} y={230} size={58} text="идёшь в поход —" align="left" />
					<Chalk f={f} at={tell} x={1060} y={320} size={76} text="СКАЖИ:" color={CHALK_Y} align="left" />
					<Chalk f={f} at={tell + 14} x={1060} y={400} size={56} text="куда и" align="left" />
					<Chalk f={f} at={when} x={1060} y={470} size={56} text="когда вернёшься" align="left" />
					<Chalk f={f} at={free} x={760} y={555} size={52} text="0 ₽" color={CHALK_G} />
					<Chalk f={f} at={life} x={1180} y={555} size={52} text="= жизнь ♥" color={CHALK_R} />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					<Draw f={f} at={film} dur={16} x={BX} y={230} s={0.8} paths={CLAP} />
				</g>
			)}
			<Draw f={f} at={tell} dur={16} x={850} y={360} s={0.9} paths={PHONE} />
			{f >= tell + 10 && <Draw f={f} at={tell + 10} dur={10} x={850} y={330} s={0.9} paths={['M -60,-60 L 60,-60 L 60,0 L -20,0 L -40,20 L -40,0 L -60,0 Z']} color={CHALK_B} sw={6} />}
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < tell ? [0.7, -0.2] : [0, 0]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 48. «Знаешь, про кого он? Про Джулиану!» — the heroine pressed herself into the seat; Лариса does the same =====
const POSTER = ['M -110,-150 L 110,-150 L 110,150 L -110,150 Z', 'M -80,60 L 80,40', 'M -60,40 L -76,10 L -50,8'];
const GIRL = ['M 0,-60 a 34,34 0 1 1 0.1,0', 'M 30,-80 q 50,10 40,70', 'M -50,90 Q 0,40 50,90', 'M -14,-46 l 0,0.1', 'M 14,-46 l 0,0.1'];
const SEAT_FIG = ['M -60,-110 L -60,60 L 60,60', 'M -60,60 L -60,100', 'M 60,60 L 60,100', 'M -30,-90 a 22,22 0 1 1 0.1,0', 'M -30,-46 L -30,30 L 40,30 L 40,90'];
export const C48: React.FC = () => {
	const n = 48;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const who = w(n, 'знаешь');
	const jul = w(n, 'джулиану') - 6;
	const hero = w(n, 'героиня') - 4;
	const seat = w(n, 'вжалась') - 4;
	const lar = w(n, 'лариса') - 4;
	const s1 = wipe(f, hero);
	const armR = armAt(
		1,
		f,
		[
			[0, CHIN],
			[jul, PRESENT],
			[hero, 'down'],
			[seat, PRESENT],
			[lar, TEN],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: {...BOARD_LOOK, brows: 'raised'}}],
		[jul + 8, {face: WOW, armL: G_CHEEK_L, armR: G_CHEEK_R, dy: -6}],
		[hero + 10, {face: BOARD_LOOK}],
		[lar + 10, {face: WOW}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={who} x={790} y={200} size={44} text="«Чудеса" color={CHALK_Y} />
							<Chalk f={f} at={who + 6} x={790} y={250} size={44} text="ещё случаются»" color={CHALK_Y} />
							<Chalk f={f} at={jul + 6} x={1250} y={470} size={58} text="ДЖУЛИАНА" color={CHALK_B} />
							<Chalk f={f} at={jul + 16} x={1250} y={530} size={40} text="история №1" />
						</div>
					)}
					<Chalk f={f} at={seat} x={BX - 180} y={520} size={46} text="вжалась в кресло" />
					<Chalk f={f} at={lar} x={BX + 230} y={520} size={46} text="Лариса — так же" color={CHALK_Y} />
					<Chalk f={f} at={lar + 6} x={BX + 20} y={300} size={110} text="=" color={CHALK_Y} />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					<Draw f={f} at={who} dur={16} x={790} y={330} s={0.9} paths={POSTER} />
					<Draw f={f} at={jul} dur={14} x={0} y={0} paths={['M 900,330 C 1000,300 1100,320 1170,330', 'M 1150,312 L 1176,332 L 1148,348']} color={CHALK_Y} sw={7} />
					<Draw f={f} at={jul + 4} dur={14} x={1250} y={300} s={0.9} paths={GIRL} color={CHALK_B} />
				</g>
			)}
			<Draw f={f} at={hero + 6} dur={16} x={BX - 180} y={330} paths={SEAT_FIG} />
			<Draw f={f} at={lar} dur={16} x={BX + 230} y={330} paths={SEAT_FIG} color={CHALK_Y} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < jul ? [0.4, 0] : [0.7, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 53. the film «Одна». RULE 5: stay by the plane or the car; if nobody can search — follow the water =====
const WRECK = ['M -120,20 L 60,10 L 100,-20 L 60,40 L -120,40 Z', 'M -60,10 L -90,-40 L -70,-40 L -30,10'];
const CAR = ['M -90,20 L -90,-10 L -50,-10 L -30,-40 L 40,-40 L 60,-10 L 90,-10 L 90,20 Z', 'M -60,30 a 14,14 0 1 1 0.1,0', 'M 50,30 a 14,14 0 1 1 0.1,0'];
const EYE = ['M -60,0 Q 0,-46 60,0 Q 0,46 -60,0 Z', 'M 0,-14 a 14,14 0 1 1 -0.1,0'];
export const C53: React.FC = () => {
	const n = 53;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const film = w(n, 'сняли') - 4;
	const rule = w(n, 'правило') - 4;
	const after = w(n, 'после') - 4;
	const stay = w(n, 'оставайся') - 4;
	const found = w(n, 'найдут') - 4;
	const ifn = w(n, 'если') - 4;
	const water = w(n, 'иди') - 6;
	const s1 = wipe(f, rule);
	const s2 = wipe(f, ifn);
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[film, PRESENT],
			[rule, TEN],
			[stay, PRESENT],
			[ifn, 'point'],
			[water, PRESENT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SMILE}],
		[rule, {face: BOARD_LOOK}],
		[found + 10, {face: {...BOARD_LOOK, brows: 'raised'}, armR: G_CHIN_R}],
		[water + 10, {face: SMILE}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			shadow={k}
			goga={goga}
			html={
				<>
					{s1 > 0 && (
						<div style={{opacity: s1}}>
							<Chalk f={f} at={film + 14} x={BX} y={340} size={92} text="«Одна»" color={CHALK_Y} />
						</div>
					)}
					<RuleSticker f={f} at={rule} k={5} />
					{s2 > 0 && (
						<div style={{opacity: s2}}>
							<Chalk f={f} at={after} x={BX} y={222} size={48} text="авария в глуши?" />
							<Chalk f={f} at={stay} x={BX} y={300} size={62} text="ОСТАВАЙСЯ У САМОЛЁТА" color={CHALK_Y} />
							<Chalk f={f} at={stay + 18} x={BX} y={370} size={62} text="ИЛИ МАШИНЫ" color={CHALK_Y} />
						</div>
					)}
					<Chalk f={f} at={ifn} x={BX} y={240} size={54} text="искать не могут?" />
					<Chalk f={f} at={water} x={BX} y={340} size={96} text="ИДИ ЗА ВОДОЙ" color={CHALK_B} />
				</>
			}
		>
			{s1 > 0 && (
				<g opacity={s1}>
					<Draw f={f} at={film} dur={16} x={BX} y={250} s={0.8} paths={CLAP} />
				</g>
			)}
			{s2 > 0 && (
				<g opacity={s2}>
					<Draw f={f} at={found} dur={14} x={820} y={490} s={0.9} paths={WRECK} />
					<Draw f={f} at={found + 6} dur={14} x={1060} y={490} s={0.8} paths={CAR} />
					<Draw f={f} at={found + 12} dur={10} x={1260} y={480} s={0.6} paths={STICK(0)} />
					<Draw f={f} at={found + 18} dur={10} x={1340} y={430} s={0.7} paths={EYE} color={CHALK_G} />
				</g>
			)}
			<Draw f={f} at={water + 6} dur={22} x={BX} y={470} s={0.8} paths={[RIVER]} color={CHALK_B} sw={8} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.7, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 54. five stories: the jungle, the ocean, the mountains, the canyon, the sky. What do they share? =====
const words54 = ['джунгли', 'океан', 'горы', 'каньон', 'небо'];
export const C54: React.FC = () => {
	const n = 54;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const ats = words54.map((x) => w(n, x) - 6);
	const what = w(n, 'что') - 4;
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[what, CHIN],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[what + 10, {face: THINK, armR: G_CHIN_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			goga={goga}
			html={
				<>
					{ICON_NAMES.map((t, i) => (
						<Chalk key={t} f={f} at={ats[i] + 6} x={BX - 320 + i * 160} y={350} size={40} text={t} />
					))}
					<Chalk f={f} at={what} x={BX} y={480} size={80} text="что общего?" color={CHALK_Y} />
				</>
			}
		>
			{ICONS.map((p, i) => (
				<Draw key={i} f={f} at={ats[i]} dur={12} x={BX - 320 + i * 160} y={220} s={0.78} paths={p} color={[CHALK_G, CHALK_B, CHALK, '#ffb07a', CHALK_R][i]} />
			))}
			<Stand k={1} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < what ? [0.7, -0.2] : [0, 0]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 56. what saved them: knowledge — it weighs nothing =====
export const C56: React.FC = () => {
	const n = 56;
	const {f, g, k, jaw, blink, tilt, b} = useHost(n);
	const know = w(n, 'знания') - 6;
	const items = [w(n, 'совет') - 4, w(n, 'строгий') - 4, w(n, 'двадцать') - 4, w(n, 'фильм') - 4];
	const texts = ['совет отца', 'строгий паёк', '20 минут за раз', 'фильм в кино'];
	const weigh = w(n, 'ничего') - 4;
	const life = w(n, 'спасают') - 4;
	const armR = armAt(
		1,
		f,
		[
			[0, 'down'],
			[know, TEN],
			[items[0], PRESENT],
			[weigh, SHRUG],
			[life, HEART_PT],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: BOARD_LOOK}],
		[items[0] + 6, {face: {...BOARD_LOOK, look: [-0.6, -0.5]}}],
		[items[3] + 10, {face: SMILE}],
		[life + 10, {face: WOW}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			shadow={k}
			goga={goga}
			html={
				<>
					<Chalk f={f} at={know} x={BX} y={132} size={76} text="ИХ СПАСЛИ ЗНАНИЯ" color={CHALK_Y} />
					{texts.map((t, i) => (
						<Chalk key={t} f={f} at={items[i]} x={660} y={236 + i * 82} size={56} text={`✓ ${t}`} align="left" color={i % 2 ? CHALK : CHALK_G} />
					))}
					<Chalk f={f} at={weigh} x={1260} y={326} size={54} text="0 кг" color={CHALK_B} />
					<Chalk f={f} at={life} x={1260} y={540} size={54} text="= жизнь ♥" color={CHALK_R} />
				</>
			}
		>
			{/* a balance: knowledge on one pan weighs nothing */}
			<Draw f={f} at={weigh} dur={18} x={1260} y={430} s={0.9} paths={['M 0,-90 L 0,80', 'M -100,-60 L 100,-60', 'M -100,-60 L -130,0 L -70,0 Z', 'M 100,-60 L 70,0 L 130,0 Z', 'M -50,80 L 50,80']} />
			<Stand k={k} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.7, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 57. «Гога, кажется, даже забыл моргать» — close on him: the eyes wide, no blink =====
export const C57: React.FC = () => {
	const n = 57;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const z = interpolate(f, [0, 16], [1, 2.1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const back = interpolate(f, [len(n) - 12, len(n)], [0, 1], clamp);
	const zz = z - (z - 1) * back;
	// (the camera stays inside the room: its right edge never goes past x = 1920)
	const cx = Math.min(960 + (GX - 60 - 960) * ((zz - 1) / 1.1), 1920 - 960 / zz);
	const cam = {s: zz, cx, cy: 540 + (520 - 540) * ((zz - 1) / 1.1)};
	const goga: GogaSpec = {face: {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.5, -0.4], pupil: 0.8}, blink: 0, armL: G_GRIP_L, armR: G_GRIP_R, tilt: 0};
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			goga={goga}
			cam={cam}
			html={
				<>
					<Sticker f={f} at={w(n, 'забыл') - 2} x={GX - 120} y={300} text="НЕ МОРГАЕТ" bg={RED} size={40} rot={-4} />
				</>
			}
		>
			<Stand k={1} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={[0.8, 0]} armR={PRESENT} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 58. which story surprised you most? Write in the comments =====
export const C58: React.FC = () => {
	const n = 58;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const which = w(n, 'какая') - 4;
	const write = w(n, 'пиши') - 4;
	const armR = armAt(
		1,
		f,
		[
			[0, PRESENT],
			[write, 'point'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SMILE}],
		[which + 10, {face: THINK, armR: G_CHIN_R}],
		[write + 10, {face: SMILE, armR: G_UP_R}],
	]);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			goga={goga}
			html={
				<>
					<Chalk f={f} at={which} x={BX} y={150} size={58} text="какая история удивила" />
					<Chalk f={f} at={which + 14} x={BX} y={226} size={58} text="тебя больше всего?" color={CHALK_Y} />
					{ICON_NAMES.map((t, i) => (
						<Chalk key={t} f={f} at={which + 20 + i * 4} x={BX - 320 + i * 160} y={460} size={44} text={`${i + 1}`} dur={6} />
					))}
					<Sticker f={f} at={write} x={BX} y={545} text="💬 ПИШИ В КОММЕНТАРИЯХ" bg="#2f86e0" size={44} />
				</>
			}
		>
			{ICONS.map((p, i) => (
				<Draw key={i} f={f} at={which + 20 + i * 4} dur={10} x={BX - 320 + i * 160} y={360} s={0.55} paths={p} color={[CHALK_G, CHALK_B, CHALK, '#ffb07a', CHALK_R][i]} />
			))}
			<Stand k={1} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < write ? [0.7, -0.2] : [0, 0]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

// ============================================================ 59. subscribe; early access in my ТГК (the link in the profile) =====
export const C59: React.FC = () => {
	const n = 59;
	const {f, g, jaw, blink, tilt, b} = useHost(n);
	const sub = w(n, 'подпишись') - 4;
	const click = sub + 24;
	const tgk = w(n, 'ранний') - 4;
	const link = w(n, 'ссылка') - 4;
	const bye = link + 40;
	const armR = armAt(
		1,
		f,
		[
			[0, 'point'],
			[sub, PRESENT],
			[tgk, RAISE],
			[bye, 'wave'],
		],
		g,
	);
	const goga = gogaAt(f, g, [
		[0, {face: SMILE}],
		[click, {face: {...SMILE, eyes: 'open', brows: 'raised'}}],
		[bye, {face: SMILE, armR: G_UP_R, tilt: 6}],
	]);
	const done = f >= click;
	const cur = interpolate(f, [sub + 6, click], [0, 1], clamp);
	return (
		<Page
			n={n}
			f={f}
			pins={5}
			goga={goga}
			html={
				<>
					{f >= sub && (
						<div
							style={{
								position: 'absolute',
								left: BX,
								top: 250,
								transform: `translate(-50%,-50%) scale(${pop(f, sub, 12) * (f >= click && f < click + 6 ? 0.92 : 1)})`,
								background: done ? '#5a5f66' : '#e8352e',
								color: '#fff',
								fontFamily: HEAVY,
								fontWeight: 900,
								fontSize: 64,
								padding: '16px 46px 20px',
								borderRadius: 22,
								whiteSpace: 'nowrap',
								boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
							}}
						>
							{done ? '✓ ВЫ ПОДПИСАНЫ' : '🔔 ПОДПИСАТЬСЯ'}
						</div>
					)}
					{f >= sub + 6 && f < click + 20 && <div style={{position: 'absolute', left: 1380 - 220 * cur, top: 420 - 130 * cur, fontSize: 70, transform: 'rotate(-20deg)'}}>👆</div>}
					{f >= tgk && (
						<div
							style={{
								position: 'absolute',
								left: BX,
								top: 430,
								transform: `translate(-50%,-50%) scale(${pop(f, tgk, 12)}) rotate(-2deg)`,
								background: '#2aa3e0',
								color: '#fff',
								fontFamily: HEAVY,
								fontWeight: 900,
								fontSize: 54,
								padding: '12px 36px 16px',
								borderRadius: 20,
								whiteSpace: 'nowrap',
								textAlign: 'center',
								boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
								lineHeight: 1.1,
							}}
						>
							✈ РАННИЙ ДОСТУП — В ТГК
							{f >= link && <div style={{fontSize: 36, marginTop: 6, color: '#e8f6ff'}}>ссылка в профиле</div>}
						</div>
					)}
				</>
			}
		>
			<Stand k={1} b={b}>
				<Choby x={HX} y={FEET} s={S} jaw={jaw} blink={blink} tilt={tilt} f={g} look={f < tgk ? [0, 0] : [0.5, -0.2]} armR={armR} armL="hip" />
			</Stand>
		</Page>
	);
};

export const CHOBI_SHOTS: Record<number, React.FC | undefined> = {3: C03, 4: C04, 10: C10, 15: C15, 25: C25, 35: C35, 43: C43, 48: C48, 53: C53, 54: C54, 56: C56, 57: C57, 58: C58, 59: C59};
export const _C = {ALL_DOWN, G_HEAD_L, G_HEAD_R, RAISE};
