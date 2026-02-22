const timeEl = document.getElementById("time");
const startPauseBtn = document.getElementById("startPause");
const resetBtn = document.getElementById("reset");
const setBtn = document.getElementById("set");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const quickButtons = document.querySelectorAll(".chip");
const swTimeEl = document.getElementById("stopwatchTime");
const swStartPauseBtn = document.getElementById("swStartPause");
const swLapBtn = document.getElementById("swLap");
const swResetBtn = document.getElementById("swReset");
const lapList = document.getElementById("lapList");
const modeTimerBtn = document.getElementById("modeTimer");
const modeStopwatchBtn = document.getElementById("modeStopwatch");
const modeTimerEls = document.querySelectorAll('[data-mode="timer"]');
const modeStopwatchEls = document.querySelectorAll('[data-mode="stopwatch"]');

let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timerId = null;
let isRunning = false;
let swStartAt = 0;
let swElapsed = 0;
let swTimerId = null;
let swRunning = false;
let lapCount = 0;

const pad = (value) => String(value).padStart(2, "0");

const renderTime = () => {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  timeEl.textContent = `${pad(mins)}:${pad(secs)}`;
};

const setMode = (mode) => {
  const isTimer = mode === "timer";
  modeTimerBtn.classList.toggle("active", isTimer);
  modeStopwatchBtn.classList.toggle("active", !isTimer);
  modeTimerEls.forEach((el) => el.classList.toggle("hidden", !isTimer));
  modeStopwatchEls.forEach((el) => el.classList.toggle("hidden", isTimer));
};

const renderStopwatch = () => {
  const totalMs = swElapsed + (swRunning ? Date.now() - swStartAt : 0);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const tenths = Math.floor((totalMs % 1000) / 100);
  swTimeEl.textContent = `${pad(minutes)}:${pad(seconds)}.${tenths}`;
};

const setTimer = (minutes, seconds = 0) => {
  const safeMinutes = Math.max(0, Math.min(999, minutes));
  const safeSeconds = Math.max(0, Math.min(59, seconds));
  totalSeconds = safeMinutes * 60 + safeSeconds;
  remainingSeconds = totalSeconds;
  renderTime();
  if (isRunning) toggleTimer();
};

const tick = () => {
  if (remainingSeconds <= 0) {
    clearInterval(timerId);
    timerId = null;
    isRunning = false;
    startPauseBtn.textContent = "Start";
    timeEl.classList.add("flash");
    return;
  }

  remainingSeconds -= 1;
  renderTime();
};

const toggleTimer = () => {
  if (isRunning) {
    clearInterval(timerId);
    timerId = null;
    isRunning = false;
    startPauseBtn.textContent = "Start";
    return;
  }

  if (remainingSeconds <= 0) {
    remainingSeconds = totalSeconds;
    renderTime();
  }

  timeEl.classList.remove("flash");
  timerId = setInterval(tick, 1000);
  isRunning = true;
  startPauseBtn.textContent = "Pause";
};

startPauseBtn.addEventListener("click", toggleTimer);

resetBtn.addEventListener("click", () => {
  if (timerId) clearInterval(timerId);
  timerId = null;
  isRunning = false;
  remainingSeconds = totalSeconds;
  renderTime();
  startPauseBtn.textContent = "Start";
  timeEl.classList.remove("flash");
});

setBtn.addEventListener("click", () => {
  const mins = Number(minutesInput.value || 0);
  const secs = Number(secondsInput.value || 0);
  setTimer(mins, secs);
});

quickButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mins = Number(btn.dataset.minutes);
    minutesInput.value = mins;
    secondsInput.value = 0;
    setTimer(mins, 0);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    toggleTimer();
  }

  if (event.code === "Enter") {
    setBtn.click();
  }
});

modeTimerBtn.addEventListener("click", () => setMode("timer"));
modeStopwatchBtn.addEventListener("click", () => setMode("stopwatch"));

const toggleStopwatch = () => {
  if (swRunning) {
    swElapsed += Date.now() - swStartAt;
    swStartAt = 0;
    swRunning = false;
    clearInterval(swTimerId);
    swTimerId = null;
    swStartPauseBtn.textContent = "Start";
    return;
  }

  swStartAt = Date.now();
  swRunning = true;
  swStartPauseBtn.textContent = "Pause";
  swTimerId = setInterval(renderStopwatch, 100);
};

const resetStopwatch = () => {
  if (swTimerId) clearInterval(swTimerId);
  swTimerId = null;
  swRunning = false;
  swStartAt = 0;
  swElapsed = 0;
  lapCount = 0;
  lapList.innerHTML = "";
  swStartPauseBtn.textContent = "Start";
  renderStopwatch();
};

const addLap = () => {
  if (!swRunning && swElapsed === 0) return;
  lapCount += 1;
  const item = document.createElement("li");
  item.textContent = `Lap ${lapCount}: ${swTimeEl.textContent}`;
  lapList.prepend(item);
};

swStartPauseBtn.addEventListener("click", toggleStopwatch);
swResetBtn.addEventListener("click", resetStopwatch);
swLapBtn.addEventListener("click", addLap);

renderTime();
renderStopwatch();
setMode("timer");
