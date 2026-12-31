// Custom press-down dropdown enhancer for <select class="cs-select">
// Opens instantly on pointerdown, supports drag-to-select, keyboard navigation,
// Escape close, solid accent selected state with check icon, and viewport clamping.

const CHEVRON_SVG =
  '<svg class="cs-icon cs-icon-sm" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="48 96 128 176 208 96"/></svg>';

const CHECK_SVG =
  '<svg class="cs-icon cs-icon-sm" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="40 144 96 200 224 72"/></svg>';

const instances = new Map();
let openMenu = null;
let openCleanup = null;

function closeOpenMenu(returnFocus = false) {
  if (!openMenu) return;
  const { menu, trigger, prevCleanup } = openMenu;
  menu.remove();
  trigger.setAttribute('aria-expanded', 'false');
  if (prevCleanup) prevCleanup();
  if (returnFocus) trigger.focus();
  openMenu = null;
  openCleanup = null;
}

export function syncCustomSelect(selectEl) {
  const inst = instances.get(selectEl);
  if (!inst) return;
  const selectedOpt = selectEl.selectedOptions[0] || selectEl.options[0];
  inst.labelEl.textContent = selectedOpt ? selectedOpt.textContent : '';
}

export function syncAllCustomSelects() {
  for (const selectEl of instances.keys()) {
    syncCustomSelect(selectEl);
  }
}

export function enhanceSelect(selectEl) {
  if (!selectEl || instances.has(selectEl)) return;

  const wrap = document.createElement('div');
  wrap.className = 'cs-cselect-wrap';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cs-cselect-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const tooltip = selectEl.getAttribute('data-tooltip');
  if (tooltip) trigger.setAttribute('data-tooltip', tooltip);
  if (selectEl.id) {
    const label = document.querySelector(`label[for="${CSS.escape(selectEl.id)}"]`);
    if (label) {
      trigger.setAttribute('aria-label', `${label.textContent.trim()} selector`);
    }
  }

  const labelEl = document.createElement('span');
  labelEl.className = 'cs-cselect-label';
  trigger.appendChild(labelEl);

  const iconWrap = document.createElement('span');
  iconWrap.style.display = 'inline-flex';
  iconWrap.style.flexShrink = '0';
  iconWrap.style.color = 'var(--text-secondary)';
  iconWrap.innerHTML = CHEVRON_SVG;
  trigger.appendChild(iconWrap);

  selectEl.parentNode.insertBefore(wrap, selectEl);
  wrap.appendChild(trigger);
  wrap.appendChild(selectEl);
  selectEl.classList.add('d-none');

  instances.set(selectEl, { wrap, trigger, labelEl });
  syncCustomSelect(selectEl);

  let openedByPointer = false;

  function pickOption(value) {
    if (selectEl.value !== value) {
      selectEl.value = value;
      syncCustomSelect(selectEl);
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
    closeOpenMenu(true);
  }

  function open(viaPointer = false) {
    if (openMenu && openMenu.trigger === trigger) {
      closeOpenMenu(false);
      return;
    }
    closeOpenMenu(false);
    openedByPointer = viaPointer;

    const menu = document.createElement('div');
    menu.className = 'cs-cselect-menu';
    menu.setAttribute('role', 'listbox');

    const optionButtons = [];

    function appendOption(opt) {
      if (opt.hidden) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cs-cselect-option${opt.value === selectEl.value ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(opt.value === selectEl.value));
      btn.dataset.value = opt.value;

      const text = document.createElement('span');
      text.textContent = opt.textContent;
      btn.appendChild(text);

      if (opt.value === selectEl.value) {
        const chk = document.createElement('span');
        chk.style.display = 'inline-flex';
        chk.innerHTML = CHECK_SVG;
        btn.appendChild(chk);
      }

      btn.addEventListener('pointerup', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        pickOption(opt.value);
      });

      btn.addEventListener('keydown', (e) => {
        const idx = optionButtons.indexOf(btn);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          optionButtons[(idx + 1) % optionButtons.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          optionButtons[(idx - 1 + optionButtons.length) % optionButtons.length]?.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pickOption(opt.value);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeOpenMenu(true);
        }
      });

      menu.appendChild(btn);
      optionButtons.push(btn);
    }

    for (const child of selectEl.children) {
      if (child.tagName === 'OPTGROUP') {
        if (child.classList.contains('d-none') || child.children.length === 0) continue;
        const gl = document.createElement('div');
        gl.className = 'cs-cselect-group-label';
        gl.textContent = child.label;
        menu.appendChild(gl);
        for (const opt of child.children) {
          appendOption(opt);
        }
      } else if (child.tagName === 'OPTION') {
        appendOption(child);
      }
    }

    document.body.appendChild(menu);

    const rect = trigger.getBoundingClientRect();
    const mw = Math.max(rect.width, menu.offsetWidth);
    menu.style.width = `${Math.round(mw)}px`;
    const mh = menu.offsetHeight;
    const pad = 8;

    let left = Math.round(rect.left);
    let top = Math.round(rect.bottom + 4);
    if (top + mh > window.innerHeight - pad && rect.top - mh - 4 >= pad) {
      top = Math.round(rect.top - mh - 4);
    }
    left = Math.max(pad, Math.min(window.innerWidth - mw - pad, left));
    top = Math.max(pad, Math.min(window.innerHeight - mh - pad, top));

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    trigger.setAttribute('aria-expanded', 'true');

    // Focus selected option when opened via keyboard
    if (!openedByPointer) {
      const activeOpt = optionButtons.find((b) => b.dataset.value === selectEl.value) || optionButtons[0];
      activeOpt?.focus();
    }

    const onOutsideDown = (e) => {
      if (menu.contains(e.target) || trigger.contains(e.target)) return;
      closeOpenMenu(false);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOpenMenu(true);
      }
    };

    const onResize = () => closeOpenMenu(false);

    document.addEventListener('pointerdown', onOutsideDown, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);

    openCleanup = () => {
      document.removeEventListener('pointerdown', onOutsideDown, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
    };

    openMenu = { menu, trigger, prevCleanup: openCleanup };
  }

  trigger.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    open(true);
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      open(false);
    }
  });

  selectEl.addEventListener('change', () => syncCustomSelect(selectEl));

  const observer = new MutationObserver(() => syncCustomSelect(selectEl));
  observer.observe(selectEl, { childList: true, subtree: true, attributes: true });
}

export function initCustomSelects(root = document) {
  root.querySelectorAll('select.cs-select').forEach(enhanceSelect);
}
