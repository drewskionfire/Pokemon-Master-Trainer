/* Pokémon Master Trainer (1999) — browser table */
(() => {
  'use strict';

  const { CHIPS, EVO } = window.PMT_DATA;
  const CHIP_BY_ID = Object.fromEntries(CHIPS.map(c => [c.num, c]));
  const STARTER_IDS = ['001', '004', '007', '025', '035', '052'];

  const STARTER_THEMES = {
    '001': { orb: '#47a65d', light: '#93e596', dark: '#277139' },
    '004': { orb: '#e8663a', light: '#ffb27f', dark: '#a8401e' },
    '007': { orb: '#3d8cd9', light: '#8ec9ff', dark: '#225c9e' },
    '025': { orb: '#eeb422', light: '#fff08a', dark: '#ad6d0a' },
    '035': { orb: '#e36aa4', light: '#ffb9d8', dark: '#a53a70' },
    '052': { orb: '#b68b52', light: '#f2d49f', dark: '#76552b' },
  };

  const PLAYER_PRESETS = [
    { name: 'Red', color: '#d94b3e', letter: 'R' },
    { name: 'Misty', color: '#1a9cc0', letter: 'M' },
    { name: 'Brock', color: '#c17a2c', letter: 'B' },
    { name: 'Erika', color: '#7b55c9', letter: 'E' },
  ];
  // Computer rivals in shared-device games. Names and letters stay clear of PLAYER_PRESETS.
  const MULTI_RIVAL_PRESETS = [
    { name: 'Leaf', color: '#3f9c5a', letter: 'L' },
    { name: 'Trace', color: '#c94f97', letter: 'T' },
    { name: 'Casey', color: '#3b7bd5', letter: 'C' },
  ];

  // ------------------------------------------------------------------ board data

  const NODES = {
    pallet: { type: 'start', name: 'Pallet Town', sub: 'START HERE', x: 135, y: 612, w: 88, tone: 'gold', place: 'Pallet Town' },
    p1: { type: 'catch', color: 'pink', x: 58, y: 548, place: 'Route 1' },
    p2: { type: 'catch', color: 'pink', x: 112, y: 486, place: 'Route 1' },
    viridian: { type: 'city', name: 'Viridian City', sub: '2 items', x: 72, y: 410, w: 92, tone: 'pink', items: 2, place: 'Viridian City' },
    p3: { type: 'catch', color: 'pink', x: 48, y: 338, place: 'Viridian Forest' },
    p4: { type: 'catch', color: 'pink', x: 110, y: 292, place: 'Viridian Forest' },
    p5: { type: 'catch', color: 'pink', x: 58, y: 222, place: 'Viridian Forest' },
    pewter: { type: 'city', name: 'Pewter City', sub: '2 items', x: 152, y: 158, w: 90, tone: 'pink', items: 2, place: 'Pewter City' },
    p6: { type: 'catch', color: 'pink', x: 234, y: 112, place: 'Mt. Moon' },
    g1: { type: 'catch', color: 'green', x: 314, y: 74, place: 'Mt. Moon' },
    cerulean: { type: 'city', name: 'Cerulean City', sub: 'Center · 2 items', x: 440, y: 108, w: 120, tone: 'green', items: 2, center: 'full', place: 'Cerulean City' },
    a1: { type: 'catch', color: 'green', x: 556, y: 58, place: 'Cerulean Cape' },
    a2: { type: 'event', color: 'green', x: 646, y: 92, place: 'Rock Tunnel' },
    lavender: { type: 'city', name: 'Lavender Town', sub: '2 items', x: 798, y: 120, w: 108, tone: 'blue', items: 2, place: 'Lavender Town' },
    a3: { type: 'catch', color: 'blue', x: 902, y: 190, place: 'Lavender Coast' },
    a4: { type: 'event', color: 'blue', x: 926, y: 272, place: 'Lavender Coast' },
    a5: { type: 'catch', color: 'blue', x: 884, y: 352, place: 'Lavender Coast' },
    a6: { type: 'event', color: 'blue', x: 912, y: 432, place: 'Silence Bridge' },
    a7: { type: 'catch', color: 'blue', x: 842, y: 498, place: 'Cycling Road' },
    b1: { type: 'catch', color: 'green', x: 414, y: 186, place: 'Route 7' },
    celadon: { type: 'city', name: 'Celadon City', sub: '2 items', x: 314, y: 236, w: 88, tone: 'green', items: 2, place: 'Celadon City' },
    saffron: { type: 'city', name: 'Saffron City', sub: '2 items', x: 606, y: 226, w: 92, tone: 'gold', items: 2, place: 'Saffron City' },
    vermilion: { type: 'city', name: 'Vermilion City', sub: 'Center · 2 items', x: 636, y: 358, w: 112, tone: 'blue', items: 2, center: 'full', place: 'Vermilion City' },
    b2: { type: 'catch', color: 'blue', x: 728, y: 460, place: 'Cycling Road' },
    fuchsia: { type: 'city', name: 'Fuchsia City', sub: '2 items', x: 672, y: 594, w: 96, tone: 'blue', items: 2, place: 'Fuchsia City' },
    r1: { type: 'catch', color: 'red', x: 588, y: 626, place: 'Cinnabar Road' },
    r2: { type: 'event', color: 'red', x: 508, y: 646, place: 'Cinnabar Road' },
    r3: { type: 'catch', color: 'red', x: 430, y: 618, place: 'Cinnabar Road' },
    cinnabar: { type: 'city', name: 'Cinnabar Island', sub: '2 items', x: 334, y: 560, w: 112, tone: 'red', items: 2, gate: true, place: 'Cinnabar Island' },
  };

  const NEXT = {
    pallet: ['p1'], p1: ['p2'], p2: ['viridian'], viridian: ['p3'], p3: ['p4'], p4: ['p5'],
    p5: ['pewter'], pewter: ['p6'], p6: ['g1'], g1: ['cerulean'],
    cerulean: ['a1', 'b1'],
    a1: ['a2'], a2: ['lavender'], lavender: ['a3'], a3: ['a4'], a4: ['a5'], a5: ['a6'], a6: ['a7'], a7: ['fuchsia'],
    b1: ['celadon'], celadon: ['saffron'], saffron: ['vermilion'], vermilion: ['b2'], b2: ['fuchsia'],
    fuchsia: ['r1'], r1: ['r2'], r2: ['r3'], r3: ['cinnabar'], cinnabar: ['pallet'],
  };

  const HEX_SPACES = [
    { type: 'items', n: 3, short: '3 Items', cls: 'hex-item', label: 'Open the plateau' },
    { type: 'final', short: 'Final', cls: 'hex-final', label: 'Final Battle' },
    { type: 'event', short: 'Event', cls: 'hex-event', label: 'Draw Event Card' },
    { type: 'items', n: 2, short: '2 Items', cls: 'hex-item', label: 'Open the plateau' },
    { type: 'catch', color: 'red', short: 'Catch Red', cls: 'hex-catch-red', label: 'Catch a Red Pokémon' },
    { type: 'event', short: 'Event', cls: 'hex-event', label: 'Draw Event Card' },
    { type: 'catch', color: 'blue', short: 'Catch Blue', cls: 'hex-catch-blue', label: 'Catch a Blue Pokémon' },
    { type: 'event', short: 'Event', cls: 'hex-event', label: 'Draw Event Card' },
    { type: 'final', short: 'Final', cls: 'hex-final', label: 'Final Battle' },
    { type: 'catch', color: 'green', short: 'Catch Green', cls: 'hex-catch-green', label: 'Catch a Green Pokémon' },
    { type: 'items', n: 2, short: '2 Items', cls: 'hex-item', label: 'Open the plateau' },
    { type: 'arrive', short: 'Arrive', cls: 'hex-arrive', label: 'Arrive from Island' },
    { type: 'items', n: 1, short: '1 Item', cls: 'hex-item', label: 'Open the plateau' },
    { type: 'event', short: 'Event', cls: 'hex-event', label: 'Draw Event Card' },
  ];

  const HEX_POS = [
    [382, 303], [438, 299], [494, 303],
    [540, 326], [546, 358], [546, 393], [540, 425],
    [494, 461], [438, 465], [382, 461],
    [336, 425], [330, 393], [330, 358], [336, 326],
  ];

  const FLY_CITIES = ['viridian', 'pewter', 'cerulean', 'celadon', 'saffron', 'lavender', 'vermilion', 'fuchsia', 'cinnabar'];

  const RIVALS = {
    lorelei: { id: 'lorelei', name: 'Lorelei', mon: 'Lapras', attackStrength: 10, bonus: [6, 7, 8, 7, 8, 6] },
    bruno: { id: 'bruno', name: 'Bruno', mon: 'Machamp', attackStrength: 11, bonus: [6, 7, 8, 7, 8, 6] },
    agatha: { id: 'agatha', name: 'Agatha', mon: 'Gengar', attackStrength: 12, bonus: [6, 7, 8, 7, 8, 6] },
    lance: { id: 'lance', name: 'Lance', mon: 'Dragonite', attackStrength: 14, bonus: [6, 7, 8, 7, 8, 6] },
    gary: { id: 'gary', name: 'Gary', mon: 'Arcanine', attackStrength: 15, bonus: [6, 7, 8, 7, 8, 6] },
  };
  const RIVAL_IDS = ['lorelei', 'bruno', 'agatha', 'lance', 'gary'];

  // Game length presets. A lower Power Point goal and fewer Rival Masters make a shorter game.
  const GAME_LENGTHS = {
    short: { key: 'short', label: 'Short', ppGoal: 10, rivalIds: RIVAL_IDS.slice(0, 3) },
    medium: { key: 'medium', label: 'Medium', ppGoal: 15, rivalIds: RIVAL_IDS.slice(0, 4) },
    classic: { key: 'classic', label: 'Classic', ppGoal: 20, rivalIds: RIVAL_IDS },
  };
  const LENGTH_KEYS = ['short', 'medium', 'classic'];
  const DEFAULT_GAME_LENGTH = 'classic';
  function lengthDef(key) { return GAME_LENGTHS[key] || GAME_LENGTHS[DEFAULT_GAME_LENGTH]; }
  function currentLength() { return lengthDef(state && state.gameLength); }
  function ppGoal() { return currentLength().ppGoal; }
  function joinList(items, conj = 'and') {
    if (!items.length) return '';
    if (items.length === 1) return items[0];
    return `${items.slice(0, -1).join(', ')} ${conj} ${items[items.length - 1]}`;
  }
  function lengthDetails(key) {
    const d = lengthDef(key);
    const names = d.rivalIds.map(id => RIVALS[id].name);
    return `${d.ppGoal} Power Points to open the Indigo Plateau · Rival Masters: ${joinList(names, 'and')}.`;
  }

  // Rival difficulty presets. These change how computer rivals play, not the rules or dice.
  const AI_DIFFICULTIES = {
    easy: { key: 'easy', label: 'Easy', dollChance: 0.4, passScale: 0.6, potionChance: 0.5, bonusUse: 'few', finalBonus: 1, catchMode: 'simple' },
    normal: { key: 'normal', label: 'Normal', dollChance: 0.85, passScale: 1, potionChance: 1, bonusUse: 'normal', finalBonus: 2, catchMode: 'normal' },
    hard: { key: 'hard', label: 'Hard', dollChance: 1, passScale: 1.4, potionChance: 1, bonusUse: 'many', finalBonus: 2, catchMode: 'best' },
  };
  const DIFFICULTY_KEYS = ['easy', 'normal', 'hard'];
  const DEFAULT_DIFFICULTY = 'normal';
  function difficultyDef(key) { return AI_DIFFICULTIES[key] || AI_DIFFICULTIES[DEFAULT_DIFFICULTY]; }
  function aiTuning() { return difficultyDef(state && state.difficulty); }
  function difficultyNote(key) {
    const d = difficultyDef(key);
    if (d.key === 'easy') return 'Easy rivals take it slow: one Attack Bonus card at most, fewer Poké Dolls, Potions and battles, and simple catches.';
    if (d.key === 'hard') return 'Hard rivals play to win: more Attack Bonus cards, Poké Dolls and Time Machines, more battles, and the best Balls.';
    return 'Normal rivals play as before: Attack Bonus cards when close, Poké Dolls when weaker, Potions, and good Balls for strong Pokémon.';
  }

  const ITEM_DEFS = {
    atk1: { name: 'Attack Bonus +1', short: 'ATK +1', value: 1, dot: '#f5b726', desc: 'Adds 1 to your battle total. Use up to two Attack Bonus cards in a battle.' },
    atk2: { name: 'Attack Bonus +2', short: 'ATK +2', value: 2, dot: '#f5b726', desc: 'Adds 2 to your battle total. Use up to two Attack Bonus cards in a battle.' },
    atk3: { name: 'Attack Bonus +3', short: 'ATK +3', value: 3, dot: '#f5b726', desc: 'Adds 3 to your battle total. Use up to two Attack Bonus cards in a battle.' },
    atk4: { name: 'Attack Bonus +4', short: 'ATK +4', value: 4, dot: '#f5b726', desc: 'Adds 4 to your battle total. Use up to two Attack Bonus cards in a battle.' },
    atk5: { name: 'Attack Bonus +5', short: 'ATK +5', value: 5, dot: '#f5b726', desc: 'Adds 5 to your battle total. Use up to two Attack Bonus cards in a battle.' },
    great: { name: 'Great Ball', short: 'Great Ball', dot: '#3d7fd6', desc: 'After a catch roll, add or subtract 1. Chosen before the throw.' },
    ultra: { name: 'Ultra Ball', short: 'Ultra Ball', dot: '#f0b429', desc: 'After a catch roll, add 1 or 2. Chosen before the throw.' },
    master: { name: 'Master Ball', short: 'Master Ball', dot: '#7b4fd0', desc: 'After a catch roll, add 1 to 4. Chosen before the throw.' },
    potion: { name: 'Potion', short: 'Potion', dot: '#e56a83', desc: 'Revive one knocked-out Pokémon from your satchel on your turn.' },
    doll: { name: 'Poké Doll', short: 'Poké Doll', dot: '#e890b5', desc: 'Stop a trainer battle before it begins.' },
    time: { name: 'Time Machine', short: 'Time Machine', dot: '#4fb2b8', desc: 'After a failed catch attempt, discard this to reroll once.' },
    fly: { name: 'Fly', short: 'Fly', dot: '#8a7de0', desc: 'On your turn, fly to an unoccupied city or town instead of rolling.' },
  };
  const ITEM_KEYS = ['atk1', 'atk2', 'atk3', 'atk4', 'atk5', 'great', 'ultra', 'master', 'potion', 'doll', 'time', 'fly'];
  const ITEM_DECK_COUNTS = { atk1: 4, atk2: 4, atk3: 4, atk4: 3, atk5: 3, great: 6, ultra: 6, master: 6, potion: 5, doll: 4, time: 4, fly: 5 };
  const BALL_RANGES = { great: [-1, 1], ultra: [1, 2], master: [1, 2, 3, 4] };

  const EVENT_DEFS = {
    take1: { name: 'Take 1 Item Card', tag: 'Supply run', count: 9, desc: 'Draw the top card of the Item deck and add it to your satchel.' },
    take2: { name: 'Take 2 Item Cards', tag: 'Supply run', count: 5, desc: 'Draw two Item Cards from the deck.' },
    take3: { name: 'Take 3 Item Cards', tag: 'Supply run', count: 3, desc: 'Draw three Item Cards from the deck.' },
    letsFight: { name: "Let's Fight!", tag: 'Battle challenge', count: 10, desc: 'Challenge any other trainer. They must battle, or stop the fight with a Poké Doll.' },
    chance: { name: 'Chance Card', tag: 'Lucky draw', count: 5, desc: 'Take any Pokémon chip of the color of the space you landed on. If none are left, take any non-yellow chip.' },
    center: { name: 'Pokémon Center', tag: 'Rest and recover', count: 2, desc: 'Revive one knocked-out Pokémon on your team.' },
    dungeon: { name: 'Unknown Dungeon', tag: 'Rare encounter', count: 10, desc: 'Pick one of the four Legendary Pokémon hidden in the Unknown Dungeon and try to catch it. You need a 6.' },
  };
  const EVENT_KEYS = Object.keys(EVENT_DEFS);

  const CATCH_TEXT = { pink: '3, 4 or 5', green: '4 or 5', blue: '3 or 4', red: '5', yellow: '6' };
  const COLOR_LABEL = { pink: 'Pink', green: 'Green', blue: 'Blue', red: 'Red', yellow: 'Yellow' };

  const DUNGEON_FOOTNOTE = {
    take1: 'The top Item Card goes straight to your satchel.',
    take2: 'Up to 7 items fit in your satchel.',
    take3: 'Up to 7 items fit in your satchel.',
    letsFight: 'Both trainers pick one healthy Pokémon and up to two Attack Bonus cards.',
    chance: 'Face-down chips are a gamble; face-up chips are a sure thing.',
    center: 'Only knocked-out Pokémon can be revived.',
    dungeon: 'Choose one of the four sealed chambers next.',
  };

  // ------------------------------------------------------------------ helpers

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const SPEED_KEY = 'pmt.speed.v1';
  const SPEED_FACTORS = { normal: 1, fast: 0.4, instant: 0 };
  let turnSpeed = 'normal';
  try {
    const storedSpeed = window.localStorage.getItem(SPEED_KEY);
    if (storedSpeed && Object.prototype.hasOwnProperty.call(SPEED_FACTORS, storedSpeed)) turnSpeed = storedSpeed;
  } catch (err) { /* Use normal speed when storage is blocked. */ }
  function speedFactor() { return SPEED_FACTORS[turnSpeed]; }
  const sleep = ms => {
    const factor = speedFactor();
    if (factor === 0) return Promise.resolve();
    return new Promise(r => setTimeout(r, Math.max(1, Math.round(ms * factor))));
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];
  function d6() { return 1 + Math.floor(Math.random() * 6); }
  function visualDie() { return 1 + Math.floor(Math.random() * 6); }
  function getChip(id) { return CHIP_BY_ID[id]; }
  function monLetter(chip) { return (chip.name.match(/[A-Za-z]/) || ['?'])[0]; }
  function placeName(nodeId) { const n = NODES[nodeId]; return n ? (n.place || n.name) : 'the road'; }
  function zeroItems() { const o = {}; ITEM_KEYS.forEach(k => { o[k] = 0; }); return o; }
  function itemName(key) { return ITEM_DEFS[key].name; }
  function ballName(key) { return { great: 'Great Ball', ultra: 'Ultra Ball', master: 'Master Ball' }[key] || 'Poké Ball'; }

  const PIP_POS = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [3, 1], [1, 3], [3, 3]],
    5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
    6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
  };
  function pipHTML(v) {
    const red = (v === 1 || v === 4);
    return PIP_POS[v].map(([c, r]) => `<span class="pip${red ? ' red' : ''}" style="grid-column:${c};grid-row:${r}"></span>`).join('');
  }
  function setDieEl(el, v) { if (!el) return; el.innerHTML = pipHTML(v); el.dataset.value = String(v); }
  function animateDieEl(el, finalValue, duration = 540) {
    return new Promise(resolve => {
      if (!el) { resolve(); return; }
      const scaled = Math.round(duration * speedFactor());
      el.classList.remove('is-settled');
      el.classList.add('is-rolling');
      setDieEl(el, visualDie());
      if (scaled < 80) {
        setDieEl(el, finalValue);
        el.classList.remove('is-rolling');
        el.classList.add('is-settled');
        resolve();
        return;
      }
      const ticks = Math.max(2, Math.round(scaled / 70));
      let n = 0;
      const timer = setInterval(() => {
        n++;
        if (n >= ticks) {
          clearInterval(timer);
          setDieEl(el, finalValue);
          el.classList.remove('is-rolling');
          void el.offsetWidth;
          el.classList.add('is-settled');
          resolve();
        } else {
          setDieEl(el, visualDie());
        }
      }, 70);
    });
  }

  const els = {
    modalLayer: $('#modalLayer'),
    victoryLayer: $('#victoryLayer'),
    boardMap: $('#boardMap'),
    boardScroll: $('#boardScroll'),
    die: $('#die'),
    turnChip: $('#turnChip'),
    turnDot: $('#turnDot'),
    turnPlayer: $('#turnPlayer'),
    turnTitle: $('#turnTitle'),
    turnText: $('#turnText'),
    rollButton: $('#rollButton'),
    rollLabel: $('#rollLabel'),
    ppLabel: $('#ppLabel'),
    ppMeterFill: $('#ppMeterFill'),
    teamList: $('#teamList'),
    turnCounter: $('#turnCounter'),
    tableList: $('#tableList'),
    satchelCount: $('#satchelCount'),
    satchelStrip: $('#satchelStrip'),
    satchelButton: $('#satchelButton'),
    rollCountLabel: $('#rollCountLabel'),
    logList: $('#logList'),
    rulesButton: $('#rulesButton'),
    newGameButton: $('#newGameButton'),
    routeSvg: $('#routeSvg'),
    nodeLayer: $('#nodeLayer'),
    hexLayer: $('#hexLayer'),
    chipLayer: $('#chipLayer'),
    tokenLayer: $('#tokenLayer'),
  };

  // ------------------------------------------------------------------ state

  const SAVE_KEY = 'pmt.journey.v1';
  const SAVE_VERSION = 1;

  let state = null;
  let runSeq = 0;
  let uidSeq = 0;
  let modalEsc = null;

  function cur() { return state ? state.players.find(p => p.id === state.current) : null; }
  function humanPlayer() { return state ? state.players.find(p => p.isHuman) : null; }
  function humanCount() { return state && state.players ? state.players.filter(p => p.isHuman).length : 0; }
  function isSolo() { return humanCount() <= 1; }
  function humanIndex(p) {
    const m = p && typeof p.role === 'string' && /^Player (\d+)$/.exec(p.role);
    if (m) return Number(m[1]);
    return state.players.filter(q => q.isHuman).indexOf(p) + 1;
  }
  // Solo games keep the familiar "you" wording. Shared-device games use player names in the log.
  function actor(p) { return isSolo() && p.isHuman ? 'You' : p.name; }
  function actorObj(p) { return isSolo() && p.isHuman ? 'you' : p.name; }
  function actorPoss(p) { return isSolo() && p.isHuman ? 'Your' : `${p.name}'s`; }
  function actorPossLower(p) { return isSolo() && p.isHuman ? 'your' : `${p.name}'s`; }
  function agree(p, base, third) { return isSolo() && p.isHuman ? base : third; }
  // The rail shows the active player in shared-device games, and the human player in solo games.
  function railPlayer() {
    if (!state || !state.players || !state.players.length) return null;
    const humans = state.players.filter(p => p.isHuman);
    if (humans.length <= 1) return humans[0] || null;
    const c = cur();
    return c && state.phase !== 'setup' ? c : (humans[0] || null);
  }
  function curIndex() { return state ? state.players.findIndex(p => p.id === state.current) : -1; }
  function nextPlayerId() { const i = curIndex(); return state.players[(i + 1) % state.players.length].id; }
  function alive(run) { return !!state && state.runId === run && !state.over; }
  function posKey(p) { return p.pos.type === 'hex' ? `hex:${p.pos.index}` : `main:${p.pos.node}`; }

  // ------------------------------------------------------------------ saved journey

  function clearSavedJourney() {
    try { window.localStorage.removeItem(SAVE_KEY); } catch (err) { /* Storage can be blocked. */ }
  }

  function saveJourney() {
    if (!state || state.over || state.phase !== 'awaitAction') return;
    const p = cur();
    if (!p || !p.isHuman) return;
    try {
      const snapshot = {
        version: SAVE_VERSION,
        savedAt: Date.now(),
        uidSeq,
        state: { ...state, runId: 0, notice: null },
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch (err) {
      // The game still works when browser storage is blocked.
    }
  }

  function validSavedJourney(data) {
    if (!data || data.version !== SAVE_VERSION || !data.state) return false;
    const st = data.state;
    const validChip = id => typeof id === 'string' && !!CHIP_BY_ID[id];
    if (!Array.isArray(st.players) || st.players.length < 2 || st.players.length > 4) return false;
    if (!Number.isInteger(st.turnNumber) || st.turnNumber < 1) return false;
    if (st.over || st.phase !== 'awaitAction') return false;
    const ids = new Set();
    for (const p of st.players) {
      if (!p || typeof p.id !== 'number' || ids.has(p.id)) return false;
      if (typeof p.name !== 'string' || typeof p.letter !== 'string' || typeof p.color !== 'string' || typeof p.isHuman !== 'boolean') return false;
      ids.add(p.id);
      if (!validChip(p.starterId)) return false;
      if (!Array.isArray(p.team) || !p.team.length) return false;
      if (!p.team.every(e => e && Number.isFinite(e.uid) && validChip(e.chipId) && typeof e.ko === 'boolean')) return false;
      if (!p.items || !ITEM_KEYS.every(k => Number.isInteger(p.items[k]) && p.items[k] >= 0)) return false;
      if (!p.pos) return false;
      if (p.pos.type === 'main') {
        if (!Object.prototype.hasOwnProperty.call(NODES, p.pos.node)) return false;
      } else if (p.pos.type === 'hex') {
        if (!Number.isInteger(p.pos.index) || p.pos.index < 0 || p.pos.index >= HEX_SPACES.length) return false;
      } else {
        return false;
      }
      if (!p.stats || !['rolls', 'caught', 'battlesWon'].every(k => Number.isFinite(p.stats[k]))) return false;
    }
    const humans = st.players.filter(p => p.isHuman);
    if (!humans.length) return false;
    if (!humans.some(h => h.id === st.current)) return false;
    if (!st.boardChips || typeof st.boardChips !== 'object' || Array.isArray(st.boardChips)) return false;
    for (const [nid, rec] of Object.entries(st.boardChips)) {
      if (!NODES[nid] || NODES[nid].type !== 'catch') return false;
      if (rec && (!validChip(rec.chipId) || typeof rec.revealed !== 'boolean')) return false;
    }
    if (!st.storage || typeof st.storage !== 'object' || Array.isArray(st.storage)) return false;
    if (!['pink', 'green', 'blue', 'red'].every(c => Array.isArray(st.storage[c]) && st.storage[c].every(validChip))) return false;
    if (!Array.isArray(st.dungeon) || !st.dungeon.every(validChip)) return false;
    if (!Array.isArray(st.itemDeck) || !st.itemDeck.every(k => ITEM_KEYS.includes(k))) return false;
    if (!Array.isArray(st.eventDeck) || !st.eventDeck.every(k => EVENT_KEYS.includes(k))) return false;
    if (st.gameLength !== undefined && !GAME_LENGTHS[st.gameLength]) return false;
    if (st.difficulty !== undefined && !AI_DIFFICULTIES[st.difficulty]) return false;
    const savedPool = lengthDef(st.gameLength).rivalIds;
    if (!Array.isArray(st.rivalDeck) || !st.rivalDeck.every(id => savedPool.includes(id))) return false;
    if (!Array.isArray(st.log)) return false;
    return true;
  }

  function loadSavedJourney() {
    let raw = null;
    try { raw = window.localStorage.getItem(SAVE_KEY); } catch (err) { return null; }
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (validSavedJourney(data)) return data;
    } catch (err) { /* Treat bad data as no save. */ }
    clearSavedJourney();
    return null;
  }

  function savedJourneySummary(saved) {
    const st = saved.state;
    const humans = st.players.filter(p => p.isHuman);
    if (humans.length <= 1) {
      const h = humans[0];
      const starter = getChip(h.starterId);
      const rivals = st.players.filter(p => !p.isHuman).map(p => `${p.name} (${getChip(p.starterId).name})`).join(', ');
      return `<strong>Turn ${st.turnNumber}</strong> · ${esc(starter.name)} · ${healthyPP(h)} / ${lengthDef(st.gameLength).ppGoal} PP at ${esc(locationName(h))}. Rivals: ${esc(rivals)} · Difficulty: ${esc(difficultyDef(st.difficulty).label)}.`;
    }
    const c = st.players.find(p => p.id === st.current) || humans[0];
    const list = st.players.map(p => `${p.name} (${getChip(p.starterId).name}, ${healthyPP(p)} PP)`).join(', ');
    const aiNote = st.players.some(p => !p.isHuman) ? ` Computer rivals: ${esc(difficultyDef(st.difficulty).label)}.` : '';
    return `<strong>Turn ${st.turnNumber}</strong> · ${esc(c.name)}'s turn. At the table: ${esc(list)}.${aiNote}`;
  }

  function resumeSavedJourney(saved) {
    closeModal();
    hideVictory();
    const st = saved.state;
    let maxUid = Number(saved.uidSeq) || 0;
    st.players.forEach(p => p.team.forEach(e => { if (e.uid > maxUid) maxUid = e.uid; }));
    uidSeq = maxUid;
    st.runId = ++runSeq;
    st.phase = 'awaitAction';
    st.notice = null;
    st.over = false;
    st.winnerInfo = null;
    st.gameLength = lengthDef(st.gameLength).key;
    st.difficulty = difficultyDef(st.difficulty).key;
    if (!st.rivalDeck.length) st.rivalDeck = shuffle([...lengthDef(st.gameLength).rivalIds]);
    state = st;
    buildBoard();
    renderAll();
    const p = cur();
    if (p && p.isHuman) startHumanTurn(p);
  }

  function newEntry(chipId, ko = false) { return { uid: ++uidSeq, chipId, ko }; }
  function addToTeam(p, chipId) { const e = newEntry(chipId); p.team.push(e); return e; }
  function healthyPP(p) { return p.team.reduce((s, e) => e.ko ? s : s + getChip(e.chipId).pp, 0); }
  function hasHealthy(p) { return p.team.some(e => !e.ko); }
  function hasKO(p) { return p.team.some(e => e.ko); }
  function itemTotal(p) { return ITEM_KEYS.reduce((s, k) => s + p.items[k], 0); }
  function evoBonus(p, chipId) {
    const fam = EVO[chipId];
    if (!fam) return 0;
    const have = new Set(p.team.map(e => e.chipId));
    return fam.every(id => have.has(id)) ? (fam.length === 3 ? 5 : 3) : 0;
  }
  function battleBase(p, entry) { const chip = getChip(entry.chipId); return chip.strength + evoBonus(p, entry.chipId); }
  function maxBattleBase(p) {
    const healthy = p.team.filter(e => !e.ko);
    return healthy.length ? Math.max(...healthy.map(e => battleBase(p, e))) : 0;
  }
  function aiPickRevive(p) {
    const kos = p.team.filter(e => e.ko);
    return kos.slice().sort((a, b) => getChip(b.chipId).pp - getChip(a.chipId).pp || getChip(b.chipId).strength - getChip(a.chipId).strength)[0] || null;
  }
  function aiBestHealthyName(p) {
    const healthy = p.team.filter(e => !e.ko);
    if (!healthy.length) return 'no fighter';
    const best = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a))[0];
    return getChip(best.chipId).name;
  }
  function bonusSum(keys) { return keys.reduce((s, k) => s + ITEM_DEFS[k].value, 0); }
  function consumeBonuses(p, keys) { keys.forEach(k => { if (p.items[k] > 0) p.items[k]--; }); }
  function pickTopBonuses(p, count) {
    const out = [];
    for (const v of [5, 4, 3, 2, 1]) {
      const k = `atk${v}`;
      for (let i = 0; i < p.items[k] && out.length < count; i++) out.push(k);
    }
    return out;
  }
  function aiChooseLoadout(p, foe) {
    const healthy = p.team.filter(e => !e.ko);
    if (!healthy.length) return null;
    const entry = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a) || getChip(b.chipId).pp - getChip(a.chipId).pp)[0];
    const myBase = battleBase(p, entry);
    const foeBase = maxBattleBase(foe);
    const style = aiTuning().bonusUse;
    let count = 0;
    if (style === 'few') count = myBase < foeBase ? 1 : 0;
    else if (style === 'many') count = myBase <= foeBase + 1 ? 2 : (myBase <= foeBase + 2 ? 1 : 0);
    else if (myBase < foeBase) count = 2;
    else if (myBase <= foeBase + 1) count = 1;
    return { entry, bonuses: pickTopBonuses(p, count) };
  }
  function aiChooseFinalLoadout(p) {
    const healthy = p.team.filter(e => !e.ko);
    if (!healthy.length) return null;
    const entry = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a) || getChip(b.chipId).pp - getChip(a.chipId).pp)[0];
    return { entry, bonuses: pickTopBonuses(p, aiTuning().finalBonus) };
  }
  function aiUsesDoll(defender, attacker) {
    if (defender.items.doll <= 0) return false;
    return maxBattleBase(defender) < maxBattleBase(attacker) && Math.random() < aiTuning().dollChance;
  }

  // item / deck helpers
  function expandCounts(counts) { return Object.entries(counts).flatMap(([k, n]) => Array(n).fill(k)); }
  function expandEvents() { return EVENT_KEYS.flatMap(k => Array(EVENT_DEFS[k].count).fill(k)); }
  function drawItemKey() {
    if (!state.itemDeck.length) { state.itemDeck = shuffle(expandCounts(ITEM_DECK_COUNTS)); addLog('The Item deck was shuffled again.', 'muted'); }
    return state.itemDeck.pop();
  }
  function drawEventKey() {
    if (!state.eventDeck.length) { state.eventDeck = shuffle(expandEvents()); addLog('The Event deck was shuffled again.', 'muted'); }
    return state.eventDeck.pop();
  }
  function drawRivalId() {
    if (!state.rivalDeck.length) state.rivalDeck = shuffle([...currentLength().rivalIds]);
    return state.rivalDeck.pop();
  }
  function addItemSilent(p, key) { if (itemTotal(p) >= 7) return false; p.items[key]++; return true; }
  function formatItemList(keys) {
    const names = keys.map(k => ITEM_DEFS[k].name);
    if (names.length <= 1) return names[0] || '';
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }
  function drawItems(p, n, source) {
    const got = []; let full = false;
    for (let i = 0; i < n; i++) {
      const k = drawItemKey();
      if (addItemSilent(p, k)) got.push(k); else full = true;
    }
    if (got.length) addLog(`${actor(p)} drew ${formatItemList(got)} — ${source}.`, p.isHuman ? 'good' : 'muted');
    if (full) addLog(`${actorPoss(p)} satchel is full (7). Extra Item Cards were discarded.`, 'muted');
    renderSatchelSummary();
  }
  function stealItems(winner, loser, n = 2) {
    for (let i = 0; i < n; i++) {
      const keys = ITEM_KEYS.filter(k => loser.items[k] > 0);
      if (keys.length) {
        const bag = [];
        keys.forEach(k => { for (let j = 0; j < loser.items[k]; j++) bag.push(k); });
        const k = rand(bag);
        loser.items[k]--;
        const kept = addItemSilent(winner, k);
        if (kept) addLog(`${actor(winner)} took ${itemName(k)} from ${actorObj(loser)}.`, winner.isHuman ? 'good' : 'bad');
        else addLog(`${actorPoss(winner)} satchel was full. The stolen ${itemName(k)} was discarded.`, 'muted');
      } else {
        const k = drawItemKey();
        const kept = addItemSilent(winner, k);
        if (kept) addLog(`${actor(winner)} drew ${itemName(k)} from the Item deck — ${actorPossLower(loser)} satchel was empty.`, winner.isHuman ? 'good' : 'muted');
        else addLog(`${actorPoss(winner)} satchel was full. The drawn ${itemName(k)} was discarded.`, 'muted');
      }
    }
  }

  // logs
  function addLog(text, tone = 'info') {
    if (!state) return;
    state.log.unshift({ text, tone });
    if (state.log.length > 60) state.log.length = 60;
    renderLog();
  }

  // ------------------------------------------------------------------ modal system

  function openModal(html, { cardClass = '', esc: escapeFn = null, animate = true } = {}) {
    els.modalLayer.innerHTML = `<div class="modal-card ${cardClass}${animate ? '' : ' no-anim'}" role="dialog" aria-modal="true">${html}</div>`;
    els.modalLayer.hidden = false;
    document.body.classList.add('modal-open');
    modalEsc = escapeFn;
    requestAnimationFrame(() => {
      const card = els.modalLayer.querySelector('.modal-card');
      if (!card) return;
      const target = card.querySelector('[data-autofocus]') || card.querySelector('button:not([disabled])');
      if (target) target.focus({ preventScroll: true });
    });
  }
  function closeModal() {
    els.modalLayer.hidden = true;
    els.modalLayer.innerHTML = '';
    document.body.classList.remove('modal-open');
    modalEsc = null;
  }
  function modalIsOpen() { return !els.modalLayer.hidden; }

  function promptChoice({ kicker = '', title, lead = '', options, cardClass = '', esc: escapeFn = null }) {
    return new Promise(resolve => {
      const html = `${kicker ? `<span class="modal-kicker">${kicker}</span>` : ''}
        <h2 class="modal-title">${title}</h2>
        ${lead ? `<p class="modal-lead">${lead}</p>` : ''}
        <div class="choice-list">
          ${options.map((o, i) => `<button type="button" class="choice-button${o.quiet ? ' is-quiet' : ''}" data-choice="${i}">
            ${o.badge || ''}
            <span class="choice-copy"><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</span>
            ${o.side ? `<span class="choice-side">${o.side}</span>` : ''}
          </button>`).join('')}
        </div>`;
      openModal(html, { cardClass, esc: escapeFn ? () => { closeModal(); escapeFn(); } : null });
      $$('[data-choice]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.choice);
        closeModal();
        resolve(options[idx].value);
      }));
    });
  }

  function infoModal({ kicker = '', title, html = '', button = 'Continue', cardClass = '' }) {
    return new Promise(resolve => {
      openModal(`${kicker ? `<span class="modal-kicker">${kicker}</span>` : ''}
        <h2 class="modal-title">${title}</h2>
        ${html}
        <div class="modal-actions"><button type="button" class="btn btn-primary btn-lilita" id="infoDone" data-autofocus>${button}</button></div>`, { cardClass });
      $('#infoDone').addEventListener('click', () => { closeModal(); resolve(true); });
    });
  }

  // ------------------------------------------------------------------ board build

  function nodeTitle(id) {
    const n = NODES[id];
    if (n.type === 'start') return 'Pallet Town — starting point. Roll the die and head up Route 1.';
    if (n.type === 'city') {
      let t = `${n.name} — draw ${n.items || 2} Item Card${(n.items || 2) > 1 ? 's' : ''}.`;
      if (n.center) t += ' Pokémon Center: revive one Pokémon, or roll a 1 or 6 to revive every knocked-out Pokémon.';
      if (n.gate) t += ` With ${ppGoal()} Power Points you are brought here at the end of a turn; on your next turn you may enter the Indigo Plateau.`;
      return t;
    }
    if (n.type === 'catch') return `${COLOR_LABEL[n.color]} Catch ’em space — flip a chip and roll ${CATCH_TEXT[n.color]} to catch it. ${n.place}.`;
    return `Draw an Event Card — ${n.place}.`;
  }
  function hexTitle(sp) {
    if (sp.type === 'final') return 'Land here by exact count to face a Pokémon Master.';
    if (sp.type === 'items') return `Draw ${sp.n} Item Card${sp.n > 1 ? 's' : ''}.`;
    if (sp.type === 'event') return 'Draw an Event Card.';
    if (sp.type === 'catch') return `Choose any ${sp.color} chip on the board and try to catch it.`;
    return 'The gateway from Cinnabar Island.';
  }

  function edgePath(from, to) {
    if (from === 'cinnabar' && to === 'pallet') return 'M 334 566 C 278 640 198 650 135 612';
    if (from === 'r3' && to === 'cinnabar') return 'M 430 618 Q 382 606 334 560';
    if (from === 'b2' && to === 'fuchsia') return 'M 728 460 Q 728 538 672 594';
    if (from === 'a7' && to === 'fuchsia') return 'M 842 498 Q 786 548 672 594';
    if (from === 'celadon' && to === 'saffron') return 'M 314 236 Q 460 200 606 226';
    if (from === 'cerulean' && to === 'b1') return 'M 440 108 Q 438 150 414 186';
    const a = NODES[from], b = NODES[to];
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }

  function buildBoard() {
    // roads + gate arrow
    const roads = [];
    Object.entries(NEXT).forEach(([from, targets]) => {
      targets.forEach(to => {
        const d = edgePath(from, to);
        const sea = (from === 'cinnabar' && to === 'pallet') ? ' road-sea' : '';
        roads.push(`<path class="road-casing${sea}" d="${d}"/><path class="road-inner${sea}" d="${d}"/>`);
      });
    });
    roads.push(`<path class="gate-arrow-casing" d="M 332 530 C 292 500 286 456 322 420"/>`);
    roads.push(`<path class="gate-arrow" d="M 332 530 C 292 500 286 456 322 420"/>`);
    roads.push(`<polygon class="gate-arrow-head" points="310,424 342,426 325,401"/>`);
    els.routeSvg.innerHTML = roads.join('');

    // main nodes
    const nodeHtml = [];
    Object.entries(NODES).forEach(([id, n]) => {
      const pos = `left:${(n.x / 10).toFixed(2)}%;top:${(n.y / 7).toFixed(2)}%;`;
      const title = esc(nodeTitle(id));
      if (n.type === 'city' || n.type === 'start') {
        const cls = `node city-node tone-${n.tone || 'pink'}${n.gate ? ' is-gate' : ''}${n.type === 'start' ? ' is-start' : ''}${n.center ? ' is-center' : ''}`;
        const sub = n.gate ? `${n.sub} · ${ppGoal()} PP gate` : n.sub;
        nodeHtml.push(`<div class="${cls}" data-node="${id}" style="${pos}--w:${n.w};" role="img" aria-label="${title}" title="${title}"><div class="city-head">${esc(n.name)}</div><span class="city-sub">${esc(sub)}</span></div>`);
      } else if (n.type === 'catch') {
        nodeHtml.push(`<div class="node catch-node t-${n.color}" data-node="${id}" style="${pos}" role="img" aria-label="${title}" title="${title}"><span class="chip-ball" aria-hidden="true"></span></div>`);
      } else {
        nodeHtml.push(`<div class="node event-node t-${n.color}" data-node="${id}" style="${pos}" role="img" aria-label="${title}" title="${title}"><span class="event-icon" aria-hidden="true">?</span></div>`);
      }
    });
    els.nodeLayer.innerHTML = nodeHtml.join('');

    // hex cells
    els.hexLayer.innerHTML = HEX_SPACES.map((sp, i) => {
      const [x, y] = HEX_POS[i];
      const title = esc(`${sp.label} — ${hexTitle(sp)}`);
      return `<div class="hex-cell ${sp.cls}" data-hex="${i}" style="left:${(x / 10).toFixed(2)}%;top:${(y / 7).toFixed(2)}%;" role="img" aria-label="${title}" title="${title}">${esc(sp.short)}</div>`;
    }).join('');

    // tokens
    els.tokenLayer.innerHTML = '';
    if (state && state.players) {
      state.players.forEach(p => {
        const t = document.createElement('div');
        t.className = 'token';
        t.dataset.pid = String(p.id);
        t.style.setProperty('--player', p.color);
        t.textContent = p.letter;
        t.title = `${p.name}${p.isHuman && isSolo() ? ' (you)' : ''}`;
        els.tokenLayer.appendChild(t);
      });
    }
    renderBoardChips();
    updateTokens(true);
    updateActiveNode();
  }

  function renderBoardChips() {
    if (!state) { els.chipLayer.innerHTML = ''; return; }
    const tags = [];
    Object.entries(state.boardChips).forEach(([nid, rec]) => {
      const el = els.nodeLayer.querySelector(`.catch-node[data-node="${nid}"]`);
      if (el) el.classList.toggle('is-revealed', !!(rec && rec.revealed));
      if (rec && rec.revealed) {
        const chip = getChip(rec.chipId);
        const n = NODES[nid];
        tags.push(`<span class="chip-tag t-${chip.color}" style="--x:${(n.x / 10).toFixed(2)}%;--y:${((n.y + 27) / 7).toFixed(2)}%;"><i></i>${esc(chip.name)} · ${chip.pp} PP</span>`);
      }
    });
    els.chipLayer.innerHTML = tags.join('');
  }

  function tokenAnchorFor(p, group, idx) {
    const count = group.length;
    const spread = count > 1 ? (idx - (count - 1) / 2) * 20 : 0;
    if (p.pos.type === 'hex') {
      const [x, y] = HEX_POS[p.pos.index];
      return { x: x + spread * 0.9, y };
    }
    const n = NODES[p.pos.node];
    if (n.type === 'catch') return { x: n.x + 15 + spread, y: n.y + 15 };
    if (n.type === 'event') return { x: n.x + 11 + spread, y: n.y + 11 };
    return { x: n.x + (n.w || 90) / 2 - 8 + spread, y: n.y - 15 };
  }

  function updateTokens(instant = false) {
    if (!state || !state.players) return;
    const groups = new Map();
    state.players.forEach(p => {
      const k = posKey(p);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    });
    state.players.forEach(p => {
      const el = els.tokenLayer.querySelector(`.token[data-pid="${p.id}"]`);
      if (!el) return;
      const group = groups.get(posKey(p));
      const a = tokenAnchorFor(p, group, group.indexOf(p));
      el.style.left = `${(a.x / 10).toFixed(2)}%`;
      el.style.top = `${(a.y / 7).toFixed(2)}%`;
      el.classList.toggle('is-active', !!(state && state.current === p.id && state.phase !== 'setup' && !state.over));
      if (instant) {
        el.classList.add('no-anim');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('no-anim')));
      }
    });
  }

  function updateActiveNode() {
    $$('.node.is-current, .hex-cell.is-current', els.nodeLayer.parentElement).forEach(el => el.classList.remove('is-current'));
    if (!state || state.over || state.phase === 'setup') return;
    const p = cur();
    if (!p) return;
    const el = p.pos.type === 'hex'
      ? els.hexLayer.querySelector(`.hex-cell[data-hex="${p.pos.index}"]`)
      : els.nodeLayer.querySelector(`.node[data-node="${p.pos.node}"]`);
    if (el) el.classList.add('is-current');
    followActiveToken();
  }

  // On small screens the map is wider than its frame. Keep the active token in view.
  function followActiveToken() {
    const scroller = els.boardScroll;
    if (!scroller || !state || state.over || state.phase === 'setup') return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max <= 2) return;
    const p = cur();
    const token = p && els.tokenLayer.querySelector(`.token[data-pid="${p.id}"]`);
    if (!token) return;
    const target = Math.max(0, Math.min(max, token.offsetLeft - scroller.clientWidth / 2));
    if (Math.abs(target - scroller.scrollLeft) < 2) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth = !reduce && turnSpeed !== 'instant' && 'scrollBehavior' in document.documentElement.style;
    if (smooth) scroller.scrollTo({ left: target, behavior: 'smooth' });
    else scroller.scrollLeft = target;
  }

  // ------------------------------------------------------------------ rail rendering

  function locationName(p) {
    if (p.pos.type === 'hex') return 'Indigo Plateau';
    const n = NODES[p.pos.node];
    return n.place || n.name;
  }
  function humanInstruction(p) {
    const goal = ppGoal();
    if (p.pos.type === 'hex') return 'Roll and move clockwise. Land on Final Battle by exact count to face a Master.';
    if (p.pos.node === 'cinnabar' && healthyPP(p) >= goal) return 'The Indigo Plateau is open this turn. Roll to travel the road; the team returns to Cinnabar at the end of the turn.';
    if (healthyPP(p) >= goal) return `The team has ${goal} or more PP! At the end of this turn it will be taken to Cinnabar Island.`;
    if (p.pos.node === 'cerulean') return 'Roll to leave Cerulean City. At the fork, choose the Mountain Road or the City Road.';
    if (p.pos.node === 'cinnabar') return `Roll to leave Cinnabar. The team needs ${goal} Power Points to enter the Indigo Plateau.`;
    if (p.pos.node === 'pallet') return 'Roll the die and head up Route 1.';
    return 'Roll the die and follow the road.';
  }

  function renderTurnCard() {
    if (!state || !state.players || state.phase === 'setup') {
      if (els.turnDot) els.turnDot.style.background = '#8494ad';
      els.turnPlayer.textContent = 'Choose your partner';
      els.turnTitle.textContent = 'Ready to travel?';
      els.turnText.textContent = 'Pick a starter and begin the journey from Pallet Town.';
      els.rollButton.disabled = true;
      els.rollButton.classList.remove('is-urgent');
      els.rollLabel.textContent = 'Roll die';
      els.turnCounter.textContent = 'Turn 0';
      els.rollCountLabel.textContent = '0 rolls';
      setDieEl(els.die, state?.dieValue || 1);
      return;
    }
    const p = cur();
    const over = state.over;
    els.turnCounter.textContent = over ? `Game over · Turn ${state.turnNumber}` : `Turn ${state.turnNumber}`;
    const rolls = state.players.reduce((s, q) => s + q.stats.rolls, 0);
    els.rollCountLabel.textContent = `${rolls} roll${rolls === 1 ? '' : 's'}`;
    if (!els.die.classList.contains('is-rolling')) setDieEl(els.die, state.dieValue || 1);

    if (over && state.winnerInfo) {
      const w = state.players.find(q => q.id === state.winnerInfo.playerId);
      els.turnDot.style.background = w ? w.color : '#8494ad';
      els.turnPlayer.textContent = `${w ? w.name : 'Journey'} · Journey complete`;
      els.turnTitle.textContent = 'Journey complete';
      els.turnText.textContent = w && w.isHuman && isSolo()
        ? 'You conquered the Indigo Plateau and became the Pokémon Master.'
        : (w && w.isHuman
          ? `${w.name} conquered the Indigo Plateau and became the Pokémon Master.`
          : `${w ? w.name : 'A rival'} reached the title first. Start a new journey to try again.`);
      els.rollButton.disabled = true;
      els.rollButton.classList.remove('is-urgent');
      els.rollLabel.textContent = 'Game over';
      return;
    }

    els.turnDot.style.background = p.color;
    els.turnPlayer.textContent = p.isHuman
      ? (isSolo() ? `${p.name} · You` : `${p.name} · Player ${humanIndex(p)}`)
      : `${p.name} · Rival`;
    els.turnTitle.textContent = p.isHuman && isSolo() ? 'Your turn' : `${p.name}'s turn`;
    if (p.isHuman) {
      els.turnText.textContent = state.phase === 'awaitAction' ? humanInstruction(p) : (state.notice || (isSolo() ? 'Playing out your turn…' : 'Playing out the turn…'));
      const canRoll = state.phase === 'awaitAction';
      els.rollButton.disabled = !canRoll;
      els.rollButton.classList.toggle('is-urgent', canRoll);
      els.rollLabel.textContent = canRoll ? 'Roll die' : (state.notice || 'Playing…');
    } else {
      els.turnText.textContent = state.notice || `${p.name} is rolling and moving…`;
      els.rollButton.disabled = true;
      els.rollButton.classList.remove('is-urgent');
      els.rollLabel.textContent = 'Waiting…';
    }
  }

  function renderTeam() {
    const h = railPlayer();
    const heading = $('#teamTitle');
    if (heading) heading.textContent = !h ? 'Your team' : (isSolo() ? 'Your team' : `${h.name}'s team`);
    if (!h) {
      els.ppLabel.textContent = `0 / ${ppGoal()} PP`;
      els.ppLabel.classList.remove('is-ready');
      els.ppMeterFill.style.width = '0%';
      els.teamList.innerHTML = '<li class="team-empty">Choose a starter to begin your team.</li>';
      return;
    }
    const pp = healthyPP(h);
    const goal = ppGoal();
    els.ppLabel.textContent = `${pp} / ${goal} PP`;
    els.ppLabel.classList.toggle('is-ready', pp >= goal);
    els.ppMeterFill.style.width = `${Math.min(100, (pp / goal) * 100)}%`;
    els.teamList.innerHTML = h.team.map(e => {
      const chip = getChip(e.chipId);
      const evo = evoBonus(h, e.chipId);
      const atk = evo ? `${chip.strength}+${evo}` : `${chip.strength}`;
      const tip = `No. ${chip.num} ${chip.name} · ${chip.attack} ${chip.strength}${evo ? ` (+${evo} evolution bonus)` : ''} · ${chip.pp} Power Points${e.ko ? ' · knocked out' : ''}`;
      return `<li class="${e.ko ? 'is-ko' : ''}" title="${esc(tip)}">
        <span class="mon-dot c-${chip.color}">${esc(monLetter(chip))}</span>
        <span class="mon-info"><span class="mon-name">${esc(chip.name)}</span><span class="mon-meta">PP ${chip.pp} · ATK ${atk}</span></span>
        ${e.ko ? '<span class="ko-tag">KO</span>' : ''}
      </li>`;
    }).join('');
  }

  function renderTable() {
    if (!state || !state.players) {
      els.tableList.innerHTML = '<li><span class="row-dot" style="--player:#8494ad"></span><span class="row-main"><span class="row-place">Waiting for the journey to begin…</span></span></li>';
      return;
    }
    els.tableList.innerHTML = state.players.map(p => {
      const active = !state.over && state.current === p.id;
      const tag = p.isHuman
        ? `<span class="you-tag">${isSolo() ? 'You' : `Player ${humanIndex(p)}`}</span>`
        : (isSolo() ? '' : '<span class="you-tag">Rival</span>');
      return `<li class="${active ? 'is-active' : ''}">
        <span class="row-dot" style="--player:${p.color}"></span>
        <span class="row-main"><span class="row-name">${esc(p.name)}${tag}</span><span class="row-place">${esc(locationName(p))}</span></span>
        <span class="row-pp">${healthyPP(p)} PP</span>
      </li>`;
    }).join('');
  }

  function renderSatchelSummary() {
    const h = railPlayer();
    if (!h) {
      els.satchelCount.textContent = '0 / 7';
      els.satchelStrip.innerHTML = '<span class="item-pill is-empty">Your satchel is empty.</span>';
      els.satchelButton.disabled = true;
      return;
    }
    els.satchelButton.disabled = false;
    els.satchelCount.textContent = `${itemTotal(h)} / 7`;
    const pills = ITEM_KEYS.filter(k => h.items[k] > 0).map(k => {
      const d = ITEM_DEFS[k];
      const c = h.items[k];
      return `<span class="item-pill" title="${esc(d.desc)}"><i style="--dot:${d.dot}"></i>${esc(d.short)}${c > 1 ? ` <b>×${c}</b>` : ''}</span>`;
    });
    const emptyText = isSolo() ? 'Your satchel is empty. Cities and Event Cards fill it.' : `${esc(h.name)}'s satchel is empty. Cities and Event Cards fill it.`;
    els.satchelStrip.innerHTML = pills.length ? pills.join('') : `<span class="item-pill is-empty">${emptyText}</span>`;
  }

  function renderLog() {
    const items = state && state.log ? state.log.slice(0, 5) : [];
    els.logList.innerHTML = items.length
      ? items.map(l => `<li class="log-item tone-${l.tone}">${esc(l.text)}</li>`).join('')
      : '<li class="log-item tone-muted">Your journey begins at Pallet Town.</li>';
  }

  function renderAll() {
    renderTurnCard();
    renderTeam();
    renderTable();
    renderSatchelSummary();
    renderLog();
    if (state) { renderBoardChips(); updateTokens(false); }
    updateActiveNode();
  }

  // ------------------------------------------------------------------ game setup

  async function newGame(setup) {
    closeModal();
    hideVictory();
    clearSavedJourney();
    const run = ++runSeq;
    uidSeq = 0;
    const humanTotal = setup.players;
    const rivalTotal = setup.rivals;
    const gameLength = lengthDef(setup.length);
    const difficulty = difficultyDef(setup.difficulty);
    const localPresets = PLAYER_PRESETS.slice(0, humanTotal);
    const rivalPresets = humanTotal > 1 ? MULTI_RIVAL_PRESETS : PLAYER_PRESETS.slice(1);
    const starterByHuman = [setup.starterId];
    for (let i = 1; i < humanTotal; i++) {
      const pool = STARTER_IDS.filter(id => !starterByHuman.includes(id));
      const pick = await pickStarterPrompt(localPresets[i], i + 1, humanTotal, pool);
      if (runSeq !== run) return;
      starterByHuman.push(pick);
    }
    const remainingStarters = shuffle(STARTER_IDS.filter(id => !starterByHuman.includes(id)));
    const players = [];
    localPresets.forEach((preset, i) => {
      const starterId = starterByHuman[i];
      players.push({
        id: i, name: preset.name, role: `Player ${i + 1}`, isHuman: true,
        color: preset.color, letter: preset.letter, starterId,
        team: [newEntry(starterId)], items: zeroItems(),
        pos: { type: 'main', node: 'pallet' },
        stats: { rolls: 0, caught: 0, battlesWon: 0 },
      });
    });
    rivalPresets.slice(0, rivalTotal).forEach((preset, j) => {
      const id = humanTotal + j;
      const starterId = remainingStarters[j];
      players.push({
        id, name: preset.name, role: 'Rival', isHuman: false,
        color: preset.color, letter: preset.letter, starterId,
        team: [newEntry(starterId)], items: zeroItems(),
        pos: { type: 'main', node: 'pallet' },
        stats: { rolls: 0, caught: 0, battlesWon: 0 },
      });
    });
    const ranked = players.map(p => ({ p, pp: getChip(p.starterId).pp, tie: Math.random() }));
    ranked.sort((a, b) => (a.pp - b.pp) || (a.tie - b.tie));
    const sorted = ranked.map(x => x.p);

    const storage = { pink: [], green: [], blue: [], red: [] };
    const takenStarters = new Set(players.map(p => p.starterId));
    CHIPS.forEach(c => { if (storage[c.color] && !takenStarters.has(c.num)) storage[c.color].push(c.num); });
    Object.keys(storage).forEach(k => shuffle(storage[k]));
    const boardChips = {};
    Object.keys(NODES).forEach(nid => {
      const node = NODES[nid];
      if (node.type !== 'catch') return;
      const pool = storage[node.color];
      const chipId = pool.pop();
      boardChips[nid] = chipId ? { chipId, revealed: false } : null;
    });
    const dungeon = shuffle(CHIPS.filter(c => c.color === 'yellow').map(c => c.num));

    state = {
      runId: run, phase: 'busy', over: false, current: sorted[0].id, turnNumber: 0,
      dieValue: 1, winnerInfo: null, notice: null,
      players: sorted, boardChips, storage, dungeon,
      itemDeck: shuffle(expandCounts(ITEM_DECK_COUNTS)),
      eventDeck: shuffle(expandEvents()),
      gameLength: gameLength.key,
      difficulty: difficulty.key,
      rivalDeck: shuffle([...gameLength.rivalIds]),
      log: [],
    };
    setDieEl(els.die, 1);
    buildBoard();
    renderAll();

    if (humanTotal === 1) {
      const startChip = getChip(players[0].starterId);
      const rivalsText = sorted.filter(p => !p.isHuman).map(p => `${p.name} (${getChip(p.starterId).name})`).join(', ');
      addLog(`Red chose ${startChip.name}. Rivals at the table: ${rivalsText}.`, 'info');
    } else {
      addLog(`Players at the table: ${sorted.map(p => `${p.name} (${getChip(p.starterId).name})`).join(', ')}.`, 'info');
    }
    addLog(`Turn order: ${sorted.map(p => `${p.name} · ${getChip(p.starterId).name} (${getChip(p.starterId).pp} PP)`).join(' → ')}. Lowest Power Points moves first.`, 'muted');
    addLog(`Game length: ${gameLength.label} · ${lengthDetails(gameLength.key)}`, 'muted');
    if (rivalTotal > 0) addLog(`Rival difficulty: ${difficulty.label}.`, 'muted');
    addLog('The journey begins at Pallet Town.', 'gold');
    renderAll();
    beginTurn();
  }

  // ------------------------------------------------------------------ turn flow

  function beginTurn() {
    if (!state || state.over || state.phase === 'setup') return;
    const p = cur();
    if (!p) return;
    state.turnNumber++;
    state.phase = 'awaitAction';
    state.notice = null;
    renderAll();
    if (!p.isHuman) {
      const run = state.runId;
      setTimeout(() => { if (alive(run)) aiPlayTurn(run); }, Math.round(520 * speedFactor()));
      return;
    }
    startHumanTurn(p);
  }

  function startHumanTurn(p) {
    if (!p || !p.isHuman) return;
    const run = state.runId;
    if (humanCount() > 1) {
      state.phase = 'busy';
      state.notice = 'Pass the device to the next player.';
      renderTurnCard();
      (async () => {
        await infoModal({
          kicker: 'Pass the device',
          title: `${esc(p.name)}'s turn`,
          html: `<p class="modal-lead">Give the device to <strong>${esc(p.name)}</strong> (${esc(getChip(p.starterId).name)}). Tap the button when ${esc(p.name)} is ready to roll.</p>`,
          button: `Start ${esc(p.name)}'s turn`,
        });
        if (!alive(run)) return;
        state.phase = 'awaitAction';
        state.notice = null;
        renderAll();
        saveJourney();
        armHumanRoll(p, run);
      })();
      return;
    }
    saveJourney();
    armHumanRoll(p, run);
  }

  // A human turn waits for a roll. Show the bubble dice popup when the turn opens.
  function armHumanRoll(p, run) {
    if (!alive(run) || !p || !p.isHuman) return;
    if (state.phase !== 'awaitAction') return;
    if (cinnabarGateIfReady(p, run)) return;
    openRollModal(run);
  }

  function cinnabarGateIfReady(p, run) {
    // Cinnabar gate: with enough PP, ask whether to enter the Indigo Plateau.
    if (!(p.pos.type === 'main' && p.pos.node === 'cinnabar' && healthyPP(p) >= ppGoal())) return false;
    state.phase = 'busy';
    renderTurnCard();
    (async () => {
      const enter = await cinnabarGatePrompt(p, run);
      if (!alive(run)) return;
      if (enter) {
        addLog(isSolo() && p.isHuman ? 'You step onto the Indigo Plateau.' : `${p.name} steps onto the Indigo Plateau.`, 'gold');
        p.pos = { type: 'hex', index: 11 };
        updateTokens(p.id); updateActiveNode(); renderAll();
        await sleep(320);
        if (!alive(run)) return;
        state.phase = 'awaitAction';
        renderTurnCard();
        saveJourney();
        openRollModal(run);
      } else {
        state.phase = 'awaitAction';
        renderTurnCard();
        updateActiveNode();
        saveJourney();
        openRollModal(run);
      }
    })();
    return true;
  }

  function cinnabarGatePrompt(p, run) {
    return promptChoice({
      kicker: `Cinnabar Island · ${ppGoal()}+ Power Points`,
      title: 'The Indigo Plateau awaits',
      lead: `Your healthy team has <strong>${healthyPP(p)} Power Points</strong>. Enter the plateau, roll from Arrive from Island and work toward <strong>Final Battle</strong> — or stay on the road for now.`,
      options: [
        { value: true, label: 'Enter the Indigo Plateau', sub: 'Move to Arrive from Island, then roll and travel clockwise around the 14-space track.', side: 'Challenge the League' },
        { value: false, label: 'Travel the road instead', sub: 'Roll on the main board. At the end of the turn you will be brought back to Cinnabar Island.', side: 'One more lap', quiet: true },
      ],
    });
  }

  function onRollClick() {
    if (!state || state.over || state.phase !== 'awaitAction' || modalIsOpen()) return;
    const p = cur();
    if (!p || !p.isHuman) return;
    openRollModal(state.runId);
  }

  // Troubles-style pop bubble: push the dome, the die rolls, OK sends the result to the turn.
  function openRollModal(run) {
    if (!alive(run) || modalIsOpen() || state.phase !== 'awaitAction') return;
    const p = cur();
    if (!p || !p.isHuman) return;
    const kicker = humanCount() > 1 ? `${esc(p.name)}'s turn` : 'Your turn';
    const startValue = state.dieValue || 1;
    const html = `<span class="modal-kicker">${kicker}</span>
      <h2 class="modal-title">Roll the die</h2>
      <p class="modal-lead">Push the bubble to roll. Then press <strong>OK</strong> to move.</p>
      <div class="pop-box">
        <button type="button" class="pop-bubble" id="popBubble" data-autofocus aria-label="Push the bubble to roll the die">
          <span class="pop-die die" id="popDie" data-value="${startValue}" aria-hidden="true">${pipHTML(startValue)}</span>
        </button>
        <span class="pop-base" aria-hidden="true"></span>
      </div>
      <p class="pop-result" id="popResult" aria-live="polite">Push the bubble.</p>
      <div class="modal-actions pop-actions">
        <button type="button" class="btn btn-quiet" id="popLater">Close</button>
        <button type="button" class="btn btn-primary btn-lilita" id="popOk" disabled>OK</button>
      </div>
      <p class="pop-hint">To use a Potion or Fly first, close this window and open the satchel.</p>`;
    openModal(html, { cardClass: 'modal-dice', esc: null });
    const bubble = $('#popBubble');
    const popDie = $('#popDie');
    const popResult = $('#popResult');
    const popOk = $('#popOk');
    const popLater = $('#popLater');
    let rolled = null;
    let rolling = false;

    popLater.addEventListener('click', () => {
      if (rolling || rolled !== null) return;
      closeModal();
    });

    bubble.addEventListener('click', async () => {
      if (rolling || rolled !== null || !alive(run)) return;
      rolling = true;
      bubble.disabled = true;
      popLater.disabled = true;
      popResult.textContent = 'Rolling…';
      bubble.classList.add('is-pushed');
      const v = d6();
      await animateDieEl(popDie, v, 700);
      rolling = false;
      if (!alive(run) || !modalIsOpen() || $('#popBubble') !== bubble) return;
      rolled = v;
      bubble.classList.remove('is-pushed');
      popResult.classList.add('is-done');
      popResult.innerHTML = `You rolled a <strong>${v}</strong>.`;
      popOk.disabled = false;
      popOk.focus({ preventScroll: true });
    });

    popOk.addEventListener('click', () => {
      if (rolling || rolled === null) return;
      const v = rolled;
      rolled = null;
      closeModal();
      if (!alive(run)) return;
      takeTurn(run, v);
    });
  }

  function aiUsePotionIfNeeded(p) {
    if (!hasKO(p) || p.items.potion <= 0) return;
    if (Math.random() >= aiTuning().potionChance) return;
    const target = aiPickRevive(p);
    if (!target) return;
    target.ko = false;
    p.items.potion--;
    addLog(`${p.name} used a Potion to revive ${getChip(target.chipId).name}.`, 'muted');
    renderTeam(); renderTable(); renderSatchelSummary();
  }

  async function aiPlayTurn(run) {
    if (!alive(run)) return;
    const p = cur();
    aiUsePotionIfNeeded(p);
    if (p.pos.type === 'main' && p.pos.node === 'cinnabar' && healthyPP(p) >= ppGoal()) {
      addLog(`${p.name} enters the Indigo Plateau.`, 'gold');
      p.pos = { type: 'hex', index: 11 };
      updateTokens(p.id); updateActiveNode(); renderAll();
      await sleep(360);
      if (!alive(run)) return;
    }
    await takeTurn(run);
  }

  async function movementRoll(p, run, preset = null) {
    const v = preset != null ? preset : d6();
    p.stats.rolls++;
    if (preset != null) {
      // The human already rolled in the bubble popup. Keep that result.
      state.dieValue = v;
      state.notice = null;
      setDieEl(els.die, v);
      addLog(`${actor(p)} rolled a ${v}.`, p.isHuman ? 'gold' : 'muted');
      renderTurnCard();
      await sleep(130);
      return;
    }
    state.notice = p.isHuman ? 'Rolling the die…' : `${p.name} is rolling…`;
    renderTurnCard();
    await animateDieEl(els.die, v, 560);
    if (!alive(run)) return;
    state.dieValue = v;
    state.notice = null;
    setDieEl(els.die, v);
    addLog(`${actor(p)} rolled a ${v}.`, p.isHuman ? 'gold' : 'muted');
    renderTurnCard();
    await sleep(130);
  }

  async function takeTurn(run, rollValue = null) {
    if (!alive(run)) return;
    const p = cur();
    state.phase = 'busy';
    state.notice = null;
    renderTurnCard();
    updateActiveNode();

    if (p.pos.type === 'hex') {
      await movementRoll(p, run, rollValue);
      if (!alive(run)) return;
      const steps = state.dieValue;
      const startIdx = p.pos.index;
      for (let s = 1; s <= steps; s++) {
        p.pos = { type: 'hex', index: (startIdx + s) % HEX_SPACES.length };
        updateTokens(p.id); updateActiveNode();
        await sleep(140);
        if (!alive(run)) return;
      }
      const idx = p.pos.index;
      await resolveHexLanding(p, idx, run);
      if (!alive(run)) return;
      await finishTurn(run);
      return;
    }

    await movementRoll(p, run, rollValue);
    if (!alive(run)) return;
    const steps = state.dieValue;
    const path = await walkMain(p, steps, run);
    if (!alive(run) || !path || !path.length) return;
    const nominal = path[path.length - 1];
    let forkIdx = -1;
    let forkChoice = null;
    for (let i = 0; i < path.length; i++) {
      if (path[i] === NEXT.cerulean[0]) { forkIdx = i; forkChoice = 'A'; break; }
      if (path[i] === NEXT.cerulean[1]) { forkIdx = i; forkChoice = 'B'; break; }
    }

    // Passing a lone rival: the mover may stop to battle instead of resolving the space.
    const candidates = [];
    for (let i = 0; i < path.length - 1; i++) {
      const nid = path[i];
      if (nid === 'pallet' || nid === 'cinnabar') continue;
      const occ = state.players.filter(q => q.id !== p.id && q.pos.type === 'main' && q.pos.node === nid);
      if (occ.length === 1 && hasHealthy(p) && hasHealthy(occ[0])) candidates.push({ index: i, nodeId: nid, opp: occ[0] });
    }
    let stopIndex = -1;
    let battleOpp = null;
    if (candidates.length) {
      if (p.isHuman) {
        const options = candidates.map(c => ({
          value: c.index,
          label: `Battle ${esc(c.opp.name)}`,
          sub: `Stop at ${esc(placeName(c.nodeId))}. Winner takes up to 2 Item Cards; the loser's Pokémon is knocked out.`,
          side: `${healthyPP(c.opp)} PP`,
        }));
        options.push({ value: -1, label: 'Keep moving', sub: `Continue toward ${esc(placeName(nominal))} and resolve that space.`, side: 'Pass', quiet: true });
        const pick = await promptChoice({
          kicker: 'Rival on the road',
          title: 'Stop to battle?',
          lead: 'You passed a rival on the way. You may stop on their space to battle, or keep going.',
          options,
        });
        if (!alive(run)) return;
        if (pick >= 0) {
          stopIndex = pick;
          battleOpp = candidates.find(c => c.index === pick).opp;
        }
      } else {
        const chosen = aiChoosePassBattle(p, candidates);
        if (chosen) { stopIndex = chosen.index; battleOpp = chosen.opp; }
      }
    }

    const roadTaken = forkIdx >= 0 && !(stopIndex >= 0 && stopIndex < forkIdx) ? forkChoice : null;
    const logRoad = () => {
      if (roadTaken) addLog(`${actor(p)} ${agree(p, 'take', 'takes')} the ${roadTaken === 'A' ? 'Mountain Road' : 'City Road'}.`, p.isHuman ? 'info' : 'muted');
    };

    if (stopIndex >= 0 && battleOpp) {
      logRoad();
      addLog(`${actor(p)} ${agree(p, 'stop', 'stops')} at ${placeName(path[stopIndex])} to battle ${actorObj(battleOpp)}.`, p.isHuman ? 'info' : 'muted');
      const ok = await animateMainPath(p, path.slice(0, stopIndex + 1), run);
      if (!ok || !alive(run)) return;
      await runTrainerBattle(p, battleOpp, { context: 'pass' }, run);
      if (!alive(run)) return;
      await finishTurn(run);
      return;
    }

    logRoad();

    // Occupied landing: move on to the next empty space.
    let dest = nominal;
    const extra = [];
    let guard = 0;
    while (isOccupiedForLanding(p, dest) && guard < 10) {
      const nxt = await nextMainNode(p, dest, run);
      if (nxt === null || !alive(run)) return;
      extra.push(nxt);
      dest = nxt;
      guard++;
    }
    if (extra.length) addLog(`${placeName(nominal)} was occupied, so ${actorObj(p)} ${agree(p, 'move', 'moves')} ahead to ${placeName(dest)}.`, 'muted');
    const ok = await animateMainPath(p, path.concat(extra), run);
    if (!ok || !alive(run)) return;
    await resolveLanding(p, dest, run);
    if (!alive(run)) return;
    await finishTurn(run);
  }

  function routeHTML(items) {
    return items.map(c => `<span class="route-dot ${c}" aria-hidden="true"></span>`).join('<span class="route-arrow" aria-hidden="true">›</span>');
  }

  function chooseRoad(p, run) {
    if (!p.isHuman) {
      let choice;
      if (hasKO(p) || itemTotal(p) <= 1) choice = 'B';
      else if (healthyPP(p) < 12) choice = 'A';
      else choice = Math.random() < 0.52 ? 'A' : 'B';
      return Promise.resolve(choice);
    }
    return new Promise(resolve => {
      const html = `<span class="modal-kicker">Cerulean City · The road splits</span>
        <h2 class="modal-title">Which road will you take?</h2>
        <p class="modal-lead">Both roads meet again before Fuchsia City. The Mountain Road has more chances to catch Pokémon; the City Road has more Item Cards and a Pokémon Center.</p>
        <div class="branch-grid">
          <button type="button" class="branch-card" data-road="A" data-autofocus>
            <span class="branch-kicker">North-east</span>
            <h4>Mountain Road</h4>
            <p>Past Cerulean Cape and Lavender Town, then down the coast. More chances to catch Pokémon.</p>
            <span class="branch-route" aria-hidden="true">${routeHTML(['r-green', 'r-event', 'r-city', 'r-blue', 'r-event', 'r-blue', 'r-event', 'r-blue'])}</span>
            <span class="branch-meta">8 spaces · 4 catch spaces · 3 Event Cards · 1 city</span>
          </button>
          <button type="button" class="branch-card" data-road="B">
            <span class="branch-kicker">South-west</span>
            <h4>City Road</h4>
            <p>Through Celadon, Saffron and Vermilion. Shorter, with six Item Cards and a Pokémon Center at Vermilion.</p>
            <span class="branch-route" aria-hidden="true">${routeHTML(['r-green', 'r-city', 'r-city', 'r-city', 'r-blue'])}</span>
            <span class="branch-meta">5 spaces · 2 catch spaces · 3 cities · Pokémon Center</span>
          </button>
        </div>`;
      openModal(html, { esc: null });
      $$('[data-road]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        const choice = btn.dataset.road;
        closeModal();
        resolve(choice);
      }));
    });
  }

  async function mainStep(p, nodeId, run) {
    const opts = NEXT[nodeId];
    if (!opts) return null;
    if (opts.length === 1) return opts[0];
    const choice = await chooseRoad(p, run);
    if (!choice || !alive(run)) return null;
    return choice === 'B' ? opts[1] : opts[0];
  }

  async function walkMain(p, steps, run) {
    const path = [];
    let node = p.pos.node;
    for (let i = 0; i < steps; i++) {
      const nxt = await mainStep(p, node, run);
      if (nxt === null || !alive(run)) return null;
      path.push(nxt);
      node = nxt;
    }
    return path;
  }

  function nextMainNode(p, nodeId, run) { return mainStep(p, nodeId, run); }

  function isOccupiedForLanding(p, nodeId) {
    if (nodeId === 'pallet' || nodeId === 'cinnabar') return false;
    return state.players.some(q => q.id !== p.id && q.pos.type === 'main' && q.pos.node === nodeId);
  }

  function aiChoosePassBattle(p, candidates) {
    if (!hasHealthy(p)) return null;
    const myBase = maxBattleBase(p);
    for (const c of candidates) {
      const opp = c.opp;
      const oppBase = maxBattleBase(opp);
      let desire = 0.34;
      if (myBase >= oppBase) desire += 0.22;
      if (itemTotal(opp) >= 2 && itemTotal(p) < 7) desire += 0.14;
      if (p.stats.battlesWon === 0 && p.team.length >= 2) desire += 0.08;
      if (Math.random() < Math.min(0.95, desire * aiTuning().passScale)) return c;
    }
    return null;
  }

  async function animateMainPath(p, path, run) {
    for (const nid of path) {
      p.pos = { type: 'main', node: nid };
      updateTokens(p.id);
      updateActiveNode();
      await sleep(150);
      if (!alive(run)) return false;
    }
    return true;
  }

  async function finishTurn(run) {
    if (!alive(run)) return;
    const p = cur();
    const goal = ppGoal();
    // End-of-turn PP check: go straight to Cinnabar (+2 Item Cards).
    if (p.pos.type === 'main' && p.pos.node !== 'cinnabar' && healthyPP(p) >= goal) {
      const pp = healthyPP(p);
      addLog(`${actor(p)} reached ${pp} Power Points! ${isSolo() && p.isHuman ? 'You head' : `${p.name} heads`} straight to Cinnabar Island.`, 'gold');
      p.pos = { type: 'main', node: 'cinnabar' };
      updateTokens(p.id); updateActiveNode(); renderAll();
      await sleep(460);
      if (!alive(run)) return;
      drawItems(p, 2, 'Cinnabar Island');
      addLog(`${actorPoss(p)} team is ready for the Indigo Plateau next turn.`, 'gold');
      renderAll();
    }
    if (!alive(run)) return;
    state.current = nextPlayerId();
    state.phase = 'awaitAction';
    renderAll();
    beginTurn();
  }

  // ------------------------------------------------------------------ landing effects

  async function resolveLanding(p, nodeId, run) {
    const node = NODES[nodeId];
    if (!node) return;
    if (node.type === 'start') {
      addLog(`${actor(p)} ${agree(p, 'pass', 'passes')} through Pallet Town.`, 'muted');
      return;
    }
    if (node.type === 'catch') {
      addLog(`${actor(p)} ${agree(p, 'land', 'lands')} on a ${COLOR_LABEL[node.color]} Catch ’em space at ${node.place}.`, p.isHuman ? 'info' : 'muted');
      await tryCatchAtNode(p, nodeId, run, { context: 'board' });
      return;
    }
    if (node.type === 'event') {
      addLog(`${actor(p)} ${agree(p, 'land', 'lands')} on an Event space at ${node.place}.`, p.isHuman ? 'info' : 'muted');
      await resolveEvent(p, node.color, run);
      return;
    }
    if (node.gate) {
      addLog(`${actor(p)} ${agree(p, 'land', 'lands')} on Cinnabar Island.`, p.isHuman ? 'info' : 'muted');
      drawItems(p, node.items || 2, 'Cinnabar Island');
      const goal = ppGoal();
      if (healthyPP(p) >= goal) addLog(`${actorPoss(p)} team has ${healthyPP(p)} PP. The Indigo Plateau opens on the next turn.`, 'gold');
      else addLog(`${actor(p)} ${agree(p, 'need', 'needs')} ${goal - healthyPP(p)} more Power Points to enter the Indigo Plateau.`, 'muted');
      renderAll();
      return;
    }
    addLog(`${actor(p)} ${agree(p, 'reach', 'reaches')} ${node.name}.`, p.isHuman ? 'info' : 'muted');
    if (node.center && hasKO(p)) {
      await resolveCenter(p, node, run);
      if (!alive(run)) return;
    }
    drawItems(p, node.items || 2, node.name);
    renderAll();
  }

  function pickKoMonPrompt(p, kicker, title, sideLabel, lead = 'Choose which knocked-out Pokémon to bring back.') {
    const kos = p.team.filter(e => e.ko);
    const options = kos.map(e => {
      const chip = getChip(e.chipId);
      return {
        value: e.uid, label: esc(chip.name),
        sub: `PP ${chip.pp} · ${esc(chip.attack)} ${chip.strength} — knocked out`,
        side: sideLabel,
        badge: `<span class="mon-dot c-${chip.color}">${esc(monLetter(chip))}</span>`,
      };
    });
    return promptChoice({ kicker, title, lead, options }).then(v => p.team.find(e => e.uid === v));
  }

  async function resolveCenter(p, node, run) {
    const kos = p.team.filter(e => e.ko);
    if (!kos.length) return;
    if (!p.isHuman) {
      const target = aiPickRevive(p);
      if (target) {
        target.ko = false;
        addLog(`${p.name} revived ${getChip(target.chipId).name} at ${node.name}.`, 'muted');
      }
      return;
    }
    const choice = await promptChoice({
      kicker: `${node.name} · Pokémon Center`,
      title: 'Revive a Pokémon?',
      lead: `You have <strong>${kos.length}</strong> knocked-out Pokémon. Revive one now, or take the dice challenge: roll a <strong>1</strong> or <strong>6</strong> to revive them all.`,
      options: [
        { value: 'one', label: 'Revive one Pokémon', sub: 'Choose one knocked-out Pokémon to bring back right away.', side: 'Safe' },
        { value: 'dice', label: 'Dice challenge', sub: 'Roll one die. A 1 or 6 revives every knocked-out Pokémon; anything else does nothing.', side: 'All or nothing', quiet: true },
      ],
    });
    if (!alive(run)) return;
    if (choice === 'one') {
      let target;
      if (kos.length === 1) target = kos[0];
      else {
        target = await pickKoMonPrompt(p, `${node.name} · Pokémon Center`, 'Who should be revived?', 'Revive');
        if (!alive(run)) return;
      }
      if (target) {
        target.ko = false;
        addLog(`${actor(p)} revived ${getChip(target.chipId).name} at ${node.name}.`, 'good');
      }
      renderAll();
    } else {
      const v = d6();
      await animateDieEl(els.die, v, 620);
      if (!alive(run)) return;
      state.dieValue = v;
      if (v === 1 || v === 6) {
        p.team.forEach(e => { e.ko = false; });
        addLog(`Dice challenge at ${node.name}: rolled ${v}! Every Pokémon is revived.`, 'good');
      } else {
        addLog(`Dice challenge at ${node.name}: rolled ${v}. No luck this time.`, 'bad');
      }
      renderAll();
    }
  }

  // ------------------------------------------------------------------ Indigo landing

  async function resolveHexLanding(p, idx, run) {
    const sp = HEX_SPACES[idx];
    addLog(`${actor(p)} ${agree(p, 'land', 'lands')} on ${sp.label} at the Indigo Plateau.`, p.isHuman ? 'info' : 'muted');
    if (sp.type === 'final') {
      await runFinalBattle(p, run);
      return;
    }
    if (sp.type === 'items') {
      drawItems(p, sp.n, 'Indigo Plateau');
      renderAll();
      return;
    }
    if (sp.type === 'event') {
      await resolveEvent(p, null, run);
      return;
    }
    if (sp.type === 'catch') {
      await hexCatch(p, sp.color, run);
      return;
    }
    addLog(`${actor(p)} ${agree(p, 'are', 'is')} at Arrive from Island. Roll clockwise and aim for Final Battle by exact count.`, 'gold');
  }

  function boardChipCandidates(color) {
    return Object.keys(state.boardChips).filter(nid => {
      const rec = state.boardChips[nid];
      if (!rec) return false;
      if (color === 'any') return NODES[nid].color !== 'yellow';
      return NODES[nid].color === color;
    });
  }

  function chooseBoardChipPrompt(p, { kicker, title, lead, candidates, sideLabel }) {
    const options = candidates.map(nid => {
      const rec = state.boardChips[nid];
      const n = NODES[nid];
      if (rec.revealed) {
        const chip = getChip(rec.chipId);
        return {
          value: nid, label: `${esc(chip.name)} — ${chip.pp} PP`,
          sub: `${esc(chip.attack)} ${chip.strength} · face-up at ${esc(n.place)}`,
          side: sideLabel,
          badge: `<span class="mon-dot c-${chip.color}">${esc(monLetter(chip))}</span>`,
        };
      }
      return {
        value: nid, label: `Face-down ${COLOR_LABEL[n.color]} chip`,
        sub: `${esc(n.place)} · unknown until it is flipped`,
        side: sideLabel,
        badge: `<span class="mon-dot c-face">?</span>`,
      };
    });
    return promptChoice({ kicker, title, lead, options });
  }

  function aiChooseBoardChip(candidates) {
    if (!candidates.length) return null;
    if (aiTuning().catchMode === 'simple') return rand(candidates);
    const revealed = candidates.filter(nid => state.boardChips[nid] && state.boardChips[nid].revealed);
    if (revealed.length) {
      return revealed.slice().sort((a, b) => {
        const ca = getChip(state.boardChips[a].chipId), cb = getChip(state.boardChips[b].chipId);
        return (cb.pp * 3 + cb.strength) - (ca.pp * 3 + ca.strength);
      })[0];
    }
    return rand(candidates);
  }

  async function hexCatch(p, color, run) {
    const cands = boardChipCandidates(color);
    if (!cands.length) {
      addLog(`${actor(p)} ${agree(p, 'find', 'finds')} no ${color} chips left on the board.`, 'muted');
      return;
    }
    let nid;
    if (p.isHuman) {
      nid = await chooseBoardChipPrompt(p, {
        kicker: 'Indigo Plateau',
        title: `Catch a ${cap(color)} Pokémon`,
        lead: `Choose any <strong>${color}</strong> chip still on the board and try to catch it. Face-up chips are a sure thing; face-down chips are a gamble.`,
        candidates: cands,
        sideLabel: 'Try catch',
      });
      if (!alive(run)) return;
    } else {
      nid = aiChooseBoardChip(cands);
    }
    if (!nid) return;
    await tryCatchAtNode(p, nid, run, { context: 'indigo' });
  }

  // ------------------------------------------------------------------ catching

  function ballAdjustments(ball, roll) {
    const ranges = BALL_RANGES[ball] || [];
    const out = []; const seen = new Set();
    ranges.forEach(adj => {
      const value = roll + adj;
      if (value >= 1 && value <= 6 && !seen.has(value)) { seen.add(value); out.push({ adjust: adj, value }); }
    });
    return out;
  }

  function refillCatchNode(nodeId) {
    const color = NODES[nodeId].color;
    const pool = state.storage[color];
    const chipId = pool.length ? pool.pop() : null;
    state.boardChips[nodeId] = chipId ? { chipId, revealed: false } : null;
  }

  function simulateCatchAI(p, chip) {
    const mode = aiTuning().catchMode;
    let ball = null;
    const has = k => p.items[k] > 0;
    const topTier = chip.color === 'yellow' || chip.pp >= 6;
    if (mode === 'simple') {
      if (topTier && (has('great') || has('ultra')) && Math.random() < 0.6) ball = has('great') ? 'great' : 'ultra';
    } else if (mode === 'best') {
      if (topTier) ball = has('master') ? 'master' : has('ultra') ? 'ultra' : has('great') ? 'great' : null;
      else if (chip.pp >= 5) ball = has('ultra') ? 'ultra' : has('great') ? 'great' : null;
      else if (chip.pp >= 4) ball = has('great') ? 'great' : null;
    } else if (topTier) {
      if (has('master')) ball = 'master';
      else if (has('ultra')) ball = 'ultra';
      else if (has('great')) ball = 'great';
    } else if (chip.pp >= 5) {
      if (has('ultra')) ball = 'ultra';
      else if (has('great')) ball = 'great';
    } else if (chip.pp >= 4) {
      if (has('great') && Math.random() < 0.6) ball = 'great';
    }
    if (ball) p.items[ball]--;
    let roll = d6();
    let final = roll;
    let adjust = 0;
    if (ball) {
      const cands = ballAdjustments(ball, roll);
      if (cands.length) {
        const hit = cands.filter(c => chip.catch.includes(c.value)).sort((a, b) => Math.abs(a.adjust) - Math.abs(b.adjust))[0];
        const pick = hit || cands[0];
        final = pick.value; adjust = pick.adjust;
      }
    }
    let caught = chip.catch.includes(final);
    let usedTime = false;
    const timeThreshold = mode === 'simple' ? Infinity : (mode === 'best' ? 3 : 4);
    if (!caught && p.items.time > 0 && chip.pp >= timeThreshold) {
      p.items.time--;
      usedTime = true;
      roll = d6(); final = roll; adjust = 0;
      caught = chip.catch.includes(final);
    }
    return { caught, roll, final, adjust, ball, usedTime };
  }

  async function attemptCatch(p, chip, opts, run) {
    let res;
    if (p.isHuman) res = await humanCatchModal(p, chip, opts);
    else res = simulateCatchAI(p, chip, opts);
    if (res.ball) addLog(`${actor(p)} used a ${ballName(res.ball)}${res.adjust ? ` (${res.adjust > 0 ? '+' : '−'}${Math.abs(res.adjust)})` : ''}.`, 'muted');
    if (res.usedTime) addLog(`${actor(p)} used a Time Machine to reroll.`, 'muted');
    return res;
  }

  async function tryCatchAtNode(p, nodeId, run, opts = {}) {
    const rec = state.boardChips[nodeId];
    if (!rec) {
      addLog(`${actor(p)} ${agree(p, 'find', 'finds')} an empty space — the chip is gone.`, 'muted');
      return false;
    }
    const chip = getChip(rec.chipId);
    if (!rec.revealed) {
      rec.revealed = true;
      renderBoardChips();
      addLog(`${actor(p)} ${agree(p, 'flip', 'flips')} ${chip.name} (${chip.pp} PP · catch on ${CATCH_TEXT[chip.color]}) at ${placeName(nodeId)}.`, p.isHuman ? 'info' : 'muted');
    } else {
      addLog(`${actor(p)} ${agree(p, 'face', 'faces')} ${chip.name} again at ${placeName(nodeId)}.`, 'muted');
    }
    const res = await attemptCatch(p, chip, { context: opts.context || 'board', place: placeName(nodeId) }, run);
    if (!alive(run)) return false;
    if (res.caught) {
      addToTeam(p, chip.num);
      p.stats.caught++;
      addLog(`${actor(p)} caught ${chip.name}! +${chip.pp} PP while healthy.`, 'good');
      refillCatchNode(nodeId);
    } else {
      addLog(`${chip.name} broke free and stays face-up at ${placeName(nodeId)}.`, p.isHuman ? 'bad' : 'muted');
    }
    renderBoardChips();
    renderAll();
    return res.caught;
  }

  async function tryCatchDungeon(p, chipId, run) {
    const chip = getChip(chipId);
    addLog(`${actor(p)} found ${chip.name} in the Unknown Dungeon! It can only be caught on a 6.`, p.isHuman ? 'gold' : 'muted');
    const res = await attemptCatch(p, chip, { context: 'dungeon', place: 'Unknown Dungeon' }, run);
    if (!alive(run)) return false;
    if (res.caught) {
      addToTeam(p, chip.num);
      p.stats.caught++;
      state.dungeon = state.dungeon.filter(id => id !== chipId);
      addLog(`${actor(p)} caught ${chip.name}! +${chip.pp} PP while healthy.`, 'gold');
    } else {
      addLog(`${chip.name} slips back into the Unknown Dungeon.`, p.isHuman ? 'bad' : 'muted');
    }
    renderBoardChips();
    renderAll();
    return res.caught;
  }

  // Human catch modal: pick a ball, throw, optionally adjust, optionally reroll with Time Machine.
  function humanCatchModal(player, chip, opts = {}) {
    return new Promise(resolve => {
      let ball = 'none';
      let stage = 'choose';
      let pendingBall = null;
      let roll = null;
      let candidates = [];
      let resultRoll = null;
      let resultFinal = null;
      let resultAdjust = 0;
      let caught = false;
      let usedTime = false;
      const ctxLabel = opts.context === 'dungeon' ? 'Unknown Dungeon' : (opts.place || 'Catch ’em space');
      const catchDice = chip.catch.map(n => `<span class="die-mini">${n}</span>`).join(' ');

      function shell(inner) {
        return `<span class="modal-kicker">Catch attempt · ${esc(ctxLabel)}</span>
          <div class="catch-layout">
            <div class="catch-chip-wrap t-${chip.color}">
              <div class="catch-chip"><b>${esc(monLetter(chip))}</b><small>No. ${esc(chip.num)}</small></div>
              <div class="catch-chip-name">${esc(chip.name)}</div>
              <div class="catch-chip-stats">${chip.pp} Power Points<br>${esc(chip.attack)} · ATK ${chip.strength}</div>
            </div>
            <div class="catch-info">${inner}</div>
          </div>`;
      }
      function ballOptionsHTML() {
        const defs = [
          { key: 'none', name: 'No ball', desc: 'Just roll the die', color: '#c8d0da', count: null },
          { key: 'great', name: 'Great Ball', desc: 'Add or subtract 1 after the roll', color: '#3d7fd6', count: player.items.great },
          { key: 'ultra', name: 'Ultra Ball', desc: 'Add 1 or 2 after the roll', color: '#f0b429', count: player.items.ultra },
          { key: 'master', name: 'Master Ball', desc: 'Add 1 to 4 after the roll', color: '#7b4fd0', count: player.items.master },
        ];
        return defs.map(o => {
          const dis = o.key !== 'none' && o.count <= 0;
          const countText = o.key === 'none' ? '' : ` · ×${o.count}`;
          return `<button type="button" class="ball-option${ball === o.key ? ' is-selected' : ''}" data-ball="${o.key}" ${dis ? 'disabled' : ''} aria-pressed="${ball === o.key}" style="--ball:${o.color}">
            <span class="ball-dot" aria-hidden="true"></span>
            <span class="ball-copy"><b>${o.name}${countText}</b><small>${o.desc}</small></span>
          </button>`;
        }).join('');
      }
      function drawChoose() {
        const inner = `<p class="catch-target">Catch <strong>${esc(chip.name)}</strong> by rolling ${catchDice}.${chip.color === 'yellow' ? ' <span>Legendary!</span>' : ''}</p>
          <p class="ball-label">Choose a Poké Ball before you roll · one per throw</p>
          <div class="ball-options">${ballOptionsHTML()}</div>
          ${player.items.time > 0 ? `<p class="catch-target" style="margin:9px 0 0;font-size:11.5px;color:#6c7890;">Time Machine ready: ×${player.items.time} · rerolls a failed attempt.</p>` : ''}`;
        openModal(shell(inner) + `<div class="catch-actions"><button type="button" class="btn btn-primary btn-lilita" id="throwBall" data-autofocus>${ball === 'none' ? 'Throw without a ball' : 'Throw ' + ballName(ball)}</button></div>`, { cardClass: 'modal-catch', esc: null });
        $$('[data-ball]', els.modalLayer).forEach(b => b.addEventListener('click', () => {
          if (b.disabled || stage !== 'choose') return;
          ball = b.dataset.ball;
          $$('[data-ball]', els.modalLayer).forEach(x => {
            const on = x.dataset.ball === ball;
            x.classList.toggle('is-selected', on);
            x.setAttribute('aria-pressed', String(on));
          });
          const t = $('#throwBall');
          if (t) t.textContent = ball === 'none' ? 'Throw without a ball' : 'Throw ' + ballName(ball);
        }));
        const throwBtn = $('#throwBall');
        if (throwBtn) throwBtn.addEventListener('click', startThrow);
      }
      async function startThrow() {
        if (stage !== 'choose') return;
        stage = 'rolling';
        pendingBall = ball === 'none' ? null : ball;
        if (pendingBall) player.items[pendingBall]--;
        const target = d6();
        openModal(shell(`<p class="catch-target">Catch <strong>${esc(chip.name)}</strong> on ${chip.catch.join(', ')}.</p>
          <div class="catch-roll-row"><div class="roll-box"><span>Your roll</span><div class="big-die" id="catchDie"></div></div><div class="catch-readout">${pendingBall ? esc(ballName(pendingBall)) + ' is in the air…' : 'The die is rolling…'}</div></div>`), { cardClass: 'modal-catch', esc: null, animate: false });
        const dieEl = $('#catchDie');
        setDieEl(dieEl, visualDie());
        dieEl.classList.add('is-rolling');
        await animateDieEl(dieEl, target, 640);
        roll = target; resultRoll = target; resultFinal = target; resultAdjust = 0;
        if (pendingBall) {
          candidates = ballAdjustments(pendingBall, target);
          if (candidates.length) {
            stage = 'adjust';
            drawAdjust();
            return;
          }
        }
        caught = chip.catch.includes(target);
        stage = 'result';
        drawResult();
      }
      function drawAdjust() {
        const inner = `<p class="catch-target">Catch <strong>${esc(chip.name)}</strong> on ${chip.catch.join(', ')}.</p>
          <div class="catch-roll-row"><div class="roll-box"><span>Your roll</span><div class="big-die">${pipHTML(roll)}</div></div><div class="catch-readout"><strong>${ballName(pendingBall)}</strong> lets you adjust the roll. Pick the final number you want.</div></div>
          <div class="adjust-row">${candidates.map(c => {
            const good = chip.catch.includes(c.value);
            const label = `${c.adjust > 0 ? '+' : '−'}${Math.abs(c.adjust)} → ${c.value}`;
            return `<button type="button" class="adjust-button ${good ? 'is-good' : 'is-bad'}" data-adjust="${c.adjust}" data-value="${c.value}">${label} ${good ? '✓ catch' : '✗ miss'}</button>`;
          }).join('')}</div>`;
        openModal(shell(inner), { cardClass: 'modal-catch', esc: null, animate: false });
        const firstGood = els.modalLayer.querySelector('.adjust-button.is-good');
        if (firstGood) requestAnimationFrame(() => firstGood.focus({ preventScroll: true }));
        $$('[data-adjust]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
          if (stage !== 'adjust') return;
          resultAdjust = Number(btn.dataset.adjust);
          resultFinal = Number(btn.dataset.value);
          caught = chip.catch.includes(resultFinal);
          stage = 'result';
          drawResult();
        }));
      }
      function drawResult() {
        const canTime = !caught && !usedTime && player.items.time > 0;
        const banner = caught
          ? `<div class="catch-banner is-win">✓ Gotcha! ${esc(chip.name)} was caught${resultAdjust !== 0 ? ` with a ${resultAdjust > 0 ? '+' : '−'}${Math.abs(resultAdjust)} adjustment` : ''}.</div>`
          : `<div class="catch-banner is-fail">✕ ${esc(chip.name)} broke free${resultAdjust !== 0 ? ` (final ${resultFinal})` : ''}.</div>`;
        const inner = `<p class="catch-target">Catch <strong>${esc(chip.name)}</strong> on ${chip.catch.join(', ')}.</p>
          <div class="catch-roll-row"><div class="roll-box"><span>${usedTime ? 'Reroll' : 'Your roll'}</span><div class="big-die">${pipHTML(resultRoll)}</div></div><div class="catch-readout">${resultAdjust !== 0 ? `<strong>${resultRoll} ${resultAdjust > 0 ? '+' : '−'} ${Math.abs(resultAdjust)} = ${resultFinal}</strong>` : `<strong>Rolled ${resultRoll}.</strong>`} ${caught ? 'That matches a catch number.' : (canTime ? 'Not a catch number this time.' : 'No match.')}</div></div>
          ${banner}${usedTime ? `<p class="catch-target" style="margin:8px 0 0;font-size:11.5px;">Time Machine used. One reroll only.</p>` : ''}`;
        const actions = canTime
          ? `<button type="button" class="btn btn-secondary" id="timeBtn">Use Time Machine <span aria-hidden="true">×${player.items.time}</span></button><button type="button" class="btn btn-quiet" id="catchDone">Let it go</button>`
          : `<button type="button" class="btn btn-primary btn-lilita" id="catchDone">Continue</button>`;
        openModal(shell(inner) + `<div class="catch-actions">${actions}</div>`, { cardClass: 'modal-catch', esc: null, animate: false });
        const done = $('#catchDone');
        if (done) done.addEventListener('click', finish);
        if (!canTime && done) done.focus({ preventScroll: true });
        const timeBtn = $('#timeBtn');
        if (timeBtn) timeBtn.addEventListener('click', useTimeMachine);
      }
      async function useTimeMachine() {
        if (usedTime || caught || player.items.time <= 0) return;
        usedTime = true;
        player.items.time--;
        stage = 'rolling';
        const target = d6();
        openModal(shell(`<p class="catch-target">Time Machine — rerolling for <strong>${esc(chip.name)}</strong> on ${chip.catch.join(', ')}.</p>
          <div class="catch-roll-row"><div class="roll-box"><span>Reroll</span><div class="big-die" id="catchDie"></div></div><div class="catch-readout">Time rewinds for one more throw…</div></div>`), { cardClass: 'modal-catch', esc: null, animate: false });
        const dieEl = $('#catchDie');
        setDieEl(dieEl, visualDie());
        dieEl.classList.add('is-rolling');
        await animateDieEl(dieEl, target, 600);
        resultRoll = target; resultFinal = target; resultAdjust = 0;
        caught = chip.catch.includes(target);
        stage = 'result';
        drawResult();
      }
      function finish() {
        if (stage !== 'result') return;
        const result = { caught, roll: resultRoll, final: resultFinal, adjust: resultAdjust, ball: pendingBall, usedTime };
        closeModal();
        resolve(result);
      }
      drawChoose();
    });
  }

  // ------------------------------------------------------------------ events

  function eventRevealModal(key) {
    const def = EVENT_DEFS[key];
    return new Promise(resolve => {
      openModal(`<span class="modal-kicker">Event card</span>
        <div class="event-card-visual">
          <div class="event-card-kicker">${esc(def.tag)}</div>
          <h2 class="event-card-name">${esc(def.name)}</h2>
          <p class="event-card-text">${esc(def.desc)}</p>
        </div>
        <p class="event-card-foot">${esc(DUNGEON_FOOTNOTE[key] || '')}</p>
        <div class="modal-actions"><button type="button" class="btn btn-primary btn-lilita" id="eventContinue" data-autofocus>Continue</button></div>`, { cardClass: 'modal-event' });
      $('#eventContinue').addEventListener('click', () => { closeModal(); resolve(true); });
    });
  }

  function dungeonPickPrompt(run) {
    return new Promise(resolve => {
      if (!state.dungeon.length) { resolve(null); return; }
      const html = `<span class="modal-kicker">Unknown Dungeon · Four sealed chambers</span>
        <h2 class="modal-title">Who is hiding inside?</h2>
        <p class="modal-lead">Behind each seal waits one of Kanto's Legendary Pokémon: <strong>Articuno</strong>, <strong>Zapdos</strong>, <strong>Moltres</strong> or <strong>Mewtwo</strong>. You need a <strong>6</strong> to catch it; Poké Balls and a Time Machine can help. Pick one chamber.</p>
        <div class="dungeon-grid">${state.dungeon.map((id, i) => `<button type="button" class="dungeon-pick" data-dungeon="${i}" ${i === 0 ? 'data-autofocus' : ''} aria-label="Sealed chamber ${i + 1}">?</button>`).join('')}</div>
        <p class="event-card-foot">All four chambers look the same from the outside.</p>`;
      openModal(html, { esc: null });
      $$('[data-dungeon]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.dungeon);
        const chipId = state.dungeon[idx];
        closeModal();
        resolve(chipId);
      }));
    });
  }

  function reviveAtEvent(p, run) {
    return (async () => {
      if (!hasKO(p)) {
        addLog(`${actor(p)} ${agree(p, 'have', 'has')} no knocked-out Pokémon to revive.`, 'muted');
        return;
      }
      let target;
      if (p.isHuman) {
        target = await pickKoMonPrompt(p, 'Event card · Pokémon Center', 'Who should be revived?', 'Revive');
        if (!alive(run)) return;
      } else {
        target = aiPickRevive(p);
      }
      if (target) {
        target.ko = false;
        addLog(`${actor(p)} revived ${getChip(target.chipId).name} with a Pokémon Center card.`, p.isHuman ? 'good' : 'muted');
      }
      renderAll();
    })();
  }

  async function resolveEvent(p, color, run) {
    const key = drawEventKey();
    addLog(`${actor(p)} ${agree(p, 'draw', 'draws')} an Event Card: ${EVENT_DEFS[key].name}.`, p.isHuman ? 'gold' : 'muted');
    if (p.isHuman) {
      await eventRevealModal(key);
      if (!alive(run)) return;
    }
    if (key === 'take1' || key === 'take2' || key === 'take3') {
      drawItems(p, Number(key.slice(4)), 'Event Card');
      renderAll();
      return;
    }
    if (key === 'center') {
      await reviveAtEvent(p, run);
      return;
    }
    if (key === 'letsFight') {
      await resolveLetsFight(p, run);
      return;
    }
    if (key === 'dungeon') {
      let chipId;
      if (!state.dungeon.length) {
        addLog('The Unknown Dungeon is empty.', 'muted');
        return;
      }
      if (p.isHuman) {
        chipId = await dungeonPickPrompt(run);
        if (!alive(run)) return;
      } else {
        chipId = rand(state.dungeon);
      }
      if (!chipId) return;
      await tryCatchDungeon(p, chipId, run);
      return;
    }
    if (key === 'chance') {
      let candidates = color ? boardChipCandidates(color) : [];
      let fallback = false;
      if (!candidates.length) {
        candidates = boardChipCandidates('any');
        fallback = !!(color && candidates.length);
      }
      if (!candidates.length) {
        addLog('Chance Card: no non-yellow chips are left on the board.', 'muted');
        return;
      }
      let nodeId;
      if (p.isHuman) {
        const colorText = color ? COLOR_LABEL[color].toLowerCase() : 'any';
        nodeId = await chooseBoardChipPrompt(p, {
          kicker: 'Chance Card',
          title: 'Take a chip from the board',
          lead: fallback
            ? `No ${esc(colorText)} chips were left, so you may take any <strong>non-yellow</strong> chip instead. It joins your team without a catch roll.`
            : (!color
              ? 'Take any <strong>non-yellow</strong> chip from the board. It joins your team without a catch roll.'
              : `Take any <strong>${esc(colorText)}</strong> chip from the board. It joins your team without a catch roll.`),
          candidates,
          sideLabel: 'Take',
        });
        if (!alive(run)) return;
      } else {
        nodeId = aiChooseBoardChip(candidates);
      }
      if (!nodeId) return;
      const rec = state.boardChips[nodeId];
      if (!rec) return;
      const chip = getChip(rec.chipId);
      addToTeam(p, chip.num);
      p.stats.caught++;
      addLog(`${actor(p)} took ${chip.name} (${chip.pp} PP) with a Chance Card!`, p.isHuman ? 'good' : 'muted');
      refillCatchNode(nodeId);
      renderBoardChips();
      if (p.isHuman) {
        await infoModal({
          kicker: 'Chance Card',
          title: `${esc(chip.name)} joined your team!`,
          html: `<p class="modal-lead">You took <strong>${esc(chip.name)}</strong> from ${esc(placeName(nodeId))}. It adds <strong>${chip.pp} Power Points</strong> while it is healthy.</p>`,
          button: 'Nice!',
        });
        if (!alive(run)) return;
      }
      renderAll();
    }
  }

  async function resolveLetsFight(p, run) {
    const foes = state.players.filter(q => q.id !== p.id && hasHealthy(q));
    if (!foes.length) {
      addLog(`${actor(p)} ${agree(p, 'have', 'has')} no one to fight.`, 'muted');
      return;
    }
    let target;
    if (p.isHuman) {
      const options = foes.map(q => ({
        value: q.id,
        label: `${esc(q.name)} — ${healthyPP(q)} PP`,
        sub: `${esc(aiBestHealthyName(q))} leads their team · ${itemTotal(q)} item${itemTotal(q) === 1 ? '' : 's'} in satchel`,
        side: 'Challenge',
        badge: `<span class="mon-dot" style="background:${q.color}">${esc(q.letter)}</span>`,
      }));
      const id = await promptChoice({
        kicker: "Let's Fight! · Event card",
        title: 'Choose your opponent',
        lead: 'Pick a trainer to battle. They can still stop the fight with a Poké Doll.',
        options,
      });
      if (!alive(run)) return;
      target = state.players.find(q => q.id === id);
    } else {
      target = foes.slice().sort((a, b) => itemTotal(b) - itemTotal(a) || healthyPP(a) - healthyPP(b))[0];
    }
    if (!target) return;
    addLog(`${actor(p)} ${agree(p, 'challenge', 'challenges')} ${actorObj(target)} to a battle!`, p.isHuman ? 'info' : (target.isHuman ? 'bad' : 'muted'));
    renderAll();
    await runTrainerBattle(p, target, { context: 'event' }, run);
  }

  // ------------------------------------------------------------------ battles

  function fighterMonHTML(p, entry) {
    const chip = getChip(entry.chipId);
    const evo = evoBonus(p, entry.chipId);
    return `<span class="mon-dot c-${chip.color}">${esc(monLetter(chip))}</span>
      <span class="fighter-mon-copy"><b>${esc(chip.name)}</b><small>${esc(chip.attack)} · ATK ${chip.strength}${evo ? ` +${evo} evolution` : ''} = ${chip.strength + evo}</small></span>`;
  }

  function humanBattleModal({ h, foe = null, kind = 'trainer', rival = null, attacker = null, defender = null, opts = {} }) {
    return new Promise(resolve => {
      const isFinal = kind === 'final';
      const humanIsAttacker = isFinal ? true : attacker.id === h.id;
      const healthy = h.team.filter(e => !e.ko);
      const foeLoadout = isFinal ? null : aiChooseLoadout(foe, h);
      if (!healthy.length || (!isFinal && !foeLoadout)) { resolve({ cancelled: true }); return; }

      const kicker = isFinal ? 'Indigo Plateau · Final Battle' : (opts.context === 'event' ? "Let's Fight! · Trainer battle" : (humanIsAttacker ? 'Passing battle' : 'Trainer battle'));
      const title = isFinal ? `Face ${esc(rival.name)}!` : (humanIsAttacker ? `Challenge ${esc(foe.name)}` : `${esc(foe.name)} challenges you!`);
      const lead = isFinal
        ? `${esc(rival.name)} sends out <strong>${esc(rival.mon)}</strong> (Attack Strength ${rival.attackStrength}). Choose a healthy Pokémon and up to two Attack Bonus cards. Ties are rerolled; win this battle and you become the Pokémon Master.`
        : (humanIsAttacker
          ? `Pick a healthy Pokémon and up to two Attack Bonus cards. <strong>${esc(foe.name)}</strong> chooses in secret. Higher total wins; ties reroll.`
          : `Pick a healthy Pokémon and up to two Attack Bonus cards. Your opponent has already chosen in secret. Higher total wins; ties reroll.`);

      let humanEntry = healthy.length === 1 ? healthy[0] : null;
      let selectedBonuses = [];
      let stage = 'choose';
      let tieCount = 0;

      const foeSideHTML = isFinal
        ? `<div class="fighter-head"><span class="fighter-dot" style="--player:#8a5bd6">★</span><div><b>${esc(rival.name)}</b><small>Pokémon Master</small></div></div>
           <div class="fighter-mon" style="background:#1b3358;border-color:#1b3358;"><span class="mon-dot" style="background:radial-gradient(circle at 32% 28%,#e0d0ff,#7b55c9 65%,#4a2c92)">${esc(rival.mon[0])}</span><span class="fighter-mon-copy"><b style="color:#fff4da">${esc(rival.mon)}</b><small style="color:#c6d5e8">Attack Strength ${rival.attackStrength}</small></span></div>
           <span class="rival-tag">Rival card</span>
           <div class="rival-chart">${rival.bonus.map((b, i) => `<span class="chart-cell"><i>${i + 1}</i>+${b}</span>`).join('')}</div>
           <p class="rival-hint">The Master's Attack Bonus comes from their own die roll: ${rival.bonus.map((b, i) => `${i + 1}→+${b}`).join(', ')}. Masters cannot use Item Cards.</p>`
        : `<div class="fighter-head"><span class="fighter-dot" style="--player:${foe.color}">${esc(foe.letter)}</span><div><b>${esc(foe.name)}</b><small>Opponent</small></div></div>
           <div class="fighter-mon" id="battleFoeMon"><span class="mon-back">?</span><span class="fighter-mon-copy"><b>Hidden until the roll</b><small>Your opponent has picked a healthy Pokémon and up to two Attack Bonus cards.</small></span></div>
           <p class="foe-note" id="battleFoeNote">${esc(foe.name)} has ${healthyPP(foe)} PP and ${itemTotal(foe)} item${itemTotal(foe) === 1 ? '' : 's'} in the satchel.</p>`;

      const baseHTML = () => `<span class="modal-kicker">${kicker}</span>
        <h2 class="modal-title">${title}</h2>
        <p class="modal-lead">${lead}</p>
        <div class="battle-board">
          <section class="fighter fighter--you">
            <div class="fighter-head"><span class="fighter-dot" style="--player:${h.color}">${esc(h.letter)}</span><div><b>${esc(h.name)} · You</b><small>Your fighter</small></div></div>
            <div class="fighter-mon" id="battleYourMon"></div>
            <ul class="fighter-team" id="battleYourTeam" aria-label="Healthy Pokémon">
              ${healthy.map(e => {
                const s = getChip(e.chipId);
                const evo = evoBonus(h, e.chipId);
                return `<li><button type="button" data-uid="${e.uid}"><span class="mon-dot c-${s.color}">${esc(monLetter(s))}</span><span class="ft-name">${esc(s.name)}</span><span class="ft-stat">ATK ${s.strength + evo}${evo ? ` (+${evo})` : ''}</span></button></li>`;
              }).join('')}
            </ul>
            <div class="bonus-box">
              <div class="bonus-head"><span>Attack Bonus cards</span><small>Up to 2</small></div>
              <div class="bonus-chips" id="battleBonusChips"></div>
              <div class="bonus-selected" id="battleBonusSelected"></div>
            </div>
          </section>
          <div class="battle-vs" aria-hidden="true"><span>VS</span></div>
          <section class="fighter fighter--foe">${foeSideHTML}</section>
        </div>
        <div class="battle-roll-panel">
          <div class="battle-dice-pair">
            <div class="roll-box"><span>Your roll</span><div class="big-die is-waiting" id="battleYouDie">${pipHTML(1)}</div></div>
            <div class="roll-box"><span>${isFinal ? 'Master roll' : 'Opponent roll'}</span><div class="big-die is-waiting" id="battleFoeDie">${pipHTML(1)}</div></div>
          </div>
          <div class="battle-readout" id="battleReadout"></div>
        </div>
        <div class="battle-result" id="battleResult" hidden></div>
        <div class="modal-actions" id="battleActions"><button type="button" class="btn btn-primary btn-lilita" id="battleRollBtn" disabled>Roll dice</button></div>`;

      function refreshBonusArea() {
        const chipsEl = $('#battleBonusChips');
        const selEl = $('#battleBonusSelected');
        if (!chipsEl || !selEl) return;
        if (stage !== 'choose') {
          chipsEl.innerHTML = '';
          selEl.innerHTML = selectedBonuses.length ? `Used: <strong>${selectedBonuses.map(k => ITEM_DEFS[k].short).join(' + ')}</strong> (+${bonusSum(selectedBonuses)})` : 'No Attack Bonus cards used.';
          return;
        }
        const avail = ['atk5', 'atk4', 'atk3', 'atk2', 'atk1'].filter(k => h.items[k] > 0);
        if (!avail.length) {
          chipsEl.innerHTML = '<span class="bonus-empty">No Attack Bonus cards in your satchel. You can still battle without them.</span>';
          selEl.innerHTML = 'None selected.';
          return;
        }
        chipsEl.innerHTML = ['atk5', 'atk4', 'atk3', 'atk2', 'atk1'].filter(k => h.items[k] > 0).map(k => {
          const owned = h.items[k];
          const picked = selectedBonuses.filter(x => x === k).length;
          const disabled = picked >= owned || selectedBonuses.length >= 2;
          return `<button type="button" class="bonus-chip${picked > 0 ? ' is-picked' : ''}" data-bonus="${k}" ${disabled ? 'disabled' : ''}>${ITEM_DEFS[k].short}${owned > 1 ? ` ×${owned}` : ''}</button>`;
        }).join('');
        $$('[data-bonus]', chipsEl).forEach(btn => btn.addEventListener('click', () => {
          if (stage !== 'choose' || selectedBonuses.length >= 2) return;
          const k = btn.dataset.bonus;
          if (selectedBonuses.filter(x => x === k).length >= h.items[k]) return;
          selectedBonuses.push(k);
          refreshBonusArea();
          updateRollButton();
          updateReadoutPreview();
        }));
        selEl.innerHTML = selectedBonuses.length
          ? `Selected: ${selectedBonuses.map((k, i) => `<strong>${ITEM_DEFS[k].short}</strong><button type="button" class="bonus-remove" data-remove="${i}" aria-label="Remove ${ITEM_DEFS[k].short}">×</button>`).join(' ')} <span>· +${bonusSum(selectedBonuses)} total</span>`
          : 'No bonus cards selected.';
        $$('[data-remove]', selEl).forEach(btn => btn.addEventListener('click', () => {
          selectedBonuses.splice(Number(btn.dataset.remove), 1);
          refreshBonusArea();
          updateRollButton();
          updateReadoutPreview();
        }));
      }

      function updateRollButton() {
        const btn = $('#battleRollBtn');
        if (!btn) return;
        btn.disabled = !(stage === 'choose' && humanEntry);
      }

      function updateReadoutPreview() {
        if (stage !== 'choose') return;
        const el = $('#battleReadout');
        if (!el) return;
        if (!humanEntry) { el.innerHTML = 'Choose a healthy Pokémon to begin.'; return; }
        const chip = getChip(humanEntry.chipId);
        const evo = evoBonus(h, humanEntry.chipId);
        const b = bonusSum(selectedBonuses);
        el.innerHTML = `<span class="tag tag-you">You</span><strong>${esc(chip.name)}</strong> · Attack ${chip.strength + evo}${evo ? ` (${chip.strength} + ${evo} evolution)` : ''} + die${b ? ` + bonus ${b}` : ''}. ${isFinal ? 'Beat the Master’s total to win the game.' : 'Higher total wins; ties reroll.'}`;
      }

      function refreshHumanSide() {
        const monEl = $('#battleYourMon');
        if (!monEl) return;
        if (humanEntry) {
          monEl.className = 'fighter-mon';
          monEl.innerHTML = fighterMonHTML(h, humanEntry);
        } else {
          monEl.className = 'fighter-mon is-empty';
          monEl.textContent = 'Choose a healthy Pokémon below.';
        }
        $$('#battleYourTeam button').forEach(b => {
          const on = !!humanEntry && Number(b.dataset.uid) === humanEntry.uid;
          b.classList.toggle('is-selected', on);
          b.disabled = stage !== 'choose';
        });
        refreshBonusArea();
        updateRollButton();
        updateReadoutPreview();
      }

      function totalsHTML(hRoll, hTotal, fRoll, fTotal) {
        if (isFinal) {
          return `<span class="tag tag-you">You</span><strong>${esc(getChip(humanEntry.chipId).name)}: ${hTotal}</strong> <span style="color:#7b8799">(base ${battleBase(h, humanEntry)} + die ${hRoll})</span><br><span class="tag tag-foe">${esc(rival.name)}</span><strong>${esc(rival.mon)}: ${fTotal}</strong> <span style="color:#7b8799">(ATK ${rival.attackStrength} + die ${fRoll} + bonus ${rival.bonus[fRoll - 1]})</span>`;
        }
        return `<span class="tag tag-you">You</span><strong>${esc(getChip(humanEntry.chipId).name)}: ${hTotal}</strong> <span style="color:#7b8799">(base ${battleBase(h, humanEntry)} + bonus ${bonusSum(selectedBonuses)} + die ${hRoll})</span><br><span class="tag tag-foe">${esc(foe.name)}</span><strong>${esc(getChip(foeLoadout.entry.chipId).name)}: ${fTotal}</strong> <span style="color:#7b8799">(base ${battleBase(foe, foeLoadout.entry)} + bonus ${bonusSum(foeLoadout.bonuses)} + die ${fRoll})</span>`;
      }

      async function startBattleRoll() {
        if (stage !== 'choose' || !humanEntry) return;
        stage = 'rolling';
        refreshHumanSide();
        const rollBtn = $('#battleRollBtn');
        if (rollBtn) rollBtn.disabled = true;
        if (!isFinal) {
          consumeBonuses(foe, foeLoadout.bonuses);
          const fm = $('#battleFoeMon');
          const fn = $('#battleFoeNote');
          if (fm) { fm.className = 'fighter-mon'; fm.innerHTML = fighterMonHTML(foe, foeLoadout.entry); }
          if (fn) fn.textContent = foeLoadout.bonuses.length ? `Attack Bonus used: ${foeLoadout.bonuses.map(k => ITEM_DEFS[k].short).join(', ')}.` : 'No Attack Bonus cards used.';
        }
        consumeBonuses(h, selectedBonuses);
        const youEl = $('#battleYouDie');
        const foeEl = $('#battleFoeDie');
        if (youEl) youEl.classList.remove('is-waiting');
        if (foeEl) foeEl.classList.remove('is-waiting');
        const rd = $('#battleReadout');
        let hRoll, fRoll, hTotal, fTotal;
        while (true) {
          hRoll = d6(); fRoll = d6();
          hTotal = battleBase(h, humanEntry) + bonusSum(selectedBonuses) + hRoll;
          if (isFinal) fTotal = rival.attackStrength + fRoll + rival.bonus[fRoll - 1];
          else fTotal = battleBase(foe, foeLoadout.entry) + bonusSum(foeLoadout.bonuses) + fRoll;
          await Promise.all([animateDieEl(youEl, hRoll, 560), animateDieEl(foeEl, fRoll, 520)]);
          if (rd) rd.innerHTML = totalsHTML(hRoll, hTotal, fRoll, fTotal);
          if (hTotal !== fTotal) break;
          tieCount++;
          if (rd) rd.innerHTML += `<br><strong>Tie at ${hTotal}!</strong> Rerolling both dice…`;
          await sleep(820);
        }
        stage = 'result';
        const humanWon = hTotal > fTotal;
        const resEl = $('#battleResult');
        if (resEl) {
          resEl.hidden = false;
          resEl.className = `battle-result${humanWon ? '' : ' is-loss'}${isFinal && humanWon ? ' is-champion' : ''}`;
          if (isFinal) {
            resEl.innerHTML = humanWon
              ? `<b>You defeated ${esc(rival.name)}'s ${esc(rival.mon)}!</b><small>You rolled ${hRoll} (total ${hTotal}); ${esc(rival.name)} rolled ${fRoll} (total ${fTotal}). You are the Pokémon Master!</small>`
              : `<b>${esc(rival.name)} and ${esc(rival.mon)} win this round.</b><small>You rolled ${hRoll} (total ${hTotal}); ${esc(rival.name)} rolled ${fRoll} (total ${fTotal}). Your ${esc(getChip(humanEntry.chipId).name)} is knocked out and you return to Cinnabar Island.</small>`;
          } else {
            const hName = esc(getChip(humanEntry.chipId).name);
            const fName = esc(getChip(foeLoadout.entry.chipId).name);
            resEl.innerHTML = humanWon
              ? `<b>You win the battle!</b><small>${hName} ${hTotal} vs ${fName} ${fTotal}. ${fName} is knocked out, and you take up to 2 random Item Cards.</small>`
              : `<b>${esc(foe.name)} wins the battle.</b><small>${fName} ${fTotal} vs ${hName} ${hTotal}. Your ${hName} is knocked out, and ${esc(foe.name)} takes up to 2 random Item Cards.</small>`;
          }
        }
        const actions = $('#battleActions');
        if (actions) {
          actions.innerHTML = `<button type="button" class="btn btn-primary btn-lilita" id="battleDone">Continue</button>`;
          const done = $('#battleDone');
          if (done) {
            done.focus({ preventScroll: true });
            done.addEventListener('click', () => {
              if (stage !== 'result') return;
              closeModal();
              if (isFinal) {
                resolve({ win: humanWon, entry: humanEntry, humanRoll: hRoll, rivalRoll: fRoll, humanTotal: hTotal, rivalTotal: fTotal, tieCount });
              } else {
                resolve({
                  winnerId: humanWon ? h.id : foe.id,
                  attackerEntry: humanIsAttacker ? humanEntry : foeLoadout.entry,
                  defenderEntry: humanIsAttacker ? foeLoadout.entry : humanEntry,
                  humanRoll: hRoll, foeRoll: fRoll, humanTotal: hTotal, foeTotal: fTotal,
                });
              }
            });
          }
        }
      }

      openModal(baseHTML(), { cardClass: 'modal-battle', esc: null, animate: true });
      $$('#battleYourTeam button').forEach(btn => btn.addEventListener('click', () => {
        if (stage !== 'choose') return;
        const entry = h.team.find(e => e.uid === Number(btn.dataset.uid));
        if (!entry || entry.ko) return;
        humanEntry = entry;
        refreshHumanSide();
      }));
      const rollBtn = $('#battleRollBtn');
      if (rollBtn) rollBtn.addEventListener('click', startBattleRoll);
      refreshHumanSide();
    });
  }

  function applyTrainerBattle(result, attacker, defender) {
    const winner = state.players.find(p => p.id === result.winnerId);
    if (!winner) return;
    const loser = winner.id === attacker.id ? defender : attacker;
    const winEntry = winner.id === attacker.id ? result.attackerEntry : result.defenderEntry;
    const loseEntry = winner.id === attacker.id ? result.defenderEntry : result.attackerEntry;
    if (!winEntry || !loseEntry) return;
    loseEntry.ko = true;
    winner.stats.battlesWon++;
    const wc = getChip(winEntry.chipId);
    const lc = getChip(loseEntry.chipId);
    if (winner.isHuman && isSolo()) addLog(`Your ${wc.name} won the battle! ${loser.name}'s ${lc.name} is knocked out.`, 'good');
    else if (loser.isHuman && isSolo()) addLog(`${winner.name}'s ${wc.name} beat your ${lc.name}. Your ${lc.name} is knocked out.`, 'bad');
    else addLog(`${winner.name}'s ${wc.name} beat ${loser.name}'s ${lc.name}. ${lc.name} is knocked out.`, winner.isHuman ? 'good' : 'muted');
    stealItems(winner, loser, 2);
  }

  function simulateTrainerBattle(attacker, defender) {
    const aLoad = aiChooseLoadout(attacker, defender);
    const dLoad = aiChooseLoadout(defender, attacker);
    if (!aLoad || !dLoad) return { cancelled: true };
    consumeBonuses(attacker, aLoad.bonuses);
    consumeBonuses(defender, dLoad.bonuses);
    const aBase = battleBase(attacker, aLoad.entry) + bonusSum(aLoad.bonuses);
    const dBase = battleBase(defender, dLoad.entry) + bonusSum(dLoad.bonuses);
    let aRoll, dRoll, aTotal, dTotal;
    do {
      aRoll = d6(); dRoll = d6();
      aTotal = aBase + aRoll; dTotal = dBase + dRoll;
    } while (aTotal === dTotal);
    const aWins = aTotal > dTotal;
    addLog(`${attacker.name} rolled ${aRoll} (total ${aTotal}); ${defender.name} rolled ${dRoll} (total ${dTotal}).`, 'muted');
    return {
      winnerId: aWins ? attacker.id : defender.id,
      attackerEntry: aLoad.entry, defenderEntry: dLoad.entry,
      attackerBonus: aLoad.bonuses, defenderBonus: dLoad.bonuses,
      attackerRoll: aRoll, defenderRoll: dRoll, attackerTotal: aTotal, defenderTotal: dTotal,
    };
  }

  async function runTrainerBattle(attacker, defender, opts, run) {
    if (!hasHealthy(attacker) || !hasHealthy(defender)) return { cancelled: true };
    const shared = humanCount() > 1;
    const c = cur();
    let deviceId = c ? c.id : null;
    const passTo = async (target, html) => {
      if (!shared || deviceId === target.id) return true;
      await infoModal({
        kicker: 'Pass the device',
        title: `Give the device to ${esc(target.name)}`,
        html,
        button: `I'm ${esc(target.name)} — ready`,
      });
      deviceId = target.id;
      return alive(run);
    };
    if (shared && defender.isHuman && !attacker.isHuman) {
      const ok = await passTo(defender, `<p class="modal-lead"><strong>${esc(attacker.name)}</strong> challenges <strong>${esc(defender.name)}</strong> to a battle. Hand the device to <strong>${esc(defender.name)}</strong>.</p>`);
      if (!ok) return { cancelled: true };
    }
    // AI defender may stop the battle with a Poké Doll before any dice are rolled.
    if (!defender.isHuman && defender.items.doll > 0 && aiUsesDoll(defender, attacker)) {
      defender.items.doll--;
      addLog(`${defender.name} used a Poké Doll and stopped the battle.`, 'muted');
      renderAll();
      if (attacker.isHuman) {
        await infoModal({
          kicker: 'Poké Doll',
          title: 'The battle is called off!',
          html: `<p class="modal-lead"><strong>${esc(defender.name)}</strong> used a Poké Doll. ${shared ? `${esc(attacker.name)}'s` : 'Your'} challenge ends before any dice are rolled.</p>`,
          button: 'Continue',
        });
        if (!alive(run)) return { cancelled: true };
      }
      return { cancelled: true };
    }
    // Human defender with a Poké Doll may choose to stop the fight.
    if (defender.isHuman && defender.items.doll > 0) {
      const ok = await passTo(defender, `<p class="modal-lead"><strong>${esc(attacker.name)}</strong> challenges <strong>${esc(defender.name)}</strong> to a battle. Hand the device to <strong>${esc(defender.name)}</strong>.</p>`);
      if (!ok) return { cancelled: true };
      const choice = await promptChoice({
        kicker: 'Trainer battle',
        title: `${esc(attacker.name)} challenges you!`,
        lead: `<strong>${esc(attacker.name)}</strong> wants to battle. You can fight back, or stop the fight with a Poké Doll before any dice are rolled.`,
        options: [
          { value: 'fight', label: 'Battle', sub: 'Choose a healthy Pokémon and up to two Attack Bonus cards.', side: 'Accept' },
          { value: 'doll', label: 'Use a Poké Doll', sub: 'Stop the battle before it starts. One Poké Doll is used up.', side: `×${defender.items.doll} left`, quiet: true },
        ],
      });
      if (!alive(run)) return { cancelled: true };
      if (choice === 'doll') {
        defender.items.doll--;
        addLog(`${actor(defender)} used a Poké Doll to stop ${actorPoss(attacker)} challenge.`, 'muted');
        renderAll();
        return { cancelled: true };
      }
    }
    let result;
    if (attacker.isHuman && defender.isHuman) {
      const ok = await passTo(attacker, `<p class="modal-lead"><strong>${esc(defender.name)}</strong> wants to battle. Hand the device to <strong>${esc(attacker.name)}</strong> to pick a fighter in secret.</p>`);
      if (!ok) return { cancelled: true };
      result = await localBattleModal(attacker, defender, opts);
      if (!alive(run)) return { cancelled: true };
    } else if (attacker.isHuman || defender.isHuman) {
      const h = attacker.isHuman ? attacker : defender;
      const foe = attacker.isHuman ? defender : attacker;
      result = await humanBattleModal({ h, foe, kind: 'trainer', attacker, defender, opts });
      if (!alive(run)) return { cancelled: true };
    } else {
      result = simulateTrainerBattle(attacker, defender);
    }
    if (!result || result.cancelled) { renderAll(); return result || { cancelled: true }; }
    applyTrainerBattle(result, attacker, defender);
    renderAll();
    return result;
  }

  // Human vs human battle on one device: both trainers pick in secret, then the dice are rolled in the open.
  function pickFighterModal(player, { kicker, title, lead, confirm = 'Lock in fighter' }) {
    return new Promise(resolve => {
      const healthy = player.team.filter(e => !e.ko);
      if (!healthy.length) { resolve(null); return; }
      let entry = healthy.length === 1 ? healthy[0] : null;
      const selected = [];
      const html = `<span class="modal-kicker">${kicker}</span>
        <h2 class="modal-title">${title}</h2>
        <p class="modal-lead">${lead}</p>
        <div class="battle-board battle-board--single">
          <section class="fighter fighter--you">
            <div class="fighter-head"><span class="fighter-dot" style="--player:${player.color}">${esc(player.letter)}</span><div><b>${esc(player.name)}</b><small>Choose in secret</small></div></div>
            <div class="fighter-mon" id="pickMon"></div>
            <ul class="fighter-team" id="pickTeam" aria-label="Healthy Pokémon">
              ${healthy.map(e => {
                const s = getChip(e.chipId);
                const evo = evoBonus(player, e.chipId);
                return `<li><button type="button" data-uid="${e.uid}"><span class="mon-dot c-${s.color}">${esc(monLetter(s))}</span><span class="ft-name">${esc(s.name)}</span><span class="ft-stat">ATK ${s.strength + evo}${evo ? ` (+${evo})` : ''}</span></button></li>`;
              }).join('')}
            </ul>
            <div class="bonus-box">
              <div class="bonus-head"><span>Attack Bonus cards</span><small>Up to 2</small></div>
              <div class="bonus-chips" id="pickBonusChips"></div>
              <div class="bonus-selected" id="pickBonusSelected"></div>
            </div>
          </section>
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-primary btn-lilita" id="pickConfirm" disabled>${confirm}</button></div>`;
      openModal(html, { cardClass: 'modal-battle', esc: null });
      function refresh() {
        const monEl = $('#pickMon');
        if (monEl) {
          if (entry) { monEl.className = 'fighter-mon'; monEl.innerHTML = fighterMonHTML(player, entry); }
          else { monEl.className = 'fighter-mon is-empty'; monEl.textContent = 'Choose a healthy Pokémon below.'; }
        }
        $$('#pickTeam button').forEach(b => {
          b.classList.toggle('is-selected', !!entry && Number(b.dataset.uid) === entry.uid);
        });
        const chipsEl = $('#pickBonusChips');
        const selEl = $('#pickBonusSelected');
        if (chipsEl && selEl) {
          const avail = ['atk5', 'atk4', 'atk3', 'atk2', 'atk1'].filter(k => player.items[k] > 0);
          if (!avail.length) {
            chipsEl.innerHTML = '<span class="bonus-empty">No Attack Bonus cards in the satchel. You can still battle without them.</span>';
          } else {
            chipsEl.innerHTML = avail.map(k => {
              const owned = player.items[k];
              const picked = selected.filter(x => x === k).length;
              const disabled = picked >= owned || selected.length >= 2;
              return `<button type="button" class="bonus-chip${picked > 0 ? ' is-picked' : ''}" data-bonus="${k}" ${disabled ? 'disabled' : ''}>${ITEM_DEFS[k].short}${owned > 1 ? ` ×${owned}` : ''}</button>`;
            }).join('');
            $$('[data-bonus]', chipsEl).forEach(btn => btn.addEventListener('click', () => {
              if (selected.length >= 2) return;
              const k = btn.dataset.bonus;
              if (selected.filter(x => x === k).length >= player.items[k]) return;
              selected.push(k);
              refresh();
            }));
          }
          selEl.innerHTML = selected.length
            ? `Selected: ${selected.map((k, i) => `<strong>${ITEM_DEFS[k].short}</strong><button type="button" class="bonus-remove" data-remove="${i}" aria-label="Remove ${ITEM_DEFS[k].short}">×</button>`).join(' ')} <span>· +${bonusSum(selected)} total</span>`
            : 'No bonus cards selected.';
          $$('[data-remove]', selEl).forEach(btn => btn.addEventListener('click', () => {
            selected.splice(Number(btn.dataset.remove), 1);
            refresh();
          }));
        }
        const confirmBtn = $('#pickConfirm');
        if (confirmBtn) confirmBtn.disabled = !entry;
      }
      $$('#pickTeam button').forEach(btn => btn.addEventListener('click', () => {
        const e = player.team.find(x => x.uid === Number(btn.dataset.uid));
        if (!e || e.ko) return;
        entry = e;
        refresh();
      }));
      const confirmBtn = $('#pickConfirm');
      if (confirmBtn) confirmBtn.addEventListener('click', () => {
        if (!entry) return;
        const result = { entry, bonuses: selected.slice() };
        closeModal();
        resolve(result);
      });
      refresh();
    });
  }

  function localBattleModal(attacker, defender, opts = {}) {
    const run = state.runId;
    return (async () => {
      const kicker = opts.context === 'event' ? "Let's Fight! · Trainer battle" : 'Passing battle';
      const aLoad = await pickFighterModal(attacker, {
        kicker, title: `${esc(attacker.name)}, pick your fighter`,
        lead: `Choose a healthy Pokémon and up to two Attack Bonus cards. Choose in secret — ${esc(defender.name)} picks after you. Higher total wins; ties reroll.`,
      });
      if (!alive(run) || !aLoad) return { cancelled: true };
      await infoModal({
        kicker: 'Pass the device',
        title: `Give the device to ${esc(defender.name)}`,
        html: `<p class="modal-lead"><strong>${esc(attacker.name)}</strong> has locked in a fighter and Attack Bonus cards in secret. Hand the device to <strong>${esc(defender.name)}</strong>.</p>`,
        button: `I'm ${esc(defender.name)} — ready`,
      });
      if (!alive(run)) return { cancelled: true };
      const dLoad = await pickFighterModal(defender, {
        kicker, title: `${esc(defender.name)}, pick your fighter`,
        lead: `${esc(attacker.name)} has already chosen in secret. Choose a healthy Pokémon and up to two Attack Bonus cards. Higher total wins; ties reroll.`,
      });
      if (!alive(run) || !dLoad) return { cancelled: true };
      return new Promise(resolve => {
        consumeBonuses(attacker, aLoad.bonuses);
        consumeBonuses(defender, dLoad.bonuses);
        const aBase = battleBase(attacker, aLoad.entry) + bonusSum(aLoad.bonuses);
        const dBase = battleBase(defender, dLoad.entry) + bonusSum(dLoad.bonuses);
        const bonusLine = load => (load.bonuses.length ? `Attack Bonus used: ${load.bonuses.map(k => ITEM_DEFS[k].short).join(', ')}.` : 'No Attack Bonus cards used.');
        const html = `<span class="modal-kicker">${kicker}</span>
          <h2 class="modal-title">${esc(attacker.name)} vs ${esc(defender.name)}</h2>
          <p class="modal-lead">Both fighters are locked in. Roll the dice — higher total wins; ties reroll.</p>
          <div class="battle-board">
            <section class="fighter fighter--you">
              <div class="fighter-head"><span class="fighter-dot" style="--player:${attacker.color}">${esc(attacker.letter)}</span><div><b>${esc(attacker.name)}</b><small>Attacker</small></div></div>
              <div class="fighter-mon">${fighterMonHTML(attacker, aLoad.entry)}</div>
              <p class="foe-note">${bonusLine(aLoad)}</p>
            </section>
            <div class="battle-vs" aria-hidden="true"><span>VS</span></div>
            <section class="fighter fighter--foe">
              <div class="fighter-head"><span class="fighter-dot" style="--player:${defender.color}">${esc(defender.letter)}</span><div><b>${esc(defender.name)}</b><small>Defender</small></div></div>
              <div class="fighter-mon">${fighterMonHTML(defender, dLoad.entry)}</div>
              <p class="foe-note">${bonusLine(dLoad)}</p>
            </section>
          </div>
          <div class="battle-roll-panel">
            <div class="battle-dice-pair">
              <div class="roll-box"><span>${esc(attacker.name)}'s roll</span><div class="big-die is-waiting" id="battleYouDie">${pipHTML(1)}</div></div>
              <div class="roll-box"><span>${esc(defender.name)}'s roll</span><div class="big-die is-waiting" id="battleFoeDie">${pipHTML(1)}</div></div>
            </div>
            <div class="battle-readout" id="battleReadout"></div>
          </div>
          <div class="battle-result" id="battleResult" hidden></div>
          <div class="modal-actions" id="battleActions"><button type="button" class="btn btn-primary btn-lilita" id="battleRollBtn" data-autofocus>Roll dice</button></div>`;
        openModal(html, { cardClass: 'modal-battle', esc: null });
        let stage = 'choose';
        const rollBtn = $('#battleRollBtn');
        if (rollBtn) rollBtn.addEventListener('click', async () => {
          if (stage !== 'choose') return;
          stage = 'rolling';
          rollBtn.disabled = true;
          const youEl = $('#battleYouDie');
          const foeEl = $('#battleFoeDie');
          if (youEl) youEl.classList.remove('is-waiting');
          if (foeEl) foeEl.classList.remove('is-waiting');
          const rd = $('#battleReadout');
          let aRoll, dRoll, aTotal, dTotal;
          while (true) {
            aRoll = d6(); dRoll = d6();
            aTotal = aBase + aRoll; dTotal = dBase + dRoll;
            await Promise.all([animateDieEl(youEl, aRoll, 560), animateDieEl(foeEl, dRoll, 520)]);
            if (rd) rd.innerHTML = `<span class="tag tag-you">${esc(attacker.name)}</span><strong>${esc(getChip(aLoad.entry.chipId).name)}: ${aTotal}</strong> <span style="color:#7b8799">(base ${battleBase(attacker, aLoad.entry)} + bonus ${bonusSum(aLoad.bonuses)} + die ${aRoll})</span><br><span class="tag tag-foe">${esc(defender.name)}</span><strong>${esc(getChip(dLoad.entry.chipId).name)}: ${dTotal}</strong> <span style="color:#7b8799">(base ${battleBase(defender, dLoad.entry)} + bonus ${bonusSum(dLoad.bonuses)} + die ${dRoll})</span>`;
            if (aTotal !== dTotal) break;
            if (rd) rd.innerHTML += `<br><strong>Tie at ${aTotal}!</strong> Rerolling both dice…`;
            await sleep(820);
            if (!alive(run)) return;
          }
          stage = 'result';
          const attackerWon = aTotal > dTotal;
          const winner = attackerWon ? attacker : defender;
          const winName = getChip((attackerWon ? aLoad : dLoad).entry.chipId).name;
          const loseName = getChip((attackerWon ? dLoad : aLoad).entry.chipId).name;
          const resEl = $('#battleResult');
          if (resEl) {
            resEl.hidden = false;
            resEl.className = `battle-result${attackerWon ? '' : ' is-loss'}`;
            resEl.innerHTML = attackerWon
              ? `<b>${esc(attacker.name)} wins the battle!</b><small>${esc(winName)} ${aTotal} vs ${esc(loseName)} ${dTotal}. ${esc(loseName)} is knocked out, and ${esc(attacker.name)} takes up to 2 random Item Cards.</small>`
              : `<b>${esc(defender.name)} wins the battle!</b><small>${esc(winName)} ${dTotal} vs ${esc(loseName)} ${aTotal}. ${esc(loseName)} is knocked out, and ${esc(defender.name)} takes up to 2 random Item Cards.</small>`;
          }
          const actions = $('#battleActions');
          if (actions) {
            actions.innerHTML = `<button type="button" class="btn btn-primary btn-lilita" id="battleDone">Continue</button>`;
            const done = $('#battleDone');
            if (done) {
              done.focus({ preventScroll: true });
              done.addEventListener('click', () => {
                if (stage !== 'result') return;
                closeModal();
                resolve({ winnerId: winner.id, attackerEntry: aLoad.entry, defenderEntry: dLoad.entry, humanRoll: aRoll, foeRoll: dRoll, humanTotal: aTotal, foeTotal: dTotal });
              });
            }
          }
        });
      });
    })();
  }

  // ------------------------------------------------------------------ final battle

  function simulateFinalBattle(p, rival) {
    const load = aiChooseFinalLoadout(p);
    if (!load) return { win: false, entry: null, humanRoll: 0, rivalRoll: 0 };
    consumeBonuses(p, load.bonuses);
    const base = battleBase(p, load.entry) + bonusSum(load.bonuses);
    let hRoll, rRoll, hTotal, rTotal;
    do {
      hRoll = d6(); rRoll = d6();
      hTotal = base + hRoll;
      rTotal = rival.attackStrength + rRoll + rival.bonus[rRoll - 1];
    } while (hTotal === rTotal);
    addLog(`${p.name} rolled ${hRoll} (total ${hTotal}); ${rival.name} rolled ${rRoll} (total ${rTotal}).`, 'muted');
    return { win: hTotal > rTotal, entry: load.entry, humanRoll: hRoll, rivalRoll: rRoll, humanTotal: hTotal, rivalTotal: rTotal };
  }

  async function runFinalBattle(p, run) {
    if (!hasHealthy(p)) {
      addLog(`${p.name} has no Pokémon able to fight and steps back.`, 'muted');
      return;
    }
    const rival = RIVALS[drawRivalId()];
    addLog(`${rival.name} (${rival.mon}, Attack Strength ${rival.attackStrength}) steps forward as the Pokémon Master!`, 'gold');
    renderAll();
    let result;
    if (p.isHuman) {
      result = await humanBattleModal({ h: p, kind: 'final', rival });
      if (!alive(run)) return;
    } else {
      result = simulateFinalBattle(p, rival);
    }
    if (!result) return;
    if (result.win) {
      p.stats.battlesWon++;
      addLog(`${actor(p)} defeated ${rival.name}'s ${rival.mon} and became the Pokémon Master!`, 'gold');
      endGame(p, rival, result);
      return;
    }
    if (result.entry) result.entry.ko = true;
    const lostName = result.entry ? getChip(result.entry.chipId).name : 'fighter';
    addLog(`${actorPoss(p)} ${lostName} was knocked out by ${rival.name}'s ${rival.mon}. ${isSolo() && p.isHuman ? 'You return' : `${p.name} returns`} to Cinnabar Island.`, p.isHuman ? 'bad' : 'muted');
    p.pos = { type: 'main', node: 'cinnabar' };
    updateTokens(p.id); updateActiveNode(); renderAll();
    await sleep(460);
  }

  function endGame(winner, rival, result) {
    clearSavedJourney();
    state.over = true;
    state.phase = 'over';
    state.winnerInfo = {
      playerId: winner.id, rivalId: rival.id, rivalName: rival.name, rivalMon: rival.mon,
      humanRoll: result ? result.humanRoll : null, rivalRoll: result ? result.rivalRoll : null,
    };
    renderAll();
    showVictory(winner, rival);
  }

  function hideVictory() {
    els.victoryLayer.hidden = true;
    els.victoryLayer.innerHTML = '';
    els.victoryLayer.classList.remove('is-loss');
  }

  function showVictory(winner, rival) {
    const isHuman = winner.isHuman;
    const solo = isSolo();
    els.victoryLayer.classList.toggle('is-loss', !isHuman);
    const colors = ['#ffcb2f', '#e24d3d', '#3b7bd5', '#e7539b', '#35935c', '#fff5dc', '#ffb23e'];
    const confetti = isHuman ? Array.from({ length: 28 }, (_, i) => {
      const x = Math.round(Math.random() * 100);
      const c = colors[i % colors.length];
      const dur = (3.2 + Math.random() * 2.6).toFixed(2);
      const delay = (-Math.random() * 4).toFixed(2);
      const rot = Math.round(Math.random() * 180);
      return `<i style="--x:${x}%;--c:${c};--dur:${dur}s;--delay:${delay}s;--r:${rot}deg"></i>`;
    }).join('') : '';
    const title = isHuman && solo ? 'You are the Pokémon Master!' : `${esc(winner.name)} is the Pokémon Master.`;
    const text = isHuman && solo
      ? `Red defeated ${esc(rival.name)}'s ${esc(rival.mon)} at the Indigo Plateau and claimed the title. The whole of Kanto is cheering.`
      : (isHuman
        ? `${esc(winner.name)} defeated ${esc(rival.name)}'s ${esc(rival.mon)} at the Indigo Plateau and claimed the title. The whole of Kanto is cheering.`
        : (solo
          ? `${esc(winner.name)} defeated ${esc(rival.name)}'s ${esc(rival.mon)} at the Indigo Plateau. Your journey ends here — but Kanto is still calling.`
          : `${esc(winner.name)} defeated ${esc(rival.name)}'s ${esc(rival.mon)} at the Indigo Plateau and claimed the title. Start a new journey to try again.`));
    const stats = [
      { n: winner.stats.caught, label: 'Pokémon caught' },
      { n: winner.stats.battlesWon, label: 'Battles won' },
      { n: winner.stats.rolls, label: 'Dice rolls' },
    ];
    els.victoryLayer.innerHTML = `<div class="confetti" aria-hidden="true">${confetti}</div>
      <section class="victory-card" role="dialog" aria-modal="true" aria-label="Journey complete">
        <div class="victory-crest" aria-hidden="true">✦</div>
        <p class="victory-kicker">${isHuman ? 'Indigo Plateau conquered' : 'Journey complete'}</p>
        <h2 class="victory-title">${title}</h2>
        <p class="victory-text">${text}</p>
        <div class="victory-stats">${stats.map(s => `<div class="victory-stat"><strong>${s.n}</strong><span>${s.label}</span></div>`).join('')}</div>
        <div class="victory-actions">
          <button class="btn btn-primary btn-lilita" id="victoryAgain" type="button">Play again</button>
          <button class="btn btn-secondary" id="victoryBoard" type="button">See the board</button>
        </div>
      </section>`;
    els.victoryLayer.hidden = false;
    const again = $('#victoryAgain');
    if (again) {
      again.addEventListener('click', () => { hideVictory(); freshSetup(); });
      requestAnimationFrame(() => again.focus({ preventScroll: true }));
    }
    const boardBtn = $('#victoryBoard');
    if (boardBtn) boardBtn.addEventListener('click', () => { hideVictory(); renderAll(); });
  }

  // ------------------------------------------------------------------ satchel

  async function openSatchel() {
    if (!state || !state.players || !state.players.length) return;
    const h = railPlayer();
    if (!h) return;
    const myTurn = !state.over && state.phase === 'awaitAction' && state.current === h.id && h.isHuman;
    const action = await new Promise(resolve => {
      const owned = ITEM_KEYS.filter(k => h.items[k] > 0);
      const listHTML = owned.length
        ? owned.map(k => `<div class="satchel-row"><span class="item-pill"><i style="--dot:${ITEM_DEFS[k].dot}"></i>${ITEM_DEFS[k].name}<b>×${h.items[k]}</b></span><span class="satchel-desc">${esc(ITEM_DEFS[k].desc)}</span></div>`).join('')
        : `<p class="bonus-empty">${isSolo() ? 'Your' : esc(`${h.name}'s`)} satchel is empty. Cities, towns and Event Cards fill it.</p>`;
      const potionHint = isSolo() ? '<p class="satchel-hint">Potions can be used at the start of your turn, before you roll.</p>' : '<p class="satchel-hint">Potions can be used at the start of a turn, before the roll.</p>';
      const flyHint = isSolo() ? '<p class="satchel-hint">Fly can be used at the start of your turn, before you roll.</p>' : '<p class="satchel-hint">Fly can be used at the start of a turn, before the roll.</p>';
      const kos = h.team.filter(e => e.ko);
      const potionHTML = (h.items.potion > 0 && kos.length && myTurn)
        ? `<div class="satchel-action-group"><h4>Potion — revive one Pokémon</h4><div class="satchel-targets">${kos.map(e => {
            const chip = getChip(e.chipId);
            return `<button type="button" class="btn btn-secondary btn-small satchel-use" data-potion="${e.uid}"><span class="mon-dot c-${chip.color}">${esc(monLetter(chip))}</span> Revive ${esc(chip.name)} (+${chip.pp} PP)</button>`;
          }).join('')}</div></div>`
        : (h.items.potion > 0 && kos.length ? potionHint : '');
      const flyCities = FLY_CITIES.filter(nid => nid === 'cinnabar' || !state.players.some(q => q.id !== h.id && q.pos.type === 'main' && q.pos.node === nid));
      const flyHTML = h.items.fly > 0
        ? (myTurn
          ? `<div class="satchel-action-group"><h4>Fly — visit a city instead of rolling</h4><p class="satchel-hint">Using Fly ends your turn after the city’s effect. Occupied cities cannot be chosen; Cinnabar Island is always open.</p><div class="satchel-targets satchel-targets--grid">${flyCities.map(nid => `<button type="button" class="btn btn-secondary btn-small satchel-use" data-fly="${nid}" aria-label="Fly to ${esc(NODES[nid].name)}">${esc(NODES[nid].name)}</button>`).join('')}</div></div>`
          : flyHint)
        : '';
      const html = `<span class="modal-kicker">${isSolo() ? 'Your satchel' : esc(`${h.name}'s satchel`)}</span>
        <h2 class="modal-title">Items &amp; supplies</h2>
        <p class="modal-lead"><strong>${itemTotal(h)} of 7</strong> item cards. Poké Balls and Attack Bonus cards are offered when you catch or battle. Potion and Fly can be used from here.</p>
        <div class="satchel-list">${listHTML}</div>
        ${potionHTML}${flyHTML}
        <div class="modal-actions"><button type="button" class="btn btn-secondary" id="satchelClose" data-autofocus>Close</button></div>`;
      openModal(html, { cardClass: 'modal-satchel', esc: () => { closeModal(); resolve(null); } });
      const closeBtn = $('#satchelClose');
      if (closeBtn) closeBtn.addEventListener('click', () => { closeModal(); resolve(null); });
      $$('[data-potion]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => { closeModal(); resolve({ type: 'potion', uid: Number(btn.dataset.potion) }); }));
      $$('[data-fly]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => { closeModal(); resolve({ type: 'fly', city: btn.dataset.fly }); }));
    });
    if (!action || !state) return;
    const h2 = railPlayer();
    if (!h2 || !h2.isHuman) return;
    if (action.type === 'potion') {
      if (!(state.phase === 'awaitAction' && state.current === h2.id)) return;
      const entry = h2.team.find(e => e.uid === action.uid);
      if (!entry || !entry.ko || h2.items.potion <= 0) return;
      entry.ko = false;
      h2.items.potion--;
      addLog(`${actor(h2)} used a Potion to revive ${getChip(entry.chipId).name}.`, 'good');
      renderAll();
      return;
    }
    if (action.type === 'fly') {
      if (state.over || state.phase !== 'awaitAction' || state.current !== h2.id) return;
      if (h2.items.fly <= 0) return;
      const dest = action.city;
      if (!NODES[dest] || !FLY_CITIES.includes(dest)) return;
      if (dest !== 'cinnabar' && state.players.some(q => q.id !== h2.id && q.pos.type === 'main' && q.pos.node === dest)) return;
      const run = state.runId;
      h2.items.fly--;
      state.phase = 'busy';
      addLog(`${actor(h2)} used Fly and soared to ${NODES[dest].name}.`, 'gold');
      h2.pos = { type: 'main', node: dest };
      updateTokens(h2.id); updateActiveNode(); renderAll();
      await sleep(500);
      if (!alive(run)) return;
      await resolveLanding(h2, dest, run);
      if (!alive(run)) return;
      await finishTurn(run);
    }
  }

  // ------------------------------------------------------------------ rules

  function openRules() {
    const len = currentLength();
    const goal = len.ppGoal;
    const finalistText = joinList(len.rivalIds.map(id => `${RIVALS[id].name} (${RIVALS[id].mon} ${RIVALS[id].attackStrength})`), 'or');
    const lengthText = joinList(LENGTH_KEYS.map(k => `${GAME_LENGTHS[k].label} (${GAME_LENGTHS[k].ppGoal} PP, ${GAME_LENGTHS[k].rivalIds.length} Rival Masters)`), 'and');
    const tabs = [
      {
        id: 'journey', label: 'Journey', html: `
          <p><strong>Goal.</strong> Be the first trainer to defeat a Pokémon Master at the Indigo Plateau. To enter the League you need <strong>${goal} Power Points</strong> of healthy Pokémon.</p>
          <p><strong>Game length.</strong> Pick a length on the start screen: ${lengthText}. A shorter game needs fewer Power Points and has fewer Rival Masters at the Indigo Plateau.</p>
          <p><strong>Rival difficulty.</strong> Pick Easy, Normal or Hard on the start screen when computer rivals are in the game. Easy rivals use one Attack Bonus card at most, fewer Poké Dolls, Potions and battles, and simple catches. Normal rivals play as before. Hard rivals use more Attack Bonus cards, Poké Dolls and Time Machines, battle more often, and use the best Balls.</p>
          <h4>On your turn</h4>
          <ul>
            <li>Roll one die and move forward along the road. The lowest starter Power Points moves first.</li>
            <li><strong>Cerulean City is the fork.</strong> When you leave Cerulean, choose the Mountain Road or the City Road. Both rejoin before Fuchsia City.</li>
            <li>If your landing space is occupied, move on to the next empty space. Only Cinnabar Island and Pallet Town can hold more than one mover.</li>
            <li>If you pass a lone rival on a space, you may stop on their space to battle instead of resolving the landing space.</li>
            <li>You may fly to an unoccupied city with a Fly card instead of rolling — from the main road or the Indigo Plateau. That ends your turn after the city effect.</li>
            <li><strong>Sharing one device.</strong> Choose 2–4 players on the start screen. Each player picks a starter, then the device is passed at the start of every turn. Battles between players use secret picks; the game tells you when to pass the device.</li>
          </ul>
          <h4>Spaces</h4>
          <ul>
            <li><strong>Catch ’em.</strong> Flip the chip for that color and try to catch it.</li>
            <li><strong>Draw Event Card.</strong> Follow the card’s instructions.</li>
            <li><strong>Cities and towns.</strong> Draw 2 Item Cards. Cerulean and Vermilion have a Pokémon Center: revive one Pokémon, or take the dice challenge and roll a 1 or 6 to revive all of them.</li>
            <li><strong>Cinnabar Island.</strong> Draw 2 Item Cards. With ${goal} PP at the end of a turn you are brought here; on your next turn you may enter the Indigo Plateau.</li>
          </ul>
          <div class="rules-callout"><strong>Table notes.</strong> Trainer trades are left out of this digital table, and the Event deck uses the 44 cards active here. If a draw would take you past 7 items, the extras are discarded automatically. Computer rivals use Potions when needed but never use Fly cards. Time Machine only rerolls a failed catch attempt. The game is saved in this browser at the start of each human turn. Use Continue journey when you return. Turn speed (Normal, Fast or Instant) can be changed at any time in the turn panel; it does not change the rules.</div>`,
      },
      {
        id: 'catching', label: 'Catching', html: `
          <p>On a Catch ’em space, flip the chip on that space and roll one die. If the roll is one of the catch numbers for that color, you catch it and add it to your team.</p>
          <table class="rules-table">
            <tr><th>Space color</th><th>Catch on</th><th>Power Points</th></tr>
            <tr><td>Pink</td><td>3, 4 or 5</td><td>2–3</td></tr>
            <tr><td>Green</td><td>4 or 5</td><td>4–5</td></tr>
            <tr><td>Blue</td><td>3 or 4</td><td>6–7</td></tr>
            <tr><td>Red</td><td>5</td><td>6–7</td></tr>
            <tr><td>Yellow</td><td>6</td><td>8–9</td></tr>
          </table>
          <h4>Poké Balls</h4>
                      <p>You may use <strong>one Ball card per throw</strong>, chosen before you roll. If you use a Ball card, you must apply its adjustment: <strong>Great Ball</strong> ±1, <strong>Ultra Ball</strong> +1 or +2, <strong>Master Ball</strong> +1 to +4. The final number must stay between 1 and 6, so a Ball card can turn a catch into a miss or the other way around. If no adjusted number is possible (for example a Master Ball on a 6), the die stays as rolled and the Ball is still used.</p>
          <h4>Missed catches</h4>
          <p>The chip stays face-up on the board, so everyone can see what is waiting there. When a chip is caught it is replaced by a fresh face-down chip from the matching storage pile. If no chips of a color remain, the space is empty.</p>
          <h4>Power Points</h4>
          <p>Only <strong>healthy</strong> Pokémon add Power Points (PP). A knocked-out Pokémon adds nothing until it is revived. When you finish a turn with ${goal} PP or more, move straight to Cinnabar Island and draw 2 Item Cards.</p>
          <p><strong>Time Machine.</strong> After a failed catch attempt, discard a Time Machine to reroll the die once. The reroll must be a raw catch number; any Ball card used on the first throw is already spent.</p>
          <div class="rules-callout"><strong>Yellow Legendaries.</strong> The Unknown Dungeon hides Articuno, Zapdos, Moltres and Mewtwo. All four need a 6 to catch and add 8–9 PP. Each can be caught only once.</div>`,
      },
      {
        id: 'battles', label: 'Battles', html: `
          <p>Battles happen when you stop on a passing rival’s space, or when a <strong>Let’s Fight!</strong> Event Card is drawn. The trainer being challenged can stop the fight with a <strong>Poké Doll</strong> before any dice are rolled.</p>
          <h4>How a battle works</h4>
          <ul>
            <li>Each trainer chooses one healthy Pokémon and secretly commits up to two Attack Bonus cards.</li>
            <li>Both roll one die. <strong>Total = Attack Strength + die + Attack Bonus cards + evolution bonus.</strong></li>
            <li>A tie is rerolled. The higher total wins.</li>
            <li>The loser’s fighting Pokémon is knocked out. The winner takes up to 2 random Item Cards from the loser; if the loser has fewer than 2, the winner draws the rest from the Item deck.</li>
          </ul>
          <h4>Evolution bonus</h4>
          <ul>
            <li>Collect every member of a 2-stage evolution set: the evolved form gets <strong>+3 Attack</strong>. Example: Pikachu + Raichu → Raichu 6 + 3 = 9.</li>
            <li>Collect every member of a 3-stage set: the final form gets <strong>+5 Attack</strong>. Example: Bulbasaur + Ivysaur + Venusaur → Venusaur 8 + 5 = 13.</li>
            <li>Eevee teams with each of its three evolutions as a separate two-Pokémon set.</li>
          </ul>
          <p>A knocked-out Pokémon cannot fight or add Power Points. Revive it with a Potion, a Pokémon Center Event Card, or a visit to Cerulean City or Vermilion City.</p>`,
      },
      {
        id: 'indigo', label: 'Indigo', html: `
          <p>To enter the Indigo Plateau you need <strong>${goal} Power Points</strong> and a turn that starts at Cinnabar Island. If you ended a turn with ${goal} PP anywhere else, you were moved to Cinnabar and drew 2 Item Cards.</p>
          <h4>The plateau track</h4>
          <ul>
            <li>Enter at <strong>Arrive from Island</strong>, roll, and move clockwise around the 14 spaces.</li>
            <li>You may circle the plateau more than once. You must land on <strong>ENTER Final Battle by exact count</strong> — the two yellow spaces on the track.</li>
            <li>Other spaces draw 1, 2 or 3 Item Cards, draw an Event Card, or let you catch any red, blue or green chip still on the board.</li>
          </ul>
          <h4>The Final Battle</h4>
          <ul>
            <li>The top Rival Card is revealed: ${finalistText}.</li>
            <li>Choose one healthy Pokémon and up to two Attack Bonus cards. The Master adds the bonus that matches their own die roll: <strong>1→+6, 2→+7, 3→+8, 4→+7, 5→+8, 6→+6</strong>. Masters cannot use items.</li>
            <li>Ties are rerolled. Win and the game is yours.</li>
            <li>Lose: your fighting Pokémon is knocked out and you return to Cinnabar Island. If your healthy team still has ${goal} PP, you can try again next turn; otherwise keep travelling, catching and reviving.</li>
          </ul>
          <p>Computer rivals are handled automatically: when one reaches the Final Battle, the dice roll themselves. If any other trainer wins the Final Battle, the game ends.</p>`,
      },
      {
        id: 'items', label: 'Items & events', html: `
          <h4>Item deck · 54 cards</h4>
          <div class="rules-item-table">
            <div class="rules-item"><b>Attack Bonus +1 … +5</b>Adds 1–5 to your battle total. Up to two per battle. 18 cards total.</div>
            <div class="rules-item"><b>Great Ball ×6</b>After a catch roll, add or subtract 1.</div>
            <div class="rules-item"><b>Ultra Ball ×6</b>After a catch roll, add 1 or 2.</div>
            <div class="rules-item"><b>Master Ball ×6</b>After a catch roll, add 1 to 4.</div>
            <div class="rules-item"><b>Potion ×5</b>Revive one knocked-out Pokémon from your satchel at the start of your turn. This also works on the Indigo Plateau.</div>
            <div class="rules-item"><b>Poké Doll ×4</b>Stop a trainer battle before it begins.</div>
            <div class="rules-item"><b>Time Machine ×4</b>Reroll a failed catch attempt once.</div>
            <div class="rules-item"><b>Fly ×5</b>Fly to an unoccupied city or town instead of rolling.</div>
          </div>
          <p>Your satchel holds at most <strong>7 Item Cards</strong>. Draws that would go past 7 are discarded automatically.</p>
          <h4>Event deck · 44 cards</h4>
          <div class="rules-item-table">
            <div class="rules-item"><b>Take 1 / 2 / 3 Item Cards ×9 / ×5 / ×3</b>Draw that many from the Item deck.</div>
            <div class="rules-item"><b>Let’s Fight! ×10</b>Challenge another trainer. They may stop the fight with a Poké Doll.</div>
            <div class="rules-item"><b>Chance Card ×5</b>Take any chip of the color of the space you landed on; if none remain, take any non-yellow chip. It joins your team with no roll.</div>
            <div class="rules-item"><b>Pokémon Center ×2</b>Revive one knocked-out Pokémon.</div>
            <div class="rules-item"><b>Unknown Dungeon ×10</b>Pick one of the four Legendary Pokémon and try to catch it on a 6.</div>
          </div>`,
      },
    ];
    const html = `<span class="modal-kicker">Rulebook</span>
      <h2 class="modal-title" id="rulesTitle">How to play</h2>
      <p class="modal-lead">The 1999 Pokémon Master Trainer rules, shortened for the table. Hover any board space for a reminder.</p>
      <div class="rules-tabs" role="tablist" aria-label="Rule sections">
        ${tabs.map((t, i) => `<button type="button" class="rules-tab" role="tab" id="ruleTab-${t.id}" aria-selected="${i === 0}" aria-controls="rulePanel-${t.id}">${t.label}</button>`).join('')}
      </div>
      ${tabs.map((t, i) => `<section class="rules-panel${i === 0 ? ' is-active' : ''}" id="rulePanel-${t.id}" role="tabpanel" aria-labelledby="ruleTab-${t.id}">${t.html}</section>`).join('')}
      <div class="rules-close-row"><button type="button" class="btn btn-primary btn-lilita" id="rulesCloseBtn" data-autofocus>Back to the board</button></div>`;
    openModal(html, { cardClass: 'modal-xwide', esc: () => closeModal() });
    $$('.rules-tab', els.modalLayer).forEach(tab => tab.addEventListener('click', () => {
      $$('.rules-tab', els.modalLayer).forEach(t => t.setAttribute('aria-selected', String(t === tab)));
      $$('.rules-panel', els.modalLayer).forEach(p => p.classList.toggle('is-active', p.id === `rulePanel-${tab.id.replace('ruleTab-', '')}`));
    }));
    const closeBtn = $('#rulesCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  // ------------------------------------------------------------------ setup

  function rivalNote(n) {
    if (n === 1) return 'Misty travels with you, choosing from the other starters.';
    if (n === 2) return 'Misty and Brock travel with you, choosing from the other starters.';
    return 'Misty, Brock and Erika travel with you, choosing from the other starters.';
  }
  function maxRivalsFor(players) { return players === 1 ? 3 : 4 - players; }
  function minRivalsFor(players) { return players === 1 ? 1 : 0; }
  function tableNote(players, rivals) {
    if (players === 1) return rivalNote(rivals);
    const names = PLAYER_PRESETS.slice(0, players).map(p => p.name);
    const who = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    let text = `${who} share one device and take turns.`;
    if (rivals === 1) text += ` ${MULTI_RIVAL_PRESETS[0].name} is a computer rival.`;
    else if (rivals > 1) {
      const rn = MULTI_RIVAL_PRESETS.slice(0, rivals).map(p => p.name);
      text += ` ${rn.slice(0, -1).join(', ')} and ${rn[rn.length - 1]} are computer rivals.`;
    } else text += ' No computer rivals.';
    return text;
  }
  function starterCardHTML(id, selected = false) {
    const chip = getChip(id);
    const theme = STARTER_THEMES[id];
    return `<button type="button" class="starter-card${selected ? ' is-selected' : ''}" data-starter="${id}" aria-pressed="${selected}"${selected ? ' data-autofocus' : ''}>
      <span class="starter-check" aria-hidden="true">✓</span>
      <span class="starter-top">
        <span class="starter-orb" style="--orb:${theme.orb};--orb-light:${theme.light};--orb-dark:${theme.dark}" aria-hidden="true">${esc(monLetter(chip))}</span>
        <span><span class="starter-name" style="display:block">${esc(chip.name)}</span><span class="starter-move" style="display:block">${esc(chip.attack)}</span></span>
      </span>
      <span class="starter-stats"><span class="stat-pill stat-pill--pp">${chip.pp} Power Points</span><span class="stat-pill">ATK ${chip.strength}</span></span>
    </button>`;
  }

  // Shared-device games: each human player picks a starter after the first player.
  function pickStarterPrompt(preset, index, total, pool) {
    return new Promise(resolve => {
      let starter = pool[0];
      const html = `<span class="modal-kicker">Player ${index} of ${total} · Pass the device to ${esc(preset.name)}</span>
        <div class="setup-head">
          <h2 class="modal-title">${esc(preset.name)}, choose your partner</h2>
          <p class="modal-lead">Pick your first Pokémon. <strong>The lowest Power Points moves first</strong>, and every partner has its own Attack Strength for battles.</p>
        </div>
        <div class="starter-grid" role="group" aria-label="Starter Pokémon">${pool.map(id => starterCardHTML(id, id === starter)).join('')}</div>
        <div class="modal-actions"><button type="button" class="btn btn-primary btn-lilita" id="starterPickBtn">Start with ${esc(getChip(starter).name)}</button></div>`;
      openModal(html, { cardClass: 'modal-setup', esc: null });
      $$('[data-starter]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        starter = btn.dataset.starter;
        $$('[data-starter]', els.modalLayer).forEach(b => {
          const on = b.dataset.starter === starter;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        const pick = $('#starterPickBtn');
        if (pick) pick.textContent = `Start with ${getChip(starter).name}`;
      }));
      const pickBtn = $('#starterPickBtn');
      if (pickBtn) pickBtn.addEventListener('click', () => { closeModal(); resolve(starter); });
    });
  }

  function openSetup() {
    return new Promise(resolve => {
      let starter = '025';
      let players = 1;
      let rivals = 2;
      let length = DEFAULT_GAME_LENGTH;
      let difficulty = DEFAULT_DIFFICULTY;
      const cards = STARTER_IDS.map(id => starterCardHTML(id, id === starter)).join('');
      const rivalsHTML = () => {
        const max = maxRivalsFor(players);
        const min = minRivalsFor(players);
        const nums = [];
        for (let n = min; n <= max; n++) nums.push(n);
        return nums.map(n => `<button type="button" class="seg-btn" data-rivals="${n}" aria-pressed="${n === rivals}" aria-label="${n === 0 ? 'No computer rivals' : `${n} computer rival${n === 1 ? '' : 's'}`}">${n}</button>`).join('');
      };
      const html = `<span class="modal-kicker">Pokémon Master Trainer · 1999 table</span>
        <div class="setup-head">
          <h2 class="modal-title" id="setupTitle">Choose your partner</h2>
          <p class="modal-lead" id="setupLead">Pick your first Pokémon. <strong>The lowest Power Points moves first</strong>, and every partner has its own Attack Strength for battles.</p>
        </div>
        <div class="starter-grid" role="group" aria-label="Starter Pokémon">${cards}</div>
        <div class="setup-controls">
          <div class="setup-control">
            <span class="setup-rivals-label" id="playersLabel">Players on this device</span>
            <div class="segmented" role="group" aria-labelledby="playersLabel">
              ${[1, 2, 3, 4].map(n => `<button type="button" class="seg-btn" data-players="${n}" aria-pressed="${n === players}" aria-label="${n === 1 ? '1 player' : `${n} players`}">${n}</button>`).join('')}
            </div>
          </div>
          <div class="setup-control">
            <span class="setup-rivals-label" id="rivalsLabel">Computer rivals</span>
            <div class="segmented" role="group" aria-labelledby="rivalsLabel" id="rivalsSeg">${rivalsHTML()}</div>
          </div>
          <div class="setup-control">
            <span class="setup-rivals-label" id="lengthLabel">Game length</span>
            <div class="segmented" role="group" aria-labelledby="lengthLabel" id="lengthSeg">
              ${LENGTH_KEYS.map(k => `<button type="button" class="seg-btn" data-length="${k}" aria-pressed="${k === length}" aria-label="${esc(`${GAME_LENGTHS[k].label} game: ${lengthDetails(k)}`)}">${GAME_LENGTHS[k].label}</button>`).join('')}
            </div>
          </div>
          <div class="setup-control">
            <span class="setup-rivals-label" id="difficultyLabel">Rival difficulty</span>
            <div class="segmented" role="group" aria-labelledby="difficultyLabel" id="difficultySeg">
              ${DIFFICULTY_KEYS.map(k => `<button type="button" class="seg-btn" data-difficulty="${k}" aria-pressed="${k === difficulty}" aria-label="${esc(`${AI_DIFFICULTIES[k].label} computer rivals: ${difficultyNote(k)}`)}">${AI_DIFFICULTIES[k].label}</button>`).join('')}
            </div>
          </div>
          <p class="setup-rivals-note" id="tableNote">${tableNote(players, rivals)}</p>
          <p class="setup-rivals-note setup-length-note" id="difficultyNote">${esc(difficultyNote(difficulty))}</p>
          <p class="setup-rivals-note setup-length-note" id="lengthNote">${esc(lengthDetails(length))}</p>
        </div>
        <div class="setup-footer">
          <p class="setup-hint" id="setupHint">Pick a starter, catch Pokémon, collect items, reach <strong>${lengthDef(length).ppGoal} Power Points</strong>, then beat the Indigo Plateau.</p>
          <button type="button" class="btn btn-primary btn-lilita setup-start" id="setupStart">Start the journey <span aria-hidden="true">→</span></button>
        </div>`;
      openModal(html, { cardClass: 'modal-setup', esc: null });
      function refresh() {
        const max = maxRivalsFor(players);
        const min = minRivalsFor(players);
        if (rivals > max) rivals = max;
        if (rivals < min) rivals = min;
        $$('[data-players]', els.modalLayer).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.players) === players)));
        const seg = $('#rivalsSeg');
        if (seg) {
          seg.innerHTML = rivalsHTML();
          $$('[data-rivals]', seg).forEach(btn => btn.addEventListener('click', () => {
            rivals = Number(btn.dataset.rivals);
            refresh();
          }));
        }
        $$('[data-length]', els.modalLayer).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.length === length)));
        const hasRivals = rivals > 0;
        $$('[data-difficulty]', els.modalLayer).forEach(b => {
          b.setAttribute('aria-pressed', String(b.dataset.difficulty === difficulty));
          b.disabled = !hasRivals;
        });
        const note = $('#tableNote');
        if (note) note.textContent = tableNote(players, rivals);
        const difficultyNoteEl = $('#difficultyNote');
        if (difficultyNoteEl) difficultyNoteEl.textContent = hasRivals ? difficultyNote(difficulty) : 'No computer rivals, so rival difficulty does not apply.';
        const lengthNoteEl = $('#lengthNote');
        if (lengthNoteEl) lengthNoteEl.textContent = lengthDetails(length);
        const goal = lengthDef(length).ppGoal;
        const title = $('#setupTitle');
        if (title) title.textContent = players === 1 ? 'Choose your partner' : "Choose Red's partner";
        const lead = $('#setupLead');
        if (lead) lead.innerHTML = players === 1
          ? 'Pick your first Pokémon. <strong>The lowest Power Points moves first</strong>, and every partner has its own Attack Strength for battles.'
          : `Pick <strong>Red's</strong> first Pokémon. After you start, ${players === 2 ? 'the other player chooses their own partner' : 'the other players choose their own partners'} on this device.`;
        const hint = $('#setupHint');
        if (hint) hint.innerHTML = players === 1
          ? `Pick a starter, catch Pokémon, collect items, reach <strong>${goal} Power Points</strong>, then beat the Indigo Plateau.`
          : `${players} players share one device. Pass it around at the start of each turn. Reach <strong>${goal} Power Points</strong> and beat the Indigo Plateau to win.`;
      }
      $$('[data-starter]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        starter = btn.dataset.starter;
        $$('[data-starter]', els.modalLayer).forEach(b => {
          const on = b.dataset.starter === starter;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }));
      $$('[data-players]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        const next = Number(btn.dataset.players);
        if (next === players) return;
        players = next;
        rivals = players === 1 ? 2 : 0;
        refresh();
      }));
      $$('[data-length]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        length = btn.dataset.length;
        refresh();
      }));
      $$('[data-difficulty]', els.modalLayer).forEach(btn => btn.addEventListener('click', () => {
        difficulty = btn.dataset.difficulty;
        refresh();
      }));
      refresh();
      const startBtn = $('#setupStart');
      if (startBtn) startBtn.addEventListener('click', () => {
        closeModal();
        resolve({ starterId: starter, players, rivals, length, difficulty });
      });
    });
  }

  function cancelActiveFlows() {
    runSeq++;
    if (state) {
      state.runId = runSeq;
      state.phase = 'setup';
      state.over = true;
    }
    closeModal();
    hideVictory();
  }

  function freshSetup() {
    cancelActiveFlows();
    clearSavedJourney();
    renderAll();
    openSetup().then(setup => newGame(setup));
  }

  function bootGame() {
    buildBoard();
    renderAll();
    const saved = loadSavedJourney();
    if (!saved) {
      openSetup().then(setup => newGame(setup));
      return;
    }
    promptChoice({
      kicker: 'Saved journey',
      title: 'Continue your journey?',
      lead: savedJourneySummary(saved),
      options: [
        { value: 'continue', label: 'Continue journey', sub: 'Pick up at the start of your saved turn.', side: 'Resume' },
        { value: 'new', label: 'Start a new journey', sub: 'Discard the saved journey and choose a new starter.', side: 'New game', quiet: true },
      ],
    }).then(choice => {
      if (choice === 'continue') {
        resumeSavedJourney(saved);
        return;
      }
      clearSavedJourney();
      openSetup().then(setup => newGame(setup));
    });
  }

  function onNewGameClick() {
    if (!state || !state.players || !state.players.length || state.over || state.phase === 'setup') {
      freshSetup();
      return;
    }
    const p = cur();
    const safeToAsk = p && p.isHuman && state.phase === 'awaitAction' && !modalIsOpen();
    if (!safeToAsk) {
      freshSetup();
      return;
    }
    promptChoice({
      kicker: 'New game',
      title: 'Start a new journey?',
      lead: 'Your current journey will be lost. Pick a new starter and head out from Pallet Town again.',
      options: [
        { value: false, label: 'Keep playing', sub: 'Return to your current game.', side: 'Back', quiet: true },
        { value: true, label: 'Start a new journey', sub: 'Reset the board, decks and teams.', side: 'Reset' },
      ],
    }).then(ok => { if (ok) freshSetup(); });
  }

  // ------------------------------------------------------------------ boot & events

  function applyTurnSpeed() {
    if (els.boardMap) els.boardMap.classList.toggle('is-instant', turnSpeed === 'instant');
    $$('[data-speed]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.speed === turnSpeed)));
  }

  function setTurnSpeed(next) {
    if (!Object.prototype.hasOwnProperty.call(SPEED_FACTORS, next)) return;
    turnSpeed = next;
    try { window.localStorage.setItem(SPEED_KEY, turnSpeed); } catch (err) { /* The game still works when browser storage is blocked. */ }
    applyTurnSpeed();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalIsOpen() && modalEsc) {
      const fn = modalEsc;
      modalEsc = null;
      fn();
    }
  });
  $$('[data-speed]').forEach(btn => btn.addEventListener('click', () => setTurnSpeed(btn.dataset.speed)));
  applyTurnSpeed();
  els.rollButton.addEventListener('click', onRollClick);
  els.rulesButton.addEventListener('click', openRules);
  els.newGameButton.addEventListener('click', onNewGameClick);
  els.satchelButton.addEventListener('click', openSatchel);

  bootGame();
})();
