// Check sheets of the «пожар» set (not part of the film): the flat at six moments of the fire, Гога crawling and asleep.
// Render: npx remotion still PozharSheet out/pozhar-sheet.png
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Flat, GogaCrawl} from './flat';
import {FireDefs} from './kit';

const Panel: React.FC<{i: number; children: React.ReactNode; vb?: string}> = ({i, children, vb = '0 0 1920 1080'}) => (
	<svg width={640} height={360} viewBox={vb} style={{position: 'absolute', left: (i % 3) * 640, top: Math.floor(i / 3) * 360}}>
		{children}
	</svg>
);

export const PozharSheet: React.FC = () => {
	const f = useCurrentFrame() + 40;
	const T = [undefined, 0.2, 30, 100, 221, 300];
	return (
		<AbsoluteFill style={{background: '#333'}}>
			{T.map((t, i) => (
				<Panel key={i} i={i}>
					<Flat f={f} id={`sh${i}`} t={t} night={i === 0 ? 0 : 1} goga={i === 5 ? {eyes: 'closed', pale: 1, mouth: 'open'} : {eyes: 'closed'}} />
				</Panel>
			))}
		</AbsoluteFill>
	);
};

export const PozharSheet2: React.FC = () => {
	const f = useCurrentFrame() + 40;
	return (
		<AbsoluteFill style={{background: '#333'}}>
			{[0, 1.2, 2.4].map((ph, i) => (
				<Panel key={i} i={i}>
					<rect width={1920} height={1080} fill="#e6dcc8" />
					<line x1={0} y1={800} x2={1920} y2={800} stroke="#8a6a4a" strokeWidth={6} />
					<GogaCrawl x={960} y={800} s={1.2} ph={ph} dir={i === 2 ? -1 : 1} f={f} id={`cr${i}`} face={{eyes: 'narrow', mouth: 'open', brows: 'worried'}} />
				</Panel>
			))}
			<Panel i={3} vb="1300 380 640 360">
				<Flat f={f} id="sb" night={1} goga={{eyes: 'closed'}} />
			</Panel>
			<Panel i={4} vb="1300 380 640 360">
				<Flat f={f} id="sc" night={1} t={180} goga={{eyes: 'closed', hurt: 1, brows: 'worried'}} />
			</Panel>
			<Panel i={5} vb="300 560 480 270">
				<FireDefs />
				<Flat f={f} id="sd" night={1} t={0.1} goga={{eyes: 'closed'}} />
			</Panel>
		</AbsoluteFill>
	);
};
