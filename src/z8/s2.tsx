// «Каково это — умереть в пожаре» — shots 13–23: the night, minute by minute. 13 the flat asleep; 14 the spark, a
// palm-sized flame on the curtain that nobody sees; 15 it climbs the curtain, the hot smoke spreads under the ceiling
// like a black blanket, below it is still clear; 16 the smoke thickens, sinks and flows down the corridor into the open
// bedroom; 17 carbon monoxide — no colour, no smell, it holds on to the blood 200 times harder than oxygen; 18 the foam
// and the synthetics give off hydrogen cyanide, the cells cannot breathe; 19 a headache in sleep, the sleep only deeper,
// less and less oxygen for the brain; 20 600° under the ceiling — the flashover; 21 the smoke down to the bed, out cold;
// 22 the heart stops; 23 it was not the fire.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {BED, CEIL, CURT_L, Flat, type FlatProps, FLOOR, LINTEL, LR, PILLOW, smokeBR, smokeLR, SOFA, TREE, WARD, WB} from './flat';
import {camPath, Chip, fade, fadeOut, HEAVY, INK, Layer, mix, Plaque, punch, RED, Ring, Spark, Stage16, Tag, Vig, Wisps, YEL} from './kit';
import {StripMacro} from './macro';
import {scr, Zzz} from './s1';
import {SHOTS} from './timeline';
import {w, wk} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
// the fire clock inside a shot: [local frame, seconds since the spark] — the same keys as the HUD (Main.FIRE)
export const ft = (f: number, keys: [number, number][]) => {
	if (f <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [a, ta] = keys[i];
		const [b, tb] = keys[i + 1];
		if (f <= b) return b <= a ? tb : ta + ((f - a) / (b - a)) * (tb - ta);
	}
	return keys[keys.length - 1][1];
};
// the flat at night after the battery came out (the detector and its battery on the hallway floor)
export const Night: React.FC<Omit<FlatProps, 'night'>> = (p) => <Flat night={1} det="gone" detFloor battery {...p} />;
// a dashed arrow along a polyline (world or screen units), the dashes running towards its head
export const Flow: React.FC<{pts: [number, number][]; f: number; o?: number; color?: string; w?: number}> = ({pts, f, o = 1, color = '#fff', w = 10}) => {
	if (o <= 0) return null;
	const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x},${y}`).join(' ');
	const [x1, y1] = pts[pts.length - 1];
	const [x0, y0] = pts[pts.length - 2];
	const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
	const head = `translate(${x1},${y1}) rotate(${ang})`;
	return (
		<g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d={d} stroke={INK} strokeWidth={w + 8} strokeDasharray="30 22" strokeDashoffset={-f * 3} />
			<path d={d} stroke={color} strokeWidth={w} strokeDasharray="30 22" strokeDashoffset={-f * 3} />
			<path d="M -24,-20 L 6,0 L -24,20" transform={head} stroke={INK} strokeWidth={w + 8} />
			<path d="M -24,-20 L 6,0 L -24,20" transform={head} stroke={color} strokeWidth={w} />
		</g>
	);
};
// carbon monoxide: «CO» — invisible, so a dashed ghost; solid in the blood
export const CO: React.FC<{x: number; y: number; r?: number; o?: number; solid?: boolean}> = ({x, y, r = 16, o = 1, solid = false}) => (
	<g opacity={o} transform={`translate(${x},${y})`}>
		<circle r={r} fill={solid ? '#55555f' : 'rgba(255,255,255,0.08)'} stroke={solid ? '#1a1a20' : '#dfe6f0'} strokeWidth={r * 0.16} strokeDasharray={solid ? undefined : `${r * 0.5} ${r * 0.35}`} />
		<text y={r * 0.36} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={r * 0.95} fill={solid ? '#fff' : '#dfe6f0'}>
			CO
		</text>
	</g>
);
// hydrogen cyanide: «HCN», a toxic green ball
export const HCN: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 20, o = 1}) => (
	<g opacity={o} transform={`translate(${x},${y})`}>
		<circle r={r} fill="#86d64e" stroke="#244a14" strokeWidth={r * 0.16} />
		<text y={r * 0.3} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={r * 0.7} fill="#14280e">
			HCN
		</text>
	</g>
);
// a dark rounded panel (screen units) with a title, for the sleep / breath / oxygen read-outs
export const Panel: React.FC<{f: number; at: number; x: number; y: number; w: number; title: string; color?: string; children: React.ReactNode}> = ({f, at, x, y, w: W, title, color = '#cfe4ff', children}) =>
	f < at ? null : (
		<div style={{position: 'absolute', left: x, top: y, width: W, background: 'rgba(10,12,20,0.86)', border: '3px solid rgba(255,255,255,0.14)', borderRadius: 18, padding: '10px 18px 12px', transform: `scale(${pop(f, at, 11)})`, transformOrigin: 'left top'}}>
			<div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 24, color, letterSpacing: 2}}>{title}</div>
			{children}
		</div>
	);
// a hand outline (the palm to us, the fingers up, the wrist at 0,0; ~280 tall) — for «размером с ладонь»
const HAND =
	'M -66,0 L -72,-118 C -100,-130 -138,-170 -136,-200 C -134,-226 -104,-226 -96,-204 C -88,-182 -74,-160 -67,-150 L -67,-240 C -67,-262 -37,-262 -37,-240 L -37,-168 Q -34,-162 -31,-168 L -31,-260 C -31,-282 -1,-282 -1,-260 L -1,-168 Q 2,-162 5,-168 L 5,-248 C 5,-270 35,-270 35,-248 L 35,-168 Q 38,-162 41,-168 L 41,-212 C 41,-232 67,-232 67,-212 L 70,-110 L 66,0 Z';

// ============================================================ 13. the night: the flat asleep =====
export const S13: React.FC = () => {
	const n = 13;
	const f = useCurrentFrame();
	const look = w(n, 'посмотрим') - 6;
	const min = w(n, 'минута') - 6;
	const cam = camPath(
		f,
		[
			[0, {s: 1.02, cx: 960, cy: 540}],
			[look, {s: 1.3, cx: 820, cy: 580}],
			[min, {s: 2.0, cx: 620, cy: 690}],
		],
		40,
	);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night f={f} id="f13" goga={{eyes: 'closed'}} stripHeat={interpolate(f, [0, len(n)], [0.2, 0.8], clamp)} />
				</Layer>
				<Zzz x={scr(cam, PILLOW.x, PILLOW.y - 90)[0]} y={scr(cam, PILLOW.x, PILLOW.y - 90)[1]} f={f} s={cam.s} />
			</Stage16>
			<Tag f={f} at={0} x={960} y={160} text="НОЧЬ" size={76} to={look} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 14. zero minutes: the spark, a palm-sized flame =====
export const S14: React.FC = () => {
	const n = 14;
	const f = useCurrentFrame();
	const zero = w(n, 0);
	const click = w(n, 'щёлкает') - 2;
	const spark = w(n, 'искра') - 2;
	const flame0 = w(n, 'огонёк') - 6;
	const palm = w(n, 'ладонь') - 4;
	const put = w(n, 'потушить') - 6;
	const sec = w(n, 'секунд') - 4;
	const nobody = w(n, 'никто') - 6;
	const t = ft(f, [
		[zero, 0],
		[len(n), 22],
	]);
	if (f < nobody) {
		// the close-up under the curtain: the heater's black plug sparks, the hem catches
		const cam = camPath(
			f,
			[
				[0, {s: 1.25, cx: 760, cy: 640}],
				[click, {s: 1.6, cx: 680, cy: 690}],
				[palm, {s: 1.3, cx: 720, cy: 610}],
			],
			26,
		);
		const fl = f < flame0 ? 0 : interpolate(f, [flame0, flame0 + 20, nobody], [0.12, 0.35, 0.6], clamp);
		const p = (x: number, y: number) => scr(cam, x, y);
		return (
			<AbsoluteFill>
				<Stage16 bg="#0a1030">
					<Layer cam={cam}>
						<StripMacro f={f} id="m14" heat={1} melt={0.5} night={1} flame={fl} />
						<Spark x={636} y={760} p={interpolate(f, [click, click + 16], [0, 1], clamp)} s={2.2} seed={3} />
						<Spark x={616} y={750} p={interpolate(f, [spark, spark + 18], [0, 1], clamp)} s={2.8} seed={7} />
						{f >= palm && (
							<g transform={`translate(810,790) scale(${1.05 * pop(f, palm, 12)})`}>
								<path d={HAND} fill="rgba(255,255,255,0.10)" stroke="#fff" strokeWidth={7} strokeDasharray="16 10" strokeLinejoin="round" />
							</g>
						)}
					</Layer>
				</Stage16>
				<Tag f={f} at={spark} x={p(640, 600)[0]} y={p(640, 600)[1]} text="ЩЁЛК!" color={YEL} size={70} to={flame0 + 6} />
				<Chip f={f} at={palm + 8} x={p(810, 470)[0]} y={p(810, 470)[1]} text="РАЗМЕРОМ С ЛАДОНЬ" color="#e08a2a" size={44} to={nobody} />
				<Chip f={f} at={put + 4} x={760} y={210} text="✓ ЕЩЁ МОЖНО ПОТУШИТЬ" color="#3aa86a" size={50} to={nobody} />
				<Tag f={f} at={sec + 2} x={760} y={300} text="ЗА ПАРУ СЕКУНД" size={50} to={nobody} />
			</AbsoluteFill>
		);
	}
	// …but nobody sees it: the whole flat dark, a little light on the curtain, Гога asleep
	const cam = camPath(
		f,
		[
			[0, {s: 1.05, cx: 960, cy: 540}],
			[nobody + 16, {s: 1.2, cx: 1100, cy: 560}],
		],
		70,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night f={f} id="f14" t={t} goga={{eyes: 'closed'}} over={<Ring f={f} at={nobody + 4} x={(CURT_L.x0 + CURT_L.x1) / 2} y={FLOOR - 120} r={130} />} />
				</Layer>
				<Zzz x={p(PILLOW.x, PILLOW.y - 90)[0]} y={p(PILLOW.x, PILLOW.y - 90)[1]} f={f} s={cam.s} />
			</Stage16>
			<Chip f={f} at={nobody + 10} x={p(1560, 450)[0]} y={p(1560, 450)[1]} text="НИКТО НЕ ВИДИТ" color={RED} size={50} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 15. thirty seconds: up the curtain; the black blanket =====
export const S15: React.FC = () => {
	const n = 15;
	const f = useCurrentFrame();
	const up = w(n, 'вверх') - 6;
	const hot = w(n, 'горячий') - 6;
	const rise = w(n, 'поднимается') - 6;
	const spread = w(n, 'растекается') - 6;
	const blanket = w(n, 'одеялом') - 6;
	const below = w(n, 'внизу') - 6;
	const t = ft(f, [
		[0, 22],
		[w(n, 0), 30],
		[len(n), 52],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 1.9, cx: 560, cy: 620}],
			[rise, {s: 1.6, cx: 560, cy: 450}],
			[spread, {s: 1.3, cx: 540, cy: 480}],
			[below, {s: 1.25, cx: 540, cy: 560}],
		],
		24,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const depth = smokeLR(t);
	const ux = CURT_L.x1 + 46;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f15"
						t={t}
						goga={{eyes: 'closed'}}
						over={
							<g>
								<Flow
									pts={[
										[ux, FLOOR - 120],
										[ux, 420],
									]}
									f={f}
									color={YEL}
									o={f >= up ? fade(f, up, up + 8) * fadeOut(f, rise + 10, rise + 20) : 0}
								/>
								<Flow
									pts={[
										[(CURT_L.x0 + CURT_L.x1) / 2 + 50, 560],
										[(CURT_L.x0 + CURT_L.x1) / 2 + 50, CEIL + 50],
									]}
									f={f}
									o={f >= rise ? fade(f, rise, rise + 8) * fadeOut(f, spread + 10, spread + 20) : 0}
								/>
								{[-1, 1].map((dir) => (
									<Flow
										key={dir}
										pts={[
											[520 + dir * 60, CEIL + Math.max(30, depth * 0.55)],
											[520 + dir * 330, CEIL + Math.max(30, depth * 0.55)],
										]}
										f={f}
										o={f >= spread ? fade(f, spread, spread + 8) * fadeOut(f, below, below + 10) : 0}
									/>
								))}
								{f >= below && <rect x={LR.x0} y={FLOOR - 230} width={LR.x1 - LR.x0} height={230} fill="#7fd0ff" opacity={0.2 * fade(f, below, below + 12)} />}
							</g>
						}
					/>
				</Layer>
			</Stage16>
			<Chip f={f} at={up + 4} x={p(ux + 170, 560)[0]} y={p(ux + 170, 560)[1]} text="ВВЕРХ ПО ШТОРЕ" color="#e08a2a" size={46} to={rise} />
			<Tag f={f} at={hot + 4} x={p(760, CEIL + 120)[0]} y={p(760, CEIL + 120)[1]} text="ГОРЯЧИЙ ДЫМ" size={58} to={spread + 4} />
			<Chip f={f} at={blanket + 4} x={p(520, CEIL + depth + 60)[0]} y={p(520, CEIL + depth + 60)[1]} text="ЧЁРНОЕ ОДЕЯЛО" color="#2c2c33" size={48} to={below} />
			<Chip f={f} at={below + 8} x={p(520, FLOOR - 120)[0]} y={p(520, FLOOR - 120)[1]} text="✓ ВНИЗУ ПОКА ЧИСТО" color="#3aa86a" size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 16. one minute: down the corridor, into the open bedroom =====
export const S16: React.FC = () => {
	const n = 16;
	const f = useCurrentFrame();
	const thick = w(n, 'густеет') - 6;
	const lower = w(n, 'опускается') - 6;
	const corr = w(n, 'коридору') - 8;
	const door = w(n, 'открытую') - 6;
	const goga = w(n, 'гога') - 6;
	const t = ft(f, [
		[0, 52],
		[w(n, 0), 60],
		[len(n), 100],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 1.35, cx: 600, cy: 520}],
			[corr, {s: 1.4, cx: 1080, cy: 500}],
			[door, {s: 1.5, cx: 1290, cy: 520}],
			[goga, {s: 2.3, cx: 1610, cy: 580}],
		],
		26,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const depth = smokeLR(t);
	const doorPulse = f >= door ? (0.5 + 0.5 * Math.sin((f - door) / 4)) * fadeOut(f, goga, goga + 10) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f16"
						t={t}
						goga={{eyes: 'closed'}}
						over={
							<g>
								{[240, 760].map((x) => (
									<Flow
										key={x}
										pts={[
											[x, CEIL + depth * 0.5],
											[x, CEIL + depth + 60],
										]}
										f={f}
										o={f >= lower ? fade(f, lower, lower + 8) * fadeOut(f, corr, corr + 10) : 0}
									/>
								))}
								<Flow
									pts={[
										[790, CEIL + 70],
										[1000, CEIL + 96],
										[1150, LINTEL - 30],
										[1250, LINTEL + 40],
										[1440, LINTEL + 60],
									]}
									f={f}
									o={f >= corr ? fade(f, corr, corr + 10) * fadeOut(f, goga, goga + 10) : 0}
								/>
								{doorPulse > 0 && <path d={`M ${WB.x1},384 L ${WB.x1 + 150},410 L ${WB.x1 + 150},${FLOOR - 16} L ${WB.x1},${FLOOR}`} fill="none" stroke={YEL} strokeWidth={9} opacity={doorPulse} strokeLinejoin="round" />}
							</g>
						}
					/>
				</Layer>
				{f >= goga && <Zzz x={p(PILLOW.x, PILLOW.y - 90)[0]} y={p(PILLOW.x, PILLOW.y - 90)[1]} f={f} s={cam.s * 0.8} />}
			</Stage16>
			<Chip f={f} at={thick + 4} x={p(420, CEIL + depth + 70)[0]} y={p(420, CEIL + depth + 70)[1]} text="ДЫМ ГУСТЕЕТ" color="#2c2c33" size={46} to={corr} />
			<Chip f={f} at={corr + 8} x={p(1083, 620)[0]} y={p(1083, 620)[1]} text="ПО КОРИДОРУ" color="#2c2c33" size={46} to={goga} />
			<Chip f={f} at={door + 6} x={p(WB.x1 + 80, 330)[0]} y={p(WB.x1 + 80, 330)[1] - 10} text="В ОТКРЫТУЮ ДВЕРЬ" color={RED} size={46} to={goga} />
			<Vig k={0.3} />
		</AbsoluteFill>
	);
};

// ============================================================ 17. two minutes: carbon monoxide =====
// the blood: red cells drifting along a vessel, each with four seats for oxygen (pale blue «O₂»); co 0…1 — how far
// carbon monoxide has taken the seats (a CO, once it sits, is bolted on: the thick black bond)
const BloodMacro: React.FC<{f: number; co: number}> = ({f, co}) => {
	const seats: [number, number][] = [
		[-64, -48],
		[-22, -66],
		[22, -66],
		[64, -48],
	];
	return (
		<g>
			<defs>
				<linearGradient id="vessel17" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#3a060c" />
					<stop offset="0.16" stopColor="#6e121a" />
					<stop offset="0.5" stopColor="#8a1a24" />
					<stop offset="0.84" stopColor="#6e121a" />
					<stop offset="1" stopColor="#3a060c" />
				</linearGradient>
			</defs>
			<rect width={1920} height={1080} fill="url(#vessel17)" />
			{[150, 930].map((y, k) => (
				<path key={y} d={`M -40,${y} ${Array.from({length: 14}, (_, i) => `Q ${i * 150 + 35 - ((f * 1.2) % 150)},${y + (k ? 18 : -18)} ${(i + 1) * 150 - 40 - ((f * 1.2) % 150)},${y}`).join(' ')}`} stroke="#c04a54" strokeWidth={12} fill="none" opacity={0.7} />
			))}
			{Array.from({length: 8}).map((_, i) => {
				const x = ((i * 290 + f * 2.4) % 2320) - 200;
				const y = 540 + Math.sin(i * 1.9) * 210 + Math.sin(f / 30 + i) * 12;
				const rot = Math.sin(i * 2.3) * 16;
				return (
					<g key={i} transform={`translate(${x},${y}) rotate(${rot})`}>
						<ellipse rx={108} ry={66} fill="#e0303a" stroke="#9a121c" strokeWidth={5} />
						<ellipse rx={60} ry={30} fill="#c22630" opacity={0.8} />
						<path d="M -70,-30 Q -40,-50 0,-52" stroke="#ff7a7a" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
						{seats.map(([sx, sy], k) => {
							const thr = (((k * 3 + i * 5) % 8) / 8) * 0.86 + 0.06;
							const q = Math.max(0, Math.min(1, (co - thr) / 0.08));
							return (
								<g key={k}>
									{q < 1 && (
										<g opacity={1 - q} transform={`translate(${sx + q * sx * 0.8},${sy - q * 90})`}>
											<circle r={22} fill="#bfe8ff" stroke="#3a8ac8" strokeWidth={4} />
											<text y={8} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={20} fill="#1a5a8a">
												O₂
											</text>
										</g>
									)}
									{q > 0 && (
										<g>
											<line x1={sx * 0.7} y1={sy * 0.7} x2={sx} y2={sy} stroke="#111" strokeWidth={10 * q} strokeLinecap="round" />
											<CO x={sx} y={sy - (1 - q) * 120} r={22} solid o={q} />
										</g>
									)}
								</g>
							);
						})}
					</g>
				);
			})}
			{/* more CO coming in from the left */}
			{co > 0 &&
				Array.from({length: 10}).map((_, k) => {
					const ph = ((f * 0.9 + k * 41) % 160) / 160;
					return <CO key={k} x={-60 + ph * 900 + (k % 3) * 60} y={220 + ((k * 137) % 640)} r={20} solid o={Math.sin(Math.PI * ph) * Math.min(1, co * 4)} />;
				})}
		</g>
	);
};
export const S17: React.FC = () => {
	const n = 17;
	const f = useCurrentFrame();
	const breath = w(n, 'вдохом') - 8;
	const gas = w(n, 'угарный') - 6;
	const colour = w(n, 'цвета') - 6;
	const smell = w(n, 'запаха') - 6;
	const blood = w(n, 'крови') - 10;
	const x200 = w(n, 'двести') - 6;
	const stops = w(n, 'перестаёт') - 6;
	const t = ft(f, [
		[0, 100],
		[w(n, 0), 120],
		[len(n), 152],
	]);
	if (f < blood) {
		const cam = camPath(
			f,
			[
				[0, {s: 2.0, cx: 1560, cy: 540}],
				[breath, {s: 2.4, cx: 1620, cy: 590}],
			],
			30,
		);
		const p = (x: number, y: number) => scr(cam, x, y);
		const sb = CEIL + smokeBR(t);
		const mouth: [number, number] = [PILLOW.x - 6, PILLOW.y - 2];
		const k0 = fade(f, breath, breath + 16);
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<Layer cam={cam}>
						<Night
							f={f}
							id="f17"
							t={t}
							goga={{eyes: 'closed'}}
							over={
								k0 > 0 ? (
									<g>
										{Array.from({length: 10}).map((_, k) => {
											const ph = ((f + k * 23) % 96) / 96;
											const e = ph * ph;
											const sx = 1440 + ((k * 53) % 400);
											return <CO key={k} x={sx + (mouth[0] - sx) * e} y={sb - 10 + (mouth[1] - sb + 10) * e} r={17 * (1 - ph * 0.5)} o={k0 * Math.sin(Math.PI * ph)} />;
										})}
									</g>
								) : null
							}
						/>
					</Layer>
				</Stage16>
				<Chip f={f} at={gas + 4} x={p(1440, 470)[0]} y={p(1440, 470)[1]} text="УГАРНЫЙ ГАЗ — CO" color="#55555f" size={48} />
				<Chip f={f} at={colour + 4} x={p(1440, 540)[0]} y={p(1440, 540)[1] + 20} text="✕ НЕТ ЦВЕТА" color={RED} size={44} />
				<Chip f={f} at={smell + 4} x={p(1440, 600)[0]} y={p(1440, 600)[1] + 40} text="✕ НЕТ ЗАПАХА" color={RED} size={44} />
				<Vig k={0.3} />
			</AbsoluteFill>
		);
	}
	// inside the blood: CO takes the oxygen's seats on the red cells
	const co = interpolate(f, [blood + 10, stops + 50], [0, 1], clamp);
	const o2 = Math.round(interpolate(f, [stops - 6, len(n)], [97, 52], clamp));
	return (
		<AbsoluteFill>
			<Stage16 bg="#3a060c">
				<g transform="translate(960,540) scale(1.4) translate(-960,-540)">
					<BloodMacro f={f} co={co} />
				</g>
			</Stage16>
			<Tag f={f} at={blood + 4} x={960} y={150} text="КРОВЬ" size={64} to={x200 - 4} />
			<Chip f={f} at={x200 + 4} x={960} y={160} text="×200 КРЕПЧЕ КИСЛОРОДА" color={RED} size={56} to={stops - 4} />
			<Panel f={f} at={stops} x={660} y={36} w={600} title="КИСЛОРОД В КРОВИ" color="#bfe8ff">
				<div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 6}}>
					<div style={{flex: 1, height: 28, borderRadius: 14, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
						<div style={{width: `${o2}%`, height: '100%', background: mix('#ff3b2a', '#4ac0ff', (o2 - 50) / 47)}} />
					</div>
					<div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: '#fff', minWidth: 96, textAlign: 'right'}}>{o2}%</div>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

// ============================================================ 18. the foam and the synthetics: hydrogen cyanide =====
// a cell, big: the nucleus, and its «power plants» (the mitochondria) that breathe — they pulse and glow until the
// poison sticks to them, then go grey and still (hcn 0…1)
const CellMacro: React.FC<{f: number; hcn: number}> = ({f, hcn}) => {
	const M: [number, number, number][] = [
		[-190, -110, 20],
		[60, -190, -15],
		[220, -40, 40],
		[170, 160, -30],
		[-60, 190, 10],
		[-250, 90, -40],
	];
	return (
		<g>
			<rect width={1920} height={1080} fill="#2a1830" />
			{[
				[160, 160, 220],
				[1780, 200, 260],
				[180, 980, 260],
				[1760, 940, 240],
				[1500, -40, 160],
				[420, 1120, 200],
			].map(([x, y, r], i) => (
				<circle key={i} cx={x} cy={y} r={r} fill="#5a3448" stroke="#7a4a62" strokeWidth={10} />
			))}
			<g transform="translate(960,560)">
				<circle r={380} fill="#e8a8b6" stroke="#c97a8c" strokeWidth={18} />
				<circle r={350} fill="#f4c2cc" />
				<circle cx={-20} cy={0} r={96} fill="#9a5ab4" stroke="#6a3a84" strokeWidth={8} />
				<circle cx={-44} cy={-20} r={26} fill="#7a3a94" />
				{M.map(([x, y, a], i) => {
					const thr = (i / M.length) * 0.8 + 0.08;
					const dead = Math.max(0, Math.min(1, (hcn - thr) / 0.1));
					const beat = Math.sin(f / 7 + i * 1.3);
					const sc = 1 + (1 - dead) * 0.06 * beat;
					const edge = mix('#c8561a', '#5a5a62', dead);
					return (
						<g key={i} transform={`translate(${x},${y}) rotate(${a})`}>
							{dead < 1 && <ellipse rx={108} ry={62} fill="#ffd24a" opacity={0.4 * (1 - dead) * (0.6 + 0.4 * beat)} />}
							<g transform={`scale(${sc})`}>
								<ellipse rx={80} ry={40} fill={mix('#ff9a3a', '#8a8a92', dead)} stroke={edge} strokeWidth={6} />
								<path d="M -58,4 q 10,-26 20,0 t 20,0 t 20,0 t 20,0 t 20,0" stroke={edge} strokeWidth={6} fill="none" />
							</g>
							{dead > 0 && <HCN x={62} y={-34} r={24} o={dead} />}
						</g>
					);
				})}
			</g>
			{/* the poison seeping in from outside */}
			{hcn > 0 &&
				Array.from({length: 9}).map((_, k) => {
					const ph = ((f * 0.8 + k * 37) % 140) / 140;
					const a = (k / 9) * Math.PI * 2;
					const r = 620 - ph * 360;
					return <HCN key={k} x={960 + Math.cos(a) * r} y={560 + Math.sin(a) * r * 0.85} r={22} o={Math.sin(Math.PI * ph) * Math.min(1, hcn * 3)} />;
				})}
		</g>
	);
};
export const S18: React.FC = () => {
	const n = 18;
	const f = useCurrentFrame();
	const foam = w(n, 'поролон') - 4;
	const synth = w(n, 'синтетика') - 4;
	const give = w(n, 'выделяют') - 6;
	const hcn = w(n, 'синильную') - 4;
	const cells = w(n, 'клеткам') - 10;
	const breathe = w(n, 'дышать') - 4;
	const t = ft(f, [
		[0, 152],
		[len(n), 172],
	]);
	if (f < cells) {
		const cam = camPath(
			f,
			[
				[0, {s: 2.1, cx: 360, cy: 660}],
				[synth, {s: 1.9, cx: 440, cy: 680}],
			],
			24,
		);
		const p = (x: number, y: number) => scr(cam, x, y);
		const k0 = fade(f, give, give + 14);
		return (
			<AbsoluteFill>
				<Stage16 bg="#151a2c">
					<Layer cam={cam}>
						<Night
							f={f}
							id="f18"
							t={t}
							goga={{eyes: 'closed'}}
							over={
								k0 > 0 ? (
									<g>
										{Array.from({length: 12}).map((_, k) => {
											const ph = ((f + k * 17) % 90) / 90;
											const x0 = k % 2 ? 230 + ((k * 41) % 170) : 300 + ((k * 67) % 420);
											const y0 = k % 2 ? FLOOR - 120 : FLOOR - 20;
											return <HCN key={k} x={x0 + Math.sin(ph * 6 + k) * 20} y={y0 - ph * 300} r={20} o={k0 * Math.sin(Math.PI * ph)} />;
										})}
									</g>
								) : null
							}
						/>
					</Layer>
				</Stage16>
				<Chip f={f} at={foam + 4} x={p((SOFA.x0 + SOFA.x1) / 2, FLOOR - 230)[0]} y={p((SOFA.x0 + SOFA.x1) / 2, FLOOR - 230)[1]} text="ПОРОЛОН" color="#e0a020" size={46} to={cells} />
				<Chip f={f} at={synth + 4} x={p(560, FLOOR - 60)[0]} y={p(560, FLOOR - 60)[1]} text="СИНТЕТИКА" color="#7a5ad0" size={46} to={cells} />
				<Chip f={f} at={hcn + 4} x={960} y={200} text="СИНИЛЬНАЯ КИСЛОТА — HCN" color="#3a8a2a" size={52} />
				<Tag f={f} at={w(n, 'яд') - 2} x={960} y={300} text="ЯД" color={RED} size={80} />
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill>
			<Stage16 bg="#2a1830">
				<CellMacro f={f} hcn={interpolate(f, [cells + 8, len(n) - 10], [0, 1], clamp)} />
			</Stage16>
			<Tag f={f} at={cells + 4} x={960} y={110} text="КЛЕТКА" size={58} to={breathe} />
			<Chip f={f} at={breathe + 4} x={960} y={110} text="✕ КЛЕТКИ НЕ ДЫШАТ" color={RED} size={54} />
		</AbsoluteFill>
	);
};

// ============================================================ 19. three minutes: a headache; the sleep only deeper =====
// a brain seen from the side (screen units, centre x, y), its oxygen bar beside it (o2 0…1)
const Brain: React.FC<{x: number; y: number; s?: number; o2: number}> = ({x, y, s = 1, o2}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -130,24 C -150,-44 -106,-108 -42,-112 C 0,-140 64,-130 96,-98 C 140,-88 160,-34 140,8 C 150,52 108,86 64,76 C 32,104 -20,98 -42,76 C -96,86 -136,64 -130,24 Z" fill="#f4a6b8" stroke="#b85a78" strokeWidth={8} strokeLinejoin="round" />
		<path d="M 40,74 C 70,110 120,104 124,70" fill="#e890a6" stroke="#b85a78" strokeWidth={8} />
		{['M -96,-40 C -70,-70 -40,-40 -20,-66', 'M -10,-100 C 0,-70 30,-80 40,-50', 'M 60,-90 C 50,-60 90,-50 100,-20', 'M -100,20 C -70,0 -50,30 -20,10', 'M -10,-20 C 20,0 40,-30 70,-6', 'M 0,50 C 20,30 50,50 80,30', 'M -70,60 C -50,40 -30,60 -10,44'].map((d, i) => (
			<path key={i} d={d} stroke="#c06a84" strokeWidth={7} fill="none" strokeLinecap="round" />
		))}
		<g transform="translate(220,0)">
			<rect x={-30} y={-120} width={60} height={240} rx={18} fill="rgba(255,255,255,0.16)" stroke="#fff" strokeWidth={6} />
			<rect x={-20} y={110 - 220 * o2} width={40} height={220 * o2} rx={10} fill={mix('#ff3b2a', '#4ac0ff', (o2 - 0.25) / 0.5)} />
			<text y={170} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={48} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
				O₂
			</text>
		</g>
	</g>
);
export const S19: React.FC = () => {
	const n = 19;
	const f = useCurrentFrame();
	const ache = w(n, 'болеть') - 6;
	const deeper = w(n, 'глубже') - 6;
	const brain = w(n, 'мозгу') - 6;
	const t = ft(f, [
		[0, 172],
		[w(n, 0), 180],
		[len(n), 205],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 2.2, cx: 1600, cy: 560}],
			[ache, {s: 2.7, cx: 1660, cy: 600}],
			[brain, {s: 2.3, cx: 1500, cy: 570}],
		],
		28,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const amp = interpolate(f, [deeper, deeper + 30], [20, 30], clamp);
	const per = interpolate(f, [deeper, deeper + 30], [9, 15], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night f={f} id="f19" t={t} goga={{eyes: 'closed', brows: f >= ache ? 'worried' : 'neutral', hurt: fade(f, ache, ache + 10)}} />
				</Layer>
				{f >= brain && (
					<g opacity={fade(f, brain, brain + 8)}>
						<Brain x={430} y={540} s={pop(f, brain, 12)} o2={interpolate(f, [brain + 6, len(n)], [0.6, 0.22], clamp)} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={ache + 6} x={p(PILLOW.x - 6, 470)[0]} y={p(PILLOW.x - 6, 470)[1]} text="БОЛИТ ГОЛОВА" color={RED} size={46} to={brain} />
			<Panel f={f} at={deeper} x={40} y={130} w={430} title="СОН — ГЛУБЖЕ">
				<svg width={394} height={80} viewBox="0 0 394 80">
					<path d={`M 0,40 ${Array.from({length: 50}, (_, i) => `L ${i * 8},${40 + Math.sin(i / 2.6 - f / per) * amp}`).join(' ')}`} stroke="#7fd0ff" strokeWidth={4} fill="none" />
				</svg>
			</Panel>
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};

// ============================================================ 20. 3:40 — 600° under the ceiling: the flashover =====
export const S20: React.FC = () => {
	const n = 20;
	const f = useCurrentFrame();
	const six = w(n, 'шестьсот') - 4;
	const heat = w(n, 'жар') - 6;
	const items: [string, string, number, number][] = [
		['ёлка', 'ЁЛКА', TREE.x, FLOOR - 380],
		['диван', 'ДИВАН', (SOFA.x0 + SOFA.x1) / 2, FLOOR - 190],
		['ковёр', 'КОВЁР', 500, FLOOR - 40],
		['шкаф', 'ШКАФ', (WARD.x0 + WARD.x1) / 2, WARD.top + 40],
	];
	const flash = w(n, 'вспышка') - 2;
	const nobody = w(n, 'выживает') - 8;
	const t = ft(f, [
		[0, 205],
		[w(n, 'шестьсот'), 214],
		[w(n, 'вспышка'), 220],
		[len(n), 240],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 1.7, cx: 520, cy: 430}],
			[heat, {s: 1.45, cx: 500, cy: 540}],
			[nobody, {s: 1.2, cx: 560, cy: 540}],
		],
		26,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const depth = smokeLR(t);
	const shake = f >= flash && f < flash + 16 ? (1 - (f - flash) / 16) * 14 : 0;
	const sx = Math.sin(f * 2.9) * shake;
	const sy = Math.cos(f * 3.7) * shake;
	const white = interpolate(f, [flash, flash + 3, flash + 18], [0, 0.85, 0], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<g transform={`translate(${sx},${sy}) translate(960,540) scale(${punch(f, flash, 1.5)}) translate(-960,-540)`}>
					<Layer cam={cam}>
						<Night
							f={f}
							id="f20"
							t={t}
							goga={{eyes: 'closed', brows: 'worried'}}
							over={
								<g>
									{/* the heat radiating down from the hot layer */}
									{f >= heat &&
										f < flash &&
										[130, 260, 390, 520, 650, 780, 900].map((x, i) => (
											<Flow
												key={x}
												pts={[
													[x, CEIL + depth + 6],
													[x + 10, CEIL + depth + 90 + (i % 2) * 20],
												]}
												f={f + i * 7}
												color="#ff7a2a"
												w={8}
												o={fade(f, heat + i * 2, heat + i * 2 + 8)}
											/>
										))}
									{/* each named thing starts to smoke before it bursts into flame */}
									{items.map(([word, , x, y], i) => {
										const at = w(n, word) - 4;
										return f >= at && f < flash ? <Wisps key={i} x={x} y={y + 60} f={f + i * 9} n={6} dx={30} dy={-160} s={1.2} o={fade(f, at, at + 8)} /> : null;
									})}
								</g>
							}
						/>
					</Layer>
				</g>
			</Stage16>
			{f >= six && f < flash && <Tag f={f} at={six} x={p(560, CEIL + depth * 0.45)[0]} y={p(560, CEIL + depth * 0.45)[1]} text="600°" color={mix(YEL, RED, fade(f, six, flash))} size={130} />}
			{items.map(([word, label, x, y], i) => (
				<Chip key={i} f={f} at={w(n, word) - 2} x={p(x, y)[0]} y={p(x, y)[1]} text={label} color={RED} size={40} to={flash + 4} />
			))}
			{white > 0 && <AbsoluteFill style={{background: '#fff2c8', opacity: white}} />}
			<Tag f={f} at={flash + 4} x={960} y={250} text="ВСПЫШКА" color={YEL} size={120} to={nobody - 4} />
			<Plaque f={f} at={nobody + 2} x={960} y={700} text="ПОСЛЕ НЕЁ В КОМНАТЕ НЕ ВЫЖИВАЕТ НИКТО" color={RED} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 21. five minutes: the smoke down to the bed; out cold =====
export const S21: React.FC = () => {
	const n = 21;
	const f = useCurrentFrame();
	const down = w(n, 'опускается') - 6;
	const bed = w(n, 'кровати') - 6;
	const out = w(n, 'сознания') - 8;
	const breath = w(n, 'дыхание') - 6;
	const t = ft(f, [
		[0, 240],
		[w(n, 0), 300],
		[len(n), 330],
	]);
	const cam = camPath(
		f,
		[
			[0, {s: 1.6, cx: 1500, cy: 530}],
			[bed, {s: 2.3, cx: 1620, cy: 590}],
		],
		30,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	// once the smoke has covered him: a lens through it onto his face
	const lensAt = bed + 10;
	const [lx, ly] = p(PILLOW.x - 6, PILLOW.y - 40);
	const R = 100 * cam.s * pop(f, lensAt, 12);
	const sleep = {eyes: 'closed', mouth: 'open', brows: 'neutral', pale: fade(f, out - 10, out + 10), breath: 0.35};
	// a slow, uneven breath: rare shallow bumps
	const trace = Array.from({length: 60}, (_, i) => {
		const x = i * 7;
		const u = (i + f * 0.5) / 22;
		const b = Math.max(0, Math.sin(u * Math.PI * 2)) ** 6 * (0.6 + 0.4 * Math.sin(Math.floor(u) * 2.3));
		return `L ${x},${46 - b * 34 + Math.sin(i * 5.1 + f) * 1.5}`;
	}).join(' ');
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f21"
						t={t}
						goga={sleep}
						over={
							<Flow
								pts={[
									[1290, CEIL + 120],
									[1290, BED.top - 30],
								]}
								f={f}
								o={f >= down ? fade(f, down, down + 8) * fadeOut(f, out, out + 10) : 0}
							/>
						}
					/>
				</Layer>
				{f >= lensAt && (
					<g>
						<defs>
							<clipPath id="lens21">
								<circle cx={lx} cy={ly} r={R} />
							</clipPath>
						</defs>
						<g clipPath="url(#lens21)">
							<Layer cam={cam}>
								<Night f={f} id="f21b" t={t} smoke={false} goga={sleep} />
							</Layer>
							<rect x={0} y={0} width={1920} height={1080} fill="#2c2c33" opacity={0.25} />
						</g>
						<circle cx={lx} cy={ly} r={R} fill="none" stroke="#fff" strokeWidth={8} opacity={0.9} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={bed + 4} x={p(1430, 460)[0]} y={p(1430, 460)[1]} text="ДЫМ — ДО КРОВАТИ" color="#2c2c33" size={46} to={out} />
			<Chip f={f} at={out + 6} x={lx - R - 170} y={ly - 40} text="БЕЗ СОЗНАНИЯ" color={RED} size={52} />
			<Panel f={f} at={breath} x={40} y={130} w={460} title="ДЫХАНИЕ: РЕДКОЕ, ХРИПЛОЕ" color="#ffb0a0">
				<svg width={424} height={60} viewBox="0 0 424 60">
					<path d={`M 0,46 ${trace}`} stroke="#ff8a7a" strokeWidth={4} fill="none" />
				</svg>
			</Panel>
			<Vig k={0.4} />
		</AbsoluteFill>
	);
};

// ============================================================ 22. ten minutes: the heart stops =====
// the PQRST shape of one beat (d — frames since the beat): [frame, height]
const BEAT: [number, number][] = [
	[0, 0],
	[2, -8],
	[4, 0],
	[7, 0],
	[8, 10],
	[10, -110],
	[12, 34],
	[14, 0],
	[18, 0],
	[22, -22],
	[26, 0],
];
const beatAt = (d: number) => {
	if (d <= 0 || d >= 26) return 0;
	for (let i = 0; i < BEAT.length - 1; i++) {
		const [a, ya] = BEAT[i];
		const [b, yb] = BEAT[i + 1];
		if (d <= b) return ya + ((d - a) / (b - a)) * (yb - ya);
	}
	return 0;
};
export const S22: React.FC = () => {
	const n = 22;
	const f = useCurrentFrame();
	const stop = w(n, 'останавливается') + 6;
	// the beats slow down and stop
	const beats: number[] = [];
	for (let b = -60, gap = 22; b < stop - 10; b += gap, gap += 5) beats.push(b);
	const W = 1100;
	const speed = 6;
	const pts = Array.from({length: W / 5 + 1}, (_, i) => {
		const x = i * 5;
		const tau = f - (W - x) / speed;
		const v = beats.reduce((s, b) => s + beatAt(tau - b), 0);
		return `${i ? 'L' : 'M'} ${x},${v}`;
	}).join(' ');
	const last = beats[beats.length - 1];
	const pulse = f - last >= 0 && f - last < 10 ? 1 + 0.12 * (1 - (f - last) / 10) : 1;
	const dead = fade(f, stop, stop + 20);
	return (
		<AbsoluteFill>
			<Stage16 bg="#07080c">
				<rect width={1920} height={1080} fill="#0d0d12" />
				<g transform="translate(410,250)">
					<rect x={0} y={0} width={W} height={420} rx={26} fill="#04140a" stroke="#1d3a26" strokeWidth={6} />
					{Array.from({length: 11}).map((_, i) => (
						<line key={`v${i}`} x1={i * 110} y1={0} x2={i * 110} y2={420} stroke="#0c2a16" strokeWidth={3} />
					))}
					{Array.from({length: 4}).map((_, i) => (
						<line key={`h${i}`} x1={0} y1={i * 105 + 52} x2={W} y2={i * 105 + 52} stroke="#0c2a16" strokeWidth={3} />
					))}
					<g transform="translate(0,250)">
						<path d={pts} stroke={mix('#3aff7a', '#8a9a90', dead * 0.4)} strokeWidth={6} fill="none" strokeLinejoin="round" />
						<circle cx={W} cy={0} r={10} fill="#3aff7a" opacity={0.9} />
					</g>
				</g>
				<g transform={`translate(1640,330) scale(${pulse * 1.3})`}>
					<path d="M 0,40 C -60,0 -70,-50 -36,-62 C -14,-70 0,-52 0,-40 C 0,-52 14,-70 36,-62 C 70,-50 60,0 0,40 Z" fill={mix('#e8352e', '#3a3a42', dead)} stroke="#16161c" strokeWidth={6} />
				</g>
			</Stage16>
		</AbsoluteFill>
	);
};

// ============================================================ 23. it was not the fire =====
export const S23: React.FC = () => {
	const n = 23;
	const f = useCurrentFrame();
	const notf = w(n, 'огонь') - 6;
	const fire2 = wk(n, 'огонь', 1) - 6;
	const reach = w(n, 'дошёл') - 8;
	const knew = w(n, 'узнал') - 6;
	const cam = camPath(
		f,
		[
			[0, {s: 1.0, cx: 960, cy: 540}],
			[knew, {s: 1.6, cx: 1540, cy: 560}],
		],
		80,
	);
	const p = (x: number, y: number) => scr(cam, x, y);
	const end = fade(f, len(n) - 34, len(n) - 4);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Night
						f={f}
						id="f23"
						t={600}
						garland={false}
						goga={{eyes: 'closed', pale: 1, mouth: 'open'}}
						over={
							f >= reach ? (
								<line x1={WB.x0 + 18} y1={LINTEL - 10} x2={WB.x0 + 18} y2={FLOOR} stroke={YEL} strokeWidth={10} strokeDasharray="26 18" opacity={fade(f, reach, reach + 8) * fadeOut(f, knew + 20, knew + 30)} />
							) : null
						}
					/>
				</Layer>
			</Stage16>
			<Tag f={f} at={notf + 2} x={p(500, 300)[0]} y={p(500, 300)[1]} text="НЕ ОГОНЬ" color={YEL} size={80} to={fire2 - 2} />
			<Chip f={f} at={fire2 + 2} x={p(500, 360)[0]} y={p(500, 360)[1]} text="ОГОНЬ — ЗДЕСЬ" color="#e08a2a" size={46} to={knew} />
			<Chip f={f} at={reach + 6} x={p(1520, 380)[0]} y={p(1520, 380)[1]} text="А СЮДА ОН НЕ ДОШЁЛ" color="#2c2c33" size={46} to={knew + 20} />
			<Vig k={0.45} />
			{end > 0 && <AbsoluteFill style={{background: '#000', opacity: end}} />}
		</AbsoluteFill>
	);
};
