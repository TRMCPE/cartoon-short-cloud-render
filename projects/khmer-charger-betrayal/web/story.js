// Master 24-Shot Plan for "ច្បាប់ផ្ទះខ្មែរ — សាកមុនមិនប្រាកដថាពេញមុនទេ!"
// Synced to Khmer voice.mp3 (48.744s, 30 fps, TOTAL = 1463 frames, f0000 - f1462).
// Enforces: 100% razor-sharp (dofAt cinf === 0), continuous 3D camera motion, ZERO foreground occlusion,
// verified 9:16 framing, and clear y = 76% Rollo Khmer subtitle zone.

import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1463;

export const SHOTS = [
  // --- Scene 1: Hook — The Most Painful Betrayal in a Khmer Home! (0.00s - 8.77s, f0000 - f0263) ---
  { id: 's01_hook_khmer_betrayal', a: 0,    b: 54,   light: 'roomDay'     }, // 0.00-1.80 "មានអំពើក្បត់មួយក្នុងផ្ទះខ្មែរ"
  { id: 's02_hook_painful_heart',  a: 55,   b: 92,   light: 'rageAlert'   }, // 1.83-3.07 "ដែលឈឺចាប់ជាងគេបំផុត..."
  { id: 's03_hook_sneak_unplug',   a: 93,   b: 142,  light: 'roomDay'     }, // 3.10-4.73 "នោះគឺប្អូនអ្នកលួចដកឆ្នាំងសាក"
  { id: 's04_hook_12pct_victim',   a: 143,  b: 190,  light: 'freezeShock' }, // 4.77-6.33 "ទូរស័ព្ទអ្នកដែលសល់ដប់ពីរភាគរយ"
  { id: 's05_hook_89pct_thief',    a: 191,  b: 263,  light: 'dreamGold'   }, // 6.37-8.77 "ទៅសាករបស់វាដែលមានប៉ែតសិបប្រាំបួនភាគរយ!"

  // --- Scene 2: Setup — Low-Battery Gaming -> Plug In -> Shower & Dream of 100%! (8.80s - 15.43s, f0264 - f0463) ---
  { id: 's06_game_low_battery',    a: 264,  b: 308,  light: 'roomDay'     }, // 8.80-10.27 "អ្នកទើបលេងហ្គេមជិតអស់ថ្ម"
  { id: 's07_rush_plug_wall',      a: 309,  b: 355,  light: 'roomDay'     }, // 10.30-11.83 "ក៏ប្រញាប់ដោតសាកនៅជញ្ជាំង"
  { id: 's08_walk_shower_towel',   a: 356,  b: 400,  light: 'roomDay'     }, // 11.87-13.33 "រួចចូលងូតទឹក ទាំងសង្ឃឹមថា"
  { id: 's09_dream_100pct',        a: 401,  b: 463,  light: 'dreamGold'   }, // 13.37-15.43 "ពេលចេញមកវិញ ថ្មនឹងពេញមួយរយភាគរយ!"

  // --- Scene 3: 1 Hour Later — Happy Return -> Stone Freeze -> 4% & Unplugged! (15.47s - 24.07s, f0464 - f0722) ---
  { id: 's10_one_hour_return',     a: 464,  b: 543,  light: 'roomDay'     }, // 15.47-18.10 "មួយម៉ោងក្រោយមក អ្នកដើរចូលបន្ទប់វិញទាំងញញឹមស្រស់..."
  { id: 's11_pick_up_freeze',      a: 544,  b: 632,  light: 'freezeShock' }, // 18.13-21.07 "តែគ្រាន់តែលើកទូរស័ព្ទមើលភ្លាម អ្នកស្រាប់តែគាំងស្ញេញ!"
  { id: 's12_four_pct_unplugged',  a: 633,  b: 722,  light: 'freezeShock' }, // 21.10-24.07 "ទូរស័ព្ទអ្នកនៅសល់ថ្មតែបួនភាគរយ ហើយក្បាលសាកត្រូវគេដកចោល!"

  // --- Scene 4: The Other Corner — Steaming Hot Phone Charging at 98%! (24.10s - 30.33s, f0723 - f0910) ---
  { id: 's13_turn_look_corner',    a: 723,  b: 772,  light: 'golden'      }, // 24.10-25.73 "ដល់ងាកមើលជ្រុងម្ខាងទៀត"
  { id: 's14_steaming_hot_phone',  a: 773,  b: 835,  light: 'rageAlert'   }, // 25.77-27.83 "ទូរស័ព្ទប្អូនអ្នកកំពុងដោតសាកឡើងក្តៅគគុក"
  { id: 's15_ninety_eight_pct',    a: 836,  b: 910,  light: 'golden'      }, // 27.87-30.33 "ហើយមានថ្មដល់ទៅកៅសិបប្រាំបីភាគរយ!"

  // --- Scene 5: Ear-Steam Rage & Shameless Deadpan Excuse! (30.37s - 37.93s, f0911 - f1138) ---
  { id: 's16_ear_steam_rage',      a: 911,  b: 988,  light: 'rageAlert'   }, // 30.37-32.93 "អ្នកខឹងឡើងហុយផ្សែងតាមត្រចៀក ស្រែកសួរវាថា..."
  { id: 's17_shout_how_dare',      a: 989,  b: 1036, light: 'rageAlert'   }, // 32.97-34.53 "«ម៉េចហ៊ានដកឆ្នាំងសាកបងចេញ?»"
  { id: 's18_aloof_deadpan',       a: 1037, b: 1080, light: 'roomDay'     }, // 34.57-36.00 "តែវាឆ្លើយធ្វើព្រងើយថា..."
  { id: 's19_shameless_excuse',    a: 1081, b: 1138, light: 'dreamGold'   }, // 36.03-37.93 "«អូ! ទូរស័ព្ទប្អូនជិតអស់ថ្មដែរតើ!»"

  // --- Scene 6: Chase War Around the House & Law of the Khmer Home! (37.97s - 44.07s, f1139 - f1322) ---
  { id: 's20_chase_war_yard',      a: 1139, b: 1225, light: 'courtyard'   }, // 37.97-40.83 "ឮភ្លាម សង្គ្រាមរត់ដេញវាយគ្នាជុំវិញផ្ទះក៏ចាប់ផ្តើម!"
  { id: 's21_khmer_house_law',     a: 1226, b: 1264, light: 'golden'      }, // 40.87-42.13 "នេះហើយច្បាប់ផ្ទះខ្មែរ..."
  { id: 's22_charge_first_punch',  a: 1265, b: 1322, light: 'golden'      }, // 42.17-44.07 "សាកមុនមិនប្រាកដថាពេញមុនទេ!"

  // --- Scene 7: Viewer Question & Sunset Like/Comment CTA! (44.10s - 48.77s, f1323 - f1462) ---
  { id: 's23_viewer_question',     a: 1323, b: 1395, light: 'sunset'      }, // 44.10-46.50 "តើអ្នកធ្លាប់ត្រូវប្អូនលួចដកឆ្នាំងសាកបែបនេះអត់?"
  { id: 's24_like_comment_finale', a: 1396, b: 1462, light: 'sunset'      }, // 46.53-48.77 "បើធ្លាប់ កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Clean Rollo Lighting Presets ----------
export const LIGHTS = {
  roomDay: {
    az: 42, el: 43, sky: '#e4f1ff', ground: '#6d8258', hemi: 1.25, sun: '#fff5e0', sunI: 2.38,
    fog: '#d6e9fa', fogNear: 95, fogFar: 760, skyTop: '#3880d4', skyHor: '#cbe3f7',
    sunDisc: '#fffbe6', sunSize: 0.0028, sat: 1.14, gain: '#ffffff', vig: 0.15, shadowExt: 26,
  },
  courtyard: {
    az: 46, el: 46, sky: '#dceeff', ground: '#6a8754', hemi: 1.26, sun: '#fff7e3', sunI: 2.42,
    fog: '#cfe5f7', fogNear: 100, fogFar: 780, skyTop: '#357cd1', skyHor: '#c4dff5',
    sunDisc: '#fffbe6', sunSize: 0.0026, sat: 1.15, gain: '#ffffff', vig: 0.14, shadowExt: 28,
  },
  golden: {
    az: 36, el: 34, sky: '#ffe4c4', ground: '#78624d', hemi: 1.24, sun: '#ffd089', sunI: 2.58,
    fog: '#f7d5ad', fogNear: 90, fogFar: 730, skyTop: '#3c6cb5', skyHor: '#ffd196',
    sunDisc: '#fff4c7', sunSize: 0.0038, sat: 1.16, gain: '#fffaf0', vig: 0.16, shadowExt: 26,
  },
  dreamGold: {
    az: 38, el: 36, sky: '#fff3d1', ground: '#7d6a4c', hemi: 1.28, sun: '#ffdc8a', sunI: 2.66,
    fog: '#ffedb8', fogNear: 85, fogFar: 700, skyTop: '#3e7bc9', skyHor: '#ffe4a3',
    sunDisc: '#fff9db', sunSize: 0.0044, sat: 1.17, gain: '#fffbf2', vig: 0.14, shadowExt: 26,
  },
  rageAlert: {
    az: 44, el: 39, sky: '#ffddd6', ground: '#6e5450', hemi: 1.22, sun: '#ffcbb8', sunI: 2.48,
    fog: '#f5cac0', fogNear: 85, fogFar: 700, skyTop: '#355ea8', skyHor: '#ffc0b0',
    sunDisc: '#fff0d6', sunSize: 0.003, sat: 1.17, gain: '#fff6f5', vig: 0.18, shadowExt: 26,
  },
  freezeShock: {
    az: 46, el: 38, sky: '#d6e5fa', ground: '#5c6470', hemi: 1.21, sun: '#e4effa', sunI: 2.18,
    fog: '#c2d4eb', fogNear: 80, fogFar: 660, skyTop: '#325488', skyHor: '#bfd3ed',
    sunDisc: '#000000', sunSize: 0, sat: 1.09, gain: '#f4f8ff', vig: 0.19, shadowExt: 26,
  },
  sunset: {
    az: 28, el: 22, sky: '#f6c5d0', ground: '#6e524e', hemi: 1.21, sun: '#ffb66e', sunI: 2.65,
    fog: '#f4ac80', fogNear: 90, fogFar: 740, skyTop: '#5b5b8f', skyHor: '#f4a056',
    sunDisc: '#ffe6ad', sunSize: 0.0048, sat: 1.16, gain: '#fff4e8', vig: 0.16, shadowExt: 30,
  },
};

export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- Impact Camera Shakes Synced to Exact Khmer Speech Timestamps ----------
const KICKS = [
  { f: 16,   a: 0.046 }, // "ក្បត់មួយ"
  { f: 58,   a: 0.052 }, // "ដែលឈឺចាប់ជាងគេបំផុត..."
  { f: 118,  a: 0.048 }, // "លួចដកឆ្នាំងសាក"
  { f: 232,  a: 0.052 }, // "ប៉ែតសិបប្រាំបួនភាគរយ!"
  { f: 324,  a: 0.044 }, // "ដោតសាកនៅជញ្ជាំង"
  { f: 440,  a: 0.045 }, // "ពេញមួយរយភាគរយ!"
  { f: 616,  a: 0.068 }, // "គាំងស្ញេញ!" stone freeze impact
  { f: 672,  a: 0.054 }, // "តែបួនភាគរយ!"
  { f: 815,  a: 0.055 }, // "ឡើងក្តៅគគុក!"
  { f: 865,  a: 0.052 }, // "កៅសិបប្រាំបីភាគរយ!"
  { f: 928,  a: 0.064 }, // "ហុយផ្សែងតាមត្រចៀក!"
  { f: 994,  a: 0.058 }, // "«ម៉េចហ៊ានដកឆ្នាំងសាកបងចេញ?»"
  { f: 1155, a: 0.060 }, // "សង្គ្រាមរត់ដេញវាយគ្នា!"
  { f: 1300, a: 0.048 }, // "មិនប្រាកដថាពេញមុនទេ!"
  { f: 1412, a: 0.042 }, // "ចុចឡៃ និងខមិនប្រាប់ផង!"
];

// ---------- Continuous 3D Camera Choreography (24 Shots, 100% Unobstructed Sightlines) ----------
const CAMS = {
  // 1. Frame-0 Hook: Energetic push into the sunlit Khmer room — heartbroken Older Bro + sneaky Younger Bro!
  s01_hook_khmer_betrayal: [
    { f: 0,  pos: [-0.45, 1.84, 5.4], look: [-0.45, 1.08, -0.75], fov: 42 },
    { f: 54, pos: [-0.30, 1.74, 4.7], look: [-0.45, 1.08, -0.75], fov: 40, ease: 'easeOut' },
  ],
  // 2. Dramatic punch-in on Older Bro clutching his chest under Cracked Heart badge!
  s02_hook_painful_heart: [
    { f: 55, pos: [-0.88, 1.68, 3.8], look: [-0.90, 1.12, -0.65], fov: 39 },
    { f: 92, pos: [-0.90, 1.60, 3.2], look: [-0.90, 1.14, -0.65], fov: 36, ease: 'easeOut' },
  ],
  // 3. Tracking glide on sneaky Younger Bro yanking the white charger out of Left Wall Socket A!
  s03_hook_sneak_unplug: [
    { f: 93,  pos: [-1.18, 1.72, 4.1], look: [-1.42, 1.02, -1.12], fov: 40 },
    { f: 142, pos: [-1.36, 1.64, 3.5], look: [-1.46, 1.02, -1.15], fov: 38, ease: 'easeOut' },
  ],
  // 4. Tight close-up on Left Table A: lonely unplugged phone with red 12% battery badge!
  s04_hook_12pct_victim: [
    { f: 143, pos: [-1.62, 1.56, 3.3], look: [-1.72, 0.96, -1.22], fov: 38 },
    { f: 190, pos: [-1.75, 1.46, 2.8], look: [-1.76, 0.96, -1.24], fov: 35, ease: 'easeOut' },
  ],
  // 5. Whip-glide across room to Right Corner B: Younger Bro proudly charging his 89% phone!
  s05_hook_89pct_thief: [
    { f: 191, pos: [0.95, 1.72, 4.2], look: [1.42, 1.04, -1.12], fov: 40 },
    { f: 263, pos: [1.46, 1.64, 3.6], look: [1.48, 1.04, -1.14], fov: 38, ease: 'easeOut' },
  ],
  // 6. Setup: Older Bro seated on center daybed furiously gaming with low-battery alert!
  s06_game_low_battery: [
    { f: 264, pos: [-0.05, 1.68, 4.0], look: [-0.05, 1.00, -1.02], fov: 40 },
    { f: 308, pos: [-0.05, 1.58, 3.4], look: [-0.05, 1.00, -1.02], fov: 37, ease: 'easeOut' },
  ],
  // 7. Older Bro rushes to Left Wall Socket A & plugs his phone neatly into the charger!
  s07_rush_plug_wall: [
    { f: 309, pos: [-1.15, 1.74, 4.2], look: [-1.42, 1.02, -1.12], fov: 40 },
    { f: 355, pos: [-1.38, 1.66, 3.6], look: [-1.45, 1.02, -1.14], fov: 38, ease: 'easeOut' },
  ],
  // 8. Smooth lateral tracking glide as Older Bro slings bath towel & walks toward the Bathroom Door!
  s08_walk_shower_towel: [
    { f: 356, pos: [0.85, 1.80, 4.8], look: [1.15, 1.04, -0.85], fov: 41 },
    { f: 400, pos: [2.25, 1.76, 4.5], look: [2.55, 1.06, -0.95], fov: 40 },
  ],
  // 9. Golden hopeful push at the Bathroom Door: Older Bro beams beneath glowing 100% battery dream!
  s09_dream_100pct: [
    { f: 401, pos: [2.95, 1.74, 4.1], look: [3.05, 1.12, -1.05], fov: 39 },
    { f: 463, pos: [3.05, 1.64, 3.5], look: [3.05, 1.14, -1.05], fov: 37, ease: 'easeOut' },
  ],
  // 10. 1 Hour Later: Clock spins as refreshed Older Bro strolls happily back from the bathroom!
  s10_one_hour_return: [
    { f: 464, pos: [2.15, 1.82, 4.9], look: [1.95, 1.08, -0.85], fov: 41 },
    { f: 543, pos: [-0.35, 1.76, 4.5], look: [-0.55, 1.06, -0.85], fov: 40 },
  ],
  // 11. Picks up phone -> FREEZES SOLID IN SHOCK!
  s11_pick_up_freeze: [
    { f: 544, pos: [-1.05, 1.72, 4.2], look: [-1.15, 1.08, -0.95], fov: 40 },
    { f: 632, pos: [-1.15, 1.60, 3.3], look: [-1.15, 1.10, -0.95], fov: 36, ease: 'easeOut' },
  ],
  // 12. Horror reveal at Left Table A: bare socket, dangling unplugged cord, critical 4% battery!
  s12_four_pct_unplugged: [
    { f: 633, pos: [-1.32, 1.68, 4.1], look: [-1.45, 1.04, -1.10], fov: 40 },
    { f: 722, pos: [-1.46, 1.58, 3.5], look: [-1.48, 1.04, -1.12], fov: 38, ease: 'easeOut' },
  ],
  // 13. Dramatic whip-glide across the room as Older Bro turns his head to the other corner!
  s13_turn_look_corner: [
    { f: 723, pos: [-0.85, 1.76, 4.6], look: [-0.65, 1.04, -0.95], fov: 41 },
    { f: 772, pos: [0.95,  1.74, 4.4], look: [1.35,  1.02, -1.10], fov: 40, ease: 'easeOut' },
  ],
  // 14. Close push on Right Table B: Younger Bro's phone plugged in & steaming red-hot!
  s14_steaming_hot_phone: [
    { f: 773, pos: [1.62, 1.58, 3.5], look: [1.76, 0.98, -1.22], fov: 39 },
    { f: 835, pos: [1.76, 1.46, 2.9], look: [1.78, 0.98, -1.24], fov: 36, ease: 'easeOut' },
  ],
  // 15. Orbit pull-out showing smug Younger Bro lounging right beside his 98% phone!
  s15_ninety_eight_pct: [
    { f: 836, pos: [1.55, 1.72, 4.3], look: [1.42, 1.06, -1.08], fov: 40 },
    { f: 910, pos: [1.22, 1.66, 3.8], look: [1.38, 1.06, -1.08], fov: 38, ease: 'easeOut' },
  ],
  // 16. Extreme comedic punch-in: Older Bro turns red with white steam blasting out of BOTH ears!
  s16_ear_steam_rage: [
    { f: 911, pos: [-0.85, 1.72, 4.0], look: [-0.85, 1.12, -0.75], fov: 40 },
    { f: 988, pos: [-0.85, 1.60, 3.2], look: [-0.85, 1.14, -0.75], fov: 36, ease: 'easeOut' },
  ],
  // 17. Confrontation two-shot: Older Bro points furiously shouting across at Younger Bro!
  s17_shout_how_dare: [
    { f: 989,  pos: [-0.15, 1.80, 5.2], look: [0.0, 1.04, -0.75], fov: 42 },
    { f: 1036, pos: [0.10,  1.72, 4.7], look: [0.0, 1.04, -0.75], fov: 40, ease: 'easeOut' },
  ],
  // 18. Deadpan reaction close-up: Younger Bro blinks slowly, completely unfazed!
  s18_aloof_deadpan: [
    { f: 1037, pos: [0.78, 1.66, 3.8], look: [0.68, 1.06, -0.75], fov: 38 },
    { f: 1080, pos: [0.66, 1.60, 3.4], look: [0.68, 1.06, -0.75], fov: 37 },
  ],
  // 19. Shameless excuse: Younger Bro shrugs holding up his green 98% phone ("Mine was almost dead too!")!
  s19_shameless_excuse: [
    { f: 1081, pos: [0.68, 1.72, 4.2], look: [0.68, 1.10, -0.75], fov: 40 },
    { f: 1138, pos: [0.68, 1.64, 3.6], look: [0.68, 1.12, -0.75], fov: 38, ease: 'easeOut' },
  ],
  // 20. Outdoor Chase War! Wide sunny courtyard tracking shot as Older Bro chases Younger Bro with a pillow!
  s20_chase_war_yard: [
    { f: 1139, pos: [-1.35, 1.96, 7.6], look: [-1.10, 1.05, 2.25], fov: 43 },
    { f: 1225, pos: [1.35,  1.90, 7.2], look: [1.10,  1.05, 2.25], fov: 42 },
  ],
  // 21. Golden-hour push on Older Bro sighing over the Law of the Khmer House!
  s21_khmer_house_law: [
    { f: 1226, pos: [-0.55, 1.74, 5.8], look: [-0.48, 1.06, 2.05], fov: 39 },
    { f: 1264, pos: [-0.48, 1.66, 5.2], look: [-0.48, 1.06, 2.05], fov: 37, ease: 'easeOut' },
  ],
  // 22. Comedic Side-by-Side Punchline: Sad 4% Older Bro vs. Victorious 98% Younger Bro!
  s22_charge_first_punch: [
    { f: 1265, pos: [-0.22, 1.82, 6.6], look: [0.0, 1.10, 2.05], fov: 42 },
    { f: 1322, pos: [0.22,  1.76, 6.0], look: [0.0, 1.10, 2.05], fov: 40, ease: 'easeOut' },
  ],
  // 23. Sunset Viewer Question: Older Bro holds up the white charger plug & asks the audience!
  s23_viewer_question: [
    { f: 1323, pos: [-0.20, 1.78, 6.3], look: [0.0, 1.08, 2.05], fov: 41 },
    { f: 1395, pos: [0.20,  1.72, 5.8], look: [0.0, 1.08, 2.05], fov: 39 },
  ],
  // 24. Cheerful Sunset Crane Pullback over the Khmer house + Like & Comment CTA badges!
  s24_like_comment_finale: [
    { f: 1396, pos: [0.0, 1.92, 7.4], look: [0.0, 1.18, 2.05],  fov: 43 },
    { f: 1462, pos: [0.0, 2.88, 9.8], look: [0.0, 1.48, -0.40], fov: 44, ease: 'smooth' },
  ],
};

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  return camFromKeys(K, f, { creep: 0.001, kicks: KICKS });
};

// ---------- Strict Quality Lock: dofAt ALWAYS returns cinf: 0 (100% razor-sharp) ----------
export const dofAt = (f) => {
  const C = camAt(f);
  const dx = C.pos[0] - C.look[0], dy = C.pos[1] - C.look[1], dz = C.pos[2] - C.look[2];
  return { focus: Math.hypot(dx, dy, dz), cinf: 0, near: 0.5 };
};

// ---------- Dynamic 3D World State ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const id = S.id;
  const setupCharging = id === 's07_rush_plug_wall' || id === 's08_walk_shower_towel' || id === 's09_dream_100pct' || id === 's01_hook_khmer_betrayal' || id === 's02_hook_painful_heart';
  const unpluggedLeft = id === 's03_hook_sneak_unplug' || id === 's04_hook_12pct_victim' || (f >= 464 && f <= 1138);
  const chargerRight = id === 's05_hook_89pct_thief' || (f >= 723 && f <= 1138);
  const hotPhoneB = id === 's13_turn_look_corner' || id === 's14_steaming_hot_phone' || id === 's15_ninety_eight_pct';

  return {
    hidePhoneA: id === 's06_game_low_battery' || id === 's11_pick_up_freeze' || f >= 989,
    hidePhoneB: f >= 1081,
    phoneACharging: setupCharging,
    chargerLeft: setupCharging,
    unpluggedLeft,
    chargerRight,
    hotPhoneB,
    dreamGlowPos: id === 's09_dream_100pct' ? [3.05, 1.72, -1.02] : null,
  };
};

// ---------- Per-Frame 2D Bean-Head Character Staging ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idO = idle(f, 2), idY = idle(f, 5);
  const blO = blinkAt(f, 2), blY = blinkAt(f, 5);
  const wv = f * 0.22;

  const siblingSit = (role, x, z, opts = {}) => {
    const isO = role === 'olderBro';
    const id = isO ? idO : idY;
    const o = {
      mode: 'sit',
      expr: 'neutral',
      facing: 1,
      look: 0,
      sitPose: 'gameLow',
      seed: isO ? 2 : 5,
      blink: isO ? blO : blY,
      bob: id.bob,
      tilt: id.tilt * 0.5,
      headTilt: id.headTilt * 0.6,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `sit_${role}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.sitPose}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${o.wv}`;
    return {
      x,
      y: opts.y ?? 0,
      z,
      s: opts.s ?? 1.0,
      key,
      draw: (p) => T.siblingChar(p, role, o),
    };
  };

  const siblingStand = (role, x, z, opts = {}) => {
    const isO = role === 'olderBro';
    const id = isO ? idO : idY;
    const o = {
      mode: 'stand',
      expr: 'neutral',
      facing: isO ? 1 : -1,
      look: 0,
      pose: 'stand',
      towel: false,
      angryFlush: false,
      earSteam: false,
      seed: isO ? 2 : 5,
      blink: isO ? blO : blY,
      bob: id.bob,
      tilt: id.tilt,
      headTilt: id.headTilt,
      step: 0,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `${role}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.pose}_${o.towel ? 1 : 0}_${o.angryFlush ? 1 : 0}_${o.earSteam ? 1 : 0}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${q(o.step, 2)}_${o.wv}`;
    return {
      x,
      y: opts.y ?? 0,
      z,
      s: opts.s ?? 1.0,
      key,
      draw: (p) => T.siblingChar(p, role, o),
    };
  };

  switch (S.id) {
    case 's01_hook_khmer_betrayal':
      return [
        siblingStand('olderBro', -0.92, -0.65, { expr: 'heartbreak', facing: 0, pose: 'heartbreak' }),
        siblingStand('youngerBro', 0.12, -0.78, { expr: 'sneakGrin', facing: -1, pose: 'sneakCharger', tilt: -4 + idY.tilt }),
      ];

    case 's02_hook_painful_heart':
      return [
        siblingStand('olderBro', -0.90, -0.65, { expr: 'heartbreak', facing: 0, pose: 'heartbreak', blink: 0 }),
      ];

    case 's03_hook_sneak_unplug': {
      const u = M.easeOut(ramp(f, 93, 132));
      const yx = lerp(-1.12, -0.92, u);
      return [
        siblingStand('youngerBro', yx, -0.98, { expr: 'sneakGrin', facing: -1, pose: 'sneakCharger', step: f < 130 ? walk(f, 93, 0.9, 0.7).phase : 0 }),
      ];
    }

    case 's04_hook_12pct_victim':
      return [];

    case 's05_hook_89pct_thief':
      return [
        siblingStand('youngerBro', 1.12, -0.98, { expr: 'grin', facing: 1, pose: 'plugWall' }),
      ];

    case 's06_game_low_battery':
      return [
        siblingSit('olderBro', -0.05, -0.92, { expr: 'gamerFocus', facing: 0, sitPose: 'gameLow' }),
      ];

    case 's07_rush_plug_wall': {
      const u = M.easeOut(ramp(f, 309, 336));
      const ox = lerp(-0.78, -1.12, u);
      return [
        siblingStand('olderBro', ox, -0.98, { expr: 'relief', facing: -1, pose: 'plugWall', step: f < 334 ? walk(f, 309, 1.2, 0.75).phase : 0 }),
      ];
    }

    case 's08_walk_shower_towel': {
      const u = ramp(f, 356, 400);
      const ox = lerp(0.35, 2.65, u);
      return [
        siblingStand('olderBro', ox, -0.85, { expr: 'sweetSmile', facing: 1, pose: 'happyWalk', towel: true, step: walk(f, 356, 1.35, 0.78).phase }),
      ];
    }

    case 's09_dream_100pct':
      return [
        siblingStand('olderBro', 3.02, -0.95, { expr: 'sweetSmile', facing: -1, look: -0.3, pose: 'stand', towel: true }),
      ];

    case 's10_one_hour_return': {
      const u = ramp(f, 464, 543);
      const ox = lerp(2.55, -0.75, u);
      return [
        siblingStand('olderBro', ox, -0.85, { expr: 'sweetSmile', facing: -1, pose: 'happyWalk', towel: true, step: walk(f, 464, 1.25, 0.78).phase }),
      ];
    }

    case 's11_pick_up_freeze':
      return [
        siblingStand('olderBro', -1.15, -0.92, {
          expr: f < 576 ? 'sweetSmile' : 'frozenShock',
          facing: 0,
          pose: 'frozenPhone',
          towel: true,
          blink: f < 576 ? blO : 0,
          bob: f < 576 ? idO.bob : 0.002 * Math.sin(f * 0.6),
        }),
      ];

    case 's12_four_pct_unplugged':
      return [
        siblingStand('olderBro', -1.08, -0.96, { expr: 'frozenShock', facing: -1, pose: 'pointUnplugged', towel: true, blink: 0 }),
      ];

    case 's13_turn_look_corner':
      return [
        siblingStand('olderBro', -0.95, -0.92, { expr: 'shock', facing: 1, look: 0.7, pose: 'frozenPhone', towel: true }),
      ];

    case 's14_steaming_hot_phone':
      return [];

    case 's15_ninety_eight_pct':
      return [
        siblingSit('youngerBro', 1.06, -0.92, { expr: 'smugChill', facing: 1, sitPose: 'smugLounge' }),
      ];

    case 's16_ear_steam_rage':
      return [
        siblingStand('olderBro', -0.85, -0.75, { expr: 'earRage', facing: 0, pose: 'earRageFists', angryFlush: true, earSteam: true, blink: 0 }),
      ];

    case 's17_shout_how_dare':
      return [
        siblingStand('olderBro', -0.58, -0.75, { expr: 'shoutFury', facing: 1, pose: 'shoutAccuse', angryFlush: true, earSteam: true, tilt: 5 + idO.tilt }),
        siblingStand('youngerBro', 0.62, -0.75, { expr: 'aloofDeadpan', facing: -1, pose: 'stand' }),
      ];

    case 's18_aloof_deadpan':
      return [
        siblingStand('youngerBro', 0.68, -0.75, { expr: 'aloofDeadpan', facing: -1, pose: 'stand' }),
      ];

    case 's19_shameless_excuse':
      return [
        siblingStand('youngerBro', 0.68, -0.75, { expr: 'aloofDeadpan', facing: -1, pose: 'aloofExcuse' }),
      ];

    case 's20_chase_war_yard': {
      const u = ramp(f, 1139, 1225);
      const yx = lerp(-1.55, 2.25, u);
      const ox = yx - 1.05;
      const stY = walk(f, 1139, 2.35, 0.82).phase;
      const stO = walk(f + 6, 1139, 2.35, 0.82).phase;
      return [
        siblingStand('olderBro', ox, 2.25, { expr: 'shoutFury', facing: 1, pose: 'chaseAttack', angryFlush: true, step: stO, tilt: 8 }),
        siblingStand('youngerBro', yx, 2.28, { expr: 'laugh', facing: 1, pose: 'chaseRun', step: stY, tilt: 7 }),
      ];
    }

    case 's21_khmer_house_law':
      return [
        siblingStand('olderBro', -0.48, 2.05, { expr: 'sadSlump', facing: 0, pose: 'sadLowPhone' }),
      ];

    case 's22_charge_first_punch':
      return [
        siblingStand('olderBro', -0.54, 2.05, { expr: 'sadSlump', facing: 0, pose: 'sadLowPhone' }),
        siblingStand('youngerBro', 0.54, 2.05, { expr: 'laugh', facing: 0, pose: 'victoryHighPhone' }),
      ];

    case 's23_viewer_question':
      return [
        siblingStand('olderBro', -0.48, 2.05, { expr: 'questionLook', facing: 0, pose: 'askViewerCharger' }),
        siblingStand('youngerBro', 0.48, 2.05, { expr: 'grin', facing: -1, pose: 'victoryHighPhone' }),
      ];

    case 's24_like_comment_finale':
      return [
        siblingStand('olderBro', -0.50, 2.05, { expr: 'relief_open', facing: 0, pose: 'waveCTA' }),
        siblingStand('youngerBro', 0.50, 2.05, { expr: 'sweetSmile', facing: 0, pose: 'waveCTA' }),
      ];

    default:
      return [];
  }
};

// ---------- Clean Rollo 2D Visual Badges & Gag Cards (strictly above y = 76% subtitle zone) ----------
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const pulse = q(f * 0.24, 1);

  const badge = (kind, x, yWorld, z, sc = 0.56, extra = {}) => {
    const pct = extra.pct ?? 100;
    const pop = extra.pop ?? 1;
    const s = sc * Math.max(0.05, pop);
    return {
      x,
      y: yWorld - 1.365 * s,
      z,
      s,
      blob: false,
      shadow: false,
      order: 4,
      key: `fx_${kind}_${pct}_${pulse}`,
      draw: (p) => T.fxIconCard(p, kind, { pulse, pct }),
    };
  };

  switch (S.id) {
    case 's01_hook_khmer_betrayal':
      return [badge('brokenHeartBolt', -0.92, 1.86, -0.58, 0.54)];

    case 's02_hook_painful_heart':
      return [badge('brokenHeartBolt', -0.90, 1.84, -0.58, 0.56, { pop: M.back(ramp(f, 55, 68)) })];

    case 's04_hook_12pct_victim':
      return [badge('batteryLow', -1.78, 1.24, -1.16, 0.56, { pct: 12, pop: M.back(ramp(f, 145, 160)) })];

    case 's05_hook_89pct_thief':
      return [badge('batteryHigh', 1.72, 1.48, -1.14, 0.56, { pct: 89, pop: M.back(ramp(f, 195, 212)) })];

    case 's06_game_low_battery':
      return [badge('batteryLow', -0.05, 1.74, -0.86, 0.52, { pct: 12, pop: M.back(ramp(f, 268, 282)) })];

    case 's09_dream_100pct':
      return [badge('batteryHigh', 3.05, 1.86, -0.92, 0.60, { pct: 100, pop: M.back(ramp(f, 404, 420)) })];

    case 's10_one_hour_return':
      return f < 516 ? [badge('clock1h', lerp(2.2, 0.8, ramp(f, 464, 516)), 1.88, -0.78, 0.54, { pop: M.back(ramp(f, 465, 480)) })] : [];

    case 's11_pick_up_freeze':
      return f >= 576 ? [badge('shockBolts', -1.15, 1.86, -0.86, 0.58, { pop: M.back(ramp(f, 576, 590)) })] : [];

    case 's12_four_pct_unplugged':
      return [
        badge('batteryLow', -1.72, 1.54, -1.08, 0.54, { pct: 4, pop: M.back(ramp(f, 636, 650)) }),
        badge('unpluggedAlert', -1.08, 1.86, -0.88, 0.50, { pop: M.back(ramp(f, 658, 674)) }),
      ];

    case 's14_steaming_hot_phone':
      return [badge('fireHeat', 1.78, 1.38, -1.14, 0.52, { pop: M.back(ramp(f, 776, 792)) })];

    case 's15_ninety_eight_pct':
      return [badge('batteryHigh', 1.72, 1.56, -1.12, 0.58, { pct: 98, pop: M.back(ramp(f, 840, 856)) })];

    case 's19_shameless_excuse':
      return [badge('batteryHigh', 0.68, 1.84, -0.68, 0.54, { pct: 98, pop: M.back(ramp(f, 1084, 1098)) })];

    case 's20_chase_war_yard': {
      const u = ramp(f, 1139, 1225);
      const cx = lerp(-2.05, 1.75, u);
      return [badge('clashCloud', cx, 1.92, 2.32, 0.56)];
    }

    case 's22_charge_first_punch':
      return [
        badge('batteryLow', -0.54, 1.86, 2.12, 0.52, { pct: 4, pop: M.back(ramp(f, 1268, 1282)) }),
        badge('batteryHigh', 0.54, 1.88, 2.12, 0.54, { pct: 98, pop: M.back(ramp(f, 1280, 1294)) }),
      ];

    case 's23_viewer_question':
      return [badge('questionBadge', -0.48, 1.86, 2.12, 0.52, { pop: M.back(ramp(f, 1326, 1342)) })];

    case 's24_like_comment_finale':
      return [
        badge('likeBadge', -0.54, 1.96, 2.14, 0.58, { pop: M.back(ramp(f, 1400, 1416)) }),
        badge('commentBadge', 0.54, 1.96, 2.14, 0.58, { pop: M.back(ramp(f, 1416, 1432)) }),
      ];

    default:
      return [];
  }
};
