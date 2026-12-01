// «5 человек, которые пережили невозможное» — the fifth story (the one from the start): Лариса Савицкая, the Amur
// region, 24 August 1981. 44 (back to the beginning: the opening plays backwards; the Amur region), 45 (Лариса, 20, and
// her husband Владимир coming back from their honeymoon; they sit in the tail of the An-24), 46 (5 220 m: the Tu-16
// hits them; the plane comes apart), 47 (she remembers a film she saw — «Чудеса ещё случаются»), 49 (the piece falls
// for about eight minutes into a birch grove; the branches soften the blow), 50 (she comes to among the wreckage; a
// broken spine; of everyone in the two planes only she is alive), 51 (she stays by the wreckage — it can be seen from
// above), 52 (found on the third day: «живая»). And 55: the five of them, side by side — scared, hurt, one small step
// after another.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../anim';
import {An24, CabinView, CloudField, CloudSea, Debris, Heli, HeliTop, SeatRow, SkyBox, TailPiece, Tu16, WindLines} from './air';
import {Big, Chip, Flash, GREEN, HEAVY, INK, lin, Memory, NameTag, Plaque, RED, rnd, shake, sm, Stage16, Stopwatch, StoryCard, Xray, YEL} from './kit';
import {BigBirch, BirchGrove, Jungle, RiverFront, RiverWater} from './land';
import {Climber, P, Sitting} from './people';
import {Desert, Glacier} from './rock';
import {Barge} from './sea';
import {S01} from './s1';
import {SHOTS} from './timeline';
import {w} from './voice';
import {WaterBody, WaterFront, Sky} from './kit';

const len = (n: number) => SHOTS[n - 1].duration;
const E = Easing.inOut(Easing.sin);
const AN_SEAT = {c: '#6f7f92', d: '#56657a'};

// ============================================================ 44. back to the story from the start: Amur region, 24 August 1981 =====
export const S44: React.FC = () => {
	const n = 44;
	const f = useCurrentFrame();
	const rew = Math.min(w(n, 'история') + 20, 60);
	const back = f < rew;
	// the opening plays backwards; it skips the white flash of the hit (so the rewind does not blink)
	const hit1 = w(1, 'бомбардировщик') + 14;
	const raw = Math.round(interpolate(f, [0, rew], [len(1) - 10, 30], clamp));
	const target = raw >= hit1 - 1 && raw <= hit1 + 10 ? hit1 - 2 : raw;
	const cf = f - rew;
	return (
		<AbsoluteFill>
			{back && (
				<AbsoluteFill>
					<Sequence from={f - target} layout="none">
						<S01 />
					</Sequence>
					{/* the tape rewinding: scan lines, a tint, the ◀◀ sign */}
					<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 2px, transparent 2px, transparent 6px)'}} />
					<AbsoluteFill style={{background: '#3a5aa8', opacity: 0.18, mixBlendMode: 'multiply'}} />
					<div style={{position: 'absolute', left: 80, top: 70, fontFamily: HEAVY, fontWeight: 900, fontSize: 80, color: '#fff', textShadow: '4px 4px 0 #12141c'}}>◀◀</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: ((f * 37) % 1080) - 20, height: 30, background: 'rgba(255,255,255,0.18)'}} />
				</AbsoluteFill>
			)}
			{!back && <StoryCard f={cf} n={5} place="amur" name="АМУРСКАЯ ОБЛАСТЬ" date="24.08.1981" pinAt={w(n, 'амурская') - rew} dateAt={w(n, 'двадцать') - rew} out={len(n) - rew - 2} zoom={2.6} />}
			{f >= rew - 3 && f < rew + 5 && <AbsoluteFill style={{background: '#fff', opacity: 1 - Math.abs(f - rew) / 5}} />}
		</AbsoluteFill>
	);
};

// ============================================================ 45. Лариса, 20, and her husband Владимир — back from their honeymoon; in the tail of an An-24 =====
export const S45: React.FC = () => {
	const n = 45;
	const f = useCurrentFrame();
	const lar = w(n, 'лариса') - 4;
	const vl = w(n, 'владимиром') - 4;
	const honey = w(n, 'свадебного') - 6;
	const tail = w(n, 'хвосте') - 10;
	const cut = f >= tail;
	return (
		<AbsoluteFill>
			<Stage16 bg="#dfe3e6">
				{!cut && (
					<g>
						<CabinView id="z6s45" f={f} seatC={AN_SEAT.c} seatD={AN_SEAT.d} side={2} />
						<SeatRow x={560} y={1010} s={1.45} n={2} c={AN_SEAT.c} d={AN_SEAT.d}>
							<Sitting who="larisa" id="z6s45l" x={-75} y={-40} scale={0.5} face={{eyes: 'happy', mouth: 'smile', look: [0.6, 0]}} armR={{target: [90, -330], bend: -1}} />
							<Sitting who="vladimir" id="z6s45v" x={75} y={-40} scale={0.42} face={{eyes: 'open', mouth: 'smile', look: [-0.6, 0]}} armL={{target: [-120, -420], bend: 1}} />
						</SeatRow>
						{f >= honey &&
							[0, 1, 2, 3].map((k) => {
								const t = ((f - honey + k * 16) % 64) / 64;
								return (
									<path
										key={k}
										d="M 0,-10 C -20,-34 -50,-6 0,28 C 50,-6 20,-34 0,-10 Z"
										fill="#e8455a"
										opacity={1 - t}
										transform={`translate(${480 + k * 50 + Math.sin(f / 9 + k) * 20},${560 - t * 260}) scale(${0.8 + t * 0.6})`}
									/>
								);
							})}
					</g>
				)}
				{cut && (
					<g>
						<SkyBox id="z6s45s" kind="high" />
						<CloudSea y={900} dx={f * 4} />
						<g transform="translate(980,520)">
							<An24 f={f} s={2.5} />
							<ellipse cx={-215 * 2.5} cy={-8} rx={150} ry={110} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 14" opacity={lin(f, tail + 8, tail + 20)} />
							{[0, 1].map((k) => (
								<circle key={k} cx={(-224 + k * 22) * 2.5} cy={-18 * 2.5} r={12} fill={k ? '#3a2a20' : '#4a2e1e'} opacity={lin(f, tail + 14, tail + 24)} />
							))}
						</g>
					</g>
				)}
			</Stage16>
			{!cut && <NameTag f={f} at={lar} x={451} y={420} name="ЛАРИСА САВИЦКАЯ" sub="20 ЛЕТ, СТУДЕНТКА" color="#d8505a" size={40} />}
			{!cut && <NameTag f={f} at={vl} x={670} y={300} name="ВЛАДИМИР" sub="МУЖ" color="#3a3f4a" size={38} />}
			{!cut && <Chip f={f} at={honey} x={1400} y={260} text="💍 СВАДЕБНОЕ ПУТЕШЕСТВИЕ" color="#e8455a" size={44} />}
			{cut && <Chip f={f} at={tail + 20} x={440} y={300} text="ХВОСТ" color={RED} size={56} />}
			{cut && <Chip f={f} at={w(n, 'ан') - 4} x={1380} y={200} text="АН-24" color="#2f6fb8" size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 46. at 5 220 m the Tu-16 hits them; the plane comes apart =====
export const S46: React.FC = () => {
	const n = 46;
	const f = useCurrentFrame();
	const tu = w(n, 'врезается') - 16;
	const hit = w(n, 'бомбардировщик') + 8;
	const inside = w(n, 'самолёт') - 4;
	const t = Math.max(0, f - hit);
	const AX = 860;
	const AY = 520;
	const [shx, shy] = shake(f, hit, 1.6, 30);
	const tuT = interpolate(f, [tu, hit], [0, 1], clamp);
	const tuX = 2300 - (2300 - (AX + 30)) * tuT - t * 10;
	const tuY = -280 + (AY - 60 + 280) * tuT + t * 6;
	const parts = t > 0;
	const tear = lin(f, inside, inside + 10);
	return (
		<AbsoluteFill>
			<Stage16 bg="#5fa3e6">
				{f < inside && (
					<g transform={`translate(${shx},${shy})`}>
						<SkyBox id="z6s46" kind="high" />
						<CloudField dx={f * 3} n={6} y0={60} y1={560} s={0.55} seed={5} op={0.9} />
						<CloudSea y={880} dx={f * 7} />
						<g transform={`translate(${AX},${AY + Math.sin(f / 18) * 6})`}>
							<An24
								f={f}
								s={1}
								broken={parts}
								front={parts ? {dx: 1.4 * t, dy: 0.012 * t * t, rot: t * 0.5} : undefined}
								tail={parts ? {dx: -1.2 * t, dy: 0.014 * t * t, rot: -t * 0.7} : undefined}
								wing={parts ? {dx: -2.4 * t, dy: -1.6 * t, rot: t * 2} : undefined}
							/>
						</g>
						<Debris f={f} x={AX + 20} y={AY - 30} t={t / 40} n={16} seed={8} spread={1.5} />
						{f >= tu && (
							<g transform={`translate(${tuX},${tuY}) rotate(-24)`}>
								<Tu16 s={0.95} />
							</g>
						)}
					</g>
				)}
				{f >= inside && (
					<g>
						<CabinView id="z6s46c" f={f * 3} seatC={AN_SEAT.c} seatD={AN_SEAT.d} side={2} empty shake={[Math.sin(f * 2.1) * 8, Math.cos(f * 1.7) * 6]} />
						{/* the roof is torn away: the sky comes in */}
						<path
							d={`M -100,-100 L 2020,-100 L 2020,${120 + tear * 260} ${Array.from({length: 14}, (_, i) => `L ${2020 - i * 160},${100 + tear * 240 + (i % 2 ? 60 : -30)}`).join(' ')} L -100,${180 + tear * 220} Z`}
							fill="#3f86d8"
							stroke="#8a96a8"
							strokeWidth={14}
							strokeLinejoin="bevel"
						/>
						<CloudField dx={f * 20} n={5} y0={-100} y1={300} s={0.5} seed={9} op={tear} />
						<WindLines f={f} k={0.7} up={false} speed={90} />
						<Debris f={f} x={960} y={300} t={((f - inside) % 40) / 30} n={14} seed={(f - inside) / 40} spread={2.4} />
						<SeatRow x={560} y={1010} s={1.45} n={2} c={AN_SEAT.c} d={AN_SEAT.d}>
							<Sitting
								who="larisa"
								id="z6s46l"
								x={-75}
								y={-40}
								scale={0.5}
								face={{eyes: 'wide', mouth: 'open', brows: 'worried', look: [0, -0.7]}}
								armL={{target: [-160, -520], bend: 1}}
								armR={{target: [90, -360], bend: -1}}
								headTilt={Math.sin(f) * 3}
							/>
						</SeatRow>
					</g>
				)}
			</Stage16>
			{f >= hit - 30 && f < inside && <NameTag f={f} at={hit - 30} x={Math.min(1700, tuX)} y={Math.max(120, tuY - 90)} name="ТУ-16" sub="БОМБАРДИРОВЩИК" color={RED} size={38} />}
			{f >= hit && f < hit + 8 && f < inside && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - (f - hit) / 8)}} />}
			{f >= inside && <Chip f={f} at={inside + 6} x={1380} y={760} text="РАЗВАЛИВАЕТСЯ" color={RED} size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 47. she remembers a film she saw — «Чудеса ещё случаются» =====
export const S47: React.FC = () => {
	const n = 47;
	const f = useCurrentFrame();
	const mem = w(n, 'вспоминает') - 6;
	const title = w(n, 'чудеса') - 8;
	const pm = pop(f, mem, 16);
	return (
		<AbsoluteFill>
			<Stage16 bg="#5fa3e6">
				<SkyBox id="z6s47" kind="high" />
				<CloudField dx={f * 20} n={6} s={0.7} seed={21} />
				<WindLines f={f} k={0.6} up={false} speed={90} />
				<P
					who="larisa"
					id="z6s47l"
					x={430}
					y={1700}
					scale={1.25}
					face={{eyes: f >= mem ? 'closed' : 'wide', mouth: 'tight', brows: 'worried', look: [0, -0.5]}}
					headTilt={Math.sin(f / 3) * 2}
					armL={{target: [-200, -640], bend: 1}}
					armR={{target: [200, -640], bend: -1}}
				/>
				<Memory id="z6s47m" x={1260} y={460} w={1040} h={680} p={pm} tail={[560, 340]}>
					{/* the cinema: the screen with a jungle and a falling plane, the rows of seats in front */}
					<rect x={-560} y={-400} width={1120} height={800} fill="#2a2030" />
					<rect x={-380} y={-280} width={760} height={420} fill="#e8f0d8" />
					<g transform="translate(-380,-280) scale(0.396)">
						<Jungle id="z6s47j" f={f} ground={980} seed={4} />
					</g>
					<g transform={`translate(${40 - lin(f, mem, len(n)) * 80},${-200 + lin(f, mem, len(n)) * 160}) rotate(${-20 + f})`}>
						<rect x={-40} y={-24} width={80} height={48} rx={10} fill="#5a6a8a" />
					</g>
					{f >= title && (
						<g transform={`translate(0,${-40}) scale(${pop(f, title, 12)})`}>
							<rect x={-330} y={-60} width={660} height={120} rx={16} fill="#12141c" opacity={0.85} />
							<text x={0} y={18} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={54} fill="#ffd34a">
								«ЧУДЕСА ЕЩЁ СЛУЧАЮТСЯ»
							</text>
						</g>
					)}
					{Array.from({length: 3}).map((_, r) => Array.from({length: 9}).map((_, i) => <circle key={`${r}-${i}`} cx={-480 + i * 120 + (r % 2) * 60} cy={250 + r * 70} r={36} fill="#140e18" />))}
				</Memory>
			</Stage16>
			{pm > 0.3 && <NameTag f={f} at={mem + 10} x={1260} y={150} name="ФИЛЬМ В КИНО" color="#8a6a44" size={40} />}
		</AbsoluteFill>
	);
};

// ============================================================ 49. the piece falls for about eight minutes — into a birch grove; the branches soften the blow =====
export const S49: React.FC = () => {
	const n = 49;
	const f = useCurrentFrame();
	const fall = w(n, 'падает') - 4;
	const eight = w(n, 'восьми') - 6;
	const grove = w(n, 'берёзовую') - 30;
	const hit = w(n, 'рощу') + 4;
	const soft = w(n, 'ветки') - 4;
	const pg = sm(f, grove, hit);
	const landed = f >= hit;
	const [sx, sy] = shake(f, hit, 1.3, 26);
	const mins = Math.min(8, lin(f, fall, hit) * 8);
	const py = landed ? 640 : 420 + pg * 220;
	return (
		<AbsoluteFill>
			<Stage16 bg="#5fa3e6">
				<g transform={`translate(${sx},${sy})`}>
					<SkyBox id="z6s49" kind="high" />
					{!landed && <CloudField dx={f} dy={-f * 28 * (1 - pg)} n={8} s={0.8} seed={23} op={1 - pg} />}
					{/* the grove rises from below */}
					<g transform={`translate(0,${(1 - pg) * 900})`}>
						<BirchGrove id="z6s49g" f={f} ground={980} sky={false} />
					</g>
					{!landed && <WindLines f={f} k={0.5 * (1 - pg)} speed={80} />}
					<g transform={`translate(${940},${py}) rotate(${landed ? 8 : -14 + Math.sin(f / 22) * 10})`}>
						<TailPiece s={1.05}>
							<g transform="translate(70,40)">
								<SeatRow n={1} s={0.62} c={AN_SEAT.c} d={AN_SEAT.d}>
									<Sitting who="larisa" id="z6s49l" x={0} y={-40} scale={0.34} face={{eyes: 'closed', mouth: 'tight', brows: 'worried'}} armL={{target: [-120, -480], bend: 1}} armR={{target: [120, -480], bend: -1}} />
								</SeatRow>
							</g>
						</TailPiece>
					</g>
					{pg > 0.6 && (
						<g transform={`translate(0,${(1 - pg) * 900})`}>
							<BigBirch x={640} y={1060} h={720} bend={landed ? Math.min(30, (f - hit) * 3) * Math.exp(-(f - hit) / 30) : 0} broken={landed ? 1 : 0} />
							<BigBirch x={1300} y={1080} h={760} bend={landed ? -Math.min(30, (f - hit) * 3) * Math.exp(-(f - hit) / 30) : 0} />
						</g>
					)}
					{landed &&
						Array.from({length: 18}).map((_, i) => {
							const t = Math.min(1, (f - hit) / 50);
							return (
								<ellipse
									key={i}
									cx={940 + (rnd(i) - 0.5) * 700 * t}
									cy={600 - 200 * t + 400 * t * t * rnd(i + 3)}
									rx={12}
									ry={7}
									fill={i % 2 ? '#9ac04f' : '#c8d86a'}
									opacity={1 - t * 0.8}
									transform={`rotate(${f * 8 + i * 30} ${940 + (rnd(i) - 0.5) * 700 * t} ${600 - 200 * t})`}
								/>
							);
						})}
				</g>
				{f >= eight && !landed && (
					<g transform={`translate(1560,330) scale(${pop(f, eight, 12) * 0.9})`}>
						<Stopwatch x={0} y={0} r={120} t={mins / 8.0001} label={`≈ ${Math.floor(mins)} МИН`} color={RED} />
					</g>
				)}
			</Stage16>
			{!landed && f >= grove + 20 && <Chip f={f} at={grove + 20} x={480} y={240} text="🌳 БЕРЁЗОВАЯ РОЩА" color={GREEN} size={48} />}
			{landed && <Chip f={f} at={soft} x={960} y={190} text="ВЕТКИ СМЯГЧИЛИ УДАР" color={GREEN} size={56} />}
		</AbsoluteFill>
	);
};

// the wreck in the grove: the tail section lying on the ground, Лариса beside it
const Wreck: React.FC<{f: number; id: string; face: React.ComponentProps<typeof P>['face']; shelter?: number; armR?: React.ComponentProps<typeof P>['armR']}> = ({f, id, face, shelter = 0, armR}) => (
	<g>
		<BirchGrove id={`${id}g`} f={f} ground={800} seed={3} />
		<g transform="translate(1180,800) rotate(10)">
			<TailPiece s={1.25} />
		</g>
		<Debris f={0} x={1000} y={790} t={0.7} n={12} seed={31} spread={1.4} />
		{shelter > 0 && (
			<g opacity={shelter}>
				<path d="M 470,800 L 620,600 L 800,800 Z" fill="#7f8fa2" />
				<path d="M 620,600 L 800,800 L 760,800 L 620,640 Z" fill="#5f6f82" />
			</g>
		)}
		<SeatRow x={760} y={850} s={0.82} n={1} c={AN_SEAT.c} d={AN_SEAT.d}>
			<Sitting who="larisa" id={`${id}l`} x={0} y={-40} scale={0.56} face={face} armL={{target: [-120, -330], bend: 1}} armR={armR ?? {target: [120, -330], bend: -1}} />
		</SeatRow>
	</g>
);

// ============================================================ 50. she comes to among the wreckage; a broken spine; of both planes only she is alive =====
export const S50: React.FC = () => {
	const n = 50;
	const f = useCurrentFrame();
	const wake = w(n, 'приходит');
	const spine = w(n, 'сломан') - 4;
	const all = w(n, 'всех') - 6;
	const only = w(n, 'только') - 4;
	return (
		<AbsoluteFill>
			<Stage16 bg="#7cbbe8">
				<Wreck f={f} id="z6s50" face={{eyes: f >= wake + 8 ? 'open' : 'closed', mouth: 'tight', brows: 'worried', look: [Math.sin(f / 20) * 0.6, 0]}} />
				<Xray x={1560} y={360} p={pop(f, spine, 12) * (1 - lin(f, all - 6, all + 4))} part="spine" crack={lin(f, spine + 8, spine + 24)} label="ПОЗВОНОЧНИК" s={0.85} />
			</Stage16>
			{f >= all && (
				<div style={{position: 'absolute', left: 960, top: 260, transform: `translate(-50%,-50%) scale(${pop(f, all, 12)})`, display: 'flex', gap: 26, alignItems: 'center'}}>
					<div style={{background: 'rgba(14,16,24,0.9)', color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 50, padding: '12px 30px', borderRadius: 18, whiteSpace: 'nowrap'}}>✈ АН-24 + ✈ ТУ-16</div>
					{f >= only && (
						<div
							style={{
								transform: `scale(${pop(f, only, 12)})`,
								background: GREEN,
								color: '#fff',
								fontFamily: HEAVY,
								fontWeight: 900,
								fontSize: 64,
								padding: '8px 30px',
								borderRadius: 18,
								border: '6px solid #fff',
								whiteSpace: 'nowrap',
							}}
						>
							ЖИВА 1
						</div>
					)}
				</div>
			)}
		</AbsoluteFill>
	);
};

// ============================================================ 51. she stays by the wreckage — rightly: it can be seen from above, they will search =====
export const S51: React.FC = () => {
	const n = 51;
	const f = useCurrentFrame();
	const stay = w(n, 'уходит') - 6;
	const right = w(n, 'правильно') - 4;
	const above = w(n, 'видно') - 16;
	const aerial = f >= above;
	const z = interpolate(f, [above, above + 40], [2.6, 1], {...clamp, easing: E});
	return (
		<AbsoluteFill>
			<Stage16 bg="#7cbbe8">
				{!aerial && <Wreck f={f} id="z6s51" shelter={lin(f, stay, stay + 20)} face={{eyes: 'open', mouth: 'tight', brows: 'neutral', look: [0.6, -0.3]}} />}
				{aerial && (
					<g transform={`translate(960,540) scale(${z}) translate(-960,-540)`}>
						<rect x={-200} y={-200} width={2320} height={1500} fill="#4a7a3a" />
						{Array.from({length: 120}).map((_, i) => {
							const x = rnd(i) * 2100 - 90;
							const y = rnd(i + 200) * 1200 - 60;
							const dx = x - 960;
							const dy = y - 540;
							if (dx * dx + dy * dy < 160 * 160) return null;
							return <circle key={i} cx={x} cy={y} r={60 + rnd(i + 7) * 50} fill={i % 3 ? '#8ab84a' : '#6a9a3a'} />;
						})}
						<ellipse cx={960} cy={540} rx={170} ry={130} fill="#9aba5a" />
						{/* the wreck: bright metal in the clearing */}
						<g transform="translate(960,540) rotate(20)">
							<rect x={-90} y={-24} width={180} height={48} rx={20} fill="#f4f6f8" />
							<rect x={-110} y={-8} width={40} height={16} fill="#2f6fb8" />
							<circle cx={0} cy={0} r={130} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.4 + 0.4 * Math.sin(f / 4)} />
						</g>
						<HeliTop x={-200 + (f - above) * 9} y={260} s={0.7} ang={14} f={f} c="#e88a2e" />
					</g>
				)}
			</Stage16>
			{!aerial && <Chip f={f} at={stay} x={1400} y={230} text="НЕ УХОДИТ ОТ ОБЛОМКОВ" color={INK} size={46} />}
			{!aerial && f >= right && <Chip f={f} at={right} x={1400} y={340} text="✓ ПРАВИЛЬНО" color={GREEN} size={52} />}
			{aerial && <Chip f={f} at={above + 26} x={960} y={200} text="ОБЛОМКИ ВИДНО СВЕРХУ" color={GREEN} size={56} />}
		</AbsoluteFill>
	);
};

// ============================================================ 52. found only on the third day: the rescuers can't believe their eyes — alive =====
export const S52: React.FC = () => {
	const n = 52;
	const f = useCurrentFrame();
	const found = w(n, 'находят') - 6;
	const res = w(n, 'спасатели') - 6;
	const alive = w(n, 'живая') - 2;
	const hx = interpolate(f, [0, found + 40], [2300, 1500], {...clamp, easing: E});
	const hy = interpolate(f, [0, found + 40], [80, 300], {...clamp, easing: E});
	const walk = sm(f, found + 30, res + 10);
	return (
		<AbsoluteFill>
			<Stage16 bg="#7cbbe8">
				<Wreck
					f={f}
					id="z6s52"
					shelter={1}
					face={{eyes: f >= res + 20 ? 'open' : 'narrow', mouth: f >= alive ? 'smile' : 'tight', brows: 'worried', look: [0.8, -0.2]}}
					armR={f >= res + 20 ? {target: [160, -620], bend: -1} : undefined}
				/>
				<g transform={`translate(${hx},${hy})`}>
					<Heli f={f} s={0.8} kind="mi8" />
				</g>
				{[0, 1].map((k) => (
					<P
						key={k}
						who="rescuer"
						id={`z6s52r${k}`}
						x={2100 - walk * (760 - k * 160)}
						y={860 + k * 20}
						scale={0.42}
						walk={walk > 0 && walk < 1 ? f / 4 : undefined}
						face={{eyes: f >= res + 10 ? 'wide' : 'open', mouth: f >= res + 10 ? 'o' : 'flat', brows: f >= res + 10 ? 'raised' : 'neutral', look: [-0.8, 0]}}
					/>
				))}
			</Stage16>
			<Chip f={f} at={found} x={700} y={190} text="ТРЕТИЙ ДЕНЬ" color={RED} size={56} to={res - 4} />
			<Chip f={f} at={res} x={700} y={190} text="НЕ ВЕРЯТ СВОИМ ГЛАЗАМ" color={INK} size={50} to={alive - 4} />
			<Big f={f} at={alive} text="ЖИВАЯ!" y={300} size={170} color="#7cf09a" />
		</AbsoluteFill>
	);
};

// ============================================================ 55. not superheroes; scared and hurt; each took the next small step — and didn't give up =====
const PANELS = 5;
const PW = 1920 / PANELS;
const Panel: React.FC<{i: number; f: number; t: number; step: number; dim: number; children: React.ReactNode; cx: number}> = ({i, t, dim, children, cx}) => {
	const y = (1 - t) * 1100;
	return (
		<svg x={i * PW} y={y} width={PW} height={1080} viewBox={`${cx - PW / 2} 0 ${PW} 1080`} overflow="hidden">
			{children}
			{dim > 0 && <rect x={cx - PW} y={0} width={PW * 2} height={1080} fill="#1a1020" opacity={dim * 0.3} />}
		</svg>
	);
};
export const S55: React.FC = () => {
	const n = 55;
	const f = useCurrentFrame();
	const ins = [0, 1, 2, 3, 4].map((i) => 4 + i * 9);
	const scared = w(n, 'страшно') - 4;
	const step = w(n, 'следующий') - 6;
	const never = w(n, 'сдавался') - 8;
	const dim = lin(f, scared, scared + 10) * (1 - lin(f, step - 6, step + 6));
	const st = sm(f, step, step + 40);
	const tOf = (i: number) => sm(f, ins[i], ins[i] + 16);
	const fear = f >= scared && f < step;
	return (
		<AbsoluteFill style={{background: '#12141c'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
				<Panel i={0} f={f} t={tOf(0)} step={st} dim={dim} cx={960}>
					<Jungle id="z6s55a" f={f} dx={st * 60} ground={null} seed={10} />
					<RiverWater id="z6s55ar" f={f} wl={760} />
					<P who="juliane" id="z6s55j" x={960 + st * 30} y={1060} scale={0.6} walk={st > 0 && st < 1 ? f / 4 : undefined} face={{eyes: 'open', mouth: fear ? 'tight' : 'flat', brows: 'worried', sweat: fear ? 1 : 0}} />
					<RiverFront f={f} wl={760} k={0.6} />
				</Panel>
				<Panel i={1} f={f} t={tOf(1)} step={st} dim={dim} cx={960}>
					<Sky id="z6s55b" tone="grey" h={680} sun={null} f={f} />
					<WaterBody id="z6s55bw" f={f} wl={640} tone="cold" x0={0} x1={1920} />
					<g transform={`translate(${1000 - st * 40},680)`}>
						<Barge s={1.25} f={f} flag={false}>
							{[0, 1, 2, 3].map((k) => (
								<P
									key={k}
									who={(['ziganshin', 'poplavsky', 'kryuchkovsky', 'fedotov'] as const)[k]}
									id={`z6s55s${k}`}
									x={-70 + k * 46}
									y={-74}
									scale={0.22}
									face={{eyes: 'narrow', mouth: 'tight', brows: 'worried', stubble: true}}
									armL={{target: [-200, -650], bend: 1}}
									armR={{target: [200, -650], bend: -1}}
								/>
							))}
						</Barge>
					</g>
					<WaterFront f={f} wl={640} tone="cold" k={0.5} x0={0} x1={1920} />
				</Panel>
				<Panel i={2} f={f} t={tOf(2)} step={st} dim={dim} cx={960}>
					<Glacier id="z6s55c" f={f} dx={st * 60} />
					<Climber
						x={880 + st * 60}
						y={820}
						s={1.3}
						coat="#d8452e"
						coatD="#b8382a"
						hat="#2e6fd8"
						pants="#2a3a5a"
						face="pain"
						broken
						limbs={{body: 78, head: -20, armF: [120 + Math.sin(f / 5) * 25 * (st > 0 && st < 1 ? 1 : 0.2), -40], armB: [100, -30], legF: [-70, 10], legB: [-85, -10]}}
					/>
				</Panel>
				<Panel i={3} f={f} t={tOf(3)} step={st} dim={dim} cx={960}>
					<Desert id="z6s55d" dx={st * 60} hz={600} />
					<P
						who="aron"
						id="z6s55r"
						x={960 + st * 30}
						y={1000}
						scale={0.55}
						walk={st > 0 && st < 1 ? f / 4 : undefined}
						backpack
						armL={{target: [40, -700], bend: 1}}
						itemL={<ellipse cx={0} cy={18} rx={40} ry={44} fill="#f4f2ea" />}
						face={{eyes: 'narrow', mouth: 'tight', brows: 'worried', sweat: fear ? 1 : 0}}
					/>
				</Panel>
				<Panel i={4} f={f} t={tOf(4)} step={st} dim={dim} cx={1000}>
					<BirchGrove id="z6s55e" f={f} ground={800} seed={3} />
					<g transform="translate(1180,800) rotate(10)">
						<TailPiece s={1.25} />
					</g>
					<SeatRow x={930} y={880} s={0.9} n={1} c={AN_SEAT.c} d={AN_SEAT.d}>
						<Sitting
							who="larisa"
							id="z6s55l"
							x={0}
							y={-40}
							scale={0.56}
							face={{eyes: 'open', mouth: fear ? 'tight' : 'flat', brows: 'worried', look: [0.5, -0.3], sweat: fear ? 1 : 0}}
							armL={{target: [-120, -330], bend: 1}}
							armR={{target: [120, -330], bend: -1}}
						/>
					</SeatRow>
				</Panel>
				{[1, 2, 3, 4].map((i) => (
					<rect key={i} x={i * PW - 4} y={0} width={8} height={1080} fill="#12141c" />
				))}
			</svg>
			<Chip f={f} at={w(n, 'супергероями') - 6} x={960} y={150} text="НЕ СУПЕРГЕРОИ" color={INK} size={54} to={scared - 4} />
			<Chip f={f} at={scared} x={960} y={150} text="СТРАШНО И БОЛЬНО" color="#5a4a6a" size={54} to={step - 6} />
			<Chip f={f} at={step} x={960} y={150} text="ШАГ ЗА ШАГОМ →" color={GREEN} size={56} to={never - 4} />
			<Big f={f} at={never} text="НЕ СДАВАЛИСЬ" y={420} size={130} color="#ffffff" />
		</AbsoluteFill>
	);
};
export const _S5 = {RED, Plaque};
