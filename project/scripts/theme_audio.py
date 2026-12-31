"""theme_audio.py — topic audio for «چرا کیبورد الفبایی نیست؟»
The attached music.mp3 is the background music: trimmed to the voice length (44.09 s), 2 s fade-out, ducked ~20 dB under narration
(≈14 dB in pauses). Paper/stop-motion sounds from the fixed audio_synth.py stay under the narration. The voice is never modified.
usage: python theme_audio.py <voice_48k.wav> <music.mp3> <out_mix.wav> [duration=44.09]
"""
import sys, math, subprocess, wave
import numpy as np
from audio_synth import *

DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 44.09
N = int(DUR * SR)

def read_wav_stereo(path):
    w = wave.open(path, 'rb'); assert w.getframerate() == SR
    d = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return d.reshape(-1, 2) if w.getnchannels() == 2 else np.stack([d, d], axis=1)

voice = read_wav_stereo(sys.argv[1])[:N]
if len(voice) < N: voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
vm = voice.mean(axis=1)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mus = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)[:N]
if len(mus) < N: mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus.copy()

win = int(0.04 * SR)
env = np.sqrt(np.convolve(vm.astype(np.float64) ** 2, np.ones(win) / win, mode='same') + 1e-10)
env_db = 20 * np.log10(env + 1e-9)
active = np.clip((env_db + 42) / 14, 0, 1)
dk = np.empty(N); d = 0.0
att = 1 - math.exp(-1 / (0.03 * SR)); rel = 1 - math.exp(-1 / (0.35 * SR))
for i in range(N):
    tgt = active[i]; d += (tgt - d) * (att if tgt > d else rel); dk[i] = d

rms_db = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
speech = active > 0.7; pause = active < 0.10
v_speech_db = rms_db(vm[speech])
m_speech_db = rms_db(mus.mean(axis=1)[speech])
m_pause_db = rms_db(mus.mean(axis=1)[pause])
g_speech = v_speech_db - 20.0 - m_speech_db
g_pause = v_speech_db - 14.0 - m_pause_db
print(f'voice speech RMS {v_speech_db:.2f} dB | music speech-window {m_speech_db:.2f} dB, pause-window {m_pause_db:.2f} dB')
print(f'music gain: speech {g_speech:.2f} dB, pause {g_pause:.2f} dB  (pause is {g_pause - g_speech:+.2f} dB vs speech)')
g_lin = 10 ** ((g_pause + (g_speech - g_pause) * dk) / 20)
fo = int(2.0 * SR)
fade = np.ones(N); fade[-fo:] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, fo)))
fi = int(0.35 * SR); fade[:fi] *= np.linspace(0, 1, fi)
mus_out = mus * (g_lin * fade)[:, None]

sfx = np.zeros(N); paper = np.zeros(N)
# beat cuts (feather wipes) + one ink dissolve
CUTS = [4.47, 7.57, 14.66, 18.73, 21.82, 23.80, 27.45, 32.28, 36.39, 38.69, 42.84]
for tc in CUTS:
    place(sfx, tc - 0.2, whoosh(0.55, 380, 3200, True, 0.26), 1.0)
    place(paper, tc - 0.25, paper_peel(0.4, 0.34), 1.0)
# soft impacts: key pops, stamp slam «محل بحث», E/R light, jam «گیر کرد», stamp «عمداً سخت»
for (t0, a) in [(2.80, 0.22), (3.34, 0.22), (3.86, 0.26), (18.14, 0.30), (19.31, 0.30), (22.90, 0.34), (24.24, 0.22), (24.50, 0.22), (25.92, 0.26), (30.36, 0.24), (33.90, 0.22), (37.49, 0.24), (41.66, 0.26)]:
    place(sfx, t0, impact(a), 1.0)
# keycap clicks at the two key-press moments in B1 + flying keys in B10
for t0 in [2.80, 2.92, 3.34, 3.46, 3.86, 39.80, 39.87, 39.94, 40.01, 40.08, 40.15, 40.22, 40.29, 40.36]:
    place(paper, t0, paper_flip_card(0.22), 1.0)
POPS = [0.0, 2.95, 3.10, 4.47, 4.60, 5.0, 6.05, 6.38, 7.57, 8.9, 9.72, 10.5, 11.30, 12.2, 13.30, 14.66, 15.77, 16.5, 17.44, 18.14, 18.73, 19.31, 20.5, 21.82, 22.90, 23.80, 24.24, 24.50, 25.92, 27.45, 28.0, 29.8, 30.36, 32.28, 32.80, 33.90, 35.09, 36.39, 37.49, 38.69, 39.5, 41.29, 41.66, 42.84, 43.14, 43.26, 43.5, 43.64]
for k, t0 in enumerate(POPS):
    place(paper, t0, paper_flip_card(0.28 * (1.0 if k % 2 == 0 else 0.85)), 1.0)
for t0 in [4.25, 7.3, 14.4, 18.5, 21.5, 23.6, 27.2, 32.0, 36.1, 38.4, 42.6]:
    place(paper, t0, paper_peel(0.28, 0.26), 1.0)
step = 1.0 / 12.0
for k in range(int(DUR / step)):
    if rng.random() < 0.5:
        place(paper, k * step, paper_sound(0.05, 0.8 + rng.random() * 0.6, 0.030 + 0.040 * rng.random()), 1.0)

def norm_peak(x, peak):
    x = x[:N] if len(x) >= N else np.pad(x, (0, N - len(x)))
    return x / (np.max(np.abs(x)) + 1e-9) * peak
sfx_n = norm_peak(sfx, 0.44); pap_n = norm_peak(paper, 0.40)
duck_s = 1.0 - 0.38 * dk; duck_p = 1.0 - 0.35 * dk
mix = voice.astype(np.float64) + mus_out + (sfx_n * 0.85 * duck_s)[:, None] + (pap_n * 0.90 * duck_p)[:, None]
mix = np.tanh(mix * 1.05) / 1.05
mix = mix * 1.13   # master trim: measured -15.1 LUFS → -14 LUFS
fi2, fo2 = int(0.02 * SR), int(0.06 * SR)
mix[:fi2] *= np.linspace(0, 1, fi2)[:, None]; mix[-fo2:] *= np.linspace(1, 0, fo2)[:, None]
pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
wf = wave.open(sys.argv[3], 'wb'); wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes()); wf.close()
m_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[speech]) ** 2)) + 1e-12)
p_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[pause]) ** 2)) + 1e-12)
print(f'after gains: music in speech {m_only_db:.2f} dB RMS (voice {v_speech_db:.2f} → {v_speech_db - m_only_db:.1f} dB below), in pauses {p_only_db:.2f} dB ({v_speech_db - p_only_db:.1f} dB below)')
print('mix written', sys.argv[3], 'len', DUR)
