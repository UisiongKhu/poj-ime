# POJ IME (Taigi Viet Telex 2.0.1)

A lightweight, zero-dependency, browser-based Taiwanese **Pe̍h-ōe-jī (POJ)** input method implementing the exact rules of Keyman [`taigi_viet_telex` v2.0.1](https://help.keyman.com/keyboard/taigi_viet_telex/2.0.1/taigi_viet_telex).

## Features

- **Single centered editor** — type raw Telex sequences and see them turn directly into POJ (`Tair-gis` → `Tâi-gí`, `Pehj-oej-jij` → `Pe̍h-ōe-jī`, `diahj-pngj` → `chia̍h-pn̄g`, `oo-as` → `o͘-á`).
- **POJ / EN language switch** — tap **Shift** inside the textarea (or click the **POJ / EN** switch) to toggle between POJ mode and English passthrough mode. Holding `Shift + letter` still types uppercase letters normally without switching modes.
- **Complete `taigi_viet_telex` 2.0.1 fidelity** — compiled directly from the official Keyman `.kmn` rule table:
  - Tone marks: `s` (2), `f` (3), `r` (5), `j` (7 & 8), `w` (9), `x` (~)
  - Combining dot below (`U+0323`): press `z` to place a dot below at the syllable's tone-mark position (works before or after tone keys; double-tap `zz` for literal `z`)
  - Shortcuts: `aa` → `â`, `ee` → `ê`, `ii` → `î`, `uu` → `û`, `oo` / `q` → `o͘`, `nn` → `ⁿ`, `NN` → `ᴺ`, `d` → `ch`, `x` → `chh`, `w` → `ṳ`, `v` → `o̤`, `--` → ` ·`
  - Double-tap undo (`fijj` → `fij`, `kannn` → `kann`, `dd` → `d`) and Backspace tone stripping
- **Built-in Font Selector** — bundles 6 **Extend**-verified SIL/Noto fonts (`Andika`, `Gentium`, `Charis`, `Doulos SIL`, `Noto Sans`, `Noto Serif`) that cleanly render `i` with tone marks + `U+0323` without an extra dot, plus all 7 fonts from [`aiongg/POJFonts`](https://github.com/aiongg/POJFonts) (`NunitoPOJ`, `poj-Garamond`, `POJ ChhiuKi`, `POJ HaiMi`, `poj-Phiaute`, `GochiHandPOJ`, `POJVibes`).
- **Installable PWA & offline-ready** — pure static HTML/CSS/JS with a Web App Manifest (`manifest.webmanifest`) and offline-first Service Worker (`sw.js`). Installable as a standalone app window on desktop and mobile with zero admin privileges; caches core assets, the default font, and any selected fonts for full offline use. Saves draft, mode, font, and theme locally in `localStorage`.

## Usage

Open https://uisiongkhu.github.io/poj-ime/ (and click **Install** or your browser's install icon to use it as a standalone offline app), open `index.html` directly, or serve the folder on any static host.

## Verification

```bash
node tests/verify-ime.mjs
```

## License

This project is licensed under **The MIT License (MIT)**, the same license as the original [`taigi_viet_telex`](https://help.keyman.com/keyboard/taigi_viet_telex/2.0.1/taigi_viet_telex) keyboard (`Copyright © 2024 cathaylab`). See [`LICENSE`](./LICENSE) for the full license text.

```text
MIT License

Copyright (c) 2026 Ûi-siông Khu
Copyright © 2024 cathaylab (original taigi_viet_telex keyboard rules)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Bundled Font Licenses

- **SIL Open Font License 1.1** ([`fonts/OFL.txt`](./fonts/OFL.txt)): `Andika`, `Gentium`, `Charis`, `Doulos SIL` (SIL International); `Noto Sans`, `Noto Serif` (Google); `NunitoPOJ`, `poj-Garamond`, `POJ HaiMi`, `poj-Phiaute`, `GochiHandPOJ`, `POJVibes` ([`aiongg/POJFonts`](https://github.com/aiongg/POJFonts)).
- **Apache License 2.0** ([`fonts/APACHE-2.0.txt`](./fonts/APACHE-2.0.txt)): `POJ ChhiuKi` ([`aiongg/POJFonts`](https://github.com/aiongg/POJFonts)).

