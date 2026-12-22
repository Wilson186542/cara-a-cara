/* Cara a Cara Online — Real-time 2-Player Multiplayer (MQTT over WSS) + Offline Mode */

const STORAGE_KEY = "cara_a_cara_online_v2";
const TOPIC_PREFIX = "caraacara/w186542/v3/";
const MQTT_BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt",
];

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

// Online multiplayer state (MQTT over WSS)
const net = {
  online: false,
  role: null, // "host" | "guest"
  roomCode: null,
  clientId: "u_" + Math.random().toString(36).slice(2, 10),
  client: null,
  brokerIndex: 0,
  connected: false, // true once BOTH players have shaken hands
  brokerConnected: false,
  peerId: null,
  joinTimer: null,
  connectTimeout: null,
  phase: "lobby", // "lobby" | "picking" | "playing" | "finished"
  myReady: false,
  oppReady: false,
  turn: "host",
  oppStanding: 24,
  myScore: 0,
  oppScore: 0,
  modeLockedBy: null, // "me" | "opp" | null
  waitingForGuessResult: false,
};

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

const turnBanner = document.getElementById("turn-banner");
const turnLabel = document.getElementById("turn-label");
const oppStandingBadge = document.getElementById("opp-standing-badge");
const bannerRoomChip = document.getElementById("banner-room-chip");

const secretSlot = document.getElementById("secret-slot");
const secretPreviewBtn = document.getElementById("secret-preview-btn");
const secretImg = document.getElementById("secret-img");
const secretName = document.getElementById("secret-name");
const toggleHideBtn = document.getElementById("toggle-hide-btn");
const toggleHideIcon = document.getElementById("toggle-hide-icon");
const toggleHideText = document.getElementById("toggle-hide-text");
const quickRandomBtn = document.getElementById("quick-random-btn");
const passTurnBtn = document.getElementById("pass-turn-btn");
const openGuessBtn = document.getElementById("open-guess-btn");

// Lobby modal
const lobbyModal = document.getElementById("lobby-modal");
const closeLobbyModalBtn = document.getElementById("close-lobby-modal");
const lobbyModeZoado = document.getElementById("lobby-mode-zoado");
const lobbyModeClassic = document.getElementById("lobby-mode-classic");
const lobbyInitialView = document.getElementById("lobby-initial-view");
const lobbyWaitingView = document.getElementById("lobby-waiting-view");
const lobbyWaitingStatus = document.getElementById("lobby-waiting-status");
const createRoomBtn = document.getElementById("create-room-btn");
const joinRoomForm = document.getElementById("join-room-form");
const roomCodeInput = document.getElementById("room-code-input");
const joinRoomBtn = document.getElementById("join-room-btn");
const lobbyError = document.getElementById("lobby-error");
const playOfflineBtn = document.getElementById("play-offline-btn");
const lobbyCodeDisplay = document.getElementById("lobby-code-display");
const copyLinkBtn = document.getElementById("copy-link-btn");
const whatsappShareBtn = document.getElementById("whatsapp-share-btn");
const cancelRoomBtn = document.getElementById("cancel-room-btn");

// Start / pick secret modal
const startModal = document.getElementById("start-modal");
const closeStartModalBtn = document.getElementById("close-start-modal");
const readyStatusBar = document.getElementById("ready-status-bar");
const myReadyChip = document.getElementById("my-ready-chip");
const oppReadyChip = document.getElementById("opp-ready-chip");
const startModalSubtitle = document.getElementById("start-modal-subtitle");
const modalModeZoado = document.getElementById("modal-mode-zoado");
const modalModeClassic = document.getElementById("modal-mode-classic");
const modeLockNote = document.getElementById("mode-lock-note");
const startRandomBtn = document.getElementById("start-random-btn");
const startManualBtn = document.getElementById("start-manual-btn");
const manualPicker = document.getElementById("manual-picker");
const manualGrid = document.getElementById("manual-grid");
const resetBoardOnlyBtn = document.getElementById("reset-board-only-btn");
const openLobbyFromStartBtn = document.getElementById("open-lobby-from-start-btn");
const resetScoreBtn = document.getElementById("reset-score-btn");

// Guess modal
const guessModal = document.getElementById("guess-modal");
const closeGuessModalBtn = document.getElementById("close-guess-modal");
const guessListView = document.getElementById("guess-list-view");
const guessSubtitle = document.getElementById("guess-subtitle");
const guessToggleAllBtn = document.getElementById("guess-toggle-all-btn");
const guessGrid = document.getElementById("guess-grid");
const guessRevealView = document.getElementById("guess-reveal-view");
const revealBanner = document.getElementById("reveal-banner");
const revealImg = document.getElementById("reveal-img");
const revealName = document.getElementById("reveal-name");
const revealPrompt = document.getElementById("reveal-prompt");
const revealOfflineActions = document.getElementById("reveal-offline-actions");
const revealOnlineActions = document.getElementById("reveal-online-actions");
const guessWinBtn = document.getElementById("guess-win-btn");
const guessMissBtn = document.getElementById("guess-miss-btn");
const confirmOnlineGuessBtn = document.getElementById("confirm-online-guess-btn");
const cancelOnlineGuessBtn = document.getElementById("cancel-online-guess-btn");
const guessBackBtn = document.getElementById("guess-back-btn");

// Result modal
const resultModal = document.getElementById("result-modal");
const resultTitle = document.getElementById("result-title");
const resultSubtitle = document.getElementById("result-subtitle");
const resultMyImg = document.getElementById("result-my-img");
const resultMyName = document.getElementById("result-my-name");
const resultOppImg = document.getElementById("result-opp-img");
const resultOppName = document.getElementById("result-opp-name");
const resultScorePill = document.getElementById("result-score-pill");
const rematchBtn = document.getElementById("rematch-btn");

// Secret zoom modal
const secretZoomModal = document.getElementById("secret-zoom-modal");
const closeZoomModalBtn = document.getElementById("close-zoom-modal");
const zoomImg = document.getElementById("zoom-img");
const zoomName = document.getElementById("zoom-name");
const zoomHideBtn = document.getElementById("zoom-hide-btn");
const zoomRandomBtn = document.getElementById("zoom-random-btn");

const toastEl = document.getElementById("toast");

/* ---------- Helpers & Storage ---------- */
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

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function getActiveCharacters() {
  return state.mode === "classic" ? CLASSIC_CHARACTERS : ZOADO_CHARACTERS;
}

function getCharacter(id) {
  return getActiveCharacters().find((c) => c.id === id) || null;
}

function isMyTurn() {
  return !net.online || (net.phase === "playing" && net.turn === net.role);
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getShareUrl(code) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("sala", code);
  return url.toString();
}

function showToast(msg, duration = 2600) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, duration);
}

function showLobbyError(msg) {
  if (!msg) {
    lobbyError.classList.add("hidden");
    lobbyError.textContent = "";
    return;
  }
  lobbyError.textContent = msg;
  lobbyError.classList.remove("hidden");
}

/* ---------- Theme & Mode ---------- */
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

function updateModeUI() {
  const isZoado = state.mode === "zoado";
  modeToggleIcon.textContent = isZoado ? "🤡" : "🧑";
  modeToggleLabel.textContent = isZoado ? "Zoado" : "Clássico";

  [modalModeZoado, lobbyModeZoado].forEach((b) => b.classList.toggle("active", isZoado));
  [modalModeClassic, lobbyModeClassic].forEach((b) => b.classList.toggle("active", !isZoado));

  const lockedOnline = net.online && (net.phase === "playing" || net.myReady || net.modeLockedBy === "opp");
  [modalModeZoado, modalModeClassic].forEach((b) => {
    b.disabled = lockedOnline;
  });
  modeToggleBtn.disabled = net.online && net.phase === "playing";

  if (net.online && net.modeLockedBy === "opp") {
    modeLockNote.textContent = `Modo definido pelo outro jogador (${isZoado ? "Zoado 🤡" : "Clássico 🧑"}).`;
    modeLockNote.classList.remove("hidden");
  } else if (net.online && net.modeLockedBy === "me" && net.phase === "picking") {
    modeLockNote.textContent = "Você definiu o modo desta partida para os dois.";
    modeLockNote.classList.remove("hidden");
  } else {
    modeLockNote.classList.add("hidden");
  }
}

function setMode(newMode, { fromRemote = false } = {}) {
  if (newMode !== "zoado" && newMode !== "classic") return;

  if (!fromRemote && net.online) {
    if (net.phase === "playing") {
      showToast("Termine a rodada para trocar o modo!");
      return;
    }
    if (net.modeLockedBy === "opp") {
      showToast("O modo já foi definido pelo outro jogador!");
      return;
    }
    net.modeLockedBy = "me";
    sendMsg({ type: "sync_mode", mode: newMode });
  }

  const changed = state.mode !== newMode;
  state.mode = newMode;

  if (changed) {
    state.flipped = [];
    state.secretId = null;
    state.secretHidden = false;
    if (net.online) {
      net.myReady = false;
      net.oppReady = false;
      net.oppStanding = getActiveCharacters().length;
    }
  }

  saveState();
  updateModeUI();
  renderBoard();
  renderManualGrid();
  updateReadyUI();

  if (changed) {
    if (fromRemote) {
      showToast(`Modo definido: ${newMode === "zoado" ? "Zoado 🤡" : "Clássico 🧑"}`);
    } else {
      showToast(newMode === "zoado" ? "Modo Zoado ativado! 🤡" : "Modo Clássico ativado! 🧑");
    }
  }
}

/* ---------- Board & HUD ---------- */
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

  if (net.online) {
    scoreValue.textContent = `${net.myScore}×${net.oppScore}`;
    scoreBtn.title = "Placar: Você × Outro";
    newGameBtn.textContent = "Sala";
  } else {
    scoreValue.textContent = `⭐ ${state.score}`;
    scoreBtn.title = "Toque para +1 ponto";
    newGameBtn.textContent = "Sala / Nova";
  }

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

  // Turn banner & online buttons
  if (net.online && net.connected) {
    turnBanner.classList.remove("hidden");
    bannerRoomChip.textContent = net.roomCode || "----";
    oppStandingBadge.textContent = `Outro: ${net.oppStanding}/${chars.length}`;

    const myTurn = net.phase === "playing" && net.turn === net.role;
    turnBanner.classList.toggle("is-my-turn", myTurn);

    if (net.phase === "picking") {
      turnLabel.textContent = "🎭 Escolhendo pessoas...";
    } else if (net.phase === "finished") {
      turnLabel.textContent = "🏁 Rodada encerrada!";
    } else if (net.waitingForGuessResult) {
      turnLabel.textContent = "⏳ Checando chute...";
    } else if (myTurn) {
      turnLabel.textContent = "🟢 SUA VEZ!";
    } else {
      turnLabel.textContent = "⏳ VEZ DO OUTRO";
    }

    passTurnBtn.classList.remove("hidden");
    passTurnBtn.disabled = !myTurn || net.waitingForGuessResult;
    openGuessBtn.disabled = !myTurn || net.waitingForGuessResult;
    quickRandomBtn.disabled = net.phase === "playing";
  } else {
    turnBanner.classList.add("hidden");
    passTurnBtn.classList.add("hidden");
    openGuessBtn.disabled = false;
    quickRandomBtn.disabled = false;
  }

  updateModeUI();
  updateReadyUI();
}

function updateReadyUI() {
  if (!net.online) {
    readyStatusBar.classList.add("hidden");
    startModalSubtitle.innerHTML =
      "Escolha quem vai ser a <strong>sua pessoa secreta</strong> (aquela que o outro jogador precisa adivinhar):";
    return;
  }
  readyStatusBar.classList.remove("hidden");
  myReadyChip.textContent = net.myReady ? "Você: Pronto ✅" : "Você: Escolhendo...";
  myReadyChip.classList.toggle("is-ready", net.myReady);
  oppReadyChip.textContent = net.oppReady ? "Outro: Pronto ✅" : "Outro: Escolhendo...";
  oppReadyChip.classList.toggle("is-ready", net.oppReady);

  if (net.myReady && !net.oppReady) {
    startModalSubtitle.textContent = "Aguardando o outro jogador escolher a pessoa dele...";
  } else {
    startModalSubtitle.innerHTML =
      "Escolha a <strong>sua pessoa secreta</strong>. Assim que os dois escolherem, começa automaticamente!";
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

  if (net.online && net.connected) {
    sendMsg({ type: "standing", count: standing });
  }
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
      confirmSecretChoice(char.id, { resetFlipped: true });
    });
    manualGrid.appendChild(btn);
  });
}

function confirmSecretChoice(id, { resetFlipped = false } = {}) {
  selectSecret(id, { resetFlipped });
  const char = getCharacter(id);

  if (net.online && net.connected) {
    net.myReady = true;
    sendMsg({ type: "ready", ready: true });
    sendMsg({ type: "standing", count: getActiveCharacters().length - state.flipped.length });
    updateHUD();
    showToast(`Você escolheu ${char ? char.name : ""}!`);

    // Stay open showing waiting status until both are ready
    checkBothReadyAndStart();
  } else {
    startModal.classList.add("hidden");
    showToast(`Sua pessoa secreta é ${char ? char.name : ""}!`);
  }
}

function checkBothReadyAndStart() {
  if (!net.online || !net.connected) return;
  if (net.phase !== "picking") return;
  if (net.myReady && net.oppReady && net.role === "host") {
    const firstTurn = Math.random() < 0.5 ? "host" : "guest";
    sendMsg({ type: "start_match", firstTurn });
    beginOnlineMatch(firstTurn);
  }
}

function beginOnlineMatch(firstTurn) {
  net.phase = "playing";
  net.turn = firstTurn;
  net.waitingForGuessResult = false;
  startModal.classList.add("hidden");
  resultModal.classList.add("hidden");
  lobbyModal.classList.add("hidden");
  updateHUD();
  if (firstTurn === net.role) {
    showToast("🎮 Começou! É a SUA VEZ!", 3200);
  } else {
    showToast("🎮 Começou! Vez do outro jogador.", 3200);
  }
}

function openStartModal() {
  manualPicker.classList.add("hidden");
  updateModeUI();
  updateReadyUI();
  renderManualGrid();
  startModal.classList.remove("hidden");
}

function openLobbyModal() {
  showLobbyError("");
  closeLobbyModalBtn.classList.toggle("hidden", !net.connected && lobbyModal.dataset.allowClose !== "1");
  lobbyInitialView.classList.remove("hidden");
  lobbyWaitingView.classList.add("hidden");
  updateModeUI();
  lobbyModal.classList.remove("hidden");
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
  if (net.online && net.connected) {
    sendMsg({ type: "standing", count: getActiveCharacters().length });
  }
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
  zoomRandomBtn.classList.toggle("hidden", net.online && net.phase === "playing");
  secretZoomModal.classList.remove("hidden");
}

/* ---------- Guess Flow ---------- */
function openGuessModal() {
  if (net.online && !isMyTurn()) {
    showToast("Espere a sua vez para chutar!");
    return;
  }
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
  const candidates = guessShowAll ? chars : chars.filter((c) => !flippedSet.has(c.id));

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

  if (net.online && net.connected) {
    revealBanner.textContent = "CONFIRMAR CHUTE:";
    revealPrompt.textContent = "O jogo vai checar automaticamente com a pessoa secreta do outro!";
    revealOfflineActions.classList.add("hidden");
    revealOnlineActions.classList.remove("hidden");
  } else {
    revealBanner.textContent = "EU CHUTO:";
    revealPrompt.textContent = "Mostre para o outro jogador e pergunte se você acertou!";
    revealOfflineActions.classList.remove("hidden");
    revealOnlineActions.classList.add("hidden");
  }

  guessListView.classList.add("hidden");
  guessRevealView.classList.remove("hidden");
}

function showResultModal({ iWon, guessedId, oppSecretId }) {
  const myChar = getCharacter(state.secretId) || getActiveCharacters()[0];
  const oppChar = getCharacter(oppSecretId) || getCharacter(guessedId) || getActiveCharacters()[0];

  resultTitle.textContent = iWon ? "🎉 VOCÊ ACERTOU!" : "😅 O OUTRO ACERTOU!";
  resultSubtitle.textContent = iWon
    ? `Você adivinhou: ${oppChar.name}!`
    : `Acertaram a sua pessoa (${myChar.name})!`;

  resultMyImg.src = myChar.img;
  resultMyImg.alt = myChar.name;
  resultMyName.textContent = myChar.name;
  resultOppImg.src = oppChar.img;
  resultOppImg.alt = oppChar.name;
  resultOppName.textContent = oppChar.name;
  resultScorePill.textContent = `Você ${net.myScore} × ${net.oppScore} Outro`;

  guessModal.classList.add("hidden");
  secretZoomModal.classList.add("hidden");
  resultModal.classList.remove("hidden");

  if (iWon) fireConfetti();
}

/* ---------- MQTT over WSS Networking ---------- */
function getHostTopic(code) {
  return `${TOPIC_PREFIX}${code}/host`;
}

function getEventsTopic(code) {
  return `${TOPIC_PREFIX}${code}/events`;
}

function clearNetTimers() {
  if (net.joinTimer) {
    clearInterval(net.joinTimer);
    net.joinTimer = null;
  }
  if (net.connectTimeout) {
    clearTimeout(net.connectTimeout);
    net.connectTimeout = null;
  }
}

function destroyPeer() {
  clearNetTimers();
  if (net.client) {
    try {
      if (net.role === "host" && net.roomCode && net.client.connected) {
        net.client.publish(getHostTopic(net.roomCode), "", { retain: true, qos: 0 });
      }
      net.client.end(true);
    } catch {}
    net.client = null;
  }
  net.online = false;
  net.connected = false;
  net.brokerConnected = false;
  net.role = null;
  net.roomCode = null;
  net.peerId = null;
  net.phase = "lobby";
  net.myReady = false;
  net.oppReady = false;
  net.modeLockedBy = null;
  net.waitingForGuessResult = false;
}

function sendMsg(payload) {
  if (!net.client || !net.roomCode) return;
  try {
    const packet = JSON.stringify({ ...payload, from: net.clientId });
    net.client.publish(getEventsTopic(net.roomCode), packet, { qos: 1 });
  } catch (e) {
    console.warn("sendMsg error:", e);
  }
}

function onBothPlayersConnected(initialMode) {
  if (net.connected) return;
  clearNetTimers();
  net.connected = true;
  net.online = true;
  net.phase = "picking";
  net.myReady = false;
  net.oppReady = false;
  net.oppStanding = getActiveCharacters().length;
  net.waitingForGuessResult = false;

  if (initialMode === "zoado" || initialMode === "classic") {
    state.mode = initialMode;
  }

  state.flipped = [];
  state.secretId = null;
  state.secretHidden = false;
  if (net.role === "guest") {
    state.theme = "blue";
    applyTheme();
  }
  saveState();

  lobbyModal.classList.add("hidden");
  renderBoard();
  openStartModal();
  showToast("🔗 Conectado! Escolha sua pessoa secreta.");
}

function handleRemoteMsg(msg) {
  if (!msg || typeof msg !== "object") return;
  if (msg.from === net.clientId) return;

  switch (msg.type) {
    case "join": {
      if (net.role !== "host") return;
      if (net.peerId && net.peerId !== msg.from && net.connected) return;
      net.peerId = msg.from;
      net.modeLockedBy = "me";
      sendMsg({
        type: "welcome",
        to: msg.from,
        mode: state.mode,
        hostReady: net.myReady,
        phase: net.phase,
        turn: net.turn,
      });
      if (!net.connected) {
        onBothPlayersConnected(state.mode);
      }
      break;
    }
    case "welcome": {
      if (net.role !== "guest") return;
      if (msg.to && msg.to !== net.clientId) return;
      net.peerId = msg.from;
      net.modeLockedBy = "opp";
      if (!net.connected) {
        onBothPlayersConnected(msg.mode);
      }
      if (msg.hostReady) {
        net.oppReady = true;
        updateHUD();
      }
      break;
    }
    case "sync_mode": {
      if (msg.mode === "zoado" || msg.mode === "classic") {
        net.modeLockedBy = "opp";
        setMode(msg.mode, { fromRemote: true });
      }
      break;
    }
    case "ready": {
      net.oppReady = Boolean(msg.ready);
      updateHUD();
      if (net.oppReady && !net.myReady) {
        showToast("O outro jogador já escolheu! Sua vez.");
      }
      checkBothReadyAndStart();
      break;
    }
    case "start_match": {
      beginOnlineMatch(msg.firstTurn === "guest" ? "guest" : "host");
      break;
    }
    case "standing": {
      if (Number.isInteger(msg.count)) {
        net.oppStanding = Math.max(0, Math.min(getActiveCharacters().length, msg.count));
        updateHUD();
      }
      break;
    }
    case "pass_turn": {
      net.turn = net.role;
      updateHUD();
      showToast("🟢 O outro passou a vez! SUA VEZ!");
      break;
    }
    case "guess": {
      const guessedId = msg.guessedId;
      const guessedChar = getCharacter(guessedId);
      const correct = guessedId === state.secretId;

      sendMsg({
        type: "guess_result",
        guessedId,
        correct,
        targetSecretId: state.secretId,
      });

      if (correct) {
        net.oppScore += 1;
        net.phase = "finished";
        updateHUD();
      } else {
        net.turn = net.role;
        updateHUD();
        showToast(
          `😅 O outro chutou ${guessedChar ? guessedChar.name : "?"} e ERROU! SUA VEZ!`,
          3400
        );
      }
      break;
    }
    case "guess_result": {
      net.waitingForGuessResult = false;
      const guessedChar = getCharacter(msg.guessedId);

      if (msg.correct) {
        net.myScore += 1;
        net.phase = "finished";
        sendMsg({
          type: "reveal_win",
          winnerRole: net.role,
          winnerSecretId: state.secretId,
          loserSecretId: msg.targetSecretId,
          guessedId: msg.guessedId,
        });
        updateHUD();
        showResultModal({
          iWon: true,
          guessedId: msg.guessedId,
          oppSecretId: msg.targetSecretId,
        });
      } else {
        guessModal.classList.add("hidden");
        if (!state.flipped.includes(msg.guessedId)) {
          toggleCard(msg.guessedId);
        }
        net.turn = net.role === "host" ? "guest" : "host";
        updateHUD();
        showToast(`❌ Não era ${guessedChar ? guessedChar.name : "?"}! Passou a vez.`, 3200);
      }
      break;
    }
    case "reveal_win": {
      showResultModal({
        iWon: false,
        guessedId: msg.guessedId,
        oppSecretId: msg.winnerSecretId,
      });
      break;
    }
    case "rematch": {
      startOnlineRematch({ fromRemote: true });
      break;
    }
  }
}

function startOnlineRematch({ fromRemote = false } = {}) {
  state.flipped = [];
  state.secretId = null;
  state.secretHidden = false;
  saveState();

  net.phase = "picking";
  net.myReady = false;
  net.oppReady = false;
  net.modeLockedBy = null;
  net.oppStanding = getActiveCharacters().length;
  net.waitingForGuessResult = false;

  resultModal.classList.add("hidden");
  guessModal.classList.add("hidden");
  renderBoard();
  openStartModal();

  if (!fromRemote) {
    sendMsg({ type: "rematch" });
  } else {
    showToast("🔄 Nova rodada iniciada!");
  }
}

function connectMqttRoom({ role, code, brokerIndex = 0 }) {
  if (typeof mqtt === "undefined") {
    showLobbyError("Biblioteca de conexão não carregou. Recarregue a página.");
    lobbyInitialView.classList.remove("hidden");
    lobbyWaitingView.classList.add("hidden");
    return;
  }

  clearNetTimers();
  if (net.client) {
    try {
      net.client.end(true);
    } catch {}
    net.client = null;
  }

  net.role = role;
  net.roomCode = code;
  net.online = true;
  net.connected = false;
  net.brokerConnected = false;
  net.brokerIndex = brokerIndex;
  net.phase = "lobby";

  const brokerUrl = MQTT_BROKERS[brokerIndex];
  const mqttClientId = `cara_${net.clientId}_${Math.floor(Math.random() * 1000)}`;
  const client = mqtt.connect(brokerUrl, {
    clientId: mqttClientId,
    clean: true,
    keepalive: 25,
    reconnectPeriod: 1500,
    connectTimeout: 6000,
    timerVariant: "native",
  });
  net.client = client;

  // Failover to backup broker if first broker doesn't connect quickly
  net.connectTimeout = setTimeout(() => {
    if (!net.brokerConnected && net.client === client) {
      if (brokerIndex + 1 < MQTT_BROKERS.length) {
        lobbyWaitingStatus.textContent = "Tentando servidor alternativo...";
        connectMqttRoom({ role, code, brokerIndex: brokerIndex + 1 });
      } else {
        showLobbyError("Não foi possível conectar ao servidor online. Verifique sua internet!");
        lobbyInitialView.classList.remove("hidden");
        lobbyWaitingView.classList.add("hidden");
        destroyPeer();
      }
    }
  }, 5500);

  client.on("connect", () => {
    if (net.client !== client) return;
    net.brokerConnected = true;
    clearTimeout(net.connectTimeout);
    net.connectTimeout = null;

    const hostTopic = getHostTopic(code);
    const eventsTopic = getEventsTopic(code);

    client.subscribe([hostTopic, eventsTopic], { qos: 1 }, (err) => {
      if (err) {
        console.warn("Subscribe error:", err);
        return;
      }

      if (role === "host") {
        // Publish retained room presence so Guest sees the room even if Host switches to WhatsApp
        client.publish(
          hostTopic,
          JSON.stringify({ hostId: net.clientId, mode: state.mode, ts: Date.now() }),
          { retain: true, qos: 1 }
        );
        if (!net.connected) {
          lobbyWaitingStatus.textContent = "Sala pronta! Aguardando outro jogador entrar...";
        }
      } else {
        lobbyWaitingStatus.textContent = "Conectado! Procurando a sala...";
        const sendJoin = () => {
          if (!net.connected && net.client === client && client.connected) {
            sendMsg({ type: "join" });
          }
        };
        sendJoin();
        if (net.joinTimer) clearInterval(net.joinTimer);
        net.joinTimer = setInterval(sendJoin, 2000);
      }
    });
  });

  client.on("message", (topic, payloadBuf) => {
    if (net.client !== client) return;
    const raw = payloadBuf ? payloadBuf.toString() : "";
    if (!raw) return;

    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (topic === getHostTopic(code)) {
      if (role === "guest" && !net.connected && msg.hostId && msg.hostId !== net.clientId) {
        lobbyWaitingStatus.textContent = "Sala encontrada! Aguardando criador conectar...";
        sendMsg({ type: "join" });
      }
      return;
    }

    if (topic === getEventsTopic(code)) {
      handleRemoteMsg(msg);
    }
  });

  client.on("error", (err) => {
    console.warn("MQTT error:", err);
  });
}

function createRoom() {
  showLobbyError("");
  destroyPeer();

  const code = generateRoomCode();
  net.modeLockedBy = "me";

  lobbyInitialView.classList.add("hidden");
  lobbyWaitingView.classList.remove("hidden");
  document.querySelector(".lobby-share-actions").classList.remove("hidden");
  lobbyCodeDisplay.textContent = code;
  lobbyWaitingStatus.textContent = "Criando sala...";

  const shareUrl = getShareUrl(code);
  const waText = encodeURIComponent(`Vem jogar Cara a Cara Online comigo! 🎮\nSala: ${code}\n${shareUrl}`);
  whatsappShareBtn.href = `https://wa.me/?text=${waText}`;

  connectMqttRoom({ role: "host", code, brokerIndex: 0 });
}

function joinRoom(rawCode) {
  const code = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length < 3) {
    showLobbyError("Digite o código da sala (ex: K7M2).");
    return;
  }

  showLobbyError("");
  destroyPeer();

  lobbyInitialView.classList.add("hidden");
  lobbyWaitingView.classList.remove("hidden");
  document.querySelector(".lobby-share-actions").classList.add("hidden");
  lobbyCodeDisplay.textContent = code;
  lobbyWaitingStatus.textContent = "Entrando na sala...";

  connectMqttRoom({ role: "guest", code, brokerIndex: 0 });
}

// Re-trigger handshake smoothly when returning from WhatsApp on mobile
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (!net.online || !net.client || !net.roomCode) return;
  if (!net.client.connected) {
    try {
      net.client.reconnect();
    } catch {}
  } else if (net.role === "guest" && !net.connected) {
    sendMsg({ type: "join" });
  }
});

/* ---------- Confetti Celebration ---------- */
function fireConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#facc15", "#ef4444", "#3b82f6", "#22c55e", "#f97316", "#ffffff"];
  const pieces = Array.from({ length: 120 }, () => ({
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
    if (alive && frame < 155) {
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
  if (!net.online) openStartModal();
});

[modalModeZoado, lobbyModeZoado].forEach((btn) =>
  btn.addEventListener("click", () => setMode("zoado"))
);
[modalModeClassic, lobbyModeClassic].forEach((btn) =>
  btn.addEventListener("click", () => setMode("classic"))
);

scoreBtn.addEventListener("click", () => {
  if (net.online) {
    showToast(`Placar: Você ${net.myScore} × ${net.oppScore} Outro`);
    return;
  }
  state.score += 1;
  saveState();
  updateHUD();
  showToast(`Placar: ${state.score} ⭐`);
});

newGameBtn.addEventListener("click", () => {
  if (net.online && net.connected) {
    openStartModal();
  } else {
    lobbyModal.dataset.allowClose = "1";
    openLobbyModal();
  }
});

// Lobby listeners
closeLobbyModalBtn.addEventListener("click", () => lobbyModal.classList.add("hidden"));
createRoomBtn.addEventListener("click", createRoom);
joinRoomForm.addEventListener("submit", (e) => {
  e.preventDefault();
  joinRoom(roomCodeInput.value);
});
roomCodeInput.addEventListener("input", () => {
  roomCodeInput.value = roomCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});
copyLinkBtn.addEventListener("click", async () => {
  const url = getShareUrl(net.roomCode);
  try {
    await navigator.clipboard.writeText(url);
    showToast("📋 Link copiado! Mande no WhatsApp.");
  } catch {
    showToast(`Código da sala: ${net.roomCode}`);
  }
});
cancelRoomBtn.addEventListener("click", () => {
  destroyPeer();
  lobbyInitialView.classList.remove("hidden");
  lobbyWaitingView.classList.add("hidden");
  updateHUD();
});
playOfflineBtn.addEventListener("click", () => {
  destroyPeer();
  lobbyModal.classList.add("hidden");
  updateHUD();
  if (!state.secretId) openStartModal();
});

// Start modal listeners
closeStartModalBtn.addEventListener("click", () => startModal.classList.add("hidden"));
startRandomBtn.addEventListener("click", () => {
  const chars = getActiveCharacters();
  let pool = chars;
  if (chars.length > 1 && state.secretId !== null) {
    pool = chars.filter((c) => c.id !== state.secretId);
  }
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  confirmSecretChoice(chosen.id, { resetFlipped: true });
});
startManualBtn.addEventListener("click", () => {
  manualPicker.classList.toggle("hidden");
});
resetBoardOnlyBtn.addEventListener("click", () => {
  resetBoard();
  startModal.classList.add("hidden");
});
openLobbyFromStartBtn.addEventListener("click", () => {
  startModal.classList.add("hidden");
  lobbyModal.dataset.allowClose = "1";
  openLobbyModal();
});
resetScoreBtn.addEventListener("click", () => {
  if (net.online) {
    net.myScore = 0;
    net.oppScore = 0;
  } else {
    state.score = 0;
    saveState();
  }
  updateHUD();
  showToast("Placar zerado!");
});

// Dock listeners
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
  const chosen = pickRandomSecret({ resetFlipped: false });
  if (net.online && net.phase === "picking") {
    net.myReady = true;
    sendMsg({ type: "ready", ready: true });
    checkBothReadyAndStart();
  }
  updateHUD();
});

passTurnBtn.addEventListener("click", () => {
  if (!net.online || !isMyTurn()) return;
  net.turn = net.role === "host" ? "guest" : "host";
  sendMsg({ type: "pass_turn" });
  updateHUD();
  showToast("➡️ Você passou a vez!");
});

openGuessBtn.addEventListener("click", openGuessModal);

// Guess modal listeners
closeGuessModalBtn.addEventListener("click", () => guessModal.classList.add("hidden"));
guessToggleAllBtn.addEventListener("click", () => {
  guessShowAll = !guessShowAll;
  renderGuessGrid();
});
guessBackBtn.addEventListener("click", () => {
  guessRevealView.classList.add("hidden");
  guessListView.classList.remove("hidden");
});
cancelOnlineGuessBtn.addEventListener("click", () => {
  guessRevealView.classList.add("hidden");
  guessListView.classList.remove("hidden");
});
confirmOnlineGuessBtn.addEventListener("click", () => {
  if (!net.online || !net.connected || currentGuessId === null) return;
  net.waitingForGuessResult = true;
  sendMsg({ type: "guess", guessedId: currentGuessId });
  updateHUD();
  guessModal.classList.add("hidden");
  showToast("🎯 Chute enviado! Checando...");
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

// Result modal
rematchBtn.addEventListener("click", () => {
  startOnlineRematch({ fromRemote: false });
});

// Secret zoom modal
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

// Close modals on backdrop click
[startModal, guessModal, secretZoomModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

// Initialize
applyTheme();
updateModeUI();
renderBoard();

const urlParams = new URLSearchParams(window.location.search);
const roomParam = urlParams.get("sala");
if (roomParam) {
  openLobbyModal();
  roomCodeInput.value = roomParam.toUpperCase().replace(/[^A-Z0-9]/g, "");
  joinRoom(roomParam);
} else {
  openLobbyModal();
}
