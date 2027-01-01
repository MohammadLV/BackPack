/* What stands wherever the panel is still reading: the mark, packing. Nothing
 * half filled in is shown under it; the page arrives when it has its answers.
 */
import { reads } from '../api.js';

const MARK = `
  <svg class="pk" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" transform="translate(-3 -3) scale(.3)" d="M12 22L27 22L27 64L43 64L48 78L12 78ZM32 22L48 22L59 55L73 22L90 22L65 78L53 78Z"/></svg>`;

/* Longest a screen is held back for a server that is slow to answer. */
const CAP = 6000;
const wait = ms => new Promise(done => setTimeout(done, ms));

export function packing() {
  const n = document.createElement('div');
  n.className = 'packing';
  n.setAttribute('role', 'status');
  n.innerHTML = `<div class="pk-card">${MARK}<span>Loading…</span></div>`;
  return n;
}

/* Everything asked for so far has answered, or has had long enough. */
export const answered = () => Promise.race([reads(), wait(CAP)]);

/* Holds a page back until it is drawn and its reads are in; `drawn` is the
   promise of a page whose code is still on its way. An answer within a moment
   shows nothing at all, and a loader once shown stays long enough to be seen. */
let drop = () => {};
export function holdPage(view, drawn) {
  drop();
  let box = null, since = 0, over = false;
  const late = setTimeout(() => {
    box = packing();
    box.classList.add('over-page');
    document.body.append(box);
    /* Seen through the veil, but not to be pressed or tabbed into yet. */
    view.inert = true;
    since = Date.now();
  }, 150);
  const gone = fade => {
    clearTimeout(late);
    view.inert = false;
    const old = box;
    box = null;
    if (!old) return;
    if (!fade) return old.remove();
    old.classList.add('out');
    setTimeout(() => old.remove(), 240);
  };
  drop = () => { over = true; gone(false); };
  Promise.race([Promise.resolve(drawn).then(answered), wait(CAP)]).then(async () => {
    if (over) return;
    if (box) await wait(Math.max(0, 450 - (Date.now() - since)));
    if (!over) gone(true);
  });
}
