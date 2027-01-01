import { tunnelMTLS } from '../api.js';
import { el, copyText, flashCopied } from '../lib/dom.js';

const button = text => el('button', { type:'button', class:'mini3', text });
const hint = text => el('div', { class:'ed-help', text });
const field = (label, readonly = false) => el('input', {
  type:'text', autocomplete:'off', spellcheck:'false', dir:'ltr', readonly,
  'aria-label':label, placeholder:label,
});
function copyButton(input) {
  const b = button('Copy');
  b.disabled = true;
  b.addEventListener('click', async () => flashCopied(b, await copyText(input.value)));
  return b;
}

// The remote admin explicitly accepts the offer before a pin is written.
// No setup link or running tunnel is required at this stage.
export function clientExchange(side) {
  const box = el('details', {class:'ed-cert lv-exchange'});
  const offer = field('Paste the Iran exchange code');
  const reply = field('Signed reply', true);
  const copy = copyButton(reply);
  const trust = button('Trust Iran and generate reply');
  const status = el('div', {role:'status',class:'hint'});
  let version = 0;
  const port = () => /^LV1\.([1-9]\d{0,4})\.[\w-]+\.[\w-]+$/.exec(offer.value.trim())?.[1];
  function reset() {
    version++;
    reply.value = '';
    copy.disabled = true;
    const p = port();
    trust.disabled = !p || Number(p) > 65535;
    status.textContent = trust.disabled ? (offer.value ? 'Invalid exchange code.' : '') : 'Tunnel port · ' + p;
  }
  reset();
  offer.addEventListener('input', reset);
  trust.addEventListener('click', async () => {
    const id = ++version;
    const p = port();
    trust.disabled = true;
    offer.readOnly = true;
    status.textContent = 'Preparing certificate…';
    try {
      const res = await tunnelMTLS({action:'reply',role:'client',port:p,peer:offer.value.trim()});
      if (id !== version) return;
      if (!res.code) throw Error('Update both panels before exchanging certificates.');
      reply.value = res.code;
      copy.disabled = false;
      status.textContent = 'Copy this reply to Iran. Apply the setup link here after creation.';
    } catch (err) {
      if (id === version) status.textContent = err.message;
    } finally {
      offer.readOnly = false;
      if (id === version) trust.disabled = false;
    }
  });
  box.append(el('summary',{text:'Kharej · Prepare mTLS'}),
    el('div',{class:'lv-flow'},hint('Only accept a code received directly from your Iran panel. Trust is saved immediately for the displayed port.'),
      offer, status, trust, reply, copy));
  side.append(box);
}

const failure = 'Complete the mTLS exchange before continuing.';
export function serverExchange(root) {
  const picker = root.querySelector('#ft-encryption');
  const port = root.querySelector('#aport');
  const box = el('details', {class:'ed-cert lv-exchange',open:true});
  const offer = field('Iran exchange code', true);
  const reply = field('Paste the signed reply from Kharej');
  const copy = copyButton(offer);
  const retry = button('Retry');
  const confirm = button('Verify and trust Kharej');
  const status = el('div', {role:'status',class:'hint'});
  box.append(el('summary',{text:'Exchange mTLS certificates'}),
    el('div',{class:'lv-flow'},
      hint('1. Copy this code to Add tunnel → Kharej · Prepare mTLS on the remote panel. Use a trusted channel.'),
      offer, el('div',{class:'ed-actions'},copy,retry),
      hint('2. Accept it there, paste the signed reply here and verify it. Trust is saved immediately.'),
      reply, confirm, status));
  picker.closest('.f3').append(box);
  const number = () => port.value.trim().split(':').pop().trim();
  let version = 0, ready = '', loaded = '', timer;
  function reset() {
    version++;
    clearTimeout(timer);
    loaded = ready = offer.value = reply.value = '';
    reply.disabled = copy.disabled = confirm.disabled = true;
    retry.hidden = true;
    status.textContent = 'Enter the tunnel port first.';
  }
  async function prepare() {
    reset();
    const p = number();
    if (!/^[1-9]\d{0,4}$/.test(p) || Number(p)>65535) return;
    const id = version;
    status.textContent = 'Preparing certificate…';
    try {
      const res = await tunnelMTLS({action:'offer',role:'server',port:p});
      if (version !== id || p !== number()) return;
      if (!res.code) throw Error('Update both panels before exchanging certificates.');
      loaded = p;
      offer.value = res.code;
      copy.disabled = reply.disabled = false;
      status.textContent = 'Local certificate ready. Waiting for the signed reply.';
    } catch (err) {
      if (id !== version) return;
      retry.hidden = false;
      status.textContent = err.message;
    }
  }
  const changed = () => {
    reset();
    timer = setTimeout(() => { if (box.isConnected) prepare(); }, 550);
  };
  port.addEventListener('input', changed);
  reply.addEventListener('input', () => {
    ready = '';
    confirm.disabled = !reply.value.trim() || !loaded;
    status.textContent = failure;
  });
  retry.addEventListener('click', prepare);
  confirm.addEventListener('click', async () => {
    const value = reply.value.trim();
    if (!loaded || loaded !== number() || !value.startsWith(offer.value + '.')) {
      status.textContent = 'This reply does not match the current code. Copy the latest code to Kharej.';
      return;
    }
    const id = version;
    confirm.disabled = reply.disabled = true;
    status.textContent = 'Verifying certificates…';
    try {
      const res = await tunnelMTLS({action:'confirm',role:'server',port:loaded,peer:value});
      if (id !== version || loaded !== number()) return;
      if (!res.verified) throw Error(failure);
      ready = value;
      status.textContent = 'Both certificates verified. You can continue.';
    } catch (err) {
      if (id === version) status.textContent = err.message;
    } finally {
      if (id === version) reply.disabled = confirm.disabled = false;
    }
  });
  prepare();
  return {
    receipt: () => loaded && loaded === number() && ready === reply.value.trim() ? ready : '',
    warn(message) {
      box.open = true;
      if (message || ready || (loaded && !reply.value.trim())) status.textContent = message || failure;
      box.scrollIntoView({block:'center'});
      if (!reply.disabled) reply.focus({preventScroll:true});
    },
    dispose() {
      reset();
      port.removeEventListener('input',changed);
      box.remove();
    },
  };
}
