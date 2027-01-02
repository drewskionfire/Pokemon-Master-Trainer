/* Save module: save, check, load and resume a journey in browser storage.
   Loads after data.js and rules.js. game.js creates it with a shared runtime (window.PMT_SAVE). */
(function (root) {
  'use strict';

  const { healthyPP } = root.PMT_RULES;

  function create(rt) {
    function clearSavedJourney() {
      try { window.localStorage.removeItem(rt.SAVE_KEY); } catch (err) { /* Storage can be blocked. */ }
    }

    function saveJourney() {
      if (!rt.state || rt.state.over || rt.state.phase !== 'awaitAction') return;
      const p = rt.cur();
      if (!p || !p.isHuman) return;
      try {
        const snapshot = {
          version: rt.SAVE_VERSION,
          savedAt: Date.now(),
          uidSeq: rt.uidSeq,
          state: { ...rt.state, runId: 0, notice: null },
        };
        window.localStorage.setItem(rt.SAVE_KEY, JSON.stringify(snapshot));
      } catch (err) {
        // The game still works when browser storage is blocked.
      }
    }

    function validSavedJourney(data) {
      if (!data || data.version !== rt.SAVE_VERSION || !data.state) return false;
      const st = data.state;
      const validChip = id => typeof id === 'string' && !!rt.CHIP_BY_ID[id];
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
        if (!p.items || !rt.ITEM_KEYS.every(k => Number.isInteger(p.items[k]) && p.items[k] >= 0)) return false;
        if (!p.pos) return false;
        if (p.pos.type === 'main') {
          if (!Object.prototype.hasOwnProperty.call(rt.NODES, p.pos.node)) return false;
        } else if (p.pos.type === 'hex') {
          if (!Number.isInteger(p.pos.index) || p.pos.index < 0 || p.pos.index >= rt.HEX_SPACES.length) return false;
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
        if (!rt.NODES[nid] || rt.NODES[nid].type !== 'catch') return false;
        if (rec && (!validChip(rec.chipId) || typeof rec.revealed !== 'boolean')) return false;
      }
      if (!st.storage || typeof st.storage !== 'object' || Array.isArray(st.storage)) return false;
      if (!['pink', 'green', 'blue', 'red'].every(c => Array.isArray(st.storage[c]) && st.storage[c].every(validChip))) return false;
      if (!Array.isArray(st.dungeon) || !st.dungeon.every(validChip)) return false;
      if (!Array.isArray(st.itemDeck) || !st.itemDeck.every(k => rt.ITEM_KEYS.includes(k))) return false;
      if (!Array.isArray(st.eventDeck) || !st.eventDeck.every(k => rt.EVENT_KEYS.includes(k))) return false;
      if (st.gameLength !== undefined && !rt.GAME_LENGTHS[st.gameLength]) return false;
      if (st.difficulty !== undefined && !rt.AI_DIFFICULTIES[st.difficulty]) return false;
      const savedPool = rt.lengthDef(st.gameLength).rivalIds;
      if (!Array.isArray(st.rivalDeck) || !st.rivalDeck.every(id => savedPool.includes(id))) return false;
      if (!Array.isArray(st.log)) return false;
      return true;
    }

    function loadSavedJourney() {
      let raw = null;
      try { raw = window.localStorage.getItem(rt.SAVE_KEY); } catch (err) { return null; }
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
        const starter = rt.getChip(h.starterId);
        const rivals = st.players.filter(p => !p.isHuman).map(p => `${p.name} (${rt.getChip(p.starterId).name})`).join(', ');
        return `<strong>Turn ${st.turnNumber}</strong> · ${rt.esc(starter.name)} · ${healthyPP(h)} / ${rt.lengthDef(st.gameLength).ppGoal} PP at ${rt.esc(rt.locationName(h))}. Rivals: ${rt.esc(rivals)} · Difficulty: ${rt.esc(rt.difficultyDef(st.difficulty).label)}.`;
      }
      const c = st.players.find(p => p.id === st.current) || humans[0];
      const list = st.players.map(p => `${p.name} (${rt.getChip(p.starterId).name}, ${healthyPP(p)} PP)`).join(', ');
      const aiNote = st.players.some(p => !p.isHuman) ? ` Computer rivals: ${rt.esc(rt.difficultyDef(st.difficulty).label)}.` : '';
      return `<strong>Turn ${st.turnNumber}</strong> · ${rt.esc(c.name)}'s turn. At the table: ${rt.esc(list)}.${aiNote}`;
    }

    function resumeSavedJourney(saved) {
      rt.closeModal();
      rt.hideVictory();
      const st = saved.state;
      let maxUid = Number(saved.uidSeq) || 0;
      st.players.forEach(p => p.team.forEach(e => { if (e.uid > maxUid) maxUid = e.uid; }));
      rt.uidSeq = maxUid;
      st.runId = ++rt.runSeq;
      st.phase = 'awaitAction';
      st.notice = null;
      st.over = false;
      st.winnerInfo = null;
      st.gameLength = rt.lengthDef(st.gameLength).key;
      st.difficulty = rt.difficultyDef(st.difficulty).key;
      if (!st.rivalDeck.length) st.rivalDeck = rt.shuffle([...rt.lengthDef(st.gameLength).rivalIds]);
      rt.state = st;
      rt.buildBoard();
      rt.renderAll();
      const p = rt.cur();
      if (p && p.isHuman) rt.startHumanTurn(p);
    }

    return { clearSavedJourney, saveJourney, validSavedJourney, loadSavedJourney, savedJourneySummary, resumeSavedJourney };
  }

  root.PMT_SAVE = { create };
})(typeof window !== 'undefined' ? window : globalThis);
