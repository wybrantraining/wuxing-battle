/* ============================================================
   五行之战 · THE BATTLE OF FIVE ELEMENTS
   Full Game Logic + Firebase Sync + Animations
   ============================================================ */

"use strict";

// ============================================================
// FIREBASE CONFIG — Replace with your own Firebase project
// ============================================================
const FIREBASE_CONFIG = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  databaseURL:       "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID"
};

// ============================================================
// CONSTANTS & ELEMENT DATA
// ============================================================
const ELEMENTS = {
  fire:    { zh: '火', en: 'Fire',    icon: '🔥', color: '#ff3a1a' },
  earth:   { zh: '土', en: 'Earth',   icon: '⛰️',  color: '#d4a017' },
  metal:   { zh: '金', en: 'Metal',   icon: '⚙️',  color: '#c0c8d8' },
  water:   { zh: '水', en: 'Water',   icon: '💧', color: '#1a8fff' },
  wood:    { zh: '木', en: 'Wood',    icon: '🌿', color: '#2ecc71' },
  bomb:    { zh: '炸弹', en: 'Bomb',   icon: '💣', color: '#8b0000' },
  penalty: { zh: '惩罚', en: 'Penalty',icon: '⚡', color: '#9b59b6' },
  safe:    { zh: '安全', en: 'Safe',   icon: '🛡️',  color: '#4a5568' }
};

// Required counts per grid
const REQUIRED_COUNTS = {
  fire: 2, earth: 2, metal: 2, water: 2, wood: 2,
  bomb: 1, penalty: 1, safe: 4
};

// Grid coordinates A1–D4
const ROWS = ['A','B','C','D'];
const COLS = ['1','2','3','4'];

// Elemental relationships
const GENERATES = { wood:'fire', fire:'earth', earth:'metal', metal:'water', water:'wood' };
const COUNTERS   = { water:'fire', fire:'metal', metal:'wood', wood:'earth', earth:'water' };

// Related neighbours for placement validation
const RELATED = {
  fire:  ['wood','earth'],
  earth: ['fire','metal'],
  metal: ['earth','water'],
  water: ['metal','wood'],
  wood:  ['water','fire']
};

// ============================================================
// TRANSLATIONS
// ============================================================
const T = {
  en: {
    tagline: 'Where Ancient Wisdom Meets Strategic Combat',
    generates: '相生 Generates',
    conquers:  '相克 Conquers',
    overviewTitle: '⚡ GAME OVERVIEW',
    overview: 'Each team commands a 4×4 strategic grid filled with the Five Elements. Teams take turns attacking each other\'s grid positions. Ancient elemental relationships determine victory — scores are awarded based on counter, generate, or equal clashes.',
    ruleGrid: 'Grid Setup',
    ruleGridDesc: 'Each team has a 4×4 grid (16 cells). Place exactly: 2 Fire, 2 Earth, 2 Metal, 2 Water, 2 Wood, 1 Bomb, 1 Penalty, 4 Safe.',
    rulePlacement: 'Placement Rules',
    rulePlacementDesc: 'Adjacent cells must be related: Fire↔Wood,Earth | Earth↔Fire,Metal | Metal↔Earth,Water | Water↔Metal,Wood | Wood↔Water,Fire',
    ruleScoring: 'Scoring System',
    ruleScoringDesc: '相克 Counter: Att +100, Def -200 | 相生 Generate: Att +100, Def +200 | Same: Both +100 | None: Both 0',
    ruleSpecial: 'Special Zones',
    ruleSpecialDesc: 'Bomb: Attacker -200 | Penalty: Mini-challenge | Safe: No points',
    ruleUsage: 'Grid Usage',
    ruleUsageDesc: 'Each cell can attack once (⚔️) and be defended once (🛡️). Used cells cannot be reused.',
    ruleWin: 'Victory',
    ruleWinDesc: 'After all attacks, the team with the highest score wins!',
    startGame: 'START GAME',
    tabParticipant: '⚔️ Participant',
    tabAdmin: '🛡️ Admin',
    tabScore: '🏆 Scoreboard',
    syncing: 'Connecting...',
    connected: 'Live',
    offline: 'Offline',
    selectTeam: 'Select Your Team',
    score: 'Score',
    yourGrid: 'Your Grid',
    teams: 'Team Management',
    addTeam: '+ Add',
    resetTeams: '↺ Reset All Teams',
    teamNamePlaceholder: 'Team Name',
    gridSetup: 'Grid Setup',
    selectTeamOpt: '— Select Team —',
    clearGrid: 'Clear',
    autoFill: 'Auto Fill',
    hideGrid: 'Hide/Show',
    saveGrid: '💾 Save Grid',
    attack: 'Attack System',
    attTeam: 'Attacking Team',
    attCoord: 'Attack Coord (e.g. A1)',
    defTeam: 'Defending Team',
    defCoord: 'Defend Coord (e.g. B3)',
    executeAttack: '⚔️ EXECUTE ATTACK',
    manualScore: 'Manual Score',
    applyScore: 'Apply',
    reasonPlaceholder: 'Reason...',
    history: 'History',
    undo: '↩ Undo Last',
    export: '📤 Export',
    import: '📥 Import',
    resetGame: '🔄 Reset Game',
    fullscreen: '⛶ Fullscreen',
    resultCounter: '⚔️ COUNTER!',
    resultGenerate: '✨ GENERATE!',
    resultSame: '🤝 SAME!',
    resultNone: '💨 NO EFFECT',
    resultBomb: '💥 BOMB!',
    resultPenalty: '⚡ PENALTY!',
    resultSafe: '🛡️ SAFE',
    attacker: 'Attacker',
    defender: 'Defender',
    invalidCell: 'Invalid coordinate format',
    cellUsed: 'Cell already used!',
    gridNotSaved: 'Grid not configured for this team.',
    sameTeam: 'Attacking and defending teams must be different!',
    gridSaved: '✅ Grid saved!',
    gridInvalid: '⚠ Grid has errors — save anyway?',
    lastBattle: 'Last Battle',
    recentLog: 'Recent Battles'
  },
  zh: {
    tagline: '古老智慧与战略对决的交汇',
    generates: '相生',
    conquers:  '相克',
    overviewTitle: '⚡ 游戏概述',
    overview: '每队拥有一个4×4战略网格，填充五行元素。各队轮流攻击对方格子，古老的五行关系决定胜负——根据相克、相生或同元素得分。',
    ruleGrid: '网格设置',
    ruleGridDesc: '每队16格，需放置：火×2、土×2、金×2、水×2、木×2、炸弹×1、惩罚×1、安全×4',
    rulePlacement: '摆放规则',
    rulePlacementDesc: '相邻格必须是相关元素：火↔木、土 | 土↔火、金 | 金↔土、水 | 水↔金、木 | 木↔水、火',
    ruleScoring: '计分系统',
    ruleScoringDesc: '相克：攻+100，守-200 | 相生：攻+100，守+200 | 同元素：各+100 | 无关：各0',
    ruleSpecial: '特殊区域',
    ruleSpecialDesc: '炸弹：攻击者-200 | 惩罚：小挑战 | 安全：无得分',
    ruleUsage: '格子使用',
    ruleUsageDesc: '每格可攻击一次(⚔️)，被防守一次(🛡️)，用过的格子不可重复使用。',
    ruleWin: '胜利条件',
    ruleWinDesc: '所有攻击结束后，得分最高的队伍赢得五行之战！',
    startGame: '开始游戏',
    tabParticipant: '⚔️ 参与者',
    tabAdmin: '🛡️ 管理员',
    tabScore: '🏆 积分榜',
    syncing: '连接中...',
    connected: '实时',
    offline: '离线',
    selectTeam: '选择你的队伍',
    score: '得分',
    yourGrid: '你的网格',
    teams: '队伍管理',
    addTeam: '+ 添加',
    resetTeams: '↺ 重置队伍',
    teamNamePlaceholder: '队伍名称',
    gridSetup: '网格设置',
    selectTeamOpt: '— 选择队伍 —',
    clearGrid: '清除',
    autoFill: '自动填充',
    hideGrid: '隐藏/显示',
    saveGrid: '💾 保存网格',
    attack: '攻击系统',
    attTeam: '攻击队伍',
    attCoord: '攻击坐标（如A1）',
    defTeam: '防守队伍',
    defCoord: '防守坐标（如B3）',
    executeAttack: '⚔️ 发动攻击',
    manualScore: '手动计分',
    applyScore: '应用',
    reasonPlaceholder: '原因...',
    history: '历史记录',
    undo: '↩ 撤销上一步',
    export: '📤 导出',
    import: '📥 导入',
    resetGame: '🔄 重置游戏',
    fullscreen: '⛶ 全屏',
    resultCounter: '⚔️ 相克！',
    resultGenerate: '✨ 相生！',
    resultSame: '🤝 同元素！',
    resultNone: '💨 无效果',
    resultBomb: '💥 炸弹！',
    resultPenalty: '⚡ 惩罚！',
    resultSafe: '🛡️ 安全',
    attacker: '攻击方',
    defender: '防守方',
    invalidCell: '坐标格式无效',
    cellUsed: '该格已使用！',
    gridNotSaved: '该队伍网格未配置',
    sameTeam: '攻守队伍不能相同！',
    gridSaved: '✅ 网格已保存！',
    gridInvalid: '⚠ 网格有错误——仍然保存？',
    lastBattle: '上一战',
    recentLog: '最近战斗'
  },
  bm: {
    tagline: 'Di Mana Kebijaksanaan Purba Bertemu Pertempuran Strategik',
    generates: '相生 Menjana',
    conquers:  '相克 Mengalahkan',
    overviewTitle: '⚡ GAMBARAN PERMAINAN',
    overview: 'Setiap pasukan menguasai grid 4×4 yang dipenuhi Lima Elemen. Pasukan bergilir menyerang kedudukan grid pihak lain. Hubungan elemen purba menentukan kemenangan.',
    ruleGrid: 'Persediaan Grid',
    ruleGridDesc: 'Setiap pasukan ada 16 petak. Letakkan: Api×2, Tanah×2, Logam×2, Air×2, Kayu×2, Bom×1, Penalti×1, Selamat×4',
    rulePlacement: 'Peraturan Penempatan',
    rulePlacementDesc: 'Petak bersebelahan mesti berkaitan: Api↔Kayu,Tanah | Tanah↔Api,Logam | Logam↔Tanah,Air | Air↔Logam,Kayu | Kayu↔Air,Api',
    ruleScoring: 'Sistem Mata',
    ruleScoringDesc: 'Lawan: Att +100, Def -200 | Jana: Att +100, Def +200 | Sama: +100 | Tiada: 0',
    ruleSpecial: 'Zon Khas',
    ruleSpecialDesc: 'Bom: Penyerang -200 | Penalti: Cabaran mini | Selamat: Tiada mata',
    ruleUsage: 'Penggunaan Grid',
    ruleUsageDesc: 'Setiap petak boleh menyerang sekali (⚔️) dan mempertahankan sekali (🛡️).',
    ruleWin: 'Kemenangan',
    ruleWinDesc: 'Pasukan dengan mata tertinggi menang!',
    startGame: 'MULA PERMAINAN',
    tabParticipant: '⚔️ Peserta',
    tabAdmin: '🛡️ Admin',
    tabScore: '🏆 Papan Mata',
    syncing: 'Menyambung...',
    connected: 'Langsung',
    offline: 'Luar Talian',
    selectTeam: 'Pilih Pasukan Anda',
    score: 'Mata',
    yourGrid: 'Grid Anda',
    teams: 'Pengurusan Pasukan',
    addTeam: '+ Tambah',
    resetTeams: '↺ Set Semula Pasukan',
    teamNamePlaceholder: 'Nama Pasukan',
    gridSetup: 'Persediaan Grid',
    selectTeamOpt: '— Pilih Pasukan —',
    clearGrid: 'Kosongkan',
    autoFill: 'Isi Auto',
    hideGrid: 'Sembunyikan/Tunjukkan',
    saveGrid: '💾 Simpan Grid',
    attack: 'Sistem Serangan',
    attTeam: 'Pasukan Penyerang',
    attCoord: 'Koordinat Serangan',
    defTeam: 'Pasukan Bertahan',
    defCoord: 'Koordinat Pertahanan',
    executeAttack: '⚔️ LAKSANAKAN SERANGAN',
    manualScore: 'Mata Manual',
    applyScore: 'Guna',
    reasonPlaceholder: 'Sebab...',
    history: 'Sejarah',
    undo: '↩ Batal Terakhir',
    export: '📤 Eksport',
    import: '📥 Import',
    resetGame: '🔄 Tetapkan Semula',
    fullscreen: '⛶ Skrin Penuh',
    resultCounter: '⚔️ LAWAN!',
    resultGenerate: '✨ JANA!',
    resultSame: '🤝 SAMA!',
    resultNone: '💨 TIADA KESAN',
    resultBomb: '💥 BOM!',
    resultPenalty: '⚡ PENALTI!',
    resultSafe: '🛡️ SELAMAT',
    attacker: 'Penyerang',
    defender: 'Pembela',
    invalidCell: 'Format koordinat tidak sah',
    cellUsed: 'Petak sudah digunakan!',
    gridNotSaved: 'Grid pasukan belum dikonfigurasi.',
    sameTeam: 'Pasukan penyerang dan bertahan mesti berbeza!',
    gridSaved: '✅ Grid disimpan!',
    gridInvalid: '⚠ Grid ada ralat — simpan juga?',
    lastBattle: 'Pertempuran Terakhir',
    recentLog: 'Pertempuran Terkini'
  }
};

// ============================================================
// STATE
// ============================================================
let state = {
  lang: localStorage.getItem('lang') || 'en',
  teams: {},          // { id: { name, color, score, grid } }
  gameState: {
    history: [],
    lastAction: null
  },
  useFirebase: false
};

let db = null;
let selectedPaletteElement = null;
let adminSelectedTeamId = null;
let participantTeamId = null;
let gridHidden = false;
let muted = false;
let audioCtx = null;

// ============================================================
// AUDIO ENGINE
// ============================================================
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(freq, type, duration, volume = 0.3) {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch(e) {}
}

function playSound(name) {
  if (muted) return;
  switch(name) {
    case 'attack':
      playTone(220, 'sawtooth', 0.3, 0.4);
      setTimeout(() => playTone(180, 'sawtooth', 0.2, 0.3), 100);
      break;
    case 'counter':
      [400, 350, 280].forEach((f,i) => setTimeout(() => playTone(f,'square',0.2,0.4), i*80));
      break;
    case 'generate':
      [300, 380, 450, 520].forEach((f,i) => setTimeout(() => playTone(f,'sine',0.25,0.3), i*60));
      break;
    case 'same':
      playTone(440, 'triangle', 0.4, 0.3);
      break;
    case 'bomb':
      playTone(80, 'sawtooth', 0.8, 0.5);
      setTimeout(() => playTone(60, 'sawtooth', 0.5, 0.4), 100);
      break;
    case 'transition':
      [260, 330, 390].forEach((f,i) => setTimeout(() => playTone(f,'sine',0.3,0.25), i*100));
      break;
    case 'score':
      playTone(523, 'sine', 0.3, 0.3);
      setTimeout(() => playTone(659, 'sine', 0.3, 0.3), 120);
      break;
  }
}

function toggleMute() {
  muted = !muted;
  document.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊';
}

// ============================================================
// PARTICLE CANVAS
// ============================================================
function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  const COLORS = ['#ff3a1a','#d4a017','#1a8fff','#2ecc71','#c0c8d8','#9b59b6'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createParticle() {
    return {
      x: Math.random() * W,
      y: H + 10,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -(Math.random() * 1.5 + 0.3),
      size: Math.random() * 3 + 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: 0,
      life: 0,
      maxLife: Math.random() * 200 + 100
    };
  }

  for (let i = 0; i < 60; i++) {
    const p = createParticle();
    p.y = Math.random() * H;
    p.life = Math.random() * p.maxLife;
    particles.push(p);
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.life++;
      p.opacity = Math.min(1, p.life / 20) * (1 - p.life / p.maxLife) * 0.7;
      if (p.life > p.maxLife) { particles.splice(i, 1); particles.push(createParticle()); continue; }
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(animate);
  }
  animate();
}

// ============================================================
// LANGUAGE SYSTEM
// ============================================================
function t(key) {
  return (T[state.lang] && T[state.lang][key]) || T.en[key] || key;
}

function setLang(lang) {
  state.lang = lang;
  localStorage.setItem('lang', lang);
  applyTranslations();
  // Highlight active
  document.querySelectorAll('.lang-btn,.lang-btn-mini').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang || b.textContent.toLowerCase().includes(lang.substring(0,2).toLowerCase()));
  });
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    el.textContent = t(k);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.dataset.i18nPlaceholder;
    el.placeholder = t(k);
  });
}

// ============================================================
// FIREBASE INIT
// ============================================================
function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey === 'YOUR_API_KEY') {
      console.info('Firebase not configured — using localStorage mode');
      setOfflineMode();
      return;
    }
    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.database();
    state.useFirebase = true; // ✅ FIX: Enable Firebase sync
    setupFirebaseListeners();
    setOnlineStatus(true);
  } catch(e) {
    console.warn('Firebase init failed, using localStorage:', e);
    setOfflineMode();
  }
}

function setOfflineMode() {
  state.useFirebase = false;
  const dot  = document.querySelector('.sync-dot');
  const span = document.querySelector('.sync-status span');
  if (dot)  { dot.className  = 'sync-dot offline'; }
  if (span) { span.textContent = t('offline'); }
  loadFromLocalStorage();
}

function setOnlineStatus(online) {
  const dot  = document.querySelector('.sync-dot');
  const span = document.querySelector('.sync-status span');
  if (dot)  dot.className = 'sync-dot ' + (online ? 'online' : 'offline');
  if (span) span.textContent = online ? t('connected') : t('offline');
}

function setupFirebaseListeners() {
  let lastActionTimestamp = null;

  db.ref('wuxing').on('value', snap => {
    const data = snap.val();
    if (data) {
      const prevTeams = state.teams;
      state.teams     = data.teams     || {};
      state.gameState = data.gameState || { history: [], lastAction: null };

      // ✅ FIX: Trigger battle animation on remote clients when a new attack happens
      const la = state.gameState.lastAction;
      if (la && la.result !== 'manual' && la.timestamp !== lastActionTimestamp) {
        lastActionTimestamp = la.timestamp;
        const attTeam = state.teams[la.attTeamId];
        const defTeam = state.teams[la.defTeamId];
        if (attTeam && defTeam) {
          const result = calculateBattleResult(la.attElem, la.defElem);
          showBattleAnimation(attTeam, defTeam, la.attCoord, la.defCoord, la.attElem, la.defElem, result);
          playSound(result.type === 'counter' ? 'counter' : result.type === 'generate' ? 'generate' : result.type === 'bomb' ? 'bomb' : 'same');
        }
      }
    }
    setOnlineStatus(true);
    refreshAllViews();
  }, err => {
    console.warn('Firebase read error:', err);
    setOfflineMode();
  });
}

// ============================================================
// SAVE / LOAD STATE
// ============================================================
function saveGameState() {
  const payload = { teams: state.teams, gameState: state.gameState };
  if (state.useFirebase && db) {
    db.ref('wuxing').set(payload);
  }
  localStorage.setItem('wuxing_state', JSON.stringify(payload));
}

function loadFromLocalStorage() {
  const raw = localStorage.getItem('wuxing_state');
  if (raw) {
    try {
      const data = JSON.parse(raw);
      state.teams     = data.teams     || {};
      state.gameState = data.gameState || { history: [], lastAction: null };
    } catch(e) {}
  }
  refreshAllViews();
}

function syncWithFirebase(path, value) {
  if (state.useFirebase && db) {
    db.ref('wuxing/' + path).set(value);
  }
  localStorage.setItem('wuxing_state', JSON.stringify({ teams: state.teams, gameState: state.gameState }));
}

// ============================================================
// NAVIGATION
// ============================================================
function startGame() {
  playSound('transition');
  const intro = document.getElementById('introScreen');
  intro.classList.add('fade-out');
  setTimeout(() => {
    intro.classList.remove('active','fade-out');
    intro.classList.add('hidden');
    const main = document.getElementById('mainApp');
    main.classList.remove('hidden');
    refreshAllViews();
  }, 800);
}

function showTab(name) {
  document.querySelectorAll('.nav-tab').forEach((b,i) => {
    b.classList.toggle('active', ['participant','admin','scoreboard'][i] === name);
  });
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.remove('active');
    el.style.display = 'none';
  });
  const tab = document.getElementById('tab-' + name);
  if (tab) { tab.style.display = 'flex'; tab.classList.add('active'); }
  if (name === 'scoreboard') renderScoreboard();
  if (name === 'admin') renderAdminTeamList();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
}

// ============================================================
// TEAM MANAGEMENT
// ============================================================
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2,5); }

function addTeam() {
  const nameEl  = document.getElementById('newTeamName');
  const colorEl = document.getElementById('newTeamColor');
  const name  = nameEl.value.trim();
  const color = colorEl.value;
  if (!name) { alert('Enter a team name'); return; }

  const id = genId();
  state.teams[id] = { id, name, color, score: 0, grid: {}, gridHidden: false };
  nameEl.value = '';

  saveGameState();
  renderAdminTeamList();
  updateAllSelects();
  renderParticipantSelector();
  renderScoreboard();
  playSound('score');
}

function deleteTeam(id) {
  if (!confirm('Delete this team?')) return;
  delete state.teams[id];
  saveGameState();
  renderAdminTeamList();
  updateAllSelects();
  renderParticipantSelector();
  renderScoreboard();
}

function resetAllTeams() {
  if (!confirm('Reset ALL teams and scores?')) return;
  Object.keys(state.teams).forEach(id => {
    state.teams[id].score = 0;
    state.teams[id].grid  = {};
  });
  state.gameState.history   = [];
  state.gameState.lastAction = null;
  saveGameState();
  refreshAllViews();
}

function resetGame() {
  if (!confirm('FULL RESET — delete all teams and history?')) return;
  state.teams     = {};
  state.gameState = { history: [], lastAction: null };
  saveGameState();
  refreshAllViews();
}

function renderAdminTeamList() {
  const list = document.getElementById('teamList');
  if (!list) return;
  const teams = Object.values(state.teams);
  list.innerHTML = teams.length ? '' : '<div style="color:var(--text-dim);font-size:0.8rem;text-align:center">No teams yet</div>';
  teams.forEach(team => {
    const div = document.createElement('div');
    div.className = 'team-item';
    div.innerHTML = `
      <div class="team-item-color" style="background:${team.color}"></div>
      <div class="team-item-name">${team.name}</div>
      <div class="team-item-score">${team.score}</div>
      <button class="team-item-del" onclick="deleteTeam('${team.id}')">✕</button>
    `;
    list.appendChild(div);
  });
}

function updateAllSelects() {
  const teams = Object.values(state.teams);
  ['gridTeamSelect','attackTeamSel','defendTeamSel','manualTeamSel'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    const defOpt = id === 'gridTeamSelect' ? `<option value="">${t('selectTeamOpt')}</option>` : '';
    sel.innerHTML = defOpt + teams.map(t2 => `<option value="${t2.id}">${t2.name}</option>`).join('');
    if (prev) sel.value = prev;
  });
}

// ============================================================
// GRID SYSTEM
// ============================================================
function getCoordKey(r, c) { return ROWS[r] + COLS[c]; }
function parseCoord(str) {
  if (!str || str.length < 2) return null;
  const r = ROWS.indexOf(str[0].toUpperCase());
  const c = COLS.indexOf(str[1]);
  if (r === -1 || c === -1) return null;
  return { r, c, key: str.toUpperCase() };
}
function getNeighbours(r, c) {
  return [
    r > 0 ? [r-1,c] : null,
    r < 3 ? [r+1,c] : null,
    c > 0 ? [r,c-1] : null,
    c < 3 ? [r,c+1] : null
  ].filter(Boolean);
}

function loadTeamGrid() {
  const sel = document.getElementById('gridTeamSelect');
  adminSelectedTeamId = sel.value;
  renderAdminGrid();
  updatePaletteCounts();
}

function renderAdminGrid() {
  const grid = document.getElementById('adminGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const team = adminSelectedTeamId ? state.teams[adminSelectedTeamId] : null;

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const key  = getCoordKey(r, c);
      const cell = team && team.grid[key] ? team.grid[key] : {};
      const type = cell.type || '';
      const elem = ELEMENTS[type];
      const div  = document.createElement('div');
      div.className = 'grid-cell clickable' + (type ? '' : ' empty') +
        (cell.attackUsed && cell.defendUsed ? ' exhausted' : '');
      if (type) div.setAttribute('data-type', type);
      div.innerHTML = `
        <span class="cell-coord">${key}</span>
        <span class="cell-icon">${elem ? elem.icon : '+'}</span>
        <span class="cell-zh">${elem ? elem.zh : ''}</span>
        <span class="cell-en">${elem ? elem.en : ''}</span>
        <span class="cell-used-icons">
          ${cell.attackUsed ? '⚔️' : ''}${cell.defendUsed ? '🛡️' : ''}
        </span>
      `;
      div.onclick = () => adminCellClick(r, c, key, div);
      grid.appendChild(div);
    }
  }
  validateGridCounts();
  validateNeighborRules();
}

function adminCellClick(r, c, key, div) {
  if (!adminSelectedTeamId) { alert(t('selectTeamOpt')); return; }
  if (!selectedPaletteElement) return;

  const team = state.teams[adminSelectedTeamId];
  if (!team) return;

  // If same type, deselect (erase)
  if (team.grid[key] && team.grid[key].type === selectedPaletteElement) {
    delete team.grid[key];
  } else {
    team.grid[key] = { type: selectedPaletteElement, attackUsed: false, defendUsed: false };
  }

  renderAdminGrid();
  updatePaletteCounts();
}

function updatePaletteCounts() {
  const team = adminSelectedTeamId ? state.teams[adminSelectedTeamId] : null;
  const counts = { fire:0, earth:0, metal:0, water:0, wood:0, bomb:0, penalty:0, safe:0 };
  if (team) {
    Object.values(team.grid).forEach(cell => {
      if (cell.type && counts[cell.type] !== undefined) counts[cell.type]++;
    });
  }

  document.querySelectorAll('.palette-btn').forEach(btn => {
    const type  = btn.dataset.type;
    const req   = REQUIRED_COUNTS[type];
    const cur   = counts[type];
    const countEl = btn.querySelector('.pal-count');
    if (countEl) countEl.textContent = `${cur}/${req}`;
    btn.classList.toggle('exhausted', cur >= req);
  });

  // Grid counts display
  const gc = document.getElementById('gridCounts');
  if (gc) {
    gc.innerHTML = Object.entries(REQUIRED_COUNTS).map(([type, req]) => {
      const cur = counts[type];
      const elem = ELEMENTS[type];
      const ok   = cur === req;
      return `<span class="count-badge" style="border-color:${elem.color};color:${ok?elem.color:'var(--fire)'}">
        ${elem.zh} ${cur}/${req}
      </span>`;
    }).join('');
  }
}

function validateGridCounts() {
  const team = adminSelectedTeamId ? state.teams[adminSelectedTeamId] : null;
  const val  = document.getElementById('gridValidation');
  if (!val) return true;
  if (!team) { val.textContent = ''; return true; }

  const counts = { fire:0, earth:0, metal:0, water:0, wood:0, bomb:0, penalty:0, safe:0 };
  Object.values(team.grid).forEach(cell => {
    if (cell.type && counts[cell.type] !== undefined) counts[cell.type]++;
  });

  let errors = [];
  Object.entries(REQUIRED_COUNTS).forEach(([type, req]) => {
    if (counts[type] !== req) errors.push(`${ELEMENTS[type].zh}: ${counts[type]}/${req}`);
  });

  if (errors.length === 0) {
    val.textContent = '✅ Element counts correct';
    val.className   = 'grid-validation valid';
    return true;
  } else {
    val.textContent = '⚠ ' + errors.join(', ');
    val.className   = 'grid-validation warning';
    return false;
  }
}

function validateNeighborRules() {
  const team = adminSelectedTeamId ? state.teams[adminSelectedTeamId] : null;
  if (!team) return true;
  let valid = true;

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const key   = getCoordKey(r, c);
      const cell  = team.grid[key];
      const type  = cell ? cell.type : null;
      if (!type || !RELATED[type]) continue;

      const nbrs = getNeighbours(r, c);
      for (const [nr, nc] of nbrs) {
        const nKey  = getCoordKey(nr, nc);
        const nCell = team.grid[nKey];
        const nType = nCell ? nCell.type : null;
        if (!nType || !RELATED[nType]) continue;

        if (!RELATED[type].includes(nType) && !RELATED[nType].includes(type)) {
          valid = false;
          // Highlight invalid cells in admin grid
          const cells = document.getElementById('adminGrid')?.children;
          if (cells) {
            const idx = r * 4 + c;
            cells[idx]?.classList.add('invalid');
          }
        }
      }
    }
  }
  return valid;
}

function saveGrid() {
  if (!adminSelectedTeamId) return;
  const countsOk = validateGridCounts();
  const nbrOk    = validateNeighborRules();
  if (!countsOk || !nbrOk) {
    if (!confirm(t('gridInvalid'))) return;
  }
  saveGameState();
  const val = document.getElementById('gridValidation');
  if (val) { val.textContent = t('gridSaved'); val.className = 'grid-validation valid'; }
  setTimeout(() => { if (val) { val.textContent = ''; } }, 2000);
}

function clearGrid() {
  if (!adminSelectedTeamId) return;
  state.teams[adminSelectedTeamId].grid = {};
  renderAdminGrid();
  updatePaletteCounts();
}

function autoFillGrid() {
  if (!adminSelectedTeamId) return;
  const team = state.teams[adminSelectedTeamId];

  // Build pool
  let pool = [];
  Object.entries(REQUIRED_COUNTS).forEach(([type, count]) => {
    for (let i = 0; i < count; i++) pool.push(type);
  });

  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  team.grid = {};
  let idx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const key = getCoordKey(r, c);
      team.grid[key] = { type: pool[idx++], attackUsed: false, defendUsed: false };
    }
  }
  renderAdminGrid();
  updatePaletteCounts();
}

function toggleGridReveal() {
  gridHidden = !gridHidden;
  document.querySelectorAll('#adminGrid .grid-cell').forEach(cell => {
    cell.classList.toggle('hidden-cell', gridHidden);
  });
}

// ============================================================
// ATTACK SYSTEM
// ============================================================
function executeAttack() {
  const attTeamId = document.getElementById('attackTeamSel').value;
  const defTeamId = document.getElementById('defendTeamSel').value;
  const attCoordStr = document.getElementById('attackCoord').value.trim().toUpperCase();
  const defCoordStr = document.getElementById('defendCoord').value.trim().toUpperCase();

  if (attTeamId === defTeamId) { alert(t('sameTeam')); return; }

  const attCoord = parseCoord(attCoordStr);
  const defCoord = parseCoord(defCoordStr);
  if (!attCoord || !defCoord) { alert(t('invalidCell')); return; }

  const attTeam = state.teams[attTeamId];
  const defTeam = state.teams[defTeamId];
  if (!attTeam || !defTeam) { alert('Team not found'); return; }

  // Check attacker cell usage
  const attCell = attTeam.grid[attCoord.key];
  if (!attCell) { alert(`${t('gridNotSaved')} (${attTeam.name} ${attCoord.key})`); return; }
  if (attCell.attackUsed) { alert(`${attTeam.name} ${attCoord.key}: ${t('cellUsed')}`); return; }

  // ✅ FIX: Block invalid attack types
  if (['bomb', 'penalty', 'safe'].includes(attCell.type)) {
    alert(`Cannot attack with ${ELEMENTS[attCell.type]?.en || attCell.type} — only elemental cells can attack!`);
    return;
  }

  // Check defender cell usage
  const defCell = defTeam.grid[defCoord.key];
  if (!defCell) { alert(`${t('gridNotSaved')} (${defTeam.name} ${defCoord.key})`); return; }
  if (defCell.defendUsed) { alert(`${defTeam.name} ${defCoord.key}: ${t('cellUsed')}`); return; }

  playSound('attack');

  // Calculate result
  const result = calculateBattleResult(attCell.type, defCell.type);

  // Apply scores
  attTeam.score += result.attScore;
  defTeam.score += result.defScore;

  // Mark usage
  attCell.attackUsed = true;
  defCell.defendUsed = true;

  // Log
  const logEntry = {
    timestamp: Date.now(),
    attTeamId, defTeamId,
    attTeamName: attTeam.name,
    defTeamName: defTeam.name,
    attCoord: attCoord.key,
    defCoord: defCoord.key,
    attElem: attCell.type,
    defElem: defCell.type,
    result: result.type,
    attScore: result.attScore,
    defScore: result.defScore
  };
  state.gameState.history.unshift(logEntry);
  state.gameState.lastAction = logEntry;

  // Save
  saveGameState();

  // Animations & sound
  showBattleAnimation(attTeam, defTeam, attCoord.key, defCoord.key, attCell.type, defCell.type, result);
  playSound(result.type === 'counter' ? 'counter' : result.type === 'generate' ? 'generate' : result.type === 'bomb' ? 'bomb' : 'same');

  // Refresh
  setTimeout(() => {
    refreshAllViews();
    renderHistoryLog();
  }, 100);

  // Clear inputs
  document.getElementById('attackCoord').value = '';
  document.getElementById('defendCoord').value = '';
}

function calculateBattleResult(attType, defType) {
  // Special zones
  if (defType === 'safe')    return { type: 'safe',    attScore: 0,    defScore: 0,    label: t('resultSafe') };
  if (defType === 'bomb')    return { type: 'bomb',    attScore: -200, defScore: 0,    label: t('resultBomb') };
  if (defType === 'penalty') return { type: 'penalty', attScore: 0,    defScore: 0,    label: t('resultPenalty') };
  if (attType === 'bomb' || attType === 'safe' || attType === 'penalty') {
    return { type: 'none', attScore: 0, defScore: 0, label: t('resultNone') };
  }

  // Same element
  if (attType === defType) return { type: 'same', attScore: 100, defScore: 100, label: t('resultSame') };

  // Counter (相克): attacker counters defender
  if (COUNTERS[attType] === defType) return { type: 'counter', attScore: 100, defScore: -200, label: t('resultCounter') };

  // Generate (相生): attacker generates defender
  if (GENERATES[attType] === defType) return { type: 'generate', attScore: 100, defScore: 200, label: t('resultGenerate') };

  // No interaction
  return { type: 'none', attScore: 0, defScore: 0, label: t('resultNone') };
}

// ============================================================
// MANUAL SCORE
// ============================================================
function applyManualScore() {
  const teamId = document.getElementById('manualTeamSel').value;
  const pts    = parseInt(document.getElementById('manualPoints').value, 10);
  const reason = document.getElementById('manualReason').value.trim();
  if (!teamId || isNaN(pts)) return;

  const team = state.teams[teamId];
  team.score += pts;

  const logEntry = {
    timestamp: Date.now(),
    type: 'manual',
    attTeamName: team.name,
    defTeamName: '',
    attScore: pts,
    defScore: 0,
    result: 'manual',
    label: reason || 'Manual',
    attElem: '', defElem: '',
    attCoord: '', defCoord: ''
  };
  state.gameState.history.unshift(logEntry);
  saveGameState();
  refreshAllViews();
  renderHistoryLog();

  document.getElementById('manualPoints').value = '';
  document.getElementById('manualReason').value = '';
  playSound('score');
  spawnFloatingScore(pts, window.innerWidth / 2, window.innerHeight / 2);
}

// ============================================================
// UNDO
// ============================================================
function undoLastAction() {
  const history = state.gameState.history;
  if (!history.length) { alert('No actions to undo'); return; }
  const last = history[0];

  if (last.result !== 'manual') {
    const attTeam = state.teams[last.attTeamId];
    const defTeam = state.teams[last.defTeamId];
    if (attTeam) {
      attTeam.score -= last.attScore;
      if (attTeam.grid[last.attCoord]) attTeam.grid[last.attCoord].attackUsed = false;
    }
    if (defTeam) {
      defTeam.score -= last.defScore;
      if (defTeam.grid[last.defCoord]) defTeam.grid[last.defCoord].defendUsed = false;
    }
  } else {
    const team = Object.values(state.teams).find(t2 => t2.name === last.attTeamName);
    if (team) team.score -= last.attScore;
  }

  history.shift();
  state.gameState.lastAction = history[0] || null;
  saveGameState();
  refreshAllViews();
  renderHistoryLog();
}

// ============================================================
// HISTORY LOG
// ============================================================
function renderHistoryLog() {
  const log = document.getElementById('historyLog');
  if (!log) return;
  log.innerHTML = '';
  state.gameState.history.slice(0, 20).forEach(entry => {
    const div = document.createElement('div');
    div.className = 'log-entry';
    const dt = new Date(entry.timestamp);
    const timeStr = dt.toLocaleTimeString();
    div.innerHTML = `
      <span class="log-time">${timeStr}</span>
      <strong>${entry.attTeamName}</strong>${entry.defTeamName ? ' vs <strong>' + entry.defTeamName + '</strong>' : ''}
      <span class="log-score">[${entry.attScore >= 0 ? '+' : ''}${entry.attScore}/${entry.defScore >= 0 ? '+' : ''}${entry.defScore}]</span>
    `;
    log.appendChild(div);
  });
}

// ============================================================
// ELEMENT PALETTE (Admin)
// ============================================================
function buildPalette() {
  const palette = document.getElementById('elementPalette');
  if (!palette) return;
  palette.innerHTML = '';

  Object.entries(ELEMENTS).forEach(([type, elem]) => {
    const btn = document.createElement('button');
    btn.className = 'palette-btn';
    btn.dataset.type = type;
    btn.style.cssText = `border:2px solid ${elem.color};color:${elem.color};background:rgba(0,0,0,0.3)`;
    btn.innerHTML = `${elem.icon} ${elem.zh}<span class="pal-count">0/${REQUIRED_COUNTS[type]||0}</span>`;
    btn.onclick = () => selectPaletteElement(type, btn);
    palette.appendChild(btn);
  });
}

function selectPaletteElement(type, btn) {
  selectedPaletteElement = type;
  document.querySelectorAll('.palette-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

// ============================================================
// PARTICIPANT VIEW
// ============================================================
function renderParticipantSelector() {
  const list = document.getElementById('teamSelectorList');
  if (!list) return;
  list.innerHTML = '';
  Object.values(state.teams).forEach(team => {
    const btn = document.createElement('button');
    btn.className = 'team-selector-btn';
    btn.style.setProperty('--c', team.color);
    btn.textContent = team.name;
    btn.onclick = () => selectParticipantTeam(team.id);
    list.appendChild(btn);
  });
}

function selectParticipantTeam(id) {
  participantTeamId = id;
  const team = state.teams[id];
  if (!team) return;

  document.getElementById('participantContent').classList.remove('hidden');
  document.getElementById('pTeamColor').style.background = team.color;
  document.getElementById('pTeamName').textContent  = team.name;
  document.getElementById('pTeamScore').textContent = team.score;

  renderParticipantGrid(team);
  renderParticipantCounts(team);
}

function renderParticipantGrid(team) {
  const grid = document.getElementById('participantGrid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const key  = getCoordKey(r, c);
      const cell = team.grid[key] || {};
      const type = cell.type || '';
      const elem = ELEMENTS[type];
      const div  = document.createElement('div');
      div.className = 'grid-cell' + (type ? '' : ' empty') +
        (cell.attackUsed && cell.defendUsed ? ' exhausted' : '');
      if (type) div.setAttribute('data-type', type);
      div.innerHTML = `
        <span class="cell-coord">${key}</span>
        <span class="cell-icon">${elem ? elem.icon : '?'}</span>
        <span class="cell-zh">${elem ? elem.zh : ''}</span>
        <span class="cell-en">${elem ? elem.en : ''}</span>
        <span class="cell-used-icons">${cell.attackUsed?'⚔️':''}${cell.defendUsed?'🛡️':''}</span>
      `;
      grid.appendChild(div);
    }
  }
}

function renderParticipantCounts(team) {
  const el = document.getElementById('participantCounts');
  if (!el) return;
  const counts = {};
  Object.values(team.grid).forEach(cell => {
    if (cell.type) counts[cell.type] = (counts[cell.type] || 0) + 1;
  });
  el.innerHTML = Object.entries(counts).map(([type, n]) => {
    const elem = ELEMENTS[type];
    return `<span class="count-badge" style="border-color:${elem.color};color:${elem.color}">${elem.icon}${elem.zh} ×${n}</span>`;
  }).join('');
}

// ============================================================
// SCOREBOARD
// ============================================================
function renderScoreboard() {
  const rankings = document.getElementById('sbRankings');
  if (!rankings) return;

  const teams = Object.values(state.teams).sort((a,b) => b.score - a.score);
  rankings.innerHTML = '';
  teams.forEach((team, idx) => {
    const div = document.createElement('div');
    div.className = 'sb-rank-item rank-' + (idx + 1);
    div.innerHTML = `
      <div class="sb-rank-num">${idx + 1}</div>
      <div class="sb-team-color" style="background:${team.color}"></div>
      <div class="sb-team-info">
        <div class="sb-team-name">${team.name}</div>
        <div class="sb-team-sub">${t('score').toUpperCase()}</div>
      </div>
      <div class="sb-team-score">${team.score}</div>
    `;
    rankings.appendChild(div);
  });

  // Last battle
  const battle = document.getElementById('sbBattle');
  if (battle) {
    const last = state.gameState.lastAction;
    if (last && last.result !== 'manual') {
      const attElem = ELEMENTS[last.attElem] || {};
      const defElem = ELEMENTS[last.defElem] || {};
      battle.innerHTML = `
        <div class="sb-battle-label">${t('lastBattle')}</div>
        <div style="font-size:1rem;color:var(--text)">
          <strong>${last.attTeamName}</strong> [${last.attCoord}] ${attElem.icon||''} ${attElem.zh||''}
          &nbsp;<span style="color:var(--gold)">VS</span>&nbsp;
          <strong>${last.defTeamName}</strong> [${last.defCoord}] ${defElem.icon||''} ${defElem.zh||''}
        </div>
        <div style="margin-top:8px;font-size:1.1rem;color:var(--gold-light)">${last.attScore >= 0 ? '+' : ''}${last.attScore} / ${last.defScore >= 0 ? '+' : ''}${last.defScore}</div>
      `;
    } else {
      battle.innerHTML = `<div style="color:var(--text-dim);font-size:0.85rem">${t('lastBattle')}: —</div>`;
    }
  }

  // Log
  const logEl = document.getElementById('sbLog');
  if (logEl) {
    const entries = state.gameState.history.slice(0, 5);
    logEl.innerHTML = entries.length ?
      `<div class="sb-log-title">${t('recentLog')}</div>
       <div class="sb-log-entries">
         ${entries.map(e => `
           <div class="sb-log-entry">
             <span>${e.attTeamName} ⚔️ ${e.defTeamName || ''}</span>
             <span style="color:var(--gold-light)">${e.attScore >= 0 ? '+' : ''}${e.attScore} / ${e.defScore >= 0 ? '+' : ''}${e.defScore}</span>
           </div>
         `).join('')}
       </div>` : '';
  }
}

// ============================================================
// BATTLE ANIMATION
// ============================================================
function showBattleAnimation(attTeam, defTeam, attKey, defKey, attType, defType, result) {
  const overlay = document.getElementById('battleOverlay');
  const attElem = ELEMENTS[attType] || {};
  const defElem = ELEMENTS[defType] || {};

  document.getElementById('battAtt').innerHTML = `
    <div class="b-elem-icon">${attElem.icon || '?'}</div>
    <div class="b-elem-zh" style="color:${attElem.color||'#fff'}">${attElem.zh || attType}</div>
    <div class="b-team-name">${attTeam.name}</div>
    <div class="b-coord">[${attKey}]</div>
  `;
  document.getElementById('battDef').innerHTML = `
    <div class="b-elem-icon">${defElem.icon || '?'}</div>
    <div class="b-elem-zh" style="color:${defElem.color||'#fff'}">${defElem.zh || defType}</div>
    <div class="b-team-name">${defTeam.name}</div>
    <div class="b-coord">[${defKey}]</div>
  `;

  const resEl = document.getElementById('battResult');
  resEl.textContent  = result.label;
  resEl.className    = 'battle-result ' + result.type;

  document.getElementById('battScores').innerHTML = `
    <div class="bs-item">
      <div class="bs-label">${t('attacker')}</div>
      <div class="bs-val ${result.attScore > 0 ? 'pos' : result.attScore < 0 ? 'neg' : ''}">${result.attScore >= 0 ? '+' : ''}${result.attScore}</div>
    </div>
    <div class="bs-item">
      <div class="bs-label">${t('defender')}</div>
      <div class="bs-val ${result.defScore > 0 ? 'pos' : result.defScore < 0 ? 'neg' : ''}">${result.defScore >= 0 ? '+' : ''}${result.defScore}</div>
    </div>
  `;

  overlay.classList.remove('hidden');

  // Floating score numbers
  spawnFloatingScore(result.attScore, window.innerWidth * 0.35, window.innerHeight * 0.5);
  spawnFloatingScore(result.defScore, window.innerWidth * 0.65, window.innerHeight * 0.5);

  setTimeout(() => {
    overlay.classList.add('hidden');
    renderScoreboard();
  }, 3500);
}

function spawnFloatingScore(pts, x, y) {
  if (pts === 0) return;
  const el = document.createElement('div');
  el.className = 'floating-num';
  el.style.left  = x + 'px';
  el.style.top   = y + 'px';
  el.style.color = pts > 0 ? '#2ecc71' : '#ff3a1a';
  el.textContent = (pts > 0 ? '+' : '') + pts;
  document.getElementById('floatingScores').appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

// ============================================================
// EXPORT / IMPORT
// ============================================================
function exportJSON() {
  const data = JSON.stringify({ teams: state.teams, gameState: state.gameState }, null, 2);
  const blob  = new Blob([data], { type: 'application/json' });
  const url   = URL.createObjectURL(blob);
  const a     = document.createElement('a');
  a.href = url; a.download = 'wuxing_game.json';
  a.click(); URL.revokeObjectURL(url);
}

function importJSON() {
  const input = document.createElement('input');
  input.type  = 'file';
  input.accept= '.json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        state.teams     = data.teams     || {};
        state.gameState = data.gameState || { history: [], lastAction: null };
        saveGameState();
        refreshAllViews();
      } catch(ex) { alert('Invalid JSON file'); }
    };
    reader.readAsText(file);
  };
  input.click();
}

// ============================================================
// REFRESH ALL VIEWS
// ============================================================
function refreshAllViews() {
  renderAdminTeamList();
  updateAllSelects();
  renderParticipantSelector();
  renderHistoryLog();
  renderScoreboard();

  // If participant team is selected, refresh it
  if (participantTeamId && state.teams[participantTeamId]) {
    selectParticipantTeam(participantTeamId);
  }
  // If admin grid team is selected, refresh it
  if (adminSelectedTeamId && state.teams[adminSelectedTeamId]) {
    renderAdminGrid();
    updatePaletteCounts();
  }
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  applyTranslations();
  buildPalette();
  initFirebase();

  // Default: Tab participant visible
  document.querySelectorAll('.tab-content').forEach(el => { el.style.display = 'none'; });
  const ptab = document.getElementById('tab-participant');
  if (ptab) ptab.style.display = 'flex';

  // Lang button highlight
  document.querySelectorAll('.lang-btn').forEach(b => {
    if (b.dataset.lang === state.lang) b.classList.add('active');
  });
});
