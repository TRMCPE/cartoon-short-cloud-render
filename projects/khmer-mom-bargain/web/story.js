// Master 26-Shot Comedic Direction Plan for "កំពូលវិជ្ជាតថ្លៃរបស់ម៉ែនៅផ្សារខ្មែរ!"
// Synced to Khmer voice.mp3 (53.232s -> 53.333s, 30 fps, TOTAL = 1600 frames, f0000 - f1599).
// Enforces: 100% razor-sharp (dofAt cinf === 0), continuous 3D camera motion on every shot,
// zero foreground occlusion, and clear y = 76% bottom-third viral subtitle zone!
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';

export const FPS = 30, TOTAL = 1600;

export const SHOTS = [
  // --- Scene 1: Super Hook — Alone (Full Price!) vs. Khmer Mom (-50% + Free Chilies & Herbs!) ---
  { id: 's01_hook_alone_empty_wallet', a: 0,    b: 95,   light: 'marketDay'    }, // 0.00-3.17 "បើអ្នកទៅផ្សារម្នាក់ឯង ដឹងតែអស់លុយពេញថ្លៃ!"
  { id: 's02_hook_mom_half_slash',     a: 96,   b: 163,  light: 'masterGold'   }, // 3.20-5.43 "តែបើម៉ែអ្នកទៅវិញ... គាត់កាត់ថ្លៃអស់ពាក់កណ្តាល"
  { id: 's03_hook_free_chili_herb',    a: 164,  b: 195,  light: 'masterGold'   }, // 5.47-6.53 "ហើយនៅបានម្ទេសជីថែមទៀត!"

  // --- Scene 2: When YOU Buy Veggies — Instant 10,000៛ Full-Price Sucker & Overjoyed Seller! ---
  { id: 's04_you_walk_to_stall',       a: 196,  b: 251,  light: 'marketDay'    }, // 6.57-8.37 "ពេលអ្នកទិញបន្លែ គ្រាន់តែអ្នកលក់ប្រាប់ថា"
  { id: 's05_seller_quotes_10k',       a: 252,  b: 283,  light: 'marketDay'    }, // 8.40-9.43 "មួយម៉ឺនរៀលភ្លាម"
  { id: 's06_you_pay_full_cash',       a: 284,  b: 326,  light: 'marketDay'    }, // 9.47-10.87 "អ្នកក៏ដកលុយឲ្យគ្រប់ចំនួន"
  { id: 's07_you_stroll_away_clueless',a: 327,  b: 374,  light: 'marketDay'    }, // 10.90-12.47 "ហើយដើរចេញធ្វើព្រងើយ!"
  { id: 's08_seller_jackpot_grin',     a: 375,  b: 444,  light: 'jackpotWarm'  }, // 12.50-14.80 "អ្នកលក់អរឡើងញញឹមបិទមាត់មិនជិត!"

  // --- Scene 3: Enter Khmer Mom — AI Computer Veggie Scan & Instant 5,000៛ Chop! ---
  { id: 's09_mom_boss_arrival',        a: 445,  b: 503,  light: 'marketDay'    }, // 14.83-16.77 "តែពេលម៉ែអ្នកចូលដល់តូបភ្លាម..."
  { id: 's10_mom_computer_scan_eyes',  a: 504,  b: 566,  light: 'cyberScan'    }, // 16.80-18.87 "ភ្នែកគាត់ស្កេនបន្លែដូចកុំព្យូទ័រ!"
  { id: 's11_hear_10k_instant_counter',a: 567,  b: 628,  light: 'marketDay'    }, // 18.90-20.93 "ឮមួយម៉ឺនភ្លាម ម៉ែអ្នកតថ្លៃ"
  { id: 's12_slash_down_to_5k',        a: 629,  b: 692,  light: 'bargainPunch' }, // 20.97-23.07 "ចុះសល់ត្រឹមប្រាំពាន់រៀលភ្លាមៗ!"

  // --- Scene 4: Seller Refuses -> Mom's Oscar-Winning Poker-Face Walk-Away! ---
  { id: 's13_seller_shakes_head_no',   a: 693,  b: 743,  light: 'marketDay'    }, // 23.10-24.77 "ពេលអ្នកលក់គ្រវីក្បាលមិនព្រមលក់"
  { id: 's14_mom_oscar_acting_mode',   a: 744,  b: 806,  light: 'oscarDrama'   }, // 24.80-26.87 "ម៉ែអ្នកបញ្ចេញក្បាច់សម្តែងកម្រិតអូស្ការ..."
  { id: 's15a_turn_back_on_stall',     a: 807,  b: 845,  light: 'oscarDrama'   }, // 26.90-28.17 "ធ្វើពុតជាបែរខ្នងដើរចេញ"
  { id: 's15b_slow_poker_face_walk',   a: 846,  b: 888,  light: 'oscarDrama'   }, // 28.20-29.60 "យឺតៗទាំងទឹកមុខស្មើ!"

  // --- Scene 5: Not Even 3 Steps! Seller Panics & Calls Her Back — War Isn't Over! ---
  { id: 's16_three_steps_countdown',   a: 889,  b: 934,  light: 'marketDay'    }, // 29.63-31.13 "ដើរមិនទាន់បានបីជំហានផង"
  { id: 's17_seller_screams_come_back',a: 935,  b: 992,  light: 'bargainPunch' }, // 31.17-33.07 "អ្នកលក់ស្រែកហៅឲ្យត្រឡប់មកវិញភ្លាម!"
  { id: 's18_war_not_over_smirk',      a: 993,  b: 1043, light: 'oscarDrama'   }, // 33.10-34.77 "តែសង្គ្រាមមិនទាន់ចប់ទេ..."

  // --- Scene 6: Freebie Finisher — Chilies, Herbs & Lime + Sweet Smile + Seller's Tears! ---
  { id: 's19_grab_chili_herb_lime',    a: 1044, b: 1132, light: 'marketDay'    }, // 34.80-37.73 "មុនហុចលុយ ម៉ែអ្នកចាប់យកម្ទេស ជី និងក្រូចឆ្មារដាក់ថង់"
  { id: 's20_sweet_auntie_smile_ask',  a: 1133, b: 1232, light: 'sweetPink'    }, // 37.77-41.07 "ហើយញញឹមផ្អែមថា... «ថែមប៉ុណ្ណឹងឲ្យមីងផងណាក្មួយ!»"
  { id: 's21_seller_nods_in_tears',    a: 1233, b: 1292, light: 'tearBlue'     }, // 41.10-43.07 "អ្នកលក់បានត្រឹមងក់ក្បាលទាំងទឹកភ្នែក!"

  // --- Scene 7: Payoff — Half Cash, 2x Veggies! Supreme Market Martial Art! ---
  { id: 's22_half_cash_double_veggies',a: 1293, b: 1402, light: 'marketDay'    }, // 43.10-46.73 "ចុងក្រោយ ម៉ែអ្នកចាយលុយអស់តែពាក់កណ្តាល តែបានបន្លែលើសអ្នកពីរដង!"
  { id: 's23_supreme_market_master',   a: 1403, b: 1480, light: 'masterGold'   }, // 46.77-49.33 "នេះហើយកំពូលវិជ្ជាផ្សារដែលសាលាមិនដែលបង្រៀន!"

  // --- Scene 8: Viewer Engagement CTA Finale ---
  { id: 's24_is_your_mom_like_this',   a: 1481, b: 1528, light: 'sunsetWarm'   }, // 49.37-50.93 "តើម៉ែអ្នកពូកែតថ្លៃបែបនេះអត់?"
  { id: 's25_like_and_comment_cta',    a: 1529, b: 1599, light: 'sunsetWarm'   }, // 50.97-53.33 "បើដូចគ្នា កុំភ្លេចចុចឡៃ និងខមិនប្រាប់ផង!"
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Master Cambodian Market Color & Lighting Presets ----------
export const LIGHTS = {
  marketDay: {
    az: 44, el: 46, sky: '#dceeff', ground: '#7c6a56', hemi: 1.26, sun: '#fff6df', sunI: 2.42,
    fog: '#cfe5f8', fogNear: 105, fogFar: 800, skyTop: '#3B82D6', skyHor: '#C6E0F5',
    sunDisc: '#fffbe6', sunSize: 0.0028, sat: 1.16, gain: '#ffffff', vig: 0.15, shadowExt: 28,
  },
  jackpotWarm: {
    az: 40, el: 42, sky: '#ffebbf', ground: '#78654e', hemi: 1.28, sun: '#ffe19c', sunI: 2.60,
    fog: '#f8e0b0', fogNear: 100, fogFar: 780, skyTop: '#3574cf', skyHor: '#ffdf9b',
    sunDisc: '#fff7d4', sunSize: 0.0036, sat: 1.18, gain: '#fffdf5', vig: 0.15, shadowExt: 28,
  },
  cyberScan: {
    az: 48, el: 44, sky: '#d4f8f5', ground: '#546e72', hemi: 1.24, sun: '#e0fffb', sunI: 2.32,
    fog: '#bfece8', fogNear: 95, fogFar: 760, skyTop: '#1d6fa3', skyHor: '#a8edea',
    sunDisc: '#ffffff', sunSize: 0.0024, sat: 1.16, gain: '#f4ffff', vig: 0.18, shadowExt: 28,
  },
  bargainPunch: {
    az: 42, el: 40, sky: '#ffe2db', ground: '#725850', hemi: 1.25, sun: '#ffd6c4', sunI: 2.55,
    fog: '#f5d0c4', fogNear: 92, fogFar: 740, skyTop: '#3362ad', skyHor: '#ffc9b8',
    sunDisc: '#fff0d6', sunSize: 0.003, sat: 1.18, gain: '#fff9f7', vig: 0.17, shadowExt: 28,
  },
  oscarDrama: {
    az: 32, el: 34, sky: '#ffe9b8', ground: '#6d5b45', hemi: 1.22, sun: '#ffd06b', sunI: 2.68,
    fog: '#f5d79c', fogNear: 92, fogFar: 750, skyTop: '#3b4e8c', skyHor: '#f7c97e',
    sunDisc: '#fff5cc', sunSize: 0.004, sat: 1.16, gain: '#fffaf0', vig: 0.20, shadowExt: 28,
  },
  sweetPink: {
    az: 40, el: 38, sky: '#ffe6f0', ground: '#7d666c', hemi: 1.28, sun: '#ffe8d6', sunI: 2.52,
    fog: '#fad9e6', fogNear: 95, fogFar: 760, skyTop: '#4c7ad9', skyHor: '#ffd6e6',
    sunDisc: '#fff5fa', sunSize: 0.0038, sat: 1.18, gain: '#fffafc', vig: 0.14, shadowExt: 26,
  },
  tearBlue: {
    az: 50, el: 42, sky: '#d8ecff', ground: '#606d7a', hemi: 1.24, sun: '#e4f2ff', sunI: 2.28,
    fog: '#c4def5', fogNear: 95, fogFar: 760, skyTop: '#2c67b8', skyHor: '#b8dcf7',
    sunDisc: '#ffffff', sunSize: 0.0022, sat: 1.14, gain: '#f7fbff', vig: 0.17, shadowExt: 28,
  },
  masterGold: {
    az: 35, el: 32, sky: '#ffebbf', ground: '#78634a', hemi: 1.28, sun: '#ffd27d', sunI: 2.72,
    fog: '#f8daa8', fogNear: 95, fogFar: 760, skyTop: '#356ec4', skyHor: '#ffd691',
    sunDisc: '#fff7d4', sunSize: 0.0044, sat: 1.19, gain: '#fffaf0', vig: 0.15, shadowExt: 28,
  },
  sunsetWarm: {
    az: 28, el: 22, sky: '#f7c8d2', ground: '#70544e', hemi: 1.22, sun: '#ffb870', sunI: 2.66,
    fog: '#f5b084', fogNear: 92, fogFar: 750, skyTop: '#5D5B8E', skyHor: '#F49D52',
    sunDisc: '#ffe6ad', sunSize: 0.0046, sat: 1.16, gain: '#fff5eb', vig: 0.16, shadowExt: 30,
  },
};

export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- Impact Camera Shakes Synced to Exact Khmer Speech Punches ----------
const KICKS = [
  { f: 80,   a: 0.048 }, // "ពេញថ្លៃ!" Hook full-price sting
  { f: 126,  a: 0.062 }, // "គាត់កាត់ថ្លៃអស់ពាក់កណ្តាល!" Mom half-price chop!
  { f: 255,  a: 0.046 }, // "មួយម៉ឺនរៀលភ្លាម!" Seller quotes 10k!
  { f: 382,  a: 0.052 }, // "អ្នកលក់អរឡើង!" Seller jackpot celebration!
  { f: 506,  a: 0.048 }, // "ភ្នែកគាត់ស្កេន!" AI Scanner lock-on!
  { f: 649,  a: 0.082 }, // "ប្រាំពាន់រៀលភ្លាមៗ!" MASSIVE 5,000៛ BARGAIN SLASH!
  { f: 770,  a: 0.044 }, // "កម្រិតអូស្ការ!" Spotlight snap!
  { f: 938,  a: 0.068 }, // "អ្នកលក់ស្រែកហៅ!" Seller panicked scream!
  { f: 1092, a: 0.045 }, // "ម្ទេស ជី និងក្រូចឆ្មារ!" Freebie grab!
  { f: 1262, a: 0.048 }, // "ងក់ក្បាលទាំងទឹកភ្នែក!" Tearful nod!
  { f: 1418, a: 0.058 }, // "កំពូលវិជ្ជាផ្សារ!" Supreme Market Martial Art reveal!
];

// ---------- Continuous 3D Camera Choreography Across All 26 Shots ----------
const CAMS = {
  // 1. Frame-0 Hook: Split market stage — Broke You with empty wallet vs Grinning Seller & 10,000៛ tag!
  s01_hook_alone_empty_wallet: [
    { f: 0,    pos: [-0.15, 1.62, 4.75], look: [-0.15, 1.14, -1.05], fov: 42 },
    { f: 95,   pos: [-0.20, 1.54, 4.15], look: [-0.18, 1.12, -1.05], fov: 40 },
  ],
  // 2. Heroic push-in: Khmer Mom chops 10,000៛ down to 5,000៛ (-50%)!
  s02_hook_mom_half_slash: [
    { f: 96,   pos: [0.25, 1.48, 3.85],  look: [-0.08, 1.14, -0.55], fov: 41, roll: -2 },
    { f: 163,  pos: [0.10, 1.42, 3.25],  look: [-0.08, 1.16, -0.55], fov: 39, roll: 0 },
  ],
  // 3. Punchy orbit onto Mom's overflowing bags + bonus Chili, Herb & Lime burst!
  s03_hook_free_chili_herb: [
    { f: 164,  pos: [-0.35, 1.50, 3.75], look: [-0.02, 1.18, -0.45], fov: 41 },
    { f: 195,  pos: [-0.12, 1.44, 3.30], look: [0.02, 1.18, -0.45],  fov: 39 },
  ],

  // 4. Tracking dolly as You walk casually up to the bustling Cambodian vegetable stall
  s04_you_walk_to_stall: [
    { f: 196,  pos: [-2.45, 1.75, 4.85], look: [-0.65, 1.10, -1.25], fov: 42 },
    { f: 251,  pos: [-1.45, 1.58, 3.85], look: [-0.35, 1.10, -1.35], fov: 40 },
  ],
  // 5. Close push-in on Seller (camera at z=-0.62..0.0 in front of shoppers so ZERO foreground occlusion!)
  s05_seller_quotes_10k: [
    { f: 252,  pos: [0.25, 1.52, -0.42], look: [0.02, 1.28, -2.40],  fov: 42 },
    { f: 283,  pos: [0.12, 1.48, -0.72], look: [0.02, 1.30, -2.40],  fov: 40 },
  ],
  // 6. Medium 2-shot: You immediately hand over full 10,000៛ banknotes without blinking!
  s06_you_pay_full_cash: [
    { f: 284,  pos: [-0.95, 1.56, 3.65], look: [-0.20, 1.12, -1.15], fov: 41 },
    { f: 326,  pos: [-0.75, 1.50, 3.15], look: [-0.15, 1.12, -1.15], fov: 39 },
  ],
  // 7. Tracking pan right as You stroll away cluelessly swinging a tiny 2-stalk bag!
  s07_you_stroll_away_clueless: [
    { f: 327,  pos: [0.25, 1.54, 3.75],  look: [0.55, 1.08, -0.35],  fov: 41 },
    { f: 374,  pos: [1.45, 1.50, 3.55],  look: [1.55, 1.08, -0.25],  fov: 40 },
  ],
  // 8. Joyful close push-in on Seller grinning ear-to-ear fanning 10,000៛ bills!
  s08_seller_jackpot_grin: [
    { f: 375,  pos: [-0.20, 1.54, -0.35], look: [0.05, 1.30, -2.40], fov: 42 },
    { f: 444,  pos: [-0.08, 1.50, -0.72], look: [0.05, 1.32, -2.40], fov: 39 },
  ],

  // 9. Heroic Boss Entrance: Khmer Mom strides powerfully up to the vegetable counter!
  s09_mom_boss_arrival: [
    { f: 445,  pos: [1.35, 1.44, 4.15],  look: [-0.55, 1.10, -0.95], fov: 42 },
    { f: 503,  pos: [0.75, 1.38, 3.35],  look: [-0.22, 1.10, -1.05], fov: 40 },
  ],
  // 10. Cyber AI Veggie Scan: Mom's glowing reticle eyes sweep laser across the stall + HUD readout!
  s10_mom_computer_scan_eyes: [
    { f: 504,  pos: [0.35, 1.58, 3.75],  look: [0.05, 1.14, -1.05],  fov: 42 },
    { f: 566,  pos: [0.22, 1.52, 3.18],  look: [0.08, 1.16, -1.05],  fov: 40 },
  ],
  // 11. Duel 2-shot: Hearing 10,000៛, Mom squares up for the instant counter-offer!
  s11_hear_10k_instant_counter: [
    { f: 567,  pos: [-1.15, 1.56, 3.45], look: [-0.10, 1.14, -1.25], fov: 41 },
    { f: 628,  pos: [-0.88, 1.50, 2.95], look: [-0.10, 1.14, -1.25], fov: 39 },
  ],
  // 12. Explosive Low-Angle Chop: "5,000 Riel immediately!" — Sign flips & price slashes in half!
  s12_slash_down_to_5k: [
    { f: 629,  pos: [0.45, 1.38, 3.55],  look: [-0.18, 1.16, -0.85], fov: 41, roll: 3 },
    { f: 692,  pos: [0.25, 1.34, 2.98],  look: [-0.18, 1.18, -0.85], fov: 39, roll: 0 },
  ],

  // 13. Unobstructed close push-in on Seller shaking her head NO with crossed arms! (z=-0.52..-0.82 past Mom!)
  s13_seller_shakes_head_no: [
    { f: 693,  pos: [-0.18, 1.52, -0.52], look: [0.05, 1.28, -2.42], fov: 42 },
    { f: 743,  pos: [-0.06, 1.48, -0.82], look: [0.05, 1.30, -2.42], fov: 39 },
  ],
  // 14. Theatrical Golden Oscar Spotlight + Statuette as Mom activates Academy-Award mode!
  s14_mom_oscar_acting_mode: [
    { f: 744,  pos: [0.35, 1.48, 3.45],  look: [-0.10, 1.16, -0.35], fov: 40 },
    { f: 806,  pos: [0.18, 1.44, 2.92],  look: [-0.08, 1.18, -0.35], fov: 38 },
  ],
  // 15a. Mom dramatically turns her back on the Seller & begins walking away!
  s15a_turn_back_on_stall: [
    { f: 807,  pos: [-0.95, 1.56, 3.55], look: [0.20, 1.12, -0.65],  fov: 41 },
    { f: 845,  pos: [-0.55, 1.52, 3.15], look: [0.45, 1.12, -0.45],  fov: 40 },
  ],
  // 15b. Front tracking dolly ahead of Mom showing her stone-cold deadpan poker face as Seller sweats behind!
  s15b_slow_poker_face_walk: [
    { f: 846,  pos: [2.25, 1.46, 3.05],  look: [0.55, 1.12, -0.45],  fov: 40 },
    { f: 888,  pos: [2.65, 1.42, 2.85],  look: [0.95, 1.12, -0.35],  fov: 39 },
  ],

  // 16. Ground-to-waist 1-2-3 Step Countdown Rings lighting up under Mom's slow-motion steps!
  s16_three_steps_countdown: [
    { f: 889,  pos: [3.35, 1.68, 3.65],  look: [1.45, 0.98, -0.15],  fov: 42 },
    { f: 934,  pos: [3.65, 1.58, 3.25],  look: [1.75, 1.00, -0.05],  fov: 40 },
  ],
  // 17. Unobstructed whip-zoom onto panicked Seller leaning over stall screaming for Mom to come back!
  s17_seller_screams_come_back: [
    { f: 935,  pos: [0.35, 1.54, -0.42], look: [0.05, 1.28, -2.42],  fov: 42, roll: -3 },
    { f: 992,  pos: [0.15, 1.50, -0.78], look: [0.05, 1.30, -2.42],  fov: 39, roll: 0 },
  ],
  // 18. Tight close-up on Mom pausing & turning back with a sly mastermind smirk ("War isn't over...")!
  s18_war_not_over_smirk: [
    { f: 993,  pos: [0.95, 1.48, 2.95],  look: [1.82, 1.16, 0.55],   fov: 38 },
    { f: 1043, pos: [1.12, 1.44, 2.48],  look: [1.80, 1.18, 0.55],   fov: 36 },
  ],

  // 19. Stall Bonus Action: Before handing cash, Mom scoops red chilies, herbs & limes into her bag!
  s19_grab_chili_herb_lime: [
    { f: 1044, pos: [1.45, 1.58, 3.45],  look: [0.82, 1.12, -1.05],  fov: 42 },
    { f: 1132, pos: [1.22, 1.52, 2.92],  look: [0.85, 1.14, -1.05],  fov: 40 },
  ],
  // 20. Sweet Auntie Smile Close-Up: «ថែមប៉ុណ្ណឹងឲ្យមីងផងណាក្មួយ!» with floating pink hearts!
  s20_sweet_auntie_smile_ask: [
    { f: 1133, pos: [1.28, 1.48, 2.35],  look: [0.62, 1.18, -0.40],  fov: 38 },
    { f: 1232, pos: [1.05, 1.44, 1.92],  look: [0.62, 1.20, -0.40],  fov: 36 },
  ],
  // 21. Unobstructed Close-Up on Seller nodding helplessly with gushing anime blue waterfall tears!
  s21_seller_nods_in_tears: [
    { f: 1233, pos: [0.18, 1.52, -0.52], look: [0.05, 1.28, -2.42],  fov: 41 },
    { f: 1292, pos: [0.08, 1.48, -0.85], look: [0.05, 1.30, -2.42],  fov: 38 },
  ],

  // 22. Clean Full Two-Shot: Mom's 2x Giant Overflowing Veggie Bags vs Your Tiny Bag!
  s22_half_cash_double_veggies: [
    { f: 1293, pos: [0.0, 1.62, 4.75],   look: [0.0, 1.16, -0.85],   fov: 43 },
    { f: 1402, pos: [0.0, 1.54, 4.15],   look: [0.0, 1.16, -0.85],   fov: 41 },
  ],
  // 23. Heroic Low-Angle Crane: Supreme Market Martial Art That School Never Taught!
  s23_supreme_market_master: [
    { f: 1403, pos: [0.35, 1.42, 4.05],  look: [0.12, 1.20, -0.45],  fov: 42 },
    { f: 1480, pos: [0.22, 1.36, 3.45],  look: [0.12, 1.22, -0.45],  fov: 40 },
  ],

  // 24. Golden-Hour Market Group Question: "Does your Mom bargain like this too?"
  s24_is_your_mom_like_this: [
    { f: 1481, pos: [-0.15, 1.60, 4.65], look: [0.0, 1.16, -0.85],   fov: 42 },
    { f: 1528, pos: [-0.08, 1.54, 4.25], look: [0.0, 1.16, -0.85],   fov: 41 },
  ],
  // 25. Celebratory Push-In Finale: "Don't forget to Like & Comment!"
  s25_like_and_comment_cta: [
    { f: 1529, pos: [0.10, 1.58, 4.35],  look: [0.02, 1.20, -0.75],  fov: 42 },
    { f: 1599, pos: [0.02, 1.52, 3.78],  look: [0.02, 1.22, -0.75],  fov: 40 },
  ],
};

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0011, kicks: KICKS });
  // Subtle punch flash on Mom's 5,000៛ karate-chop!
  if (f >= 648 && f <= 651) c.flash = 0.28 * (1 - (f - 648) / 4);
  return c;
};

// STRICT QUALITY LOCK: cinf === 0 on EVERY frame (100% razor-sharp characters, stalls & signs!)
export const dofAt = (_f) => ({ focus: 4.5, cinf: 0, near: 1.0 });

// ---------- Per-Frame Dynamic 3D World State ----------
export const worldAt = (f) => {
  const priceSlashed = f >= 648 || (f >= 125 && f <= 195);
  const priceShake = (f >= 125 && f <= 145) || (f >= 648 && f <= 672);
  const laserScan = f >= 504 && f <= 566;
  const oscarSpot = f >= 744 && f <= 888;
  const oscarX = f < 807 ? 0.05 : lerp(0.05, 1.45, ramp(f, 807, 888));
  const oscarZ = f < 807 ? -0.35 : lerp(-0.35, 0.55, ramp(f, 807, 888));

  let stepCount = 0;
  if (f >= 889 && f <= 992) {
    stepCount = f < 904 ? 1 : f < 919 ? 2 : 3;
  }

  let aura = false, auraCyan = false, auraPos = [0, 1.2, 0], auraScale = 1.0;
  if (f >= 504 && f <= 566) {
    aura = true; auraCyan = true; auraPos = [-0.22, 1.22, -0.35]; auraScale = 0.95;
  } else if ((f >= 96 && f <= 195) || (f >= 1403 && f <= 1480)) {
    aura = true; auraCyan = false;
    auraPos = f <= 195 ? [0.05, 1.20, -0.35] : [0.55, 1.25, -0.35];
    auraScale = 1.18;
  }

  return { priceSlashed, priceShake, laserScan, oscarSpot, oscarPos: [oscarX, oscarZ], stepCount, aura, auraCyan, auraPos, auraScale };
};

// ---------- Character Choreography & Expressive Khmer Market Acting ----------
export const actorsAt = (f, T) => {
  const out = [];
  const wv = q(f / 30, 2);

  // Helper to push an animated Cambodian market character card
  const pushChar = (role, x, y, z, s, seed, opts = {}) => {
    const id = idle(f, seed);
    const bl = blinkAt(f, seed);
    const keyParts = [
      role, q(f / 2, 0), opts.expr || 'neutral', bl,
      opts.L || 'hang', opts.R || 'hang', opts.backView ? 1 : 0,
      opts.laserEyes ? 1 : 0, opts.waterfallTears ? 1 : 0, opts.sweetHearts ? 1 : 0,
      opts.hold10k ? 1 : 0, opts.hold5k ? 1 : 0, opts.fanMoney ? 1 : 0,
      opts.tinyBagL ? 1 : 0, opts.giantBagL ? 1 : 0, opts.giantBagR ? 1 : 0,
      opts.grabTrio ? 1 : 0, opts.emptyWallet ? 1 : 0, opts.masterCrown ? 1 : 0,
    ].join(':');

    out.push({
      key: keyParts,
      x, y, z, s,
      ground: y,
      draw: (p) => T.khmerMarketChar(p, role, {
        seed,
        bob: id.bob,
        tilt: (opts.tilt ?? 0) + id.tilt * 0.6,
        headTilt: (opts.headTilt ?? 0) + id.headTilt * 0.6,
        blink: bl,
        wv,
        ...opts,
      }),
    });
  };

  // --- Background Lively Cambodian Market Villagers (Adding Authentic Market Depth!) ---
  const auntieX = -4.85 + Math.sin(f * 0.015) * 0.35;
  pushChar('shopperAuntie', auntieX, 0.0, -1.15, 0.94, 11, {
    facing: 1, expr: 'smile_closed', step: (f * 0.018) % 1, L: 'carryBag',
  });
  const uncleX = 4.95 + Math.cos(f * 0.014) * 0.35;
  pushChar('uncleFarmer', uncleX, 0.0, -1.20, 0.96, 17, {
    facing: -1, expr: 'smile', step: (f * 0.016) % 1, R: 'hip',
  });

  // --- 1. SELLER AUNTIE (មីងអ្នកលក់បន្លែ — Behind Hero Stall at x=0.05, y=0.12, z=-2.42) ---
  {
    let sExpr = 'smile', sL = 'hang', sR = 'hang', fanMoney = false, sweat = false;
    let waterfallTears = false, nodBob = false, headShake = false, facing = 0;

    if (f <= 95) {
      sExpr = 'jackpotGrin'; sR = 'payOut'; fanMoney = true; facing = -1;
    } else if (f <= 195) {
      sExpr = 'panicYell'; sL = 'callWave'; sR = 'callWave'; sweat = true;
    } else if (f >= 252 && f <= 283) {
      sExpr = 'fierceBargain'; sL = 'quoteTen'; sR = 'quoteTen';
    } else if (f >= 284 && f <= 374) {
      sExpr = 'relief_open'; sR = 'payOut'; fanMoney = f >= 310;
    } else if (f >= 375 && f <= 444) {
      sExpr = 'jackpotGrin'; sL = 'victoryUp'; sR = 'payOut'; fanMoney = true;
    } else if (f >= 445 && f <= 566) {
      sExpr = 'nervous'; sweat = true; facing = -1;
    } else if (f >= 567 && f <= 628) {
      sExpr = 'smile'; sL = 'quoteTen'; sR = 'quoteTen';
    } else if (f >= 629 && f <= 692) {
      sExpr = 'panicYell'; sL = 'callWave'; sR = 'callWave'; sweat = true;
    } else if (f >= 693 && f <= 743) {
      sExpr = 'refuseNo'; sL = 'crossNo'; sR = 'crossNo'; headShake = true;
    } else if (f >= 744 && f <= 934) {
      sExpr = 'nervous'; sweat = true; facing = 1;
    } else if (f >= 935 && f <= 992) {
      sExpr = 'panicYell'; sL = 'callWave'; sR = 'callWave'; sweat = true; facing = 1;
    } else if (f >= 993 && f <= 1232) {
      sExpr = 'shock'; sweat = true; facing = 1;
    } else if (f >= 1233 && f <= 1292) {
      sExpr = 'tearfulNod'; sL = 'wipeTear'; waterfallTears = true; nodBob = true;
    } else if (f >= 1293 && f <= 1480) {
      sExpr = 'dazed'; sweat = true;
    } else {
      sExpr = 'smile_closed'; sR = 'callWave';
    }

    pushChar('sellerAuntie', 0.05, 0.12, -2.42, 1.02, 5, {
      facing, expr: sExpr, L: sL, R: sR, fanMoney, sweat, waterfallTears, nodBob, headShake,
    });
  }

  // --- 2. "YOU" (អ្នក — Clueless Full-Price Young Shopper) ---
  if (f <= 95) {
    // Scene 1a Hook: Standing cleanly inside left third with empty wallet & tiny 2-stalk bag!
    pushChar('youKid', -0.62, 0.0, -0.35, 0.98, 3, {
      facing: 1, expr: 'nervous', L: 'carryBag', R: 'payOut', tinyBagL: true, emptyWallet: true, sweat: true,
    });
  } else if (f >= 196 && f <= 374) {
    // Scene 2: Walking up, paying full 10,000៛ immediately, and strolling away cluelessly!
    if (f <= 251) {
      const t = ramp(f, 196, 251);
      pushChar('youKid', lerp(-2.25, -0.55, t), 0.0, -0.32, 1.00, 3, {
        facing: 1, expr: 'cluelessChill', step: (t * 2.4) % 1,
      });
    } else if (f <= 283) {
      pushChar('youKid', -0.55, 0.0, -0.32, 1.00, 3, {
        facing: 1, expr: 'cluelessChill',
      });
    } else if (f <= 326) {
      pushChar('youKid', -0.48, 0.0, -0.32, 1.00, 3, {
        facing: 1, expr: 'smile', R: 'payOut', hold10k: true, L: 'carryBag', tinyBagL: f >= 305,
      });
    } else {
      const t = ramp(f, 327, 374);
      pushChar('youKid', lerp(-0.35, 2.15, t), 0.0, lerp(-0.25, 0.25, t), 1.00, 3, {
        facing: 1, expr: 'cluelessChill', step: (t * 2.6) % 1, L: 'carryBag', tinyBagL: true,
      });
    }
  } else if (f >= 1293 && (f <= 1402 || f >= 1481)) {
    // Scene 7a & 8 Payoff + CTA: Standing cleanly inside left third beside Mom!
    const yExpr = f <= 1402 ? 'shock' : 'relief_open';
    const yR = f >= 1529 ? 'callWave' : 'hang';
    pushChar('youKid', -0.56, 0.0, -0.30, 0.96, 3, {
      facing: 1, expr: yExpr, L: 'carryBag', R: yR, tinyBagL: true,
    });
  }

  // --- 3. KHMER MOM (ម៉ែអ្នក — The Legendary Bargaining Grandmaster!) ---
  if (f >= 96 && f <= 195) {
    // Scene 1b-1c Hook: Half-price karate-chop + overflowing veggie bags!
    const isFreebie = f >= 164;
    pushChar('khmerMom', isFreebie ? 0.16 : 0.18, 0.0, -0.32, 1.00, 8, {
      facing: 1,
      expr: isFreebie ? 'proudMaster' : 'fierceBargain',
      L: isFreebie ? 'carryBag' : 'hip',
      R: isFreebie ? 'victoryUp' : 'chopFive',
      giantBagL: isFreebie,
      giantBagR: isFreebie,
      masterCrown: isFreebie,
    });
  } else if (f >= 445) {
    // Scenes 3 through 8: Full Bargaining Saga!
    if (f <= 503) {
      // Boss arrival stride to the stall
      const t = ramp(f, 445, 503);
      pushChar('khmerMom', lerp(-2.05, -0.32, M.easeOut(t)), 0.0, -0.35, 1.00, 8, {
        facing: 1, expr: 'laserFocus', step: t < 0.92 ? (t * 2.5) % 1 : 0, L: 'hip',
      });
    } else if (f <= 566) {
      // AI Computer Veggie Scan!
      pushChar('khmerMom', -0.38, 0.0, -0.35, 0.98, 8, {
        facing: 1, expr: 'laserFocus', laserEyes: true, L: 'hip', R: 'sweetClasp',
        look: Math.sin(f * 0.25) * 0.8,
      });
    } else if (f <= 628) {
      // Hearing 10,000៛ & squaring up to bargain
      pushChar('khmerMom', -0.25, 0.0, -0.35, 1.00, 8, {
        facing: 1, expr: 'bargainFierce', L: 'hip', R: f >= 600 ? 'chopFive' : 'hang',
      });
    } else if (f <= 692) {
      // Instant 5,000៛ Karate-Chop!
      pushChar('khmerMom', 0.16, 0.0, -0.35, 1.00, 8, {
        facing: 1, expr: 'fierceBargain', L: 'hip', R: 'chopFive', tilt: 4,
      });
    } else if (f <= 743) {
      // Watching Seller shake head NO
      pushChar('khmerMom', -0.35, 0.0, -0.20, 1.00, 8, {
        facing: 1, expr: 'oscarDeadpan', L: 'hip',
      });
    } else if (f <= 806) {
      // Oscar Acting Mode Activated!
      pushChar('khmerMom', 0.18, 0.0, -0.35, 1.00, 8, {
        facing: 1, expr: 'oscarDeadpan', L: 'oscarFold', R: 'oscarFold', headTilt: -5,
      });
    } else if (f <= 845) {
      // Turning her back dramatically on the Seller & starting slow walk-away!
      const t = ramp(f, 807, 845);
      pushChar('khmerMom', lerp(0.10, 0.65, t), 0.0, lerp(-0.32, 0.15, t), 1.00, 8, {
        facing: 1, backView: true, step: (t * 1.2) % 1, slowWalk: true, L: 'oscarFold', R: 'oscarFold',
      });
    } else if (f <= 888) {
      // Slow-motion deadpan poker-face walk toward foreground camera!
      const t = ramp(f, 846, 888);
      pushChar('khmerMom', lerp(0.65, 1.35, t), 0.0, lerp(0.15, 0.50, t), 1.00, 8, {
        facing: 1, expr: 'oscarDeadpan', step: (t * 1.4) % 1, slowWalk: true, L: 'oscarFold', R: 'oscarFold', headTilt: -4,
      });
    } else if (f <= 934) {
      // Steps 1... 2... 3!
      const t = ramp(f, 889, 934);
      pushChar('khmerMom', lerp(1.35, 2.25, t), 0.0, 0.55, 1.00, 8, {
        facing: 1, expr: 'oscarDeadpan', step: (t * 1.5) % 1, slowWalk: true, L: 'oscarFold', R: 'oscarFold',
      });
    } else if (f <= 992) {
      // Seller screams for her to come back — Mom pauses at Step 3!
      pushChar('khmerMom', 2.25, 0.0, 0.55, 1.00, 8, {
        facing: -1, expr: 'proudMaster', L: 'hip',
      });
    } else if (f <= 1043) {
      // "But the war isn't over yet..." — Sly mastermind smirk!
      pushChar('khmerMom', 1.80, 0.0, 0.55, 1.02, 8, {
        facing: -1, expr: 'proudMaster', L: 'hip', R: 'sweetClasp',
      });
    } else if (f <= 1132) {
      // Before handing over the 5,000៛, Mom grabs free chilies, herbs & limes!
      pushChar('khmerMom', 0.48, 0.0, -0.38, 0.98, 8, {
        facing: 1, expr: 'fierceBargain', L: 'carryBag', giantBagL: true, R: 'grabBonus', grabTrio: true,
      });
    } else if (f <= 1232) {
      // Sweetest Auntie Smile: «ថែមប៉ុណ្ណឹងឲ្យមីងផងណាក្មួយ!» while holding out 5,000៛!
      pushChar('khmerMom', 0.62, 0.0, -0.38, 1.02, 8, {
        facing: -1, expr: 'sweetAuntie', sweetHearts: true, L: 'sweetClasp', R: 'payOut', hold5k: true, headTilt: 6,
      });
    } else if (f <= 1292) {
      // Watching Seller nod in tears (placed cleanly behind Seller close-up camera z=-0.52)
      pushChar('khmerMom', 0.78, 0.0, -0.15, 0.98, 8, {
        facing: -1, expr: 'sweetAuntie', L: 'carryBag', giantBagL: true,
      });
    } else if (f <= 1402) {
      // Scene 7a: Holding TWO giant overflowing veggie bags (2x more than You for half the money!)
      pushChar('khmerMom', 0.50, 0.0, -0.28, 0.98, 8, {
        facing: -1, expr: 'proudMaster', L: 'carryBag', R: 'carryBag', giantBagL: true, giantBagR: true,
      });
    } else if (f <= 1480) {
      // Scene 7b: Supreme Market Martial Art Master with Golden Crown & Raised Bags!
      pushChar('khmerMom', 0.36, 0.0, -0.28, 0.98, 8, {
        facing: -1, expr: 'proudMaster', L: 'victoryUp', R: 'victoryUp', giantBagL: true, giantBagR: true, masterCrown: true,
      });
    } else {
      // Scene 8 CTA Finale: Waving & smiling proudly at viewer!
      pushChar('khmerMom', 0.50, 0.0, -0.28, 0.98, 8, {
        facing: -1, expr: 'sweetAuntie', L: 'carryBag', giantBagL: true, R: 'callWave', masterCrown: true,
      });
    }
  }

  return out;
};

// ---------- Rollo-Style 2D Visual Comedy & HUD Cards ----------
// Note: Card origin y=0 is at soles (canvas y=975), so icons drawn at canvas y~430 sit at worldY = a.y + 1.21*s!
// Setting a.y = 0.45..0.68 places every FX badge dead-center in the upper-middle third (worldY ~ 1.45..1.65m)!
export const fxAt = (f, T) => {
  const fx = [];
  const k = q(f / 15, 2);
  const addFx = (kind, x, y, z, s = 0.76) => {
    fx.push({
      key: `fx:${kind}:${q(f / 2, 0)}`,
      x, y, z, s,
      blob: false, shadow: false, order: 5,
      draw: (p) => T.drawMarketFx(p, kind, k),
    });
  };

  if (f <= 95) {
    addFx('price10kTag', 0.48, 0.62, -1.05, 0.74);
  } else if (f >= 116 && f <= 163) {
    addFx('priceSlash5k', -0.46, 0.52, -0.45, 0.74);
  } else if (f >= 164 && f <= 195) {
    addFx('bonusTrioBurst', -0.46, 0.56, -0.42, 0.74);
  } else if (f >= 252 && f <= 283) {
    addFx('price10kTag', -0.14, 0.88, -2.05, 0.56);
  } else if (f >= 375 && f <= 444) {
    addFx('sellerJackpot', 0.05, 0.58, -2.10, 0.78);
  } else if (f >= 506 && f <= 566) {
    addFx('computerHud', 0.46, 0.54, -0.82, 0.76);
  } else if (f >= 644 && f <= 692) {
    addFx('priceSlash5k', -0.48, 0.50, -0.65, 0.76);
  } else if (f >= 748 && f <= 806) {
    addFx('oscarTrophy', -0.44, 0.52, -0.35, 0.74);
  } else if (f >= 889 && f <= 934) {
    const sk = f < 904 ? 'step1' : f < 919 ? 'step2' : 'step3';
    const sx = f < 904 ? 0.95 : f < 919 ? 1.48 : 2.02;
    addFx(sk, sx, 0.52, 0.35, 0.68);
  } else if (f >= 1060 && f <= 1132) {
    addFx('bonusTrioBurst', 1.18, 0.58, -0.95, 0.74);
  } else if (f >= 1300 && f <= 1402) {
    addFx('priceSlash5k', -0.02, 0.92, -0.85, 0.66);
  } else if (f >= 1408 && f <= 1480) {
    addFx('schoolVsMarket', -0.38, 0.58, -0.45, 0.72);
  } else if (f >= 1530 && f <= 1599) {
    addFx('likeCommentCta', -0.02, 0.94, -0.65, 0.72);
  }

  return fx;
};
