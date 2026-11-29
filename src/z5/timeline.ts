// «Каково это — утонуть» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part z5)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [10.767,  4.6,  12.8,  8.333,  9.467,  5.5,  6.2,  11.433,  9.833,  12.033,  7.8,  3.767,  9.267,  7.967,  3.967,  7.7,  7.233,  11.3,  11.1,  2.7,  10.967,  11.433,  10.2,  9.633,  7.1,  2.767,  9.467,  12.233,  8.833,  9.633,  11.633,  9.133,  11.2,  11.3,  11.7,  9.3,  9.8,  14.9,  15.267,  9.067,  10.267,  7.067,  6.367,  10.767,  11.033,  10.033,  7.1,  13.3,  12.567,  9.4,  8.933,  10.3,  12.0,  9.7,  11.5,  4.167,  10.7,  7.0,  6.333,  9.067,  3.4,  19.7,  5.467,  7.133,  4.0,  8.584];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
