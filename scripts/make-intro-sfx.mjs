// The sounds of Чоби's channel intro (src/x1/intro.tsx), procedural like scripts/make-sfx.mjs: no samples, no music
// taken from anywhere. Writes 44.1 kHz mono 16-bit WAV files into public/sfx/:
//   boing   — the jaw drops: a twangy spring that wobbles and dies away
//   cork    — the top of the skull pops off like a cork
//   fwoosh  — the burst of facts out of the head: a roaring rush with a low thump
//   twinkle — magic sparkle: bell pings running up a pentatonic scale
//   tada    — the logo: a short «та» and a long bright «да-а» chord with a shimmer on top
// usage: node scripts/make-intro-sfx.mjs
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'public', 'sfx');

let seed = 20261206;
const rnd = () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const lowpass = (x, fc) => {
	const a = Math.exp((-2 * Math.PI * fc) / SR);
	let y = 0;
	const out = new Float32Array(x.length);
	for (let i = 0; i < x.length; i++) out[i] = y = (1 - a) * x[i] + a * y;
	return out;
};
const highpass = (x, fc) => {
	const lp = lowpass(x, fc);
	return x.map((v, i) => v - lp[i]);
};
const add = (dst, src, at = 0, gain = 1) => {
	const o = Math.floor(at * SR);
	for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
	return dst;
};
// a short feedback-delay room
const room = (x, mix = 0.25, size = 1) => {
	const out = new Float32Array(x.length);
	const lines = [0.023, 0.031, 0.041, 0.053].map((t) => ({buf: new Float32Array(Math.floor(t * size * SR)), i: 0}));
	for (let i = 0; i < x.length; i++) {
		let wet = 0;
		for (const l of lines) {
			const d = l.buf[l.i];
			wet += d;
			l.buf[l.i] = x[i] + d * 0.62;
			l.i = (l.i + 1) % l.buf.length;
		}
		out[i] = x[i] * (1 - mix) + wet * 0.25 * mix;
	}
	return out;
};
const write = (name, x, peak = 0.9) => {
	let m = 0;
	for (const v of x) m = Math.max(m, Math.abs(v));
	const k = m ? peak / m : 1;
	const n = x.length;
	const fi = Math.floor(0.004 * SR);
	const fo = Math.floor(0.03 * SR);
	const b = Buffer.alloc(44 + n * 2);
	b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8);
	b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
	b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
	b.write('data', 36); b.writeUInt32LE(n * 2, 40);
	for (let i = 0; i < n; i++) {
		const g = Math.min(1, i / fi, (n - 1 - i) / fo);
		b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * k * g * 32767))), 44 + i * 2);
	}
	fs.writeFileSync(path.join(OUT, name + '.wav'), b);
	console.log('sfx', name, (n / SR).toFixed(2) + 's');
};

// boing: a plucked spring — a buzzy tone whose pitch wobbles fast and settles, the wobble and the loudness dying away
{
	const dur = 0.9;
	const x = buf(dur);
	let ph = 0;
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		const f = 150 * (1 + 0.42 * Math.sin(2 * Math.PI * 13 * t) * Math.exp(-t / 0.35)) * (1 + 0.5 * Math.exp(-t / 0.03));
		ph += (2 * Math.PI * f) / SR;
		const v = Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph) + 0.15 * Math.sin(5 * ph);
		x[i] = v * Math.exp(-t / 0.3) * Math.min(1, t / 0.004);
	}
	write('boing', room(lowpass(x, 2600), 0.2, 0.8), 0.8);
}

// cork: a click and a hollow «plop» that falls in pitch
{
	const dur = 0.3;
	const x = buf(dur);
	let ph = 0;
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		ph += (2 * Math.PI * (320 + 900 * Math.exp(-t / 0.018))) / SR;
		x[i] = Math.sin(ph) * Math.exp(-t / 0.05) + noise() * 0.6 * Math.exp(-t / 0.002);
	}
	write('cork', room(x, 0.25, 0.7), 0.85);
}

// fwoosh: noise that opens up bright and then darkens (a rush of air and fire), a low thump under it, a crackle
{
	const dur = 1.5;
	const n = buf(dur);
	for (let i = 0; i < n.length; i++) n[i] = noise();
	const x = buf(dur);
	let lp = 0;
	let lp2 = 0;
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		const fc = 300 + 5200 * Math.exp(-t / 0.35) * Math.min(1, t / 0.06);
		const a = Math.exp((-2 * Math.PI * fc) / SR);
		lp = (1 - a) * n[i] + a * lp;
		lp2 = (1 - a) * lp + a * lp2;
		x[i] = lp2 * 1.6 * Math.min(1, t / 0.03) * Math.exp(-t / 0.55);
	}
	let ph = 0;
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		ph += (2 * Math.PI * (48 + 70 * Math.exp(-t / 0.06))) / SR;
		x[i] += Math.sin(ph) * 0.9 * Math.exp(-t / 0.22);
	}
	for (let k = 0; k < 40; k++) {
		const c = buf(0.01);
		for (let i = 0; i < c.length; i++) c[i] = noise() * Math.exp(-i / SR / 0.0015);
		add(x, highpass(c, 2500), 0.05 + rnd() * 0.9, 0.25 * (1 - k / 45));
	}
	write('fwoosh', room(x, 0.3, 1.4), 0.9);
}

// twinkle: bell-like pings (inharmonic partials) running up a pentatonic scale, a few echoing back down
{
	const dur = 1.6;
	const x = buf(dur);
	const scale = [1568, 1760, 2093, 2349, 2637, 3136, 3520, 4186];
	const bell = (f, d) => {
		const b = buf(d * 4);
		for (let i = 0; i < b.length; i++) {
			const t = i / SR;
			b[i] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t / (d * 0.4)) + 0.2 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t / (d * 0.2))) * Math.exp(-t / d) * Math.min(1, t / 0.001);
		}
		return b;
	};
	scale.forEach((f, k) => add(x, bell(f, 0.22), k * 0.07, 0.5 + 0.05 * k));
	[3136, 2637, 3520, 4186].forEach((f, k) => add(x, bell(f, 0.18), 0.62 + k * 0.11, 0.3));
	write('twinkle', room(x, 0.35, 1.3), 0.6);
}

// tada: «та» (a short chord) and «да-а» (a long, bright, major chord, slightly strummed) with a shimmer of noise
{
	const dur = 2.2;
	const x = buf(dur);
	// a brassy note: a sawtooth-like stack of harmonics with a soft attack and a little vibrato that comes in late
	const note = (f, len, at, gain) => {
		const nb = buf(len + 0.6);
		let ph = 0;
		for (let i = 0; i < nb.length; i++) {
			const t = i / SR;
			const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.4);
			ph += (2 * Math.PI * f * vib) / SR;
			let v = 0;
			for (let h = 1; h <= 7; h++) v += Math.sin(h * ph) / h ** 1.2;
			const env = Math.min(1, t / 0.012) * (t < len ? Math.exp(-t / (len * 1.6)) : Math.exp(-len / (len * 1.6)) * Math.exp(-(t - len) / 0.12));
			nb[i] = v * env;
		}
		add(x, lowpass(nb, 4200), at, gain);
	};
	// «та»: G major, short
	[392, 493.9, 587.3].forEach((f, k) => note(f, 0.1, k * 0.008, 0.28));
	note(196, 0.1, 0, 0.3);
	// «да-а»: C major, long
	const T = 0.17;
	[523.3, 659.3, 784, 1046.5].forEach((f, k) => note(f, 1.25, T + k * 0.014, 0.26));
	note(261.6, 1.25, T, 0.32);
	note(130.8, 1.25, T, 0.3);
	// the shimmer: bright noise that rings and fades (a cymbal)
	const c = buf(1.8);
	for (let i = 0; i < c.length; i++) c[i] = noise() * Math.exp(-i / SR / 0.6) * Math.min(1, i / SR / 0.01);
	add(x, highpass(c, 5000), T, 0.35);
	write('tada', room(x, 0.3, 1.5), 0.85);
}
