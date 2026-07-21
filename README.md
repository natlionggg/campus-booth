# Campus Booth

An offline photo-strip maker for campus memories.

## Run locally

```powershell
& "C:\Users\natli\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.mjs
```

Open `http://localhost:3000` in a browser. Camera capture requires serving the app from localhost (or HTTPS in deployment) and accepting the browser's camera permission prompt.

The app has no external APIs, account requirements, or usage costs. Caption creation is performed in the browser using themed, occasion-aware templates.

## Privacy

All caption creation, uploaded photos, and captured photos stay in the browser and are used only for the on-device preview/download.
