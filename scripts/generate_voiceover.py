import asyncio
import edge_tts
import time
import os
import subprocess

lines = [
    ("s1", "Welcome to ANGARAK, the next-generation planetary exploration system.", "+10%"),
    ("s2", "Explore Mars in full 3D, navigating orbital terrain with verified data.", "+10%"),
    ("s3", "Inspect high-resolution topography, surface slope, and evidence grades.", "+10%"),
    ("s4", "Plan evidence-aware traverse routes with multi-criteria pathfinding.", "+10%"),
    ("s5", "Discover authentic scientific targets across Mount Sharp.", "+10%"),
    ("s6", "Replay Curiosity's historic traverse with ground-truth mission telemetry.", "+10%"),
    ("s7", "Simulate crewed surface missions with real-time terrain locomotion.", "+10%"),
    ("s8", "Every metric backed by traceable, verified planetary records.", "+10%"),
    ("s9", "ANGARAK. Every step on Mars. Mapped. Measured. Mission ready. Visit angarak dot vercel dot app.", "+10%"),
]

def fallback_sapi(tag, text):
    ps_cmd = f"""
    Add-Type -AssemblyName System.Speech;
    $s = New-Object System.Speech.Synthesis.SpeechSynthesizer;
    $s.SelectVoice('Microsoft David Desktop');
    $s.Rate = 3;
    $s.SetOutputToWaveFile('demo-output/audio/{tag}.wav');
    $s.Speak('{text}');
    $s.Dispose();
    """
    subprocess.run(["powershell", "-Command", ps_cmd], check=True)

async def generate_all():
    os.makedirs("demo-output/audio", exist_ok=True)
    voice = "en-US-ChristopherNeural"
    for tag, text, rate in lines:
        out_mp3 = f"demo-output/audio/{tag}.mp3"
        try:
            print(f"Generating {tag} via edge-tts...")
            communicate = edge_tts.Communicate(text, voice, rate=rate)
            await communicate.save(out_mp3)
            print(f"Success: {tag}")
            await asyncio.sleep(1.2) # Avoid rate limit
        except Exception as e:
            print(f"edge-tts failed for {tag}: {e}. Using SAPI fallback...")
            fallback_sapi(tag, text)

if __name__ == "__main__":
    asyncio.run(generate_all())
