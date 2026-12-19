import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { check, digest } from './validate.ts';

export type RetainedAsset = { name: string; version: string; url: string; digest: string; bytes: Buffer };

export function readPrevious(directory: string, revoked: readonly { name: string; version: string }[]): RetainedAsset[] {
  const root = realpathSync(directory);
  const read = (relative: string, maxBytes: number) => {
    const path = resolve(root, relative);
    const info = lstatSync(path);
    check(info.isFile() && info.size <= maxBytes && realpathSync(path).startsWith(`${root}${sep}`), 'Unexpected previous artifact');
    return readFileSync(path);
  };
  const prev = JSON.parse(read('release-manifest.json', 4 * 1024 * 1024).toString('utf8'));
  check(prev.mode === 'release' && /^[0-9a-f]{40}$/u.test(prev.commit) && Array.isArray(prev.skills), 'Previous input must be a reviewed release bundle');
  const result: RetainedAsset[] = [];
  for (const { name, version, review, discovery, downloadZip } of prev.skills) {
    check(typeof name === 'string' && /^(?=.{1,64}$)[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(name) && typeof version === 'string' && review, 'Previous input must have reviewed versions');
    if (revoked.some((row) => row.name === name && row.version === version)) continue;
    const seen = new Set<string>();
    for (const asset of [discovery, downloadZip]) {
      check(typeof asset?.digest === 'string' && /^sha256:[0-9a-f]{64}$/u.test(asset.digest), 'Previous package digest missing');
      const prefix = `/artifacts/${name}/${asset.digest.replace(':', '-')}/`;
      check([`${prefix}SKILL.md`, `${prefix}${name}.zip`].includes(asset.url), 'Previous package location invalid');
      if (seen.has(asset.url)) continue;
      seen.add(asset.url);
      const bytes = read(asset.url.slice(1), 3 * 1024 * 1024);
      check(digest(bytes) === asset.digest, 'Previous package digest mismatch');
      result.push({ name, version, url: asset.url, digest: asset.digest, bytes });
    }
  }
  return result;
}
