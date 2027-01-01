import { pathFa } from './path-fa.js';
import { persian } from './persian.js';

// Keep the original labels available to screens that still bind actions by
// their English captions. Never serialize the translated DOM as a form value.
const originals = new WeakMap();
function original(node) {
  const saved = originals.get(node);
  return saved && saved.rendered === node.data ? saved.source : node.data;
}
export function sourceText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return original(node);
  return Array.from(node.childNodes, sourceText).join('');
}

const skip = 'script,style,code,pre,kbd,textarea,option,svg,[contenteditable],.xterm,[translate=no],.key2,.k3,.mono,.addr,.ad0,.ov-fact b,.c7 .id,#hdr-sub,.log,.log-lines,.dh .ttl input,.tm-win .xterm,.tm-keys,.tm-bar,.ov-facts b,.ov-profiles,.ov-links';
const attrs = ['aria-label','title','placeholder'];
const oldAttrs = new WeakMap();
// Only interpolate known numeric summaries. Never translate fragments of a command.
const summaries = [
  [/^Tunnel port · (\d+)$/, 'پورت تونل · $1'],
  [/^Happy New Year (\d{4})$/, 'سال نو میلادی $1 مبارک'],
  [/^(\d+) cores · load (.+)$/, '$1 هسته · بار $2'],
  [/^Peak (.+?) in the last (\d+) readings$/, 'اوج \u2066$1\u2069 در $2 نمونهٔ اخیر'],
  [/^(\d+) of (\d+) tunnels up$/, '$1 تونل از $2 تونل فعال است'],
  [/^(\d+) of (\d+) tunnels up · (\d+)\/(\d+) servers connected$/, '$1 تونل از $2 تونل فعال است · $3 سرور از $4 سرور متصل است'],
  [/^([\d.]+ [A-Za-z]+) sent$/, 'ارسال $1'],
  [/^([\d.]+ [A-Za-z]+) received$/, 'دریافت $1'],
  [/^(\d+\/\d+) tunnels$/, 'تونل‌ها $1'],
  [/^(\d+\/\d+) servers$/, 'سرورها $1'],
  [/^Kharej · (.+)$/, 'خارج · $1'],
  [/^Iran · ([A-Z0-9]+ · .+)$/, 'ایران · $1'],
  [/^Security · (.+)$/, 'امنیت · $1'],
  [/^A root shell on (.+)$/, 'نشست ریشه روی $1'],
  [/^(\d+)m ago$/, '$1 دقیقه پیش'],
  [/^(\d+)h ago$/, '$1 ساعت پیش'],
  [/^(\d+)d ago$/, '$1 روز پیش'],
];
export function translate(s, fa) {
  if (!fa || !s || s.length > 500) return s;
  const key = s.trim();
  if (Object.hasOwn(persian, key)) return s.replace(key, () => persian[key]);
  if (!/[a-z]/i.test(key)) return s;
  for (const [pattern, replacement] of summaries) {
    if (pattern.test(key)) return s.replace(key, () => key.replace(pattern, replacement));
  }
  return s;
}
function paint(node, fa) {
  if (node.nodeType === 3) {
    const source = original(node);
    let rendered = translate(source, fa);
    if (fa && node.parentElement?.closest('.pa')) {
      const key = source.trim();
      const localized = pathFa(key);
      if (localized !== key) rendered = source.replace(key, () => localized);
    }
    if (rendered !== node.data) {
      if (fa) originals.set(node, { source, rendered });
      else originals.delete(node);
      node.data = rendered;
    }
    return;
  }
  if (node.nodeType !== 1 || node.matches(skip)) return;
  for (const key of attrs) {
    if (!node.hasAttribute(key)) continue;
    const value = node.getAttribute(key);
    const saved = oldAttrs.get(node)?.[key];
    const source = saved?.rendered === value ? saved.source : value;
    const rendered = translate(source, fa);
    if (rendered === value) continue;
    if (!oldAttrs.has(node)) oldAttrs.set(node, {});
    oldAttrs.get(node)[key] = { source, rendered };
    node.setAttribute(key, rendered);
  }
  for (const child of node.childNodes) paint(child, fa);
}

export function startLanguage() {
  const menu = document.getElementById('ui-language');
  // Only visit added fragments, not the entire dashboard on every poll.
  const observer = new MutationObserver(records => {
    for (const r of records) {
      const root = r.target.nodeType === 3 ? r.target.parentElement : r.target;
      if (!root?.isConnected || root.closest(skip)) continue;
      if (r.type === 'childList') {
        for (const n of r.addedNodes) if (n.isConnected) paint(n, true);
      } else paint(r.target, true);
    }
  });
  function display(lang) {
    const fa = lang === 'fa';
    observer.disconnect();
    menu.value = document.documentElement.lang = fa ? 'fa' : 'en';
    // Only prose changes direction. Keep controls and charts in the same order.
    document.documentElement.dir = 'ltr';
    menu.setAttribute('aria-label', fa ? 'زبان پنل' : 'Panel language');
    paint(document.body, fa);
    if (fa) observer.observe(document.body, {
      subtree:true, childList:true, characterData:true, attributeFilter:attrs,
    });
  }
  menu.addEventListener('change', () => {
    display(menu.value);
    try { localStorage.setItem('bp_lang', menu.value); } catch {}
  });
  display(document.documentElement.lang);
}
