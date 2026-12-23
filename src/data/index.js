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

const RAW_LABS = [
  ...LABS_FOUNDATION,
  ...LABS_SCRIPTING,
  ...LABS_ENTERPRISE,
  ...LABS_SENIOR
];

// Explicit chronological curriculum order within each Phase (fixes MOD-16C-KB stranded at #46 and D-class jumps)
const PHASE_ORDER = [
  // P1: Basics & Admin (D1-D4)
  'MOD-01', 'MOD-02A', 'MOD-04',
  // P2: ITSM, Data & KM (D5-D19)
  'MOD-02B', 'MOD-08', 'MOD-03', 'MOD-02C', 'MOD-02D', 'MOD-16C-KB',
  // P3: No-Code Rules, Catalog, Security & Flow (D9-D25 + Flow D56)
  'MOD-16A', 'MOD-12A', 'MOD-06', 'MOD-12B', 'MOD-12C', 'MOD-13', 'MOD-05', 'MOD-07', 'MOD-09', 'MOD-16B', 'MOD-17', 'MOD-17B-FLOW',
  // P4: Client Scripts (D31-D38)
  'MOD-11A', 'MOD-11B', 'MOD-11C', 'MOD-11D', 'MOD-11E',
  // P5: Server & Business Rules (D41-D54)
  'MOD-21', 'MOD-19', 'MOD-15A', 'MOD-15B-DISPLAY', 'MOD-20', 'MOD-22', 'MOD-22B-JSON', 'MOD-18', 'MOD-10', 'MOD-14', 'MOD-54',
  // P6: Enterprise & D55+
  'MOD-23A', 'MOD-23B-KAFKA', 'MOD-24A', 'MOD-24B-ONBOARD', 'MOD-25A', 'MOD-25B-DECOMP', 'MOD-26A', 'MOD-26B-MAP-EVT', 'MOD-27',
  // P7: 5Y Senior Ops
  'EXP-5Y-01', 'EXP-5Y-02', 'EXP-5Y-03', 'EXP-5Y-04', 'EXP-5Y-05'
];

const ORDER_INDEX = new Map(PHASE_ORDER.map((id, i) => [id, i]));
export const ALL_LABS = [...RAW_LABS].sort(
  (a, b) => (ORDER_INDEX.get(a.id) ?? 999) - (ORDER_INDEX.get(b.id) ?? 999)
);
