// small helpers of the reconstructions: shot lengths, smooth steps, the piecewise clocks of the footage
import {SHOTS, shotStart} from './timeline';

export const L = (n: number) => SHOTS[n - 1].duration; // frames
export const G = (n: number) => shotStart(n);
export const c01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const sstep = (v: number) => {
	const x = c01(v);
	return x * x * (3 - 2 * x);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const span = (t: number, a: number, b: number) => c01((t - a) / (b - a));

// the clock of a clip: keys [frame, seconds of the clip]; between them it runs linearly (two keys with the same
// seconds = a freeze); before the first and after the last it runs in real time (×rate after the last)
export const pw = (f: number, keys: [number, number][], rateAfter = 1) => {
	if (f <= keys[0][0]) return keys[0][1] + (f - keys[0][0]) / 30;
	for (let i = 0; i + 1 < keys.length; i++) {
		const [f0, t0] = keys[i];
		const [f1, t1] = keys[i + 1];
		if (f <= f1) return f1 === f0 ? t1 : t0 + ((t1 - t0) * (f - f0)) / (f1 - f0);
	}
	const [fl, tl] = keys[keys.length - 1];
	return tl + ((f - fl) / 30) * rateAfter;
};

// a simple numeric solve: the first t in [a, b] where fn(t) ≥ target (fn rising)
export const solve = (fn: (t: number) => number, target: number, a: number, b: number) => {
	let lo = a;
	let hi = b;
	if (fn(lo) >= target) return lo;
	for (let i = 0; i < 40; i++) {
		const m = (lo + hi) / 2;
		if (fn(m) >= target) hi = m;
		else lo = m;
	}
	return hi;
};
