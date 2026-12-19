import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';

const audit = resolve('scripts/check-pr.ts');
const seed = resolve('skills/buct-find-skills');
function repository(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'buct-audit-fixture-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = () => { git('add', '-A'); git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture', '--no-gpg-sign'); return git('rev-parse', 'HEAD'); };
  git('init', '-q');
  writeFileSync(join(cwd, 'base.txt'), 'fixture');
  mkdirSync(join(cwd, 'skills'));
  return { cwd, commit, git, run: (base: string, head: string) => spawnSync(process.execPath, [audit, base, head], { cwd, encoding: 'utf8' }) };
}

test('contribution audit accepts exactly one vetted Skill from Git objects', (t) => {
  const repo = repository(t);
  const base = repo.commit();
  cpSync(seed, join(repo.cwd, 'skills/buct-find-skills'), { recursive: true });
  const result = repo.run(base, repo.commit());
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /buct-find-skills@0\.1\.0\s+sha256:[0-9a-f]{64}/u);
});

test('contribution audit rejects mixed changes and no-version updates', (t) => {
  const repo = repository(t);
  const location = join(repo.cwd, 'skills/buct-find-skills');
  cpSync(seed, location, { recursive: true });
  const base = repo.commit();
  const description = join(location, 'SKILL.md');
  writeFileSync(description, `${readFileSync(description, 'utf8')}\nUpdated text.\n`);
  const result = repo.run(base, repo.commit());
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /bump their version/u);
  writeFileSync(join(repo.cwd, 'base.txt'), 'changed');
  const mixed = repo.run(base, repo.commit());
  assert.notEqual(mixed.status, 0);
  assert.match(mixed.stderr, /separately/u);
});

test('a preview seed can graduate via one version-bumped PR, reviewed against current main', (t) => {
  const repo = repository(t);
  const location = join(repo.cwd, 'skills/buct-find-skills');
  cpSync(seed, location, { recursive: true });
  const initial = repo.commit();
  const main = repo.git('branch', '--show-current');
  repo.git('switch', '-c', 'seed-review');
  const file = join(location, 'SKILL.md');
  writeFileSync(file, readFileSync(file, 'utf8').replace('version: "0.1.0"', 'version: "0.1.1"'));
  const proposal = repo.commit();
  assert.equal(repo.run(initial, proposal).status, 0);
  repo.git('switch', main);
  writeFileSync(join(repo.cwd, 'base.txt'), 'Main advanced');
  const advanced = repo.commit();
  const stale = repo.run(advanced, proposal);
  assert.notEqual(stale.status, 0);
  assert.match(stale.stderr, /current upstream main/u);
  repo.git('switch', 'seed-review');
  repo.git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'merge', '--no-gpg-sign', '--no-edit', main);
  const synced = repo.run(advanced, repo.git('rev-parse', 'HEAD'));
  assert.equal(synced.status, 0, synced.stderr);
  assert.match(synced.stdout, /buct-find-skills@0\.1\.1/u);
});
