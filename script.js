const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const highScoreNameDisplay = document.getElementById('highScoreName');
const highScoreEntry = document.getElementById('highScoreEntry');
const highScoreNameInput = document.getElementById('highScoreNameInput');
const gameOverDiv = document.getElementById('gameOver');
const restartBtn = document.getElementById('restartBtn');
const playAgainBtn = document.getElementById('playAgainBtn');

const highScoreStorageKey = 'snakeGameHighScore';
const highScoreNameStorageKey = 'snakeGameHighScoreName';
const box = 10;
const canvasSize = 400;

let snake;
let direction;
let food;
let score;
let game = null;
let highScore = Number(localStorage.getItem(highScoreStorageKey)) || 0;
let highScoreName = localStorage.getItem(highScoreNameStorageKey) || '';

function updateHighScoreDisplay() {
  highScoreDisplay.textContent = highScore;
  highScoreNameDisplay.textContent = highScoreName ? ` by ${highScoreName}` : '';
}

function requestHighScoreName() {
  highScoreNameInput.value = '';
  highScoreEntry.classList.remove('hidden');
  highScoreNameInput.focus();
}

function saveHighScoreName(event) {
  event.preventDefault();
  highScore = score;
  highScoreName = highScoreNameInput.value.trim() || 'Anonymous';
  localStorage.setItem(highScoreStorageKey, String(highScore));
  localStorage.setItem(highScoreNameStorageKey, highScoreName);
  updateHighScoreDisplay();
  highScoreEntry.classList.add('hidden');
}

function initGame() {
  snake = [{ x: 5 * box, y: 5 * box }];
  direction = ''; // no movement until key press
  food = generateFood();
  score = 0;
  scoreDisplay.textContent = score;
  gameOverDiv.classList.add('hidden');
  highScoreEntry.classList.add('hidden');
  if (game) clearInterval(game);
  game = setInterval(draw, 100);
}

function generateFood() {
  return {
    x: Math.floor(Math.random() * (canvasSize / box)) * box,
    y: Math.floor(Math.random() * (canvasSize / box)) * box,
  };
}

function draw() {
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // Draw snake
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? '#0f0' : '#0a0';
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
  }

  // Draw food
  ctx.fillStyle = '#f00';
  ctx.fillRect(food.x, food.y, box, box);

  if (direction === '') return; // wait for first move

  // Move snake
  let headX = snake[0].x;
  let headY = snake[0].y;

  if (direction === 'LEFT') headX -= box;
  if (direction === 'UP') headY -= box;
  if (direction === 'RIGHT') headX += box;
  if (direction === 'DOWN') headY += box;

  // Game over conditions
  if (
    headX < 0 || headY < 0 ||
    headX >= canvasSize || headY >= canvasSize ||
    collision(headX, headY, snake)
  ) {
    clearInterval(game);
    game = null;
    gameOverDiv.classList.remove('hidden');
    if (score > highScore) requestHighScoreName();
    return;
  }

  let newHead = { x: headX, y: headY };

  // Eat food
  if (headX === food.x && headY === food.y) {
    score++;
    scoreDisplay.textContent = score;
    food = generateFood();
  } else {
    snake.pop();
  }

  snake.unshift(newHead);
}

function changeDirection(event) {
  const key = event.keyCode;

  if (!game) return; // don't accept keys when game is stopped

  if (key === 37 && direction !== 'RIGHT') direction = 'LEFT';
  else if (key === 38 && direction !== 'DOWN') direction = 'UP';
  else if (key === 39 && direction !== 'LEFT') direction = 'RIGHT';
  else if (key === 40 && direction !== 'UP') direction = 'DOWN';
}

function collision(x, y, array) {
  return array.some(part => part.x === x && part.y === y);
}

function restartGame() {
  initGame();
}

document.addEventListener('keydown', changeDirection);
restartBtn.addEventListener('click', restartGame);
playAgainBtn.addEventListener('click', restartGame);
highScoreEntry.addEventListener('submit', saveHighScoreName);

initGame(); // initialize on page load
updateHighScoreDisplay();
