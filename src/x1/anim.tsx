// «Факты» — the animated bits, where the picture acts out what the voice says: Клеопатра-туристка с чемоданом делает
// селфи у пирамид, вомбат идёт и роняет кубики, выдры спят на воде и держатся за лапки (и плот из выдр сверху),
// кусочек сахара в сотни миллионов тонн проламывает стол, телефон с поиском «это правда?». All the frames are
// fact-local (the old timeline) and come from the scene (k(…) in scenes.tsx).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {armAngles, Person, type ArmPose, type Face} from '../components/Person';
import EMOJI from './emoji.json';
import {Emo, FONT, c01, ease, sp} from './kit';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t));
export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		{children}
	</svg>
);

const EM = EMOJI as Record<string, {body: string; w: number; h: number}>;
// an emoji inside an svg, centred on (x, y), s px wide
export const EmoG: React.FC<{n: string; x: number; y: number; s: number; op?: number; rot?: number}> = ({n, x, y, s, op = 1, rot = 0}) => {
	const e = EM[n];
	if (!e || s <= 0) return null;
	return (
		<g transform={`rotate(${rot} ${x} ${y})`} opacity={op}>
			<svg x={x - s / 2} y={y - s / 2} width={s} height={s} viewBox={`0 0 ${e.w} ${e.h}`} overflow="visible" dangerouslySetInnerHTML={{__html: e.body}} />
		</g>
	);
};

// ------------------------------------------------------------------------------------------------ Клеопатра -----
const hw = 76; // the mom kind's head (Person.tsx)
const hh = 98;
const SHY = -780; // her shoulders (body units, the feet at 0,0)
const HAIR = '#15100d';
const GOLD = '#f3c437';
const GOLD_D = '#b98a16';
const LAPIS = '#2453c2';
const CARNELIAN = '#c8452c';
const SKIN = '#d39a6a';
// the straight black hair down to the shoulders (behind the face), with a gap for the neck
const CLEO_BACK = (
	<path
		d={`M ${-1.2 * hw},${-0.1 * hh} C ${-1.28 * hw},${-1.55 * hh} ${1.28 * hw},${-1.55 * hh} ${1.2 * hw},${-0.1 * hh} L ${1.27 * hw},${1.2 * hh} L ${0.36 * hw},${1.2 * hh} L ${0.36 * hw},${0.7 * hh} L ${-0.36 * hw},${0.7 * hh} L ${-0.36 * hw},${1.2 * hh} L ${-1.27 * hw},${1.2 * hh} Z`}
		fill={HAIR}
	/>
);
// the blunt bangs, the locks along the cheeks, the gold diadem with the cobra
const CLEO_FRONT = (
	<g>
		<path d={`M ${-1.14 * hw},${-0.28 * hh} C ${-1.24 * hw},${-1.5 * hh} ${1.24 * hw},${-1.5 * hh} ${1.14 * hw},${-0.28 * hh} L ${0.98 * hw},${-0.36 * hh} L ${-0.98 * hw},${-0.36 * hh} Z`} fill={HAIR} />
		<path d={`M ${-1.15 * hw},${-0.4 * hh} L ${-0.84 * hw},${-0.4 * hh} L ${-0.8 * hw},${1.1 * hh} L ${-1.22 * hw},${1.18 * hh} Z`} fill={HAIR} />
		<path d={`M ${1.15 * hw},${-0.4 * hh} L ${0.84 * hw},${-0.4 * hh} L ${0.8 * hw},${1.1 * hh} L ${1.22 * hw},${1.18 * hh} Z`} fill={HAIR} />
		<path d={`M ${-1.16 * hw},${-0.52 * hh} Q 0,${-1.02 * hh} ${1.16 * hw},${-0.52 * hh}`} stroke={GOLD_D} strokeWidth={0.16 * hh} fill="none" strokeLinecap="round" />
		<path d={`M ${-1.16 * hw},${-0.52 * hh} Q 0,${-1.02 * hh} ${1.16 * hw},${-0.52 * hh}`} stroke={GOLD} strokeWidth={0.1 * hh} fill="none" strokeLinecap="round" />
		<path d={`M 0,${-0.7 * hh} C ${-0.2 * hw},${-0.84 * hh} ${-0.16 * hw},${-1.12 * hh} 0,${-1.2 * hh} C ${0.16 * hw},${-1.12 * hh} ${0.2 * hw},${-0.84 * hh} 0,${-0.7 * hh} Z`} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
		<circle cx={0} cy={-0.9 * hh} r={0.07 * hw} fill={CARNELIAN} />
		<circle cx={-1.0 * hw} cy={1.16 * hh} r={0.13 * hw} fill="none" stroke={GOLD} strokeWidth={5} />
		<circle cx={1.0 * hw} cy={1.16 * hh} r={0.13 * hw} fill="none" stroke={GOLD} strokeWidth={5} />
	</g>
);
// the broad collar (gold, lapis, carnelian), the gold belt and its sash
const CLEO_TORSO = (
	<g>
		{(
			[
				[114, GOLD],
				[98, LAPIS],
				[82, GOLD],
				[66, CARNELIAN],
				[52, GOLD],
			] as [number, string][]
		).map(([r, c]) => (
			<path key={r} d={`M ${-r},${SHY - 8} A ${r} ${r * 0.8} 0 0 0 ${r},${SHY - 8} Z`} fill={c} />
		))}
		<path d={`M -40,${SHY - 8} A 40 32 0 0 0 40,${SHY - 8} Z`} fill={SKIN} />
		<rect x={-128} y={-472} width={256} height={24} rx={6} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
		<path d="M -18,-450 L 18,-450 L 26,-250 L -26,-250 Z" fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
	</g>
);
export const Cleo: React.FC<{id: string; x: number; y: number; s: number; f: number; walk?: number; face?: Face; armL?: ArmPose; armR?: ArmPose; itemL?: React.ReactNode; tilt?: number}> = (p) => (
	<Person
		kind="mom"
		id={p.id}
		x={p.x}
		y={p.y}
		scale={p.s}
		colors={{top: '#f7f2e6', topDark: '#dfd5bf', shoes: GOLD, hair: HAIR, skin: SKIN}}
		hem={0.95}
		plain
		noHair
		headBack={CLEO_BACK}
		headFront={CLEO_FRONT}
		torsoFront={CLEO_TORSO}
		face={p.face}
		armL={p.armL}
		armR={p.armR}
		itemL={p.itemL}
		walk={p.walk}
		breathe={p.f}
		headTilt={p.tilt}
	/>
);
// her phone, the back with the camera towards us (hand-local units)
const PHONE = (
	<g>
		<rect x={-32} y={-60} width={64} height={120} rx={12} fill="#23262d" stroke="#4a4f59" strokeWidth={5} />
		<circle cx={-12} cy={-40} r={9} fill="#5b8def" />
		<circle cx={-12} cy={-40} r={4} fill="#0d1a33" />
	</g>
);
// a red suitcase on wheels beside her (body units: its handle where her right hand is, (246, −466))
const Suitcase: React.FC<{roll: number}> = ({roll}) => (
	<g>
		<rect x={226} y={-470} width={8} height={170} fill="#9aa3ad" />
		<rect x={258} y={-470} width={8} height={170} fill="#9aa3ad" />
		<rect x={214} y={-480} width={64} height={18} rx={8} fill="#4a4f59" />
		<rect x={180} y={-310} width={132} height={290} rx={22} fill="#e2574c" stroke="#b33f36" strokeWidth={6} />
		{[-250, -170, -90].map((yy) => (
			<rect key={yy} x={186} y={yy} width={120} height={6} fill="#b33f36" opacity={0.5} />
		))}
		<circle cx={222} cy={-205} r={22} fill="#ffd60a" />
		<rect x={250} y={-140} width={44} height={30} rx={6} fill="#5ad1ff" transform="rotate(-10 272 -125)" />
		{[205, 287].map((wx) => (
			<g key={wx} transform={`translate(${wx},-10) rotate(${roll})`}>
				<circle r={16} fill="#2b2d33" />
				<rect x={-3} y={-13} width={6} height={26} fill="#666" />
			</g>
		))}
	</g>
);

// she walks in from the right with her suitcase (from tIn − 18), stops, smiles on «туристка», lifts the phone and
// takes a selfie with the pyramids on «сфоткаться» (the flash and the photo are drawn by the scene / SelfiePhoto)
export const CleoTourist: React.FC<{tIn: number; tTour: number; tSnap: number}> = ({tIn, tTour, tSnap}) => {
	const f = useCurrentFrame();
	const W0 = tIn - 18;
	const W1 = tIn + 32;
	if (f < W0) return null;
	const S = 0.55;
	const FEET = 862;
	const t = c01((f - W0) / (W1 - W0));
	const x = lerp(2250, 1230, ease(t));
	const walking = f < W1;
	const raise = sm((f - (tSnap - 10)) / 10);
	const A = armAngles('mom', -1, [-290, -1030]);
	const armL: ArmPose | undefined = raise > 0 ? {shoulder: lerp(6, A.shoulder, raise), elbow: lerp(-4, A.elbow, raise)} : undefined;
	const happy = f >= tTour;
	const face: Face = raise > 0.5 ? {eyes: 'happy', mouth: 'grin', look: [-0.6, -0.5]} : happy ? {eyes: 'happy', mouth: 'smile'} : {eyes: 'open', mouth: 'smile', look: walking ? [-0.6, 0] : [0, 0]};
	const roll = ((2250 - x) / (16 * S)) * (180 / Math.PI);
	return (
		<Svg>
			<ellipse cx={x + 60 * S} cy={FEET + 4} rx={190 * S} ry={14} fill="#000" opacity={0.16} />
			<g transform={`translate(${x},${FEET}) scale(${S})`}>
				<Suitcase roll={-roll} />
			</g>
			<Cleo id="cleo" x={x} y={FEET} s={S} f={f} walk={walking ? (f - W0) * 0.42 : undefined} face={face} armL={armL} armR={{target: [246, -466]}} itemL={raise > 0.15 ? PHONE : undefined} tilt={-7 * raise} />
		</Svg>
	);
};

// the selfie she took: a phone with the photo (the pyramid behind her, a grin), pops up on the right
export const SelfiePhoto: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const k = sp(f, at, 150);
	return (
		<div style={{position: 'absolute', left: 1625 - 165, top: 420 - 290, width: 330, height: 580, transform: `rotate(6deg) scale(${k})`, borderRadius: 46, background: '#15171c', boxShadow: '0 18px 0 rgba(0,0,0,0.3)', padding: 14, boxSizing: 'border-box'}}>
			<svg width={302} height={552} viewBox="0 0 302 552" style={{display: 'block'}}>
				<defs>
					<linearGradient id="selfieSky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#ffd38f" />
						<stop offset="100%" stopColor="#f59f55" />
					</linearGradient>
					<clipPath id="selfieClip">
						<rect width={302} height={552} rx={34} />
					</clipPath>
				</defs>
				<g clipPath="url(#selfieClip)">
					<rect width={302} height={552} fill="url(#selfieSky)" />
					<circle cx={252} cy={92} r={30} fill="#fff3c4" />
					<rect y={400} width={302} height={152} fill="#e8c178" />
					<path d="M -30,402 L 104,160 L 238,402 Z" fill="#f0c063" />
					<path d="M 104,160 L 238,402 L 132,402 Z" fill="#c98f3c" />
					<Cleo id="cleoSelfie" x={190} y={262 + 903 * 0.5} s={0.5} f={f} face={{eyes: 'happy', mouth: 'grin'}} tilt={-8} armL={{target: [-330, -1150]}} />
					<rect x={12} y={14} width={236} height={34} rx={17} fill="rgba(0,0,0,0.35)" />
					<text x={26} y={38} fontFamily={FONT} fontWeight={800} fontSize={18} fill="#fff">
						Гиза · 30 г. до н. э.
					</text>
				</g>
			</svg>
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- вомбат -----
export const Cube3: React.FC<{x: number; y: number; s: number; rot?: number; c?: [string, string, string]}> = ({x, y, s, rot = 0, c = ['#8a5a2b', '#6b4420', '#a0703c']}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s / 40}) translate(-20,-21)`}>
		<path d="M20 4 L36 12 L20 20 L4 12 Z" fill={c[2]} />
		<path d="M4 12 L20 20 L20 38 L4 30 Z" fill={c[0]} />
		<path d="M36 12 L20 20 L20 38 L36 30 Z" fill={c[1]} />
	</g>
);
// the wombat of the still picture (viewBox 140 × 100, facing left), with its legs stepping
export const WombatBody: React.FC<{ph: number}> = ({ph}) => {
	const leg = (lx: number, a: number, c: string) => <rect x={lx} y={76} width={16} height={22} rx={6} fill={c} transform={`rotate(${Math.sin(a) * 24} ${lx + 8} 78)`} />;
	return (
		<g>
			{leg(54, ph + Math.PI, '#5a4230')}
			{leg(114, ph, '#5a4230')}
			<ellipse cx={80} cy={64} rx={54} ry={32} fill="#8b6b4a" />
			<ellipse cx={88} cy={54} rx={40} ry={15} fill="#9c7b58" opacity={0.55} />
			{leg(44, ph, '#6e523a')}
			{leg(104, ph + Math.PI, '#6e523a')}
			<circle cx={36} cy={54} r={28} fill="#9c7b58" />
			<ellipse cx={22} cy={30} rx={8} ry={10} fill="#7a5c40" />
			<ellipse cx={44} cy={27} rx={8} ry={10} fill="#7a5c40" />
			<ellipse cx={17} cy={60} rx={13} ry={10} fill="#2b1e14" />
			<circle cx={30} cy={46} r={3.6} fill="#111" />
			<circle cx={46} cy={46} r={3.6} fill="#111" />
			<circle cx={31} cy={45} r={1.2} fill="#fff" />
			<circle cx={47} cy={45} r={1.2} fill="#fff" />
		</g>
	);
};
// it walks in from the right and across (from … to), and on every frame of `drops` a cube falls out behind it; the
// drops from index `pile` on are tossed back onto one heap
const PILE = [
	[0, 0],
	[84, 0],
	[168, 0],
	[42, 1],
	[126, 1],
	[84, 2],
];
export const WombatWalk: React.FC<{from: number; to: number; drops: number[]; pile?: number}> = ({from, to, drops, pile = 99}) => {
	const f = useCurrentFrame();
	if (f < from) return null;
	const k = 4; // px per unit: 560 px long
	const GROUND = 720;
	const xAt = (t: number) => lerp(1780, 700, c01((t - from) / (to - from)));
	const x = xAt(f);
	const walking = f < to;
	const ph = (f - from) * 0.5;
	const squat = Math.max(0, ...drops.map((d) => (f >= d - 4 && f < d + 6 ? Math.sin(((f - d + 4) / 10) * Math.PI) : 0)));
	const bob = walking ? -Math.abs(Math.sin(ph)) * 7 : 0;
	const G = 2.2;
	return (
		<Svg>
			{drops
				.filter((d) => f >= d)
				.map((d, i) => {
					const x0 = xAt(d) + 62 * k;
					const y0 = GROUND - 32 * k;
					const land = GROUND - 38;
					const tf = Math.sqrt((2 * (land - y0)) / G);
					const t = f - d;
					if (i >= pile) {
						const [dx, row] = PILE[(i - pile) % PILE.length];
						const tx = xAt(drops[pile]) + 62 * k + 40 + dx;
						const ty = GROUND - 38 - row * 72;
						const u = Math.min(1, t / 12);
						const settle = t > 12 ? -Math.max(0, Math.sin((t - 12) / 4) * 10 * Math.exp(-(t - 12) / 5)) : 0;
						return (
							<g key={i}>
								{row === 0 && <ellipse cx={tx} cy={GROUND + 2} rx={40} ry={8} fill="#000" opacity={0.15 * u} />}
								<Cube3 x={lerp(x0, tx, u)} y={lerp(y0, ty, u) - Math.sin(u * Math.PI) * 90 + settle} s={90 * Math.min(1, 0.4 + t / 4)} rot={(1 - u) * 40} />
							</g>
						);
					}
					const y = t < tf ? y0 + 0.5 * G * t * t : land - Math.max(0, Math.sin((t - tf) / 4) * 16 * Math.exp(-(t - tf) / 5));
					return (
						<g key={i}>
							<ellipse cx={x0 + Math.min(t, tf) * 1.5} cy={GROUND + 2} rx={40} ry={8} fill="#000" opacity={0.15 * c01((t - tf + 4) / 4)} />
							<Cube3 x={x0 + Math.min(t, tf) * 1.5} y={y} s={90 * Math.min(1, 0.4 + t / 4)} rot={t < tf ? t * 5 : 0} />
						</g>
					);
				})}
			<ellipse cx={x + 10} cy={GROUND + 4} rx={230} ry={18} fill="#000" opacity={0.18} />
			<g transform={`translate(${x - 70 * k},${GROUND - 98 * k + bob}) scale(${k}) translate(70,98) scale(1,${1 - squat * 0.07}) translate(-70,-98)`}>
				<WombatBody ph={walking ? ph : 0} />
			</g>
		</Svg>
	);
};

// --------------------------------------------------------------------------------------------------- выдры -----
// one sea otter asleep on its back (from the side), head to the left; paw 0…1 — a front paw reaches out past its head
export const Otter: React.FC<{x: number; y: number; s: number; flip?: boolean; paw?: number; f: number; ph?: number}> = ({x, y, s, flip, paw = 0, f, ph = 0}) => {
	const bob = Math.sin(f / 14 + ph) * 7;
	const rot = Math.sin(f / 14 + ph + 0.8) * 2.5;
	const px = lerp(-64, -206, paw);
	const py = lerp(-46, -74, paw);
	return (
		<g transform={`translate(${x},${y + bob}) rotate(${flip ? -rot : rot}) scale(${flip ? -s : s},${s})`}>
			<path d="M 96,-6 Q 170,-26 198,2 Q 168,16 96,18 Z" fill="#4e2f1a" />
			<ellipse cx={120} cy={-44} rx={14} ry={26} fill="#4e2f1a" transform="rotate(-25 120 -44)" />
			<ellipse cx={94} cy={-50} rx={13} ry={24} fill="#5a371f" transform="rotate(-10 94 -50)" />
			<ellipse cx={0} cy={0} rx={120} ry={42} fill="#6b4226" />
			<ellipse cx={-10} cy={-16} rx={98} ry={24} fill="#8c5a35" />
			<ellipse cx={-36} cy={-40} rx={13} ry={10} fill="#3d2414" />
			<path d={`M -72,-30 Q ${(px - 72) / 2},${Math.min(py, -46) - 26} ${px},${py}`} stroke="#6b4226" strokeWidth={22} fill="none" strokeLinecap="round" />
			<circle cx={px} cy={py} r={14} fill="#3d2414" />
			<circle cx={-128} cy={-22} r={46} fill="#7a4b2b" />
			<ellipse cx={-136} cy={-36} rx={36} ry={30} fill="#dcb892" />
			<circle cx={-152} cy={-66} r={10} fill="#5a371f" />
			<circle cx={-112} cy={-70} r={10} fill="#5a371f" />
			<path d="M -160,-44 q 7,6 14,0" stroke="#2a1a10" strokeWidth={4} fill="none" strokeLinecap="round" />
			<path d="M -132,-48 q 7,6 14,0" stroke="#2a1a10" strokeWidth={4} fill="none" strokeLinecap="round" />
			<ellipse cx={-158} cy={-26} rx={9} ry={6} fill="#2a1a10" />
			<path d="M -158,-20 q 0,8 -8,10 M -158,-20 q 0,8 8,10" stroke="#2a1a10" strokeWidth={3} fill="none" strokeLinecap="round" />
		</g>
	);
};
// the sea in front of them: a wavy band over the lower half of the otters
export const Sea: React.FC<{y: number; f: number}> = ({y, f}) => {
	const pts = Array.from({length: 41}, (_, i) => {
		const x = -60 + i * 51;
		return `${x},${(y + Math.sin(x / 95 + f / 10) * 10 + Math.sin(x / 41 - f / 7) * 4).toFixed(1)}`;
	});
	return (
		<g>
			<path d={`M ${pts.join(' L ')} L 1980,1140 L -60,1140 Z`} fill="#2186d0" opacity={0.88} />
			<path d={`M ${pts.join(' L ')}`} stroke="#bfe8ff" strokeWidth={8} fill="none" opacity={0.8} />
		</g>
	);
};
export const Zzz: React.FC<{x: number; y: number; at: number; f: number}> = ({x, y, at, f}) => (
	<>
		{[0, 1, 2].map((i) => {
			const t = ((f - at - i * 14) % 42) / 42;
			if (f < at + i * 14 || t < 0) return null;
			return (
				<text key={i} x={x + t * 50 + i * 8} y={y - t * 110} fontFamily={FONT} fontWeight={900} fontSize={50 + i * 10} fill="#fff" opacity={Math.sin(t * Math.PI)} stroke="#0b3a66" strokeWidth={5} paintOrder="stroke">
					z
				</text>
			);
		})}
	</>
);
// two otters asleep head to head; the current pulls them apart, then they hold paws (tHold)
export const OttersHold: React.FC<{at: number; tSleep: number; tCur: number; tHold: number}> = ({at, tSleep, tCur, tHold}) => {
	const f = useCurrentFrame();
	const k = sp(f, at, 140);
	const hold = sm((f - tHold) / 12);
	const apart = 46 * sm((f - tCur) / 22) * (1 - hold);
	const S = 1.6;
	const W = 612;
	return (
		<Svg>
			<g transform={`translate(0,${(1 - Math.min(1, k)) * 260})`}>
				<Otter x={960 - 200 * S - 12 - apart} y={W} s={S} flip paw={hold} f={f} />
				<Otter x={960 + 200 * S + 12 + apart} y={W} s={S} paw={hold} f={f} ph={0.5} />
				{f >= tSleep && <Zzz x={960 - 150} y={W - 150} at={tSleep} f={f} />}
				<Sea y={W + 8} f={f} />
			</g>
		</Svg>
	);
};
// an otter from above, asleep on its back, head up; its paws out to both sides (to hold the neighbours')
const OtterTop: React.FC<{x: number; y: number; s: number; rot: number; k: number}> = ({x, y, s, rot, k}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * k})`}>
		<path d="M -14,104 Q 0,170 14,104 Z" fill="#4e2f1a" />
		<ellipse cx={-24} cy={112} rx={14} ry={24} fill="#4e2f1a" />
		<ellipse cx={24} cy={112} rx={14} ry={24} fill="#4e2f1a" />
		{[-1, 1].map((d) => (
			<g key={d}>
				<path d={`M ${d * 30},-46 Q ${d * 58},-58 ${d * 72},-40`} stroke="#6b4226" strokeWidth={22} fill="none" strokeLinecap="round" />
				<circle cx={d * 72} cy={-40} r={13} fill="#3d2414" />
			</g>
		))}
		<ellipse cx={0} cy={10} rx={50} ry={108} fill="#6b4226" />
		<ellipse cx={0} cy={0} rx={34} ry={80} fill="#8c5a35" />
		<circle cx={0} cy={-108} r={44} fill="#7a4b2b" />
		<ellipse cx={0} cy={-100} rx={34} ry={30} fill="#dcb892" />
		<circle cx={-32} cy={-138} r={10} fill="#5a371f" />
		<circle cx={32} cy={-138} r={10} fill="#5a371f" />
		<path d="M -22,-108 q 7,6 14,0 M 8,-108 q 7,6 14,0" stroke="#2a1a10" strokeWidth={4} fill="none" strokeLinecap="round" />
		<ellipse cx={0} cy={-90} rx={9} ry={6} fill="#2a1a10" />
	</g>
);
// the raft: otters side by side holding paws, seen from above, drifting on the ripples
export const OtterRaft: React.FC<{at: (i: number) => number; n: number}> = ({at, n}) => {
	const f = useCurrentFrame();
	const S = 1.15;
	const step = 150 * S;
	return (
		<Svg>
			{[0, 1, 2].map((i) => {
				const t = ((f + i * 30) % 90) / 90;
				return <ellipse key={i} cx={960} cy={560} rx={420 + t * 420} ry={230 + t * 230} fill="none" stroke="#bfe8ff" strokeWidth={6} opacity={0.5 * (1 - t)} />;
			})}
			<g transform={`translate(960,560) rotate(${Math.sin(f / 50) * 5}) translate(-960,-560)`}>
				{Array.from({length: n}, (_, i) => {
					const t0 = at(i);
					if (f < t0) return null;
					return <OtterTop key={i} x={960 + (i - (n - 1) / 2) * step} y={560 + Math.sin(f / 16 + i) * 8} s={S} rot={Math.sin(f / 18 + i * 1.3) * 4} k={Math.min(1.08, sp(f, t0, 170))} />;
				})}
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- сахар -----
// the cube that weighs hundreds of millions of tons: it cracks the floor (tTon); the table with a cup of tea comes in
// (tTea); a small cube falls into the cup — and the cup, the table and the floor give way (tHit)
export const SugarSmash: React.FC<{B: number; tTon: number; tTea: number; tHit: number}> = ({B, tTon, tTea, tHit}) => {
	const f = useCurrentFrame();
	const FLOOR = 660;
	const SUGAR: [string, string, string] = ['#e9ecef', '#cfd4da', '#ffffff'];
	const crack = ease((f - tTon) / 10);
	const sink = 18 * crack;
	const shake = (f >= tTon && f < tTon + 12 ? Math.sin(f * 2.1) * (tTon + 12 - f) * 0.7 : 0) + (f >= tHit && f < tHit + 22 ? Math.sin(f * 2.3) * (tHit + 22 - f) * 1.3 : 0);
	const big = sp(f, B, 160);
	const table = sp(f, tTea, 170);
	const hit = f >= tHit;
	const tb = Math.max(0, f - tHit);
	const fall = hit ? Math.min(42, tb * 4 + tb * tb * 0.25) * (1 - Math.exp(-tb / 2)) : 0;
	const tDrop = tHit - 14;
	const yDrop = f < tHit ? 110 + 0.5 * 3.2 * Math.max(0, f - tDrop) ** 2 : 424 + tb * 24 + tb * tb * 1.6;
	const through = hit && yDrop > FLOOR - 30;
	const hole = hit ? ease((f - tHit - 7) / 6) : 0;
	return (
		<Svg>
			<g transform={`translate(${shake},${shake * 0.4})`}>
				<rect x={-200} y={FLOOR} width={2320} height={600} fill="#04463a" />
				<rect x={-200} y={FLOOR} width={2320} height={10} fill="#0a5c4c" />
				{crack > 0 &&
					[
						[-1, 0.2],
						[-1, -0.25],
						[1, 0.15],
						[1, -0.3],
					].map(([d, a], i) => (
						<path key={i} d={`M ${560 + d * 90},${FLOOR + 2} l ${d * 70 * crack},${(26 + a * 40) * crack} l ${d * 60 * crack},${(10 - a * 30) * crack} l ${d * 50 * crack},${(20 + a * 30) * crack}`} stroke="#021f1a" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					))}
				{f >= B && <Cube3 x={560} y={FLOOR - 127 + sink} s={300 * Math.min(1.08, big)} c={SUGAR} rot={f >= tTon && f < tTon + 8 ? Math.sin(f * 3) * 2 : 0} />}
				{/* the table with the cup of tea; its top breaks in two on the hit */}
				{f >= tTea && (
					<g transform={`translate(1400,${FLOOR}) scale(${Math.min(1.06, table)}) translate(-1400,${-FLOOR})`}>
						<rect x={1186} y={526} width={22} height={FLOOR - 526} fill="#5a3418" />
						<rect x={1592} y={526} width={22} height={FLOOR - 526} fill="#5a3418" />
						<g transform={`rotate(${fall} 1180 520)`}>
							<rect x={1160} y={506} width={hit ? 236 : 480} height={24} rx={6} fill="#8a5428" />
						</g>
						{hit && (
							<g transform={`rotate(${-fall} 1620 520)`}>
								<rect x={1404} y={506} width={236} height={24} rx={6} fill="#8a5428" />
							</g>
						)}
						{!hit && <EmoG n="hot-beverage" x={1400} y={432} s={170} />}
					</g>
				)}
				{/* the little cube falls into the cup and on through everything */}
				{hole > 0 && (
					<g>
						<ellipse cx={1400} cy={FLOOR + 10} rx={70 * hole} ry={16 * hole} fill="#000" opacity={0.85} />
						{[-1, 1].map((d) => (
							<path key={d} d={`M ${1400 + d * 60 * hole},${FLOOR + 10} l ${d * 50 * hole},${18 * hole} l ${d * 40 * hole},${-6 * hole}`} stroke="#021f1a" strokeWidth={6} fill="none" strokeLinecap="round" />
						))}
					</g>
				)}
				{f >= tDrop && !through && <Cube3 x={1400} y={yDrop} s={86} c={SUGAR} rot={f * 6} />}
				{hit &&
					tb < 40 &&
					Array.from({length: 10}, (_, i) => {
						const a = -Math.PI * (0.15 + (0.7 * i) / 9);
						const v = 14 + (i % 3) * 5;
						const px = 1400 + Math.cos(a) * v * tb;
						const py = 440 + Math.sin(a) * v * tb + 0.9 * tb * tb;
						return i % 2 ? (
							<path key={i} d={`M ${px},${py} l 18,6 l -8,16 Z`} fill="#ffffff" stroke="#9fb4c8" strokeWidth={2} transform={`rotate(${tb * 20 + i * 40} ${px} ${py})`} />
						) : (
							<circle key={i} cx={px} cy={py} r={9} fill="#8a4b1c" />
						);
					})}
				{hit && tb < 14 && <EmoG n="collision" x={1400} y={470} s={300 * (0.6 + tb / 20)} op={1 - tb / 14} />}
			</g>
		</Svg>
	);
};

// -------------------------------------------------------------------------------------- телефон с поиском -----
// a phone pops up (at), «это правда?» is typed into the search (typeAt … typeEnd), the results come, then a green tick
export const SearchPhone: React.FC<{x: number; y: number; at: number; typeAt: number; typeEnd: number; okAt: number}> = ({x, y, at, typeAt, typeEnd, okAt}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const k = sp(f, at, 160);
	const q = 'это правда?';
	const n = Math.round(q.length * c01((f - typeAt) / Math.max(1, typeEnd - typeAt)));
	const caret = Math.floor(f / 8) % 2 === 0 && f < okAt;
	const ok = f >= okAt ? sp(f, okAt, 200) : 0;
	return (
		<div style={{position: 'absolute', left: x - 170, top: y - 300, width: 340, height: 600, borderRadius: 48, background: '#15171c', padding: 16, boxSizing: 'border-box', transform: `rotate(-4deg) scale(${k})`, boxShadow: '0 18px 0 rgba(0,0,0,0.3)'}}>
			<div style={{width: '100%', height: '100%', borderRadius: 34, background: '#f4f6fa', position: 'relative', overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 16, right: 16, top: 38, height: 66, borderRadius: 33, background: '#fff', boxShadow: '0 3px 10px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#222'}}>
					<span>{q.slice(0, n)}</span>
					{caret && <span style={{width: 3, height: 34, background: '#3b6fd6', marginLeft: 2}} />}
				</div>
				{[0, 1, 2, 3].map((i) =>
					f >= typeEnd + 4 + i * 4 ? <div key={i} style={{position: 'absolute', left: 26, top: 140 + i * 64, width: 250 - (i % 2) * 70, height: 22, borderRadius: 11, background: '#d5dbe5'}} /> : null,
				)}
				{ok > 0 && <Emo n="check-mark-button" x={154} y={440} s={180 * ok} noPop />}
			</div>
		</div>
	);
};
