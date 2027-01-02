/* Battle module: trainer battles, Final Battles and the computer rival's battle choices.
   Loads after rules.js. game.js creates it with a shared runtime (window.PMT_BATTLES). */
(function (root) {
  'use strict';

  const { healthyPP, hasHealthy, evoBonus, battleBase, maxBattleBase, battleTotal, rivalTotal, battleOutcome } = root.PMT_RULES;

  function create(rt) {
    function aiPickRevive(p) {
      const kos = p.team.filter(e => e.ko);
      return kos.slice().sort((a, b) => rt.getChip(b.chipId).pp - rt.getChip(a.chipId).pp || rt.getChip(b.chipId).strength - rt.getChip(a.chipId).strength)[0] || null;
    }
    function aiBestHealthyName(p) {
      const healthy = p.team.filter(e => !e.ko);
      if (!healthy.length) return 'no fighter';
      const best = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a))[0];
      return rt.getChip(best.chipId).name;
    }
    function bonusSum(keys) { return keys.reduce((s, k) => s + rt.ITEM_DEFS[k].value, 0); }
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
      const entry = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a) || rt.getChip(b.chipId).pp - rt.getChip(a.chipId).pp)[0];
      const myBase = battleBase(p, entry);
      const foeBase = maxBattleBase(foe);
      const style = rt.aiTuning().bonusUse;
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
      const entry = healthy.slice().sort((a, b) => battleBase(p, b) - battleBase(p, a) || rt.getChip(b.chipId).pp - rt.getChip(a.chipId).pp)[0];
      return { entry, bonuses: pickTopBonuses(p, rt.aiTuning().finalBonus) };
    }
    function aiUsesDoll(defender, attacker) {
      if (defender.items.doll <= 0) return false;
      return maxBattleBase(defender) < maxBattleBase(attacker) && Math.random() < rt.aiTuning().dollChance;
    }

    // ------------------------------------------------------------------ battles

    function fighterMonHTML(p, entry) {
      const chip = rt.getChip(entry.chipId);
      const evo = evoBonus(p, entry.chipId);
      return `<span class="mon-dot c-${chip.color}">${rt.esc(rt.monLetter(chip))}</span>
        <span class="fighter-mon-copy"><b>${rt.esc(chip.name)}</b><small>${rt.esc(chip.attack)} · ATK ${chip.strength}${evo ? ` +${evo} evolution` : ''} = ${chip.strength + evo}</small></span>`;
    }

    function humanBattleModal({ h, foe = null, kind = 'trainer', rival = null, attacker = null, defender = null, opts = {} }) {
      return new Promise(resolve => {
        const isFinal = kind === 'final';
        const humanIsAttacker = isFinal ? true : attacker.id === h.id;
        const healthy = h.team.filter(e => !e.ko);
        const foeLoadout = isFinal ? null : aiChooseLoadout(foe, h);
        if (!healthy.length || (!isFinal && !foeLoadout)) { resolve({ cancelled: true }); return; }

        const kicker = isFinal ? 'Indigo Plateau · Final Battle' : (opts.context === 'event' ? "Let's Fight! · Trainer battle" : (humanIsAttacker ? 'Passing battle' : 'Trainer battle'));
        const title = isFinal ? `Face ${rt.esc(rival.name)}!` : (humanIsAttacker ? `Challenge ${rt.esc(foe.name)}` : `${rt.esc(foe.name)} challenges you!`);
        const lead = isFinal
          ? `${rt.esc(rival.name)} sends out <strong>${rt.esc(rival.mon)}</strong> (Attack Strength ${rival.attackStrength}). Choose a healthy Pokémon and up to two Attack Bonus cards. Ties are rerolled; win this battle and you become the Pokémon Master.`
          : (humanIsAttacker
            ? `Pick a healthy Pokémon and up to two Attack Bonus cards. <strong>${rt.esc(foe.name)}</strong> chooses in secret. Higher total wins; ties reroll.`
            : `Pick a healthy Pokémon and up to two Attack Bonus cards. Your opponent has already chosen in secret. Higher total wins; ties reroll.`);

        let humanEntry = healthy.length === 1 ? healthy[0] : null;
        let selectedBonuses = [];
        let stage = 'choose';
        let tieCount = 0;

        const foeSideHTML = isFinal
          ? `<div class="fighter-head"><span class="fighter-dot" style="--player:#8a5bd6">★</span><div><b>${rt.esc(rival.name)}</b><small>Pokémon Master</small></div></div>
             <div class="fighter-mon" style="background:#1b3358;border-color:#1b3358;"><span class="mon-dot" style="background:radial-gradient(circle at 32% 28%,#e0d0ff,#7b55c9 65%,#4a2c92)">${rt.esc(rival.mon[0])}</span><span class="fighter-mon-copy"><b style="color:#fff4da">${rt.esc(rival.mon)}</b><small style="color:#c6d5e8">Attack Strength ${rival.attackStrength}</small></span></div>
             <span class="rival-tag">Rival card</span>
             <div class="rival-chart">${rival.bonus.map((b, i) => `<span class="chart-cell"><i>${i + 1}</i>+${b}</span>`).join('')}</div>
             <p class="rival-hint">The Master's Attack Bonus comes from their own die roll: ${rival.bonus.map((b, i) => `${i + 1}→+${b}`).join(', ')}. Masters cannot use Item Cards.</p>`
          : `<div class="fighter-head"><span class="fighter-dot" style="--player:${foe.color}">${rt.esc(foe.letter)}</span><div><b>${rt.esc(foe.name)}</b><small>Opponent</small></div></div>
             <div class="fighter-mon" id="battleFoeMon"><span class="mon-back">?</span><span class="fighter-mon-copy"><b>Hidden until the roll</b><small>Your opponent has picked a healthy Pokémon and up to two Attack Bonus cards.</small></span></div>
             <p class="foe-note" id="battleFoeNote">${rt.esc(foe.name)} has ${healthyPP(foe)} PP and ${rt.itemTotal(foe)} item${rt.itemTotal(foe) === 1 ? '' : 's'} in the satchel.</p>`;

        const baseHTML = () => `<span class="modal-kicker">${kicker}</span>
          <h2 class="modal-title">${title}</h2>
          <p class="modal-lead">${lead}</p>
          <div class="battle-board">
            <section class="fighter fighter--you">
              <div class="fighter-head"><span class="fighter-dot" style="--player:${h.color}">${rt.esc(h.letter)}</span><div><b>${rt.esc(h.name)} · You</b><small>Your fighter</small></div></div>
              <div class="fighter-mon" id="battleYourMon"></div>
              <ul class="fighter-team" id="battleYourTeam" aria-label="Healthy Pokémon">
                ${healthy.map(e => {
                  const s = rt.getChip(e.chipId);
                  const evo = evoBonus(h, e.chipId);
                  return `<li><button type="button" data-uid="${e.uid}"><span class="mon-dot c-${s.color}">${rt.esc(rt.monLetter(s))}</span><span class="ft-name">${rt.esc(s.name)}</span><span class="ft-stat">ATK ${s.strength + evo}${evo ? ` (+${evo})` : ''}</span></button></li>`;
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
              <div class="roll-box"><span>Your roll</span><div class="big-die is-waiting" id="battleYouDie">${rt.pipHTML(1)}</div></div>
              <div class="roll-box"><span>${isFinal ? 'Master roll' : 'Opponent roll'}</span><div class="big-die is-waiting" id="battleFoeDie">${rt.pipHTML(1)}</div></div>
            </div>
            <div class="battle-readout" id="battleReadout"></div>
          </div>
          <div class="battle-result" id="battleResult" hidden></div>
          <div class="modal-actions" id="battleActions"><button type="button" class="btn btn-primary btn-lilita" id="battleRollBtn" disabled>Roll dice</button></div>`;

        function refreshBonusArea() {
          const chipsEl = rt.$('#battleBonusChips');
          const selEl = rt.$('#battleBonusSelected');
          if (!chipsEl || !selEl) return;
          if (stage !== 'choose') {
            chipsEl.innerHTML = '';
            selEl.innerHTML = selectedBonuses.length ? `Used: <strong>${selectedBonuses.map(k => rt.ITEM_DEFS[k].short).join(' + ')}</strong> (+${bonusSum(selectedBonuses)})` : 'No Attack Bonus cards used.';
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
            return `<button type="button" class="bonus-chip${picked > 0 ? ' is-picked' : ''}" data-bonus="${k}" ${disabled ? 'disabled' : ''}>${rt.ITEM_DEFS[k].short}${owned > 1 ? ` ×${owned}` : ''}</button>`;
          }).join('');
          rt.$$('[data-bonus]', chipsEl).forEach(btn => btn.addEventListener('click', () => {
            if (stage !== 'choose' || selectedBonuses.length >= 2) return;
            const k = btn.dataset.bonus;
            if (selectedBonuses.filter(x => x === k).length >= h.items[k]) return;
            selectedBonuses.push(k);
            refreshBonusArea();
            updateRollButton();
            updateReadoutPreview();
          }));
          selEl.innerHTML = selectedBonuses.length
            ? `Selected: ${selectedBonuses.map((k, i) => `<strong>${rt.ITEM_DEFS[k].short}</strong><button type="button" class="bonus-remove" data-remove="${i}" aria-label="Remove ${rt.ITEM_DEFS[k].short}">×</button>`).join(' ')} <span>· +${bonusSum(selectedBonuses)} total</span>`
            : 'No bonus cards selected.';
          rt.$$('[data-remove]', selEl).forEach(btn => btn.addEventListener('click', () => {
            selectedBonuses.splice(Number(btn.dataset.remove), 1);
            refreshBonusArea();
            updateRollButton();
            updateReadoutPreview();
          }));
        }

        function updateRollButton() {
          const btn = rt.$('#battleRollBtn');
          if (!btn) return;
          btn.disabled = !(stage === 'choose' && humanEntry);
        }

        function updateReadoutPreview() {
          if (stage !== 'choose') return;
          const el = rt.$('#battleReadout');
          if (!el) return;
          if (!humanEntry) { el.innerHTML = 'Choose a healthy Pokémon to begin.'; return; }
          const chip = rt.getChip(humanEntry.chipId);
          const evo = evoBonus(h, humanEntry.chipId);
          const b = bonusSum(selectedBonuses);
          el.innerHTML = `<span class="tag tag-you">You</span><strong>${rt.esc(chip.name)}</strong> · Attack ${chip.strength + evo}${evo ? ` (${chip.strength} + ${evo} evolution)` : ''} + die${b ? ` + bonus ${b}` : ''}. ${isFinal ? 'Beat the Master’s total to win the game.' : 'Higher total wins; ties reroll.'}`;
        }

        function refreshHumanSide() {
          const monEl = rt.$('#battleYourMon');
          if (!monEl) return;
          if (humanEntry) {
            monEl.className = 'fighter-mon';
            monEl.innerHTML = fighterMonHTML(h, humanEntry);
          } else {
            monEl.className = 'fighter-mon is-empty';
            monEl.textContent = 'Choose a healthy Pokémon below.';
          }
          rt.$$('#battleYourTeam button').forEach(b => {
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
            return `<span class="tag tag-you">You</span><strong>${rt.esc(rt.getChip(humanEntry.chipId).name)}: ${hTotal}</strong> <span style="color:#7b8799">(base ${battleBase(h, humanEntry)} + die ${hRoll})</span><br><span class="tag tag-foe">${rt.esc(rival.name)}</span><strong>${rt.esc(rival.mon)}: ${fTotal}</strong> <span style="color:#7b8799">(ATK ${rival.attackStrength} + die ${fRoll} + bonus ${rival.bonus[fRoll - 1]})</span>`;
          }
          return `<span class="tag tag-you">You</span><strong>${rt.esc(rt.getChip(humanEntry.chipId).name)}: ${hTotal}</strong> <span style="color:#7b8799">(base ${battleBase(h, humanEntry)} + bonus ${bonusSum(selectedBonuses)} + die ${hRoll})</span><br><span class="tag tag-foe">${rt.esc(foe.name)}</span><strong>${rt.esc(rt.getChip(foeLoadout.entry.chipId).name)}: ${fTotal}</strong> <span style="color:#7b8799">(base ${battleBase(foe, foeLoadout.entry)} + bonus ${bonusSum(foeLoadout.bonuses)} + die ${fRoll})</span>`;
        }

        async function startBattleRoll() {
          if (stage !== 'choose' || !humanEntry) return;
          stage = 'rolling';
          refreshHumanSide();
          const rollBtn = rt.$('#battleRollBtn');
          if (rollBtn) rollBtn.disabled = true;
          if (!isFinal) {
            consumeBonuses(foe, foeLoadout.bonuses);
            const fm = rt.$('#battleFoeMon');
            const fn = rt.$('#battleFoeNote');
            if (fm) { fm.className = 'fighter-mon'; fm.innerHTML = fighterMonHTML(foe, foeLoadout.entry); }
            if (fn) fn.textContent = foeLoadout.bonuses.length ? `Attack Bonus used: ${foeLoadout.bonuses.map(k => rt.ITEM_DEFS[k].short).join(', ')}.` : 'No Attack Bonus cards used.';
          }
          consumeBonuses(h, selectedBonuses);
          const youEl = rt.$('#battleYouDie');
          const foeEl = rt.$('#battleFoeDie');
          if (youEl) youEl.classList.remove('is-waiting');
          if (foeEl) foeEl.classList.remove('is-waiting');
          const rd = rt.$('#battleReadout');
          let hRoll, fRoll, hTotal, fTotal;
          while (true) {
            hRoll = rt.d6(); fRoll = rt.d6();
            hTotal = battleTotal(battleBase(h, humanEntry), bonusSum(selectedBonuses), hRoll);
            fTotal = isFinal ? rivalTotal(rival, fRoll) : battleTotal(battleBase(foe, foeLoadout.entry), bonusSum(foeLoadout.bonuses), fRoll);
            await Promise.all([rt.animateDieEl(youEl, hRoll, 560), rt.animateDieEl(foeEl, fRoll, 520)]);
            if (rd) rd.innerHTML = totalsHTML(hRoll, hTotal, fRoll, fTotal);
            if (battleOutcome(hTotal, fTotal) !== 'tie') break;
            tieCount++;
            if (rd) rd.innerHTML += `<br><strong>Tie at ${hTotal}!</strong> Rerolling both dice…`;
            await rt.sleep(820);
          }
          stage = 'result';
          const humanWon = battleOutcome(hTotal, fTotal) === 'a';
          const resEl = rt.$('#battleResult');
          if (resEl) {
            resEl.hidden = false;
            resEl.className = `battle-result${humanWon ? '' : ' is-loss'}${isFinal && humanWon ? ' is-champion' : ''}`;
            if (isFinal) {
              resEl.innerHTML = humanWon
                ? `<b>You defeated ${rt.esc(rival.name)}'s ${rt.esc(rival.mon)}!</b><small>You rolled ${hRoll} (total ${hTotal}); ${rt.esc(rival.name)} rolled ${fRoll} (total ${fTotal}). You are the Pokémon Master!</small>`
                : `<b>${rt.esc(rival.name)} and ${rt.esc(rival.mon)} win this round.</b><small>You rolled ${hRoll} (total ${hTotal}); ${rt.esc(rival.name)} rolled ${fRoll} (total ${fTotal}). Your ${rt.esc(rt.getChip(humanEntry.chipId).name)} is knocked out and you return to Cinnabar Island.</small>`;
            } else {
              const hName = rt.esc(rt.getChip(humanEntry.chipId).name);
              const fName = rt.esc(rt.getChip(foeLoadout.entry.chipId).name);
              resEl.innerHTML = humanWon
                ? `<b>You win the battle!</b><small>${hName} ${hTotal} vs ${fName} ${fTotal}. ${fName} is knocked out, and you take up to 2 random Item Cards.</small>`
                : `<b>${rt.esc(foe.name)} wins the battle.</b><small>${fName} ${fTotal} vs ${hName} ${hTotal}. Your ${hName} is knocked out, and ${rt.esc(foe.name)} takes up to 2 random Item Cards.</small>`;
            }
          }
          const actions = rt.$('#battleActions');
          if (actions) {
            actions.innerHTML = `<button type="button" class="btn btn-primary btn-lilita" id="battleDone">Continue</button>`;
            const done = rt.$('#battleDone');
            if (done) {
              done.focus({ preventScroll: true });
              done.addEventListener('click', () => {
                if (stage !== 'result') return;
                rt.closeModal();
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

        rt.openModal(baseHTML(), { cardClass: 'modal-battle', esc: null, animate: true });
        rt.$$('#battleYourTeam button').forEach(btn => btn.addEventListener('click', () => {
          if (stage !== 'choose') return;
          const entry = h.team.find(e => e.uid === Number(btn.dataset.uid));
          if (!entry || entry.ko) return;
          humanEntry = entry;
          refreshHumanSide();
        }));
        const rollBtn = rt.$('#battleRollBtn');
        if (rollBtn) rollBtn.addEventListener('click', startBattleRoll);
        refreshHumanSide();
      });
    }

    function applyTrainerBattle(result, attacker, defender) {
      const winner = rt.state.players.find(p => p.id === result.winnerId);
      if (!winner) return;
      const loser = winner.id === attacker.id ? defender : attacker;
      const winEntry = winner.id === attacker.id ? result.attackerEntry : result.defenderEntry;
      const loseEntry = winner.id === attacker.id ? result.defenderEntry : result.attackerEntry;
      if (!winEntry || !loseEntry) return;
      loseEntry.ko = true;
      winner.stats.battlesWon++;
      const wc = rt.getChip(winEntry.chipId);
      const lc = rt.getChip(loseEntry.chipId);
      if (winner.isHuman && rt.isSolo()) rt.addLog(`Your ${wc.name} won the battle! ${loser.name}'s ${lc.name} is knocked out.`, 'good');
      else if (loser.isHuman && rt.isSolo()) rt.addLog(`${winner.name}'s ${wc.name} beat your ${lc.name}. Your ${lc.name} is knocked out.`, 'bad');
      else rt.addLog(`${winner.name}'s ${wc.name} beat ${loser.name}'s ${lc.name}. ${lc.name} is knocked out.`, winner.isHuman ? 'good' : 'muted');
      rt.stealItems(winner, loser, 2);
    }

    function simulateTrainerBattle(attacker, defender) {
      const aLoad = aiChooseLoadout(attacker, defender);
      const dLoad = aiChooseLoadout(defender, attacker);
      if (!aLoad || !dLoad) return { cancelled: true };
      consumeBonuses(attacker, aLoad.bonuses);
      consumeBonuses(defender, dLoad.bonuses);
      const aBase = battleBase(attacker, aLoad.entry);
      const aBonus = bonusSum(aLoad.bonuses);
      const dBase = battleBase(defender, dLoad.entry);
      const dBonus = bonusSum(dLoad.bonuses);
      let aRoll, dRoll, aTotal, dTotal;
      do {
        aRoll = rt.d6(); dRoll = rt.d6();
        aTotal = battleTotal(aBase, aBonus, aRoll); dTotal = battleTotal(dBase, dBonus, dRoll);
      } while (battleOutcome(aTotal, dTotal) === 'tie');
      const aWins = battleOutcome(aTotal, dTotal) === 'a';
      rt.addLog(`${attacker.name} rolled ${aRoll} (total ${aTotal}); ${defender.name} rolled ${dRoll} (total ${dTotal}).`, 'muted');
      return {
        winnerId: aWins ? attacker.id : defender.id,
        attackerEntry: aLoad.entry, defenderEntry: dLoad.entry,
        attackerBonus: aLoad.bonuses, defenderBonus: dLoad.bonuses,
        attackerRoll: aRoll, defenderRoll: dRoll, attackerTotal: aTotal, defenderTotal: dTotal,
      };
    }

    async function runTrainerBattle(attacker, defender, opts, run) {
      if (!hasHealthy(attacker) || !hasHealthy(defender)) return { cancelled: true };
      const shared = rt.humanCount() > 1;
      const c = rt.cur();
      let deviceId = c ? c.id : null;
      const passTo = async (target, html) => {
        if (!shared || deviceId === target.id) return true;
        await rt.infoModal({
          kicker: 'Pass the device',
          title: `Give the device to ${rt.esc(target.name)}`,
          html,
          button: `I'm ${rt.esc(target.name)} — ready`,
        });
        deviceId = target.id;
        return rt.alive(run);
      };
      if (shared && defender.isHuman && !attacker.isHuman) {
        const ok = await passTo(defender, `<p class="modal-lead"><strong>${rt.esc(attacker.name)}</strong> challenges <strong>${rt.esc(defender.name)}</strong> to a battle. Hand the device to <strong>${rt.esc(defender.name)}</strong>.</p>`);
        if (!ok) return { cancelled: true };
      }
      // AI defender may stop the battle with a Poké Doll before any dice are rolled.
      if (!defender.isHuman && defender.items.doll > 0 && aiUsesDoll(defender, attacker)) {
        defender.items.doll--;
        rt.addLog(`${defender.name} used a Poké Doll and stopped the battle.`, 'muted');
        rt.renderAll();
        if (attacker.isHuman) {
          await rt.infoModal({
            kicker: 'Poké Doll',
            title: 'The battle is called off!',
            html: `<p class="modal-lead"><strong>${rt.esc(defender.name)}</strong> used a Poké Doll. ${shared ? `${rt.esc(attacker.name)}'s` : 'Your'} challenge ends before any dice are rolled.</p>`,
            button: 'Continue',
          });
          if (!rt.alive(run)) return { cancelled: true };
        }
        return { cancelled: true };
      }
      // Human defender with a Poké Doll may choose to stop the fight.
      if (defender.isHuman && defender.items.doll > 0) {
        const ok = await passTo(defender, `<p class="modal-lead"><strong>${rt.esc(attacker.name)}</strong> challenges <strong>${rt.esc(defender.name)}</strong> to a battle. Hand the device to <strong>${rt.esc(defender.name)}</strong>.</p>`);
        if (!ok) return { cancelled: true };
        const choice = await rt.promptChoice({
          kicker: 'Trainer battle',
          title: `${rt.esc(attacker.name)} challenges you!`,
          lead: `<strong>${rt.esc(attacker.name)}</strong> wants to battle. You can fight back, or stop the fight with a Poké Doll before any dice are rolled.`,
          options: [
            { value: 'fight', label: 'Battle', sub: 'Choose a healthy Pokémon and up to two Attack Bonus cards.', side: 'Accept' },
            { value: 'doll', label: 'Use a Poké Doll', sub: 'Stop the battle before it starts. One Poké Doll is used up.', side: `×${defender.items.doll} left`, quiet: true },
          ],
        });
        if (!rt.alive(run)) return { cancelled: true };
        if (choice === 'doll') {
          defender.items.doll--;
          rt.addLog(`${rt.actor(defender)} used a Poké Doll to stop ${rt.actorPoss(attacker)} challenge.`, 'muted');
          rt.renderAll();
          return { cancelled: true };
        }
      }
      let result;
      if (attacker.isHuman && defender.isHuman) {
        const ok = await passTo(attacker, `<p class="modal-lead"><strong>${rt.esc(defender.name)}</strong> wants to battle. Hand the device to <strong>${rt.esc(attacker.name)}</strong> to pick a fighter in secret.</p>`);
        if (!ok) return { cancelled: true };
        result = await localBattleModal(attacker, defender, opts);
        if (!rt.alive(run)) return { cancelled: true };
      } else if (attacker.isHuman || defender.isHuman) {
        const h = attacker.isHuman ? attacker : defender;
        const foe = attacker.isHuman ? defender : attacker;
        result = await humanBattleModal({ h, foe, kind: 'trainer', attacker, defender, opts });
        if (!rt.alive(run)) return { cancelled: true };
      } else {
        result = simulateTrainerBattle(attacker, defender);
      }
      if (!result || result.cancelled) { rt.renderAll(); return result || { cancelled: true }; }
      applyTrainerBattle(result, attacker, defender);
      rt.renderAll();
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
              <div class="fighter-head"><span class="fighter-dot" style="--player:${player.color}">${rt.esc(player.letter)}</span><div><b>${rt.esc(player.name)}</b><small>Choose in secret</small></div></div>
              <div class="fighter-mon" id="pickMon"></div>
              <ul class="fighter-team" id="pickTeam" aria-label="Healthy Pokémon">
                ${healthy.map(e => {
                  const s = rt.getChip(e.chipId);
                  const evo = evoBonus(player, e.chipId);
                  return `<li><button type="button" data-uid="${e.uid}"><span class="mon-dot c-${s.color}">${rt.esc(rt.monLetter(s))}</span><span class="ft-name">${rt.esc(s.name)}</span><span class="ft-stat">ATK ${s.strength + evo}${evo ? ` (+${evo})` : ''}</span></button></li>`;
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
        rt.openModal(html, { cardClass: 'modal-battle', esc: null });
        function refresh() {
          const monEl = rt.$('#pickMon');
          if (monEl) {
            if (entry) { monEl.className = 'fighter-mon'; monEl.innerHTML = fighterMonHTML(player, entry); }
            else { monEl.className = 'fighter-mon is-empty'; monEl.textContent = 'Choose a healthy Pokémon below.'; }
          }
          rt.$$('#pickTeam button').forEach(b => {
            b.classList.toggle('is-selected', !!entry && Number(b.dataset.uid) === entry.uid);
          });
          const chipsEl = rt.$('#pickBonusChips');
          const selEl = rt.$('#pickBonusSelected');
          if (chipsEl && selEl) {
            const avail = ['atk5', 'atk4', 'atk3', 'atk2', 'atk1'].filter(k => player.items[k] > 0);
            if (!avail.length) {
              chipsEl.innerHTML = '<span class="bonus-empty">No Attack Bonus cards in the satchel. You can still battle without them.</span>';
            } else {
              chipsEl.innerHTML = avail.map(k => {
                const owned = player.items[k];
                const picked = selected.filter(x => x === k).length;
                const disabled = picked >= owned || selected.length >= 2;
                return `<button type="button" class="bonus-chip${picked > 0 ? ' is-picked' : ''}" data-bonus="${k}" ${disabled ? 'disabled' : ''}>${rt.ITEM_DEFS[k].short}${owned > 1 ? ` ×${owned}` : ''}</button>`;
              }).join('');
              rt.$$('[data-bonus]', chipsEl).forEach(btn => btn.addEventListener('click', () => {
                if (selected.length >= 2) return;
                const k = btn.dataset.bonus;
                if (selected.filter(x => x === k).length >= player.items[k]) return;
                selected.push(k);
                refresh();
              }));
            }
            selEl.innerHTML = selected.length
              ? `Selected: ${selected.map((k, i) => `<strong>${rt.ITEM_DEFS[k].short}</strong><button type="button" class="bonus-remove" data-remove="${i}" aria-label="Remove ${rt.ITEM_DEFS[k].short}">×</button>`).join(' ')} <span>· +${bonusSum(selected)} total</span>`
              : 'No bonus cards selected.';
            rt.$$('[data-remove]', selEl).forEach(btn => btn.addEventListener('click', () => {
              selected.splice(Number(btn.dataset.remove), 1);
              refresh();
            }));
          }
          const confirmBtn = rt.$('#pickConfirm');
          if (confirmBtn) confirmBtn.disabled = !entry;
        }
        rt.$$('#pickTeam button').forEach(btn => btn.addEventListener('click', () => {
          const e = player.team.find(x => x.uid === Number(btn.dataset.uid));
          if (!e || e.ko) return;
          entry = e;
          refresh();
        }));
        const confirmBtn = rt.$('#pickConfirm');
        if (confirmBtn) confirmBtn.addEventListener('click', () => {
          if (!entry) return;
          const result = { entry, bonuses: selected.slice() };
          rt.closeModal();
          resolve(result);
        });
        refresh();
      });
    }

    function localBattleModal(attacker, defender, opts = {}) {
      const run = rt.state.runId;
      return (async () => {
        const kicker = opts.context === 'event' ? "Let's Fight! · Trainer battle" : 'Passing battle';
        const aLoad = await pickFighterModal(attacker, {
          kicker, title: `${rt.esc(attacker.name)}, pick your fighter`,
          lead: `Choose a healthy Pokémon and up to two Attack Bonus cards. Choose in secret — ${rt.esc(defender.name)} picks after you. Higher total wins; ties reroll.`,
        });
        if (!rt.alive(run) || !aLoad) return { cancelled: true };
        await rt.infoModal({
          kicker: 'Pass the device',
          title: `Give the device to ${rt.esc(defender.name)}`,
          html: `<p class="modal-lead"><strong>${rt.esc(attacker.name)}</strong> has locked in a fighter and Attack Bonus cards in secret. Hand the device to <strong>${rt.esc(defender.name)}</strong>.</p>`,
          button: `I'm ${rt.esc(defender.name)} — ready`,
        });
        if (!rt.alive(run)) return { cancelled: true };
        const dLoad = await pickFighterModal(defender, {
          kicker, title: `${rt.esc(defender.name)}, pick your fighter`,
          lead: `${rt.esc(attacker.name)} has already chosen in secret. Choose a healthy Pokémon and up to two Attack Bonus cards. Higher total wins; ties reroll.`,
        });
        if (!rt.alive(run) || !dLoad) return { cancelled: true };
        return new Promise(resolve => {
          consumeBonuses(attacker, aLoad.bonuses);
          consumeBonuses(defender, dLoad.bonuses);
          const aBase = battleBase(attacker, aLoad.entry);
          const aBonus = bonusSum(aLoad.bonuses);
          const dBase = battleBase(defender, dLoad.entry);
          const dBonus = bonusSum(dLoad.bonuses);
          const bonusLine = load => (load.bonuses.length ? `Attack Bonus used: ${load.bonuses.map(k => rt.ITEM_DEFS[k].short).join(', ')}.` : 'No Attack Bonus cards used.');
          const html = `<span class="modal-kicker">${kicker}</span>
            <h2 class="modal-title">${rt.esc(attacker.name)} vs ${rt.esc(defender.name)}</h2>
            <p class="modal-lead">Both fighters are locked in. Roll the dice — higher total wins; ties reroll.</p>
            <div class="battle-board">
              <section class="fighter fighter--you">
                <div class="fighter-head"><span class="fighter-dot" style="--player:${attacker.color}">${rt.esc(attacker.letter)}</span><div><b>${rt.esc(attacker.name)}</b><small>Attacker</small></div></div>
                <div class="fighter-mon">${fighterMonHTML(attacker, aLoad.entry)}</div>
                <p class="foe-note">${bonusLine(aLoad)}</p>
              </section>
              <div class="battle-vs" aria-hidden="true"><span>VS</span></div>
              <section class="fighter fighter--foe">
                <div class="fighter-head"><span class="fighter-dot" style="--player:${defender.color}">${rt.esc(defender.letter)}</span><div><b>${rt.esc(defender.name)}</b><small>Defender</small></div></div>
                <div class="fighter-mon">${fighterMonHTML(defender, dLoad.entry)}</div>
                <p class="foe-note">${bonusLine(dLoad)}</p>
              </section>
            </div>
            <div class="battle-roll-panel">
              <div class="battle-dice-pair">
                <div class="roll-box"><span>${rt.esc(attacker.name)}'s roll</span><div class="big-die is-waiting" id="battleYouDie">${rt.pipHTML(1)}</div></div>
                <div class="roll-box"><span>${rt.esc(defender.name)}'s roll</span><div class="big-die is-waiting" id="battleFoeDie">${rt.pipHTML(1)}</div></div>
              </div>
              <div class="battle-readout" id="battleReadout"></div>
            </div>
            <div class="battle-result" id="battleResult" hidden></div>
            <div class="modal-actions" id="battleActions"><button type="button" class="btn btn-primary btn-lilita" id="battleRollBtn" data-autofocus>Roll dice</button></div>`;
          rt.openModal(html, { cardClass: 'modal-battle', esc: null });
          let stage = 'choose';
          const rollBtn = rt.$('#battleRollBtn');
          if (rollBtn) rollBtn.addEventListener('click', async () => {
            if (stage !== 'choose') return;
            stage = 'rolling';
            rollBtn.disabled = true;
            const youEl = rt.$('#battleYouDie');
            const foeEl = rt.$('#battleFoeDie');
            if (youEl) youEl.classList.remove('is-waiting');
            if (foeEl) foeEl.classList.remove('is-waiting');
            const rd = rt.$('#battleReadout');
            let aRoll, dRoll, aTotal, dTotal;
            while (true) {
              aRoll = rt.d6(); dRoll = rt.d6();
              aTotal = battleTotal(aBase, aBonus, aRoll); dTotal = battleTotal(dBase, dBonus, dRoll);
              await Promise.all([rt.animateDieEl(youEl, aRoll, 560), rt.animateDieEl(foeEl, dRoll, 520)]);
              if (rd) rd.innerHTML = `<span class="tag tag-you">${rt.esc(attacker.name)}</span><strong>${rt.esc(rt.getChip(aLoad.entry.chipId).name)}: ${aTotal}</strong> <span style="color:#7b8799">(base ${battleBase(attacker, aLoad.entry)} + bonus ${bonusSum(aLoad.bonuses)} + die ${aRoll})</span><br><span class="tag tag-foe">${rt.esc(defender.name)}</span><strong>${rt.esc(rt.getChip(dLoad.entry.chipId).name)}: ${dTotal}</strong> <span style="color:#7b8799">(base ${battleBase(defender, dLoad.entry)} + bonus ${bonusSum(dLoad.bonuses)} + die ${dRoll})</span>`;
              if (battleOutcome(aTotal, dTotal) !== 'tie') break;
              if (rd) rd.innerHTML += `<br><strong>Tie at ${aTotal}!</strong> Rerolling both dice…`;
              await rt.sleep(820);
              if (!rt.alive(run)) return;
            }
            stage = 'result';
            const attackerWon = battleOutcome(aTotal, dTotal) === 'a';
            const winner = attackerWon ? attacker : defender;
            const winName = rt.getChip((attackerWon ? aLoad : dLoad).entry.chipId).name;
            const loseName = rt.getChip((attackerWon ? dLoad : aLoad).entry.chipId).name;
            const resEl = rt.$('#battleResult');
            if (resEl) {
              resEl.hidden = false;
              resEl.className = `battle-result${attackerWon ? '' : ' is-loss'}`;
              resEl.innerHTML = attackerWon
                ? `<b>${rt.esc(attacker.name)} wins the battle!</b><small>${rt.esc(winName)} ${aTotal} vs ${rt.esc(loseName)} ${dTotal}. ${rt.esc(loseName)} is knocked out, and ${rt.esc(attacker.name)} takes up to 2 random Item Cards.</small>`
                : `<b>${rt.esc(defender.name)} wins the battle!</b><small>${rt.esc(winName)} ${dTotal} vs ${rt.esc(loseName)} ${aTotal}. ${rt.esc(loseName)} is knocked out, and ${rt.esc(defender.name)} takes up to 2 random Item Cards.</small>`;
            }
            const actions = rt.$('#battleActions');
            if (actions) {
              actions.innerHTML = `<button type="button" class="btn btn-primary btn-lilita" id="battleDone">Continue</button>`;
              const done = rt.$('#battleDone');
              if (done) {
                done.focus({ preventScroll: true });
                done.addEventListener('click', () => {
                  if (stage !== 'result') return;
                  rt.closeModal();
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
      const base = battleBase(p, load.entry);
      const bonus = bonusSum(load.bonuses);
      let hRoll, rRoll, hTotal, rTotal;
      do {
        hRoll = rt.d6(); rRoll = rt.d6();
        hTotal = battleTotal(base, bonus, hRoll);
        rTotal = rivalTotal(rival, rRoll);
      } while (battleOutcome(hTotal, rTotal) === 'tie');
      rt.addLog(`${p.name} rolled ${hRoll} (total ${hTotal}); ${rival.name} rolled ${rRoll} (total ${rTotal}).`, 'muted');
      return { win: battleOutcome(hTotal, rTotal) === 'a', entry: load.entry, humanRoll: hRoll, rivalRoll: rRoll, humanTotal: hTotal, rivalTotal: rTotal };
    }

    async function runFinalBattle(p, run) {
      if (!hasHealthy(p)) {
        rt.addLog(`${p.name} has no Pokémon able to fight and steps back.`, 'muted');
        return;
      }
      const rival = rt.RIVALS[rt.drawRivalId()];
      rt.addLog(`${rival.name} (${rival.mon}, Attack Strength ${rival.attackStrength}) steps forward as the Pokémon Master!`, 'gold');
      rt.renderAll();
      let result;
      if (p.isHuman) {
        result = await humanBattleModal({ h: p, kind: 'final', rival });
        if (!rt.alive(run)) return;
      } else {
        result = simulateFinalBattle(p, rival);
      }
      if (!result) return;
      if (result.win) {
        p.stats.battlesWon++;
        rt.addLog(`${rt.actor(p)} defeated ${rival.name}'s ${rival.mon} and became the Pokémon Master!`, 'gold');
        rt.endGame(p, rival, result);
        return;
      }
      if (result.entry) result.entry.ko = true;
      const lostName = result.entry ? rt.getChip(result.entry.chipId).name : 'fighter';
      rt.addLog(`${rt.actorPoss(p)} ${lostName} was knocked out by ${rival.name}'s ${rival.mon}. ${rt.isSolo() && p.isHuman ? 'You return' : `${p.name} returns`} to Cinnabar Island.`, p.isHuman ? 'bad' : 'muted');
      p.pos = { type: 'main', node: 'cinnabar' };
      rt.updateTokens(p.id); rt.updateActiveNode(); rt.renderAll();
      await rt.sleep(460);
    }

    return { aiPickRevive, aiBestHealthyName, aiChooseLoadout, aiChooseFinalLoadout, aiUsesDoll, bonusSum, consumeBonuses, fighterMonHTML, humanBattleModal, applyTrainerBattle, simulateTrainerBattle, runTrainerBattle, pickFighterModal, localBattleModal, simulateFinalBattle, runFinalBattle };
  }

  root.PMT_BATTLES = { create };
})(typeof window !== 'undefined' ? window : globalThis);
