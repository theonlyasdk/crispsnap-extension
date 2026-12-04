import {
  clearCapturesFromDb,
  deleteCaptureFromDb,
  getAllCapturesFromDb,
  getLatestCaptureFromDb
} from '../shared/capture-db.js';

const displayCanvas = document.getElementById('preview-canvas');
const displayCtx = displayCanvas.getContext('2d');
const exportCanvas = document.createElement('canvas');
const ctx = exportCanvas.getContext('2d');
const canvas = exportCanvas;
const canvasStage = document.getElementById('canvas-stage');
const emptyState = document.getElementById('empty-state');

const tabStudio = document.getElementById('tab-studio');
const tabHistory = document.getElementById('tab-history');
const viewStudio = document.getElementById('view-studio');
const viewHistory = document.getElementById('view-history');
const studioActions = document.getElementById('studio-actions');
const historyActions = document.getElementById('history-actions');

const metaSummary = document.getElementById('meta-summary');
const metaSelector = document.getElementById('meta-selector');
const metaUrl = document.getElementById('meta-url');

const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomFit = document.getElementById('btn-zoom-fit');
const btnZoom100 = document.getElementById('btn-zoom-100');
const btnZoomIn = document.getElementById('btn-zoom-in');
const zoomReadout = document.getElementById('zoom-readout');
const btnCopy = document.getElementById('btn-copy');
const btnDownload = document.getElementById('btn-download');
const btnClearHistory = document.getElementById('btn-clear-history');
const themeToggle = document.getElementById('theme-toggle');

const toolPan = document.getElementById('tool-pan');
const toolGizmo = document.getElementById('tool-gizmo');
const toolEdit = document.getElementById('tool-edit');
const gizmoOverlay = document.getElementById('gizmo-overlay');
const annotateBar = document.getElementById('annotate-bar');
const annotateToolGroup = document.getElementById('annotate-tool-group');
const annotateColor = document.getElementById('annotate-color');
const annotateSize = document.getElementById('annotate-size');
const annotateUndo = document.getElementById('annotate-undo');
const annotateClear = document.getElementById('annotate-clear');

const presetSelect = document.getElementById('preset-select');
const presetPrev = document.getElementById('preset-prev');
const presetNext = document.getElementById('preset-next');
const customPresetsGroup = document.getElementById('custom-presets-group');
const btnSavePreset = document.getElementById('btn-save-preset');
const btnDeletePreset = document.getElementById('btn-delete-preset');
const savePresetRow = document.getElementById('save-preset-row');
const presetNameInput = document.getElementById('preset-name-input');
const btnConfirmSavePreset = document.getElementById('btn-confirm-save-preset');
const btnCancelSavePreset = document.getElementById('btn-cancel-save-preset');
const btnResetStyle = document.getElementById('btn-reset-style');

const bgSwatches = document.getElementById('bg-swatches');
const bgCustomColor = document.getElementById('bg-custom-color');
const blurControls = document.getElementById('blur-controls');
const angleControl = document.getElementById('angle-control');
const bgBlur = document.getElementById('bg-blur');
const bgBlurVal = document.getElementById('bg-blur-val');
const bgImgZoom = document.getElementById('bg-img-zoom');
const bgImgZoomVal = document.getElementById('bg-img-zoom-val');
const bgAngle = document.getElementById('bg-angle');
const bgAngleVal = document.getElementById('bg-angle-val');
const bgNoise = document.getElementById('bg-noise');
const bgNoiseVal = document.getElementById('bg-noise-val');

const chromeSelect = document.getElementById('chrome-select');
const chromePrev = document.getElementById('chrome-prev');
const chromeNext = document.getElementById('chrome-next');
const chromeTitle = document.getElementById('chrome-title');

const aspectSelect = document.getElementById('aspect-select');
const aspectPrev = document.getElementById('aspect-prev');
const aspectNext = document.getElementById('aspect-next');

const shadowSelect = document.getElementById('shadow-select');
const shadowPrev = document.getElementById('shadow-prev');
const shadowNext = document.getElementById('shadow-next');

const framePadding = document.getElementById('frame-padding');
const framePaddingVal = document.getElementById('frame-padding-val');
const frameRadius = document.getElementById('frame-radius');
const frameRadiusVal = document.getElementById('frame-radius-val');
const frameBorder = document.getElementById('frame-border');
const frameBorderVal = document.getElementById('frame-border-val');

const rotXInput = document.getElementById('rot-x');
const rotXVal = document.getElementById('rot-x-val');
const rotYInput = document.getElementById('rot-y');
const rotYVal = document.getElementById('rot-y-val');
const rotZInput = document.getElementById('rot-z');
const rotZVal = document.getElementById('rot-z-val');
const btnResetRot = document.getElementById('btn-reset-rot');

const watermarkText = document.getElementById('watermark-text');

const historyGrid = document.getElementById('history-grid');
const historyEmpty = document.getElementById('history-empty');

const toastEl = document.getElementById('studio-toast');
const toastBody = document.getElementById('studio-toast-body');
const studioToast = new bootstrap.Toast(toastEl, { delay: 2000 });

const DEFAULT_FRAME = {
  preset: 'raw',
  bg: 'none',
  customColor: '#3b82f6',
  blurRadius: 36,
  bgImgZoom: 160,
  angle: 135,
  noise: 0,
  chrome: 'none',
  chromeTitle: '',
  aspect: 'auto',
  padding: 0,
  radius: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  border: 0,
  shadow: 'none',
  watermark: ''
};

const PRESETS = {
  raw: { ...DEFAULT_FRAME, preset: 'raw' },
  social: {
    ...DEFAULT_FRAME,
    preset: 'social',
    bg: 'aurora',
    angle: 135,
    noise: 10,
    chrome: 'mac-dark',
    padding: 64,
    radius: 16,
    border: 1,
    shadow: 'deep'
  },
  glass: {
    ...DEFAULT_FRAME,
    preset: 'glass',
    bg: 'indigo',
    angle: 120,
    noise: 10,
    chrome: 'glass',
    padding: 72,
    radius: 18,
    border: 1,
    shadow: 'ambient'
  },
  'blur-glow': {
    ...DEFAULT_FRAME,
    preset: 'blur-glow',
    bg: 'blur-img',
    blurRadius: 40,
    bgImgZoom: 170,
    noise: 5,
    chrome: 'glass',
    padding: 72,
    radius: 18,
    border: 1,
    shadow: 'deep'
  },
  'angled-3d': {
    ...DEFAULT_FRAME,
    preset: 'angled-3d',
    bg: 'aurora',
    angle: 135,
    noise: 10,
    chrome: 'mac-dark',
    padding: 80,
    radius: 16,
    rotX: 8,
    rotY: -12,
    rotZ: 2,
    border: 1,
    shadow: 'deep'
  },
  'safari-clean': {
    ...DEFAULT_FRAME,
    preset: 'safari-clean',
    bg: 'indigo',
    angle: 135,
    noise: 5,
    chrome: 'safari-light',
    padding: 64,
    radius: 14,
    border: 1,
    shadow: 'soft'
  },
  minimal: {
    ...DEFAULT_FRAME,
    preset: 'minimal',
    bg: 'soft',
    noise: 0,
    chrome: 'mac-light',
    padding: 56,
    radius: 14,
    border: 1,
    shadow: 'soft'
  },
  noir: {
    ...DEFAULT_FRAME,
    preset: 'noir',
    bg: 'carbon',
    angle: 150,
    noise: 15,
    chrome: 'dark-bezel',
    padding: 64,
    radius: 16,
    rotZ: -2,
    border: 1,
    shadow: 'deep'
  },
  'sunset-tilt': {
    ...DEFAULT_FRAME,
    preset: 'sunset-tilt',
    bg: 'sunset',
    angle: 135,
    noise: 10,
    chrome: 'arc-frame',
    padding: 72,
    radius: 18,
    rotX: -6,
    rotY: 10,
    rotZ: -2,
    border: 1,
    shadow: 'ambient'
  },
  win11: {
    ...DEFAULT_FRAME,
    preset: 'win11',
    bg: 'emerald',
    angle: 135,
    noise: 5,
    chrome: 'win-dark',
    padding: 64,
    radius: 12,
    border: 1,
    shadow: 'deep'
  }
};

const GRADIENT_STOPS = {
  indigo: ['#4f46e5', '#06b6d4'],
  sunset: ['#f97316', '#ec4899'],
  emerald: ['#10b981', '#3b82f6'],
  carbon: ['#1e293b', '#090d16'],
  aurora: ['#7c3aed', '#ec4899', '#06b6d4'],
  peach: ['#fde68a', '#fca5a5', '#c4b5fd'],
  lavender: ['#a855f7', '#6366f1'],
  gold: ['#f59e0b', '#ef4444']
};

const TITLE_CHROME_SET = new Set([
  'mac-dark',
  'mac-light',
  'safari-dark',
  'safari-light',
  'win-dark',
  'win-light'
]);

let captureData = null;
let sourceImg = null;
let zoomMode = 'fit';
let zoomLevel = 1;
let panX = 0;
let panY = 0;
let isPanning = false;
let panStart = { x: 0, y: 0, panX: 0, panY: 0 };
let frameState = { ...DEFAULT_FRAME };
let cachedNoiseCanvas = null;
let displayRenderTimer = null;

let canvasMode = 'pan'; // 'pan' | 'gizmo' | 'edit'
let spaceHeld = false;
let gizmoDrag = null; // { axis: 'x' | 'y' | 'z' | 'trackball', startX, startY, startRotX, startRotY, startRotZ, startAngle }
let lastLayout = null; // stores card geometry & 3D projection params for gizmo & unprojection

let annotations = [];
let activeAnnotateTool = 'arrow';
let draftAnnotation = null;
let selectedAnnotationIndex = -1;
let annotationDrag = null; // { index, startImgX, startImgY, origItem }
let activeTextInput = null;
let customPresets = {};
let currentTheme = 'dark';

function showToast(msg, variant = 'success') {
  toastEl.className = `toast align-items-center text-bg-${variant} border-0`;
  toastBody.textContent = msg;
  studioToast.show();
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function getNoiseTile() {
  if (cachedNoiseCanvas) return cachedNoiseCanvas;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const nctx = c.getContext('2d');
  const imgData = nctx.createImageData(128, 128);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() * 255;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  nctx.putImageData(imgData, 0, 0);
  cachedNoiseCanvas = c;
  return c;
}

function drawRoundedRectPath(c, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + radius, y);
  c.arcTo(x + w, y, x + w, y + h, radius);
  c.arcTo(x + w, y + h, x, y + h, radius);
  c.arcTo(x, y + h, x, y, radius);
  c.arcTo(x, y, x + w, y, radius);
  c.closePath();
}

function paintBackground(targetCtx, w, h) {
  const bg = frameState.bg;
  if (bg === 'none') return;

  if (bg === 'blur-img' && sourceImg) {
    const dprScale = captureData?.effectiveDpr || 1;
    const blurPx = Math.round(frameState.blurRadius * dprScale);
    const zoomFactor = Math.max(1.05, frameState.bgImgZoom / 100);
    const coverScale = Math.max(w / sourceImg.naturalWidth, h / sourceImg.naturalHeight) * zoomFactor;
    const drawW = sourceImg.naturalWidth * coverScale + blurPx * 4;
    const drawH = sourceImg.naturalHeight * coverScale + blurPx * 4;
    const drawX = (w - drawW) / 2;
    const drawY = (h - drawH) / 2;

    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';
    targetCtx.filter = `blur(${blurPx}px) saturate(1.22) brightness(0.86)`;
    targetCtx.drawImage(sourceImg, drawX, drawY, drawW, drawH);
    targetCtx.restore();
  } else if (bg === 'custom') {
    targetCtx.fillStyle = frameState.customColor;
    targetCtx.fillRect(0, 0, w, h);
  } else if (bg === 'white') {
    targetCtx.fillStyle = '#ffffff';
    targetCtx.fillRect(0, 0, w, h);
  } else if (bg === 'soft') {
    targetCtx.fillStyle = '#e2e8f0';
    targetCtx.fillRect(0, 0, w, h);
  } else if (bg === 'slate') {
    targetCtx.fillStyle = '#0f172a';
    targetCtx.fillRect(0, 0, w, h);
  } else {
    const stops = GRADIENT_STOPS[bg] || GRADIENT_STOPS.indigo;
    const rad = (frameState.angle * Math.PI) / 180;
    const cx = w / 2;
    const cy = h / 2;
    const len = Math.abs(w * Math.cos(rad)) / 2 + Math.abs(h * Math.sin(rad)) / 2;
    const dx = Math.cos(rad) * len;
    const dy = Math.sin(rad) * len;

    const grad = targetCtx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    if (stops.length === 2) {
      grad.addColorStop(0, stops[0]);
      grad.addColorStop(1, stops[1]);
    } else {
      stops.forEach((color, idx) => grad.addColorStop(idx / (stops.length - 1), color));
    }
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, w, h);
  }

  if (frameState.noise > 0) {
    targetCtx.save();
    targetCtx.globalAlpha = frameState.noise / 100;
    targetCtx.globalCompositeOperation = 'overlay';
    targetCtx.fillStyle = targetCtx.createPattern(getNoiseTile(), 'repeat');
    targetCtx.fillRect(0, 0, w, h);
    targetCtx.restore();
  }
}

function parseAspectRatio(ratioStr) {
  if (!ratioStr || ratioStr === 'auto') return null;
  const [rw, rh] = ratioStr.split(':').map(Number);
  return rw && rh ? rw / rh : null;
}

function buildCardCanvas(dprScale, rad, borderW) {
  const imgW = sourceImg.naturalWidth;
  const imgH = sourceImg.naturalHeight;
  const chrome = frameState.chrome;

  const isMac = chrome === 'mac-dark' || chrome === 'mac-light';
  const isSafari = chrome === 'safari-dark' || chrome === 'safari-light';
  const isWin = chrome === 'win-dark' || chrome === 'win-light';
  const isGlass = chrome === 'glass';
  const isDarkBezel = chrome === 'dark-bezel';
  const isArc = chrome === 'arc-frame';

  const hasTitleBar = isMac || isSafari || isWin;
  const hasBezel = isGlass || isDarkBezel || isArc;

  const titleBarH = isSafari
    ? Math.round(44 * dprScale)
    : isWin
      ? Math.round(32 * dprScale)
      : hasTitleBar
        ? Math.round(36 * dprScale)
        : 0;
  const bezelPad = hasBezel ? Math.round(14 * dprScale) : 0;

  const cardW = imgW + bezelPad * 2;
  const cardH = imgH + titleBarH + bezelPad * 2;

  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = cardW;
  cardCanvas.height = cardH;
  const cctx = cardCanvas.getContext('2d');
  cctx.imageSmoothingEnabled = true;
  cctx.imageSmoothingQuality = 'high';

  // Composite sourceImg + in-image annotations onto a working buffer
  const annotatedImg = document.createElement('canvas');
  annotatedImg.width = imgW;
  annotatedImg.height = imgH;
  const actx = annotatedImg.getContext('2d');
  actx.imageSmoothingEnabled = true;
  actx.imageSmoothingQuality = 'high';
  actx.drawImage(sourceImg, 0, 0);
  drawAnnotationsOnImage(actx, dprScale);

  cctx.save();
  drawRoundedRectPath(cctx, 0, 0, cardW, cardH, rad);
  cctx.clip();

  if (hasBezel) {
    if (isGlass) {
      cctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      cctx.fillRect(0, 0, cardW, cardH);
    } else if (isDarkBezel) {
      cctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      cctx.fillRect(0, 0, cardW, cardH);
    } else if (isArc) {
      const arcGrad = cctx.createLinearGradient(0, 0, cardW, cardH);
      arcGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      arcGrad.addColorStop(1, 'rgba(255, 255, 255, 0.10)');
      cctx.fillStyle = arcGrad;
      cctx.fillRect(0, 0, cardW, cardH);
    }

    const innerRad = Math.max(0, rad - Math.round(6 * dprScale));
    cctx.save();
    drawRoundedRectPath(cctx, bezelPad, bezelPad, imgW, imgH, innerRad);
    cctx.clip();
    cctx.drawImage(annotatedImg, bezelPad, bezelPad);
    cctx.restore();

    cctx.strokeStyle = isDarkBezel ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.28)';
    cctx.lineWidth = Math.max(1, dprScale);
    drawRoundedRectPath(cctx, bezelPad, bezelPad, imgW, imgH, innerRad);
    cctx.stroke();
  } else if (hasTitleBar) {
    const isLight = chrome === 'mac-light' || chrome === 'safari-light' || chrome === 'win-light';
    if (isWin) {
      cctx.fillStyle = isLight ? '#f3f3f3' : '#202020';
    } else {
      cctx.fillStyle = isLight ? '#f1f5f9' : '#1e2028';
    }
    cctx.fillRect(0, 0, cardW, titleBarH);

    const titleText = frameState.chromeTitle.trim();

    if (isMac || isSafari) {
      const dotR = Math.round(5.5 * dprScale);
      const dotY = titleBarH / 2;
      const dotStartX = Math.round(18 * dprScale);
      const dotGap = Math.round(18 * dprScale);
      ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, idx) => {
        cctx.beginPath();
        cctx.arc(dotStartX + idx * dotGap, dotY, dotR, 0, Math.PI * 2);
        cctx.fillStyle = c;
        cctx.fill();
      });

      if (isSafari) {
        const pillW = Math.min(Math.round(cardW * 0.54), Math.max(Math.round(120 * dprScale), cardW - Math.round(170 * dprScale)));
        const pillH = Math.round(24 * dprScale);
        const pillX = (cardW - pillW) / 2;
        const pillY = (titleBarH - pillH) / 2;
        cctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
        drawRoundedRectPath(cctx, pillX, pillY, pillW, pillH, Math.round(6 * dprScale));
        cctx.fill();

        if (titleText) {
          cctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(248, 250, 252, 0.75)';
          cctx.font = `500 ${Math.round(11.5 * dprScale)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
          cctx.textAlign = 'center';
          cctx.textBaseline = 'middle';
          cctx.fillText(titleText, cardW / 2, dotY, Math.max(30, pillW - Math.round(18 * dprScale)));
        }
      } else if (titleText) {
        cctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.65)' : 'rgba(248, 250, 252, 0.65)';
        cctx.font = `500 ${Math.round(12 * dprScale)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
        cctx.textAlign = 'center';
        cctx.textBaseline = 'middle';
        cctx.fillText(titleText, cardW / 2, dotY, Math.max(40, cardW - Math.round(150 * dprScale)));
      }
    } else if (isWin) {
      const midY = titleBarH / 2;
      const iconX = Math.round(12 * dprScale);
      const iconS = Math.round(13 * dprScale);
      const iconY = Math.round(midY - iconS / 2);

      // Clean Windows 11 mini window/globe glyph on the left
      cctx.save();
      cctx.strokeStyle = isLight ? '#0067c0' : '#60cdff';
      cctx.lineWidth = Math.max(1, 1.15 * dprScale);
      drawRoundedRectPath(cctx, iconX, iconY, iconS, iconS, Math.round(2.5 * dprScale));
      cctx.stroke();
      cctx.fillStyle = isLight ? '#0067c0' : '#60cdff';
      cctx.fillRect(iconX, iconY, iconS, Math.max(2, Math.round(3.5 * dprScale)));
      cctx.restore();

      if (titleText) {
        cctx.fillStyle = isLight ? '#1a1a1a' : '#f2f2f2';
        cctx.font = `400 ${Math.round(12 * dprScale)}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`;
        cctx.textAlign = 'left';
        cctx.textBaseline = 'middle';
        cctx.fillText(titleText, iconX + iconS + Math.round(10 * dprScale), midY + Math.round(0.5 * dprScale), Math.max(40, cardW - Math.round(180 * dprScale)));
      }

      // Authentic Windows 11 Fluent caption glyphs (46px wide slots, thin 1px strokes, crisp rounded square)
      const strokeCol = isLight ? '#1a1a1a' : '#f2f2f2';
      const btnW = Math.round(46 * dprScale);
      const glyphSz = Math.round(9.5 * dprScale);
      const half = glyphSz / 2;

      cctx.save();
      cctx.strokeStyle = strokeCol;
      cctx.lineWidth = Math.max(1, 1.05 * dprScale);
      cctx.lineCap = 'butt';

      // Minimize (—)
      const minCx = cardW - btnW * 2.5;
      cctx.beginPath();
      cctx.moveTo(Math.round(minCx - half), Math.round(midY) + 0.5);
      cctx.lineTo(Math.round(minCx + half), Math.round(midY) + 0.5);
      cctx.stroke();

      // Maximize (rounded □)
      const maxCx = cardW - btnW * 1.5;
      drawRoundedRectPath(
        cctx,
        Math.round(maxCx - half) + 0.5,
        Math.round(midY - half) + 0.5,
        Math.round(glyphSz),
        Math.round(glyphSz),
        Math.max(1, Math.round(1.5 * dprScale))
      );
      cctx.stroke();

      // Close (×)
      const clsCx = cardW - btnW * 0.5;
      cctx.beginPath();
      cctx.moveTo(clsCx - half, midY - half);
      cctx.lineTo(clsCx + half, midY + half);
      cctx.moveTo(clsCx + half, midY - half);
      cctx.lineTo(clsCx - half, midY + half);
      cctx.stroke();
      cctx.restore();
    }

    cctx.fillStyle = isWin
      ? (isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.06)')
      : (isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)');
    cctx.fillRect(0, titleBarH - Math.max(1, dprScale), cardW, Math.max(1, dprScale));
    cctx.drawImage(annotatedImg, 0, titleBarH);
  } else {
    cctx.drawImage(annotatedImg, 0, 0);
  }

  cctx.restore();

  if (borderW > 0) {
    cctx.save();
    const isLight = chrome === 'mac-light' || chrome === 'safari-light' || chrome === 'win-light';
    cctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.24)';
    cctx.lineWidth = borderW;
    drawRoundedRectPath(cctx, borderW / 2, borderW / 2, cardW - borderW, cardH - borderW, rad);
    cctx.stroke();
    cctx.restore();
  }

  return cardCanvas;
}

function projectPoint3D(x, y, rx, ry, rz, focal) {
  // Rotate X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = y * cosX;
  const z1 = y * sinX;

  // Rotate Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  // Rotate Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  const p = focal / Math.max(focal * 0.25, focal + z2);
  return { x: x3 * p, y: y3 * p };
}

function measure3DBounds(cardW, cardH, rx, ry, rz) {
  const focal = Math.max(cardW, cardH) * 2.2;
  const corners = [
    [-cardW / 2, -cardH / 2],
    [cardW / 2, -cardH / 2],
    [cardW / 2, cardH / 2],
    [-cardW / 2, cardH / 2]
  ].map(([x, y]) => projectPoint3D(x, y, rx, ry, rz, focal));

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of corners) {
    minX = Math.min(minX, pt.x);
    maxX = Math.max(maxX, pt.x);
    minY = Math.min(minY, pt.y);
    maxY = Math.max(maxY, pt.y);
  }
  return {
    focal,
    width: Math.ceil(maxX - minX),
    height: Math.ceil(maxY - minY),
    offsetX: -(minX + maxX) / 2,
    offsetY: -(minY + maxY) / 2
  };
}

function drawTexturedTriangle(targetCtx, srcCanvas, s0, s1, s2, d0, d1, d2) {
  // Slightly expand clip triangle around centroid to eliminate subpixel seams
  const cx = (d0.x + d1.x + d2.x) / 3;
  const cy = (d0.y + d1.y + d2.y) / 3;
  const expand = (p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x + (dx / len) * 0.65, y: p.y + (dy / len) * 0.65 };
  };
  const e0 = expand(d0);
  const e1 = expand(d1);
  const e2 = expand(d2);

  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.moveTo(e0.x, e0.y);
  targetCtx.lineTo(e1.x, e1.y);
  targetCtx.lineTo(e2.x, e2.y);
  targetCtx.closePath();
  targetCtx.clip();

  const denom = s0.x * (s1.y - s2.y) - s0.y * (s1.x - s2.x) + (s1.x * s2.y - s2.x * s1.y);
  if (Math.abs(denom) > 1e-6) {
    const a = (d0.x * (s1.y - s2.y) - s0.y * (d1.x - d2.x) + (d1.x * s2.y - d2.x * s1.y)) / denom;
    const b = (d0.y * (s1.y - s2.y) - s0.y * (d1.y - d2.y) + (d1.y * s2.y - d2.y * s1.y)) / denom;
    const c = (s0.x * (d1.x - d2.x) - d0.x * (s1.x - s2.x) + (s1.x * d2.x - s2.x * d1.x)) / denom;
    const d = (s0.x * (d1.y - d2.y) - d0.y * (s1.x - s2.x) + (s1.x * d2.y - s2.x * d1.y)) / denom;
    const e = (s0.x * (s1.y * d2.x - s2.y * d1.x) - s0.y * (s1.x * d2.x - s2.x * d1.x) + d0.x * (s1.x * s2.y - s2.x * s1.y)) / denom;
    const f = (s0.x * (s1.y * d2.y - s2.y * d1.y) - s0.y * (s1.x * d2.y - s2.x * d1.y) + d0.y * (s1.x * s2.y - s2.x * s1.y)) / denom;

    targetCtx.transform(a, b, c, d, e, f);
    targetCtx.drawImage(srcCanvas, 0, 0);
  }
  targetCtx.restore();
}

function drawWarpedCard3D(targetCtx, srcCanvas, centerX, centerY, rx, ry, rz, focal) {
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const cols = 18;
  const rows = 18;

  const gridSrc = [];
  const gridDst = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const sy = v * h;
    const cy = sy - h / 2;
    const rowSrc = [];
    const rowDst = [];
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const sx = u * w;
      const cx = sx - w / 2;
      const proj = projectPoint3D(cx, cy, rx, ry, rz, focal);
      rowSrc.push({ x: sx, y: sy });
      rowDst.push({ x: centerX + proj.x, y: centerY + proj.y });
    }
    gridSrc.push(rowSrc);
    gridDst.push(rowDst);
  }

  targetCtx.save();
  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s00 = gridSrc[r][c];
      const s10 = gridSrc[r][c + 1];
      const s01 = gridSrc[r + 1][c];
      const s11 = gridSrc[r + 1][c + 1];

      const d00 = gridDst[r][c];
      const d10 = gridDst[r][c + 1];
      const d01 = gridDst[r + 1][c];
      const d11 = gridDst[r + 1][c + 1];

      drawTexturedTriangle(targetCtx, srcCanvas, s00, s10, s11, d00, d10, d11);
      drawTexturedTriangle(targetCtx, srcCanvas, s00, s11, s01, d00, d11, d01);
    }
  }
  targetCtx.restore();
}

function getShadowParams(dprScale) {
  if (frameState.shadow === 'soft') {
    return { color: 'rgba(0, 0, 0, 0.32)', blur: Math.round(24 * dprScale), offsetY: Math.round(10 * dprScale) };
  }
  if (frameState.shadow === 'deep') {
    return { color: 'rgba(0, 0, 0, 0.56)', blur: Math.round(48 * dprScale), offsetY: Math.round(22 * dprScale) };
  }
  if (frameState.shadow === 'ambient') {
    return { color: 'rgba(15, 23, 42, 0.68)', blur: Math.round(64 * dprScale), offsetY: Math.round(18 * dprScale) };
  }
  return null;
}

function renderCanvas() {
  if (!sourceImg) return;

  const dprScale = captureData?.effectiveDpr || 1;
  const rad = Math.round(frameState.radius * dprScale);
  const borderW = Math.round(frameState.border * dprScale);
  const cardCanvas = buildCardCanvas(dprScale, rad, borderW);
  const cardW = cardCanvas.width;
  const cardH = cardCanvas.height;

  const rx = (frameState.rotX * Math.PI) / 180;
  const ry = (frameState.rotY * Math.PI) / 180;
  const rz = (frameState.rotZ * Math.PI) / 180;
  const has3D = frameState.rotX !== 0 || frameState.rotY !== 0;

  let projW = cardW;
  let projH = cardH;
  let offsetX = 0;
  let offsetY = 0;
  let focal = Math.max(cardW, cardH) * 2.2;

  if (has3D) {
    const b = measure3DBounds(cardW, cardH, rx, ry, rz);
    projW = b.width;
    projH = b.height;
    offsetX = b.offsetX;
    offsetY = b.offsetY;
    focal = b.focal;
  } else if (rz !== 0) {
    const absCos = Math.abs(Math.cos(rz));
    const absSin = Math.abs(Math.sin(rz));
    projW = Math.ceil(cardW * absCos + cardH * absSin);
    projH = Math.ceil(cardW * absSin + cardH * absCos);
  }

  const pad = frameState.bg === 'none' && !has3D && frameState.rotZ === 0 && frameState.aspect === 'auto'
    ? 0
    : Math.round(frameState.padding * dprScale);

  const watermarkReserve = frameState.watermark.trim() ? Math.round(30 * dprScale) : 0;
  let outW = projW + pad * 2;
  let outH = projH + pad * 2 + watermarkReserve;

  const targetRatio = parseAspectRatio(frameState.aspect);
  if (targetRatio) {
    const currentRatio = outW / outH;
    if (currentRatio < targetRatio) {
      outW = Math.round(outH * targetRatio);
    } else {
      outH = Math.round(outW / targetRatio);
    }
  }

  exportCanvas.width = Math.max(1, outW);
  exportCanvas.height = Math.max(1, outH);
  ctx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);

  paintBackground(ctx, exportCanvas.width, exportCanvas.height);

  const centerX = exportCanvas.width / 2 + offsetX;
  const centerY = (exportCanvas.height - watermarkReserve) / 2 + offsetY;
  const shadow = getShadowParams(dprScale);

  if (!has3D) {
    ctx.save();
    ctx.translate(centerX, centerY);
    if (rz !== 0) ctx.rotate(rz);

    if (shadow) {
      ctx.save();
      ctx.shadowColor = shadow.color;
      ctx.shadowBlur = shadow.blur;
      ctx.shadowOffsetY = shadow.offsetY;
      ctx.fillStyle = frameState.chrome === 'glass' ? 'rgba(255, 255, 255, 0.16)' : '#000000';
      drawRoundedRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, rad);
      ctx.fill();
      ctx.restore();
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cardCanvas, -cardW / 2, -cardH / 2);
    ctx.restore();
  } else {
    // 3D shadow silhouette rendered opaque first so triangle overlap never creates grid seams
    if (shadow) {
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = cardW;
      maskCanvas.height = cardH;
      const mctx = maskCanvas.getContext('2d');
      mctx.fillStyle = '#000000';
      drawRoundedRectPath(mctx, 0, 0, cardW, cardH, rad);
      mctx.fill();

      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = exportCanvas.width;
      shadowCanvas.height = exportCanvas.height;
      const sctx = shadowCanvas.getContext('2d');
      drawWarpedCard3D(sctx, maskCanvas, centerX, centerY + shadow.offsetY, rx, ry, rz, focal);

      const alphaMatch = shadow.color.match(/([\d.]+)\)$/);
      const shadowAlpha = alphaMatch ? Number(alphaMatch[1]) : 0.5;
      ctx.save();
      ctx.globalAlpha = shadowAlpha;
      ctx.filter = `blur(${Math.round(shadow.blur * 0.55)}px)`;
      ctx.drawImage(shadowCanvas, 0, 0);
      ctx.restore();
    }

    drawWarpedCard3D(ctx, cardCanvas, centerX, centerY, rx, ry, rz, focal);
  }

  const wm = frameState.watermark.trim();
  if (wm) {
    ctx.save();
    const isLightBg = frameState.bg === 'white' || frameState.bg === 'soft' || frameState.bg === 'peach';
    ctx.fillStyle = isLightBg ? 'rgba(15, 23, 42, 0.65)' : 'rgba(255, 255, 255, 0.72)';
    ctx.font = `600 ${Math.round(13 * dprScale)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(wm, exportCanvas.width / 2, exportCanvas.height - Math.round(16 * dprScale));
    ctx.restore();
  }

  const approxBytes = Math.round((captureData.dataUrl.length * 3) / 4);
  metaSummary.textContent = `${exportCanvas.width} × ${exportCanvas.height} px • ${captureData.effectiveDpr}x • ${captureData.format.toUpperCase()} • ${formatBytes(approxBytes)}`;

  const isMac = frameState.chrome === 'mac-dark' || frameState.chrome === 'mac-light';
  const isSafari = frameState.chrome === 'safari-dark' || frameState.chrome === 'safari-light';
  const isWin = frameState.chrome === 'win-dark' || frameState.chrome === 'win-light';
  const isBezel = frameState.chrome === 'glass' || frameState.chrome === 'dark-bezel' || frameState.chrome === 'arc-frame';
  const titleBarH = isSafari ? Math.round(44 * dprScale) : isWin ? Math.round(32 * dprScale) : (isMac ? Math.round(36 * dprScale) : 0);
  const bezelPad = isBezel ? Math.round(14 * dprScale) : 0;

  lastLayout = {
    cardW,
    cardH,
    imgOffsetX: bezelPad,
    imgOffsetY: bezelPad + titleBarH,
    centerX,
    centerY,
    rx,
    ry,
    rz,
    focal
  };

  applyZoom();
}

function syncControlsFromState() {
  presetSelect.value = frameState.preset || 'custom';
  const isSavedCustom = Boolean(customPresets[frameState.preset]);
  btnDeletePreset.classList.toggle('d-none', !isSavedCustom);

  bgSwatches.querySelectorAll('.bg-swatch').forEach((s) => {
    s.classList.toggle('active', s.dataset.bg === frameState.bg);
  });
  bgCustomColor.value = frameState.customColor;

  const isBlurBg = frameState.bg === 'blur-img';
  blurControls.classList.toggle('d-none', !isBlurBg);
  angleControl.classList.toggle('d-none', isBlurBg);
  bgBlur.value = String(frameState.blurRadius);
  bgBlurVal.textContent = `${frameState.blurRadius}px`;
  bgImgZoom.value = String(frameState.bgImgZoom);
  bgImgZoomVal.textContent = `${(frameState.bgImgZoom / 100).toFixed(1)}x`;

  bgAngle.value = String(frameState.angle);
  bgAngleVal.textContent = `${frameState.angle}°`;
  bgNoise.value = String(frameState.noise);
  bgNoiseVal.textContent = `${frameState.noise}%`;

  chromeSelect.value = frameState.chrome;
  const showTitleInput = TITLE_CHROME_SET.has(frameState.chrome);
  chromeTitle.classList.toggle('d-none', !showTitleInput);
  chromeTitle.value = frameState.chromeTitle;

  aspectSelect.value = frameState.aspect;
  shadowSelect.value = frameState.shadow;

  framePadding.value = String(frameState.padding);
  framePaddingVal.textContent = String(frameState.padding);
  frameRadius.value = String(frameState.radius);
  frameRadiusVal.textContent = String(frameState.radius);
  frameBorder.value = String(frameState.border);
  frameBorderVal.textContent = String(frameState.border);

  rotXInput.value = String(frameState.rotX);
  rotXVal.textContent = `${frameState.rotX}°`;
  rotYInput.value = String(frameState.rotY);
  rotYVal.textContent = `${frameState.rotY}°`;
  rotZInput.value = String(frameState.rotZ);
  rotZVal.textContent = `${frameState.rotZ}°`;

  watermarkText.value = frameState.watermark;
}

function markCustomPreset() {
  frameState.preset = 'custom';
  presetSelect.value = 'custom';
}

function wireSelectArrows(selectEl, prevBtn, nextBtn) {
  const step = (dir) => {
    const opts = Array.from(selectEl.options).filter((o) => !o.hidden);
    if (opts.length === 0) return;
    const curIdx = opts.findIndex((o) => o.value === selectEl.value);
    const nextIdx = curIdx === -1 ? 0 : (curIdx + dir + opts.length) % opts.length;
    selectEl.value = opts[nextIdx].value;
    selectEl.dispatchEvent(new Event('change'));
  };
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
}

function getFitZoom() {
  if (!exportCanvas.width || !exportCanvas.height) return 1;
  const availW = Math.max(100, canvasStage.clientWidth - 48);
  const availH = Math.max(100, canvasStage.clientHeight - 48);
  return Math.min(1, availW / exportCanvas.width, availH / exportCanvas.height);
}

function centerCanvasAtZoom(scale) {
  panX = Math.round((canvasStage.clientWidth - exportCanvas.width * scale) / 2);
  panY = Math.round((canvasStage.clientHeight - exportCanvas.height * scale) / 2);
}

function renderDisplayCanvas() {
  if (!exportCanvas.width || !exportCanvas.height) return;

  const osDpr = window.devicePixelRatio || 1;
  const targetCssW = Math.max(1, Math.round(exportCanvas.width * zoomLevel));
  const targetCssH = Math.max(1, Math.round(exportCanvas.height * zoomLevel));

  const dispScale = Math.min(1, zoomLevel * osDpr);
  const dispW = Math.max(1, Math.round(exportCanvas.width * dispScale));
  const dispH = Math.max(1, Math.round(exportCanvas.height * dispScale));

  displayCanvas.width = dispW;
  displayCanvas.height = dispH;
  displayCanvas.style.width = `${targetCssW}px`;
  displayCanvas.style.height = `${targetCssH}px`;

  if (dispScale >= 0.55) {
    displayCtx.imageSmoothingEnabled = true;
    displayCtx.imageSmoothingQuality = 'high';
    displayCtx.clearRect(0, 0, dispW, dispH);
    displayCtx.drawImage(exportCanvas, 0, 0, dispW, dispH);
    return;
  }

  let src = exportCanvas;
  let curW = exportCanvas.width;
  let curH = exportCanvas.height;

  while (curW * 0.5 > dispW * 1.15 && curH * 0.5 > dispH * 1.15) {
    const nextW = Math.max(dispW, Math.round(curW * 0.5));
    const nextH = Math.max(dispH, Math.round(curH * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextW;
    stepCanvas.height = nextH;
    const sctx = stepCanvas.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(src, 0, 0, nextW, nextH);
    src = stepCanvas;
    curW = nextW;
    curH = nextH;
  }

  displayCtx.imageSmoothingEnabled = true;
  displayCtx.imageSmoothingQuality = 'high';
  displayCtx.clearRect(0, 0, dispW, dispH);
  displayCtx.drawImage(src, 0, 0, dispW, dispH);
}

function scheduleDisplayResample() {
  if (displayRenderTimer) cancelAnimationFrame(displayRenderTimer);
  displayRenderTimer = requestAnimationFrame(() => {
    displayRenderTimer = null;
    renderDisplayCanvas();
  });
}

function applyTransform(resample = true) {
  if (!exportCanvas.width || !exportCanvas.height) return;
  const targetCssW = Math.max(1, Math.round(exportCanvas.width * zoomLevel));
  const targetCssH = Math.max(1, Math.round(exportCanvas.height * zoomLevel));
  displayCanvas.style.width = `${targetCssW}px`;
  displayCanvas.style.height = `${targetCssH}px`;
  displayCanvas.style.transform = `translate(${panX}px, ${panY}px)`;

  if (resample) {
    scheduleDisplayResample();
  }

  const pct = Math.round(zoomLevel * 100);
  zoomReadout.textContent = zoomMode === 'fit' ? `Fit (${pct}%)` : `${pct}%`;

  btnZoomFit.className = `btn ${zoomMode === 'fit' ? 'btn-primary' : 'btn-outline-secondary'}`;
  btnZoom100.className = `btn ${zoomMode === 'custom' && Math.abs(zoomLevel - 1) < 0.01 ? 'btn-primary' : 'btn-outline-secondary'}`;

  if (canvasMode === 'gizmo') {
    renderGizmo();
  }
}

function applyZoom() {
  if (!exportCanvas.width || !exportCanvas.height) return;
  if (zoomMode === 'fit') {
    zoomLevel = getFitZoom();
    centerCanvasAtZoom(zoomLevel);
  }
  applyTransform();
}

function setZoom(nextZoom, pivotClientX = null, pivotClientY = null) {
  if (!exportCanvas.width || !exportCanvas.height) return;
  const clamped = Math.min(8, Math.max(0.05, nextZoom));
  const rect = canvasStage.getBoundingClientRect();
  const px = pivotClientX !== null ? pivotClientX - rect.left : rect.width / 2;
  const py = pivotClientY !== null ? pivotClientY - rect.top : rect.height / 2;

  const ratio = clamped / zoomLevel;
  panX = px - (px - panX) * ratio;
  panY = py - (py - panY) * ratio;

  zoomMode = 'custom';
  zoomLevel = clamped;
  applyTransform();
}

function loadCaptureIntoStudio(capture) {
  if (!capture?.dataUrl) {
    emptyState.classList.remove('d-none');
    displayCanvas.classList.add('d-none');
    metaSummary.textContent = '—';
    return;
  }

  emptyState.classList.add('d-none');
  displayCanvas.classList.remove('d-none');

  captureData = capture;
  annotations = [];
  draftAnnotation = null;
  metaSelector.textContent = capture.selector || '—';
  metaUrl.textContent = capture.pageTitle || capture.pageUrl || '—';
  metaUrl.href = capture.pageUrl || '#';

  if (!frameState.chromeTitle && capture.pageUrl) {
    try {
      frameState.chromeTitle = new URL(capture.pageUrl).hostname.replace(/^www\./, '');
      chromeTitle.value = frameState.chromeTitle;
    } catch {
      // ignore invalid URL
    }
  }

  sourceImg = new Image();
  sourceImg.onload = () => {
    zoomMode = 'fit';
    renderCanvas();
  };
  sourceImg.src = capture.dataUrl;
}

function switchTab(tab) {
  const isStudio = tab === 'studio';
  tabStudio.className = `btn ${isStudio ? 'btn-primary' : 'btn-outline-secondary'}`;
  tabHistory.className = `btn ${!isStudio ? 'btn-primary' : 'btn-outline-secondary'}`;

  viewStudio.classList.toggle('d-none', !isStudio);
  studioActions.classList.toggle('d-none', !isStudio);
  viewHistory.classList.toggle('d-none', isStudio);
  historyActions.classList.toggle('d-none', isStudio);

  if (!isStudio) {
    renderHistory();
  }
}

async function renderHistory() {
  const recentCaptures = await getAllCapturesFromDb();
  historyGrid.innerHTML = '';

  if (recentCaptures.length === 0) {
    historyEmpty.classList.remove('d-none');
    return;
  }
  historyEmpty.classList.add('d-none');

  for (const item of recentCaptures) {
    const col = document.createElement('div');
    col.className = 'col';
    col.innerHTML = `
      <div class="card h-100 border-secondary-subtle">
        <img src="${item.thumbnail || item.dataUrl || ''}" class="card-img-top history-thumb p-2" alt="Capture">
        <div class="card-body p-2 border-top border-secondary-subtle">
          <div class="small fw-medium text-truncate" title="${item.selector || ''}">${item.selector || item.pageTitle || 'Capture'}</div>
          <div class="text-secondary" style="font-size: 0.72rem;">
            ${item.pixelWidth}×${item.pixelHeight} • ${item.effectiveDpr}x • ${formatTime(item.createdAt)}
          </div>
        </div>
        <div class="card-footer p-2 bg-transparent border-top-0 d-flex gap-1">
          <button type="button" class="btn btn-primary btn-sm flex-fill" data-action="open" data-id="${item.id}">Open</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-action="save" data-id="${item.id}">Save</button>
          <button type="button" class="btn btn-outline-danger btn-sm" data-action="delete" data-id="${item.id}" title="Remove">×</button>
        </div>
      </div>
    `;
    historyGrid.appendChild(col);
  }
}

function buildFilename(item) {
  const host = (() => {
    try {
      return new URL(item.pageUrl || item.url || '').hostname.replace(/^www\./, '');
    } catch {
      return 'webpage';
    }
  })();
  const stamp = new Date(item.createdAt || Date.now()).toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ext = item.format === 'jpeg' ? 'jpg' : item.format || 'png';
  return `CrispSnap_${host}_${item.effectiveDpr || item.dpi || 1}x_${stamp}.${ext}`;
}

async function copyToClipboard() {
  if (!sourceImg) return;
  try {
    const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast(`Copied ${exportCanvas.width}×${exportCanvas.height}px PNG`);
  } catch (err) {
    showToast(err?.message || 'Clipboard copy failed', 'danger');
  }
}

async function downloadImage() {
  if (!sourceImg) return;
  const format = captureData?.format || 'png';
  const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
  const dataUrl = exportCanvas.toDataURL(mime, 0.95);
  await chrome.downloads.download({
    url: dataUrl,
    filename: buildFilename(captureData),
    saveAs: true
  });
}

function applyTheme(theme) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-bs-theme', currentTheme);
}

function renderCustomPresetsDropdown() {
  customPresetsGroup.innerHTML = '';
  const entries = Object.entries(customPresets);
  customPresetsGroup.classList.toggle('d-none', entries.length === 0);
  for (const [id, item] of entries) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = item.name;
    customPresetsGroup.appendChild(opt);
  }
}

async function init() {
  const { settings, customPresets: savedPresets = {} } = await chrome.storage.local.get(['settings', 'customPresets']);
  applyTheme(settings?.theme || 'dark');
  customPresets = savedPresets || {};
  renderCustomPresetsDropdown();

  wireSelectArrows(presetSelect, presetPrev, presetNext);
  wireSelectArrows(chromeSelect, chromePrev, chromeNext);
  wireSelectArrows(aspectSelect, aspectPrev, aspectNext);
  wireSelectArrows(shadowSelect, shadowPrev, shadowNext);

  syncControlsFromState();
  const latest = await getLatestCaptureFromDb();
  loadCaptureIntoStudio(latest);
}

tabStudio.addEventListener('click', () => switchTab('studio'));
tabHistory.addEventListener('click', () => switchTab('history'));

btnZoomFit.addEventListener('click', () => {
  zoomMode = 'fit';
  applyZoom();
});

btnZoom100.addEventListener('click', () => {
  zoomMode = 'custom';
  zoomLevel = 1;
  centerCanvasAtZoom(1);
  applyTransform();
});

btnZoomIn.addEventListener('click', () => setZoom(zoomLevel * 1.25));
btnZoomOut.addEventListener('click', () => setZoom(zoomLevel / 1.25));

canvasStage.addEventListener('wheel', (e) => {
  if (!sourceImg) return;
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
  setZoom(zoomLevel * factor, e.clientX, e.clientY);
}, { passive: false });

canvasStage.addEventListener('dblclick', (e) => {
  if (!sourceImg) return;
  if (zoomMode === 'fit') {
    setZoom(1, e.clientX, e.clientY);
  } else {
    zoomMode = 'fit';
    applyZoom();
  }
});

canvasStage.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || !sourceImg) return;

  if (canvasMode === 'pan' || spaceHeld) {
    isPanning = true;
    canvasStage.classList.add('is-panning');
    panStart = { x: e.clientX, y: e.clientY, panX, panY };
    return;
  }

  if (canvasMode === 'edit') {
    if (e.target.closest('#annotate-bar') || e.target.closest('.cs-inline-text')) return;
    const pt = unprojectClientToImage(e.clientX, e.clientY);
    if (!pt) return;

    if (activeAnnotateTool === 'select') {
      const hitIdx = hitTestAnnotation(pt.x, pt.y);
      selectedAnnotationIndex = hitIdx;
      if (hitIdx !== -1) {
        annotationDrag = {
          index: hitIdx,
          startX: pt.x,
          startY: pt.y,
          orig: structuredClone(annotations[hitIdx])
        };
      }
      renderCanvas();
      return;
    }

    selectedAnnotationIndex = -1;

    if (activeAnnotateTool === 'text') {
      e.preventDefault();
      spawnInlineTextEditor(e.clientX, e.clientY, pt.x, pt.y);
      return;
    }

    const dprScale = captureData?.effectiveDpr || 1;
    const strokeSize = Number(annotateSize.value) * dprScale;
    draftAnnotation = {
      type: activeAnnotateTool,
      color: annotateColor.value,
      size: strokeSize,
      x1: pt.x,
      y1: pt.y,
      x2: pt.x,
      y2: pt.y,
      points: activeAnnotateTool === 'pen' ? [{ x: pt.x, y: pt.y }] : null
    };
  }
});

window.addEventListener('mousemove', (e) => {
  if (isPanning) {
    panX = panStart.panX + (e.clientX - panStart.x);
    panY = panStart.panY + (e.clientY - panStart.y);
    applyTransform(false);
    return;
  }

  if (gizmoDrag) {
    handleGizmoMove(e);
    return;
  }

  if (annotationDrag) {
    const pt = unprojectClientToImage(e.clientX, e.clientY);
    if (!pt) return;
    const dx = pt.x - annotationDrag.startX;
    const dy = pt.y - annotationDrag.startY;
    const orig = annotationDrag.orig;
    const target = annotations[annotationDrag.index];
    if (target) {
      target.x1 = orig.x1 + dx;
      target.y1 = orig.y1 + dy;
      target.x2 = orig.x2 + dx;
      target.y2 = orig.y2 + dy;
      if (orig.points && target.points) {
        target.points = orig.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
      }
      renderCanvas();
    }
    return;
  }

  if (draftAnnotation) {
    const pt = unprojectClientToImage(e.clientX, e.clientY);
    if (!pt) return;
    draftAnnotation.x2 = pt.x;
    draftAnnotation.y2 = pt.y;
    if (draftAnnotation.type === 'pen' && draftAnnotation.points) {
      draftAnnotation.points.push({ x: pt.x, y: pt.y });
    }
    renderCanvas();
  }
});

window.addEventListener('mouseup', () => {
  if (isPanning) {
    isPanning = false;
    canvasStage.classList.remove('is-panning');
  }
  if (gizmoDrag) {
    gizmoDrag = null;
    renderGizmo();
  }
  if (annotationDrag) {
    annotationDrag = null;
  }
  if (draftAnnotation) {
    const d = draftAnnotation;
    draftAnnotation = null;
    const dist = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    if (dist > 4 || (d.points && d.points.length > 2)) {
      annotations.push(d);
    }
    renderCanvas();
  }
});

window.addEventListener('resize', () => {
  if (zoomMode === 'fit') applyZoom();
});

// Presets & Reset & Custom Preset Saving
presetSelect.addEventListener('change', () => {
  const val = presetSelect.value;
  const builtIn = PRESETS[val];
  const saved = customPresets[val]?.state;
  const preset = builtIn || saved;
  if (!preset) return;
  const preservedTitle = frameState.chromeTitle;
  const preservedWatermark = frameState.watermark;
  frameState = { ...DEFAULT_FRAME, ...preset, preset: val, chromeTitle: preservedTitle, watermark: preservedWatermark };
  syncControlsFromState();
  renderCanvas();
});

btnSavePreset.addEventListener('click', () => {
  savePresetRow.classList.remove('d-none');
  presetNameInput.value = '';
  presetNameInput.focus();
});

btnCancelSavePreset.addEventListener('click', () => {
  savePresetRow.classList.add('d-none');
});

async function commitSaveCustomPreset() {
  const name = presetNameInput.value.trim();
  if (!name) return;
  const id = `user-${Date.now()}`;
  const stateCopy = { ...frameState };
  delete stateCopy.chromeTitle;
  delete stateCopy.watermark;
  customPresets[id] = { name, state: stateCopy };
  await chrome.storage.local.set({ customPresets });
  renderCustomPresetsDropdown();
  frameState.preset = id;
  savePresetRow.classList.add('d-none');
  syncControlsFromState();
  showToast(`Saved preset "${name}"`);
}

btnConfirmSavePreset.addEventListener('click', commitSaveCustomPreset);
presetNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    commitSaveCustomPreset();
  } else if (e.key === 'Escape') {
    savePresetRow.classList.add('d-none');
  }
});

btnDeletePreset.addEventListener('click', async () => {
  const id = frameState.preset;
  if (!customPresets[id]) return;
  const deletedName = customPresets[id].name;
  delete customPresets[id];
  await chrome.storage.local.set({ customPresets });
  renderCustomPresetsDropdown();
  frameState.preset = 'custom';
  syncControlsFromState();
  showToast(`Deleted "${deletedName}"`, 'secondary');
});

themeToggle.addEventListener('click', async () => {
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  await chrome.runtime.sendMessage({
    type: 'CRISP_SAVE_SETTINGS',
    settings: { theme: next }
  });
});

btnResetStyle.addEventListener('click', () => {
  frameState = { ...DEFAULT_FRAME };
  syncControlsFromState();
  renderCanvas();
});

// Background & Grain
bgSwatches.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-bg]');
  if (!btn) return;
  frameState.bg = btn.dataset.bg;
  if (frameState.bg !== 'none' && frameState.padding === 0) {
    frameState.padding = 48;
  }
  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
});

bgCustomColor.addEventListener('input', () => {
  frameState.bg = 'custom';
  frameState.customColor = bgCustomColor.value;
  if (frameState.padding === 0) frameState.padding = 48;
  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
});

bgBlur.addEventListener('input', () => {
  frameState.blurRadius = Number(bgBlur.value);
  bgBlurVal.textContent = `${frameState.blurRadius}px`;
  markCustomPreset();
  renderCanvas();
});

bgImgZoom.addEventListener('input', () => {
  frameState.bgImgZoom = Number(bgImgZoom.value);
  bgImgZoomVal.textContent = `${(frameState.bgImgZoom / 100).toFixed(1)}x`;
  markCustomPreset();
  renderCanvas();
});

bgAngle.addEventListener('input', () => {
  frameState.angle = Number(bgAngle.value);
  bgAngleVal.textContent = `${frameState.angle}°`;
  markCustomPreset();
  renderCanvas();
});

bgNoise.addEventListener('input', () => {
  frameState.noise = Number(bgNoise.value);
  bgNoiseVal.textContent = `${frameState.noise}%`;
  markCustomPreset();
  renderCanvas();
});

// Window Chrome
chromeSelect.addEventListener('change', () => {
  frameState.chrome = chromeSelect.value;
  if (frameState.chrome !== 'none' && frameState.radius === 0) {
    frameState.radius = 14;
  }
  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
});

chromeTitle.addEventListener('input', () => {
  frameState.chromeTitle = chromeTitle.value;
  renderCanvas();
});

// Canvas & Shape
aspectSelect.addEventListener('change', () => {
  frameState.aspect = aspectSelect.value;
  if (frameState.aspect !== 'auto' && frameState.bg === 'none') {
    frameState.bg = 'aurora';
    frameState.padding = Math.max(48, frameState.padding);
  }
  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
});

shadowSelect.addEventListener('change', () => {
  frameState.shadow = shadowSelect.value;
  markCustomPreset();
  renderCanvas();
});

framePadding.addEventListener('input', () => {
  frameState.padding = Number(framePadding.value);
  framePaddingVal.textContent = String(frameState.padding);
  markCustomPreset();
  renderCanvas();
});

frameRadius.addEventListener('input', () => {
  frameState.radius = Number(frameRadius.value);
  frameRadiusVal.textContent = String(frameState.radius);
  markCustomPreset();
  renderCanvas();
});

frameBorder.addEventListener('input', () => {
  frameState.border = Number(frameBorder.value);
  frameBorderVal.textContent = String(frameState.border);
  markCustomPreset();
  renderCanvas();
});

// 3D Rotation
rotXInput.addEventListener('input', () => {
  frameState.rotX = Number(rotXInput.value);
  rotXVal.textContent = `${frameState.rotX}°`;
  if (frameState.bg === 'none' && frameState.padding === 0) {
    frameState.padding = 48;
    framePadding.value = '48';
    framePaddingVal.textContent = '48';
  }
  markCustomPreset();
  renderCanvas();
});

rotYInput.addEventListener('input', () => {
  frameState.rotY = Number(rotYInput.value);
  rotYVal.textContent = `${frameState.rotY}°`;
  if (frameState.bg === 'none' && frameState.padding === 0) {
    frameState.padding = 48;
    framePadding.value = '48';
    framePaddingVal.textContent = '48';
  }
  markCustomPreset();
  renderCanvas();
});

rotZInput.addEventListener('input', () => {
  frameState.rotZ = Number(rotZInput.value);
  rotZVal.textContent = `${frameState.rotZ}°`;
  if (frameState.bg === 'none' && frameState.padding === 0) {
    frameState.padding = 48;
    framePadding.value = '48';
    framePaddingVal.textContent = '48';
  }
  markCustomPreset();
  renderCanvas();
});

btnResetRot.addEventListener('click', () => {
  frameState.rotX = 0;
  frameState.rotY = 0;
  frameState.rotZ = 0;
  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
});

watermarkText.addEventListener('input', () => {
  frameState.watermark = watermarkText.value;
  if (frameState.watermark && frameState.bg === 'none') {
    frameState.bg = 'slate';
    frameState.padding = Math.max(40, frameState.padding);
    syncControlsFromState();
  }
  renderCanvas();
});

// ==================== 3D Gizmo & In-Image Annotations ====================

function setCanvasMode(mode) {
  canvasMode = mode;
  toolPan.className = `btn ${mode === 'pan' ? 'btn-primary' : 'btn-outline-secondary'}`;
  toolGizmo.className = `btn ${mode === 'gizmo' ? 'btn-primary' : 'btn-outline-secondary'}`;
  toolEdit.className = `btn ${mode === 'edit' ? 'btn-primary' : 'btn-outline-secondary'}`;

  canvasStage.classList.toggle('mode-gizmo', mode === 'gizmo');
  canvasStage.classList.toggle('mode-edit', mode === 'edit');
  gizmoOverlay.classList.toggle('d-none', mode !== 'gizmo');
  annotateBar.classList.toggle('d-none', mode !== 'edit');

  if (mode === 'gizmo') {
    renderGizmo();
  }
}

function getGizmoCenterOnStage() {
  if (!lastLayout) {
    return { x: canvasStage.clientWidth / 2, y: canvasStage.clientHeight / 2 };
  }
  return {
    x: panX + lastLayout.centerX * zoomLevel,
    y: panY + lastLayout.centerY * zoomLevel
  };
}

function renderGizmo() {
  if (canvasMode !== 'gizmo' || !sourceImg) {
    gizmoOverlay.innerHTML = '';
    return;
  }

  const { x: cx, y: cy } = getGizmoCenterOnStage();
  const rx = (frameState.rotX * Math.PI) / 180;
  const ry = (frameState.rotY * Math.PI) / 180;
  const rz = (frameState.rotZ * Math.PI) / 180;

  // Project 3D axis tips for live visual orientation
  const axisLen = 58;
  const projAxis = (ax, ay, az) => {
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const y1 = ay * cosX - az * sinX;
    const z1 = ay * sinX + az * cosX;
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const x2 = ax * cosY + z1 * sinY;
    const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
    const x3 = x2 * cosZ - y1 * sinZ;
    const y3 = x2 * sinZ + y1 * cosZ;
    return { x: cx + x3, y: cy + y3 };
  };

  const pX = projAxis(axisLen, 0, 0);
  const pY = projAxis(0, axisLen, 0);
  const pZ = projAxis(0, 0, axisLen);

  const zRingR = 78;
  const zKnobAngle = rz - Math.PI / 2;
  const zKnobX = cx + Math.cos(zKnobAngle) * zRingR;
  const zKnobY = cy + Math.sin(zKnobAngle) * zRingR;

  const yKnobX = cx + Math.sin(ry) * 140;
  const yKnobY = cy;
  const xKnobX = cx;
  const xKnobY = cy - Math.sin(rx) * 140;

  gizmoOverlay.innerHTML = `
    <g>
      <!-- Outer Z Roll Ring (Blue) -->
      <circle class="gizmo-handle" data-axis="z" cx="${cx}" cy="${cy}" r="${zRingR}"
        fill="none" stroke="rgba(59,130,246,0.55)" stroke-width="4" stroke-dasharray="6 4"/>
      <circle class="gizmo-handle" data-axis="z" cx="${zKnobX}" cy="${zKnobY}" r="8"
        fill="#3b82f6" stroke="#ffffff" stroke-width="2"/>

      <!-- Y Yaw Guide & Handle (Green) -->
      <line x1="${cx - 72}" y1="${cy}" x2="${cx + 72}" y2="${cy}"
        stroke="rgba(34,197,94,0.45)" stroke-width="2"/>
      <circle class="gizmo-handle" data-axis="y" cx="${yKnobX}" cy="${yKnobY}" r="8"
        fill="#22c55e" stroke="#ffffff" stroke-width="2" style="cursor: ew-resize;"/>

      <!-- X Pitch Guide & Handle (Red) -->
      <line x1="${cx}" y1="${cy - 72}" x2="${cx}" y2="${cy + 72}"
        stroke="rgba(239,68,68,0.45)" stroke-width="2"/>
      <circle class="gizmo-handle" data-axis="x" cx="${xKnobX}" cy="${xKnobY}" r="8"
        fill="#ef4444" stroke="#ffffff" stroke-width="2" style="cursor: ns-resize;"/>

      <!-- Live 3D Triad Vectors -->
      <line x1="${cx}" y1="${cy}" x2="${pX.x}" y2="${pX.y}" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${pY.x}" y2="${pY.y}" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${pZ.x}" y2="${pZ.y}" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/>

      <!-- Center Free-Orbit Trackball -->
      <circle class="gizmo-handle" data-axis="trackball" cx="${cx}" cy="${cy}" r="16"
        fill="rgba(255,255,255,0.18)" stroke="#ffffff" stroke-width="2" style="cursor: move;"/>

      <!-- Live Angle Badge -->
      <rect x="${cx - 84}" y="${cy + zRingR + 14}" width="168" height="24" rx="6"
        fill="rgba(15,23,42,0.88)" stroke="rgba(255,255,255,0.18)"/>
      <text x="${cx}" y="${cy + zRingR + 30}" text-anchor="middle"
        fill="#f8fafc" font-size="11" font-family="ui-monospace, SFMono-Regular, monospace">
        X:${frameState.rotX}°  Y:${frameState.rotY}°  Z:${frameState.rotZ}°
      </text>
    </g>
  `;
}

gizmoOverlay.addEventListener('mousedown', (e) => {
  const handle = e.target.closest('[data-axis]');
  if (!handle) return;
  e.preventDefault();
  e.stopPropagation();

  const axis = handle.dataset.axis;
  const stageRect = canvasStage.getBoundingClientRect();
  const { x: cx, y: cy } = getGizmoCenterOnStage();
  const mx = e.clientX - stageRect.left;
  const my = e.clientY - stageRect.top;

  gizmoDrag = {
    axis,
    startX: e.clientX,
    startY: e.clientY,
    startRotX: frameState.rotX,
    startRotY: frameState.rotY,
    startRotZ: frameState.rotZ,
    startAngle: Math.atan2(my - cy, mx - cx),
    cx,
    cy
  };
});

function handleGizmoMove(e) {
  if (!gizmoDrag) return;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)));
  const dx = e.clientX - gizmoDrag.startX;
  const dy = e.clientY - gizmoDrag.startY;

  if (frameState.bg === 'none' && frameState.padding === 0) {
    frameState.padding = 48;
  }

  if (gizmoDrag.axis === 'x') {
    frameState.rotX = clamp(gizmoDrag.startRotX - dy * 0.28, -25, 25);
  } else if (gizmoDrag.axis === 'y') {
    frameState.rotY = clamp(gizmoDrag.startRotY + dx * 0.28, -25, 25);
  } else if (gizmoDrag.axis === 'z') {
    const stageRect = canvasStage.getBoundingClientRect();
    const mx = e.clientX - stageRect.left;
    const my = e.clientY - stageRect.top;
    const curAngle = Math.atan2(my - gizmoDrag.cy, mx - gizmoDrag.cx);
    let delta = ((curAngle - gizmoDrag.startAngle) * 180) / Math.PI;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    frameState.rotZ = clamp(gizmoDrag.startRotZ + delta, -20, 20);
  } else if (gizmoDrag.axis === 'trackball') {
    frameState.rotY = clamp(gizmoDrag.startRotY + dx * 0.25, -25, 25);
    frameState.rotX = clamp(gizmoDrag.startRotX - dy * 0.25, -25, 25);
  }

  markCustomPreset();
  syncControlsFromState();
  renderCanvas();
  renderGizmo();
}

function unprojectClientToImage(clientX, clientY) {
  if (!lastLayout || !sourceImg) return null;
  const stageRect = canvasStage.getBoundingClientRect();
  const ex = (clientX - stageRect.left - panX) / zoomLevel;
  const ey = (clientY - stageRect.top - panY) / zoomLevel;

  const px = ex - lastLayout.centerX;
  const py = ey - lastLayout.centerY;

  const { rx, ry, rz, focal, cardW, cardH, imgOffsetX, imgOffsetY } = lastLayout;

  // Build 3x3 rotation matrix R = Rz * Ry * Rx columns for local (cx, cy, 0)
  const cosX = Math.cos(rx), sinX = Math.sin(rx);
  const cosY = Math.cos(ry), sinY = Math.sin(ry);
  const cosZ = Math.cos(rz), sinZ = Math.sin(rz);

  const r00 = cosY * cosZ;
  const r10 = cosY * sinZ;
  const r20 = -sinY;

  const r01 = sinX * sinY * cosZ - cosX * sinZ;
  const r11 = sinX * sinY * sinZ + cosX * cosZ;
  const r21 = sinX * cosY;

  // Solve 2x2 linear system for card-local (cx, cy)
  const a11 = px * r20 - focal * r00;
  const a12 = px * r21 - focal * r01;
  const b1 = -px * focal;

  const a21 = py * r20 - focal * r10;
  const a22 = py * r21 - focal * r11;
  const b2 = -py * focal;

  const det = a11 * a22 - a12 * a21;
  if (Math.abs(det) < 1e-6) return null;

  const cx = (b1 * a22 - a12 * b2) / det;
  const cy = (a11 * b2 - b1 * a21) / det;

  const cardLocalX = cx + cardW / 2;
  const cardLocalY = cy + cardH / 2;

  return {
    x: cardLocalX - imgOffsetX,
    y: cardLocalY - imgOffsetY
  };
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function getAnnotationBounds(item) {
  if (item.type === 'pen' && item.points?.length) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of item.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }
  if (item.type === 'text' && item.text) {
    const fontSize = Math.max(14, Math.round(item.size * 5));
    const estW = item.text.length * fontSize * 0.62;
    return { x: item.x1, y: item.y1, w: estW, h: fontSize * 1.15 };
  }
  const minX = Math.min(item.x1, item.x2);
  const minY = Math.min(item.y1, item.y2);
  return { x: minX, y: minY, w: Math.abs(item.x2 - item.x1), h: Math.abs(item.y2 - item.y1) };
}

function hitTestAnnotation(px, py) {
  const pad = Math.max(12, 12 * (captureData?.effectiveDpr || 1));
  for (let i = annotations.length - 1; i >= 0; i--) {
    const item = annotations[i];
    if (item.type === 'arrow') {
      if (distToSegment(px, py, item.x1, item.y1, item.x2, item.y2) <= pad) return i;
    } else if (item.type === 'pen' && item.points?.length > 1) {
      for (let j = 1; j < item.points.length; j++) {
        const a = item.points[j - 1];
        const b = item.points[j];
        if (distToSegment(px, py, a.x, a.y, b.x, b.y) <= pad) return i;
      }
    } else {
      const b = getAnnotationBounds(item);
      if (px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad) {
        return i;
      }
    }
  }
  return -1;
}

function drawAnnotationsOnImage(actx, dprScale) {
  const list = draftAnnotation ? [...annotations, draftAnnotation] : annotations;
  list.forEach((item, idx) => {
    actx.save();
    if (item.type === 'blur') {
      const rx = Math.max(0, Math.min(item.x1, item.x2));
      const ry = Math.max(0, Math.min(item.y1, item.y2));
      const rw = Math.min(sourceImg.naturalWidth - rx, Math.abs(item.x2 - item.x1));
      const rh = Math.min(sourceImg.naturalHeight - ry, Math.abs(item.y2 - item.y1));
      if (rw >= 4 && rh >= 4) {
        const block = Math.max(8, Math.round(item.size * 3.5));
        const smallW = Math.max(1, Math.round(rw / block));
        const smallH = Math.max(1, Math.round(rh / block));
        const tmp = document.createElement('canvas');
        tmp.width = smallW;
        tmp.height = smallH;
        const tctx = tmp.getContext('2d');
        tctx.drawImage(sourceImg, rx, ry, rw, rh, 0, 0, smallW, smallH);
        actx.imageSmoothingEnabled = false;
        actx.drawImage(tmp, 0, 0, smallW, smallH, rx, ry, rw, rh);
        actx.imageSmoothingEnabled = true;
      }
    } else if (item.type === 'rect') {
      const rx = Math.min(item.x1, item.x2);
      const ry = Math.min(item.y1, item.y2);
      const rw = Math.abs(item.x2 - item.x1);
      const rh = Math.abs(item.y2 - item.y1);
      actx.strokeStyle = item.color;
      actx.lineWidth = item.size;
      drawRoundedRectPath(actx, rx, ry, rw, rh, Math.round(6 * dprScale));
      actx.stroke();
    } else if (item.type === 'arrow') {
      const dx = item.x2 - item.x1;
      const dy = item.y2 - item.y1;
      const angle = Math.atan2(dy, dx);
      const headLen = Math.max(14, item.size * 4.2);

      actx.strokeStyle = item.color;
      actx.fillStyle = item.color;
      actx.lineWidth = item.size;
      actx.lineCap = 'round';

      actx.beginPath();
      actx.moveTo(item.x1, item.y1);
      actx.lineTo(item.x2 - Math.cos(angle) * (headLen * 0.5), item.y2 - Math.sin(angle) * (headLen * 0.5));
      actx.stroke();

      actx.beginPath();
      actx.moveTo(item.x2, item.y2);
      actx.lineTo(item.x2 - headLen * Math.cos(angle - Math.PI / 6), item.y2 - headLen * Math.sin(angle - Math.PI / 6));
      actx.lineTo(item.x2 - headLen * Math.cos(angle + Math.PI / 6), item.y2 - headLen * Math.sin(angle + Math.PI / 6));
      actx.closePath();
      actx.fill();
    } else if (item.type === 'pen' && item.points?.length > 1) {
      actx.strokeStyle = item.color;
      actx.lineWidth = item.size;
      actx.lineCap = 'round';
      actx.lineJoin = 'round';
      actx.beginPath();
      actx.moveTo(item.points[0].x, item.points[0].y);
      for (let i = 1; i < item.points.length; i++) {
        actx.lineTo(item.points[i].x, item.points[i].y);
      }
      actx.stroke();
    } else if (item.type === 'text' && item.text) {
      const fontSize = Math.max(14, Math.round(item.size * 5));
      actx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      actx.textBaseline = 'top';
      actx.lineWidth = Math.max(2, Math.round(fontSize * 0.14));
      actx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      actx.strokeText(item.text, item.x1, item.y1);
      actx.fillStyle = item.color;
      actx.fillText(item.text, item.x1, item.y1);
    }
    actx.restore();

    if (canvasMode === 'edit' && activeAnnotateTool === 'select' && idx === selectedAnnotationIndex && !draftAnnotation) {
      const b = getAnnotationBounds(item);
      const selPad = Math.round(6 * dprScale);
      actx.save();
      actx.strokeStyle = '#38bdf8';
      actx.lineWidth = Math.max(1.5, 1.5 * dprScale);
      actx.setLineDash([Math.round(6 * dprScale), Math.round(4 * dprScale)]);
      actx.strokeRect(b.x - selPad, b.y - selPad, b.w + selPad * 2, b.h + selPad * 2);
      actx.restore();
    }
  });
}

function spawnInlineTextEditor(clientX, clientY, imgX, imgY) {
  if (activeTextInput) activeTextInput.remove();
  const stageRect = canvasStage.getBoundingClientRect();
  const left = Math.max(8, Math.min(stageRect.width - 210, clientX - stageRect.left));
  const top = Math.max(8, Math.min(stageRect.height - 80, clientY - stageRect.top));
  const createdAt = Date.now();
  let committed = false;

  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Type & press Enter…';
  input.className = 'cs-inline-text position-absolute';
  input.style.cssText = `left: ${left}px; top: ${top}px; z-index: 20;`;
  canvasStage.appendChild(input);
  activeTextInput = input;

  requestAnimationFrame(() => input.focus());

  const stop = (ev) => ev.stopPropagation();
  input.addEventListener('mousedown', stop);
  input.addEventListener('mouseup', stop);
  input.addEventListener('click', stop);

  const commit = () => {
    if (committed) return;
    committed = true;
    const val = input.value.trim();
    if (val) {
      const dprScale = captureData?.effectiveDpr || 1;
      annotations.push({
        type: 'text',
        color: annotateColor.value,
        size: Number(annotateSize.value) * dprScale,
        x1: imgX,
        y1: imgY,
        x2: imgX,
        y2: imgY,
        text: val
      });
      renderCanvas();
    }
    input.remove();
    if (activeTextInput === input) activeTextInput = null;
  };

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      commit();
    } else if (ev.key === 'Escape') {
      committed = true;
      input.remove();
      if (activeTextInput === input) activeTextInput = null;
    }
  });
  input.addEventListener('blur', () => {
    if (Date.now() - createdAt < 180) {
      requestAnimationFrame(() => input.focus());
      return;
    }
    commit();
  });
}

toolPan.addEventListener('click', () => setCanvasMode('pan'));
toolGizmo.addEventListener('click', () => setCanvasMode('gizmo'));
toolEdit.addEventListener('click', () => setCanvasMode('edit'));

annotateToolGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tool]');
  if (!btn) return;
  activeAnnotateTool = btn.dataset.tool;
  annotateToolGroup.querySelectorAll('button[data-tool]').forEach((b) => {
    b.className = `btn btn-sm annotate-tool-btn ${b.dataset.tool === activeAnnotateTool ? 'btn-primary' : 'btn-outline-secondary'}`;
  });
});

annotateUndo.addEventListener('click', () => {
  if (annotations.length > 0) {
    annotations.pop();
    renderCanvas();
  }
});

annotateClear.addEventListener('click', () => {
  annotations = [];
  renderCanvas();
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.code === 'Space') {
    spaceHeld = true;
    canvasStage.style.cursor = 'grab';
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && canvasMode === 'edit') {
    e.preventDefault();
    if (annotations.length > 0) {
      annotations.pop();
      selectedAnnotationIndex = -1;
      renderCanvas();
    }
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && canvasMode === 'edit' && selectedAnnotationIndex !== -1) {
    e.preventDefault();
    annotations.splice(selectedAnnotationIndex, 1);
    selectedAnnotationIndex = -1;
    renderCanvas();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    spaceHeld = false;
    canvasStage.style.cursor = '';
  }
});

// History
historyGrid.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;
  const recentCaptures = await getAllCapturesFromDb();
  const item = recentCaptures.find((c) => c.id === id);

  if (action === 'open' && item?.dataUrl) {
    loadCaptureIntoStudio(item);
    switchTab('studio');
  } else if (action === 'save' && (item?.dataUrl || item?.thumbnail)) {
    await chrome.downloads.download({
      url: item.dataUrl || item.thumbnail,
      filename: buildFilename(item),
      saveAs: true
    });
  } else if (action === 'delete') {
    await deleteCaptureFromDb(id);
    renderHistory();
  }
});

btnClearHistory.addEventListener('click', async () => {
  await clearCapturesFromDb();
  renderHistory();
});

btnCopy.addEventListener('click', copyToClipboard);
btnDownload.addEventListener('click', downloadImage);

init();
