// Rule tests for battles, evolution and Power Points.
// Run with: node tests/rules.cjs
// Loads the same rules.js and data.js that the browser game loads.
const path = require('node:path');
const assert = require('node:assert/strict');

global.window = {};
require(path.join(__dirname, '..', 'data.js'));
const rules = require(path.join(__dirname, '..', 'rules.js'));
const DATA = global.window.PMT_DATA;

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ok - ${name}`);
}
function player(chipIds, koIndexes = []) {
  return { team: chipIds.map((chipId, i) => ({ uid: i + 1, chipId, ko: koIndexes.includes(i) })) };
}
function chip(chipId) {
  const c = DATA.CHIPS.find(x => x.num === chipId);
  if (!c) throw new Error(`No chip ${chipId} in data.js`);
  return c;
}
function fixedRng(values) {
  let i = 0;
  return () => values[i++];
}

console.log('Power Points');
test('healthyPP adds the Power Points of healthy team members only', () => {
  // Pikachu 3 + Bulbasaur 4 + Squirtle 5 = 12; Bulbasaur is knocked out.
  const p = player(['025', '001', '007'], [1]);
  assert.equal(rules.healthyPP(p), 8);
});
test('healthyPP is 0 when every Pokémon is knocked out', () => {
  const p = player(['025', '001'], [0, 1]);
  assert.equal(rules.healthyPP(p), 0);
  assert.equal(rules.hasHealthy(p), false);
  assert.equal(rules.hasKO(p), true);
});
test('a team with a healthy member counts as able to fight', () => {
  const p = player(['025', '001'], [1]);
  assert.equal(rules.hasHealthy(p), true);
  assert.equal(rules.hasKO(p), true);
});
test('meetsPPGoal is true at the goal and false one Power Point short', () => {
  assert.equal(rules.meetsPPGoal(player(['026', '002', '003']), 20), true); // 6 + 7 + 7 = 20
  assert.equal(rules.meetsPPGoal(player(['026', '002']), 20), false); // 6 + 7 = 13
  assert.equal(rules.meetsPPGoal(player(['001', '004', '007', '025', '035']), 19), true); // 4+4+5+3+3 = 19
  assert.equal(rules.meetsPPGoal(player(['001', '004', '007', '025', '035']), 20), false);
  assert.equal(rules.meetsPPGoal(player([]), 0), true);
  assert.equal(rules.meetsPPGoal(player([]), 1), false);
});
test('Classic game keeps the 20 Power Point goal and all 5 Rival Masters', () => {
  assert.equal(rules.GAME_LENGTHS.classic.ppGoal, 20);
  assert.deepEqual(rules.GAME_LENGTHS.classic.rivalIds, ['lorelei', 'bruno', 'agatha', 'lance', 'gary']);
});
test('shorter games use 10 and 15 Power Point goals with fewer Rival Masters', () => {
  assert.equal(rules.GAME_LENGTHS.short.ppGoal, 10);
  assert.equal(rules.GAME_LENGTHS.short.rivalIds.length, 3);
  assert.equal(rules.GAME_LENGTHS.medium.ppGoal, 15);
  assert.equal(rules.GAME_LENGTHS.medium.rivalIds.length, 4);
});
test('turn order puts the lowest starter Power Points first', () => {
  // Charmander 4, Pikachu 3, Squirtle 5.
  const players = [
    { id: 0, starterId: '004' },
    { id: 1, starterId: '025' },
    { id: 2, starterId: '007' },
  ];
  const order = rules.turnOrder(players, fixedRng([0.9, 0.8, 0.7]));
  assert.deepEqual(order.map(p => p.id), [1, 0, 2]);
});
test('turn order breaks a Power Point tie with the random number', () => {
  const players = [
    { id: 0, starterId: '001' }, // Bulbasaur 4 PP
    { id: 1, starterId: '004' }, // Charmander 4 PP
    { id: 2, starterId: '025' }, // Pikachu 3 PP
  ];
  const order = rules.turnOrder(players, fixedRng([0.9, 0.1, 0.5]));
  assert.deepEqual(order.map(p => p.id), [2, 1, 0]);
});

console.log('Evolution');
test('a complete 2-stage set gives only the evolved form +3 Attack', () => {
  const p = player(['025', '026']); // Pikachu + Raichu
  assert.equal(rules.evoBonus(p, '026'), 3); // Raichu: 6 + 3 = 9
  assert.equal(rules.evoBonus(p, '025'), 0); // Pikachu gets no bonus
});
test('a 2-stage set is worth nothing until both members are in the team', () => {
  assert.equal(rules.evoBonus(player(['026']), '026'), 0);
  assert.equal(rules.evoBonus(player(['025', '001']), '026'), 0);
});
test('a complete 3-stage set gives only the final form +5 Attack', () => {
  const p = player(['001', '002', '003']); // Bulbasaur, Ivysaur, Venusaur
  assert.equal(rules.evoBonus(p, '003'), 5);
  assert.equal(rules.evoBonus(p, '002'), 0);
  assert.equal(rules.evoBonus(p, '001'), 0);
});
test('a 3-stage set is worth nothing when the middle form is missing', () => {
  assert.equal(rules.evoBonus(player(['001', '003']), '003'), 0);
});
test('each Eevee evolution is its own 2-stage set', () => {
  assert.equal(rules.evoBonus(player(['133', '134']), '134'), 3);
  assert.equal(rules.evoBonus(player(['133', '135']), '135'), 3);
  assert.equal(rules.evoBonus(player(['133', '136']), '136'), 3);
  // Two evolutions together do not make a 3-stage set, and a missing one gives 0.
  assert.equal(rules.evoBonus(player(['133', '134', '135']), '134'), 3);
  assert.equal(rules.evoBonus(player(['133', '134', '135']), '136'), 0);
});
test('the evolution bonus still counts when a family member is knocked out', () => {
  const p = player(['001', '002', '003'], [0, 1]);
  assert.equal(rules.evoBonus(p, '003'), 5);
});
test('battleBase is Attack Strength plus the evolution bonus', () => {
  const p = player(['025', '026']); // Raichu 6 + 3 evolution = 9
  assert.equal(rules.battleBase(p, p.team[1]), 9);
  assert.equal(rules.battleBase(player(['026']), player(['026']).team[0]), 6);
});
test('maxBattleBase picks the strongest healthy fighter and ignores knocked-out ones', () => {
  const p = player(['001', '002', '003'], [2]); // Venusaur (8 + 5 = 13) is knocked out
  assert.equal(rules.maxBattleBase(p), 7); // Ivysaur 7, no evolution bonus for non-final forms
  assert.equal(rules.maxBattleBase(player(['003'], [0])), 0);
  assert.equal(rules.maxBattleBase(player([])), 0);
});

console.log('Battles');
test('battleTotal adds Attack base, Attack Bonus cards and the die', () => {
  assert.equal(rules.battleTotal(9, 7, 4), 20);
  assert.equal(rules.battleTotal(9, 0, 6), 15);
  assert.equal(rules.battleTotal(chip('026').strength + 3, 0, 1), 10);
});
test('higher total wins and equal totals are a tie to reroll', () => {
  assert.equal(rules.battleOutcome(21, 20), 'a');
  assert.equal(rules.battleOutcome(20, 21), 'b');
  assert.equal(rules.battleOutcome(20, 20), 'tie');
})
test('a Rival Master total uses Attack Strength, the die and the bonus for that die', () => {
  const gary = { attackStrength: 15, bonus: [6, 7, 8, 7, 8, 6] };
  assert.equal(rules.rivalTotal(gary, 1), 22); // 15 + 1 + 6
  assert.equal(rules.rivalTotal(gary, 3), 26); // 15 + 3 + 8
  assert.equal(rules.rivalTotal(gary, 6), 27); // 15 + 6 + 6
});
test('the Final Battle is won only with a higher total', () => {
  // Tie at the Final Battle is a reroll, not a win. A lower total loses.
  assert.equal(rules.battleOutcome(26, 26), 'tie');
  assert.equal(rules.battleOutcome(27, 26), 'a');
  assert.equal(rules.battleOutcome(25, 26), 'b');
});
test('a battle total can reach the expected best case', () => {
  // Raichu with Pikachu (ATK 9), two Attack Bonus cards (5 + 4 = 9), and a roll of 6.
  const p = player(['025', '026']);
  const total = rules.battleTotal(rules.battleBase(p, p.team[1]), 5 + 4, 6);
  assert.equal(total, 24);
});

console.log(`Rule tests passed: ${passed} checks for Power Points, evolution and battles.`);
