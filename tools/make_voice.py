"""Regenerate the voice clips in assets/audio/voice from js/voice-lines.js.

Needs:  pip install edge-tts   (uses Microsoft's free neural voices; needs internet)
Usage:  python tools/make_voice.py
"""
import asyncio, json, os, re
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE, RATE, PITCH = "ja-JP-NanamiNeural", "+8%", "+18Hz"

async def main():
    text = open(os.path.join(ROOT, "js", "voice-lines.js"), encoding="utf-8").read()
    lines = json.loads(re.search(r"const LINES = (\{.*\});", text, re.S).group(1))
    out = os.path.join(ROOT, "assets", "audio", "voice")
    os.makedirs(out, exist_ok=True)
    for kind, items in lines.items():
        for i, (ja, en) in enumerate(items):
            path = os.path.join(out, f"{kind}{i}.mp3")
            await edge_tts.Communicate(ja, VOICE, rate=RATE, pitch=PITCH).save(path)
            print(path, "-", en)

asyncio.run(main())
