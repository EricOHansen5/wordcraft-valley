# Desktop version for Steam

**Why.** Sell the game on Steam (Windows, Mac, Linux and Steam Deck), for any child. The iPad and home server
version stays as it is.

**Goals.** One game: the desktop app runs the same `app/` folder, so every new island reaches both. Fully offline.
Progress can't be lost and can move between computers with Steam Cloud. Nothing about one particular child.

**Not in this step.** Steamworks (needs an app id), achievements, controller play, store art, signing for Mac.

## Approaches
1. **Electron (picked).** The same Chromium on every computer, so the game looks and sounds the same as in the tests;
   the usual route for web games on Steam. The download is about 100 MB bigger.
2. Tauri. Small, but uses each system's own browser engine (WebKit on Mac and Linux, Edge on Windows): three to test, and
   weaker Steam overlay support.
3. A second copy of the game, edited for Steam. Rejected: every change would have to be made twice.

## Design
- `desktop/main.js` opens a full-screen window on `app://game/`, a private scheme that serves the `app/` folder.
  Everything else is refused: a Content-Security-Policy, a request filter, no new windows, no navigation, and the
  microphone only for the game itself.
- `desktop/preload.js` gives the page `window.WCV_DESKTOP`. The game reads it once into `DESKTOP`; without it (iPad,
  home server, the public copy) nothing changes.
- **Saves.** The game keeps playing from IndexedDB. Its backup code already talks to `/api/ping`, `head`, `latest` and
  `backup`; the desktop app answers those itself (`desktop/saves.js`) and writes files: `saves/valley.json`, the one before
  it, and `saves/recordings/`. It copies on closing, on going to the background, and every 20 minutes. The files are what
  Steam Cloud will sync, so "You played on another device!" works between computers.
- **Any child.** A first start asks for a name ("Ash" if left empty, which the game voice can say). "Dad" becomes "a
  grown-up". No home server, no NAS listener, no online speech recogniser, no iPad instructions.
- `desktop/build.js` packages Windows, Mac and Linux from one computer. It leaves out the voice clips that say Asher's
  name.
- Steam's DRM wrapper must stay off: OpenMoji's CC BY-SA licence bars adding technical locks that restrict its reuse.
