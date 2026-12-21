/* Cara a Cara Online — Game Logic */

const STORAGE_KEY = "cara_a_cara_online_v2";

const CLASSIC_CHARACTERS = [
  { id: 1, name: "Luzia", img: "assets/people/01.jpg" },
  { id: 2, name: "Pedro", img: "assets/people/02.jpg" },
  { id: 3, name: "João", img: "assets/people/03.jpg" },
  { id: 4, name: "Patrícia", img: "assets/people/04.jpg" },
  { id: 5, name: "Carlos", img: "assets/people/05.jpg" },
  { id: 6, name: "Alessandra", img: "assets/people/06.jpg" },
  { id: 7, name: "Marcos", img: "assets/people/07.jpg" },
  { id: 8, name: "Clóvis", img: "assets/people/08.jpg" },
  { id: 9, name: "Andréia", img: "assets/people/09.jpg" },
  { id: 10, name: "Adriano", img: "assets/people/10.jpg" },
  { id: 11, name: "Carolina", img: "assets/people/11.jpg" },
  { id: 12, name: "Fernando", img: "assets/people/12.jpg" },
  { id: 13, name: "Renato", img: "assets/people/13.jpg" },
  { id: 14, name: "Beatriz", img: "assets/people/14.jpg" },
  { id: 15, name: "Thiago", img: "assets/people/15.jpg" },
  { id: 16, name: "Camila", img: "assets/people/16.jpg" },
  { id: 17, name: "Gustavo", img: "assets/people/17.jpg" },
  { id: 18, name: "Juliana", img: "assets/people/18.jpg" },
  { id: 19, name: "Rafael", img: "assets/people/19.jpg" },
  { id: 20, name: "Larissa", img: "assets/people/20.jpg" },
  { id: 21, name: "Bruno", img: "assets/people/21.jpg" },
  { id: 22, name: "Mariana", img: "assets/people/22.jpg" },
  { id: 23, name: "Diego", img: "assets/people/23.jpg" },
  { id: 24, name: "Fernanda", img: "assets/people/24.jpg" },
];

const ZOADO_CHARACTERS = [
  { id: 1, name: "Bolsonaro", img: "assets/zoado/01.jpg" },
  { id: 2, name: "Lula", img: "assets/zoado/02.jpg" },
  { id: 3, name: "Taylor Swift", img: "assets/zoado/03.png" },
  { id: 4, name: "Neymar", img: "assets/zoado/04.jpg" },
  { id: 5, name: "Faustão", img: "assets/zoado/05.jpg" },
  { id: 6, name: "Silvio Santos", img: "assets/zoado/06.jpg" },
  { id: 7, name: "Anitta", img: "assets/zoado/07.jpg" },
  { id: 8, name: "Xuxa", img: "assets/zoado/08.png" },
  { id: 9, name: "Gretchen", img: "assets/zoado/09.jpg" },
  { id: 10, name: "Elon Musk", img: "assets/zoado/10.jpg" },
  { id: 11, name: "Nicolas Cage", img: "assets/zoado/11.jpg" },
  { id: 12, name: "Einstein", img: "assets/zoado/12.jpg" },
  { id: 13, name: "Doge", img: "assets/zoado/13.jpg" },
  { id: 14, name: "Ronaldinho", img: "assets/zoado/14.jpg" },
  { id: 15, name: "Beyoncé", img: "assets/zoado/15.jpg" },
  { id: 16, name: "Messi", img: "assets/zoado/16.jpg" },
  { id: 17, name: "CR7", img: "assets/zoado/17.jpg" },
  { id: 18, name: "Zeca Pagodinho", img: "assets/zoado/18.jpg" },
  { id: 19, name: "Chaves", img: "assets/zoado/19.jpg" },
  { id: 20, name: "Snoop Dogg", img: "assets/zoado/20.jpg" },
  { id: 21, name: "The Rock", img: "assets/zoado/21.jpg" },
  { id: 22, name: "Lady Gaga", img: "assets/zoado/22.jpg" },
  { id: 23, name: "Donald Trump", img: "assets/zoado/23.jpg" },
  { id: 24, name: "Capivara", img: "assets/zoado/24.jpg" },
];

const DEFAULT_STATE = {
  theme: "red",
  mode: "zoado",
  flipped: [],
  secretId: null,
  secretHidden: false,
  score: 0,
};

let state = loadState();
let guessShowAll = false;
let currentGuessId = null;
let toastTimer = null;

// DOM elements
const boardGrid = document.getElementById("board-grid");
const remainingBadge = document.getElementById("remaining-badge");
const scoreBtn = document.getElementById("score-btn");
const scoreValue = document.getElementById("score-value");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeLabel = document.getElementById("theme-label");
const metaThemeColor = document.getElementById("meta-theme-color");
const newGameBtn = document.getElementById("new-game-btn");
const modeToggleBtn = document.getElementById("mode-toggle-btn");
const modeToggleIcon = document.getElementById("mode-toggle-icon");
const modeToggleLabel = document.getElementById("mode-toggle-label");
const modalModeZoado = document.getElementById("modal-mode-zoado");
const modalModeClassic = document.getElementById("modal-mode-classic");

const secretSlot = document.getElementById("secret-slot");
const secretPreviewBtn = document.getElementById("secret-preview-btn");
const secretImg = document.getElementById("secret-img");
const secretName = document.getElementById("secret-name");
const toggleHideBtn = document.getElementById("toggle-hide-btn");
const toggleHideIcon = document.getElementById("toggle-hide-icon");
const toggleHideText = document.getElementById("toggle-hide-text");
const quickRandomBtn = document.getElementById("quick-random-btn");
const openGuessBtn = document.getElementById("open-guess-btn");

const startModal = document.getElementById("start-modal");
const closeStartModalBtn = document.getElementById("close-start-modal");
const startRandomBtn = document.getElementById("start-random-btn");
const startManualBtn = document.getElementById("start-manual-btn");
const manualPicker = document.getElementById("manual-picker");
const manualGrid = document.getElementById("manual-grid");
const resetBoardOnlyBtn = document.getElementById("reset-board-only-btn");
const resetScoreBtn = document.getElementById("reset-score-btn");

const guessModal = document.getElementById("guess-modal");
const closeGuessModalBtn = document.getElementById("close-guess-modal");
const guessListView = document.getElementById("guess-list-view");
const guessSubtitle = document.getElementById("guess-subtitle");
const guessToggleAllBtn = document.getElementById("guess-toggle-all-btn");
const guessGrid = document.getElementById("guess-grid");
const guessRevealView = document.getElementById("guess-reveal-view");
const revealImg = document.getElementById("reveal-img");
const revealName = document.getElementById("reveal-name");
const guessWinBtn = document.getElementById("guess-win-btn");
const guessMissBtn = document.getElementById("guess-miss-btn");
const guessBackBtn = document.getElementById("guess-back-btn");

const secretZoomModal = document.getElementById("secret-zoom-modal");
const closeZoomModalBtn = document.getElementById("close-zoom-modal");
const zoomImg = document.getElementById("zoom-img");
const zoomName = document.getElementById("zoom-name");
const zoomHideBtn = document.getElementById("zoom-hide-btn");
const zoomRandomBtn = document.getElementById("zoom-random-btn");

const toastEl = document.getElementById("toast");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme === "blue" ? "blue" : "red",
      mode: parsed.mode === "classic" ? "classic" : "zoado",
      flipped: Array.isArray(parsed.flipped) ? parsed.flipped.filter((n) => Number.isInteger(n)) : [],
      secretId: Number.isInteger(parsed.secretId) ? parsed.secretId : null,
      secretHidden: Boolean(parsed.secretHidden),
      score: Number.isInteger(parsed.score) && parsed.score >= 0 ? parsed.score : 0,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function getActiveCharacters() {
  return state.mode === "classic" ? CLASSIC_CHARACTERS : ZOADO_CHARACTERS;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function getCharacter(id) {
  return getActiveCharacters().find((c) => c.id === id) || null;
}

function updateModeUI() {
  const isZoado = state.mode === "zoado";
  modeToggleIcon.textContent = isZoado ? "🤡" : "🧑";
  modeToggleLabel.textContent = isZoado ? "Zoado" : "Clássico";
  modalModeZoado.classList.toggle("active", isZoado);
  modalModeClassic.classList.toggle("active", !isZoado);
}

function setMode(newMode) {
  if (newMode !== "zoado" && newMode !== "classic") return;
  if (state.mode === newMode) {
    updateModeUI();
    return;
  }
  state.mode = newMode;
  state.flipped = [];
  state.secretId = null;
  state.secretHidden = false;
  saveState();
  updateModeUI();
  renderBoard();
  renderManualGrid();
  showToast(newMode === "zoado" ? "Modo Zoado ativado! 🤡" : "Modo Clássico ativado! 🧑");
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2200);
}

function applyTheme() {
  const isBlue = state.theme === "blue";
  document.body.classList.toggle("theme-blue", isBlue);
  document.body.classList.toggle("theme-red", !isBlue);
  themeLabel.textContent = isBlue ? "Vermelho" : "Azul";
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", isBlue ? "#1e56c9" : "#d92626");
  }
}

function toggleTheme() {
  state.theme = state.theme === "blue" ? "red" : "blue";
  saveState();
  applyTheme();
}

function renderBoard() {
  boardGrid.innerHTML = "";
  const flippedSet = new Set(state.flipped);
  const chars = getActiveCharacters();

  chars.forEach((char) => {
    const isFlipped = flippedSet.has(char.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `card-slot${isFlipped ? " flipped" : ""}`;
    btn.setAttribute("role", "gridcell");
    btn.setAttribute("aria-pressed", String(isFlipped));
    btn.setAttribute("aria-label", `${char.name}${isFlipped ? " (abaixado)" : ""}`);

    btn.innerHTML = `
      <div class="card-hinge-base" aria-hidden="true"></div>
      <div class="card-inner">
        <div class="card-face card-front">
          <div class="card-photo-wrap">
            <img src="${char.img}" alt="${char.name}" loading="eager" decoding="async" />
          </div>
          <div class="card-name-strip">${char.name}</div>
        </div>
        <div class="card-face card-back" aria-hidden="true">
          <div class="card-back-pattern">cara a cara<br>cara a cara<br>cara a cara</div>
          <div class="card-back-name">${char.name}</div>
        </div>
      </div>
    `;

    btn.addEventListener("click", () => toggleCard(char.id));
    boardGrid.appendChild(btn);
  });

  updateHUD();
}

function updateHUD() {
  const chars = getActiveCharacters();
  const standing = chars.length - state.flipped.length;
  remainingBadge.textContent = `${standing}/${chars.length}`;
  scoreValue.textContent = String(state.score);

  const secret = getCharacter(state.secretId);
  if (secret) {
    secretImg.src = secret.img;
    secretImg.alt = secret.name;
    secretName.textContent = state.secretHidden ? "••••••" : secret.name;
    secretSlot.classList.toggle("is-hidden", state.secretHidden);
    toggleHideIcon.textContent = state.secretHidden ? "👁️" : "🙈";
    toggleHideText.textContent = state.secretHidden ? "Mostrar" : "Ocultar";
  } else {
    secretImg.src = chars[0].img;
    secretName.textContent = "Escolher...";
    secretSlot.classList.add("is-hidden");
    toggleHideIcon.textContent = "👁️";
    toggleHideText.textContent = "Escolher";
  }
}

function toggleCard(id) {
  const chars = getActiveCharacters();
  const idx = state.flipped.indexOf(id);
  if (idx >= 0) {
    state.flipped.splice(idx, 1);
  } else {
    state.flipped.push(id);
  }
  saveState();

  const cardEls = boardGrid.querySelectorAll(".card-slot");
  const el = cardEls[id - 1];
  if (el) {
    const isFlipped = idx < 0;
    el.classList.toggle("flipped", isFlipped);
    el.setAttribute("aria-pressed", String(isFlipped));
    const char = getCharacter(id);
    if (char) {
      el.setAttribute("aria-label", `${char.name}${isFlipped ? " (abaixado)" : ""}`);
    }
  }
  const standing = chars.length - state.flipped.length;
  remainingBadge.textContent = `${standing}/${chars.length}`;
}

function renderManualGrid() {
  manualGrid.innerHTML = "";
  getActiveCharacters().forEach((char) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mini-card${state.secretId === char.id ? " selected" : ""}`;
    btn.innerHTML = `
      <img src="${char.img}" alt="${char.name}" loading="lazy" />
      <span>${char.name}</span>
    `;
    btn.addEventListener("click", () => {
      selectSecret(char.id, { resetFlipped: true });
      startModal.classList.add("hidden");
      showToast(`Sua pessoa secreta é ${char.name}!`);
    });
    manualGrid.appendChild(btn);
  });
}

function openStartModal() {
  manualPicker.classList.add("hidden");
  renderManualGrid();
  startModal.classList.remove("hidden");
}

function pickRandomSecret({ resetFlipped = false } = {}) {
  const chars = getActiveCharacters();
  let pool = chars;
  if (chars.length > 1 && state.secretId !== null) {
    pool = chars.filter((c) => c.id !== state.secretId);
  }
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  selectSecret(chosen.id, { resetFlipped });
  showToast(`Sorteado: ${chosen.name}!`);
  return chosen;
}

function selectSecret(id, { resetFlipped = false } = {}) {
  state.secretId = id;
  state.secretHidden = false;
  if (resetFlipped) {
    state.flipped = [];
  }
  saveState();
  renderBoard();
}

function resetBoard() {
  state.flipped = [];
  saveState();
  renderBoard();
  showToast("Todas as cartas levantadas!");
}

function toggleHideSecret() {
  if (!state.secretId) {
    openStartModal();
    return;
  }
  state.secretHidden = !state.secretHidden;
  saveState();
  updateHUD();
}

function openSecretZoom() {
  const secret = getCharacter(state.secretId);
  if (!secret) {
    openStartModal();
    return;
  }
  zoomImg.src = secret.img;
  zoomImg.alt = secret.name;
  zoomName.textContent = secret.name;
  secretZoomModal.classList.remove("hidden");
}

function openGuessModal() {
  guessShowAll = false;
  currentGuessId = null;
  guessRevealView.classList.add("hidden");
  guessListView.classList.remove("hidden");
  renderGuessGrid();
  guessModal.classList.remove("hidden");
}

function renderGuessGrid() {
  const chars = getActiveCharacters();
  const flippedSet = new Set(state.flipped);
  const candidates = guessShowAll
    ? chars
    : chars.filter((c) => !flippedSet.has(c.id));

  const list = candidates.length > 0 ? candidates : chars;
  guessToggleAllBtn.textContent = guessShowAll ? "Só de pé" : "Ver todas (24)";

  if (candidates.length === 0) {
    guessSubtitle.textContent = "Todas estão abaixadas — mostrando as 24:";
  } else if (guessShowAll) {
    guessSubtitle.textContent = "Todas as 24 pessoas:";
  } else {
    guessSubtitle.textContent = `Pessoas de pé (${list.length}): toque para chutar!`;
  }

  guessGrid.innerHTML = "";
  list.forEach((char) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mini-card";
    btn.innerHTML = `
      <img src="${char.img}" alt="${char.name}" loading="lazy" />
      <span>${char.name}</span>
    `;
    btn.addEventListener("click", () => confirmGuess(char.id));
    guessGrid.appendChild(btn);
  });
}

function confirmGuess(id) {
  const char = getCharacter(id);
  if (!char) return;
  currentGuessId = id;
  revealImg.src = char.img;
  revealImg.alt = char.name;
  revealName.textContent = char.name;
  guessListView.classList.add("hidden");
  guessRevealView.classList.remove("hidden");
}

/* ---------- Confetti Celebration ---------- */
function fireConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#facc15", "#ef4444", "#3b82f6", "#22c55e", "#f97316", "#ffffff"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: canvas.width * 0.5 + (Math.random() - 0.5) * 140,
    y: canvas.height * 0.52,
    vx: (Math.random() - 0.5) * 14,
    vy: -(Math.random() * 14 + 6),
    size: Math.random() * 9 + 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    gravity: 0.36,
  }));

  let frame = 0;
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach((p) => {
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y < canvas.height + 30) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    });
    frame++;
    if (alive && frame < 150) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(step);
}

/* ---------- Event Listeners ---------- */
themeToggleBtn.addEventListener("click", toggleTheme);

modeToggleBtn.addEventListener("click", () => {
  const next = state.mode === "zoado" ? "classic" : "zoado";
  setMode(next);
  openStartModal();
});

modalModeZoado.addEventListener("click", () => setMode("zoado"));
modalModeClassic.addEventListener("click", () => setMode("classic"));

scoreBtn.addEventListener("click", () => {
  state.score += 1;
  saveState();
  updateHUD();
  showToast(`Placar: ${state.score} ⭐`);
});

newGameBtn.addEventListener("click", openStartModal);
closeStartModalBtn.addEventListener("click", () => startModal.classList.add("hidden"));

startRandomBtn.addEventListener("click", () => {
  pickRandomSecret({ resetFlipped: true });
  startModal.classList.add("hidden");
});

startManualBtn.addEventListener("click", () => {
  manualPicker.classList.toggle("hidden");
});

resetBoardOnlyBtn.addEventListener("click", () => {
  resetBoard();
  startModal.classList.add("hidden");
});

resetScoreBtn.addEventListener("click", () => {
  state.score = 0;
  saveState();
  updateHUD();
  showToast("Placar zerado!");
});

secretPreviewBtn.addEventListener("click", () => {
  if (!state.secretId) {
    openStartModal();
  } else if (state.secretHidden) {
    toggleHideSecret();
  } else {
    openSecretZoom();
  }
});

toggleHideBtn.addEventListener("click", toggleHideSecret);

quickRandomBtn.addEventListener("click", () => {
  pickRandomSecret({ resetFlipped: false });
});

openGuessBtn.addEventListener("click", openGuessModal);
closeGuessModalBtn.addEventListener("click", () => guessModal.classList.add("hidden"));

guessToggleAllBtn.addEventListener("click", () => {
  guessShowAll = !guessShowAll;
  renderGuessGrid();
});

guessBackBtn.addEventListener("click", () => {
  guessRevealView.classList.add("hidden");
  guessListView.classList.remove("hidden");
});

guessMissBtn.addEventListener("click", () => {
  guessModal.classList.add("hidden");
  showToast("Não foi dessa vez! Continue jogando 😅");
});

guessWinBtn.addEventListener("click", () => {
  state.score += 1;
  saveState();
  updateHUD();
  guessModal.classList.add("hidden");
  fireConfetti();
  const guessed = getCharacter(currentGuessId);
  showToast(`🎉 Acertou ${guessed ? guessed.name : ""}! +1 ponto`);
  setTimeout(() => {
    openStartModal();
  }, 1100);
});

closeZoomModalBtn.addEventListener("click", () => secretZoomModal.classList.add("hidden"));
zoomHideBtn.addEventListener("click", () => {
  state.secretHidden = true;
  saveState();
  updateHUD();
  secretZoomModal.classList.add("hidden");
});
zoomRandomBtn.addEventListener("click", () => {
  const chosen = pickRandomSecret({ resetFlipped: false });
  zoomImg.src = chosen.img;
  zoomImg.alt = chosen.name;
  zoomName.textContent = chosen.name;
});

// Close modals when tapping backdrop
[startModal, guessModal, secretZoomModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

// Initialize
applyTheme();
updateModeUI();
renderBoard();
if (!state.secretId) {
  openStartModal();
}
