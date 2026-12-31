// CrispSnap tooltip controller: 400ms hover delay, instant on keyboard focus,
// zero animation, clamped inside viewport.
export function initTooltips(root = document) {
  let tip = null;
  let timer = null;
  let activeEl = null;

  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.className = 'cs-tooltip d-none';
    tip.setAttribute('role', 'tooltip');
    (root === document ? document.body : root).appendChild(tip);
    return tip;
  }

  function hide() {
    clearTimeout(timer);
    timer = null;
    activeEl = null;
    if (tip) tip.classList.add('d-none');
  }

  function show(el) {
    const text = el.getAttribute('data-tooltip');
    if (!text) return;
    const node = ensureTip();
    node.textContent = text;
    node.classList.remove('d-none');

    const rect = el.getBoundingClientRect();
    const tw = node.offsetWidth;
    const th = node.offsetHeight;
    const pad = 8;

    let left = Math.round(rect.left + (rect.width - tw) / 2);
    let top = Math.round(rect.top - th - 6);
    if (top < pad) top = Math.round(rect.bottom + 6);
    left = Math.max(pad, Math.min(window.innerWidth - tw - pad, left));
    top = Math.max(pad, Math.min(window.innerHeight - th - pad, top));

    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
    activeEl = el;
  }

  function findTarget(e) {
    const t = e.target;
    if (!t || typeof t.closest !== 'function') return null;
    return t.closest('[data-tooltip]');
  }

  root.addEventListener('pointerenter', (e) => {
    const el = findTarget(e);
    if (!el || el === activeEl) return;
    clearTimeout(timer);
    timer = setTimeout(() => show(el), 400);
  }, true);

  root.addEventListener('pointerleave', (e) => {
    const el = findTarget(e);
    if (!el) return;
    if (el === activeEl || timer) hide();
  }, true);

  root.addEventListener('pointerdown', hide, true);

  root.addEventListener('focusin', (e) => {
    const el = findTarget(e);
    if (!el) return;
    if (el.matches(':focus-visible')) {
      show(el);
    }
  }, true);

  root.addEventListener('focusout', hide, true);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  }, true);
}
