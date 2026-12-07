// «Каково это — умереть в пожаре» — shots 49–54 and 58. If the corridor burns and there is no way out (49): the back of
// the hand on the door and on its handle — hot: do not open, the fire is behind it (50); shut the door, wet towels in the
// gaps, call 101 or 112 with the exact address, signal from the window with a torch or a light cloth (51); never hide
// under the bed or in the wardrobe — the firefighters do not find you at once (52); clothes on fire: do not run — stop,
// drop, cover your face, roll (53); a burn under cool running water for twenty minutes, no ice, oil or sour cream (54).
// And the end (58): the fire does not kill at once — first you have minutes; the smoke steals them quietly while you
// sleep; let the detector's beep wake you, not the heat.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {BONE, BONE_D} from '../components/Choby';
import type {YouFace} from '../z2/kit';
import {DET, Flat, FLOOR, HW, PILLOW, WB} from './flat';
import {arm, camPath, Chip, Cross, fade, fadeOut, FireDefs, FireHud, Flame, FlameRow, HEAVY, INK, Layer, mix, Plume, RED, Stage16, Tag, Vig, YEL, You} from './kit';
import {Bone, scr, Zzz} from './s1';
import {ft, Night} from './s2';
import {GREEN} from './s3';
import {Arrow, Card, Helmet, Runner} from './s4';
import {SHOTS} from './timeline';
import {w, wk} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});

// a cone of light from (x, y) along `ang` (degrees), fading out over `len`
const Beam: React.FC<{x: number; y: number; ang: number; len: number; spread?: number; o?: number; id: string}> = ({x, y, ang, len: L, spread = 11, o = 1, id}) => {
	if (o <= 0.01) return null;
	const a0 = ((ang - spread) * Math.PI) / 180;
	const a1 = ((ang + spread) * Math.PI) / 180;
	return (
		<g opacity={o} style={{mixBlendMode: 'screen'}}>
			<defs>
				<radialGradient id={id} cx={x} cy={y} r={L} gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor="#fff8d0" stopOpacity={0.8} />
					<stop offset="0.6" stopColor="#fff8d0" stopOpacity={0.25} />
					<stop offset="1" stopColor="#fff8d0" stopOpacity={0} />
				</radialGradient>
			</defs>
			<path d={`M ${x},${y} L ${x + Math.cos(a0) * L},${y + Math.sin(a0) * L} L ${x + Math.cos(a1) * L},${y + Math.sin(a1) * L} Z`} fill={`url(#${id})`} />
		</g>
	);
};
// smoke seeping out of a gap at (x, y) and curling up
const Seep: React.FC<{x: number; y: number; f: number; o: number; seed?: number; rise?: number}> = ({x, y, f, o, seed = 0, rise = 220}) =>
	o <= 0.01 ? null : (
		<g>
			{[0, 1, 2].map((k) => {
				const ph = ((f + k * 17 + seed * 7) % 51) / 51;
				return <ellipse key={k} cx={x + Math.sin(ph * 3 + seed) * 30} cy={y - ph * rise} rx={22 + ph * 70} ry={10 + ph * 34} fill="#3a3a44" opacity={o * 0.6 * (1 - ph)} />;
			})}
		</g>
	);
// a round «window» through a wall (screen units): white rim, the content clipped inside (centred on 0, 0)
const Lens: React.FC<{x: number; y: number; r: number; k: number; id: string; children: React.ReactNode}> = ({x, y, r, k, id, children}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<defs>
				<clipPath id={id}>
					<circle r={r} />
				</clipPath>
			</defs>
			<circle r={r + 16} fill="#fff" stroke={INK} strokeWidth={8} />
			<g clipPath={`url(#${id})`}>{children}</g>
			<circle r={r} fill="none" stroke={INK} strokeWidth={6} />
		</g>
	);

// ============================================================ 49. the corridor is on fire: no way out =====
export const S49: React.FC = () => {
	const n = 49;
	const f = useCurrentFrame();
	const fire = w(n, 'огонь') - 8;
	const corr = w(n, 'коридоре') - 6;
	const out = w(n, 'выйти') - 6;
	const no = w(n, 'нельзя') - 2;
	const cam = camPath(
		f,
		[
			[0, {s: 1.1, cx: 1170, cy: FLOOR - 260 / 1.1}],
			[corr, {s: 1.5, cx: 1200, cy: FLOOR - 260 / 1.5}],
		],
		30,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const fl = ease(f, fire, fire + 16);
	const gx = 1330;
	const hx = (HW.x0 + HW.x1) / 2;
	const face: YouFace = f >= no ? {eyes: 'wide', mouth: 'open', brows: 'worried', look: [0.1, 0]} : {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.8, 0]};
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f49"
						t={226}
						goga={null}
						bedDoor={0}
						over={
							<g>
								{/* the hallway ablaze, the firelight under the bedroom door */}
								<ellipse cx={hx} cy={FLOOR - 220} rx={220} ry={330} fill="url(#fz-glow)" opacity={0.75 * fl} style={{mixBlendMode: 'screen'}} />
								<FlameRow x0={HW.x0 + 4} x1={HW.x1 - 4} y={FLOOR - 4} h={40 + 230 * fl} f={f} seed={21} o={Math.min(1, fl * 2)} />
								<rect x={WB.x1} y={FLOOR - 8} width={70} height={6} fill="#ff9a3a" opacity={0.8 * fl} />
								<ellipse cx={WB.x1 + 40} cy={FLOOR - 4} rx={90} ry={14} fill="#ff7a2a" opacity={0.35 * fl} style={{mixBlendMode: 'screen'}} />
								<You x={gx} y={FLOOR} s={0.5} f={f} turn={f >= no ? 0 : -0.7} face={face} />
								{/* the way out — through the hallway — and it is blocked */}
								<Arrow pts={[[gx - 80, FLOOR - 170], [hx + 30, FLOOR - 170]]} p={ease(f, out, out + 12)} color="#fff" w={14} />
								<Cross f={f} at={no} x={hx} y={FLOOR - 170} r={60} />
							</g>
						}
					/>
				</Layer>
			</Stage16>
			<Chip f={f} at={corr + 4} x={p(hx, 0)[0]} y={110} text="ОГОНЬ В КОРИДОРЕ" color={RED} size={46} to={no - 2} />
			<Tag f={f} at={no + 2} x={960} y={130} text="А ВЫЙТИ НЕЛЬЗЯ?" color={YEL} size={92} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};

// ============================================================ 50. the back of the hand on the door, on the handle =====
// the bedroom door seen from inside at night (screen units): the leaf DX0…DX1 × DTOP…DFL; the lever handle; ajar — the
// latch side open that wide on the burning corridor; heat 0…1 — the leaf reddens; gap — the firelight under the door
const DX0 = 600;
const DX1 = 1220;
const DTOP = 40;
const DFL = 1000;
const HANDLE: [number, number] = [1140, 600];
const DoorFront: React.FC<{f: number; heat?: number; gap?: number; ajar?: number}> = ({f, heat = 0, gap = 0, ajar = 0}) => {
	const lx1 = DX1 - ajar;
	const hx = HANDLE[0] - ajar;
	return (
		<g>
			<rect x={-400} y={-400} width={2720} height={DFL + 400} fill="#c9dcef" />
			{Array.from({length: 156}).map((_, i) => (
				<circle key={i} cx={-350 + (i % 26) * 100 + (Math.floor(i / 26) % 2) * 50} cy={-220 + Math.floor(i / 26) * 170} r={9} fill="#b3c9e2" />
			))}
			<rect x={-400} y={DFL} width={2720} height={600} fill="#b98a5c" />
			{Array.from({length: 16}).map((_, i) => (
				<line key={i} x1={-400 + i * 220} y1={DFL} x2={-400 + i * 220 - 200} y2={DFL + 600} stroke="#a67a4e" strokeWidth={4} />
			))}
			<rect x={-400} y={DFL - 24} width={2720} height={24} fill="#e8ddc8" />
			{/* the casing; the corridor in the crack when ajar; the leaf, its panels, the lever */}
			<rect x={DX0 - 34} y={DTOP - 34} width={DX1 - DX0 + 68} height={DFL - DTOP + 34} fill="#8a5e30" />
			{ajar > 0 && <rect x={lx1} y={DTOP} width={ajar} height={DFL - DTOP} fill="#ff8a2a" />}
			<rect x={DX0} y={DTOP} width={lx1 - DX0} height={DFL - DTOP - 14} fill={mix('#a8743f', '#d0582a', heat * 0.4)} stroke="#6a4626" strokeWidth={6} />
			<rect x={DX0 + 70} y={DTOP + 70} width={lx1 - DX0 - 140} height={360} rx={10} fill="none" stroke="#8a5e30" strokeWidth={8} />
			<rect x={DX0 + 70} y={DTOP + 500} width={lx1 - DX0 - 140} height={360} rx={10} fill="none" stroke="#8a5e30" strokeWidth={8} />
			<circle cx={hx} cy={HANDLE[1]} r={28} fill="#e8c27a" stroke="#8a6a2a" strokeWidth={4} />
			<rect x={hx - 112} y={HANDLE[1] - 13} width={122} height={26} rx={13} fill="#e8c27a" stroke="#8a6a2a" strokeWidth={4} />
			<rect x={hx - 12} y={HANDLE[1] + 58} width={24} height={40} rx={8} fill="#e8c27a" stroke="#8a6a2a" strokeWidth={3} />
			<rect x={DX0} y={DFL - 14} width={DX1 - DX0} height={14} fill={mix('#2a1a12', '#ff9a3a', gap)} />
			{/* the night */}
			<rect x={-400} y={-400} width={2720} height={2000} fill="#0a1030" opacity={0.45} />
			{/* the firelight: under the door, in the crack */}
			{gap > 0 && <ellipse cx={(DX0 + DX1) / 2} cy={DFL + 10} rx={460} ry={50} fill="#ff7a2a" opacity={0.4 * gap * (0.85 + 0.15 * Math.sin(f / 3))} style={{mixBlendMode: 'screen'}} />}
			{ajar > 0 && <ellipse cx={lx1 + ajar / 2} cy={(DTOP + DFL) / 2} rx={60 + ajar} ry={520} fill="#ff7a2a" opacity={0.35 * (0.85 + 0.15 * Math.sin(f / 3))} style={{mixBlendMode: 'screen'}} />}
		</g>
	);
};
// heat rising off a hot surface: wavy lines (screen units)
const HeatWaves: React.FC<{x0: number; x1: number; y0: number; y1: number; f: number; k: number}> = ({x0, x1, y0, y1, f, k}) =>
	k <= 0.01 ? null : (
		<g opacity={k}>
			{Array.from({length: 7}).map((_, i) => {
				const x = x0 + ((i + 0.5) * (x1 - x0)) / 7;
				let d = '';
				for (let y = y1; y >= y0; y -= 24) d += `${y === y1 ? 'M' : 'L'} ${(x + Math.sin(y / 40 + f / 4 + i) * 12).toFixed(1)},${y} `;
				return <path key={i} d={d} stroke="#ffb070" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.45} />;
			})}
		</g>
	);
// Гога's bony hand with its back to the door (we see the palm): the wrist at (x, y), the forearm off to the lower right
const DoorHand: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<Bone a={[0, 0]} b={[520, 700]} w={34} />
		<Bone a={[40, -18]} b={[566, 664]} w={24} />
		<ellipse cx={-20} cy={-70} rx={64} ry={76} fill={BONE} stroke={BONE_D} strokeWidth={5} />
		{(
			[
				[-70, -124, -96, -212],
				[-34, -140, -44, -250],
				[4, -140, 6, -246],
				[38, -122, 52, -206],
			] as const
		).map(([ax, ay, bx, by], i) => (
			<Bone key={i} a={[ax, ay]} b={[bx, by]} w={20} />
		))}
		<Bone a={[-70, -36]} b={[-142, -96]} w={22} />
	</g>
);
export const S50: React.FC = () => {
	const n = 50;
	const f = useCurrentFrame();
	const touch = w(n, 'потрогай') - 4;
	const handle = w(n, 'ручку') - 6;
	const back = w(n, 'тыльной') - 4;
	const hot = w(n, 'горячая') - 2;
	const shut = w(n, 'открывай') - 4;
	const fire = w(n, 'огонь') - 8;
	// the hand: in to the leaf, over to the lever, snatched back when it burns
	const pA: [number, number] = [1760, 1260];
	const pB: [number, number] = [880, 430];
	const pC: [number, number] = [HANDLE[0] - 40, HANDLE[1] + 96];
	const pD: [number, number] = [1560, 1080];
	const k1 = ease(f, touch - 14, touch + 2);
	const k2 = ease(f, handle, handle + 12);
	const k3 = interpolate(f, [hot, hot + 6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
	const hand = lerp2(lerp2(lerp2(pA, pB, k1), pC, k2), pD, k3);
	const shake = f >= hot && f < hot + 16 ? Math.sin(f * 2.6) * 10 * (1 - (f - hot) / 16) : 0;
	const heat = Math.min(1, fade(f, touch + 6, hot) * 0.5 + (f >= hot ? 0.5 + 0.5 * fade(f, hot, hot + 10) : 0));
	const contact = (f >= touch + 2 && f < handle + 2) || (f >= handle + 12 && f < hot);
	const lens = f >= fire ? pop(f, fire, 12) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<FireDefs />
				<DoorFront f={f} heat={heat} gap={0.4 + 0.6 * heat} />
				<HeatWaves x0={DX0 + 40} x1={DX1 - 40} y0={DTOP + 20} y1={DFL - 40} f={f} k={heat * 0.8} />
				{/* where the hand lies on it, the warmth comes through */}
				{contact && <ellipse cx={hand[0] - 20} cy={hand[1] - 80} rx={120} ry={130} fill="#ff6a2a" opacity={0.3 * (0.4 + heat)} style={{mixBlendMode: 'screen'}} />}
				{f >= hot && (
					<g opacity={fadeOut(f, shut + 10, shut + 30)}>
						{[0, 1].map((k) => {
							const t = ((f - hot + k * 10) % 20) / 20;
							return <circle key={k} cx={HANDLE[0] - 50} cy={HANDLE[1]} r={50 + t * 90} fill="none" stroke="#ff5a2a" strokeWidth={8 * (1 - t)} opacity={1 - t} />;
						})}
					</g>
				)}
				<DoorHand x={hand[0] + shake} y={hand[1]} s={0.9} rot={-8 + k3 * 14} />
				<Cross f={f} at={shut} x={HANDLE[0] - 50} y={HANDLE[1]} r={92} />
				{/* behind the door: the corridor in flames */}
				<Lens x={900} y={330} r={250} k={lens} id="lens50">
					<rect x={-300} y={-300} width={600} height={600} fill="#3a1a12" />
					<ellipse cx={0} cy={120} rx={300} ry={200} fill="url(#fz-glow)" opacity={0.9} />
					<rect x={-300} y={-300} width={600} height={240} fill="#1c1a20" opacity={0.9} />
					{Array.from({length: 5}).map((_, i) => {
						const ph = ((f + i * 13) % 60) / 60;
						return <ellipse key={i} cx={-220 + i * 110 + ph * 40} cy={-80 - ph * 60} rx={110} ry={50} fill="#2c2c33" opacity={0.7 * (1 - ph * 0.5)} />;
					})}
					<FlameRow x0={-280} x1={280} y={250} h={300} f={f} seed={31} />
				</Lens>
			</Stage16>
			<Chip f={f} at={back} x={960} y={100} text="ТЫЛЬНОЙ СТОРОНОЙ ЛАДОНИ" color="#2c2c33" size={46} to={shut - 4} />
			<Tag f={f} at={hot + 2} x={1470} y={470} text="ГОРЯЧАЯ!" color={YEL} size={88} to={fire - 4} />
			<Chip f={f} at={shut + 6} x={1470} y={640} text="НЕ ОТКРЫВАЙ" color={RED} size={50} />
			<Tag f={f} at={fire + 6} x={300} y={330} text="ЗА НЕЙ — ОГОНЬ" color="#fff" size={58} />
			<Vig k={0.4} />
		</AbsoluteFill>
	);
};

// ============================================================ 51. shut the door, wet towels in the gaps; call; signal =====
// a wet towel rolled up along the floor (x0…x1, its bottom at y), dripping
const Towel: React.FC<{x0: number; x1: number; y: number; f: number; color?: string; dark?: string; stripe?: string; seed?: number}> = ({
	x0,
	x1,
	y,
	f,
	color = '#4a8ad8',
	dark = '#2f6ab8',
	stripe = '#f4f4f4',
	seed = 0,
}) => (
	<g>
		<rect x={x0} y={y - 74} width={x1 - x0} height={74} rx={37} fill={color} stroke={INK} strokeWidth={5} />
		{[0.18, 0.5, 0.82].map((k) => (
			<rect key={k} x={x0 + (x1 - x0) * k - 9} y={y - 72} width={18} height={70} fill={stripe} opacity={0.75} />
		))}
		<ellipse cx={x1 - 32} cy={y - 37} rx={30} ry={35} fill={dark} stroke={INK} strokeWidth={4} />
		<path d={`M ${x1 - 32},${y - 37} m -14,0 a 14,16 0 1 1 14,16`} stroke={color} strokeWidth={5} fill="none" />
		<path d={`M ${x0 + 34},${y - 58} L ${x1 - 80},${y - 58}`} stroke="#d6f0ff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
		{Array.from({length: 5}).map((_, i) => {
			const ph = ((f + i * 13 + seed * 5) % 30) / 30;
			return <ellipse key={i} cx={x0 + 60 + (i * (x1 - x0 - 120)) / 4} cy={y - 6 + ph * 28} rx={6} ry={9} fill="#7fc4ff" opacity={1 - ph} />;
		})}
	</g>
);
// the neighbours' wall seen from the street at night (screen units): Гога's window x 780…1340 × 200…740 with Гога in it
const WIN = {x0: 780, x1: 1340, y0: 200, y1: 740};
const FWIN = {x0: 120, x1: 520, y0: 200, y1: 740};
const BigPhone: React.FC<{x: number; y: number; k: number; children?: React.ReactNode}> = ({x, y, k, children}) => (
	<g transform={`translate(${x},${y}) scale(${k})`}>
		<rect x={-180} y={-350} width={360} height={700} rx={52} fill="#16171b" />
		<rect x={-160} y={-320} width={320} height={640} rx={36} fill="#eef3f8" />
		<rect x={-50} y={-338} width={100} height={14} rx={7} fill="#2a2c33" />
		{children}
	</g>
);
export const S51: React.FC = () => {
	const n = 51;
	const f = useCurrentFrame();
	const shut = w(n, 'дверь') - 2;
	const gaps = w(n, 'щели') - 4;
	const wet = w(n, 'мокрыми') - 6;
	const clothes = w(n, 'одеждой') - 6;
	const call = w(n, 'звони') - 6;
	const one = w(n, 'один') - 4;
	const two = w(n, 'двенадцать') - 4;
	const addr = w(n, 'назови') - 4;
	const win = w(n, 'подойди') - 6;
	const sig = w(n, 'подавай') - 4;
	const torch = w(n, 'фонариком') - 4;
	const cloth = w(n, 'светлой') - 4;
	if (f < call) {
		// the bottom of the door, close: it shuts; the smoke seeps through the gaps; the towel, the jumper stop it
		const ajar = interpolate(f, [shut, shut + 7], [80, 0], {...clamp, easing: Easing.in(Easing.quad)});
		const tx = interpolate(f, [wet, wet + 18], [2000, 512], {...clamp, easing: Easing.out(Easing.cubic)});
		const jx = interpolate(f, [clothes, clothes + 16], [2100, 1100], {...clamp, easing: Easing.out(Easing.cubic)});
		const T = (x: number) => (x < tx + 560 && f >= wet + 12 ? 1 : 0) || (x >= 1100 && f >= clothes + 12 ? 1 : 0);
		const seeps = [560, 700, 840, 980, 1120, 1260, 1380];
		const hl = f >= gaps && f < wet ? 0.5 + 0.5 * Math.sin((f - gaps) / 3) : 0;
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<g transform="translate(910,820) scale(1.2) translate(-910,-1000)">
						<DoorFront f={f} gap={1} ajar={ajar} />
						{/* the smoke through the crack, then through the gaps (it stops where the towel lies) */}
						{ajar > 0 && [200, 420, 640, 860].map((y, i) => <Seep key={i} x={DX1 - ajar / 2} y={y} f={f} o={1} seed={i} rise={180} />)}
						{seeps.map((x, i) => (
							<Seep key={i} x={x} y={DFL - 8} f={f} o={(f < shut ? 0.5 : 1) * (1 - fade(f, wet + 10, wet + 24) * T(x)) * (1 - fade(f, clothes + 10, clothes + 24) * (x >= 1100 ? 1 : 0))} seed={i + 4} />
						))}
						{f >= shut + 7 && [180, 460, 740].map((y, i) => <Seep key={`s${i}`} x={DX1 + 6} y={y} f={f} o={0.5 * (1 - fade(f, clothes + 10, clothes + 24))} seed={i + 11} rise={120} />)}
						{/* the gaps, highlighted */}
						{hl > 0 && (
							<g fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="22 14" opacity={hl}>
								<rect x={DX0 - 6} y={DFL - 22} width={DX1 - DX0 + 12} height={28} rx={8} />
								<rect x={DX1 - 8} y={DTOP} width={20} height={DFL - DTOP - 20} rx={8} />
							</g>
						)}
						<Towel x0={tx} x1={tx + 600} y={DFL + 26} f={f} />
						{f >= clothes && (
							<g>
								<Towel x0={jx} x1={jx + 330} y={DFL + 26} f={f} color="#d8463a" dark="#b02e24" stripe="#f0a090" seed={3} />
								<path d={`M ${jx + 40},${DFL - 40} C ${jx + 10},${DFL + 20} ${jx - 40},${DFL + 40} ${jx - 70},${DFL + 30}`} stroke="#d8463a" strokeWidth={34} strokeLinecap="round" fill="none" />
							</g>
						)}
						{/* Гога's hand pressing the roll in */}
						{f >= wet && f < clothes + 26 && <DoorHand x={(f < clothes ? tx + 480 : jx + 250) + 40} y={DFL + 24} s={0.75} rot={-20} />}
					</g>
				</Stage16>
				<Chip f={f} at={shut + 2} x={960} y={100} text="ЗАКРОЙ ДВЕРЬ" color="#2c2c33" size={46} to={gaps - 4} />
				<Tag f={f} at={gaps + 2} x={960} y={110} text="ЩЕЛИ!" color={YEL} size={80} to={wet - 4} />
				<Chip f={f} at={wet + 8} x={760} y={110} text="МОКРЫЕ ПОЛОТЕНЦА" color="#2a7ac8" size={48} />
				<Chip f={f} at={clothes + 6} x={1330} y={110} text="ИЛИ ОДЕЖДА" color="#c8362a" size={48} />
				<Vig k={0.4} />
			</AbsoluteFill>
		);
	}
	if (f < win) {
		// the phone: 101 or 112; and the exact address
		const k = pop(f, call, 12);
		const ak = f >= addr ? pop(f, addr, 12) : 0;
		const px = interpolate(f, [addr, addr + 14], [960, 600], {...clamp, easing: Easing.inOut(Easing.cubic)});
		const lines = ['УЛИЦА', 'ДОМ', 'ПОДЪЕЗД', 'ЭТАЖ', 'КВАРТИРА'];
		return (
			<AbsoluteFill>
				<Stage16 bg="#2a3040">
					{Array.from({length: 12}).map((_, i) => (
						<circle key={i} cx={(i * 337) % 1920} cy={((i * 191) % 900) + 60} r={60 + (i % 4) * 30} fill="#ffe08a" opacity={0.06} />
					))}
					<g transform={`translate(${px},470)`}>
						{f >= one &&
							[0, 1, 2].map((r) => {
								const t = ((f + r * 14) % 42) / 42;
								return <circle key={r} r={(260 + t * 220) * k} fill="none" stroke="#7fd0ff" strokeWidth={8} opacity={(1 - t) * 0.6} />;
							})}
					</g>
					<BigPhone x={px} y={470} k={k * 0.95}>
						<text y={-200} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#6a7486">
							{f >= one ? 'ВЫЗОВ…' : 'НАБОР'}
						</text>
						<text y={-70} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={140} fill="#16161c">
							{f >= one ? '101' : f >= one - 8 ? '10' : '1'}
						</text>
						{f >= two && (
							<g transform={`scale(${pop(f, two, 10)})`}>
								<text y={0} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#6a7486">
									ИЛИ
								</text>
								<text y={110} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={120} fill="#16161c">
									112
								</text>
							</g>
						)}
						<circle cy={230} r={60} fill={GREEN} />
						<path d="M -26,196 C -26,230 0,240 22,236 L 30,222 L 14,212 L 6,220 C -6,216 -12,206 -10,198 L -2,192 L -12,176 Z" fill="#fff" transform="translate(0,26)" />
					</BigPhone>
				</Stage16>
				{ak > 0 && (
					<div
						style={{
							position: 'absolute',
							left: 1000,
							top: 190,
							width: 640,
							transform: `scale(${ak})`,
							transformOrigin: '0 50%',
							background: '#fffdf6',
							border: `6px solid ${INK}`,
							borderRadius: 26,
							padding: '22px 36px 26px',
							fontFamily: HEAVY,
							fontWeight: 900,
							color: INK,
							boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
						}}
					>
						<div style={{fontSize: 34, color: RED, letterSpacing: 2, marginBottom: 6}}>ТОЧНЫЙ АДРЕС</div>
						{lines.map((t, i) => (
							<div key={t} style={{fontSize: 48, padding: '6px 0', borderBottom: '4px dashed #c3cad6', opacity: f >= addr + 8 + i * 5 ? 1 : 0}}>
								{t}
							</div>
						))}
					</div>
				)}
				<Chip f={f} at={call + 4} x={960} y={90} text="ЗВОНИ 101 ИЛИ 112" color={RED} size={48} to={addr - 2} />
				<Chip f={f} at={addr + 2} x={960} y={90} text="НАЗОВИ ТОЧНЫЙ АДРЕС" color="#2c2c33" size={48} />
				<Vig k={0.3} />
			</AbsoluteFill>
		);
	}
	// the window from the street: Гога signals with a torch and a light cloth; the next window burns
	const gx = interpolate(f, [win, win + 18], [1420, 1000], {...clamp, easing: Easing.out(Easing.cubic)});
	const gy = 950;
	const s = 0.82;
	const wave = f >= cloth ? Math.sin((f - cloth) / 3.2) : 0;
	const armR = f >= cloth ? arm([160, -470], [226 + wave * 30, -640]) : arm([120, -330], [150, -240]);
	const armL = f >= torch ? arm([-140, -400], [-226, -466]) : arm([-120, -330], [-150, -240]);
	const hR: [number, number] = [gx + (226 + wave * 30) * s, gy - 640 * s];
	const hL: [number, number] = [gx - 226 * s, gy - 466 * s];
	const blink = f >= torch ? (Math.floor((f - torch) / 9) % 2 === 0 ? 1 : 0.15) : 0;
	const rescue = f >= cloth + 30 ? (Math.floor(f / 5) % 2 === 0 ? 0.08 : 0) : 0;
	const wall = `M -20,-20 L 1940,-20 L 1940,1100 L -20,1100 Z M ${WIN.x0},${WIN.y0} L ${WIN.x0},${WIN.y1} L ${WIN.x1},${WIN.y1} L ${WIN.x1},${WIN.y0} Z M ${FWIN.x0},${FWIN.y0} L ${FWIN.x0},${FWIN.y1} L ${FWIN.x1},${FWIN.y1} L ${FWIN.x1},${FWIN.y0} Z`;
	const face: YouFace = f >= sig ? {eyes: 'wide', mouth: 'open', brows: 'raised', look: [0, 0.2]} : {eyes: 'open', mouth: 'o', brows: 'worried', look: [-0.3, 0.3]};
	return (
		<AbsoluteFill>
			<Stage16 bg="#141c34">
				<FireDefs />
				{/* in the burning room: the glow, the flames */}
				<rect x={FWIN.x0} y={FWIN.y0} width={FWIN.x1 - FWIN.x0} height={FWIN.y1 - FWIN.y0} fill="#3a1a12" />
				<ellipse cx={(FWIN.x0 + FWIN.x1) / 2} cy={FWIN.y1 - 60} rx={300} ry={260} fill="url(#fz-glow)" opacity={0.95} />
				<FlameRow x0={FWIN.x0 + 10} x1={FWIN.x1 - 10} y={FWIN.y1 + 10} h={260} f={f} seed={41} />
				<rect x={FWIN.x0} y={FWIN.y0} width={FWIN.x1 - FWIN.x0} height={170} fill="#1c1a20" opacity={0.85} />
				{/* in Гога's room: dark, the door shut behind him */}
				<rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} fill="#1a2140" />
				<rect x={WIN.x0 + 330} y={WIN.y0 + 140} width={170} height={420} fill="#2a2a3c" stroke="#3a3a50" strokeWidth={5} />
				<You x={gx} y={gy} s={s} f={f} walk={f < win + 18 ? (f - win) * 0.4 : undefined} face={face} armR={armR} armL={armL} />
				{f >= cloth && (
					<path
						d={`M ${hR[0]},${hR[1]} C ${hR[0] + 50},${hR[1] - 16 + wave * 14} ${hR[0] + 100},${hR[1] + 10 - wave * 14} ${hR[0] + 150},${hR[1] - 6 + wave * 18} L ${hR[0] + 140},${hR[1] + 120 + wave * 10} C ${hR[0] + 100},${hR[1] + 128 - wave * 12} ${hR[0] + 50},${hR[1] + 96 + wave * 12} ${hR[0] - 4},${hR[1] + 108} Z`}
						fill="#fbfbf6"
						stroke={INK}
						strokeWidth={5}
						strokeLinejoin="round"
					/>
				)}
				{f >= torch && (
					<g transform={`translate(${hL[0]},${hL[1]}) rotate(150)`}>
						<rect x={-10} y={-18} width={70} height={36} rx={10} fill="#3a3f4a" stroke={INK} strokeWidth={4} />
						<rect x={56} y={-24} width={18} height={48} rx={6} fill="#c9ced6" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{/* the wall with its two windows */}
				<path d={wall} fill="#7d8090" fillRule="evenodd" />
				{[270, 810].map((y) => (
					<line key={y} x1={0} y1={y} x2={1920} y2={y} stroke="#6a6d7c" strokeWidth={6} />
				))}
				{[640, 1520].map((x) => (
					<line key={x} x1={x} y1={0} x2={x} y2={1080} stroke="#6a6d7c" strokeWidth={6} />
				))}
				{[WIN, FWIN].map((r, i) => (
					<g key={i}>
						<rect x={r.x0 - 10} y={r.y0 - 10} width={r.x1 - r.x0 + 20} height={r.y1 - r.y0 + 20} fill="none" stroke="#eef0f2" strokeWidth={20} />
						<rect x={r.x0 - 30} y={r.y1 + 8} width={r.x1 - r.x0 + 60} height={22} rx={4} fill="#c9ccd4" stroke="#5a5d6a" strokeWidth={3} />
					</g>
				))}
				<line x1={(FWIN.x0 + FWIN.x1) / 2} y1={FWIN.y0} x2={(FWIN.x0 + FWIN.x1) / 2} y2={FWIN.y1} stroke="#eef0f2" strokeWidth={14} />
				{/* the smoke out of the burning window */}
				<Plume x={(FWIN.x0 + FWIN.x1) / 2} y={FWIN.y0 + 20} top={-100} f={f} w={120} k={1} drift={-0.1} seed={5} />
				{/* the torchlight out into the street */}
				{f >= torch && <Beam x={hL[0] - 60} y={hL[1] + 34} ang={150} len={1000} spread={12} o={blink} id="beam51" />}
				{Array.from({length: 60}).map((_, i) => (
					<circle key={i} cx={(i * 211 + Math.sin(f / 20 + i) * 10) % 1920} cy={((i * 97 + f * (1.4 + (i % 3) * 0.5)) % 1060) - 10} r={2 + (i % 3)} fill="#fff" opacity={0.75} />
				))}
				{rescue > 0 && <rect width={1920} height={1080} fill="#3a7aff" opacity={rescue} />}
			</Stage16>
			<Chip f={f} at={win + 2} x={1060} y={110} text="ПОДОЙДИ К ОКНУ" color="#2c2c33" size={46} to={sig - 2} />
			<Tag f={f} at={sig + 2} x={1060} y={110} text="ПОДАВАЙ ЗНАК!" color={YEL} size={80} />
			<Chip f={f} at={torch + 4} x={430} y={830} text="ФОНАРИКОМ" color="#c8962a" size={46} />
			<Chip f={f} at={cloth + 4} x={1640} y={420} text="СВЕТЛОЙ ТКАНЬЮ" color="#2c2c33" size={44} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};

// ============================================================ 52. never hide under the bed or in the wardrobe =====
// a pair of eyes peeking out of the dark (screen units); look −1…1
const Peek: React.FC<{x: number; y: number; f: number; s?: number; look?: number}> = ({x, y, f, s = 1, look = 0}) => {
	const bl = f % 70 < 4 ? 0.15 : 1;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{[-22, 22].map((dx) => (
				<g key={dx}>
					<ellipse cx={dx} cy={0} rx={15} ry={19 * bl} fill="#f4f4f0" />
					{bl > 0.5 && <circle cx={dx + look * 6} cy={3} r={7} fill="#16161c" />}
				</g>
			))}
		</g>
	);
};
// a picture panel (screen units), its content in panel coordinates (0…w × 0…h), clipped to a rounded frame
const Frame: React.FC<{x: number; y: number; w: number; h: number; k: number; id: string; children: React.ReactNode}> = ({x, y, w: W, h: H, k, id, children}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x + W / 2},${y + H / 2}) scale(${k}) translate(${-W / 2},${-H / 2})`}>
			<defs>
				<clipPath id={id}>
					<rect width={W} height={H} rx={26} />
				</clipPath>
			</defs>
			<rect x={8} y={16} width={W} height={H} rx={26} fill="#000" opacity={0.3} />
			<g clipPath={`url(#${id})`}>{children}</g>
			<rect width={W} height={H} rx={26} fill="none" stroke="#fff" strokeWidth={10} />
		</g>
	);
// a bed seen from the side (panel / screen units): the dark under it
const SideBed: React.FC<{x0: number; x1: number; top: number; floor: number}> = ({x0, x1, top, floor}) => (
	<g>
		<rect x={x0 + 20} y={top + 60} width={x1 - x0 - 40} height={floor - top - 60} fill="#0a0c12" />
		<rect x={x1 - 28} y={top - 150} width={30} height={floor - top + 150} rx={8} fill="#c9925a" stroke="#8a5e30" strokeWidth={4} />
		<rect x={x0 - 4} y={top - 60} width={28} height={floor - top + 60} rx={8} fill="#c9925a" stroke="#8a5e30" strokeWidth={4} />
		<rect x={x0 + 14} y={top} width={x1 - x0 - 40} height={40} rx={12} fill="#f4f1ea" stroke="#c9c2b2" strokeWidth={3} />
		<rect x={x1 - 160} y={top - 36} width={116} height={46} rx={20} fill="#fff" stroke="#c9c2b2" strokeWidth={3} />
		<path d={`M ${x0 + 20},${top - 12} L ${x1 - 170},${top - 16} L ${x1 - 162},${top + 82} C ${x1 - 260},${top + 92} ${x0 + 140},${top + 90} ${x0 + 28},${top + 80} Z`} fill="#e86a4a" stroke="#a8432c" strokeWidth={4} strokeLinejoin="round" />
		<rect x={x0} y={top + 40} width={x1 - x0} height={24} rx={8} fill="#d9a066" stroke="#8a5e30" strokeWidth={4} />
	</g>
);
// a firefighter in breathing gear, side view, facing right (feet at x, y): the coat with reflective bands, the air
// tank, the mask under the helmet; the torch held out (its light is drawn apart)
const TORCH: [number, number] = [262, -404];
const Firefighter: React.FC<{x: number; y: number; s?: number; ph?: number}> = ({x, y, s = 1, ph = 0}) => {
	const st = Math.sin(ph) * 18;
	const coat = '#2c3444';
	const band = '#d8e84a';
	const silver = '#c9ced6';
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<ellipse cx={0} cy={4} rx={120} ry={12} fill="#000" opacity={0.3} />
			{[
				[-18, -st, '#232a38'],
				[18, st, coat],
			].map(([hx, dx, c], i) => (
				<g key={i}>
					<path d={`M ${hx},-240 L ${Number(hx) + Number(dx)},-30`} stroke={c as string} strokeWidth={58} strokeLinecap="round" />
					<rect x={Number(hx) + Number(dx) - 30} y={-92} width={60} height={14} fill={band} />
					<path d={`M ${Number(hx) + Number(dx) - 34},-40 L ${Number(hx) + Number(dx) + 50},-40 L ${Number(hx) + Number(dx) + 56},0 L ${Number(hx) + Number(dx) - 34},0 Z`} fill="#111318" />
				</g>
			))}
			<rect x={-122} y={-480} width={62} height={210} rx={30} fill="#b8bec8" stroke={INK} strokeWidth={5} />
			<path d="M -84,-486 C -96,-400 -94,-300 -78,-214 L 80,-214 C 94,-300 92,-400 72,-486 C 30,-506 -44,-506 -84,-486 Z" fill={coat} stroke={INK} strokeWidth={6} />
			<rect x={-86} y={-300} width={172} height={22} fill={band} />
			<rect x={-86} y={-278} width={172} height={8} fill={silver} />
			<rect x={-60} y={-430} width={22} height={200} fill={band} opacity={0.85} />
			<circle cx={12} cy={-548} r={58} fill="#1c2028" />
			<ellipse cx={44} cy={-540} rx={34} ry={44} fill="#0c0e12" stroke={silver} strokeWidth={5} />
			<circle cx={62} cy={-506} r={17} fill="#3a3f4a" stroke={silver} strokeWidth={4} />
			<Helmet x={10} y={-600} s={0.56} />
			<path d="M 30,-448 L 128,-388 L 214,-404" stroke={coat} strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<rect x={36} y={-400} width={60} height={14} fill={band} transform="rotate(32 66 -393)" />
			<rect x={194} y={-424} width={70} height={38} rx={10} fill="#3a3f4a" stroke={INK} strokeWidth={4} />
			<rect x={256} y={-430} width={16} height={50} rx={5} fill="#fff6c8" stroke={INK} strokeWidth={3} />
		</g>
	);
};
export const S52: React.FC = () => {
	const n = 52;
	const f = useCurrentFrame();
	const never = w(n, 'никогда') - 4;
	const bed = w(n, 'кровать') - 4;
	const ward = w(n, 'шкаф') - 4;
	const kids = w(n, 'дети') - 4;
	const ff = w(n, 'пожарные') - 8;
	const late = w(n, 'сразу') - 6;
	const find = w(n, 'находят') - 4;
	if (f < ff) {
		const kL = pop(f, 0, 12);
		const kR = f >= ward - 14 ? pop(f, ward - 14, 12) : 0;
		const shake = f >= kids && f < kids + 30 ? Math.sin(f * 1.4) * 4 : 0;
		return (
			<AbsoluteFill>
				<Stage16 bg="#1c2130">
					<Frame x={90} y={210} w={820} h={600} k={kL} id="p52a">
						<rect width={820} height={600} fill="#2e3a58" />
						{Array.from({length: 24}).map((_, i) => (
							<circle key={i} cx={40 + (i % 8) * 100 + (Math.floor(i / 8) % 2) * 50} cy={40 + Math.floor(i / 8) * 110} r={7} fill="#3a486a" />
						))}
						<rect y={480} width={820} height={120} fill="#5a4432" />
						<rect y={110} width={820} height={60} fill="#3a3a44" opacity={0.6} />
						<rect width={820} height={120} fill="#2c2c33" opacity={0.75} />
						<SideBed x0={110} x1={740} top={300} floor={480} />
						<Peek x={360 + shake} y={444} f={f} s={1.1} look={0.5} />
						<path d="M 300,472 C 320,430 380,428 400,472 Z" fill="#e8413f" opacity={0.9} />
					</Frame>
					<Frame x={1010} y={210} w={820} h={600} k={kR} id="p52b">
						<rect width={820} height={600} fill="#2e3a58" />
						<rect y={480} width={820} height={120} fill="#5a4432" />
						<rect width={820} height={120} fill="#2c2c33" opacity={0.75} />
						{/* the wardrobe: its right door ajar, the dark and the eyes inside */}
						<rect x={230} y={70} width={360} height={420} rx={8} fill="#b5824e" stroke="#6a4626" strokeWidth={6} />
						<rect x={250} y={90} width={150} height={380} fill="#a8743f" stroke="#6a4626" strokeWidth={4} />
						<rect x={410} y={90} width={160} height={380} fill="#0a0c12" />
						{[440, 480, 520].map((x, i) => (
							<rect key={x} x={x} y={110} width={26} height={150} rx={8} fill={['#4a5a8a', '#7a3a4a', '#3a6a4a'][i]} opacity={0.6} />
						))}
						<Peek x={480 + shake} y={300} f={f + 30} s={1.1} look={-0.5} />
						<path d="M 528,90 L 600,70 L 600,490 L 528,470 Z" fill="#a8743f" stroke="#6a4626" strokeWidth={5} />
						<circle cx={392} cy={280} r={7} fill="#e8c27a" />
						<rect x={240} y={480} width={340} height={20} fill="#8f6236" />
					</Frame>
					<Cross f={f} at={bed} x={500} y={510} r={170} />
					<Cross f={f} at={ward + 2} x={1420} y={510} r={170} />
				</Stage16>
				<Chip f={f} at={never} x={500} y={210} text="ПОД КРОВАТЬ" color={RED} size={44} />
				<Chip f={f} at={ward} x={1420} y={210} text="В ШКАФ" color={RED} size={44} />
				<Tag f={f} at={never + 4} x={960} y={100} text="НИКОГДА НЕ ПРЯЧЬСЯ!" color={YEL} size={70} to={kids - 4} />
				<Chip f={f} at={kids + 2} x={960} y={100} text="ДЕТИ ЧАСТО ТАК ДЕЛАЮТ" color="#2c2c33" size={46} />
				<Vig k={0.3} />
			</AbsoluteFill>
		);
	}
	// the smoky bedroom: a firefighter sweeps it with the torch — the light goes over the bed, not under it
	const fx = interpolate(f, [ff, ff + 40], [-260, 360], {...clamp, easing: Easing.out(Easing.quad)});
	const walking = f < ff + 40;
	const s = 0.9;
	const ang = 8 + 16 * Math.sin((f - ff) / 14);
	const tip: [number, number] = [fx + TORCH[0] * s, 830 + TORCH[1] * s];
	return (
		<AbsoluteFill>
			<Stage16 bg="#1c2130">
				<rect width={1920} height={1080} fill="#26304a" />
				<rect x={0} y={830} width={1920} height={250} fill="#3e3026" />
				<rect x={1120} y={150} width={240} height={300} fill="#101830" stroke="#3a4460" strokeWidth={14} />
				<Beam x={tip[0]} y={tip[1]} ang={ang} len={1300} spread={9} o={walking ? 0.6 : 1} id="beam52" />
				<SideBed x0={1180} x1={1830} top={640} floor={830} />
				<Peek x={1480} y={790} f={f} s={1.1} look={-0.8} />
				{/* the smoke hangs low over everything */}
				<rect width={1920} height={1080} fill="#3a3a44" opacity={0.35} />
				{Array.from({length: 8}).map((_, i) => {
					const ph = ((f + i * 23) % 120) / 120;
					return <ellipse key={i} cx={((i * 290 + f * 1.2) % 2300) - 200} cy={160 + (i % 3) * 120 + Math.sin(ph * 6) * 10} rx={340} ry={110} fill="#4a4a54" opacity={0.45} />;
				})}
				<Firefighter x={fx} y={830} s={s} ph={walking ? (f - ff) * 0.35 : 0} />
				{f >= find && (
					<text x={fx + 30} y={260} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={120 * pop(f, find, 10)} fill={YEL} stroke={INK} strokeWidth={10} paintOrder="stroke">
						?
					</text>
				)}
			</Stage16>
			<Chip f={f} at={late} x={960} y={100} text="ПОЖАРНЫЕ НЕ СРАЗУ НАХОДЯТ" color={RED} size={46} />
			<Vig k={0.45} />
		</AbsoluteFill>
	);
};

// ============================================================ 53. clothes on fire: do not run — stop, drop, cover, roll =====
type J = [number, number];
type PoseJ = {head: J; neck: J; hip: J; eL: J; hL: J; eR: J; hR: J; kL: J; fL: J; kR: J; fR: J};
const P = (pts: J[]) => pts.map((q) => q.join(',')).join(' ');
// a pictogram person from its joints: white with a dark outline
const Pict: React.FC<{p: PoseJ; color?: string}> = ({p, color = '#fff'}) => {
	const body = (c: string, sw: number, r: number) => (
		<g stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<polyline points={P([p.hip, p.kL, p.fL])} />
			<polyline points={P([p.neck, p.eL, p.hL])} />
			<polyline points={P([p.neck, p.hip])} />
			<polyline points={P([p.hip, p.kR, p.fR])} />
			<polyline points={P([p.neck, p.eR, p.hR])} />
			<circle cx={p.head[0]} cy={p.head[1]} r={r} fill={c} />
		</g>
	);
	return (
		<g>
			{body(INK, 36, 30)}
			{body(color, 22, 30)}
		</g>
	);
};
const STAND: PoseJ = {head: [0, -258], neck: [0, -212], hip: [0, -112], eL: [-46, -162], hL: [-66, -112], eR: [46, -162], hR: [66, -112], kL: [-18, -56], fL: [-26, 0], kR: [18, -56], fR: [26, 0]};
const DROP: PoseJ = {head: [70, -150], neck: [40, -132], hip: [-46, -96], eL: [56, -74], hL: [70, -16], eR: [80, -76], hR: [96, -16], kL: [-4, -16], fL: [-96, -14], kR: [12, -16], fR: [-80, -14]};
const LIE: PoseJ = {head: [-130, -34], neck: [-92, -32], hip: [36, -32], eL: [-70, -84], hL: [-128, -60], eR: [-54, -78], hR: [-112, -50], kL: [98, -36], fL: [160, -28], kR: [102, -30], fR: [166, -20]};
const STEPS = ['ОСТАНОВИСЬ', 'УПАДИ', 'ЗАКРОЙ ЛИЦО', 'КАТАЙСЯ'];
const PX = [270, 730, 1190, 1650];
export const S53: React.FC = () => {
	const n = 53;
	const f = useCurrentFrame();
	const lit = w(n, 'загорелась') - 4;
	const dont = w(n, 'беги') - 6;
	const fan = wk(n, 'бег', 1, -4);
	const flame = w(n, 'пламя') - 4;
	const stop = w(n, 'остановись') - 6;
	const at = [stop, w(n, 'упади') - 6, w(n, 'закрой') - 6, w(n, 'катайся') - 6];
	const out = w(n, 'погаснет') - 4;
	if (f < stop) {
		// a running pictogram in flames: the run fans them
		const big = ease(f, fan, fan + 20);
		const k = f >= lit ? pop(f, lit, 10) : 0;
		const x = 900;
		const y = 760;
		const s = 3;
		return (
			<AbsoluteFill>
				<Stage16 bg="#1e2433">
					<FireDefs />
					{Array.from({length: 14}).map((_, i) => (
						<line key={i} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke="#262d3e" strokeWidth={2} />
					))}
					<rect x={0} y={y} width={1920} height={1080 - y} fill="#2a3246" />
					<line x1={0} y1={y} x2={1920} y2={y} stroke="#c9d2e0" strokeWidth={6} />
					{/* the floor slides back under the runner; the air rushes past */}
					{Array.from({length: 10}).map((_, i) => {
						const xx = 1920 - (((f * 26 + i * 240) % 2400) - 240);
						return <line key={i} x1={xx} y1={y + 40 + (i % 3) * 40} x2={xx + 120} y2={y + 40 + (i % 3) * 40} stroke="#4a5470" strokeWidth={8} strokeLinecap="round" />;
					})}
					{Array.from({length: 8}).map((_, i) => {
						const xx = 1920 - (((f * 40 + i * 300) % 2400) - 240);
						const yy = 300 + i * 52;
						return <line key={i} x1={xx} y1={yy} x2={xx + 160 + big * 120} y2={yy} stroke="#bcd8ff" strokeWidth={6} strokeLinecap="round" opacity={0.35 + big * 0.4} />;
					})}
					<Runner x={x} y={y} s={s} ph={f * 0.45} />
					{k > 0 && <Flame x={x - 4 * s} y={y - 70 * s} w={(40 + 40 * big) * s * k} h={(54 + 90 * big) * s * k} f={f} seed={51} lean={-1.4 - big * 0.8} />}
					{k > 0 && <Flame x={x - 20 * s} y={y - 40 * s} w={(26 + 20 * big) * s * k} h={(30 + 50 * big) * s * k} f={f + 9} seed={52} lean={-1.6} glow={0.5} />}
					{/* the air pushed into the flame */}
					{big > 0 &&
						[0, 1, 2].map((i) => (
							<g key={i} opacity={big}>
								<Arrow pts={[[x + 420, y - 420 + i * 90], [x + 220, y - 380 + i * 70], [x + 40, y - 300 + i * 60]]} p={ease(f, fan + i * 5, fan + i * 5 + 14)} color="#bcd8ff" w={14} />
							</g>
						))}
					<Cross f={f} at={flame} x={x - 20} y={y - 220} r={250} />
				</Stage16>
				<Chip f={f} at={lit + 4} x={960} y={100} text="ЗАГОРЕЛАСЬ ОДЕЖДА" color={RED} size={46} to={dont - 2} />
				<Tag f={f} at={dont + 2} x={960} y={110} text="НЕ БЕГИ!" color={YEL} size={96} />
				<Chip f={f} at={fan + 6} x={1470} y={300} text="БЕГ РАЗДУВАЕТ ПЛАМЯ" color="#2c2c33" size={44} />
				<Vig k={0.35} />
			</AbsoluteFill>
		);
	}
	// four panels, one step each; the flame shrinks from panel to panel and goes out
	const W = 420;
	const H = 520;
	const top = 170;
	const FL = top + H - 80;
	const roll = f >= at[3] ? (f - at[3]) / 9 : 0;
	const left = interpolate(f, [at[3], out + 6], [1, 0], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#1e2433">
				<FireDefs />
				{PX.map((cx, i) => {
					const k = f >= at[i] ? pop(f, at[i], 12) : 0;
					const pose = [STAND, DROP, LIE, LIE][i];
					const fh = [130, 100, 70, 64 * left][i];
					const fp: J = [
						[10, -150],
						[-4, -108],
						[-20, -48],
						[-20, -48],
					][i] as J;
					const flip = i === 3 ? Math.cos(roll * 1.3) : 1;
					const dx = i === 3 ? Math.sin(roll * 0.65) * 50 : 0;
					return (
						<Frame key={i} x={cx - W / 2} y={top} w={W} h={H} k={k} id={`p53-${i}`}>
							<rect width={W} height={H} fill="#f4efe6" />
							<rect y={H - 80} width={W} height={80} fill="#d9d2c4" />
							<line x1={0} y1={H - 80} x2={W} y2={H - 80} stroke={INK} strokeWidth={5} />
							<g transform={`translate(${W / 2 + dx},${H - 80})`}>
								<g transform={`translate(0,-32) scale(1,${flip}) translate(0,32)`}>
									<Pict p={pose} />
								</g>
								{fh > 2 && <Flame x={fp[0]} y={fp[1]} w={fh * 0.7} h={fh} f={f + i * 11} seed={60 + i} glow={0.4} />}
								{i === 3 && left <= 0.05 && f >= out && (
									<g opacity={fadeOut(f, out + 10, out + 40)}>
										{[0, 1, 2].map((q) => {
											const t = ((f - out + q * 10) % 30) / 30;
											return <ellipse key={q} cx={-20 + q * 16} cy={-60 - t * 120} rx={16 + t * 30} ry={10 + t * 16} fill="#9a9aa4" opacity={0.7 * (1 - t)} />;
										})}
									</g>
								)}
							</g>
							{/* the step's mark: an arrow down, the hands, the roll */}
							{i === 1 && <Arrow pts={[[W - 70, 70], [W - 70, 190]]} p={ease(f, at[1] + 6, at[1] + 18)} color={YEL} w={16} />}
							{i === 3 && (
								<g transform={`translate(${W / 2},${H - 150})`} opacity={0.9}>
									<path d="M -150,-20 A 150,70 0 0 1 150,-20" stroke={YEL} strokeWidth={12} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(roll * 0.65) * 8})`} />
									<path d="M 150,-20 l -10,-34 l 30,22 Z" fill={YEL} stroke={INK} strokeWidth={3} />
								</g>
							)}
							<circle cx={46} cy={46} r={30} fill={RED} stroke="#fff" strokeWidth={5} />
							<text x={46} y={60} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={40} fill="#fff">
								{i + 1}
							</text>
						</Frame>
					);
				})}
			</Stage16>
			{PX.map((cx, i) => (
				<Chip key={i} f={f} at={at[i] + 4} x={cx} y={top + H + 56} text={STEPS[i]} color={i === 3 ? GREEN : '#2c2c33'} size={40} />
			))}
			<Tag f={f} at={out + 4} x={1650} y={110} text="ПОГАС!" color={GREEN} size={74} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 54. a burn: cool running water, twenty minutes =====
// Гога's forearm and hand held flat under the tap (the back up), from the right; the burn on the back of the hand
const TapHand: React.FC<{x: number; y: number; burn: number; f: number}> = ({x, y, burn, f}) => (
	<g transform={`translate(${x},${y})`}>
		<Bone a={[190, 12]} b={[1200, 120]} w={36} />
		<Bone a={[196, -14]} b={[1200, 76]} w={24} />
		<ellipse cx={70} cy={0} rx={116} ry={50} fill={BONE} stroke={BONE_D} strokeWidth={5} />
		{[-28, -9, 10, 29].map((dy) => (
			<Bone key={dy} a={[-28, dy * 0.8]} b={[-160 + Math.abs(dy) * 1.4, dy * 1.12]} w={18} />
		))}
		<Bone a={[80, 36]} b={[-6, 62]} w={18} />
		{burn > 0 && (
			<g>
				<ellipse cx={40} cy={-12} rx={74} ry={32} fill="#ff5a3a" opacity={0.6 * burn} />
				<ellipse cx={40} cy={-14} rx={40} ry={16} fill="#ff2a1a" opacity={0.7 * burn} />
				{[0, 1, 2].map((k) => {
					const t = ((f + k * 9) % 27) / 27;
					return <path key={k} d={`M ${10 + k * 30},${-50 - t * 60} q 10,-14 0,-28`} stroke="#ff7a4a" strokeWidth={5} fill="none" strokeLinecap="round" opacity={burn * (1 - t)} />;
				})}
			</g>
		)}
	</g>
);
// the timer: a ring fills as the minutes run (p 0…1 of twenty minutes)
const Timer: React.FC<{x: number; y: number; p: number; k: number}> = ({x, y, p, k}) => {
	if (k <= 0.01) return null;
	const sec = Math.round(1200 * p);
	const C = 2 * Math.PI * 118;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-28} y={-196} width={56} height={40} rx={10} fill={INK} />
			<circle r={152} fill="#fff" stroke={INK} strokeWidth={8} />
			<circle r={118} fill="none" stroke="#dfe6ee" strokeWidth={28} />
			<circle r={118} fill="none" stroke="#2a9ad8" strokeWidth={28} strokeDasharray={`${C * p} ${C}`} transform="rotate(-90)" strokeLinecap="round" />
			<text y={24} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={66} fill={INK}>
				{`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}
			</text>
		</g>
	);
};
export const S54: React.FC = () => {
	const n = 54;
	const f = useCurrentFrame();
	const ouch = w(n, 'обжёгся') - 2;
	const hold = w(n, 'держи') - 6;
	const cool = w(n, 'прохладной') - 4;
	const twenty = w(n, 'двадцать') - 4;
	const no = w(n, 'никакого') - 2;
	const ice = w(n, 'льда') - 4;
	const oil = w(n, 'масла') - 4;
	const cream = w(n, 'сметаны') - 4;
	if (f < no) {
		const under = ease(f, hold, hold + 14);
		const hx = 1040 - under * 300;
		const hy = 600 - under * 20;
		const shake = f >= ouch && f < hold ? Math.sin(f * 2.2) * 8 : 0;
		const water = f >= hold - 6;
		const burn = 1 - 0.65 * fade(f, hold + 14, no);
		const tp = interpolate(f, [twenty, Math.max(twenty + 20, Math.min(twenty + 60, no - 8))], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
		const SX = 790;
		return (
			<AbsoluteFill>
				<Stage16 bg="#dfe8ee">
					{/* the kitchen tiles, the worktop, the sink */}
					{Array.from({length: 9}).map((_, i) => (
						<line key={`h${i}`} x1={0} y1={i * 110} x2={1920} y2={i * 110} stroke="#c9d6df" strokeWidth={4} />
					))}
					{Array.from({length: 17}).map((_, i) => (
						<line key={`v${i}`} x1={i * 120} y1={0} x2={i * 120} y2={760} stroke="#c9d6df" strokeWidth={4} />
					))}
					<rect x={0} y={760} width={1920} height={320} fill="#c9b49a" />
					<rect x={0} y={760} width={1920} height={18} fill="#b39c80" />
					<path d="M 380,780 L 1260,780 L 1220,900 L 420,900 Z" fill="#8a96a2" stroke="#5a6670" strokeWidth={6} />
					<ellipse cx={SX} cy={880} rx={40} ry={10} fill="#4a5660" />
					{/* the tap */}
					<path d={`M 520,80 L 520,140 C 520,220 ${SX},200 ${SX},280`} stroke="#c9ced6" strokeWidth={46} fill="none" strokeLinecap="round" />
					<path d={`M 520,80 L 520,140 C 520,220 ${SX},200 ${SX},280`} stroke="#eef2f6" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
					<rect x={470} y={40} width={100} height={60} rx={12} fill="#aab3bd" stroke="#6a737d" strokeWidth={4} />
					<rect x={SX - 30} y={268} width={60} height={30} rx={8} fill="#aab3bd" stroke="#6a737d" strokeWidth={4} />
					{/* the stream: over the hand, on into the sink */}
					{water && (
						<g>
							<rect x={SX - 18} y={296} width={36} height={590} fill="#8fd0ff" opacity={0.8} />
							{Array.from({length: 7}).map((_, i) => (
								<rect key={i} x={SX - 8} y={296 + ((f * 18 + i * 90) % 590)} width={8} height={40} rx={4} fill="#fff" opacity={0.8} />
							))}
						</g>
					)}
					<TapHand x={hx} y={hy + shake} burn={burn} f={f} />
					{water && (
						<g>
							{/* the water runs over the hand and drips off its edges */}
							<ellipse cx={SX} cy={hy - 46} rx={70} ry={14} fill="#bfe6ff" opacity={0.85} />
							{Array.from({length: 8}).map((_, i) => {
								const t = ((f + i * 7) % 24) / 24;
								const side = i % 2 ? 1 : -1;
								return <circle key={i} cx={SX + side * (40 + t * 90)} cy={hy - 50 + t * t * 160} r={7 - t * 3} fill="#8fd0ff" opacity={1 - t} />;
							})}
							{Array.from({length: 5}).map((_, i) => {
								const t = ((f + i * 11) % 30) / 30;
								return <ellipse key={`d${i}`} cx={hx - 120 + i * 60} cy={hy + 50 + t * 120} rx={6} ry={9} fill="#8fd0ff" opacity={1 - t} />;
							})}
						</g>
					)}
					<Timer x={1540} y={330} p={tp} k={f >= twenty ? pop(f, twenty, 12) : 0} />
				</Stage16>
				<Tag f={f} at={ouch + 2} x={1250} y={420} text="АЙ!" color={RED} size={80} to={hold + 6} />
				<Chip f={f} at={cool + 2} x={960} y={90} text="ПРОХЛАДНАЯ ПРОТОЧНАЯ ВОДА" color="#2a7ac8" size={46} />
				<Tag f={f} at={twenty + 10} x={1540} y={556} text="20 МИНУТ" color={YEL} size={72} />
				<Vig k={0.2} />
			</AbsoluteFill>
		);
	}
	// no ice, no oil, no sour cream
	const ks = [0, 4, 8].map((d) => (f >= no + d ? pop(f, no + d, 12) : 0));
	return (
		<AbsoluteFill>
			<Stage16 bg="#e6e2d6">
				<Card x={480} y={470} k={ks[0] * 1.3} label="ЛЁД">
					{[
						[-46, 10],
						[40, -26],
					].map(([cx, cy], i) => (
						<g key={i} transform={`translate(${cx},${cy})`}>
							<path d="M -44,-20 L 0,-44 L 44,-20 L 0,4 Z" fill="#e8f7ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<path d="M -44,-20 L 0,4 L 0,56 L -44,32 Z" fill="#bfe6ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<path d="M 44,-20 L 0,4 L 0,56 L 44,32 Z" fill="#9fd4f6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<path d="M -30,-10 L -10,-20" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
						</g>
					))}
				</Card>
				<Card x={960} y={470} k={ks[1] * 1.3} label="МАСЛО">
					<path d="M -18,-96 L 18,-96 L 18,-60 C 52,-44 56,-20 56,10 L 56,86 C 56,96 48,100 40,100 L -40,100 C -48,100 -56,96 -56,86 L -56,10 C -56,-20 -52,-44 -18,-60 Z" fill="#f2c230" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
					<rect x={-22} y={-116} width={44} height={24} rx={5} fill="#c8362a" stroke={INK} strokeWidth={4} />
					<rect x={-40} y={10} width={80} height={60} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
					<path d="M 0,20 C 12,36 16,44 16,50 A 16,16 0 0 1 -16,50 C -16,44 -12,36 0,20 Z" fill="#f2c230" stroke={INK} strokeWidth={3} />
				</Card>
				<Card x={1440} y={470} k={ks[2] * 1.3} label="СМЕТАНА">
					<path d="M -70,-50 L 70,-50 L 56,90 C 56,98 50,100 42,100 L -42,100 C -50,100 -56,98 -56,90 Z" fill="#f8f8f4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<rect x={-80} y={-74} width={160} height={30} rx={8} fill="#4a7ad0" stroke={INK} strokeWidth={5} />
					<rect x={-56} y={-6} width={112} height={52} rx={8} fill="#4a7ad0" />
					<text x={0} y={30} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={22} fill="#fff">
						СМЕТАНА
					</text>
				</Card>
				<Cross f={f} at={ice} x={480} y={470} r={130} />
				<Cross f={f} at={oil} x={960} y={470} r={130} />
				<Cross f={f} at={cream} x={1440} y={470} r={130} />
			</Stage16>
			<Chip f={f} at={no + 4} x={960} y={110} text="НИКАКОГО…" color={RED} size={50} />
			<Vig k={0.2} />
		</AbsoluteFill>
	);
};

// ============================================================ 58. the minutes; the smoke steals them; the detector's beep =====
// the minutes you have: four green blocks the smoke greys out one by one (eaten 0…4), top left
const Minutes: React.FC<{f: number; at: number; eaten: number; to: number}> = ({f, at, eaten, to}) => {
	if (f < at || f > to + 10) return null;
	const o = pop(f, at, 12) * interpolate(f, [to, to + 10], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 24, top: 24, transform: `scale(${o})`, transformOrigin: '0 0', background: 'rgba(10,12,20,0.86)', border: '3px solid rgba(255,255,255,0.14)', borderRadius: 18, padding: '14px 22px 18px', fontFamily: HEAVY, fontWeight: 900, color: '#fff'}}>
			<div style={{fontSize: 26, letterSpacing: 2, opacity: 0.85, marginBottom: 10}}>У ТЕБЯ ЕСТЬ МИНУТЫ</div>
			<div style={{display: 'flex', gap: 12}}>
				{[0, 1, 2, 3].map((i) => {
					const g = Math.max(0, Math.min(1, eaten - (3 - i)));
					return <div key={i} style={{width: 78, height: 54, borderRadius: 12, background: mix('#3adc6a', '#4a4a54', g), boxShadow: g < 1 ? '0 0 14px rgba(58,220,106,0.5)' : 'none'}} />;
				})}
			</div>
		</div>
	);
};
export const S58: React.FC = () => {
	const n = 58;
	const f = useCurrentFrame();
	const kill = w(n, 'убивает') - 6;
	const first = w(n, 'сначала') - 6;
	const smoke = w(n, 'дым') - 6;
	const quiet = w(n, 'тихо') - 6;
	const sleep = w(n, 'спишь') - 6;
	const alt = w(n, 'пусть') - 4;
	const beep = w(n, 'писк') - 4;
	const heat = w(n, 'жар') - 4;
	if (f < alt) {
		// the night as it was: the fire grows; the smoke comes over Гога asleep, quietly, no detector
		const t = ft(f, [
			[0, 4],
			[smoke, 50],
			[alt, 170],
		]);
		const cam = camPath(
			f,
			[
				[0, {s: 1, cx: 960, cy: FLOOR - 260}],
				[smoke, {s: 1.5, cx: 1500, cy: FLOOR - 260 / 1.5}],
			],
			44,
		);
		const p = (x: number, y: number) => scr(cam, x, y);
		const eaten = interpolate(f, [smoke + 6, alt - 4], [0, 4], clamp);
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<Layer cam={cam}>
						<Night f={f} id="f58" t={t} goga={{}} over={<Zzz x={PILLOW.x - 30} y={PILLOW.y - 110} f={f} s={1.2} />} />
					</Layer>
				</Stage16>
				<Minutes f={f} at={first} eaten={eaten} to={alt} />
				<FireHud f={f} t={t} show={[[0, alt]]} />
				<Chip f={f} at={kill} x={960} y={150} text="ОГОНЬ УБИВАЕТ НЕ СРАЗУ" color="#2c2c33" size={46} to={smoke - 4} />
				<Chip f={f} at={quiet} x={p(1300, 0)[0]} y={200} text="ДЫМ — ТИХО…" color="#4a4a54" size={46} />
				<Chip f={f} at={sleep} x={p(PILLOW.x - 120, 0)[0]} y={p(0, PILLOW.y + 150)[1]} text="ПОКА ТЫ СПИШЬ" color="#2c2c33" size={44} />
				<Vig k={0.35} />
			</AbsoluteFill>
		);
	}
	// the night as it should be: the detector screams early, Гога wakes, the smoke still up at the ceiling
	const t = ft(f, [
		[alt, 34],
		[len(n), 46],
	]);
	const cam = camPath(
		f,
		[
			[alt, {s: 1.12, cx: 1250, cy: 575}],
			[beep, {s: 1.18, cx: 1270, cy: 572}],
		],
		40,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const awake = f >= beep + 8;
	const white = interpolate(f, [alt, alt + 3, alt + 16], [0.9, 0.9, 0], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Flat
						f={f}
						id="f58b"
						night={1}
						t={t}
						det={f >= beep ? 'scream' : 'on'}
						bedDoor={0}
						goga={awake ? {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.7, -0.4]} : {}}
						over={
							<g>
								{!awake && <Zzz x={PILLOW.x - 30} y={PILLOW.y - 110} f={f} s={1.2} />}
								{awake && (
									<text x={PILLOW.x - 10} y={PILLOW.y - 120} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={90 * pop(f, beep + 8, 8)} fill={YEL} stroke={INK} strokeWidth={8} paintOrder="stroke">
										!
									</text>
								)}
							</g>
						}
					/>
				</Layer>
			</Stage16>
			{white > 0 && <AbsoluteFill style={{background: '#fff', opacity: white}} />}
			{f >= beep &&
				[0, 1, 2].map((k) => (
					<Tag key={k} f={f} at={beep + 2 + k * 6} x={p(DET.x, 0)[0] - 150 + k * 150} y={p(0, DET.y)[1] + 150 + (k % 2) * 40} text="ПИ!" color="#fff" size={54} rot={-8 + k * 8} />
				))}
			<Chip f={f} at={beep + 6} x={1290} y={90} text="ПУСТЬ РАЗБУДИТ ПИСК ДАТЧИКА" color={GREEN} size={46} />
			<Chip f={f} at={heat + 2} x={1290} y={170} text="…А НЕ ЖАР" color={RED} size={46} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};
