# Campus Booth

Campus Booth is an offline-first photo-strip maker for students and youth to capture campus moments such as study dates, extracurricular activities, birthdays, orientations, graduations, and everyday hangouts.

Users can take or upload two photos, choose a visual theme, customise their strip, generate mood-matched captions locally or type their own captions, and download a shareable PNG keepsake.

## Features

- Two-shot photo booth flow with countdown and retake support
- Browser camera capture and photo upload support
- Campus-inspired visual themes
- Occasion picker for study dates, birthdays, extracurricular activities, orientations, graduations, and hangouts
- Mood-matched caption suggestions generated locally in the browser
- Photo-strip customisation with title, caption, date, stickers, and frames
- PNG download for sharing or printing
- Privacy-first design: no account, cloud storage, external API, or usage cost

## Run locally

### Requirements

- Node.js 18 or later
- A modern browser with camera support

### Start the app

No API key, account, or environment variables are required.

```powershell
node server.mjs
```

Open `http://localhost:3000` in a browser.

Camera capture requires `localhost` during local development or HTTPS after deployment. Allow camera permission when prompted.

## How to use

1. Choose a campus occasion and photo-strip theme.
2. Capture photos with the camera or upload existing photos.
3. Retake any photo if needed.
4. Select or type a mood-matched caption and customise the strip.
5. Download the finished photo strip as a PNG.

## Privacy

Campus Booth is designed to be privacy-first.

- Captions are created locally from themed, occasion-aware templates.
- Captured and uploaded photos remain in the browser.
- Photos are only used for on-device preview and download.
- The app has no account system, external API calls, cloud storage, or tracking.

## Built with Codex and GPT-5.6

Campus Booth was built during OpenAI Build Week by collaborating with Codex using GPT-5.6 for product planning, implementation, debugging, and refinement.

Codex and GPT-5.6 were used to:

- Plan the camera-to-photo-strip user journey and application structure
- Implement browser camera permissions, multi-shot capture, retakes, and upload handling
- Build the photo-strip composition and PNG export workflow
- Create the local mood-matched caption engine and theme system
- Improve responsive UI behaviour, privacy design, and error handling
- Debug local Node.js serving and browser camera-access issues
- Refine this README and the project setup instructions

The final application intentionally works without a paid AI API. This makes the experience reliable, free to run, and privacy-friendly while demonstrating how Codex and GPT-5.6 accelerated the engineering workflow.

## Tech stack

- HTML, CSS, and JavaScript
- Node.js
- Browser MediaDevices API for camera capture
- Canvas-based image composition and PNG export

## Hackathon category

**Apps for Your Life**

## License

This project is released under the MIT License.
