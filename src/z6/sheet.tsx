// A check sheet of the «5 человек, которые пережили невозможное» set (not part of the film): sixteen panels at a
// quarter of their size — the jungle, the canopy, the river and the hut, the water map, the birches, the barge at
// Iturup, the carrier in the storm, the cabin and its things, Siula Grande, the crevasse, the glacier, the canyon,
// the desert, the cliff, the night glacier. Render: npx remotion still NevozmozhnoeSheet out/nevozmozhnoe-sheet.png
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BigBirch, BirchGrove, CanopyTop, Canoe, FuelCan, Hut, Jungle, JungleFrame, RiverFront, RiverWater, WaterMap} from './land';
import {Accordion, Barge, Belt, Boot, Cabin, CalPage, Carrier, Engine, Mug, Pot, Potato, SnowIsland, Table} from './sea';
import {Blizzard, Boulder, CliffFace, Crevasse, Desert, Glacier, MountainSky, Peak, Range, SlotCanyon, SnowSlope} from './rock';
import {StormSea, WaterBody, WaterFront, Sky} from '../z5/kit';

const Panel: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => (
	<svg x={(i % 4) * 480} y={Math.floor(i / 4) * 270} width={480} height={270} viewBox="0 0 1920 1080">
		{children}
	</svg>
);
export const NevozmozhnoeSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#222'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080">
			<Panel i={0}>
				<Jungle id="j1" f={10} />
				<JungleFrame f={10} />
			</Panel>
			<Panel i={1}>
				<CanopyTop river />
			</Panel>
			<Panel i={2}>
				<Jungle id="j2" f={10} ground={null} />
				<RiverWater id="r1" f={5} wl={700} tone="river" />
				<Hut x={1300} y={700} s={1} />
				<Canoe x={700} y={720} />
				<FuelCan x={1500} y={700} s={0.6} />
				<RiverFront f={5} wl={700} tone="river" />
			</Panel>
			<Panel i={3}>
				<rect width={1920} height={1080} fill="#f4f0e4" />
				<WaterMap p={1} f={5} />
			</Panel>
			<Panel i={4}>
				<BirchGrove id="b1" />
				<BigBirch x={300} y={1000} h={900} />
			</Panel>
			<Panel i={5}>
				<Sky id="s1" h={700} />
				<SnowIsland x0={-100} x1={900} wl={600} />
				<WaterBody id="w1" f={5} wl={600} tone="cold" />
				<g transform="translate(1100,620)">
					<Barge s={1} />
				</g>
				<WaterFront f={5} wl={600} tone="cold" k={0.5} />
			</Panel>
			<Panel i={6}>
				<StormSea id="ss" f={5} />
				<g transform="translate(960,560) scale(0.7)">
					<Carrier helis={2} />
				</g>
			</Panel>
			<Panel i={7}>
				<Cabin f={5} />
				<Table x={960} y={700} />
				<Pot x={500} y={900} f={5} strips={6} />
				<Potato x={900} y={690} k={0.5} />
			</Panel>
			<Panel i={8}>
				<rect width={1920} height={1080} fill="#6f7a6a" />
				<Engine x={800} y={900} drip={1} f={5} />
				<Mug x={1400} y={900} />
				<Belt x={1500} y={500} />
				<Boot x={300} y={600} />
				<Accordion x={600} y={300} />
				<CalPage x={1700} y={300} day="23" month="ФЕВРАЛЯ" />
			</Panel>
			<Panel i={9}>
				<MountainSky id="m1" />
				<Range y={700} />
				<Peak x={1000} y={900} h={800} />
				<SnowSlope x0={-100} y0={800} x1={2000} y1={1000} />
				<Blizzard f={5} k={0.5} />
			</Panel>
			<Panel i={10}>
				<Crevasse id="c1" sun={1} />
			</Panel>
			<Panel i={11}>
				<Glacier id="g1" camp={1} />
			</Panel>
			<Panel i={12}>
				<SlotCanyon id="k1" />
				<Boulder x={960} y={400} r={130} />
			</Panel>
			<Panel i={13}>
				<Desert id="d1" />
			</Panel>
			<Panel i={14}>
				<Desert id="d2" />
				<CliffFace x0={600} x1={1300} y0={100} />
			</Panel>
			<Panel i={15}>
				<Glacier id="g2" night={1} camp={1} />
			</Panel>
		</svg>
	</AbsoluteFill>
);
