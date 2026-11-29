// A check sheet of the «утонуть» set (not part of the film): six panels at a third of their size.
// Render: npx remotion still UtonutSheet out/utonut-sheet.png
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
	BeachBall,
	BeerCan,
	Bottle,
	Bubbles,
	Friend,
	FarShore,
	Kickboard,
	LifeRing,
	Lounger,
	Pier,
	Pool,
	RipTop,
	SeaSection,
	Sister,
	Sky,
	StormSea,
	SwimmerTop,
	Tug,
	Underwater,
	UnderTint,
	WaterBody,
	WaterFront,
	WL,
	You,
	arm,
} from './kit';

const Panel: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => (
	<svg width={640} height={360} viewBox="0 0 1920 1080" style={{position: 'absolute', left: (i % 3) * 640, top: Math.floor(i / 3) * 360}}>
		{children}
	</svg>
);

export const UtonutSheet: React.FC = () => {
	const f = useCurrentFrame() + 40;
	return (
		<AbsoluteFill style={{background: '#333'}}>
			<Panel i={0}>
				<Sky id="p0" f={f} />
				<FarShore />
				<WaterBody id="p0w" f={f} />
				<Pier x1={900} deck={WL - 70} />
				<You x={560} y={WL - 76} s={0.55} f={f} outfit="none" face={{eyes: 'narrow', mouth: 'smile'}} armR={arm([112, -318], [128, -400], {fist: true, item: <BeerCan s={1.4} open />, itemAng: 0})} />
				<g transform={`translate(380,${WL - 100})`}>
					<BeerCan s={1.1} />
				</g>
				<WaterFront f={f} k={0.35} />
			</Panel>
			<Panel i={1}>
				<Sky id="p1" f={f} />
				<FarShore />
				<WaterBody id="p1w" f={f} />
				<You
					x={900}
					y={WL + 330}
					s={0.62}
					f={f}
					outfit="none"
					face={{eyes: 'wide', mouth: 'o', brows: 'worried', look: [0, -0.8]}}
					tilt={-8}
					armL={arm([-130, -380], [-190, -330], {})}
					armR={arm([130, -380], [190, -330], {})}
				/>
				<WaterFront f={f} />
				<Friend x={1500} y={WL + 300} s={0.5} f={f} />
				<WaterFront f={f} x0={1300} />
			</Panel>
			<Panel i={2}>
				<Underwater id="p2" f={f} />
				<g transform="rotate(-12 960 640)">
					<You x={960} y={980} s={0.6} f={f} outfit="none" face={{eyes: 'wide', mouth: 'tight', brows: 'worried', look: [0, -1]}} armL={arm([-120, -420], [-150, -520], {})} armR={arm([120, -420], [150, -520], {})} />
				</g>
				<UnderTint />
				<Bubbles f={f} x={980} y={560} n={10} />
			</Panel>
			<Panel i={3}>
				<Pool id="p3" f={f} />
				<Lounger x={200} y={520} />
				<Sister x={900} y={780} s={0.42} f={f} />
				<WaterFront f={f} wl={560} tone="pool" x0={300} amp={3} />
			</Panel>
			<Panel i={4}>
				<StormSea id="p4" f={f} />
				<g transform={`translate(960,600) rotate(${-18 + Math.sin(f / 9) * 4})`}>
					<Tug s={1} />
				</g>
			</Panel>
			<Panel i={5}>
				<RipTop id="p5" f={f} />
				<SwimmerTop x={980} y={520} p={f / 4} />
				<g transform="translate(300,940)">
					<LifeRing s={0.8} />
				</g>
				<g transform="translate(520,950)">
					<BeachBall s={0.9} />
				</g>
				<g transform="translate(700,950)">
					<Kickboard s={0.8} />
				</g>
				<g transform="translate(860,950)">
					<Bottle s={0.9} />
				</g>
			</Panel>
		</AbsoluteFill>
	);
};

export const UtonutSheet2: React.FC = () => {
	const f = useCurrentFrame() + 40;
	return (
		<AbsoluteFill style={{background: '#333'}}>
			<Panel i={0}>
				<SeaSection id="q0" f={f} />
				<g transform="translate(1100,880) rotate(180)">
					<Tug s={1.1} />
				</g>
			</Panel>
		</AbsoluteFill>
	);
};
