#!/usr/bin/env node
// figma-scripter: builds, checks, tests and previews Figma scripts that a person pastes into the Scripter plugin.
// Node 18 or later, no dependency. Run without arguments for help.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.mjs';
import { createFigma } from './mock-figma.mjs';
import { describe, toPng, writePreview } from './preview.mjs';
import { drawFolder, isolated, isScript, listScripts } from './scripts-folder.mjs';
import { startViewer } from './viewer.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const HELP = `figma-scripter <command> [--dir design/figma]

  init [--locale en|fr]       create the project folder (figma.json, steps/, icons/, README.md)
  icons <set> <name…>         download icons into icons/ and list them in figma.json
                              sets: lucide, phosphor, phosphor-fill, phosphor-bold…; rename with name=lucide-name
  build                       check figma.json and write scripts/<step>.js, the files to paste into Scripter
  check                       build, then compare every Figma API name with the official typings (needs the network once)
  test [--until step] [-v]    run all the steps in the fake Figma: failure and rollback, normal run, second run, layout
  preview [filter] [--png]    draw the screens as SVG, to look at them without Figma (filter: start of a layer name)
                              --png also makes PNG files, with Chrome, Chromium or Edge (or the one in CHROME_PATH)
  view [folder] [--port 4680] open the mockups in the browser: every page, the clickable prototype, redrawn at each change
                              folder: a project, or any folder of Scripter scripts, even without figma.json`;
const args = process.argv.slice(2), flags = {}, rest = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '-v') flags.verbose = true;
  else if (args[i] === '--help' || args[i] === '-h') { console.log(HELP); process.exit(0); }
  else if (args[i] === '--png') flags.png = true;
  else if (args[i].startsWith('--')) { const v = args[i + 1]; if (v === undefined) die(`${args[i]} needs a value`); flags[args[i].slice(2)] = v; i++; }
  else rest.push(args[i]);
}
const [command, ...params] = rest;
let DIR = resolve(flags.dir || (existsSync('figma.json') ? '.' : 'design/figma'));
const at = (...p) => join(DIR, ...p);
function die(m) { console.error('✗ ' + m); process.exit(1); }
const stop = (m) => { throw new Error(m); }; // for what the viewer also runs: it shows the message and goes on

// ---------- build ----------
const AsyncFunction = (async () => {}).constructor;
const indent = (s) => s.replace(/^(?=.)/gm, '    ');
const FINISH = '    await finish();\n';
function assemble(cfg, step) {
  const runtime = (n) => readFileSync(join(HERE, 'runtime', n + '.js'), 'utf8');
  const include = (src) => src.replace(/^[ \t]*\/\/ @include (\S+)[ \t]*$/gm, (_, n) => { const f = at('steps', n + '.js'); if (!existsSync(f)) stop(`steps/${step.id}.js: // @include ${n}: steps/${n}.js does not exist`); return readFileSync(f, 'utf8').trimEnd(); });
  const body = step.builtin ? runtime(step.builtin) : indent(include(readFileSync(at('steps', step.id + '.js'), 'utf8')));
  const { file, steps, pairs, fontFamilies, maxPages, tokens, boards, icons, links, cssPrefix, scopes, ...common } = cfg;
  const config = { ...common, ...(step.builtin === 'foundations' ? { maxPages, tokens, boards, icons, cssPrefix, scopes } : step.builtin === 'links' ? { links } : {}) };
  const done = cfg.messages.done.replace('{title}', step.title);
  return `// @ts-nocheck
// ${cfg.file} · ${step.id} · ${step.title}
// Paste this whole file into the Scripter plugin, in the Figma file « ${cfg.file} », then press Run.
// Built by figma-scripter. Do not edit: change steps/${step.id}.js or figma.json, then build again.
const CONFIG = ${JSON.stringify(config)};

async function main() {
${runtime('helpers')}
  try {
${body.trimEnd()}
${FINISH}    return true;
  } catch (e) {
    await rollback();
    throw e;
  }
}

try {
  if (await main()) figma.notify(${JSON.stringify(done)}, { timeout: 10000 });
} catch (e) {
  figma.notify(CONFIG.messages.error + (e && e.message ? e.message : String(e)), { error: true, timeout: 30000 });
  console.error(e);
}
`;
}
function lint(src, id) { // rules that Figma only reports once the script runs
  const out = [];
  src.split('\n').forEach((l, i) => {
    const w = `steps/${id}.js:${i + 1}: `;
    if (/componentPropertyReferences/.test(l) && /find(One|All)\(/.test(l)) out.push(w + 'property link on a layer found with findOne (it enters nested instances): use bind()');
    if (/\bfetch\(|\bsetTimeout\(|\brequire\(|^\s*import\s/.test(l)) out.push(w + 'fetch, timers and imports are not available: put the data in the script');
    if (/\.remove\(\)/.test(l)) out.push(w + 'remove() cannot be undone if the step fails: hide the layer with change(n, { visible: false }) or ask the person to delete it');
    if (/(textStyleId|effectStyleId)\s*=/.test(l)) out.push(w + 'assign styles with T() or shadow(), they handle both access modes');
  });
  return out;
}
function build(quiet) {
  const cfg = loadConfig(DIR), problems = [];
  mkdirSync(at('scripts'), { recursive: true });
  for (const step of cfg.steps) {
    if (!step.builtin) problems.push(...lint(readFileSync(at('steps', step.id + '.js'), 'utf8'), step.id));
    const js = assemble(cfg, step);
    try { new AsyncFunction('figma', js); } catch (e) { problems.push(`steps/${step.id}.js: ${e.message}`); continue; }
    writeFileSync(at('scripts', step.id + '.js'), js);
    if (!quiet) console.log(`✓ scripts/${step.id}.js (${Math.round(js.length / 1024)} KB)`);
  }
  const orphans = readdirSync(at('scripts')).filter((f) => f.endsWith('.js') && !cfg.steps.some((s) => s.id + '.js' === f));
  if (orphans.length) console.log('! scripts/ also holds files of steps that are no longer in figma.json: ' + orphans.join(', '));
  if (problems.length) stop(problems.join('\n✗ '));
  if (existsSync(at('README.md'))) { // the table of steps, for the person who runs them
    const fr = cfg.locale === 'fr', cell = (s) => String(s).replace(/\|/g, '\\|');
    const table = [fr ? '| Étape | Fichier à coller | État |' : '| Step | File to paste | Status |', '|---|---|---|', ...cfg.steps.map((s) => `| ${cell(s.title)} | \`scripts/${s.id}.js\` | ${cell(s.status || (fr ? 'à lancer' : 'to run'))} |`)].join('\n');
    const old = readFileSync(at('README.md'), 'utf8'), text = old.replace(/(<!-- steps -->)[\s\S]*?(<!-- \/steps -->)/, (_, a, b) => `${a}\n${table}\n${b}`);
    if (text !== old) writeFileSync(at('README.md'), text);
  }
  return cfg;
}

// ---------- running in the fake Figma ----------
async function run(mock, id, sabotage) {
  let js = readFileSync(at('scripts', id + '.js'), 'utf8');
  if (sabotage) js = js.replace(FINISH, () => FINISH + "    throw new Error('forced failure');\n");
  const start = mock.notes.length, errors = [];
  await new AsyncFunction('figma', 'console', js)(mock.figma, { ...console, error: (e) => errors.push(e) });
  const notes = mock.notes.slice(start);
  return { notes, error: notes.find((n) => n.error), stack: errors[0] && errors[0].stack, last: notes.length ? notes[notes.length - 1].message : '(no message)' };
}
// The line of the step file where the error happened, from the stack of the built script.
function where(id, stack) {
  const js = readFileSync(at('scripts', id + '.js'), 'utf8').split('\n'), file = at('steps', id + '.js');
  if (!existsSync(file) || !stack) return '';
  const src = readFileSync(file, 'utf8').split('\n');
  for (const m of stack.matchAll(/<anonymous>:(\d+):\d+/g)) { const l = js[Number(m[1]) - 3]; const i = l && l.trim() ? src.findIndex((x) => x.trim() === l.trim()) : -1; if (i >= 0) return ` (steps/${id}.js:${i + 1})`; }
  return '';
}
async function test() {
  const cfg = build(true), last = flags.until ? cfg.steps.findIndex((s) => s.id === flags.until) : cfg.steps.length - 1;
  if (last < 0) die(`Unknown step: ${flags.until}. Known: ${cfg.steps.map((s) => s.id).join(', ')}`);
  const families = cfg.fontFamilies, scenarios = [
    ['new file', { families, maxPages: cfg.maxPages || Infinity }],
    ['pages made by hand, optical-size fonts', { families, optical: families, maxPages: cfg.maxPages || Infinity, startPages: cfg.pages.slice().reverse() }],
  ];
  let bad = 0; const unknown = new Set();
  for (const [title, options] of scenarios) {
    console.log(`\n${title}`);
    const mock = createFigma(options);
    for (const { id } of cfg.steps.slice(0, last + 1)) {
      const out = [], before = mock.fingerprint();
      // 1. The step fails at the very end: the document must be exactly as before.
      const forced = await run(mock, id, true);
      if (!forced.error || !/forced failure/.test(forced.error.message)) out.push(`error: ${forced.last}${where(id, forced.stack)}`);
      if (mock.fingerprint() !== before) out.push('rollback: after a failure, the document is not as it was before the step (record changes with change() or onUndo())');
      // 2. The normal run, 3. the same script again, which must change nothing.
      if (!out.length) {
        const normal = await run(mock, id);
        if (normal.error) out.push(`error: ${normal.last}${where(id, normal.stack)}`);
        else {
          const issues = mock.problems(); out.push(...issues.slice(0, 15).map((p) => 'layout: ' + p)); if (issues.length > 15) out.push(`… and ${issues.length - 15} more layout problems`);
          const after = mock.fingerprint(), again = await run(mock, id);
          if (again.error) out.push(`second run: ${again.last}`);
          if (mock.fingerprint() !== after) out.push('second run: the step changed the file again, return alreadyDone(…) when its result exists');
          if (flags.verbose) console.log('    ' + normal.notes.map((n) => n.message).join(' / ') + '\n    second run: ' + again.last);
        }
      }
      console.log((out.length ? '✗ ' : '✓ ') + id); for (const o of out) console.log('    ' + o);
      bad += out.length;
      if (out.some((o) => /^(error|rollback)/.test(o))) { console.log('    the next steps were not tested'); break; }
    }
    const s = mock.summary(); console.log(`  ${s.pages.join(', ')} · ${s.variables} variables · ${s.styles} styles · ${Object.values(s.layers).reduce((a, b) => a + b, 0)} layers`);
    for (const u of mock.unknown) unknown.add(u);
  }
  if (unknown.size) console.log('\n! Properties that the fake Figma does not know, check them in the API: ' + [...unknown].sort().join(', '));
  if (bad) die(`${bad} problem${bad > 1 ? 's' : ''}`);
  console.log('\nOK. Text widths are estimated and the real Figma has the last word: ask for a screenshot after each step.');
}

// ---------- check ----------
async function check() {
  const cfg = build(true), file = at('.cache', 'plugin-api.d.ts');
  for (const p of cfg.pairs) console.log(`✓ contrast ${p.ratio.toFixed(1).padStart(4)} (min ${p.min})  ${p.a} on ${p.b}`);
  if (!existsSync(file)) {
    const url = 'https://raw.githubusercontent.com/figma/plugin-typings/master/plugin-api.d.ts';
    try { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('HTTP ' + r.status); mkdirSync(at('.cache'), { recursive: true }); writeFileSync(file, await r.text()); }
    catch (e) { die(`The Figma typings could not be downloaded (${e.message}). Save ${url} as ${file} and run « check » again.`); }
  }
  const known = new Set(readFileSync(file, 'utf8').match(/[A-Za-z_]\w*(?=\??\s*[(:<])/g));
  for (const o of [Object, Array, String, Number, Math, JSON, Promise, Map, Set, RegExp, Error, Symbol, Function]) for (const x of [o, o.prototype]) if (x) for (const k of Object.getOwnPropertyNames(x)) known.add(k);
  known.add('error').add('log');
  let bad = false;
  for (const { id } of cfg.steps) {
    const code = readFileSync(at('scripts', id + '.js'), 'utf8').replace(/^const CONFIG = .*$/m, '')
      .replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
    const own = new Set([...code.matchAll(/([A-Za-z_$][\w$]*)\s*(?=[:,}=])/g)].map((m) => m[1])); // keys and names of the script itself
    const config = new Set(JSON.stringify(cfg).match(/"([A-Za-z_]\w*)":/g).map((s) => s.slice(1, -2)));
    const names = [...new Set([...code.matchAll(/(?<!\.)\.\s*([A-Za-z_$][\w$]*)/g)].map((m) => m[1]))].filter((n) => !known.has(n) && !config.has(n) && !own.has(n));
    if (names.length) { bad = true; console.log(`✗ ${id}: names that are not in the Figma API: ${names.join(', ')}`); } else console.log(`✓ ${id}: every name exists in the Figma API`);
  }
  if (bad) process.exitCode = 1;
}

// ---------- preview and view ----------
async function drawSteps() { // all the steps in one fake file, up to the first error
  const cfg = build(true), mock = createFigma({ families: cfg.fontFamilies, maxPages: cfg.maxPages || Infinity });
  for (const { id } of cfg.steps) { const r = await run(mock, id); if (r.error) return { cfg, mock, error: `${id}: ${r.last}${where(id, r.stack)}` }; }
  return { cfg, mock, error: null };
}
async function view() {
  const port = flags.port === undefined ? null : Number(flags.port); if (port !== null && !(Number.isInteger(port) && port >= 0 && port < 65536)) stop('--port: a number from 0 to 65535');
  // « view folder » takes a project, the root of a repository that holds one, or any folder of Scripter scripts.
  let scripts = flags.scripts; const folder = params[0];
  if (folder && !scripts) { const project = [folder, join(folder, 'design/figma')].find((d) => existsSync(join(d, 'figma.json'))); if (project) DIR = resolve(project); else scripts = folder; }
  let url, follows;
  if (scripts) {
    const dir = resolve(scripts); if (!existsSync(dir) || !statSync(dir).isDirectory()) stop(`${dir} is not a folder`);
    const names = listScripts(dir); if (!names.length) stop(`No script (.js or .ts) in ${dir}`);
    console.log(`${names.length} scripts, run in this order: ${names.join(', ')}`);
    if (!isolated) console.log('! This version of Node cannot cut the scripts off from your files. Only open scripts that you trust, or use Node 22.13 or later.');
    url = await startViewer({ draw: () => drawFolder(dir), watched: [[dir, isScript]], port }); follows = 'the folder';
  } else {
    if (!existsSync(at('figma.json'))) stop(`No figma.json in ${DIR}. To see a folder of Scripter scripts: figma-scripter view <folder>`);
    loadConfig(DIR); // a broken project is said here, not in the browser
    const draw = async () => { const { cfg, mock, error } = await drawSteps(); return { error, file: cfg.file, locale: cfg.locale, problems: error ? [] : mock.problems(), ...describe(mock) }; };
    for (const d of ['steps', 'icons']) mkdirSync(at(d), { recursive: true });
    const any = () => true; // in the project itself, only figma.json: each build writes scripts/ and README.md
    url = await startViewer({ draw, watched: [[at('steps'), any], [at('icons'), any], [DIR, (n) => n === 'figma.json']], port }); follows = 'steps/, icons/ and figma.json';
  }
  console.log(`✓ ${url}\nOpen it in a browser. The page follows ${follows}. Ctrl + C to stop.`);
}
async function preview() {
  const { mock, error } = await drawSteps(); if (error) stop(error);
  const files = writePreview(mock, at('.cache', 'preview'), params.join(' '));
  if (!files.length) die('No layer starts with « ' + params.join(' ') + ' ».');
  for (const f of flags.png ? await toPng(files) : files) console.log(f);
  console.log('Approximate: text widths are estimated.' + (flags.png ? '' : ' Open the files in a browser, or add --png.'));
}

// ---------- init and icons ----------
function init() {
  const locale = flags.locale || 'en'; if (!['en', 'fr'].includes(locale)) die('--locale: en or fr');
  if (existsSync(at('figma.json'))) die(`${at('figma.json')} already exists: nothing was changed.`);
  for (const d of ['steps', 'icons', 'scripts']) mkdirSync(at(d), { recursive: true });
  for (const [from, to] of [[`figma.${locale}.json`, 'figma.json'], [`README.${locale}.md`, 'README.md']]) if (!existsSync(at(to))) cpSync(join(HERE, 'templates', from), at(to));
  if (!existsSync(at('.gitignore'))) writeFileSync(at('.gitignore'), '.cache/\n');
  console.log(`✓ ${DIR}\nNext: fill in figma.json (name, pages, colours, fonts), add icons, then « build » and « test ».`);
}
async function icons() {
  const [set, ...names] = params; if (!set || !names.length) die('Usage: icons <lucide|phosphor|phosphor-fill…> <name…>');
  const style = set.startsWith('phosphor') ? set.slice(9) || 'regular' : '';
  if (set !== 'lucide' && !['regular', 'fill', 'bold', 'light', 'thin'].includes(style)) die('Unknown set: ' + set);
  const url = (n) => (style ? `https://unpkg.com/@phosphor-icons/core/assets/${style}/${n}${style === 'regular' ? '' : '-' + style}.svg` : `https://unpkg.com/lucide-static/icons/${n}.svg`);
  const failed = [], got = []; mkdirSync(at('icons'), { recursive: true });
  await Promise.all(names.map(async (entry) => {
    const [name, source = name] = entry.split('=');
    if (/[./\\]/.test(name + source)) return failed.push(entry);
    try { const r = await fetch(url(source), { signal: AbortSignal.timeout(30000) }); const svg = await r.text(); if (!r.ok || !/<svg/.test(svg)) throw new Error(); writeFileSync(at('icons', name + '.svg'), svg); got.push(name); } catch { failed.push(entry); }
  }));
  const file = at('figma.json'), old = readFileSync(file, 'utf8'), list = [...new Set([...(JSON.parse(old).icons || []), ...got])].sort();
  const line = `"icons": [${list.map((n) => JSON.stringify(n)).join(', ')}]`;
  if (!/"icons":\s*\[[^\]]*\]/.test(old)) die('figma.json has no "icons": [] list: add it, then run the command again.');
  writeFileSync(file + '.tmp', old.replace(/"icons":\s*\[[^\]]*\]/, () => line)); renameSync(file + '.tmp', file);
  console.log(`✓ ${got.length} icon${got.length > 1 ? 's' : ''}: ${got.sort().join(', ')}`);
  if (failed.length) die(`Not found in ${set}: ${failed.join(', ')}`);
}

const COMMANDS = { init, icons, build: () => build(), check, test, preview, view };
if (!COMMANDS[command]) { console.log(HELP); process.exit(command ? 1 : 0); }
try { await COMMANDS[command](); } catch (e) { die(flags.verbose ? e.stack : e.message); }
