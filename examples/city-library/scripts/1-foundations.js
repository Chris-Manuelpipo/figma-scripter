// @ts-nocheck
// City Library · Mockups · 1-foundations · Step 1, pages, colours, text styles, shapes and icons
// Paste this whole file into the Scripter plugin, in the Figma file « City Library · Mockups », then press Run.
// Built by figma-scripter. Do not edit: change steps/1-foundations.js or figma.json, then build again.
const CONFIG = {"locale":"en","pages":["Components","Phone","Desktop"],"names":{"palette":"Palette","colors":"Colors","dimensions":"Dimensions","radius":"Radius","space":"Space","height":"Height","icon":"Icon"},"messages":{"done":"Done. {title}.","error":"Error: ","already":"Already done ({what}). Nothing was changed.","links":"{count} links placed.","allLinked":"prototype links"},"roles":{"text":"Text/Main","muted":"Text/Muted","page":"Surface/Page","surface":"Surface/Card","border":"Border/Light","accent":"Surface/Action","title":"Title/Screen","heading":"Title/Section","body":"Text/Body","small":"Text/Small","strong":"Text/Strong","caption":"Text/Caption"},"screens":{"Phone":{"width":390,"height":844},"Desktop":{"width":1440,"height":900}},"space":[4,8,12,16,20,24,32,48],"heights":{"Small button":36,"Button":44,"Large button":52,"Field":48},"maxPages":3,"tokens":{"palette":{"White":"#ffffff","Ink/900":"#14213d","Ink/600":"#4d5a75","Ink/500":"#75819a","Ink/200":"#d5dbe6","Ink/100":"#e9edf4","Ink/50":"#f3f5f9","Ink/Veil":"#14213d8c","Blue/700":"#1d4fa3","Blue/100":"#dfe9fa","Yellow/400":"#ffc93c","Yellow/100":"#fff1c9","Yellow/900":"#5a3d00","Green/700":"#17653c","Green/100":"#dcf2e5","Red/700":"#a8201a","Red/100":"#fdeae8"},"colors":{"Text/Main":{"from":"Ink/900","use":"Titles and running text."},"Text/Muted":{"from":"Ink/600","use":"Details, hints, dates."},"Text/Action":{"from":"Blue/700","use":"Links, secondary actions, active tab."},"Text/On action":{"from":"White","use":"On the main button."},"Text/Danger":{"from":"Red/700","use":"Errors and late books."},"Text/Due":{"from":"Yellow/900","use":"On the yellow of due dates."},"Text/Success":{"from":"Green/700","use":"On the green of available books."},"Surface/Page":{"from":"Ink/50","use":"Behind the screens."},"Surface/Card":{"from":"White","use":"Cards, fields, bars."},"Surface/Action":{"from":"Blue/700","use":"The main button: one per screen."},"Surface/Selected":{"from":"Blue/100","use":"Selected item, information."},"Surface/Due":{"from":"Yellow/100","use":"Book to return soon."},"Surface/Success":{"from":"Green/100","use":"Available, returned."},"Surface/Danger":{"from":"Red/100","use":"Late, error."},"Surface/Neutral":{"from":"Ink/100","use":"Neutral badge."},"Surface/Cover":{"from":"Yellow/400","use":"Book covers of the demo."},"Surface/Veil":{"from":"Ink/Veil","use":"Behind a dialog."},"Border/Light":{"from":"Ink/200","use":"Cards and separators."},"Border/Strong":{"from":"Ink/500","use":"Fields and secondary buttons."}},"text":{"Title/Screen":{"font":"title","weight":"Bold","size":28,"line":34,"tracking":-2,"use":"Title of a screen.","sample":"Good evening"},"Title/Section":{"font":"title","weight":"Bold","size":20,"line":26,"tracking":-1,"use":"Title of a block.","sample":"New this week"},"Text/Body":{"font":"body","weight":"Regular","size":16,"line":24,"tracking":0,"use":"Running text, field values.","sample":"Press pause and come back later."},"Text/Strong":{"font":"body","weight":"SemiBold","size":14,"line":20,"tracking":0,"use":"Labels, names, table cells.","sample":"Email address"},"Text/Small":{"font":"body","weight":"Regular","size":14,"line":20,"tracking":0,"use":"Details and hints.","sample":"Updated 2 minutes ago"},"Text/Caption":{"font":"body","weight":"Medium","size":12,"line":16,"tracking":0,"use":"Captions, badges.","sample":"Draft"},"Button/Normal":{"font":"body","weight":"SemiBold","size":15,"line":20,"tracking":0,"use":"Buttons.","sample":"Save"}},"shadows":{"Shadow/Card":{"use":"Cards on the page.","layers":[{"y":1,"blur":3,"color":"Ink/900","alpha":0.08}]},"Shadow/Floating":{"use":"Sheets and dialogs.","layers":[{"y":12,"blur":32,"color":"Ink/900","alpha":0.18}]}},"fonts":{"title":"Outfit","body":"Figtree"},"radius":{"Small":8,"Medium":12,"Large":20,"Full":999}},"boards":{"colors":"Colors","colorsNote":"Every colour has a role. Always pick from the « Colors » collection, never from the palette.","paletteHint":"Raw shade. Use the « {colors} » collection instead.","type":"Typography","typeNote":"Always use a text style, never a free size.","shapes":"Shapes and spacing","shapesNote":"Corners, spacing, heights and shadows, all bound to variables.","shadows":"Shadows","icons":"Icons","iconsNote":"Components of 24 × 24. Resize them with Shift held, and change their colour with a role.","full":"full"},"icons":{"arrow-left":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"m12 19-7-7 7-7\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M19 12H5\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","bell":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","book":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","book-open":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M12 5v16\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","calendar":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M8 2v3\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M16 2v3\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M3 9h18\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","check":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M20 6 9 17l-5-5\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","chevron-right":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"m9 18 6-6-6-6\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","circle-alert":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","house":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","library":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"m16 6 4 14\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M12 6v14\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M8 8v12\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M4 4v16\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","plus":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M5 12h14\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M12 5v14\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","search":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"m21 21-4.34-4.34\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <circle cx=\"11\" cy=\"11\" r=\"8\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","user":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <circle cx=\"12\" cy=\"7\" r=\"4\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","users":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <circle cx=\"9\" cy=\"7\" r=\"4\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>","x":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"> <path d=\"M18 6 6 18\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> <path d=\"m6 6 12 12\" fill=\"none\" stroke=\"#000000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/> </svg>"},"cssPrefix":"cl","scopes":{"Text":"text","Texte":"text","Surface":"surface","Background":"surface","Fond":"surface","Border":"border","Bord":"border"}};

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
  const tint = (n, color) => { for (const v of n.findAll((x) => x.type !== 'TEXT' && 'strokes' in x && x.type !== 'INSTANCE')) { if (v.strokes.length) v.strokes = [paint(color)]; if (Array.isArray(v.fills) && v.fills.length) v.fills = [paint(color)]; } return n; };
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
    inst.setProperties(out); return inst;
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
    await finish();
    return true;
  } catch (e) {
    await rollback();
    throw e;
  }
}

try {
  if (await main()) figma.notify("Done. Step 1, pages, colours, text styles, shapes and icons.", { timeout: 10000 });
} catch (e) {
  figma.notify(CONFIG.messages.error + (e && e.message ? e.message : String(e)), { error: true, timeout: 30000 });
  console.error(e);
}
