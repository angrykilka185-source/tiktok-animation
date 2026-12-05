// «Люди, которым невероятно повезло» — 16:9. Authoring timeline: estimated from the script (≈12,3 chars/s, the pace
// of the narrator) until the voice-over arrives; then scripts/fit-voiceover.py --part z7 retimes the picture to it
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [
	11.92, 10.424, 13.952, 11.757, 10.944, 9.318, 10.762, 8.261, 9.968, 11.025, 9.024, 7.723, 8.749, 8.667, 10.537, 9.586, 7.123, 10.375, 12.245, 7.692, 8.404, 12.163, 10.863, 9.318, 9.562, 7.159, 7.611, 11.838, 9.806,
	6.659, 11.757, 10.05, 10.456, 7.448, 6.147, 7.103, 7.204, 13.139, 12.651, 7.923, 9.887, 10.944, 8.342, 12.245, 9.38, 10.537, 12.733, 10.619, 12.489, 9.318, 8.18, 10.192,
];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
