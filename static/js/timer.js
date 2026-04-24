const timerDisplay = document.getElementById('timer');
const startPauseBtn = document.getElementById('start-pause');
const resetBtn = document.getElementById('reset');
const modeBtns = document.querySelectorAll('.mode-btn');
const toggleSettingsBtn = document.getElementById('toggle-settings');
const settingsPanel = document.getElementById('settings-panel');
const saveSettingsBtn = document.getElementById('save-settings');

const workInput = document.getElementById('work-time');
const shortInput = document.getElementById('short-time');
const longInput = document.getElementById('long-time');

let timeLeft = 25 * 60;
let timerId = null;
let currentMode = 'work';

const modes = {
    work: { time: 25 * 60, color: '#e67e22' },
    short: { time: 5 * 60, color: '#8eb36c' },
    long: { time: 15 * 60, color: '#7da7d9' }
};

function updateDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function switchMode(mode) {
    currentMode = mode;
    timeLeft = modes[mode].time;
    document.body.style.backgroundColor = modes[mode].color;
    
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    pauseTimer();
    updateDisplay();
}

function startTimer() {
    if (timerId) return;
    
    startPauseBtn.textContent = 'PAUSE';
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        if (timeLeft <= 0) {
            completeSession();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerId);
    timerId = null;
    startPauseBtn.textContent = 'START';
}

function resetTimer() {
    pauseTimer();
    timeLeft = modes[currentMode].time;
    updateDisplay();
}

function completeSession() {
    pauseTimer();
    alert('Quest Complete!');
    
    // Log session to backend
    fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            duration: modes[currentMode].time,
            type: currentMode === 'work' ? 'work' : (currentMode === 'short' ? 'short_break' : 'long_break')
        })
    }).then(() => {
        if (typeof updateStats === 'function') updateStats();
        resetTimer();
    });
}

startPauseBtn.addEventListener('click', () => {
    if (timerId) pauseTimer();
    else startTimer();
});

resetBtn.addEventListener('click', resetTimer);

modeBtns.forEach(btn => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
});

toggleSettingsBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
});

saveSettingsBtn.addEventListener('click', () => {
    modes.work.time = parseInt(workInput.value) * 60;
    modes.short.time = parseInt(shortInput.value) * 60;
    modes.long.time = parseInt(longInput.value) * 60;
    
    settingsPanel.classList.add('hidden');
    switchMode(currentMode);
});

// Initialize
switchMode('work');
updateDisplay();
