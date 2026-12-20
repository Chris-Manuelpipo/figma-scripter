// A strict fake of the Figma plugin API, to run Scripter scripts without Figma.
//
// It builds a real layer tree, refuses what Figma refuses (unknown styles, fonts that are not loaded, property links
// on instance sublayers, FILL outside auto layout, a fourth page on the free plan…) and computes auto layout the way
// Figma does, so that overlaps and overflows are caught before anyone opens Figma.
//
// Known limits: text widths are estimated from character classes, vectors are boxes, and editing a main component
// does not update instances that already exist.

export const WEIGHTS = ['Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold'];

/**
 * @param {object} o
 * @param {string[]} o.families   font families available besides Inter
 * @param {boolean} o.anyFont     accept every font, for scripts whose fonts are not known in advance
 * @param {string[]} o.optical    families that only exist with optical sizes ("24pt Bold")
 * @param {number}   o.maxPages   page limit of the plan
 * @param {string[]} o.startPages pages that already exist, instead of one empty "Page 1"
 */
export function createFigma({ families = [], optical = [], anyFont = false, maxPages = 3, startPages = null } = {}) {
  const fail = (m) => { throw new Error(m); };

  // ---------- Fonts ----------
  const fonts = [];
  for (const s of ['Regular', 'Medium', 'Semi Bold', 'Bold']) fonts.push({ family: 'Inter', style: s });
  for (const f of families) {
    if (f === 'Inter') continue;
    for (const s of WEIGHTS) {
      if (optical.includes(f)) for (const pt of [12, 24, 36, 48, 72, 96]) fonts.push({ family: f, style: `${pt}pt ${s}` });
      else fonts.push({ family: f, style: s });
    }
    fonts.push({ family: f, style: 'Italic' });
  }
  const loaded = new Set();
  const fontKey = (f) => f.family + '/' + f.style;

  // ---------- Layer tree ----------
  let uid = 0, propCount = 100;
  const registry = new Map();
  const RAW = new WeakMap(); // layer as seen by the script -> its data
  const raw = (n) => RAW.get(n) || n;
  const unknown = new Set(); // properties read that this fake does not know
  const pages = [];
  const collections = [], variables = [], styles = new Map();

  // Layout is recomputed lazily, and only for the top-level layers that changed.
  const dirty = new Set();
  let computing = false;
  const touch = (t) => { let top = null; for (let p = t; p && p.type !== 'PAGE'; p = p.parent && raw(p.parent)) top = p; if (top) dirty.add(top); };

  const isAuto = (r) => !!r && (r.layoutMode === 'HORIZONTAL' || r.layoutMode === 'VERTICAL');
  const ancestor = (n, type) => { for (let p = n.parent; p; p = p.parent) if (p.type === type) return p; return null; };
  const setOf = (c) => (c && c.parent && c.parent.type === 'COMPONENT_SET' ? c.parent : null);
  const variantsOf = (c) => Object.fromEntries(String(c.name).split(', ').map((x) => { const [k, v] = x.split('='); if (v === undefined) fail('Malformed variant name: ' + c.name); return [k, v]; }));
  function* descendants(n) { for (const c of n.children) { yield c; yield* descendants(c); } }
  const soft = () => new Proxy(function () {}, { get: (t, p) => (p === 'then' || typeof p === 'symbol' ? undefined : soft()), set: () => true, apply: () => soft() });

  const detach = (c) => { const r = raw(c); touch(r); if (r.parent) { const a = raw(r.parent).children, i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } };
  const insert = (parent, c, i) => {
    if (!c || !RAW.has(c)) fail('appendChild: a layer is expected');
    if (parent.type === 'INSTANCE' || parent.__sub) fail('Cannot move node. New parent is an instance or is inside of an instance');
    if (c.removed) fail(`The node with id ${c.id} does not exist`);
    if (!('children' in parent) || parent.type === 'TEXT') fail(`« ${parent.name} » (${parent.type}) cannot have children`);
    if (parent.type === 'COMPONENT_SET' && c.type !== 'COMPONENT') fail('A component set only contains components');
    if (c.__sub) fail('Cannot move instance sublayer');
    if (c.type === 'PAGE') fail('A page cannot be placed inside a layer');
    for (let p = parent; p; p = p.parent) if (p === c) fail('A layer cannot be placed inside itself: ' + c.name);
    if (c.type === 'COMPONENT' && parent.type !== 'COMPONENT_SET' && (parent.type === 'COMPONENT' || ancestor(parent, 'COMPONENT'))) fail('A component cannot be inside another component: ' + c.name);
    if (c.type === 'SECTION' && parent.type !== 'PAGE' && parent.type !== 'SECTION') fail('A section only fits in a page or a section: ' + c.name);
    detach(c);
    const kids = raw(parent).children;
    kids.splice(Math.min(i, kids.length), 0, c); raw(c).parent = parent; touch(raw(c));
  };

  // FILL, HUG or FIXED on one axis (H: width, V: height), like the Figma menu.
  const axisOf = (r) => (r.layoutMode === 'HORIZONTAL' ? 'H' : 'V');
  const sizing = (r, axis) => {
    const par = r.parent && raw(r.parent);
    if (par && isAuto(par) && r.layoutPositioning !== 'ABSOLUTE' && (axisOf(par) === axis ? r.layoutGrow === 1 : r.layoutAlign === 'STRETCH')) return 'FILL';
    if (r.type === 'TEXT') return axis === 'H' ? (r.textAutoResize === 'WIDTH_AND_HEIGHT' ? 'HUG' : 'FIXED') : (['WIDTH_AND_HEIGHT', 'HEIGHT'].includes(r.textAutoResize) ? 'HUG' : 'FIXED');
    if (isAuto(r)) return r[axisOf(r) === axis ? 'primaryAxisSizingMode' : 'counterAxisSizingMode'] === 'AUTO' ? 'HUG' : 'FIXED';
    return 'FIXED';
  };
  const setSizing = (t, axis, v) => {
    const par = t.parent && raw(t.parent);
    if (par && isAuto(par)) { if (axisOf(par) === axis) t.layoutGrow = v === 'FILL' ? 1 : 0; else t.layoutAlign = v === 'FILL' ? 'STRETCH' : 'INHERIT'; }
    if (t.type === 'TEXT') {
      if (axis === 'H') { if (v === 'HUG') t.textAutoResize = 'WIDTH_AND_HEIGHT'; else if (t.textAutoResize === 'WIDTH_AND_HEIGHT') t.textAutoResize = 'HEIGHT'; }
      else if (v === 'HUG') { if (!['WIDTH_AND_HEIGHT', 'HEIGHT'].includes(t.textAutoResize)) t.textAutoResize = 'HEIGHT'; }
      else t.textAutoResize = 'NONE';
    } else if (isAuto(t)) t[axisOf(t) === axis ? 'primaryAxisSizingMode' : 'counterAxisSizingMode'] = v === 'HUG' ? 'AUTO' : 'FIXED';
  };
  const checkSizing = (n, t, v) => {
    if (!['FIXED', 'HUG', 'FILL'].includes(v)) fail('Invalid layoutSizing: ' + v);
    if (v === 'FILL' && !isAuto(t.parent && raw(t.parent))) fail(`FILL can only be set on children of auto-layout frames: « ${t.name} » (parent: ${t.parent ? t.parent.name : 'none'}). Append the layer first.`);
    if (v === 'HUG' && !(isAuto(t) || t.type === 'TEXT')) fail('HUG can only be set on auto-layout frames and text: ' + t.name);
  };

  // Value of a variable in the default mode of its collection, through aliases.
  const valueOf = (v) => {
    for (let i = 0; i < 10; i++) {
      const col = collections.find((c) => c.id === v.variableCollectionId);
      const val = v.valuesByMode[col ? col.defaultModeId : Object.keys(v.valuesByMode)[0]];
      if (!val || val.type !== 'VARIABLE_ALIAS') return val;
      v = variables.find((x) => x.id === val.id);
    }
    return fail('Alias loop');
  };

  const LAYOUT = ['layoutMode', 'primaryAxisSizingMode', 'counterAxisSizingMode', 'primaryAxisAlignItems', 'counterAxisAlignItems', 'layoutWrap', 'itemSpacing', 'counterAxisSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'layoutGrow', 'layoutAlign', 'layoutPositioning', 'textAutoResize', 'textAlignHorizontal', 'characters', 'fontName', 'textStyleId', '__size', '__line', 'x', 'y', 'width', 'height', 'visible'];
  const LOOK = ['fills', 'strokes', 'strokeWeight', 'strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeAlign', 'opacity', 'cornerRadius', 'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius', 'clipsContent', 'effectStyleId', 'effects', 'constraints', 'overflowDirection', '__svg', '__box', '__kept'];
  const copyProps = (from, to, list) => { for (const k of list) if (k in from) to[k] = from[k]; };

  const checkPaint = (n, t, v) => {
    if (!Array.isArray(v)) fail('fills and strokes expect a list (' + t.name + ')');
    for (const p of v) {
      if (!p || !p.type) fail('Invalid paint on ' + t.name);
      if (p.type !== 'SOLID') continue;
      if (!p.color || [p.color.r, p.color.g, p.color.b].some((x) => typeof x !== 'number' || x < 0 || x > 1)) fail('Invalid colour on ' + t.name + ' (r, g, b go from 0 to 1)');
      if ('a' in p.color) fail('A SOLID paint has no « a » in its colour, use opacity: ' + t.name);
    }
  };
  const FLOAT_FIELDS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'counterAxisSpacing', 'width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'strokeWeight', 'opacity'];
  const needFont = (t) => { if (!loaded.has(fontKey(t.fontName))) fail(`Cannot write to node with unloaded font "${t.fontName.family} ${t.fontName.style}". Please call figma.loadFontAsync (text « ${t.name} »)`); };
  const oneOf = (prop, list) => (n, t, v) => { if (!list.includes(v)) fail(`Invalid ${prop} on « ${t.name} »: ${v}`); };
  const textOnly = (prop, next) => (n, t, v) => { if (t.type !== 'TEXT') fail(`${prop} on a ${t.type}: ${t.name}`); if (next) next(n, t, v); };

  const CHECK = {
    componentPropertyReferences(n, t, v) {
      if (t.__sub) fail(`in set_componentPropertyReferences: Cannot set component property references on instance sublayer (« ${t.name} »)`);
      const comp = ancestor(n, 'COMPONENT');
      if (!comp) fail(`Property link outside a component: « ${t.name} »`);
      const src = raw(setOf(comp) || comp);
      for (const [field, k] of Object.entries(v || {})) {
        const wanted = { characters: 'TEXT', visible: 'BOOLEAN', mainComponent: 'INSTANCE_SWAP' }[field];
        if (!wanted) fail(`Unknown link field: ${field} (« ${t.name} »)`);
        const d = (src.__defs || {})[k];
        if (!d) fail(`Unknown property key for « ${t.name} »: ${k}`);
        if (field === 'characters' && t.type !== 'TEXT') fail('« characters » linked on a layer that is not a text: ' + t.name);
        if (field === 'mainComponent' && t.type !== 'INSTANCE') fail('« mainComponent » linked on a layer that is not an instance: ' + t.name);
        if (d.type !== wanted) fail(`Property ${k} (${d.type}) linked to « ${field} » of « ${t.name} »`);
        // The linked layer takes the default value of the property: it is shared by every variant.
        if (field === 'characters') { needFont(t); t.characters = d.defaultValue; }
        if (field === 'visible') t.visible = d.defaultValue;
        if (field === 'mainComponent') { // seen in Figma: the icon goes back to the colours of its component, but the old ones are remembered
          const old = t.children.map((k) => colorOf(raw(k)));
          rebuild(n, registry.get(d.defaultValue), true, true);
          t.children.forEach((k, i) => { if (old[i]) raw(k).__kept = old[i]; });
        }
      }
    },
    isExposedInstance(n, t) {
      if (t.type !== 'INSTANCE') fail('isExposedInstance on a ' + t.type);
      if (t.__sub) fail('isExposedInstance on a nested instance: ' + t.name);
      if (!ancestor(n, 'COMPONENT')) fail(`in set_isExposedInstance: Instance must be contained within a component (« ${t.name} »)`);
    },
    layoutSizingHorizontal: checkSizing,
    layoutSizingVertical: checkSizing,
    layoutMode: oneOf('layoutMode', ['NONE', 'HORIZONTAL', 'VERTICAL', 'GRID']),
    primaryAxisAlignItems: oneOf('primaryAxisAlignItems', ['MIN', 'MAX', 'CENTER', 'SPACE_BETWEEN']),
    counterAxisAlignItems: oneOf('counterAxisAlignItems', ['MIN', 'MAX', 'CENTER', 'BASELINE']),
    primaryAxisSizingMode: oneOf('primaryAxisSizingMode', ['FIXED', 'AUTO']),
    counterAxisSizingMode: oneOf('counterAxisSizingMode', ['FIXED', 'AUTO']),
    strokeAlign: oneOf('strokeAlign', ['CENTER', 'INSIDE', 'OUTSIDE']),
    overflowDirection: oneOf('overflowDirection', ['NONE', 'HORIZONTAL', 'VERTICAL', 'BOTH']),
    layoutPositioning(n, t, v) {
      if (!['AUTO', 'ABSOLUTE'].includes(v)) fail('Invalid layoutPositioning: ' + v);
      if (v === 'ABSOLUTE' && !isAuto(t.parent && raw(t.parent))) fail(`Can only set layoutPositioning = ABSOLUTE if the parent node has layoutMode !== NONE: « ${t.name} »`);
    },
    layoutWrap(n, t, v) { if (v === 'WRAP' && t.layoutMode !== 'HORIZONTAL') fail('layoutWrap WRAP needs a horizontal auto layout: ' + t.name); },
    counterAxisSpacing(n, t) { if (t.layoutWrap !== 'WRAP') fail('counterAxisSpacing without wrap: ' + t.name); },
    fontName: textOnly('fontName', (n, t, v) => { if (!loaded.has(fontKey(v))) fail(`Font not loaded: ${v.family} ${v.style}`); }),
    characters: textOnly('characters', (n, t) => needFont(t)),
    fontSize: textOnly('fontSize', (n, t, v) => { if (!(v >= 1)) fail('Invalid font size'); t.__size = v; }),
    lineHeight: textOnly('lineHeight', (n, t, v) => { if (!v || !['PIXELS', 'PERCENT', 'AUTO'].includes(v.unit)) fail('Invalid lineHeight'); t.__line = v.unit === 'PIXELS' ? v.value : v.unit === 'PERCENT' ? t.__size * v.value / 100 : null; }),
    textAlignHorizontal: textOnly('textAlignHorizontal', oneOf('textAlignHorizontal', ['LEFT', 'CENTER', 'RIGHT', 'JUSTIFIED'])),
    textAutoResize: textOnly('textAutoResize', oneOf('textAutoResize', ['NONE', 'WIDTH_AND_HEIGHT', 'HEIGHT', 'TRUNCATE'])),
    textStyleId: textOnly('textStyleId', (n, t, v) => {
      const s = styles.get(v); if (!s || s.type !== 'TEXT') fail('Unknown text style: ' + v);
      t.fontName = s.fontName; t.__size = s.fontSize;
      t.__line = s.lineHeight && s.lineHeight.unit === 'PIXELS' ? s.lineHeight.value : s.lineHeight && s.lineHeight.unit === 'PERCENT' ? s.fontSize * s.lineHeight.value / 100 : null;
    }),
    effectStyleId(n, t, v) { const s = styles.get(v); if (v !== '' && (!s || s.type !== 'EFFECT')) fail('Unknown effect style: ' + v); },
    fills: checkPaint,
    strokes: checkPaint,
    constraints(n, t, v) { const ok = ['MIN', 'CENTER', 'MAX', 'STRETCH', 'SCALE']; if (!ok.includes(v.horizontal) || !ok.includes(v.vertical)) fail('Invalid constraints on ' + t.name); },
    name(n, t, v) { if (typeof v !== 'string') fail('Invalid name'); },
    flowStartingPoints(n, t, v) { for (const s of v) { const f = registry.get(s.nodeId); if (!f || f.removed || f.type !== 'FRAME') fail('flowStartingPoints: frame not found for « ' + s.name + ' »'); } },
  };
  const READONLY = ['id', 'type', 'children', 'parent', 'width', 'height', 'removed', 'key', 'absoluteBoundingBox', 'variantProperties', 'componentPropertyDefinitions', 'reactions', 'mainComponent'];

  // Copy of a component layer inside an instance.
  const copySub = (src, parent) => {
    const s = raw(src);
    const c = create(s.type, s.name, { __sub: true, mainComponent: s.mainComponent || null, componentPropertyReferences: s.componentPropertyReferences });
    copyProps(s, raw(c), LAYOUT); copyProps(s, raw(c), LOOK);
    raw(parent).children.push(c); raw(c).parent = parent;
    for (const k of s.children) copySub(k, c);
    return c;
  };
  // An instance that changes component (variant, icon) takes its new content and keeps its place, and its size if it was set.
  const colorOf = (r) => r.__kept || (r.strokes.length ? r.strokes : r.fills);
  function rebuild(i, comp, keepSize, plain) {
    const t = raw(i), s = comp && raw(comp);
    if (!s || s.type !== 'COMPONENT') fail(`A component is expected for « ${t.name} »`);
    for (const k of t.children) raw(k).removed = true;
    const keep = {}; for (const k of ['x', 'y', 'layoutGrow', 'layoutAlign', 'layoutPositioning', 'visible', 'name', 'componentPropertyReferences']) keep[k] = t[k];
    const before = { w: t.width, h: t.height, p: t.primaryAxisSizingMode, c: t.counterAxisSizingMode };
    // Seen in Figma: a swapped icon keeps its colours shape by shape, when the names match. A shape in excess takes the colour of the new icon.
    const isIcon = (r) => r.children.length > 0 && r.children.every((k) => raw(k).__svg);
    const old = !plain && isIcon(t) && isIcon(s) ? t.children.map((k) => ({ name: raw(k).name, color: colorOf(raw(k)) })) : [];
    t.children.length = 0;
    copyProps(s, t, LAYOUT); copyProps(s, t, LOOK); Object.assign(t, keep); t.mainComponent = comp;
    for (const k of s.children) copySub(k, i);
    t.children.map(raw).forEach((k, j) => { const o = old[j]; if (o && o.name === k.name && o.color.length) { if (k.strokes.length) k.strokes = o.color; if (k.fills.length) k.fills = o.color; } });
    if (keepSize && s.width > 0 && s.height > 0) {
      if (!isAuto(t)) { const rx = before.w / s.width, ry = before.h / s.height; for (const d of descendants(t)) { const q = raw(d); q.x *= rx; q.y *= ry; q.width *= rx; q.height *= ry; } }
      t.width = before.w; t.height = before.h; t.primaryAxisSizingMode = before.p; t.counterAxisSizingMode = before.c;
    }
    touch(t);
  }
  const applyValues = (i) => {
    const t = raw(i);
    for (const [k, v] of Object.entries(t.__values || {})) for (const d of [...descendants(t)]) {
      const r = raw(d), refs = r.componentPropertyReferences; if (!refs || r.removed) continue;
      if (refs.characters === k) r.characters = v;
      if (refs.visible === k) r.visible = v;
      if (refs.mainComponent === k && r.mainComponent !== registry.get(v)) rebuild(d, registry.get(v), true);
    }
    touch(t);
  };

  const METHODS = {
    appendChild(n, t, c) { insert(n, c, t.children.length); },
    insertChild(n, t, i, c) { insert(n, c, i); },
    clone(n, t) {
      if (t.type === 'PAGE') fail('clone on a page is not simulated');
      if (t.__sub) fail('clone on an instance sublayer');
      const dup = (src) => {
        const s = raw(src), extra = {};
        for (const [k, v] of Object.entries(s)) {
          if (['id', 'parent', 'children', 'removed', 'key'].includes(k)) continue;
          extra[k] = RAW.has(v) || !v || typeof v !== 'object' ? v : structuredClone(v);
        }
        const c = create(s.type, s.name, extra);
        for (const k of s.children) { const kc = dup(k); raw(c).children.push(kc); raw(kc).parent = c; }
        return c;
      };
      const c = dup(n);
      const p = t.parent ? raw(t.parent) : raw(figma.currentPage);
      p.children.splice(p.children.indexOf(n) + 1, 0, c); raw(c).parent = t.parent || figma.currentPage;
      touch(raw(c));
      return c;
    },
    remove(n, t) {
      if (t.type === 'PAGE') {
        if (pages.length === 1) fail('Cannot remove the last page');
        if (figma.currentPage === n) fail('Cannot remove the current page');
        pages.splice(pages.indexOf(n), 1); t.removed = true; return;
      }
      if (t.__sub) fail('Cannot remove an instance sublayer: ' + t.name);
      detach(n); for (const d of descendants(t)) raw(d).removed = true; t.parent = null; t.removed = true;
    },
    findOne(n, t, f) { for (const d of descendants(n)) if (f(d)) return d; return null; },
    findAll(n, t, f) { return [...descendants(n)].filter((d) => !f || f(d)); },
    loadAsync: async () => {},
    findAllWithCriteria(n, t, c) { return [...descendants(n)].filter((d) => !c || !c.types || c.types.includes(d.type)); },
    findChild(n, t, f) { return t.children.find(f) || null; },
    findChildren(n, t, f) { return t.children.filter(f || (() => true)); },
    getMainComponentAsync: async (n, t) => t.mainComponent,
    createInstance(n, t) {
      if (t.type !== 'COMPONENT') fail(`createInstance on a ${t.type} (« ${t.name} »)`);
      compute();
      const set = setOf(n);
      const i = create('INSTANCE', set ? set.name : t.name, { mainComponent: n });
      copyProps(t, raw(i), LAYOUT); copyProps(t, raw(i), LOOK); Object.assign(raw(i), { x: 0, y: 0, layoutGrow: 0, layoutAlign: 'INHERIT', layoutPositioning: 'AUTO', visible: true });
      for (const k of t.children) copySub(k, i);
      insert(figma.currentPage, i, figma.currentPage.children.length);
      return i;
    },
    addComponentProperty(n, t, name, type, def, opts) {
      if (t.type !== 'COMPONENT' && t.type !== 'COMPONENT_SET') fail('addComponentProperty on a ' + t.type);
      if (setOf(n)) fail(`Can only add component properties to a component set or non-variant component: « ${name} » must be added to « ${n.parent.name} »`);
      if (Object.keys(t.__defs || {}).some((k) => k.split('#')[0] === name)) fail(`Duplicate property: ${name} on ${t.name}`);
      if (!['BOOLEAN', 'TEXT', 'INSTANCE_SWAP'].includes(type)) fail(`Unknown property type: ${type} (${name})`);
      if (type === 'BOOLEAN' && typeof def !== 'boolean') fail(`Property ${name}: a boolean default is expected`);
      if (type === 'TEXT' && typeof def !== 'string') fail(`Property ${name}: a text default is expected`);
      if (type === 'INSTANCE_SWAP') {
        const c = registry.get(def); if (!c || c.type !== 'COMPONENT') fail(`Property ${name}: the default value must be the id of a component`);
        for (const pv of (opts && opts.preferredValues) || []) if (!pv || !pv.key || !['COMPONENT', 'COMPONENT_SET'].includes(pv.type)) fail(`Property ${name}: invalid preferred value`);
      }
      const k = `${name}#${++propCount}:0`; (t.__defs ||= {})[k] = { type, defaultValue: def }; return k;
    },
    setProperties(n, t, o) {
      if (t.type !== 'INSTANCE') fail('setProperties on a ' + t.type);
      const mc = t.mainComponent, set = setOf(mc), defs = raw(set || mc).__defs || {};
      const axes = set ? variantsOf(mc) : {};
      for (const [k, v] of Object.entries(o)) {
        if (k in axes) continue;
        const d = defs[k]; if (!d) fail(`Could not find a component property with name: '${k}' on ${(set || mc).name} (known: ${[...Object.keys(axes), ...Object.keys(defs)].join(', ')})`);
        if (d.type === 'TEXT' && typeof v !== 'string') fail(`Property ${k}: a text is expected`);
        if (d.type === 'BOOLEAN' && typeof v !== 'boolean') fail(`Property ${k}: a boolean is expected`);
        if (d.type === 'INSTANCE_SWAP' && !(registry.get(v) && registry.get(v).type === 'COMPONENT')) fail(`Property ${k}: the id of a component is expected`);
        (t.__values ||= {})[k] = v;
      }
      const wanted = { ...axes }; let change = false;
      for (const a of Object.keys(wanted)) if (a in o) { wanted[a] = o[a]; change = true; }
      if (change) {
        const target = set.children.find((c) => Object.entries(variantsOf(c)).every(([a, v]) => wanted[a] === v));
        if (!target) fail(`Variant not found in ${set.name}: ${JSON.stringify(wanted)}`);
        rebuild(n, target, !!t.__resized);
      }
      applyValues(n);
    },
    swapComponent(n, t, c) { if (t.type !== 'INSTANCE') fail('swapComponent on a ' + t.type); if (!c || c.type !== 'COMPONENT') fail('swapComponent: a component is expected'); rebuild(n, c, !!t.__resized); },
    resize(n, t, w, h) {
      if (!(w >= 0.01 && h >= 0.01)) fail(`resize: invalid size ${w} × ${h} (${t.name})`);
      t.width = w; t.height = h; if (t.type === 'INSTANCE') t.__resized = true;
      if (isAuto(t)) { t.primaryAxisSizingMode = 'FIXED'; t.counterAxisSizingMode = 'FIXED'; }
      if (t.type === 'TEXT' && t.textAutoResize === 'WIDTH_AND_HEIGHT') t.textAutoResize = 'NONE';
    },
    resizeWithoutConstraints(n, t, w, h) { if (!(w >= 0.01 && h >= 0.01)) fail(`resizeWithoutConstraints: invalid size (${t.name})`); t.width = w; t.height = h; },
    rescale(n, t, s) {
      if (!(s >= 0.01)) fail(`rescale: invalid factor ${s} (${t.name})`);
      t.width *= s; t.height *= s; if (t.type === 'INSTANCE') t.__resized = true;
      for (const d of descendants(t)) { const r = raw(d); r.x *= s; r.y *= s; r.width *= s; r.height *= s; }
    },
    setBoundVariable(n, t, field, v) {
      if (!v) fail(`Missing variable for ${field} on « ${t.name} »`);
      if (!FLOAT_FIELDS.includes(field)) fail('This field cannot be bound to a variable: ' + field);
      if (v.resolvedType !== 'FLOAT') fail(`Variable ${v.name} (${v.resolvedType}) bound to the number field ${field}`);
      if (field === 'counterAxisSpacing' && t.layoutWrap !== 'WRAP') fail('counterAxisSpacing without wrap: ' + t.name);
      t[field] = valueOf(v);
    },
    setTextStyleIdAsync: async (n, t, id) => { CHECK.textStyleId(n, t, id); t.textStyleId = id; touch(t); },
    setEffectStyleIdAsync: async (n, t, id) => { CHECK.effectStyleId(n, t, id); t.effectStyleId = id; },
    lockAspectRatio() {}, unlockAspectRatio() {},
    setPluginData(n, t, k, v) { if (typeof k !== 'string' || typeof v !== 'string') fail('setPluginData expects two strings'); if (v) t.__data[k] = v; else delete t.__data[k]; },
    getPluginData(n, t, k) { return t.__data[k] || ''; },
    setReactionsAsync: async (n, t, list) => {
      if (!Array.isArray(list)) fail('setReactionsAsync expects a list');
      if (t.__sub) fail('Prototype link on an instance sublayer: ' + t.name + '. Put it on the outermost instance.');
      for (const r of list) {
        if (!r.trigger || !r.trigger.type || !Array.isArray(r.actions)) fail('Malformed reaction on ' + t.name);
        for (const a of r.actions) if (a.type === 'NODE' && a.destinationId !== null) {
          const d = registry.get(a.destinationId);
          if (!d || d.removed || d.parent.type !== 'PAGE' && d.parent.type !== 'SECTION') fail('The destination of a link must be a top-level frame: ' + t.name);
          let p = n; while (p && p.type !== 'PAGE') p = p.parent;
          let q = d; while (q && q.type !== 'PAGE') q = q.parent;
          if (p !== q) fail(`A prototype link cannot go to another page: « ${t.name} » to « ${d.name} »`);
        }
      }
      t.reactions = list;
    },
  };
  const READS = new Set(['findOne', 'findAll', 'findAllWithCriteria', 'findChild', 'findChildren', 'getPluginData', 'getMainComponentAsync', 'createInstance', 'lockAspectRatio', 'unlockAspectRatio', 'setPluginData', 'setReactionsAsync']);

  function create(type, name, extra = {}) {
    const t = {
      id: (type === 'PAGE' ? 'p:' : 'm:') + (++uid), type, name: name ?? type, mainComponent: null, children: [], parent: null, removed: false,
      width: 100, height: 100, x: 0, y: 0, fills: [], strokes: [], strokeWeight: 1, effects: [], visible: true, opacity: 1, rotation: 0, cornerRadius: 0,
      layoutMode: 'NONE', layoutWrap: 'NO_WRAP', primaryAxisSizingMode: 'FIXED', counterAxisSizingMode: 'FIXED', primaryAxisAlignItems: 'MIN', counterAxisAlignItems: 'MIN',
      itemSpacing: 0, counterAxisSpacing: 0, paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0, layoutGrow: 0, layoutAlign: 'INHERIT', layoutPositioning: 'AUTO', clipsContent: true,
      __sub: false, __data: {}, reactions: [], description: '', fontName: { family: 'Inter', style: 'Regular' }, constraints: { horizontal: 'MIN', vertical: 'MIN' }, ...extra,
    };
    if (type === 'FRAME' || type === 'COMPONENT') t.fills = extra.fills || [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]; // like Figma: new frames are white
    if (type === 'TEXT') for (const [k, v] of Object.entries({ textAutoResize: 'WIDTH_AND_HEIGHT', characters: '', __size: 12, __line: null })) if (!(k in extra)) t[k] = v;
    if (type === 'COMPONENT' || type === 'COMPONENT_SET') t.key = 'key-' + t.id;
    if (type === 'PAGE') t.flowStartingPoints = [];
    for (const k of { TEXT: ['clipsContent', 'constraints'], PAGE: ['clipsContent', 'constraints', 'strokes'], GROUP: ['constraints', 'strokes'] }[type] || []) if (!(k in extra)) delete t[k];
    return wrap(t);
  }
  // The layer seen by scripts: it checks what is written and computes the layout when a size is read.
  function wrap(t) {
    const MEASURES = ['width', 'height', 'x', 'y', 'absoluteBoundingBox'];
    const n = new Proxy(t, {
      get(_, p) {
        if (p === 'componentPropertyDefinitions') {
          if (t.type !== 'COMPONENT' && t.type !== 'COMPONENT_SET') fail('componentPropertyDefinitions on a ' + t.type);
          if (t.type === 'COMPONENT' && setOf(n)) fail('Can only get component property definitions of a component set or non-variant component');
          const defs = { ...(t.__defs || {}) };
          if (t.type === 'COMPONENT_SET') {
            const opts = {};
            for (const c of t.children) for (const [k, x] of Object.entries(variantsOf(c))) if (!(opts[k] ||= []).includes(x)) opts[k].push(x);
            for (const [k, l] of Object.entries(opts)) defs[k] = { type: 'VARIANT', defaultValue: l[0], variantOptions: l };
          }
          return defs;
        }
        if (p === 'variantProperties') return t.type === 'COMPONENT' && setOf(n) ? variantsOf(n) : null;
        if (typeof p === 'string' && Object.hasOwn(METHODS, p)) return (...a) => {
          if (t.removed) fail(`in ${p}: The node with id ${t.id} does not exist`);
          if (!READS.has(p)) touch(t);
          const r = METHODS[p](n, t, ...a);
          if (!READS.has(p) && !t.removed) touch(t);
          return r;
        };
        if (MEASURES.includes(p)) compute();
        if (p === 'layoutSizingHorizontal') return sizing(t, 'H');
        if (p === 'layoutSizingVertical') return sizing(t, 'V');
        if (p === 'absoluteBoundingBox') { let { x, y } = t; for (let q = t.parent && raw(t.parent); q && q.type !== 'PAGE'; q = q.parent && raw(q.parent)) { x += q.x; y += q.y; } return { x, y, width: t.width, height: t.height }; }
        if (p in t) return t[p];
        if (p === 'then' || p === 'toJSON' || typeof p === 'symbol') return undefined;
        if (p === 'componentPropertyReferences') return null;
        unknown.add(t.type + '.' + String(p));
        return soft();
      },
      set(_, p, v) {
        if (t.removed) fail(`in set_${String(p)}: The node with id ${t.id} does not exist`);
        if (READONLY.includes(p)) fail(`in set_${String(p)}: no setter for property (« ${t.name} »)`);
        if (CHECK[p]) CHECK[p](n, t, v);
        if (t.__kept && (p === 'strokes' || p === 'fills')) { if (JSON.stringify(v) === JSON.stringify(t.__kept)) return true; delete t.__kept; } // seen in Figma: the remembered colour, set again, changes nothing
        touch(t);
        if (p === 'layoutSizingHorizontal' || p === 'layoutSizingVertical') { setSizing(t, p === 'layoutSizingHorizontal' ? 'H' : 'V', v); return true; }
        if (p === 'layoutMode' && v !== 'NONE' && t.layoutMode === 'NONE') { t.primaryAxisSizingMode = 'AUTO'; t.counterAxisSizingMode = 'AUTO'; }
        if (p === 'strokeWeight') for (const k of ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) delete t[k];
        if (p === 'cornerRadius') for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) delete t[k];
        t[p] = p === 'characters' ? String(v) : v;
        return true;
      },
      has: (_, p) => p in t || Object.hasOwn(METHODS, p),
    });
    registry.set(t.id, n); RAW.set(n, t);
    return n;
  }

  // ---------- Variables ----------
  const SCOPES = ['ALL_SCOPES', 'TEXT_CONTENT', 'CORNER_RADIUS', 'WIDTH_HEIGHT', 'GAP', 'ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR', 'STROKE_FLOAT', 'EFFECT_FLOAT', 'EFFECT_COLOR', 'OPACITY', 'FONT_FAMILY', 'FONT_STYLE', 'FONT_WEIGHT', 'FONT_SIZE', 'LINE_HEIGHT', 'LETTER_SPACING', 'PARAGRAPH_SPACING', 'PARAGRAPH_INDENT'];
  const createCollection = (name) => {
    if (typeof name !== 'string' || !name) fail('Invalid collection name');
    const id = ++uid;
    const c = { id: 'VariableCollectionId:' + id, name, modes: [{ modeId: id + ':0', name: 'Mode 1' }], defaultModeId: id + ':0' };
    c.renameMode = (m, n) => { const x = c.modes.find((y) => y.modeId === m); if (!x) fail('Unknown mode'); x.name = n; };
    c.addMode = () => fail('in addMode: Limited to 1 modes only');
    c.remove = () => { collections.splice(collections.indexOf(c), 1); for (const v of variables.filter((x) => x.variableCollectionId === c.id)) variables.splice(variables.indexOf(v), 1); };
    Object.defineProperty(c, 'variableIds', { get: () => variables.filter((v) => v.variableCollectionId === c.id).map((v) => v.id) });
    collections.push(c); return c;
  };
  const createVariable = (name, col, type) => {
    if (typeof col === 'string') fail('createVariable: pass the collection, not its id');
    if (!col || !collections.includes(col)) fail('Unknown collection for the variable ' + name);
    if (!['COLOR', 'FLOAT', 'STRING', 'BOOLEAN'].includes(type)) fail('Unknown variable type: ' + type);
    if (!name || /[.{}$]/.test(name) || name.startsWith('/') || name.endsWith('/') || name.includes('//')) fail(`in createVariable: invalid variable name « ${name} »`);
    if (variables.some((x) => x.variableCollectionId === col.id && x.name === name)) fail(`in createVariable: duplicate variable name in ${col.name}: ${name}`);
    const v = { id: 'VariableID:' + (++uid), name, resolvedType: type, variableCollectionId: col.id, valuesByMode: {}, description: '', codeSyntax: {} };
    let scopes = ['ALL_SCOPES'];
    Object.defineProperty(v, 'scopes', { enumerable: true, get: () => scopes, set: (s) => { if (!Array.isArray(s) || s.some((x) => !SCOPES.includes(x))) fail(`Invalid scopes for ${name}: ${s}`); if (s.includes('ALL_SCOPES') && s.length > 1) fail('ALL_SCOPES must be alone'); scopes = s; } });
    v.setValueForMode = (m, val) => {
      if (!col.modes.some((x) => x.modeId === m)) fail('Unknown mode for ' + name);
      if (val && val.type === 'VARIABLE_ALIAS') { const target = variables.find((x) => x.id === val.id); if (!target) fail('Alias to an unknown variable'); if (target.resolvedType !== type) fail(`Alias of type ${target.resolvedType} for the ${type} variable ${name}`); }
      else if (type === 'COLOR') { if (!val || [val.r, val.g, val.b].some((x) => typeof x !== 'number' || !(x >= 0 && x <= 1)) || ('a' in val && !(val.a >= 0 && val.a <= 1))) fail('Invalid colour for ' + name); }
      else if (type === 'FLOAT' && (typeof val !== 'number' || Number.isNaN(val))) fail('Invalid number for ' + name);
      v.valuesByMode[m] = val;
    };
    v.setVariableCodeSyntax = (pf, s) => { if (!['WEB', 'ANDROID', 'iOS'].includes(pf)) fail('Unknown platform: ' + pf); v.codeSyntax[pf] = s; };
    v.remove = () => variables.splice(variables.indexOf(v), 1);
    variables.push(v); return v;
  };

  // ---------- Styles ----------
  const guarded = (o, prop, initial, check) => { let x = initial; Object.defineProperty(o, prop, { enumerable: true, get: () => x, set: (v) => { check(v); x = v; } }); };
  const createStyle = (type) => {
    const s = { id: 'S:' + (++uid), type, name: '', description: '' };
    if (type === 'TEXT') {
      guarded(s, 'fontName', { family: 'Inter', style: 'Regular' }, (v) => { if (!loaded.has(fontKey(v))) fail(`Font not loaded for the style: ${v.family} ${v.style}`); });
      guarded(s, 'fontSize', 12, (v) => { if (!(v >= 1)) fail('Invalid font size'); });
      guarded(s, 'lineHeight', { unit: 'AUTO' }, (v) => { if (!v || !['PIXELS', 'PERCENT', 'AUTO'].includes(v.unit)) fail('Invalid lineHeight'); });
      guarded(s, 'letterSpacing', { unit: 'PERCENT', value: 0 }, (v) => { if (!v || !['PIXELS', 'PERCENT'].includes(v.unit)) fail('Invalid letterSpacing'); });
    } else guarded(s, 'effects', [], (v) => {
      for (const e of v) {
        if (!['DROP_SHADOW', 'INNER_SHADOW', 'LAYER_BLUR', 'BACKGROUND_BLUR'].includes(e.type)) fail('Unknown effect: ' + e.type);
        if (!e.type.endsWith('SHADOW')) continue;
        for (const k of ['color', 'offset', 'radius', 'visible', 'blendMode']) if (!(k in e)) fail(`Incomplete shadow (${k}) in ${s.name}`);
        if (!('a' in e.color)) fail('Shadow colour without « a » in ' + s.name);
      }
    });
    s.remove = () => styles.delete(s.id);
    styles.set(s.id, s); return s;
  };

  // ---------- The figma object ----------
  const notes = [];
  const onPage = (type, extra) => () => { const n = create(type, undefined, extra); insert(figma.currentPage, n, figma.currentPage.children.length); return n; };
  const SHAPES = { path: 'VECTOR', circle: 'ELLIPSE', ellipse: 'ELLIPSE', rect: 'RECTANGLE', line: 'LINE', polyline: 'VECTOR', polygon: 'VECTOR' };
  const rootData = {};
  const root = {
    type: 'DOCUMENT', get children() { return pages; },
    getPluginData: (k) => rootData[k] || '', setPluginData: (k, v) => { if (v) rootData[k] = String(v); else delete rootData[k]; },
    insertChild(i, p) { if (!p || p.type !== 'PAGE') fail('insertChild: a page is expected'); pages.splice(pages.indexOf(p), 1); pages.splice(i, 0, p); },
    appendChild(p) { root.insertChild(pages.length, p); },
  };
  const figma = {
    root, currentPage: null, mixed: Symbol('mixed'), viewport: soft(),
    loadAllPagesAsync: async () => {},
    setCurrentPageAsync: async (p) => { if (!p || p.type !== 'PAGE' || !pages.includes(p)) fail('setCurrentPageAsync: a page is expected'); figma.currentPage = p; },
    createPage: () => { if (pages.length >= maxPages) fail(`in createPage: The Starter plan only comes with ${maxPages} pages. Upgrade to Professional for unlimited pages.`); const p = create('PAGE', 'Page ' + (pages.length + 1)); pages.push(p); return p; },
    getNodeByIdAsync: async (id) => { const n = registry.get(id); return n && !n.removed ? n : null; },
    listAvailableFontsAsync: async () => fonts.map((f) => ({ fontName: { ...f } })),
    loadFontAsync: async (f) => { if (!anyFont && !fonts.some((d) => fontKey(d) === fontKey(f))) fail(`The font "${f.family} ${f.style}" could not be loaded`); loaded.add(fontKey(f)); },
    getLocalTextStylesAsync: async () => [...styles.values()].filter((s) => s.type === 'TEXT'),
    getLocalEffectStylesAsync: async () => [...styles.values()].filter((s) => s.type === 'EFFECT'),
    createTextStyle: () => createStyle('TEXT'),
    createEffectStyle: () => createStyle('EFFECT'),
    variables: {
      createVariableCollection: createCollection, createVariable,
      createVariableAlias: (v) => { if (!v || !variables.includes(v)) fail('createVariableAlias: unknown variable'); return { type: 'VARIABLE_ALIAS', id: v.id }; },
      getLocalVariableCollectionsAsync: async () => [...collections],
      getLocalVariablesAsync: async (type) => variables.filter((v) => !type || v.resolvedType === type),
      getVariableByIdAsync: async (id) => variables.find((v) => v.id === id) || null,
      setBoundVariableForPaint: (p, field, v) => { if (!v) fail('Missing colour variable'); if (v.resolvedType !== 'COLOR') fail(`Variable ${v.name} bound to a colour but it is a ${v.resolvedType}`); if (field !== 'color') fail('Unknown paint field: ' + field); return { ...p, boundVariables: { color: { type: 'VARIABLE_ALIAS', id: v.id } } }; },
    },
    createFrame: onPage('FRAME'), createComponent: onPage('COMPONENT'), createText: onPage('TEXT', { width: 10, height: 10 }),
    createRectangle: onPage('RECTANGLE'), createEllipse: onPage('ELLIPSE'), createLine: onPage('LINE', { height: 0 }), createSection: onPage('SECTION'),
    createImage: (bytes) => { if (!bytes || !bytes.length) fail('Empty image'); return { hash: 'img:' + bytes.length }; },
    base64Decode: (s) => new Uint8Array(Buffer.from(s, 'base64')),
    createNodeFromSvg: (svg) => {
      if (typeof svg !== 'string' || !/^<svg[\s>]/.test(svg.trim())) fail('createNodeFromSvg: invalid SVG');
      if (/<mask|<clipPath|<filter|<use|<image/.test(svg)) fail('SVG with a mask, a clip path, a filter, <use> or an image: Figma imports these badly, flatten the drawing first');
      const box = ((svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 100 100').trim().split(/[\s,]+/).map(Number);
      const w = Number((svg.match(/<svg[^>]*\swidth="([\d.]+)"/) || [])[1] || box[2]), h = Number((svg.match(/<svg[^>]*\sheight="([\d.]+)"/) || [])[1] || box[3]);
      const f = figma.createFrame(); f.resize(w, h); f.name = 'svg'; f.fills = [];
      for (const m of svg.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)\/?>/g)) {
        const has = (a) => new RegExp(`\\s${a}="(?!none)[^"]+"`).test(m[2]), black = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
        insert(f, create(SHAPES[m[1]], m[1], { width: w, height: h, strokes: has('stroke') ? black : [], fills: has('fill') ? black : [], __svg: `<${m[1]}${m[2]}/>`, __box: box }), f.children.length);
      }
      if (!f.children.length) fail('SVG without any shape');
      return f;
    },
    createComponentFromNode: (node) => {
      if (!node || node.__sub || ['PAGE', 'COMPONENT', 'INSTANCE'].includes(node.type)) fail('createComponentFromNode: invalid layer');
      if (ancestor(node, 'COMPONENT') || ancestor(node, 'INSTANCE')) fail('createComponentFromNode: the layer is already inside a component');
      compute();
      const parent = node.parent, i = parent.children.indexOf(node), c = create('COMPONENT', node.name);
      copyProps(raw(node), raw(c), LAYOUT); copyProps(raw(node), raw(c), LOOK);
      for (const k of node.children.slice()) insert(c, k, c.children.length);
      detach(node); raw(node).removed = true; insert(parent, c, i);
      return c;
    },
    combineAsVariants: (comps, parent) => {
      for (const c of comps) if (c.type !== 'COMPONENT') fail(`combineAsVariants: « ${c.name} » is not a component`);
      const names = comps.map((c) => { variantsOf(c); return c.name; });
      if (new Set(names).size !== names.length) fail('Duplicate variants: ' + names.join(' | '));
      const s = create('COMPONENT_SET', 'Component set'); insert(parent, s, parent.children.length);
      for (const c of comps) insert(s, c, s.children.length);
      return s;
    },
    notify: (message, o) => { notes.push({ message, error: !!(o && o.error) }); },
  };
  for (const name of startPages || ['Page 1']) pages.push(create('PAGE', name));
  figma.currentPage = pages[0];

  // ---------- Layout ----------
  const memo = (f) => { const known = new Map(); return (x) => { let v = known.get(x); if (v === undefined) known.set(x, v = f(x)); return v; }; };
  const charWidth = memo((ch) => {
    if (ch === '\u202f') return 0.18;
    if (/\s/.test(ch)) return 0.27;
    if (/[iljI.,:;'’!|()[\]·]/.test(ch)) return 0.3;
    if (/[ftr/-]/.test(ch)) return 0.4;
    if (/[mwMW@]/.test(ch)) return 0.86;
    if (/[A-ZÀ-ÖØ-Þ0-9#%&«»]/.test(ch)) return 0.66;
    return 0.56;
  });
  const boldStyle = memo((style) => /semi|bold|black|heavy/i.test(style)), isBold = (r) => boldStyle(r.fontName.style);
  const textWidth = memo((s) => [...s].reduce((a, ch) => a + charWidth(ch), 0));
  const lineWidth = (s, r) => textWidth(s) * r.__size * (isBold(r) ? 1.06 : 1);
  const lineHeight = (r) => r.__line || Math.round(r.__size * 1.2);
  const wrapText = (r, width) => r.characters.split('\n').flatMap((para) => {
    const out = []; let line = '';
    for (const word of para.split(' ')) { const next = line ? line + ' ' + word : word; if (line && lineWidth(next, r) > width) { out.push(line); line = word; } else line = next; }
    return [...out, line];
  });
  const inFlow = (r) => r.children.map(raw).filter((k) => k.visible !== false && k.layoutPositioning !== 'ABSOLUTE');
  const margins = (r) => ({ H: [r.paddingLeft, r.paddingRight], V: [r.paddingTop, r.paddingBottom] });
  const DIM = { H: 'width', V: 'height' }, POS = { H: 'x', V: 'y' };
  const measure = (r) => {
    if (r.type === 'TEXT') {
      if (r.textAutoResize === 'WIDTH_AND_HEIGHT') { const ls = r.characters.split('\n'); r.width = Math.max(1, ...ls.map((l) => lineWidth(l, r))); r.height = ls.length * lineHeight(r); }
      else if (r.textAutoResize === 'HEIGHT') r.height = wrapText(r, r.width).length * lineHeight(r);
      return;
    }
    if (!isAuto(r)) { for (const k of r.children) measure(raw(k)); return; }
    const aP = axisOf(r), aC = aP === 'H' ? 'V' : 'H', P = DIM[aP], C = DIM[aC];
    const m = margins(r), mP = m[aP][0] + m[aP][1], mC = m[aC][0] + m[aC][1];
    const flow = inFlow(r);
    for (const k of r.children.map(raw)) if (!flow.includes(k)) measure(k);
    const hugP = sizing(r, aP) === 'HUG', hugC = sizing(r, aC) === 'HUG';
    const wraps = aP === 'H' && r.layoutWrap === 'WRAP' && !hugP;
    const gP = r.itemSpacing, gC = r.counterAxisSpacing;
    const fillC = flow.filter((k) => sizing(k, aC) === 'FILL'), fillP = wraps || hugP ? [] : flow.filter((k) => sizing(k, aP) === 'FILL');
    if (!hugC) for (const k of fillC) k[C] = Math.max(0.01, r[C] - mC);
    for (const k of flow) if (!(hugC && fillC.includes(k)) && !fillP.includes(k)) measure(k); // the stretched ones are measured once their size is known
    if (fillP.length) {
      const used = flow.filter((k) => !fillP.includes(k)).reduce((a, k) => a + k[P], 0) + gP * (flow.length - 1);
      const share = Math.max(0.01, (r[P] - mP - used) / fillP.length);
      for (const k of fillP) { k[P] = share; measure(k); }
    }
    if (hugC && fillC.length) {
      const others = flow.filter((k) => !fillC.includes(k)), size = others.length ? Math.max(...others.map((k) => k[C])) : 0.01;
      for (const k of fillC) { k[C] = size; measure(k); }
    }
    const placeC = (k, start, room) => { const al = r.counterAxisAlignItems; k[POS[aC]] = start + (al === 'CENTER' ? (room - k[C]) / 2 : al === 'MAX' ? room - k[C] : 0); };
    if (wraps) {
      const room = r[P] - mP, lines = []; let line = [], used = 0;
      for (const k of flow) { if (line.length && used + gP + k[P] > room + 0.5) { lines.push(line); line = []; used = 0; } used += (line.length ? gP : 0) + k[P]; line.push(k); }
      if (line.length) lines.push(line);
      let y = m[aC][0];
      for (const l of lines) { const size = Math.max(...l.map((k) => k[C])); let x = m[aP][0]; for (const k of l) { k[POS[aP]] = x; x += k[P] + gP; placeC(k, y, size); } y += size + gC; }
      const total = lines.reduce((a, l) => a + Math.max(...l.map((k) => k[C])), 0) + gC * Math.max(0, lines.length - 1) + mC;
      if (hugC) r[C] = Math.max(0.01, total);
      r.__content = { wrapped: true, total };
      return;
    }
    const sum = flow.reduce((a, k) => a + k[P], 0) + gP * Math.max(0, flow.length - 1);
    if (hugP) r[P] = Math.max(0.01, sum + mP);
    if (hugC) r[C] = Math.max(0.01, (flow.length ? Math.max(...flow.map((k) => k[C])) : 0) + mC);
    const al = r.primaryAxisAlignItems, rest = r[P] - mP - sum;
    let pos = m[aP][0] + (al === 'CENTER' ? rest / 2 : al === 'MAX' ? rest : 0);
    const step = al === 'SPACE_BETWEEN' && flow.length > 1 ? gP + rest / (flow.length - 1) : gP;
    for (const k of flow) { k[POS[aP]] = pos; pos += k[P] + step; placeC(k, m[aC][0], r[C] - mC); }
    r.__content = { sum };
  };
  function compute() {
    if (computing || !dirty.size) return;
    computing = true;
    try { for (const t of dirty) if (!t.removed) measure(t); dirty.clear(); } finally { computing = false; }
  }

  // ---------- Reports ----------
  const path = (r) => { const a = []; for (let q = r; q && q.type !== 'PAGE'; q = q.parent && raw(q.parent)) a.unshift(`« ${q.name} »`); return (a.length > 4 ? ['…', ...a.slice(-4)] : a).join(' › '); };
  const px = (v) => Math.round(v) + ' px';
  /** Layers that overlap on a page and contents that overflow their frame. */
  const problems = () => {
    compute();
    const out = [], WORD = { H: 'width', V: 'height' };
    const visit = (r) => {
      if (r.type === 'TEXT' || r.type === 'COMPONENT_SET' && !r.children.length) return;
      const kids = r.children.map(raw).filter((k) => k.visible !== false);
      if (isAuto(r)) {
        const aP = axisOf(r), aC = aP === 'H' ? 'V' : 'H', P = DIM[aP], C = DIM[aC], m = margins(r), mP = m[aP][0] + m[aP][1], mC = m[aC][0] + m[aC][1];
        const flow = inFlow(r), hugP = sizing(r, aP) === 'HUG', hugC = sizing(r, aC) === 'HUG';
        const scrolls = (a) => ['BOTH', a === 'H' ? 'HORIZONTAL' : 'VERTICAL'].includes(r.overflowDirection);
        if (r.__content && r.__content.wrapped) {
          for (const k of flow) if (k[P] > r[P] - mP + 1) out.push(`${path(k)} is wider (${px(k[P])}) than the grid that holds it (${px(r[P] - mP)})`);
          if (!hugC && r.__content.total > r[C] + 1 && !scrolls(aC)) out.push(`the content of ${path(r)} overflows its ${WORD[aC]} by ${px(r.__content.total - r[C])}`);
        } else if (flow.length) {
          if (!hugP && r.__content && r.__content.sum + mP > r[P] + 1 && !scrolls(aP)) out.push(`the content of ${path(r)} overflows its ${WORD[aP]} by ${px(r.__content.sum + mP - r[P])}`);
          if (!hugC && !scrolls(aC)) for (const k of flow) if (k[C] + mC > r[C] + 1) out.push(`${path(k)} overflows ${path(r)} in ${WORD[aC]} by ${px(k[C] + mC - r[C])}`);
        }
      } else if (!['GROUP', 'INSTANCE'].includes(r.type)) {
        for (const k of kids) { const d = Math.max(-k.x, -k.y, k.x + k.width - r.width, k.y + k.height - r.height); if (d > 1) out.push(`${path(k)} sticks out of ${path(r)} by ${px(d)}`); }
      }
      for (const k of kids) visit(k);
    };
    for (const p of pages) {
      const top = p.children.map(raw).filter((k) => k.visible !== false);
      for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
        const a = top[i], c = top[j], w = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x), h = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
        if (w > 0.5 && h > 0.5) out.push(`page « ${p.name} »: « ${a.name} » and « ${c.name} » overlap by ${Math.round(w)} × ${px(h)}`);
      }
      for (const k of top) visit(k);
    }
    return out;
  };
  /** Text description of the whole document: two equal fingerprints mean that nothing changed. */
  const fingerprint = () => {
    compute();
    const plain = (v) => JSON.stringify(v, (k, x) => (RAW.has(x) ? raw(x).id : k === 'id' && typeof x === 'string' && x.startsWith('S:') ? x : typeof x === 'number' ? Math.round(x * 100) / 100 : x));
    const tree = (n) => { const { children, parent, __content, ...rest } = raw(n); return plain(rest) + (children.length ? '[' + children.map(tree).join(',') + ']' : ''); };
    return [pages.map(tree).join('\n'), plain(collections), plain(variables), plain([...styles.values()]), plain(rootData)].join('\n');
  };
  const summary = () => { const count = {}; for (const p of pages) for (const d of descendants(p)) count[d.type] = (count[d.type] || 0) + 1; return { pages: pages.map((p) => `${p.name} (${p.children.length})`), variables: variables.length, styles: styles.size, layers: count }; };

  return { figma, notes, unknown, problems, fingerprint, summary, compute, raw, valueOf, pages, styles, variables, wrapText, lineHeight, isBold };
}
