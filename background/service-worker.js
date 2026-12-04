import { saveCaptureToDb } from '../shared/capture-db.js';

const DEFAULT_SETTINGS = {
  dpiScale: 2, // 0 = Native DPR, 2 = 2x, 3 = 3x, 4 = 4x
  engine: 'auto', // 'auto' | 'hidpi' | 'standard'
  format: 'png', // 'png' | 'webp' | 'jpeg'
  quality: 95,
  padding: 0,
  instantCapture: false,
  theme: 'dark'
};

const RESTRICTED_PREFIXES = [
  'chrome://',
  'chrome-extension://',
  'edge://',
  'about:',
  'view-source:',
  'https://chrome.google.com/webstore',
  'https://chromewebstore.google.com'
];

function isRestrictedUrl(url = '') {
  return RESTRICTED_PREFIXES.some((prefix) => url.startsWith(prefix));
}

async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return { ...DEFAULT_SETTINGS, ...(settings || {}) };
}

async function blobToDataUrl(blob) {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:${blob.type};base64,${btoa(binary)}`;
}

async function dataUrlToBitmap(dataUrl) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return createImageBitmap(blob);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function injectAndStartPicker(tab, mode = 'element') {
  if (!tab?.id || isRestrictedUrl(tab.url)) {
    throw new Error('CrispSnap cannot run on browser system pages or the Chrome Web Store.');
  }

  const settings = await getSettings();

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content/selector.js']
  });

  await chrome.tabs.sendMessage(tab.id, {
    type: 'CRISP_START_PICKER',
    mode,
    settings
  });
}

// Keyboard shortcut handler (Alt+Shift+S)
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'start-element-picker') return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      await injectAndStartPicker(tab, 'element');
    }
  } catch (err) {
    console.warn('CrispSnap command error:', err);
  }
});

// Right-click context menu registration & handler
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'crisp-capture-element',
    title: 'Capture element',
    contexts: ['page', 'selection', 'image', 'link', 'video']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'crisp-capture-element' || !tab) return;
  try {
    await injectAndStartPicker(tab, 'element');
  } catch (err) {
    console.warn('CrispSnap context menu error:', err);
    await chrome.action.setBadgeText({ text: '!', tabId: tab.id });
    await chrome.action.setBadgeBackgroundColor({ color: '#dc3545', tabId: tab.id });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '', tabId: tab.id }).catch(() => {});
    }, 2000);
  }
});

// Capture via Chrome DevTools Protocol using native clip.scale (avoids Viz surface tiling)
async function captureWithDebugger({ tabId, rect, fullPage, nativeDpr, targetDpr, format, quality, beyondViewport = false }) {
  const target = { tabId };
  let attached = false;

  try {
    await chrome.debugger.attach(target, '1.3');
    attached = true;

    // Wait for Chrome's "started debugging" infobar resize animation to finish and
    // two compositor frames to settle so CopyOutputRequest never samples a stale surface.
    await sleep(500);
    try {
      await chrome.debugger.sendCommand(target, 'Runtime.evaluate', {
        expression: 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
        awaitPromise: true
      });
    } catch {
      // Fallback if page restricts script eval
    }

    const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    const baseDpr = nativeDpr > 0 ? nativeDpr : 1;
    const clipScale = Math.max(0.25, targetDpr / baseDpr);

    const params = {
      format,
      captureBeyondViewport: beyondViewport,
      fromSurface: true
    };

    if (format === 'jpeg' || format === 'webp') {
      params.quality = quality;
    }

    if (fullPage) {
      params.captureBeyondViewport = true;
      params.clip = {
        x: 0,
        y: 0,
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
        scale: clipScale
      };
    } else if (rect) {
      params.clip = {
        x: Math.max(0, rect.x),
        y: Math.max(0, rect.y),
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
        scale: clipScale
      };
    }

    const result = await chrome.debugger.sendCommand(target, 'Page.captureScreenshot', params);
    return `data:${mime};base64,${result.data}`;
  } finally {
    if (attached) {
      try {
        await chrome.debugger.detach(target);
      } catch {
        // Ignore if already detached
      }
    }
  }
}

// Capture via captureVisibleTab + OffscreenCanvas (zero debugger banner)
async function captureStandard({ tab, rect, viewport, nativeDpr, targetDpr, format, quality, fullPage = false }) {
  const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
  const qualityFloat = Math.min(1, Math.max(0.1, quality / 100));

  const targetRect = fullPage
    ? { x: 0, y: 0, width: viewport.scrollWidth, height: viewport.scrollHeight }
    : rect;

  const fitsInViewport =
    !fullPage &&
    targetRect.viewportLeft >= 0 &&
    targetRect.viewportTop >= 0 &&
    targetRect.viewportLeft + targetRect.width <= viewport.width + 1 &&
    targetRect.viewportTop + targetRect.height <= viewport.height + 1;

  const outputScale = targetDpr > nativeDpr ? targetDpr : nativeDpr;
  const outWidth = Math.max(1, Math.round(targetRect.width * outputScale));
  const outHeight = Math.max(1, Math.round(targetRect.height * outputScale));

  const canvas = new OffscreenCanvas(outWidth, outHeight);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  let finalCanvas = canvas;

  if (fitsInViewport) {
    const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
    const bitmap = await dataUrlToBitmap(dataUrl);
    const sx = Math.max(0, Math.round(targetRect.viewportLeft * nativeDpr));
    const sy = Math.max(0, Math.round(targetRect.viewportTop * nativeDpr));
    const sw = Math.min(bitmap.width - sx, Math.max(1, Math.round(targetRect.width * nativeDpr)));
    const sh = Math.min(bitmap.height - sy, Math.max(1, Math.round(targetRect.height * nativeDpr)));

    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, outWidth, outHeight);
    bitmap.close();
  } else {
    // Scroll-and-stitch for regions taller/wider than the viewport
    const origScroll = await chrome.tabs.sendMessage(tab.id, { type: 'CRISP_GET_SCROLL' });
    let maxDrawnX = 0;
    let maxDrawnY = 0;
    let abortedStatic = false;

    try {
      const startX = targetRect.x;
      const startY = targetRect.y;
      const endX = startX + targetRect.width;
      const endY = startY + targetRect.height;

      const stepX = Math.max(100, Math.floor(viewport.width * 0.9));
      const stepY = Math.max(100, Math.floor(viewport.height * 0.9));

      let prevScrollY = -1;
      let tileCount = 0;
      const MAX_TILES = 10;

      for (let y = startY; y < endY; y += stepY) {
        let rowMoved = false;
        let prevScrollX = -1;

        for (let x = startX; x < endX; x += stepX) {
          if (tileCount >= MAX_TILES) break;
          tileCount++;

          const scrollPos = await chrome.tabs.sendMessage(tab.id, {
            type: 'CRISP_SCROLL_TO',
            x,
            y
          });

          // If this is not the first tile and neither the target element nor scroll moved,
          // stop immediately so fixed/modal elements never tile repeatedly.
          if (tileCount > 1 && !fullPage && scrollPos.elMoved === false) {
            abortedStatic = true;
            break;
          }
          if (x > startX && scrollPos.scrollX === prevScrollX) break;
          if (y > startY && scrollPos.scrollY === prevScrollY && x === startX) {
            abortedStatic = true;
            break;
          }
          if (y === startY || scrollPos.scrollY !== prevScrollY) {
            rowMoved = true;
          }
          prevScrollX = scrollPos.scrollX;

          await sleep(140);

          const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
          const bitmap = await dataUrlToBitmap(dataUrl);

          const visLeft = Math.max(startX, scrollPos.scrollX);
          const visTop = Math.max(startY, scrollPos.scrollY);
          const visRight = Math.min(endX, scrollPos.scrollX + viewport.width);
          const visBottom = Math.min(endY, scrollPos.scrollY + viewport.height);

          const tileW = visRight - visLeft;
          const tileH = visBottom - visTop;

          if (tileW > 0 && tileH > 0) {
            const sx = Math.round((visLeft - scrollPos.scrollX) * nativeDpr);
            const sy = Math.round((visTop - scrollPos.scrollY) * nativeDpr);
            const sw = Math.min(bitmap.width - sx, Math.round(tileW * nativeDpr));
            const sh = Math.min(bitmap.height - sy, Math.round(tileH * nativeDpr));

            const dx = Math.round((visLeft - startX) * outputScale);
            const dy = Math.round((visTop - startY) * outputScale);
            const dw = Math.round(tileW * outputScale);
            const dh = Math.round(tileH * outputScale);

            if (sw > 0 && sh > 0 && dw > 0 && dh > 0) {
              ctx.drawImage(bitmap, sx, sy, sw, sh, dx, dy, dw, dh);
              maxDrawnX = Math.max(maxDrawnX, dx + dw);
              maxDrawnY = Math.max(maxDrawnY, dy + dh);
            }
          }
          bitmap.close();
          prevScrollY = scrollPos.scrollY;
        }
        if (abortedStatic || tileCount >= MAX_TILES) break;
        if (y > startY && !rowMoved) break;
      }
    } finally {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'CRISP_SCROLL_TO',
        x: origScroll.scrollX,
        y: origScroll.scrollY
      });
    }

    // Crop off any uncaptured blank bottom/right region if scrolling was clamped or element was fixed
    if (maxDrawnX > 0 && maxDrawnY > 0 && (maxDrawnX < outWidth || maxDrawnY < outHeight)) {
      const cropped = new OffscreenCanvas(maxDrawnX, maxDrawnY);
      const cctx = cropped.getContext('2d');
      cctx.drawImage(canvas, 0, 0, maxDrawnX, maxDrawnY, 0, 0, maxDrawnX, maxDrawnY);
      finalCanvas = cropped;
    }
  }

  const outBlob = await finalCanvas.convertToBlob({ type: mime, quality: qualityFloat });
  return {
    dataUrl: await blobToDataUrl(outBlob),
    pixelWidth: finalCanvas.width,
    pixelHeight: finalCanvas.height
  };
}

async function createThumbnail(dataUrl, maxWidth = 320) {
  try {
    const bitmap = await dataUrlToBitmap(dataUrl);
    const scale = Math.min(1, maxWidth / bitmap.width);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.78 });
    return blobToDataUrl(blob);
  } catch {
    return null;
  }
}

async function saveCaptureRecord(capture) {
  const thumbnail = await createThumbnail(capture.dataUrl);
  await saveCaptureToDb({
    ...capture,
    thumbnail
  });

  // Clean up any legacy large blobs from chrome.storage.local and keep only tiny metadata
  await chrome.storage.local.remove(['lastCapture', 'recentCaptures']);
  await chrome.storage.local.set({
    lastCaptureMeta: {
      id: capture.id,
      selector: capture.selector,
      pixelWidth: capture.pixelWidth,
      pixelHeight: capture.pixelHeight,
      effectiveDpr: capture.effectiveDpr,
      createdAt: capture.createdAt
    }
  });
}

function buildFilename(capture) {
  const host = (() => {
    try {
      return new URL(capture.pageUrl).hostname.replace(/^www\./, '');
    } catch {
      return 'webpage';
    }
  })();
  const stamp = new Date(capture.createdAt).toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ext = capture.format === 'jpeg' ? 'jpg' : capture.format;
  return `CrispSnap_${host}_${capture.effectiveDpr}x_${stamp}.${ext}`;
}

async function handleCaptureRequest(payload, tab) {
  const settings = await getSettings();
  const format = payload.format || settings.format || 'png';
  const quality = payload.quality || settings.quality || 95;
  const nativeDpr = payload.nativeDpr || 1;
  const requestedDpr = payload.dpiScale ?? settings.dpiScale;
  let effectiveDpr = requestedDpr === 0 ? nativeDpr : requestedDpr;
  const engine = payload.engine || settings.engine || 'auto';

  // Clamp capture dimensions & DPI to keep Chrome fast (max 8192px side, max 16M pixels)
  const rawWidth = payload.fullPage ? payload.viewport.scrollWidth : payload.rect.width;
  const rawHeight = payload.fullPage ? payload.viewport.scrollHeight : payload.rect.height;
  const maxDim = 8192;
  const maxPixels = 16_000_000;
  const clampedRect = payload.fullPage
    ? { x: 0, y: 0, width: Math.min(rawWidth, maxDim), height: Math.min(rawHeight, maxDim) }
    : {
        ...payload.rect,
        width: Math.min(rawWidth, maxDim),
        height: Math.min(rawHeight, maxDim)
      };

  while (
    effectiveDpr > 1 &&
    (clampedRect.width * effectiveDpr > maxDim ||
      clampedRect.height * effectiveDpr > maxDim ||
      clampedRect.width * effectiveDpr * (clampedRect.height * effectiveDpr) > maxPixels)
  ) {
    effectiveDpr = Math.max(1, effectiveDpr - 1);
  }

  // If still over maxPixels at 1x, cap height so we don't allocate huge bitmaps
  if (clampedRect.width * clampedRect.height > maxPixels) {
    clampedRect.height = Math.max(100, Math.floor(maxPixels / Math.max(1, clampedRect.width)));
  }

  const shouldUseDebugger =
    engine === 'hidpi' ||
    (engine === 'auto' && (effectiveDpr > nativeDpr || payload.fullPage || payload.needsBeyondViewport));

  let dataUrl;
  let actualPixelW = Math.round(clampedRect.width * effectiveDpr);
  let actualPixelH = Math.round(clampedRect.height * effectiveDpr);
  let usedEngine = 'standard';

  if (shouldUseDebugger) {
    try {
      dataUrl = await captureWithDebugger({
        tabId: tab.id,
        rect: clampedRect,
        fullPage: Boolean(payload.fullPage),
        nativeDpr,
        targetDpr: effectiveDpr,
        format,
        quality,
        beyondViewport: Boolean(payload.fullPage || payload.needsBeyondViewport)
      });
      usedEngine = 'hidpi-debugger';
    } catch (err) {
      console.warn('HiDPI debugger capture failed, falling back to standard:', err);
      const std = await captureStandard({
        tab,
        rect: clampedRect,
        viewport: payload.viewport,
        nativeDpr,
        targetDpr: effectiveDpr,
        format,
        quality,
        fullPage: Boolean(payload.fullPage)
      });
      dataUrl = std.dataUrl;
      actualPixelW = std.pixelWidth;
      actualPixelH = std.pixelHeight;
      usedEngine = 'standard-fallback';
    }
  } else {
    const std = await captureStandard({
      tab,
      rect: clampedRect,
      viewport: payload.viewport,
      nativeDpr,
      targetDpr: effectiveDpr,
      format,
      quality,
      fullPage: Boolean(payload.fullPage)
    });
    dataUrl = std.dataUrl;
    actualPixelW = std.pixelWidth;
    actualPixelH = std.pixelHeight;
  }

  const cssWidth = clampedRect.width;
  const cssHeight = clampedRect.height;

  const capture = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dataUrl,
    format,
    effectiveDpr,
    nativeDpr,
    usedEngine,
    cssWidth: Math.round(cssWidth),
    cssHeight: Math.round(cssHeight),
    pixelWidth: actualPixelW,
    pixelHeight: actualPixelH,
    selector: payload.selector || (payload.fullPage ? 'Full Page' : 'Viewport'),
    pageTitle: tab.title || 'Untitled Page',
    pageUrl: tab.url || '',
    createdAt: Date.now()
  };

  await saveCaptureRecord(capture);

  const action = payload.action || 'preview';
  if (action === 'download') {
    await chrome.downloads.download({
      url: capture.dataUrl,
      filename: buildFilename(capture),
      saveAs: false
    });
  } else if (action === 'preview') {
    await chrome.tabs.create({
      url: chrome.runtime.getURL('preview/preview.html')
    });
  }

  return capture;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'CRISP_LAUNCH_PICKER') {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        await injectAndStartPicker(tab, message.mode || 'element');
        sendResponse({ ok: true });
        return;
      }

      if (message.type === 'CRISP_CAPTURE_REQUEST') {
        const tab = sender.tab || (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
        if (!tab?.id) throw new Error('No active tab found.');
        const capture = await handleCaptureRequest(message.payload, tab);
        sendResponse({
          ok: true,
          capture: {
            ...capture,
            dataUrl: message.payload.action === 'copy' ? capture.dataUrl : undefined
          }
        });
        return;
      }

      if (message.type === 'CRISP_CAPTURE_VIEWPORT_OR_FULL') {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id || isRestrictedUrl(tab.url)) {
          throw new Error('Cannot capture browser system pages or Chrome Web Store.');
        }

        const [{ result: metrics }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => ({
            nativeDpr: window.devicePixelRatio || 1,
            viewport: {
              width: document.documentElement.clientWidth || window.innerWidth,
              height: document.documentElement.clientHeight || window.innerHeight,
              scrollWidth: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
              scrollHeight: Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0)
            },
            scrollX: window.scrollX,
            scrollY: window.scrollY
          })
        });

        // Ensure scroll helper is available if standard mode needs scroll-stitching
        if (message.fullPage) {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content/selector.js']
          });
        }

        const capture = await handleCaptureRequest(
          {
            fullPage: Boolean(message.fullPage),
            nativeDpr: metrics.nativeDpr,
            viewport: metrics.viewport,
            rect: {
              x: metrics.scrollX,
              y: metrics.scrollY,
              viewportLeft: 0,
              viewportTop: 0,
              width: metrics.viewport.width,
              height: metrics.viewport.height
            },
            selector: message.fullPage ? 'Full Page' : 'Visible Viewport',
            action: 'preview'
          },
          tab
        );
        sendResponse({ ok: true, id: capture.id });
        return;
      }

      if (message.type === 'CRISP_GET_SETTINGS') {
        const settings = await getSettings();
        sendResponse({ ok: true, settings });
        return;
      }

      if (message.type === 'CRISP_SAVE_SETTINGS') {
        const current = await getSettings();
        const next = { ...current, ...(message.settings || {}) };
        await chrome.storage.local.set({ settings: next });
        sendResponse({ ok: true, settings: next });
        return;
      }
    } catch (err) {
      console.error('CrispSnap SW error:', err);
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();

  return true;
});
