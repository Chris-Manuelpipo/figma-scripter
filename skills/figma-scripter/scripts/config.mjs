// Reads figma.json, fills in the defaults and reports every mistake at once.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCALES = {
  en: {
    names: { palette: 'Palette', colors: 'Colors', dimensions: 'Dimensions', radius: 'Radius', space: 'Space', height: 'Height', icon: 'Icon' },
    messages: { done: 'Done. {title}.', error: 'Error: ', already: 'Already done ({what}). Nothing was changed.', links: '{count} links placed.', allLinked: 'prototype links' },
    boards: {
      colors: 'Colors', colorsNote: 'Every colour has a role. Always pick from the « Colors » collection, never from the palette.', paletteHint: 'Raw shade. Use the « {colors} » collection instead.',
      type: 'Typography', typeNote: 'Always use a text style, never a free size.', shapes: 'Shapes and spacing', shapesNote: 'Corners, spacing, heights and shadows, all bound to variables.',
      shadows: 'Shadows', icons: 'Icons', iconsNote: 'Components of 24 × 24. Resize them with Shift held, and change their colour with a role.', full: 'full',
    },
  },
  fr: {
    names: { palette: 'Palette', colors: 'Couleurs', dimensions: 'Dimensions', radius: 'Rayon', space: 'Espace', height: 'Hauteur', icon: 'Icône' },
    messages: { done: 'Terminé. {title}.', error: 'Erreur : ', already: 'Déjà fait ({what}). Rien n’a changé.', links: '{count} liens posés.', allLinked: 'liens du prototype' },
    boards: {
      colors: 'Couleurs', colorsNote: 'Chaque couleur a un rôle. Prenez toujours une couleur de la collection « Couleurs », jamais une teinte de la palette.', paletteHint: 'Teinte de base. Utilisez plutôt la collection « {colors} ».',
      type: 'Typographie', typeNote: 'Prenez toujours un style de texte, jamais une taille libre.', shapes: 'Formes et espacements', shapesNote: 'Les coins, les espacements, les hauteurs et les ombres sont liés à des variables.',
      shadows: 'Ombres', icons: 'Icônes', iconsNote: 'Des composants de 24 × 24. On les agrandit en gardant Maj, et on change leur couleur avec un rôle.', full: 'plein',
    },
  },
};
const SCOPES = { Text: 'text', Texte: 'text', Surface: 'surface', Background: 'surface', Fond: 'surface', Border: 'border', Bord: 'border' };
const COLOR_ROLES = ['text', 'muted', 'page', 'surface', 'border', 'accent'], STYLE_ROLES = ['title', 'heading', 'body', 'small', 'strong', 'caption'];
export const BUILTIN = ['foundations', 'links'];

// Outline icons become one single path: when an icon is swapped, Figma carries the colour over shape by shape,
// so two icons with a different number of shapes would end up half coloured.
const NUM = '[-+]?(?:\\d*\\.\\d+|\\d+\\.?)(?:e[-+]?\\d+)?';
function outline(tag, a) {
  const n = (k, d = 0) => (a[k] === undefined ? d : Number(a[k])), oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  if (tag === 'circle') return oval(n('cx'), n('cy'), n('r'), n('r'));
  if (tag === 'ellipse') return oval(n('cx'), n('cy'), n('rx'), n('ry'));
  if (tag === 'line') return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
  if (tag === 'polyline' || tag === 'polygon') return `M${a.points.trim()}${tag === 'polygon' ? 'z' : ''}`;
  if (tag === 'rect') {
    const x = n('x'), y = n('y'), w = n('width'), h = n('height'), rx = Math.min(n('rx', n('ry')), w / 2), ry = Math.min(n('ry', n('rx')), h / 2);
    if (!rx || !ry) return `M${x} ${y}h${w}v${h}h${-w}z`;
    const c = (dx, dy) => `a${rx} ${ry} 0 0 1 ${dx} ${dy}`;
    return `M${x + rx} ${y}h${w - 2 * rx}${c(rx, ry)}v${h - 2 * ry}${c(-rx, ry)}h${2 * rx - w}${c(-rx, -ry)}v${2 * ry - h}${c(rx, -ry)}z`;
  }
  // A path that starts with a relative « m »: its first point is absolute, what follows it without a letter is relative.
  return a.d.trim().replace(new RegExp(`^m\\s*(${NUM})[\\s,]*(${NUM})[\\s,]*(?=([-+.\\d])?)`), (_, x, y, more) => `M${x} ${y}${more ? 'l' : ''}`);
}
function onePath(body) {
  const shapes = [...body.matchAll(/<(\w+)\b([^>]*?)\/?>(?:<\/\1>)?/g)].map((m) => [m[1], Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]))]);
  const LOOK = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'opacity', 'transform'], look = (a) => JSON.stringify(LOOK.map((k) => a[k]));
  if (shapes.length < 2 || body.replace(/<[^>]*>/g, '').trim() || shapes.some(([tag, a]) => !/^(path|circle|ellipse|line|polyline|polygon|rect)$/.test(tag) || a.fill !== 'none' || a.transform || look(a) !== look(shapes[0][1]))) return body;
  return `<path d="${shapes.map(([tag, a]) => outline(tag, a)).join('')}"${LOOK.filter((k) => shapes[0][1][k]).map((k) => ` ${k}="${shapes[0][1][k]}"`).join('')}/>`;
}

// Puts the presentation attributes of the root on each shape, so that Figma does not depend on inheritance.
export function cleanSvg(svg, name) {
  const s = svg.replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<title>[\s\S]*?<\/title>/g, '').trim();
  const root = s.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>$/);
  if (!root) throw new Error(`icons/${name}.svg is not a plain SVG file`);
  const bad = s.match(/<(mask|clipPath|filter|use|image|style|linearGradient|radialGradient|text)\b/);
  if (bad) throw new Error(`icons/${name}.svg contains <${bad[1]}>: Figma imports it badly, flatten the icon first`);
  const attr = (a) => (root[1].match(new RegExp(`\\s${a}="([^"]*)"`)) || [])[1];
  const box = attr('viewBox') || `0 0 ${attr('width') || 24} ${attr('height') || 24}`;
  const inherit = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].map((a) => [a, attr(a)]).filter(([, v]) => v);
  const body = root[2].replace(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)(\/?)>/g, (_, tag, rest, close) =>
    `<${tag}${rest.trimEnd()}${inherit.filter(([a]) => !new RegExp(`\\s${a}=`).test(rest)).map(([a, v]) => ` ${a}="${v}"`).join('')}${close}>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${box}">${onePath(body)}</svg>`.replace(/currentColor/g, '#000000').replace(/\s+/g, ' ');
}

export const luminance = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const x = parseInt(hex.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function loadConfig(dir) {
  const file = join(dir, 'figma.json');
  if (!existsSync(file)) throw new Error(`No figma.json in ${dir}. Run « init » first, or pass the folder with --dir.`);
  let c; try { c = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new Error('figma.json is not valid JSON: ' + e.message); }
  const errors = [], need = (ok, m) => { if (!ok) errors.push(m); return ok; };
  const locale = c.locale || 'en', base = LOCALES[locale];
  if (!need(base, `locale « ${locale} »: known values are ${Object.keys(LOCALES).join(', ')}`)) throw new Error(errors[0]);
  const t = c.tokens || {}, obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const palette = obj(t.palette), colors = Object.fromEntries(Object.entries(obj(t.colors)).map(([k, v]) => [k, Array.isArray(v) ? { from: v[0], use: v[1] } : { from: v }]));
  const text = obj(t.text), shadows = obj(t.shadows), fonts = obj(t.fonts), radius = obj(t.radius), heights = obj(t.height), space = Array.isArray(t.space) ? t.space : [];
  const pages = c.pages || [], roles = obj(c.roles), screens = obj(c.screens), steps = c.steps || [];

  need(typeof c.file === 'string' && c.file, '« file » (the name of the Figma file) is missing');
  need(Array.isArray(pages) && pages.length > 1, '« pages » needs the component page first, then at least one page of screens');
  need(new Set(pages).size === pages.length, '« pages » has duplicates');
  const maxPages = c.maxPages === undefined ? 3 : c.maxPages;
  need(!maxPages || pages.length <= maxPages, `${pages.length} pages, but the plan allows ${maxPages} (maxPages)`);
  for (const p of pages.slice(1)) need(screens[p] && screens[p].width > 0 && screens[p].height > 0, `screens: width and height of « ${p} » are missing`);
  for (const n of [...Object.keys(palette), ...Object.keys(colors), ...Object.keys(radius), ...Object.keys(heights)]) need(!/[.{}$]/.test(n), `« ${n} »: Figma refuses . { } $ in variable names`);
  for (const [n, h] of Object.entries(palette)) need(/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(h), `palette « ${n} »: write the colour as #rrggbb or #rrggbbaa`);
  for (const [n, { from }] of Object.entries(colors)) { need(palette[from], `colors « ${n} »: « ${from} » is not in the palette`); need(n.includes('/'), `colors « ${n} »: name it « Group/Role »`); }
  for (const r of COLOR_ROLES) need(colors[roles[r]], `roles.${r} must name a colour (now: ${roles[r]})`);
  for (const r of STYLE_ROLES) need(text[roles[r]], `roles.${r} must name a text style (now: ${roles[r]})`);
  for (const [n, s] of Object.entries(text)) { need(fonts[s.font], `text « ${n} »: unknown font « ${s.font} »`); need(['Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold'].includes(s.weight), `text « ${n} »: unknown weight « ${s.weight} »`); need(s.size >= 1 && s.line >= s.size, `text « ${n} »: size and line are needed, with line ≥ size`); }
  for (const [n, s] of Object.entries(shadows)) for (const l of s.layers || [{}]) need(palette[l.color] && l.alpha >= 0 && l.alpha <= 1, `shadows « ${n} »: each layer needs a palette « color » and an « alpha » from 0 to 1`);
  for (const v of [...space, ...Object.values(radius), ...Object.values(heights)]) need(typeof v === 'number' && v >= 0, `radius, space and height are numbers (found ${JSON.stringify(v)})`);

  const ids = new Set();
  for (const s of steps) {
    need(/^\d+[a-z]?-[a-z0-9-]+$/.test(s.id || ''), `step « ${s.id} »: use a number and a short name, like 3-phone-screens`);
    need(!ids.has(s.id), `step « ${s.id} » appears twice`); ids.add(s.id);
    need(s.title, `step « ${s.id} »: title is missing`);
    if (s.builtin) need(BUILTIN.includes(s.builtin), `step « ${s.id} »: unknown builtin « ${s.builtin} »`);
    else need(existsSync(join(dir, 'steps', s.id + '.js')), `step « ${s.id} »: steps/${s.id}.js does not exist`);
  }
  need(steps[0] && steps[0].builtin === 'foundations', 'the first step must have "builtin": "foundations"');
  const icons = {};
  for (const n of c.icons || []) {
    const f = join(dir, 'icons', n + '.svg');
    if (!need(existsSync(f), `icons/${n}.svg does not exist (see the « icons » command)`)) continue;
    try { icons[n] = cleanSvg(readFileSync(f, 'utf8'), n); } catch (e) { errors.push(e.message); }
  }
  const pairs = [];
  for (const [a, b, min = 4.5] of c.contrast || []) {
    if (!need(colors[a] && colors[b], `contrast: « ${colors[a] ? b : a} » is not a colour`) || !palette[colors[a].from] || !palette[colors[b].from]) continue;
    const ratio = contrast(palette[colors[a].from], palette[colors[b].from]); pairs.push({ a, b, min, ratio });
    need(ratio >= min, `contrast of « ${a} » on « ${b} »: ${ratio.toFixed(2)}, at least ${min} is needed`);
  }
  if (errors.length) throw new Error('figma.json:\n' + errors.map((e) => '  - ' + e).join('\n'));
  return {
    file: c.file, locale, pages, maxPages, steps, pairs, fontFamilies: [...new Set(Object.values(fonts))],
    names: { ...base.names, ...c.names }, messages: base.messages, boards: base.boards, roles, screens, space, heights,
    cssPrefix: c.cssPrefix || '', scopes: { ...SCOPES, ...c.scopes }, tokens: { palette, colors, text, shadows, fonts, radius }, icons, links: c.links || {},
  };
}
