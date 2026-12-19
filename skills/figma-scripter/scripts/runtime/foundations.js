    // ---------- Built-in step: pages, variables, styles, icons and their boards, all from figma.json ----------
    const K = CONFIG.tokens, B = CONFIG.boards;
    if ((await figma.variables.getLocalVariableCollectionsAsync()).some((c) => c.name === N.colors)) return alreadyDone(N.colors);

    // 1. Pages. The empty page of a new file becomes the component page.
    const missing = CONFIG.pages.filter((n) => !findPage(n));
    const only = figma.root.children.length === 1 ? figma.root.children[0] : null;
    const recycle = !!only && !only.children.length && missing.length === CONFIG.pages.length;
    const total = figma.root.children.length + missing.length - (recycle ? 1 : 0);
    if (CONFIG.maxPages && total > CONFIG.maxPages) throw new Error('This file has no room for the pages ' + CONFIG.pages.join(', ') + ' (' + CONFIG.maxPages + ' pages at most on this plan). Create a new empty file and run the script there.');
    if (recycle) only.name = CONFIG.pages[0];
    for (const n of CONFIG.pages) if (!findPage(n)) figma.createPage().name = n;
    CONFIG.pages.forEach((n, i) => figma.root.insertChild(i, findPage(n)));
    await openPage(CONFIG.pages[0]);

    // 2. Variables: a raw palette hidden from the pickers, then colours named after their role.
    const rgba = (hex) => { const v = (i) => parseInt(hex.slice(i, i + 2), 16) / 255; return { r: v(1), g: v(3), b: v(5), a: hex.length === 9 ? v(7) : 1 }; };
    const css = (name) => 'var(--' + (CONFIG.cssPrefix ? CONFIG.cssPrefix + '-' : '') + name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + ')';
    const collection = (name) => figma.variables.createVariableCollection(name);
    const palette = collection(N.palette), PV = {};
    for (const [name, hex] of Object.entries(K.palette)) {
      const v = PV[name] = figma.variables.createVariable(name, palette, 'COLOR');
      v.setValueForMode(palette.defaultModeId, rgba(hex)); v.scopes = []; v.description = format(B.paletteHint, { colors: N.colors });
    }
    const SCOPES = { text: ['TEXT_FILL', 'SHAPE_FILL', 'STROKE_COLOR'], surface: ['FRAME_FILL', 'SHAPE_FILL'], border: ['STROKE_COLOR'] };
    const colors = collection(N.colors);
    for (const [name, { from, use: usage }] of Object.entries(K.colors)) {
      const v = figma.variables.createVariable(name, colors, 'COLOR');
      v.setValueForMode(colors.defaultModeId, figma.variables.createVariableAlias(PV[from]));
      v.scopes = SCOPES[CONFIG.scopes[name.split('/')[0]]] || ['ALL_SCOPES'];
      if (usage) v.description = usage; v.setVariableCodeSyntax('WEB', css(name));
    }
    const dims = collection(N.dimensions);
    const dimension = (name, value, scope) => { const v = figma.variables.createVariable(name, dims, 'FLOAT'); v.setValueForMode(dims.defaultModeId, value); v.scopes = [scope]; v.setVariableCodeSyntax('WEB', css(name)); };
    for (const [n, v] of Object.entries(K.radius)) dimension(N.radius + '/' + n, v, 'CORNER_RADIUS');
    for (const v of CONFIG.space) dimension(N.space + '/' + v, v, 'GAP');
    for (const [n, v] of Object.entries(CONFIG.heights)) dimension(N.height + '/' + n, v, 'WIDTH_HEIGHT');

    // 3. Text and effect styles.
    for (const [name, s] of Object.entries(K.text)) {
      const f = font(K.fonts[s.font], s.weight, s.size); await figma.loadFontAsync(f);
      const st = figma.createTextStyle(); st.name = name; st.fontName = f; st.fontSize = s.size;
      st.lineHeight = { value: s.line, unit: 'PIXELS' }; st.letterSpacing = { value: s.tracking || 0, unit: 'PERCENT' }; if (s.use) st.description = s.use;
    }
    for (const [name, s] of Object.entries(K.shadows)) {
      const st = figma.createEffectStyle(); st.name = name; if (s.use) st.description = s.use;
      st.effects = s.layers.map((l) => ({ type: 'DROP_SHADOW', color: Object.assign(rgba(K.palette[l.color]), { a: l.alpha }), offset: { x: l.x || 0, y: l.y || 0 }, radius: l.blur || 0, spread: l.spread || 0, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false }));
    }
    await loadVariables(); await loadStyles();

    // 4. Boards: what a person reads to use the file by hand.
    const caption = (p, s) => addFill(p, T(s, ROLE.caption, ROLE.muted));
    const shape = (w, h, color) => { const r = figma.createRectangle(); r.resize(w, h); r.name = 'sample'; return color ? fill(r, color) : r; };
    let c = section(B.colors, B.colorsNote, 0);
    const groups = [...new Set(Object.keys(K.colors).map((n) => n.split('/')[0]))];
    for (const group of groups) {
      const g = grid(board(c, group), 1000, 20, 24);
      for (const [name, { from, use: usage }] of Object.entries(K.colors).filter(([n]) => n.split('/')[0] === group)) {
        const t = add(g, width(col(name, 8), 184)); add(t, stroke(Object.assign(shape(184, 76, name), { cornerRadius: 12 }), ROLE.border));
        text(t, name, ROLE.strong, ROLE.text, 'name'); caption(t, K.palette[from].toUpperCase()); if (usage) caption(t, usage);
      }
    }
    c = section(B.type, B.typeNote, 0);
    for (const group of [...new Set(Object.keys(K.text).map((n) => n.split('/')[0]))]) {
      const b = board(c, group);
      for (const [name, s] of Object.entries(K.text).filter(([n]) => n.split('/')[0] === group)) {
        const r = add(b, row(name, 32)), l = add(r, width(col('description', 2), 300));
        text(l, name, ROLE.strong); caption(l, K.fonts[s.font] + ' ' + s.weight + ' · ' + s.size + ' / ' + s.line); if (s.use) caption(l, s.use);
        add(r, width(T(s.sample || name, name), 720));
      }
    }
    c = section(B.shapes, B.shapesNote, 0);
    let r = add(board(c, N.radius), row('samples', 24)); r.counterAxisAlignItems = 'MIN';
    for (const [n, v] of Object.entries(K.radius)) { const t = add(r, width(col(n, 8), 160)); add(t, radius(stroke(shape(160, 96, ROLE.surface), ROLE.border), n)); text(t, n + ' · ' + (v >= 999 ? B.full : v + ' px'), ROLE.strong); }
    r = add(board(c, N.space), row('samples', 24)); r.counterAxisAlignItems = 'MAX';
    for (const v of CONFIG.space) { const t = center(add(r, col(String(v), 8))); add(t, shape(v, v, ROLE.accent)); add(t, T(String(v), ROLE.caption, ROLE.muted)); }
    r = add(board(c, N.height), row('samples', 24)); r.counterAxisAlignItems = 'MAX';
    for (const [n, v] of Object.entries(CONFIG.heights)) { const t = add(r, width(col(n, 8), 160)); add(t, stroke(shape(160, v, ROLE.surface), ROLE.border)); text(t, n + ' · ' + v + ' px', ROLE.strong); }
    r = add(board(c, B.shadows), row('samples', 40)); r.counterAxisAlignItems = 'MIN';
    for (const [n, s] of Object.entries(K.shadows)) { const t = add(r, width(col(n, 12), 200)); add(t, shadow(Object.assign(shape(200, 110, ROLE.surface), { cornerRadius: 12 }), n)); text(t, n, ROLE.strong); if (s.use) caption(t, s.use); }

    // 5. Icons, as components « Icon/name » of 24 × 24.
    if (Object.keys(CONFIG.icons).length) {
      c = section(B.icons, B.iconsNote, 0);
      const g = grid(c, 1120, 8, 8);
      for (const [name, svg] of Object.entries(CONFIG.icons)) {
        const tile = add(g, center(col(name, 10))); fixed(tile, 104, 92); stroke(fill(tile, ROLE.surface), ROLE.border); tile.cornerRadius = 12;
        const i = figma.createComponentFromNode(figma.createNodeFromSvg(svg));
        i.name = N.icon + '/' + name; i.fills = []; i.clipsContent = false;
        // Same layer name in every icon: Figma then keeps the colour when an icon is swapped for another.
        for (const x of i.findAll(() => true)) { x.name = 'shape'; if ('constraints' in x) x.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; }
        add(tile, tint(i, ROLE.text)); add(tile, T(name, ROLE.caption, ROLE.muted));
      }
    }
