// Master 27-Shot Plan for "កុនរន្ធត់ប្រចាំផ្ទះខ្មែរ — ភ្លេចចុចកុងតាក់ឆ្នាំងដាំបាយ!"
// Synced to Khmer voice.mp3 (56.904s, 30 fps, TOTAL = 1707 frames, f0000 - f1706).
// Enforces: 100% razor-sharp (dofAt cinf === 0), continuous 3D camera motion, ZERO foreground occlusion,
// verified 9:16 framing, and clear y = 76% Rollo Khmer subtitle zone.

import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1707;

export const SHOTS = [
  // --- Scene 1: Hook — Mom's Scooter Sound = Greatest Horror Movie When You Forgot the Rice Switch! (0.00s - 6.40s) ---
  { id: 's01_hook_moto_headlight',      a: 0,    b: 53,   light: 'horrorDusk'  }, // 0.00-1.77 "សំឡេងម៉ូតូម៉ែអ្នកមកដល់មុខផ្ទះ..."
  { id: 's02_hook_horror_scream',       a: 54,   b: 124,  light: 'horrorDusk'  }, // 1.80-4.13 "...អាចក្លាយជាកុនរន្ធត់បំផុតក្នុងជីវិត..."
  { id: 's03_hook_forgot_switch',       a: 125,  b: 192,  light: 'sirenAlert'  }, // 4.17-6.40 "...ពេលអ្នកភ្លេចចុចកុងតាក់ឆ្នាំងដាំបាយ!"

  // --- Scene 2: Mom's Strict Pre-Market Order! (6.43s - 10.77s) ---
  { id: 's04_mom_market_depart',        a: 193,  b: 250,  light: 'morningSun'  }, // 6.43-8.33 "មុនចេញទៅផ្សារ ម៉ែអ្នកផ្តាំយ៉ាងម៉ឺងម៉ាត់ថា..."
  { id: 's05_mom_hungry_command',       a: 251,  b: 323,  light: 'morningSun'  }, // 8.37-10.77 "«ដាំបាយទុកផងណា ម៉ែត្រឡប់មកវិញឃ្លាន!»"

  // --- Scene 3: Doing Everything Right... Except Pressing the Switch! (10.80s - 17.13s) ---
  { id: 's06_obedient_salute',          a: 324,  b: 366,  light: 'kitchenBright' }, // 10.80-12.20 "អ្នកធ្វើតាមយ៉ាងល្អ!"
  { id: 's07_wash_rice_clean',          a: 367,  b: 394,  light: 'kitchenBright' }, // 12.23-13.13 "លាងអង្ករស្អាត"
  { id: 's08_measure_one_knuckle',      a: 395,  b: 439,  light: 'kitchenBright' }, // 13.17-14.63 "វាស់ទឹកស្មើមួយថ្នាំងដៃ"
  { id: 's09_plug_in_wall',             a: 440,  b: 461,  light: 'kitchenBright' }, // 14.67-15.37 "ដោតឌុយភ្លើង"
  { id: 's10_run_chill_phone',          a: 462,  b: 514,  light: 'sweetGold'   }, // 15.40-17.13 "រួចរត់ទៅដេកលេងទូរស័ព្ទយ៉ាងសប្បាយចិត្ត!"

  // --- Scene 4: 2 Hours Later — Moto Enters Gate -> Smiling Open -> YELLOW LIGHT SOUL LEAVE! (17.17s - 27.73s) ---
  { id: 's11_two_hours_clock_spin',     a: 515,  b: 542,  light: 'afternoonWarm' }, // 17.17-18.07 "ពីរម៉ោងក្រោយមក"
  { id: 's12_mom_moto_turns_gate',      a: 543,  b: 614,  light: 'afternoonWarm' }, // 18.10-20.47 "គ្រាន់តែឮសំឡេងម៉ូតូម៉ែបត់ចូលរបងភ្លាម"
  { id: 's13_open_lid_smiling',         a: 615,  b: 705,  light: 'sweetGold'   }, // 20.50-23.50 "អ្នកក៏ដើរចូលផ្ទះបាយបើកគម្របឆ្នាំងទាំងញញឹមស្រស់..."
  { id: 's14_yellow_warm_light_shock',  a: 706,  b: 779,  light: 'sirenAlert'  }, // 23.53-25.97 "តែគ្រាន់តែឃើញភ្លើងឆ្នាំងលោតពណ៌លឿងភ្លាម"
  { id: 's15_soul_flies_out',           a: 780,  b: 832,  light: 'icyDread'    }, // 26.00-27.73 "ព្រលឹងអ្នកហោះបាត់អស់ពីខ្លួន!"

  // --- Scene 5: Raw Rice in Ice-Cold Water -> Panic Switch Slam -> Hairdryer Desperation! (27.77s - 37.80s) ---
  { id: 's16_raw_rice_icy_water',       a: 833,  b: 946,  light: 'icyDread'    }, // 27.77-31.53 "ក្នុងឆ្នាំងគ្មានបាយឆ្អិនទេ មានតែអង្ករឆៅត្រាំទឹកត្រជាក់ស្រេប!"
  { id: 's17_panic_press_switch',       a: 947,  b: 1004, light: 'sirenAlert'  }, // 31.57-33.47 "អ្នកភ័យស្លន់ស្លោ ប្រញាប់ចុចកុងតាក់ភ្លាម"
  { id: 's18_hairdryer_desperation',    a: 1005, b: 1088, light: 'sirenAlert'  }, // 33.50-36.27 "ហើយចង់យកម៉ាស៊ីនផ្លុំសក់មកផ្លុំឲ្យឆ្អិនទៀតផង"
  { id: 's19_too_late_clock_doom',      a: 1089, b: 1134, light: 'horrorDusk'  }, // 36.30-37.80 "តែវាយឺតពេលបាត់ហើយ!"

  // --- Scene 6: Mom Opens Pot -> Fake "Broken Cooker?" Excuse -> Laser Glare & Broom Chase! (37.83s - 48.53s) ---
  { id: 's20_mom_enters_opens_pot',     a: 1135, b: 1190, light: 'afternoonWarm' }, // 37.83-39.67 "ពេលម៉ែដើរចូលមកបើកគម្របឆ្នាំង"
  { id: 's21_sheepish_grin_pretend',    a: 1191, b: 1272, light: 'afternoonWarm' }, // 39.70-42.40 "អ្នកបានត្រឹមឈរញញឹមស្ញេញ ហើយធ្វើពុតជាសួរថា..."
  { id: 's22_broken_cooker_excuse',     a: 1273, b: 1340, light: 'afternoonWarm' }, // 42.43-44.67 "«អេ! ឆ្នាំងបាយខូចមែនម៉ែ?»"
  { id: 's23_mom_laser_glare',          a: 1341, b: 1390, light: 'sirenAlert'  }, // 44.70-46.33 "តែម៉ែមិនជឿទេ សម្លក់អ្នកភ្លាម"
  { id: 's24_broom_chase_house',        a: 1391, b: 1456, light: 'afternoonWarm' }, // 46.37-48.53 "រួចទាញអំបោសដេញវាយពេញផ្ទះ!"

  // --- Scene 7 & 8: Ultimate Khmer Household Horror + Viewer Question & Sunset CTA! (48.57s - 56.90s) ---
  { id: 's25_khmer_house_horror_trophy', a: 1457, b: 1564, light: 'sweetGold'  }, // 48.57-52.13 "នេះហើយរឿងរន្ធត់ប្រចាំផ្ទះខ្មែរ ដែលគ្មានអ្នកណាចង់ជួបឡើយ!"
  { id: 's26_ever_forgot_question',     a: 1565, b: 1635, light: 'sunset'      }, // 52.17-54.50 "តើអ្នកធ្លាប់ភ្លេចចុចកុងតាក់ឆ្នាំងបាយបែបនេះអត់?"
  { id: 's27_like_comment_finale',      a: 1636, b: 1706, light: 'sunset'      }, // 54.53-56.90 "បើធ្លាប់ កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Clean Rollo Lighting Presets ----------
export const LIGHTS = {
  morningSun: {
    az: 44, el: 42, sky: '#e4f2ff', ground: '#6c855a', hemi: 1.26, sun: '#fff8e6', sunI: 2.40,
    fog: '#d8ecfc', fogNear: 95, fogFar: 760, skyTop: '#3580d6', skyHor: '#cce6fa',
    sunDisc: '#fffce8', sunSize: 0.0028, sat: 1.15, gain: '#ffffff', vig: 0.14, shadowExt: 28,
  },
  kitchenBright: {
    az: 40, el: 43, sky: '#e8f6ff', ground: '#708664', hemi: 1.30, sun: '#fffaf0', sunI: 2.38,
    fog: '#dcf0fc', fogNear: 95, fogFar: 760, skyTop: '#3886db', skyHor: '#d2ecfc',
    sunDisc: '#fffce8', sunSize: 0.0024, sat: 1.15, gain: '#ffffff', vig: 0.14, shadowExt: 28,
  },
  sweetGold: {
    az: 38, el: 34, sky: '#fff2cf', ground: '#7d6a4c', hemi: 1.28, sun: '#ffda85', sunI: 2.64,
    fog: '#ffedb8', fogNear: 85, fogFar: 700, skyTop: '#3e7bc9', skyHor: '#ffe4a3',
    sunDisc: '#fff9db', sunSize: 0.0044, sat: 1.17, gain: '#fffbf2', vig: 0.14, shadowExt: 28,
  },
  afternoonWarm: {
    az: 35, el: 30, sky: '#ffe4c4', ground: '#78624d', hemi: 1.24, sun: '#ffd089', sunI: 2.54,
    fog: '#f7d5ad', fogNear: 90, fogFar: 730, skyTop: '#3c6cb5', skyHor: '#ffd196',
    sunDisc: '#fff4c7', sunSize: 0.0038, sat: 1.16, gain: '#fffaf0', vig: 0.15, shadowExt: 28,
  },
  sirenAlert: {
    az: 45, el: 38, sky: '#ffded9', ground: '#6e5652', hemi: 1.22, sun: '#ffd0bf', sunI: 2.46,
    fog: '#f5ccc2', fogNear: 85, fogFar: 700, skyTop: '#355ea8', skyHor: '#ffc4b5',
    sunDisc: '#fff0d6', sunSize: 0.003, sat: 1.17, gain: '#fff6f5', vig: 0.18, shadowExt: 28,
  },
  horrorDusk: {
    az: 52, el: 24, sky: '#c8d4f5', ground: '#4e4866', hemi: 1.14, sun: '#ffbe8a', sunI: 2.25,
    fog: '#b6c2e8', fogNear: 75, fogFar: 640, skyTop: '#26356e', skyHor: '#9aaae0',
    sunDisc: '#ffe4b5', sunSize: 0.003, sat: 1.14, gain: '#f5f4ff', vig: 0.22, shadowExt: 28,
  },
  icyDread: {
    az: 46, el: 38, sky: '#d4ecff', ground: '#566c80', hemi: 1.24, sun: '#e3f4ff', sunI: 2.22,
    fog: '#c2e0f5', fogNear: 80, fogFar: 650, skyTop: '#2b598f', skyHor: '#bce0f7',
    sunDisc: '#000000', sunSize: 0, sat: 1.10, gain: '#f2faff', vig: 0.19, shadowExt: 28,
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
  { f: 4,    a: 0.046 }, // "សំឡេងម៉ូតូម៉ែអ្នក!" hook arrival
  { f: 71,   a: 0.056 }, // "កុនរន្ធត់បំផុត!" horror clapper hit
  { f: 143,  a: 0.054 }, // "ភ្លេចចុចកុងតាក់!" unpressed switch reveal
  { f: 254,  a: 0.045 }, // "«ដាំបាយទុកផងណា...»" Mom stern order
  { f: 338,  a: 0.044 }, // "យ៉ាងល្អ!" crisp salute
  { f: 443,  a: 0.048 }, // "ដោតឌុយភ្លើង!" plug click
  { f: 569,  a: 0.052 }, // "ម៉ូតូម៉ែបត់ចូលរបងភ្លាម!" gate swing & horn
  { f: 736,  a: 0.068 }, // "ភ្លើងឆ្នាំងលោតពណ៌លឿងភ្លាម!" YELLOW WARM LED SHOCK!
  { f: 782,  a: 0.058 }, // "ព្រលឹងអ្នកហោះបាត់អស់!" soul leaves body
  { f: 890,  a: 0.048 }, // "អង្ករឆៅត្រាំទឹកត្រជាក់ស្រេប!" icy cold rice reveal
  { f: 973,  a: 0.060 }, // "ប្រញាប់ចុចកុងតាក់ភ្លាម!" frantic switch slam
  { f: 1032, a: 0.052 }, // "ម៉ាស៊ីនផ្លុំសក់!" hairdryer turbo blast
  { f: 1278, a: 0.046 }, // "«អេ! ឆ្នាំងបាយខូចមែនម៉ែ?»" fake excuse
  { f: 1368, a: 0.062 }, // "សម្លក់អ្នកភ្លាម!" Mom laser glare
  { f: 1408, a: 0.064 }, // "ទាញអំបោសដេញវាយពេញផ្ទះ!" broom chase launch
];

// ---------- Continuous 3D Camera Choreography (27 Shots, 100% Unobstructed Sightlines) ----------
const CAMS = {
  // 1. Frame-0 Hook: Dramatic push onto Mom riding her 3D red scooter at the front gate with glowing headlight!
  s01_hook_moto_headlight: [
    { f: 0,  pos: [-3.95, 1.82, 6.2], look: [-4.35, 1.02, 0.25], fov: 41 },
    { f: 53, pos: [-4.15, 1.70, 5.2], look: [-4.30, 1.02, 0.25], fov: 39, ease: 'easeOut' },
  ],
  // 2. Horror Movie Scream: Tight dramatic push onto kidYou pressing hands to cheeks in terror!
  s02_hook_horror_scream: [
    { f: 54,  pos: [0.15, 1.78, 5.4], look: [0.10, 1.12, -0.42], fov: 40 },
    { f: 124, pos: [0.10, 1.66, 4.5], look: [0.10, 1.12, -0.42], fov: 38, ease: 'easeOut' },
  ],
  // 3. Hero Rice Cooker + Forgotten Switch: Tight push onto kitchen counter showing glowing YELLOW light & UP lever!
  s03_hook_forgot_switch: [
    { f: 125, pos: [-0.05, 1.68, 4.5], look: [-0.08, 1.08, -0.76], fov: 39 },
    { f: 192, pos: [0.02,  1.56, 3.8], look: [-0.06, 1.06, -0.82], fov: 37, ease: 'easeOut' },
  ],
  // 4. Morning at Front Gate: Mom with market bag beside parked scooter wagging finger at kidYou!
  s04_mom_market_depart: [
    { f: 193, pos: [-3.45, 1.88, 6.3], look: [-3.55, 1.08, 0.45], fov: 42 },
    { f: 250, pos: [-3.25, 1.80, 5.6], look: [-3.52, 1.08, 0.45], fov: 40 },
  ],
  // 5. Stern Hungry Order: Punchy push-in on Mom pointing with Steaming Hot Rice Bowl Speech Bubble!
  s05_mom_hungry_command: [
    { f: 251, pos: [-3.55, 1.76, 5.2], look: [-3.72, 1.12, 0.45], fov: 39 },
    { f: 323, pos: [-3.68, 1.68, 4.5], look: [-3.75, 1.12, 0.45], fov: 37, ease: 'easeOut' },
  ],
  // 6. Obedient Salute: kidYou in bright sunny kitchen giving crisp forehead salute & thumbs-up!
  s06_obedient_salute: [
    { f: 324, pos: [-0.20, 1.76, 5.1], look: [-0.15, 1.10, -0.45], fov: 40 },
    { f: 366, pos: [-0.15, 1.68, 4.5], look: [-0.15, 1.10, -0.45], fov: 38, ease: 'easeOut' },
  ],
  // 7. Washing Rice Clean: Swirling snowy rice in strainer bowl beside the open rice cooker!
  s07_wash_rice_clean: [
    { f: 367, pos: [-0.35, 1.74, 4.8], look: [-0.22, 1.08, -0.62], fov: 39 },
    { f: 394, pos: [-0.20, 1.68, 4.3], look: [-0.20, 1.08, -0.66], fov: 38, ease: 'easeOut' },
  ],
  // 8. Measuring Water to 1 Knuckle («មួយថ្នាំងដៃ»): Iconic rice-water measurement right at open pot!
  s08_measure_one_knuckle: [
    { f: 395, pos: [-0.10, 1.72, 4.5], look: [-0.16, 1.10, -0.68], fov: 38 },
    { f: 439, pos: [-0.14, 1.64, 3.9], look: [-0.16, 1.10, -0.72], fov: 36, ease: 'easeOut' },
  ],
  // 9. Plugging Power Cord into Wall Outlet (while switch lever conspicuously stays UP!)
  s09_plug_in_wall: [
    { f: 440, pos: [0.58, 1.72, 4.6], look: [0.52, 1.08, -0.76], fov: 39 },
    { f: 461, pos: [0.54, 1.66, 4.1], look: [0.52, 1.08, -0.80], fov: 37, ease: 'easeOut' },
  ],
  // 10. Lounging Blissfully on Cozy Daybed Kicking Feet & Scrolling Smartphone!
  s10_run_chill_phone: [
    { f: 462, pos: [3.85, 1.76, 5.2], look: [4.12, 0.96, -0.35], fov: 40 },
    { f: 514, pos: [4.25, 1.66, 4.5], look: [4.12, 0.96, -0.35], fov: 38, ease: 'easeOut' },
  ],
  // 11. Two Hours Later: Wall Clock spinning rapidly over the untouched YELLOW-lit rice cooker!
  s11_two_hours_clock_spin: [
    { f: 515, pos: [0.15, 2.02, 5.2], look: [0.15, 1.56, -1.65], fov: 41 },
    { f: 542, pos: [0.15, 1.94, 4.6], look: [0.15, 1.58, -1.75], fov: 39, ease: 'easeOut' },
  ],
  // 12. Mom's Scooter Turns Into Front Gate! Gate swings wide as Mom rides in with full market basket!
  s12_mom_moto_turns_gate: [
    { f: 543, pos: [-4.55, 1.88, 6.4], look: [-4.35, 1.02, -0.15], fov: 42 },
    { f: 614, pos: [-3.95, 1.78, 5.6], look: [-4.05, 1.02, 0.35],  fov: 40, ease: 'easeOut' },
  ],
  // 13. Walking into Kitchen & Opening Rice Cooker Lid with a Radiant Confident Smile!
  s13_open_lid_smiling: [
    { f: 615, pos: [-0.38, 1.80, 5.4], look: [-0.20, 1.08, -0.65], fov: 41 },
    { f: 705, pos: [-0.16, 1.68, 4.5], look: [-0.18, 1.08, -0.72], fov: 38, ease: 'easeOut' },
  ],
  // 14. YELLOW WARM LIGHT SHOCK! Tight dramatic push on blazing YELLOW LED + shattered smile!
  s14_yellow_warm_light_shock: [
    { f: 706, pos: [-0.08, 1.68, 4.4], look: [-0.10, 1.08, -0.78], fov: 39 },
    { f: 779, pos: [-0.04, 1.54, 3.6], look: [-0.08, 1.06, -0.85], fov: 36, ease: 'easeOut' },
  ],
  // 15. Soul Flies Out of Body («ព្រលឹងអ្នកហោះបាត់អស់ពីខ្លួន!»): Ghost spirit floats up from frozen kidYou!
  s15_soul_flies_out: [
    { f: 780, pos: [-0.22, 1.80, 5.3], look: [-0.25, 1.24, -0.52], fov: 41 },
    { f: 832, pos: [-0.25, 1.94, 5.8], look: [-0.25, 1.38, -0.52], fov: 42, ease: 'easeOut' },
  ],
  // 16. Raw Rice Soaking in Ice-Cold Water («អង្ករឆៅត្រាំទឹកត្រជាក់ស្រេប!»): High-angle look into icy pot!
  s16_raw_rice_icy_water: [
    { f: 833, pos: [-0.05, 2.02, 4.2], look: [-0.08, 1.12, -0.86], fov: 39 },
    { f: 946, pos: [0.04,  1.88, 3.6], look: [-0.06, 1.10, -0.90], fov: 37, ease: 'easeOut' },
  ],
  // 17. Panic Switch Slam («ប្រញាប់ចុចកុងតាក់ភ្លាម»): Frantically jabbing the switch DOWN!
  s17_panic_press_switch: [
    { f: 947,  pos: [-0.14, 1.68, 4.4], look: [-0.14, 1.06, -0.76], fov: 39 },
    { f: 1004, pos: [-0.08, 1.58, 3.8], look: [-0.12, 1.06, -0.80], fov: 37, ease: 'easeOut' },
  ],
  // 18. Hairdryer Desperation («យកម៉ាស៊ីនផ្លុំសក់មកផ្លុំឲ្យឆ្អិនទៀតផង»): Blasting hot air into open pot!
  s18_hairdryer_desperation: [
    { f: 1005, pos: [-0.22, 1.74, 4.8], look: [-0.16, 1.10, -0.68], fov: 40 },
    { f: 1088, pos: [-0.12, 1.66, 4.2], look: [-0.14, 1.10, -0.72], fov: 38, ease: 'easeOut' },
  ],
  // 19. Too Late! («តែវាយឺតពេលបាត់ហើយ!»): Hiding hairdryer behind back as Mom arrives on terrace!
  s19_too_late_clock_doom: [
    { f: 1089, pos: [-0.30, 1.82, 5.5], look: [-0.25, 1.10, -0.45], fov: 41 },
    { f: 1134, pos: [-0.45, 1.76, 5.0], look: [-0.32, 1.10, -0.45], fov: 40, ease: 'easeOut' },
  ],
  // 20. Mom Walks In & Opens the Rice Cooker Lid!
  s20_mom_enters_opens_pot: [
    { f: 1135, pos: [0.10, 1.82, 5.5], look: [0.10, 1.08, -0.62], fov: 41 },
    { f: 1190, pos: [0.10, 1.74, 4.9], look: [0.10, 1.08, -0.68], fov: 39, ease: 'easeOut' },
  ],
  // 21. Stiff Sheepish Toothy Grin («ឈរញញឹមស្ញេញ ហើយធ្វើពុតជាសួរថា...»): Tight comedic push on kidYou!
  s21_sheepish_grin_pretend: [
    { f: 1191, pos: [0.68, 1.70, 4.4], look: [0.74, 1.08, -0.44], fov: 38 },
    { f: 1272, pos: [0.74, 1.62, 3.8], look: [0.76, 1.08, -0.44], fov: 36, ease: 'easeOut' },
  ],
  // 22. Fake Innocent Question («អេ! ឆ្នាំងបាយខូចមែនម៉ែ?») across the open cold rice pot!
  s22_broken_cooker_excuse: [
    { f: 1273, pos: [0.14, 1.76, 5.1], look: [0.12, 1.10, -0.58], fov: 40 },
    { f: 1340, pos: [0.12, 1.68, 4.5], look: [0.12, 1.10, -0.62], fov: 38, ease: 'easeOut' },
  ],
  // 23. Mom Doesn't Buy It — Lethal Laser Glare («តែម៉ែមិនជឿទេ សម្លក់អ្នកភ្លាម!»)!
  s23_mom_laser_glare: [
    { f: 1341, pos: [-0.48, 1.72, 4.5], look: [-0.56, 1.12, -0.46], fov: 39 },
    { f: 1390, pos: [-0.54, 1.62, 3.8], look: [-0.58, 1.12, -0.46], fov: 36, ease: 'easeOut' },
  ],
  // 24. Broom Chase Around the House! («រួចទាញអំបោសដេញវាយពេញផ្ទះ!») — energetic lateral tracking shot!
  s24_broom_chase_house: [
    { f: 1391, pos: [-0.65, 1.88, 6.6], look: [-0.55, 1.06, 0.85], fov: 43 },
    { f: 1456, pos: [2.45,  1.82, 6.3], look: [2.55,  1.06, 0.85], fov: 41 },
  ],
  // 25. Ultimate Khmer Household Horror Trophy! Golden aura + Mom with broom + shivering kidYou!
  s25_khmer_house_horror_trophy: [
    { f: 1457, pos: [-0.28, 1.86, 6.2], look: [0.05, 1.10, 0.45], fov: 42 },
    { f: 1564, pos: [0.28,  1.76, 5.5], look: [0.05, 1.10, 0.45], fov: 40, ease: 'easeOut' },
  ],
  // 26. Sunset Viewer Question («តើអ្នកធ្លាប់ភ្លេចចុចកុងតាក់ឆ្នាំងបាយបែបនេះអត់?»)!
  s26_ever_forgot_question: [
    { f: 1565, pos: [0.22,  1.80, 5.4], look: [0.10, 1.10, -0.45], fov: 40 },
    { f: 1635, pos: [-0.18, 1.74, 4.9], look: [0.10, 1.10, -0.45], fov: 39 },
  ],
  // 27. Warm Sunset Crane Pullback + Rollo Like & Comment CTA Finale!
  s27_like_comment_finale: [
    { f: 1636, pos: [0.10, 1.92, 7.0], look: [0.10, 1.16, 0.45],  fov: 43 },
    { f: 1706, pos: [0.10, 2.85, 9.4], look: [0.10, 1.45, -0.60], fov: 44, ease: 'smooth' },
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

  // 1. Front Gate & Mom's 3D Red Scooter Choreography
  let gateAngle = 0;
  let motoVisible = true;
  let motoPos = [-4.45, 0, 0.55];
  let motoYaw = 0;
  let motoWheelSpin = 0;
  let motoBeamOn = false;
  let motoHasMarketBag = false;

  if (S.id === 's01_hook_moto_headlight') {
    const u = M.easeOut(ramp(f, 0, 48));
    gateAngle = -74;
    motoPos = [lerp(-5.35, -4.15, u), 0, 0.25];
    motoYaw = 0;
    motoWheelSpin = f * 0.28;
    motoBeamOn = true;
    motoHasMarketBag = true;
  } else if (S.id === 's04_mom_market_depart' || S.id === 's05_mom_hungry_command') {
    gateAngle = -68;
    motoPos = [-4.65, 0, 0.45];
    motoYaw = 180; // facing outward ready to ride to market!
    motoHasMarketBag = false;
  } else if (f >= 324 && f <= 542) {
    // Mom is away at the market!
    motoVisible = false;
    gateAngle = 0;
  } else if (S.id === 's12_mom_moto_turns_gate') {
    const uGate = M.easeOut(ramp(f, 545, 572));
    const uRide = M.easeOut(ramp(f, 543, 610));
    gateAngle = lerp(0, -78, uGate);
    motoPos = [-4.45 + uRide * 0.65, 0, lerp(-1.55, 0.55, uRide)];
    motoYaw = lerp(-75, -15, uRide);
    motoWheelSpin = f * 0.30;
    motoBeamOn = true;
    motoHasMarketBag = true;
  } else if (f > 614) {
    // Parked neatly inside the front yard with market goods!
    gateAngle = -35;
    motoPos = [-3.85, 0, 0.55];
    motoYaw = -15;
    motoHasMarketBag = f < 1135;
  }

  // 2. Hero 3D Electric Rice Cooker Lid, Plug & Switch State!
  let lidAngle = 0;
  if (S.id === 's07_wash_rice_clean' || S.id === 's08_measure_one_knuckle') {
    lidAngle = -76; // open while prepping rice & measuring 1 knuckle of water
  } else if (S.id === 's13_open_lid_smiling') {
    lidAngle = f < 655 ? 0 : lerp(0, -78, M.back(ramp(f, 655, 682), 1.4));
  } else if (
    S.id === 's14_yellow_warm_light_shock' ||
    S.id === 's15_soul_flies_out' ||
    S.id === 's16_raw_rice_icy_water' ||
    S.id === 's17_panic_press_switch' ||
    S.id === 's18_hairdryer_desperation'
  ) {
    lidAngle = -78;
  } else if (S.id === 's19_too_late_clock_doom') {
    lidAngle = 0; // hurriedly closed before Mom walks in!
  } else if (S.id === 's20_mom_enters_opens_pot') {
    lidAngle = f < 1150 ? 0 : lerp(0, -78, M.back(ramp(f, 1150, 1172), 1.4));
  } else if (
    S.id === 's21_sheepish_grin_pretend' ||
    S.id === 's22_broken_cooker_excuse' ||
    S.id === 's23_mom_laser_glare'
  ) {
    lidAngle = -78;
  }

  const plugInserted =
    S.id === 's03_hook_forgot_switch' ||
    (f >= 445);

  const cookerLeverDown =
    (f >= 972 && f <= 1134); // frantically pressed at f972 ("ប្រញាប់ចុចកុងតាក់ភ្លាម"), still cold when Mom opens!

  const warmPulse =
    S.id === 's03_hook_forgot_switch' ||
    S.id === 's14_yellow_warm_light_shock' ||
    S.id === 's26_ever_forgot_question';

  const alertPulse =
    S.id === 's03_hook_forgot_switch' ||
    S.id === 's14_yellow_warm_light_shock' ||
    S.id === 's23_mom_laser_glare';

  const alertPos =
    S.id === 's23_mom_laser_glare'
      ? [-0.58, 1.38, -0.42]
      : [0.10, 1.08, -0.74];

  return {
    gateAngle,
    motoVisible,
    motoPos,
    motoYaw,
    motoWheelSpin,
    motoBeamOn,
    motoHasMarketBag,
    lidAngle,
    plugInserted,
    cookerLeverDown,
    warmPulse,
    showColdIce: S.id === 's16_raw_rice_icy_water' || S.id === 's22_broken_cooker_excuse',
    clockSpin: S.id === 's11_two_hours_clock_spin',
    twoHoursPassed: f >= 542,
    broomTaken: f >= 1391,
    alertPulse,
    alertPos,
    trophyAura: S.id === 's25_khmer_house_horror_trophy',
    trophyAuraPos: [0.05, 1.14, 0.38],
  };
};

// ---------- Per-Frame 2D Bean-Head Character Staging ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idK = idle(f, 3), idM = idle(f, 8);
  const blK = blinkAt(f, 3), blM = blinkAt(f, 8);
  const wv = f * 0.22;

  const charStand = (role, x, z, opts = {}) => {
    const id = role === 'kidYou' ? idK : idM;
    const bl = role === 'kidYou' ? blK : blM;
    const seed = role === 'kidYou' ? 3 : 8;
    const o = {
      mode: 'stand',
      expr: 'neutral',
      facing: role === 'kidYou' ? 1 : -1,
      look: 0,
      pose: 'stand',
      run: false,
      helmet: false,
      cryTears: false,
      sweatDrop: false,
      angerVein: false,
      paleShock: false,
      seed,
      blink: bl,
      bob: id.bob,
      tilt: id.tilt,
      headTilt: id.headTilt,
      step: 0,
      wv: q(wv, 1),
      ...opts,
    };
    const key = `c_${role}_${o.mode}_${o.expr}_${o.facing}_${q(o.look, 1)}_${o.pose}_${o.run ? 1 : 0}_${o.helmet ? 1 : 0}_${o.cryTears ? 1 : 0}_${o.sweatDrop ? 1 : 0}_${o.angerVein ? 1 : 0}_${o.paleShock ? 1 : 0}_${o.blink}_${q(o.bob, 3)}_${q(o.tilt, 1)}_${q(o.headTilt, 1)}_${q(o.step, 2)}_${o.wv}`;
    return {
      x,
      y: opts.y ?? 0,
      z,
      s: opts.s ?? 1.0,
      alpha: opts.alpha ?? 1.0,
      blob: opts.blob ?? true,
      shadow: opts.shadow ?? true,
      order: opts.order ?? 2,
      key,
      draw: (p) => T.castChar(p, role, o),
    };
  };

  switch (S.id) {
    case 's01_hook_moto_headlight': {
      const u = M.easeOut(ramp(f, 0, 48));
      const mx = lerp(-5.35, -4.15, u);
      return [
        charStand('khmerMom', mx - 0.34, 0.48, {
          y: 0.14, mode: 'rideMoto', expr: 'momStrict', facing: 1, helmet: true, blob: false,
        }),
      ];
    }

    case 's02_hook_horror_scream':
      return [
        charStand('kidYou', 0.10, -0.42, {
          expr: 'horrorScream', facing: 0, pose: 'horrorScream', sweatDrop: true, paleShock: true, blink: 0,
        }),
      ];

    case 's03_hook_forgot_switch':
      return [
        charStand('kidYou', -0.64, -0.45, {
          expr: 'yellowShock', facing: 1, look: 0.5, pose: 'horrorScream', sweatDrop: true, blink: 0,
        }),
      ];

    case 's04_mom_market_depart':
      return [
        charStand('khmerMom', -3.92, 0.46, {
          expr: 'momStrict', facing: 1, pose: 'momFingerWarn', helmet: true,
        }),
        charStand('kidYou', -3.02, 0.48, {
          expr: 'smile', facing: -1, pose: 'stand',
        }),
      ];

    case 's05_mom_hungry_command':
      return [
        charStand('khmerMom', -3.90, 0.46, {
          expr: 'momStrict', facing: 1, pose: 'momFingerWarn', helmet: true,
        }),
        charStand('kidYou', -3.06, 0.48, {
          expr: 'proudSalute', facing: -1, pose: 'saluteOkay',
        }),
      ];

    case 's06_obedient_salute':
      return [
        charStand('kidYou', -0.48, -0.44, {
          expr: 'proudSalute', facing: 0, pose: 'saluteOkay',
        }),
      ];

    case 's07_wash_rice_clean':
      return [
        charStand('kidYou', -0.58, -0.44, {
          expr: 'freshSmile', facing: 1, pose: 'washRice',
        }),
      ];

    case 's08_measure_one_knuckle':
      return [
        charStand('kidYou', -0.52, -0.45, {
          expr: 'focusMeasure', facing: 1, look: 0.4, pose: 'knuckleMeasure',
        }),
      ];

    case 's09_plug_in_wall':
      return [
        charStand('kidYou', 0.44, -0.42, {
          expr: 'proudSalute', facing: 1, look: 0.5, pose: 'plugCord',
        }),
      ];

    case 's10_run_chill_phone':
      return [
        charStand('kidYou', 4.18, -0.28, {
          y: 0.14, s: 0.96, mode: 'loungePhone', expr: 'chillPhone', facing: -1, blob: false,
        }),
      ];

    case 's11_two_hours_clock_spin':
      return [];

    case 's12_mom_moto_turns_gate': {
      const uRide = M.easeOut(ramp(f, 543, 610));
      const mx = -4.45 + uRide * 0.65;
      const mz = lerp(-1.55, 0.55, uRide);
      return [
        charStand('khmerMom', mx - 0.30, mz + 0.24, {
          y: 0.14, mode: 'rideMoto', expr: 'momStrict', facing: 1, helmet: true, blob: false,
        }),
      ];
    }

    case 's13_open_lid_smiling': {
      const u = M.easeOut(ramp(f, 615, 652));
      const st = f < 652 ? walk(f, 615, 1.35, 0.75).phase : 0;
      return [
        charStand('kidYou', lerp(-1.15, -0.54, u), -0.45, {
          expr: 'freshSmile', facing: 1, pose: f < 652 ? 'stand' : 'openLidSmile', step: st,
        }),
      ];
    }

    case 's14_yellow_warm_light_shock':
      return [
        charStand('kidYou', -0.60, -0.45, {
          expr: f < 726 ? 'freshSmile' : 'yellowShock',
          facing: 1,
          look: 0.6,
          pose: f < 726 ? 'openLidSmile' : 'horrorScream',
          sweatDrop: f >= 726,
          paleShock: f >= 726,
          blink: 0,
        }),
      ];

    case 's15_soul_flies_out': {
      const uSoul = ramp(f, 780, 832);
      const floatY = lerp(0.52, 1.38, M.easeOut(uSoul));
      const driftX = -0.56 + Math.sin(f * 0.22) * 0.08;
      return [
        charStand('kidYou', -0.56, -0.46, {
          expr: 'soulDrain', facing: 0, pose: 'soulLeaveShock', paleShock: true, sweatDrop: true, blink: 0,
        }),
        charStand('kidYou', driftX, -0.34, {
          y: floatY, s: 0.78, alpha: 0.82, mode: 'ghostSoul', facing: 0, blob: false, shadow: false, order: 3,
        }),
      ];
    }

    case 's16_raw_rice_icy_water':
      return [
        charStand('kidYou', -0.62, -0.46, {
          expr: 'yellowShock', facing: 1, look: 0.5, pose: 'headClutchPanic', sweatDrop: true, paleShock: true, blink: 0,
        }),
      ];

    case 's17_panic_press_switch':
      return [
        charStand('kidYou', -0.56, -0.44, {
          expr: 'panicSweat', facing: 1, look: 0.6, pose: 'panicPressSwitch', sweatDrop: true, tilt: 7 + idK.tilt, blink: 0,
        }),
      ];

    case 's18_hairdryer_desperation':
      return [
        charStand('kidYou', -0.58, -0.44, {
          expr: 'panicSweat', facing: 1, look: 0.5, pose: 'hairdryerBlast', sweatDrop: true, tilt: 5 + idK.tilt,
        }),
      ];

    case 's19_too_late_clock_doom': {
      const uMom = ramp(f, 1094, 1134);
      return [
        charStand('kidYou', 0.58, -0.44, {
          expr: 'yellowShock', facing: -1, look: -0.6, pose: 'hideDryerBack', sweatDrop: true, paleShock: true,
        }),
        charStand('khmerMom', lerp(-1.55, -0.78, uMom), -0.44, {
          expr: 'momStrict', facing: 1, pose: 'momCarryBag', step: walk(f, 1094, 1.25, 0.75).phase,
        }),
      ];
    }

    case 's20_mom_enters_opens_pot': {
      const u = M.easeOut(ramp(f, 1135, 1162));
      const st = f < 1162 ? walk(f, 1135, 1.15, 0.72).phase : 0;
      return [
        charStand('khmerMom', lerp(-0.88, -0.56, u), -0.45, {
          expr: f < 1172 ? 'neutral' : 'momStrict',
          facing: 1,
          pose: f < 1162 ? 'momCarryBag' : 'momOpenPot',
          step: st,
        }),
        charStand('kidYou', 0.74, -0.44, {
          expr: 'sheepishGrin', facing: -1, pose: 'sheepishScratch', sweatDrop: true,
        }),
      ];
    }

    case 's21_sheepish_grin_pretend':
      return [
        charStand('kidYou', 0.74, -0.44, {
          expr: 'sheepishGrin', facing: -1, pose: 'sheepishScratch', sweatDrop: true, headTilt: -5 + idK.headTilt,
        }),
      ];

    case 's22_broken_cooker_excuse':
      return [
        charStand('khmerMom', -0.56, -0.45, {
          expr: 'momStrict', facing: 1, look: 0.6, pose: 'momOpenPot',
        }),
        charStand('kidYou', 0.74, -0.44, {
          expr: 'fakeQuestion', facing: -1, pose: 'awkwardPointPot', sweatDrop: true, headTilt: -6,
        }),
      ];

    case 's23_mom_laser_glare':
      return [
        charStand('khmerMom', -0.58, -0.46, {
          expr: 'momLaser', facing: 1, look: 0.6, pose: 'momCrossGlare', angerVein: true, blink: 0,
        }),
      ];

    case 's24_broom_chase_house': {
      const u = ramp(f, 1391, 1456);
      const stM = walk(f, 1391, 3.8, 0.85).phase;
      const stK = walk(f + 5, 1391, 4.0, 0.85).phase;
      return [
        charStand('khmerMom', lerp(-1.15, 2.05, u), 0.78, {
          expr: 'momBroomFury', facing: 1, pose: 'momBroomChase', run: true, step: stM, tilt: 14, angerVein: true,
        }),
        charStand('kidYou', lerp(-0.15, 3.15, u), 0.92, {
          expr: 'cryFlee', facing: 1, pose: 'fleeBroom', run: true, step: stK, tilt: 16, cryTears: true, sweatDrop: true,
        }),
      ];
    }

    case 's25_khmer_house_horror_trophy':
      return [
        charStand('khmerMom', -0.46, 0.45, {
          expr: 'momStrict', facing: 0, pose: 'momProudBroom',
        }),
        charStand('kidYou', 0.54, 0.45, {
          expr: 'sheepishGrin', facing: -1, pose: 'sheepishScratch', sweatDrop: true,
        }),
      ];

    case 's26_ever_forgot_question':
      return [
        charStand('kidYou', -0.52, -0.45, {
          expr: 'fakeQuestion', facing: 0, pose: 'shrugQuestion',
        }),
      ];

    case 's27_like_comment_finale':
      return [
        charStand('khmerMom', -0.48, 0.48, { expr: 'freshSmile', facing: 0, pose: 'waveCTA' }),
        charStand('kidYou', 0.56, 0.48, { expr: 'chillPhone', facing: 0, pose: 'waveCTA' }),
      ];

    default:
      return [];
  }
};

// ---------- Clean Rollo 2D Visual Badges & Gag Cards (strictly above y = 76% subtitle zone) ----------
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const pulse = q(f * 0.24, 1);

  const badge = (kind, x, yWorld, z, sc = 0.58, extra = {}) => {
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
    case 's01_hook_moto_headlight':
      return [badge('motoSoundBadge', -4.25, 1.98, 0.55, 0.60, { pop: M.back(ramp(f, 2, 16)) })];

    case 's02_hook_horror_scream':
      return [badge('horrorClapper', 0.10, 1.96, -0.32, 0.64, { pop: M.back(ramp(f, 56, 70)) })];

    case 's03_hook_forgot_switch':
      return [badge('switchForgotAlert', 0.14, 1.82, -0.68, 0.62, { pop: M.back(ramp(f, 128, 142)) })];

    case 's05_mom_hungry_command':
      return [badge('hotRiceSpeech', -3.72, 2.02, 0.54, 0.62, { pop: M.back(ramp(f, 253, 267)) })];

    case 's06_obedient_salute':
      return [badge('greenCheckBadge', -0.48, 1.94, -0.35, 0.58, { pop: M.back(ramp(f, 326, 340)) })];

    case 's07_wash_rice_clean':
      return [badge('cleanSparkles', -0.15, 1.78, -0.62, 0.60, { pop: M.back(ramp(f, 369, 382)) })];

    case 's08_measure_one_knuckle':
      return [badge('knuckleRulerBadge', 0.12, 1.82, -0.66, 0.60, { pop: M.back(ramp(f, 397, 411)) })];

    case 's10_run_chill_phone':
      return [badge('phoneFunBubble', 4.10, 1.72, -0.22, 0.60, { pop: M.back(ramp(f, 465, 479)) })];

    case 's11_two_hours_clock_spin':
      return [badge('twoHourClock', -0.52, 2.18, -1.65, 0.64, { pop: M.back(ramp(f, 516, 528)) })];

    case 's12_mom_moto_turns_gate':
      return [badge('motoSoundBadge', -4.05, 1.98, 0.50, 0.60, { pop: M.back(ramp(f, 546, 560)) })];

    case 's14_yellow_warm_light_shock':
      if (f < 726) return [];
      return [badge('yellowLightShock', 0.14, 1.80, -0.70, 0.62, { pop: M.back(ramp(f, 726, 740)) })];

    case 's16_raw_rice_icy_water':
      return [badge('icySnowflakeBadge', 0.14, 1.84, -0.78, 0.62, { pop: M.back(ramp(f, 836, 850)) })];

    case 's18_hairdryer_desperation':
      return [badge('hairdryerHeatBadge', 0.12, 1.82, -0.68, 0.60, { pop: M.back(ramp(f, 1008, 1022)) })];

    case 's19_too_late_clock_doom':
      return [badge('tooLateRedX', -0.15, 1.94, -0.36, 0.62, { pop: M.back(ramp(f, 1091, 1105)) })];

    case 's22_broken_cooker_excuse':
      return [badge('brokenPotQuestion', 0.72, 1.94, -0.36, 0.60, { pop: M.back(ramp(f, 1275, 1289)) })];

    case 's23_mom_laser_glare':
      return [badge('momRageBolt', -0.58, 1.98, -0.36, 0.62, { pop: M.back(ramp(f, 1343, 1357)) })];

    case 's25_khmer_house_horror_trophy':
      return [badge('khmerHorrorTrophy', 0.05, 2.02, 0.54, 0.66, { pop: M.back(ramp(f, 1460, 1474)) })];

    case 's26_ever_forgot_question':
      return [badge('switchForgotAlert', 0.12, 1.82, -0.68, 0.60, { pop: M.back(ramp(f, 1568, 1582)) })];

    case 's27_like_comment_finale':
      return [
        badge('likeBadge', -0.52, 2.08, 0.58, 0.70, { pop: M.back(ramp(f, 1639, 1653)) }),
        badge('commentBadge', 0.56, 2.08, 0.58, 0.70, { pop: M.back(ramp(f, 1653, 1667)) }),
      ];

    default:
      return [];
  }
};
