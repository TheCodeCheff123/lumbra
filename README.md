# Lumbra

A self-custody crypto wallet for the browser, with a landing page. Built with Next.js and viem.

    npm install
    npm run dev -- -p 3012

- `/` landing page
- `/blog` articles, written in `lib/posts.ts`; add an entry there to publish one
- `/wallet` create, import, unlock, send, receive, activity, settings

## Build

    npm run build   # writes the finished site to out/
    npm start       # serves out/ at http://localhost:3012

For a live site, build with its address, or link previews won't show the share image:

    SITE_URL=https://your-domain.com npm run build

`out/` is plain HTML, CSS and JavaScript, so any static host can serve it: use `npm run build` as the
build command and `out` as the publish folder. It expects to sit at the root of a domain, and it needs
a web server, so opening `index.html` directly won't work.

The phone on the landing page is pinned while panels scroll under it (`components/Story.tsx`). Its screens,
in `components/Snapshots.tsx`, are drawn copies of the wallet with example data, so update them with the app.

The 3D artwork in `public/art` is original. It is modelled in `studio/scene.html` and rendered with
`npm run art`, which needs Google Chrome.

`npm run share` remakes the favicon, Apple touch icon and share image in `app/` from `app/icon.svg` and
`studio/share.html`.

## How keys are handled

The BIP-39 recovery phrase is encrypted with AES-GCM, using a key derived from the password
(PBKDF2, SHA-256, 600,000 rounds). Only the ciphertext is saved, in `localStorage`. The decrypted
phrase is held in memory and dropped on lock, on reload, or after ten idle minutes.

## Before real money

Lumbra is limited to test networks in `lib/chains.ts`. Before adding a mainnet, get an independent
security audit, set a strict Content-Security-Policy, and replace the public RPC endpoints with your own.
