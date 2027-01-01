import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathFa, pathReportFa } from '../panel/js/lib/path-fa.js';

test('all static path findings and advice have Persian text', () => {
  const go = readFileSync(new URL('../../pathdiag/pathdiag.go', import.meta.url), 'utf8');
  const findings = go.slice(go.indexOf('func conclude('));
  const rows = [...findings.matchAll(/Finding\{\w+, ([\s\S]+?)\}\)/g)];
  assert.ok(rows.length >= 9);
  for (const [,row] of rows) {
    for (const [,s] of row.matchAll(/"([^"]+)"/g)) {
      if (!s.startsWith('. ')) assert.match(pathFa(s), /[آ-ی]/, s);
    }
  }
});

test('path labels, progress, measurements and evidence translate without altering network data', () => {
  for (const s of ['Looks clean', 'Problem found', 'Check this', 'New analysis', 'Packet size',
    'Other ports', 'OK', 'Skipped', 'Check', 'Info', 'Failed', 'of 5', 'about 30 s',
    'names resolve normally', '2 of 4 names failed or were rewritten here. This looks like DNS filtering.',
    '102 ms, 0% lost', '15 attempts: 12 ok, 3 timeout', '1 open, 2 refused, 0 silent',
    'path MTU about 1350 — small. Large transfers may stall.', '443: ok (102 ms)',
    'round trip 102 ms, jitter 6.5 ms', 'no connection opened: 5 refused, 10 timeout']) {
    assert.match(pathFa(s), /[آ-ی]/, s);
    const numeric = value => value.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776)).match(/\d+(?:\.\d+)?/g);
    assert.deepEqual(numeric(pathFa(s)), numeric(s));
  }
  for (const value of ['2001:db8::1', 'example.org:443', 'Custom VIP']) assert.equal(pathFa(value), value);
});

test('copy localizes only the supplied masked report and keeps the original structure', () => {
  const text = [
    'Path analysis — 192.0.x.x port 443', 'Taken 2027-01-01 10:00 UTC from this server',
    'Findings', '  [warn] The path carries small packets only',
    "      What to do: Lower the tunnel's MSS / MTU.", 'Measurements',
    '  [warn] Packet size the path carries — path MTU about 1350 — small',
    '        example.org: 192.0.x.x (system) · 192.0.x.x (8.8.x.x)', '',
  ].join('\n');
  const out = pathReportFa(text);
  assert.match(out, /تحلیل مسیر/);
  assert.match(out, /پیشنهاد: مقدار MSS/);
  assert.match(out, /8\.8\.x\.x/);
  assert.doesNotMatch(out, /What to do|small|system|warn|8\.8\.8\.8/);
  assert.equal(out.split('\n').length, text.split('\n').length);
  assert.equal(out.match(/192\.0\.x\.x/g).length, 3);
});
