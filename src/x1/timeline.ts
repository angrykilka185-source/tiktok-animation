// «Факты, которые звучат как ложь» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part x1).
// DRAFT (long version, not voiced yet): the shot lengths are estimated from the text (15 characters a second)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [6.752, 24.256, 29.086, 11.013, 12.155, 17.883, 15.657, 19.560, 9.317, 19.425, 17.758, 9.463, 7.047, 20.177, 15.831, 7.858, 12.725, 16.815, 13.391, 7.413, 17.308, 6.832, 10.370, 15.151, 18.636, 10.683, 6.605, 6.514, 14.690, 18.110, 6.541, 7.083, 17.170, 7.686, 17.663, 8.745, 13.138, 7.723, 15.042, 13.898, 4.435, 20.676, 8.022, 16.684, 5.916, 15.057, 13.870, 11.705];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
