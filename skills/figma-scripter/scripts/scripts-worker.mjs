// Runs Scripter scripts in the fake Figma and prints their drawings as JSON. Started by scripts-folder.mjs in a process of its
// own, without access to the files of the person: these scripts may come from anywhere.
import module from 'node:module';
import vm from 'node:vm';
import { createFigma } from './mock-figma.mjs';
import { describe } from './preview.mjs';

const write = process.stdout.write.bind(process.stdout), exit = process.exit.bind(process);
let input = ''; for await (const c of process.stdin.setEncoding('utf8')) input += c;
const { scripts } = JSON.parse(input);
// What Scripter does not give to a script either.
const HIDDEN = ['process', 'fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'require', 'module'];
for (const k of HIDDEN) delete globalThis[k];

const AsyncFunction = (async () => {}).constructor; // only to check the syntax
function compile(code) {
  // Compiled without a module loader, so that import() is refused, as in Figma.
  const make = (c) => { new AsyncFunction(c); return vm.compileFunction(`return (async () => {\n${c}\n})()`, ['figma', 'console', 'print', ...HIDDEN]); };
  try { return make(code); } catch (e) {
    if (!module.stripTypeScriptTypes) throw e;
    const [head, tail] = ['async function script() {\n', '\n}']; let js;
    try { js = module.stripTypeScriptTypes(head + code + tail); } catch { throw e; } // not TypeScript either: the first error is the right one
    return make(js.slice(head.length, -tail.length));
  }
}
// The fonts that a script may look for in the list of Figma: every short text of the scripts is a candidate.
const families = [...new Set(scripts.flatMap((s) => [...s.code.matchAll(/(['"`])([A-Z][A-Za-z0-9 ]{1,30})\1/g)].map((m) => m[2])))].filter((f) => f !== 'Inter');
const mock = createFigma({ families, anyFont: true, maxPages: Infinity }), silent = () => {}, quiet = { log: silent, info: silent, warn: silent, error: silent, debug: silent, table: silent };
const failed = [];
for (const { name, code } of scripts) {
  const start = mock.notes.length; let message = null;
  try { await compile(code)(mock.figma, quiet, silent); } catch (e) { message = e && e.message ? e.message : String(e); }
  const note = mock.notes.slice(start).filter((n) => n.error).pop(); message = message || (note && note.message);
  if (message) failed.push(`${name}: ${message}`);
}
mock.compute();
const out = JSON.stringify({ ...describe(mock), problems: mock.problems(), error: failed.length ? failed.join('\n') : null });
write(out, () => exit(0));
