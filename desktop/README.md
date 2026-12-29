# Wordcraft Valley for the desktop

The same game as on the iPad (`app/`), in its own window for Windows, Mac and Linux, for Steam.
Why it is built this way: `docs/superpowers/specs/2026-12-29-desktop-steam-design.md`.

```
cd desktop
npm install              # also run "node node_modules/electron/install.js" once if npm start says Electron is missing
npm start                # play it (F11 or Alt+Enter: full screen on and off)
npm test                 # the save files, then the app itself with no window on the screen
npm run build            # dist/: one folder each for Windows, Linux and Mac
node test/app.js "dist/Wordcraft Valley-linux-x64/wordcraft-valley"     # the same tests on a built app
```
The app's tests use the Playwright of the repo's own `npm install`.

A change to the game in `app/` needs nothing here: the next build has it. What differs on the desktop is marked `DESKTOP`
in `app/index.html` (section DESKTOP EDITION); `tests/desktop_e2e.js` covers it with the other suites.

## Where progress is kept
| | |
|---|---|
| Windows | `%APPDATA%\Wordcraft Valley\saves` |
| Mac | `~/Library/Application Support/Wordcraft Valley/saves` |
| Linux | `~/.local/share/Wordcraft Valley/saves` |

For Steam Cloud, add those as Auto-Cloud paths (roots `WinAppDataRoaming`, `MacAppSupport`, `LinuxXdgDataHome`; subdirectory
`Wordcraft Valley/saves`; pattern `*`, recursive).

## On Steam
- **Leave Steam's DRM wrapper off.** The OpenMoji pictures are CC BY-SA 4.0, which bars technical locks on their reuse.
- **Say yes to pre-generated AI content** in the content survey: the game voice is a computer voice (Kokoro). Describe any
  other content made with AI too.
- Keep `resources/THIRD-PARTY.md` and the credits in the Grown-up menu.
- **Mac** builds must be signed and notarized before upload, on a Mac with an Apple developer account.

## Still to do
- Steamworks itself (overlay check, achievements) once there is an app id.
- Voice clips for lines that only exist with the name Asher, and for "a grown-up" where the game says Dad. Until then the
  computer's own voice reads them; Linux and the Steam Deck usually have none, so those lines are silent there.
- The Grown-up menu and report still say "he".
- Controller play for the Steam Deck.
