# CrispSnap

A simple Chrome extension to capture sharp screenshots of any webpage element or area, then crop, annotate, and frame them.

## Features

- **Element and area picker**:
  - Hover over any part of a page to highlight and select it, or switch to area drag mode
  - Smooth selection box movement (optional toggle in Settings)
  - Step up to a parent or down to a child using buttons, arrow keys, or `Alt + scroll`
  - Hide distracting banners or popups with `H` before capturing, and restore them in one click
  - Capture the visible viewport or the full page
- **Sharp scaling (`1x` to `4x`)**:
  - Choose between `Auto`, `HiDPI`, and `Standard` capture engines from the popup or picker
  - Saves captures and edits locally in IndexedDB so changes survive page reloads
- **Studio editor**:
  - 20 presets with distinct looks, plus custom saved presets
  - 10 window frames (macOS, Browser, Windows 11, glass, dark bezel, floating)
  - Solid colors, blurred mesh backdrops, blurred capture backdrop, film grain, or your own uploaded/dropped backdrop image
  - Mobile-style crop tool with rule-of-thirds grid, edge and corner handles, and aspect ratio locks
  - Interactive 3D rotation gizmo with X, Y, and Z gimbal rings
  - Annotation tools: Move, Arrow, Box, Blur, Pen, Text, numbered Step badges, and Spotlight focus
  - Caption editor dialog with subtitle, 6-point placement, size, weight, color, opacity, offset, and background plate
  - Full Undo and Redo (`Ctrl+Z` / `Ctrl+Shift+Z`), middle-mouse pan, dark and light themes, copy to clipboard, and save

## Install (unpacked)

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.
3. Click the **CrispSnap** icon, right-click any page and choose **Capture element**, or press `Alt+Shift+S`.
