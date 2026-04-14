'use strict';

// ── Constants ──────────────────────────────────────────────
const API_BASE    = 'https://opentdb.com/api.php';
const CAT_API     = 'https://opentdb.com/api_category.php';
const Q_COUNT     = 10;
const TIMER_SECS  = 15;

// ── State ──────────────────────────────────────────────────
let questions     = [];
let currentIndex  = 0;
let score         = 0;
let streak        = 0;
let bestStreak    = 0;
let timerInterval = null;
let timeLeft      = TIMER_SECS;
let answered      = false;
let selectedDiff  = 'medium';

// ── DOM refs ───────────────────────────────────────────────
const screens   = {};
['setup','loading','quiz','result'].forEach(id => {
  screens[id] = document.getElementById(`screen-${id}`);
});

const $  = id => document.getElementById(id);
const catSelect       = $('category-select');
const startBtn        = $('start-btn');
const scoreDisplay    = $('score-display');
const streakDisplay   = $('streak-display');
const qCounter        = $('q-counter');
const progressBar     = $('progress-bar');
const qCategory       = $('q-category');
const qDifficulty     = $('q-difficulty');
const questionText    = $('question-text');
const answersGrid     = $('answers-grid');
const timerBar        = $('timer-bar');
const timerDisplay    = $('timer-display');
const resultEmoji     = $('result-emoji');
const resultTitle     = $('result-title');
const resultSubtitle  = $('result-subtitle');
const finalScoreNum   = $('final-score-num');
const ringProgress    = $('ring-progress');
const resCorrect      = $('res-correct');
const resWrong        = $('res-wrong');
const resStreak       = $('res-streak');
const playAgainBtn    = $('play-again-btn');
const changeSettingsBtn = $('change-settings-btn');

// ── Particles ─────────────────────────────────────────────
(function initParticles() {
  const canvas = $('particles');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticles() {
    particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4,
      dx: (Math.random() - 0.5) * 0.25,
      dy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.5 + 0.15,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(167,139,250,${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  makeParticles();
  draw();
  window.addEventListener('resize', () => { resize(); makeParticles(); });
})();

// ── Confetti ───────────────────────────────────────────────
function launchConfetti() {
  const canvas = $('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#7c6af7','#a78bfa','#38bdf8','#22d3a0','#fbbf24','#f43f5e','#fff'];
  const pieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    w: Math.random() * 10 + 4,
    h: Math.random() * 6 + 3,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 4,
    vy: Math.random() * 4 + 2,
    angle: Math.random() * 360,
    spin: (Math.random() - 0.5) * 6,
    alpha: 1,
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.angle += p.spin;
      if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - frame / 220);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 240) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ── SVG gradient for ring ─────────────────────────────────
(function injectSVGDef() {
  const svg = document.querySelector('.score-ring');
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `
    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7c6af7"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>`;
  svg.prepend(defs);
})();

// ── Difficulty pills ───────────────────────────────────────
document.querySelectorAll('.pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    selectedDiff = pill.dataset.difficulty;
  });
});

// ── Load categories ────────────────────────────────────────
async function loadCategories() {
  try {
    const res  = await fetch(CAT_API);
    const data = await res.json();
    data.trivia_categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.name;
      catSelect.appendChild(opt);
    });
  } catch (e) {
    console.warn('Could not load categories', e);
  }
}

// ── Show screen ────────────────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.remove('active');
  // Trigger reflow for re-animation
  void screens[name].offsetWidth;
  screens[name].classList.add('active');
}

// ── Fetch questions ────────────────────────────────────────
async function fetchQuestions() {
  const catId = catSelect.value;
  let url = `${API_BASE}?amount=${Q_COUNT}&type=multiple&difficulty=${selectedDiff}`;
  if (catId !== '0') url += `&category=${catId}`;

  const res  = await fetch(url);
  const data = await res.json();
  if (data.response_code !== 0 || !data.results.length) throw new Error('No questions returned');
  return data.results;
}

// ── Decode HTML entities ───────────────────────────────────
function decode(str) {
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
}

// ── Shuffle ────────────────────────────────────────────────
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ── Animated counter ───────────────────────────────────────
function animateCount(el, from, to, duration = 400) {
  const start = performance.now();
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (to - from) * t);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ── Start game ─────────────────────────────────────────────
startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);
changeSettingsBtn.addEventListener('click', () => showScreen('setup'));

async function startGame() {
  score = 0; streak = 0; bestStreak = 0; currentIndex = 0;
  scoreDisplay.textContent = '0';
  streakDisplay.textContent = '0🔥';
  showScreen('loading');

  try {
    questions = await fetchQuestions();
    showScreen('quiz');
    showQuestion();
  } catch (e) {
    alert('Failed to load questions. Please try again or pick a different category/difficulty.');
    showScreen('setup');
  }
}

// ── Show question ──────────────────────────────────────────
function showQuestion() {
  if (currentIndex >= questions.length) { showResult(); return; }

  answered = false;
  const q = questions[currentIndex];

  qCounter.textContent    = `${currentIndex + 1} / ${Q_COUNT}`;
  progressBar.style.width = `${((currentIndex + 1) / Q_COUNT) * 100}%`;
  qCategory.textContent   = decode(q.category);
  qDifficulty.textContent = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
  qDifficulty.className   = `badge difficulty-badge ${q.difficulty}`;
  questionText.textContent = decode(q.question);

  // Build shuffled answers
  const answers = shuffle([...q.incorrect_answers, q.correct_answer]);
  answersGrid.innerHTML = '';
  answers.forEach(ans => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.innerHTML = `<span>${decode(ans)}</span>`;
    btn.dataset.answer = ans;
    btn.addEventListener('click', () => handleAnswer(btn, q.correct_answer));
    answersGrid.appendChild(btn);
  });

  startTimer();
}

// ── Timer ──────────────────────────────────────────────────
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIMER_SECS;
  updateTimerUI(TIMER_SECS);

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI(timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      if (!answered) timeExpired();
    }
  }, 1000);
}

function updateTimerUI(t) {
  timerDisplay.textContent = t;
  const pct = (t / TIMER_SECS) * 100;
  timerBar.style.width = `${pct}%`;

  if (pct > 60)      timerBar.style.backgroundColor = '#22d3a0';
  else if (pct > 30) timerBar.style.backgroundColor = '#fbbf24';
  else               timerBar.style.backgroundColor = '#f43f5e';
}

function timeExpired() {
  answered = true;
  streak = 0;
  streakDisplay.textContent = `0🔥`;
  // Highlight correct answer
  document.querySelectorAll('.answer-btn').forEach(btn => {
    btn.disabled = true;
    if (btn.dataset.answer === questions[currentIndex].correct_answer) {
      btn.classList.add('correct');
    }
  });
  setTimeout(nextQuestion, 1600);
}

// ── Handle answer ──────────────────────────────────────────
function handleAnswer(btn, correct) {
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);

  const isCorrect = decode(btn.dataset.answer) === decode(correct);

  document.querySelectorAll('.answer-btn').forEach(b => {
    b.disabled = true;
    if (decode(b.dataset.answer) === decode(correct)) b.classList.add('correct');
  });

  if (isCorrect) {
    score++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    animateCount(scoreDisplay, score - 1, score);
    streakDisplay.textContent = `${streak}🔥`;
  } else {
    btn.classList.add('wrong');
    btn.classList.add('shake');
    streak = 0;
    streakDisplay.textContent = `0🔥`;
  }

  setTimeout(nextQuestion, 1400);
}

function nextQuestion() {
  currentIndex++;
  // Animate card out
  const card = $('quiz-card');
  card.style.opacity = '0';
  card.style.transform = 'translateY(-12px)';
  setTimeout(() => {
    card.style.transition = 'none';
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
    void card.offsetWidth;
    card.style.transition = '';
    showQuestion();
  }, 220);
}

// ── Result ─────────────────────────────────────────────────
function showResult() {
  clearInterval(timerInterval);
  showScreen('result');

  const pct = score / Q_COUNT;
  let emoji, title, subtitle;
  if      (pct === 1)   { emoji = '🏆'; title = 'Perfect Score!';    subtitle = "You aced every question. Legendary!"; }
  else if (pct >= 0.8)  { emoji = '🎉'; title = 'Outstanding!';      subtitle = "You really know your stuff."; }
  else if (pct >= 0.6)  { emoji = '😎'; title = 'Great Job!';        subtitle = "Solid performance. Keep it up!"; }
  else if (pct >= 0.4)  { emoji = '🤔'; title = 'Not Bad!';          subtitle = "A bit more practice and you'll ace it."; }
  else                  { emoji = '💪'; title = 'Keep Practicing!';  subtitle = "Every expert was once a beginner."; }

  resultEmoji.textContent  = emoji;
  resultTitle.textContent  = title;
  resultSubtitle.textContent = subtitle;

  resCorrect.textContent = score;
  resWrong.textContent   = Q_COUNT - score;
  resStreak.textContent  = bestStreak;

  // Animate score ring
  setTimeout(() => {
    animateCount(finalScoreNum, 0, score, 900);
    const circumference = 2 * Math.PI * 52; // 326.7
    const offset = circumference - pct * circumference;
    ringProgress.style.strokeDashoffset = offset;
  }, 200);

  if (pct >= 0.6) launchConfetti();
}

// ── Init ───────────────────────────────────────────────────
loadCategories();
showScreen('setup');
