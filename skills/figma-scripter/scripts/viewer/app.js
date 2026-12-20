const TEXT = {
  en: { play: 'Play the prototype', playThis: 'Play from here', noFlow: 'No prototype link yet', back: 'Back', again: 'Restart', close: 'Close', fit: 'Show everything', zoomIn: 'Zoom in', zoomOut: 'Zoom out', error: 'The mockups could not be redrawn. Below is the last version that worked.', errorFirst: 'The mockups could not be drawn.', errorPart: 'Not everything could be drawn. Below is what worked.', problems: (n) => (n === 1 ? '1 layout problem' : n + ' layout problems'), live: (n, t) => `${n} drawings, updated at ${t}`, lost: 'The viewer has stopped. Start the « view » command again.', hint: 'Drag to move, Ctrl + scroll to zoom, double-click a screen to play it', pages: 'Pages and screens', empty: 'Nothing is drawn yet.' },
  fr: { play: 'Lancer le prototype', playThis: 'Lancer depuis cet écran', noFlow: 'Pas encore de lien de prototype', back: 'Retour', again: 'Recommencer', close: 'Fermer', fit: 'Tout afficher', zoomIn: 'Agrandir', zoomOut: 'Réduire', error: 'Les maquettes n’ont pas pu être redessinées. Voici la dernière version qui marchait.', errorFirst: 'Les maquettes n’ont pas pu être dessinées.', errorPart: 'Tout n’a pas pu être dessiné. Voici ce qui a marché.', problems: (n) => (n === 1 ? '1 problème de mise en page' : n + ' problèmes de mise en page'), live: (n, t) => `${n} dessins, mis à jour à ${t}`, lost: 'Le visualiseur est arrêté. Relancez la commande « view ».', hint: 'Glissez pour vous déplacer, Ctrl + molette pour zoomer, double-clic sur un écran pour le lancer', pages: 'Pages et écrans', empty: 'Rien n’est encore dessiné.' },
};
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
let state = null, t = TEXT.en, page = null, played = [], views = {}, z = 1, x = 0, y = 0;
const pageOf = (name) => state.pages.find((p) => p.name === name), current = () => pageOf(page);
const isScreen = (f) => f.type === 'FRAME', isState = (f) => /^[A-Z]*\d+[a-z]+ - /.test(f.name);

// ---------- Canvas ----------
const canvas = $('canvas'), world = $('world'), LABEL = 40;
const clamp = (v) => Math.min(4, Math.max(0.01, v));
let still = null, shown = 0, items = [], fresh = false;
function place() {
  clearTimeout(still); if (fresh) { fresh = false; detail(); } else { still = setTimeout(detail, 140); world.style.willChange = 'transform'; } // moved as one picture
  world.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
  if (shown !== z) { shown = z; for (const i of items) sizeLabel(i.label); }
  $('percent').textContent = Math.round(z * 100) + ' %'; views[page] = { x, y, z };
}
// A big page holds tens of thousands of shapes, too many to move smoothly. Each drawing is therefore a small picture;
// the real one replaces it once the view stops, for the drawings that are large enough to be read and close to the view.
const NEAR = 0.3, pictures = new Map(); let painting = false;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const inView = (f, margin) => { const w = canvas.clientWidth, h = canvas.clientHeight, l = x + f.x * z, u = y + f.y * z; return l < w * (1 + margin) && l + f.width * z > -w * margin && u < h * (1 + margin) && u + f.height * z > -h * margin; };
function detail() {
  still = null; world.style.willChange = '';
  for (const { f, drawing } of items) {
    const near = z >= NEAR && inView(f, 0.5);
    if (near && !drawing.firstChild) drawing.innerHTML = f.svg; else if (!near && drawing.firstChild) drawing.replaceChildren();
    drawing.parentNode.classList.toggle('near', near);
  }
  paint();
}
async function paint() {
  if (painting) return; painting = true;
  for (;;) {
    while (still) await wait(60); // not during a movement: each picture takes the browser a few hundredths of a second
    const left = items.filter((i) => !pictures.has(i.f.svg)), next = left.find((i) => inView(i.f, 0)) || left[0]; if (!next) break;
    const { f } = next, k = Math.min(NEAR, 2000 / Math.max(f.width, f.height)), c = make('canvas', { width: Math.max(1, Math.ceil(f.width * k)), height: Math.max(1, Math.ceil(f.height * k)) });
    const url = URL.createObjectURL(new Blob([f.svg], { type: 'image/svg+xml' })), img = new Image(); img.src = url;
    await new Promise((ok) => { img.onload = img.onerror = ok; }); if (img.naturalWidth) c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    pictures.set(f.svg, URL.createObjectURL(await new Promise((ok) => c.toBlob(ok))));
    for (const i of items) if (i.f.svg === f.svg) i.slot.replaceChildren(picture(f.svg));
    await wait(0);
  }
  painting = false;
}
const picture = (svg) => make('img', { alt: '', draggable: false, src: pictures.get(svg) });
// The names keep their size on the screen. Very far away they would cover the drawings: they go, the tooltip stays.
function sizeLabel(l) { l.hidden = z < 0.18; l.style.width = 100 * z + '%'; l.style.transform = `scale(${1 / z})`; }
function zoomAt(to, cx = canvas.clientWidth / 2, cy = canvas.clientHeight / 2) { to = clamp(to); x = cx - (cx - x) * to / z; y = cy - (cy - y) * to / z; z = to; place(); }
function show(frames, max = 1) {
  if (!frames.length) { x = y = 40; z = 1; return place(); }
  const l = Math.min(...frames.map((f) => f.x)), u = Math.min(...frames.map((f) => f.y)), r = Math.max(...frames.map((f) => f.x + f.width)), b = Math.max(...frames.map((f) => f.y + f.height)), w = canvas.clientWidth, h = canvas.clientHeight - 24;
  z = clamp(Math.min(max, (w - 64) / (r - l), (h - 48 - LABEL) / (b - u)));
  x = (w - (r - l) * z) / 2 - l * z; y = (h - LABEL - (b - u) * z) / 2 + LABEL - u * z; place();
}
function drawPage(old) {
  const before = new Map((old || []).map((f) => [f.name, f.svg])), kept = old ? items : []; // what did not change is moved, not drawn again
  if (old) { const used = new Set(state.pages.flatMap((p) => p.frames.map((f) => f.svg))); for (const [svg, url] of pictures) if (!used.has(svg)) { URL.revokeObjectURL(url); pictures.delete(svg); } }
  items = current().frames.map((f) => {
    const label = make('div', { className: 'label' }, make('span', { textContent: f.name, title: f.name }));
    if (isScreen(f)) { const b = make('button', { type: 'button', textContent: '▶', title: t.playThis, onclick: () => play(page, f.name) }); b.setAttribute('aria-label', `${t.playThis}: ${f.name}`); label.append(b); }
    const n = kept.findIndex((k) => k.f.svg === f.svg), same = n < 0 ? null : kept.splice(n, 1)[0], drawing = same ? same.drawing : make('div', { className: 'drawing' }), slot = same ? same.slot : make('div', { className: 'picture' });
    if (!slot.firstChild && pictures.has(f.svg)) slot.append(picture(f.svg));
    sizeLabel(label);
    const box = make('div', { title: f.name, className: 'frame' + (old && before.get(f.name) !== f.svg ? ' new' : ''), ondblclick: () => isScreen(f) && play(page, f.name) }, label, slot, drawing);
    box.style.cssText = `left:${f.x}px;top:${f.y}px;width:${f.width}px;height:${f.height}px`;
    return { f, label, drawing, slot, box };
  });
  world.replaceChildren(...items.map((i) => i.box)); fresh = true;
}
function openPage(name, frame) {
  if (page !== name) { page = name; drawPage(); if (!frame && views[name]) { ({ x, y, z } = views[name]); place(); } else show(current().frames); drawList(); }
  else if (!frame) show(current().frames);
  if (frame) show([frame]);
}
function drawList() {
  $('list').replaceChildren(...state.pages.flatMap((p) => [
    make('h2', {}, make('button', { type: 'button', textContent: p.name, onclick: () => openPage(p.name) })),
    ...(p.name === page || state.pages.reduce((n, q) => n + q.frames.length, 0) <= 60 ? p.frames : []).map((f) => make('button', { type: 'button', textContent: f.name, title: f.name, className: isState(f) ? 'state' : '', onclick: () => openPage(p.name, pageOf(p.name).frames.find((g) => g.name === f.name)) })),
  ]));
  for (const b of $('list').querySelectorAll('h2 button')) if (b.textContent === page) b.setAttribute('aria-current', 'page');
}
canvas.addEventListener('wheel', (e) => {
  e.preventDefault(); $('hint').hidden = true; const box = canvas.getBoundingClientRect(), unit = e.deltaMode === 1 ? 20 : 1;
  if (e.ctrlKey || e.metaKey) zoomAt(z * Math.exp(-Math.max(-25, Math.min(25, e.deltaY * unit)) * 0.01), e.clientX - box.left, e.clientY - box.top);
  else { x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * unit; y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * unit; place(); }
}, { passive: false });
canvas.addEventListener('pointerdown', (e) => {
  if (e.button > 1 || e.target.closest('button')) return;
  e.preventDefault(); $('hint').hidden = true; const sx = e.clientX - x, sy = e.clientY - y; canvas.classList.add('drag');
  const move = (m) => { x = m.clientX - sx; y = m.clientY - sy; place(); }, end = () => { canvas.classList.remove('drag'); removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
$('in').onclick = () => { $('hint').hidden = true; zoomAt(z * 1.25); }; $('out').onclick = () => { $('hint').hidden = true; zoomAt(z / 1.25); }; $('fit').onclick = () => show(current().frames);

// ---------- Prototype ----------
const stage = $('stage'); let from = null, opener = null;
const firstFlow = () => { const own = current() && current().flows[0]; if (own) return [page, own.to]; const p = state.pages.find((q) => q.flows.length); return p ? [p.name, p.flows[0].to] : null; };
function play(p, name) { opener = document.activeElement; from = p; played = [name]; $('play').hidden = false; drawScreen(); $('close').focus(); }
function stopPlaying() { $('play').hidden = true; stage.replaceChildren(); played = []; remember(); if (opener && opener.isConnected) opener.focus(); }
function drawScreen(focus) {
  const name = played[played.length - 1], f = pageOf(from) && pageOf(from).frames.find((g) => g.name === name);
  if (!f) return stopPlaying();
  const box = make('div'); box.innerHTML = f.svg;
  for (const g of box.querySelectorAll('[data-to]')) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'link'); g.setAttribute('aria-label', `${g.textContent.trim()} → ${g.dataset.to}`); }
  stage.replaceChildren(box); fitStage(f);
  $('where').textContent = name; $('back').disabled = played.length < 2; remember();
  if (focus) { const g = box.querySelector('[data-to]'); if (g) g.focus(); }
}
function fitStage(f) { const k = Math.min(1, (stage.clientWidth - 48) / f.width, (stage.clientHeight - 48) / f.height); stage.firstChild.style.transform = `translate(-50%, -50%) scale(${k})`; }
const go = (name, focus) => { played.push(name); drawScreen(focus); };
const back = () => { if (played.length > 1) { played.pop(); drawScreen(); } };
stage.addEventListener('click', (e) => {
  const g = e.target.closest('[data-to]'); if (g) return go(g.dataset.to);
  const box = stage.firstChild; if (box) { box.classList.add('hints'); setTimeout(() => box.classList.remove('hints'), 500); } // like Figma: shows where one can click
});
$('back').onclick = back; $('again').onclick = () => { played = played.slice(0, 1); drawScreen(); }; $('close').onclick = stopPlaying;
$('start').onclick = () => { const f = firstFlow(); if (f) play(...f); };
addEventListener('resize', () => { if (played.length) { const f = pageOf(from).frames.find((g) => g.name === played[played.length - 1]); if (f) fitStage(f); } });
addEventListener('keydown', (e) => {
  const link = e.target.closest && e.target.closest('#stage [data-to]');
  if (link && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return go(link.dataset.to, true); }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (played.length) { if (e.key === 'Escape') stopPlaying(); else if (e.key === 'ArrowLeft' || e.key === 'Backspace') back(); else if (e.key === 'r' || e.key === 'R') $('again').click(); }
  else if (e.key === '+' || e.key === '=') $('in').click(); else if (e.key === '-') $('out').click(); else if (e.key === '0') $('fit').click();
});

// ---------- State ----------
// The address keeps the screen that is being played, so that it survives a reload and can be shared as a link.
const remember = () => history.replaceState(null, '', played.length ? '#' + new URLSearchParams({ page: from, play: played[played.length - 1] }) : location.pathname);
function status(lost) {
  const s = $('status'), a = $('alert'); a.replaceChildren(); a.className = ''; a.hidden = true;
  const note = (title, lines, soft) => { // the layout problems are folded: they are advice, not errors
    a.hidden = false; a.className = soft ? 'note' : ''; const head = make(soft ? 'summary' : 'strong', { textContent: title }), body = lines.length ? [make('pre', { textContent: lines.join('\n') })] : [];
    a.append(...(soft ? [make('details', {}, head, ...body)] : [head, ...body]));
  };
  if (lost) note(t.lost, []);
  else if (state.error) note(state.stale ? t.error : state.pages.some((p) => p.frames.length) ? t.errorPart : t.errorFirst, [state.error]);
  else if (state.problems.length) note(t.problems(state.problems.length), state.problems, true);
  const n = state ? state.pages.reduce((k, p) => k + p.frames.length, 0) : 0;
  s.textContent = !state || lost ? '' : n ? t.live(n, new Date(state.at).toLocaleTimeString(state.locale || undefined)) : t.empty;
}
function labels() {
  document.documentElement.lang = t === TEXT.fr ? 'fr' : 'en'; document.title = state.file || 'figma-scripter'; $('file').textContent = state.file || 'figma-scripter';
  for (const id of ['back', 'again', 'close']) $(id).textContent = t[id];
  for (const [id, k] of [['in', 'zoomIn'], ['out', 'zoomOut'], ['fit', 'fit']]) { $(id).title = t[k]; $(id).setAttribute('aria-label', t[k]); }
  $('list').setAttribute('aria-label', t.pages); $('hint').textContent = t.hint;
  const f = state.pages.length && firstFlow(); $('start').textContent = f ? t.play : t.noFlow; $('start').disabled = !f;
}
async function load() {
  const next = await (await fetch('/state')).json(), first = !state, old = !first && current() ? current().frames : null;
  state = next; t = TEXT[state.locale || navigator.language.slice(0, 2)] || TEXT.en;
  for (const href of state.fonts || []) if (![...document.querySelectorAll('link')].some((l) => l.href === href)) document.head.append(make('link', { rel: 'stylesheet', href }));
  if (state.pages.length) {
    if (!current()) { const hash = new URLSearchParams(location.hash.slice(1)), wanted = pageOf(hash.get('page')); page = (wanted || state.pages.slice(1).find((p) => p.frames.length) || state.pages[0]).name; drawPage(); show(current().frames); if (first && wanted && hash.get('play')) play(page, hash.get('play')); }
    else { drawPage(old); place(); if (played.length) drawScreen(); }
    drawList();
  }
  labels(); status();
}
const events = new EventSource('/events'); let queue = Promise.resolve();
events.onmessage = (e) => { if (!state || String(state.rev) !== e.data || $('alert').textContent === t.lost) queue = queue.then(load).catch(() => status(true)); };
events.onerror = () => status(true);
