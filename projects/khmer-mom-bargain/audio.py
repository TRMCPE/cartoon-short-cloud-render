#!/usr/bin/env python3
"""
100% Unique 6-Act Cambodian Morning-Market "Bargaining Kung-Fu" Score & Foley Suite
for 'khmer-mom-bargain' («កំពូលវិជ្ជាតថ្លៃរបស់ម៉ែនៅផ្សារខ្មែរ!», 53.333s, 1600 frames).

100% Distinct From All Prior Episodes:
- ZERO Roneat/Kong/Chhing 4/4 folk loop; ZERO Chapei/Accordion 128 BPM C/Am swing;
  ZERO Khloy/Kse Diev 6/8 D-Mixolydian; ZERO 1960s Surf Guitar/Combo Organ/Trombone.
- Lead Voice 1: Expressive Bowed Cambodian Tro Sau Two-String Coconut Fiddle (ទ្រសោ)
  with authentic finger-portamento slides, nasal coconut-resonator formants & vibrato.
- Lead Voice 2: Crisp Plucked Cambodian Takhe Crocodile Zither (តាខេ) with fretted
  bamboo-bridge buzz transient & rapid market-hustle pentatonic ornaments.
- Groove & Bass: Bouncy Syncopated Khmer Kontrum Hand-Drums (ស្គរដៃកន្ទ្រឹម) +
  Wooden Market Abacus Clacks + Cheeky Upright Pizzicato Double-Bass.
- 6 Story-Synced Musical Acts (A Major Kantrum / C Lydian / E Phrygian-Dominant / A Minor):
  1. 122 BPM A-Major Morning Phsar Kantrum Hook (0.00 - 6.53s)
  2. 104 BPM C-Lydian Naive "Full-Price Buyer" Stroll -> Seller Jackpot Fanfare (6.53 - 14.80s)
  3. 132 BPM E-Phrygian "Enter the Market Boss" + AI Scanner Pulse + 5,000៛ Chop (14.80 - 23.07s)
  4. 76 BPM A-Minor Theatrical Slow-Motion "Oscar Walk-Away" Weeping Tro Solo (23.07 - 29.60s)
  5. 1-2-3 Step Suspense -> Seller Panic Call -> Sneaky Mastermind Pizzicato (29.60 - 34.77s)
  6. Cheeky Freebie Heist -> Sweet Harp Flutter -> Tearful Sob -> 134 BPM Victory Kontrum (34.77 - 53.33s)
- 18 Freshly Synthesized Prop-Specific Market Foley & Comedic SFX.
Mastered strictly via audio_mix.py (-6.0 dB music, <= -6.0 dB SFX, peaks <= 0.70x voice peak).
"""
import numpy as np
from audio_mix import SR, load_voice, master_mix

DUR = 1600 / 30.0  # 53.3333s exact (matches 1600 video frames @ 30 fps)
N = int(round(DUR * SR))
rng = np.random.default_rng(202611291)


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
# 1. BESPOKE CAMBODIAN MARKET INSTRUMENTS (TRO SAU, TAKHE, PIZZ BASS, KONTRUM)
# =============================================================================
def tro_sau_note(midi_n: float, dur: float, slide_semitones: float = 0.0, vib: float = 0.16) -> np.ndarray:
    """Bowed Cambodian Tro Sau two-string coconut-shell fiddle with expressive finger slide."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f1 = midi_hz(midi_n)
    f0 = midi_hz(midi_n + slide_semitones)
    glide = np.exp(-t / 0.055)
    freq = f1 + (f0 - f1) * glide
    # Expressive delayed hand vibrato
    vib_env = np.clip((t - 0.08) / 0.12, 0.0, 1.0)
    freq = freq * (1.0 + 0.0085 * vib * vib_env * np.sin(2.0 * np.pi * 5.8 * t))
    ph = 2.0 * np.pi * np.cumsum(freq) / SR

    # Bowed sawtooth-like harmonic series shaped by warm coconut-shell nasal formants (~780 Hz & ~1850 Hz)
    raw = (
        0.58 * np.sin(ph)
        + 0.34 * np.sin(2.0 * ph + 0.3)
        + 0.22 * np.sin(3.0 * ph + 0.7)
        + 0.14 * np.sin(4.0 * ph)
        + 0.08 * np.sin(5.0 * ph)
    )
    rosin = bp_fft(rng.standard_normal(n).astype(np.float32), 1400.0, 4200.0) * 0.035
    body = bp_fft(raw + rosin, 320.0, 3400.0) + 0.35 * bp_fft(raw, 680.0, 1250.0)
    atk = np.clip(t / 0.035, 0.0, 1.0)
    rel = np.clip((dur - t) / min(0.065, dur * 0.35), 0.0, 1.0)
    return (body * atk * rel * 0.52).astype(np.float32)


def takhe_pluck(midi_n: float, dur: float, grace: bool = False) -> np.ndarray:
    """Plucked Cambodian Takhe crocodile zither with fretted bridge buzz & bright attack."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    if grace:
        f_arr = np.where(t < 0.032, midi_hz(midi_n - 2.0), f)
    else:
        f_arr = np.full_like(t, f)
    ph = 2.0 * np.pi * np.cumsum(f_arr) / SR

    # Zither string harmonics + subtle characteristic Takhe ivory/bamboo fret buzz
    sig = (
        0.62 * np.sin(ph) * np.exp(-t * 4.2)
        + 0.32 * np.sin(2.0 * ph) * np.exp(-t * 6.5)
        + 0.19 * np.sin(3.0 * ph) * np.exp(-t * 9.0)
        + 0.11 * np.sin(4.0 * ph) * np.exp(-t * 13.0)
        + 0.06 * np.sin(5.0 * ph) * np.exp(-t * 17.0)
    )
    pick = bp_fft(rng.standard_normal(n).astype(np.float32), 1100.0, 4800.0) * np.exp(-t * 55.0) * 0.24
    out = np.tanh((sig + pick) * 1.35) * 0.48
    out[-min(n, 240):] *= np.linspace(1.0, 0.0, min(n, 240), dtype=np.float32)
    return out.astype(np.float32)


def upright_pizz(midi_n: float, dur: float) -> np.ndarray:
    """Warm acoustic upright pizzicato bass note."""
    n = max(16, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    f = midi_hz(midi_n)
    ph = 2.0 * np.pi * np.cumsum(f * (1.0 + 0.015 * np.exp(-t * 38.0))) / SR
    sig = (0.76 * np.sin(ph) + 0.28 * np.sin(2.0 * ph) + 0.09 * np.sin(3.0 * ph)) * np.exp(-t * 5.8)
    thump = lp_fft(rng.standard_normal(n).astype(np.float32), 340.0) * np.exp(-t * 65.0) * 0.18
    return ((sig + thump) * 0.56).astype(np.float32)


def skor_kontrum(accent: bool = True) -> np.ndarray:
    """Cambodian Skor Dai Kontrum goblet hand-drum ('chap' rim vs resonant 'tum' center)."""
    dur = 0.22 if accent else 0.13
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    if accent:
        f = 132.0 + 95.0 * np.exp(-t * 36.0)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        body = np.sin(ph) * np.exp(-t * 13.0) + 0.35 * np.sin(1.85 * ph) * np.exp(-t * 24.0)
        slap = bp_fft(rng.standard_normal(n).astype(np.float32), 700.0, 2600.0) * np.exp(-t * 65.0) * 0.28
        return ((body + slap) * 0.52).astype(np.float32)
    else:
        f = 285.0 + 70.0 * np.exp(-t * 50.0)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        rim = np.sin(ph) * np.exp(-t * 28.0)
        snap = bp_fft(rng.standard_normal(n).astype(np.float32), 1400.0, 4600.0) * np.exp(-t * 85.0) * 0.38
        return ((rim * 0.55 + snap) * 0.42).astype(np.float32)


def abacus_clack(high: bool = False) -> np.ndarray:
    """Crisp hardwood abacus / bamboo market clack percussion."""
    n = int(round(0.065 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f0 = 1180.0 if high else 890.0
    sig = (np.sin(2.0 * np.pi * f0 * t) + 0.42 * np.sin(2.0 * np.pi * f0 * 1.58 * t)) * np.exp(-t * 72.0)
    click = bp_fft(rng.standard_normal(n).astype(np.float32), 1600.0, 5200.0) * np.exp(-t * 120.0) * 0.25
    return ((sig + click) * 0.28).astype(np.float32)


def shaker_tick() -> np.ndarray:
    n = int(round(0.05 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = bp_fft(rng.standard_normal(n).astype(np.float32), 4200.0, 10500.0) * np.exp(-t * 78.0)
    return (s * 0.16).astype(np.float32)


# =============================================================================
# 2. BUILD 6-ACT STORY-SYNCED CAMBODIAN MARKET COMEDY SCORE
# =============================================================================
music = np.zeros(N, dtype=np.float32)


def render_groove_section(
    t_start: float,
    t_end: float,
    bpm: float,
    chords: list,
    melody: list,
    lead_mode: str = "both",
    drum_level: float = 1.0,
):
    beat = 60.0 / bpm
    bar = 4.0 * beat
    t_cur = t_start
    b_idx = 0
    while t_cur < t_end - 0.04:
        root, third, fifth, sev = chords[b_idx % len(chords)]
        # Walking / Kontrum syncopated upright pizzicato bass
        bass_pat = [
            (0.0, root - 24, 0.85 * beat),
            (1.5 * beat, fifth - 24, 0.48 * beat),
            (2.0 * beat, root - 24, 0.85 * beat),
            (3.0 * beat, third - 24, 0.48 * beat),
            (3.5 * beat, fifth - 24, 0.45 * beat),
        ]
        for off, bn, bd in bass_pat:
            if t_cur + off < t_end:
                place(music, upright_pizz(bn, bd), t_cur + off, 0.74)

        # Kontrum hand-drum + abacus clack groove
        if drum_level > 0.05:
            for step8 in range(8):
                ts = t_cur + step8 * 0.5 * beat
                if ts >= t_end:
                    break
                place(music, shaker_tick(), ts, 0.65 * drum_level)
                if step8 in (0, 3, 4):
                    place(music, skor_kontrum(True), ts, 0.68 * drum_level)
                elif step8 in (2, 6, 7):
                    place(music, skor_kontrum(False), ts, 0.58 * drum_level)
                if step8 in (2, 6):
                    place(music, abacus_clack(step8 == 6), ts, 0.52 * drum_level)

        # Off-beat Takhe chord strums
        for ch_off in (0.5 * beat, 2.5 * beat):
            if t_cur + ch_off < t_end:
                for idx_c, cn in enumerate((root - 12, third - 12, fifth - 12)):
                    place(music, takhe_pluck(cn, 0.42 * beat), t_cur + ch_off + idx_c * 0.012, 0.28)

        # Lead Melody Bar
        mel_bar = melody[b_idx % len(melody)]
        for m_off, m_note, m_beats, slide in mel_bar:
            tm = t_cur + m_off * beat
            if tm >= t_end:
                continue
            mdur = min(m_beats * beat, t_end - tm)
            if lead_mode in ("takhe", "both"):
                place(music, takhe_pluck(m_note, mdur * 1.05, grace=(slide != 0)), tm, 0.62)
            if lead_mode in ("tro", "both"):
                place(music, tro_sau_note(m_note, mdur * 0.96, slide_semitones=slide), tm, 0.52 if lead_mode == "both" else 0.72)

        t_cur += bar
        b_idx += 1


# --- ACT 1 (0.00 - 6.53s): 122 BPM A-Major Bustling Cambodian Phsar Kantrum Hook! ---
render_groove_section(
    0.00, 6.53, 122.0,
    chords=[(69, 73, 76, 81), (66, 69, 73, 78), (62, 66, 69, 74), (64, 68, 71, 76)],
    melody=[
        [(0.0, 76, 0.5, -2), (0.5, 78, 0.5, 0), (1.0, 81, 0.75, -2), (2.0, 78, 0.5, 0), (2.5, 76, 0.5, 0), (3.0, 73, 1.0, 2)],
        [(0.0, 74, 0.5, 0), (0.5, 76, 0.5, 0), (1.0, 78, 0.5, -2), (1.5, 81, 0.5, 0), (2.0, 85, 1.0, -2), (3.0, 81, 1.0, 0)],
    ],
    lead_mode="both",
    drum_level=1.0,
)

# --- ACT 2 (6.53 - 14.80s): 106 BPM C-Lydian Naive Buyer Stroll -> Seller Jackpot Celebration! ---
render_groove_section(
    6.53, 12.65, 106.0,
    chords=[(60, 64, 67, 72), (62, 66, 69, 74), (57, 60, 64, 69), (67, 71, 74, 79)],
    melody=[
        [(0.0, 72, 0.75, 0), (1.0, 76, 0.75, 0), (2.0, 78, 0.75, -1), (3.0, 79, 0.9, 0)],
        [(0.0, 81, 0.5, 0), (0.5, 79, 0.5, 0), (1.0, 76, 1.0, 0), (2.5, 74, 0.5, 0), (3.0, 72, 1.0, 0)],
    ],
    lead_mode="takhe",
    drum_level=0.65,
)
# Joyful Seller Jackpot Riff (12.65 - 14.80s)
render_groove_section(
    12.65, 14.80, 132.0,
    chords=[(67, 71, 74, 79), (72, 76, 79, 84)],
    melody=[[(0.0, 79, 0.5, -2), (0.5, 83, 0.5, 0), (1.0, 86, 0.75, -2), (2.0, 84, 0.75, 0), (3.0, 88, 1.0, -2)]],
    lead_mode="both",
    drum_level=1.05,
)

# --- ACT 3 (14.80 - 23.07s): 132 BPM E-Phrygian-Dominant "Enter Khmer Mom" Bargaining Duel! ---
render_groove_section(
    14.85, 23.07, 132.0,
    chords=[(64, 68, 71, 76), (65, 69, 72, 77), (64, 68, 71, 76), (62, 65, 69, 74)],
    melody=[
        [(0.0, 76, 0.5, -1), (0.5, 77, 0.5, 0), (1.0, 80, 0.75, -3), (2.0, 81, 0.5, 0), (2.5, 80, 0.5, 0), (3.0, 76, 1.0, 1)],
        [(0.0, 83, 0.5, -2), (0.5, 81, 0.5, 0), (1.0, 80, 0.5, 0), (1.5, 77, 0.5, 0), (2.0, 76, 1.5, -1)],
    ],
    lead_mode="both",
    drum_level=1.0,
)

# --- ACT 4 (23.07 - 29.60s): 76 BPM A-Minor Slow-Motion "Oscar Melodrama" Weeping Tro Sau Solo! ---
render_groove_section(
    23.10, 29.60, 76.0,
    chords=[(57, 60, 64, 69), (62, 65, 69, 74), (64, 68, 71, 76), (57, 60, 64, 69)],
    melody=[
        [(0.0, 81, 1.4, -2), (1.5, 80, 0.5, 0), (2.0, 77, 1.2, 2), (3.25, 76, 0.75, -1)],
        [(0.0, 74, 1.2, -2), (1.5, 72, 1.0, 2), (2.5, 71, 0.5, 0), (3.0, 69, 1.0, 3)],
    ],
    lead_mode="tro",
    drum_level=0.25,
)

# --- ACT 5 (29.60 - 34.77s): 1-2-3 Step Tension -> Panic Call -> Sneaky Mastermind Pizzicato ---
for st_idx, st_t in enumerate([29.75, 30.25, 30.75]):
    place(music, upright_pizz(45 + st_idx * 2, 0.35), st_t, 0.85)
    place(music, takhe_pluck(69 + st_idx * 3, 0.30), st_t, 0.55)

render_groove_section(
    31.20, 34.77, 118.0,
    chords=[(64, 68, 71, 76), (57, 60, 64, 69)],
    melody=[[(0.0, 76, 0.4, -1), (0.5, 77, 0.4, 0), (1.0, 80, 0.4, -2), (1.5, 81, 0.8, 0), (2.5, 76, 1.0, 2)]],
    lead_mode="takhe",
    drum_level=0.55,
)

# --- ACT 6 (34.77 - 53.33s): Freebie Heist -> Sweet Auntie Lilt -> 134 BPM Victory Kontrum Finale! ---
render_groove_section(
    34.80, 43.05, 112.0,
    chords=[(62, 66, 69, 74), (69, 73, 76, 81), (64, 68, 71, 76), (69, 73, 76, 81)],
    melody=[
        [(0.0, 74, 0.5, 0), (0.5, 78, 0.5, -2), (1.0, 81, 0.75, 0), (2.0, 78, 0.75, 0), (3.0, 76, 0.9, 2)],
        [(0.0, 81, 0.75, -2), (1.0, 85, 0.75, -2), (2.0, 83, 0.75, 0), (3.0, 81, 1.0, 0)],
    ],
    lead_mode="both",
    drum_level=0.60,
)

# Joyful 134 BPM A-Major Supreme Market Grandmaster Kontrum Celebration (43.10 - 53.33s)!
render_groove_section(
    43.10, DUR, 134.0,
    chords=[(69, 73, 76, 81), (62, 66, 69, 74), (64, 68, 71, 76), (69, 73, 76, 81)],
    melody=[
        [(0.0, 81, 0.5, -2), (0.5, 83, 0.5, 0), (1.0, 85, 0.75, -2), (2.0, 88, 0.5, 0), (2.5, 85, 0.5, 0), (3.0, 81, 1.0, 0)],
        [(0.0, 78, 0.5, 0), (0.5, 81, 0.5, -2), (1.0, 83, 0.5, 0), (1.5, 85, 0.5, 0), (2.0, 88, 1.0, -2), (3.0, 81, 1.0, 0)],
    ],
    lead_mode="both",
    drum_level=1.08,
)


# =============================================================================
# 3. 18 BESPOKE MARKET PROP FOLEY & COMEDIC SFX (FRAME-SYNCED TO STORY.JS)
# =============================================================================
sfx = np.zeros(N, dtype=np.float32)


def sfx_empty_wallet_puff() -> np.ndarray:
    """Hollow leather flap + sad descending moth-flutter whistle ('អស់លុយពេញថ្លៃ!')."""
    n = int(round(0.36 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    flap = bp_fft(rng.standard_normal(n).astype(np.float32), 250.0, 1200.0) * np.exp(-t * 28.0) * 0.42
    f = 620.0 * np.exp(-t * 2.4) * (1.0 + 0.06 * np.sin(2.0 * np.pi * 24.0 * t))
    wh = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5) * 0.34
    return (flap + wh).astype(np.float32)


def sfx_price_katana_slash(heavy: bool = True) -> np.ndarray:
    """Crisp metallic blade whoosh + wooden market chopping-block THWACK (-50% price chop!)."""
    n = int(round(0.38 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    whoosh = bp_fft(rng.standard_normal(n).astype(np.float32), 1200.0, 6800.0) * np.exp(-((t - 0.08) ** 2) / 0.0018) * 0.55
    ring_f = 1820.0 + 640.0 * np.exp(-t * 22.0)
    metal = np.sin(2.0 * np.pi * np.cumsum(ring_f) / SR) * np.exp(-t * 14.0) * 0.28
    # Chopping block impact at t = 0.09s
    t_imp = np.maximum(0.0, t - 0.09)
    mask = (t >= 0.09).astype(np.float32)
    chop = np.sin(2.0 * np.pi * (165.0 + 190.0 * np.exp(-t_imp * 45.0)) * t_imp) * np.exp(-t_imp * 22.0) * mask * (0.68 if heavy else 0.48)
    return (whoosh + metal + chop).astype(np.float32)


def sfx_veggie_pop_trio() -> np.ndarray:
    """Three crisp rising juicy plucks for Chili + Herbs + Lime!"""
    out = np.zeros(int(round(0.45 * SR)), dtype=np.float32)
    for idx, (off, f0) in enumerate([(0.0, 520.0), (0.12, 680.0), (0.24, 880.0)]):
        n = int(round(0.14 * SR))
        t = np.arange(n, dtype=np.float32) / SR
        f = f0 + 360.0 * (1.0 - np.exp(-t * 32.0))
        pop = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24.0) * 0.45
        place(out, pop, off)
    return out


def sfx_scale_bell_ding() -> np.ndarray:
    """Bright Cambodian spring-scale brass bell DING on 'មួយម៉ឺនរៀល!'"""
    n = int(round(0.48 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    sig = (
        0.55 * np.sin(2.0 * np.pi * 1568.0 * t) * np.exp(-t * 7.5)
        + 0.30 * np.sin(2.0 * np.pi * 3136.0 * t) * np.exp(-t * 12.0)
        + 0.18 * np.sin(2.0 * np.pi * 4210.0 * t) * np.exp(-t * 20.0)
    )
    return (sig * 0.46).astype(np.float32)


def sfx_crisp_riel_rustle() -> np.ndarray:
    """Three crisp Cambodian banknote paper flicks ('ដកលុយឲ្យគ្រប់ចំនួន')."""
    out = np.zeros(int(round(0.46 * SR)), dtype=np.float32)
    for off in (0.0, 0.13, 0.26):
        n = int(round(0.11 * SR))
        t = np.arange(n, dtype=np.float32) / SR
        paper = bp_fft(rng.standard_normal(n).astype(np.float32), 2200.0, 8500.0) * np.exp(-t * 38.0) * 0.42
        place(out, paper, off)
    return out


def sfx_seller_jackpot_kaching() -> np.ndarray:
    """Cash-drawer spring + sparkling coin cascade ('អ្នកលក់អរឡើងញញឹមបិទមាត់មិនជិត!')."""
    out = np.zeros(int(round(0.75 * SR)), dtype=np.float32)
    n0 = int(round(0.12 * SR))
    t0 = np.arange(n0, dtype=np.float32) / SR
    drawer = bp_fft(rng.standard_normal(n0).astype(np.float32), 600.0, 2800.0) * np.exp(-t0 * 35.0) * 0.38
    place(out, drawer, 0.0)
    for k_i, (off, hz) in enumerate([(0.09, 1760.0), (0.16, 2217.0), (0.23, 2637.0), (0.31, 3520.0)]):
        nc = int(round(0.32 * SR))
        tc = np.arange(nc, dtype=np.float32) / SR
        coin = (np.sin(2.0 * np.pi * hz * tc) + 0.4 * np.sin(2.0 * np.pi * hz * 2.02 * tc)) * np.exp(-tc * 9.5) * 0.32
        place(out, coin, off)
    return out


def sfx_mom_boss_arrival() -> np.ndarray:
    """Authoritative low martial-arts drum boom + krama snap ('តែពេលម៉ែអ្នកចូលដល់តូបភ្លាម...')."""
    n = int(round(0.45 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 92.0 + 75.0 * np.exp(-t * 28.0)
    boom = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5) * 0.58
    snap = bp_fft(rng.standard_normal(n).astype(np.float32), 900.0, 3800.0) * np.exp(-t * 48.0) * 0.32
    return (boom + snap).astype(np.float32)


def sfx_ai_computer_scanner() -> np.ndarray:
    """Futuristic AI Vegetable-Scanner telemetry bleeps + target lock ('ស្កេនបន្លែដូចកុំព្យូទ័រ!')."""
    out = np.zeros(int(round(1.35 * SR)), dtype=np.float32)
    # Sweeping digital radar hum
    ns = int(round(0.95 * SR))
    ts = np.arange(ns, dtype=np.float32) / SR
    sweep_f = 480.0 + 420.0 * np.sin(2.0 * np.pi * 2.4 * ts)
    hum = np.sin(2.0 * np.pi * np.cumsum(sweep_f) / SR) * 0.16 * np.exp(-ts * 1.4)
    place(out, hum, 0.0)
    # Rapid digital telemetry pips + double target-lock beep!
    pips = [1320, 1760, 1480, 1980, 1660, 2200, 2640, 2640]
    for idx, hz in enumerate(pips):
        npip = int(round(0.075 * SR))
        tp = np.arange(npip, dtype=np.float32) / SR
        pip = np.sin(2.0 * np.pi * hz * tp) * np.exp(-tp * 34.0) * (0.34 if idx >= 6 else 0.24)
        place(out, pip, 0.08 + idx * 0.13)
    return out


def sfx_seller_head_shake() -> np.ndarray:
    """Rapid wooden 'uh-uh' refusal rattle ('គ្រវីក្បាលមិនព្រមលក់')."""
    out = np.zeros(int(round(0.45 * SR)), dtype=np.float32)
    for idx, (off, hz) in enumerate([(0.0, 410.0), (0.11, 340.0), (0.22, 410.0), (0.33, 320.0)]):
        n = int(round(0.09 * SR))
        t = np.arange(n, dtype=np.float32) / SR
        tone = (np.sin(2.0 * np.pi * hz * t) + 0.35 * np.sin(2.0 * np.pi * hz * 1.5 * t)) * np.exp(-t * 32.0) * 0.38
        place(out, tone, off)
    return out


def sfx_oscar_spotlight() -> np.ndarray:
    """Heavy theater spotlight switch CLACK + shimmering golden harp glissando ('កម្រិតអូស្ការ...')."""
    out = np.zeros(int(round(0.85 * SR)), dtype=np.float32)
    nc = int(round(0.08 * SR))
    tc = np.arange(nc, dtype=np.float32) / SR
    clack = bp_fft(rng.standard_normal(nc).astype(np.float32), 500.0, 3200.0) * np.exp(-tc * 55.0) * 0.45
    place(out, clack, 0.0)
    scale = [69, 72, 76, 81, 84, 88, 93]
    for i, m_n in enumerate(scale):
        place(out, takhe_pluck(m_n, 0.45), 0.07 + i * 0.055, 0.34)
    return out


def sfx_flipflop_step(step_num: int) -> np.ndarray:
    """Cambodian rubber flip-flop (ស្បែកជើងផ្ទាត់) slap + rising 1-2-3 woodblock tick!"""
    n = int(round(0.18 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    slap = bp_fft(rng.standard_normal(n).astype(np.float32), 650.0, 2900.0) * np.exp(-t * 52.0) * 0.36
    wb_hz = 740.0 + step_num * 180.0
    wb = np.sin(2.0 * np.pi * wb_hz * t) * np.exp(-t * 42.0) * 0.42
    return (slap + wb).astype(np.float32)


def sfx_seller_panic_call() -> np.ndarray:
    """Urgent rising vendor call whistle + frantic hand-wave rattle ('អ្នកលក់ស្រែកហៅ!')."""
    n = int(round(0.46 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 580.0 + 720.0 * np.clip(t / 0.24, 0.0, 1.0) + 45.0 * np.sin(2.0 * np.pi * 22.0 * t)
    wh = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * 0.42
    return wh.astype(np.float32)


def sfx_plastic_bag_grab() -> np.ndarray:
    """Crisp Cambodian market plastic bag crinkle + veggie drop ('ដាក់ថង់')."""
    n = int(round(0.28 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * t / 0.28) ** 1.4
    mod = 0.5 + 0.5 * np.sin(2.0 * np.pi * 34.0 * t)
    crinkle = bp_fft(rng.standard_normal(n).astype(np.float32), 2800.0, 9500.0) * env * mod * 0.42
    return crinkle.astype(np.float32)


def sfx_sweet_auntie_charm() -> np.ndarray:
    """Warm angelic pentatonic bell flutter ('ញញឹមផ្អែមថា...')."""
    out = np.zeros(int(round(0.65 * SR)), dtype=np.float32)
    for i, hz in enumerate([1108.7, 1318.5, 1661.2, 2217.5]):
        nb = int(round(0.38 * SR))
        tb = np.arange(nb, dtype=np.float32) / SR
        bell = np.sin(2.0 * np.pi * hz * tb) * np.exp(-tb * 8.0) * 0.30
        place(out, bell, i * 0.065)
    return out


def sfx_waterfall_tears() -> np.ndarray:
    """Comical drooping Tro Sau sob + bubbling tear stream ('ងក់ក្បាលទាំងទឹកភ្នែក!')."""
    n = int(round(0.68 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    sob = tro_sau_note(72, 0.62, slide_semitones=5.0, vib=0.45) * 0.65
    bub_f = 950.0 + 280.0 * np.sin(2.0 * np.pi * 19.0 * t)
    bub = np.sin(2.0 * np.pi * np.cumsum(bub_f) / SR) * np.exp(-t * 3.8) * 0.20
    out = np.zeros(n, dtype=np.float32)
    out[: len(sob)] += sob
    out += bub
    return out


def sfx_grandmaster_gong() -> np.ndarray:
    """Warm resonant Cambodian Kong Thom bronze gong swell ('កំពូលវិជ្ជាផ្សារ!')."""
    n = int(round(1.15 * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f0 = 196.0
    gong = (
        0.58 * np.sin(2.0 * np.pi * f0 * t + 0.4 * np.sin(2.0 * np.pi * 3.2 * t)) * np.exp(-t * 2.4)
        + 0.30 * np.sin(2.0 * np.pi * f0 * 1.52 * t) * np.exp(-t * 3.6)
        + 0.20 * np.sin(2.0 * np.pi * f0 * 2.38 * t) * np.exp(-t * 5.5)
    )
    atk = np.clip(t / 0.018, 0.0, 1.0)
    return (gong * atk * 0.50).astype(np.float32)


def sfx_cta_pop_bloop() -> np.ndarray:
    """Crisp thumb-pop + comment speech-bubble bloop ('ចុចឡៃ និងខមិនប្រាប់ផង!')."""
    out = np.zeros(int(round(1.05 * SR)), dtype=np.float32)
    np1 = int(round(0.14 * SR))
    t1 = np.arange(np1, dtype=np.float32) / SR
    pop1 = np.sin(2.0 * np.pi * np.cumsum(420.0 + 520.0 * (1.0 - np.exp(-t1 * 38.0))) / SR) * np.exp(-t1 * 24.0) * 0.46
    pop2 = np.sin(2.0 * np.pi * np.cumsum(560.0 + 620.0 * (1.0 - np.exp(-t1 * 38.0))) / SR) * np.exp(-t1 * 22.0) * 0.46
    place(out, pop1, 0.0)
    place(out, pop2, 0.82)
    return out


# --- Place All 18 Frame-Exact Foley & Gag Events onto SFX Bus ---
place(sfx, sfx_empty_wallet_puff(), 2.02, 0.85)       # "អស់លុយពេញថ្លៃ!"
place(sfx, sfx_price_katana_slash(True), 4.18, 0.95)  # "គាត់កាត់ថ្លៃអស់ពាក់កណ្តាល"
place(sfx, sfx_veggie_pop_trio(), 5.92, 0.88)         # "ម្ទេសជីថែមទៀត!"
place(sfx, sfx_scale_bell_ding(), 8.48, 0.88)         # "មួយម៉ឺនរៀលភ្លាម"
place(sfx, sfx_crisp_riel_rustle(), 9.55, 0.88)       # "អ្នកក៏ដកលុយឲ្យគ្រប់ចំនួន"
place(sfx, sfx_seller_jackpot_kaching(), 12.74, 0.92) # "អ្នកលក់អរឡើងញញឹមបិទមាត់មិនជិត!"
place(sfx, sfx_mom_boss_arrival(), 15.12, 0.92)       # "តែពេលម៉ែអ្នកចូលដល់តូបភ្លាម..."
place(sfx, sfx_ai_computer_scanner(), 16.88, 0.86)    # "ភ្នែកគាត់ស្កេនបន្លែដូចកុំព្យូទ័រ!"
place(sfx, sfx_scale_bell_ding(), 19.04, 0.72)        # "ឮមួយម៉ឺនភ្លាម"
place(sfx, sfx_price_katana_slash(True), 21.62, 1.00) # "ប្រាំពាន់រៀលភ្លាមៗ!" (f0649 chop!)
place(sfx, sfx_seller_head_shake(), 23.70, 0.86)      # "គ្រវីក្បាលមិនព្រមលក់"
place(sfx, sfx_oscar_spotlight(), 25.68, 0.90)        # "កម្រិតអូស្ការ..."
place(sfx, sfx_flipflop_step(1), 29.75, 0.86)         # Step 1
place(sfx, sfx_flipflop_step(2), 30.25, 0.88)         # Step 2
place(sfx, sfx_flipflop_step(3), 30.75, 0.92)         # Step 3 ("មិនទាន់បានបីជំហានផង")
place(sfx, sfx_seller_panic_call(), 31.22, 0.90)      # "អ្នកលក់ស្រែកហៅឲ្យត្រឡប់មកវិញភ្លាម!"
place(sfx, takhe_pluck(57, 0.55, grace=True), 33.16, 0.95)  # "តែសង្គ្រាមមិនទាន់ចប់ទេ..."
place(sfx, sfx_veggie_pop_trio(), 36.40, 0.88)        # "ម្ទេស ជី និងក្រូចឆ្មារ"
place(sfx, sfx_plastic_bag_grab(), 37.42, 0.90)       # "ដាក់ថង់"
place(sfx, sfx_sweet_auntie_charm(), 38.15, 0.88)     # "ហើយញញឹមផ្អែមថា..."
place(sfx, sfx_waterfall_tears(), 42.06, 0.92)        # "ងក់ក្បាលទាំងទឹកភ្នែក!"
place(sfx, sfx_grandmaster_gong(), 47.25, 0.92)       # "នេះហើយកំពូលវិជ្ជាផ្សារ!"
place(sfx, sfx_cta_pop_bloop(), 51.60, 0.88)          # "ចុចឡៃ និងខមិនប្រាប់ផង!"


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
