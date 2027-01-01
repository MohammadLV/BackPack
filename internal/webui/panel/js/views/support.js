import { openScreen } from '../ui/screen.js';
import { oops } from '../ui/toast.js';

export const supportView = ctx => openScreen('support', {
  pick: '.dlg.sup0',
  bind(root, close) {
    root.querySelector('#bpver').textContent = document.documentElement.dataset.version || '';
    ctx.setTeardown(close);
  },
}).catch(oops);
