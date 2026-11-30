// Master 24-Shot Plan for "ជំងឺឈឺពោះចំម៉ោងលាងចានរបស់បងប្អូនខ្មែរ!"
// Synced to Khmer voice.mp3 (48.264s, 30 fps, TOTAL = 1448 frames, f0000 - f1447).
// Enforces: 100% razor-sharp (dofAt cinf === 0), continuous 3D camera motion, ZERO foreground occlusion,
// verified 9:16 framing, and clear y = 76% Rollo Khmer subtitle zone.

import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1448;

export const SHOTS = [
  // --- Scene 1: Hook — Mysterious Uncurable Dishwashing-Hour Stomachache! (0.00s - 5.53s, f0000 - f0166) ---
  { id: 's01_hook_baffled_doctor',       a: 0,    b: 78,   light: 'clinicDay'   }, // 0.00-2.60 "មានជំងឺចម្លែកមួយដែលគ្រូពេទ្យព្យាបាលមិនជា..."
  { id: 's02_hook_dishwash_stomachache', a: 79,   b: 166,  light: 'sirenAlert'  }, // 2.63-5.53 "នោះគឺជំងឺឈឺពោះចំម៉ោងលាងចានរបស់បងប្អូនខ្មែរ!"

  // --- Scene 2: Lively, Healthy Evening Dinner Feast & Stacks of Empty Bowls! (5.57s - 10.90s, f0167 - f0327) ---
  { id: 's03_dinner_table_feast',        a: 167,  b: 240,  light: 'dinnerWarm'  }, // 5.57-8.00 "ពេលកំពុងញ៉ាំបាយល្ងាច ទាំងអ្នក ទាំងប្អូនអ្នក"
  { id: 's04_healthy_laughing_siblings', a: 241,  b: 294,  light: 'sweetGold'   }, // 8.03-9.80 "សុទ្ធតែសុខភាពល្អ និយាយសើចសប្បាយ"
  { id: 's05_tall_empty_bowls',          a: 295,  b: 327,  light: 'dinnerWarm'  }, // 9.83-10.90 "ញ៉ាំអស់បាយរាប់ចាន!"

  // --- Scene 3: Spoon Clinks Down -> Mom's Laser Glare -> Escape War Begins! (10.93s - 16.43s, f0328 - f0493) ---
  { id: 's06_drop_spoon_freeze',         a: 328,  b: 375,  light: 'dinnerWarm'  }, // 10.93-12.50 "ប៉ុន្តែគ្រាន់តែដាក់ស្លាបព្រាចុះភ្លាម"
  { id: 's07_mom_glare_dirty_sink',      a: 376,  b: 441,  light: 'sirenAlert'  }, // 12.53-14.70 "ហើយឃើញម៉ែសម្លឹងទៅគំនរចានប្រឡាក់..."
  { id: 's08_escape_war_begins',         a: 442,  b: 493,  light: 'sirenAlert'  }, // 14.73-16.43 "សង្គ្រាមរត់គេចក៏ចាប់ផ្តើម!"

  // --- Scene 4: Synchronized Jump, Oscar Belly Pain & Olympic Bathroom Sprint! (16.47s - 23.57s, f0494 - f0707) ---
  { id: 's09_sync_jump_up',              a: 494,  b: 540,  light: 'sirenAlert'  }, // 16.47-18.00 "អ្នក និងប្អូនស្រាប់តែស្ទុះងើបព្រមគ្នា"
  { id: 's10_oscar_pain_clutch_belly',   a: 541,  b: 610,  light: 'sirenAlert'  }, // 18.03-20.33 "ធ្វើមុខដូចឈឺចាប់ខ្លាំង យកដៃខ្ទប់ពោះ"
  { id: 's11_olympic_sprint_start',      a: 611,  b: 655,  light: 'verandaDay'  }, // 20.37-21.83 "រួចរត់ប្រណាំងទៅបន្ទប់ទឹក"
  { id: 's12_olympic_photo_finish',      a: 656,  b: 707,  light: 'sweetGold'   }, // 21.87-23.57 "លឿនដូចកីឡាករអូឡាំពិក!"

  // --- Scene 5: Slam & Lock! Cutaway Inside Bathroom — 1 Hour Scrolling Phone! (23.60s - 30.47s, f0708 - f0914) ---
  { id: 's13_bathroom_slam_lock',        a: 708,  b: 763,  light: 'verandaDay'  }, // 23.60-25.43 "អ្នកណាដល់មុន ចូលចាក់សោជាប់ភ្លាម!"
  { id: 's14_no_stomachache_reveal',     a: 764,  b: 800,  light: 'bathBright'  }, // 25.47-26.67 "តាមពិតគ្មានឈឺពោះអីទេ"
  { id: 's15_scrolling_phone_chill',     a: 801,  b: 846,  light: 'bathBright'  }, // 26.70-28.20 "គឺចូលទៅអង្គុយលេងទូរស័ព្ទ"
  { id: 's16_one_hour_clock_wait',       a: 847,  b: 914,  light: 'bathBright'  }, // 28.23-30.47 "ជិតមួយម៉ោង ចាំទាល់តែគេលាងចានរួច!"

  // --- Scene 6: Loser's Tears at Mount Dishmore -> Clean Rack -> Fake "Oh, Washed?!" (30.50s - 39.47s, f0915 - f1184) ---
  { id: 's17_loser_tears_dish_mountain', a: 915,  b: 1002, light: 'sadVictim'   }, // 30.50-33.40 "ឯអ្នករត់ចាញ់វិញ ត្រូវឈរមើលភ្នំចានទាំងទឹកភ្នែក!"
  { id: 's18_winner_strolls_out',        a: 1003, b: 1056, light: 'verandaDay'  }, // 33.43-35.20 "ទម្រាំអ្នកក្នុងបន្ទប់ទឹកដើរចេញមក"
  { id: 's19_sparkling_clean_rack',      a: 1057, b: 1110, light: 'sweetGold'   }, // 35.23-37.00 "ចានស្អាតដាក់លើធ្នើរអស់"
  { id: 's20_pretend_innocent_setup',    a: 1111, b: 1140, light: 'dinnerWarm'  }, // 37.03-38.00 "ហើយវានៅធ្វើពុតសួរថា..."
  { id: 's21_oh_already_washed_quote',   a: 1141, b: 1184, light: 'dinnerWarm'  }, // 38.03-39.47 "«អូ! លាងរួចបាត់ហើយមែន?»"

  // --- Scene 7 & 8: Supreme Khmer Sibling Strategy + Winner vs Victim + Sunset CTA! (39.50s - 48.27s, f1185 - f1447) ---
  { id: 's22_supreme_strategy_trophy',   a: 1185, b: 1281, light: 'sweetGold'   }, // 39.50-42.70 "នេះហើយយុទ្ធសាស្ត្រគេចវេនលាងចានកម្រិតកំពូលរបស់បងប្អូនខ្មែរ!"
  { id: 's23_winner_vs_victim',          a: 1282, b: 1368, light: 'sunset'      }, // 42.73-45.60 "តើអ្នកជាអ្នករត់ឈ្នះ ឬជាជនរងគ្រោះឈរលាងចាន?"
  { id: 's24_like_comment_finale',       a: 1369, b: 1447, light: 'sunset'      }, // 45.63-48.27 "បើធ្លាប់ជួប កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Clean Rollo Lighting Presets ----------
export const LIGHTS = {
  clinicDay: {
    az: 46, el: 44, sky: '#e4f2ff', ground: '#6c855a', hemi: 1.26, sun: '#fff8e8', sunI: 2.38,
    fog: '#d8ecfc', fogNear: 95, fogFar: 760, skyTop: '#3580d6', skyHor: '#cce6fa',
    sunDisc: '#fffce8', sunSize: 0.0026, sat: 1.14, gain: '#ffffff', vig: 0.15, shadowExt: 28,
  },
  verandaDay: {
    az: 42, el: 40, sky: '#e2f0ff', ground: '#6d8258', hemi: 1.24, sun: '#fff4de', sunI: 2.40,
    fog: '#d6e9fa', fogNear: 95, fogFar: 760, skyTop: '#3880d4', skyHor: '#cbe3f7',
    sunDisc: '#fffbe6', sunSize: 0.0028, sat: 1.14, gain: '#ffffff', vig: 0.15, shadowExt: 28,
  },
  dinnerWarm: {
    az: 36, el: 31, sky: '#ffe4c4', ground: '#78624d', hemi: 1.24, sun: '#ffd089', sunI: 2.56,
    fog: '#f7d5ad', fogNear: 90, fogFar: 730, skyTop: '#3c6cb5', skyHor: '#ffd196',
    sunDisc: '#fff4c7', sunSize: 0.0038, sat: 1.16, gain: '#fffaf0', vig: 0.16, shadowExt: 28,
  },
  sweetGold: {
    az: 38, el: 34, sky: '#fff2cf', ground: '#7d6a4c', hemi: 1.28, sun: '#ffda85', sunI: 2.66,
    fog: '#ffedb8', fogNear: 85, fogFar: 700, skyTop: '#3e7bc9', skyHor: '#ffe4a3',
    sunDisc: '#fff9db', sunSize: 0.0045, sat: 1.17, gain: '#fffbf2', vig: 0.14, shadowExt: 28,
  },
  sirenAlert: {
    az: 45, el: 38, sky: '#ffded9', ground: '#6e5652', hemi: 1.22, sun: '#ffd0bf', sunI: 2.46,
    fog: '#f5ccc2', fogNear: 85, fogFar: 700, skyTop: '#355ea8', skyHor: '#ffc4b5',
    sunDisc: '#fff0d6', sunSize: 0.003, sat: 1.16, gain: '#fff6f5', vig: 0.18, shadowExt: 28,
  },
  bathBright: {
    az: 48, el: 44, sky: '#e6f6ff', ground: '#728894', hemi: 1.32, sun: '#fffaf0', sunI: 2.34,
    fog: '#dcf0fc', fogNear: 95, fogFar: 760, skyTop: '#3886db', skyHor: '#d2ecfc',
    sunDisc: '#fffce8', sunSize: 0.0024, sat: 1.14, gain: '#ffffff', vig: 0.14, shadowExt: 28,
  },
  sadVictim: {
    az: 46, el: 36, sky: '#d4e2f7', ground: '#5a6470', hemi: 1.20, sun: '#e3edf7', sunI: 2.14,
    fog: '#c0d2e8', fogNear: 80, fogFar: 650, skyTop: '#325282', skyHor: '#bed2eb',
    sunDisc: '#000000', sunSize: 0, sat: 1.08, gain: '#f4f8fc', vig: 0.19, shadowExt: 28,
  },
  sunset: {
    az: 26, el: 19, sky: '#f6c5d0', ground: '#6e524e', hemi: 1.20, sun: '#ffb66e', sunI: 2.65,
    fog: '#f4ac80', fogNear: 90, fogFar: 740, skyTop: '#5b5b8f', skyHor: '#f4a056',
    sunDisc: '#ffe6ad', sunSize: 0.0048, sat: 1.16, gain: '#fff4e8', vig: 0.16, shadowExt: 30,
  },
};

export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- Impact Camera Shakes Synced to Exact Khmer Speech Timestamps ----------
const KICKS = [
  { f: 18,   a: 0.044 }, // "ចម្លែកមួយ" mystery pop
  { f: 101,  a: 0.056 }, // "ជំងឺឈឺពោះ!" belly ache hit
  { f: 298,  a: 0.045 }, // "ញ៉ាំអស់បាយរាប់ចាន!" tall bowl stack pop
  { f: 362,  a: 0.048 }, // "ដាក់ស្លាបព្រាចុះភ្លាម" spoon clink freeze
  { f: 392,  a: 0.052 }, // "ឃើញម៉ែសម្លឹងទៅ..." Mom laser glare
  { f: 446,  a: 0.062 }, // "សង្គ្រាមរត់គេចក៏ចាប់ផ្តើម!" war clash
  { f: 509,  a: 0.058 }, // "ស្ទុះងើបព្រមគ្នា!" synchronized jump
  { f: 556,  a: 0.048 }, // "ឈឺចាប់ខ្លាំង!" fake agony
  { f: 612,  a: 0.054 }, // "រួចរត់ប្រណាំង!" sprint launch
  { f: 730,  a: 0.066 }, // "ចូលចាក់សោជាប់ភ្លាម!" door slam + padlock click!
  { f: 960,  a: 0.050 }, // "ភ្នំចានទាំងទឹកភ្នែក!" Mount Dishmore reveal
  { f: 1142, a: 0.054 }, // "«អូ! លាងរួចបាត់ហើយមែន?»" innocent gasp
  { f: 1245, a: 0.048 }, // "កម្រិតកំពូល!" supreme strategy
  { f: 1405, a: 0.042 }, // "ចុចឡៃ និងខមិន!" finale CTA
];

// ---------- Continuous 3D Camera Choreography (24 Shots, 100% Unobstructed Sightlines) ----------
const CAMS = {
  // 1. Frame-0 Hook: Energetic push onto Baffled Doctor shrugging beside Older Bro clutching belly!
  s01_hook_baffled_doctor: [
    { f: 0,  pos: [-0.24, 1.84, 6.6], look: [0.0, 1.08, 0.45], fov: 41 },
    { f: 78, pos: [0.16,  1.74, 5.8], look: [0.0, 1.08, 0.45], fov: 39, ease: 'easeOut' },
  ],
  // 2. Kitchen Sink + Wall Clock + Mount Dishmore as both brothers clutch stomachs in synchronized agony!
  s02_hook_dishwash_stomachache: [
    { f: 79,  pos: [0.25, 1.92, 6.2], look: [0.22, 1.18, -0.75], fov: 43 },
    { f: 166, pos: [0.22, 1.80, 5.3], look: [0.22, 1.18, -0.80], fov: 40, ease: 'easeOut' },
  ],
  // 3. Warm Khmer Family Dinner Feast: Mom + both brothers seated happily around steaming rice pot!
  s03_dinner_table_feast: [
    { f: 167, pos: [-3.95, 1.90, 6.3], look: [-3.60, 1.04, -0.62], fov: 42 },
    { f: 240, pos: [-3.30, 1.82, 5.8], look: [-3.60, 1.04, -0.62], fov: 41 },
  ],
  // 4. Push-in on healthy, laughing brothers spooning rice with 100% Health heart badge!
  s04_healthy_laughing_siblings: [
    { f: 241, pos: [-3.40, 1.78, 5.8], look: [-3.60, 1.02, -0.58], fov: 41 },
    { f: 294, pos: [-3.60, 1.70, 5.2], look: [-3.60, 1.02, -0.58], fov: 39, ease: 'easeOut' },
  ],
  // 5. Punchy push onto towering stacks of empty rice bowls on the table as brothers pat full bellies!
  s05_tall_empty_bowls: [
    { f: 295, pos: [-3.60, 1.76, 5.4], look: [-3.60, 0.98, -0.58], fov: 40 },
    { f: 327, pos: [-3.60, 1.66, 4.8], look: [-3.60, 0.98, -0.58], fov: 38, ease: 'easeOut' },
  ],
  // 6. Spoons clink onto table — both brothers freeze stiff!
  s06_drop_spoon_freeze: [
    { f: 328, pos: [-3.78, 1.74, 5.5], look: [-3.60, 0.98, -0.58], fov: 40 },
    { f: 375, pos: [-3.48, 1.68, 5.0], look: [-3.60, 0.98, -0.58], fov: 39, ease: 'easeOut' },
  ],
  // 7. Dramatic glide onto Khmer Mom crossing arms & shooting a piercing laser glare at Mount Dishmore!
  s07_mom_glare_dirty_sink: [
    { f: 376, pos: [-0.72, 1.84, 5.5], look: [-0.52, 1.12, -0.92], fov: 41 },
    { f: 441, pos: [-0.42, 1.74, 4.8], look: [-0.48, 1.12, -0.92], fov: 39, ease: 'easeOut' },
  ],
  // 8. Escape War Begins! Alert pulse & lightning clash between the panicked brothers!
  s08_escape_war_begins: [
    { f: 442, pos: [-3.60, 1.82, 5.7], look: [-3.60, 1.08, -0.56], fov: 41 },
    { f: 493, pos: [-3.60, 1.72, 5.0], look: [-3.60, 1.08, -0.56], fov: 39, ease: 'easeOut' },
  ],
  // 9. Both brothers spring simultaneously out of their chairs!
  s09_sync_jump_up: [
    { f: 494, pos: [-3.60, 1.86, 5.9], look: [-3.60, 1.12, -0.45], fov: 42 },
    { f: 540, pos: [-3.60, 1.78, 5.3], look: [-3.60, 1.14, -0.45], fov: 40, ease: 'easeOut' },
  ],
  // 10. Tight comedic two-shot: over-the-top Oscar agony faces clutching stomachs!
  s10_oscar_pain_clutch_belly: [
    { f: 541, pos: [-3.50, 1.72, 5.0], look: [-3.55, 1.06, -0.35], fov: 39 },
    { f: 610, pos: [-3.60, 1.62, 4.4], look: [-3.55, 1.06, -0.35], fov: 37, ease: 'easeOut' },
  ],
  // 11. High-speed lateral tracking glide as both brothers sprint neck-and-neck across the terrace!
  s11_olympic_sprint_start: [
    { f: 611, pos: [-2.10, 1.82, 6.2], look: [-2.00, 1.02, 0.35], fov: 42 },
    { f: 655, pos: [0.45,  1.78, 5.9], look: [0.55,  1.02, 0.35], fov: 41 },
  ],
  // 12. Olympic Photo Finish! Younger Bro bursts through the red finish ribbon toward the Bathroom Door!
  s12_olympic_photo_finish: [
    { f: 656, pos: [1.65, 1.84, 6.1], look: [1.85, 1.06, 0.25], fov: 42 },
    { f: 707, pos: [3.25, 1.76, 5.6], look: [3.35, 1.06, -0.15], fov: 40, ease: 'easeOut' },
  ],
  // 13. SLAM & LOCK! Bathroom door slams shut with Golden Padlock right in Older Bro's panicked face!
  s13_bathroom_slam_lock: [
    { f: 708, pos: [3.95, 1.80, 5.0], look: [4.15, 1.12, -0.95], fov: 40 },
    { f: 763, pos: [4.10, 1.70, 4.3], look: [4.18, 1.12, -0.95], fov: 38, ease: 'easeOut' },
  ],
  // 14. Dollhouse Cutaway Reveal inside Bathroom: Younger Bro sitting comfortably on closed toilet grinning!
  s14_no_stomachache_reveal: [
    { f: 764, pos: [4.15, 1.76, 4.2], look: [4.35, 1.02, -1.52], fov: 40 },
    { f: 800, pos: [4.35, 1.68, 3.6], look: [4.35, 1.02, -1.52], fov: 38, ease: 'easeOut' },
  ],
  // 15. Tight push-in on Younger Bro happily scrolling videos/games on his glowing smartphone!
  s15_scrolling_phone_chill: [
    { f: 801, pos: [4.48, 1.64, 3.4], look: [4.35, 1.04, -1.52], fov: 38 },
    { f: 846, pos: [4.28, 1.58, 2.9], look: [4.35, 1.04, -1.52], fov: 36, ease: 'easeOut' },
  ],
  // 16. Spinning 1-Hour Clock above Bathroom Booth while Younger Bro kicks his feet waiting out the dishes!
  s16_one_hour_clock_wait: [
    { f: 847, pos: [4.20, 1.76, 3.8], look: [4.35, 1.14, -1.52], fov: 40 },
    { f: 914, pos: [4.50, 1.82, 4.3], look: [4.35, 1.14, -1.52], fov: 41 },
  ],
  // 17. Sad Victim Mode: Older Bro in yellow gloves crying waterfall tears beside Mount Dishmore!
  s17_loser_tears_dish_mountain: [
    { f: 915,  pos: [-0.35, 1.84, 5.4], look: [-0.22, 1.12, -0.82], fov: 41 },
    { f: 1002, pos: [-0.22, 1.72, 4.6], look: [-0.22, 1.12, -0.82], fov: 39, ease: 'easeOut' },
  ],
  // 18. Bathroom door swings open — Younger Bro strolls out stretching & whistling refreshed!
  s18_winner_strolls_out: [
    { f: 1003, pos: [4.35, 1.82, 5.2], look: [4.20, 1.06, -0.75], fov: 41 },
    { f: 1056, pos: [3.65, 1.76, 4.8], look: [3.55, 1.06, -0.45], fov: 39 },
  ],
  // 19. Sparkling Clean Dish Rack gleaming with gold stars beside exhausted, sweat-wiping Older Bro!
  s19_sparkling_clean_rack: [
    { f: 1057, pos: [0.55, 1.82, 5.2], look: [0.28, 1.10, -0.82], fov: 41 },
    { f: 1110, pos: [0.22, 1.74, 4.6], look: [0.25, 1.10, -0.82], fov: 39, ease: 'easeOut' },
  ],
  // 20. Younger Bro saunters right up to the clean kitchen sink putting on a shamelessly fake innocent look!
  s20_pretend_innocent_setup: [
    { f: 1111, pos: [0.48, 1.80, 5.4], look: [0.22, 1.06, -0.58], fov: 41 },
    { f: 1140, pos: [0.26, 1.74, 4.9], look: [0.18, 1.06, -0.58], fov: 39 },
  ],
  // 21. Punchy comedic two-shot: «អូ! លាងរួចបាត់ហើយមែន?» vs Older Bro's deadpan fury & anger vein!
  s21_oh_already_washed_quote: [
    { f: 1141, pos: [0.18, 1.72, 4.8], look: [0.16, 1.08, -0.52], fov: 39 },
    { f: 1184, pos: [0.16, 1.62, 4.2], look: [0.16, 1.08, -0.52], fov: 37, ease: 'easeOut' },
  ],
  // 22. Supreme Khmer Sibling Strategy! Golden Aura + Strategy Crown over proud Younger Bro!
  s22_supreme_strategy_trophy: [
    { f: 1185, pos: [-0.32, 1.86, 6.2], look: [0.0, 1.10, 0.45], fov: 42 },
    { f: 1281, pos: [0.28,  1.76, 5.5], look: [0.0, 1.10, 0.45], fov: 40, ease: 'easeOut' },
  ],
  // 23. Sunset Viewer Question: Are you the Winner (Crown) or the Dishwashing Victim (Soapy Sponge)?
  s23_winner_vs_victim: [
    { f: 1282, pos: [0.28,  1.84, 6.3], look: [0.0, 1.08, 0.45], fov: 42 },
    { f: 1368, pos: [-0.28, 1.78, 5.8], look: [0.0, 1.08, 0.45], fov: 40 },
  ],
  // 24. Warm Sunset Crane Pullback + Rollo Thumbs-Up Like & Comment CTA Badges with the whole family!
  s24_like_comment_finale: [
    { f: 1369, pos: [0.0, 1.92, 7.2], look: [0.0, 1.16, 0.45],  fov: 43 },
    { f: 1447, pos: [0.0, 2.85, 9.5], look: [0.0, 1.45, -0.65], fov: 44, ease: 'smooth' },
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
  const bathCutaway =
    S.id === 's14_no_stomachache_reveal' ||
    S.id === 's15_scrolling_phone_chill' ||
    S.id === 's16_one_hour_clock_wait';

  let bathDoorAngle = 0;
  if (S.id === 's11_olympic_sprint_start' || S.id === 's12_olympic_photo_finish') {
    bathDoorAngle = -72; // wide open inviting target!
  } else if (S.id === 's13_bathroom_slam_lock') {
    bathDoorAngle = f < 728 ? lerp(-72, 0, M.easeIn(ramp(f, 708, 728))) : 0;
  } else if (S.id === 's18_winner_strolls_out') {
    bathDoorAngle = lerp(0, -78, M.easeOut(ramp(f, 1003, 1024)));
  } else if (f > 1056) {
    bathDoorAngle = -35;
  }

  return {
    dinnerFinished: f >= 295,
    spoonsDropped: f >= 342,
    dishesClean: f >= 1003,
    clockSpin: S.id === 's16_one_hour_clock_wait',
    bathCutaway,
    bathDoorAngle,
    doorLocked: S.id === 's13_bathroom_slam_lock' && f >= 728,
    showFinishRibbon: S.id === 's12_olympic_photo_finish' && f < 696,
    alertPulse: S.id === 's08_escape_war_begins',
    alertPos: [-3.60, 1.50, -0.45],
    champAura: S.id === 's22_supreme_strategy_trophy',
    champAuraPos: [0.46, 1.12, 0.38],
  };
};

// ---------- Per-Frame 2D Bean-Head Character Staging ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idO = idle(f, 2), idY = idle(f, 5), idM = idle(f, 8), idD = idle(f, 11);
  const blO = blinkAt(f, 2), blY = blinkAt(f, 5), blM = blinkAt(f, 8), blD = blinkAt(f, 11);
  const wv = f * 0.22;

  const charSit = (role, x, z, opts = {}) => {
    const id = role === 'olderBro' ? idO : role === 'youngerBro' ? idY : idM;
    const bl = role === 'olderBro' ? blO : role === 'youngerBro' ? blY : blM;
    const seed = role === 'olderBro' ? 2 : role === 'youngerBro' ? 5 : 8;
    const o = {
      mode: 'sitChair',
      expr: 'neutral',
      facing: role === 'olderBro' ? 1 : -1,
      look: 0,
      sitPose: 'relax',
      seed,
      blink: bl,
      bob: id.bob,
      tilt: id.tilt * 0.5,
      headTilt: id.headTilt * 0.6,
      wv: q(wv, 1),
      sweatDrop: false,
      cryTears: false,
      angerVein: false,
      ...opts,
    };
    const key = `sit_${role}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.sitPose}_${o.sweatDrop ? 1 : 0}_${o.cryTears ? 1 : 0}_${o.angerVein ? 1 : 0}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${o.wv}`;
    return {
      x,
      y: opts.y ?? 0,
      z,
      s: opts.s ?? 1.0,
      key,
      draw: (p) => T.familyChar(p, role, o),
    };
  };

  const charStand = (role, x, z, opts = {}) => {
    const id = role === 'olderBro' ? idO : role === 'youngerBro' ? idY : role === 'khmerMom' ? idM : idD;
    const bl = role === 'olderBro' ? blO : role === 'youngerBro' ? blY : role === 'khmerMom' ? blM : blD;
    const seed = role === 'olderBro' ? 2 : role === 'youngerBro' ? 5 : role === 'khmerMom' ? 8 : 11;
    const o = {
      mode: 'stand',
      expr: 'neutral',
      facing: role === 'olderBro' ? 1 : -1,
      look: 0,
      pose: 'stand',
      run: false,
      gloves: false,
      cryTears: false,
      sweatDrop: false,
      angerVein: false,
      seed,
      blink: bl,
      bob: id.bob,
      tilt: id.tilt,
      headTilt: id.headTilt,
      step: 0,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `std_${role}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.pose}_${o.run ? 1 : 0}_${o.gloves ? 1 : 0}_${o.cryTears ? 1 : 0}_${o.sweatDrop ? 1 : 0}_${o.angerVein ? 1 : 0}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${q(o.step, 2)}_${o.wv}`;
    return {
      x,
      y: opts.y ?? 0,
      z,
      s: opts.s ?? 1.0,
      key,
      draw: (p) => T.familyChar(p, role, o),
    };
  };

  switch (S.id) {
    case 's01_hook_baffled_doctor':
      return [
        charStand('doctor', -0.46, 0.48, { expr: 'baffledDoc', facing: 1, pose: 'docShrug' }),
        charStand('olderBro', 0.48, 0.50, { expr: 'agonyFake', facing: -1, pose: 'clutchBelly', tilt: -7 + idO.tilt, sweatDrop: true }),
      ];

    case 's02_hook_dishwash_stomachache':
      return [
        charStand('olderBro', -0.52, -0.46, { expr: 'agonyFake', facing: 1, pose: 'clutchBelly', tilt: 7 + idO.tilt, sweatDrop: true }),
        charStand('youngerBro', 0.92, -0.46, { expr: 'slyPeek', facing: -1, pose: 'clutchBelly', tilt: -7 + idY.tilt, sweatDrop: true }),
      ];

    case 's03_dinner_table_feast':
      return [
        charStand('khmerMom', -3.60, -1.12, { expr: 'smile_closed', facing: 0, pose: 'stand' }),
        charSit('olderBro', -4.42, -0.54, { expr: 'happyMunch', facing: 1, sitPose: 'eatRice' }),
        charSit('youngerBro', -2.78, -0.54, { expr: 'feastLaugh', facing: -1, sitPose: 'eatRice' }),
      ];

    case 's04_healthy_laughing_siblings':
      return [
        charSit('olderBro', -4.38, -0.54, { expr: 'feastLaugh', facing: 1, sitPose: 'eatRice' }),
        charSit('youngerBro', -2.82, -0.54, { expr: 'feastLaugh', facing: -1, sitPose: 'eatRice' }),
      ];

    case 's05_tall_empty_bowls':
      return [
        charSit('olderBro', -4.38, -0.54, { expr: 'relief_open', facing: 1, sitPose: 'fullBelly' }),
        charSit('youngerBro', -2.82, -0.54, { expr: 'grin', facing: -1, sitPose: 'fullBelly' }),
      ];

    case 's06_drop_spoon_freeze':
      return [
        charSit('olderBro', -4.38, -0.54, {
          expr: f < 346 ? 'smile' : 'freezeShock',
          facing: 1,
          look: f < 346 ? 0 : 0.6,
          sitPose: f < 346 ? 'dropSpoon' : 'relax',
          blink: 0,
          sweatDrop: f >= 348,
        }),
        charSit('youngerBro', -2.82, -0.54, {
          expr: f < 346 ? 'smile' : 'freezeShock',
          facing: -1,
          look: f < 346 ? 0 : 0.6,
          sitPose: 'relax',
          blink: 0,
          sweatDrop: f >= 348,
        }),
      ];

    case 's07_mom_glare_dirty_sink':
      return [
        charStand('khmerMom', -1.08, -0.62, { expr: 'momLaser', facing: 1, look: 0.7, pose: 'momCrossGlare', blink: 0 }),
      ];

    case 's08_escape_war_begins':
      return [
        charSit('olderBro', -4.38, -0.54, { expr: 'freezeShock', facing: 1, look: 0.5, sitPose: 'clutchBellySit', sweatDrop: true }),
        charSit('youngerBro', -2.82, -0.54, { expr: 'slyPeek', facing: -1, look: -0.5, sitPose: 'clutchBellySit', sweatDrop: true }),
      ];

    case 's09_sync_jump_up': {
      const u = M.back(ramp(f, 496, 516), 1.6);
      const jumpY = f < 520 ? Math.sin(ramp(f, 496, 520) * Math.PI) * 0.22 : 0;
      return [
        charStand('olderBro', lerp(-4.38, -4.16, clamp(u, 0, 1)), -0.44, {
          y: jumpY, expr: 'agonyFake', facing: 1, pose: 'jumpUpBelly', tilt: 8 + idO.tilt, sweatDrop: true,
        }),
        charStand('youngerBro', lerp(-2.82, -3.04, clamp(u, 0, 1)), -0.44, {
          y: jumpY, expr: 'agonyFake', facing: -1, pose: 'jumpUpBelly', tilt: -8 + idY.tilt, sweatDrop: true,
        }),
      ];
    }

    case 's10_oscar_pain_clutch_belly':
      return [
        charStand('olderBro', -4.02, -0.35, { expr: 'agonyFake', facing: 1, pose: 'clutchBelly', tilt: 10 + idO.tilt, sweatDrop: true }),
        charStand('youngerBro', -3.08, -0.35, { expr: 'slyPeek', facing: -1, pose: 'clutchBelly', tilt: -10 + idY.tilt, sweatDrop: true }),
      ];

    case 's11_olympic_sprint_start': {
      const u = ramp(f, 611, 655);
      const stO = walk(f, 611, 3.6, 0.85).phase;
      const stY = walk(f + 4, 611, 3.7, 0.85).phase;
      return [
        charStand('olderBro', lerp(-2.55, 0.15, u), 0.26, {
          expr: 'sprintGrit', facing: 1, pose: 'sprintBelly', run: true, step: stO, tilt: 15, sweatDrop: true,
        }),
        charStand('youngerBro', lerp(-2.05, 0.82, u), 0.48, {
          expr: 'sprintGrit', facing: 1, pose: 'sprintBelly', run: true, step: stY, tilt: 16, sweatDrop: true,
        }),
      ];
    }

    case 's12_olympic_photo_finish': {
      const u = ramp(f, 656, 707);
      const stO = walk(f, 611, 3.6, 0.85).phase;
      const stY = walk(f + 4, 611, 3.8, 0.85).phase;
      return [
        charStand('olderBro', lerp(1.15, 2.85, u), 0.24, {
          expr: 'sprintGrit', facing: 1, pose: 'sprintBelly', run: true, step: stO, tilt: 15, sweatDrop: true,
        }),
        charStand('youngerBro', lerp(1.85, 3.85, u), 0.42, {
          expr: 'grin', facing: 1, pose: 'sprintBelly', run: true, step: stY, tilt: 17,
        }),
      ];
    }

    case 's13_bathroom_slam_lock': {
      const out = [
        charStand('olderBro', lerp(3.45, 3.82, M.easeOut(ramp(f, 708, 732))), -0.65, {
          expr: 'freezeShock', facing: 1, pose: 'lockedOutBang', tilt: 6 + idO.tilt, sweatDrop: true,
        }),
      ];
      if (f < 722) {
        out.push(
          charStand('youngerBro', lerp(4.05, 4.35, ramp(f, 708, 722)), lerp(-0.85, -1.45, ramp(f, 708, 722)), {
            expr: 'grin', facing: 1, pose: 'sprintBelly', run: true, step: walk(f, 708, 3.2, 0.8).phase,
          })
        );
      }
      return out;
    }

    case 's14_no_stomachache_reveal':
      return [
        charSit('youngerBro', 4.35, -1.52, { expr: 'chillPhone', facing: 0, sitPose: 'relax' }),
      ];

    case 's15_scrolling_phone_chill':
      return [
        charSit('youngerBro', 4.35, -1.52, { expr: 'chillPhone', facing: 0, sitPose: 'scrollPhoneSit' }),
      ];

    case 's16_one_hour_clock_wait':
      return [
        charSit('youngerBro', 4.35, -1.52, { expr: 'feastLaugh', facing: 0, sitPose: 'scrollPhoneSit' }),
      ];

    case 's17_loser_tears_dish_mountain':
      return [
        charStand('olderBro', -0.62, -0.52, {
          expr: 'cryWaterfall', facing: 1, look: 0.4, pose: 'sadSponge', gloves: true, cryTears: true, blink: 0,
        }),
      ];

    case 's18_winner_strolls_out': {
      const u = ramp(f, 1008, 1056);
      const st = walk(f, 1008, 1.15, 0.72).phase;
      return [
        charStand('youngerBro', lerp(4.25, 3.25, u), lerp(-1.10, -0.35, u), {
          expr: 'whistle', facing: -1, pose: 'strollStretch', step: st,
        }),
      ];
    }

    case 's19_sparkling_clean_rack':
      return [
        charStand('olderBro', -0.32, -0.52, {
          expr: 'exhaustedWipe', facing: 1, pose: 'tiredSponge', gloves: true, sweatDrop: true,
        }),
      ];

    case 's20_pretend_innocent_setup': {
      const u = M.easeOut(ramp(f, 1111, 1136));
      const st = f < 1135 ? walk(f, 1111, 1.15, 0.72).phase : 0;
      return [
        charStand('olderBro', -0.30, -0.52, {
          expr: 'exhaustedWipe', facing: 1, look: 0.5, pose: 'tiredSponge', gloves: true, sweatDrop: true,
        }),
        charStand('youngerBro', lerp(0.95, 0.58, u), -0.48, {
          expr: 'fakeInnocent', facing: -1, pose: 'stand', step: st,
        }),
      ];
    }

    case 's21_oh_already_washed_quote':
      return [
        charStand('olderBro', -0.28, -0.50, {
          expr: 'deadpanFury', facing: 1, look: 0.6, pose: 'sadSponge', gloves: true, angerVein: true, blink: 0,
        }),
        charStand('youngerBro', 0.56, -0.48, {
          expr: 'fakeInnocent', facing: -1, pose: 'fakeOhAsk', headTilt: -6, blink: 0,
        }),
      ];

    case 's22_supreme_strategy_trophy':
      return [
        charStand('olderBro', -0.46, 0.45, {
          expr: 'deadpanFury', facing: 1, look: 0.5, pose: 'sadSponge', gloves: true, angerVein: true,
        }),
        charStand('youngerBro', 0.46, 0.45, {
          expr: 'proudChamp', facing: 0, pose: 'champPhone',
        }),
      ];

    case 's23_winner_vs_victim':
      return [
        charStand('youngerBro', -0.48, 0.45, {
          expr: 'proudChamp', facing: 0, pose: 'champPhone',
        }),
        charStand('olderBro', 0.48, 0.45, {
          expr: 'cryWaterfall', facing: 0, pose: 'sadSponge', gloves: true, cryTears: true,
        }),
      ];

    case 's24_like_comment_finale':
      return [
        charStand('khmerMom', 0.0, -0.05, { expr: 'relief_open', facing: 0, pose: 'waveCTA' }),
        charStand('olderBro', -0.68, 0.48, { expr: 'relief_open', facing: 0, pose: 'waveCTA' }),
        charStand('youngerBro', 0.68, 0.48, { expr: 'feastLaugh', facing: 0, pose: 'waveCTA' }),
      ];

    default:
      return [];
  }
};

// ---------- Clean Rollo 2D Visual Badges & Gag Cards (strictly above y = 76% subtitle zone) ----------
// Card icon center cy=360 sits at y_world = a.y + 1.365 * a.s!
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const pulse = q(f * 0.24, 1);

  const badge = (kind, x, yWorld, z, sc = 0.56, extra = {}) => {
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
      key: `fx_${kind}_${pulse}`,
      draw: (p) => T.fxIconCard(p, kind, { pulse }),
    };
  };

  switch (S.id) {
    case 's01_hook_baffled_doctor':
      return [badge('medMysteryBadge', -0.02, 1.92, 0.56, 0.56, { pop: M.back(ramp(f, 4, 20)) })];

    case 's02_hook_dishwash_stomachache':
      return [badge('bellyAcheBolt', 0.22, 1.88, -0.40, 0.54, { pop: M.back(ramp(f, 82, 98)) })];

    case 's04_healthy_laughing_siblings':
      return [badge('health100Badge', -3.60, 1.76, -0.48, 0.54, { pop: M.back(ramp(f, 244, 260)) })];

    case 's07_mom_glare_dirty_sink':
      return [badge('momAlertEye', -1.08, 1.96, -0.54, 0.50, { pop: M.back(ramp(f, 380, 396)) })];

    case 's08_escape_war_begins':
      return [badge('escapeWarClash', -3.60, 1.76, -0.42, 0.58, { pop: M.back(ramp(f, 444, 460)) })];

    case 's10_oscar_pain_clutch_belly':
      return [badge('bellyAcheBolt', -3.55, 1.84, -0.28, 0.52, { pop: M.back(ramp(f, 544, 560)) })];

    case 's12_olympic_photo_finish': {
      const u = ramp(f, 656, 707);
      return [badge('olympicStopwatch', lerp(1.85, 3.55, u), 1.92, 0.52, 0.52)];
    }

    case 's13_bathroom_slam_lock':
      if (f < 728) return [];
      return [badge('padlockBadge', 4.38, 1.84, -0.88, 0.54, { pop: M.back(ramp(f, 728, 742)) })];

    case 's15_scrolling_phone_chill':
      return [badge('phoneFunBubble', 4.35, 1.76, -1.42, 0.52, { pop: M.back(ramp(f, 804, 818)) })];

    case 's16_one_hour_clock_wait':
      return [badge('oneHourClock', 4.35, 1.84, -1.42, 0.54, { pop: M.back(ramp(f, 850, 866)) })];

    case 's17_loser_tears_dish_mountain':
      return [badge('sadRainCloud', -0.62, 1.94, -0.44, 0.56, { pop: M.back(ramp(f, 920, 936)) })];

    case 's19_sparkling_clean_rack':
      return [badge('cleanSparkles', 0.78, 1.56, -0.88, 0.56, { pop: M.back(ramp(f, 1060, 1076)) })];

    case 's21_oh_already_washed_quote':
      return [badge('questionOhBubble', 0.56, 1.88, -0.40, 0.52, { pop: M.back(ramp(f, 1143, 1157)) })];

    case 's22_supreme_strategy_trophy':
      return [badge('strategyCrown', 0.46, 1.96, 0.52, 0.56, { pop: M.back(ramp(f, 1190, 1206)) })];

    case 's23_winner_vs_victim':
      return [
        badge('strategyCrown', -0.48, 1.94, 0.52, 0.52, { pop: M.back(ramp(f, 1286, 1302)) }),
        badge('spongeVictimBadge', 0.48, 1.94, 0.52, 0.52, { pop: M.back(ramp(f, 1312, 1328)) }),
      ];

    case 's24_like_comment_finale':
      return [
        badge('likeBadge', -0.58, 2.02, 0.56, 0.58, { pop: M.back(ramp(f, 1375, 1392)) }),
        badge('commentBadge', 0.58, 2.02, 0.56, 0.58, { pop: M.back(ramp(f, 1392, 1408)) }),
      ];

    default:
      return [];
  }
};
