# Kit Pulse

**A living whale below the composer shows the current session state.**

English · [Русский](README.ru.md) · [中文](README.zh-CN.md)

![Kit Pulse demo: the whale dives, waits for your “yes”, then dozes](assets/demo/kit-pulse-en.gif)

*Loop: Diving → Waiting for your “yes” → Dozing.*

Kit Pulse adds a compact aquarium capsule to the `conversation.composer.dock` slot of DeepSeek Harness. It sits in the dock flow beside the built-in `activity` and `usage` entries, never replaces them, and does not overlap the composer. The capsule is at most 360 × 52 CSS px; on narrow screens it shrinks to the whale alone while the caption stays available in `aria-label`.

## States

Priority, highest first:

1. **Waiting for your “yes”** (`pendingInteraction !== undefined`). The whale freezes, opens its eyes wide and looks at you; the glow turns amber.
2. **Diving** (`running === true`). The whale swims and rocks, its tail and pectoral fin move in rhythm, bubbles rise faster and the glow turns turquoise.
3. **Failure — check the log** (`completionFailed === true`, only when neither state above is active). An optional extra state with a light red tremble and glow.
4. **Dozing** (otherwise, including before a status arrives). Slow breathing with closed eyes, slowly rising bubbles and a muted blue palette.

While the whale waits, the bubbles pause and the slow waves keep drifting. All motion is CSS-only. With `prefers-reduced-motion: reduce`, animations are disabled and the static cues remain: pose, eye, glow colour and caption.

Interface copy and `aria-label` are localized for Russian, English and Simplified Chinese; other DSH locales fall back to English. The README GIFs match the language of their README; the still screenshots below show the Russian interface.

![The whale dozing while the session is idle](assets/screenshots/idle.png)

![Kit Pulse in the light theme](assets/screenshots/light-theme.png)

## Install

1. Open **Plugins → Add plugin** in DeepSeek Harness (`Плагины → Добавить плагин` in the Russian UI).
2. Pass the GitHub source `github:Smyshnikof/dsh-kit-pulse` and confirm.
3. Enable **Kit Pulse** in the installed plugins list.

Once the community catalog accepts the entry, Kit Pulse can also be installed in one click from **Plugin Market / Discover**.

The plugin is self-contained: no build step, no npm dependencies and no install scripts. It requires a DSH version with the `conversation.composer.dock` slot and `uiSession.sessionStatus`; it is tested on DeepSeek Harness 0.3.0-rc.4 (Windows Desktop).

### Disable or remove

Open **Plugins**, find **Kit Pulse** and switch it off. The capsule disappears immediately; `activity`, `usage` and the composer stay untouched. Turn the same switch back on to restore it. Removing the bundle also works and does not touch this repository.

## What it does under the hood

- Registers its own `id: kit-pulse`, `order: 20` entry in `conversation.composer.dock`.
- Reads only the current session's standard `SessionStatus` through the slot props `sessionId` and `useSessionStatus(snapshot => snapshot.get(sessionId))`.
- Declares `slots`, `locale`, `uiSession` and `uiSession.sessionStatus` in its client injection list.
- Uses React from DSH's browser module table and standard slot props; it imports no internal DSH packages.
- Renders a component-local `<style>` and original inline SVG. No tables, forms, file access, storage, network requests or extra timers are used. It adds no tools, prompts or session events.

The whale silhouette, fountain, waves and bubbles are original artwork; the whale is not derived from the DeepSeek logo.

## Development

There is no bundler. `client.js` is a plain browser module definition consumed by DSH's module loader; `index.js` is the empty Host half.

```sh
npm test
```

The smoke test uses only Node's built-in modules. It loads the client definition with a stubbed React runtime and checks the slot registration, every locale dictionary, all state priorities, captions and `aria-label` values, the SVG parts, the narrow-screen and reduced-motion rules, and the absence of network/form/table code.

```text
client.js          browser half: slot entry, whale, CSS animations, RU/EN/ZH copy
index.js           host half (no-op)
cordis.patch.yml   inserts the kit-pulse row
package.json       DSH bundle/client manifest and public metadata
locale/            plugin-manager metadata: en, ru, zh
icon.svg           original whale icon for DSH
assets/            raster marketplace icon and real UI screenshots
screenshots.json   marketplace screenshot list
test/smoke.cjs     offline smoke test
README*.md         English, Russian and Simplified Chinese documentation
```

## License

[MIT](LICENSE) © 2026 Egor Smyshnikov
