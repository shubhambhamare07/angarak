import numpy as np
import wave
import subprocess
import os

FFMPEG = r"C:\Users\Shubham\AppData\Local\Programs\Python\Python312\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"

SAMPLE_RATE = 44100
TOTAL_DURATION = 25.00
TOTAL_SAMPLES = int(SAMPLE_RATE * TOTAL_DURATION)

# 1. Synthesize Cinematic Soundtrack
t = np.linspace(0, TOTAL_DURATION, TOTAL_SAMPLES, endpoint=False)

# Ethereal space synth drone (D minor: D2=73.42Hz, A2=110Hz, F3=174.61Hz)
drone_d = 0.18 * np.sin(2 * np.pi * 73.42 * t)
drone_a = 0.14 * np.sin(2 * np.pi * 110.00 * t + 0.5)
drone_f = 0.09 * np.sin(2 * np.pi * 174.61 * t + 1.2)
drone_sub = 0.25 * np.sin(2 * np.pi * 36.71 * t) # Sub-bass 36Hz

# Shimmer modulation (slow 0.2 Hz LFO)
lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t)
shimmer = 0.05 * np.sin(2 * np.pi * 440.0 * t) * lfo + 0.04 * np.sin(2 * np.pi * 554.37 * t) * lfo

# Subtle telemetry pulse every 1.0 second
pulse_train = np.zeros(TOTAL_SAMPLES)
pulse_len = int(SAMPLE_RATE * 0.08) # 80ms pulse
pulse_wave = np.sin(2 * np.pi * 880.0 * np.linspace(0, 0.08, pulse_len)) * np.exp(-np.linspace(0, 5, pulse_len))
for sec in range(1, 22):
    idx = int(sec * SAMPLE_RATE)
    if idx + pulse_len < TOTAL_SAMPLES:
        pulse_train[idx:idx+pulse_len] += pulse_wave * 0.06

# Cinematic Impact Boom at 22.2 seconds (Final Brand Reveal)
boom = np.zeros(TOTAL_SAMPLES)
boom_start = int(22.1 * SAMPLE_RATE)
boom_len = int(2.5 * SAMPLE_RATE)
if boom_start + boom_len <= TOTAL_SAMPLES:
    t_boom = np.linspace(0, 2.5, boom_len)
    # Frequency drop from 80Hz down to 25Hz with exponential decay
    freq_sweep = 80.0 * np.exp(-t_boom * 1.8) + 25.0
    boom_wave = np.sin(2 * np.pi * freq_sweep * t_boom) * np.exp(-t_boom * 1.2) * 0.45
    boom[boom_start:boom_start+boom_len] += boom_wave

# Scene Transition Whoosh risers (subtle sweeps before transitions at 2s, 5s, 8s, 11s, 13s, 16s, 20s)
transitions = [2.0, 5.0, 8.0, 11.0, 13.0, 16.0, 20.0, 22.0]
whoosh = np.zeros(TOTAL_SAMPLES)
w_len = int(0.35 * SAMPLE_RATE)
for tr in transitions:
    st = int((tr - 0.35) * SAMPLE_RATE)
    if st >= 0 and st + w_len < TOTAL_SAMPLES:
        t_w = np.linspace(0, 0.35, w_len)
        noise = np.random.uniform(-1, 1, w_len) * np.linspace(0, 1, w_len)**2 * 0.04
        whoosh[st:st+w_len] += noise

# Combine music bed
music_mix = drone_d + drone_a + drone_f + drone_sub + shimmer + pulse_train + boom + whoosh
# Fade in 0.5s, fade out 0.8s
fade_in = np.minimum(1.0, np.linspace(0, 2.0, TOTAL_SAMPLES))
fade_out = np.minimum(1.0, (TOTAL_DURATION - t) / 0.8)
music_mix = music_mix * fade_in * fade_out

# Normalize music
music_mix = music_mix / np.max(np.abs(music_mix)) * 0.32

# Save music WAV
music_int16 = (music_mix * 32767).astype(np.int16)
with wave.open("demo-output/music_bed.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    wf.writeframes(music_int16.tobytes())

print("music_bed.wav generated successfully.")

# 2. Process Voiceover Audio Tracks & Align with Storyboard
# Timings for each scene:
vo_schedule = [
    # (tag, start_time, max_duration)
    ("s1", 0.15, 1.70),
    ("s2", 2.15, 2.65),
    ("s3", 5.15, 2.65),
    ("s4", 8.15, 2.65),
    ("s5", 11.15, 1.70),
    ("s6", 13.15, 2.65),
    ("s7", 16.15, 3.65),
    ("s8", 20.15, 1.70),
    ("s9", 22.15, 2.65),
]

master_vo = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

for tag, start_sec, max_dur in vo_schedule:
    in_mp3 = f"demo-output/audio/{tag}.mp3"
    trimmed_wav = f"demo-output/audio/{tag}_trimmed.wav"
    
    # Trim silence and speed up slightly if needed using ffmpeg
    cmd = [
        FFMPEG, "-y", "-i", in_mp3,
        "-af", "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=1:stop_threshold=-40dB:stop_duration=0.08,atempo=1.05",
        "-ar", str(SAMPLE_RATE), "-ac", "1",
        trimmed_wav
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    # Read samples
    with wave.open(trimmed_wav, "rb") as wf:
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)
        samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    
    # Check duration limit
    max_samples = int(max_dur * SAMPLE_RATE)
    if len(samples) > max_samples:
        samples = samples[:max_samples]
        # Apply smooth 50ms fade out to prevent clicks
        f_samples = int(0.05 * SAMPLE_RATE)
        samples[-f_samples:] *= np.linspace(1, 0, f_samples)
    
    start_idx = int(start_sec * SAMPLE_RATE)
    end_idx = start_idx + len(samples)
    if end_idx <= TOTAL_SAMPLES:
        master_vo[start_idx:end_idx] += samples * 0.88
    print(f"Placed {tag} at {start_sec:.2f}s (duration: {len(samples)/SAMPLE_RATE:.2f}s)")

# Save Master Voiceover
vo_int16 = (np.clip(master_vo, -1.0, 1.0) * 32767).astype(np.int16)
with wave.open("demo-output/voiceover_master.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    wf.writeframes(vo_int16.tobytes())

print("voiceover_master.wav generated successfully.")

# 3. Final Master Audio Mix: Music + Voiceover + Audio Ducking
# When VO is active, duck music by 4dB
vo_envelope = np.abs(master_vo)
# Smooth envelope with moving average
window_size = int(0.15 * SAMPLE_RATE)
kernel = np.ones(window_size) / window_size
smoothed_env = np.convolve(vo_envelope, kernel, mode="same")
ducking = 1.0 - np.clip(smoothed_env * 2.5, 0.0, 0.45) # Duck up to 45%

final_audio = master_vo * 0.95 + music_mix * ducking * 0.75
final_audio = np.clip(final_audio, -0.98, 0.98)

final_int16 = (final_audio * 32767).astype(np.int16)
with wave.open("demo-output/ANGARAK_DEMO_AUDIO_MASTER.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    wf.writeframes(final_int16.tobytes())

print("\n=== Master Audio Mix Complete: demo-output/ANGARAK_DEMO_AUDIO_MASTER.wav ===")
