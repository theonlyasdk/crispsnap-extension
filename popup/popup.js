const dpiGroup = document.getElementById('dpi-btn-group');
const engineSelect = document.getElementById('engine-select');
const formatSelect = document.getElementById('format-select');
const paddingRange = document.getElementById('padding-range');
const paddingLabel = document.getElementById('padding-label');
const instantSwitch = document.getElementById('instant-switch');
const errorAlert = document.getElementById('error-alert');
const themeToggle = document.getElementById('theme-toggle');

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
    btn.className = `btn ${val === Number(settings.dpiScale) ? 'btn-primary' : 'btn-outline-secondary'}`;
  });

  engineSelect.value = settings.engine || 'auto';
  formatSelect.value = settings.format || 'png';
  paddingRange.value = String(settings.padding || 0);
  paddingLabel.textContent = `${settings.padding || 0}px`;
  instantSwitch.checked = Boolean(settings.instantCapture);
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
    showError(res?.error || 'Could not start picker on this page.');
    return;
  }
  window.close();
}

async function captureViewportOrFull(fullPage) {
  errorAlert.classList.add('d-none');
  const btn = fullPage ? btnCaptureFull : btnCaptureVisible;
  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '…';

  try {
    const res = await chrome.runtime.sendMessage({
      type: 'CRISP_CAPTURE_VIEWPORT_OR_FULL',
      fullPage
    });
    if (!res?.ok) {
      showError(res?.error || 'Capture failed.');
      btn.disabled = false;
      btn.textContent = origText;
      return;
    }
    window.close();
  } catch (err) {
    showError(err?.message || 'Capture failed.');
    btn.disabled = false;
    btn.textContent = origText;
  }
}

async function init() {
  const res = await chrome.runtime.sendMessage({ type: 'CRISP_GET_SETTINGS' });
  if (res?.ok) {
    renderSettings(res.settings);
  }

  const { lastCaptureMeta, lastCapture } = await chrome.storage.local.get(['lastCaptureMeta', 'lastCapture']);
  if (lastCaptureMeta || lastCapture) {
    btnOpenStudio.classList.remove('d-none');
  }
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
