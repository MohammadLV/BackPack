import test from 'node:test';
import assert from 'node:assert/strict';

test('mTLS exchanges public values only and clears stale pins on a port change', async () => {
  function node() {
    return {
      children: [], attrs: {}, events: {}, dataset: {}, value: '',
      append(...kids) { this.children.push(...kids); },
      addEventListener(k, fn) { this.events[k] = fn; },
      removeEventListener(k) { delete this.events[k]; },
      setAttribute(k, v) { this.attrs[k] = v; },
      select() {},
      remove() { this.removed = true; },
    };
  }
  globalThis.document = { documentElement: { dataset: { base: '/test' } }, createElement: node };
  const requests = [];
  globalThis.fetch = async (path, opts) => {
    assert.equal(path, '/test/api/tunnel/mtls');
    requests.push(JSON.parse(opts.body));
    return { ok: true, text: async () => JSON.stringify({ public: 'local-certificate' }) };
  };
  const { showMTLS } = await import('../panel/js/ui/mtls.js');
  const port = node(), row = node();
  port.value = '[2001:db8::1]:4430';
  row.querySelector = () => row.children.find(c => !c.removed);
  const root = { querySelector: () => port };
  const picker = { closest: () => row };
  showMTLS(root, picker, true, 'server');
  const box = row.children[0];
  const [, get, local, peer, trust] = box.children;
  assert.ok(trust.disabled);
  await get.events.click();
  assert.equal(local.value, 'local-certificate');
  assert.ok(!local.attrs.name && !peer.attrs.name);
  peer.value = 'peer-certificate';
  await trust.events.click();
  assert.deepEqual(requests, [
    { action: 'identity', role: 'server', port: '4430', peer: '' },
    { action: 'trust', role: 'server', port: '4430', peer: 'peer-certificate' },
  ]);
  port.value = '4431';
  port.events.input();
  assert.equal(local.value, '');
  assert.ok(trust.disabled);
  showMTLS(root, picker, false, 'server');
  assert.ok(box.removed);
  assert.equal(port.events.input, undefined);
});
