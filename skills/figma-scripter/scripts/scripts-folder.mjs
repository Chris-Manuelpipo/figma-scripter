// A folder of Scripter scripts, without any figma.json: reads them and has them drawn in a separate process.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = realpathSync(dirname(fileURLToPath(import.meta.url))), LIMIT = 60000;
const order = new Intl.Collator('en', { numeric: true }).compare; // 1, 1b, 2, 10
export const isScript = (name) => /\.(js|ts)$/.test(name) && !/\.d\.ts$/.test(name);
export const listScripts = (dir) => readdirSync(dir, { withFileTypes: true }).filter((e) => !e.isDirectory() && isScript(e.name)).map((e) => e.name).sort((a, b) => order(a.replace(/\.\w+$/, ''), b.replace(/\.\w+$/, '')));

// The permission model of Node: the process may read the tool itself, and nothing else.
const flag = ['--permission', '--experimental-permission'].find((f) => process.allowedNodeEnvironmentFlags.has(f));
export const isolated = Boolean(flag);
export function drawFolder(dir, limit = LIMIT) {
  const names = listScripts(dir); if (!names.length) throw new Error(`No script (.js or .ts) in ${dir}`);
  const input = JSON.stringify({ scripts: names.map((name) => ({ name, code: readFileSync(join(dir, name), 'utf8') })) });
  return new Promise((ok, no) => {
    const child = spawn(process.execPath, ['--no-warnings', ...(flag ? [flag, `--allow-fs-read=${join(HERE, '*')}`] : []), join(HERE, 'scripts-worker.mjs')], { env: {}, cwd: HERE, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', late = false; const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, limit);
    child.stdout.setEncoding('utf8').on('data', (d) => { out += d; }); child.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    child.on('error', no); child.stdin.on('error', () => {}); child.stdin.end(input);
    child.on('close', (code) => {
      clearTimeout(timer);
      if (late) return no(new Error(`The scripts ran for more than ${limit / 1000} seconds and were stopped: one of them probably never ends.`));
      try { if (code !== 0) throw new Error(); ok({ file: `${basename(dirname(dir))} / ${basename(dir)}`, ...JSON.parse(out) }); } catch { no(new Error('The scripts could not be run. ' + (err.trim().split('\n').find((l) => /Error/.test(l)) || ''))); }
    });
  });
}
