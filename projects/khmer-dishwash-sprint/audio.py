#!/usr/bin/env python3
"""
Clean, Warm, Musical Cartoon Score & Subtle Scene-Synced Foley for 'khmer-dishwash-sprint'
(«ជំងឺឈឺពោះចំម៉ោងលាងចានរបស់បងប្អូនខ្មែរ!», 48.267s, 1448 frames @ 30 fps).

Strict Studio Audio Rules:
- 100% Clean, Smooth, Musical Instruments ONLY: warm wooden marimba, bouncy orchestral pizzicato
  strings, soft Rhodes electric piano chords, gentle celesta bells, warm upright bass, and light
  brushed percussion in a steady, cohesive 122 BPM G-Major / E-Minor playful groove.
- ZERO harsh, nasal, buzzy, or shrill synths (no sawtooth fiddles, no fret buzz, no shrill whistles).
- Mastered strictly via audio_mix.py (-6.0 dB music, <= -6.0 dB SFX, peaks <= 0.70x voice peak).
"""
import numpy as np
from audio_mix import SR, load_voice, master_mix

DUR = 1448 / 30.0  # 48.2667s exact (1448 frames @ 30 fps)
N = int(round(DUR * SR))
rng = np.random.default_rng(202611301)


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
        + 0.23 * np.sin(2.0 * np.pi * 2.0 * f * t + 0.2) * np.exp(-t * 13.8)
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
    return (sig * atk * 0.33).astype(np.float32)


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
    return (s * 0.11).astype(np.float32)


def soft_woodblock(high: bool = False) -> np.ndarray:
    n = int(round(0.055 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 810.0 if high else 610.0
    sig = np.sin(2.0 * np.pi * f * t) * np.exp(-t * 68.0)
    return (sig * 0.19).astype(np.float32)


# =============================================================================
# 2. COHESIVE 122 BPM G-MAJOR / E-MINOR PLAYFUL SIBLING COMEDY SCORE
# =============================================================================
music = np.zeros(N, dtype=np.float32)
BPM = 122.0
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT  # 1.9672s per bar -> 25 bars = 49.18s

# Story-Shaped Progressions in One Seamless 122 BPM Groove:
# Bars 0-5   (0.00 - 11.80s): Curious Medical Hook -> Joyful Family Dinner (Gmaj7 - Em7 - Am7 - D7)
# Bars 6-11  (11.80 - 23.61s): Mom's Glare, Belly-Pain Act & Olympic Bathroom Sprint! (Em7 - Bm7 - Am7 - B7)
# Bars 12-15 (23.61 - 31.48s): Locked Bathroom Chill — Scrolling Phone Bliss (Gmaj7 - Cmaj7 - Am7 - D9)
# Bars 16-19 (31.48 - 39.34s): Sad Mount Dishmore -> Sparkling Clean Rack -> "Oh, Washed?!" (Em7 - Am7 - D7 - Gmaj7)
# Bars 20-24 (39.34 - 48.27s): Supreme Sibling Strategy & Sunny Sunset Finale (Gmaj7 - Em7 - Am7 - D7 - G6)

CHORDS_SUNNY = [
    (67, 71, 74, 78),  # Gmaj7
    (64, 67, 71, 74),  # Em7
    (69, 72, 76, 79),  # Am7
    (62, 66, 69, 72),  # D7
]
CHORDS_SPRINT = [
    (64, 67, 71, 74),  # Em7
    (59, 62, 66, 69),  # Bm7
    (69, 72, 76, 79),  # Am7
    (59, 63, 66, 69),  # B7
]
CHORDS_CHILL = [
    (67, 71, 74, 78),  # Gmaj7
    (60, 64, 67, 71),  # Cmaj7
    (69, 72, 76, 79),  # Am7
    (62, 66, 69, 76),  # D9
]

MEL_SUNNY = [
    [(0.0, 79, 0.5), (0.5, 78, 0.5), (1.0, 74, 0.75), (2.0, 71, 0.5), (2.5, 74, 0.5), (3.0, 76, 0.85)],
    [(0.0, 76, 0.5), (0.5, 74, 0.5), (1.0, 71, 0.75), (2.0, 74, 0.5), (3.0, 79, 0.85)],
    [(0.0, 76, 0.5), (0.5, 79, 0.5), (1.0, 81, 0.75), (2.0, 79, 0.5), (2.5, 76, 0.5), (3.0, 74, 0.85)],
    [(0.0, 78, 0.5), (1.0, 76, 0.5), (1.5, 74, 0.5), (2.0, 72, 0.75), (3.0, 74, 0.85)],
]
MEL_SPRINT = [
    [(0.0, 76, 0.4), (0.5, 79, 0.4), (1.0, 78, 0.4), (1.5, 76, 0.4), (2.0, 74, 0.6), (3.0, 71, 0.65)],
    [(0.0, 74, 0.4), (0.5, 78, 0.4), (1.5, 76, 0.4), (2.0, 74, 0.6), (3.0, 71, 0.65)],
    [(0.0, 72, 0.4), (0.5, 76, 0.4), (1.0, 79, 0.4), (2.0, 76, 0.6), (3.0, 72, 0.65)],
    [(0.0, 75, 0.45), (1.0, 78, 0.45), (2.0, 81, 0.6), (3.0, 78, 0.65)],
]
MEL_CHILL = [
    [(0.0, 83, 0.75), (1.0, 79, 0.75), (2.0, 78, 0.75), (3.0, 74, 0.9)],
    [(0.0, 84, 0.75), (1.0, 83, 0.75), (2.0, 79, 0.75), (3.0, 76, 0.9)],
    [(0.0, 81, 0.5), (0.5, 83, 0.5), (1.0, 84, 0.75), (2.0, 81, 0.75), (3.0, 79, 0.9)],
    [(0.0, 78, 0.75), (1.0, 81, 0.75), (2.0, 78, 0.75), (3.0, 76, 0.9)],
]

for bar_idx in range(26):
    t_bar = bar_idx * BAR
    if t_bar >= DUR:
        break

    if bar_idx < 6:
        ch = CHORDS_SUNNY[bar_idx % 4]
        mel = MEL_SUNNY[bar_idx % 4]
        mode = "sunny"
    elif bar_idx < 12:
        ch = CHORDS_SPRINT[(bar_idx - 6) % 4]
        mel = MEL_SPRINT[(bar_idx - 6) % 4]
        mode = "sprint"
    elif bar_idx < 16:
        ch = CHORDS_CHILL[(bar_idx - 12) % 4]
        mel = MEL_CHILL[(bar_idx - 12) % 4]
        mode = "chill"
    elif bar_idx < 20:
        ch = CHORDS_SPRINT[(bar_idx - 16) % 4]
        mel = MEL_SUNNY[(bar_idx - 16) % 4]
        mode = "wash"
    else:
        ch = CHORDS_SUNNY[(bar_idx - 20) % 4]
        mel = MEL_SUNNY[(bar_idx - 20) % 4]
        mode = "finale"

    root, third, fifth, sev = ch

    # Warm Rhodes pad on beats 1 and 3
    for c_off in (0.0, 2.0 * BEAT):
        if t_bar + c_off < DUR:
            place(music, rhodes_chord(ch, 1.85 * BEAT), t_bar + c_off, 0.56)

    # Walking upright bass on beats 1, 2, 3, 4
    bass_notes = [root - 24, fifth - 24, root - 24, third - 24]
    for b_i, bn in enumerate(bass_notes):
        tb = t_bar + b_i * BEAT
        if tb < DUR:
            place(music, warm_bass(bn, 0.82 * BEAT), tb, 0.72)

    # Off-beat orchestral pizzicato chord ticks (beats 1.5 & 3.5)
    for p_off in (0.5 * BEAT, 2.5 * BEAT):
        if t_bar + p_off < DUR:
            for cn in (root - 12, third - 12, fifth - 12):
                place(music, pizz_string(cn, 0.35 * BEAT), t_bar + p_off, 0.25)

    # Light brushed percussion groove
    perc_scale = 0.98 if mode == "sprint" else (0.62 if mode == "chill" else 0.84)
    for step8 in range(8):
        ts = t_bar + step8 * 0.5 * BEAT
        if ts >= DUR:
            break
        place(music, brush_shaker(), ts, 0.68 * perc_scale)
        if step8 in (0, 4):
            place(music, soft_kick(), ts, 0.64 * perc_scale)
        if step8 in (2, 6):
            place(music, soft_woodblock(step8 == 6), ts, 0.54 * perc_scale)

    # Lead Melody (Warm Marimba + Pizzicato or Gentle Celesta Bells)
    for m_off, m_note, m_beats in mel:
        tm = t_bar + m_off * BEAT
        if tm >= DUR:
            continue
        mdur = min(m_beats * BEAT, DUR - tm)
        if mode == "chill":
            place(music, celesta_bell(m_note, mdur * 1.1), tm, 0.62)
            place(music, marimba_note(m_note - 12, mdur), tm, 0.42)
        elif mode == "sprint":
            place(music, pizz_string(m_note, mdur * 0.9), tm, 0.68)
            place(music, marimba_note(m_note, mdur * 0.85), tm, 0.48)
        else:
            place(music, marimba_note(m_note, mdur), tm, 0.65)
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


def sfx_spoon_clink() -> np.ndarray:
    """Clean ceramic-silver spoon clink («ដាក់ស្លាបព្រាចុះភ្លាម»)."""
    out = np.zeros(int(round(0.28 * SR)), dtype=np.float32)
    place(out, celesta_bell(91, 0.22), 0.0, 0.80)
    place(out, soft_woodblock(True), 0.0, 0.65)
    return out


def sfx_tummy_rumble() -> np.ndarray:
    """Warm, smooth low cartoon tummy wobble (pure filtered sine, zero buzz)."""
    n = int(round(0.45 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 95.0 + 22.0 * np.sin(2.0 * np.pi * 11.0 * t)
    sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.45)
    return (sig * 0.40).astype(np.float32)


def sfx_door_slam_lock() -> np.ndarray:
    """Warm wooden bathroom door shut + crisp golden padlock click!"""
    out = np.zeros(int(round(0.55 * SR)), dtype=np.float32)
    place(out, soft_kick(), 0.0, 1.15)
    place(out, soft_woodblock(False), 0.02, 0.90)
    place(out, soft_woodblock(True), 0.24, 0.85)
    place(out, celesta_bell(86, 0.22), 0.25, 0.72)
    return out


def sfx_sparkle_chime() -> np.ndarray:
    """Clean ascending celesta chime for sparkling clean dishes!"""
    out = np.zeros(int(round(0.65 * SR)), dtype=np.float32)
    for i, m in enumerate((79, 83, 86, 91)):
        place(out, celesta_bell(m, 0.34), i * 0.07, 0.68)
    return out


# Scene-synced subtle cartoon foley cues:
place(sfx, celesta_bell(84, 0.32), 0.52, 0.65)          # "ចម្លែកមួយ" mystery bell
place(sfx, sfx_tummy_rumble(), 3.35, 0.78)              # "ឈឺពោះ!" tummy wobble
place(sfx, sfx_soft_pop(380, 680, 0.10), 6.27, 0.65)    # "ញ៉ាំបាយល្ងាច" bowl pop
place(sfx, sfx_soft_pop(440, 820, 0.12), 10.35, 0.75)   # "រាប់ចាន!" tall empty bowls pop
place(sfx, sfx_spoon_clink(), 12.06, 0.85)              # "ដាក់ស្លាបព្រាចុះភ្លាម"
place(sfx, pizz_string(52, 0.35), 12.98, 0.85)          # Mom's laser glare
place(sfx, pizz_string(47, 0.40), 13.16, 0.85)
place(sfx, marimba_note(64, 0.35), 15.42, 0.80)         # "សង្គ្រាមរត់គេចក៏ចាប់ផ្តើម!"
place(sfx, celesta_bell(76, 0.35), 15.42, 0.70)
place(sfx, sfx_soft_pop(320, 880, 0.14), 16.98, 0.85)   # "ស្ទុះងើបព្រមគ្នា!" twin spring pop
place(sfx, sfx_tummy_rumble(), 18.55, 0.75)             # "ឈឺចាប់ខ្លាំង យកដៃខ្ទប់ពោះ"

# Olympic sprint footsteps (20.40s - 23.20s)
for step_i in range(14):
    place(sfx, soft_woodblock(step_i % 2 == 0), 20.40 + step_i * 0.19, 0.62)

place(sfx, sfx_door_slam_lock(), 24.32, 0.90)           # "ចូលចាក់សោជាប់ភ្លាម!"
place(sfx, celesta_bell(79, 0.24), 27.28, 0.65)         # "លេងទូរស័ព្ទ" pleasant UI chime
place(sfx, celesta_bell(86, 0.28), 27.42, 0.65)

# 1-hour bathroom clock ticks (28.25s - 29.85s)
for tk in range(6):
    place(sfx, soft_woodblock(tk % 2 == 1), 28.25 + tk * 0.28, 0.48)

# Sad descending pizzicato sigh at Mount Dishmore (32.00s)
for i, m in enumerate((71, 69, 67, 64)):
    place(sfx, pizz_string(m, 0.28), 31.95 + i * 0.18, 0.68)

place(sfx, sfx_soft_pop(360, 620, 0.11), 34.48, 0.62)   # Bathroom door opens
place(sfx, sfx_sparkle_chime(), 35.30, 0.82)            # "ចានស្អាតដាក់លើធ្នើរអស់!"
place(sfx, celesta_bell(83, 0.24), 38.05, 0.72)         # "«អូ! លាងរួចបាត់ហើយមែន?»"
place(sfx, celesta_bell(88, 0.30), 38.18, 0.72)
place(sfx, sfx_sparkle_chime(), 41.48, 0.75)            # "កម្រិតកំពូល!"
place(sfx, sfx_soft_pop(460, 880, 0.11), 46.82, 0.75)   # "ចុចឡៃ"
place(sfx, celesta_bell(86, 0.30), 47.34, 0.72)         # "និងខមិនប្រាប់ផង!"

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
