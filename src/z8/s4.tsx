// «Каково это — умереть в пожаре» — shots 37–41: on the landing Гога remembers his phone and turns back to the door (37);
// «Стоп!» — mistake five: never go back in, not for the phone, not for the papers; tell the firefighters (38); the lift
// button (39); mistake six: the lift sticks between floors and its shaft draws the smoke up like a chimney — only the
// stairs (40); the neighbours call 101, the fire engine pulls up (41).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {BONE, BONE_D} from '../components/Choby';
import {StopChobi} from './chobiKit';
import {arm, Chip, Cross, fade, fadeOut, FireDefs, Flame, FlameRow, HEAVY, INK, mix, Phone, PhoneFlat, Plume, RED, Ring, Stage16, Tag, Vig, YEL, You} from './kit';
import {Bone} from './s1';
import {GREEN, Landing, LANDING_Y} from './s3';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});

// a thought cloud (screen units): the body and its bumps drawn twice — outlined, then filled over — so they merge; a
// trail of puffs runs to `tail` (relative to the centre); the content is clipped inside
const Cloud: React.FC<{x: number; y: number; w: number; h: number; k: number; tail: [number, number]; id: string; children?: React.ReactNode}> = ({x, y, w: W, h: H, k, tail, id, children}) => {
	if (k <= 0.01) return null;
	const bumps = Array.from({length: 11}).map((_, i) => {
		const a = (i / 11) * Math.PI * 2 + 0.3;
		return [Math.cos(a) * W * 0.4, Math.sin(a) * H * 0.36, Math.min(W, H) * (0.24 + 0.05 * Math.sin(i * 2.1))] as const;
	});
	const puffs = [0.66, 0.82, 0.95].map((t, i) => [tail[0] * t, tail[1] * t, [24, 17, 11][i]] as const);
	const shapes = (outline: boolean) => (
		<g fill="#fff" stroke={outline ? INK : 'none'} strokeWidth={outline ? 14 : 0}>
			<ellipse rx={W / 2} ry={H / 2} />
			{bumps.map(([bx, by, r], i) => (
				<circle key={i} cx={bx} cy={by} r={r} />
			))}
			{puffs.map(([px, py, r], i) => (
				<circle key={`p${i}`} cx={px} cy={py} r={r} />
			))}
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<clipPath id={id}>
				<ellipse rx={W / 2 - 16} ry={H / 2 - 16} />
			</clipPath>
			{shapes(true)}
			{shapes(false)}
			<g clipPath={`url(#${id})`}>{children}</g>
		</g>
	);
};

// ============================================================ 37. the phone! he turns back to the door =====
// Гога's left hand on the handle of his door (the handle at (530, 630)); k 0…1 brings it up from his side
const handleArm = (k: number) => arm([-120, -340], [-180 + (1 - k) * 70, -306 + (1 - k) * 90]);
export const S37: React.FC = () => {
	const n = 37;
	const f = useCurrentFrame();
	const think = w(n, 'вспоминает') - 6;
	const phone = w(n, 'телефон') - 4;
	const left = w(n, 'остался') - 4;
	const turn = w(n, 'разворачивается') - 4;
	const L = len(n);
	const stop = L - 12;
	const gx = interpolate(f, [turn + 8, stop], [1010, 660], clamp);
	const walking = f >= turn + 8 && f < stop;
	const reach = ease(f, stop, stop + 8);
	const cloud = f >= think ? pop(f, think, 12) * fadeOut(f, turn + 4, turn + 12) : 0;
	const face =
		f >= turn
			? {eyes: 'open', mouth: 'tight', brows: 'angry', look: [-0.6, 0]}
			: f >= think
				? {eyes: 'wide', mouth: 'o', brows: 'raised', look: [0.4, -0.5]}
				: {eyes: 'open', mouth: 'smile', brows: 'raised', look: [0.6, 0]};
	const [cx, cy] = [1330, 232];
	const tail: [number, number] = [1080 - cx, LANDING_Y - 0.62 * 720 - cy];
	return (
		<AbsoluteFill>
			<Stage16 bg="#e6e2d6">
				<FireDefs />
				<Landing f={f} door={0} smoke={0} />
				<You
					x={gx}
					y={LANDING_Y}
					s={0.62}
					f={f}
					walk={walking ? (f - turn - 8) * 0.42 : undefined}
					turn={f >= turn ? -0.8 : 0.6}
					face={face as never}
					armL={f >= stop ? handleArm(reach) : 'down'}
				/>
				{f >= think && f < phone + 6 && (
					<text x={1060} y={LANDING_Y - 0.62 * 760} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={90 * pop(f, think, 8)} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">
						!
					</text>
				)}
				<Cloud x={cx} y={cy} w={380} h={260} k={cloud} tail={tail} id="cl37">
					{f < left ? (
						// the phone, buzzing
						<g transform={`translate(${Math.sin(f * 2.3) * 3},8) rotate(${Math.sin(f * 1.7) * 4}) scale(0.92)`}>
							<Phone glow={0.7 + 0.3 * Math.sin(f / 4)} />
							<rect x={-26} y={-40} width={52} height={10} rx={5} fill="#3aa86a" opacity={0.9} />
							<rect x={-26} y={-22} width={40} height={8} rx={4} fill="#9fb4cc" />
							<rect x={-26} y={-8} width={46} height={8} rx={4} fill="#9fb4cc" />
						</g>
					) : (
						// it is left behind in the burning flat, by the strip, still charging
						<g>
							<rect x={-200} y={-140} width={400} height={280} fill="#2a1a16" />
							<ellipse cx={-120} cy={40} rx={170} ry={130} fill="url(#fz-glow)" opacity={0.8} />
							<rect x={-200} y={72} width={400} height={80} fill="#3a2a22" />
							<Flame x={-130} y={74} w={80} h={160} f={f} seed={3} />
							<rect x={-36} y={52} width={86} height={20} rx={5} fill="#d8d4c8" stroke={INK} strokeWidth={3} />
							<path d="M 50,62 C 70,70 80,72 92,72" stroke="#f4f4f4" strokeWidth={3} fill="none" />
							<PhoneFlat x={120} y={74} s={1.5} lit={0.6 + 0.4 * Math.sin(f / 5)} />
							<circle cx={120} cy={64} r={40} fill="none" stroke={RED} strokeWidth={6} />
							<rect x={-200} y={-140} width={400} height={110} fill="#16161b" opacity={0.85} />
						</g>
					)}
				</Cloud>
			</Stage16>
			<Tag f={f} at={phone + 2} x={cx} y={80} text="ТЕЛЕФОН!" color={YEL} size={66} to={left - 2} />
			<Chip f={f} at={left + 4} x={cx} y={62} text="ОСТАЛСЯ В КВАРТИРЕ" color="#2c2c33" size={42} to={turn + 4} />
			<Vig k={0.2} />
		</AbsoluteFill>
	);
};

// ============================================================ 38. «Стоп!» — mistake five: never go back in =====
// a white running figure (a pictogram), feet at (0, 0), running to the right; ph — the stride
export const Runner: React.FC<{x: number; y: number; s?: number; ph?: number; dir?: 1 | -1; color?: string}> = ({x, y, s = 1, ph = 0, dir = 1, color = '#fff'}) => {
	const a = Math.sin(ph) * 0.6;
	const leg = (k: number) => {
		const t = a * k;
		return `M 0,-62 L ${Math.sin(t) * 30},${-30} L ${Math.sin(t) * 30 + Math.sin(t + 0.6) * 26},${0}`;
	};
	const body = (c: string, sw: number) => (
		<g stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<path d={leg(1)} />
			<path d={leg(-1)} />
			<path d="M 0,-62 L 10,-112" />
			<path d={`M 8,-104 L ${-22 * Math.cos(a)},${-82 + 10 * Math.sin(a)} M 8,-104 L ${30 * Math.cos(a)},${-84 - 12 * Math.sin(a)}`} />
			<circle cx={16} cy={-134} r={14} fill={c} stroke={sw > 14 ? c : 'none'} strokeWidth={sw - 14} />
		</g>
	);
	return (
	<g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
	{body(INK, 24)}
	{body(color, 14)}
	</g>
	);
};
// a firefighter's helmet (screen units, centred)
export const Helmet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -130,40 C -150,40 -150,62 -120,64 L 120,64 C 150,62 150,40 130,40 Z" fill="#c9a42a" stroke={INK} strokeWidth={6} />
		<path d="M -110,44 C -110,-60 -60,-100 0,-100 C 60,-100 110,-60 110,44 Z" fill="#f2c230" stroke={INK} strokeWidth={6} />
		<path d="M 0,-100 L 0,44" stroke="#c9a42a" strokeWidth={14} />
		<path d="M -100,44 C -96,10 -60,-8 0,-8 C 60,-8 96,10 100,44" fill="none" stroke="#c9a42a" strokeWidth={6} opacity={0.6} />
		<circle cx={0} cy={-36} r={26} fill="#e8352e" stroke={INK} strokeWidth={5} />
		<path d="M -10,-46 L 10,-46 L 10,-26 L -10,-26 Z" fill="#fff" />
	</g>
);
// a passport, closed
const Passport: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-66} y={-92} width={132} height={184} rx={10} fill="#8a1f2a" stroke={INK} strokeWidth={5} />
		<circle cx={0} cy={-14} r={30} fill="none" stroke="#e8c060" strokeWidth={6} />
		<path d="M 0,-34 L 14,-6 L -14,-6 Z" fill="#e8c060" />
		<rect x={-40} y={-72} width={80} height={10} rx={5} fill="#e8c060" />
		<rect x={-34} y={36} width={68} height={8} rx={4} fill="#e8c060" />
		<rect x={-24} y={54} width={48} height={8} rx={4} fill="#e8c060" />
	</g>
);
// an icon card: a white rounded square with a caption under it
export const Card: React.FC<{x: number; y: number; k: number; label: string; children: React.ReactNode}> = ({x, y, k, label, children}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-124} y={-124} width={248} height={248} rx={32} fill="#000" opacity={0.25} transform="translate(0,10)" />
			<rect x={-124} y={-124} width={248} height={248} rx={32} fill="#fff" stroke={INK} strokeWidth={6} />
			{children}
			<text y={176} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={38} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
				{label}
			</text>
		</g>
	);
// a thick arrow along a path of points, drawn in progressively (p 0…1)
export const Arrow: React.FC<{pts: [number, number][]; p: number; color: string; w?: number}> = ({pts, p, color, w: W = 22}) => {
	if (p <= 0) return null;
	// the length along the polyline
	const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
	const total = seg.reduce((a, b) => a + b, 0);
	let left = total * p;
	const out: [number, number][] = [pts[0]];
	for (let i = 0; i < seg.length && left > 0; i++) {
		const t = Math.min(1, left / seg[i]);
		out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]);
		left -= seg[i];
	}
	const [a, b] = [out[out.length - 2], out[out.length - 1]];
	const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
	const hd = W * 1.6;
	const head = `M ${b[0] + Math.cos(ang) * hd * 0.6},${b[1] + Math.sin(ang) * hd * 0.6} L ${b[0] + Math.cos(ang + 2.4) * hd},${b[1] + Math.sin(ang + 2.4) * hd} L ${b[0] + Math.cos(ang - 2.4) * hd},${b[1] + Math.sin(ang - 2.4) * hd} Z`;
	const d = out.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
	return (
		<g>
			<path d={d} stroke={INK} strokeWidth={W + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={head} fill={INK} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			<path d={d} stroke={color} strokeWidth={W} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={head} fill={color} />
		</g>
	);
};
export const S38: React.FC = () => {
	const n = 38;
	const f = useCurrentFrame();
	const mist = w(n, 'ошибка') - 4;
	const never = w(n, 'никогда') - 6;
	const ph = w(n, 'телефоном') - 4;
	const docs = w(n, 'документами') - 4;
	const many = w(n, 'многие') - 6;
	const out = w(n, 'выбрались') - 4;
	const back = w(n, 'вернулись') - 4;
	const tell = w(n, 'если') - 6;
	const fire = w(n, 'пожарным') - 4;
	const L = len(n);
	const dim = 0.86 * fade(f, never - 4, never + 8);
	const icons = fadeOut(f, many - 2, many + 8);
	const diag = fade(f, many, many + 8) * fadeOut(f, tell - 2, tell + 8);
	// the figure runs out of the smoky doorway, then turns and runs back in
	const runOut = ease(f, out, out + 18);
	const runBack = ease(f, back, back + 20);
	const rx = f < back ? 640 + 360 * runOut : 1000 - 420 * runBack;
	const ry = f < back ? 600 : 600 + Math.sin(Math.PI * runBack) * 70;
	return (
		<AbsoluteFill>
			<Stage16 bg="#e6e2d6">
				<FireDefs />
				<Landing f={f} door={0} smoke={0} />
				<You x={660} y={LANDING_Y} s={0.62} f={0} turn={-0.8} face={{eyes: 'open', mouth: 'tight', brows: 'angry', look: [-0.6, 0]}} armL={handleArm(1)} />
				<Ring f={f} at={mist} x={530} y={630} r={92} n={5} />
				{dim > 0 && <rect width={1920} height={1080} fill="#10131c" opacity={dim} />}
				{/* not for the phone, not for the papers */}
				{icons > 0 && (
					<g opacity={icons}>
						<Card x={470} y={450} k={f >= ph ? pop(f, ph, 12) : 0} label="ТЕЛЕФОН">
							<Phone glow={0.4} s={1.05} />
						</Card>
						<Card x={860} y={450} k={f >= docs ? pop(f, docs, 12) : 0} label="ДОКУМЕНТЫ">
							<Passport x={0} y={0} s={1.05} />
						</Card>
						<Cross f={f} at={ph + 10} x={470} y={450} r={96} />
						<Cross f={f} at={docs + 10} x={860} y={450} r={96} />
					</g>
				)}
				{/* they got out — and went back in */}
				{diag > 0 && (
					<g opacity={diag}>
						<rect x={440} y={330} width={200} height={340} fill="#3a2a22" />
						<rect x={456} y={346} width={168} height={324} fill="#1c1a1e" />
						<ellipse cx={540} cy={560} rx={90} ry={140} fill="#ff7a2a" opacity={0.3} />
						{Array.from({length: 5}).map((_, k) => {
							const t = ((f + k * 16) % 80) / 80;
							return <ellipse key={k} cx={540 + Math.sin(k * 2 + f / 10) * 30 + t * 40} cy={360 - t * 160} rx={60 + t * 50} ry={34 + t * 26} fill="#2c2c33" opacity={0.65 * (1 - t)} />;
						})}
						<rect x={440} y={670} width={620} height={10} rx={5} fill="#c9c6bb" opacity={0.5} />
						<Arrow
							pts={[
								[650, 560],
								[1010, 560],
							]}
							p={ease(f, out, out + 12)}
							color={GREEN}
						/>
						<Arrow
							pts={[
								[1040, 640],
								[900, 720],
								[720, 720],
								[640, 660],
							]}
							p={ease(f, back, back + 14)}
							color={RED}
						/>
						{f >= out && <Runner x={rx} y={ry} s={1.25} ph={f * 0.5} dir={f < back + 3 ? 1 : -1} color={f < back ? '#fff' : '#ffb0a8'} />}
					</g>
				)}
				{/* someone is still inside — tell the firefighters */}
				{f >= tell && <Helmet x={760} y={400} s={pop(f, tell, 12) * 1.1} />}
			</Stage16>
			<Tag f={f} at={never + 2} x={700} y={170} text="НЕ ВОЗВРАЩАЙСЯ!" color={RED} size={86} />
			<Chip f={f} at={out + 4} x={830} y={470} text="ВЫБРАЛИСЬ…" color={GREEN} size={42} to={tell - 2} />
			<Chip f={f} at={back + 4} x={860} y={800} text="…И ВЕРНУЛИСЬ" color={RED} size={42} to={tell - 2} />
			<Chip f={f} at={tell + 6} x={760} y={620} text="ВНУТРИ КТО-ТО ОСТАЛСЯ?" color="#3a3d48" size={44} />
			<Chip f={f} at={fire + 2} x={760} y={740} text="СКАЖИ ПОЖАРНЫМ!" color={GREEN} size={56} />
			<StopChobi n={n} f={f} at={2} to={L + 30} bubble="СТОП!" />
		</AbsoluteFill>
	);
};

// ============================================================ 39. the lift button =====
// the wall by the lift (screen units): the doors, the floor display, the call button (lit 0…1)
const BTN: [number, number] = [1350, 500];
const LiftWall: React.FC<{f: number; lit: number}> = ({f, lit}) => (
	<g>
		<rect width={1920} height={1080} fill="#e6e2d6" />
		<rect y={720} width={1920} height={360} fill="#4f8a7e" />
		<rect y={710} width={1920} height={14} fill="#2f5a50" />
		{/* the lift doors in their frame */}
		<rect x={270} y={130} width={820} height={1000} fill="#6f757e" />
		<rect x={310} y={170} width={366} height={960} fill="#bcc2cb" stroke="#80868f" strokeWidth={6} />
		<rect x={684} y={170} width={366} height={960} fill="#b2b8c2" stroke="#80868f" strokeWidth={6} />
		<line x1={680} y1={170} x2={680} y2={1080} stroke="#4a4f57" strokeWidth={6} />
		{Array.from({length: 14}).map((_, i) => (
			<line key={i} x1={330 + i * 52} y1={180} x2={330 + i * 52} y2={1080} stroke="#fff" strokeWidth={2} opacity={0.14} />
		))}
		{/* the floor display over the doors */}
		<rect x={600} y={52} width={160} height={58} rx={8} fill="#16161c" />
		<text x={680} y={98} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={44} fill="#ff8a2a">
			{`▼ ${Math.max(4, 7 - Math.floor(Math.max(0, f - 30) / 20))}`}
		</text>
		{/* the call panel */}
		<rect x={BTN[0] - 100} y={BTN[1] - 150} width={200} height={300} rx={18} fill="#9aa0a8" stroke="#6f757e" strokeWidth={6} />
		<circle cx={BTN[0]} cy={BTN[1]} r={74} fill="#7a8088" />
		{lit > 0 && <circle cx={BTN[0]} cy={BTN[1]} r={110} fill="#ff9a2a" opacity={0.25 * lit} />}
		<circle cx={BTN[0]} cy={BTN[1]} r={62} fill={mix('#e4e8ec', '#ffb04a', lit)} stroke="#5a6068" strokeWidth={5} />
		<path d={`M ${BTN[0] - 20},${BTN[1] - 10} L ${BTN[0] + 20},${BTN[1] - 10} L ${BTN[0]},${BTN[1] + 16} Z`} fill={mix('#6f757e', '#fff4d0', lit)} />
	</g>
);
// Гога's bony hand pointing, its fingertip at (tx, ty), coming from the lower right (screen units)
const PointHand: React.FC<{tx: number; ty: number; s?: number}> = ({tx, ty, s = 1}) => (
	<g transform={`translate(${tx},${ty}) scale(${s})`}>
		<Bone a={[600, 640]} b={[170, 170]} w={34} />
		<Bone a={[640, 600]} b={[196, 140]} w={22} />
		<ellipse cx={130} cy={124} rx={66} ry={46} transform="rotate(-42 130 124)" fill={BONE} stroke={BONE_D} strokeWidth={5} />
		{[0, 1, 2].map((k) => (
			<circle key={k} cx={76 - k * 6} cy={124 + k * 26} r={16} fill={BONE} stroke={BONE_D} strokeWidth={4} />
		))}
		<Bone a={[150, 84]} b={[168, 30]} w={18} />
		<Bone a={[92, 92]} b={[14, 14]} w={20} />
	</g>
);
export const S39: React.FC = () => {
	const n = 39;
	const f = useCurrentFrame();
	const press = w(n, 'жмёт') - 2;
	const k = ease(f, press, press + 8);
	const lit = f >= press + 7 ? 1 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#e6e2d6">
				<LiftWall f={f} lit={lit} />
				{lit > 0 && <circle cx={BTN[0]} cy={BTN[1]} r={80 + ((f - press - 7) % 20) * 4} fill="none" stroke="#ff9a2a" strokeWidth={6} opacity={1 - ((f - press - 7) % 20) / 20} />}
				<PointHand tx={BTN[0] + 6 + (1 - k) * 240} ty={BTN[1] + 6 + (1 - k) * 260} s={1.35} />
			</Stage16>
			<Vig k={0.2} />
		</AbsoluteFill>
	);
};

// ============================================================ 40. mistake six: the lift sticks, the shaft draws the smoke =====
// the block of flats in section (screen units): six floors; flats on the left, the lift shaft, the stairwell on the right
const GROUND = 840;
const FH = 116;
const BX0 = 360;
const BX1 = 1560;
const SH = {x0: 880, x1: 1050};
const ST = {x0: 1110, x1: 1540};
const floorTop = (k: number) => GROUND - FH * k; // the ceiling line of floor k (1…6)
const Section: React.FC<{f: number; car: number; smoke: number; stairs: number}> = ({f, car, smoke, stairs}) => (
	<g>
		<rect width={1920} height={1080} fill="#172036" />
		{Array.from({length: 40}).map((_, i) => (
			<circle key={i} cx={(i * 211) % 1920} cy={((i * 97 + f * (1 + (i % 3) * 0.4)) % 1000) - 20} r={2 + (i % 2)} fill="#fff" opacity={0.5} />
		))}
		<rect x={0} y={GROUND} width={1920} height={1080 - GROUND} fill="#d8dde6" />
		{/* the building: walls, the flats */}
		<rect x={BX0 - 20} y={floorTop(6) - 30} width={BX1 - BX0 + 40} height={GROUND - floorTop(6) + 30} fill="#8a8478" />
		{Array.from({length: 6}).map((_, i) => {
			const y0 = floorTop(i + 1);
			return (
				<g key={i}>
					<rect x={BX0} y={y0 + 10} width={SH.x0 - BX0 - 20} height={FH - 10} fill={i === 2 ? '#3a2018' : '#d8cfbf'} />
					<rect x={BX0 + 120} y={y0 + 30} width={110} height={60} fill={i === 2 ? '#ff8a2a' : '#7fa8d8'} opacity={0.9} />
					<rect x={ST.x0} y={y0 + 10} width={ST.x1 - ST.x0} height={FH - 10} fill="#c9c2b2" />
				</g>
			);
		})}
		{/* the fire on floor three */}
		<ellipse cx={600} cy={floorTop(3) + 70} rx={260} ry={80} fill="url(#fz-glow)" opacity={0.9} />
		<FlameRow x0={400} x1={840} y={floorTop(2) - 2} h={80} f={f} seed={4} />
		{/* the stairs: a flight up each floor, zig-zag */}
		{Array.from({length: 6}).map((_, i) => {
			const y0 = floorTop(i);
			const y1 = floorTop(i + 1) + 10;
			const [a, b] = i % 2 ? [ST.x1 - 30, ST.x0 + 30] : [ST.x0 + 30, ST.x1 - 30];
			return (
				<g key={i}>
					<line x1={a} y1={y0} x2={b} y2={y1} stroke={mix('#6a6458', '#3aa86a', stairs)} strokeWidth={12 + stairs * 6} strokeLinecap="round" />
					{Array.from({length: 7}).map((_, s) => {
						const t = (s + 0.5) / 7;
						return <line key={s} x1={a + (b - a) * t} y1={y0 + (y1 - y0) * t} x2={a + (b - a) * t} y2={y0 + (y1 - y0) * t + 12} stroke={mix('#6a6458', '#3aa86a', stairs)} strokeWidth={6} />;
					})}
				</g>
			);
		})}
		{/* the slabs */}
		{Array.from({length: 7}).map((_, i) => (
			<rect key={i} x={BX0 - 20} y={floorTop(i) - 6} width={BX1 - BX0 + 40} height={12} fill="#5a554c" />
		))}
		{/* the shaft, the doors to it on each floor, the car on its cables */}
		<rect x={SH.x0} y={floorTop(6) - 30} width={SH.x1 - SH.x0} height={GROUND - floorTop(6) + 30} fill="#7a808c" />
		{Array.from({length: 6}).map((_, i) => (
			<rect key={i} x={SH.x1 - 8} y={floorTop(i + 1) + 22} width={14} height={FH - 26} fill="#9aa0a8" />
		))}
		{smoke > 0 && (
			<g>
				<clipPath id="shaft40">
					<rect x={SH.x0} y={floorTop(6) - 30} width={SH.x1 - SH.x0} height={GROUND - floorTop(6) + 30} />
				</clipPath>
				<g clipPath="url(#shaft40)">
					<rect x={SH.x0} y={floorTop(2) - (floorTop(2) - floorTop(6) + 30) * smoke} width={SH.x1 - SH.x0} height={(floorTop(2) - floorTop(6) + 30) * smoke + 20} fill="#1c1c22" />
					{Array.from({length: 10}).map((_, k) => {
						const t = ((f * 2 + k * 40) % 400) / 400;
						const y = floorTop(2) - t * (floorTop(2) - floorTop(6)) * smoke;
						return <circle key={k} cx={SH.x0 + 40 + ((k * 37) % 90)} cy={y} r={30 + t * 20} fill="#3a3a44" opacity={0.8} />;
					})}
				</g>
				{/* the smoke pours in from the burning floor */}
				{Array.from({length: 4}).map((_, k) => {
					const t = ((f + k * 12) % 48) / 48;
					return <ellipse key={k} cx={760 + t * 120} cy={floorTop(3) + 40 - t * 10} rx={40 + t * 20} ry={22 + t * 8} fill="#1c1c22" opacity={0.85 * (1 - t)} />;
				})}
			</g>
		)}
		<line x1={(SH.x0 + SH.x1) / 2 - 30} y1={floorTop(6) - 30} x2={(SH.x0 + SH.x1) / 2 - 30} y2={car - 50} stroke="#9aa0a8" strokeWidth={4} />
		<line x1={(SH.x0 + SH.x1) / 2 + 30} y1={floorTop(6) - 30} x2={(SH.x0 + SH.x1) / 2 + 30} y2={car - 50} stroke="#9aa0a8" strokeWidth={4} />
		<rect x={SH.x0 + 12} y={car - 50} width={SH.x1 - SH.x0 - 24} height={100} rx={6} fill="#c9a96a" stroke={INK} strokeWidth={5} />
		<rect x={SH.x0 + 30} y={car - 36} width={SH.x1 - SH.x0 - 60} height={72} fill="#e8d8a8" />
		<rect x={BX0 - 30} y={floorTop(6) - 44} width={BX1 - BX0 + 60} height={20} fill="#5a554c" />
	</g>
);
export const S40: React.FC = () => {
	const n = 40;
	const f = useCurrentFrame();
	const mist = w(n, 'ошибка') - 4;
	const lift = w(n, 'лифт') - 6;
	const stuck = w(n, 'застрять') - 4;
	const shaft = w(n, 'шахта') - 6;
	const pipe = w(n, 'труба') - 4;
	const only = w(n, 'только') - 6;
	// the car comes down from the top floor and jams between the fourth and the third
	const jam = floorTop(3) + 4;
	const car = f < stuck + 8 ? interpolate(f, [lift + 4, stuck + 8], [floorTop(6) + FH / 2, jam], {...clamp, easing: Easing.in(Easing.quad)}) : jam + (f < stuck + 16 ? Math.sin((f - stuck - 8) * 2.2) * 8 * (1 - (f - stuck - 8) / 8) : 0);
	const smoke = interpolate(f, [shaft + 4, pipe + 30], [0, 1], clamp);
	const stairs = fade(f, only + 2, only + 12);
	const down = ease(f, only + 8, only + 60);
	if (f < lift) {
		return (
			<AbsoluteFill>
				<Stage16 bg="#e6e2d6">
					<LiftWall f={f + 60} lit={1} />
					<PointHand tx={BTN[0] + 6} ty={BTN[1] + 6} s={1.35} />
					<Ring f={f} at={mist} x={BTN[0]} y={BTN[1]} r={130} n={6} />
				</Stage16>
				<Vig k={0.2} />
			</AbsoluteFill>
		);
	}
	// the way down the stairs: along each flight from floor four
	const path: [number, number][] = [];
	for (let i = 4; i >= 1; i--) {
		const [a, b] = (i - 1) % 2 ? [ST.x1 - 30, ST.x0 + 30] : [ST.x0 + 30, ST.x1 - 30];
		path.push([b, floorTop(i) + 4]);
		path.push([a, floorTop(i - 1) - 4]);
	}
	const seg = Math.min(path.length - 2, Math.floor(down * (path.length - 1)));
	const st = down * (path.length - 1) - seg;
	const rp: [number, number] = [path[seg][0] + (path[seg + 1][0] - path[seg][0]) * st, path[seg][1] + (path[seg + 1][1] - path[seg][1]) * st];
	return (
		<AbsoluteFill>
			<Stage16 bg="#172036">
				<FireDefs />
				<Section f={f} car={car} smoke={smoke} stairs={stairs} />
				{f >= stuck + 8 && <Ring f={f} at={stuck + 8} x={(SH.x0 + SH.x1) / 2} y={jam} r={120} />}
				{smoke > 0.3 &&
					[0, 1, 2].map((k) => {
						const t = ((f + k * 20) % 60) / 60;
						return <path key={k} d={`M ${(SH.x0 + SH.x1) / 2},${floorTop(3) - t * 300} l -20,26 m 20,-26 l 20,26`} stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={(smoke - 0.3) * Math.sin(Math.PI * t)} />;
					})}
				{stairs > 0 && (
					<g opacity={stairs}>
						<Cross f={f} at={only + 4} x={(SH.x0 + SH.x1) / 2} y={floorTop(4)} r={110} />
						{down > 0 && down < 1 && <Runner x={rp[0]} y={rp[1]} s={0.75} ph={f * 0.6} dir={path[seg + 1][0] > path[seg][0] ? 1 : -1} color="#fff" />}
					</g>
				)}
			</Stage16>
			<Chip f={f} at={stuck + 10} x={(SH.x0 + SH.x1) / 2 - 470} y={floorTop(4) + 20} text="ЗАСТРЯЛ МЕЖДУ ЭТАЖАМИ" color={RED} size={40} to={only - 4} />
			<Chip f={f} at={pipe + 2} x={(SH.x0 + SH.x1) / 2 - 470} y={floorTop(6) + 40} text="ШАХТА — ТРУБА ДЛЯ ДЫМА" color="#2c2c33" size={40} to={only - 4} />
			<Tag f={f} at={only + 4} x={960} y={90} text="ТОЛЬКО ПО ЛЕСТНИЦЕ!" color="#3aa86a" size={76} />
			<Vig k={0.25} />
		</AbsoluteFill>
	);
};

// ============================================================ 41. the neighbours call 101; the fire engine =====
// a fire engine side-on, facing right, its wheels on y (screen units)
const FireTruck: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => {
	const blink = Math.floor(f / 4) % 2 === 0;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{/* the headlight beam */}
			<path d="M 612,-108 L 1000,-30 L 1000,-190 Z" fill="#fff6c8" opacity={0.18} />
			<rect x={0} y={-236} width={446} height={180} rx={12} fill="#d8261e" stroke={INK} strokeWidth={5} />
			{[0, 1, 2].map((i) => (
				<g key={i}>
					<rect x={18 + i * 140} y={-218} width={124} height={112} rx={6} fill="#b81f18" stroke="#8a1610" strokeWidth={3} />
					{Array.from({length: 6}).map((_, k) => (
						<line key={k} x1={22 + i * 140} y1={-200 + k * 16} x2={138 + i * 140} y2={-200 + k * 16} stroke="#8a1610" strokeWidth={2} />
					))}
				</g>
			))}
			<rect x={0} y={-96} width={606} height={16} fill="#f4f4f0" />
			<path d="M 450,-56 L 450,-256 L 540,-256 L 606,-160 L 606,-56 Z" fill="#d8261e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 468,-240 L 532,-240 L 584,-166 L 468,-166 Z" fill="#9fd8ff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<text x={526} y={-112} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={36} fill="#fff">
				101
			</text>
			{/* the ladder on the roof */}
			<rect x={16} y={-262} width={420} height={18} rx={4} fill="#c9c6bb" stroke={INK} strokeWidth={3} />
			{Array.from({length: 13}).map((_, k) => (
				<line key={k} x1={32 + k * 31} y1={-260} x2={32 + k * 31} y2={-246} stroke="#7a776e" strokeWidth={4} />
			))}
			{/* the blue lights */}
			<rect x={470} y={-276} width={52} height={20} rx={6} fill={blink ? '#5ac0ff' : '#1a3a6a'} stroke={INK} strokeWidth={3} />
			<rect x={530} y={-276} width={52} height={20} rx={6} fill={!blink ? '#5ac0ff' : '#1a3a6a'} stroke={INK} strokeWidth={3} />
			<circle cx={blink ? 496 : 556} cy={-266} r={60} fill="#5ac0ff" opacity={0.3} />
			<rect x={600} y={-90} width={16} height={34} rx={4} fill="#9a9aa0" />
			<circle cx={600} cy={-108} r={11} fill="#fff6c8" stroke={INK} strokeWidth={3} />
			{[96, 330, 520].map((cx) => (
				<g key={cx} transform={`rotate(${f * 12} ${cx} -42)`}>
					<circle cx={cx} cy={-42} r={44} fill="#1d1f26" />
					<circle cx={cx} cy={-42} r={20} fill="#9a9aa0" />
					<line x1={cx - 16} y1={-42} x2={cx + 16} y2={-42} stroke="#5a5a60" strokeWidth={5} />
				</g>
			))}
		</g>
	);
};
// a block of flats at night with one window on fire (screen units)
const Block: React.FC<{f: number}> = ({f}) => {
	const X0 = 700;
	const X1 = 1780;
	const G = 800;
	const FHB = 118;
	return (
		<g>
			<rect x={X0} y={G - FHB * 5 - 30} width={X1 - X0} height={FHB * 5 + 30} fill="#8a8a94" stroke={INK} strokeWidth={5} />
			{Array.from({length: 5}).map((_, r) =>
				Array.from({length: 7}).map((_, c) => {
					const fire = r === 3 && c === 2;
					const lit = (r * 7 + c) % 3 === 0 || fire;
					return <rect key={`${r}${c}`} x={X0 + 50 + c * 148} y={G - FHB * (r + 1) + 28} width={92} height={64} fill={fire ? '#ff8a2a' : lit ? '#ffe08a' : '#2a3450'} stroke="#5a5a64" strokeWidth={4} />;
				}),
			)}
			{/* the burning window: the glow, the flames out of its top, the smoke */}
			<ellipse cx={X0 + 50 + 2 * 148 + 46} cy={G - FHB * 4 + 60} rx={160} ry={110} fill="url(#fz-glow)" opacity={0.85} />
			<Flame x={X0 + 50 + 2 * 148 + 46} y={G - FHB * 4 + 92} w={90} h={110} f={f} seed={6} />
			<Plume x={X0 + 50 + 2 * 148 + 46} y={G - FHB * 4 + 20} top={0} f={f} w={80} k={0.9} drift={0.15} seed={2} />
			<rect x={X0 + 380} y={G - 110} width={120} height={110} fill="#5a4a3a" stroke={INK} strokeWidth={4} />
			<rect x={X0 - 20} y={G - FHB * 5 - 46} width={X1 - X0 + 40} height={20} fill="#5a5a64" />
		</g>
	);
};
export const S41: React.FC = () => {
	const n = 41;
	const f = useCurrentFrame();
	const call = w(n, 'сто') - 6;
	const soon = w(n, 'через') - 6;
	const arrive = w(n, 'подъезжают') - 10;
	if (f < soon) {
		// the neighbours' phone: 101, calling
		const k = pop(f, 0, 12);
		return (
			<AbsoluteFill>
				<Stage16 bg="#2a3040">
					<rect width={1920} height={1080} fill="#2a3040" />
					{Array.from({length: 12}).map((_, i) => (
						<circle key={i} cx={(i * 337) % 1920} cy={(i * 191) % 900 + 60} r={60 + (i % 4) * 30} fill="#ffe08a" opacity={0.06} />
					))}
					<g transform={`translate(960,460) scale(${k})`}>
						{[0, 1, 2].map((r) => {
							const t = ((f + r * 14) % 42) / 42;
							return <circle key={r} r={260 + t * 220} fill="none" stroke="#7fd0ff" strokeWidth={8} opacity={f >= call ? (1 - t) * 0.7 : 0} />;
						})}
						<rect x={-180} y={-350} width={360} height={700} rx={52} fill="#16171b" />
						<rect x={-160} y={-320} width={320} height={640} rx={36} fill="#eef3f8" />
						<rect x={-50} y={-338} width={100} height={14} rx={7} fill="#2a2c33" />
						<text y={-180} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#6a7486">
							{f >= call ? 'ВЫЗОВ…' : 'НАБОР'}
						</text>
						<text y={-60} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={150} fill="#16161c">
							{f >= call ? '101' : f >= call - 10 ? '10' : '1'}
						</text>
						{/* the contact's name, once the whole number is dialled — on two lines, to fit the screen */}
							{f >= call && (
						<text textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#e8352e" opacity={fade(f, call, call + 6)}>
						<tspan x={0} y={14}>
						ПОЖАРНАЯ
						</tspan>
						<tspan x={0} y={54}>
						ОХРАНА
						</tspan>
						</text>
						)}
						<circle cy={210} r={64} fill="#3aa86a" />
						<path d="M -26,196 C -26,230 0,240 22,236 L 30,222 L 14,212 L 6,220 C -6,216 -12,206 -10,198 L -2,192 L -12,176 Z" fill="#fff" transform="translate(0,6)" />
					</g>
				</Stage16>
				<Chip f={f} at={2} x={960} y={110} text="СОСЕДИ ЗВОНЯТ" color="#2c2c33" size={46} />
				<Vig k={0.3} />
			</AbsoluteFill>
		);
	}
	const tx = interpolate(f, [soon - 4, arrive + 30], [-800, 120], {...clamp, easing: Easing.out(Easing.cubic)});
	const rolling = f < arrive + 30;
	return (
		<AbsoluteFill>
			<Stage16 bg="#141c34">
				<FireDefs />
				<rect width={1920} height={1080} fill="#141c34" />
				{Array.from({length: 70}).map((_, i) => (
					<circle key={i} cx={(i * 211 + Math.sin(f / 20 + i) * 10) % 1920} cy={((i * 97 + f * (1.4 + (i % 3) * 0.5)) % 1060) - 10} r={2 + (i % 3)} fill="#fff" opacity={0.7} />
				))}
				<Block f={f} />
				<rect x={0} y={800} width={1920} height={280} fill="#cfd6e2" />
				<rect x={0} y={790} width={1920} height={16} fill="#eef2f8" />
				<FireTruck x={tx} y={940} f={rolling ? f : arrive + 30} s={1.05} />
				{/* the siren: blue arcs off the lights */}
				{[0, 1].map((k) => {
					const t = ((f + k * 10) % 20) / 20;
					return <circle key={k} cx={tx + 526 * 1.05} cy={940 - 266 * 1.05} r={40 + t * 120} fill="none" stroke="#5ac0ff" strokeWidth={6} opacity={0.6 * (1 - t)} />;
				})}
				{/* the blue flashes on the snow and the wall */}
				<rect width={1920} height={1080} fill="#3a7aff" opacity={Math.floor(f / 4) % 2 === 0 ? 0.06 : 0} />
			</Stage16>
			<Chip f={f} at={soon + 4} x={960} y={110} text="ЧЕРЕЗ НЕСКОЛЬКО МИНУТ" color="#2c2c33" size={44} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};
