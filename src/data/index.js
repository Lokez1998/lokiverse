import { LABS_FOUNDATION } from './labs-foundation.js';
import { LABS_SCRIPTING } from './labs-scripting.js';
import { LABS_ENTERPRISE } from './labs-enterprise.js';
import { LABS_SENIOR } from './labs-senior.js';
export { COMPANY_STORY } from './company-story.js';
export { DEBUG_SCENARIOS } from './debug.js';
export { CAPSTONE_DATA } from './capstone.js';
export { ROADMAP_DATA } from './roadmap.js';
export { CHEATSHEET_DATA } from './cheatsheet.js';
export { QUIZ_DATA } from './quiz.js';
export { MICRO_DRILLS } from './micro-drills.js';

export const ALL_LABS = [
  ...LABS_FOUNDATION,
  ...LABS_SCRIPTING,
  ...LABS_ENTERPRISE,
  ...LABS_SENIOR
];
