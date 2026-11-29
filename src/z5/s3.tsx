// «Каково это — утонуть» — shots 32–40: what if Гога had not lain on his back — drowning second by second: the water
// closes over the head (quiet; a dull hum; the heart), the surface close but out of reach, twenty seconds (CO₂ in the
// blood, the chest burns, a lump in the throat, «дыши!»), the diaphragm jerks like hiccups, the breaking point (the body
// breathes in by itself), the water in the throat (the fire in the chest, the spasm), panic and then a strange calm,
// the brain short of oxygen — the edges of the world go dark. UnderHud: the time under the water, O₂ and CO₂ (Main
// shows it over these shots).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {arm, Beach, BubbleBurst, Bubbles, Chip, HEAVY, INK, RED, Ripples, Sky, Splash, Stage16, Underwater, UnderTint, WaterBody, WaterFront, WL, You} from './kit';
import {SHOTS} from './timeline';
import {w} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
const GREEN = '#3aa86a';
const BLUE = '#2f86e0';
const ORANGE = '#f08a2a';
const SURF = 150; // the surface seen from under the water
type YF = React.ComponentProps<typeof You>['face'];
type AS = ReturnType<typeof arm>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArm = (a: AS, b: AS, t: number): AS => arm([lerp(a.el[0], b.el[0], t), lerp(a.el[1], b.el[1], t)], [lerp(a.ha[0], b.ha[0], t), lerp(a.ha[1], b.ha[1], t)]);
const mirror = (a: AS): AS => arm([-a.el[0], a.el[1]], [-a.ha[0], a.ha[1]]);
// a heartbeat: a «lub» and a smaller «dub» every `per` frames (0…1)
const beat = (f: number, per: number) => {
	const t = (((f % per) + per) % per) / per;
	if (t < 0.12) return Math.sin((t / 0.12) * Math.PI);
	if (t > 0.2 && t < 0.3) return 0.6 * Math.sin(((t - 0.2) / 0.1) * Math.PI);
	return 0;
};
// Гога under the water: only the shorts, no cap (it floats away in shot 33)
const UGoga: React.FC<{f: number; x: number; y: number; s: number; tilt?: number; face?: YF; armL?: AS; armR?: AS; heart?: number; inner?: React.ReactNode; outer?: React.ReactNode; brain?: number; cap?: boolean}> = (
	p,
) => (
	<You
		x={p.x}
		y={p.y}
		s={p.s}
		f={p.f}
		outfit="none"
		noCap={!p.cap}
		tilt={p.tilt ?? 0}
		face={p.face}
		armL={p.armL}
		armR={p.armR}
		heart={p.heart !== undefined ? {beat: p.heart, size: 1.15} : undefined}
		heartOver={p.heart !== undefined}
		inner={p.inner}
		outer={p.outer}
		brain={p.brain}
		spread={0.35}
	/>
);
// the arms of a stroke towards the surface: k 1 — up over the head, 0 — pulled down to the sides
const UP: AS = arm([-150, -470], [-190, -640]);
const DOWN: AS = arm([-175, -385], [-220, -290]);
const strokeL = (k: number) => lerpArm(DOWN, UP, k);
const strokeR = (k: number) => mirror(lerpArm(DOWN, UP, k));
// the arms floating up and out, limp
const FLOAT_L: AS = arm([-165, -400], [-255, -445]);
const FLOAT_R = mirror(FLOAT_L);
// the cap that came off, floating up
const Cap: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${r})`}>
		<path d="M -60,0 C -60,-62 60,-62 60,0 Z" fill="#e8413f" stroke="#c22d2f" strokeWidth={5} />
		<path d="M 40,-6 L 110,-2 C 112,6 100,10 40,6 Z" fill="#c22d2f" />
		<text x={0} y={-14} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={34} fill="#fff">
			Г
		</text>
	</g>
);
// a bar of the under-water meter
const Bar: React.FC<{label: string; v: number; color: string}> = ({label, v, color}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 8}}>
		<div style={{width: 56, fontSize: 22}}>{label}</div>
		<div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
			<div style={{width: `${Math.max(0, Math.min(1, v)) * 100}%`, height: '100%', background: color}} />
		</div>
	</div>
);
// the time under the water, and the oxygen falling, the carbon dioxide rising (keys: [output frame, seconds])
export const UnderHud: React.FC<{f: number; keys: [number, number][]; show: [number, number]}> = ({f, keys, show}) => {
	const o = interpolate(f, [show[0], show[0] + 10, show[1] - 10, show[1]], [0, 1, 1, 0], clamp);
	if (o <= 0) return null;
	const sec = interpolate(
		f,
		keys.map((k) => k[0]),
		keys.map((k) => k[1]),
		clamp,
	);
	const q = Math.min(1, sec / 120);
	const o2 = 1 - 0.62 * q;
	const co2 = 0.12 + 0.8 * q;
	return (
		<div
			style={{
				position: 'absolute',
				top: 24,
				right: 24,
				width: 300,
				opacity: o,
				background: 'rgba(10,12,20,0.86)',
				border: '3px solid rgba(255,255,255,0.14)',
				borderRadius: 18,
				padding: '10px 18px 14px',
				color: '#fff',
				fontFamily: HEAVY,
				fontWeight: 900,
			}}
		>
			<div style={{fontSize: 18, letterSpacing: 2, opacity: 0.75}}>ПОД ВОДОЙ</div>
			<div style={{fontSize: 62, lineHeight: 1.05}}>
				{Math.floor(sec / 60)}:{String(Math.floor(sec % 60)).padStart(2, '0')}
			</div>
			<Bar label="O₂" v={o2} color={o2 > 0.7 ? '#4fc3f7' : o2 > 0.5 ? '#f2c94c' : '#e8413f'} />
			<Bar label="CO₂" v={co2} color={co2 < 0.5 ? '#9aa0aa' : '#e8413f'} />
		</div>
	);
};

// ============================================================ 32. what if he had not lain on his back? — how it feels to drown, second by second =====
export const S32: React.FC = () => {
	const n = 32;
	const f = useCurrentFrame();
	const ifNot = w(n, 'лёг') - 6;
	const how = w(n, 'каково') - 4;
	const sec = w(n, 'секунда') - 4;
	const p = interpolate(f, [how - 14, how], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const top = 1080 * (1 - p);
	const slap = (Math.sin(f / 2.4) + 1) / 2;
	return (
		<AbsoluteFill>
			{p < 1 && (
				<>
					<Stage16 bg="#8fc8ee">
						<Sky id="u32" f={f} sun={[1660, 150]} />
						<WaterBody id="u32w" f={f} tone="sea" amp={12} />
						<You
							x={1100}
							y={WL + 330 + Math.sin(f / 4) * 14}
							s={0.6}
							f={f}
							outfit="none"
							tilt={Math.sin(f / 5) * 10}
							face={{eyes: 'wide', mouth: 'open', brows: 'worried', look: [0, -0.8], sweat: 1}}
							armL={arm([-140, -470], [-220, -470 + slap * 120])}
							armR={arm([140, -470], [220, -470 + (1 - slap) * 120])}
						/>
						<WaterFront f={f} tone="sea" amp={12} />
						<Beach x1={360} />
						<Splash x={980} y={WL} p={(f % 14) / 14} s={1} />
						<Splash x={1230} y={WL} p={((f + 7) % 14) / 14} s={1} />
					</Stage16>
					<Chip f={f} at={ifNot} x={960} y={190} text="А ЕСЛИ БЫ НЕ ЛЁГ НА СПИНУ?" color={RED} size={56} />
				</>
			)}
			{p > 0 && (
				<AbsoluteFill style={{clipPath: `inset(${top}px 0 0 0)`}}>
					<Stage16 bg="#0e3f66">
						<Underwater id="u32u" f={f} tone="sea" depth={0.3} surface={null} />
						<UGoga f={f} x={960} y={1060 + Math.sin(f / 20) * 8} s={0.5} tilt={-6} face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0, -1]}} armL={FLOAT_L} armR={FLOAT_R} />
						<Bubbles f={f} x={960} y={800} n={6} rise={500} />
						<UnderTint k={0.2} />
					</Stage16>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 230,
							textAlign: 'center',
							fontFamily: HEAVY,
							fontWeight: 900,
							color: '#fff',
							transform: `scale(${0.8 + 0.2 * pop(f, how, 12)})`,
							textShadow: '0 8px 0 rgba(0,0,0,0.35)',
						}}
					>
						<div style={{fontSize: 70, opacity: 0.9}}>КАКОВО ЭТО —</div>
						<div style={{fontSize: 150, lineHeight: 1, color: '#9fe3ff'}}>ТОНУТЬ</div>
					</div>
					<Chip f={f} at={sec} x={960} y={560} text="СЕКУНДА ЗА СЕКУНДОЙ" color={RED} size={58} />
				</AbsoluteFill>
			)}
			{p > 0 && p < 1 && (
				<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
					<path d={`M -20,${top} ${Array.from({length: 21}, (_, i) => `L ${i * 100},${top + Math.sin(i * 1.3 + f / 3) * 14}`).join(' ')}`} stroke="#ffffff" strokeWidth={10} fill="none" opacity={0.9} />
				</svg>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 33. the water closes over the head: quiet; a dull hum and the heart =====
export const S33: React.FC = () => {
	const n = 33;
	const f = useCurrentFrame();
	const close = w(n, 'смыкается') - 4;
	const quiet = w(n, 'тихо') - 4;
	const gone = w(n, 'исчезают') - 4;
	const hum = w(n, 'гул') - 4;
	const heartAt = w(n, 'сердца') - 6;
	const s = 0.72;
	const x = 960;
	// the head centre goes from above the surface to well under it
	const headY = SURF + interpolate(f, [0, close + 10, len(n)], [-250, 140, 230], {...clamp, easing: (t) => t * (2 - t)});
	const y = headY + 560 * s;
	const under = f >= close + 6;
	// the cap comes off as the head goes under and floats up
	const capT = interpolate(f, [close, close + 40], [0, 1], clamp);
	const noises: [string, number, number][] = [
		['ХА-ХА!', 520, 64],
		['КРИ-И!', 820, 40],
		['ЛОВИ МЯЧ!', 1130, 78],
		['ПЛЮХ!', 1430, 50],
	];
	const noiseO = interpolate(f, [quiet, gone + 12], [1, 0], clamp);
	const blur = interpolate(f, [quiet, gone + 12], [0, 10], clamp);
	const hb = f >= heartAt ? beat(f - heartAt, 24) : undefined;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u33" f={f} tone="sea" surface={SURF} />
				{/* the rings of the dull hum */}
				{f >= hum &&
					[0, 1, 2].map((i) => {
						const t = ((f - hum) / 70 + i / 3) % 1;
						return <circle key={i} cx={x} cy={headY} r={140 + t * 620} fill="none" stroke="#bfe8f8" strokeWidth={6 * (1 - t)} opacity={0.45 * (1 - t)} />;
					})}
				<UGoga
					f={f}
					x={x}
					y={y}
					s={s}
					tilt={-4}
					cap={!under}
					face={{eyes: under ? 'wide' : 'closed', mouth: 'tight', brows: 'worried', look: [0, -0.6]}}
					armL={arm([-130, -470], [-170, -580])}
					armR={arm([130, -470], [170, -580])}
					heart={hb}
				/>
				{under && <Cap x={x + 40 + capT * 160} y={interpolate(capT, [0, 1], [headY - 150, SURF - 14])} r={capT * 30 + Math.sin(f / 10) * 6} />}
				{f >= close && f < close + 30 && <Ripples x={x} y={SURF + 4} p={(f - close) / 30} w={220} />}
				<Bubbles f={f} x={x + 10} y={headY + 30} n={under ? 7 : 0} rise={headY - SURF} spread={60} />
				<UnderTint k={0.18} />
			</Stage16>
			{/* the beach is still there above the surface — and then it is gone */}
			{noiseO > 0 &&
				noises.map(([t, nx, ny], i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: nx,
							top: ny,
							transform: `translate(-50%,-50%) rotate(${(i % 2 ? 1 : -1) * 5}deg) scale(${pop(f, 4 + i * 5, 10)})`,
							fontFamily: HEAVY,
							fontWeight: 900,
							fontSize: 46,
							color: '#16161c',
							background: '#fff',
							borderRadius: 20,
							padding: '4px 18px',
							opacity: noiseO * 0.9,
							filter: `blur(${blur}px)`,
						}}
					>
						{t}
					</div>
				))}
			<Chip f={f} at={quiet} x={470} y={430} text="ТИХО" color={BLUE} size={58} />
			<Chip f={f} at={hum} x={1470} y={430} text="ГЛУХОЙ ГУЛ" color={INK} size={50} />
			<Chip f={f} at={heartAt} x={1470} y={y - 330 * s + 10} text="♥ СТУК СЕРДЦА" color={RED} size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 34. holding the breath, he fights up: the bright patch — the surface — out of reach =====
export const S34: React.FC = () => {
	const n = 34;
	const f = useCurrentFrame();
	const up = w(n, 'рвёшься') - 4;
	const spot = w(n, 'пятно') - 6;
	const near = w(n, 'близко') - 4;
	const slip = w(n, 'скользят') - 4;
	const never = w(n, 'никак') - 4;
	const s = 0.72;
	const x = 960;
	const y = 940 + interpolate(f, [0, len(n)], [0, 60]);
	const ph = f >= up ? (f - up) / 4.5 : f / 10;
	const k = 0.5 + 0.5 * Math.sin(ph);
	const handY = y - 660 * s;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u34" f={f} tone="sea" surface={SURF} />
				{f >= spot && <ellipse cx={x} cy={SURF - 10} rx={460} ry={90} fill="#ffffff" opacity={0.45 * interpolate(f, [spot, spot + 14], [0, 1], clamp)} />}
				<UGoga f={f} x={x} y={y} s={s} face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0, -1]}} armL={strokeL(k)} armR={strokeR(k)} />
				<Bubbles f={f} x={x + 6} y={y - 520 * s} n={3} rise={y - 520 * s - SURF} spread={30} s={0.8} />
				{f >= near && (
					<g opacity={interpolate(f, [near, near + 8], [0, 1], clamp)}>
						<line x1={x + 220} y1={handY + 10} x2={x + 220} y2={SURF + 16} stroke="#fff" strokeWidth={6} strokeDasharray="16 12" />
						<path d={`M ${x + 200},${SURF + 36} L ${x + 220},${SURF + 14} L ${x + 240},${SURF + 36}`} stroke="#fff" strokeWidth={6} fill="none" />
					</g>
				)}
				<UnderTint k={0.15} />
			</Stage16>
			<Chip f={f} at={w(n, 'задерживаешь') - 4} x={480} y={560} text="ЗАДЕРЖАЛ ДЫХАНИЕ" color={BLUE} size={46} />
			<Chip f={f} at={spot} x={480} y={280} text="ПОВЕРХНОСТЬ" color={INK} size={50} />
			<Chip f={f} at={near} x={1470} y={330} text="СОВСЕМ БЛИЗКО" color={GREEN} size={46} />
			<Chip f={f} at={slip} x={1470} y={560} text="РУКИ СКОЛЬЗЯТ" color={INK} size={44} />
			<Chip f={f} at={never} x={1470} y={660} text="НЕ ДОТЯНУТЬСЯ" color={RED} size={52} />
		</AbsoluteFill>
	);
};

// close shots of Гога under the water: big, the body in the middle of the frame (35, 36, 38)
const CS = 1.25;
const CY = 1110;

// ============================================================ 35. twenty seconds: CO₂ builds up, the chest burns, a lump in the throat — «дыши!» =====
export const S35: React.FC = () => {
	const n = 35;
	const f = useCurrentFrame();
	const t20 = w(n, 'двадцать') - 4;
	const co2 = w(n, 'углекислый') - 4;
	const burn = w(n, 'жечь') - 4;
	const lump = w(n, 'ком') - 2;
	const breathe = w(n, 'дыши') - 4;
	const x = 960;
	const sway = Math.sin(f / 18) * 6;
	const dots = f >= co2 ? Math.min(16, Math.floor((f - co2) / 4) + 1) : 0;
	const burnK = f >= burn ? interpolate(f, [burn, burn + 14], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(f / 3)) : 0;
	const lumpK = f >= lump ? interpolate(f, [lump, lump + 20], [0.4, 1], clamp) : 0;
	const shake = f >= breathe ? Math.sin(f * 2.1) * 8 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<defs>
					<radialGradient id="u35burn">
						<stop offset="0" stopColor="#ffd25a" stopOpacity={1} />
						<stop offset="0.5" stopColor={ORANGE} stopOpacity={0.8} />
						<stop offset="1" stopColor={RED} stopOpacity={0} />
					</radialGradient>
				</defs>
				<Underwater id="u35" f={f} tone="sea" depth={0.15} surface={null} />
				<UGoga
					f={f}
					x={x + sway + shake}
					y={CY}
					s={CS}
					tilt={sway * 0.4}
					face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0, -0.3], sweat: f >= breathe ? 1 : 0}}
					armL={FLOAT_L}
					armR={FLOAT_R}
					heart={beat(f, f >= burn ? 14 : 20)}
					inner={
						<g>
							{burnK > 0 && <circle cx={0} cy={-350} r={150} fill="url(#u35burn)" opacity={burnK} />}
							{Array.from({length: dots}).map((_, i) => (
								<circle key={i} cx={-70 + ((i * 47) % 140)} cy={-430 + ((i * 71) % 180)} r={11} fill="#8a5ad8" stroke="#5a3aa0" strokeWidth={3} />
							))}
						</g>
					}
					outer={lumpK > 0 ? <circle cx={0} cy={-445} r={16 + 12 * lumpK} fill={RED} opacity={0.75} stroke="#fff" strokeWidth={4} /> : undefined}
				/>
				<UnderTint k={0.12} />
			</Stage16>
			<Chip f={f} at={t20} x={420} y={260} text="20 СЕКУНД" color={INK} size={56} />
			<Chip f={f} at={co2} x={420} y={600} text="CO₂ КОПИТСЯ В КРОВИ" color="#7a4ad0" size={44} />
			<Chip f={f} at={burn} x={1500} y={700} text="ЖЖЁТ В ГРУДИ" color={ORANGE} size={50} />
			<Chip f={f} at={lump} x={1500} y={520} text="КОМ В ГОРЛЕ" color={RED} size={50} />
			{f >= breathe && (
				<div
					style={{
						position: 'absolute',
						left: 960 + Math.sin(f * 1.7) * 10,
						top: 120,
						transform: `translate(-50%,-50%) scale(${pop(f, breathe, 8) * (1 + 0.05 * Math.sin(f / 2))})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 150,
						color: RED,
						textShadow: '0 8px 0 #fff, 0 14px 24px rgba(0,0,0,0.4)',
					}}
				>
					ДЫШИ!
				</div>
			)}
		</AbsoluteFill>
	);
};

// the lungs and the diaphragm under them, drawn inside the ribcage (Choby units); c 0…1 — the diaphragm pulls down;
// fill 0…1 — water in the lungs
const Lungs: React.FC<{c?: number; fill?: number; id: string}> = ({c = 0, fill = 0, id}) => (
	<g>
		<defs>
			<clipPath id={id}>
				<ellipse cx={-42} cy={-345} rx={40} ry={88} />
				<ellipse cx={42} cy={-345} rx={40} ry={88} />
			</clipPath>
		</defs>
		{[-1, 1].map((sd) => (
			<ellipse key={sd} cx={sd * 42} cy={-345 + c * 6} rx={40} ry={88 + c * 8} fill="#ffb3c0" stroke="#e07a8e" strokeWidth={5} opacity={0.9} />
		))}
		{fill > 0 && <rect x={-90} y={-257 - fill * 180} width={180} height={fill * 180 + 10} fill="#2f8fd8" opacity={0.85} clipPath={`url(#${id})`} />}
		<path d={`M -92,-248 Q 0,${-300 + c * 46} 92,-248`} stroke="#d8475f" strokeWidth={16} fill="none" strokeLinecap="round" />
	</g>
);

// ============================================================ 36. the diaphragm jerks by itself, like hard hiccups: the body tries to breathe in =====
export const S36: React.FC = () => {
	const n = 36;
	const f = useCurrentFrame();
	const dia = w(n, 'диафрагма') - 4;
	const jerk = w(n, 'дёргаться') - 4;
	const hic = w(n, 'икота') - 4;
	const tries = w(n, 'пытается') - 4;
	const x = 960;
	const ph = f - jerk;
	const J = f >= jerk ? Math.max(0, 1 - (ph % 18) / 7) : 0;
	const k = Math.floor(ph / 18);
	const lungsOn = interpolate(f, [dia - 6, dia + 6], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u36" f={f} tone="sea" depth={0.2} surface={null} />
				<UGoga
					f={f}
					x={x}
					y={CY - J * 18}
					s={CS}
					tilt={J * 3}
					face={{eyes: 'wide', mouth: J > 0.5 ? 'flat' : 'tight', brows: 'worried', look: [0, -0.2], sweat: 1}}
					armL={FLOAT_L}
					armR={FLOAT_R}
					inner={
						<g opacity={lungsOn}>
							<Lungs c={J} id="u36l" />
						</g>
					}
				/>
				{f >= dia && <line x1={x + 120 * CS} y1={CY - 268 * CS} x2={1380} y2={760} stroke="#fff" strokeWidth={5} opacity={lungsOn} />}
				<UnderTint k={0.12} />
			</Stage16>
			<Chip f={f} at={dia} x={1500} y={770} text="ДИАФРАГМА" color="#d8475f" size={50} />
			{f >= jerk && J > 0.2 && (
				<div
					style={{
						position: 'absolute',
						left: k % 2 ? 1300 : 620,
						top: 560 + (k % 3) * 40,
						transform: `translate(-50%,-50%) scale(${0.6 + J * 0.5}) rotate(${k % 2 ? 8 : -8}deg)`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 80,
						color: '#fff',
						textShadow: '0 6px 0 rgba(0,0,0,0.35)',
					}}
				>
					ИК!
				</div>
			)}
			<Chip f={f} at={hic} x={960} y={130} text="ДЁРГАЕТСЯ САМА — КАК ИКОТА" color={INK} size={52} />
			<Chip f={f} at={tries} x={430} y={330} text="ТЕЛО ХОЧЕТ ВДОХНУТЬ" color={RED} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 37. the breaking point: the body breathes in by itself, even under the water =====
export const S37: React.FC = () => {
	const n = 37;
	const f = useCurrentFrame();
	const point = w(n, 'точкой') - 4;
	const breath = w(n, 'вдох') - 4;
	const cant = w(n, 'удержаться') - 4;
	// the urge to breathe rises along the curve and reaches the line at «точкой срыва»
	const urge = (t: number) => 0.12 + 0.73 * t * t;
	const tt = interpolate(f, [0, point], [0.25, 1], clamp);
	const X0 = 170;
	const Y0 = 720;
	const GW = 620;
	const GH = 440;
	const pt = (t: number) => [X0 + GW * t, Y0 - GH * urge(t)] as const;
	const curve = Array.from({length: 41}, (_, i) => i / 40)
		.filter((t) => t <= tt)
		.map((t, i) => `${i ? 'L' : 'M'} ${pt(t)[0].toFixed(1)},${pt(t)[1].toFixed(1)}`)
		.join(' ');
	const [dx, dy] = pt(tt);
	const lineY = Y0 - GH * 0.85;
	const hit = f >= point;
	const jolt = f >= breath ? Math.max(0, 1 - (f - breath) / 10) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u37" f={f} tone="sea" depth={0.2} surface={null} />
				{/* the graph */}
				<rect x={90} y={170} width={790} height={650} rx={28} fill="#fff" opacity={0.95} />
				<line x1={X0} y1={Y0} x2={X0 + GW + 30} y2={Y0} stroke={INK} strokeWidth={6} />
				<line x1={X0} y1={Y0} x2={X0} y2={Y0 - GH - 40} stroke={INK} strokeWidth={6} />
				<line x1={X0} y1={lineY} x2={X0 + GW} y2={lineY} stroke={RED} strokeWidth={6} strokeDasharray="22 14" />
				<path d={curve} stroke={hit ? RED : BLUE} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<circle cx={dx} cy={dy} r={16 + (hit ? 10 * Math.max(0, 1 - (f - point) / 12) : 0)} fill={hit ? RED : BLUE} stroke="#fff" strokeWidth={5} />
				<text x={X0 + 10} y={Y0 + 56} fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={INK}>
					ВРЕМЯ ПОД ВОДОЙ →
				</text>
				<text x={X0 + 16} y={200 + 30} fontFamily={HEAVY} fontWeight={900} fontSize={30} fill={INK}>
					ХОЧЕТСЯ ВДОХНУТЬ
				</text>
				<text x={X0 + GW} y={lineY - 18} textAnchor="end" fontFamily={HEAVY} fontWeight={900} fontSize={36} fill={RED} opacity={interpolate(f, [point - 20, point - 8], [0, 1], clamp)}>
					ТОЧКА СРЫВА
				</text>
				{/* Гога: at «вдох» the mouth opens and the air bursts out */}
				<UGoga
					f={f}
					x={1420}
					y={1000 + jolt * 20}
					s={0.85}
					tilt={-jolt * 8}
					face={{eyes: 'wide', mouth: f >= breath ? 'o' : 'tight', brows: f >= breath ? 'raised' : 'worried', look: [0, -0.4]}}
					armL={f >= breath ? arm([-160, -440], [-260, -520]) : FLOAT_L}
					armR={f >= breath ? arm([160, -440], [260, -520]) : FLOAT_R}
					heart={beat(f, 13)}
				/>
				<BubbleBurst x={1420} y={1000 - 0.85 * 500} p={(f - breath) / 34} s={1.4} />
				<UnderTint k={0.12} />
			</Stage16>
			<Chip f={f} at={breath + 2} x={1230} y={260} text="ТЕЛО ДЕЛАЕТ ВДОХ САМО" color={RED} size={46} />
			<Chip f={f} at={cant} x={1230} y={355} text="УДЕРЖАТЬСЯ НЕВОЗМОЖНО" color={INK} size={42} />
		</AbsoluteFill>
	);
};

// ============================================================ 38. the water rushes into the throat: the chest torn and burning; the spasm; nothing to cough out =====
export const S38: React.FC = () => {
	const n = 38;
	const f = useCurrentFrame();
	const rush = w(n, 'врывается') - 6;
	const tell = w(n, 'описывают') - 4;
	const fire = w(n, 'жгут') - 4;
	const spasm = w(n, 'спазмом') - 6;
	const cough = w(n, 'кашлять') - 4;
	const around = w(n, 'вокруг') - 4;
	const x = 760;
	const mouthY = CY - 505 * CS;
	const fillK = interpolate(f, [rush + 6, tell + 40], [0, 0.55], clamp);
	const fireK = f >= fire ? interpolate(f, [fire, fire + 12], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(f / 2.5)) : 0;
	const sq = f >= spasm ? interpolate(f, [spasm, spasm + 10], [0, 1], clamp) : 0;
	const arrows = f >= rush && f < spasm + 10 ? interpolate(f, [rush, rush + 8, spasm, spasm + 10], [0, 1, 1, 0], clamp) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<defs>
					<radialGradient id="u38fire">
						<stop offset="0" stopColor="#fff2a8" stopOpacity={1} />
						<stop offset="0.45" stopColor={ORANGE} stopOpacity={0.85} />
						<stop offset="1" stopColor={RED} stopOpacity={0} />
					</radialGradient>
				</defs>
				<Underwater id="u38" f={f} tone="sea" depth={0.25} surface={null} />
				<UGoga
					f={f}
					x={x}
					y={CY}
					s={CS}
					tilt={Math.sin(f / 4) * 3}
					face={{eyes: 'wide', mouth: f >= rush && f < spasm ? 'o' : f >= cough && (f - cough) % 12 < 5 ? 'open' : 'tight', brows: 'worried', look: [0, -0.2], sweat: 1}}
					armL={arm([-130, -380], [-60, -330])}
					armR={arm([130, -380], [60, -330])}
					heart={beat(f, 12)}
					inner={
						<g>
							<Lungs fill={fillK} id="u38l" />
							{fireK > 0 && <circle cx={0} cy={-345} r={170} fill="url(#u38fire)" opacity={fireK} />}
						</g>
					}
					outer={
						sq > 0 ? (
							<g stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round">
								<path d={`M ${-70 + sq * 26},-470 Q ${-50 + sq * 26},-445 ${-70 + sq * 26},-420`} />
								<path d={`M ${70 - sq * 26},-470 Q ${50 - sq * 26},-445 ${70 - sq * 26},-420`} />
							</g>
						) : undefined
					}
				/>
				{/* the water rushing into the mouth */}
				{arrows > 0 && (
					<g opacity={arrows} stroke="#d8f4ff" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="30 16" strokeDashoffset={-f * 7}>
						<path d={`M ${x - 330},${mouthY - 120} Q ${x - 150},${mouthY - 60} ${x - 30},${mouthY}`} />
						<path d={`M ${x - 340},${mouthY + 60} Q ${x - 160},${mouthY + 40} ${x - 30},${mouthY + 6}`} />
						<path d={`M ${x + 330},${mouthY - 120} Q ${x + 150},${mouthY - 60} ${x + 30},${mouthY}`} />
						<path d={`M ${x + 340},${mouthY + 60} Q ${x + 160},${mouthY + 40} ${x + 30},${mouthY + 6}`} />
					</g>
				)}
				{[0, 14, 28].map((d) => (
					<BubbleBurst key={d} x={x} y={mouthY} p={(f - cough - d) / 26} s={0.6} />
				))}
				<UnderTint k={0.14} />
			</Stage16>
			<Chip f={f} at={rush} x={1400} y={620} text="ВОДА В ГОРЛЕ" color={BLUE} size={50} />
			{f >= tell && f < spasm + 4 && (
				<div
					style={{
						position: 'absolute',
						left: 1340,
						top: 360,
						width: 560,
						transform: `translate(-50%,-50%) scale(${pop(f, tell, 12) * interpolate(f, [spasm - 6, spasm + 4], [1, 0], clamp)})`,
						background: '#fff',
						borderRadius: 26,
						padding: '22px 30px',
						fontFamily: HEAVY,
						fontWeight: 900,
						color: INK,
						boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
					}}
				>
					<div style={{fontSize: 44, lineHeight: 1.15}}>«Будто грудь рвут изнутри и жгут огнём»</div>
					<div style={{fontSize: 26, color: '#6a7280', marginTop: 10}}>— те, кого успели спасти</div>
				</div>
			)}
			<Chip f={f} at={spasm} x={1400} y={290} text="СПАЗМ ГОРЛА" color={RED} size={50} />
			<Chip f={f} at={cough} x={1400} y={385} text="ХОЧЕТСЯ КАШЛЯТЬ" color={INK} size={44} />
			<Chip f={f} at={around} x={1400} y={475} text="ВОКРУГ — ТОЛЬКО ВОДА" color={BLUE} size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 39. panic like never before — and then the pain goes; a quiet, almost warm calm =====
export const S39: React.FC = () => {
	const n = 39;
	const f = useCurrentFrame();
	const pain = w(n, 'боль') - 6;
	const away = w(n, 'уходит') - 4;
	const calm = w(n, 'спокойствие') - 4;
	const fear = w(n, 'страшно') - 6;
	const c = interpolate(f, [pain, calm], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
	const ph = f / 2.6;
	const panicL = arm([-150 + Math.sin(ph) * 40, -450 + Math.cos(ph) * 50], [-240 + Math.sin(ph * 1.3) * 70, -560 + Math.cos(ph) * 130]);
	const panicR = arm([150 + Math.sin(ph + 2) * 40, -450 + Math.cos(ph + 2) * 50], [240 + Math.sin(ph * 1.3 + 2) * 70, -560 + Math.cos(ph + 2) * 130]);
	const x = 960;
	const y = 1000 + c * 30 + Math.sin(f / 22) * 6;
	const warm = interpolate(f, [away, calm + 20], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u39" f={f} tone="sea" depth={0.3 - warm * 0.15} surface={null} />
				<UGoga
					f={f}
					x={x}
					y={y}
					s={0.9}
					tilt={lerp(Math.sin(f / 3) * 12, -6, c)}
					face={c < 0.5 ? {eyes: 'wide', mouth: (f >> 3) % 2 ? 'open' : 'tight', brows: 'worried', look: [Math.sin(f / 5) * 0.6, -0.6], sweat: 1} : {eyes: 'narrow', mouth: 'flat', brows: 'neutral', look: [0, -0.2]}}
					armL={lerpArm(panicL, FLOAT_L, c)}
					armR={lerpArm(panicR, FLOAT_R, c)}
					heart={beat(f, lerp(11, 30, c))}
				/>
				<Bubbles f={f} x={x} y={y - 470} n={c < 0.5 ? 12 : 3} rise={600} spread={120} />
				<UnderTint k={0.15} />
			</Stage16>
			{/* panic: a red pulse at the edges; the calm: warm light */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(232,65,63,0) 45%, rgba(232,65,63,0.55) 100%)', opacity: (1 - c) * (0.6 + 0.4 * Math.sin(f / 3))}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(255,214,150,0.55) 0%, rgba(255,170,90,0.25) 60%, rgba(255,170,90,0) 100%)', opacity: warm}} />
			{f < pain + 6 && (
				<div
					style={{
						position: 'absolute',
						left: 960 + Math.sin(f * 1.9) * 12,
						top: 150,
						transform: `translate(-50%,-50%) scale(${pop(f, 4, 9)})`,
						fontFamily: HEAVY,
						fontWeight: 900,
						fontSize: 120,
						color: RED,
						textShadow: '0 8px 0 #fff',
						opacity: interpolate(f, [pain - 4, pain + 6], [1, 0], clamp),
					}}
				>
					ПАНИКА
				</div>
			)}
			<Chip f={f} at={w(n, 'никогда') - 4} x={480} y={330} text="КАК НИКОГДА В ЖИЗНИ" color={RED} size={44} to={pain} />
			<Chip f={f} at={away} x={460} y={330} text="БОЛЬ УХОДИТ" color={ORANGE} size={52} />
			<Chip f={f} at={calm} x={1460} y={330} text="СПОКОЙСТВИЕ" color={GREEN} size={52} />
			<Chip f={f} at={fear} x={1460} y={440} text="НЕ СТРАШНО" color={INK} size={46} />
		</AbsoluteFill>
	);
};

// ============================================================ 40. the brain is short of oxygen: the world goes dark from the edges; one or two minutes =====
export const S40: React.FC = () => {
	const n = 40;
	const f = useCurrentFrame();
	const brainAt = w(n, 'мозгу') - 4;
	const dark = w(n, 'темнеет') - 4;
	const edges = w(n, 'гаснут') - 4;
	const mins = w(n, 'минуты') - 8;
	const brain = interpolate(f, [brainAt, brainAt + 10, dark, len(n)], [0, 1, 0.8, 0.3], clamp);
	const v = interpolate(f, [dark, edges + 24, len(n)], [0, 0.7, 0.82], clamp);
	const r0 = 70 - v * 62;
	return (
		<AbsoluteFill>
			<Stage16 bg="#0e3f66">
				<Underwater id="u40" f={f} tone="sea" depth={0.3} surface={null} />
				<UGoga
					f={f}
					x={960}
					y={1030 + Math.sin(f / 22) * 6}
					s={0.9}
					tilt={-6}
					face={{eyes: 'narrow', mouth: 'flat', brows: 'neutral', look: [0, -0.2]}}
					armL={FLOAT_L}
					armR={FLOAT_R}
					brain={brain}
					heart={beat(f, 34) * 0.7}
				/>
				<Bubbles f={f} x={960} y={540} n={2} rise={500} />
				<UnderTint k={0.15} />
			</Stage16>
			<AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(0,0,0,0) ${r0}%, rgba(0,0,0,0.97) ${r0 + 16}%)`, opacity: v > 0 ? 1 : 0}} />
			<Chip f={f} at={brainAt + 4} x={1440} y={300} text="МОЗГУ НЕ ХВАТАЕТ O₂" color={RED} size={46} to={dark + 10} />
			<Chip f={f} at={mins} x={960} y={170} text="ОБЫЧНО — 1–2 МИНУТЫ" color={INK} size={54} />
		</AbsoluteFill>
	);
};
