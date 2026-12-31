import { initTooltips } from '../shared/tooltips.js';
import { initCustomSelects, syncAllCustomSelects } from '../shared/custom-select.js';

const dpiGroup = document.getElementById('dpi-btn-group');
const engineSelect = document.getElementById('engine-select');
const formatSelect = document.getElementById('format-select');
const paddingRange = document.getElementById('padding-range');
const paddingLabel = document.getElementById('padding-label');
const instantSwitch = document.getElementById('instant-switch');
const lerpSwitch = document.getElementById('lerp-switch');
const errorAlert = document.getElementById('error-alert');
const themeToggle = document.getElementById('theme-toggle');
const btnToggleOptions = document.getElementById('btn-toggle-options');
const moreOptions = document.getElementById('more-options');
const optionsChevron = document.getElementById('options-chevron');

const btnPickElement = document.getElementById('btn-pick-element');
const btnPickArea = document.getElementById('btn-pick-area');
const btnCaptureVisible = document.getElementById('btn-capture-visible');
const btnCaptureFull = document.getElementById('btn-capture-full');
const btnOpenStudio = document.getElementById('btn-open-studio');

let currentSettings = {};

function showError(msg) {
  errorAlert.textContent = msg;
  errorAlert.classList.remove('d-none');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-bs-theme', theme === 'light' ? 'light' : 'dark');
}

function renderSettings(settings) {
  currentSettings = settings;
  applyTheme(settings.theme);

  dpiGroup.querySelectorAll('button').forEach((btn) => {
    const val = Number(btn.dataset.dpi);
    const active = val === Number(settings.dpiScale);
    btn.className = `cs-btn cs-btn-sm cs-num${active ? ' cs-btn-accent' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
  });

  engineSelect.value = settings.engine || 'auto';
  formatSelect.value = settings.format || 'png';
  syncAllCustomSelects();
  paddingRange.value = String(settings.padding || 0);
  paddingLabel.textContent = `${settings.padding || 0}px`;
  instantSwitch.checked = Boolean(settings.instantCapture);
  lerpSwitch.checked = Boolean(settings.lerpHighlight);
}

async function saveSetting(patch) {
  const res = await chrome.runtime.sendMessage({
    type: 'CRISP_SAVE_SETTINGS',
    settings: patch
  });
  if (res?.ok) {
    renderSettings(res.settings);
  }
}

async function launchPicker(mode) {
  errorAlert.classList.add('d-none');
  const res = await chrome.runtime.sendMessage({
    type: 'CRISP_LAUNCH_PICKER',
    mode
  });
  if (!res?.ok) {
    showError(res?.error || 'Could not start picker on this page. Reload the tab and try again.');
    return;
  }
  window.close();
}

async function captureViewportOrFull(fullPage) {
  errorAlert.classList.add('d-none');
  const btn = fullPage ? btnCaptureFull : btnCaptureVisible;
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="cs-spinner" aria-hidden="true"></span>';

  try {
    const res = await chrome.runtime.sendMessage({
      type: 'CRISP_CAPTURE_VIEWPORT_OR_FULL',
      fullPage
    });
    if (!res?.ok) {
      showError(res?.error || 'Capture failed. Reload the tab and try again.');
      btn.disabled = false;
      btn.innerHTML = origHtml;
      return;
    }
    window.close();
  } catch (err) {
    showError(err?.message || 'Capture failed. Reload the tab and try again.');
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
}

async function init() {
  initCustomSelects(document);
  initTooltips(document);

  const res = await chrome.runtime.sendMessage({ type: 'CRISP_GET_SETTINGS' });
  if (res?.ok) {
    renderSettings(res.settings);
  }

  const { lastCaptureMeta, lastCapture } = await chrome.storage.local.get(['lastCaptureMeta', 'lastCapture']);
  if (lastCaptureMeta || lastCapture) {
    btnOpenStudio.classList.remove('d-none');
  }
}

// Pop-up / disclosure opens on press-down (pointerdown) per interaction rules
btnToggleOptions.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  toggleOptions();
});

btnToggleOptions.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggleOptions();
  }
});

function toggleOptions() {
  const expanded = !moreOptions.classList.toggle('d-none');
  btnToggleOptions.setAttribute('aria-expanded', String(expanded));
  optionsChevron.innerHTML = expanded
    ? '<polyline points="48 96 128 176 208 96"/>'
    : '<polyline points="96 48 176 128 96 208"/>';
}

dpiGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-dpi]');
  if (!btn) return;
  saveSetting({ dpiScale: Number(btn.dataset.dpi) });
});

engineSelect.addEventListener('change', () => saveSetting({ engine: engineSelect.value }));
formatSelect.addEventListener('change', () => saveSetting({ format: formatSelect.value }));

paddingRange.addEventListener('input', () => {
  paddingLabel.textContent = `${paddingRange.value}px`;
});
paddingRange.addEventListener('change', () => {
  saveSetting({ padding: Number(paddingRange.value) });
});

instantSwitch.addEventListener('change', () => {
  saveSetting({ instantCapture: instantSwitch.checked });
});

lerpSwitch.addEventListener('change', () => {
  saveSetting({ lerpHighlight: lerpSwitch.checked });
});

themeToggle.addEventListener('click', () => {
  const next = currentSettings.theme === 'light' ? 'dark' : 'light';
  saveSetting({ theme: next });
});

btnPickElement.addEventListener('click', () => launchPicker('element'));
btnPickArea.addEventListener('click', () => launchPicker('area'));
btnCaptureVisible.addEventListener('click', () => captureViewportOrFull(false));
btnCaptureFull.addEventListener('click', () => captureViewportOrFull(true));
btnOpenStudio.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('preview/preview.html') });
  window.close();
});

init();
