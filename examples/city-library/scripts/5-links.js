// @ts-nocheck
// City Library · Mockups · 5-links · Step 5, prototype links
// Paste this whole file into the Scripter plugin, in the Figma file « City Library · Mockups », then press Run.
// Built by figma-scripter. Do not edit: change steps/5-links.js or figma.json, then build again.
const CONFIG = {"locale":"en","pages":["Components","Phone","Desktop"],"names":{"palette":"Palette","colors":"Colors","dimensions":"Dimensions","radius":"Radius","space":"Space","height":"Height","icon":"Icon"},"messages":{"done":"Done. {title}.","error":"Error: ","already":"Already done ({what}). Nothing was changed.","links":"{count} links placed.","allLinked":"prototype links"},"roles":{"text":"Text/Main","muted":"Text/Muted","page":"Surface/Page","surface":"Surface/Card","border":"Border/Light","accent":"Surface/Action","title":"Title/Screen","heading":"Title/Section","body":"Text/Body","small":"Text/Small","strong":"Text/Strong","caption":"Text/Caption"},"screens":{"Phone":{"width":390,"height":844},"Desktop":{"width":1440,"height":900}},"space":[4,8,12,16,20,24,32,48],"heights":{"Small button":36,"Button":44,"Large button":52,"Field":48},"links":{"menuLayers":["tab bar","side menu"],"menus":{"C":{"Catalogue":"C1","My loans":"C3"}},"actions":{"C1":{"The Lighthouse Keeper":"C2"},"C2":{"Borrow this book":"C2b","#back":"C1"},"C2b":{"Borrow":"C3"},"C3b":{"Browse the catalogue":"C1"},"L1":{"Send a reminder":"L1b"}},"back":["Cancel","Clear the search"],"flows":{"Member":"C1","Librarian":"L1"}}};

async function main() {
  // ---------- Shared helpers (the same in every step, do not edit here) ----------
  if (figma.loadAllPagesAsync) await figma.loadAllPagesAsync();
  const N = CONFIG.names, ROLE = CONFIG.roles, M = CONFIG.messages;
  const format = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const findPage = (name) => figma.root.children.find((p) => p.name === name) || null;
  const page = (name) => { const p = findPage(name); if (!p) throw new Error('Page « ' + name + ' » not found: run step 1 first.'); return p; };
  const openPage = async (name) => { const p = page(name); await figma.setCurrentPageAsync(p); return p; };

  // Everything that existed before the step. If the step fails, the rest is removed and the recorded changes are undone.
  const BEFORE = new Set(figma.root.children.flatMap((p) => p.children.map((n) => n.id)));
  const PAGES_BEFORE = new Map(figma.root.children.map((p) => [p.id, p.name])), PAGE_BEFORE = figma.currentPage;
  const allStyles = async () => [...(await figma.getLocalTextStylesAsync()), ...(await figma.getLocalEffectStylesAsync())];
  const COLLECTIONS_BEFORE = new Set((await figma.variables.getLocalVariableCollectionsAsync()).map((c) => c.id));
  const STYLES_BEFORE = new Set((await allStyles()).map((s) => s.id));
  const undos = [];
  const onUndo = (f) => { undos.push(f); };
  const rollback = async () => {
    for (const f of undos.splice(0).reverse()) { try { await f(); } catch (e) { /* the layer is gone */ } }
    for (const p of figma.root.children) for (const n of p.children.slice()) if (!BEFORE.has(n.id)) n.remove();
    for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if (!COLLECTIONS_BEFORE.has(c.id)) c.remove();
    for (const s of await allStyles()) if (!STYLES_BEFORE.has(s.id)) s.remove();
    await figma.setCurrentPageAsync(PAGE_BEFORE);
    for (const p of figma.root.children.slice()) {
      if (!PAGES_BEFORE.has(p.id)) p.remove();
      else if (p.name !== PAGES_BEFORE.get(p.id)) p.name = PAGES_BEFORE.get(p.id);
    }
    [...PAGES_BEFORE.keys()].forEach((id, i) => { const p = figma.root.children.find((x) => x.id === id); if (p && figma.root.children[i] !== p) figma.root.insertChild(i, p); });
  };
  // Changes on layers that existed before the step go through change() and changeText(), so that they can be undone.
  const change = (n, props) => { for (const [k, v] of Object.entries(props)) { const old = n[k]; onUndo(() => { n[k] = old; }); n[k] = v; } return n; };
  const changeText = async (t, s) => {
    if (t.fontName === figma.mixed) throw new Error('« ' + t.name + ' » mixes several fonts: change it by hand.');
    await figma.loadFontAsync(t.fontName); return change(t, { characters: typo(s) });
  };
  const alreadyDone = (what) => { figma.notify(format(M.already, { what }), { timeout: 10000 }); return false; };

  // French typography, applied to the texts only: layer names keep plain spaces.
  const typo = (s) => (CONFIG.locale !== 'fr' ? s : String(s).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f').replace(/(\d) (?=(?:€|%|FCFA|min|h|km|kg|Mo|Go|px)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/(^|[\s(])(M\.|Mme|Dr|n°) (?=\S)/g, '$1$2\u00a0'));

  // Fonts: the exact style name is looked up in Figma (« SemiBold », « Semi Bold », or an optical size like « 24pt Bold »).
  const FONTS = (await figma.listAvailableFontsAsync()).map((f) => f.fontName);
  const squash = (s) => s.toLowerCase().replace(/[\s_-]/g, '');
  const WEIGHT_NAMES = { Regular: ['regular', 'normal', 'book', ''], Medium: ['medium'], SemiBold: ['semibold', 'demibold'], Bold: ['bold'], ExtraBold: ['extrabold', 'ultrabold'] };
  const font = (family, weight = 'Regular', size = 16) => {
    const names = WEIGHT_NAMES[weight]; if (!names) throw new Error('Unknown weight: ' + weight);
    const noPt = (s) => squash(s.replace(/\d+\s*pt/i, ''));
    const found = FONTS.filter((f) => noPt(f.family) === squash(family) && names.includes(noPt(f.style)))
      .map((f) => ({ f, pt: Number(((f.family + ' ' + f.style).match(/(\d+)\s*pt/i) || [])[1] || 0) }));
    if (!found.length) {
      const near = [...new Set(FONTS.filter((f) => squash(f.family).startsWith(squash(family).slice(0, 5))).map((f) => f.family + ' ' + f.style))].slice(0, 10);
      throw new Error('Font « ' + family + ' ' + weight + ' » not found in Figma.' + (near.length ? ' Close names: ' + near.join(', ') : ''));
    }
    return found.sort((a, b) => (a.pt ? 1 : 0) - (b.pt ? 1 : 0) || Math.abs(a.pt - size) - Math.abs(b.pt - size))[0].f;
  };
  try { await figma.loadFontAsync({ family: 'Inter', style: 'Regular' }); } catch (e) { /* default font of new texts */ }

  // Variables and styles, found by name in the file itself: no identifier is ever written down.
  const VARS = {}, TEXT_STYLES = {}, EFFECTS = {}, ICONS = {};
  const loadVariables = async () => {
    const cols = Object.fromEntries((await figma.variables.getLocalVariableCollectionsAsync()).map((c) => [c.id, c.name]));
    for (const v of await figma.variables.getLocalVariablesAsync()) if ([N.colors, N.dimensions].includes(cols[v.variableCollectionId])) VARS[v.name] = v;
  };
  const loadStyles = async () => {
    for (const s of await figma.getLocalTextStylesAsync()) { TEXT_STYLES[s.name] = s; await figma.loadFontAsync(s.fontName); }
    for (const s of await figma.getLocalEffectStylesAsync()) EFFECTS[s.name] = s;
  };
  const loadIcons = () => { const p = findPage(CONFIG.pages[0]); if (p) for (const c of p.findAllWithCriteria({ types: ['COMPONENT'] })) if (c.name.startsWith(N.icon + '/')) ICONS[c.name.slice(N.icon.length + 1)] = c; };
  const pick = (map, name, what) => { if (!map[name]) throw new Error(what + ' « ' + name + ' » not found. Known: ' + Object.keys(map).slice(0, 40).join(', ')); return map[name]; };
  const variable = (name) => pick(VARS, name, 'Variable');

  // Work put off until the end of the step.
  const later = [];

  // Colours, corners and spacing, always bound to variables.
  const paint = (color) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(color));
  const fill = (n, color) => { n.fills = color ? [paint(color)] : []; return n; };
  const stroke = (n, color, weight = 1) => { n.strokes = [paint(color)]; n.strokeWeight = weight; n.strokeAlign = 'INSIDE'; return n; };
  const hairline = (n, color, side) => { n.strokes = [paint(color)]; n.strokeAlign = 'INSIDE'; for (const s of ['Top', 'Right', 'Bottom', 'Left']) n['stroke' + s + 'Weight'] = s.toLowerCase() === side ? 1 : 0; return n; };
  const CORNERS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
  const radius = (n, name, corners = CORNERS) => { for (const c of corners) n.setBoundVariable(c, variable(N.radius + '/' + name)); return n; };
  const space = (n, prop, v) => { if (CONFIG.space.includes(v)) n.setBoundVariable(prop, variable(N.space + '/' + v)); else n[prop] = v; return n; };
  const pad = (n, top, right = top, bottom = top, left = right) => { space(n, 'paddingTop', top); space(n, 'paddingRight', right); space(n, 'paddingBottom', bottom); return space(n, 'paddingLeft', left); };
  const gap = (n, v) => space(n, 'itemSpacing', v);
  // Styles: direct assignment, otherwise the async call at the end (it depends on how the plugin opens the file).
  const shadow = (n, name) => { const id = pick(EFFECTS, name, 'Effect style').id; try { n.effectStyleId = id; } catch (e) { later.push(() => n.setEffectStyleIdAsync(id)); } return n; };

  // Texts and auto-layout frames.
  const T = (s, style = ROLE.body, color = ROLE.text, name) => {
    const t = figma.createText(), st = pick(TEXT_STYLES, style, 'Text style');
    t.fontName = st.fontName; t.characters = typo(s);
    try { t.textStyleId = st.id; } catch (e) { later.push(() => t.setTextStyleIdAsync(st.id)); }
    fill(t, color); t.name = name || 'text'; return t;
  };
  const auto = (n, dir, name) => { n.layoutMode = dir; n.primaryAxisSizingMode = 'AUTO'; n.counterAxisSizingMode = 'AUTO'; n.name = name; n.fills = []; n.clipsContent = false; return n; };
  const row = (name = 'row', g = 0) => { const f = gap(auto(figma.createFrame(), 'HORIZONTAL', name), g); f.counterAxisAlignItems = 'CENTER'; return f; };
  const col = (name = 'column', g = 0) => gap(auto(figma.createFrame(), 'VERTICAL', name), g);
  const component = (name, dir = 'HORIZONTAL') => { const c = auto(figma.createComponent(), dir, name); if (dir === 'HORIZONTAL') c.counterAxisAlignItems = 'CENTER'; return c; };
  const center = (n) => { n.primaryAxisAlignItems = 'CENTER'; n.counterAxisAlignItems = 'CENTER'; return n; };
  const fixed = (n, w, h) => { n.resize(w, h); if ('layoutMode' in n && n.layoutMode !== 'NONE') { n.primaryAxisSizingMode = 'FIXED'; n.counterAxisSizingMode = 'FIXED'; } return n; };
  const width = (n, w) => { // fixed width, the height follows the content
    n.resize(w, n.height);
    if (n.type === 'TEXT') { n.textAutoResize = 'HEIGHT'; return n; }
    const vertical = n.layoutMode === 'VERTICAL'; n.primaryAxisSizingMode = vertical ? 'AUTO' : 'FIXED'; n.counterAxisSizingMode = vertical ? 'FIXED' : 'AUTO'; return n;
  };
  const height = (n, name) => { // height bound to a variable, the width follows the content
    if (!(name in CONFIG.heights)) throw new Error('Height « ' + name + ' » not found. Known: ' + Object.keys(CONFIG.heights).join(', '));
    n.resize(n.width, CONFIG.heights[name]);
    const vertical = n.layoutMode === 'VERTICAL'; n.primaryAxisSizingMode = vertical ? 'FIXED' : 'AUTO'; n.counterAxisSizingMode = vertical ? 'AUTO' : 'FIXED';
    n.setBoundVariable('height', variable(N.height + '/' + name)); return n;
  };
  const add = (parent, n, name) => { if (name) n.name = name; parent.appendChild(n); return n; };
  const addFill = (parent, n, name) => { add(parent, n, name); if (n.type === 'TEXT') n.textAutoResize = 'HEIGHT'; n.layoutSizingHorizontal = 'FILL'; return n; };
  const text = (parent, s, style, color, name) => addFill(parent, T(s, style, color, name));
  const spacer = (parent) => { const e = add(parent, row('spacer')); e.layoutSizingHorizontal = 'FILL'; return e; };
  const grid = (parent, w, gx = 16, gy = gx, name = 'grid') => { const r = add(parent, row(name, gx)); r.counterAxisAlignItems = 'MIN'; r.layoutWrap = 'WRAP'; r.resize(w, 10); r.primaryAxisSizingMode = 'FIXED'; r.counterAxisSizingMode = 'AUTO'; return space(r, 'counterAxisSpacing', gy); };

  // Icons: « Icon/name » components, outline or solid.
  // Figma ignores a colour that it remembers from before a link, even when another one is shown: a throwaway colour goes first.
  const NO_COLOR = [{ type: 'SOLID', color: { r: 1, g: 0, b: 1 } }];
  const tint = (n, color) => {
    for (const v of n.findAll((x) => x.type !== 'TEXT' && 'strokes' in x && x.type !== 'INSTANCE')) {
      if (v.strokes.length) { v.strokes = NO_COLOR; v.strokes = [paint(color)]; }
      if (Array.isArray(v.fills) && v.fills.length) { v.fills = NO_COLOR; v.fills = [paint(color)]; }
    }
    if (n.type === 'INSTANCE') n.setPluginData('color', color); // read again by set()
    return n;
  };
  const iconsOf = (root) => { const out = [], queue = [...root.children]; while (queue.length) { const n = queue.shift(); if (n.type === 'INSTANCE') { if (n.name === 'icon') out.push(n); } else if ('children' in n) queue.push(...n.children); } return out; };
  const icon = (name, size = 20, color = ROLE.text) => { const i = pick(ICONS, name, 'Icon').createInstance(); i.name = 'icon'; if (size !== 24) i.rescale(size / 24); return tint(i, color); };

  // Components. Links of properties never go through findOne: it enters nested instances, and Figma then refuses the link.
  const lib = (name) => { const n = page(CONFIG.pages[0]).findOne((x) => x.name === name && (x.type === 'COMPONENT_SET' || (x.type === 'COMPONENT' && x.parent.type !== 'COMPONENT_SET'))); if (!n) throw new Error('Component « ' + name + ' » not found: run the component steps first.'); return n; };
  const layer = (root, name) => { const queue = [...root.children]; while (queue.length) { const n = queue.shift(); if (n.name === name) return n; if (n.type !== 'INSTANCE' && 'children' in n) queue.push(...n.children); } throw new Error('Layer « ' + name + ' » not found in ' + root.name); };
  const bind = (root, name, refs) => { const n = layer(root, name); n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences, refs); return n; };
  const variant = (set, props) => { const v = set.children.find((c) => Object.entries(props).every(([k, x]) => c.variantProperties[k] === x)); if (!v) throw new Error('Variant not found in « ' + set.name + ' »: ' + JSON.stringify(props)); return v; };
  const variants = (comps, parent, name, cols = 4, gx = 24, gy = 20, m = 32) => { // a component set, laid out as a table
    const set = figma.combineAsVariants(comps, parent), cw = [], rh = [];
    set.name = name;
    comps.forEach((c, i) => { const a = i % cols, b = Math.floor(i / cols); cw[a] = Math.max(cw[a] || 0, c.width); rh[b] = Math.max(rh[b] || 0, c.height); });
    const sum = (l, n, g) => l.slice(0, n).reduce((a, b) => a + b + g, 0);
    comps.forEach((c, i) => { c.x = m + sum(cw, i % cols, gx); c.y = m + sum(rh, Math.floor(i / cols), gy); });
    set.resizeWithoutConstraints(m * 2 + sum(cw, cw.length, gx) - gx, m * 2 + sum(rh, rh.length, gy) - gy);
    fill(set, ROLE.page); stroke(set, ROLE.border); set.cornerRadius = 16;
    return set;
  };
  // property(set, 'Label', 'TEXT', 'Save') and property(set, 'Icon', 'ICON', 'plus') return the key to give to bind().
  const property = (comp, name, type, value) => (type === 'ICON'
    ? comp.addComponentProperty(name, 'INSTANCE_SWAP', pick(ICONS, value, 'Icon').id, { preferredValues: Object.values(ICONS).map((c) => ({ type: 'COMPONENT', key: c.key })) })
    : comp.addComponentProperty(name, type, type === 'TEXT' ? typo(value) : value));
  // set(instance, { Type: 'Primary', Label: 'Save', Icon: 'plus' }): variants and properties by their plain names.
  const set = (inst, values) => {
    const main = inst.mainComponent, owner = main.parent && main.parent.type === 'COMPONENT_SET' ? main.parent : main;
    const defs = owner.componentPropertyDefinitions, out = {};
    for (const [name, v] of Object.entries(values)) {
      const key = Object.keys(defs).find((k) => k === name || k.split('#')[0] === name);
      if (!key) throw new Error('« ' + owner.name + ' » has no property « ' + name + ' ». Known: ' + Object.keys(defs).map((k) => k.split('#')[0]).join(', '));
      const d = defs[key];
      if (d.type === 'VARIANT' && !d.variantOptions.includes(v)) throw new Error('« ' + owner.name + ' »: ' + name + ' = « ' + v + ' » does not exist. Known: ' + d.variantOptions.join(', '));
      out[key] = d.type === 'INSTANCE_SWAP' ? pick(ICONS, v, 'Icon').id : d.type === 'TEXT' ? typo(v) : v;
    }
    inst.setProperties(out);
    // A new icon or a new variant: the icons take the colour that the component gives them.
    if (Object.keys(out).some((k) => ['VARIANT', 'INSTANCE_SWAP'].includes(defs[k].type))) {
      const models = iconsOf(inst.mainComponent), mine = iconsOf(inst);
      mine.forEach((n, i) => { const color = models[i] && models[i].getPluginData('color'); if (color && models.length === mine.length) tint(n, color); });
    }
    return inst;
  };
  const use = (comp, values = {}) => {
    const c = typeof comp === 'string' ? lib(comp) : comp;
    const i = (c.type === 'COMPONENT_SET' ? c.children[0] : c).createInstance(); i.name = c.name;
    return set(i, values);
  };

  // Component page: sections side by side in rows (0: foundations, 1: components…), never on top of each other.
  const SECTIONS = [];
  const rowOf = (s) => Number(s.getPluginData('row') || 0);
  const section = (name, description, rowIndex = 1) => {
    const p = figma.currentPage, s = figma.createSection();
    s.name = name; s.setPluginData('row', String(rowIndex)); fill(s, ROLE.page); p.appendChild(s); SECTIONS.push(s);
    s.x = Math.max(0, ...p.children.filter((n) => n !== s).map((n) => n.x + n.width)) + 2000; // out of the way until finish()
    const c = add(s, col('content', 48)); c.x = 80; c.y = 80;
    const head = add(c, col('header', 8));
    add(head, T(name, ROLE.title)); if (description) add(head, width(T(description, ROLE.body, ROLE.muted), 880));
    return c;
  };
  const board = (parent, title, note) => { const b = add(parent, col(title, 20)), h = add(b, col('header', 4)); add(h, T(title, ROLE.heading)); if (note) add(h, width(T(note, ROLE.small, ROLE.muted), 880)); return b; };
  const placeSections = () => {
    if (!SECTIONS.length) return;
    for (const s of SECTIONS) { const c = s.children[0]; s.resizeWithoutConstraints(c.width + 160, c.height + 160); }
    const all = SECTIONS[0].parent.children, isNew = (n) => SECTIONS.includes(n);
    const bottom = (l) => Math.max(...l.map((n) => n.y + n.height)), right = (l) => Math.max(...l.map((n) => n.x + n.width));
    const placed = all.filter((n) => !isNew(n));
    for (const s of SECTIONS.slice().sort((a, b) => rowOf(a) - rowOf(b))) {
      const same = placed.filter((n) => n.type === 'SECTION' && rowOf(n) === rowOf(s));
      if (same.length) { s.x = right(same) + 200; s.y = Math.min(...same.map((n) => n.y)); } else { s.x = 0; s.y = placed.length ? bottom(placed) + 400 : 0; }
      // A taller or longer neighbour (a hand-made frame, the row below) pushes the section under everything.
      if (placed.some((n) => s.x < n.x + n.width && n.x < s.x + s.width && s.y < n.y + n.height && n.y < s.y + s.height)) { s.x = 0; s.y = bottom(placed) + 400; }
      placed.push(s);
    }
  };

  // Screens: one frame per screen, « C1 - Catalogue »; its states « C1b - … » go under it. One row per role letter.
  const SCREENS = [], CODE = /^([A-Z]*)(\d+)([a-z]*) - /;
  const codeOf = (n) => { const m = CODE.exec(n.name); return m && { role: m[1], base: m[1] + m[2], state: m[3] }; };
  const framesOf = (p) => p.children.filter((n) => n.type === 'FRAME' && CODE.test(n.name));
  const screenExists = (pageName, code) => { const p = findPage(pageName); return !!p && framesOf(p).some((n) => n.name.startsWith(code + ' - ')); };
  const screen = (name) => {
    const p = figma.currentPage, size = CONFIG.screens[p.name];
    if (!size) throw new Error('No screen size for the page « ' + p.name + ' » in figma.json (screens).');
    if (!CODE.test(name)) throw new Error('Screen name « ' + name + ' »: use a code, like « C1 - Catalogue » or « C1b - Catalogue, empty ».');
    if (framesOf(p).some((n) => n.name === name)) throw new Error('The screen « ' + name + ' » already exists.');
    const f = fixed(auto(figma.createFrame(), 'VERTICAL', name), size.width, size.height);
    f.clipsContent = true; fill(f, ROLE.page); SCREENS.push(f); return f;
  };
  const placeScreens = () => {
    const GX = 80, GY = 120, ROWS = 320;
    for (const f of SCREENS) {
      const me = codeOf(f), todo = SCREENS.slice(SCREENS.indexOf(f));
      const others = f.parent.children.filter((n) => !todo.includes(n)), bottom = (l) => Math.max(...l.map((n) => n.y + n.height));
      const coded = others.filter((n) => codeOf(n)), column = coded.filter((n) => codeOf(n).base === me.base), role = coded.filter((n) => codeOf(n).role === me.role);
      if (column.length) { f.x = column[0].x; f.y = bottom(column) + GY; }
      else if (role.length) { f.x = Math.max(...role.map((n) => n.x + n.width)) + GX; f.y = Math.min(...role.map((n) => n.y)); }
      else { f.x = 0; f.y = others.length ? bottom(others) + ROWS : 0; }
      const hit = () => others.find((n) => f.x < n.x + n.width && n.x < f.x + f.width && f.y < n.y + n.height && n.y < f.y + f.height);
      for (let h = hit(); h; h = hit()) f.y = h.y + h.height + GY; // never on top of something placed by hand
    }
  };
  // Above a screen: a veil, a dialog, a bottom sheet. at: 'center', 'bottom' or { x, y }.
  const overlay = (f, n, at = { x: 0, y: 0 }, margin = 0) => {
    add(f, n); n.layoutPositioning = 'ABSOLUTE';
    later.push(() => { if (at === 'center') { n.x = (f.width - n.width) / 2; n.y = (f.height - n.height) / 2; } else if (at === 'bottom') { n.x = (f.width - n.width) / 2; n.y = f.height - n.height - margin; } else { n.x = at.x; n.y = at.y; } });
    return n;
  };
  const veil = (f, color) => { const v = figma.createRectangle(); v.name = 'veil'; v.resize(f.width, f.height); return overlay(f, fill(v, color)); };
  const linkTo = (dest) => ({ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.2 }, preserveScrollPosition: false }] });

  const finish = async () => {
    for (const f of later) await f();
    placeSections(); placeScreens();
    if (SECTIONS.length || SCREENS.length) figma.viewport.scrollAndZoomIntoView([...SECTIONS, ...SCREENS].filter((n) => n.parent === figma.currentPage));
  };
  await loadVariables(); await loadStyles(); loadIcons();
  // ---------- End of the shared helpers ----------

  try {
    // ---------- Built-in step: prototype links, placed by the rules of figma.json (links) ----------
    // A link goes on the layer that has the name of its text (a card, a row), or else on the outermost instance that holds the text.
    // « #name » in « actions » aims at a layer by its name, for a button without text. A layer that already has a link keeps it.
    const L = CONFIG.links, plain = (s) => s.replace(/[\u00a0\u202f]/g, ' ').trim();
    const all = CONFIG.pages.slice(1).flatMap((n) => framesOf(page(n)));
    const screenOf = (p, code) => framesOf(p).find((f) => f.name.startsWith(code + ' - ')) || null;
    const clickable = (t, f, s) => { for (let p = t.parent; p && p !== f; p = p.parent) if (plain(p.name) === s) return p; let top = null; for (let p = t.parent; p && p !== f; p = p.parent) if (p.type === 'INSTANCE') top = p; return top || (t.parent !== f && t.parent.type === 'FRAME' ? t.parent : null); };
    const inside = (t, f, names) => { for (let p = t.parent; p && p !== f; p = p.parent) if (names.includes(p.name)) return true; return false; };
    // A button nested in another component (the two buttons of a dialog) cannot carry its own link: a transparent zone goes over it.
    const nearest = (t, f) => { for (let p = t.parent; p && p !== f; p = p.parent) if (p.type === 'INSTANCE') return p; return null; };
    const zoneOver = (f, n, s) => {
      const name = 'link: ' + s, old = f.children.find((x) => x.name === name); if (old) return old;
      const z = auto(figma.createFrame(), 'HORIZONTAL', name); onUndo(() => z.remove());
      z.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 0.01 }]; // nearly nothing, but enough to be clicked
      fixed(z, Math.max(1, n.width), Math.max(1, n.height)); f.appendChild(z); if (f.layoutMode !== 'NONE') z.layoutPositioning = 'ABSOLUTE';
      const a = n.absoluteBoundingBox, b = f.absoluteBoundingBox; z.x = a.x - b.x; z.y = a.y - b.y; return z;
    };
    const missingScreens = new Set(), links = new Map(), kept = new Set(), zones = [];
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
        const from = clickable(t, f, s), button = nearest(t, f);
        if (from && from.type === 'INSTANCE' && button && button !== from) zones.push([f, button, s, code]); else connect(f, from, code);
      }
      for (const [k, code] of Object.entries(actions)) if (k.startsWith('#')) for (const n of f.findAll((x) => x.name === k.slice(1))) connect(f, n, code);
    }
    if (missingScreens.size) throw new Error('These screens of figma.json (links) do not exist on the page they are linked from: ' + [...missingScreens].join(', '));
    for (const [f, n, s, code] of zones) if (screenOf(f.parent, code) !== f) connect(f, zoneOver(f, n, s), code);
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
    await finish();
    return true;
  } catch (e) {
    await rollback();
    throw e;
  }
}

try {
  if (await main()) figma.notify("Done. Step 5, prototype links.", { timeout: 10000 });
} catch (e) {
  figma.notify(CONFIG.messages.error + (e && e.message ? e.message : String(e)), { error: true, timeout: 30000 });
  console.error(e);
}
