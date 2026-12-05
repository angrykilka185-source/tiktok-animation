// A tiny 3D renderer for the «camera footage» reconstructions of «Люди, которым невероятно повезло»: boxes, flat
// quads, lines and billboards in metres; a camera (position, yaw, pitch, focal length); near-plane clipping, back-face
// culling, the painter's order, flat shading by a sun direction and distance fog. It draws plain svg, so a scene can
// sit full-screen or inside the classroom TV.
//
// Axes: x — right, y — up, z — forward (away from the camera at yaw 0). Angles in radians.
import React from 'react';

export type V3 = [number, number, number];
export type Cam3 = {pos: V3; yaw?: number; pitch?: number; fl: number; cx?: number; cy?: number};

// object rotations: yaw turns +z towards +x, roll tips +y towards +x (falls to the right), pitch lifts +z (nose up)
export const rotY = (p: V3, a: number): V3 => {
	const c = Math.cos(a);
	const s = Math.sin(a);
	return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};
export const rotZ = (p: V3, a: number): V3 => {
	const c = Math.cos(a);
	const s = Math.sin(a);
	return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]];
};
export const rotX = (p: V3, a: number): V3 => {
	const c = Math.cos(a);
	const s = Math.sin(a);
	return [p[0], p[1] * c + p[2] * s, -p[1] * s + p[2] * c];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};

// the camera: world → camera space (pitch > 0 looks down, yaw > 0 looks right)
export const toCam = (c: Cam3, p: V3): V3 => rotX(rotY(sub(p, c.pos), -(c.yaw ?? 0)), c.pitch ?? 0);
const NEAR = 0.15;
export const project = (c: Cam3, p: V3): [number, number, number] | null => {
	const q = toCam(c, p);
	if (q[2] < NEAR) return null;
	return [(c.cx ?? 960) + (c.fl * q[0]) / q[2], (c.cy ?? 540) - (c.fl * q[1]) / q[2], q[2]];
};

// ------------------------------------------------------------------------------------------------ colours -----
const hex = (h: string): V3 => {
	const v = h.replace('#', '');
	const n = parseInt(v.length === 3 ? v.replace(/./g, (x) => x + x) : v, 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c: V3) =>
	'#' +
	c
		.map((v) =>
			Math.max(0, Math.min(255, Math.round(v)))
				.toString(16)
				.padStart(2, '0'),
		)
		.join('');
export const tint = (a: string, b: string, t: number) => {
	const x = hex(a);
	const y = hex(b);
	const k = Math.max(0, Math.min(1, t));
	return toHex([x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]);
};
export const shade = (a: string, k: number) => (k >= 1 ? tint(a, '#ffffff', k - 1) : tint(a, '#000000', 1 - k));

// ------------------------------------------------------------------------------------------------- scene -----
export type Env = {fog?: string; vis?: number; sun?: V3; amb?: number; edge?: number};
type Item = {d: number; el: React.ReactElement};
export type BoxSpec = {
	p: V3; // the bottom centre (before the rotations)
	s: V3; // width (x), height (y), length (z)
	yaw?: number;
	roll?: number;
	pitch?: number;
	piv?: V3; // the local point the rotations turn around (from the bottom centre)
	c: string; // the base colour
	top?: string;
	front?: string; // the +z face
	back?: string; // the −z face
	side?: string;
	op?: number;
	noEdge?: boolean;
	dz?: number; // a nudge of the sort depth (+ = drawn earlier)
};

const clipNear = (pts: V3[]): V3[] => {
	const out: V3[] = [];
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i];
		const b = pts[(i + 1) % pts.length];
		const ina = a[2] >= NEAR;
		const inb = b[2] >= NEAR;
		if (ina) out.push(a);
		if (ina !== inb) {
			const t = (NEAR - a[2]) / (b[2] - a[2]);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
		}
	}
	return out;
};

export const makeScene = (cam: Cam3, env: Env = {}) => {
	const fog = env.fog ?? '#c9ccd0';
	const vis = env.vis ?? 1e6;
	const sun = norm(env.sun ?? [-0.4, 0.8, -0.45]);
	const amb = env.amb ?? 0.62;
	const edge = env.edge ?? 1.2;
	const items: Item[] = [];
	const ground: Item[] = [];
	const camPos = cam.pos;
	const fogK = (d: number) => 1 - Math.exp(-Math.max(0, d) / vis);
	const scr = (q: V3) => `${((cam.cx ?? 960) + (cam.fl * q[0]) / q[2]).toFixed(1)},${((cam.cy ?? 540) - (cam.fl * q[1]) / q[2]).toFixed(1)}`;
	// a polygon in world space: clipped, projected and coloured (with the fog of its distance)
	const poly = (pts: V3[], color: string, opts: {ground?: boolean; edge?: string | null; op?: number; dz?: number; sw?: number} = {}) => {
		const cs = clipNear(pts.map((p) => toCam(cam, p)));
		if (cs.length < 3) return;
		const d = cs.reduce((s, q) => s + q[2], 0) / cs.length;
		const fk = fogK(d);
		const fill = tint(color, fog, fk);
		const stroke = opts.edge === null ? undefined : tint(opts.edge ?? shade(color, 0.72), fog, fk);
		const el = <polygon points={cs.map(scr).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? (opts.sw ?? edge) : undefined} strokeLinejoin="round" opacity={opts.op} />;
		(opts.ground ? ground : items).push({d: d + (opts.dz ?? 0), el});
	};
	const api = {
		cam,
		fogK,
		project: (p: V3) => project(cam, p),
		poly,
		// a flat quad / polygon lying in the world (roads, markings, water, walls)
		quad: (pts: V3[], color: string, opts?: {ground?: boolean; edge?: string | null; op?: number; dz?: number; sw?: number}) => poly(pts, color, opts),
		// a box: the visible faces, each shaded by the sun
		box: (b: BoxSpec) => {
			const [w, h, l] = b.s;
			const piv = b.piv ?? [0, 0, 0];
			const xf = (q: V3): V3 => {
				let v = sub(q, piv);
				v = rotZ(v, b.roll ?? 0);
				v = rotX(v, b.pitch ?? 0);
				v = add(v, piv);
				v = rotY(v, b.yaw ?? 0);
				return add(v, b.p);
			};
			const X = w / 2;
			const Z = l / 2;
			const P = [
				[-X, 0, -Z],
				[X, 0, -Z],
				[X, 0, Z],
				[-X, 0, Z],
				[-X, h, -Z],
				[X, h, -Z],
				[X, h, Z],
				[-X, h, Z],
			].map((q) => xf(q as V3));
			const faces: [number[], string][] = [
				[[4, 5, 6, 7], b.top ?? shade(b.c, 1.12)], // top
				[[3, 2, 1, 0], shade(b.c, 0.6)], // bottom
				[[3, 7, 6, 2], b.front ?? b.c], // +z
				[[1, 5, 4, 0], b.back ?? b.c], // −z
				[[2, 6, 5, 1], b.side ?? b.c], // +x
				[[0, 4, 7, 3], b.side ?? b.c], // −x
			];
			const center = xf([0, h / 2, 0]);
			const dc = toCam(cam, center)[2];
			for (const [idx, col] of faces) {
				const q = idx.map((i) => P[i]);
				const n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
				const fc: V3 = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[2][2]) / 2];
				if (dot(n, sub(camPos, fc)) <= 0) continue;
				const k = amb + (1 - amb) * Math.max(0, dot(n, sun));
				const cs = clipNear(q.map((p) => toCam(cam, p)));
				if (cs.length < 3) continue;
				const fk = fogK(dc);
				const fill = tint(shade(col, k + 0.12), fog, fk);
				items.push({
					d: dc + (b.dz ?? 0) - 0.001 * k,
					el: <polygon points={cs.map(scr).join(' ')} fill={fill} stroke={b.noEdge ? undefined : tint(shade(col, 0.55), fog, fk)} strokeWidth={b.noEdge ? undefined : edge} strokeLinejoin="round" opacity={b.op} />,
				});
			}
		},
		// a prism along its own z axis (a drum, a tank, a wheel): n sides of radius r, centred on p
		prism: (o: {p: V3; r: number; len: number; n?: number; yaw?: number; pitch?: number; roll?: number; c: string; cap?: string; dz?: number; noEdge?: boolean; ry?: number}) => {
			const n = o.n ?? 10;
			const ry = o.ry ?? o.r;
			const xf = (q: V3): V3 => add(rotY(rotX(rotZ(q, o.roll ?? 0), o.pitch ?? 0), o.yaw ?? 0), o.p);
			const ringPts = (z: number) => Array.from({length: n}, (_, k) => xf([o.r * Math.cos((2 * Math.PI * k) / n), ry * Math.sin((2 * Math.PI * k) / n), z]));
			const A = ringPts(-o.len / 2);
			const B = ringPts(o.len / 2);
			const dc = toCam(cam, o.p)[2];
			const faces: [V3[], string][] = [];
			for (let k = 0; k < n; k++) faces.push([[A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]], o.c]);
			faces.push([[...A].reverse(), o.cap ?? shade(o.c, 0.8)]);
			faces.push([B, o.cap ?? shade(o.c, 0.8)]);
			for (const [q, col] of faces) {
				const nn = norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
				const fc = q.reduce((s2, v) => add(s2, v), [0, 0, 0] as V3).map((v) => v / q.length) as V3;
				if (dot(nn, sub(camPos, fc)) <= 0) continue;
				const k2 = amb + (1 - amb) * Math.max(0, dot(nn, sun));
				const cs = clipNear(q.map((p2) => toCam(cam, p2)));
				if (cs.length < 3) continue;
				const fk = fogK(dc);
				items.push({
					d: dc + (o.dz ?? 0) - 0.001 * k2,
					el: (
						<polygon
							points={cs.map(scr).join(' ')}
							fill={tint(shade(col, k2 + 0.12), fog, fk)}
							stroke={o.noEdge ? undefined : tint(shade(col, 0.55), fog, fk)}
							strokeWidth={o.noEdge ? undefined : edge}
							strokeLinejoin="round"
						/>
					),
				});
			}
		},
		// a 3D line (cables, rails, poles)
		line: (a: V3, b: V3, color: string, wpx = 2, opts: {ground?: boolean; dz?: number; op?: number; worldW?: number} = {}) => {
			let qa = toCam(cam, a);
			let qb = toCam(cam, b);
			if (qa[2] < NEAR && qb[2] < NEAR) return;
			if (qa[2] < NEAR) qa = add(qa, [(qb[0] - qa[0]) * ((NEAR - qa[2]) / (qb[2] - qa[2])), (qb[1] - qa[1]) * ((NEAR - qa[2]) / (qb[2] - qa[2])), NEAR - qa[2]]);
			if (qb[2] < NEAR) qb = add(qb, [(qa[0] - qb[0]) * ((NEAR - qb[2]) / (qa[2] - qb[2])), (qa[1] - qb[1]) * ((NEAR - qb[2]) / (qa[2] - qb[2])), NEAR - qb[2]]);
			const d = (qa[2] + qb[2]) / 2;
			const [x1, y1] = scr(qa).split(',').map(Number);
			const [x2, y2] = scr(qb).split(',').map(Number);
			const sw = opts.worldW ? Math.max(0.6, (cam.fl * opts.worldW) / d) : wpx;
			(opts.ground ? ground : items).push({
				d: d + (opts.dz ?? 0),
				el: <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tint(color, fog, fogK(d))} strokeWidth={sw} strokeLinecap="round" opacity={opts.op} />,
			});
		},
		// a billboard standing at p: `draw` gets the pixels per metre and draws in centimetres (1 unit = 1 cm) around its
		// anchor (the feet at 0, 0; up is −y)
		sprite: (p: V3, draw: (k: number) => React.ReactNode, opts: {dz?: number; fogged?: boolean; ground?: boolean} = {}) => {
			const q = toCam(cam, p);
			if (q[2] < NEAR * 4) return;
			const k = cam.fl / q[2];
			const [x, y] = scr(q).split(',').map(Number);
			const o = opts.fogged === false ? 1 : 1 - fogK(q[2]);
			(opts.ground ? ground : items).push({
				d: q[2] + (opts.dz ?? 0),
				el: (
					<g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(k / 100).toFixed(4)})`} opacity={o}>
						{draw(k)}
					</g>
				),
			});
		},
		// anything already in screen space, sorted at depth d
		raw: (d: number, el: React.ReactElement, isGround = false) => (isGround ? ground : items).push({d, el}),
		render: () => (
			<g>
				{ground.sort((a, b) => b.d - a.d).map((it, i) => React.cloneElement(it.el, {key: `g${i}`}))}
				{items.sort((a, b) => b.d - a.d).map((it, i) => React.cloneElement(it.el, {key: `i${i}`}))}
			</g>
		),
	};
	return api;
};
export type Scene3 = ReturnType<typeof makeScene>;

// ---------------------------------------------------------------------------------------------- vehicles -----
// all of them stand on p (the bottom centre), face +z at yaw 0; `wheel` — the wheels' turn (for the hub marks)
const tyre = '#24262b';
export const wheels = (sc: Scene3, p: V3, yaw: number, xs: number, zs: number[], r = 0.42, w = 0.32, roll = 0, piv?: V3, op?: number) => {
	for (const z of zs)
		for (const sx of [-1, 1]) {
			const lp: V3 = [sx * (xs - w / 2), 0, z];
			sc.box({p: add(p, rotY(lp, yaw)), s: [w, r * 2, r * 1.7], yaw, roll, piv: piv ? sub(piv, lp) : undefined, c: tyre, noEdge: true, dz: 0.02, op});
		}
};
// a part of a vehicle: a box whose bottom centre is at the local (x, y, z) of the vehicle at p turned by yaw/roll
export const part = (sc: Scene3, p: V3, yaw: number, roll: number, piv: V3, local: V3, s: V3, c: string, extra: Partial<BoxSpec> = {}) =>
	sc.box({p: add(p, rotY(local, yaw)), s, yaw, roll, piv: sub(piv, local), c, ...extra});

// a pickup truck with a cab and a bed (length ≈ 5.6 m)
export const Pickup = (sc: Scene3, p: V3, o: {yaw?: number; c?: string; roll?: number; hazard?: boolean; brake?: boolean} = {}) => {
	const yaw = o.yaw ?? 0;
	const roll = o.roll ?? 0;
	const c = o.c ?? '#d8d8dc';
	const piv: V3 = [0, 0, 0];
	part(sc, p, yaw, roll, piv, [0, 0.45, 0.3], [1.95, 0.75, 5.4], c); // the body
	part(sc, p, yaw, roll, piv, [0, 1.2, 0.9], [1.85, 0.7, 2.2], c, {front: '#5a6f86', back: '#5a6f86'}); // the cab with glass
	part(sc, p, yaw, roll, piv, [0, 0.38, -2.45], [2.0, 0.24, 0.12], '#33363c'); // the rear bumper
	wheels(sc, p, yaw, 0.92, [1.9, -1.4], 0.42, 0.3, roll, piv);
	if (o.hazard || o.brake) {
		const lamp = o.brake ? '#ff3a2a' : '#ffa21a';
		for (const sx of [-1, 1]) part(sc, p, yaw, roll, piv, [sx * 0.86, 0.7, -2.42], [0.22, 0.3, 0.06], lamp, {noEdge: true, dz: -0.05});
	}
};
// a small utility trailer (open, with low sides), towed by its tongue
export const Trailer = (sc: Scene3, p: V3, o: {yaw?: number; c?: string; hazard?: boolean} = {}) => {
	const yaw = o.yaw ?? 0;
	const c = o.c ?? '#4a4f58';
	const piv: V3 = [0, 0, 0];
	part(sc, p, yaw, 0, piv, [0, 0.45, 0], [1.8, 0.12, 3.0], c);
	for (const sx of [-1, 1]) part(sc, p, yaw, 0, piv, [sx * 0.86, 0.57, 0], [0.08, 0.4, 3.0], shade(c, 0.85));
	part(sc, p, yaw, 0, piv, [0, 0.57, -1.46], [1.8, 0.4, 0.08], shade(c, 0.85));
	part(sc, p, yaw, 0, piv, [0, 0.4, 1.9], [0.12, 0.1, 1.0], '#2a2c30');
	wheels(sc, p, yaw, 1.0, [0], 0.32, 0.24, 0, piv);
	if (o.hazard) for (const sx of [-1, 1]) part(sc, p, yaw, 0, piv, [sx * 0.78, 0.45, -1.52], [0.2, 0.14, 0.05], '#ff3a2a', {noEdge: true, dz: -0.05});
};
// a concrete mixer truck (length ≈ 9 m): the cab in front, the tilted drum, the chute at the back
export const Mixer = (sc: Scene3, p: V3, o: {yaw?: number; spin?: number; brake?: boolean} = {}) => {
	const yaw = o.yaw ?? 0;
	const piv: V3 = [0, 0, 0];
	part(sc, p, yaw, 0, piv, [0, 0.6, 0], [2.45, 0.7, 8.6], '#3a3d44'); // the chassis
	part(sc, p, yaw, 0, piv, [0, 1.25, 3.3], [2.45, 1.85, 2.0], '#f2f2f0', {front: '#5d7088', dz: -0.3}); // the cab
	sc.prism({p: add(p, rotY([0, 2.45, -0.9], yaw)), r: 1.2, len: 5.0, n: 12, yaw, pitch: -0.13, c: '#e8762a', cap: '#c45a1c', dz: -0.4}); // the drum
	sc.prism({p: add(p, rotY([0, 2.85, -3.75], yaw)), r: 0.62, len: 0.9, n: 10, yaw, pitch: -0.13, c: '#d0661f', cap: '#3a2a20', dz: -0.5}); // its back cone
	part(sc, p, yaw, 0, piv, [0, 1.3, -4.25], [0.5, 0.22, 1.0], '#5a5d64', {pitch: 0.5, dz: -0.55}); // the chute
	part(sc, p, yaw, 0, piv, [0, 0.4, -4.3], [2.4, 0.25, 0.14], '#2a2c30'); // the rear bumper
	wheels(sc, p, yaw, 1.15, [3.2, -1.6, -3.0], 0.52, 0.42, 0, piv);
	if (o.brake) for (const sx of [-1, 1]) part(sc, p, yaw, 0, piv, [sx * 1.08, 0.75, -4.36], [0.24, 0.22, 0.05], '#ff2a1a', {noEdge: true, dz: -0.05});
};
// a city car (length ≈ 4.4 m)
export const Sedan = (sc: Scene3, p: V3, o: {yaw?: number; c?: string; roll?: number; pitch?: number; piv?: V3; op?: number} = {}) => {
	const yaw = o.yaw ?? 0;
	const roll = o.roll ?? 0;
	const c = o.c ?? '#c8402a';
	const piv = o.piv ?? [0, 0, 0];
	part(sc, p, yaw, roll, piv, [0, 0.3, 0], [1.75, 0.7, 4.4], c, {pitch: o.pitch, op: o.op});
	part(sc, p, yaw, roll, piv, [0, 1.0, -0.2], [1.55, 0.55, 2.3], c, {front: '#6a8098', back: '#6a8098', side: shade(c, 0.9), pitch: o.pitch, op: o.op});
	wheels(sc, p, yaw, 0.82, [1.35, -1.35], 0.33, 0.24, roll, piv, o.op);
};
// a box lorry (a cab-over-engine cab and a cargo box; length ≈ 8.2 m)
export const Lorry = (sc: Scene3, p: V3, o: {yaw?: number; c?: string; box?: string; roll?: number; piv?: V3} = {}) => {
	const yaw = o.yaw ?? 0;
	const roll = o.roll ?? 0;
	const c = o.c ?? '#2f6fb0';
	const piv = o.piv ?? [0, 0, 0];
	part(sc, p, yaw, roll, piv, [0, 0.55, 0], [2.3, 0.45, 8.0], '#2a2c30');
	part(sc, p, yaw, roll, piv, [0, 0.95, 3.0], [2.3, 1.9, 1.9], c, {front: '#5d7088'});
	part(sc, p, yaw, roll, piv, [0, 1.0, -1.2], [2.4, 2.4, 5.6], o.box ?? '#e8e6e0', {top: '#f4f2ec'});
	wheels(sc, p, yaw, 1.05, [3.0, -2.6], 0.48, 0.36, roll, piv);
};
