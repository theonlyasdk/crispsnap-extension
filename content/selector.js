(() => {
  if (typeof window.__crispSnapCleanup === 'function') {
    window.__crispSnapCleanup();
  }

  const HOST_ID = 'crisp-snap-picker-host';

  let state = {
    active: false,
    mode: 'element', // 'element' | 'area'
    locked: false,
    hoveredEl: null,
    lockedEl: null,
    childStack: [], // remembers drilled-down path for ↓ Child
    hiddenElements: [], // { el, prevValue, prevPriority }
    areaRect: null, // { x, y, width, height } in viewport coords when locked
    dragStart: null,
    isDraggingArea: false,
    isDraggingHud: false,
    hudOffset: { x: 0, y: 0 },
    settings: {
      dpiScale: 2,
      engine: 'auto',
      format: 'png',
      quality: 95,
      padding: 0,
      instantCapture: false
    }
  };

  let host = null;
  let shadow = null;
  let els = {};
  let cachedBootstrapCss = null;
  let captureScrollTarget = null;
  let lastTargetEl = null;

  function findScrollableContainer(el) {
    let cur = el ? el.parentElement : null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const style = getComputedStyle(cur);
      const canScrollY = /(auto|scroll|overlay)/.test(style.overflowY) && cur.scrollHeight > cur.clientHeight + 2;
      const canScrollX = /(auto|scroll|overlay)/.test(style.overflowX) && cur.scrollWidth > cur.clientWidth + 2;
      if (canScrollY || canScrollX) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  async function getShadowBootstrapCss() {
    if (cachedBootstrapCss) return cachedBootstrapCss;
    const url = chrome.runtime.getURL('vendor/bootstrap/bootstrap.min.css');
    const res = await fetch(url);
    const css = await res.text();
    // Bootstrap 5 defines --bs-* variables on :root, which doesn't match inside Shadow DOM.
    cachedBootstrapCss = css.replace(/:root\b/g, ':host');
    return cachedBootstrapCss;
  }

  function buildCssSelector(el) {
    if (!el || el.nodeType !== 1) return '';
    const tag = el.tagName.toLowerCase();
    if (el.id) return `${tag}#${CSS.escape(el.id)}`;
    const classes = Array.from(el.classList || [])
      .filter((c) => c && !c.startsWith('crisp-'))
      .slice(0, 2)
      .map((c) => `.${CSS.escape(c)}`)
      .join('');
    return `${tag}${classes}`;
  }

  function getEffectiveDpr() {
    const native = window.devicePixelRatio || 1;
    return state.settings.dpiScale === 0 ? native : state.settings.dpiScale;
  }

  function getViewportMetrics() {
    return {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
      scrollHeight: Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0)
    };
  }

  function getTargetRect() {
    const pad = Number(state.settings.padding) || 0;
    let base = null;

    if (state.mode === 'area' && state.areaRect) {
      base = state.areaRect;
    } else {
      const targetEl = state.locked ? state.lockedEl : state.hoveredEl;
      if (!targetEl) return null;
      const r = targetEl.getBoundingClientRect();
      base = { left: r.left, top: r.top, width: r.width, height: r.height };
    }

    if (!base || base.width < 1 || base.height < 1) return null;

    const viewportLeft = base.left - pad;
    const viewportTop = base.top - pad;
    const width = Math.max(1, base.width + pad * 2);
    const height = Math.max(1, base.height + pad * 2);

    return {
      viewportLeft,
      viewportTop,
      x: viewportLeft + window.scrollX,
      y: viewportTop + window.scrollY,
      width,
      height
    };
  }

  async function createUI() {
    if (host) host.remove();

    const bootstrapCss = await getShadowBootstrapCss();

    host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('data-bs-theme', 'dark');
    host.style.cssText = 'position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;';
    shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>${bootstrapCss}</style>
      <style>
        :host, .cs-hud, .cs-badge, .cs-toast-wrap {
          font-family: var(--bs-font-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif);
          font-size: 14px;
          line-height: 1.45;
          color: #dee2e6;
        }
        .cs-backdrop-capture {
          position: fixed;
          inset: 0;
          pointer-events: none;
          cursor: crosshair;
          background: transparent;
        }
        .cs-backdrop-capture.is-area-mode {
          pointer-events: auto;
        }
        .cs-highlight {
          position: fixed;
          pointer-events: none;
          border: 2px solid #0d6efd;
          background: rgba(13, 110, 253, 0.14);
          box-shadow: 0 0 0 9999px rgba(10, 14, 24, 0.34);
          border-radius: 3px;
          transition: top 55ms ease-out, left 55ms ease-out, width 55ms ease-out, height 55ms ease-out, border-color 120ms ease;
          display: none;
        }
        .cs-highlight.is-locked {
          border-color: #20c997;
          background: rgba(32, 201, 151, 0.10);
          box-shadow: 0 0 0 9999px rgba(10, 14, 24, 0.45);
        }
        .cs-highlight.is-area {
          transition: none;
          border-style: dashed;
          border-color: #38bdf8;
          background: rgba(56, 189, 248, 0.14);
        }
        .cs-badge {
          position: fixed;
          pointer-events: none;
          z-index: 2;
          display: none;
          font-size: 11px;
          line-height: 1.3;
          padding: 4px 8px;
          border-radius: 6px;
          background: rgba(17, 24, 39, 0.94);
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
          white-space: nowrap;
          backdrop-filter: blur(6px);
        }
        .cs-hud {
          position: fixed;
          right: 16px;
          bottom: 16px;
          width: 296px;
          pointer-events: auto;
          z-index: 10;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
          backdrop-filter: blur(10px);
        }
        .cs-hud-header {
          cursor: grab;
          user-select: none;
        }
        .cs-hud-header:active {
          cursor: grabbing;
        }
        .cs-selector-code {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 11px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cs-toast-wrap {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 20;
          pointer-events: none;
        }
      </style>

      <div class="cs-backdrop-capture" id="cs-capture-layer"></div>
      <div class="cs-highlight" id="cs-highlight"></div>
      <div class="cs-badge" id="cs-badge"></div>

      <div class="cs-toast-wrap" id="cs-toast-wrap"></div>

      <div class="card text-bg-dark cs-hud" data-bs-theme="dark" id="cs-hud">
        <div class="card-header cs-hud-header d-flex align-items-center justify-content-between py-2 px-3" id="cs-hud-drag">
          <span class="small fw-semibold" id="cs-status-text">Pick element</span>
          <button type="button" class="btn-close btn-close-white" style="font-size: 0.65rem;" aria-label="Close" id="cs-close-btn" title="Cancel (Esc)"></button>
        </div>

        <div class="card-body p-3">
          <!-- Mode Switch -->
          <div class="btn-group btn-group-sm w-100 mb-2" role="group" aria-label="Selection mode">
            <button type="button" class="btn btn-primary d-flex align-items-center justify-content-center gap-1" id="cs-mode-element">
              <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8.5.5a.5.5 0 0 0-1 0v.518A7 7 0 0 0 1.018 7.5H.5a.5.5 0 0 0 0 1h.518A7 7 0 0 0 7.5 14.982v.518a.5.5 0 0 0 1 0v-.518A7 7 0 0 0 14.982 8.5h.518a.5.5 0 0 0 0-1h-.518A7 7 0 0 0 8.5 1.018zm-6.48 7A6 6 0 0 1 7.5 2.02v.48a.5.5 0 0 0 1 0v-.48a6 6 0 0 1 5.48 5.48h-.48a.5.5 0 0 0 0 1h.48a6 6 0 0 1-5.48 5.48v-.48a.5.5 0 0 0-1 0v.48A6 6 0 0 1 2.02 8.5h.48a.5.5 0 0 0 0-1zM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4"/>
              </svg>
              Element
            </button>
            <button type="button" class="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-1" id="cs-mode-area">
              <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h1A.5.5 0 0 1 3 2.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 0-.5.5v1a.5.5 0 0 1-.5.5h-1A.5.5 0 0 1 0 5.5zM13.5 2A1.5 1.5 0 0 1 15 3.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 1 0-1zM0 10.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 0 .5.5h1a.5.5 0 0 1 0 1h-1A1.5 1.5 0 0 1 0 11.5zM15 10.5v1a1.5 1.5 0 0 1-1.5 1.5h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 1 1 0M5 2.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 10a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5M.5 7a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1A.5.5 0 0 1 .5 7m14 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1a.5.5 0 0 1 .5-.5"/>
              </svg>
              Area
            </button>
          </div>

          <!-- Selector & DOM Tree Navigation -->
          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span class="cs-selector-code text-info" id="cs-selector-label">Hover page…</span>
            <span class="small text-secondary flex-shrink-0" id="cs-size-label">—</span>
          </div>

          <div class="btn-group btn-group-sm w-100 mb-3" id="cs-element-box">
            <button type="button" class="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-1" id="cs-parent-btn" title="Parent (↑)">
              <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path fill-rule="evenodd" d="M8 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L7.5 2.707V14.5a.5.5 0 0 0 .5.5"/>
              </svg>
              Parent
            </button>
            <button type="button" class="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-1" id="cs-child-btn" title="Child (↓)">
              <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path fill-rule="evenodd" d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1"/>
              </svg>
              Child
            </button>
            <button type="button" class="btn btn-outline-danger d-flex align-items-center justify-content-center gap-1" id="cs-hide-btn" title="Hide element (H)">
              <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z"/>
                <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829"/>
                <path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z"/>
              </svg>
              Hide
            </button>
            <button type="button" class="btn btn-outline-warning" id="cs-unlock-btn" style="display:none;" title="Pick another">Re-pick</button>
          </div>

          <button type="button" class="btn btn-link btn-sm text-secondary text-decoration-none p-0 mb-2 d-none" id="cs-restore-btn">
            Restore hidden (0)
          </button>

          <!-- DPI & Padding -->
          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span class="small text-secondary">DPI</span>
            <div class="btn-group btn-group-sm" role="group" id="cs-dpi-group">
              <button type="button" class="btn btn-outline-secondary" data-dpi="0">1x</button>
              <button type="button" class="btn btn-outline-secondary" data-dpi="2">2x</button>
              <button type="button" class="btn btn-outline-secondary" data-dpi="3">3x</button>
              <button type="button" class="btn btn-outline-secondary" data-dpi="4">4x</button>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2 mb-3">
            <span class="small text-secondary flex-shrink-0">Pad</span>
            <input type="range" class="form-range" min="0" max="48" step="4" id="cs-padding-range">
            <span class="small text-secondary flex-shrink-0" style="width: 30px; text-align: right;" id="cs-padding-val">0px</span>
          </div>

          <!-- Action Buttons -->
          <div class="d-grid gap-2">
            <button type="button" class="btn btn-primary btn-sm fw-medium d-flex align-items-center justify-content-center gap-2" id="cs-capture-preview-btn" disabled>
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                <path d="M2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4zm.5 2a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1m9 2.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0"/>
              </svg>
              Capture
            </button>
            <div class="btn-group btn-group-sm">
              <button type="button" class="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-1" id="cs-copy-btn" disabled>
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z"/>
                  <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0z"/>
                </svg>
                Copy PNG
              </button>
              <button type="button" class="btn btn-outline-secondary d-flex align-items-center justify-content-center gap-1" id="cs-download-btn" disabled>
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/>
                  <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708z"/>
                </svg>
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.documentElement.appendChild(host);

    els = {
      captureLayer: shadow.getElementById('cs-capture-layer'),
      highlight: shadow.getElementById('cs-highlight'),
      badge: shadow.getElementById('cs-badge'),
      toastWrap: shadow.getElementById('cs-toast-wrap'),
      hud: shadow.getElementById('cs-hud'),
      hudDrag: shadow.getElementById('cs-hud-drag'),
      statusText: shadow.getElementById('cs-status-text'),
      closeBtn: shadow.getElementById('cs-close-btn'),
      modeElement: shadow.getElementById('cs-mode-element'),
      modeArea: shadow.getElementById('cs-mode-area'),
      elementBox: shadow.getElementById('cs-element-box'),
      selectorLabel: shadow.getElementById('cs-selector-label'),
      sizeLabel: shadow.getElementById('cs-size-label'),
      parentBtn: shadow.getElementById('cs-parent-btn'),
      childBtn: shadow.getElementById('cs-child-btn'),
      hideBtn: shadow.getElementById('cs-hide-btn'),
      restoreBtn: shadow.getElementById('cs-restore-btn'),
      unlockBtn: shadow.getElementById('cs-unlock-btn'),
      dpiGroup: shadow.getElementById('cs-dpi-group'),
      paddingRange: shadow.getElementById('cs-padding-range'),
      paddingVal: shadow.getElementById('cs-padding-val'),
      capturePreviewBtn: shadow.getElementById('cs-capture-preview-btn'),
      copyBtn: shadow.getElementById('cs-copy-btn'),
      downloadBtn: shadow.getElementById('cs-download-btn')
    };

    wireEvents();
    syncHudControls();
  }

  function syncHudControls() {
    const isArea = state.mode === 'area';
    els.captureLayer.classList.toggle('is-area-mode', isArea);
    els.modeElement.className = `btn d-flex align-items-center justify-content-center gap-1 ${!isArea ? 'btn-primary' : 'btn-outline-secondary'}`;
    els.modeArea.className = `btn d-flex align-items-center justify-content-center gap-1 ${isArea ? 'btn-primary' : 'btn-outline-secondary'}`;

    els.parentBtn.disabled = isArea || !(state.lockedEl || state.hoveredEl)?.parentElement;
    els.childBtn.disabled = isArea || !((state.lockedEl || state.hoveredEl)?.firstElementChild || state.childStack.length > 0);
    els.hideBtn.disabled = isArea || !(state.lockedEl || state.hoveredEl);
    els.unlockBtn.style.display = state.locked ? 'inline-block' : 'none';

    if (state.hiddenElements.length > 0) {
      els.restoreBtn.classList.remove('d-none');
      els.restoreBtn.textContent = `Restore hidden (${state.hiddenElements.length})`;
    } else {
      els.restoreBtn.classList.add('d-none');
    }

    els.paddingRange.value = String(state.settings.padding || 0);
    els.paddingVal.textContent = `${state.settings.padding || 0}px`;

    els.dpiGroup.querySelectorAll('button').forEach((btn) => {
      const val = Number(btn.dataset.dpi);
      btn.className = `btn ${val === Number(state.settings.dpiScale) ? 'btn-primary' : 'btn-outline-secondary'}`;
    });

    const hasSelection = Boolean(getTargetRect()) && (state.locked || isArea && state.areaRect);
    els.capturePreviewBtn.disabled = !hasSelection;
    els.copyBtn.disabled = !hasSelection;
    els.downloadBtn.disabled = !hasSelection;

    if (state.locked) {
      els.statusText.textContent = isArea ? 'Area locked — ready' : 'Element locked — ready';
    } else {
      els.statusText.textContent = isArea ? 'Drag to select area' : 'Hover & click element';
    }
  }

  function updateHighlight() {
    const rect = getTargetRect();
    if (!rect) {
      els.highlight.style.display = 'none';
      els.badge.style.display = 'none';
      return;
    }

    els.highlight.style.display = 'block';
    els.highlight.style.left = `${rect.viewportLeft}px`;
    els.highlight.style.top = `${rect.viewportTop}px`;
    els.highlight.style.width = `${rect.width}px`;
    els.highlight.style.height = `${rect.height}px`;

    els.highlight.classList.toggle('is-locked', state.locked);
    els.highlight.classList.toggle('is-area', state.mode === 'area');

    const dpr = getEffectiveDpr();
    const outW = Math.round(rect.width * dpr);
    const outH = Math.round(rect.height * dpr);
    const cssW = Math.round(rect.width);
    const cssH = Math.round(rect.height);

    const targetEl = state.locked ? state.lockedEl : state.hoveredEl;
    const selectorText = state.mode === 'area' ? 'Custom Area' : buildCssSelector(targetEl);

    els.selectorLabel.textContent = selectorText || '—';
    els.sizeLabel.textContent = `${outW}×${outH}px (${dpr}x)`;

    els.badge.textContent = `${selectorText}  •  ${cssW}×${cssH} → ${outW}×${outH}px @ ${dpr}x`;
    els.badge.style.display = 'block';

    const badgeTop = rect.viewportTop > 34 ? rect.viewportTop - 30 : Math.min(window.innerHeight - 32, rect.viewportTop + rect.height + 8);
    const badgeLeft = Math.max(8, Math.min(window.innerWidth - 320, rect.viewportLeft));
    els.badge.style.top = `${badgeTop}px`;
    els.badge.style.left = `${badgeLeft}px`;
  }

  function findElementAtPoint(x, y) {
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if (el === host || host.contains(el)) continue;
      if (el === document.documentElement && stack.length > 1) continue;
      return el;
    }
    return null;
  }

  function stepToParent() {
    const current = state.locked ? state.lockedEl : state.hoveredEl;
    if (!current || !current.parentElement || current.parentElement === document.documentElement.parentNode) return;
    state.childStack.push(current);
    if (state.locked) {
      state.lockedEl = current.parentElement;
    } else {
      state.hoveredEl = current.parentElement;
    }
    updateHighlight();
    syncHudControls();
  }

  function stepToChild() {
    const current = state.locked ? state.lockedEl : state.hoveredEl;
    if (!current) return;
    let next = null;
    if (state.childStack.length > 0) {
      const prev = state.childStack.pop();
      if (prev && current.contains(prev)) next = prev;
    }
    if (!next && current.firstElementChild) {
      next = current.firstElementChild;
    }
    if (!next) return;
    if (state.locked) {
      state.lockedEl = next;
    } else {
      state.hoveredEl = next;
    }
    updateHighlight();
    syncHudControls();
  }

  function hideCurrentElement() {
    const target = state.locked ? state.lockedEl : state.hoveredEl;
    if (!target || target === document.documentElement || target === document.body) return;

    state.hiddenElements.push({
      el: target,
      prevValue: target.style.getPropertyValue('display'),
      prevPriority: target.style.getPropertyPriority('display')
    });
    target.style.setProperty('display', 'none', 'important');

    state.locked = false;
    state.lockedEl = null;
    state.hoveredEl = null;
    state.childStack = [];
    updateHighlight();
    syncHudControls();
  }

  function restoreHiddenElements() {
    while (state.hiddenElements.length > 0) {
      const { el, prevValue, prevPriority } = state.hiddenElements.pop();
      if (prevValue) {
        el.style.setProperty('display', prevValue, prevPriority);
      } else {
        el.style.removeProperty('display');
      }
    }
    syncHudControls();
  }

  function showPageToast(message, variant = 'success') {
    if (!els.toastWrap) return;
    const toast = document.createElement('div');
    toast.className = `alert alert-${variant} py-2 px-3 shadow-lg mb-0 small fw-semibold`;
    toast.textContent = message;
    els.toastWrap.innerHTML = '';
    els.toastWrap.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 2200);
  }

  async function executeCapture(action = 'preview') {
    const rect = getTargetRect();
    if (!rect) return;

    const viewport = getViewportMetrics();
    const needsBeyondViewport =
      rect.viewportLeft < 0 ||
      rect.viewportTop < 0 ||
      rect.viewportLeft + rect.width > viewport.width ||
      rect.viewportTop + rect.height > viewport.height;

    const targetEl = state.locked ? state.lockedEl : state.hoveredEl;
    lastTargetEl = targetEl || null;
    captureScrollTarget = findScrollableContainer(targetEl);
    const selector = state.mode === 'area' ? 'Custom Area' : buildCssSelector(targetEl);

    // Hide overlay cleanly before screenshot
    host.style.display = 'none';
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'CRISP_CAPTURE_REQUEST',
        payload: {
          rect,
          viewport,
          nativeDpr: window.devicePixelRatio || 1,
          dpiScale: state.settings.dpiScale,
          engine: state.settings.engine,
          format: action === 'copy' ? 'png' : state.settings.format,
          quality: state.settings.quality,
          needsBeyondViewport,
          selector,
          action
        }
      });

      if (!response?.ok) {
        throw new Error(response?.error || 'Capture failed');
      }

      if (action === 'copy' && response.capture?.dataUrl) {
        const res = await fetch(response.capture.dataUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        host.style.display = 'block';
        showPageToast(`Copied ${response.capture.pixelWidth}×${response.capture.pixelHeight}px PNG to clipboard!`);
        setTimeout(stopPicker, 1300);
        return;
      }

      stopPicker();
    } catch (err) {
      host.style.display = 'block';
      showPageToast(err?.message || 'Capture failed', 'danger');
    }
  }

  function onMouseMove(e) {
    if (!state.active) return;

    if (state.isDraggingHud) {
      const x = Math.max(8, Math.min(window.innerWidth - els.hud.offsetWidth - 8, e.clientX - state.hudOffset.x));
      const y = Math.max(8, Math.min(window.innerHeight - els.hud.offsetHeight - 8, e.clientY - state.hudOffset.y));
      els.hud.style.left = `${x}px`;
      els.hud.style.top = `${y}px`;
      els.hud.style.right = 'auto';
      els.hud.style.bottom = 'auto';
      return;
    }

    if (state.mode === 'area') {
      if (!state.isDraggingArea || !state.dragStart) return;
      const left = Math.min(state.dragStart.x, e.clientX);
      const top = Math.min(state.dragStart.y, e.clientY);
      const width = Math.abs(e.clientX - state.dragStart.x);
      const height = Math.abs(e.clientY - state.dragStart.y);
      state.areaRect = { left, top, width, height };
      updateHighlight();
      return;
    }

    if (state.locked) return;
    const el = findElementAtPoint(e.clientX, e.clientY);
    if (el && el !== state.hoveredEl) {
      state.hoveredEl = el;
      state.childStack = [];
      updateHighlight();
      syncHudControls();
    }
  }

  function isEventInsideHud(e) {
    if (!host) return false;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    return path.includes(els.hud) || (e.target && host.contains(e.target) && e.target !== els.captureLayer);
  }

  function onMouseDown(e) {
    if (!state.active || e.button !== 0 || isEventInsideHud(e)) return;

    if (state.mode === 'element') {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (state.mode === 'area') {
      e.preventDefault();
      state.locked = false;
      state.isDraggingArea = true;
      state.dragStart = { x: e.clientX, y: e.clientY };
      state.areaRect = { left: e.clientX, top: e.clientY, width: 1, height: 1 };
      updateHighlight();
      syncHudControls();
    }
  }

  function onClickSuppress(e) {
    if (!state.active || isEventInsideHud(e)) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function onMouseUp(e) {
    if (!state.active) return;

    if (state.isDraggingHud) {
      state.isDraggingHud = false;
      return;
    }

    if (isEventInsideHud(e)) return;

    if (state.mode === 'area' && state.isDraggingArea) {
      e.preventDefault();
      e.stopPropagation();
      state.isDraggingArea = false;
      if (state.areaRect && state.areaRect.width >= 4 && state.areaRect.height >= 4) {
        state.locked = true;
        updateHighlight();
        syncHudControls();
        if (state.settings.instantCapture) {
          executeCapture('preview');
        }
      } else {
        state.areaRect = null;
        updateHighlight();
        syncHudControls();
      }
      return;
    }

    if (state.mode === 'element' && e.button === 0) {
      e.preventDefault();
      e.stopPropagation();
      const el = findElementAtPoint(e.clientX, e.clientY);
      if (!el) return;
      state.lockedEl = el;
      state.locked = true;
      updateHighlight();
      syncHudControls();
      if (state.settings.instantCapture) {
        executeCapture('preview');
      }
    }
  }

  function onWheel(e) {
    if (!state.active || state.mode !== 'element' || !e.altKey) return;
    e.preventDefault();
    if (e.deltaY < 0) stepToParent();
    else stepToChild();
  }

  function onKeyDown(e) {
    if (!state.active) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      stopPicker();
    } else if (e.key === 'ArrowUp' && state.mode === 'element') {
      e.preventDefault();
      stepToParent();
    } else if (e.key === 'ArrowDown' && state.mode === 'element') {
      e.preventDefault();
      stepToChild();
    } else if ((e.key === 'h' || e.key === 'H') && state.mode === 'element') {
      e.preventDefault();
      hideCurrentElement();
    } else if (e.key === 'Enter' && (state.locked || (state.mode === 'area' && state.areaRect))) {
      e.preventDefault();
      executeCapture('preview');
    }
  }

  function onScrollOrResize() {
    if (!state.active) return;
    updateHighlight();
  }

  function wireEvents() {
    window.addEventListener('mousemove', onMouseMove, true);
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('click', onClickSuppress, true);
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize, true);

    els.hudDrag.addEventListener('mousedown', (e) => {
      if (e.target === els.closeBtn) return;
      const rect = els.hud.getBoundingClientRect();
      state.isDraggingHud = true;
      state.hudOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    });

    els.closeBtn.addEventListener('click', stopPicker);

    els.modeElement.addEventListener('click', () => {
      state.mode = 'element';
      state.locked = false;
      state.areaRect = null;
      updateHighlight();
      syncHudControls();
    });

    els.modeArea.addEventListener('click', () => {
      state.mode = 'area';
      state.locked = false;
      state.lockedEl = null;
      state.hoveredEl = null;
      updateHighlight();
      syncHudControls();
    });

    els.parentBtn.addEventListener('click', stepToParent);
    els.childBtn.addEventListener('click', stepToChild);
    els.hideBtn.addEventListener('click', hideCurrentElement);
    els.restoreBtn.addEventListener('click', restoreHiddenElements);

    els.unlockBtn.addEventListener('click', () => {
      state.locked = false;
      state.lockedEl = null;
      state.areaRect = null;
      updateHighlight();
      syncHudControls();
    });

    els.dpiGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-dpi]');
      if (!btn) return;
      state.settings.dpiScale = Number(btn.dataset.dpi);
      chrome.runtime.sendMessage({
        type: 'CRISP_SAVE_SETTINGS',
        settings: { dpiScale: state.settings.dpiScale }
      });
      updateHighlight();
      syncHudControls();
    });

    els.paddingRange.addEventListener('input', () => {
      state.settings.padding = Number(els.paddingRange.value);
      updateHighlight();
      syncHudControls();
    });

    els.paddingRange.addEventListener('change', () => {
      chrome.runtime.sendMessage({
        type: 'CRISP_SAVE_SETTINGS',
        settings: { padding: state.settings.padding }
      });
    });

    els.capturePreviewBtn.addEventListener('click', () => executeCapture('preview'));
    els.copyBtn.addEventListener('click', () => executeCapture('copy'));
    els.downloadBtn.addEventListener('click', () => executeCapture('download'));
  }

  async function startPicker(mode = 'element', settings = {}) {
    state.active = true;
    state.mode = mode;
    state.locked = false;
    state.hoveredEl = null;
    state.lockedEl = null;
    state.childStack = [];
    state.hiddenElements = [];
    state.areaRect = null;
    state.settings = { ...state.settings, ...settings };
    await createUI();
  }

  function stopPicker() {
    restoreHiddenElements();
    state.active = false;
    window.removeEventListener('mousemove', onMouseMove, true);
    window.removeEventListener('mousedown', onMouseDown, true);
    window.removeEventListener('mouseup', onMouseUp, true);
    window.removeEventListener('click', onClickSuppress, true);
    window.removeEventListener('wheel', onWheel, true);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('scroll', onScrollOrResize, true);
    window.removeEventListener('resize', onScrollOrResize, true);
    if (host) {
      host.remove();
      host = null;
      shadow = null;
    }
  }

  window.__crispSnapCleanup = () => {
    stopPicker();
    chrome.runtime.onMessage.removeListener(onRuntimeMessage);
  };

  function onRuntimeMessage(message, _sender, sendResponse) {
    if (message.type === 'CRISP_START_PICKER') {
      (async () => {
        try {
          await startPicker(message.mode || 'element', message.settings || {});
          sendResponse({ ok: true });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    if (message.type === 'CRISP_GET_SCROLL') {
      const elRect = lastTargetEl ? lastTargetEl.getBoundingClientRect() : null;
      sendResponse({
        scrollX: window.scrollX,
        scrollY: window.scrollY,
        innerScrollLeft: captureScrollTarget ? captureScrollTarget.scrollLeft : 0,
        innerScrollTop: captureScrollTarget ? captureScrollTarget.scrollTop : 0,
        elTop: elRect ? elRect.top : null,
        elLeft: elRect ? elRect.left : null
      });
      return false;
    }

    if (message.type === 'CRISP_SCROLL_TO') {
      const prevElRect = lastTargetEl ? lastTargetEl.getBoundingClientRect() : null;
      const prevWinX = window.scrollX;
      const prevWinY = window.scrollY;

      if (captureScrollTarget && message.useInner) {
        captureScrollTarget.scrollTo({ left: message.x, top: message.y, behavior: 'instant' });
      } else {
        window.scrollTo({ left: message.x, top: message.y, behavior: 'instant' });
      }

      const nextElRect = lastTargetEl ? lastTargetEl.getBoundingClientRect() : null;
      const elMoved = prevElRect && nextElRect
        ? (Math.abs(nextElRect.top - prevElRect.top) > 1 || Math.abs(nextElRect.left - prevElRect.left) > 1)
        : (Math.abs(window.scrollX - prevWinX) > 1 || Math.abs(window.scrollY - prevWinY) > 1);

      sendResponse({
        scrollX: window.scrollX,
        scrollY: window.scrollY,
        elMoved,
        elTop: nextElRect ? nextElRect.top : null,
        elLeft: nextElRect ? nextElRect.left : null
      });
      return false;
    }
  }

  chrome.runtime.onMessage.addListener(onRuntimeMessage);
})();
