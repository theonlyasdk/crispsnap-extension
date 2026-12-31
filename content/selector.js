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
      instantCapture: false,
      lerpHighlight: true
    }
  };

  let host = null;
  let shadow = null;
  let els = {};
  let cachedTokensCss = null;
  let captureScrollTarget = null;
  let lastTargetEl = null;
  let lerpCurrent = null; // { left, top, width, height }
  let lerpTarget = null;
  let lerpRafId = null;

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

  async function getShadowTokensCss(providedCss = '') {
    if (providedCss) {
      cachedTokensCss = providedCss;
      return cachedTokensCss;
    }
    if (cachedTokensCss) return cachedTokensCss;
    try {
      const url = chrome.runtime.getURL('shared/design-tokens.css');
      const res = await fetch(url);
      const css = await res.text();
      const fontBase = chrome.runtime.getURL('assets/fonts/');
      cachedTokensCss = css.replace(/\.\.\/assets\/fonts\//g, fontBase);
      return cachedTokensCss;
    } catch {
      return '';
    }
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

  function ensureFontsInDocument() {
    const STYLE_ID = 'crisp-snap-font-faces';
    if (document.getElementById(STYLE_ID)) return;
    try {
      const dmLatin = chrome.runtime.getURL('assets/fonts/dm-sans-latin.woff2');
      const dmExt = chrome.runtime.getURL('assets/fonts/dm-sans-latin-ext.woff2');
      const vmLatin = chrome.runtime.getURL('assets/fonts/victor-mono-latin.woff2');
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `
        @font-face {
          font-family: 'CrispDMSans';
          font-style: normal;
          font-weight: 400 700;
          font-display: swap;
          src: url('${dmExt}') format('woff2');
          unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
        }
        @font-face {
          font-family: 'CrispDMSans';
          font-style: normal;
          font-weight: 400 700;
          font-display: swap;
          src: url('${dmLatin}') format('woff2');
          unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
        }
        @font-face {
          font-family: 'CrispVictorMono';
          font-style: normal;
          font-weight: 400 500;
          font-display: swap;
          src: url('${vmLatin}') format('woff2');
          unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {
      // ignore on restricted docs
    }
  }

  async function createUI(providedTokensCss = '') {
    if (host) host.remove();
    ensureFontsInDocument();

    const tokensCss = await getShadowTokensCss(providedTokensCss);

    host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('data-bs-theme', 'dark');
    host.style.cssText = 'position: fixed; inset: 0; z-index: 2147483647; pointer-events: none;';
    shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>${tokensCss}</style>
      <style>
        /* Self-contained guaranteed base tokens & component styles inside Shadow DOM */
        :host {
          --font-sans: 'CrispDMSans', 'DM Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
          --font-mono: 'CrispVictorMono', 'Victor Mono', ui-monospace, Consolas, monospace;
          --fs-sm: 12px;
          --fs-base: 14px;
          --sp-1: 4px;
          --sp-2: 8px;
          --sp-3: 12px;
          --sp-4: 16px;
          --r-inner: 6px;
          --r-outer-md: 14px;
          --bg-surface: #151b1f;
          --bg-elevated: #1c2429;
          --border-line: #2d3942;
          --text-primary: #e9eff3;
          --text-secondary: #9eb0bc;
          --fill-neutral: #374650;
          --text-on-neutral: #eef3f6;
          --fill-accent: #5cbbe8;
          --text-on-accent: #072230;
          --fill-danger: #e46961;
          --text-on-danger: #240806;
          --fill-warning: #e0a53f;
          --text-on-warning: #261904;
          --fill-success: #4dbb7e;
          --text-on-success: #062113;
          --focus-ring: #7fd0f5;
          --hover-filter: brightness(115%);

          font-family: var(--font-sans);
          font-size: var(--fs-base);
          line-height: 1.5;
          color: var(--text-primary);
          box-sizing: border-box;
        }
        :host([data-theme="light"]) {
          --bg-surface: #ffffff;
          --bg-elevated: #e8eff3;
          --border-line: #bdccd6;
          --text-primary: #111c22;
          --text-secondary: #435763;
          --fill-neutral: #c0ced8;
          --text-on-neutral: #0f1f29;
          --fill-accent: #6ec4ed;
          --text-on-accent: #062433;
          --fill-danger: #f09a94;
          --text-on-danger: #360b08;
          --fill-warning: #f0c978;
          --text-on-warning: #2e1e03;
          --fill-success: #86d6a9;
          --text-on-success: #092b18;
          --focus-ring: #0e5f87;
          --hover-filter: brightness(90%);
        }
        *, *::before, *::after {
          box-sizing: border-box;
        }
        .d-none {
          display: none !important;
        }
        .cs-icon {
          display: inline-block;
          flex-shrink: 0;
          width: 14px;
          height: 14px;
        }
        .cs-btn {
          appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 30px;
          padding: 0 10px;
          border: 0;
          border-radius: var(--r-inner);
          background-color: var(--fill-neutral);
          color: var(--text-on-neutral);
          font-family: var(--font-sans);
          font-size: var(--fs-sm);
          font-weight: 400;
          line-height: 1;
          white-space: nowrap;
          cursor: pointer;
          user-select: none;
        }
        .cs-btn-sm {
          min-height: 28px;
          padding: 0 8px;
          gap: 4px;
          font-size: var(--fs-sm);
        }
        .cs-btn-lg {
          min-height: 34px;
          padding: 0 14px;
          font-size: var(--fs-base);
          font-weight: 500;
        }
        .cs-btn-icon {
          width: 26px;
          min-width: 26px;
          min-height: 26px;
          padding: 0;
        }
        .cs-btn-accent {
          background-color: var(--fill-accent);
          color: var(--text-on-accent);
        }
        .cs-btn-danger {
          background-color: var(--fill-danger);
          color: var(--text-on-danger);
        }
        .cs-btn-warning {
          background-color: var(--fill-warning);
          color: var(--text-on-warning);
        }
        .cs-btn:hover:not(:disabled) {
          filter: var(--hover-filter);
        }
        .cs-btn:active:not(:disabled) {
          filter: brightness(70%);
        }
        .cs-btn:focus-visible {
          outline: 2px solid var(--focus-ring);
          outline-offset: 2px;
        }
        .cs-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .cs-seg {
          display: inline-flex;
          gap: 1px;
        }
        .cs-seg > .cs-btn {
          flex: 1 1 0;
          border-radius: 0;
        }
        .cs-seg > .cs-btn:first-child {
          border-top-left-radius: var(--r-inner);
          border-bottom-left-radius: var(--r-inner);
        }
        .cs-seg > .cs-btn:last-child,
        .cs-seg > .cs-btn.is-last-visible {
          border-top-right-radius: var(--r-inner);
          border-bottom-right-radius: var(--r-inner);
        }
        .cs-seg-full {
          display: flex;
          width: 100%;
        }
        .cs-link-btn {
          appearance: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 4px;
          border: 0;
          border-radius: 4px;
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-sans);
          font-size: var(--fs-sm);
          cursor: pointer;
        }
        .cs-link-btn:hover {
          filter: var(--hover-filter);
        }
        .cs-link-btn:active {
          filter: brightness(70%);
        }
        .cs-range {
          appearance: none;
          display: block;
          width: 100%;
          height: 20px;
          margin: 0;
          background: transparent;
          cursor: pointer;
        }
        .cs-range::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 2px;
          background: var(--fill-neutral);
        }
        .cs-range::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          margin-top: -5px;
          border: 0;
          border-radius: 50%;
          background: var(--fill-accent);
        }
        .cs-num {
          font-family: var(--font-sans);
          font-variant-numeric: tabular-nums;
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
          border: 2px solid var(--fill-accent);
          background: rgba(92, 187, 232, 0.14);
          box-shadow: 0 0 0 9999px rgba(14, 19, 22, 0.36);
          border-radius: 2px;
          display: none;
        }
        .cs-highlight.is-locked {
          border-color: var(--fill-success);
          background: rgba(77, 187, 126, 0.12);
          box-shadow: 0 0 0 9999px rgba(14, 19, 22, 0.46);
        }
        .cs-highlight.is-area {
          border-style: dashed;
          border-color: var(--fill-accent);
          background: rgba(92, 187, 232, 0.14);
        }
        .cs-badge {
          position: fixed;
          pointer-events: none;
          z-index: 2;
          display: none;
          font-family: var(--font-sans);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-sm);
          line-height: 1.3;
          padding: 4px 8px;
          border-radius: var(--r-inner);
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-line);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
          white-space: nowrap;
        }
        .cs-hud {
          position: fixed;
          right: 16px;
          bottom: 16px;
          width: 300px;
          pointer-events: auto;
          z-index: 10;
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-line);
          border-radius: var(--r-outer-md);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.48);
          overflow: hidden;
        }
        .cs-hud-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--sp-2) var(--sp-3);
          background: var(--bg-elevated);
          border-bottom: 1px solid var(--border-line);
          cursor: grab;
          user-select: none;
        }
        .cs-hud-header:active {
          cursor: grabbing;
        }
        .cs-hud-title {
          font-size: var(--fs-base);
          font-weight: 700;
          line-height: 1;
          color: var(--text-primary);
          display: inline-flex;
          align-items: center;
        }
        .cs-hud-body {
          display: flex;
          flex-direction: column;
          gap: var(--sp-2);
          padding: var(--sp-3);
        }
        .cs-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--sp-2);
        }
        .cs-selector-code {
          font-family: var(--font-mono);
          font-style: normal;
          font-size: var(--fs-sm);
          color: var(--fill-accent);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }
        .cs-size-meta {
          font-family: var(--font-sans);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-sm);
          color: var(--text-secondary);
          flex-shrink: 0;
        }
        :host([data-theme="light"]) .cs-selector-code {
          color: #0e5f87;
        }
        .cs-control-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--sp-2);
        }
        .cs-label {
          font-size: var(--fs-sm);
          color: var(--text-secondary);
          flex-shrink: 0;
        }
        .cs-toast-wrap {
          position: fixed;
          top: 20px;
          left: 0;
          right: 0;
          display: flex;
          justify-content: center;
          z-index: 20;
          pointer-events: none;
        }
        .cs-page-toast {
          padding: var(--sp-2) var(--sp-3);
          border-radius: var(--r-inner);
          background: var(--fill-success);
          color: var(--text-on-success);
          font-size: var(--fs-sm);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        }
        .cs-page-toast.is-danger {
          background: var(--fill-danger);
          color: var(--text-on-danger);
        }
        .w-full {
          width: 100%;
        }
      </style>

      <div class="cs-backdrop-capture" id="cs-capture-layer"></div>
      <div class="cs-highlight" id="cs-highlight"></div>
      <div class="cs-badge" id="cs-badge"></div>

      <div class="cs-toast-wrap" id="cs-toast-wrap"></div>

      <div class="cs-hud" id="cs-hud">
        <div class="cs-hud-header" id="cs-hud-drag">
          <span class="cs-hud-title" id="cs-status-text">Pick element</span>
          <button type="button" class="cs-btn cs-btn-sm cs-btn-icon" aria-label="Close picker" id="cs-close-btn" title="Cancel (Esc)">
            <svg class="cs-icon cs-icon-sm" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" aria-hidden="true">
              <line x1="64" y1="64" x2="192" y2="192"/>
              <line x1="192" y1="64" x2="64" y2="192"/>
            </svg>
          </button>
        </div>

        <div class="cs-hud-body">
          <div class="cs-seg cs-seg-full" role="group" aria-label="Selection mode">
            <button type="button" class="cs-btn cs-btn-sm cs-btn-accent" id="cs-mode-element">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16ZM128,160a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/>
              </svg>
              Element
            </button>
            <button type="button" class="cs-btn cs-btn-sm" id="cs-mode-area">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM184,184H72V72H184Z"/>
              </svg>
              Area
            </button>
          </div>

          <div class="cs-meta-row">
            <span class="cs-selector-code" id="cs-selector-label">Hover page</span>
            <span class="cs-size-meta" id="cs-size-label">—</span>
          </div>

          <div class="cs-seg cs-seg-full" id="cs-element-box">
            <button type="button" class="cs-btn cs-btn-sm" id="cs-parent-btn" title="Select parent (Up arrow)">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="128" y1="208" x2="128" y2="48"/>
                <polyline points="64 112 128 48 192 112"/>
              </svg>
              Parent
            </button>
            <button type="button" class="cs-btn cs-btn-sm" id="cs-child-btn" title="Select child (Down arrow)">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="128" y1="48" x2="128" y2="208"/>
                <polyline points="64 144 128 208 192 144"/>
              </svg>
              Child
            </button>
            <button type="button" class="cs-btn cs-btn-sm cs-btn-danger is-last-visible" id="cs-hide-btn" title="Hide element (H)">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76ZM128,168a40,40,0,0,1-39.41-46.72l52.13,57.34A39.78,39.78,0,0,1,128,168Z"/>
              </svg>
              Hide
            </button>
            <button type="button" class="cs-btn cs-btn-sm cs-btn-warning" id="cs-unlock-btn" style="display:none;" title="Pick another element">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="80 104 32 104 32 56"/>
                <path d="M64,192a88,88,0,1,0-24-88l-8,0"/>
              </svg>
              Re-pick
            </button>
          </div>

          <button type="button" class="cs-link-btn cs-link-btn-muted d-none" id="cs-restore-btn" style="align-self: flex-start;">
            Restore hidden (0)
          </button>

          <div class="cs-control-row">
            <span class="cs-label">Scale</span>
            <div class="cs-seg" role="group" id="cs-dpi-group">
              <button type="button" class="cs-btn cs-btn-sm cs-num" data-dpi="0">1x</button>
              <button type="button" class="cs-btn cs-btn-sm cs-num" data-dpi="2">2x</button>
              <button type="button" class="cs-btn cs-btn-sm cs-num" data-dpi="3">3x</button>
              <button type="button" class="cs-btn cs-btn-sm cs-num" data-dpi="4">4x</button>
            </div>
          </div>

          <div class="cs-control-row">
            <span class="cs-label">Engine</span>
            <div class="cs-seg" role="group" aria-label="Capture engine" id="cs-engine-group">
              <button type="button" class="cs-btn cs-btn-sm" data-engine="auto" title="Auto: HiDPI when above native DPR">Auto</button>
              <button type="button" class="cs-btn cs-btn-sm" data-engine="hidpi" title="Force HiDPI debugger capture">HiDPI</button>
              <button type="button" class="cs-btn cs-btn-sm" data-engine="standard" title="Standard capture (no browser infobar)">Standard</button>
            </div>
          </div>

          <div class="cs-control-row">
            <span class="cs-label">Pad</span>
            <input type="range" class="cs-range" min="0" max="48" step="4" id="cs-padding-range">
            <span class="cs-size-meta" style="width: 34px; text-align: right;" id="cs-padding-val">0px</span>
          </div>

          <button type="button" class="cs-btn cs-btn-accent cs-btn-lg w-full" id="cs-capture-preview-btn" disabled title="Capture and open in Studio (Enter)">
            <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
              <path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm-80,120a40,40,0,1,1,40-40A40,40,0,0,1,128,176Z"/>
            </svg>
            Capture
          </button>
          <div class="cs-seg cs-seg-full">
            <button type="button" class="cs-btn cs-btn-sm" id="cs-copy-btn" disabled title="Copy PNG to clipboard">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Z"/>
              </svg>
              Copy PNG
            </button>
            <button type="button" class="cs-btn cs-btn-sm" id="cs-download-btn" disabled title="Download image file">
              <svg class="cs-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M224,144v64a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V144a8,8,0,0,1,16,0v64H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/>
              </svg>
              Save
            </button>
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
      engineGroup: shadow.getElementById('cs-engine-group'),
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
    if (host) {
      const theme = state.settings.theme === 'light' ? 'light' : 'dark';
      host.setAttribute('data-theme', theme);
      host.setAttribute('data-bs-theme', theme);
    }
    const isArea = state.mode === 'area';
    els.captureLayer.classList.toggle('is-area-mode', isArea);
    els.modeElement.className = `cs-btn cs-btn-sm${!isArea ? ' cs-btn-accent' : ''}`;
    els.modeArea.className = `cs-btn cs-btn-sm${isArea ? ' cs-btn-accent' : ''}`;

    els.parentBtn.disabled = isArea || !(state.lockedEl || state.hoveredEl)?.parentElement;
    els.childBtn.disabled = isArea || !((state.lockedEl || state.hoveredEl)?.firstElementChild || state.childStack.length > 0);
    els.hideBtn.disabled = isArea || !(state.lockedEl || state.hoveredEl);
    els.unlockBtn.style.display = state.locked ? 'inline-flex' : 'none';
    els.hideBtn.classList.toggle('is-last-visible', !state.locked);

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
      btn.className = `cs-btn cs-btn-sm cs-num${val === Number(state.settings.dpiScale) ? ' cs-btn-accent' : ''}`;
    });

    const curEngine = state.settings.engine || 'auto';
    els.engineGroup.querySelectorAll('button').forEach((btn) => {
      btn.className = `cs-btn cs-btn-sm${btn.dataset.engine === curEngine ? ' cs-btn-accent' : ''}`;
    });

    const hasSelection = Boolean(getTargetRect()) && (state.locked || isArea && state.areaRect);
    els.capturePreviewBtn.disabled = !hasSelection;
    els.copyBtn.disabled = !hasSelection;
    els.downloadBtn.disabled = !hasSelection;

    if (state.locked) {
      els.statusText.textContent = isArea ? 'Area locked' : 'Element locked';
    } else {
      els.statusText.textContent = isArea ? 'Drag to select area' : 'Pick element';
    }
  }

  function applyHighlightBox(left, top, width, height) {
    els.highlight.style.left = `${left}px`;
    els.highlight.style.top = `${top}px`;
    els.highlight.style.width = `${width}px`;
    els.highlight.style.height = `${height}px`;
  }

  function stopLerpLoop() {
    if (lerpRafId !== null) {
      cancelAnimationFrame(lerpRafId);
      lerpRafId = null;
    }
  }

  function stepLerpLoop() {
    lerpRafId = null;
    if (!state.active || !lerpCurrent || !lerpTarget || !els.highlight) return;

    const ease = 0.25;
    lerpCurrent.left += (lerpTarget.left - lerpCurrent.left) * ease;
    lerpCurrent.top += (lerpTarget.top - lerpCurrent.top) * ease;
    lerpCurrent.width += (lerpTarget.width - lerpCurrent.width) * ease;
    lerpCurrent.height += (lerpTarget.height - lerpCurrent.height) * ease;

    const settled =
      Math.abs(lerpTarget.left - lerpCurrent.left) < 0.25 &&
      Math.abs(lerpTarget.top - lerpCurrent.top) < 0.25 &&
      Math.abs(lerpTarget.width - lerpCurrent.width) < 0.25 &&
      Math.abs(lerpTarget.height - lerpCurrent.height) < 0.25;

    if (settled) {
      lerpCurrent = { ...lerpTarget };
      applyHighlightBox(lerpCurrent.left, lerpCurrent.top, lerpCurrent.width, lerpCurrent.height);
      return;
    }

    applyHighlightBox(lerpCurrent.left, lerpCurrent.top, lerpCurrent.width, lerpCurrent.height);
    lerpRafId = requestAnimationFrame(stepLerpLoop);
  }

  function updateHighlight() {
    const rect = getTargetRect();
    if (!rect) {
      stopLerpLoop();
      lerpCurrent = null;
      lerpTarget = null;
      els.highlight.style.display = 'none';
      els.badge.style.display = 'none';
      return;
    }

    els.highlight.style.display = 'block';
    const nextBox = {
      left: rect.viewportLeft,
      top: rect.viewportTop,
      width: rect.width,
      height: rect.height
    };

    const useLerp = Boolean(state.settings.lerpHighlight) && state.mode === 'element';
    if (!useLerp || !lerpCurrent) {
      stopLerpLoop();
      lerpCurrent = { ...nextBox };
      lerpTarget = { ...nextBox };
      applyHighlightBox(nextBox.left, nextBox.top, nextBox.width, nextBox.height);
    } else {
      lerpTarget = nextBox;
      if (lerpRafId === null) {
        lerpRafId = requestAnimationFrame(stepLerpLoop);
      }
    }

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
    toast.className = `cs-page-toast${variant === 'danger' ? ' is-danger' : ''}`;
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
    document.querySelectorAll('[data-crisp-snap-target]').forEach((n) => n.removeAttribute('data-crisp-snap-target'));
    if (targetEl && state.mode === 'element') {
      targetEl.setAttribute('data-crisp-snap-target', '1');
    }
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
          padding: Number(state.settings.padding) || 0,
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
        showPageToast(`Copied ${response.capture.pixelWidth}×${response.capture.pixelHeight}px PNG`);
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
      if (e.target.closest('#cs-close-btn')) return;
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

    els.engineGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-engine]');
      if (!btn) return;
      state.settings.engine = btn.dataset.engine;
      chrome.runtime.sendMessage({
        type: 'CRISP_SAVE_SETTINGS',
        settings: { engine: state.settings.engine }
      });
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

  async function startPicker(mode = 'element', settings = {}, tokensCss = '') {
    state.active = true;
    state.mode = mode;
    state.locked = false;
    state.hoveredEl = null;
    state.lockedEl = null;
    state.childStack = [];
    state.hiddenElements = [];
    state.areaRect = null;
    state.settings = { ...state.settings, ...settings };
    await createUI(tokensCss);
  }

  function stopPicker() {
    stopLerpLoop();
    lerpCurrent = null;
    lerpTarget = null;
    document.querySelectorAll('[data-crisp-snap-target]').forEach((n) => n.removeAttribute('data-crisp-snap-target'));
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

  function onStorageChanged(changes, areaName) {
    if (areaName !== 'local' || !changes.settings?.newValue) return;
    state.settings = { ...state.settings, ...changes.settings.newValue };
    if (state.active) {
      updateHighlight();
      syncHudControls();
    }
  }

  window.__crispSnapCleanup = () => {
    stopPicker();
    chrome.runtime.onMessage.removeListener(onRuntimeMessage);
    chrome.storage.onChanged.removeListener(onStorageChanged);
  };

  function onRuntimeMessage(message, _sender, sendResponse) {
    if (message.type === 'CRISP_START_PICKER') {
      (async () => {
        try {
          await startPicker(message.mode || 'element', message.settings || {}, message.tokensCss || '');
          sendResponse({ ok: true });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    if (message.type === 'CRISP_GET_LIVE_RECT') {
      const targetRect = getTargetRect();
      sendResponse({ rect: targetRect });
      return false;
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
  chrome.storage.onChanged.addListener(onStorageChanged);
})();
