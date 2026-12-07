// «Каково это — умереть в пожаре» — shots 1–3 (a winter evening: the tree, the garland, the heater at the curtain, the
// phone — all in one power strip; the detector chirps, Гога takes its battery out, goes to bed with the garland on and
// the door wide open; «Стоп, Гога!» and the three mistakes), 7–8 (mistake one: the heater draws as much as a kettle, but
// all night; the thin cable heats up, melts, sparks — and the curtain is right there), 10–11 (mistake two: the battery;
// in deep sleep a smell does not wake you, a loud beep does).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {BONE, BONE_D} from '../components/Choby';
import {StopChobi} from './chobiKit';
import {DET, Flat, FLOOR, HW, PILLOW, STRIP, TREE, WB} from './flat';
import {arm, Battery, camPath, Chip, Detector, FireDefs, HEAVY, INK, Kettle, Heater, Layer, Plaque, punch, RED, Ring, Stage16, Tag, Vig, Wisps, YEL, You} from './kit';
import {Bolt, Clock, DetectorBig, ramp, StripMacro} from './macro';
import {SHOTS} from './timeline';
import {w, wk} from './voice';

const len = (n: number) => SHOTS[n - 1].duration;
type C = {s: number; cx: number; cy: number};
// a world point on the screen under camera c
export const scr = (c: C, x: number, y: number): [number, number] => [(x - c.cx) * c.s + 960, (y - c.cy) * c.s + 540];
// «zzz» rising over a sleeper
export const Zzz: React.FC<{x: number; y: number; f: number; s?: number; o?: number}> = ({x, y, f, s = 1, o = 1}) => (
	<g>
		{[0, 1, 2].map((k) => {
			const t = ((f + k * 20) % 60) / 60;
			return (
				<text key={k} x={x + t * 50 * s + k * 6} y={y - t * 90 * s} fontFamily={HEAVY} fontWeight={900} fontSize={(26 + k * 8) * s} fill="#cfe4ff" opacity={o * Math.sin(Math.PI * t)}>
					z
				</text>
			);
		})}
	</g>
);
const BAUBLE = (
	<g>
		<circle cx={0} cy={22} r={13} fill="#4ac8ff" stroke="#16161c" strokeWidth={2.5} />
		<rect x={-4} y={4} width={8} height={6} fill="#c9c6bb" />
	</g>
);

// ============================================================ 1. a winter evening: the tree, the garland, one power strip =====
export const S01: React.FC = () => {
	const n = 1;
	const f = useCurrentFrame();
	const dress = w(n, 'наряжает') - 8;
	const gar = w(n, 'гирлянда') - 4;
	const heat = w(n, 'обогреватель') - 4;
	const curt = w(n, 'шторы') - 4;
	const ph = w(n, 'телефон') - 4;
	const all = w(n, 'всё') - 4;
	const one = w(n, 'один') - 4;
	const cam = camPath(
		f,
		[
			[0, {s: 1.08, cx: 930, cy: 560}],
			[dress, {s: 1.75, cx: 700, cy: 600}],
			[gar, {s: 2.0, cx: 790, cy: 620}],
			[heat, {s: 2.2, cx: 500, cy: 640}],
			[ph, {s: 2.5, cx: 610, cy: 720}],
			[one, {s: 2.8, cx: 570, cy: 760}],
		],
		20,
	);
	// he hangs one more bauble on the tree
	const reach = dress + 10;
	const hung = reach + 16;
	const armR =
		f < reach
			? arm([112, -330], [150, -400], {fist: true, item: BAUBLE, itemAng: 0})
			: f < hung
				? arm([126, -370], [200, -440], {fist: true, item: BAUBLE, itemAng: 0})
				: f < hung + 12
					? arm([126, -370], [200, -440])
					: 'down';
	// done with the tree, he walks off to the hallway (so the strip and the phone are in sight)
	const go = ph - 40;
	const walking = f >= go && f < go + 46;
	const gx = interpolate(f, [go, go + 46], [720, 1160], clamp);
	const glowCables = f >= all ? Math.min(1, (f - all) / 8) * (0.6 + 0.4 * Math.sin((f - all) / 3)) : 0;
	const p = (x: number, y: number) => scr(cam, x, y);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Flat
						f={f}
						id="f1"
						night={0}
						garland={f >= gar}
						balls={f >= hung ? 6 : 5}
						goga={null}
						lr={
								<You
									x={gx}
									y={FLOOR}
									s={0.5}
									f={f}
									walk={walking ? (f - go) * 0.36 : undefined}
									turn={f >= go ? 0.8 : 0}
									face={f >= go ? {eyes: 'open', mouth: 'smile', brows: 'neutral', look: [1, 0]} : {eyes: 'open', mouth: 'smile', brows: 'raised', look: [0.9, -0.3]}}
									armR={armR}
									armL="down"
								/>
							}
						over={
							glowCables > 0 ? (
								<g fill="none" stroke={YEL} strokeLinecap="round" opacity={glowCables}>
									<path d={`M 470,${FLOOR - 50} C 480,${FLOOR - 30} 492,${FLOOR - 30} ${STRIP.x + 12},${FLOOR - 24}`} strokeWidth={6} />
									<path d={`M ${STRIP.x + 70},${FLOOR - 20} C ${STRIP.x + 140},${FLOOR - 6} ${TREE.x - 160},${FLOOR - 4} ${TREE.x - 30},${FLOOR - 40}`} strokeWidth={6} />
									<path d={`M ${STRIP.x + 106},${FLOOR - 22} C ${STRIP.x + 120},${FLOOR - 4} ${STRIP.x + 140},${FLOOR - 4} ${STRIP.x + 150},${FLOOR - 4}`} strokeWidth={6} />
								</g>
							) : null
						}
					/>
				</Layer>
			</Stage16>
			<Chip f={f} at={gar + 4} x={p(TREE.x, 470)[0]} y={p(TREE.x, 470)[1] - 40} text="ГИРЛЯНДА" color="#2e8a4a" size={44} to={heat} />
			<Chip f={f} at={heat + 4} x={p(444, 700)[0]} y={p(444, 700)[1] - 120} text="ОБОГРЕВАТЕЛЬ" color="#e08a2a" size={44} to={ph} />
			<Chip f={f} at={curt + 2} x={p(520, 560)[0] + 60} y={p(520, 560)[1]} text="У САМОЙ ШТОРЫ" color={RED} size={40} to={ph} />
			<Chip f={f} at={ph + 4} x={p(STRIP.x + 176, 800)[0]} y={p(STRIP.x + 176, 800)[1] - 70} text="ТЕЛЕФОН" color="#3a6ad0" size={40} to={one} />
			<Chip f={f} at={one + 6} x={960} y={300} text="ВСЁ — В ОДИН УДЛИНИТЕЛЬ" color={RED} size={54} />
			<Tag f={f} at={0} x={960} y={140} text="ЗИМНИЙ ВЕЧЕР" size={60} to={dress - 4} />
		</AbsoluteFill>
	);
};

// ============================================================ 2. the detector chirps; the battery comes out; to bed =====
// a bone (a shaft and two knobs), the way Чоби's and Гога's bones look
export const Bone: React.FC<{a: [number, number]; b: [number, number]; w: number}> = ({a, b, w}) => (
	<g>
		<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BONE_D} strokeWidth={w + 6} strokeLinecap="round" />
		<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BONE} strokeWidth={w} strokeLinecap="round" />
		{[a, b].map(([cx, cy], k) => (
			<circle key={k} cx={cx} cy={cy} r={w * 0.8} fill={BONE} stroke={BONE_D} strokeWidth={3} />
		))}
	</g>
);
// Гога's bony arm reaching up from below the frame (world units): the palm at (hx, hy); grip 0…1 closes the fingers over
// whatever lies on the palm (the item is drawn between the palm and the fingers)
export const ReachArm: React.FC<{hx: number; hy: number; grip?: number; item?: React.ReactNode}> = ({hx, hy, grip = 0, item}) => (
	<g>
		<Bone a={[hx + 100, hy + 380]} b={[hx + 62, hy + 180]} w={15} />
		<Bone a={[hx + 62, hy + 180]} b={[hx + 4, hy + 18]} w={12} />
		<ellipse cx={hx} cy={hy} rx={25} ry={15} fill={BONE} stroke={BONE_D} strokeWidth={3} />
		{item}
		{[-15, 0, 15].map((dx, k) => {
			const ang = ((k - 1) * 16 * (1 - grip) * Math.PI) / 180;
			const L = 26 - grip * 5;
			const x0 = hx + dx * (1 - grip * 0.25);
			const y0 = hy - 8;
			return (
				<g key={k}>
					<line x1={x0} y1={y0} x2={x0 + Math.sin(ang) * L} y2={y0 - Math.cos(ang) * L} stroke={BONE_D} strokeWidth={15} strokeLinecap="round" />
					<line x1={x0} y1={y0} x2={x0 + Math.sin(ang) * L} y2={y0 - Math.cos(ang) * L} stroke={BONE} strokeWidth={10} strokeLinecap="round" />
					<circle cx={x0 + Math.sin(ang) * L * 0.5} cy={y0 - Math.cos(ang) * L * 0.5} r={4} fill={BONE_D} opacity={0.6} />
				</g>
			);
		})}
		<line x1={hx - 22} y1={hy} x2={hx - 34 + grip * 8} y2={hy - 16} stroke={BONE_D} strokeWidth={15} strokeLinecap="round" />
		<line x1={hx - 22} y1={hy} x2={hx - 34 + grip * 8} y2={hy - 16} stroke={BONE} strokeWidth={10} strokeLinecap="round" />
	</g>
);
export const S02: React.FC = () => {
	const n = 2;
	const f = useCurrentFrame();
	const chirp0 = w(n, 'пищит') - 2;
	const goga = w(n, 'гога') - 6;
	const take = w(n, 'снимает') - 2;
	const pull = w(n, 'вынимает') - 2;
	const yawn = w(n, 'спать') - 6;
	const lie = w(n, 'ложится') - 6;
	const garl = w(n, 'гирлянду') - 6;
	const door = w(n, 'дверь') - 4;
	// the close-up of the detector until the hand has pulled it down, then the hallway
	const cut = Math.max(take + 12, Math.min(take + 22, pull - 4));
	const cam = camPath(
		f,
		[
			[0, {s: 4.2, cx: DET.x, cy: 282}],
			[cut, {s: 2.4, cx: DET.x + 20, cy: 640}, true],
			[lie, {s: 1.0, cx: 960, cy: 540}, true],
			[garl, {s: 1.5, cx: 720, cy: 560}],
			[door, {s: 1.75, cx: 1300, cy: 600}],
		],
		18,
	);
	const chirp = Math.max(0, 1 - Math.abs(f - chirp0) / 7) + Math.max(0, 1 - Math.abs(f - chirp0 - 40) / 7) * (f < goga ? 1 : 0);
	// the close-up: a bony hand comes up from below, takes the detector off the ceiling and pulls it down out of the frame
	const up = interpolate(f, [goga, take + 2], [0, 1], {...clamp, easing: (x) => 1 - (1 - x) ** 3});
	const grip = interpolate(f, [take + 2, take + 7], [0, 1], clamp);
	const down = interpolate(f, [take + 7, take + 20], [0, 1], {...clamp, easing: (x) => x * x});
	const handY = DET.y + 40 + (1 - up) * 330 + down * 360;
	const off = f >= take + 7; // the detector is off the ceiling
	// the hallway: Гога on the floor by the stepladder, the detector in both hands; the battery pops out and falls
	const s = 0.5;
	const gx = DET.x - 6;
	const detY = FLOOR - 410 * s;
	const bt = interpolate(f, [pull + 4, pull + 22], [0, 1], clamp);
	const bx = gx + (HW.x0 + 128 - gx) * bt;
	const by = detY + 10 - Math.sin(bt * Math.PI) * 70 + bt * (FLOOR - 14 - detY - 6);
	const inBed = f >= lie;
	const night = inBed ? interpolate(f, [lie + 4, lie + 18], [0, 1], clamp) : 0;
	const face =
		f >= yawn && f < yawn + 30
			? {eyes: 'narrow', mouth: 'o', brows: 'raised', look: [0, -0.2] as [number, number]}
			: {eyes: 'open', mouth: f >= pull + 6 ? 'smile' : 'flat', brows: 'neutral', look: [0, 0.7] as [number, number]};
	const doorPulse = f >= door ? 0.5 + 0.5 * Math.sin((f - door) / 4) : 0;
	const p = (x: number, y: number) => scr(cam, x, y);
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<g transform={`translate(960,540) scale(${punch(f, cut) * punch(f, lie)}) translate(-960,-540)`}>
					<Layer cam={cam}>
						<Flat
							f={f}
							id="f2"
							night={night}
							garland
							goga={inBed ? {eyes: 'closed'} : null}
							det={off ? 'gone' : 'on'}
							detLed={f < goga ? (f % 30 < 4 ? 'red' : 'off') : 'off'}
							chirp={chirp}
							ladder={!inBed}
							detFloor={inBed}
							battery={inBed || bt >= 1}
							hw={
								f >= cut && !inBed ? (
									<g>
										<You x={gx} y={FLOOR} s={s} f={f} face={face} armR={arm([118, -300], [78, -392])} armL={arm([-118, -300], [-78, -392])} />
										<DetectorBig f={f} x={gx} y={detY} s={0.17} empty={bt > 0} led="off" />
										{bt > 0 && bt < 1 && <Battery x={bx} y={by} s={0.45} ang={bt * 444} />}
									</g>
								) : null
							}
							over={doorPulse > 0 ? <path d={`M ${WB.x1},384 L ${WB.x1 + 150},410 L ${WB.x1 + 150},${FLOOR - 16} L ${WB.x1},${FLOOR}`} fill="none" stroke={YEL} strokeWidth={9} opacity={doorPulse} strokeLinejoin="round" /> : null}
						/>
						{f < cut && up > 0 && <ReachArm hx={DET.x + 4} hy={handY} grip={grip} item={off ? <Detector x={DET.x} y={handY - 40} s={0.7} led="off" f={f} /> : null} />}
					</Layer>
				</g>
			</Stage16>
			<Tag f={f} at={chirp0} x={p(DET.x + 150, 300)[0]} y={p(DET.x + 150, 300)[1]} text="ПИП!" color={YEL} size={64} to={goga - 4} />
			<Chip f={f} at={pull + 4} x={560} y={220} text="БАТАРЕЙКУ — ВОН" color={RED} size={44} to={lie - 2} />
			<Chip f={f} at={garl + 6} x={p(TREE.x, 440)[0]} y={p(TREE.x, 440)[1] - 50} text="ГИРЛЯНДА ГОРИТ" color="#2e8a4a" size={44} to={door} />
			<Chip f={f} at={door + 6} x={p(WB.x1 + 75, 380)[0]} y={p(WB.x1 + 75, 380)[1] - 70} text="ДВЕРЬ НАРАСПАШКУ" color={RED} size={44} />
		</AbsoluteFill>
	);
};

// ============================================================ 3. «Стоп, Гога!» — three mistakes already =====
export const S03: React.FC = () => {
	const n = 3;
	const f = useCurrentFrame();
	const three = w(n, 'три') - 4;
	const cam = {s: 1.0, cx: 1110, cy: 560};
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Flat
						f={f}
						id="f3"
						night={1}
						goga={{eyes: 'closed'}}
						det="gone"
						detFloor
						battery
						over={
							<g>
								<Ring f={f} at={three} x={STRIP.x + 46} y={FLOOR - 20} r={70} n={1} />
								<Ring f={f} at={three + 8} x={HW.x0 + 96} y={FLOOR - 20} r={64} n={2} />
								<Ring f={f} at={three + 16} x={WB.x1 + 74} y={610} r={150} n={3} />
							</g>
						}
					/>
				</Layer>
				<Zzz x={scr(cam, PILLOW.x, PILLOW.y - 90)[0]} y={scr(cam, PILLOW.x, PILLOW.y - 90)[1]} f={f} />
			</Stage16>
			<StopChobi n={n} f={f} at={2} to={len(n) + 30} />
		</AbsoluteFill>
	);
};

// ============================================================ 7. mistake one: the heater draws as much as a kettle =====
const Studio: React.FC<{children: React.ReactNode}> = ({children}) => (
	<Stage16 bg="#1d2440">
		<defs>
			<radialGradient id="studio" cx="0.5" cy="0.45" r="0.7">
				<stop offset="0" stopColor="#3a4878" />
				<stop offset="1" stopColor="#151a30" />
			</radialGradient>
		</defs>
		<rect x={0} y={0} width={1920} height={1080} fill="url(#studio)" />
		<rect x={0} y={800} width={1920} height={280} fill="#11152a" opacity={0.6} />
		{children}
	</Stage16>
);
export const S07: React.FC = () => {
	const n = 7;
	const f = useCurrentFrame();
	const heater = w(n, 'обогреватель') - 6;
	const tok = w(n, 'тока') - 6;
	const kettle = w(n, 'чайник') - 4;
	const only = w(n, 'только') - 4;
	const two = w(n, 'пару') - 4;
	const night = wk(n, 'обогреватель', 1) - 4;
	const all = w(n, 'всю') - 4;
	if (f < heater) {
		const c = camPath(f, [[0, {s: 1.25, cx: 900, cy: 700}], [20, {s: 1.1, cx: 920, cy: 640}]], 60);
		return (
			<AbsoluteFill>
				<Stage16 bg="#c08f5e">
					<Layer cam={c}>
						<StripMacro f={f} id="m7" />
					</Layer>
				</Stage16>
				<Chip f={f} at={8} x={960} y={160} text="ВСЁ В ОДНОМ УДЛИНИТЕЛЕ" color={RED} size={58} />
			</AbsoluteFill>
		);
	}
	const g = f - heater;
	const boil = f >= only ? Math.min(1, (f - only) / 10) * (f < night ? 1 : 0.3) : 0;
	const spin = f >= all ? (f - all) / 18 : 0;
	return (
		<AbsoluteFill>
			<Studio>
				<g transform={`translate(560,650) scale(${pop(g, 0, 12)})`}>
					<Heater x={0} y={0} s={3.2} on f={f} ribs={7} />
				</g>
				<g transform={`translate(1360,650) scale(${pop(g, kettle - heater, 12)})`}>{f >= kettle - 2 && <Kettle x={0} y={0} s={1.9} boil={boil} f={f} />}</g>
				{f >= tok && (
					<g>
						<Bolt x={560} y={150} s={1.3 * pop(f, tok, 10)} />
						{f >= kettle && <Bolt x={1360} y={150} s={1.3 * pop(f, kettle, 10)} />}
					</g>
				)}
				{f >= kettle + 6 && (
					<text x={960} y={420} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={200} fill="#fff" opacity={pop(f, kettle + 6, 10)}>
						=
					</text>
				)}
				{/* the kettle: a couple of minutes; the heater: all night */}
				{f >= two && <Clock x={1250} y={770} r={62} spin={Math.min(2 / 60, (f - two) / 600)} />}
				{f >= all && <Clock x={420} y={770} r={62} spin={spin} color={RED} />}
			</Studio>
			{f >= tok && <Tag f={f} at={tok} x={560} y={90} text="≈ 2000 ВТ" color={YEL} size={50} />}
			{f >= kettle && <Tag f={f} at={kettle + 2} x={1360} y={90} text="≈ 2000 ВТ" color={YEL} size={50} />}
			<Chip f={f} at={two + 4} x={1490} y={770} text="2 МИНУТЫ" color="#3a6ad0" size={46} />
			<Chip f={f} at={all + 4} x={720} y={770} text="ВСЮ НОЧЬ" color={RED} size={52} />
		</AbsoluteFill>
	);
};

// ============================================================ 8. the thin cable heats, melts, sparks — the curtain is right there =====
export const S08: React.FC = () => {
	const n = 8;
	const f = useCurrentFrame();
	const hot = w(n, 'греется') - 10;
	const melt = w(n, 'плавится') - 8;
	const spark = w(n, 'искра') - 4;
	const near = w(n, 'рядом') - 6;
	const curt = w(n, 'штора') - 4;
	const cam = camPath(
		f,
		[
			[0, {s: 1.45, cx: 1330, cy: 720}],
			[melt, {s: 1.5, cx: 1290, cy: 760}],
			[spark - 6, {s: 1.25, cx: 1180, cy: 730}],
			[near, {s: 0.98, cx: 960, cy: 560}],
		],
		16,
	);
	const heat = interpolate(f, [hot, hot + 50], [0, 1], clamp);
	const m = interpolate(f, [melt, melt + 30], [0, 1], clamp);
	const sp = interpolate(f, [spark, spark + 16], [0, 1], clamp);
	const shake = f >= spark && f < spark + 8 ? Math.sin(f * 3) * 8 : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#c08f5e">
				<g transform={`translate(${shake},0)`}>
					<Layer cam={cam}>
						<StripMacro f={f} id="m8" heat={heat} melt={m} spark={sp} />
						{f >= curt && (
							<g opacity={ramp(f, curt, curt + 8)}>
								<path d="M 760,600 C 860,640 870,700 820,760" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" />
								<path d="M 800,740 L 822,772 L 846,736" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="rotate(170 822 760)" />
							</g>
						)}
					</Layer>
				</g>
			</Stage16>
			<Chip f={f} at={hot + 14} x={1180} y={250} text="ГРЕЕТСЯ" color="#e08a2a" size={52} to={spark - 4} />
			<Chip f={f} at={melt + 6} x={1480} y={360} text="ПЛАВИТСЯ" color={RED} size={52} to={spark - 4} />
			<Tag f={f} at={spark + 2} x={1300} y={300} text="ИСКРА!" color={YEL} size={90} to={near + 6} />
			<Chip f={f} at={curt + 2} x={1000} y={520} text="ШТОРА" color={RED} size={60} />
		</AbsoluteFill>
	);
};

// ============================================================ 10. mistake two: the battery =====
export const S10: React.FC = () => {
	const n = 10;
	const f = useCurrentFrame();
	const bat = w(n, 'батарейка') - 4;
	const peep = w(n, 'пищал') - 4;
	const asked = w(n, 'просил') - 4;
	const newb = w(n, 'новую') - 4;
	const chirp = f >= peep ? Math.max(0, 1 - ((f - peep) % 22) / 9) * (f < asked + 30 ? 1 : 0) : 0;
	return (
		<AbsoluteFill>
			<Stage16 bg="#e2cfb0">
				<defs>
					<linearGradient id="ceil10" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#fbfaf7" />
						<stop offset="1" stopColor="#e9e5dc" />
					</linearGradient>
				</defs>
				<rect x={0} y={0} width={1920} height={600} fill="url(#ceil10)" />
				<rect x={0} y={596} width={1920} height={14} fill="#d9d4cc" />
				<g transform={`translate(0,${interpolate(f, [0, 40], [20, 0], clamp)})`}>
					<DetectorBig f={f} x={760} y={300} s={1.2} empty led={f >= peep ? 'blink' : 'off'} chirp={chirp} />
				</g>
				{f >= bat && (
					<g transform={`translate(1460,${620 + Math.sin(f / 14) * 8}) scale(${pop(f, bat, 11)})`}>
						<Battery x={0} y={0} s={3.2} ang={-12} />
					</g>
				)}
				{/* the battery runs low: an empty battery icon */}
				{f >= peep && (
					<g transform={`translate(1460,250) scale(${pop(f, peep, 11)})`}>
						<rect x={-80} y={-40} width={150} height={80} rx={14} fill="none" stroke={INK} strokeWidth={10} />
						<rect x={74} y={-16} width={14} height={32} rx={4} fill={INK} />
						<rect x={-66} y={-26} width={26} height={52} rx={6} fill={RED} opacity={0.6 + 0.4 * Math.sin(f / 3)} />
					</g>
				)}
			</Stage16>
			<Chip f={f} at={bat + 6} x={1460} y={820} text="БАТАРЕЙКА — ВЫНУТА" color={RED} size={46} to={newb} />
			<Plaque f={f} at={asked + 2} x={760} y={700} text="«ПИП» = ЗАМЕНИ БАТАРЕЙКУ" color={YEL} size={46} />
			<Chip f={f} at={newb + 4} x={1460} y={820} text="✓ НУЖНА НОВАЯ" color="#3aa86a" size={50} />
		</AbsoluteFill>
	);
};

// ============================================================ 11. in deep sleep a smell does not wake you — a beep does =====
export const S11: React.FC = () => {
	const n = 11;
	const f = useCurrentFrame();
	const deep = w(n, 'глубоком') - 6;
	const smell = w(n, 'запахов') - 6;
	const burnt = w(n, 'гари') - 6;
	const wake = w(n, 'разбудить') - 4;
	const beep = w(n, 'писк') - 4;
	const woke = wk(n, 'разбудит', 1) - 2;
	const cam = {s: 2.2, cx: 1620, cy: 600};
	const up = f >= woke;
	return (
		<AbsoluteFill>
			<Stage16 bg="#151a2c">
				<Layer cam={cam}>
					<Flat
						f={f}
						id="f11"
						night={1}
						goga={up ? {eyes: 'wide', mouth: 'o', brows: 'raised', look: [-0.6, -0.4]} : {eyes: 'closed'}}
						det="gone"
						over={f >= smell ? <Wisps x={1440} y={560} f={f} n={9} dx={320} dy={20} s={1.5} o={Math.min(1, (f - smell) / 12) * (up ? 0.4 : 1)} /> : null}
					/>
				</Layer>
				{!up && <Zzz x={scr(cam, PILLOW.x + 30, PILLOW.y - 120)[0]} y={scr(cam, PILLOW.x + 30, PILLOW.y - 120)[1]} f={f} s={1.8} />}
				{f >= beep && (
					<g>
						<FireDefs />
						<DetectorBig f={f} x={360} y={330} s={0.45} led="blink" scream={1} />
					</g>
				)}
				{up && (
					<text x={scr(cam, PILLOW.x, 520)[0]} y={scr(cam, PILLOW.x, 520)[1]} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={150} fill={YEL} stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`rotate(-8 ${scr(cam, PILLOW.x, 520)[0]} ${scr(cam, PILLOW.x, 520)[1]})`}>
						!
					</text>
				)}
			</Stage16>
			{/* deep sleep: slow waves */}
			{f >= deep && f < beep && (
				<div style={{position: 'absolute', right: 40, top: 40, width: 420, background: 'rgba(10,12,20,0.82)', borderRadius: 18, padding: '10px 18px', transform: `scale(${pop(f, deep, 11)})`, transformOrigin: 'right top'}}>
					<div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 26, color: '#cfe4ff', letterSpacing: 2}}>ГЛУБОКИЙ СОН</div>
					<svg width={384} height={70} viewBox="0 0 384 70">
						<path d={`M 0,35 ${Array.from({length: 48}, (_, i) => `L ${i * 8},${35 + Math.sin(i / 2.2 - f / 9) * 26}`).join(' ')}`} stroke="#7fd0ff" strokeWidth={4} fill="none" />
					</svg>
				</div>
			)}
			<Chip f={f} at={burnt + 4} x={700} y={330} text="ЗАПАХ ГАРИ" color="#6a6a76" size={48} to={beep - 2} />
			<Chip f={f} at={wake + 2} x={700} y={430} text="✕ НЕ БУДИТ" color={RED} size={48} to={beep - 2} />
			<Chip f={f} at={beep + 6} x={700} y={420} text="ПИСК" color={RED} size={56} />
			<Chip f={f} at={woke + 2} x={700} y={520} text="✓ БУДИТ" color="#3aa86a" size={56} />
			<Vig k={0.35} />
		</AbsoluteFill>
	);
};
