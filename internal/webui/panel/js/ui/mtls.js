import { el, copyText, flashCopied } from '../lib/dom.js';
import { tunnelMTLS } from '../api.js';

// The certificate fields have no names. Save and setup links must never
// collect either of them as tunnel settings.
export function showMTLS(root, picker, enabled, role, auto = false) {
  if (!picker) return;
  const row = picker.closest('.f3, .f');
  if (!row) return;
  const existing = row.querySelector('[data-mtls]');
  if (existing && (!enabled || existing.dataset.mtls !== role)) {
    existing.disposeMTLS();
    existing.remove();
  }
  if (!enabled || row.querySelector('[data-mtls]')) return;
  const port = root.querySelector('#aport') || root.querySelector('input[name="tunnelPort"]');
  if (!port) return;
  const panel = el('div', { 'data-mtls': role });
  const button = (text) => el('button', { type: 'button', class: picker.id ? 'mini3' : 'mini', text });
  const create = button('Get local certificate');
  const trust = button('Trust peer certificate');
  const copy = button('Copy');
  copy.addEventListener('click', async () => flashCopied(copy, await copyText(local.value)));
  const local = el('input', { readonly: true, 'aria-label': 'Local public certificate', placeholder: 'Local public certificate' });
  const peer = el('input', { autocomplete: 'off', 'aria-label': 'Peer public certificate', placeholder: 'Paste the peer public certificate' });
  const status = el('div', { class: 'hint', role: 'status' });
  const number = () => port.value.trim().split(':').pop();
  let loaded = '', timer, version = 0;
  const reset = () => {
    version++;
    clearTimeout(timer);
    create.disabled = false;
    loaded = local.value = peer.value = '';
    status.textContent = '';
    copy.disabled = trust.disabled = true;
  };
  reset();
  const submit = async action => {
    const p = number();
    const id = ++version;
    if (!/^\d+$/.test(p) || Number(p) < 1 || Number(p) > 65535) {
      status.textContent = 'Enter the tunnel port first.';
      return;
    }
    if (action === 'trust' && (loaded !== p || !peer.value.trim())) {
      status.textContent = 'Get the local certificate for this port and paste the peer certificate.';
      return;
    }
    create.disabled = trust.disabled = true;
    try {
      const result = await tunnelMTLS({ action, role, port: p, peer: action === 'trust' ? peer.value.trim() : '' });
      if (id !== version) return;
      if (number() !== p) { reset(); return; }
      if (action === 'identity') {
        loaded = p;
        local.value = result.public;
        copy.disabled = false;
        local.select();
        status.textContent = 'Copy this public certificate to the other server.';
      } else {
        peer.value = '';
        status.textContent = 'Peer pinned. Complete the same steps on the other server before saving.';
      }
    } catch (err) {
      if (id === version) status.textContent = err.message;
    } finally {
      if (id === version) {
        create.disabled = false;
        trust.disabled = !loaded;
      }
    }
  };
  create.addEventListener('click', () => submit('identity'));
  trust.addEventListener('click', () => submit('trust'));
  local.addEventListener('click', () => local.select());
  const changed = () => {
    reset();
    if (picker.dataset?.name === 'tune.encryption') {
      timer = setTimeout(() => { if (panel.isConnected) submit('identity'); }, 550);
    }
  };
  port.addEventListener('input', changed);
  panel.disposeMTLS = () => { reset(); port.removeEventListener('input', changed); };
  panel.append(el('div', { class: 'hint', text: 'Exchange public certificates over a trusted channel. Keys stay on each server. Trust is saved immediately for this port.' }),
    create, local, peer, trust, status);
  if (picker.dataset?.name !== 'tune.encryption') { row.append(panel); return; }
  const fold = el('details', {class:'ed-cert'});
  const help = text => el('div', {class:'ed-help',text});
  panel.replaceChildren(
    help('Send this public certificate to the other server through a trusted channel. The private key stays here.'),
    el('div', {class:'ed-actions'}, create, copy), local,
    help('Paste the other server’s public certificate. Trust is saved immediately, even if you cancel the edit.'),
    peer, trust, status);
  fold.append(el('summary', {text:'Certificate exchange'}), panel);
  row.append(fold);
  if (auto) { fold.open = true; submit('identity'); }
  const dispose = panel.disposeMTLS;
  panel.disposeMTLS = () => { dispose(); fold.remove(); };
}
