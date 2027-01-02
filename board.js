/* Board module: the Kanto road data and the drawing of the game board.
   Loads after data.js and rules.js. game.js creates it with a shared runtime (window.PMT_BOARD). */
(function (root) {
  'use strict';

  function create(rt) {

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
    function nodeTitle(id) {
      const n = NODES[id];
      if (n.type === 'start') return 'Pallet Town — starting point. Roll the die and head up Route 1.';
      if (n.type === 'city') {
        let t = `${n.name} — draw ${n.items || 2} Item Card${(n.items || 2) > 1 ? 's' : ''}.`;
        if (n.center) t += ' Pokémon Center: revive one Pokémon, or roll a 1 or 6 to revive every knocked-out Pokémon.';
        if (n.gate) t += ` With ${rt.ppGoal()} Power Points you are brought here at the end of a turn; on your next turn you may enter the Indigo Plateau.`;
        return t;
      }
      if (n.type === 'catch') return `${rt.COLOR_LABEL[n.color]} Catch ’em space — flip a chip and roll ${rt.CATCH_TEXT[n.color]} to catch it. ${n.place}.`;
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
      rt.els.routeSvg.innerHTML = roads.join('');

      // main nodes
      const nodeHtml = [];
      Object.entries(NODES).forEach(([id, n]) => {
        const pos = `left:${(n.x / 10).toFixed(2)}%;top:${(n.y / 7).toFixed(2)}%;`;
        const title = rt.esc(nodeTitle(id));
        if (n.type === 'city' || n.type === 'start') {
          const cls = `node city-node tone-${n.tone || 'pink'}${n.gate ? ' is-gate' : ''}${n.type === 'start' ? ' is-start' : ''}${n.center ? ' is-center' : ''}`;
          const sub = n.gate ? `${n.sub} · ${rt.ppGoal()} PP gate` : n.sub;
          nodeHtml.push(`<div class="${cls}" data-node="${id}" style="${pos}--w:${n.w};" role="img" aria-label="${title}" title="${title}"><div class="city-head">${rt.esc(n.name)}</div><span class="city-sub">${rt.esc(sub)}</span></div>`);
        } else if (n.type === 'catch') {
          nodeHtml.push(`<div class="node catch-node t-${n.color}" data-node="${id}" style="${pos}" role="img" aria-label="${title}" title="${title}"><span class="chip-ball" aria-hidden="true"></span></div>`);
        } else {
          nodeHtml.push(`<div class="node event-node t-${n.color}" data-node="${id}" style="${pos}" role="img" aria-label="${title}" title="${title}"><span class="event-icon" aria-hidden="true">?</span></div>`);
        }
      });
      rt.els.nodeLayer.innerHTML = nodeHtml.join('');

      // hex cells
      rt.els.hexLayer.innerHTML = HEX_SPACES.map((sp, i) => {
        const [x, y] = HEX_POS[i];
        const title = rt.esc(`${sp.label} — ${hexTitle(sp)}`);
        return `<div class="hex-cell ${sp.cls}" data-hex="${i}" style="left:${(x / 10).toFixed(2)}%;top:${(y / 7).toFixed(2)}%;" role="img" aria-label="${title}" title="${title}">${rt.esc(sp.short)}</div>`;
      }).join('');

      // tokens
      rt.els.tokenLayer.innerHTML = '';
      if (rt.state && rt.state.players) {
        rt.state.players.forEach(p => {
          const t = document.createElement('div');
          t.className = 'token';
          t.dataset.pid = String(p.id);
          t.style.setProperty('--player', p.color);
          t.textContent = p.letter;
          t.title = `${p.name}${p.isHuman && rt.isSolo() ? ' (you)' : ''}`;
          rt.els.tokenLayer.appendChild(t);
        });
      }
      renderBoardChips();
      updateTokens(true);
      updateActiveNode();
    }

    function renderBoardChips() {
      if (!rt.state) { rt.els.chipLayer.innerHTML = ''; return; }
      const tags = [];
      Object.entries(rt.state.boardChips).forEach(([nid, rec]) => {
        const el = rt.els.nodeLayer.querySelector(`.catch-node[data-node="${nid}"]`);
        if (el) el.classList.toggle('is-revealed', !!(rec && rec.revealed));
        if (rec && rec.revealed) {
          const chip = rt.getChip(rec.chipId);
          const n = NODES[nid];
          tags.push(`<span class="chip-tag t-${chip.color}" style="--x:${(n.x / 10).toFixed(2)}%;--y:${((n.y + 27) / 7).toFixed(2)}%;"><i></i>${rt.esc(chip.name)} · ${chip.pp} PP</span>`);
        }
      });
      rt.els.chipLayer.innerHTML = tags.join('');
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
      if (!rt.state || !rt.state.players) return;
      const groups = new Map();
      rt.state.players.forEach(p => {
        const k = rt.posKey(p);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(p);
      });
      rt.state.players.forEach(p => {
        const el = rt.els.tokenLayer.querySelector(`.token[data-pid="${p.id}"]`);
        if (!el) return;
        const group = groups.get(rt.posKey(p));
        const a = tokenAnchorFor(p, group, group.indexOf(p));
        el.style.left = `${(a.x / 10).toFixed(2)}%`;
        el.style.top = `${(a.y / 7).toFixed(2)}%`;
        el.classList.toggle('is-active', !!(rt.state && rt.state.current === p.id && rt.state.phase !== 'setup' && !rt.state.over));
        if (instant) {
          el.classList.add('no-anim');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('no-anim')));
        }
      });
    }

    function updateActiveNode() {
      rt.$$('.node.is-current, .hex-cell.is-current', rt.els.nodeLayer.parentElement).forEach(el => el.classList.remove('is-current'));
      if (!rt.state || rt.state.over || rt.state.phase === 'setup') return;
      const p = rt.cur();
      if (!p) return;
      const el = p.pos.type === 'hex'
        ? rt.els.hexLayer.querySelector(`.hex-cell[data-hex="${p.pos.index}"]`)
        : rt.els.nodeLayer.querySelector(`.node[data-node="${p.pos.node}"]`);
      if (el) el.classList.add('is-current');
      followActiveToken();
    }

    // On small screens the map is wider than its frame. Keep the active token in view.
    function followActiveToken() {
      const scroller = rt.els.boardScroll;
      if (!scroller || !rt.state || rt.state.over || rt.state.phase === 'setup') return;
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (max <= 2) return;
      const p = rt.cur();
      const token = p && rt.els.tokenLayer.querySelector(`.token[data-pid="${p.id}"]`);
      if (!token) return;
      const target = Math.max(0, Math.min(max, token.offsetLeft - scroller.clientWidth / 2));
      if (Math.abs(target - scroller.scrollLeft) < 2) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const smooth = !reduce && rt.turnSpeed !== 'instant' && 'scrollBehavior' in document.documentElement.style;
      if (smooth) scroller.scrollTo({ left: target, behavior: 'smooth' });
      else scroller.scrollLeft = target;
    }

    return { NODES, NEXT, HEX_SPACES, HEX_POS, FLY_CITIES, nodeTitle, hexTitle, edgePath, buildBoard, renderBoardChips, tokenAnchorFor, updateTokens, updateActiveNode, followActiveToken };
  }

  root.PMT_BOARD = { create };
})(typeof window !== 'undefined' ? window : globalThis);
