import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { check, digest } from './validate.ts';

export type RetainedAsset = { name: string; version: string; url: string; digest: string; bytes: Buffer };
const namePattern = /^(?=.{1,64}$)[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u;
const hashPattern = /^sha256:[0-9a-f]{64}$/u;

export function readPrevious(directory: string, revoked: readonly { name: string; version: string }[]): RetainedAsset[] {
  const root = realpathSync(directory);
  const read = (relative: string, maxBytes: number) => {
    const path = resolve(root, relative);
    const info = lstatSync(path);
    check(info.isFile() && info.size <= maxBytes && realpathSync(path).startsWith(`${root}${sep}`), 'Unexpected previous artifact');
    return readFileSync(path);
  };
  const prev = JSON.parse(read('release-manifest.json', 4 * 1024 * 1024).toString('utf8'));
  check(prev.mode === 'release' && /^[0-9a-f]{40}$/u.test(prev.commit) && Array.isArray(prev.skills) && (prev.retained === undefined || Array.isArray(prev.retained)), 'Previous input must be a reviewed release bundle');
  const result: RetainedAsset[] = [];
  const seen = new Set<string>();
  const record = (name: string, version: string, asset: { url: string; digest: string }) => {
    check(typeof asset?.digest === 'string' && hashPattern.test(asset.digest), 'Previous package digest missing');
    const prefix = `/artifacts/${name}/${asset.digest.replace(':', '-')}/`;
    check([`${prefix}SKILL.md`, `${prefix}${name}.zip`].includes(asset.url), 'Previous package location invalid');
    if (seen.has(asset.url)) return;
    seen.add(asset.url);
    const bytes = read(asset.url.slice(1), 3 * 1024 * 1024);
    check(digest(bytes) === asset.digest, 'Previous package digest mismatch');
    result.push({ name, version, url: asset.url, digest: asset.digest, bytes });
  };
  for (const { name, version, review, discovery, downloadZip } of prev.skills) {
    check(typeof name === 'string' && namePattern.test(name) && typeof version === 'string' && versionPattern.test(version) && review, 'Previous input must have reviewed versions');
    if (revoked.some((row) => row.name === name && row.version === version)) continue;
    for (const asset of [discovery, downloadZip]) record(name, version, asset);
  }
  for (const asset of prev.retained ?? []) {
    check(typeof asset?.name === 'string' && namePattern.test(asset.name) && typeof asset?.version === 'string' && versionPattern.test(asset.version), 'Previous retained asset invalid');
    if (revoked.some((row) => row.name === asset.name && row.version === asset.version)) continue;
    record(asset.name, asset.version, asset);
  }
  return result;
}
