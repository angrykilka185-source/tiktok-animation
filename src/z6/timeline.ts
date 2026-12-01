// «5 человек, которые пережили невозможное» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part z6)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [9.333, 6.567, 12.833, 12.4, 10.233, 7.5, 7.667, 11.433, 10.6, 9.0, 13.133, 9.4, 12.8, 10.3, 14.7, 17.6, 7.133, 7.333, 10.0, 7.333, 12.167, 5.933, 6.267, 5.167, 12.0, 14.433, 6.033, 10.867, 6.0, 7.433, 14.1, 7.567, 13.5, 8.367, 14.567, 12.7, 9.467, 8.367, 7.233, 12.0, 6.167, 9.033, 14.667, 8.333, 10.0, 7.933, 7.2, 10.033, 8.133, 8.6, 6.633, 6.167, 16.6, 7.467, 8.6, 14.367, 2.733, 4.433, 9.167];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
