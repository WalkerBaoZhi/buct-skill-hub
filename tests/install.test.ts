import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getInstallMethods, type InstallSpec } from '../web/src/lib/install.ts';

const spec: InstallSpec = {
  name: 'buct-thesis-check', version: '0.1.0',
  discoveryDigest: `sha256:${'c'.repeat(64)}`, zipDigest: `sha256:${'d'.repeat(64)}`,
  cliVersion: '1.11.0', releaseOrigin: 'https://registry.example.net', preview: false,
};

test('release command selects one Codex skill without skipping confirmation', () => {
  const { command, prompt } = getInstallMethods(spec, 'http://127.0.0.1:3000');
  assert.equal(command, "npx skills@1.11.0 add 'https://registry.example.net' --skill buct-thesis-check --agent codex --project --no-telemetry");
  assert.ok(prompt.includes(command));
  assert.ok(prompt.includes(spec.discoveryDigest));
  assert.ok(prompt.includes(spec.zipDigest));
  assert.match(prompt, /等我确认后再安装/u);
  assert.match(prompt, /find-skills，请选 No/u);
  assert.match(prompt, /\.agents\/skills\/buct-thesis-check/u);
});

test('only preview on loopback can advertise a preview install command', () => {
  const preview = { ...spec, preview: true };
  for (const local of ['http://127.0.0.1:3000', 'http://localhost:3000', 'http://[::1]:3000']) {
    const { command, prompt } = getInstallMethods(preview, local);
    assert.ok(command?.includes(`'${local}'`));
    assert.match(prompt, /未经正式审核/u);
  }
  for (const invalid of [undefined, 'https://preview.example.net', 'http://localhost.example.net', 'http://localhost:3000/path', 'http://other@localhost:3000']) {
    const { command, prompt } = getInstallMethods(preview, invalid);
    assert.equal(command, null);
    assert.match(prompt, /ZIP 方式/u);
    assert.doesNotMatch(prompt, /\bnpx\b/u);
  }
});

test('no command is emitted for unconfigured or unsafe release input', () => {
  for (const override of [{ releaseOrigin: null }, { releaseOrigin: 'https://registry.example.net/path' }, { releaseOrigin: 'http://registry.example.net' }, { name: 'one;more' }, { cliVersion: 'latest' }]) {
    const { command, prompt } = getInstallMethods({ ...spec, ...override });
    assert.equal(command, null);
    assert.ok(prompt.includes(spec.zipDigest));
  }
});
