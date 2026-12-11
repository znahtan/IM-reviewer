# IM-reviewer

An anime-themed practice reviewer for the **IM/DB Final Comprehensive Exam**: 95 questions worth 119 points, in one HTML file that works offline.

**▶ Open it online:** https://znahtan.github.io/IM-reviewer/

Or download [`index.html`](index.html) and open it in any browser. Nothing to install.

## Features

- **7 topics:** Intro to DB, ERD, EERD, ERD/EERD to RDM, Normalization, SQL, and About the Subject. Practice one topic or all of them mixed.
- **Session length:** Quick 10, Practice 20, Challenge 40, or all questions, shuffled every round.
- **Learn by retrying:** a wrong answer shows the correct one, and you must answer it again before moving on. Answer choices are reshuffled on every retry.
- **Grid questions in the exam's format:** matching and true/false grids are a single question, worth **1 point per row**. Retrying a grid shuffles its rows and columns.
- **Missed-questions list** and progress are saved in your browser.
- **Voice and sounds:** an anime-girl voice (Japanese, with English subtitles) reacts to your answers, e.g. "Good boy!" and "Hmmp!". Turn it on or off with **🔊 Voice**.
- **Background audio:** mute it with **🎧 BG** and set the volume with the slider. It loops and remembers where you left off.

## Project layout

```
index.html               Ready-to-use reviewer (built file, everything embedded)
build.py                 Rebuilds index.html from the sources below
src/
  template.html          Base theme and quiz engine
  build_page.py          Question bank and answer key, plus page text
  voice_lines.json       Voice lines (Japanese + English subtitle)
  patches/
    grid.py              Grid questions, per-row scoring, shuffle on retry
    voice.py             Voice lines and sound effects
    bgm.py               Background audio with mute and volume
assets/audio/
  voice/*.mp3            Voice clips (Microsoft Nanami neural voice)
  bgm.mp3                Background audio (64 kbps)
tools/
  make_voice.py          Regenerates the voice clips from voice_lines.json
```

## Editing

**Questions:** edit `src/build_page.py`, then run:

```
python build.py
```

- `tf(...)` adds a true/false question.
- `add(...)` adds a multiple-choice question. A list of answers makes it "select all that apply".
- `grid(...)` adds a matching or true/false grid.

**Voice lines:** edit `src/voice_lines.json`, then run:

```
pip install edge-tts
python tools/make_voice.py
python build.py
```

## Updating the live site

The site is published from the `gh-pages` branch. After pushing changes to `main`, update the site with:

```
git push origin main:gh-pages
```

## Answer key note

The answers come from a graded attempt of the exam. Items scored 1/1 use the answer that was picked. Items scored 0/1 were corrected from the course material (Hoffer's *Modern Database Management*), so double-check any you're unsure of.
