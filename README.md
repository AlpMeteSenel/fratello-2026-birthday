# Dead Pixel Birthday

An interactive birthday CTF prototype built around a broken software engineer desk.

## Core Story

The terminal works, but the display pipeline is damaged. Commands produce output, yet the monitor can only show corrupted colors, dead pixels, scanlines, and PC case LED signals. The birthday puzzle is about repairing enough of the display path to extract the hidden output.

## Design Direction

The live site should not openly name the mailed artifacts. The room uses environmental language instead: paper, a plastic slab, a ceramic pad, a warm router, and a signal scope. The player should infer that the mailed object, hidden near-field data, and written message are useful without the page spelling that out.

## Physical Clues

- QR code target: `/some-entry?a=f&e=h&h=j&k=o&m=n&t=4`
- The app immediately redirects query-string visits back to `/`, so the QR parameters are only recoverable by manually inspecting the original QR URL.
- Login credential shown in room hints: `ali` / `v3r8-scrEt-c0DE-D0-MoT-sH4RE`
- NFC record 1 concept: the screen has an RGB/BGR display fault.
- NFC record 2 placeholder calibration profile: `deadpixel-v4`
- Hidden home key: `NHKP-98-67GF`

## Current Command Path

```txt
login ali v3r8-scrEt-c0DE-D0-MoT-sH4RE
diagnose display
patch a=f e=h h=j k=o m=n t=4
calibrate --profile deadpixel-v4
cat /home/bro/output.txt
dump /home/bro/output.txt --mode color
morse final
restore --key restore
```

## Objects

- Sticky notes provide ordered hint language.
- Router hints that the QR boot request was redirected.
- NFC pad reminds the player that two physical NFC records exist.
- Service manual hints at display diagnosis.
- Signal analyzer decodes the color dump into the Morse command.
- Drawer becomes the final gift/message area after restore.

## Development

Install dependencies once enough disk space is available:

```bash
npm install
npm run dev
```

This project currently needs additional free disk space before dependencies can be installed in this workspace.

The terminal command checker lives in `src/app/api/terminal/route.ts` so the client bundle does not expose the puzzle answers directly.

## Security Notes

This is a browser puzzle, so a determined player can always manipulate their own DOM or inspect network behavior. The implementation keeps the important progression checks server-side to prevent easy bypasses:

- Terminal progress is stored in a signed, HTTP-only cookie instead of trusting the client-submitted stage.
- The hidden home unlock is stored in a signed, HTTP-only cookie instead of `localStorage`.
- The final query URL only reveals the birthday screen after the server validates the hidden-home cookie.
- Production deployments should set `PUZZLE_COOKIE_SECRET`, `HOME_GATE_KEY`, `PUZZLE_LOGIN_USER`, `PUZZLE_LOGIN_PASSWORD`, `PUZZLE_ADMIN_PASSWORD`, `PUZZLE_NFC_PROFILE`, and `PUZZLE_FINAL_KEY` as server-only environment variables.
