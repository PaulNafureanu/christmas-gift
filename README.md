# Un mic cadou de Craciun

A personal Romanian Christmas gift (without diacritics), made with React, TypeScript, Vite, CSS animations, and Web Audio. No accounts, trackers, APIs, external fonts or runtime CDN dependencies.

## Quick deployment

The included `dist/` is the production build. Upload its **contents**, not the folder itself, to the document root of `gift.paulnafureanu.com`. It can be served by any static host (Nginx, Apache, etc.). Point the subdomain at your existing host and enable HTTPS. The app does not require an API or backend.

## Edit and rebuild

Requirements: Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Edit `src/config.ts` to change the message, signature, date, and surprise. Edit `src/style.css` to change the design. Audio is synthesized on demand for the individual guitar strings and chords; there are no recorded songs.

## Optional Node server

```sh
npm run build
PORT=3000 npm start
```

Reverse-proxy HTTPS traffic from your subdomain to the Node process, or use static hosting as above. Treat this as a small public gift rather than a private authenticated experience. The page requests no-indexing, but that is not an access-control mechanism; anyone who has the link can see it.

## Notes

- Supports mobile and desktop. No autoplay: audio starts only after the visitor interacts with the instrument.
- All chords are standard beginner open voicings. The fret diagrams show finger positions and muted/open strings.
- Tap or click individual strings, drag across them, or use the strum buttons. With focus inside the guitar, keys 1–6 pluck individual strings.
- The bonus unlocks after strumming three different chords. The guitar and bonus reset when the gift is reopened.
- Reduced-motion preference is respected.
