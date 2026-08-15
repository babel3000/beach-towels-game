const COLS = 6;
const ROWS = 6;
const PLAYERS = {
  H: {
    id: "H",
    name: "Horizontal",
    color: [15, 138, 122],
    soft: [43, 184, 164],
    stripe: [255, 236, 196],
  },
  V: {
    id: "V",
    name: "Vertical",
    color: [224, 90, 60],
    soft: [240, 122, 88],
    stripe: [255, 230, 210],
  },
};

let board;
let towels;
let currentPlayer;
let scores;
let done;
let gameOver;
let gameStarted = false;
let hoverCell = null;
let boardOrigin;
let cellSize;
let boardSize;
let canvasSize;
let canvasReady = false;

function setup() {
  const host = document.getElementById("canvas-host");
  canvasSize = Math.min(540, Math.floor(host.clientWidth || 540));
  const canvas = createCanvas(canvasSize, canvasSize);
  canvas.parent("canvas-host");
  canvasReady = true;
  noLoop();

  document.getElementById("reset").addEventListener("click", showSetup);
  document.querySelectorAll(".start-choice").forEach((button) => {
    button.addEventListener("click", () => {
      startGame(button.dataset.start);
    });
  });
  window.addEventListener("resize", handleResize);

  clearBoardState();
  showSetup();
  updateLayout();
}

function handleResize() {
  const host = document.getElementById("canvas-host");
  const next = Math.min(540, Math.floor(host.clientWidth || 540));
  if (next !== canvasSize) {
    canvasSize = next;
    resizeCanvas(canvasSize, canvasSize);
    updateLayout();
  }
}

function updateLayout() {
  const padding = canvasSize * 0.08;
  boardSize = canvasSize - padding * 2;
  cellSize = boardSize / COLS;
  boardOrigin = createVector(padding, padding);
}

function clearBoardState(startingPlayer = "H") {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  towels = [];
  currentPlayer = startingPlayer;
  scores = { H: 0, V: 0 };
  done = { H: false, V: false };
  gameOver = false;
  gameStarted = false;
  hoverCell = null;
}

function showSetup() {
  clearBoardState();
  document.getElementById("setup").hidden = false;
  document.getElementById("stage").hidden = true;
  document.getElementById("reset").hidden = true;
  document.getElementById("result").hidden = true;
  syncHud();
  if (canvasReady) noLoop();
}

function startGame(startingPlayer) {
  clearBoardState(startingPlayer);
  gameStarted = true;
  refreshPlayerAvailability();

  document.getElementById("setup").hidden = true;
  document.getElementById("stage").hidden = false;
  document.getElementById("reset").hidden = false;

  syncHud();
  handleResize();
  updateLayout();
  loop();
  redraw();
}

function draw() {
  if (!canvasReady || !gameStarted) return;
  drawBeachBackdrop();
  drawBoard();
  drawTowels();
  drawHoverPreview();
}

function drawBeachBackdrop() {
  noStroke();
  for (let y = 0; y < height; y++) {
    const t = y / height;
    const r = lerp(126, 232, t);
    const g = lerp(200, 201, t);
    const b = lerp(216, 146, t);
    stroke(r, g, b);
    line(0, y, width, y);
  }

  noStroke();
  fill(255, 248, 234, 55);
  for (let i = 0; i < 18; i++) {
    const x = (i * 97 + frameCount * 0.15) % (width + 40) - 20;
    const y = 18 + (i % 5) * 10;
    ellipse(x, y, 34 + (i % 3) * 8, 10);
  }
}

function drawBoard() {
  const x = boardOrigin.x;
  const y = boardOrigin.y;

  noStroke();
  fill(255, 248, 234, 220);
  drawingContext.shadowColor = "rgba(31, 58, 64, 0.18)";
  drawingContext.shadowBlur = 24;
  drawingContext.shadowOffsetY = 10;
  rect(x - 10, y - 10, boardSize + 20, boardSize + 20, 28);
  drawingContext.shadowBlur = 0;
  drawingContext.shadowOffsetY = 0;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cx = x + col * cellSize;
      const cy = y + row * cellSize;
      const checker = (row + col) % 2 === 0;
      if (checker) {
        fill(243, 223, 179);
      } else {
        fill(232, 201, 146);
      }
      rect(cx + 2, cy + 2, cellSize - 4, cellSize - 4, 10);
    }
  }
}

function drawTowels() {
  for (const towel of towels) {
    drawTowelShape(towel.cells, towel.player, 1);
  }
}

function drawHoverPreview() {
  if (!gameStarted || gameOver || done[currentPlayer] || !hoverCell) return;

  const cells = placementFor(currentPlayer, hoverCell.col, hoverCell.row);
  if (!cells || !canPlace(cells)) return;

  drawTowelShape(cells, currentPlayer, 0.42);
}

function drawTowelShape(cells, playerId, alphaScale) {
  const player = PLAYERS[playerId];
  const [a, b] = cells;
  const x1 = boardOrigin.x + Math.min(a.col, b.col) * cellSize + 6;
  const y1 = boardOrigin.y + Math.min(a.row, b.row) * cellSize + 6;
  const x2 = boardOrigin.x + (Math.max(a.col, b.col) + 1) * cellSize - 6;
  const y2 = boardOrigin.y + (Math.max(a.row, b.row) + 1) * cellSize - 6;
  const w = x2 - x1;
  const h = y2 - y1;
  const alpha = 255 * alphaScale;

  noStroke();
  fill(player.color[0], player.color[1], player.color[2], alpha);
  rect(x1, y1, w, h, 14);

  fill(player.soft[0], player.soft[1], player.soft[2], alpha * 0.85);
  if (playerId === "H") {
    const stripeH = h / 5;
    for (let i = 1; i < 4; i++) {
      rect(x1 + 8, y1 + i * stripeH - stripeH * 0.25, w - 16, stripeH * 0.45, 6);
    }
  } else {
    const stripeW = w / 5;
    for (let i = 1; i < 4; i++) {
      rect(x1 + i * stripeW - stripeW * 0.25, y1 + 8, stripeW * 0.45, h - 16, 6);
    }
  }

  fill(player.stripe[0], player.stripe[1], player.stripe[2], alpha * 0.55);
  if (playerId === "H") {
    rect(x1 + w * 0.18, y1 + 10, w * 0.16, h - 20, 8);
  } else {
    rect(x1 + 10, y1 + h * 0.18, w - 20, h * 0.16, 8);
  }
}

function mouseMoved() {
  hoverCell = cellFromMouse();
}

function mouseDragged() {
  hoverCell = cellFromMouse();
}

function mousePressed() {
  if (!gameStarted || gameOver || done[currentPlayer]) return;

  const cell = cellFromMouse();
  if (!cell) return;

  const cells = placementFor(currentPlayer, cell.col, cell.row);
  if (!cells || !canPlace(cells)) return;

  placeTowel(cells, currentPlayer);
  advanceTurn();
}

function cellFromMouse() {
  const localX = mouseX - boardOrigin.x;
  const localY = mouseY - boardOrigin.y;
  if (localX < 0 || localY < 0 || localX >= boardSize || localY >= boardSize) {
    return null;
  }
  return {
    col: Math.floor(localX / cellSize),
    row: Math.floor(localY / cellSize),
  };
}

function placementFor(playerId, col, row) {
  if (playerId === "H") {
    if (col < COLS - 1) {
      return [
        { col, row },
        { col: col + 1, row },
      ];
    }
    if (col > 0) {
      return [
        { col: col - 1, row },
        { col, row },
      ];
    }
    return null;
  }

  if (row < ROWS - 1) {
    return [
      { col, row },
      { col, row: row + 1 },
    ];
  }
  if (row > 0) {
    return [
      { col, row: row - 1 },
      { col, row },
    ];
  }
  return null;
}

function canPlace(cells) {
  return cells.every(({ col, row }) => inBounds(col, row) && board[row][col] === null);
}

function inBounds(col, row) {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS;
}

function placeTowel(cells, playerId) {
  const id = `${playerId}-${towels.length}`;
  for (const cell of cells) {
    board[cell.row][cell.col] = id;
  }
  towels.push({ id, player: playerId, cells });
  scores[playerId] += 1;
}

function playerHasMove(playerId) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cells = placementFor(playerId, col, row);
      if (cells && canPlace(cells)) return true;
    }
  }
  return false;
}

function refreshPlayerAvailability() {
  done.H = !playerHasMove("H");
  done.V = !playerHasMove("V");
  gameOver = done.H && done.V;
}

function advanceTurn() {
  refreshPlayerAvailability();

  if (gameOver) {
    syncHud();
    return;
  }

  const other = currentPlayer === "H" ? "V" : "H";
  if (!done[other]) {
    currentPlayer = other;
  } else if (done[currentPlayer]) {
    currentPlayer = other;
  }

  if (done[currentPlayer] && !done[other]) {
    currentPlayer = other;
  }

  syncHud();
}

function syncHud() {
  document.getElementById("count-h").textContent = String(scores.H);
  document.getElementById("count-v").textContent = String(scores.V);

  const scoreH = document.getElementById("score-h");
  const scoreV = document.getElementById("score-v");
  const statusH = document.getElementById("status-h");
  const statusV = document.getElementById("status-v");
  const hint = document.getElementById("hint");
  const result = document.getElementById("result");

  scoreH.classList.toggle(
    "active",
    gameStarted && !gameOver && currentPlayer === "H" && !done.H
  );
  scoreV.classList.toggle(
    "active",
    gameStarted && !gameOver && currentPlayer === "V" && !done.V
  );
  scoreH.classList.toggle("done", gameStarted && done.H);
  scoreV.classList.toggle("done", gameStarted && done.V);

  statusH.textContent = statusText("H");
  statusV.textContent = statusText("V");

  if (!gameStarted) {
    result.hidden = true;
    result.textContent = "";
    return;
  }

  if (gameOver) {
    hint.textContent = "No more towels fit on the sand.";
    result.hidden = false;
    if (scores.H === scores.V) {
      result.textContent = `Tie game — ${scores.H} towels each.`;
    } else if (scores.H > scores.V) {
      result.textContent = `Horizontal wins with ${scores.H} towels.`;
    } else {
      result.textContent = `Vertical wins with ${scores.V} towels.`;
    }
    return;
  }

  result.hidden = true;
  result.textContent = "";

  if (currentPlayer === "H") {
    hint.textContent = "Horizontal turn: click a square to lay a sideways towel.";
  } else {
    hint.textContent = "Vertical turn: click a square to lay an upright towel.";
  }
}

function statusText(playerId) {
  if (!gameStarted) return "Ready";
  if (done[playerId] && gameOver) return "Finished";
  if (done[playerId]) return "No moves left";
  if (currentPlayer === playerId) return "Your turn";
  return "Waiting";
}
