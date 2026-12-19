import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { test, type TestContext } from 'node:test';
import { buildRegistry, readReviews, schema } from '../scripts/build-registry.ts';
import { renderMarkdown } from '../scripts/markdown.ts';
import { digest, parseSkill } from '../scripts/validate.ts';

const source = resolve('skills');
const name = 'find-buct-skill';
const fixture = (t: TestContext) => {
  const d = mkdtempSync(join(tmpdir(), 'buct-registry-test-'));
  t.after(() => rmSync(d, { recursive: true, force: true }));
  const skill = join(d, name);
  cpSync(join(source, name), skill, { recursive: true });
  return skill;
};
const update = (skill: string, edit: (text: string) => string) => {
  const file = join(skill, 'SKILL.md');
  writeFileSync(file, edit(readFileSync(file, 'utf8')));
};

test('preview index and package type use exact digest and deterministic bytes', () => {
  const first = buildRegistry({ input: source, mode: 'preview' });
  const second = buildRegistry({ input: source, mode: 'preview' });
  assert.deepEqual(first, second);
  assert.equal(first.index.$schema, schema);
  assert.equal(first.index.skills.length, 1);
  assert.deepEqual(first.index.skills.map(({ type }) => type), ['skill-md']);
  for (const entry of first.index.skills) {
    const bytes = first.publicFiles.get(entry.url)!;
    assert.equal(digest(bytes), entry.digest);
    assert.ok(entry.url.includes(entry.digest.replace(':', '-')));
  }
  for (const { downloadZip } of first.manifest.skills) assert.equal(digest(first.publicFiles.get(downloadZip.url)!), downloadZip.digest);
});

test('a multi-file skill packages as a deterministic archive', (t) => {
  const input = mkdtempSync(join(tmpdir(), 'buct-registry-archive-'));
  t.after(() => rmSync(input, { recursive: true, force: true }));
  const skill = join(input, name);
  cpSync(join(source, name), skill, { recursive: true });
  mkdirSync(join(skill, 'references'));
  writeFileSync(join(skill, 'references', 'guide.md'), '# Guide\n');
  const first = buildRegistry({ input, mode: 'preview' });
  const second = buildRegistry({ input, mode: 'preview' });
  assert.deepEqual(first, second);
  const [entry] = first.index.skills;
  assert.equal(entry.type, 'archive');
  const bytes = first.publicFiles.get(entry.url)!;
  assert.equal(digest(bytes), entry.digest);
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
});

test('release filters unreviewed skills, checks version binding, and excludes revoked output', () => {
  assert.equal(buildRegistry({ input: source, mode: 'release' }).index.skills.length, 0);
  const skill = parseSkill(join(source, name));
  const review = { name: skill.name, version: skill.version, contentDigest: skill.contentDigest, pullRequest: 'https://github.com/example/testing/pull/1', reviewedAt: '2026-12-19' };
  const release = buildRegistry({ input: source, mode: 'release', reviews: [review] });
  assert.equal(release.manifest.skills[0].review, review);
  assert.equal(release.publicFiles.size, 2);
  assert.throws(() => buildRegistry({ input: source, mode: 'release', reviews: [{ ...review, contentDigest: digest('different') }] }), /bump the version/u);
  const revoked = buildRegistry({ input: source, mode: 'release', reviews: [review], revocations: [{ ...review, reason: 'test withdrawal' }] });
  assert.equal(revoked.publicFiles.size, 0);
  assert.deepEqual(revoked.index.skills, []);
});

test('metadata as a sequence, duplicate keys, and name mismatch are rejected', (t) => {
  const skill = fixture(t), original = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  for (const [transform, message] of [[(s) => s.replace('permissions: read-only', 'permissions: [read-only]'), /string fields/u], [(s) => s.replace('version: ', 'category: intro\n  version: '), /invalid YAML/u], [(s) => s.replace('name: find-buct-skill', 'name: other'), /does not match/u]] as const satisfies readonly [(s: string) => string, RegExp][]) {
    update(skill, () => transform(original));
    assert.throws(() => parseSkill(skill), message);
  }
});

test('hidden files, symlinks, excessive size, and non-text inputs are rejected', (t) => {
  const skill = fixture(t);
  const hidden = join(skill, '.keep');
  writeFileSync(hidden, 'test');
  assert.throws(() => parseSkill(skill), /unsupported path/u);
  rmSync(hidden);
  const references = join(skill, 'references');
  symlinkSync('SKILL.md', references);
  assert.throws(() => parseSkill(skill), /unsupported file/u);
  rmSync(references);
  update(skill, (s) => `${s}\0`);
  assert.throws(() => parseSkill(skill), /non-text/u);
  update(skill, () => 'x'.repeat(2 * 1024 * 1024 + 1));
  assert.throws(() => parseSkill(skill), /exceeds limit/u);
});

test('Markdown produces readable markup without raw HTML, remote media, or disguised relative navigation', () => {
  const html = renderMarkdown('# Heading\n\n**Bold** [Source](https://example.com/) [Local](references/checklist.md) ![remote](https://example.com/image.png)\n\n<span>raw</span>\n\n[Other](/arbitrary)');
  assert.match(html, /<h1>Heading<\/h1>/u);
  assert.match(html, /<strong>Bold<\/strong>/u);
  assert.match(html, /href="https:\/\/example\.com\//u);
  assert.match(html, /href="#reference-checklist.md"/u);
  assert.doesNotMatch(html, /<img|<span|href="\/arbitrary/u);
});

test('review records accept either a GitHub PR or an explicit maintainer self-review', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'buct-review-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'reviews.json');
  const base = { name, version: '1.0.0', contentDigest: `sha256:${'a'.repeat(64)}`, reviewedAt: '2026-12-20' };
  writeFileSync(file, JSON.stringify([{ ...base, pullRequest: 'https://github.com/example/testing/pull/1' }]));
  assert.equal(readReviews(file).length, 1);
  writeFileSync(file, JSON.stringify([{ ...base, approval: { kind: 'maintainer-self-review', by: 'maintainer', note: 'owner approved initial launch' } }]));
  assert.equal(readReviews(file).length, 1);
  for (const invalid of [
    base,
    { ...base, approval: { kind: 'maintainer-self-review', by: 'maintainer' } },
    { ...base, pullRequest: 'https://github.com/example/testing/pull/1', approval: { kind: 'maintainer-self-review', by: 'maintainer', note: 'both' } },
    { ...base, pullRequest: 'https://example.com/pull/1' },
  ]) {
    writeFileSync(file, JSON.stringify([invalid]));
    assert.throws(() => readReviews(file), /Invalid/u);
  }
});
