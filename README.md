# CrispSnap — HiDPI Element Capture

A Manifest V3 Chrome extension for capturing razor-sharp high-DPI screenshots of any webpage element or region, featuring a uBlock Origin-style DOM picker and a Bootstrap 5 Studio editor.

## Features

- **uBlock-Style Element & Area Picker**:
  - Real-time DOM hover spotlight with CSS selector and output pixel readout
  - `↑ Parent` / `↓ Child` DOM tree navigation (buttons, arrow keys, or `Alt + Mouse Wheel`)
  - **Hide** (`H`) distracting banners/ads before capturing, with one-click restore
  - Custom **Area / Marquee** drag selection, plus **Viewport** and **Full Page** capture
- **Crisp HiDPI Engine (`1x`–`4x`)**:
  - Uses Chrome DevTools Protocol `Page.captureScreenshot` with native `clip.scale` for crisp vector text, borders, and SVGs without layout reflow
  - Banner-free **Standard** mode (`captureVisibleTab` + `OffscreenCanvas`) also available
  - IndexedDB storage (`CrispSnapDB`) for full-resolution captures and history
- **Bootstrap 5 Studio**:
  - 10 presets (`Social Aurora`, `Frosted Glass`, `Blurred Backdrop`, `3D Showcase`, `Windows 11 Dark`, etc.)
  - 10 window frames (macOS Dark/Light, Browser Dark/Light, Windows 11 Dark/Light, Glass Bezel, Dark Bezel, Arc Floating)
  - Solid, gradient, mesh, custom color, film grain, and zoomed blurred-image backgrounds
  - Interactive **3D Gizmo** (`X`, `Y`, `Z` axes + trackball) and **In-Image Annotations** (`Arrow`, `Box`, `Blur`, `Pen`, `Text`)
  - Smooth pan & zoom with mipmapped antialiased preview, plus 1-click **Copy PNG** and **Save**

## Install (Unpacked)

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this folder.
3. Click the **CrispSnap** icon, right-click any page → **Capture element**, or press `Alt+Shift+S`.
