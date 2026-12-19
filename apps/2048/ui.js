// 2048 화면 로직: 렌더링, 입력, 최고 점수 저장
import { SIZE, newGame, applyMove } from './game.js';

const BEST_KEY = 'game2048.best';
const THEME_KEY = 'game2048.theme';
const SWIPE_MIN = 30;

const $ = (id) => document.getElementById(id);
const boardEl = $('board');
const scoreEl = $('score');
const bestEl = $('best');
const statusEl = $('status');
const overlayEl = $('overlay');
const overlayMsg = $('overlay-msg');
const keepBtn = $('keep-going');

// ---- localStorage (실패해도 게임은 동작) ----
function load(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, String(value)); } catch (e) { /* 무시 */ }
}

let state = newGame(parseInt(load(BEST_KEY), 10) || 0);
let lastNew = null;
let lastMerged = [];

// ---- 렌더링 ----
function render() {
  boardEl.textContent = '';
  for (let r = 0; r < SIZE; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.setAttribute('role', 'row');
    for (let c = 0; c < SIZE; c++) {
      const v = state.board[r][c];
      const cell = document.createElement('div');
      cell.className = 'tile' + (v ? ' t' + (v > 2048 ? 'max' : v) : ' empty');
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-label', `${r + 1}행 ${c + 1}열, ${v ? '값 ' + v : '빈칸'}`);
      if (v) {
        cell.textContent = v;
        if (String(v).length >= 4) cell.classList.add('d4');
        else if (String(v).length === 3) cell.classList.add('d3');
        if (lastNew && lastNew[0] === r && lastNew[1] === c) cell.classList.add('appear');
        else if (lastMerged.some(([mr, mc]) => mr === r && mc === c)) cell.classList.add('pop');
      }
      row.appendChild(cell);
    }
    boardEl.appendChild(row);
  }
  scoreEl.textContent = state.score;
  bestEl.textContent = state.best;
}

function showOverlay(message, canContinue) {
  overlayMsg.textContent = message;
  keepBtn.hidden = !canContinue;
  overlayEl.hidden = false;
  (canContinue ? keepBtn : $('overlay-new')).focus();
}

function hideOverlay() {
  overlayEl.hidden = true;
}

function announce(text) {
  statusEl.textContent = '';
  // 같은 문구도 다시 읽히도록 약간 지연
  setTimeout(() => { statusEl.textContent = text; }, 30);
}

// ---- 동작 ----
function handleMove(dir) {
  if (!overlayEl.hidden) return; // 오버레이 중에는 입력 무시 (게임 오버/승리)
  const res = applyMove(state, dir);
  if (!res.moved) return;
  const prevBest = state.best;
  state = res.state;
  lastNew = res.newPos;
  lastMerged = res.mergedCells;
  if (state.best > prevBest) save(BEST_KEY, state.best);
  render();
  if (res.justWon) {
    showOverlay('2048 달성! 승리했습니다.', true);
    announce(`승리! 2048 달성. 점수 ${state.score}점`);
  } else if (state.over) {
    showOverlay('게임 오버', false);
    announce(`게임 오버. 최종 점수 ${state.score}점`);
  } else if (res.gained > 0) {
    announce(`점수 ${state.score}점`);
  }
}

function startNew() {
  state = newGame(state.best);
  lastNew = null;
  lastMerged = [];
  hideOverlay();
  render();
  announce('새 게임을 시작했습니다. 점수 0점');
  boardEl.focus({ preventScroll: true });
}

$('new-game').addEventListener('click', startNew);
$('overlay-new').addEventListener('click', startNew);
keepBtn.addEventListener('click', () => {
  hideOverlay();
  boardEl.focus({ preventScroll: true });
});

// ---- 키보드 ----
const KEY_DIR = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
};
document.addEventListener('keydown', (e) => {
  const dir = KEY_DIR[e.key];
  if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  e.preventDefault();
  handleMove(dir);
});

// ---- 스와이프 ----
let touchStart = null;
boardEl.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) { touchStart = null; return; }
  touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
boardEl.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return; // 탭은 무시
  if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
  else handleMove(dy > 0 ? 'down' : 'up');
}, { passive: true });
boardEl.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

// ---- 테마 토글 ----
const themeBtn = $('theme-toggle');
function currentTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr) return attr;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function syncThemeBtn() {
  themeBtn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
}
themeBtn.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  save(THEME_KEY, next);
  syncThemeBtn();
});
syncThemeBtn();

render();
