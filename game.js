const gameTimeSelect = document.querySelector("#gameTime");
const questionTimeSelect = document.querySelector("#questionTime");
const maxNumberSelect = document.querySelector("#maxNumber");
const scoreEl = document.querySelector("#score");
const gameTimerEl = document.querySelector("#gameTimer");
const questionTimerEl = document.querySelector("#questionTimer");
const correctCountEl = document.querySelector("#correctCount");
const wrongCountEl = document.querySelector("#wrongCount");
const questionEl = document.querySelector("#question");
const feedbackEl = document.querySelector("#feedback");
const answerForm = document.querySelector("#answerForm");
const answerInput = document.querySelector("#answerInput");
const submitButton = document.querySelector("#submitButton");
const startButton = document.querySelector("#startButton");
const resetButton = document.querySelector("#resetButton");
const settingsEl = document.querySelector("#settings");

let gameTimerId = null;
let score = 0;
let correct = 0;
let wrong = 0;
let currentAnswer = null;
let gameEndsAt = 0;
let questionEndsAt = 0;
let gameRunning = false;

function selectedNumber(selectElement) {
  return Number(selectElement.value);
}

function randomWholeNumber(maxNumber) {
  return Math.floor(Math.random() * (maxNumber + 1));
}

function setFeedback(message, type = "") {
  feedbackEl.textContent = message;
  feedbackEl.className = `feedback ${type}`.trim();
}

function setControlsForGame(isRunning) {
  gameRunning = isRunning;
  answerInput.disabled = !isRunning;
  submitButton.disabled = !isRunning;
  startButton.disabled = isRunning;
  [...settingsEl.querySelectorAll("select")].forEach((select) => {
    select.disabled = isRunning;
  });
}

function updateStats() {
  scoreEl.textContent = score;
  correctCountEl.textContent = correct;
  wrongCountEl.textContent = wrong;
}

function makeQuestion() {
  const maxNumber = selectedNumber(maxNumberSelect);
  let left = randomWholeNumber(maxNumber);
  let right = randomWholeNumber(maxNumber);
  const operation = Math.random() < 0.5 ? "+" : "-";

  if (operation === "-" && right > left) {
    [left, right] = [right, left];
  }

  currentAnswer = operation === "+" ? left + right : left - right;
  questionEl.textContent = `${left} ${operation} ${right}`;
  questionEndsAt = Date.now() + selectedNumber(questionTimeSelect) * 1000;
  answerInput.value = "";
  answerInput.focus();
}

function updateTimers() {
  const now = Date.now();
  const gameLeft = Math.max(0, Math.ceil((gameEndsAt - now) / 1000));
  const questionLeft = Math.max(0, Math.ceil((questionEndsAt - now) / 1000));

  gameTimerEl.textContent = `${gameLeft}s`;
  questionTimerEl.textContent = `${Math.min(gameLeft, questionLeft)}s`;

  if (gameLeft <= 0) {
    endGame();
    return;
  }

  if (questionLeft <= 0) {
    wrong += 1;
    updateStats();
    setFeedback(`Time up. The answer was ${currentAnswer}.`, "wrong");
    makeQuestion();
  }
}

function startGame() {
  score = 0;
  correct = 0;
  wrong = 0;
  updateStats();
  setControlsForGame(true);

  gameEndsAt = Date.now() + selectedNumber(gameTimeSelect) * 1000;
  makeQuestion();
  updateTimers();
  setFeedback("Answer before the question timer runs out.");
  gameTimerId = window.setInterval(updateTimers, 200);
}

function endGame() {
  if (gameTimerId) {
    window.clearInterval(gameTimerId);
    gameTimerId = null;
  }

  setControlsForGame(false);
  questionEl.textContent = "Game over";
  answerInput.value = "";
  const attempts = correct + wrong;
  const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
  setFeedback(`Final score: ${score}. Accuracy: ${accuracy}%.`);
}

function resetGame() {
  if (gameTimerId) {
    window.clearInterval(gameTimerId);
    gameTimerId = null;
  }

  score = 0;
  correct = 0;
  wrong = 0;
  currentAnswer = null;
  gameEndsAt = Date.now() + selectedNumber(gameTimeSelect) * 1000;
  questionEndsAt = Date.now() + selectedNumber(questionTimeSelect) * 1000;

  updateStats();
  setControlsForGame(false);
  gameTimerEl.textContent = `${selectedNumber(gameTimeSelect)}s`;
  questionTimerEl.textContent = `${selectedNumber(questionTimeSelect)}s`;
  questionEl.textContent = "Press start to play";
  answerInput.value = "";
  setFeedback("Choose your settings and start the timer.");
}

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!gameRunning) {
    return;
  }

  const userAnswer = Number(answerInput.value);
  if (answerInput.value.trim() === "") {
    setFeedback("Type an answer first.", "wrong");
    answerInput.focus();
    return;
  }

  if (userAnswer === currentAnswer) {
    score += 10;
    correct += 1;
    setFeedback("Correct!", "correct");
  } else {
    wrong += 1;
    setFeedback(`Not quite. The answer was ${currentAnswer}.`, "wrong");
  }

  updateStats();
  makeQuestion();
  updateTimers();
});

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
gameTimeSelect.addEventListener("change", resetGame);
questionTimeSelect.addEventListener("change", resetGame);

resetGame();
