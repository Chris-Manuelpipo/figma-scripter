// Draws the document of the fake Figma as SVG: one drawing per screen and one per section.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFile, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WEIGHT = { thin: 100, extralight: 200, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
const weightOf = (font) => WEIGHT[font.style.replace(/\d+pt|italic|\s/gi, '').toLowerCase()] || 400;

/** [{ page, name, x, y, width, height, svg }]: the top-level layers, in the order of the pages. With links, what can be clicked carries data-to. */
export function drawAll(mock, { links = false } = {}) {
  const { raw } = mock; let top = 0, clips = 0, siblings = [];
  mock.compute();
  const color = (paints) => {
    const p = (paints || []).filter((x) => x.visible !== false).pop(); if (!p) return null;
    if (p.type !== 'SOLID') return { c: '#cccccc', a: 1 };
    const v = p.boundVariables && mock.variables.find((x) => x.id === p.boundVariables.color.id), { r, g, b, a = 1 } = v ? mock.valueOf(v) : p.color;
    return { c: '#' + [r, g, b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join(''), a: a * (p.opacity ?? 1) };
  };
  const attr = (name, k) => (k ? `${name}="${k.c}"${k.a < 1 ? ` ${name}-opacity="${k.a}"` : ''}` : `${name}="none"`);
  const outline = (r, inset) => {
    const w = Math.max(0, r.width - inset * 2), h = Math.max(0, r.height - inset * 2), max = Math.min(w, h) / 2;
    const [tl, tr, br, bl] = ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'].map((k) => Math.max(0, Math.min(max, (r[k] ?? r.cornerRadius ?? 0) - inset)));
    return `M${inset + tl} ${inset}h${w - tl - tr}a${tr} ${tr} 0 0 1 ${tr} ${tr}v${h - tr - br}a${br} ${br} 0 0 1 ${-br} ${br}h${-(w - br - bl)}a${bl} ${bl} 0 0 1 ${-bl} ${-bl}v${-(h - bl - tl)}a${tl} ${tl} 0 0 1 ${tl} ${-tl}z`;
  };
  // The estimated width is a little off: a text that hugs its words is drawn from the side that its neighbours hold.
  const hugged = (n, r) => {
    const p = r.parent && raw(r.parent); if (!p || !p.layoutMode || p.layoutMode === 'NONE') return null;
    const row = p.layoutMode === 'HORIZONTAL', near = p.children.filter((k) => raw(k).visible !== false);
    if (near.length === 1 || !row) return (row ? p.primaryAxisAlignItems : p.counterAxisAlignItems) === 'CENTER' || (row && near.length === 1 && p.primaryAxisSizingMode === 'AUTO') ? ['middle', r.width / 2] : null;
    const before = near.slice(0, -1);
    return raw(near[near.length - 1]) === r && (p.primaryAxisAlignItems === 'SPACE_BETWEEN' || before.some((k) => raw(k).layoutGrow)) ? ['end', r.width] : null;
  };
  const draw = (n, x = raw(n).x, y = raw(n).y) => {
    const r = raw(n); if (r.visible === false) return '';
    const parts = [], fill = color(r.fills), line = color(r.strokes);
    if (r.type === 'TEXT') {
      const lh = mock.lineHeight(r), lines = r.textAutoResize === 'WIDTH_AND_HEIGHT' ? r.characters.split('\n') : mock.wrapText(r, r.width);
      const [anchor, tx] = { CENTER: ['middle', r.width / 2], RIGHT: ['end', r.width] }[r.textAlignHorizontal] || (r.textAutoResize === 'WIDTH_AND_HEIGHT' ? hugged(n, r) : null) || ['start', 0];
      const weight = weightOf(r.fontName);
      parts.push(`<text font-family="'${esc(r.fontName.family)}',Inter,system-ui,sans-serif" font-size="${r.__size}" font-weight="${weight}" text-anchor="${anchor}" ${attr('fill', fill)}>${lines.map((l, i) => `<tspan x="${tx}" y="${(i * lh + lh / 2 + r.__size * 0.35).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`);
    } else if (r.__svg) {
      const [bx, by, bw, bh] = r.__box, tone = r.strokes.length ? line : fill;
      const own = r.__svg.replace(/="#[0-9a-f]{6}"/gi, `="${tone ? tone.c : 'none'}"`);
      parts.push(`<g transform="scale(${r.width / bw} ${r.height / bh}) translate(${-bx} ${-by})">${own}</g>`);
    } else if (r.type === 'ELLIPSE') parts.push(`<ellipse cx="${r.width / 2}" cy="${r.height / 2}" rx="${r.width / 2}" ry="${r.height / 2}" ${attr('fill', fill)} ${line ? `${attr('stroke', line)} stroke-width="${r.strokeWeight}"` : ''}/>`);
    else {
      const fx = r.effectStyleId && mock.styles.get(r.effectStyleId);
      for (const e of fx ? fx.effects : []) if (e.type === 'DROP_SHADOW') parts.push(`<path d="${outline(r, -e.spread)}" transform="translate(${e.offset.x} ${e.offset.y})" fill="rgb(${[e.color.r, e.color.g, e.color.b].map((v) => Math.round(v * 255)).join(' ')})" fill-opacity="${e.color.a}" style="filter:blur(${e.radius / 2}px)"/>`);
      if (fill) parts.push(`<path d="${outline(r, 0)}" ${attr('fill', fill)}/>`);
      if (line) {
        const side = (k) => r[k] ?? r.strokeWeight, [t, rt, b, l] = ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'].map(side);
        if (t === rt && t === b && t === l) { if (t) parts.push(`<path d="${outline(r, t / 2)}" fill="none" ${attr('stroke', line)} stroke-width="${t}"/>`); }
        else for (const [w, d] of [[t, `M0 ${t / 2}H${r.width}`], [b, `M0 ${r.height - b / 2}H${r.width}`], [l, `M${l / 2} 0V${r.height}`], [rt, `M${r.width - rt / 2} 0V${r.height}`]]) if (w) parts.push(`<path d="${d}" ${attr('stroke', line)} stroke-width="${w}"/>`);
      }
    }
    const kids = r.children.map((k) => draw(k)).join('');
    if (kids && r.clipsContent) { const id = `c${top}-${++clips}`; parts.push(`<clipPath id="${id}"><path d="${outline(r, 0)}"/></clipPath><g clip-path="url(#${id})">${kids}</g>`); } else parts.push(kids);
    const go = links && (r.reactions || []).flatMap((e) => e.actions || [e.action]).find((a) => a && a.type === 'NODE'), dest = go && siblings.find((s) => raw(s).id === go.destinationId);
    if (dest) parts.unshift(`<rect class="hit" width="${r.width}" height="${r.height}" fill="transparent"/>`);
    return `<g transform="translate(${x} ${y})"${r.opacity < 1 ? ` opacity="${r.opacity}"` : ''}${dest ? ` data-to="${esc(raw(dest).name)}"` : ''}>${parts.join('')}</g>`;
  };
  return mock.pages.flatMap((p) => (siblings = p.children).map((n) => {
    const r = raw(n), width = Math.ceil(r.width), height = Math.ceil(r.height); top++; clips = 0;
    return { page: p.name, name: r.name, type: r.type, x: r.x, y: r.y, width, height, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${draw(n, 0, 0)}</svg>` };
  }));
}
/** One address per family, with the weights that the texts use: Google Fonts refuses a whole request for one missing weight. */
export function fontUrls(mock) {
  const used = new Map(), note = (f) => { if (f && f.family) used.set(f.family, (used.get(f.family) || new Set()).add(weightOf(f))); };
  const visit = (n) => { const r = mock.raw(n); if (r.type === 'TEXT') note(r.fontName); r.children.forEach(visit); };
  for (const p of mock.pages) p.children.forEach(visit);
  return [...used].map(([family, weights]) => `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@${[...weights].sort((x, y) => x - y).join(';')}&display=swap`);
}
/** What the viewer needs to show a document. */
export function describe(mock) {
  const drawings = drawAll(mock, { links: true });
  return {
    fonts: fontUrls(mock),
    pages: mock.pages.map((p) => ({ name: p.name, frames: drawings.filter((d) => d.page === p.name).map(({ page, ...d }) => d), flows: p.flowStartingPoints.map((s) => ({ name: s.name, to: (p.children.find((n) => n.id === s.nodeId) || {}).name })).filter((s) => s.to) })),
  };
}

export function writePreview(mock, dir, filter) {
  const fonts = `<style>${fontUrls(mock).map((url) => `@import url('${esc(url)}');`).join('')}</style>`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const files = [];
  for (const d of drawAll(mock)) {
    if (filter && !d.name.startsWith(filter)) continue;
    const file = join(dir, `${d.page} - ${d.name}`.replace(/[^\p{L}\p{N} ,._-]/gu, '_') + '.svg');
    writeFileSync(file, d.svg.replace('>', () => '>' + fonts) + '\n');
    files.push(file);
  }
  return files;
}

// SVG to PNG with a browser that is already on the machine. One browser, driven over its debugging pipe.
const BROWSERS = [process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean);
const exec = (bin, args) => new Promise((ok) => execFile(bin, args, { timeout: 60000 }, (error) => ok(error)));
export async function toPng(files) {
  let browser = null;
  for (const b of BROWSERS) if (!(await exec(b, ['--version']))) { browser = b; break; }
  if (!browser) throw new Error('No Chrome, Chromium or Edge found for --png. Set CHROME_PATH, or open the SVG files in a browser.');
  const profile = mkdtempSync(join(tmpdir(), 'figma-scripter-'));
  const child = spawn(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--disable-extensions', '--disable-background-networking', `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const waiting = new Map(), events = []; let id = 0, buffer = '', dead = null;
  const stop = (e) => { dead = e; for (const w of waiting.values()) w.no(e); waiting.clear(); };
  child.on('error', stop); child.on('exit', () => stop(new Error(`${browser} stopped too early`))); child.stdio[3].on('error', stop);
  child.stdio[4].setEncoding('utf8').on('data', (d) => { // messages are JSON separated by a zero byte
    const parts = (buffer + d).split('\0'); buffer = parts.pop();
    for (const m of parts.map((p) => JSON.parse(p))) {
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (w) m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } else for (const e of events) e(m);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { if (dead) return no(dead); waiting.set(++id, { ok, no }); child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0'); });
  const limit = setTimeout(() => child.kill(), 120000), out = [];
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    // All the drawings on one page: the fonts are loaded once, then each drawing is cut out.
    let y = 0, fonts = ''; const shots = files.map((f) => {
      const svg = readFileSync(f, 'utf8').replace(/<style>[\s\S]*?<\/style>/, (s) => { fonts = s.replace(/&amp;/g, '&'); return ''; });
      const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number), shot = { f, svg, clip: { x: 0, y, width, height, scale: 1 } }; y += height + 40; return shot;
    });
    const html = join(profile, 'drawings.html');
    writeFileSync(html, `<!doctype html><meta charset="utf-8">${fonts}<body style="margin:0">${shots.map(({ svg, clip }) => `<div style="position:absolute;left:0;top:${clip.y}px">${svg}</div>`).join('')}`);
    await send('Emulation.setDeviceMetricsOverride', { width: Math.max(...shots.map((s) => s.clip.width)), height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
    const loaded = new Promise((ok) => { events.push((m) => { if (m.method === 'Page.loadEventFired') ok(); }); });
    await send('Page.navigate', { url: pathToFileURL(html).href }, sessionId); await loaded;
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => 1)', awaitPromise: true }, sessionId);
    for (const { f, clip } of shots) {
      const { data } = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true }, sessionId), png = resolve(f.replace(/\.svg$/, '.png'));
      writeFileSync(png, Buffer.from(data, 'base64')); out.push(png);
    }
    await send('Browser.close').catch(() => {});
  } finally {
    clearTimeout(limit); if (child.exitCode === null) { const gone = new Promise((ok) => child.once('exit', ok)); child.kill(); await gone; }
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* a temporary folder, the system will clear it */ }
  }
  return out;
}
