document.addEventListener('DOMContentLoaded', () => {
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const millisecondsEl = document.getElementById('milliseconds');

  const startPauseBtn = document.getElementById('startPauseBtn');
  const lapBtn = document.getElementById('lapBtn');
  const resetBtn = document.getElementById('resetBtn');

  const lapsList = document.getElementById('lapsList');
  const lapsEmpty = document.getElementById('lapsEmpty');

  let elapsedTime = 0;
  let startTimestamp = 0;
  let isRunning = false;
  let animationFrameId = null;
  let laps = [];

  function formatTime(ms) {
    const totalCentiseconds = Math.floor(ms / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);

    return {
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      centiseconds: String(centiseconds).padStart(2, '0')
    };
  }

  function renderTime(ms) {
    const { minutes, seconds, centiseconds } = formatTime(ms);
    minutesEl.textContent = minutes;
    secondsEl.textContent = seconds;
    millisecondsEl.textContent = centiseconds;
  }

  function tick() {
    const currentElapsed = elapsedTime + (performance.now() - startTimestamp);
    renderTime(currentElapsed);
    animationFrameId = requestAnimationFrame(tick);
  }

  function getCurrentElapsed() {
    return isRunning ? elapsedTime + (performance.now() - startTimestamp) : elapsedTime;
  }

  function start() {
    isRunning = true;
    startTimestamp = performance.now();
    animationFrameId = requestAnimationFrame(tick);

    startPauseBtn.textContent = 'Pause';
    startPauseBtn.classList.add('is-running');
    lapBtn.disabled = false;
    resetBtn.disabled = false;
  }

  function pause() {
    isRunning = false;
    elapsedTime += performance.now() - startTimestamp;
    cancelAnimationFrame(animationFrameId);

    startPauseBtn.textContent = 'Start';
    startPauseBtn.classList.remove('is-running');
    lapBtn.disabled = true;
  }

  function toggleStartPause() {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }

  function reset() {
    isRunning = false;
    cancelAnimationFrame(animationFrameId);
    elapsedTime = 0;
    laps = [];

    renderTime(0);
    startPauseBtn.textContent = 'Start';
    startPauseBtn.classList.remove('is-running');
    lapBtn.disabled = true;
    resetBtn.disabled = true;

    renderLaps();
  }

  function recordLap() {
    const currentTotal = getCurrentElapsed();
    const previousTotal = laps.length > 0 ? laps[laps.length - 1].totalAtLap : 0;
    const duration = currentTotal - previousTotal;

    laps.push({ duration, totalAtLap: currentTotal });
    renderLaps();
  }

  function renderLaps() {
    lapsList.innerHTML = '';

    if (laps.length === 0) {
      lapsEmpty.style.display = 'block';
      return;
    }
    lapsEmpty.style.display = 'none';

    let fastestIndex = -1;
    let slowestIndex = -1;

    if (laps.length >= 3) {
      const durations = laps.map((lap) => lap.duration);
      const fastestDuration = Math.min(...durations);
      const slowestDuration = Math.max(...durations);
      fastestIndex = durations.indexOf(fastestDuration);
      slowestIndex = durations.lastIndexOf(slowestDuration);
    }

    laps.forEach((lap, index) => {
      const { minutes, seconds, centiseconds } = formatTime(lap.duration);
      const li = document.createElement('li');
      li.className = 'lap-item';

      if (index === fastestIndex) li.classList.add('fastest');
      if (index === slowestIndex) li.classList.add('slowest');

      li.innerHTML = `
        <span class="lap-number">Lap ${index + 1}</span>
        <span class="lap-time">${minutes}:${seconds}.${centiseconds}</span>
      `;

      lapsList.prepend(li);
    });
  }

  startPauseBtn.addEventListener('click', toggleStartPause);
  lapBtn.addEventListener('click', recordLap);
  resetBtn.addEventListener('click', reset);

  document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      toggleStartPause();
    } else if (event.key.toLowerCase() === 'l' && !lapBtn.disabled) {
      recordLap();
    } else if (event.key.toLowerCase() === 'r' && !resetBtn.disabled) {
      reset();
    }
  });

  renderTime(0);
  renderLaps();
});