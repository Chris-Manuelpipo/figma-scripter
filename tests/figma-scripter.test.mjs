// node --test
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanSvg } from '../skills/figma-scripter/scripts/config.mjs';
import { createFigma } from '../skills/figma-scripter/scripts/mock-figma.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), SKILL = join(ROOT, 'skills/figma-scripter'), EXAMPLE = join(ROOT, 'examples/city-library');
const cli = (dir, ...args) => new Promise((ok) => execFile(process.execPath, [join(SKILL, 'scripts/figma-scripter.mjs'), ...args, '--dir', dir], (error, out, err) => ok({ code: error ? error.code : 0, out: out + err })));
const temp = (t) => { const d = mkdtempSync(join(tmpdir(), 'figma-scripter-test-')); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };
const copy = (t) => { const d = join(temp(t), 'figma'); cpSync(EXAMPLE, d, { recursive: true, filter: (f) => !f.includes('.cache') }); return d; };
const edit = (file, f) => writeFileSync(file, f(readFileSync(file, 'utf8')));
const addStep = (dir, id, js) => { writeFileSync(join(dir, 'steps', id + '.js'), js); edit(join(dir, 'figma.json'), (s) => { const c = JSON.parse(s); c.steps.push({ id, title: id }); return JSON.stringify(c); }); };

describe('figma-scripter', { concurrency: Math.min(4, Math.max(1, cpus().length - 1)) }, () => {
test('the example passes, and its built scripts are up to date', async (t) => {
  const d = copy(t), r = await cli(d, 'test');
  assert.equal(r.code, 0, r.out); assert.match(r.out, /OK\./); assert.doesNotMatch(r.out, /does not know/);
  for (const f of readdirSync(join(d, 'scripts'))) assert.equal(readFileSync(join(d, 'scripts', f), 'utf8'), readFileSync(join(EXAMPLE, 'scripts', f), 'utf8'), f + ' must be built again');
});

for (const locale of ['en', 'fr']) test('a new project passes: ' + locale, async (t) => {
  const d = join(temp(t), 'figma');
  assert.equal((await cli(d, 'init', '--locale', locale)).code, 0);
  const r = await cli(d, 'test'); assert.equal(r.code, 0, r.out);
  const again = await cli(d, 'init'); assert.equal(again.code, 1); assert.match(again.out, /already exists/);
});

test('the examples of writing-steps.md run', async (t) => {
  const d = copy(t), blocks = [...readFileSync(join(SKILL, 'references/writing-steps.md'), 'utf8').matchAll(/```js\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.equal(blocks.length, 3);
  const [screen, component, correction] = blocks;
  addStep(d, '6-correction', correction);
  addStep(d, '7-screen', screen.replaceAll("'C1", "'C9"));
  addStep(d, '8-component', "const p = await openPage('Components');\nif (p.children.some((n) => n.name === 'Actions')) return alreadyDone('Actions');\n" + component);
  const r = await cli(d, 'test', '-v'); assert.equal(r.code, 0, r.out); assert.match(r.out, /Already done \(Just arrived\)/);
});

test('a step that breaks is reported with its line, and a bad habit stops the build', async (t) => {
  const d = copy(t);
  addStep(d, '6-broken', "await openPage('Phone');\nscreen('C8 - Broken');\nuse('Button', { Colour: 'Red' });\n");
  const r = await cli(d, 'test'); assert.equal(r.code, 1); assert.match(r.out, /no property « Colour ».*Known: .*Type.*steps\/6-broken\.js:3/);
  writeFileSync(join(d, 'steps/6-broken.js'), "const x = await fetch('https://example.com');\n");
  const b = await cli(d, 'build'); assert.equal(b.code, 1); assert.match(b.out, /fetch, timers and imports/);
});

test('a step that cannot be undone is refused', async (t) => {
  const d = copy(t);
  addStep(d, '6-rough', "const p = await openPage('Phone');\np.children[0].name = 'Renamed';\n");
  const r = await cli(d, 'test'); assert.equal(r.code, 1); assert.match(r.out, /rollback:/);
});

test('figma.json: every mistake is listed', async (t) => {
  const d = copy(t);
  edit(join(d, 'figma.json'), (s) => { const c = JSON.parse(s); c.tokens.palette['Ink/600'] = '#b0b7c5'; c.icons.push('ghost'); c.pages.push('Tablet'); return JSON.stringify(c); });
  const r = await cli(d, 'build'); assert.equal(r.code, 1);
  for (const m of [/contrast of « Text\/Muted »/, /icons\/ghost\.svg does not exist/, /the plan allows 3/, /« Tablet » are missing/]) assert.match(r.out, m);
});

test('the fake Figma refuses what Figma refuses', async () => {
  const { figma } = createFigma({ families: ['Inter'] });
  const text = figma.createText();
  assert.throws(() => { text.characters = 'x'; }, /unloaded font/);
  const loose = figma.createFrame(); assert.throws(() => { loose.layoutSizingHorizontal = 'FILL'; }, /FILL/);
  figma.createPage(); figma.createPage(); assert.throws(() => figma.createPage());
  const button = figma.createComponent(), icon = figma.createComponent(); icon.appendChild(figma.createFrame());
  button.appendChild(icon.createInstance()); const key = button.addComponentProperty('Shown', 'BOOLEAN', true);
  assert.throws(() => { button.children[0].children[0].componentPropertyReferences = { visible: key }; }, /instance sublayer/);
  const there = figma.createFrame(); figma.root.children[1].appendChild(there);
  await assert.rejects(async () => loose.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: there.id, navigation: 'NAVIGATE', transition: null, preserveScrollPosition: false }] }]));
});

test('icons keep one colour when they are linked and swapped', async (t) => {
  const d = copy(t);
  addStep(d, '6-colours', `const p = await openPage('Phone');
if (p.children.some((n) => n.name === 'colours')) return alreadyDone('colours');
const box = col('colours', 8); box.y = 5000;
const expect = (n, name) => {
  const c = [...new Set(n.findAll((x) => x.type !== 'INSTANCE' && x.name === 'shape').map((x) => x.strokes[0].boundVariables.color.id))];
  if (c.length !== 1 || c[0] !== variable(name).id) throw new Error('wrong colour in ' + n.name + ', expected ' + name);
};
expect(variant(lib('Tab'), { Active: 'Yes' }), 'Text/Action');
for (const i of ['house', 'library', 'users', 'check']) expect(add(box, use('Tab', { Active: 'Yes', Icon: i })), 'Text/Action');
for (const [type, c] of [['Primary', 'Text/On action'], ['Danger', 'Text/Danger']]) expect(add(box, use('Button', { Type: type, 'Has icon': true, Icon: 'plus' })), c);
`);
  const r = await cli(d, 'test', '-v'); assert.equal(r.code, 0, r.out); assert.match(r.out, /Already done \(colours\)/);
});

test('outline icons become one path', () => {
  const svg = (s) => cleanSvg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${s}</svg>`, 'x'), d = (s) => svg(s).match(/ d="([^"]*)"/)[1];
  assert.equal(d('<path d="m16 6 4 14"/><path d="M12 6v14"/>'), 'M16 6l4 14M12 6v14');
  assert.equal(d('<path d="m9-3h4"/><path d="m1.5.5"/>'), 'M9 -3h4M1.5 .5');
  assert.equal(d('<line x1="1" y1="2" x2="3" y2="4"/><rect x="1" y="2" width="3" height="4"/>'), 'M1 2L3 4M1 2h3v4h-3z');
  assert.equal(svg('<circle cx="12" cy="12" r="10"/><path d="M1 1h2"/>').match(/<path/g).length, 1);
  assert.equal(svg('<path d="M1 1h2" fill="#000"/><path d="M1 1h2"/>').match(/<path/g).length, 2);
});
});
