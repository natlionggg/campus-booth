# Campus Booth

**Make the moment a keepsake.** An offline-first, privacy-first photo booth for students: snap two photos, style them, and download a photo strip, all in the browser.

**[Try it live →](https://natlionggg.github.io/campus-booth/)**

<img width="1527" height="955" alt="image" src="https://github.com/user-attachments/assets/d9c5d974-379d-48a9-8a5a-4133f36c7fca" />


---

## Features

- **Two-shot photo booth** with countdown and retakes
- **Camera or upload:** take photos live or upload existing ones
- **Campus-themed styles** and an occasion picker (study dates, birthdays, CCAs, orientations, graduations, hangouts)
- **Captions:** mood-matched suggestions generated locally, or write your own
- **Customisable strip:** title, caption, date, stickers and frames
- **PNG export:** download the finished strip in one click

## Privacy by design

- No accounts, sign-ups or tracking
- Photos never leave your device: no cloud storage and no external API calls
- Free to run, with no API keys or usage costs

## How it works

| Part | Approach |
|---|---|
| Camera | Browser **MediaDevices API** (`getUserMedia`) |
| Strip composition | **HTML Canvas**: photos, frames, stickers and text drawn onto one canvas |
| Export | Canvas → PNG download |
| Hosting | Static site on **GitHub Pages** |

**Tech stack:** HTML, CSS, JavaScript (no framework). A small Node.js server is used only for local development.

## Run locally

Requires **Node.js 20+**.

```bash
git clone https://github.com/natlionggg/campus-booth.git
cd campus-booth
node server.mjs
```

Open <http://localhost:3000> and allow camera access when prompted. These commands work on Windows, macOS and Linux.

> Browsers only allow camera access over HTTPS or on `localhost`.

## Screenshots

<!-- Replace with your own screenshots -->
| Choose a style | Take photos | Finished strip |
|---|---|---|
| ![](assets/style.png) | ![](assets/capture.png) | ![](assets/strip.png) |

## About

Built solo for **OpenAI Build Week** (category: *Apps for Your Life*), July 2026, with Codex as an AI pair programmer.

## License

[MIT](LICENSE)
