import { schema } from './build-registry.ts';
import { check, digest } from './validate.ts';

const [address, option] = process.argv.slice(2);
check(address && (option === undefined || option === '--local'), 'Usage: node scripts/check-http.ts <origin> [--local]');
const origin = new URL(address);
const local = option === '--local';
check((local && origin.hostname === '127.0.0.1' || origin.protocol === 'https:') && origin.origin === address, 'Use the exact HTTPS origin (or loopback for --local)');
const wellKnown = '/.well-known/agent-skills/index.json';
const fetchPath = (path: string, method = 'GET') => fetch(new URL(path, origin), { method, redirect: 'error', signal: AbortSignal.timeout(10000) });
const get = await fetchPath(wellKnown);
check(get.ok && (get.headers.get('content-type') ?? '').includes('application/json'), 'Discovery index unavailable');
if (!local) check(get.headers.get('access-control-allow-origin') === '*' && get.headers.has('cache-control'), 'Discovery CORS/cache headers missing');
const index = await get.json();
check(index.$schema === schema && Array.isArray(index.skills), 'Discovery format mismatch');
const search = await fetchPath('/.well-known/agent-skills/search-index.json');
check(search.ok && (search.headers.get('content-type') ?? '').includes('application/json'), 'Search index unavailable');
if (!local) check(search.headers.get('access-control-allow-origin') === '*' && search.headers.has('cache-control'), 'Search CORS/cache headers missing');
const searchIndex = await search.json();
check(searchIndex.version === 1 && Array.isArray(searchIndex.skills) && searchIndex.skills.length === index.skills.length, 'Search index format mismatch');
for (const { name, url, type, digest: expected } of index.skills) {
  check(typeof url === 'string' && /^\/artifacts\/[a-z0-9-]+\/sha256-[0-9a-f]{64}\/(?:SKILL\.md|[a-z0-9-]+\.zip)$/u.test(url), `${name}: malformed artifact URL`);
  check(type === 'skill-md' || type === 'archive', `${name}: unknown package type`);
  const [head, body] = await Promise.all([fetchPath(url, 'HEAD'), fetchPath(url)]);
  const contentType = head.headers.get('content-type') ?? '';
  check(head.ok && body.ok && (type === 'archive' ? /(?:zip|octet-stream)/iu.test(contentType) : /(?:markdown|plain|octet-stream)/iu.test(contentType)), `${name}: HTTP type/HEAD mismatch (${contentType})`);
  if (!local) check(head.headers.get('access-control-allow-origin') === '*' && head.headers.has('cache-control'), `${name}: CORS/cache headers missing`);
  check(digest(Buffer.from(await body.arrayBuffer())) === expected, `${name}: served bytes differ`);
  console.log(`${name}: ${type} HEAD and body digest OK`);
}
for (const path of ['/.well-known/agent-skills/missing.json', '/artifacts/absent/absent.zip']) check((await fetchPath(path)).status === 404, `${path}: must return 404 without fallback`);
console.log(`Discovery and missing-resource checks passed (${index.skills.length} Skills)`);
