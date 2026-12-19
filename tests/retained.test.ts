import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { buildRegistry } from '../scripts/build-registry.ts';
import { readPrevious } from '../scripts/retained.ts';
import { digest, parseSkill } from '../scripts/validate.ts';

const input = resolve('skills');

test('verified previous release is retained once, never after revocation', (t) => {
  const previousDir = mkdtempSync(join(tmpdir(), 'buct-retained-fixture-'));
  t.after(() => rmSync(previousDir, { recursive: true, force: true }));
  const skill = parseSkill(join(input, 'find-buct-skill'));
  const older = { name: skill.name, version: '0.0.9' };
  const bytes = Buffer.from('previous fixture text');
  const hash = digest(bytes);
  const url = `/artifacts/${older.name}/${hash.replace(':', '-')}/SKILL.md`;
  const priorIndex = { mode: 'release', commit: '1'.repeat(40), skills: [{ ...older, review: { reviewedAt: '2026-12-19' }, discovery: { digest: hash, url }, downloadZip: { digest: hash, url } }] };
  writeFileSync(join(previousDir, 'release-manifest.json'), JSON.stringify(priorIndex));
  const artifact = join(previousDir, url);
  mkdirSync(dirname(artifact), { recursive: true });
  writeFileSync(artifact, bytes);
  const previous = readPrevious(previousDir, []);
  const review = { name: skill.name, version: skill.version, contentDigest: skill.contentDigest, pullRequest: 'https://github.com/example/testing/pull/1', reviewedAt: '2026-12-19' };
  const result = buildRegistry({ input, mode: 'release', reviews: [review], previous });
  assert.equal(result.index.skills.length, 1);
  assert.deepEqual(result.publicFiles.get(url), bytes);
  assert.equal(result.manifest.retained.length, 1);
  const revocations = [{ ...older, reason: 'old version withdrawn' }, { ...review, reason: 'last version withdrawn' }];
  assert.deepEqual(readPrevious(previousDir, revocations), []);
  const revoked = buildRegistry({ input, mode: 'release', reviews: [review], previous, revocations });
  assert.equal(revoked.manifest.withdrawnReviewed, 1);
  assert.equal(revoked.index.skills.length, 0);
  assert.deepEqual([...revoked.publicFiles.keys()], ['/.well-known/agent-skills/search-index.json']);
  writeFileSync(artifact, 'artifact tampered');
  assert.throws(() => readPrevious(previousDir, []), /digest mismatch/u);
});

test('retained assets from an earlier release survive a chained release', (t) => {
  const previousDir = mkdtempSync(join(tmpdir(), 'buct-retained-chain-'));
  t.after(() => rmSync(previousDir, { recursive: true, force: true }));
  const skill = parseSkill(join(input, 'find-buct-skill'));
  const bytes = Buffer.from('earlier retained fixture');
  const hash = digest(bytes);
  const old = { name: skill.name, version: '1.0.0', url: `/artifacts/${skill.name}/${hash.replace(':', '-')}/SKILL.md`, digest: hash };
  writeFileSync(join(previousDir, 'release-manifest.json'), JSON.stringify({ mode: 'release', commit: '1'.repeat(40), skills: [], retained: [old] }));
  const artifact = join(previousDir, old.url);
  mkdirSync(dirname(artifact), { recursive: true });
  writeFileSync(artifact, bytes);
  const previous = readPrevious(previousDir, []);
  assert.deepEqual(previous.map(({ url }) => url), [old.url]);
  const review = { name: skill.name, version: skill.version, contentDigest: skill.contentDigest, pullRequest: 'https://github.com/example/testing/pull/1', reviewedAt: '2026-12-19' };
  const result = buildRegistry({ input, mode: 'release', reviews: [review], previous });
  assert.deepEqual(result.publicFiles.get(old.url), bytes);
  assert.equal(result.manifest.retained.length, 1);
});
