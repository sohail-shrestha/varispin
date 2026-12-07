# Tapewarp

**Slow down and loop sections of YouTube videos** — like Varispeed in Logic Pro.

Built with WXT + Vue 3 + TypeScript + Tailwind CSS v4.

---

## Dev Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Development (hot-reload)

```bash
npm run dev
```

This starts WXT in watch mode. Load the extension from `.output/chrome-mv3` (see below).

### Build for production

```bash
npm run build
```

Output is written to `.output/chrome-mv3/`.

### TypeScript check

```bash
npm run compile
```

### Create a distributable zip

```bash
npm run zip
```

The zip appears at `.output/tapewarp-<version>-chrome.zip`.

---

## Loading the Unpacked Extension in Chrome

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the folder `.output/chrome-mv3`
5. Navigate to any YouTube video — the Tapewarp panel appears below the player

After every `npm run build` you can click the **↻ Refresh** icon on the extension card to reload.

---

## Controls

All actions are driven by on-screen buttons inside the Tapewarp panel below the YouTube player.

| Control | What it does |
|---------|-------------|
| Speed slider | Drag to set speed from −50% to +50% of original |
| −5% / +5% buttons | Step the speed in 5% increments |
| Preset buttons | Jump directly to −50%, −25%, 0%, +25%, or +50% |
| Varispeed toggle | On: pitch follows speed (tape-like). Off: pitch-locked. |
| Set A / Set B | Capture the current playback time as loop in/out points |
| ±0.1 nudge buttons | Fine-tune each loop point |
| Loop ON / OFF | Toggle the A→B loop |
| 1-second pre-roll | Start 1 s before A when jumping back |
| Save | Name and save the current loop for this video |

---

## Features

### Speed (Varispeed)

- Slider from **0.25×** to **2.0×**, step 0.01
- Preset buttons: 0.5×, 0.75×, 1.0×
- **Varispeed mode**: pitch follows speed, like analogue tape (default on). Toggle off for time-stretch-only mode.
- Displays the semitone shift when Varispeed is active.

### A/B Loop

- **Set A** / **Set B** capture the current playback position.
- Times are shown as `m:ss.ms`. Nudge each point by ±0.1 s.
- Loop toggle: a `requestAnimationFrame` loop ensures sample-accurate repeat.
- **1-second pre-roll**: optional — when jumping back, starts 1 second before A.

### Saved Loops

- Loops are saved per video ID in `chrome.storage.local`.
- Each saved loop stores: name, A, B, rate, and varispeed flag.
- Click a saved loop to restore it instantly. ×  to delete.

### Popup

- Global **enable / disable** toggle (takes effect on next page load).
- Full shortcut reference.

---

## Chrome Web Store — Pre-Submission Checklist

### Screenshots

- [ ] At least one screenshot at **1280×800** px (Chrome Web Store requirement).
  - Suggested: show the panel in action on a YouTube video with a loop active.
- [ ] Optional: 440×280 small promo tile.

### Privacy Tab — Justification

| Item | Justification |
|------|---------------|
| `storage` permission | Used exclusively to persist A/B loop points, playback rate, and the global on/off toggle in `chrome.storage.local`. No data ever leaves the device. |
| `https://www.youtube.com/*` host permission | Required to inject the content script that reads and controls the `<video>` element on YouTube watch pages. No data is extracted or transmitted. |

### Data collection statement

> **No user data is collected.** The extension stores loop settings locally in the browser's extension storage (`chrome.storage.local`). Nothing is sent to any server, third-party service, or analytics platform.

### Privacy Policy

A privacy policy URL is required for Chrome Web Store submission. Host `PRIVACY.md` (or its contents) at a stable public URL (e.g., your GitHub repo's raw URL or a simple static page) and enter that URL in the Developer Dashboard.

Example URL pattern:
```
https://raw.githubusercontent.com/<you>/tapewarp/main/PRIVACY.md
```

---

## Project Structure

```
tapewarp/
├── assets/
│   └── tailwind.css          # Tailwind v4 entry (@import "tailwindcss")
├── components/
│   ├── TapewarpPanel.vue     # Root panel (mounts in shadow root)
│   ├── SpeedControl.vue      # Speed slider + varispeed toggle
│   ├── ABLoop.vue            # A/B point controls + loop toggle
│   └── SavedLoops.vue        # Saved loop list + save input
├── composables/
│   └── useVideoController.ts # All video logic (typed, no `any`)
├── entrypoints/
│   ├── popup/                # Extension popup
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── App.vue
│   └── youtube.content/      # Content script
│       └── index.ts
├── public/
│   └── icons/                # 16/48/128 px PNG icons
├── utils/
│   └── types.ts              # Shared TypeScript types
├── scripts/
│   └── gen-icons.mjs         # Icon generator (pure Node.js)
├── wxt.config.ts
└── tsconfig.json
```
