import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8');
const installer = read('install-mtls.sh');

test('fork guides point to the current installer and panel controls', () => {
  const base = installer.match(/^base=(https:\/\/\S+)/m)[1];
  const command = 'bash <(curl -fsSL ' + base + '/install-mtls.sh)';
  for (const file of ['README.md', 'README_FA.md', 'README_RU.md', 'docs/reverse-mtls.md', 'docs/install.md']) {
    const doc = read(file);
    assert.equal(doc.match(/^bash <\(curl .+$/m)?.[0], command, file);
    if (file === 'docs/install.md') continue;
    for (const label of ['Security', 'Encryption', 'Mutual TLS 1.3', 'Certificate exchange']) {
      assert.ok(doc.includes(label), file + ' missing ' + label);
    }
    assert.doesNotMatch(doc, /Fine Tune → Encryption/);
    if (file.startsWith('README')) assert.ok(doc.includes('(TODO.md)'), file);
  }
  assert.ok(read('TODO.md').includes('## کارهای باز'));
});

test('README source revision matches the installer and package name', () => {
  const source = installer.match(/^# Source (https:\/\/\S+\/tree\/([a-f0-9]{40}))/m);
  assert.ok(source);
  assert.ok(read('README.md').includes(source[1]));
  assert.ok(installer.includes('packages/lv-' + source[2].slice(0, 7) + '-linux-amd64.gz'));
});

test('LV Tunnel uses main without sponsor placements or prompts', () => {
  assert.match(installer, /^base=https:\/\/raw\.githubusercontent\.com\/MohammadLV\/BackPack\/main$/m);
  for (const file of ['README.md', 'README_FA.md', 'README_RU.md',
    'internal/webui/panel/js/views/overview.js', 'internal/webui/panel/views/support.html',
    'internal/webui/panel/js/api.js', 'internal/webui/server.go']) {
    assert.doesNotMatch(read(file), /cloudsnap\.cloud|img\/banner\.gif|api\/showcase|ovShow|data-addr=|star-history\.com/i, file);
  }
});
