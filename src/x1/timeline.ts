// «Факты, которые звучат как ложь» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part x1).
// DRAFT (long version, not voiced yet): the shot lengths are estimated from the text (15 characters a second)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [7.217, 25.283, 29.283, 11.817, 11.483, 18.350, 14.617, 20.283, 9.750, 19.817, 16.950, 9.083, 8.150, 20.217, 14.817, 8.350, 13.350, 16.350, 13.150, 7.550, 16.750, 7.350, 10.217, 15.550, 19.150, 10.617, 7.217, 6.817, 15.083, 19.083, 7.550, 7.017, 17.283, 8.817, 18.883, 9.417, 13.950, 8.217, 14.817, 14.217, 4.950, 20.550, 8.083, 16.017, 6.483, 14.217, 14.617, 10.550];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
