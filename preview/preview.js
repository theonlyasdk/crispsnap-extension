import {
  clearCapturesFromDb,
  deleteCaptureFromDb,
  getAllCapturesFromDb,
  getCaptureFromDb,
  getLatestCaptureFromDb,
  saveCaptureToDb
} from '../shared/capture-db.js';
import { initTooltips } from '../shared/tooltips.js';
import { initCustomSelects, syncAllCustomSelects } from '../shared/custom-select.js';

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
const toolCrop = document.getElementById('tool-crop');
const toolEdit = document.getElementById('tool-edit');
const gizmoOverlay = document.getElementById('gizmo-overlay');
const cropOverlay = document.getElementById('crop-overlay');
const cropRectEl = document.getElementById('crop-rect');
const cropBar = document.getElementById('crop-bar');
const cropSizeReadout = document.getElementById('crop-size-readout');
const btnApplyCrop = document.getElementById('btn-apply-crop');
const btnResetCrop = document.getElementById('btn-reset-crop');
const btnCancelCrop = document.getElementById('btn-cancel-crop');
const cropRatioGroup = document.getElementById('crop-ratio-group');
const btnStudioUndo = document.getElementById('btn-studio-undo');
const btnStudioRedo = document.getElementById('btn-studio-redo');
const btnUploadBg = document.getElementById('btn-upload-bg');
const bgImageInput = document.getElementById('bg-image-input');
const customBgRow = document.getElementById('custom-bg-row');
const customBgName = document.getElementById('custom-bg-name');
const btnClearCustomBg = document.getElementById('btn-clear-custom-bg');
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
const btnEditCaption = document.getElementById('btn-edit-caption');
const captionDialogScrim = document.getElementById('caption-dialog-scrim');
const btnCloseCaptionDialog = document.getElementById('btn-close-caption-dialog');
const btnResetCaption = document.getElementById('btn-reset-caption');
const btnDoneCaption = document.getElementById('btn-done-caption');
const capText = document.getElementById('cap-text');
const capSubtitle = document.getElementById('cap-subtitle');
const capPosGrid = document.getElementById('cap-pos-grid');
const capSize = document.getElementById('cap-size');
const capSizeVal = document.getElementById('cap-size-val');
const capOffset = document.getElementById('cap-offset');
const capOffsetVal = document.getElementById('cap-offset-val');
const capWeightGroup = document.getElementById('cap-weight-group');
const capColor = document.getElementById('cap-color');
const capColorAuto = document.getElementById('cap-color-auto');
const capOpacity = document.getElementById('cap-opacity');
const capOpacityVal = document.getElementById('cap-opacity-val');
const capBgToggle = document.getElementById('cap-bg-toggle');
const capBgColorRow = document.getElementById('cap-bg-color-row');
const capBgColor = document.getElementById('cap-bg-color');

const btnOpenCredits = document.getElementById('btn-open-credits');
const creditsDialogScrim = document.getElementById('credits-dialog-scrim');
const btnCloseCreditsDialog = document.getElementById('btn-close-credits-dialog');
const btnDoneCredits = document.getElementById('btn-done-credits');
const creditsVersion = document.getElementById('credits-version');

const historyGrid = document.getElementById('history-grid');
const historyEmpty = document.getElementById('history-empty');

const toastEl = document.getElementById('studio-toast');
const toastBody = document.getElementById('studio-toast-body');
let toastTimer = null;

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
  watermark: '',
  captionSubtitle: '',
  captionPos: 'bottom-center',
  captionSize: 13,
  captionWeight: 700,
  captionColor: 'auto',
  captionOpacity: 80,
  captionOffset: 16,
  captionBg: false,
  captionBgColor: '#0f172a'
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
  },
  'editorial-paper': {
    ...DEFAULT_FRAME,
    preset: 'editorial-paper',
    bg: 'soft',
    noise: 0,
    chrome: 'mac-light',
    aspect: '4:5',
    padding: 96,
    radius: 12,
    border: 1,
    shadow: 'soft'
  },
  'cyber-desk': {
    ...DEFAULT_FRAME,
    preset: 'cyber-desk',
    bg: 'carbon',
    angle: 225,
    noise: 15,
    chrome: 'win-dark',
    aspect: '16:9',
    padding: 80,
    radius: 10,
    rotX: 10,
    rotY: 14,
    rotZ: -3,
    border: 1,
    shadow: 'ambient'
  },
  'pastel-dream': {
    ...DEFAULT_FRAME,
    preset: 'pastel-dream',
    bg: 'peach',
    angle: 60,
    noise: 5,
    chrome: 'glass',
    padding: 88,
    radius: 22,
    rotX: 4,
    rotY: -6,
    border: 1,
    shadow: 'soft'
  },
  'keynote-stage': {
    ...DEFAULT_FRAME,
    preset: 'keynote-stage',
    bg: 'slate',
    noise: 0,
    chrome: 'dark-bezel',
    aspect: '16:9',
    padding: 96,
    radius: 20,
    rotX: 12,
    border: 1,
    shadow: 'deep'
  },
  'square-post': {
    ...DEFAULT_FRAME,
    preset: 'square-post',
    bg: 'lavender',
    angle: 45,
    noise: 10,
    chrome: 'safari-dark',
    aspect: '1:1',
    padding: 72,
    radius: 14,
    border: 1,
    shadow: 'deep'
  },
  'story-card': {
    ...DEFAULT_FRAME,
    preset: 'story-card',
    bg: 'aurora',
    angle: 180,
    noise: 10,
    chrome: 'arc-frame',
    aspect: '9:16',
    padding: 56,
    radius: 20,
    border: 1,
    shadow: 'ambient'
  },
  'ember-tilt': {
    ...DEFAULT_FRAME,
    preset: 'ember-tilt',
    bg: 'gold',
    angle: 120,
    noise: 15,
    chrome: 'mac-dark',
    padding: 80,
    radius: 16,
    rotX: -8,
    rotY: -12,
    rotZ: 4,
    border: 1,
    shadow: 'deep'
  },
  'studio-blur': {
    ...DEFAULT_FRAME,
    preset: 'studio-blur',
    bg: 'blur-img',
    blurRadius: 64,
    bgImgZoom: 220,
    noise: 10,
    chrome: 'arc-frame',
    padding: 88,
    radius: 22,
    rotX: 6,
    rotY: 8,
    border: 1,
    shadow: 'ambient'
  },
  'archive-card': {
    ...DEFAULT_FRAME,
    preset: 'archive-card',
    bg: 'custom',
    customColor: '#efe6d5',
    noise: 10,
    chrome: 'none',
    aspect: '4:3',
    padding: 88,
    radius: 16,
    rotZ: 2,
    border: 4,
    shadow: 'ambient'
  },
  'polaroid-white': {
    ...DEFAULT_FRAME,
    preset: 'polaroid-white',
    bg: 'white',
    noise: 0,
    chrome: 'none',
    padding: 104,
    radius: 4,
    rotZ: -1,
    border: 1,
    shadow: 'soft'
  }
};

// Vibrant blurred multi-orb mesh backdrops
// Each orb uses normalized coordinates rotated around (0.5, 0.5) by frameState.angle
const ORB_BACKDROPS = {
  carbon: {
    base: '#0f2033',
    orbs: [
      { x: 0.22, y: 0.28, r: 0.62, color: '#1e6091', alpha: 0.95 },
      { x: 0.78, y: 0.72, r: 0.58, color: '#184e77', alpha: 0.92 },
      { x: 0.66, y: 0.18, r: 0.44, color: '#38a3a5', alpha: 0.80 },
      { x: 0.20, y: 0.82, r: 0.40, color: '#1a759f', alpha: 0.85 }
    ]
  },
  indigo: {
    base: '#0047ff',
    orbs: [
      { x: 0.20, y: 0.22, r: 0.66, color: '#0066ff', alpha: 1.0 },
      { x: 0.80, y: 0.76, r: 0.64, color: '#00e5ff', alpha: 0.95 },
      { x: 0.76, y: 0.20, r: 0.48, color: '#38bdf8', alpha: 0.88 },
      { x: 0.24, y: 0.80, r: 0.50, color: '#2563eb', alpha: 0.92 }
    ]
  },
  aurora: {
    base: '#2b1392',
    orbs: [
      { x: 0.18, y: 0.24, r: 0.64, color: '#00f5d4', alpha: 0.96 },
      { x: 0.82, y: 0.26, r: 0.60, color: '#ff2e93', alpha: 0.94 },
      { x: 0.52, y: 0.82, r: 0.66, color: '#6c5ce7', alpha: 0.95 },
      { x: 0.22, y: 0.78, r: 0.46, color: '#00bbf9', alpha: 0.85 }
    ]
  },
  sunset: {
    base: '#ff3b6b',
    orbs: [
      { x: 0.20, y: 0.24, r: 0.66, color: '#ff7b00', alpha: 1.0 },
      { x: 0.80, y: 0.72, r: 0.64, color: '#ff006e', alpha: 0.96 },
      { x: 0.74, y: 0.20, r: 0.50, color: '#ffd60a', alpha: 0.90 },
      { x: 0.22, y: 0.82, r: 0.52, color: '#ff5400', alpha: 0.90 }
    ]
  },
  emerald: {
    base: '#007a5e',
    orbs: [
      { x: 0.20, y: 0.24, r: 0.64, color: '#00f59b', alpha: 0.96 },
      { x: 0.80, y: 0.74, r: 0.62, color: '#00b4d8', alpha: 0.95 },
      { x: 0.72, y: 0.20, r: 0.48, color: '#72efdd', alpha: 0.85 },
      { x: 0.22, y: 0.80, r: 0.52, color: '#00a896', alpha: 0.90 }
    ]
  },
  peach: {
    base: '#ff9e7d',
    orbs: [
      { x: 0.20, y: 0.24, r: 0.64, color: '#ff6f61', alpha: 0.96 },
      { x: 0.80, y: 0.28, r: 0.60, color: '#ff8fab', alpha: 0.92 },
      { x: 0.50, y: 0.82, r: 0.64, color: '#ffd166', alpha: 0.96 },
      { x: 0.18, y: 0.78, r: 0.48, color: '#ffb703', alpha: 0.86 }
    ]
  },
  lavender: {
    base: '#6a00f4',
    orbs: [
      { x: 0.22, y: 0.26, r: 0.64, color: '#b5179e', alpha: 0.96 },
      { x: 0.80, y: 0.70, r: 0.64, color: '#4361ee', alpha: 0.95 },
      { x: 0.74, y: 0.20, r: 0.48, color: '#ff49db', alpha: 0.92 },
      { x: 0.20, y: 0.82, r: 0.50, color: '#7209b7', alpha: 0.95 }
    ]
  },
  gold: {
    base: '#d9480f',
    orbs: [
      { x: 0.22, y: 0.22, r: 0.66, color: '#ffbe0b', alpha: 1.0 },
      { x: 0.80, y: 0.74, r: 0.62, color: '#ff0038', alpha: 0.96 },
      { x: 0.74, y: 0.24, r: 0.50, color: '#ffea00', alpha: 0.88 },
      { x: 0.22, y: 0.80, r: 0.50, color: '#fb5607', alpha: 0.92 }
    ]
  },
  cobalt: {
    base: '#0050d4',
    orbs: [
      { x: 0.24, y: 0.28, r: 0.62, color: '#00c6ff', alpha: 0.98 },
      { x: 0.78, y: 0.68, r: 0.62, color: '#00e6a8', alpha: 0.94 },
      { x: 0.64, y: 0.20, r: 0.42, color: '#70f3ff', alpha: 0.86 },
      { x: 0.26, y: 0.80, r: 0.48, color: '#0072ff', alpha: 0.92 }
    ]
  },
  moss: {
    base: '#15803d',
    orbs: [
      { x: 0.20, y: 0.26, r: 0.64, color: '#84cc16', alpha: 0.96 },
      { x: 0.80, y: 0.72, r: 0.62, color: '#facc15', alpha: 0.92 },
      { x: 0.72, y: 0.22, r: 0.48, color: '#22c55e', alpha: 0.92 },
      { x: 0.22, y: 0.80, r: 0.52, color: '#00c853', alpha: 0.94 }
    ]
  }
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
let cropRect = null; // { x, y, width, height } in sourceImg px
let cropDrag = null; // { type: 'move' | 'nw' | 'n' | 'ne' | 'w' | 'e' | 'sw' | 's' | 'se', startX, startY, orig }
let cropAspectLock = 'free'; // 'free' | '16:9' | '4:3' | '1:1' | '4:5' | '9:16'
let savedRotationBeforeCrop = null;
let originalDataUrl = null;
let customBgDataUrl = null;
let customBgImg = null;
let customBgLabel = 'Custom image';
let customPresets = {};
let undoStack = [];
let redoStack = [];
let isRestoringHistory = false;
let historyCommitTimer = null;
let lastCommittedSig = '';
let exportSizeTimer = null;
let exportSizeSeq = 0;

function updateMetaSummaryBase(sizeLabel = '…') {
  if (!captureData) return;
  const fmt = (captureData.format || 'png').toUpperCase();
  metaSummary.textContent = `${exportCanvas.width} × ${exportCanvas.height} px · ${captureData.effectiveDpr}x · ${fmt} · ${sizeLabel}`;
}

function scheduleExportSizeEstimate() {
  clearTimeout(exportSizeTimer);
  const seq = ++exportSizeSeq;
  updateMetaSummaryBase('…');
  exportSizeTimer = setTimeout(() => {
    if (!captureData || !exportCanvas.width || !exportCanvas.height) return;
    const format = captureData.format || 'png';
    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    exportCanvas.toBlob((blob) => {
      if (seq !== exportSizeSeq || !blob) return;
      updateMetaSummaryBase(formatBytes(blob.size));
    }, mime, 0.95);
  }, 180);
}
let persistTimer = null;
let isLoadingCapture = false;

function captureSnapshot() {
  if (!captureData) return null;
  return {
    frameState: structuredClone(frameState),
    annotations: structuredClone(annotations),
    dataUrl: captureData.dataUrl,
    pixelWidth: captureData.pixelWidth,
    pixelHeight: captureData.pixelHeight,
    customBgDataUrl,
    customBgLabel
  };
}

function snapshotSignature(snap) {
  if (!snap) return '';
  return JSON.stringify({
    f: snap.frameState,
    a: snap.annotations,
    d: snap.dataUrl?.length,
    w: snap.pixelWidth,
    h: snap.pixelHeight,
    b: snap.customBgDataUrl?.length || 0
  });
}

function updateUndoRedoButtons() {
  if (btnStudioUndo) btnStudioUndo.disabled = undoStack.length <= 1;
  if (btnStudioRedo) btnStudioRedo.disabled = redoStack.length === 0;
  if (annotateUndo) annotateUndo.disabled = undoStack.length <= 1;
}

function resetHistoryStack() {
  clearTimeout(historyCommitTimer);
  historyCommitTimer = null;
  const snap = captureSnapshot();
  undoStack = snap ? [snap] : [];
  redoStack = [];
  lastCommittedSig = snapshotSignature(snap);
  updateUndoRedoButtons();
}

function commitHistoryNow() {
  if (isLoadingCapture || isRestoringHistory || !captureData) return;
  clearTimeout(historyCommitTimer);
  historyCommitTimer = null;
  const snap = captureSnapshot();
  const sig = snapshotSignature(snap);
  if (!snap || sig === lastCommittedSig) return;
  undoStack.push(snap);
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  lastCommittedSig = sig;
  updateUndoRedoButtons();
}

function scheduleHistoryCommit() {
  if (isLoadingCapture || isRestoringHistory || !captureData) return;
  clearTimeout(historyCommitTimer);
  historyCommitTimer = setTimeout(commitHistoryNow, 260);
}

function applySnapshot(snap) {
  if (!snap) return;
  isRestoringHistory = true;
  clearTimeout(historyCommitTimer);
  historyCommitTimer = null;

  frameState = { ...DEFAULT_FRAME, ...structuredClone(snap.frameState) };
  annotations = structuredClone(snap.annotations || []);
  selectedAnnotationIndex = -1;
  customBgDataUrl = snap.customBgDataUrl || null;
  customBgLabel = snap.customBgLabel || 'Custom image';

  const needsSourceReload = captureData.dataUrl !== snap.dataUrl;
  captureData = {
    ...captureData,
    dataUrl: snap.dataUrl,
    pixelWidth: snap.pixelWidth,
    pixelHeight: snap.pixelHeight
  };
  btnResetCrop.disabled = (originalDataUrl || captureData.dataUrl) === captureData.dataUrl;

  const finish = () => {
    syncControlsFromState();
    renderCanvas();
    lastCommittedSig = snapshotSignature(snap);
    isRestoringHistory = false;
    updateUndoRedoButtons();
    persistEditorStateNow();
  };

  if (customBgDataUrl && (!customBgImg || customBgImg.src !== customBgDataUrl)) {
    const bgImg = new Image();
    bgImg.onload = () => {
      customBgImg = bgImg;
      if (!needsSourceReload) finish();
    };
    bgImg.src = customBgDataUrl;
  } else if (!customBgDataUrl) {
    customBgImg = null;
  }

  if (needsSourceReload) {
    const nextImg = new Image();
    nextImg.onload = () => {
      sourceImg = nextImg;
      zoomMode = 'fit';
      finish();
    };
    nextImg.src = snap.dataUrl;
  } else {
    finish();
  }
}

function performUndo() {
  commitHistoryNow();
  if (undoStack.length <= 1) return;
  const current = undoStack.pop();
  redoStack.push(current);
  const prev = undoStack[undoStack.length - 1];
  applySnapshot(prev);
}

function performRedo() {
  if (redoStack.length === 0) return;
  const next = redoStack.pop();
  undoStack.push(next);
  applySnapshot(next);
}

function buildPersistedCaptureRecord() {
  if (!captureData?.id) return null;
  return {
    ...captureData,
    originalDataUrl: originalDataUrl || captureData.dataUrl,
    customBgDataUrl: customBgDataUrl || null,
    customBgLabel: customBgLabel || 'Custom image',
    frameState: { ...frameState },
    annotations: structuredClone(annotations)
  };
}

async function persistEditorStateNow() {
  if (isLoadingCapture || !captureData?.id) return;
  clearTimeout(persistTimer);
  persistTimer = null;
  try {
    const record = buildPersistedCaptureRecord();
    if (record) {
      await saveCaptureToDb(record);
    }
    await chrome.storage.local.set({ lastOpenedCaptureId: captureData.id });
  } catch (err) {
    console.warn('CrispSnap persist error:', err);
  }
}

function schedulePersistEditorState() {
  if (isLoadingCapture || !captureData?.id) return;
  clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistEditorStateNow();
  }, 120);
}
let currentTheme = 'dark';

function showToast(msg, variant = 'success') {
  toastEl.className = `studio-toast${variant === 'danger' ? ' is-danger' : variant === 'warning' ? ' is-warning' : ''}`;
  toastBody.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('d-none');
  }, 2000);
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

  if (bg === 'custom-image' && customBgImg) {
    const dprScale = captureData?.effectiveDpr || 1;
    const blurPx = Math.round(frameState.blurRadius * dprScale);
    const zoomFactor = Math.max(1.0, frameState.bgImgZoom / 100);
    const coverScale = Math.max(w / customBgImg.naturalWidth, h / customBgImg.naturalHeight) * zoomFactor;
    const drawW = customBgImg.naturalWidth * coverScale + blurPx * 2;
    const drawH = customBgImg.naturalHeight * coverScale + blurPx * 2;
    const drawX = (w - drawW) / 2;
    const drawY = (h - drawH) / 2;

    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';
    if (blurPx > 0) targetCtx.filter = `blur(${blurPx}px)`;
    targetCtx.drawImage(customBgImg, drawX, drawY, drawW, drawH);
    targetCtx.restore();
  } else if (bg === 'blur-img' && sourceImg) {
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
    const def = ORB_BACKDROPS[bg] || ORB_BACKDROPS.indigo;

    // Render orbs on a compact offscreen buffer with true Gaussian blur + smooth
    // multi-stop falloff so there are zero hard circle edges or banding at any DPI.
    const maxSide = 320;
    const scale = Math.min(1, maxSide / Math.max(w, h));
    const bw = Math.max(64, Math.round(w * scale));
    const bh = Math.max(64, Math.round(h * scale));
    const buf = document.createElement('canvas');
    buf.width = bw;
    buf.height = bh;
    const bctx = buf.getContext('2d');

    bctx.fillStyle = def.base;
    bctx.fillRect(0, 0, bw, bh);

    const rotRad = ((frameState.angle - 135) * Math.PI) / 180;
    const cos = Math.cos(rotRad);
    const sin = Math.sin(rotRad);
    const size = Math.max(bw, bh);

    const hexToRgba = (hex, a) => {
      const m = hex.replace('#', '');
      const r = parseInt(m.slice(0, 2), 16);
      const g = parseInt(m.slice(2, 4), 16);
      const b = parseInt(m.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    };

    const orbLayer = document.createElement('canvas');
    orbLayer.width = bw;
    orbLayer.height = bh;
    const octx = orbLayer.getContext('2d');
    octx.fillStyle = def.base;
    octx.fillRect(0, 0, bw, bh);

    for (const orb of def.orbs) {
      const dx = orb.x - 0.5;
      const dy = orb.y - 0.5;
      const rx = 0.5 + dx * cos - dy * sin;
      const ry = 0.5 + dx * sin + dy * cos;

      const cx = rx * bw;
      const cy = ry * bh;
      const radius = orb.r * size * 1.18;

      const grad = octx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0.0, hexToRgba(orb.color, orb.alpha));
      grad.addColorStop(0.28, hexToRgba(orb.color, orb.alpha * 0.72));
      grad.addColorStop(0.55, hexToRgba(orb.color, orb.alpha * 0.32));
      grad.addColorStop(0.80, hexToRgba(orb.color, orb.alpha * 0.08));
      grad.addColorStop(1.0, hexToRgba(orb.color, 0));

      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(cx, cy, radius, 0, Math.PI * 2);
      octx.fill();
    }

    const blurAmt = Math.max(28, Math.round(Math.max(bw, bh) * 0.14));
    bctx.save();
    bctx.filter = `blur(${blurAmt}px) saturate(1.38) brightness(1.06)`;
    bctx.drawImage(orbLayer, 0, 0);
    bctx.restore();

    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';
    targetCtx.drawImage(buf, 0, 0, w, h);
    targetCtx.restore();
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

    const innerRad = Math.max(0, rad - bezelPad);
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
    const strokeRad = Math.max(0, rad - borderW / 2);
    drawRoundedRectPath(cctx, borderW / 2, borderW / 2, cardW - borderW, cardH - borderW, strokeRad);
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

  const hasCaption = Boolean(frameState.watermark.trim() || frameState.captionSubtitle.trim());
  const capExtra = frameState.captionSubtitle.trim() ? Math.round(frameState.captionSize * 1.3 * dprScale) : 0;
  const isTopCap = (frameState.captionPos || 'bottom-center').startsWith('top-');
  const watermarkReserve = hasCaption
    ? Math.round((frameState.captionSize * 1.8 + frameState.captionOffset * 0.6) * dprScale) + capExtra
    : 0;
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
  const centerY = isTopCap
    ? (exportCanvas.height + watermarkReserve) / 2 + offsetY
    : (exportCanvas.height - watermarkReserve) / 2 + offsetY;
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
  const sub = (frameState.captionSubtitle || '').trim();
  if (wm || sub) {
    ctx.save();
    const pos = frameState.captionPos || 'bottom-center';
    const isLightBg = frameState.bg === 'white' || frameState.bg === 'soft' || frameState.bg === 'peach' ||
      (frameState.bg === 'custom' && frameState.customColor === '#efe6d5');
    const resolvedColor = frameState.captionColor && frameState.captionColor !== 'auto'
      ? frameState.captionColor
      : (isLightBg ? '#111c22' : '#f8fafc');
    const mainPx = Math.round((frameState.captionSize || 13) * dprScale);
    const subPx = Math.round(Math.max(10, (frameState.captionSize || 13) - 2) * dprScale);
    const weight = frameState.captionWeight || 700;
    const margin = Math.round((frameState.captionOffset || 16) * dprScale);
    const gap = Math.round(4 * dprScale);

    ctx.font = `${weight} ${mainPx}px "DM Sans", system-ui, -apple-system, sans-serif`;
    const mainW = wm ? ctx.measureText(wm).width : 0;
    ctx.font = `400 ${subPx}px "DM Sans", system-ui, -apple-system, sans-serif`;
    const subW = sub ? ctx.measureText(sub).width : 0;

    const blockW = Math.max(mainW, subW);
    const blockH = (wm ? mainPx : 0) + (sub ? subPx : 0) + (wm && sub ? gap : 0);

    const align = pos.endsWith('-left') ? 'left' : pos.endsWith('-right') ? 'right' : 'center';
    const isTop = pos.startsWith('top-');

    const platePadX = frameState.captionBg ? Math.round(12 * dprScale) : 0;
    const platePadY = frameState.captionBg ? Math.round(6 * dprScale) : 0;

    let anchorX = exportCanvas.width / 2;
    if (align === 'left') anchorX = margin + platePadX;
    if (align === 'right') anchorX = exportCanvas.width - margin - platePadX;

    let topY = isTop
      ? margin + platePadY
      : exportCanvas.height - margin - platePadY - blockH;

    ctx.globalAlpha = Math.max(0.2, Math.min(1, (frameState.captionOpacity ?? 80) / 100));

    if (frameState.captionBg) {
      let plateX = anchorX - blockW / 2 - platePadX;
      if (align === 'left') plateX = anchorX - platePadX;
      if (align === 'right') plateX = anchorX - blockW - platePadX;
      ctx.fillStyle = frameState.captionBgColor || '#0f172a';
      drawRoundedRectPath(
        ctx,
        plateX,
        topY - platePadY,
        blockW + platePadX * 2,
        blockH + platePadY * 2,
        Math.round(8 * dprScale)
      );
      ctx.fill();
    }

    ctx.fillStyle = resolvedColor;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';

    let cursorY = topY;
    if (wm) {
      ctx.font = `${weight} ${mainPx}px "DM Sans", system-ui, -apple-system, sans-serif`;
      ctx.fillText(wm, anchorX, cursorY);
      cursorY += mainPx + gap;
    }
    if (sub) {
      ctx.font = `400 ${subPx}px "DM Sans", system-ui, -apple-system, sans-serif`;
      ctx.fillText(sub, anchorX, cursorY);
    }
    ctx.restore();
  }

  scheduleExportSizeEstimate();

  const isMac = frameState.chrome === 'mac-dark' || frameState.chrome === 'mac-light';
  const isSafari = frameState.chrome === 'safari-dark' || frameState.chrome === 'safari-light';
  const isWin = frameState.chrome === 'win-dark' || frameState.chrome === 'win-light';
  const isBezel = frameState.chrome === 'glass' || frameState.chrome === 'dark-bezel' || frameState.chrome === 'arc-frame';
  const titleBarH = isSafari ? Math.round(44 * dprScale) : isWin ? Math.round(32 * dprScale) : (isMac ? Math.round(36 * dprScale) : 0);
  const bezelPad = isBezel ? Math.round(14 * dprScale) : 0;

  let baseFitW = cardW + pad * 2;
  let baseFitH = cardH + pad * 2 + watermarkReserve;
  if (targetRatio) {
    const baseRatio = baseFitW / baseFitH;
    if (baseRatio < targetRatio) {
      baseFitW = Math.round(baseFitH * targetRatio);
    } else {
      baseFitH = Math.round(baseFitW / targetRatio);
    }
  }

  lastLayout = {
    cardW,
    cardH,
    baseFitW,
    baseFitH,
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
  if (canvasMode === 'crop') renderCropOverlay();
  schedulePersistEditorState();
  scheduleHistoryCommit();
}

function syncControlsFromState() {
  presetSelect.value = frameState.preset || 'custom';
  const isSavedCustom = Boolean(customPresets[frameState.preset]);
  btnDeletePreset.classList.toggle('d-none', !isSavedCustom);

  bgSwatches.querySelectorAll('.bg-swatch').forEach((s) => {
    s.classList.toggle('active', s.dataset.bg === frameState.bg);
  });
  bgCustomColor.value = frameState.customColor;

  const isBlurBg = frameState.bg === 'blur-img' || frameState.bg === 'custom-image';
  blurControls.classList.toggle('d-none', !isBlurBg);
  angleControl.classList.toggle('d-none', isBlurBg);
  if (customBgRow) {
    customBgRow.classList.toggle('d-none', frameState.bg !== 'custom-image' || !customBgDataUrl);
    if (customBgName) customBgName.textContent = customBgLabel || 'Custom image';
  }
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
  syncCaptionDialogControls();
  syncAllCustomSelects();
}

function syncCaptionDialogControls() {
  capText.value = frameState.watermark || '';
  capSubtitle.value = frameState.captionSubtitle || '';

  const pos = frameState.captionPos || 'bottom-center';
  capPosGrid.querySelectorAll('button[data-pos]').forEach((b) => {
    b.className = `cs-btn cs-btn-sm${b.dataset.pos === pos ? ' cs-btn-accent' : ''}`;
  });

  const sz = frameState.captionSize || 13;
  capSize.value = String(sz);
  capSizeVal.textContent = `${sz}px`;

  const off = frameState.captionOffset || 16;
  capOffset.value = String(off);
  capOffsetVal.textContent = `${off}px`;

  const wt = Number(frameState.captionWeight || 700);
  capWeightGroup.querySelectorAll('button[data-weight]').forEach((b) => {
    b.className = `cs-btn cs-btn-sm${Number(b.dataset.weight) === wt ? ' cs-btn-accent' : ''}`;
  });

  if (frameState.captionColor && frameState.captionColor !== 'auto') {
    capColor.value = frameState.captionColor;
    capColorAuto.className = 'cs-btn cs-btn-sm';
  } else {
    capColorAuto.className = 'cs-btn cs-btn-sm cs-btn-accent';
  }

  const op = frameState.captionOpacity ?? 80;
  capOpacity.value = String(op);
  capOpacityVal.textContent = `${op}%`;

  const showBg = Boolean(frameState.captionBg);
  capBgToggle.checked = showBg;
  capBgColorRow.classList.toggle('d-none', !showBg);
  capBgColor.value = frameState.captionBgColor || '#0f172a';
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
  // Fit against unrotated card dimensions so rotating X/Y/Z keeps visual scale steady
  const refW = lastLayout?.baseFitW || exportCanvas.width;
  const refH = lastLayout?.baseFitH || exportCanvas.height;
  return Math.min(1, availW / refW, availH / refH);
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

  btnZoomFit.className = `cs-btn cs-btn-sm${zoomMode === 'fit' ? ' cs-btn-accent' : ''}`;
  btnZoom100.className = `cs-btn cs-btn-sm cs-num${zoomMode === 'custom' && Math.abs(zoomLevel - 1) < 0.01 ? ' cs-btn-accent' : ''}`;

  if (canvasMode === 'gizmo') {
    renderGizmo();
  }
  if (canvasMode === 'crop') {
    renderCropOverlay();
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

  isLoadingCapture = true;
  captureData = capture;
  originalDataUrl = capture.originalDataUrl || capture.dataUrl;
  customBgDataUrl = capture.customBgDataUrl || null;
  customBgLabel = capture.customBgLabel || 'Custom image';
  customBgImg = null;
  if (customBgDataUrl) {
    const bgImg = new Image();
    bgImg.onload = () => {
      customBgImg = bgImg;
      renderCanvas();
    };
    bgImg.src = customBgDataUrl;
  }
  cropRect = null;
  cropDrag = null;
  savedRotationBeforeCrop = null;
  btnResetCrop.disabled = originalDataUrl === capture.dataUrl;
  annotations = Array.isArray(capture.annotations) ? structuredClone(capture.annotations) : [];
  draftAnnotation = null;
  frameState = capture.frameState
    ? { ...DEFAULT_FRAME, ...capture.frameState }
    : { ...DEFAULT_FRAME };
  syncControlsFromState();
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

  chrome.storage.local.set({ lastOpenedCaptureId: capture.id }).catch(() => {});

  sourceImg = new Image();
  sourceImg.onload = () => {
    zoomMode = 'fit';
    renderCanvas();
    isLoadingCapture = false;
    resetHistoryStack();
  };
  sourceImg.src = capture.dataUrl;
}

function switchTab(tab) {
  const isStudio = tab === 'studio';
  tabStudio.className = `cs-btn cs-btn-sm${isStudio ? ' cs-btn-accent' : ''}`;
  tabHistory.className = `cs-btn cs-btn-sm${!isStudio ? ' cs-btn-accent' : ''}`;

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
    const card = document.createElement('div');
    card.className = 'history-card';
    const label = item.selector || item.pageTitle || 'Capture';
    card.innerHTML = `
      <img src="${item.thumbnail || item.dataUrl || ''}" class="history-thumb" alt="Saved capture">
      <div class="history-meta">
        <div class="history-title" data-tooltip="${label}">${label}</div>
        <div class="history-sub cs-num">
          ${item.pixelWidth}×${item.pixelHeight} · ${item.effectiveDpr}x · ${formatTime(item.createdAt)}
        </div>
      </div>
      <div class="history-actions">
        <button type="button" class="cs-btn cs-btn-sm cs-btn-accent flex-1" data-action="open" data-id="${item.id}" data-tooltip="Open capture in Studio">Open</button>
        <button type="button" class="cs-btn cs-btn-sm" data-action="save" data-id="${item.id}" data-tooltip="Save image file">Save</button>
        <button type="button" class="cs-btn cs-btn-sm cs-btn-danger cs-btn-icon" data-action="delete" data-id="${item.id}" aria-label="Delete capture" data-tooltip="Delete from history">
          <svg class="cs-icon cs-icon-sm" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" aria-hidden="true">
            <line x1="64" y1="64" x2="192" y2="192"/>
            <line x1="192" y1="64" x2="64" y2="192"/>
          </svg>
        </button>
      </div>
    `;
    historyGrid.appendChild(card);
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
  initCustomSelects(document);
  initTooltips(document);
  const { settings, customPresets: savedPresets = {}, lastOpenedCaptureId } = await chrome.storage.local.get([
    'settings',
    'customPresets',
    'lastOpenedCaptureId'
  ]);
  applyTheme(settings?.theme || 'dark');
  customPresets = savedPresets || {};
  renderCustomPresetsDropdown();

  wireSelectArrows(presetSelect, presetPrev, presetNext);
  wireSelectArrows(chromeSelect, chromePrev, chromeNext);
  wireSelectArrows(aspectSelect, aspectPrev, aspectNext);
  wireSelectArrows(shadowSelect, shadowPrev, shadowNext);

  syncControlsFromState();
  const latest = (lastOpenedCaptureId ? await getCaptureFromDb(lastOpenedCaptureId) : null) || (await getLatestCaptureFromDb());
  loadCaptureIntoStudio(latest);

  window.addEventListener('pagehide', () => {
    if (persistTimer) persistEditorStateNow();
  });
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
  if (!sourceImg) return;

  // Middle mouse button pans in any tool mode
  if (e.button === 1) {
    e.preventDefault();
    isPanning = true;
    canvasStage.classList.add('is-panning');
    panStart = { x: e.clientX, y: e.clientY, panX, panY };
    return;
  }

  if (e.button !== 0) return;

  if (canvasMode === 'pan' || spaceHeld) {
    isPanning = true;
    canvasStage.classList.add('is-panning');
    panStart = { x: e.clientX, y: e.clientY, panX, panY };
    return;
  }

  if (canvasMode === 'crop') {
    if (e.target.closest('#crop-bar')) return;
    const handle = e.target.closest('.crop-handle');
    const insideRect = e.target.closest('#crop-rect');
    if (!cropRect || (!handle && !insideRect)) return;

    const pt = unprojectClientToImage(e.clientX, e.clientY);
    if (!pt) return;
    e.preventDefault();
    e.stopPropagation();

    cropDrag = {
      type: handle ? handle.dataset.handle : 'move',
      startX: pt.x,
      startY: pt.y,
      orig: { ...cropRect }
    };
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

    if (activeAnnotateTool === 'step') {
      const dprScale = captureData?.effectiveDpr || 1;
      const existingMax = annotations
        .filter((a) => a.type === 'step')
        .reduce((m, a) => Math.max(m, Number(a.stepNumber) || 0), 0);
      annotations.push({
        type: 'step',
        stepNumber: existingMax + 1,
        color: annotateColor.value,
        size: Number(annotateSize.value) * dprScale,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y
      });
      renderCanvas();
      commitHistoryNow();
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

canvasStage.addEventListener('auxclick', (e) => {
  if (e.button === 1) e.preventDefault();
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

  if (cropDrag && sourceImg) {
    const pt = unprojectClientToImage(e.clientX, e.clientY);
    if (!pt) return;
    const iw = sourceImg.naturalWidth;
    const ih = sourceImg.naturalHeight;
    const o = cropDrag.orig;
    const minSize = 24;

    if (cropDrag.type === 'move') {
      const dx = pt.x - cropDrag.startX;
      const dy = pt.y - cropDrag.startY;
      cropRect = {
        x: Math.max(0, Math.min(iw - o.width, o.x + dx)),
        y: Math.max(0, Math.min(ih - o.height, o.y + dy)),
        width: o.width,
        height: o.height
      };
    } else {
      const cx = Math.max(0, Math.min(iw, pt.x));
      const cy = Math.max(0, Math.min(ih, pt.y));
      let left = o.x;
      let top = o.y;
      let right = o.x + o.width;
      let bottom = o.y + o.height;
      const t = cropDrag.type;
      if (t.includes('w')) left = Math.max(0, Math.min(right - minSize, cx));
      if (t.includes('e')) right = Math.min(iw, Math.max(left + minSize, cx));
      if (t.includes('n')) top = Math.max(0, Math.min(bottom - minSize, cy));
      if (t.includes('s')) bottom = Math.min(ih, Math.max(top + minSize, cy));

      const lockedRatio = parseAspectRatio(cropAspectLock === 'free' ? null : cropAspectLock);
      if (lockedRatio) {
        let w = right - left;
        let h = bottom - top;
        const changingW = t.includes('w') || t.includes('e');
        const changingH = t.includes('n') || t.includes('s');

        if (changingW && !changingH) {
          h = w / lockedRatio;
          const cyMid = (o.y + o.y + o.height) / 2;
          top = Math.max(0, Math.min(ih - h, cyMid - h / 2));
          bottom = top + h;
          if (h > ih) {
            h = ih;
            top = 0;
            bottom = ih;
            w = h * lockedRatio;
            if (t.includes('w')) left = right - w;
            else right = left + w;
          }
        } else if (changingH && !changingW) {
          w = h * lockedRatio;
          const cxMid = (o.x + o.x + o.width) / 2;
          left = Math.max(0, Math.min(iw - w, cxMid - w / 2));
          right = left + w;
          if (w > iw) {
            w = iw;
            left = 0;
            right = iw;
            h = w / lockedRatio;
            if (t.includes('n')) top = bottom - h;
            else bottom = top + h;
          }
        } else {
          // Corner handle: fit dominant axis
          if (w / h > lockedRatio) {
            w = h * lockedRatio;
          } else {
            h = w / lockedRatio;
          }
          if (t.includes('w')) left = Math.max(0, right - w);
          else right = Math.min(iw, left + w);
          if (t.includes('n')) top = Math.max(0, bottom - h);
          else bottom = Math.min(ih, top + h);
        }
      }

      cropRect = { x: left, y: top, width: right - left, height: bottom - top };
    }
    renderCropOverlay();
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
  if (cropDrag) {
    cropDrag = null;
    renderCropOverlay();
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
  capText.value = watermarkText.value;
  if (frameState.watermark && frameState.bg === 'none') {
    frameState.bg = 'slate';
    frameState.padding = Math.max(40, frameState.padding);
    syncControlsFromState();
  }
  renderCanvas();
});

function openCreditsDialog() {
  try {
    const manifest = chrome.runtime.getManifest();
    if (manifest?.version) creditsVersion.textContent = `Version ${manifest.version}`;
  } catch {
    // keep fallback version text
  }
  creditsDialogScrim.classList.remove('d-none');
  btnDoneCredits.focus();
}

function closeCreditsDialog() {
  creditsDialogScrim.classList.add('d-none');
  btnOpenCredits.focus();
}

btnOpenCredits.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  openCreditsDialog();
});
btnOpenCredits.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openCreditsDialog();
  }
});
btnCloseCreditsDialog.addEventListener('click', closeCreditsDialog);
btnDoneCredits.addEventListener('click', closeCreditsDialog);
creditsDialogScrim.addEventListener('pointerdown', (e) => {
  if (e.target === creditsDialogScrim) closeCreditsDialog();
});

function openCaptionDialog() {
  syncCaptionDialogControls();
  captionDialogScrim.classList.remove('d-none');
  capText.focus();
}

function closeCaptionDialog() {
  captionDialogScrim.classList.add('d-none');
  btnEditCaption.focus();
}

btnEditCaption.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  openCaptionDialog();
});
btnEditCaption.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openCaptionDialog();
  }
});
btnCloseCaptionDialog.addEventListener('click', closeCaptionDialog);
btnDoneCaption.addEventListener('click', closeCaptionDialog);
captionDialogScrim.addEventListener('pointerdown', (e) => {
  if (e.target === captionDialogScrim) closeCaptionDialog();
});

capText.addEventListener('input', () => {
  frameState.watermark = capText.value;
  watermarkText.value = capText.value;
  if (frameState.watermark && frameState.bg === 'none') {
    frameState.bg = 'slate';
    frameState.padding = Math.max(40, frameState.padding);
  }
  renderCanvas();
});
capSubtitle.addEventListener('input', () => {
  frameState.captionSubtitle = capSubtitle.value;
  renderCanvas();
});
capPosGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-pos]');
  if (!btn) return;
  frameState.captionPos = btn.dataset.pos;
  syncCaptionDialogControls();
  renderCanvas();
});
capSize.addEventListener('input', () => {
  frameState.captionSize = Number(capSize.value);
  capSizeVal.textContent = `${frameState.captionSize}px`;
  renderCanvas();
});
capOffset.addEventListener('input', () => {
  frameState.captionOffset = Number(capOffset.value);
  capOffsetVal.textContent = `${frameState.captionOffset}px`;
  renderCanvas();
});
capWeightGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-weight]');
  if (!btn) return;
  frameState.captionWeight = Number(btn.dataset.weight);
  syncCaptionDialogControls();
  renderCanvas();
});
capColor.addEventListener('input', () => {
  frameState.captionColor = capColor.value;
  syncCaptionDialogControls();
  renderCanvas();
});
capColorAuto.addEventListener('click', () => {
  frameState.captionColor = 'auto';
  syncCaptionDialogControls();
  renderCanvas();
});
capOpacity.addEventListener('input', () => {
  frameState.captionOpacity = Number(capOpacity.value);
  capOpacityVal.textContent = `${frameState.captionOpacity}%`;
  renderCanvas();
});
capBgToggle.addEventListener('change', () => {
  frameState.captionBg = capBgToggle.checked;
  capBgColorRow.classList.toggle('d-none', !frameState.captionBg);
  renderCanvas();
});
capBgColor.addEventListener('input', () => {
  frameState.captionBgColor = capBgColor.value;
  renderCanvas();
});
btnResetCaption.addEventListener('click', () => {
  frameState.watermark = '';
  frameState.captionSubtitle = '';
  frameState.captionPos = 'bottom-center';
  frameState.captionSize = 13;
  frameState.captionWeight = 700;
  frameState.captionColor = 'auto';
  frameState.captionOpacity = 80;
  frameState.captionOffset = 16;
  frameState.captionBg = false;
  frameState.captionBgColor = '#0f172a';
  watermarkText.value = '';
  syncCaptionDialogControls();
  renderCanvas();
});

// ==================== 3D Gizmo & In-Image Annotations ====================

function setCanvasMode(mode) {
  const prevMode = canvasMode;
  canvasMode = mode;
  toolPan.className = `cs-btn cs-btn-sm${mode === 'pan' ? ' cs-btn-accent' : ''}`;
  toolGizmo.className = `cs-btn cs-btn-sm${mode === 'gizmo' ? ' cs-btn-accent' : ''}`;
  toolCrop.className = `cs-btn cs-btn-sm${mode === 'crop' ? ' cs-btn-accent' : ''}`;
  toolEdit.className = `cs-btn cs-btn-sm${mode === 'edit' ? ' cs-btn-accent' : ''}`;

  canvasStage.classList.toggle('mode-gizmo', mode === 'gizmo');
  canvasStage.classList.toggle('mode-crop', mode === 'crop');
  canvasStage.classList.toggle('mode-edit', mode === 'edit');
  gizmoOverlay.classList.toggle('d-none', mode !== 'gizmo');
  cropOverlay.classList.toggle('d-none', mode !== 'crop');
  cropBar.classList.toggle('d-none', mode !== 'crop');
  annotateBar.classList.toggle('d-none', mode !== 'edit');

  // Flatten card rotation while cropping and start with full-image crop box
  if (mode === 'crop' && prevMode !== 'crop') {
    savedRotationBeforeCrop = { rotX: frameState.rotX, rotY: frameState.rotY, rotZ: frameState.rotZ };
    frameState.rotX = 0;
    frameState.rotY = 0;
    frameState.rotZ = 0;
    if (sourceImg) {
      cropRect = { x: 0, y: 0, width: sourceImg.naturalWidth, height: sourceImg.naturalHeight };
    }
    syncControlsFromState();
    renderCanvas();
  } else if (prevMode === 'crop' && mode !== 'crop' && savedRotationBeforeCrop) {
    frameState.rotX = savedRotationBeforeCrop.rotX;
    frameState.rotY = savedRotationBeforeCrop.rotY;
    frameState.rotZ = savedRotationBeforeCrop.rotZ;
    savedRotationBeforeCrop = null;
    cropRect = null;
    syncControlsFromState();
    renderCanvas();
  }

  if (mode === 'gizmo') {
    renderGizmo();
  }
  if (mode === 'crop') {
    renderCropOverlay();
  }
}

function imagePointToStage(imgX, imgY) {
  if (!lastLayout) return { x: 0, y: 0 };
  const ex = lastLayout.centerX - lastLayout.cardW / 2 + lastLayout.imgOffsetX + imgX;
  const ey = lastLayout.centerY - lastLayout.cardH / 2 + lastLayout.imgOffsetY + imgY;
  return {
    x: panX + ex * zoomLevel,
    y: panY + ey * zoomLevel
  };
}

function renderCropOverlay() {
  if (canvasMode !== 'crop' || !sourceImg) {
    cropRectEl.classList.add('d-none');
    return;
  }

  if (!cropRect) {
    cropRect = { x: 0, y: 0, width: sourceImg.naturalWidth, height: sourceImg.naturalHeight };
  }

  const p1 = imagePointToStage(cropRect.x, cropRect.y);
  const p2 = imagePointToStage(cropRect.x + cropRect.width, cropRect.y + cropRect.height);

  cropRectEl.classList.remove('d-none');
  cropRectEl.style.left = `${Math.round(p1.x)}px`;
  cropRectEl.style.top = `${Math.round(p1.y)}px`;
  cropRectEl.style.width = `${Math.round(Math.max(1, p2.x - p1.x))}px`;
  cropRectEl.style.height = `${Math.round(Math.max(1, p2.y - p1.y))}px`;

  const w = Math.round(cropRect.width);
  const h = Math.round(cropRect.height);
  const isFull = w === sourceImg.naturalWidth && h === sourceImg.naturalHeight;
  cropSizeReadout.textContent = `${w} × ${h} px`;
  btnApplyCrop.disabled = isFull || w < 8 || h < 8;
}

function applyCrop() {
  if (!sourceImg || !cropRect || cropRect.width < 8 || cropRect.height < 8) return;
  const sx = Math.max(0, Math.round(cropRect.x));
  const sy = Math.max(0, Math.round(cropRect.y));
  const sw = Math.min(sourceImg.naturalWidth - sx, Math.round(cropRect.width));
  const sh = Math.min(sourceImg.naturalHeight - sy, Math.round(cropRect.height));
  if (sw < 8 || sh < 8) return;

  const off = document.createElement('canvas');
  off.width = sw;
  off.height = sh;
  const octx = off.getContext('2d');
  octx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, sw, sh);
  const croppedUrl = off.toDataURL('image/png');

  annotations = annotations.map((a) => ({
    ...a,
    x1: a.x1 - sx,
    y1: a.y1 - sy,
    x2: a.x2 - sx,
    y2: a.y2 - sy,
    points: a.points ? a.points.map((p) => ({ x: p.x - sx, y: p.y - sy })) : null
  }));

  captureData = {
    ...captureData,
    dataUrl: croppedUrl,
    pixelWidth: sw,
    pixelHeight: sh
  };

  cropRect = null;
  btnResetCrop.disabled = false;

  const nextImg = new Image();
  nextImg.onload = () => {
    sourceImg = nextImg;
    zoomMode = 'fit';
    setCanvasMode('pan');
    renderCanvas();
    commitHistoryNow();
    persistEditorStateNow();
    showToast(`Cropped to ${sw} × ${sh} px`);
  };
  nextImg.src = croppedUrl;
}

function resetCrop() {
  if (!originalDataUrl) return;
  const origImg = new Image();
  origImg.onload = () => {
    sourceImg = origImg;
    captureData = {
      ...captureData,
      dataUrl: originalDataUrl,
      pixelWidth: origImg.naturalWidth,
      pixelHeight: origImg.naturalHeight
    };
    cropRect = null;
    btnResetCrop.disabled = true;
    zoomMode = 'fit';
    renderCanvas();
    renderCropOverlay();
    commitHistoryNow();
    persistEditorStateNow();
    showToast('Restored full image');
  };
  origImg.src = originalDataUrl;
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
  const activeAxis = gizmoDrag?.axis || null;

  const R = 96; // main gimbal sphere radius
  const outerR = 112; // outer Z-roll / screen ring

  const cosX = Math.cos(rx), sinX = Math.sin(rx);
  const cosY = Math.cos(ry), sinY = Math.sin(ry);
  const cosZ = Math.cos(rz), sinZ = Math.sin(rz);

  // Rotate a 3D point by card orientation (Rx -> Ry -> Rz)
  const rot3D = (ax, ay, az) => {
    const y1 = ay * cosX - az * sinX;
    const z1 = ay * sinX + az * cosX;
    const x2 = ax * cosY + z1 * sinY;
    const z2 = -ax * sinY + z1 * cosY;
    const x3 = x2 * cosZ - y1 * sinZ;
    const y3 = x2 * sinZ + y1 * cosZ;
    return { x: cx + x3, y: cy + y3, z: z2 };
  };

  // Split a 3D gimbal circle into back-half (z > 0) and front-half (z <= 0) polylines
  const buildRingPaths = (sampleFn, radius = R, steps = 64) => {
    const backSegs = [];
    const frontSegs = [];
    let curBucket = null;
    let curPts = [];

    const flush = () => {
      if (curPts.length < 2) return;
      const d = curPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      if (curBucket === 'front') frontSegs.push(d);
      else backSegs.push(d);
    };

    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const [ux, uy, uz] = sampleFn(a);
      const p = rot3D(ux * radius, uy * radius, uz * radius);
      const bucket = p.z <= 0 ? 'front' : 'back';
      if (bucket !== curBucket) {
        if (curPts.length > 0) {
          curPts.push(p);
          flush();
        }
        curBucket = bucket;
        curPts = [p];
      } else {
        curPts.push(p);
      }
    }
    flush();

    return {
      back: backSegs.join(' '),
      front: frontSegs.join(' ')
    };
  };

  // 3 orthogonal rotation rings
  const ringX = buildRingPaths((a) => [0, Math.cos(a), Math.sin(a)]); // YZ plane (pitch)
  const ringY = buildRingPaths((a) => [Math.cos(a), 0, Math.sin(a)]); // XZ plane (yaw)
  const ringZ = buildRingPaths((a) => [Math.cos(a), Math.sin(a), 0]); // XY plane (roll)

  const ringColor = {
    x: '#e5534b',
    y: '#3fb950',
    z: '#539bf5'
  };

  const ringOpacity = (axis, isFront) => {
    if (activeAxis && activeAxis !== 'trackball') {
      if (activeAxis === axis) return isFront ? 1 : 0.35;
      return isFront ? 0.22 : 0.08;
    }
    return isFront ? 0.95 : 0.22;
  };

  const ringWidth = (axis, isFront) => {
    if (activeAxis === axis) return isFront ? 3.5 : 2;
    return isFront ? 2.4 : 1.4;
  };

  const isLight = currentTheme === 'light';
  const tickMajorCol = isLight ? 'rgba(17,28,34,0.48)' : 'rgba(233,239,243,0.48)';
  const tickMinorCol = isLight ? 'rgba(17,28,34,0.18)' : 'rgba(233,239,243,0.18)';
  const outerStrokeCol = isLight ? 'rgba(17,28,34,0.24)' : 'rgba(233,239,243,0.22)';
  const sphereTint = isLight ? 'rgba(17,28,34,0.06)' : 'rgba(14,19,22,0.16)';
  const badgeBg = isLight ? '#ffffff' : '#151b1f';
  const badgeBorder = isLight ? '#bdccd6' : '#2d3942';
  const badgeText = isLight ? '#111c22' : '#e9eff3';

  // Outer degree tick ring (like Blender / Maya orbit guide)
  let ticks = '';
  for (let deg = 0; deg < 360; deg += 15) {
    const a = (deg * Math.PI) / 180;
    const isMajor = deg % 45 === 0;
    const r0 = outerR - (isMajor ? 7 : 4);
    const r1 = outerR;
    ticks += `<line x1="${(cx + Math.cos(a) * r0).toFixed(1)}" y1="${(cy + Math.sin(a) * r0).toFixed(1)}" x2="${(cx + Math.cos(a) * r1).toFixed(1)}" y2="${(cy + Math.sin(a) * r1).toFixed(1)}" stroke="${isMajor ? tickMajorCol : tickMinorCol}" stroke-width="${isMajor ? 1.5 : 1}"/>`;
  }

  // Depth-sorted world axis triad vectors inside the sphere
  const axisLen = 46;
  const axes = [
    { id: 'x', label: 'X', p: rot3D(axisLen, 0, 0), col: ringColor.x },
    { id: 'y', label: 'Y', p: rot3D(0, axisLen, 0), col: ringColor.y },
    { id: 'z', label: 'Z', p: rot3D(0, 0, axisLen), col: ringColor.z }
  ].sort((a, b) => b.p.z - a.p.z);

  const triadMarkup = axes
    .map((ax) => {
      const alpha = ax.p.z <= 0 ? 1 : 0.45;
      return `
        <line x1="${cx}" y1="${cy}" x2="${ax.p.x.toFixed(1)}" y2="${ax.p.y.toFixed(1)}"
          stroke="${ax.col}" stroke-width="2" stroke-linecap="round" opacity="${alpha}"/>
        <circle cx="${ax.p.x.toFixed(1)}" cy="${ax.p.y.toFixed(1)}" r="8"
          fill="${ax.col}" stroke="#0e1316" stroke-width="1.5" opacity="${alpha}"/>
        <text x="${ax.p.x.toFixed(1)}" y="${(ax.p.y + 3.5).toFixed(1)}" text-anchor="middle"
          fill="#0b1016" font-size="9" font-weight="700" font-family="'DM Sans', system-ui, sans-serif">${ax.label}</text>
      `;
    })
    .join('');

  // Full ring path string for invisible fat hit targets
  const hitRing = (sampleFn, radius = R) => {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const [ux, uy, uz] = sampleFn(a);
      const p = rot3D(ux * radius, uy * radius, uz * radius);
      pts.push(`${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Active axis helper line through center
  const activeGuide = (() => {
    if (!activeAxis || activeAxis === 'trackball') return '';
    const v = activeAxis === 'x' ? [1, 0, 0] : activeAxis === 'y' ? [0, 1, 0] : [0, 0, 1];
    const p1 = rot3D(-v[0] * 145, -v[1] * 145, -v[2] * 145);
    const p2 = rot3D(v[0] * 145, v[1] * 145, v[2] * 145);
    return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
      stroke="${ringColor[activeAxis]}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.85"/>`;
  })();

  gizmoOverlay.innerHTML = `
    <g>
      <!-- Outer viewport ring + degree ticks -->
      <circle cx="${cx}" cy="${cy}" r="${outerR}" fill="${sphereTint}" stroke="${outerStrokeCol}" stroke-width="1"/>
      ${ticks}

      <!-- Free-orbit trackball sphere hit surface -->
      <circle class="gizmo-handle" data-axis="trackball" cx="${cx}" cy="${cy}" r="${R}"
        fill="${sphereTint}" stroke="none" style="cursor: grab;"/>

      <!-- Back halves of 3D gimbal rings (behind sphere) -->
      ${ringX.back ? `<path d="${ringX.back}" fill="none" stroke="${ringColor.x}" stroke-width="${ringWidth('x', false)}" opacity="${ringOpacity('x', false)}" stroke-linecap="round"/>` : ''}
      ${ringY.back ? `<path d="${ringY.back}" fill="none" stroke="${ringColor.y}" stroke-width="${ringWidth('y', false)}" opacity="${ringOpacity('y', false)}" stroke-linecap="round"/>` : ''}
      ${ringZ.back ? `<path d="${ringZ.back}" fill="none" stroke="${ringColor.z}" stroke-width="${ringWidth('z', false)}" opacity="${ringOpacity('z', false)}" stroke-linecap="round"/>` : ''}

      <!-- Active drag axis guide -->
      ${activeGuide}

      <!-- Center depth-sorted triad -->
      ${triadMarkup}
      <circle cx="${cx}" cy="${cy}" r="3.5" fill="#e9eff3" stroke="#0e1316" stroke-width="1.5"/>

      <!-- Front halves of 3D gimbal rings (in front of sphere) -->
      ${ringX.front ? `<path d="${ringX.front}" fill="none" stroke="${ringColor.x}" stroke-width="${ringWidth('x', true)}" opacity="${ringOpacity('x', true)}" stroke-linecap="round"/>` : ''}
      ${ringY.front ? `<path d="${ringY.front}" fill="none" stroke="${ringColor.y}" stroke-width="${ringWidth('y', true)}" opacity="${ringOpacity('y', true)}" stroke-linecap="round"/>` : ''}
      ${ringZ.front ? `<path d="${ringZ.front}" fill="none" stroke="${ringColor.z}" stroke-width="${ringWidth('z', true)}" opacity="${ringOpacity('z', true)}" stroke-linecap="round"/>` : ''}

      <!-- Generous invisible hit targets along every ring + outer Z ring -->
      <path class="gizmo-handle" data-axis="x" d="${hitRing((a) => [0, Math.cos(a), Math.sin(a)])}" fill="none" stroke="transparent" stroke-width="14" style="cursor: ns-resize;"/>
      <path class="gizmo-handle" data-axis="y" d="${hitRing((a) => [Math.cos(a), 0, Math.sin(a)])}" fill="none" stroke="transparent" stroke-width="14" style="cursor: ew-resize;"/>
      <path class="gizmo-handle" data-axis="z" d="${hitRing((a) => [Math.cos(a), Math.sin(a), 0])}" fill="none" stroke="transparent" stroke-width="14" style="cursor: alias;"/>
      <circle class="gizmo-handle" data-axis="z" cx="${cx}" cy="${cy}" r="${outerR}" fill="none" stroke="transparent" stroke-width="12" style="cursor: alias;"/>

      <!-- Live Angle Readout -->
      <rect x="${cx - 92}" y="${cy + outerR + 14}" width="184" height="26" rx="6"
        fill="${badgeBg}" stroke="${badgeBorder}" stroke-width="1"/>
      <text x="${cx}" y="${cy + outerR + 31}" text-anchor="middle"
        fill="${badgeText}" font-size="12" font-weight="500"
        font-family="'DM Sans', system-ui, sans-serif"
        style="font-variant-numeric: tabular-nums;">
        <tspan fill="${ringColor.x}">X</tspan> ${frameState.rotX}°   <tspan fill="${ringColor.y}">Y</tspan> ${frameState.rotY}°   <tspan fill="${ringColor.z}">Z</tspan> ${frameState.rotZ}°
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
  if (item.type === 'step') {
    const r = Math.max(14, Math.round(item.size * 3.8));
    return { x: item.x1 - r, y: item.y1 - r, w: r * 2, h: r * 2 };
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

function getContrastTextColor(hex) {
  const m = String(hex || '').replace('#', '');
  if (m.length !== 6) return '#ffffff';
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.56 ? '#0e1316' : '#ffffff';
}

function drawAnnotationsOnImage(actx, dprScale) {
  const list = draftAnnotation ? [...annotations, draftAnnotation] : annotations;

  // Render combined Spotlight dim pass first so multiple focus boxes stay cut out cleanly
  const spotlights = list.filter(
    (item) => item.type === 'spotlight' && Math.abs(item.x2 - item.x1) >= 4 && Math.abs(item.y2 - item.y1) >= 4
  );
  if (spotlights.length > 0 && sourceImg) {
    actx.save();
    actx.fillStyle = 'rgba(10, 14, 18, 0.62)';
    actx.beginPath();
    actx.rect(0, 0, sourceImg.naturalWidth, sourceImg.naturalHeight);
    for (const sp of spotlights) {
      const rx = Math.min(sp.x1, sp.x2);
      const ry = Math.min(sp.y1, sp.y2);
      const rw = Math.abs(sp.x2 - sp.x1);
      const rh = Math.abs(sp.y2 - sp.y1);
      const cr = Math.min(Math.round(8 * dprScale), rw / 2, rh / 2);
      actx.moveTo(rx + cr, ry);
      actx.arcTo(rx + rw, ry, rx + rw, ry + rh, cr);
      actx.arcTo(rx + rw, ry + rh, rx, ry + rh, cr);
      actx.arcTo(rx, ry + rh, rx, ry, cr);
      actx.arcTo(rx, ry, rx + rw, ry, cr);
      actx.closePath();
    }
    actx.fill('evenodd');
    actx.restore();
  }

  list.forEach((item, idx) => {
    actx.save();
    if (item.type === 'spotlight') {
      const rx = Math.min(item.x1, item.x2);
      const ry = Math.min(item.y1, item.y2);
      const rw = Math.abs(item.x2 - item.x1);
      const rh = Math.abs(item.y2 - item.y1);
      if (rw >= 4 && rh >= 4) {
        actx.strokeStyle = item.color || '#ffffff';
        actx.lineWidth = Math.max(1.5, 2 * dprScale);
        drawRoundedRectPath(actx, rx, ry, rw, rh, Math.round(8 * dprScale));
        actx.stroke();
      }
    } else if (item.type === 'step') {
      const r = Math.max(14, Math.round(item.size * 3.8));
      actx.fillStyle = item.color || '#e46961';
      actx.beginPath();
      actx.arc(item.x1, item.y1, r, 0, Math.PI * 2);
      actx.fill();
      actx.lineWidth = Math.max(1.5, 2 * dprScale);
      actx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      actx.stroke();

      actx.fillStyle = getContrastTextColor(item.color);
      actx.font = `700 ${Math.round(r * 1.05)}px "DM Sans", system-ui, sans-serif`;
      actx.textAlign = 'center';
      actx.textBaseline = 'middle';
      actx.fillText(String(item.stepNumber || 1), item.x1, item.y1 + Math.round(0.5 * dprScale));
    } else if (item.type === 'blur') {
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
  input.className = 'cs-inline-text';
  input.style.cssText = `left: ${Math.round(left)}px; top: ${Math.round(top)}px;`;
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
toolCrop.addEventListener('click', () => setCanvasMode('crop'));
toolEdit.addEventListener('click', () => setCanvasMode('edit'));

btnApplyCrop.addEventListener('click', applyCrop);
btnResetCrop.addEventListener('click', resetCrop);
btnCancelCrop.addEventListener('click', () => setCanvasMode('pan'));

annotateToolGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tool]');
  if (!btn) return;
  activeAnnotateTool = btn.dataset.tool;
  annotateToolGroup.querySelectorAll('button[data-tool]').forEach((b) => {
    b.className = `cs-btn cs-btn-sm annotate-tool-btn${b.dataset.tool === activeAnnotateTool ? ' cs-btn-accent' : ''}`;
  });
});

btnStudioUndo.addEventListener('click', performUndo);
btnStudioRedo.addEventListener('click', performRedo);

annotateUndo.addEventListener('click', performUndo);

annotateClear.addEventListener('click', () => {
  annotations = [];
  renderCanvas();
  commitHistoryNow();
});

// Crop aspect ratio preset chips
function applyCropAspectRatio(ratioKey) {
  cropAspectLock = ratioKey;
  cropRatioGroup.querySelectorAll('button[data-crop-ratio]').forEach((b) => {
    b.className = `cs-btn cs-btn-sm${b.dataset.cropRatio !== 'free' ? ' cs-num' : ''}${b.dataset.cropRatio === ratioKey ? ' cs-btn-accent' : ''}`;
  });
  if (!sourceImg) return;
  const iw = sourceImg.naturalWidth;
  const ih = sourceImg.naturalHeight;
  if (ratioKey === 'free') {
    if (!cropRect) cropRect = { x: 0, y: 0, width: iw, height: ih };
    renderCropOverlay();
    return;
  }
  const targetRatio = parseAspectRatio(ratioKey);
  if (!targetRatio) return;
  let w = iw;
  let h = w / targetRatio;
  if (h > ih) {
    h = ih;
    w = h * targetRatio;
  }
  const curCx = cropRect ? cropRect.x + cropRect.width / 2 : iw / 2;
  const curCy = cropRect ? cropRect.y + cropRect.height / 2 : ih / 2;
  const x = Math.max(0, Math.min(iw - w, curCx - w / 2));
  const y = Math.max(0, Math.min(ih - h, curCy - h / 2));
  cropRect = { x, y, width: w, height: h };
  renderCropOverlay();
}

cropRatioGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-crop-ratio]');
  if (!btn) return;
  applyCropAspectRatio(btn.dataset.cropRatio);
});

// Custom background image upload & drag-and-drop
function loadCustomBgFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    const url = String(reader.result || '');
    const img = new Image();
    img.onload = () => {
      customBgDataUrl = url;
      customBgImg = img;
      customBgLabel = file.name || 'Custom image';
      frameState.bg = 'custom-image';
      frameState.blurRadius = 0;
      if (frameState.padding === 0) frameState.padding = 64;
      markCustomPreset();
      syncControlsFromState();
      renderCanvas();
      commitHistoryNow();
      showToast('Backdrop image applied');
    };
    img.src = url;
  };
  reader.readAsDataURL(file);
}

btnUploadBg.addEventListener('click', () => bgImageInput.click());
bgImageInput.addEventListener('change', () => {
  const file = bgImageInput.files?.[0];
  if (file) loadCustomBgFile(file);
  bgImageInput.value = '';
});
btnClearCustomBg.addEventListener('click', () => {
  customBgDataUrl = null;
  customBgImg = null;
  customBgLabel = 'Custom image';
  if (frameState.bg === 'custom-image') frameState.bg = 'none';
  syncControlsFromState();
  renderCanvas();
  commitHistoryNow();
});

canvasStage.addEventListener('dragover', (e) => {
  if (e.dataTransfer?.types?.includes('Files')) {
    e.preventDefault();
    canvasStage.classList.add('is-dragover');
  }
});
canvasStage.addEventListener('dragleave', () => {
  canvasStage.classList.remove('is-dragover');
});
canvasStage.addEventListener('drop', (e) => {
  canvasStage.classList.remove('is-dragover');
  const file = e.dataTransfer?.files?.[0];
  if (file && file.type.startsWith('image/')) {
    e.preventDefault();
    loadCustomBgFile(file);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !creditsDialogScrim.classList.contains('d-none')) {
    e.preventDefault();
    closeCreditsDialog();
    return;
  }
  if (e.key === 'Escape' && !captionDialogScrim.classList.contains('d-none')) {
    e.preventDefault();
    closeCaptionDialog();
    return;
  }
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.code === 'Space') {
    spaceHeld = true;
    canvasStage.style.cursor = 'grab';
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault();
    performUndo();
  } else if ((e.ctrlKey || e.metaKey) && ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')) {
    e.preventDefault();
    performRedo();
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && canvasMode === 'edit' && selectedAnnotationIndex !== -1) {
    e.preventDefault();
    annotations.splice(selectedAnnotationIndex, 1);
    selectedAnnotationIndex = -1;
    renderCanvas();
    commitHistoryNow();
  } else if (e.key === 'Escape' && canvasMode === 'crop') {
    e.preventDefault();
    setCanvasMode('pan');
  } else if (e.key === 'Enter' && canvasMode === 'crop' && cropRect && cropRect.width >= 8 && cropRect.height >= 8) {
    e.preventDefault();
    applyCrop();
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
