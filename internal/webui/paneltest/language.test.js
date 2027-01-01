import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { translate, startLanguage, sourceText } from '../panel/js/lib/language.js';
import { persian } from '../panel/js/lib/persian.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('language changes preserve the control label and its submitted value', () => {
  const leaf = { nodeType:3, data:' Save ' };
  const root = { nodeType:1, matches:()=>false, hasAttribute:()=>false, childNodes:[leaf] };
  let select;
  const menu = { value:'en', setAttribute(){}, addEventListener(_,fn){select=fn;} };
  const saved = new Map();
  globalThis.document = { documentElement:{lang:'en'}, body:root, getElementById:()=>menu };
  globalThis.MutationObserver = class { disconnect(){} observe(){} };
  globalThis.localStorage = {setItem:(k,v)=>saved.set(k,v)};
  try {
    startLanguage();
    menu.value='fa';
    select();
    assert.equal(leaf.data,' ذخیره ');
    assert.equal(sourceText(root),' Save ');
    assert.equal(document.documentElement.lang,'fa');
    assert.equal(document.documentElement.dir,'ltr');
    assert.equal(saved.get('bp_lang'),'fa');
    menu.value='en';
    select();
    assert.equal(leaf.data,' Save ');
    assert.equal(document.documentElement.dir,'ltr');
  } finally {
    delete globalThis.document;
    delete globalThis.MutationObserver;
    delete globalThis.localStorage;
  }
});

test('field, protocol and preset help has matching Persian copy', () => {
  const src = read('panel/js/ui/add-guide.js').replace(/const aliases = \{[\s\S]*?\};/, '');
  const hints = [...src.matchAll(/^\s*'?[-\w.+]+'?:'([^']{12,})',/gm)];
  assert.ok(hints.length >= 140);
  for (const [,hint] of hints) {
    assert.match(persian[hint] || '', /[آ-ی]/, hint);
    assert.equal(translate(hint,false),hint);
  }
  assert.equal(translate('Custom VIP',true),'Custom VIP');
  assert.equal(translate(' 2 of 4 tunnels up',true),' 2 تونل از 4 تونل فعال است');
  assert.equal(translate('443=8080',true),'443=8080');
});

test('both authentication steps can switch language without submitting a form', () => {
  for (const file of ['assets/login.html','assets/twofactor.html']) {
    const page = read(file);
    assert.match(page,/id="ui-language"/);
    assert.doesNotMatch(page,/document\.documentElement\.dir\s*=.*rtl/);
    assert.match(page,/localStorage\.setItem\('bp_lang'/);
    assert.ok(page.indexOf('id="ui-language"') < page.indexOf('<form'));
    for (const [,code] of page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(()=>new Function(code));
    }
  }
});