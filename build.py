"""Build index.html: template theme + question bank + grid questions + voice + background music.

Usage:  python build.py
"""
import os, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(ROOT, "index.html")

steps = [
    [os.path.join(SRC, "build_page.py"), os.path.join(SRC, "template.html"), OUT],  # questions + page text
    [os.path.join(SRC, "patches", "grid.py"), OUT],   # grid (matching) questions, 1 point per row
    [os.path.join(SRC, "patches", "voice.py"), OUT],  # Nanami voice lines + sound effects
    [os.path.join(SRC, "patches", "bgm.py"), OUT],    # background audio with mute + volume
]
for step in steps:
    subprocess.run([sys.executable, *step], check=True)
print(f"Built {OUT} ({os.path.getsize(OUT) // 1024} KB)")
