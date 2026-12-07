// «Каково это — умереть в пожаре» — 16:9. Authoring timeline: estimated from the text until the voice arrives
// (then scripts/fit-voiceover.py --part z8 sets it from the recording; the scenes time their beats on the words)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [9.0, 11.933, 4.867, 9.533, 11.533, 6.6, 11.4, 8.067, 8.467, 5.667, 9.533, 7.533, 5.667, 11.4, 9.733, 7.8, 12.8, 7.467, 8.067, 14.0, 7.6, 3.533, 6.933, 4.267, 14.0, 7.467, 4.667, 11.4, 7.867, 14.067, 13.8, 4.8, 2.867, 11.6, 5.333, 13.867, 6.333, 14.4, 2.267, 9.0, 5.133, 4.467, 11.067, 4.0, 10.867, 9.933, 5.533, 15.333, 3.333, 8.267, 12.6, 7.4, 10.2, 7.333, 2.133, 14.6, 4.667, 9.733, 4.2, 7.667];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
