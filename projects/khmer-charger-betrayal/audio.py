#!/usr/bin/env python3
"""
Clean, Warm, Musical Cartoon Score & Subtle Scene-Synced Foley for 'khmer-charger-betrayal'
(«ច្បាប់ផ្ទះខ្មែរ — សាកមុនមិនប្រាកដថាពេញមុនទេ!», 48.767s, 1463 frames @ 30 fps).

Strict Studio Audio Rules:
- 100% Clean, Smooth, Musical Instruments ONLY: warm wooden marimba, bouncy orchestral pizzicato
  strings, soft Rhodes electric piano chords, gentle celesta bells, warm upright bass, and light
  brushed percussion in a steady, cohesive 118 BPM G-Major / E-Minor playful groove.
- ZERO harsh, nasal, buzzy, or shrill synths (no sawtooth fiddles, no fret buzz, no shrill whistles).
- Mastered strictly via audio_mix.py (-6.0 dB music, <= -6.0 dB SFX, peaks <= 0.70x voice peak).
"""
import numpy as np
from audio_mix import SR, load_voice, master_mix

DUR = 1463 / 30.0  # 48.7667s exact (1463 frames @ 30 fps)
N = int(round(DUR * SR))
rng = np.random.default_rng(202611309)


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
    mallet = lp_fft(rng.standard_normal(n).astype(np.float32), 920.0) * np.exp(-t * 95.0) * 0.07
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
    out = lp_fft(sig * atk, 2700.0) * 0.46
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
    f = 60.0 + 56.0 * np.exp(-t * 36.0)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 18.0) * 0.42).astype(np.float32)


def brush_shaker() -> np.ndarray:
    n = int(round(0.045 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = bp_fft(rng.standard_normal(n).astype(np.float32), 3200.0, 7600.0) * np.exp(-t * 80.0)
    return (s * 0.12).astype(np.float32)


def soft_woodblock(high: bool = False) -> np.ndarray:
    n = int(round(0.06 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 810.0 if high else 610.0
    sig = np.sin(2.0 * np.pi * f * t) * np.exp(-t * 65.0)
    return (sig * 0.20).astype(np.float32)


# =============================================================================
# 2. COHESIVE 118 BPM G-MAJOR / E-MINOR PLAYFUL CHARGER-HEIST SCORE
# =============================================================================
music = np.zeros(N, dtype=np.float32)
BPM = 118.0
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT  # 2.0339s per bar -> 24 bars = 48.81s!

# 4 Story-Shaped Sections in One Seamless 118 BPM Groove:
# Bars 0-3   (0.00 -  8.14s): Sneaky Sibling Betrayal Hook (Em7 - Bm7 - Am7 - B7)
# Bars 4-8   (8.14 - 18.31s): Hopeful Plug-In, Shower & 100% Dream (Gmaj7 - Em7 - Cmaj7 - D9)
# Bars 9-17  (18.31 - 36.61s): 4% Freeze Shock, 98% Hot Phone & Ear Steam (Em7 - Am7 - Cmaj7 - B7)
# Bars 18-24 (36.61 - 48.77s): Bouncy Yard Chase & Sunny Khmer House Finale (Gmaj7 - Em7 - Am7 - D7)

CHORDS_SNEAKY = [
    (64, 67, 71, 74),  # Em7
    (59, 62, 66, 69),  # Bm7
    (57, 60, 64, 67),  # Am7
    (59, 63, 66, 69),  # B7
]
CHORDS_DREAMY = [
    (67, 71, 74, 78),  # Gmaj7
    (64, 67, 71, 74),  # Em7
    (60, 64, 67, 71),  # Cmaj7
    (62, 66, 69, 76),  # D9
]
CHORDS_SUNNY = [
    (67, 71, 74, 78),  # Gmaj7
    (64, 67, 71, 74),  # Em7
    (57, 60, 64, 67),  # Am7
    (62, 66, 69, 72),  # D7
]

MEL_SNEAKY = [
    [(0.0, 76, 0.45), (0.5, 79, 0.45), (1.5, 78, 0.45), (2.0, 76, 0.65), (3.0, 71, 0.75)],
    [(0.0, 74, 0.45), (0.5, 78, 0.45), (1.5, 76, 0.45), (2.0, 74, 0.65), (3.0, 71, 0.75)],
    [(0.0, 72, 0.45), (0.5, 76, 0.45), (1.5, 79, 0.45), (2.0, 76, 0.65), (3.0, 72, 0.75)],
    [(0.0, 75, 0.50), (1.0, 78, 0.50), (2.0, 81, 0.65), (3.0, 78, 0.75)],
]
MEL_DREAMY = [
    [(0.0, 79, 0.75), (1.0, 78, 0.75), (2.0, 74, 0.75), (3.0, 71, 0.90)],
    [(0.0, 76, 0.75), (1.0, 79, 0.75), (2.0, 78, 0.75), (3.0, 74, 0.90)],
    [(0.0, 81, 0.50), (0.5, 83, 0.50), (1.0, 84, 0.75), (2.0, 81, 0.75), (3.0, 79, 0.90)],
    [(0.0, 78, 0.75), (1.0, 81, 0.75), (2.0, 78, 0.75), (3.0, 76, 0.90)],
]
MEL_SUNNY = [
    [(0.0, 79, 0.50), (0.5, 78, 0.50), (1.0, 74, 0.75), (2.0, 71, 0.50), (2.5, 74, 0.50), (3.0, 76, 0.85)],
    [(0.0, 76, 0.50), (0.5, 74, 0.50), (1.0, 71, 0.75), (2.0, 74, 0.50), (3.0, 78, 0.85)],
    [(0.0, 76, 0.50), (0.5, 79, 0.50), (1.0, 81, 0.75), (2.0, 79, 0.50), (2.5, 76, 0.50), (3.0, 74, 0.85)],
    [(0.0, 78, 0.50), (1.0, 76, 0.50), (1.5, 74, 0.50), (2.0, 72, 0.75), (3.0, 74, 0.85)],
]

for bar_idx in range(25):
    t_bar = bar_idx * BAR
    if t_bar >= DUR:
        break

    if bar_idx < 4:
        ch = CHORDS_SNEAKY[bar_idx % 4]
        mel = MEL_SNEAKY[bar_idx % 4]
        mode = "sneaky"
    elif bar_idx < 9:
        ch = CHORDS_DREAMY[(bar_idx - 4) % 4]
        mel = MEL_DREAMY[(bar_idx - 4) % 4]
        mode = "dreamy"
    elif bar_idx < 18:
        ch = CHORDS_SNEAKY[(bar_idx - 9) % 4]
        mel = MEL_SNEAKY[(bar_idx - 9) % 4]
        mode = "sneaky"
    else:
        ch = CHORDS_SUNNY[(bar_idx - 18) % 4]
        mel = MEL_SUNNY[(bar_idx - 18) % 4]
        mode = "chase"

    root, third, fifth, sev = ch

    # Warm Rhodes pad on beats 1 and 3
    for c_off in (0.0, 2.0 * BEAT):
        if t_bar + c_off < DUR:
            place(music, rhodes_chord(ch, 1.85 * BEAT), t_bar + c_off, 0.56)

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
                place(music, pizz_string(cn, 0.35 * BEAT), t_bar + p_off, 0.26)

    # Light brushed percussion groove (livelier during chase & finale!)
    perc_scale = 0.68 if mode in ("dreamy", "sneaky") else 0.94
    for step8 in range(8):
        ts = t_bar + step8 * 0.5 * BEAT
        if ts >= DUR:
            break
        place(music, brush_shaker(), ts, 0.70 * perc_scale)
        if step8 in (0, 4):
            place(music, soft_kick(), ts, 0.66 * perc_scale)
        if step8 in (2, 6):
            place(music, soft_woodblock(step8 == 6), ts, 0.56 * perc_scale)

    # Lead Melody (Warm Marimba + Pizzicato or Gentle Celesta Bells)
    for m_off, m_note, m_beats in mel:
        tm = t_bar + m_off * BEAT
        if tm >= DUR:
            continue
        mdur = min(m_beats * BEAT, DUR - tm)
        if mode == "dreamy":
            place(music, celesta_bell(m_note, mdur * 1.15), tm, 0.64)
            place(music, marimba_note(m_note - 12, mdur), tm, 0.42)
        elif mode == "sneaky":
            place(music, pizz_string(m_note, mdur * 0.90), tm, 0.68)
            place(music, marimba_note(m_note, mdur * 0.85), tm, 0.46)
        else:
            place(music, marimba_note(m_note, mdur), tm, 0.68)
            place(music, pizz_string(m_note, mdur * 0.85), tm, 0.44)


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


def sfx_plug_click(unplug: bool = False) -> np.ndarray:
    """Clean mechanical socket click + warm pitched pop."""
    out = np.zeros(int(round(0.24 * SR)), dtype=np.float32)
    n0 = int(round(0.05 * SR))
    t0 = np.arange(n0, dtype=np.float32) / SR
    snap = bp_fft(rng.standard_normal(n0).astype(np.float32), 600.0, 2600.0) * np.exp(-t0 * 65.0) * 0.32
    place(out, snap, 0.0)
    if unplug:
        place(out, sfx_soft_pop(640.0, 310.0, 0.13), 0.02, 0.85)
    else:
        place(out, sfx_soft_pop(340.0, 680.0, 0.12), 0.02, 0.80)
        place(out, celesta_bell(79, 0.20), 0.05, 0.72)
    return out


def sfx_low_battery() -> np.ndarray:
    """Warm two-note descending marimba low-battery cue."""
    out = np.zeros(int(round(0.38 * SR)), dtype=np.float32)
    place(out, marimba_note(67, 0.15), 0.0, 0.85)
    place(out, marimba_note(62, 0.20), 0.14, 0.88)
    return out


def sfx_high_battery() -> np.ndarray:
    """Cheerful ascending celesta charge ding."""
    out = np.zeros(int(round(0.52 * SR)), dtype=np.float32)
    for i, m in enumerate([74, 79, 83, 86]):
        place(out, celesta_bell(m, 0.30), i * 0.065, 0.78)
    return out


def sfx_freeze_chord() -> np.ndarray:
    """Dramatic cartoon stone-freeze impact ('គាំងស្ញេញ!')."""
    out = np.zeros(int(round(0.55 * SR)), dtype=np.float32)
    n = int(round(0.30 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 95.0 + 50.0 * np.exp(-t * 28.0)
    thump = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11.0) * 0.46
    place(out, thump.astype(np.float32), 0.0)
    place(out, rhodes_chord((64, 67, 70, 75), 0.45), 0.02, 0.90)
    return out


def sfx_warm_steam_puff(dur: float = 0.55) -> np.ndarray:
    """Soft, band-limited warm cartoon steam puff (zero high-frequency hiss!)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.7 * np.exp(-t * 2.4)
    puff = bp_fft(rng.standard_normal(n).astype(np.float32), 320.0, 1750.0) * env * 0.30
    return puff.astype(np.float32)


def sfx_ear_rage() -> np.ndarray:
    """Warm cartoon low timpani + soft twin ear-steam puffs ('ហុយផ្សែងតាមត្រចៀក')."""
    out = np.zeros(int(round(0.85 * SR)), dtype=np.float32)
    place(out, soft_kick(), 0.0, 1.05)
    place(out, sfx_warm_steam_puff(0.45), 0.05, 0.90)
    place(out, sfx_warm_steam_puff(0.45), 0.32, 0.85)
    place(out, pizz_string(52, 0.35), 0.02, 0.85)
    return out


def sfx_chase_steps() -> np.ndarray:
    """Playful rapid cartoon woodblock & pizzicato footstep patter ('រត់ដេញវាយគ្នា')."""
    out = np.zeros(int(round(1.45 * SR)), dtype=np.float32)
    notes = [67, 71, 74, 76, 79, 76, 74, 71, 67, 71]
    for i, m in enumerate(notes):
        off = i * 0.13
        place(out, soft_woodblock(i % 2 == 0), off, 0.85)
        place(out, pizz_string(m, 0.14), off, 0.55)
    return out


def sfx_wah_wah() -> np.ndarray:
    """Warm descending cartoon brass cadence ('មិនប្រាកដថាពេញមុនទេ!')."""
    out = np.zeros(int(round(0.66 * SR)), dtype=np.float32)
    for off, m0, m1, dur in [(0.0, 64, 63, 0.24), (0.26, 62, 57, 0.38)]:
        n = int(round(dur * SR))
        t = np.arange(n, dtype=np.float32) / SR
        f = midi_hz(m0) + (midi_hz(m1) - midi_hz(m0)) * (t / dur)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        atk = np.clip(t / 0.02, 0.0, 1.0)
        rel = np.clip((dur - t) / 0.06, 0.0, 1.0)
        brass = (0.68 * np.sin(ph) + 0.24 * np.sin(2.0 * ph)) * atk * rel * 0.40
        place(out, lp_fft(brass.astype(np.float32), 1350.0), off)
    return out


# --- Place Subtle Frame-Exact Cartoon SFX ---
place(sfx, pizz_string(52, 0.34), 0.52, 0.88)             # "ក្បត់មួយ"
place(sfx, sfx_low_battery(), 1.86, 0.78)                 # "ដែលឈឺចាប់ជាងគេបំផុត..."
place(sfx, sfx_plug_click(unplug=True), 3.92, 0.90)       # "លួចដកឆ្នាំងសាក"
place(sfx, sfx_low_battery(), 5.48, 0.85)                 # "ដប់ពីរភាគរយ"
place(sfx, sfx_high_battery(), 7.74, 0.85)                # "ប៉ែតសិបប្រាំបួនភាគរយ!"
place(sfx, soft_woodblock(True), 9.28, 0.75)              # "លេងហ្គេម" tap 1
place(sfx, soft_woodblock(False), 9.48, 0.75)             # "លេងហ្គេម" tap 2
place(sfx, sfx_low_battery(), 9.74, 0.82)                 # "ជិតអស់ថ្ម"
place(sfx, sfx_plug_click(unplug=False), 10.76, 0.90)     # "ដោតសាកនៅជញ្ជាំង"
place(sfx, sfx_soft_pop(360.0, 660.0, 0.12), 12.26, 0.80) # "ងូតទឹក" water bloop
place(sfx, sfx_high_battery(), 14.68, 0.88)               # "មួយរយភាគរយ!"
place(sfx, soft_woodblock(True), 15.50, 0.80)             # "មួយម៉ោង" tick
place(sfx, soft_woodblock(False), 15.78, 0.80)            # "ក្រោយមក" tock
place(sfx, celesta_bell(81, 0.32), 17.38, 0.78)           # "ទាំងញញឹមស្រស់..."
place(sfx, sfx_soft_pop(420.0, 620.0, 0.10), 18.91, 0.78) # "លើកទូរស័ព្ទ"
place(sfx, sfx_freeze_chord(), 20.55, 0.92)               # "គាំងស្ញេញ!"
place(sfx, sfx_low_battery(), 22.40, 0.88)                # "តែបួនភាគរយ"
place(sfx, sfx_plug_click(unplug=True), 23.62, 0.88)      # "ត្រូវគេដកចោល!"
place(sfx, pizz_string(64, 0.25), 24.12, 0.82)            # "ដល់ងាកមើល"
place(sfx, sfx_warm_steam_puff(0.58), 27.18, 0.88)        # "ឡើងក្តៅគគុក"
place(sfx, sfx_high_battery(), 28.82, 0.88)               # "កៅសិបប្រាំបីភាគរយ!"
place(sfx, sfx_ear_rage(), 30.88, 0.92)                   # "ហុយផ្សែងតាមត្រចៀក"
place(sfx, soft_kick(), 33.10, 0.90)                      # "«ម៉េចហ៊ាន..."
place(sfx, marimba_note(67, 0.16), 36.06, 0.85)           # "«អូ៎..."
place(sfx, marimba_note(71, 0.18), 36.24, 0.82)           # "...ទូរស័ព្ទប្អូន"
place(sfx, sfx_chase_steps(), 38.88, 0.88)                # "សង្គ្រាមរត់ដេញវាយគ្នា"
place(sfx, sfx_wah_wah(), 43.25, 0.88)                    # "ពេញមុនទេ!"
place(sfx, celesta_bell(79, 0.30), 46.10, 0.78)           # "បែបនេះអត់?"
place(sfx, sfx_soft_pop(440.0, 820.0, 0.12), 47.20, 0.85) # "ចុចឡៃ"
place(sfx, celesta_bell(83, 0.36), 47.92, 0.85)           # "និងខមិនប្រាប់ផង!"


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
