// IM/DB Final Exam Reviewer - quiz engine, grid questions, voice and background audio.
'use strict';
const STORE = 'imdb_finals_roshidere_v1';
const $ = id => document.getElementById(id);
const labels = {
  all: 'All Chapters',
  1: 'Chapter 1 · Introduction to DB',
  2: 'Chapter 2 · ERD / Modeling data',
  3: 'Chapter 3 · EERD',
  4: 'Chapter 4 · ERD/EERD to RDM',
  5: 'Chapter 4B · Normalization',
  6: 'SQL · Queries & commands',
  7: 'About the Subject · Class rules',
  review: 'Previously Missed'
};
const tags = {
  "1": "CHAPTER 1",
  "2": "CHAPTER 2",
  "3": "CHAPTER 3",
  "4": "CHAPTER 4",
  "5": "CHAPTER 4B",
  "6": "SQL",
  "7": "ABOUT THE SUBJECT"
};
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let filter = 'all',
  lengthMode = 'all',
  state = 'active',
  session = null,
  wrongBank = new Set(),
  stats = {
    rounds: 0,
    lastAccuracy: null
  },
  current = null,
  optionOrder = [],
  selected = new Set(),
  advanceTimer = null,
  view = 'home';
const randomOrder = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const Q = new Map(DATA.map(q => [q.id, q]));
let gridSel = {},
  gridRows = [],
  gridCols = [];

function drawGridQ() {
  const q = current,
    n = session.index + 1,
    total = session.ids.length;
  const attempt = (session.tries[q.id] || 0) + 1;
  $('progressText').textContent = `Question ${n} of ${total}`;
  $('progressFill').style.width = 100 * (n - 1) / total + '%';
  $('progressTrack').setAttribute('aria-valuenow', String(Math.round(100 * (n - 1) / total)));
  $('qModule').textContent = tags[q.module];
  $('attemptLabel').textContent = attempt === 1 ? 'FIRST ATTEMPT' : `ATTEMPT ${attempt}`;
  $('typeBadge').textContent = `GRID · ${q.rows.length} ROWS`;
  $('questionText').textContent = q.q;
  $('instruction').textContent = 'Pick one answer in every row, then press “Check my answers”.';
  $('quizSubheading').textContent = labels[session.filter] + ' · ' + total + ' question' + (total !== 1 ? 's' : '');
  $('submitRow').hidden = false;
  $('feedback').hidden = true;
  drawGrid();
  updateQuizStats();
}

function drawGrid() {
  const q = current,
    area = $('options');
  area.replaceChildren();
  const ro = gridRows.length ? gridRows : q.rows.map((_, i) => i),
    co = gridCols.length ? gridCols : q.cols.map((_, i) => i);
  const wrap = document.createElement('div');
  wrap.className = 'gridWrap';
  const t = document.createElement('table');
  t.className = 'gridTable';
  const thead = document.createElement('thead'),
    hr = document.createElement('tr');
  hr.append(document.createElement('th'));
  co.forEach(ci => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = q.cols[ci];
    hr.append(th);
  });
  thead.append(hr);
  t.append(thead);
  const tb = document.createElement('tbody');
  ro.forEach(r => {
    const [text, ans] = q.rows[r];
    const tr = document.createElement('tr');
    if (state !== 'active') tr.className = gridSel[r] === ans ? 'rowRight' : 'rowWrong';
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = text;
    tr.append(th);
    co.forEach(ci => {
      const c = q.cols[ci],
        td = document.createElement('td'),
        b = document.createElement('button');
      b.type = 'button';
      b.className = 'gridDot';
      b.setAttribute('aria-label', c + ', response for ' + text);
      const on = gridSel[r] === ci;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) b.classList.add('on');
      if (state !== 'active') {
        b.disabled = true;
        if (ci === ans) b.classList.add('ans');
        else if (on) b.classList.add('bad');
      } else b.addEventListener('click', () => {
        gridSel[r] = ci;
        if (typeof sfx !== 'undefined') sfx.click();
        drawGrid();
      });
      td.append(b);
      tr.append(td);
    });
    tb.append(tr);
  });
  t.append(tb);
  wrap.append(t);
  area.append(wrap);
  const done = Object.keys(gridSel).length;
  $('selectCounter').textContent = `${done}/${q.rows.length} rows answered`;
  $('checkBtn').disabled = state !== 'active' || done !== q.rows.length;
}

function shuffleNew(n, prev) {
  const base = prev.length ? prev : [...Array(n).keys()];
  let o = base;
  for (let k = 0; k < 12 && n > 1; k++) {
    o = randomOrder([...Array(n).keys()]);
    if (o.join() !== base.join()) break;
  }
  return o;
}
const ptsOf = id => {
  const q = Q.get(id);
  return q && q.type === 'grid' ? q.rows.length : 1;
};
const totalPts = ids => ids.reduce((s, id) => s + ptsOf(id), 0);

function load() {
  try {
    let data = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!data || typeof data !== 'object') return;
    wrongBank = new Set((data.wrongBank || []).filter(id => Q.has(id)));
    if (data.stats && typeof data.stats === 'object') {
      stats.rounds = Number.isFinite(data.stats.rounds) ? data.stats.rounds : 0;
      stats.lastAccuracy = Number.isFinite(data.stats.lastAccuracy) ? data.stats.lastAccuracy : null;
    }
    const x = data.session;
    if (x && ['all', '1', '2', '3', '4', '5', '6', '7', 'review'].includes(x.filter) && Array.isArray(x.ids) && x.ids.length && x.ids.length <= DATA.length && x.ids.every(id => Q.has(id)) && (x.pts === undefined || Number.isFinite(x.pts)) && Number.isInteger(x.index) && x.index >= 0 && x.index <= x.ids.length) {
      session = {
        ...x,
        first: x.first || 0,
        misses: x.misses || 0,
        tries: x.tries || {},
        failedIds: x.failedIds || [],
        done: !!x.done
      };
    }
  } catch (e) {
    /* Browser storage may be unavailable for local files. */ }
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({
      wrongBank: [...wrongBank],
      stats,
      session
    }));
  } catch (e) {
    /* In-memory practice still works. */ }
}

function show(name) {
  view = name;
  ['home', 'quiz', 'end'].forEach(k => $(k + 'View').hidden = k !== name);
  $('homeTop').hidden = name === 'home';
  if (name === 'home') {
    updateHome();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
  if (name === 'quiz') updateQuizStats();
}

function countAvailable() {
  return filter === 'review' ? wrongBank.size : filter === 'all' ? DATA.length : DATA.filter(q => String(q.module) === filter).length;
}

function updateHome() {
  $('statBank').textContent = wrongBank.size;
  $('statRounds').textContent = stats.rounds;
  $('statAccuracy').textContent = stats.lastAccuracy === null ? '—' : stats.lastAccuracy + '%';
  $('reviewChoice').disabled = !wrongBank.size;
  $('reviewSmall').textContent = `Practice your mistakes · ${wrongBank.size} saved`;
  $('clearBank').disabled = !wrongBank.size;
  const avail = countAvailable(),
    n = lengthMode === 'all' ? avail : Math.min(avail, Number(lengthMode));
  $('startInfo').textContent = n ? `${n} shuffled question${n!==1?'s':''} ready` : 'No questions to review yet';
  $('startBtn').disabled = n === 0;
  const resumable = session && !session.done && session.index < session.ids.length;
  $('resumeBanner').hidden = !resumable;
  if (resumable) $('resumeText').textContent = `Continue ${labels[session.filter]} · ${session.index} of ${session.ids.length} completed`;
}

function chooseFilter(v) {
  if (v === 'review' && !wrongBank.size) return;
  filter = v;
  document.querySelectorAll('.moduleChoice').forEach(b => {
    const yes = b.dataset.filter === v;
    b.classList.toggle('active', yes);
    b.setAttribute('aria-pressed', yes ? 'true' : 'false');
  });
  updateHome();
}

function chooseLength(v) {
  lengthMode = v;
  document.querySelectorAll('.pillBtn').forEach(b => b.classList.toggle('active', b.dataset.length === v));
  updateHome();
}

function cancelAdvance() {
  if (advanceTimer !== null) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
}

function start(newFilter = filter, newLength = lengthMode) {
  cancelAdvance();
  let pool = DATA.filter(q => newFilter === 'review' ? wrongBank.has(q.id) : newFilter === 'all' || String(q.module) === newFilter);
  if (!pool.length) {
    show('home');
    return;
  }
  let order = randomOrder(pool.map(q => q.id));
  if (newLength !== 'all') order = order.slice(0, Number(newLength));
  sfx.start();
  session = {
    filter: newFilter,
    lengthMode: newLength,
    ids: order,
    index: 0,
    tries: {},
    first: 0,
    misses: 0,
    failedIds: [],
    started: Date.now(),
    done: false
  };
  save();
  loadQuestion();
}

function loadQuestion() {
  cancelAdvance();
  if (!session) {
    show('home');
    return;
  }
  if (session.index >= session.ids.length) {
    finish();
    return;
  }
  current = Q.get(session.ids[session.index]);
  if (!current) {
    show('home');
    return;
  }
  optionOrder = current.type === 'grid' ? [] : randomOrder(current.a.map((_, i) => i));
  selected = new Set();
  gridSel = {};
  gridRows = [];
  gridCols = [];
  state = 'active';
  draw();
  show('quiz');
}

function draw() {
  if (current.type === 'grid') {
    drawGridQ();
    return;
  }
  const q = current,
    n = session.index + 1,
    total = session.ids.length,
    correct = q.correct.length;
  const attempt = (session.tries[q.id] || 0) + 1;
  $('progressText').textContent = `Question ${n} of ${total}`;
  $('progressFill').style.width = 100 * (n - 1) / total + '%';
  $('progressTrack').setAttribute('aria-valuenow', String(Math.round(100 * (n - 1) / total)));
  $('qModule').textContent = tags[q.module];
  $('attemptLabel').textContent = attempt === 1 ? 'FIRST ATTEMPT' : `ATTEMPT ${attempt}`;
  $('typeBadge').textContent = correct === 1 ? 'SELECT ONE' : `SELECT ${correct}`;
  $('questionText').textContent = q.q;
  $('instruction').textContent = correct === 1 ? 'Choose the best answer. A correct choice will take you to the next question.' : `Select exactly ${correct} correct answers, then press “Check my answers”.`;
  $('quizSubheading').textContent = labels[session.filter] + ' · ' + total + ' question' + (total !== 1 ? 's' : '');
  $('submitRow').hidden = correct === 1;
  $('feedback').hidden = true;
  drawChoices();
  updateQuizStats();
}

function drawChoices() {
  if (current.type === 'grid') {
    drawGrid();
    return;
  }
  const area = $('options');
  area.replaceChildren();
  const q = current;
  optionOrder.forEach((i, pos) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'option';
    b.setAttribute('aria-pressed', selected.has(i) ? 'true' : 'false');
    if (selected.has(i)) b.classList.add('selected');
    if (state !== 'active') {
      b.disabled = true;
      if (q.correct.includes(i)) b.classList.add('rightChoice');
      else if (selected.has(i)) b.classList.add('wrongChoice');
    }
    const key = document.createElement('span');
    key.className = 'letter';
    key.textContent = letters[pos] || String(pos + 1);
    const answer = document.createElement('span');
    answer.className = 'optionLabel';
    answer.textContent = q.a[i];
    b.append(key, answer);
    b.addEventListener('click', () => pick(i));
    area.append(b);
  });
  $('selectCounter').textContent = `${selected.size}/${current.correct.length} chosen`;
  $('checkBtn').disabled = state !== 'active' || selected.size !== current.correct.length;
}

function pick(i) {
  if (state !== 'active') return;
  const required = current.correct.length;
  if (required === 1) {
    selected = new Set([i]);
    judge();
    return;
  }
  if (selected.has(i)) selected.delete(i);
  else if (selected.size < required) selected.add(i);
  else return;
  sfx.click();
  drawChoices();
}

function judge() {
  const G = current.type === 'grid';
  if (!session || state !== 'active' || (G ? Object.keys(gridSel).length !== current.rows.length : selected.size !== current.correct.length)) return;
  const ok = G ? current.rows.every((r, i) => gridSel[i] === r[1]) : current.correct.every(i => selected.has(i));
  if (!session.tries[current.id]) {
    const got = G ? current.rows.filter((r, i) => gridSel[i] === r[1]).length : (ok ? 1 : 0);
    session.pts = (session.pts || 0) + got;
    session.lastGot = got;
  } else session.lastGot = null;
  if (ok) {
    sfx.right();
    state = 'correct';
    if (!session.tries[current.id]) session.first++;
    if (session.filter === 'review' && !session.tries[current.id]) wrongBank.delete(current.id);
    session.index++;
    save();
    drawChoices();
    renderFeedback(true);
    updateQuizStats();
    advanceTimer = setTimeout(loadQuestion, soundOn ? 1500 : 1050);
  } else {
    sfx.wrong();
    state = 'wrong';
    session.misses++;
    session.tries[current.id] = (session.tries[current.id] || 0) + 1;
    if (!session.failedIds.includes(current.id)) session.failedIds.push(current.id);
    wrongBank.add(current.id);
    save();
    drawChoices();
    renderFeedback(false);
    updateQuizStats();
  }
}

function renderFeedback(ok) {
  const el = $('feedback');
  el.replaceChildren();
  el.hidden = false;
  el.className = 'feedback' + (ok ? ' good' : '');
  const heading = document.createElement('div');
  heading.className = 'feedbackTitle';
  heading.textContent = ok ? '✓ Perfect! On to the next question...' : '♡ Not quite! Read the answer and try again.';
  if (current.type === 'grid' && session.lastGot != null) {
    const sc = document.createElement('div');
    sc.className = 'feedbackTitle';
    sc.style.fontSize = '13px';
    sc.textContent = '🎀 Grid score: ' + session.lastGot + ' / ' + current.rows.length + ' points (1 point per row)';
    el.append(sc);
  }
  const desc = document.createElement('p');
  desc.textContent = ok ? 'Nice work! The next question is coming up.' : 'Here ' + ((current.type === 'grid' || current.correct.length > 1) ? 'are the correct answers' : 'is the correct answer') + ' from your IM/DB answer key:';
  el.append(heading, desc);
  if (!ok) {
    (current.type === 'grid' ? current.rows.map((r, i) => (gridSel[i] === r[1] ? '✓ ' : '✗ ') + r[0] + '  →  ' + current.cols[r[1]]) : current.correct.map(i => '✓ ' + current.a[i])).forEach(txt => {
      const div = document.createElement('div');
      div.className = 'correctAnswer';
      div.textContent = txt;
      el.append(div);
    });
    const retry = document.createElement('button');
    retry.className = 'primary';
    retry.type = 'button';
    retry.textContent = '↻ Retry this question';
    retry.addEventListener('click', retryQuestion);
    el.append(retry);
    retry.focus({
      preventScroll: true
    });
  } else {
    const btn = document.createElement('button');
    btn.className = 'ghost';
    btn.textContent = 'Next now →';
    btn.type = 'button';
    btn.addEventListener('click', loadQuestion);
    el.append(btn);
  }
}

function retryQuestion() {
  if (state !== 'wrong') return;
  if (current.type === 'grid') {
    gridSel = {};
    gridRows = shuffleNew(current.rows.length, gridRows);
    gridCols = shuffleNew(current.cols.length, gridCols);
    state = 'active';
    draw();
    $('questionText').scrollIntoView({
      block: 'start',
      behavior: 'smooth'
    });
    return;
  }
  const previous = optionOrder.join(',');
  for (let k = 0; k < 10; k++) {
    optionOrder = randomOrder(current.a.map((_, i) => i));
    if (optionOrder.join(',') !== previous) break;
  }
  selected = new Set();
  state = 'active';
  draw();
  $('questionText').scrollIntoView({
    block: 'start',
    behavior: 'smooth'
  });
}

function updateQuizStats() {
  if (!session) return;
  $('statCompleted').textContent = `${session.index} / ${session.ids.length}`;
  $('statFirst').textContent = (session.pts || 0) + ' / ' + totalPts(session.ids);
  $('statMistakes').textContent = String(session.misses);
  $('sessionTopic').textContent = labels[session.filter];
  $('sessionDetail').innerHTML = `<b>${Math.round(session.index/session.ids.length*100)}%</b> completed · ${session.ids.length-session.index} to go.`;
}

function rain() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#a0dcf2', '#f5a9ca', '#b1afe9', '#fff2a9'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('span');
    p.className = 'confetti';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = 1.8 + Math.random() * 2.2 + 's';
    p.style.animationDelay = Math.random() * .55 + 's';
    document.body.append(p);
    setTimeout(() => p.remove(), 4600);
  }
}

function finish() {
  cancelAdvance();
  if (!session || session.done) return;
  session.done = true;
  stats.rounds++;
  stats.lastAccuracy = Math.round(100 * (session.pts || 0) / totalPts(session.ids));
  save();
  $('endTotal').textContent = (session.pts || 0) + ' / ' + totalPts(session.ids);
  $('endAccuracy').textContent = stats.lastAccuracy + '%';
  $('endMisses').textContent = session.misses;
  const secs = Math.floor((Date.now() - session.started) / 1000);
  $('endExtra').textContent = `Time: ${Math.floor(secs/60)}m ${secs%60}s · ${wrongBank.size} question${wrongBank.size===1?'':'s'} in your missed list`;
  $('endReview').disabled = wrongBank.size === 0;
  show('end');
  rain();
  sfx.end();
}

function exitQuiz() {
  cancelAdvance();
  save();
  show('home');
}

function resume() {
  if (!session || session.done) {
    show('home');
    return;
  }
  loadQuestion();
}

function clearBank() {
  if (!wrongBank.size) return;
  if (!confirm('Clear your missed-question list? You can keep doing normal quizzes.')) return;
  wrongBank.clear();
  save();
  if (filter === 'review') chooseFilter('all');
  else updateHome();
}

function resetAll() {
  if (!confirm('Erase all saved IM/DB Finals quiz progress and missed questions on this browser?')) return;
  cancelAdvance();
  wrongBank.clear();
  stats = {
    rounds: 0,
    lastAccuracy: null
  };
  session = null;
  save();
  chooseFilter('all');
  chooseLength('all');
  show('home');
}
$('moduleGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-filter]');
  if (b) chooseFilter(b.dataset.filter);
});
$('lengthControls').addEventListener('click', e => {
  const b = e.target.closest('[data-length]');
  if (b) chooseLength(b.dataset.length);
});
$('startBtn').addEventListener('click', () => start());
$('resumeBtn').addEventListener('click', resume);
$('exitQuiz').addEventListener('click', exitQuiz);
$('homeTop').addEventListener('click', exitQuiz);
$('checkBtn').addEventListener('click', judge);
$('clearBank').addEventListener('click', clearBank);
$('resetAll').addEventListener('click', resetAll);
$('restartBtn').addEventListener('click', () => start(session?.filter === 'review' && !wrongBank.size ? 'all' : (session?.filter || 'all'), session?.lengthMode || lengthMode));
$('endReview').addEventListener('click', () => start('review', 'all'));
$('endHome').addEventListener('click', () => show('home'));
document.addEventListener('keydown', e => {
  if (view !== 'quiz' || state !== 'active' || e.altKey || e.ctrlKey || e.metaKey || e.target?.tagName === 'INPUT') return;
  const n = Number(e.key);
  if (Number.isInteger(n) && n >= 1 && n <= optionOrder.length) {
    e.preventDefault();
    pick(optionOrder[n - 1]);
  }
  if (e.key === 'Enter' && (current.type === 'grid' ? Object.keys(gridSel).length === current.rows.length : current.correct.length > 1 && selected.size === current.correct.length)) {
    e.preventDefault();
    judge();
  }
});
/* ---- Anime-girl voice (Nanami neural clips, embedded) + sparkle SFX ---- */
const SFX_KEY = 'imdb_finals_sound_v1';
let soundOn = true;
try {
  soundOn = localStorage.getItem(SFX_KEY) !== 'off';
} catch (e) {}
let actx = null,
  curAudio = null;
const CLIPS = Object.fromEntries(Object.entries(LINES).flatMap(([k, arr]) => arr.map((_, i) => [k + i, 'assets/audio/voice/' + k + i + '.mp3'])));

function caption(ja, en) {
  let c = document.getElementById('voiceCap');
  if (!c) {
    c = document.createElement('div');
    c.id = 'voiceCap';
    c.className = 'voiceCap';
    document.body.append(c);
  }
  c.innerHTML = '';
  const a = document.createElement('b');
  a.textContent = '🎀 「' + ja + '」';
  const t = document.createElement('span');
  t.textContent = en;
  c.append(a, t);
  c.classList.remove('show');
  void c.offsetWidth;
  c.classList.add('show');
}

function say(kind) {
  if (!soundOn) return;
  const set = LINES[kind];
  const fav = (kind === 'right' || kind === 'wrong') && Math.random() < .4;
  const i = fav ? set.length - 1 : Math.floor(Math.random() * set.length);
  try {
    if (curAudio) {
      curAudio.pause();
    }
    curAudio = new Audio(CLIPS[kind + i]);
    curAudio.volume = 1;
    if (typeof bgApply === 'function') {
      bgDuck = .35;
      bgApply();
      curAudio.addEventListener('ended', () => {
        bgDuck = 1;
        bgApply();
      });
    }
    curAudio.play().catch(() => {
      bgDuck = 1;
      if (typeof bgApply === 'function') bgApply();
    });
  } catch (e) {}
  caption(set[i][0], set[i][1]);
  const b = document.querySelector('.bubble');
  if (b) {
    b.classList.remove('talk');
    void b.offsetWidth;
    b.classList.add('talk');
  }
}

function tone(freqs, dur = .09, type = 'sine', gap = .075, vol = .16) {
  if (!soundOn) return;
  try {
    actx = actx || new(window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    let t = actx.currentTime;
    freqs.forEach(f => {
      const o = actx.createOscillator(),
        g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur + .12);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur + .15);
      t += gap;
    });
  } catch (e) {}
}
const sfx = {
  start() {
    tone([659, 784, 988, 1319], .08, 'triangle');
    say('start');
  },
  right() {
    tone([1047, 1319, 1568], .08, 'sine', .06);
    say('right');
  },
  wrong() {
    tone([494, 415], .14, 'triangle', .13, .13);
    say('wrong');
  },
  end() {
    tone([784, 988, 1175, 1568, 1976], .1, 'triangle', .09);
    setTimeout(() => say('end'), 350);
  },
  click() {
    tone([1400], .03, 'sine', 0, .05);
  }
};

function setSound(on, quiet) {
  soundOn = on;
  try {
    localStorage.setItem(SFX_KEY, on ? 'on' : 'off');
  } catch (e) {}
  const b = $('soundBtn');
  b.textContent = on ? '🔊 Voice on' : '🔇 Voice off';
  b.classList.toggle('off', !on);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (!on && curAudio) curAudio.pause();
  if (on && !quiet) say('start');
}
$('soundBtn').addEventListener('click', () => setSound(!soundOn));
setSound(soundOn, true);

/* ---- Background audio: loop, mute, volume, resumes where you left off ---- */
const BG_KEY = 'imdb_finals_bg_v1';
const bg = new Audio('assets/audio/bgm.mp3');
bg.loop = true;
bg.preload = 'metadata';
let bgCfg = {
  on: true,
  vol: 35,
  t: 0
};
try {
  Object.assign(bgCfg, JSON.parse(localStorage.getItem(BG_KEY) || '{}'));
} catch (e) {}
let bgDuck = 1;

function bgSave() {
  try {
    localStorage.setItem(BG_KEY, JSON.stringify({
      on: bgCfg.on,
      vol: bgCfg.vol,
      t: bg.currentTime || bgCfg.t || 0
    }));
  } catch (e) {}
}

function bgApply() {
  bg.volume = Math.max(0, Math.min(1, bgCfg.vol / 100 * bgDuck));
  const b = $('bgBtn');
  b.textContent = bgCfg.on ? '🎧 BG on' : '🔇 BG off';
  b.classList.toggle('off', !bgCfg.on);
  b.setAttribute('aria-pressed', bgCfg.on ? 'true' : 'false');
  $('bgVol').value = bgCfg.vol;
  $('bgVolOut').textContent = bgCfg.vol + '%';
}

function bgPlay() {
  if (!bgCfg.on || bgCfg.vol === 0) return;
  if (bg.paused) {
    bg.play().catch(() => {});
  }
}
bg.addEventListener('loadedmetadata', () => {
  if (bgCfg.t && bgCfg.t < bg.duration - 2) bg.currentTime = bgCfg.t;
}, {
  once: true
});
$('bgBtn').addEventListener('click', e => {
  e.stopPropagation();
  bgCfg.on = !bgCfg.on;
  bgApply();
  if (bgCfg.on) bgPlay();
  else bg.pause();
  bgSave();
});
$('bgVol').addEventListener('input', e => {
  bgCfg.vol = Number(e.target.value);
  if (bgCfg.vol > 0 && !bgCfg.on) {
    bgCfg.on = true;
  }
  bgApply();
  if (bgCfg.vol === 0) bg.pause();
  else bgPlay();
  bgSave();
});
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => bgPlay(), {
  once: true
}));
setInterval(() => {
  if (!bg.paused) bgSave();
}, 5000);
window.addEventListener('pagehide', bgSave);
bgApply();

// Fill in question / point counts from the question bank, so they stay right after editing js/questions.js
function fillCounts() {
  const pts = DATA.reduce((n, q) => n + (q.type === 'grid' ? q.rows.length : 1), 0);
  const counts = { q: DATA.length, pts };
  DATA.forEach(q => counts['m' + q.module] = (counts['m' + q.module] || 0) + 1);
  document.querySelectorAll('[data-count]').forEach(el => el.textContent = counts[el.dataset.count] || 0);
}
fillCounts();
load();
updateHome();
