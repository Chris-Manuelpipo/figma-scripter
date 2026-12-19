    // ---------- Built-in step: prototype links, placed by the rules of figma.json (links) ----------
    // A link goes on the layer that has the name of its text (a card, a row), or else on the outermost instance that holds the text.
    // « #name » in « actions » aims at a layer by its name, for a button without text. A layer that already has a link keeps it.
    const L = CONFIG.links, plain = (s) => s.replace(/[\u00a0\u202f]/g, ' ').trim();
    const all = CONFIG.pages.slice(1).flatMap((n) => framesOf(page(n)));
    const screenOf = (p, code) => framesOf(p).find((f) => f.name.startsWith(code + ' - ')) || null;
    const clickable = (t, f, s) => { for (let p = t.parent; p && p !== f; p = p.parent) if (plain(p.name) === s) return p; let top = null; for (let p = t.parent; p && p !== f; p = p.parent) if (p.type === 'INSTANCE') top = p; return top || (t.parent !== f && t.parent.type === 'FRAME' ? t.parent : null); };
    const inside = (t, f, names) => { for (let p = t.parent; p && p !== f; p = p.parent) if (names.includes(p.name)) return true; return false; };
    const missingScreens = new Set(), links = new Map(), kept = new Set();
    const connect = (f, from, code) => {
      const dest = screenOf(f.parent, code); if (!dest) { missingScreens.add(code); return; }
      if (!from || dest === f || links.has(from.id) || kept.has(from.id)) return;
      if (from.reactions && from.reactions.length) kept.add(from.id); else links.set(from.id, [from, dest]);
    };
    for (const f of all) {
      const me = codeOf(f), menu = (L.menus || {})[me.role] || {}, actions = Object.assign({}, (L.actions || {})[me.base], me.state ? (L.actions || {})[me.base + me.state] : null);
      for (const t of f.findAllWithCriteria({ types: ['TEXT'] })) {
        const s = plain(t.characters);
        const code = Object.hasOwn(actions, s) ? actions[s] : Object.hasOwn(menu, s) && inside(t, f, L.menuLayers || []) ? menu[s] : me.state && (L.back || []).includes(s) ? me.base : null;
        if (!code) continue;
        connect(f, clickable(t, f, s), code);
      }
      for (const [k, code] of Object.entries(actions)) if (k.startsWith('#')) for (const n of f.findAll((x) => x.name === k.slice(1))) connect(f, n, code);
    }
    if (missingScreens.size) throw new Error('These screens of figma.json (links) do not exist on the page they are linked from: ' + [...missingScreens].join(', '));
    if (!links.size && kept.size) return alreadyDone(M.allLinked);
    if (!links.size) throw new Error('No link found: check that the texts of figma.json (links) are the ones shown on the screens.');
    for (const [from, dest] of links.values()) { onUndo(() => from.setReactionsAsync([])); await from.setReactionsAsync([linkTo(dest)]); }
    for (const [name, code] of Object.entries(L.flows || {})) {
      const f = all.find((x) => x.name.startsWith(code + ' - ')); if (!f) throw new Error('Starting point « ' + name + ' »: the screen ' + code + ' does not exist.');
      const p = f.parent, before = p.flowStartingPoints.slice();
      if (before.some((x) => x.nodeId === f.id)) continue;
      onUndo(() => { p.flowStartingPoints = before; }); p.flowStartingPoints = [...before, { nodeId: f.id, name }];
    }
    figma.notify(format(M.links, { count: links.size }), { timeout: 8000 });
