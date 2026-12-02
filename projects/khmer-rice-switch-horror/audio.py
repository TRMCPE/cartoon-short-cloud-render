#!/usr/bin/env python3
"""
Clean, Warm, Musical Cartoon Score & Subtle Scene-Synced Foley for 'khmer-rice-switch-horror'
(«កុនរន្ធត់ប្រចាំផ្ទះខ្មែរ — ភ្លេចចុចកុងតាក់ឆ្នាំងដាំបាយ!», 56.904s, 1707 frames @ 30 fps).

Strict Studio Audio Rules:
- 100% Clean, Smooth, Musical Instruments ONLY: warm wooden marimba, bouncy orchestral pizzicato
  strings, soft Rhodes electric piano chords, gentle celesta bells, warm upright bass, and light
  brushed percussion in a steady, cohesive 122 BPM F-Major / D-Minor playful cartoon groove.
- ZERO harsh, nasal, buzzy, or shrill synths (no sawtooth buzz, no harsh horns, no high hiss).
- Mastered strictly via audio_mix.py (-6.0 dB music, <= -6.0 dB SFX, peaks <= 0.70x voice peak).
"""
import numpy as np
from audio_mix import SR, load_voice, master_mix

DUR = 1707 / 30.0  # 56.900s exact (1707 frames @ 30 fps)
N = int(round(DUR * SR))
rng = np.random.default_rng(202612021)


def lp_fft(x: np.ndarray, cutoff: float) -> np.ndarray:
    if len(x) == 0:
        return x
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    X *= 1.0 / (1.0 + (f / max(cutoff, 20.0)) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def bp_fft(x: np.ndarray, f_lo: float, f_hi: float) -> np.ndarray:
    if len(x) == 0:
        return x
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    hp = 1.0 - 1.0 / (1.0 + (f / max(f_lo, 15.0)) ** 3)
    lp = 1.0 / (1.0 + (f / max(f_hi, 30.0)) ** 4)
    X *= hp * lp
    return np.fft.irfft(X, len(x)).astype(np.float32)


def place(buf: np.ndarray, sig: np.ndarray, t0: float, gain: float = 1.0):
    i = int(round(t0 * SR))
    if i < 0:
        sig = sig[-i:]
        i = 0
    j = min(len(buf), i + len(sig))
    if i < len(buf) and j > i:
        buf[i:j] += sig[: j - i] * gain


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


# =============================================================================
# 1. CLEAN, WARM, PLEASANT CARTOON ORCHESTRAL / ACOUSTIC VOICES
# =============================================================================
def marimba_note(midi_n: float, dur: float) -> np.ndarray:
    """Warm wooden marimba bar with soft mallet attack and clean resonant decay."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    atk = np.clip(t / 0.004, 0.0, 1.0)
    sig = (
        0.78 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 7.4)
        + 0.20 * np.sin(2.0 * np.pi * (2.0 * f) * t) * np.exp(-t * 14.5)
        + 0.11 * np.sin(2.0 * np.pi * (3.98 * f) * t) * np.exp(-t * 26.0)
    )
    mallet = lp_fft(rng.standard_normal(n).astype(np.float32), 900.0) * np.exp(-t * 95.0) * 0.07
    out = (sig + mallet) * atk * 0.48
    fade = min(n, 160)
    out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out.astype(np.float32)


def pizz_string(midi_n: float, dur: float) -> np.ndarray:
    """Bouncy, clean orchestral pizzicato string pluck."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    atk = np.clip(t / 0.005, 0.0, 1.0)
    sig = (
        0.72 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 8.6)
        + 0.22 * np.sin(2.0 * np.pi * 2.0 * f * t + 0.2) * np.exp(-t * 13.8)
        + 0.07 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t * 20.0)
    )
    out = lp_fft(sig * atk, 2650.0) * 0.46
    fade = min(n, 140)
    out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out.astype(np.float32)


def rhodes_chord(notes: tuple, dur: float) -> np.ndarray:
    """Soft, warm electric piano chord pad for smooth musical glue."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    atk = np.clip(t / 0.012, 0.0, 1.0)
    rel = np.clip((dur - t) / min(0.08, dur * 0.35), 0.0, 1.0)
    acc = np.zeros(n, dtype=np.float32)
    for m in notes:
        f = midi_hz(m)
        acc += (
            0.68 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 2.6)
            + 0.16 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-t * 5.2)
            + 0.05 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t * 9.0)
        )
    return (acc / max(len(notes), 1) * atk * rel * 0.34).astype(np.float32)


def celesta_bell(midi_n: float, dur: float) -> np.ndarray:
    """Gentle, pleasant celesta / glockenspiel bell chime (warm, never piercing)."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    atk = np.clip(t / 0.004, 0.0, 1.0)
    sig = (
        0.76 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 5.8)
        + 0.18 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-t * 11.0)
    )
    return (sig * atk * 0.34).astype(np.float32)


def warm_bass(midi_n: float, dur: float) -> np.ndarray:
    """Warm upright acoustic bass note."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    atk = np.clip(t / 0.008, 0.0, 1.0)
    sig = (
        0.80 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 5.2)
        + 0.22 * np.sin(2.0 * np.pi * 2.0 * f * t) * np.exp(-t * 8.5)
    )
    return (sig * atk * 0.54).astype(np.float32)


def soft_kick() -> np.ndarray:
    n = int(round(0.14 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 58.0 + 54.0 * np.exp(-t * 36.0)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 18.0) * 0.42).astype(np.float32)


def brush_shaker() -> np.ndarray:
    n = int(round(0.045 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = bp_fft(rng.standard_normal(n).astype(np.float32), 3200.0, 7500.0) * np.exp(-t * 80.0)
    return (s * 0.12).astype(np.float32)


def soft_woodblock(high: bool = False) -> np.ndarray:
    n = int(round(0.06 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 790.0 if high else 590.0
    sig = np.sin(2.0 * np.pi * f * t) * np.exp(-t * 65.0)
    return (sig * 0.20).astype(np.float32)


# =============================================================================
# 2. COHESIVE 122 BPM F-MAJOR / D-MINOR PLAYFUL RICE-COOKER COMEDY SCORE
# =============================================================================
music = np.zeros(N, dtype=np.float32)
BPM = 122.0
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT  # 1.9672s per bar -> 29 bars = 57.05s!

# 4 Story-Shaped Sections in One Seamless 122 BPM Groove:
# Bars 0-3   ( 0.00 -  7.87s): Tiptoe Mystery Hook — Mom's Scooter & Forgot Switch! (Dm7 - Am7 - Gm7 - A7)
# Bars 4-11  ( 7.87 - 23.61s): Sunny Rice Prep, Chill Phone & Confident Smile (Fmaj7 - Dm7 - Bbmaj7 - C9)
# Bars 12-21 (23.61 - 43.28s): Yellow Light Shock, Soul Float, Raw Icy Rice & Hairdryer Scramble (Dm7 - Gm7 - Bbmaj7 - A7)
# Bars 22-28 (43.28 - 56.90s): Mom's Glare, Bouncy Broom Chase & Warm Sunset Finale (Fmaj7 - Dm7 - Gm7 - C7)

CHORDS_SUSPENSE = [
    (62, 65, 69, 72),  # Dm7
    (57, 60, 64, 67),  # Am7
    (55, 58, 62, 65),  # Gm7
    (57, 61, 64, 67),  # A7
]
CHORDS_CHEER = [
    (65, 69, 72, 76),  # Fmaj7
    (62, 65, 69, 72),  # Dm7
    (58, 62, 65, 69),  # Bbmaj7
    (60, 64, 67, 74),  # C9
]
CHORDS_PANIC = [
    (62, 65, 69, 72),  # Dm7
    (55, 58, 62, 65),  # Gm7
    (58, 62, 65, 69),  # Bbmaj7
    (57, 61, 64, 67),  # A7
]
CHORDS_FINALE = [
    (65, 69, 72, 76),  # Fmaj7
    (62, 65, 69, 72),  # Dm7
    (55, 58, 62, 65),  # Gm7
    (60, 64, 67, 70),  # C7
]

MEL_SUSPENSE = [
    [(0.0, 74, 0.45), (0.5, 77, 0.45), (1.5, 76, 0.45), (2.0, 74, 0.65), (3.0, 69, 0.75)],
    [(0.0, 72, 0.45), (0.5, 76, 0.45), (1.5, 74, 0.45), (2.0, 72, 0.65), (3.0, 69, 0.75)],
    [(0.0, 70, 0.45), (0.5, 74, 0.45), (1.5, 77, 0.45), (2.0, 74, 0.65), (3.0, 70, 0.75)],
    [(0.0, 73, 0.50), (1.0, 76, 0.50), (2.0, 79, 0.65), (3.0, 76, 0.75)],
]
MEL_CHEER = [
    [(0.0, 77, 0.70), (1.0, 76, 0.70), (2.0, 72, 0.70), (3.0, 69, 0.85)],
    [(0.0, 74, 0.70), (1.0, 77, 0.70), (2.0, 76, 0.70), (3.0, 72, 0.85)],
    [(0.0, 79, 0.50), (0.5, 81, 0.50), (1.0, 82, 0.70), (2.0, 79, 0.70), (3.0, 77, 0.85)],
    [(0.0, 76, 0.70), (1.0, 79, 0.70), (2.0, 76, 0.70), (3.0, 74, 0.85)],
]
MEL_FINALE = [
    [(0.0, 77, 0.50), (0.5, 76, 0.50), (1.0, 72, 0.70), (2.0, 69, 0.50), (2.5, 72, 0.50), (3.0, 74, 0.85)],
    [(0.0, 74, 0.50), (0.5, 72, 0.50), (1.0, 69, 0.70), (2.0, 72, 0.50), (3.0, 76, 0.85)],
    [(0.0, 74, 0.50), (0.5, 77, 0.50), (1.0, 79, 0.70), (2.0, 77, 0.50), (2.5, 74, 0.50), (3.0, 72, 0.85)],
    [(0.0, 76, 0.50), (1.0, 74, 0.50), (1.5, 72, 0.50), (2.0, 70, 0.70), (3.0, 72, 0.85)],
]

for bar_idx in range(30):
    t_bar = bar_idx * BAR
    if t_bar >= DUR:
        break

    if bar_idx < 4:
        ch = CHORDS_SUSPENSE[bar_idx % 4]
        mel = MEL_SUSPENSE[bar_idx % 4]
        mode = "suspense"
    elif bar_idx < 12:
        ch = CHORDS_CHEER[(bar_idx - 4) % 4]
        mel = MEL_CHEER[(bar_idx - 4) % 4]
        mode = "cheer"
    elif bar_idx < 22:
        ch = CHORDS_PANIC[(bar_idx - 12) % 4]
        mel = MEL_SUSPENSE[(bar_idx - 12) % 4]
        mode = "panic"
    else:
        ch = CHORDS_FINALE[(bar_idx - 22) % 4]
        mel = MEL_FINALE[(bar_idx - 22) % 4]
        mode = "finale"

    root, third, fifth, sev = ch

    # Warm Rhodes pad on beats 1 and 3
    for c_off in (0.0, 2.0 * BEAT):
        if t_bar + c_off < DUR:
            place(music, rhodes_chord(ch, 1.85 * BEAT), t_bar + c_off, 0.55)

    # Bouncy walking upright bass on beats 1, 2, 3, 4
    bass_notes = [root - 24, fifth - 24, root - 24, third - 24]
    for b_i, bn in enumerate(bass_notes):
        tb = t_bar + b_i * BEAT
        if tb < DUR:
            place(music, warm_bass(bn, 0.82 * BEAT), tb, 0.72)

    # Off-beat orchestral pizzicato chord plucks (beats 1.5 & 3.5)
    for p_off in (0.5 * BEAT, 2.5 * BEAT):
        if t_bar + p_off < DUR:
            for cn in (root - 12, third - 12, fifth - 12):
                place(music, pizz_string(cn, 0.35 * BEAT), t_bar + p_off, 0.25)

    # Light brushed percussion groove
    perc_scale = 0.68 if mode in ("suspense", "cheer") else 0.92
    for step8 in range(8):
        ts = t_bar + step8 * 0.5 * BEAT
        if ts >= DUR:
            break
        place(music, brush_shaker(), ts, 0.68 * perc_scale)
        if step8 in (0, 4):
            place(music, soft_kick(), ts, 0.66 * perc_scale)
        if step8 in (2, 6):
            place(music, soft_woodblock(step8 == 6), ts, 0.54 * perc_scale)

    # Lead Melody (Warm Marimba + Pizzicato + Gentle Celesta Bells)
    for m_off, m_note, m_beats in mel:
        tm = t_bar + m_off * BEAT
        if tm >= DUR:
            continue
        mdur = min(m_beats * BEAT, DUR - tm)
        if mode == "cheer":
            place(music, celesta_bell(m_note, mdur * 1.12), tm, 0.60)
            place(music, marimba_note(m_note - 12, mdur), tm, 0.44)
        elif mode in ("suspense", "panic"):
            place(music, pizz_string(m_note, mdur * 0.88), tm, 0.68)
            place(music, marimba_note(m_note, mdur * 0.85), tm, 0.46)
        else:
            place(music, marimba_note(m_note, mdur), tm, 0.68)
            place(music, pizz_string(m_note, mdur * 0.85), tm, 0.44)


# =============================================================================
# 3. SUBTLE, CLEAN, MUSICAL CARTOON FOLEY & SFX (ZERO HARSH/BUZZY SYNTHS)
# =============================================================================
sfx = np.zeros(N, dtype=np.float32)


def sfx_soft_pop(f0: float = 400.0, f1: float = 760.0, dur: float = 0.11) -> np.ndarray:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = f0 + (f1 - f0) * (1.0 - np.exp(-t * 36.0))
    sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26.0)
    return (sig * 0.42).astype(np.float32)


def sfx_moto_arrival(dur: float = 1.25) -> np.ndarray:
    """Warm, soft low-passed cartoon scooter putt-putt + pleasant 2-note electric piano beep."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.8
    # Smooth low-frequency muffled putt-putt (strictly < 220 Hz, zero buzz)
    putt_rate = 14.0 + 4.0 * (1.0 - t / dur)
    ph = 2.0 * np.pi * np.cumsum(putt_rate) / SR
    putt = (0.5 + 0.5 * np.sin(ph)) * np.sin(2.0 * np.pi * 88.0 * t) * env * 0.34
    out = lp_fft(putt.astype(np.float32), 210.0)
    # Friendly soft musical scooter 'beep-beep' (warm Rhodes dyad, not harsh!)
    place(out, rhodes_chord((65, 69), 0.11), 0.18, 0.72)
    place(out, rhodes_chord((65, 69), 0.13), 0.34, 0.76)
    return out


def sfx_horror_chord() -> np.ndarray:
    """Warm dramatic cartoon suspense chord ('កុនរន្ធត់បំផុត!')."""
    out = np.zeros(int(round(0.62 * SR)), dtype=np.float32)
    place(out, soft_kick(), 0.0, 1.0)
    place(out, rhodes_chord((62, 65, 68, 73), 0.52), 0.02, 0.92)
    place(out, pizz_string(50, 0.40), 0.01, 0.85)
    return out


def sfx_switch_click(chime_up: bool = True) -> np.ndarray:
    """Clean mechanical switch/plug click + warm pitched cue."""
    out = np.zeros(int(round(0.28 * SR)), dtype=np.float32)
    n0 = int(round(0.045 * SR))
    t0 = np.arange(n0, dtype=np.float32) / SR
    snap = bp_fft(rng.standard_normal(n0).astype(np.float32), 580.0, 2400.0) * np.exp(-t0 * 68.0) * 0.30
    place(out, snap, 0.0)
    if chime_up:
        place(out, sfx_soft_pop(360.0, 680.0, 0.11), 0.02, 0.82)
        place(out, celesta_bell(77, 0.22), 0.05, 0.72)
    else:
        place(out, marimba_note(65, 0.15), 0.02, 0.84)
        place(out, marimba_note(60, 0.18), 0.13, 0.86)
    return out


def sfx_water_swirl() -> np.ndarray:
    """Cute clean cartoon water droplets for washing rice ('លាងអង្ករស្អាត')."""
    out = np.zeros(int(round(0.56 * SR)), dtype=np.float32)
    for off, f0, f1 in [(0.0, 380.0, 660.0), (0.14, 440.0, 740.0), (0.29, 360.0, 620.0)]:
        place(out, sfx_soft_pop(f0, f1, 0.10), off, 0.76)
    return out


def sfx_lid_open() -> np.ndarray:
    """Clean soft pot-lid lift pop."""
    out = np.zeros(int(round(0.26 * SR)), dtype=np.float32)
    place(out, sfx_soft_pop(300.0, 560.0, 0.12), 0.0, 0.82)
    place(out, celesta_bell(79, 0.20), 0.05, 0.65)
    return out


def sfx_yellow_shock() -> np.ndarray:
    """Comedic shock hit when the YELLOW WARM light is spotted!"""
    out = np.zeros(int(round(0.60 * SR)), dtype=np.float32)
    place(out, soft_kick(), 0.0, 1.05)
    place(out, marimba_note(74, 0.16), 0.01, 0.88)
    place(out, marimba_note(68, 0.28), 0.14, 0.90)
    place(out, rhodes_chord((62, 65, 68, 74), 0.45), 0.03, 0.88)
    return out


def sfx_soul_float() -> np.ndarray:
    """Gentle ascending celesta bell arpeggio as the cartoon ghost soul floats upward!"""
    out = np.zeros(int(round(0.75 * SR)), dtype=np.float32)
    for i, m in enumerate([74, 77, 81, 86]):
        place(out, celesta_bell(m, 0.34), i * 0.11, 0.78)
    return out


def sfx_icy_chime() -> np.ndarray:
    """Crisp crystalline celesta dyad for raw rice soaking in cold water ('ត្រជាក់ស្រេប!')."""
    out = np.zeros(int(round(0.50 * SR)), dtype=np.float32)
    place(out, celesta_bell(84, 0.32), 0.0, 0.74)
    place(out, celesta_bell(81, 0.36), 0.12, 0.72)
    return out


def sfx_warm_hairdryer(dur: float = 0.85) -> np.ndarray:
    """Soft, band-limited warm cartoon air whoosh (zero high-frequency hiss!)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.75
    air = bp_fft(rng.standard_normal(n).astype(np.float32), 260.0, 1350.0) * env * 0.26
    return air.astype(np.float32)


def sfx_broom_chase() -> np.ndarray:
    """Playful rapid cartoon woodblock & pizzicato sprint + soft broom whooshes ('ដេញវាយពេញផ្ទះ!')."""
    out = np.zeros(int(round(1.55 * SR)), dtype=np.float32)
    notes = [65, 69, 72, 74, 77, 74, 72, 69, 65, 69]
    for i, m in enumerate(notes):
        off = i * 0.13
        place(out, soft_woodblock(i % 2 == 0), off, 0.86)
        place(out, pizz_string(m, 0.14), off, 0.56)
    place(out, sfx_warm_hairdryer(0.28), 0.20, 0.85)
    place(out, sfx_warm_hairdryer(0.28), 0.72, 0.85)
    return out


def sfx_wah_wah() -> np.ndarray:
    """Warm descending cartoon brass cadence for comedic payoff."""
    out = np.zeros(int(round(0.66 * SR)), dtype=np.float32)
    for off, m0, m1, dur in [(0.0, 62, 61, 0.24), (0.26, 60, 55, 0.38)]:
        n = int(round(dur * SR))
        t = np.arange(n, dtype=np.float32) / SR
        f = midi_hz(m0) + (midi_hz(m1) - midi_hz(m0)) * (t / dur)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        atk = np.clip(t / 0.02, 0.0, 1.0)
        rel = np.clip((dur - t) / 0.06, 0.0, 1.0)
        brass = (0.68 * np.sin(ph) + 0.24 * np.sin(2.0 * ph)) * atk * rel * 0.40
        place(out, lp_fft(brass.astype(np.float32), 1320.0), off)
    return out


# --- Place Subtle Frame-Exact Cartoon SFX ---
place(sfx, sfx_moto_arrival(1.20), 0.08, 0.88)             # "សំឡេងម៉ូតូម៉ែអ្នកមកដល់មុខផ្ទះ"
place(sfx, sfx_horror_chord(), 2.35, 0.90)                 # "កុនរន្ធត់បំផុតក្នុងជីវិត..."
place(sfx, sfx_switch_click(chime_up=False), 4.76, 0.88)   # "ភ្លេចចុចកុងតាក់ឆ្នាំងដាំបាយ!"
place(sfx, marimba_note(69, 0.18), 8.46, 0.82)             # "«ដាំបាយទុកផងណា..."
place(sfx, celesta_bell(77, 0.28), 11.26, 0.82)            # "អ្នកធ្វើតាមយ៉ាងល្អ!"
place(sfx, sfx_water_swirl(), 12.35, 0.84)                 # "លាងអង្ករស្អាត"
place(sfx, sfx_soft_pop(460.0, 720.0, 0.10), 13.92, 0.80)  # "មួយថ្នាំងដៃ"
place(sfx, sfx_switch_click(chime_up=True), 14.75, 0.90)   # "ដោតឌុយភ្លើង"
place(sfx, soft_woodblock(True), 15.98, 0.76)              # "ដេកលេងទូរស័ព្ទ"
place(sfx, soft_woodblock(False), 17.22, 0.80)             # "ពីរម៉ោង" tick
place(sfx, soft_woodblock(True), 17.50, 0.80)              # "ក្រោយមក" tock
place(sfx, sfx_moto_arrival(1.30), 18.88, 0.90)            # "ឮសំឡេងម៉ូតូម៉ែបត់ចូលរបងភ្លាម"
place(sfx, sfx_lid_open(), 21.92, 0.84)                    # "បើកគម្របឆ្នាំងទាំងញញឹមស្រស់..."
place(sfx, sfx_yellow_shock(), 24.56, 0.94)                # "ភ្លើងឆ្នាំងលោតពណ៌លឿងភ្លាម!"
place(sfx, sfx_soul_float(), 26.06, 0.88)                  # "ព្រលឹងអ្នកហោះបាត់អស់ពីខ្លួន!"
place(sfx, sfx_icy_chime(), 30.38, 0.86)                   # "ត្រាំទឹកត្រជាក់ស្រេប!"
place(sfx, sfx_switch_click(chime_up=True), 32.45, 0.92)   # "ប្រញាប់ចុចកុងតាក់ភ្លាម!"
place(sfx, sfx_warm_hairdryer(0.92), 34.40, 0.88)          # "ម៉ាស៊ីនផ្លុំសក់មកផ្លុំឲ្យឆ្អិន"
place(sfx, sfx_wah_wah(), 36.45, 0.86)                     # "តែវាយឺតពេលបាត់ហើយ!"
place(sfx, sfx_lid_open(), 38.92, 0.85)                    # "ម៉ែដើរចូលមកបើកគម្របឆ្នាំង"
place(sfx, marimba_note(65, 0.16), 42.58, 0.84)            # "«អេ!"
place(sfx, marimba_note(72, 0.18), 43.95, 0.84)            # "...ខូចមែនម៉ែ?»"
place(sfx, sfx_horror_chord(), 45.58, 0.90)                # "សម្លក់អ្នកភ្លាម!"
place(sfx, sfx_broom_chase(), 46.75, 0.92)                 # "រួចទាញអំបោសដេញវាយពេញផ្ទះ!"
place(sfx, celesta_bell(79, 0.30), 50.18, 0.78)            # "ប្រចាំផ្ទះខ្មែរ"
place(sfx, sfx_soft_pop(440.0, 820.0, 0.12), 55.52, 0.85)  # "ចុចឡៃ"
place(sfx, celesta_bell(84, 0.36), 55.98, 0.85)            # "និងខមិនប្រាប់ផង!"


if __name__ == "__main__":
    voice = load_voice("voice.mp3", N, SR)
    master_mix(
        voice=voice,
        music=music,
        sfx=sfx,
        out_wav="mix_raw.wav",
        sr=SR,
        music_rel_db=-6.0,
        sfx_max_rel_db=-6.0,
        sfx_max_peak_ratio=0.70,
    )
