// the open water seen from a camera: strips from the far ones to the near ones, each from its crest line down to the
// bottom of the frame; the things on the water slip in between by their distance, so a nearer wave hides what is
// behind it. One strip every few pixels of the flat sea; the colour of a strip comes from how its long waves face the
// camera (the faces deep, the grazing water mirrors the sky), the crests lighter, the far water hazy.
import React from 'react';
import {project, tint, type Cam3} from './r3d';
import {c01} from './util';

export type WaterObj = {z: number; el: React.ReactNode};
export type WaterLook = {face: string; sky: string; crest: string; far: string; farFrom: number; farTo: number; grazing: number; edge?: number};

export const Water: React.FC<{
	id: string;
	cam: Cam3;
	h: (x: number, z: number) => number; // the surface (with the chop)
	slope: (x: number, z: number) => number; // ∂h/∂z of the long waves (+ — rises away from the camera)
	crest?: (x: number, z: number) => number; // 0…1 — how much of the crest colour
	look: WaterLook;
	objs: WaterObj[];
	step?: number; // px between the strips
	cols?: number; // points along a strip
	colorCols?: number; // > 1 — the colour changes along the strip too (a gradient per strip)
}> = ({id, cam, h, slope, crest, look, objs, step = 5, cols = 18, colorCols = 1}) => {
	const [cx0, ch, cz0] = cam.pos;
	const yaw = cam.yaw ?? 0;
	const pitch = cam.pitch ?? 0;
	const fl = cam.fl;
	const yH = 540 - fl * Math.tan(pitch);
	const cosP = Math.cos(pitch);
	const sinP = Math.sin(pitch);
	const sorted = [...objs].sort((a, b) => b.z - a.z);
	const items: React.ReactNode[] = [];
	const defs: React.ReactNode[] = [];
	// the far sea right under the horizon (finer than the strips can go)
	if (yH > -60 && yH < 1100) items.push(<rect key="far" x={-300} y={yH - 1} width={2520} height={90} fill={look.far} />);
	const colour = (x: number, z: number) => {
		const g = Math.atan(ch / Math.max(0.3, z - cz0)) + Math.atan(slope(x, z));
		const R = Math.pow(c01(1 - g / look.grazing), 1.5);
		let col = tint(look.face, look.sky, 0.12 + 0.8 * R);
		if (crest) col = tint(col, look.crest, crest(x, z));
		return tint(col, look.far, c01((z - cz0 - look.farFrom) / (look.farTo - look.farFrom)));
	};
	const colX = (sx: number, zs: number) => cx0 + (zs - cz0) * Math.tan(yaw + Math.atan((sx - 960) / fl));
	let oi = 0;
	let i = 0;
	for (let y = Math.max(yH + 0.8, -40); y < 1360; y += step, i++) {
		const dy = -(y - 540) / fl;
		const yy = dy * cosP - sinP;
		const zz = dy * sinP + cosP;
		if (yy >= -1e-6) continue;
		const D = (ch * zz) / -yy;
		if (D > 30000) continue;
		const zs = cz0 + D * Math.cos(yaw);
		while (oi < sorted.length && sorted[oi].z > zs) {
			items.push(<g key={`o${oi}`}>{sorted[oi].el}</g>);
			oi++;
		}
		let d = '';
		for (let j = 0; j <= cols; j++) {
			const sx = -160 + (2240 * j) / cols;
			const x = colX(sx, zs);
			const q = project(cam, [x, h(x, zs), zs]);
			if (!q) continue;
			d += `${d ? 'L' : 'M'} ${q[0].toFixed(1)},${q[1].toFixed(1)} `;
		}
		if (!d) continue;
		let fill: string;
		if (colorCols <= 1) fill = colour(colX(960, zs), zs);
		else {
			const gid = `${id}-g${i}`;
			defs.push(
				<linearGradient key={gid} id={gid} gradientUnits="userSpaceOnUse" x1={-160} y1={0} x2={2080} y2={0}>
					{Array.from({length: colorCols}, (_, j) => {
						const sx = -160 + (2240 * j) / (colorCols - 1);
						return <stop key={j} offset={j / (colorCols - 1)} stopColor={colour(colX(sx, zs), zs)} />;
					})}
				</linearGradient>,
			);
			fill = `url(#${gid})`;
		}
		items.push(<path key={`s${i}`} d={`${d}L 2090,1600 L -170,1600 Z`} fill={fill} stroke={look.crest} strokeOpacity={look.edge ?? 0.14} strokeWidth={1.1} />);
	}
	while (oi < sorted.length) {
		items.push(<g key={`o${oi}`}>{sorted[oi].el}</g>);
		oi++;
	}
	return (
		<g>
			<defs>{defs}</defs>
			{items}
		</g>
	);
};
