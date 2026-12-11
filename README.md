# IM-reviewer

An anime-themed practice reviewer for the **IM/DB Final Comprehensive Exam**: 95 questions worth 119 points.

**▶ Open it online:** https://znahtan.github.io/IM-reviewer/

To use it offline, download the repo (Code → Download ZIP), unzip it, and open `index.html`. Keep the folders together, because the page loads its CSS, JS, image and audio from them.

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
index.html                 Page structure (home, quiz, results)
css/
  style.css                All styling (theme, layout, grid table, voice subtitle, audio controls)
js/
  questions.js             Question bank and answer key - edit questions here
  voice-lines.js           Voice lines (Japanese + English subtitle)
  app.js                   Quiz engine, scoring, grid questions, voice/SFX, background audio
assets/
  img/mascot.jpg           Mascot picture
  audio/voice/*.mp3        Voice clips (Microsoft Nanami neural voice)
  audio/bgm.mp3            Background audio (streams in, 64 kbps)
tools/
  make_voice.py            Regenerates the voice clips from js/voice-lines.js
```

## Editing

**Questions:** edit `js/questions.js`. Each line is one question.

- **Choice question:** `{"id": 1, "module": 1, "q": "Question?", "a": ["choice A", "choice B"], "correct": [0]}`
  - `correct` holds the index (or indexes) of the right choices, counting from 0.
  - More than one index makes it a "select N" question.
- **Grid question:** `{"id": 9, "module": 2, "type": "grid", "q": "...", "cols": ["True", "False"], "rows": [["statement", 0]]}`
  - Each row is `[statement, index of the correct column]`.
  - Each row is worth 1 point.
- **`module`:**

  | Number | Topic |
  |---|---|
  | 1 | Intro to DB |
  | 2 | ERD |
  | 3 | EERD |
  | 4 | ERD/EERD to RDM |
  | 5 | Normalization |
  | 6 | SQL |
  | 7 | About the Subject |

- Keep every `id` unique.

**Voice lines:** edit `js/voice-lines.js`, then regenerate the clips:

```
pip install edge-tts
python tools/make_voice.py
```

**Style:** edit `css/style.css`. The colors are at the top in `:root`.

## Updating the live site

The site is published from the `gh-pages` branch. After pushing changes to `main`, update the site with:

```
git push origin main:gh-pages
```

## Answer key note

The answers come from a graded attempt of the exam. Items scored 1/1 use the answer that was picked. Items scored 0/1 were corrected from the course material (Hoffer's *Modern Database Management*), so double-check any you're unsure of.
