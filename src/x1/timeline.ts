// «Факты, которые звучат как ложь» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part x1)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [6.446, 10.558, 9.987, 9.372, 11.443, 9.052, 8.000, 11.742, 8.883, 9.276, 9.870, 8.832, 6.804, 10.622, 6.998, 7.374, 11.435, 6.622, 6.353, 6.867, 9.313, 6.692, 9.851, 5.895, 10.958, 10.002, 6.795, 6.313, 7.769, 7.865, 6.712, 6.976, 9.302, 7.313, 10.392, 8.396, 4.411, 7.208, 7.474, 7.370, 4.501, 10.888, 7.260, 8.033, 5.078, 9.370, 12.851, 11.042];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
