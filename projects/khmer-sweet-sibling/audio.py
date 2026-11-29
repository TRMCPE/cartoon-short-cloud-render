#!/usr/bin/env python3
"""
Clean, Warm, Musical Cartoon Score & Subtle Scene-Synced Foley for 'khmer-sweet-sibling'
(«ច្បាប់ប្អូនខ្មែរ — និយាយផ្អែមពេលណា ដឹងតែបាត់លុយពេលហ្នឹង!», 50.667s, 1520 frames @ 30 fps).

Strict Studio Audio Rules:
- 100% Clean, Smooth, Musical Instruments ONLY: warm wooden marimba, bouncy orchestral pizzicato
  strings, soft Rhodes electric piano chords, gentle celesta bells, warm upright bass, and light
  brushed percussion in a steady, cohesive 114 BPM F-Major / D-Minor playful groove.
- ZERO harsh, nasal, buzzy, or shrill synths (no sawtooth fiddles, no fret buzz, no shrill whistles).
- Mastered strictly via audio_mix.py (-6.0 dB music, <= -6.0 dB SFX, peaks <= 0.70x voice peak).
"""
import numpy as np
from audio_mix import SR, load_voice, master_mix

DUR = 1520 / 30.0  # 50.6667s exact (1520 frames @ 30 fps)
N = int(round(DUR * SR))
rng = np.random.default_rng(202611292)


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
        0.78 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 7.2)
        + 0.20 * np.sin(2.0 * np.pi * (2.0 * f) * t) * np.exp(-t * 14.0)
        + 0.12 * np.sin(2.0 * np.pi * (3.98 * f) * t) * np.exp(-t * 26.0)
    )
    mallet = lp_fft(rng.standard_normal(n).astype(np.float32), 950.0) * np.exp(-t * 95.0) * 0.08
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
        0.70 * np.sin(2.0 * np.pi * f * t) * np.exp(-t * 8.5)
        + 0.24 * np.sin(2.0 * np.pi * 2.0 * f * t + 0.2) * np.exp(-t * 13.5)
        + 0.08 * np.sin(2.0 * np.pi * 3.0 * f * t) * np.exp(-t * 20.0)
    )
    out = lp_fft(sig * atk, 2800.0) * 0.46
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
    f = 62.0 + 58.0 * np.exp(-t * 36.0)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 18.0) * 0.42).astype(np.float32)


def brush_shaker() -> np.ndarray:
    n = int(round(0.045 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = bp_fft(rng.standard_normal(n).astype(np.float32), 3200.0, 7800.0) * np.exp(-t * 80.0)
    return (s * 0.12).astype(np.float32)


def soft_woodblock(high: bool = False) -> np.ndarray:
    n = int(round(0.06 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 780.0 if high else 590.0
    sig = np.sin(2.0 * np.pi * f * t) * np.exp(-t * 65.0)
    return (sig * 0.20).astype(np.float32)


# =============================================================================
# 2. COHESIVE 114 BPM F-MAJOR / D-MINOR PLAYFUL SIBLING COMEDY SCORE
# =============================================================================
music = np.zeros(N, dtype=np.float32)
BPM = 114.0
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT  # 2.10526s per bar -> 24 bars = 50.53s!

# 4 Story-Shaped Progressions in One Seamless 114 BPM Groove:
# Bars 0-5   (0.00 - 12.63s): Playful Bicker & Chore Banter (Fmaj7 - Dm7 - Gm7 - C7)
# Bars 6-10  (12.63 - 23.16s): Suspiciously Sweet Smile & Sparkling Eyes (Fmaj7 - Bbmaj7 - Gm7 - C9)
# Bars 11-17 (23.16 - 37.89s): Sneaky Brain Alert, 1-2-3 Massage & Whisper (Dm7 - Am7 - Gm7 - A7)
# Bars 18-24 (37.89 - 50.67s): Sour Pout -> Warm Reluctant Payoff & Sunny Finale (Fmaj7 - Dm7 - Gm7 - C7 - F6)

CHORDS_SUNNY = [
    (65, 69, 72, 76),  # Fmaj7
    (62, 65, 69, 72),  # Dm7
    (67, 70, 74, 77),  # Gm7
    (60, 64, 67, 70),  # C7
]
CHORDS_SWEET = [
    (65, 69, 72, 76),  # Fmaj7
    (70, 74, 77, 81),  # Bbmaj7
    (67, 70, 74, 77),  # Gm7
    (60, 64, 67, 74),  # C9
]
CHORDS_SNEAKY = [
    (62, 65, 69, 72),  # Dm7
    (57, 60, 64, 67),  # Am7
    (67, 70, 74, 77),  # Gm7
    (57, 61, 64, 67),  # A7
]

MEL_SUNNY = [
    [(0.0, 77, 0.5), (0.5, 76, 0.5), (1.0, 72, 0.75), (2.0, 69, 0.5), (2.5, 72, 0.5), (3.0, 74, 0.9)],
    [(0.0, 74, 0.5), (0.5, 72, 0.5), (1.0, 69, 0.75), (2.0, 72, 0.5), (3.0, 76, 0.9)],
    [(0.0, 74, 0.5), (0.5, 77, 0.5), (1.0, 79, 0.75), (2.0, 77, 0.5), (2.5, 74, 0.5), (3.0, 72, 0.9)],
    [(0.0, 76, 0.5), (1.0, 74, 0.5), (1.5, 72, 0.5), (2.0, 70, 0.75), (3.0, 72, 0.9)],
]
MEL_SWEET = [
    [(0.0, 81, 0.75), (1.0, 77, 0.75), (2.0, 76, 0.75), (3.0, 72, 0.9)],
    [(0.0, 82, 0.75), (1.0, 81, 0.75), (2.0, 77, 0.75), (3.0, 74, 0.9)],
    [(0.0, 79, 0.5), (0.5, 81, 0.5), (1.0, 82, 0.75), (2.0, 79, 0.75), (3.0, 77, 0.9)],
    [(0.0, 76, 0.75), (1.0, 79, 0.75), (2.0, 76, 0.75), (3.0, 74, 0.9)],
]
MEL_SNEAKY = [
    [(0.0, 74, 0.4), (0.5, 77, 0.4), (1.5, 76, 0.4), (2.0, 74, 0.6), (3.0, 69, 0.7)],
    [(0.0, 72, 0.4), (0.5, 76, 0.4), (1.5, 74, 0.4), (2.0, 72, 0.6), (3.0, 69, 0.7)],
    [(0.0, 70, 0.4), (0.5, 74, 0.4), (1.5, 77, 0.4), (2.0, 74, 0.6), (3.0, 70, 0.7)],
    [(0.0, 73, 0.5), (1.0, 76, 0.5), (2.0, 79, 0.6), (3.0, 76, 0.7)],
]

for bar_idx in range(25):
    t_bar = bar_idx * BAR
    if t_bar >= DUR:
        break

    if bar_idx < 6:
        ch = CHORDS_SUNNY[bar_idx % 4]
        mel = MEL_SUNNY[bar_idx % 4]
        mode = "sunny"
    elif bar_idx < 11:
        ch = CHORDS_SWEET[(bar_idx - 6) % 4]
        mel = MEL_SWEET[(bar_idx - 6) % 4]
        mode = "sweet"
    elif bar_idx < 18:
        ch = CHORDS_SNEAKY[(bar_idx - 11) % 4]
        mel = MEL_SNEAKY[(bar_idx - 11) % 4]
        mode = "sneaky"
    else:
        ch = CHORDS_SUNNY[(bar_idx - 18) % 4]
        mel = MEL_SUNNY[(bar_idx - 18) % 4]
        mode = "finale"

    root, third, fifth, sev = ch

    # Warm Rhodes pad on beats 1 and 3
    for c_off in (0.0, 2.0 * BEAT):
        if t_bar + c_off < DUR:
            place(music, rhodes_chord(ch, 1.85 * BEAT), t_bar + c_off, 0.58)

    # Bouncy walking upright bass on beats 1, 2, 3, 4
    bass_notes = [root - 24, fifth - 24, root - 24, third - 24]
    for b_i, bn in enumerate(bass_notes):
        tb = t_bar + b_i * BEAT
        if tb < DUR:
            place(music, warm_bass(bn, 0.82 * BEAT), tb, 0.72)

    # Off-beat orchestral pizzicato chord ticks (beats 1.5 & 3.5)
    for p_off in (0.5 * BEAT, 2.5 * BEAT):
        if t_bar + p_off < DUR:
            for cn in (root - 12, third - 12, fifth - 12):
                place(music, pizz_string(cn, 0.35 * BEAT), t_bar + p_off, 0.26)

    # Light brushed percussion groove
    perc_scale = 0.65 if mode in ("sweet", "sneaky") else 0.90
    for step8 in range(8):
        ts = t_bar + step8 * 0.5 * BEAT
        if ts >= DUR:
            break
        place(music, brush_shaker(), ts, 0.70 * perc_scale)
        if step8 in (0, 4):
            place(music, soft_kick(), ts, 0.65 * perc_scale)
        if step8 in (2, 6):
            place(music, soft_woodblock(step8 == 6), ts, 0.55 * perc_scale)

    # Lead Melody (Warm Marimba + Pizzicato or Gentle Celesta Bells)
    for m_off, m_note, m_beats in mel:
        tm = t_bar + m_off * BEAT
        if tm >= DUR:
            continue
        mdur = min(m_beats * BEAT, DUR - tm)
        if mode == "sweet":
            place(music, celesta_bell(m_note, mdur * 1.15), tm, 0.64)
            place(music, marimba_note(m_note - 12, mdur), tm, 0.42)
        elif mode == "sneaky":
            place(music, pizz_string(m_note, mdur * 0.9), tm, 0.68)
            place(music, marimba_note(m_note, mdur * 0.85), tm, 0.45)
        else:
            place(music, marimba_note(m_note, mdur), tm, 0.66)
            place(music, pizz_string(m_note, mdur * 0.85), tm, 0.42)


# =============================================================================
# 3. SUBTLE, MUSICAL, CLEAN CARTOON FOLEY & SFX (ZERO HARSH/SHRILL SYNTHS)
# =============================================================================
sfx = np.zeros(N, dtype=np.float32)


def sfx_soft_pop(f0: float = 420.0, f1: float = 780.0, dur: float = 0.11) -> np.ndarray:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = f0 + (f1 - f0) * (1.0 - np.exp(-t * 36.0))
    sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26.0)
    return (sig * 0.42).astype(np.float32)


def sfx_water_glass() -> np.ndarray:
    """Clean crystal glass ding + gentle water bloop ('ហុចទឹក')."""
    out = np.zeros(int(round(0.42 * SR)), dtype=np.float32)
    place(out, sfx_soft_pop(340.0, 620.0, 0.12), 0.0, 0.75)
    place(out, celesta_bell(84, 0.34), 0.08, 0.85)
    return out


def sfx_wallet_clutch() -> np.ndarray:
    """Crisp leather pat + warm low timpani thump ('ប្រញាប់ទប់កាបូបលុយភ្លាម!')."""
    n = int(round(0.32 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    pat = bp_fft(rng.standard_normal(n).astype(np.float32), 350.0, 1800.0) * np.exp(-t * 42.0) * 0.34
    f = 98.0 + 48.0 * np.exp(-t * 28.0)
    thump = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11.0) * 0.48
    return (pat + thump).astype(np.float32)


def sfx_deaf_nope() -> np.ndarray:
    """Playful two-note muted marimba 'uh-uh' ('ធ្វើពុតជាថ្លង់')."""
    out = np.zeros(int(round(0.36 * SR)), dtype=np.float32)
    place(out, marimba_note(64, 0.14), 0.0, 0.85)
    place(out, marimba_note(60, 0.18), 0.13, 0.85)
    return out


def sfx_cookie_munch() -> np.ndarray:
    """Two crisp biscuit nibbles ('លួចញ៉ាំនំអ្នក')."""
    out = np.zeros(int(round(0.34 * SR)), dtype=np.float32)
    for off in (0.0, 0.14):
        n = int(round(0.08 * SR))
        t = np.arange(n, dtype=np.float32) / SR
        crisp = bp_fft(rng.standard_normal(n).astype(np.float32), 900.0, 3600.0) * np.exp(-t * 52.0) * 0.36
        place(out, crisp, off)
    return out


def sfx_star_twinkle() -> np.ndarray:
    """Gentle 4-note celesta star shimmer ('ភ្នែកភ្លឺផ្លេកៗ')."""
    out = np.zeros(int(round(0.58 * SR)), dtype=np.float32)
    for i, m in enumerate([77, 81, 84, 89]):
        place(out, celesta_bell(m, 0.32), i * 0.065, 0.78)
    return out


def sfx_musical_brain_alert() -> np.ndarray:
    """Warm, musical cartoon two-tone horn/marimba alert (A4-D5-A4-D5, zero harshness!)."""
    out = np.zeros(int(round(1.15 * SR)), dtype=np.float32)
    notes = [(0.0, 74), (0.24, 69), (0.48, 74), (0.72, 69)]
    for off, m in notes:
        n = int(round(0.22 * SR))
        t = np.arange(n, dtype=np.float32) / SR
        f = midi_hz(m)
        atk = np.clip(t / 0.015, 0.0, 1.0)
        rel = np.clip((0.22 - t) / 0.04, 0.0, 1.0)
        horn = (0.72 * np.sin(2.0 * np.pi * f * t) + 0.24 * np.sin(2.0 * np.pi * 2.0 * f * t)) * atk * rel * 0.38
        place(out, lp_fft(horn.astype(np.float32), 1600.0), off)
    return out


def sfx_sour_trombone() -> np.ndarray:
    """Playful warm descending cartoon 'wah-wah' slide ('ធ្វើមុខជូរហួញ')."""
    out = np.zeros(int(round(0.66 * SR)), dtype=np.float32)
    for idx, (off, m0, m1, dur) in enumerate([(0.0, 62, 61, 0.24), (0.26, 60, 56, 0.38)]):
        n = int(round(dur * SR))
        t = np.arange(n, dtype=np.float32) / SR
        f = midi_hz(m0) + (midi_hz(m1) - midi_hz(m0)) * (t / dur)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        atk = np.clip(t / 0.02, 0.0, 1.0)
        rel = np.clip((dur - t) / 0.06, 0.0, 1.0)
        brass = (0.68 * np.sin(ph) + 0.26 * np.sin(2.0 * ph)) * atk * rel * 0.42
        place(out, lp_fft(brass.astype(np.float32), 1400.0), off)
    return out


def sfx_cash_handover() -> np.ndarray:
    """Crisp banknote flick + warm cheerful chime ('ដកលុយឲ្យវាដដែល!')."""
    out = np.zeros(int(round(0.52 * SR)), dtype=np.float32)
    n0 = int(round(0.09 * SR))
    t0 = np.arange(n0, dtype=np.float32) / SR
    paper = bp_fft(rng.standard_normal(n0).astype(np.float32), 1800.0, 5800.0) * np.exp(-t0 * 48.0) * 0.32
    place(out, paper, 0.0)
    place(out, celesta_bell(77, 0.32), 0.08, 0.80)
    place(out, celesta_bell(81, 0.36), 0.16, 0.85)
    return out


def sfx_winged_money_flutter() -> np.ndarray:
    """Light ascending marimba flutter as cash flies out of wallet ('បាត់លុយពេលហ្នឹង!')."""
    out = np.zeros(int(round(0.62 * SR)), dtype=np.float32)
    for i, m in enumerate([69, 72, 74, 77, 81, 84]):
        place(out, marimba_note(m, 0.22), i * 0.065, 0.72)
    return out


# --- Place Subtle Frame-Exact Cartoon SFX ---
place(sfx, sfx_soft_pop(380, 720, 0.10), 1.12, 0.80)      # "ឈ្លោះគ្នា"
place(sfx, sfx_water_glass(), 2.79, 0.85)                 # "ហុចទឹក"
place(sfx, sfx_soft_pop(300, 520, 0.11), 3.72, 0.72)      # "ច្របាច់ស្មា"
place(sfx, sfx_wallet_clutch(), 4.54, 0.85)               # "កុំអាលអរ!"
place(sfx, sfx_wallet_clutch(), 5.42, 0.92)               # "ប្រញាប់ទប់កាបូបលុយភ្លាម!"
place(sfx, sfx_deaf_nope(), 9.28, 0.85)                   # "វាធ្វើពុតជាថ្លង់"
place(sfx, pizz_string(55, 0.32), 11.37, 0.88)            # "វានៅសម្លក់"
place(sfx, sfx_cookie_munch(), 12.10, 0.85)               # "ហើយលួចញ៉ាំនំអ្នក"
place(sfx, celesta_bell(79, 0.42), 14.82, 0.82)           # "រឿងចម្លែក!"
place(sfx, sfx_star_twinkle(), 17.05, 0.88)               # "ភ្នែកភ្លឺផ្លេកៗ"
place(sfx, rhodes_chord((65, 69, 72, 77), 0.55), 19.26, 0.85)  # "«បងប្រុសដ៏សង្ហា!»"
place(sfx, sfx_musical_brain_alert(), 23.40, 0.88)        # "សំឡេងស៊ីរ៉ែនប្រកាសអាសន្ន!"
place(sfx, celesta_bell(76, 0.35), 28.92, 0.80)           # "ឥតគិតថ្លៃទេ!"
place(sfx, marimba_note(69, 0.20), 29.74, 0.85)           # Squeeze 1 (f0892)
place(sfx, marimba_note(72, 0.20), 30.27, 0.88)           # Squeeze 2 (f0908)
place(sfx, marimba_note(77, 0.24), 30.80, 0.92)           # Squeeze 3 (f0924, "បានបីដង")
place(sfx, pizz_string(62, 0.25), 31.30, 0.82)            # "វាក៏ឱនខ្សឹប"
place(sfx, sfx_star_twinkle(), 34.42, 0.82)               # "សុំប្រាំពាន់រៀល"
place(sfx, sfx_soft_pop(520, 880, 0.11), 36.18, 0.80)     # "លុយទូរស័ព្ទ"
place(sfx, pizz_string(57, 0.22), 37.68, 0.88)            # "វាឈប់ច្របាច់ភ្លាម"
place(sfx, sfx_sour_trombone(), 38.53, 0.88)              # "ធ្វើមុខជូរហួញ"
place(sfx, sfx_cash_handover(), 42.37, 0.90)              # "ដកលុយឲ្យវាដដែល!"
place(sfx, sfx_winged_money_flutter(), 45.95, 0.88)       # "ដឹងតែបាត់លុយពេលហ្នឹង!"
place(sfx, sfx_soft_pop(440, 820, 0.12), 49.18, 0.85)     # "ចុចឡៃ"
place(sfx, celesta_bell(81, 0.36), 49.78, 0.85)           # "និងខមិនប្រាប់ផង!"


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
