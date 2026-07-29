const portraitWrap = document.querySelector('.codec__portrait-frame');
const portrait = document.getElementById('portrait');
const gridOverlay = document.getElementById('gridOverlay');
const dialogueText = document.getElementById('dialogueText');

const WRAP_H = portraitWrap.clientHeight;
const MAX_ROW_H = Math.max(...ROWS.map((r) => r.h));
const SCALE = WRAP_H / MAX_ROW_H;

portrait.style.backgroundImage = 'url(assets/otacon-sheet.png)';
portrait.style.backgroundSize = `${SHEET_W * SCALE}px ${SHEET_H * SCALE}px`;

let currentPose = 'idle';

function setPortrait(state) {
  const box = OTACON_SPRITES[state];
  if (!box) return;
  currentPose = state;
  portrait.style.width = `${box.w * SCALE}px`;
  portrait.style.height = `${box.h * SCALE}px`;
  portrait.style.backgroundPosition = `-${box.x * SCALE}px -${box.y * SCALE}px`;
}

setPortrait('idle');

// --- streaming/typewriter text core -----------------------------------

let idleTimer = null;
let talkFlicker = null;
let baseState = 'idle';

function startTalking() {
  if (talkFlicker) return;
  let toggle = false;
  talkFlicker = setInterval(() => {
    setPortrait(toggle ? 'talk2' : 'talk1');
    toggle = !toggle;
  }, 150);
}

function stopTalking() {
  clearInterval(talkFlicker);
  talkFlicker = null;
  setPortrait(baseState);
}

function appendText(chunk) {
  dialogueText.textContent += chunk;
  startTalking();
  clearTimeout(idleTimer);
  idleTimer = setTimeout(stopTalking, 400);
}

function clearDialogue() {
  dialogueText.textContent = '';
}

async function sayText(text, { state = 'idle', charDelay = 25 } = {}) {
  baseState = state;
  clearDialogue();
  for (const ch of text) {
    appendText(ch);
    await new Promise((r) => setTimeout(r, charDelay));
  }
}

// Adapter for a real streaming source later: EventSource, a fetch()
// ReadableStream reader, or a WebSocket — all call appendText per chunk.
async function streamFrom(source, { state = 'idle' } = {}) {
  baseState = state;
  clearDialogue();
  if (source instanceof EventSource) {
    source.onmessage = (e) => appendText(e.data);
    return;
  }
  if (source instanceof WebSocket) {
    source.onmessage = (e) => appendText(e.data);
    return;
  }
  if (typeof source.read === 'function') { // ReadableStreamDefaultReader
    const decoder = new TextDecoder();
    let done, value;
    while (({ done, value } = await source.read()) && !done) {
      appendText(decoder.decode(value, { stream: true }));
    }
  }
}

// --- debug grid overlay --------------------------------------------------

let gridOn = false;
document.addEventListener('keydown', (e) => {
  if (e.key !== 'g') return;
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  gridOn = !gridOn;
  gridOverlay.classList.toggle('active', gridOn);
});

portraitWrap.addEventListener('click', (e) => {
  if (!gridOn) return;
  const rect = portrait.getBoundingClientRect();
  const x = (e.clientX - rect.left) / SCALE;
  const y = (e.clientY - rect.top) / SCALE;
  console.log(`sheet coords: x=${Math.round(x)} y=${Math.round(y)} (col ${Math.floor(x / COL_W)}, row ${Math.floor(y / ROW_H)})`);
});

// --- demo controls --------------------------------------------------

const controlsBar = document.getElementById('controls');
for (const state of OTACON_STATE_ORDER) {
  const btn = document.createElement('button');
  btn.textContent = state;
  btn.addEventListener('click', () => {
    baseState = state;
    setPortrait(state);
  });
  controlsBar.appendChild(btn);
}

document.getElementById('sendBtn').addEventListener('click', () => {
  const input = document.getElementById('textInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sayText(text, { state: currentPose === 'idle' ? 'idle' : currentPose });
});

document.getElementById('textInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('sendBtn').click();
});
