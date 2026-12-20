// The local viewer: a small server, only reachable from this machine, that redraws the mockups when a source changes.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, watch } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), 'viewer');
const FILES = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/app.css': ['app.css', 'text/css'], '/icon.svg': ['icon.svg', 'image/svg+xml'] };
// The drawings come from the project, so nothing in them may run: only the script of the viewer does.
const POLICY = "default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export async function startViewer({ draw, dir, port }) {
  const clients = new Set(); let rev = 0, state = { pages: [], problems: [] }, body = '', busy = false, again = false, timer = null;
  const refresh = async () => {
    if (busy) { again = true; return; }
    busy = true;
    do {
      again = false; let next;
      try { next = await draw(); } catch (e) { next = { error: e.message }; }
      // A step that breaks while it is being written must not empty the page: the last good drawing stays.
      if (next.error) state = state.pages.length && !state.partial ? { ...state, error: next.error, stale: true } : { ...state, ...next, partial: true }; else state = next;
      body = JSON.stringify({ ...state, rev: ++rev, at: Date.now() });
      for (const c of clients) c.write(`data: ${rev}\n\n`);
      console.log(`${new Date().toTimeString().slice(0, 8)} ${state.error ? '✗ ' + state.error : `✓ ${state.pages.reduce((n, p) => n + p.frames.length, 0)} drawings${state.problems.length ? `, ${state.problems.length} layout problems` : ''}`}`);
    } while (again);
    busy = false;
  };
  await refresh();

  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname, host = (req.headers.host || '').replace(/:\d+$/, '');
    const send = (code, type, data) => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': POLICY }); res.end(data); };
    if (!['localhost', '127.0.0.1'].includes(host)) return send(403, 'text/plain', 'Only from this machine.');
    if (req.method !== 'GET') return send(405, 'text/plain', 'GET only.');
    if (path === '/state') return send(200, 'application/json', body);
    if (path === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); res.write(`data: ${rev}\n\n`);
      clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    const f = Object.hasOwn(FILES, path) && FILES[path]; if (!f) return send(404, 'text/plain', 'Not found.');
    send(200, f[1], readFileSync(join(HERE, f[0])));
  });
  const listen = (p) => new Promise((ok, no) => { server.once('error', no); server.listen(p, '127.0.0.1', () => { server.off('error', no); ok(); }); });
  const FIRST = 4680;
  for (let p = port === null ? FIRST : port; ; p++) {
    try { await listen(p); break; } catch (e) {
      if (e.code !== 'EADDRINUSE') throw e;
      if (port !== null || p > FIRST + 20) throw new Error(`The port ${p} is already used. Choose another one with --port.`);
    }
  }
  const changed = () => { clearTimeout(timer); timer = setTimeout(refresh, 120); };
  for (const d of ['steps', 'icons']) { mkdirSync(join(dir, d), { recursive: true }); watch(join(dir, d), changed); }
  watch(dir, (_, name) => { if (name === 'figma.json') changed(); }); // not scripts/ nor README.md: each build writes them
  return `http://127.0.0.1:${server.address().port}/`;
}
