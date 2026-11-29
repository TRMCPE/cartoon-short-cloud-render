// Master 26-Shot Plan for "ច្បាប់ប្អូនខ្មែរ — និយាយផ្អែមពេលណា ដឹងតែបាត់លុយពេលហ្នឹង!"
// Synced to Khmer voice.mp3 (50.664s, 30 fps, TOTAL = 1520 frames, f0000 - f1519).
// Enforces: 100% razor-sharp (dofAt cinf === 0), continuous 3D camera motion, ZERO foreground occlusion,
// verified 9:16 framing, and clear y = 76% Rollo Khmer subtitle zone.

import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1520;

export const SHOTS = [
  // --- Scene 1: Hook — Daily Bickering -> Sudden Water & Massage -> Clutch Your Wallet! (0.00s - 6.40s, f0000 - f0192) ---
  { id: 's01_hook_daily_bicker',   a: 0,    b: 62,   light: 'verandaDay' }, // 0.00-2.07 "បើប្អូនអ្នកដែលធ្លាប់ឈ្លោះគ្នារាល់ថ្ងៃ"
  { id: 's02_hook_offer_water',    a: 63,   b: 109,  light: 'verandaDay' }, // 2.10-3.63 "ស្រាប់តែហុចទឹក ហើយដើរមក"
  { id: 's03_hook_shoulder_rub',   a: 110,  b: 135,  light: 'verandaDay' }, // 3.67-4.50 "ច្របាច់ស្មាឲ្យអ្នក..."
  { id: 's04_hook_clutch_wallet',  a: 136,  b: 192,  light: 'sirenAlert' }, // 4.53-6.40 "កុំអាលអរ! ប្រញាប់ទប់កាបូបលុយភ្លាម!"

  // --- Scene 2: Usual Behavior — Pretending Deaf, Glaring & Stealing Snacks! (6.43s - 13.53s, f0193 - f0406) ---
  { id: 's05_usual_ask_chore',     a: 193,  b: 273,  light: 'courtyard'  }, // 6.43-9.10 "ធម្មតា ពេលអ្នកប្រើវាឲ្យជួយធ្វើអីម្តងៗ"
  { id: 's06_pretend_deaf',        a: 274,  b: 324,  light: 'courtyard'  }, // 9.13-10.80 "វាធ្វើពុតជាថ្លង់ មិនខ្ចីរវល់ឡើយ!"
  { id: 's07_glare_sideeye',       a: 325,  b: 358,  light: 'sourMood'   }, // 10.83-11.93 "ជួនកាលវានៅសម្លក់"
  { id: 's08_steal_snacks',        a: 359,  b: 406,  light: 'verandaDay' }, // 11.97-13.53 "ហើយលួចញ៉ាំនំអ្នកទៀតផង!"

  // --- Scene 3: Strange Today! Sweet Smile, Sparkling Eyes & Flattery! (13.57s - 22.83s, f0407 - f0685) ---
  { id: 's09_strange_today',       a: 407,  b: 468,  light: 'golden'     }, // 13.57-15.60 "តែថ្ងៃនេះ ស្រាប់តែមានរឿងចម្លែក!"
  { id: 's10_sweet_smile_walk',    a: 469,  b: 510,  light: 'sweetGold'  }, // 15.63-17.00 "វាដើរមកញញឹមស្រស់"
  { id: 's11_sparkling_eyes',      a: 511,  b: 568,  light: 'sweetGold'  }, // 17.03-18.93 "ភ្នែកភ្លឺផ្លេកៗ ហើយហៅអ្នកផ្អែមថា..."
  { id: 's12_handsome_flattery',   a: 569,  b: 633,  light: 'sweetGold'  }, // 18.97-21.10 "«បងប្រុសដ៏សង្ហា! ហត់ទេ?"
  { id: 's13_offer_massage',       a: 634,  b: 685,  light: 'sweetGold'  }, // 21.13-22.83 "ចាំប្អូនច្របាច់ស្មាឲ្យ!»"

  // --- Scene 4: Brain Emergency Siren & "Kindness Is Never Free!" (22.87s - 29.43s, f0686 - f0883) ---
  { id: 's14_brain_siren_blast',   a: 686,  b: 796,  light: 'sirenAlert' }, // 22.87-26.53 "ឮភ្លាម សំឡេងស៊ីរ៉ែនប្រកាសអាសន្នក្នុងខួរក្បាលអ្នកក៏បន្លឺឡើង!"
  { id: 's15_not_for_free',        a: 797,  b: 883,  light: 'golden'     }, // 26.57-29.43 "អ្នកដឹងច្បាស់ណាស់ថា អំពើល្អបែបនេះមិនដែលឥតគិតថ្លៃទេ!"

  // --- Scene 5: 1-2-3 Squeezes & Whispered 5,000 Riel Request! (29.47s - 36.93s, f0884 - f1108) ---
  { id: 's16_three_squeezes',      a: 884,  b: 935,  light: 'verandaDay' }, // 29.47-31.17 "គ្រាន់តែច្របាច់បានបីដង"
  { id: 's17_lean_in_whisper',     a: 936,  b: 1012, light: 'golden'     }, // 31.20-33.73 "វាក៏ឱនខ្សឹបក្បែរត្រចៀកអ្នកតិចៗថា..."
  { id: 's18_ask_five_thousand',   a: 1013, b: 1073, light: 'sweetGold'  }, // 33.77-35.77 "«បង... សុំប្រាំពាន់រៀលទិញនំ"
  { id: 's19_phone_topup_plea',    a: 1074, b: 1108, light: 'sweetGold'  }, // 35.80-36.93 "ឬបញ្ចូលលុយទូរស័ព្ទបន្តិចមើល៍!»"

  // --- Scene 6: Refuse -> Sour Lemon Face -> Aloof Walk -> Pay Up Anyway! (36.97s - 43.40s, f1109 - f1302) ---
  { id: 's20_refuse_instant_stop', a: 1109, b: 1153, light: 'verandaDay' }, // 36.97-38.43 "បើអ្នកមិនព្រមឲ្យ វាឈប់ច្របាច់ភ្លាម"
  { id: 's21_sour_lemon_face',     a: 1154, b: 1180, light: 'sourMood'   }, // 38.47-39.33 "ធ្វើមុខជូរហួញ"
  { id: 's22_walk_away_aloof',     a: 1181, b: 1227, light: 'sourMood'   }, // 39.37-40.90 "ហើយដើរចេញធ្វើព្រងើយ!"
  { id: 's23_reluctant_pay_up',    a: 1228, b: 1302, light: 'golden'     }, // 40.93-43.40 "តែចុងក្រោយ អ្នកក៏នៅតែដកលុយឲ្យវាដដែល!"

  // --- Scene 7 & 8: Khmer Sibling Law & Sunset Like/Comment CTA! (43.43s - 50.67s, f1303 - f1519) ---
  { id: 's24_khmer_sibling_law',   a: 1303, b: 1407, light: 'golden'     }, // 43.43-46.90 "នេះហើយច្បាប់ប្អូនខ្មែរ... និយាយផ្អែមពេលណា ដឹងតែបាត់លុយពេលហ្នឹង!"
  { id: 's25_viewer_question',     a: 1408, b: 1457, light: 'sunset'     }, // 46.93-48.57 "តើប្អូនអ្នកធ្លាប់ប្រើល្បិចនេះអត់?"
  { id: 's26_like_comment_finale', a: 1458, b: 1519, light: 'sunset'     }, // 48.60-50.67 "បើធ្លាប់ កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Clean Rollo Lighting Presets ----------
export const LIGHTS = {
  verandaDay: {
    az: 44, el: 42, sky: '#e2f0ff', ground: '#6d8258', hemi: 1.24, sun: '#fff4de', sunI: 2.38,
    fog: '#d6e9fa', fogNear: 95, fogFar: 760, skyTop: '#3880d4', skyHor: '#cbe3f7',
    sunDisc: '#fffbe6', sunSize: 0.0028, sat: 1.14, gain: '#ffffff', vig: 0.15, shadowExt: 26,
  },
  courtyard: {
    az: 48, el: 46, sky: '#dceeff', ground: '#6a8754', hemi: 1.25, sun: '#fff7e3', sunI: 2.40,
    fog: '#cfe5f7', fogNear: 100, fogFar: 780, skyTop: '#357cd1', skyHor: '#c4dff5',
    sunDisc: '#fffbe6', sunSize: 0.0025, sat: 1.14, gain: '#ffffff', vig: 0.15, shadowExt: 26,
  },
  golden: {
    az: 36, el: 30, sky: '#ffe4c4', ground: '#78624d', hemi: 1.24, sun: '#ffd089', sunI: 2.58,
    fog: '#f7d5ad', fogNear: 90, fogFar: 730, skyTop: '#3c6cb5', skyHor: '#ffd196',
    sunDisc: '#fff4c7', sunSize: 0.0038, sat: 1.16, gain: '#fffaf0', vig: 0.16, shadowExt: 26,
  },
  sweetGold: {
    az: 38, el: 34, sky: '#fff2cf', ground: '#7d6a4c', hemi: 1.28, sun: '#ffda85', sunI: 2.68,
    fog: '#ffedb8', fogNear: 85, fogFar: 700, skyTop: '#3e7bc9', skyHor: '#ffe4a3',
    sunDisc: '#fff9db', sunSize: 0.0045, sat: 1.17, gain: '#fffbf2', vig: 0.14, shadowExt: 26,
  },
  sirenAlert: {
    az: 45, el: 38, sky: '#ffded9', ground: '#6e5652', hemi: 1.22, sun: '#ffd0bf', sunI: 2.46,
    fog: '#f5ccc2', fogNear: 85, fogFar: 700, skyTop: '#355ea8', skyHor: '#ffc4b5',
    sunDisc: '#fff0d6', sunSize: 0.003, sat: 1.16, gain: '#fff6f5', vig: 0.18, shadowExt: 26,
  },
  sourMood: {
    az: 46, el: 36, sky: '#d8e4f7', ground: '#5e656e', hemi: 1.20, sun: '#e6eff7', sunI: 2.16,
    fog: '#c4d4e8', fogNear: 80, fogFar: 650, skyTop: '#355685', skyHor: '#c2d4eb',
    sunDisc: '#000000', sunSize: 0, sat: 1.08, gain: '#f5f8fc', vig: 0.19, shadowExt: 26,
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
  { f: 34,   a: 0.045 }, // "ឈ្លោះគ្នារាល់ថ្ងៃ" bicker clash
  { f: 138,  a: 0.056 }, // "កុំអាលអរ!"
  { f: 164,  a: 0.062 }, // "ប្រញាប់ទប់កាបូបលុយភ្លាម!" wallet clutch
  { f: 280,  a: 0.044 }, // "វាធ្វើពុតជាថ្លង់!"
  { f: 444,  a: 0.048 }, // "រឿងចម្លែក!"
  { f: 522,  a: 0.045 }, // "ភ្នែកភ្លឺផ្លេកៗ!"
  { f: 702,  a: 0.064 }, // "សំឡេងស៊ីរ៉ែនប្រកាសអាសន្ន!" brain siren blast
  { f: 865,  a: 0.048 }, // "មិនដែលឥតគិតថ្លៃទេ!"
  { f: 1033, a: 0.055 }, // "សុំប្រាំពាន់រៀល!"
  { f: 1132, a: 0.048 }, // "ឈប់ច្របាច់ភ្លាម!"
  { f: 1157, a: 0.054 }, // "ធ្វើមុខជូរហួញ!"
  { f: 1379, a: 0.052 }, // "ដឹងតែបាត់លុយពេលហ្នឹង!"
  { f: 1475, a: 0.042 }, // "ចុចឡៃ និងខមិនប្រាប់ផង!"
];

// ---------- Continuous 3D Camera Choreography (26 Shots, 100% Unobstructed z >= 3.6, y <= 3.1) ----------
const CAMS = {
  // 1. Frame-0 Hook: Energetic push on both brothers nose-to-nose bickering out on the open sunlit veranda!
  s01_hook_daily_bicker: [
    { f: 0,  pos: [-0.20, 1.82, 6.5], look: [0.0, 1.08, 0.45], fov: 41 },
    { f: 62, pos: [0.18,  1.72, 5.7], look: [0.0, 1.08, 0.45], fov: 39, ease: 'easeOut' },
  ],
  // 2. Glide into veranda two-shot: Younger Bro politely hands cold water to surprised Seated Older Bro!
  s02_hook_offer_water: [
    { f: 63,  pos: [-0.08, 1.78, 5.9], look: [-0.14, 0.98, -0.28], fov: 41 },
    { f: 109, pos: [-0.16, 1.70, 5.2], look: [-0.14, 0.98, -0.28], fov: 39 },
  ],
  // 3. Push in as Younger Bro stands right beside Older Bro's chair rubbing his shoulders!
  s03_hook_shoulder_rub: [
    { f: 110, pos: [-0.30, 1.72, 5.2], look: [-0.34, 1.00, -0.30], fov: 40 },
    { f: 135, pos: [-0.36, 1.64, 4.6], look: [-0.34, 1.00, -0.30], fov: 38, ease: 'easeOut' },
  ],
  // 4. Punchy alert push on Older Bro clutching his leather wallet tightly with Warning Shield above!
  s04_hook_clutch_wallet: [
    { f: 136, pos: [-0.58, 1.68, 4.9], look: [-0.58, 1.02, -0.32], fov: 40 },
    { f: 192, pos: [-0.58, 1.56, 4.1], look: [-0.58, 1.02, -0.32], fov: 37, ease: 'easeOut' },
  ],
  // 5. Lateral glide across chore corner: Older Bro points at the 3D broom & bucket asking Younger Bro to help!
  s05_usual_ask_chore: [
    { f: 193, pos: [2.25, 1.88, 6.8], look: [2.55, 1.02, -0.35], fov: 43 },
    { f: 273, pos: [2.75, 1.80, 6.1], look: [2.60, 1.02, -0.35], fov: 41 },
  ],
  // 6. Tight push on Younger Bro plugging both ears & whistling with floating Mute-Speaker icon!
  s06_pretend_deaf: [
    { f: 274, pos: [2.85, 1.74, 5.1], look: [2.72, 1.10, -0.25], fov: 39 },
    { f: 324, pos: [2.62, 1.66, 4.4], look: [2.72, 1.12, -0.25], fov: 37, ease: 'easeOut' },
  ],
  // 7. Orbit close-up on Younger Bro crossing his arms & shooting a grumpy side-eye glare!
  s07_glare_sideeye: [
    { f: 325, pos: [2.42, 1.68, 4.7], look: [2.68, 1.06, -0.25], fov: 38 },
    { f: 358, pos: [2.78, 1.64, 4.3], look: [2.68, 1.06, -0.25], fov: 37 },
  ],
  // 8. Veranda snack heist: Younger Bro sneaks golden biscuits right off the coffee table while Older Bro gasps!
  s08_steal_snacks: [
    { f: 359, pos: [0.18, 1.88, 7.0], look: [0.18, 1.00, -0.22], fov: 44 },
    { f: 406, pos: [0.32, 1.78, 6.3], look: [0.22, 1.00, -0.22], fov: 42, ease: 'easeOut' },
  ],
  // 9. Golden sunlight shift: crane push onto Seated Older Bro bewildered by a giant '?' Mystery Badge!
  s09_strange_today: [
    { f: 407, pos: [-0.35, 1.80, 5.4], look: [-0.56, 1.06, -0.32], fov: 40 },
    { f: 468, pos: [-0.62, 1.68, 4.6], look: [-0.56, 1.08, -0.32], fov: 38, ease: 'easeOut' },
  ],
  // 10. Smooth tracking glide as Younger Bro walks in smiling sweetly with golden aura!
  s10_sweet_smile_walk: [
    { f: 469, pos: [1.85, 1.78, 5.6], look: [1.65, 1.02, 0.15], fov: 40 },
    { f: 510, pos: [0.85, 1.72, 5.1], look: [0.68, 1.02, 0.05], fov: 39 },
  ],
  // 11. Tight push-in on Younger Bro clasping hands with huge twinkling 4-point star eyes («ភ្នែកភ្លឺផ្លេកៗ»)!
  s11_sparkling_eyes: [
    { f: 511, pos: [0.42, 1.68, 4.8], look: [0.36, 1.08, -0.15], fov: 39 },
    { f: 568, pos: [0.32, 1.60, 4.1], look: [0.36, 1.10, -0.15], fov: 36, ease: 'easeOut' },
  ],
  // 12. Warm two-shot orbit: Younger Bro showering flattery («បងប្រុសដ៏សង្ហា! ហត់ទេ?») with floating hearts & stars!
  s12_handsome_flattery: [
    { f: 569, pos: [-0.32, 1.82, 6.1], look: [-0.14, 1.02, -0.26], fov: 41 },
    { f: 633, pos: [0.16,  1.76, 5.5], look: [-0.14, 1.02, -0.26], fov: 40 },
  ],
  // 13. Younger Bro steps eagerly beside Older Bro flexing cute massage hands («ចាំប្អូនច្របាច់ស្មាឲ្យ!»)!
  s13_offer_massage: [
    { f: 634, pos: [-0.08, 1.76, 5.4], look: [-0.22, 1.00, -0.28], fov: 40 },
    { f: 685, pos: [-0.22, 1.68, 4.8], look: [-0.24, 1.00, -0.28], fov: 38, ease: 'easeOut' },
  ],
  // 14. BRAIN EMERGENCY SIREN BLAST! Spinning 3D Red Beacon + twin light cones + shockwave rings above Older Bro!
  s14_brain_siren_blast: [
    { f: 686, pos: [-0.58, 1.82, 5.5], look: [-0.58, 1.14, -0.32], fov: 41 },
    { f: 796, pos: [-0.58, 1.68, 4.4], look: [-0.58, 1.16, -0.32], fov: 38, ease: 'easeOut' },
  ],
  // 15. Detective suspicion push: Older Bro strokes chin clutching wallet beside 'NOT FREE' price tag!
  s15_not_for_free: [
    { f: 797, pos: [-0.72, 1.72, 5.0], look: [-0.56, 1.04, -0.32], fov: 39 },
    { f: 883, pos: [-0.42, 1.64, 4.4], look: [-0.54, 1.04, -0.32], fov: 37, ease: 'easeOut' },
  ],
  // 16. Rhythmic 1-2-3 shoulder massage with popping golden 1 / 2 / 3 tally badge!
  s16_three_squeezes: [
    { f: 884, pos: [-0.32, 1.74, 5.1], look: [-0.34, 1.04, -0.30], fov: 40 },
    { f: 935, pos: [-0.34, 1.66, 4.6], look: [-0.34, 1.04, -0.30], fov: 38 },
  ],
  // 17. Intimate comedic push-in as Younger Bro leans right down beside Older Bro's ear whispering!
  s17_lean_in_whisper: [
    { f: 936,  pos: [-0.26, 1.66, 4.7], look: [-0.34, 0.98, -0.30], fov: 39 },
    { f: 1012, pos: [-0.34, 1.56, 4.0], look: [-0.36, 0.98, -0.30], fov: 36, ease: 'easeOut' },
  ],
  // 18. Reveal of the motive: Younger Bro rubs money-fingers under crisp 5,000៛ + Snack Bag bubble!
  s18_ask_five_thousand: [
    { f: 1013, pos: [-0.14, 1.80, 5.6], look: [-0.18, 1.06, -0.28], fov: 41 },
    { f: 1073, pos: [-0.18, 1.72, 4.9], look: [-0.18, 1.08, -0.28], fov: 39, ease: 'easeOut' },
  ],
  // 19. Younger Bro holds up low-credit smartphone under Phone Top-Up bubble!
  s19_phone_topup_plea: [
    { f: 1074, pos: [0.12, 1.76, 5.0], look: [0.02, 1.08, -0.24], fov: 39 },
    { f: 1108, pos: [0.02, 1.68, 4.5], look: [0.02, 1.08, -0.24], fov: 38, ease: 'easeOut' },
  ],
  // 20. Older Bro crosses arms 'NO!' -> Younger Bro abruptly yanks hands off his shoulders!
  s20_refuse_instant_stop: [
    { f: 1109, pos: [-0.20, 1.80, 5.7], look: [-0.20, 0.98, -0.28], fov: 41 },
    { f: 1153, pos: [-0.10, 1.74, 5.2], look: [-0.18, 0.98, -0.28], fov: 39 },
  ],
  // 21. Extreme comedic punch-in on Younger Bro's puckered Sour Lemon Face («ធ្វើមុខជូរហួញ»)!
  s21_sour_lemon_face: [
    { f: 1154, pos: [0.18, 1.66, 4.5], look: [0.16, 1.08, -0.22], fov: 38 },
    { f: 1180, pos: [0.16, 1.58, 3.9], look: [0.16, 1.08, -0.22], fov: 35, ease: 'easeOut' },
  ],
  // 22. Lateral tracking shot as Younger Bro turns his nose up & struts away completely unbothered!
  s22_walk_away_aloof: [
    { f: 1181, pos: [0.10, 1.88, 7.0], look: [0.10, 1.02, -0.18], fov: 44 },
    { f: 1227, pos: [0.55, 1.82, 6.6], look: [0.45, 1.02, -0.12], fov: 43 },
  ],
  // 23. Reluctant Payoff: Older Bro sighs & holds out 5,000៛ — Younger Bro zooms back grinning to grab it!
  s23_reluctant_pay_up: [
    { f: 1228, pos: [-0.10, 1.82, 6.0], look: [-0.14, 0.98, -0.26], fov: 41 },
    { f: 1302, pos: [-0.14, 1.72, 5.2], look: [-0.14, 0.98, -0.26], fov: 39, ease: 'easeOut' },
  ],
  // 24. Khmer Sibling Law: Winged 5,000៛ banknotes flutter out of Older Bro's empty wallet while Younger Bro celebrates!
  s24_khmer_sibling_law: [
    { f: 1303, pos: [-0.36, 1.86, 6.4], look: [-0.10, 1.06, -0.24], fov: 42 },
    { f: 1407, pos: [0.28,  1.78, 5.6], look: [-0.08, 1.08, -0.24], fov: 40 },
  ],
  // 25. Warm Sunset Viewer Question: Older Bro shrugs with empty wallet beside cheeky Younger Bro!
  s25_viewer_question: [
    { f: 1408, pos: [-0.25, 1.82, 6.4], look: [0.0, 1.04, 0.45], fov: 41 },
    { f: 1457, pos: [0.25,  1.76, 5.9], look: [0.0, 1.04, 0.45], fov: 40 },
  ],
  // 26. Cheerful Sunset Crane Pullback + Rollo Thumbs-Up Like & Comment CTA Badges!
  s26_like_comment_finale: [
    { f: 1458, pos: [0.0, 1.92, 7.5], look: [0.0, 1.16, 0.45],  fov: 43 },
    { f: 1519, pos: [0.0, 2.88, 9.8], look: [0.0, 1.48, -0.80], fov: 44, ease: 'smooth' },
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
  return {
    hideTableWater: S.id === 's01_hook_daily_bicker' || S.id === 's02_hook_offer_water',
    snacksEaten: f >= 375,
    hideTableWallet:
      S.id === 's04_hook_clutch_wallet' ||
      S.id === 's15_not_for_free' ||
      f >= 1228,
    brainSiren: S.id === 's14_brain_siren_blast',
    brainSirenPos: [-0.58, 1.50, -0.32],
    sweetAura:
      S.id === 's10_sweet_smile_walk' ||
      S.id === 's11_sparkling_eyes' ||
      S.id === 's12_handsome_flattery' ||
      S.id === 's13_offer_massage',
    sweetAuraPos:
      S.id === 's10_sweet_smile_walk'
        ? [lerp(1.95, 0.65, ramp(f, 469, 510)), 1.08, 0.08]
        : S.id === 's11_sparkling_eyes'
          ? [0.36, 1.08, -0.25]
          : S.id === 's12_handsome_flattery'
            ? [0.32, 1.08, -0.28]
            : [0.06, 1.08, -0.32],
  };
};

// ---------- Per-Frame 2D Bean-Head Character Staging ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idO = idle(f, 2), idY = idle(f, 5);
  const blO = blinkAt(f, 2), blY = blinkAt(f, 5);
  const wv = f * 0.22;

  const olderSeated = (opts = {}) => {
    const o = {
      mode: 'sitChair',
      expr: 'neutral',
      facing: 1,
      look: 0,
      sitPose: 'relax',
      seed: 2,
      blink: blO,
      bob: idO.bob,
      tilt: idO.tilt * 0.5,
      headTilt: idO.headTilt * 0.6,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `oSit_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.sitPose}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${o.wv}`;
    return {
      x: opts.x ?? -0.58,
      y: opts.y ?? 0,
      z: opts.z ?? -0.24,
      s: opts.s ?? 1.0,
      key,
      draw: (p) => T.siblingChar(p, 'olderBro', o),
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
      sparkleEyes: false,
      seed: isO ? 2 : 5,
      blink: isO ? blO : blY,
      bob: id.bob,
      tilt: id.tilt,
      headTilt: id.headTilt,
      step: 0,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `${role}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.pose}_${o.sparkleEyes ? 1 : 0}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${q(o.step, 2)}_${o.wv}`;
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
    case 's01_hook_daily_bicker':
      return [
        siblingStand('olderBro', -0.44, 0.48, { expr: 'bicker', facing: 1, pose: 'bicker', tilt: 4 + idO.tilt }),
        siblingStand('youngerBro', 0.44, 0.50, { expr: 'bicker', facing: -1, pose: 'bicker', tilt: -4 + idY.tilt }),
      ];

    case 's02_hook_offer_water': {
      const u = M.easeOut(ramp(f, 63, 98));
      const yx = lerp(0.62, 0.24, u);
      const st = f < 98 ? walk(f, 63, 1.0, 0.7).phase : 0;
      return [
        olderSeated({ expr: 'shock', look: 0.4, sitPose: 'relax' }),
        siblingStand('youngerBro', yx, -0.18, { expr: 'sweetAngel', facing: -1, pose: 'offerWater', step: st }),
      ];
    }

    case 's03_hook_shoulder_rub':
      return [
        olderSeated({ expr: 'shock', look: 0.5, sitPose: 'relax' }),
        siblingStand('youngerBro', -0.06, -0.20, { expr: 'sweetAngel', facing: -1, pose: 'massage', tilt: -5 + idY.tilt }),
      ];

    case 's04_hook_clutch_wallet':
      return [
        olderSeated({ expr: 'sirenShock', facing: 0, look: 0, sitPose: 'clutchWallet' }),
      ];

    case 's05_usual_ask_chore':
      return [
        siblingStand('olderBro', 1.72, -0.22, { expr: 'bicker', facing: 1, pose: 'pointChore' }),
        siblingStand('youngerBro', 2.74, -0.20, { expr: 'deafWhistle', facing: 1, pose: 'plugEars' }),
      ];

    case 's06_pretend_deaf':
      return [
        siblingStand('youngerBro', 2.72, -0.22, { expr: 'deafWhistle', facing: 1, pose: 'plugEars', headTilt: 5 + idY.headTilt }),
      ];

    case 's07_glare_sideeye':
      return [
        siblingStand('youngerBro', 2.68, -0.22, { expr: 'glare', facing: -1, look: -0.7, pose: 'glareCross' }),
      ];

    case 's08_steal_snacks':
      return [
        olderSeated({ x: -0.58, z: -0.24, expr: 'shock', facing: 1, look: 0.6, sitPose: 'relax' }),
        siblingStand('youngerBro', 0.90, -0.16, { expr: 'sneakMunch', facing: -1, pose: 'eatSnack' }),
      ];

    case 's09_strange_today':
      return [
        olderSeated({ expr: 'shock', facing: 1, look: 0.4, sitPose: 'relax' }),
      ];

    case 's10_sweet_smile_walk': {
      const u = ramp(f, 469, 510);
      const yx = lerp(1.95, 0.65, u);
      const st = walk(f, 469, 1.15, 0.72).phase;
      return [
        siblingStand('youngerBro', yx, 0.12, { expr: 'sweetAngel', facing: -1, pose: 'sweetClasp', step: st }),
      ];
    }

    case 's11_sparkling_eyes':
      return [
        siblingStand('youngerBro', 0.36, -0.18, { expr: 'sweetAngel', facing: -1, pose: 'sweetClasp', sparkleEyes: true, blink: 0 }),
      ];

    case 's12_handsome_flattery':
      return [
        olderSeated({ expr: 'nervous', facing: 1, look: 0.4, sitPose: 'relax' }),
        siblingStand('youngerBro', 0.30, -0.22, { expr: 'sweetAngel', facing: -1, pose: 'charmBow', sparkleEyes: true, blink: 0, tilt: -6 + idY.tilt }),
      ];

    case 's13_offer_massage': {
      const u = M.easeOut(ramp(f, 634, 670));
      const yx = lerp(0.28, -0.04, u);
      return [
        olderSeated({ expr: 'nervous', facing: 1, look: 0.4, sitPose: 'relax' }),
        siblingStand('youngerBro', yx, -0.25, { expr: 'sweetAngel', facing: -1, pose: 'eagerHands', sparkleEyes: true, blink: 0 }),
      ];
    }

    case 's14_brain_siren_blast':
      return [
        olderSeated({ expr: 'sirenShock', facing: 0, look: 0, sitPose: 'headSiren' }),
      ];

    case 's15_not_for_free':
      return [
        olderSeated({ expr: 'suspect', facing: 1, look: 0.5, sitPose: 'suspect' }),
      ];

    case 's16_three_squeezes':
      return [
        olderSeated({ expr: 'suspect', facing: 1, look: 0.3, sitPose: 'clutchWallet' }),
        siblingStand('youngerBro', -0.06, -0.26, { expr: 'sweetAngel', facing: -1, pose: 'massage', tilt: -5 + idY.tilt }),
      ];

    case 's17_lean_in_whisper':
      return [
        olderSeated({ expr: 'nervous', facing: 0, look: 0.7, sitPose: 'clutchWallet' }),
        siblingStand('youngerBro', -0.08, -0.24, { expr: 'slyWhisper', facing: -1, pose: 'whisper', tilt: -9 + idY.tilt * 0.5, headTilt: -5 }),
      ];

    case 's18_ask_five_thousand':
      return [
        olderSeated({ expr: 'shock', facing: 1, look: 0.5, sitPose: 'clutchWallet' }),
        siblingStand('youngerBro', 0.22, -0.22, { expr: 'puppyPlea', facing: -1, pose: 'askMoney', sparkleEyes: true, blink: 0 }),
      ];

    case 's19_phone_topup_plea':
      return [
        olderSeated({ expr: 'pained', facing: 1, look: 0.5, sitPose: 'clutchWallet' }),
        siblingStand('youngerBro', 0.20, -0.20, { expr: 'puppyPlea', facing: -1, pose: 'showPhone' }),
      ];

    case 's20_refuse_instant_stop':
      return [
        olderSeated({ expr: 'stern', facing: 1, look: 0.4, sitPose: 'crossNo' }),
        siblingStand('youngerBro', 0.14, -0.22, { expr: f < 1126 ? 'shock' : 'sourLemon', facing: -1, pose: 'stopHandsUp' }),
      ];

    case 's21_sour_lemon_face':
      return [
        siblingStand('youngerBro', 0.16, -0.22, { expr: 'sourLemon', facing: -1, look: -0.4, pose: 'glareCross', blink: 0 }),
      ];

    case 's22_walk_away_aloof': {
      const u = ramp(f, 1181, 1227);
      const yx = lerp(0.24, 1.28, u);
      const st = walk(f, 1181, 1.15, 0.72).phase;
      return [
        olderSeated({ expr: 'fondSigh', facing: 1, look: 0.6, sitPose: 'relax' }),
        siblingStand('youngerBro', yx, -0.10, { expr: 'aloof', facing: 1, pose: 'aloofWalk', step: st, headTilt: -7 }),
      ];
    }

    case 's23_reluctant_pay_up': {
      const u = M.back(ramp(f, 1236, 1272), 1.3);
      const yx = lerp(0.88, 0.22, clamp(u, 0, 1.1));
      const st = f < 1270 ? walk(f, 1228, 1.25, 0.72).phase : 0;
      return [
        olderSeated({ expr: 'fondSigh', facing: 1, look: 0.4, sitPose: 'payBill' }),
        siblingStand('youngerBro', yx, -0.20, { expr: 'grin', facing: -1, pose: f < 1270 ? 'eagerHands' : 'happyLoot', step: st }),
      ];
    }

    case 's24_khmer_sibling_law':
      return [
        olderSeated({ expr: 'dazed', facing: 0, look: 0, sitPose: 'emptyWallet' }),
        siblingStand('youngerBro', 0.36, -0.18, { expr: 'laugh', facing: 0, pose: 'happyLoot' }),
      ];

    case 's25_viewer_question':
      return [
        siblingStand('olderBro', -0.44, 0.48, { expr: 'fondSigh', facing: 0, pose: 'shrugWallet' }),
        siblingStand('youngerBro', 0.44, 0.48, { expr: 'grin', facing: -1, pose: 'happyLoot' }),
      ];

    case 's26_like_comment_finale':
      return [
        siblingStand('olderBro', -0.48, 0.48, { expr: 'relief_open', facing: 0, pose: 'waveCTA' }),
        siblingStand('youngerBro', 0.48, 0.48, { expr: 'sweetAngel', facing: 0, pose: 'waveCTA' }),
      ];

    default:
      return [];
  }
};

// ---------- Clean Rollo 2D Visual Badges & Gag Cards (strictly above y = 76% subtitle zone) ----------
// Recall: card icon center cy=360 sits at y_world = a.y + 1.365 * a.s!
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const pulse = q(f * 0.24, 1);

  const badge = (kind, x, yWorld, z, sc = 0.56, extra = {}) => {
    const n = extra.n || 1;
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
      key: `fx_${kind}_${n}_${pulse}`,
      draw: (p) => T.fxIconCard(p, kind, { pulse, n }),
    };
  };

  switch (S.id) {
    case 's01_hook_daily_bicker':
      return [badge('clashBolt', 0.0, 1.62, 0.56, 0.56)];

    case 's04_hook_clutch_wallet':
      return [badge('walletShield', -0.58, 1.72, -0.24, 0.54, { pop: M.back(ramp(f, 138, 152)) })];

    case 's06_pretend_deaf':
      return [badge('muteEar', 2.38, 1.68, -0.16, 0.50, { pop: M.back(ramp(f, 276, 290)) })];

    case 's09_strange_today':
      return [badge('mysteryQ', -0.24, 1.68, -0.24, 0.52, { pop: M.back(ramp(f, 412, 428)) })];

    case 's11_sparkling_eyes':
      return [badge('sweetHearts', 0.36, 1.76, -0.10, 0.56, { pop: M.back(ramp(f, 514, 528)) })];

    case 's12_handsome_flattery':
      return [badge('sweetHearts', -0.12, 1.74, -0.18, 0.58)];

    case 's15_not_for_free':
      return [badge('notFreeTag', -0.16, 1.56, -0.22, 0.56, { pop: M.back(ramp(f, 804, 820)) })];

    case 's16_three_squeezes': {
      const n = f < 900 ? 1 : f < 917 ? 2 : 3;
      return [badge('countPop', -0.34, 1.74, -0.20, 0.50, { n })];
    }

    case 's18_ask_five_thousand':
      return [badge('riel5000Bubble', -0.12, 1.82, -0.18, 0.62, { pop: M.back(ramp(f, 1016, 1032)) })];

    case 's19_phone_topup_plea':
      return [badge('phoneTopupBubble', 0.04, 1.80, -0.14, 0.60, { pop: M.back(ramp(f, 1075, 1089)) })];

    case 's21_sour_lemon_face':
      return [badge('sourCloud', 0.16, 1.76, -0.16, 0.54, { pop: M.back(ramp(f, 1155, 1167)) })];

    case 's24_khmer_sibling_law': {
      if (f < 1345) return [];
      const u1 = ramp(f, 1345, 1407);
      const u2 = ramp(f, 1362, 1407);
      const out = [
        badge('wingedRiel', -0.58 - u1 * 0.28, 1.38 + u1 * 0.65, -0.18, 0.52),
      ];
      if (f >= 1362) {
        out.push(badge('wingedRiel', -0.44 + u2 * 0.25, 1.34 + u2 * 0.58, -0.16, 0.46));
      }
      return out;
    }

    case 's26_like_comment_finale':
      return [
        badge('likeBadge', -0.54, 1.96, 0.54, 0.58, { pop: M.back(ramp(f, 1462, 1478)) }),
        badge('commentBadge', 0.54, 1.96, 0.54, 0.58, { pop: M.back(ramp(f, 1478, 1494)) }),
      ];

    default:
      return [];
  }
};
