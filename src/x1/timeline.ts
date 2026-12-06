// «Факты, которые звучат как ложь» — 16:9. Authoring timeline = the voice (scripts/fit-voiceover.py --part x1).
// DRAFT (long version, not voiced yet): the shot lengths are estimated from the text (15 characters a second)
import {FPS, makeShots} from '../timeline';

export const SHOT_SECONDS = [7.217, 11.817, 25.283, 22.550, 11.483, 24.150, 18.817, 27.683, 9.750, 26.150, 20.750, 9.083, 8.150, 26.617, 21.417, 8.350, 13.350, 20.083, 17.150, 7.550, 21.617, 7.350, 10.217, 20.817, 25.817, 10.617, 7.217, 6.817, 21.550, 21.417, 7.550, 7.017, 20.617, 8.817, 22.283, 9.417, 18.083, 8.217, 24.083, 16.550, 4.950, 24.350, 8.083, 22.483, 6.483, 18.683, 14.617, 10.550];
const built = makeShots(SHOT_SECONDS);
export const SHOTS = built.shots;
export const TOTAL = built.total;
export const shotStart = built.shotStart;
export {FPS};
