// 2048 순수 로직. DOM·localStorage에 접근하지 않는다.

export const SIZE = 4;
export const WIN_VALUE = 2048;

/** 빈 보드(4×4, 0=빈칸) 생성 */
export function createBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

export function cloneBoard(board) {
  return board.map((row) => row.slice());
}

/** 빈칸 중 무작위 1칸에 2(90%) 또는 4(10%) 추가. 새 보드와 위치를 반환 */
export function addRandomTile(board, rng = Math.random) {
  const empty = [];
  board.forEach((row, r) => row.forEach((v, c) => { if (v === 0) empty.push([r, c]); }));
  if (empty.length === 0) return { board, pos: null };
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  const next = cloneBoard(board);
  next[r][c] = rng() < 0.9 ? 2 : 4;
  return { board: next, pos: [r, c] };
}

/** 새 게임 상태: 타일 2개로 시작 */
export function newGame(best = 0, rng = Math.random) {
  let board = createBoard();
  board = addRandomTile(board, rng).board;
  board = addRandomTile(board, rng).board;
  return { board, score: 0, best, won: false, over: false, keepPlaying: false };
}

/** 한 줄을 왼쪽으로 밀기·합치기. { line, gained, merged(합쳐진 인덱스) } 반환 */
export function slideLine(line) {
  const nums = line.filter((v) => v !== 0);
  const out = [];
  const merged = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      const v = nums[i] * 2;
      merged.push(out.length);
      out.push(v);
      gained += v;
      i++; // 합쳐진 다음 칸 건너뜀 (재합침 방지)
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { line: out, gained, merged };
}

/** 방향: 'left' | 'right' | 'up' | 'down'. 줄 추출/뒤집기로 slideLine 재사용 */
export function move(board, dir) {
  const next = createBoard();
  const mergedCells = [];
  let gained = 0;
  for (let i = 0; i < SIZE; i++) {
    let line;
    if (dir === 'left' || dir === 'right') line = board[i].slice();
    else line = board.map((row) => row[i]);
    const reverse = dir === 'right' || dir === 'down';
    if (reverse) line.reverse();
    const res = slideLine(line);
    let result = res.line;
    let mergedIdx = res.merged;
    if (reverse) {
      result = result.slice().reverse();
      mergedIdx = mergedIdx.map((k) => SIZE - 1 - k);
    }
    gained += res.gained;
    for (let k = 0; k < SIZE; k++) {
      if (dir === 'left' || dir === 'right') next[i][k] = result[k];
      else next[k][i] = result[k];
    }
    mergedIdx.forEach((k) => {
      mergedCells.push(dir === 'left' || dir === 'right' ? [i, k] : [k, i]);
    });
  }
  return { board: next, gained, mergedCells, moved: !boardsEqual(board, next) };
}

export function boardsEqual(a, b) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) if (a[r][c] !== b[r][c]) return false;
  }
  return true;
}

export function hasWon(board) {
  return board.some((row) => row.some((v) => v >= WIN_VALUE));
}

/** 빈칸이 없고 인접한 같은 값 쌍도 없으면 true */
export function isGameOver(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return false;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return false;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return false;
    }
  }
  return true;
}

/**
 * 한 번의 입력 처리. 무효 이동이면 { moved:false, state } 그대로 반환.
 * 반환: { state, moved, gained, newPos, mergedCells, justWon }
 */
export function applyMove(state, dir, rng = Math.random) {
  if (state.over) return { state, moved: false, gained: 0, newPos: null, mergedCells: [], justWon: false };
  const res = move(state.board, dir);
  if (!res.moved) return { state, moved: false, gained: 0, newPos: null, mergedCells: [], justWon: false };
  const added = addRandomTile(res.board, rng);
  const score = state.score + res.gained;
  const best = Math.max(state.best, score);
  let won = state.won;
  let justWon = false;
  if (!won && hasWon(added.board)) {
    won = true;
    justWon = true;
  }
  const over = isGameOver(added.board);
  return {
    state: { ...state, board: added.board, score, best, won, over },
    moved: true,
    gained: res.gained,
    newPos: added.pos,
    mergedCells: res.mergedCells,
    justWon,
  };
}
