// «Люди, которым невероятно повезло» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part z7)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [8.700, 5.667, 9.433, 8.200, 7.533, 6.567, 7.533, 5.767, 6.600, 7.467, 6.233, 5.667, 5.967, 5.833, 7.100, 6.800, 4.967, 6.867, 8.167, 5.500, 6.033, 7.967, 7.533, 6.000, 6.033, 5.300, 5.167, 8.100, 6.733, 4.967, 7.500, 7.000, 6.933, 4.767, 3.867, 5.233, 4.967, 8.133, 8.467, 5.633, 6.533, 7.300, 5.833, 8.000, 6.500, 7.133, 8.067, 7.300, 8.633, 6.267, 5.267, 6.100];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
