/* Pure game rules shared by the game scripts (game.js, board.js, battles.js, save.js) and the rule tests (tests/rules.cjs).
   Loads after data.js. Works in the browser (window.PMT_RULES) and in Node (module.exports). */
(function (root) {
  'use strict';

  const DATA = root.PMT_DATA;
  const CHIP_BY_ID = Object.fromEntries(DATA.CHIPS.map(c => [c.num, c]));
  const { EVO } = DATA;

  // Game length presets. Classic keeps the 1999 game's 20 Power Point endgame goal.
  const GAME_LENGTHS = {
    short: { key: 'short', label: 'Short', ppGoal: 10, rivalIds: ['lorelei', 'bruno', 'agatha'] },
    medium: { key: 'medium', label: 'Medium', ppGoal: 15, rivalIds: ['lorelei', 'bruno', 'agatha', 'lance'] },
    classic: { key: 'classic', label: 'Classic', ppGoal: 20, rivalIds: ['lorelei', 'bruno', 'agatha', 'lance', 'gary'] },
  };

  function chip(chipId) {
    const c = CHIP_BY_ID[chipId];
    if (!c) throw new Error(`Unknown Pokémon chip: ${chipId}`);
    return c;
  }

  // Power Points: only healthy team members count toward the Indigo Plateau goal.
  function healthyPP(player) { return player.team.reduce((s, e) => e.ko ? s : s + chip(e.chipId).pp, 0); }
  function hasHealthy(player) { return player.team.some(e => !e.ko); }
  function hasKO(player) { return player.team.some(e => e.ko); }
  function meetsPPGoal(player, goal) { return healthyPP(player) >= goal; }

  // Evolution bonus: a complete family in the team gives the final form +3 (2-stage) or +5 (3-stage).
  function evoBonus(player, chipId) {
    const fam = EVO[chipId];
    if (!fam) return 0;
    const have = new Set(player.team.map(e => e.chipId));
    return fam.every(id => have.has(id)) ? (fam.length === 3 ? 5 : 3) : 0;
  }
  function battleBase(player, entry) { return chip(entry.chipId).strength + evoBonus(player, entry.chipId); }
  function maxBattleBase(player) {
    const healthy = player.team.filter(e => !e.ko);
    return healthy.length ? Math.max(...healthy.map(e => battleBase(player, e))) : 0;
  }
  // Battle totals: Attack Strength + evolution bonus + Attack Bonus cards + one die.
  function battleTotal(base, bonus, die) { return base + bonus + die; }
  // Rival Masters use their own bonus chart: Attack Strength + die + the bonus for that die.
  function rivalTotal(rival, die) { return rival.attackStrength + die + rival.bonus[die - 1]; }
  // Higher total wins. Equal totals are a tie and both dice reroll.
  function battleOutcome(aTotal, bTotal) { return aTotal === bTotal ? 'tie' : (aTotal > bTotal ? 'a' : 'b'); }
  // Lowest starter Power Points moves first. Equal values break the tie with the given random number.
  function turnOrder(players, rng = Math.random) {
    return players
      .map(p => ({ p, pp: chip(p.starterId).pp, tie: rng() }))
      .sort((a, b) => (a.pp - b.pp) || (a.tie - b.tie))
      .map(x => x.p);
  }

  const api = {
    GAME_LENGTHS,
    healthyPP, hasHealthy, hasKO, meetsPPGoal,
    evoBonus, battleBase, maxBattleBase,
    battleTotal, rivalTotal, battleOutcome, turnOrder,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PMT_RULES = api;
})(typeof window !== 'undefined' ? window : globalThis);
