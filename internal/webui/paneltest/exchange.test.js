import test from 'node:test';
import assert from 'node:assert/strict';

test('wizard starts mTLS automatically and invalidates confirmation on port change', async () => {
  function element() {
    return {
      nodeType:1, events:{}, children:[], dataset:{}, value:'',
      addEventListener(k, fn) { this.events[k] = fn; },
      removeEventListener(k) { delete this.events[k]; },
      append(...nodes) { this.children.push(...nodes); },
      setAttribute(k,v) { this[k] = v; }, remove() {},
    };
  }
  const prevFetch = globalThis.fetch;
  globalThis.document = {documentElement:{dataset:{base:'/test'}},createElement:element};
  const calls = [];
  globalThis.fetch = async (_, opts) => {
    const data = JSON.parse(opts.body);
    calls.push(data);
    const answer = data.action === 'offer' ? {code:'LV1.128.challenge.cert'} : {verified:true};
    return {ok:true,text:async()=>JSON.stringify(answer)};
  };
  try {
    const { serverExchange } = await import('../panel/js/ui/exchange.js');
    const port = element(), row = element();
    port.value = '128';
    const root = {querySelector: q => q === '#aport' ? port : {closest:()=>row}};
    const flow = serverExchange(root);
    await new Promise(resolve=>setImmediate(resolve));
    const [, offer, , , reply, confirm] = row.children[0].children[1].children;
    assert.equal(calls[0].action,'offer');
    assert.equal(calls[0].port,'128');
    assert.equal(flow.receipt(),'');
    assert.ok(!offer.name && !reply.name);
    reply.value = 'LV1.128.different.cert.peer.signature';
    reply.events.input();
    await confirm.events.click();
    assert.equal(calls.length,1);
    assert.equal(flow.receipt(),'');
    reply.value = offer.value + '.peer.signature';
    reply.events.input();
    await confirm.events.click();
    assert.equal(calls[1].action,'confirm');
    assert.equal(flow.receipt(),reply.value);
    port.value = '129';
    port.events.input();
    assert.equal(flow.receipt(),'');
    assert.equal(offer.value,'');
    assert.equal(reply.value,'');
    flow.dispose();
  } finally {
    globalThis.fetch = prevFetch;
    delete globalThis.document;
  }
});
