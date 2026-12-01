// «5 человек, которые пережили невозможное» — the real people of the five stories, drawn as the channel's flat people
// (src/components/Person.tsx): Джулиана Кёпке, her mum and dad; the four soldiers of the barge in quilted jackets and
// ушанки; Джо Симпсон and Саймон Йейтс; Арон Ралстон; Лариса Савицкая and Владимир; the lumberjacks, the Dutch
// family, the rescuers. Plus: a person sitting (on a seat or the ground, the legs drawn in front), and a small side-on
// figure for the climbers (climbing, hanging, crawling).
import React from 'react';
import {type ArmPose, type Colors, type Face, type Kind, Person, type PersonProps, SPECS} from '../components/Person';

type Preset = {kind: Kind; colors: Colors} & Partial<PersonProps>;
export const WHO = {
	juliane: {kind: 'girl', colors: {top: '#8cc6e8', topDark: '#f0c09c', pants: '#f0c09c', shoes: '#c9a46a', hair: '#d9ad62', skin: '#f0c09c'}, plain: true, apron: '#8cc6e8'},
	maria: {kind: 'mom', colors: {top: '#5f8a6a', topDark: '#4f7a5a', hair: '#8a6a4a', shoes: '#5a3a2a'}, plain: true},
	hans: {kind: 'dad', colors: {top: '#c8b88a', topDark: '#b0a070', pants: '#6a5a40', shoes: '#4a3a2a', hair: '#6a5a4a', skin: '#ecc09c'}, plain: true, kneePatch: false, moustache: '#6a5a4a'},
	ziganshin: {
		kind: 'dad',
		colors: {top: '#4b5236', topDark: '#3e4430', pants: '#3e4430', shoes: '#2a2420', hair: '#1e1814', skin: '#e3b088'},
		quilt: true,
		plain: true,
		kneePatch: false,
		boots: '#2a2420',
		hat: {type: 'ushanka', color: '#5a5f48', band: '#8a7a64'},
	},
	poplavsky: {
		kind: 'dad',
		colors: {top: '#4b5236', topDark: '#3e4430', pants: '#3e4430', shoes: '#2a2420', hair: '#8a6a3a', skin: '#f0c4a0'},
		quilt: true,
		plain: true,
		kneePatch: false,
		boots: '#2a2420',
		hat: {type: 'ushanka', color: '#5a5f48', band: '#9a8a70'},
	},
	kryuchkovsky: {
		kind: 'dad',
		colors: {top: '#4b5236', topDark: '#3e4430', pants: '#3e4430', shoes: '#2a2420', hair: '#4a3020', skin: '#eab892'},
		quilt: true,
		plain: true,
		kneePatch: false,
		boots: '#2a2420',
		hat: {type: 'ushanka', color: '#5a5f48', band: '#7a6a54'},
	},
	fedotov: {
		kind: 'dad',
		colors: {top: '#4b5236', topDark: '#3e4430', pants: '#3e4430', shoes: '#2a2420', hair: '#b08a4a', skin: '#f2c8a6'},
		quilt: true,
		plain: true,
		kneePatch: false,
		boots: '#2a2420',
		hat: {type: 'ushanka', color: '#5a5f48', band: '#8a7a64'},
	},
	joe: {kind: 'dad', colors: {top: '#d8452e', topDark: '#b8382a', pants: '#2a3a5a', shoes: '#5a4a3a', hair: '#6a4a2a', skin: '#efc29e'}, plain: true, kneePatch: false, knit: '#2e6fd8'},
	simon: {kind: 'dad', colors: {top: '#2e6fd8', topDark: '#2458b0', pants: '#3a3a3a', shoes: '#5a4a3a', hair: '#3a2a1a', skin: '#efc29e'}, plain: true, kneePatch: false, knit: '#e8b030'},
	aron: {kind: 'dad', colors: {top: '#3c8a9a', topDark: '#2f6f7c', pants: '#a08a60', shoes: '#6a4a2a', hair: '#5a3a22', skin: '#e9b892'}, plain: true, kneePatch: false},
	larisa: {kind: 'mom', colors: {top: '#d8505a', topDark: '#b8404a', hair: '#4a2e1e', shoes: '#5a2a2a', skin: '#f2c3a0'}, plain: true},
	vladimir: {kind: 'dad', colors: {top: '#e8e2d4', topDark: '#d0c8b8', pants: '#3a3f4a', shoes: '#22252b', hair: '#3a2a20', skin: '#ecbe98'}, plain: true, kneePatch: false},
	logger1: {kind: 'dad', colors: {top: '#c86a3a', topDark: '#a8582e', pants: '#4a4a3a', shoes: '#3a2a1a', hair: '#1a1414', skin: '#c08a62'}, plain: true, kneePatch: false},
	logger2: {kind: 'dad', colors: {top: '#8a9a5a', topDark: '#6e7c48', pants: '#3a3a4a', shoes: '#3a2a1a', hair: '#221a16', skin: '#b67e58'}, plain: true, kneePatch: false},
	logger3: {kind: 'dad', colors: {top: '#e8e0c8', topDark: '#d0c8b0', pants: '#5a4a3a', shoes: '#3a2a1a', hair: '#1a1414', skin: '#c89068'}, plain: true, kneePatch: false},
	dutchDad: {kind: 'dad', colors: {top: '#e8a030', topDark: '#c8862a', pants: '#3a4a5a', shoes: '#4a3a2a', hair: '#d8b870', skin: '#f2c8a6'}, plain: true, kneePatch: false, backpack: true},
	dutchMom: {kind: 'mom', colors: {top: '#3a8ac8', topDark: '#2f72a8', hair: '#c89858', shoes: '#4a3a2a', skin: '#f2c8a6'}, plain: true, hem: 0.62},
	dutchSon: {kind: 'son', colors: {top: '#e8452e', topDark: '#c8382a', pants: '#3a4a5a', shoes: '#f2f0ea', hair: '#e8c878', skin: '#f6cba8'}},
	rescuer: {
		kind: 'dad',
		colors: {top: '#e8782e', topDark: '#c8642a', pants: '#3e4430', shoes: '#2a2420', hair: '#3a2a20', skin: '#e9b892'},
		plain: true,
		kneePatch: false,
		hat: {type: 'peak', color: '#3e4430', band: '#3e4430'},
	},
	medic: {kind: 'dad', colors: {top: '#f2f2ee', topDark: '#d8d8d0', pants: '#5a6a7a', shoes: '#2a2420', hair: '#6a4a2a', skin: '#ecbe98'}, plain: true, kneePatch: false},
} satisfies Record<string, Preset>;
export type Who = keyof typeof WHO;

export type PProps = Omit<PersonProps, 'kind' | 'id'> & {who: Who; id: string};
// a person from the stories, standing (feet at x, y)
export const P: React.FC<PProps> = ({who, ...rest}) => {
	const pr = WHO[who] as Preset;
	return <Person {...pr} {...rest} colors={{...pr.colors, ...(rest.colors ?? {})}} kind={pr.kind} />;
};
// the height of a person's head centre above the feet (units) — for hats, tags, bubbles
export const headY = (who: Who) => {
	const sp = SPECS[(WHO[who] as Preset).kind];
	return sp.leg + sp.torso + sp.neck - 10 + sp.hh * 0.85;
};
export const kindOf = (who: Who) => (WHO[who] as Preset).kind;

// a person sitting: the hips at (x, y), the thighs towards us (short), the shins down, the feet; legs — 'down' (on a seat),
// 'flat' (on the ground, the legs out in front), 'hug' (the knees up); the arms and the face as for P
export const Sitting: React.FC<PProps & {legs?: 'down' | 'flat' | 'hug'; legColor?: string}> = ({who, x = 0, y = 0, scale = 1, legs = 'down', legColor, ...rest}) => {
	const pr = WHO[who] as Preset;
	const sp = {...SPECS[pr.kind], ...pr.colors, ...(rest.colors ?? {})};
	const lc = legColor ?? (pr.kind === 'mom' ? sp.skin : sp.pants);
	const hem = pr.kind === 'mom' ? sp.top : (pr as {apron?: string}).apron;
	const gap = sp.legW / 2 + sp.legGap / 2;
	const L = sp.leg;
	const legEl = (
		<g>
			{[-1, 1].map((d) => {
				const kx = d * gap;
				if (legs === 'flat')
					return (
						<g key={d}>
							<rect x={kx - sp.legW / 2} y={-30} width={sp.legW} height={L * 0.3} rx={sp.legW / 2} fill={lc} />
							<ellipse cx={kx + d * 6} cy={L * 0.3 - 20} rx={sp.legW * 0.62} ry={sp.legW * 0.5} fill={sp.shoes} />
						</g>
					);
				if (legs === 'hug')
					return (
						<g key={d}>
							<rect x={kx - sp.legW / 2} y={-L * 0.32} width={sp.legW} height={L * 0.46} rx={sp.legW / 2} fill={lc} />
							<rect x={kx - sp.legW / 2 - 6} y={L * 0.1} width={sp.legW + 12} height={34} rx={14} fill={sp.shoes} />
						</g>
					);
				return (
					<g key={d}>
						<rect x={kx - sp.legW / 2 - 4} y={-26} width={sp.legW + 8} height={sp.legW + 20} rx={sp.legW / 2} fill={lc} />
						<rect x={kx - sp.legW / 2} y={10} width={sp.legW} height={L * 0.46} fill={lc} />
						<rect x={kx - sp.legW / 2 - 10} y={10 + L * 0.46 - 14} width={sp.legW + 20} height={34} rx={14} fill={sp.shoes} />
					</g>
				);
			})}
			{hem && legs !== 'hug' && (
				<path d={`M ${-gap - sp.legW / 2 - 14},-40 L ${gap + sp.legW / 2 + 14},-40 L ${gap + sp.legW / 2 + 20},${legs === 'flat' ? 20 : 34} L ${-gap - sp.legW / 2 - 20},${legs === 'flat' ? 20 : 34} Z`} fill={hem} />
			)}
		</g>
	);
	return (
		<g>
			{legs === 'hug' ? null : <g transform={`translate(${x},${y}) scale(${scale})`}>{legEl}</g>}
			<Person {...pr} {...rest} colors={{...pr.colors, ...(rest.colors ?? {})}} kind={pr.kind} x={x} y={y + L * scale} scale={scale} hideLegs apron={undefined} />
			{legs === 'hug' ? <g transform={`translate(${x},${y}) scale(${scale})`}>{legEl}</g> : null}
		</g>
	);
};

// ------------------------------------------------------------------------------------ the small side-on figure -----
// a climber seen from the side, facing right, about 200 tall at s = 1 (the hips at 0, 0): a head with a knitted hat,
// a jacket, the arms and legs as tubes by angles (degrees, 0 = straight down, positive = towards the front)
export type Limbs = {armF?: [number, number]; armB?: [number, number]; legF?: [number, number]; legB?: [number, number]; body?: number; head?: number};
export const Climber: React.FC<{
	x: number;
	y: number;
	s?: number;
	coat?: string;
	coatD?: string;
	hat?: string;
	pants?: string;
	skin?: string;
	limbs?: Limbs;
	pack?: boolean;
	axe?: boolean;
	flip?: boolean;
	face?: 'calm' | 'pain' | 'shout';
	broken?: boolean;
	rot?: number;
}> = ({x, y, s = 1, coat = '#d8452e', coatD = '#b8382a', hat = '#2e6fd8', pants = '#2a3a5a', skin = '#efc29e', limbs = {}, pack = true, axe = false, flip = false, face = 'calm', broken = false, rot = 0}) => {
	const body = limbs.body ?? 8; // the torso lean forward
	const [af1, af2] = limbs.armF ?? [30, 20];
	const [ab1, ab2] = limbs.armB ?? [-20, -10];
	const [lf1, lf2] = limbs.legF ?? [14, -4];
	const [lb1, lb2] = limbs.legB ?? [-10, -18];
	const rad = (a: number) => (a * Math.PI) / 180;
	// a limb from (x0, y0): the upper part at a1, the lower at a1 + a2 (0 = down; positive = forward, i.e. +x)
	const limb = (x0: number, y0: number, a1: number, a2: number, l1: number, l2: number) => {
		const x1 = x0 + Math.sin(rad(a1)) * l1;
		const y1 = y0 + Math.cos(rad(a1)) * l1;
		const x2 = x1 + Math.sin(rad(a1 + a2)) * l2;
		const y2 = y1 + Math.cos(rad(a1 + a2)) * l2;
		return {x1, y1, x2, y2, d: `M ${x0},${y0} L ${x1},${y1} L ${x2},${y2}`};
	};
	const sh = {x: Math.sin(rad(body)) * 80, y: -Math.cos(rad(body)) * 80}; // the shoulder
	const hd = {x: sh.x + Math.sin(rad(body + (limbs.head ?? 0))) * 40, y: sh.y - Math.cos(rad(body + (limbs.head ?? 0))) * 40};
	const LB = limb(0, 0, lb1, lb2, 52, 52);
	const LF = limb(0, 0, lf1, lf2, 52, 52);
	const AB = limb(sh.x, sh.y, ab1, ab2, 40, 40);
	const AF = limb(sh.x, sh.y, af1, af2, 40, 40);
	const tube = (d: string, w: number, c: string) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
			{tube(LB.d, 24, '#1e2a42')}
			<ellipse cx={LB.x2 + 8} cy={LB.y2 + 4} rx={16} ry={9} fill="#4a3a2a" />
			{tube(AB.d, 20, coatD)}
			<circle cx={AB.x2} cy={AB.y2} r={9} fill={skin} />
			{pack && <rect x={-46 + sh.x * 0.3} y={-86} width={38} height={70} rx={12} fill="#4a5a3a" transform={`rotate(${body} 0 0)`} />}
			<path d={`M -16,6 L ${sh.x - 20},${sh.y - 4} L ${sh.x + 18},${sh.y + 4} L 18,8 Z`} fill={coat} stroke={coat} strokeWidth={14} strokeLinejoin="round" />
			{tube(LF.d, 24, pants)}
			{broken && <path d={`M ${LF.x1 - 10},${LF.y1 - 6} l 12,8 l -8,6 l 12,8`} stroke="#ff3b30" strokeWidth={6} fill="none" strokeLinecap="round" />}
			<ellipse cx={LF.x2 + 8} cy={LF.y2 + 4} rx={16} ry={9} fill="#4a3a2a" />
			<circle cx={hd.x} cy={hd.y} r={24} fill={skin} />
			<path d={`M ${hd.x - 25},${hd.y - 2} C ${hd.x - 26},${hd.y - 34} ${hd.x + 26},${hd.y - 34} ${hd.x + 25},${hd.y - 2} Z`} fill={hat} />
			<circle cx={hd.x + 2} cy={hd.y - 30} r={7} fill={hat} />
			{face === 'pain' ? (
				<path d={`M ${hd.x + 8},${hd.y - 2} l 8,3 M ${hd.x + 10},${hd.y + 10} l 10,0`} stroke="#2a1a12" strokeWidth={3.5} strokeLinecap="round" />
			) : face === 'shout' ? (
				<g>
					<circle cx={hd.x + 12} cy={hd.y - 2} r={3.5} fill="#2a1a12" />
					<ellipse cx={hd.x + 16} cy={hd.y + 11} rx={5} ry={6} fill="#7a2e26" />
				</g>
			) : (
				<circle cx={hd.x + 12} cy={hd.y - 2} r={3.5} fill="#2a1a12" />
			)}
			{tube(AF.d, 20, coat)}
			<circle cx={AF.x2} cy={AF.y2} r={9} fill={skin} />
			{axe && (
				<g transform={`translate(${AF.x2},${AF.y2}) rotate(${af1 + af2 + 180})`}>
					<line x1={0} y1={-6} x2={0} y2={56} stroke="#3a3f47" strokeWidth={6} />
					<path d="M -20,50 L 22,56 L 22,62 L -16,58 Z" fill="#9aa3ad" />
				</g>
			)}
		</g>
	);
};
// the points of a person (screen): where a P's head centre is
export const headAt = (who: Who, x: number, y: number, s: number): [number, number] => [x, y - headY(who) * s];
export type {ArmPose, Face};
