# <img src="icon.svg" width="52" align="center" alt="Muse extension icon"> Muse — GNOME Shell Extension

**English** · [Português (Brasil)](README.pt-BR.md)

A button in the GNOME top bar that opens the Muse chat (muse.ai).

The assistant name is **not hardcoded**: it comes from the extension
preferences (GSettings, key `assistant-name`, default `Muse`). Each person
sets the name of their own assistant — for example, Nova — in the
preferences, and the label and menu update immediately, without reinstalling.

![Muse extension in the GNOME top bar, with its menu open](screenshot.png)

## What it does

- Panel button with a lilac chat bubble (`icon.svg`, original artwork, not the Meta logo)
- Menu with:
  - **Open {name} — app**: a dedicated Chrome/Chromium window (`--app=https://muse.ai`), without tabs; falls back to the default browser if no Chrome/Chromium/Brave is found
  - **Open {name} in browser**: a tab in the default browser
  - **About {name}**

## Install

Requires GNOME Shell 51 (tested on Ubuntu 26.10).

```bash
# from the release zip, or by cloning this repo:
unzip muse-assistant-gnome-shell.zip -d ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com
glib-compile-schemas ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com/schemas/
gnome-extensions enable muse-assistant@koshnarek.com
```

Then log out and back in (or restart GNOME Shell) and set the name:

```bash
gnome-extensions prefs muse-assistant@koshnarek.com
```

## Preferences

- **Assistant name**: the button and menu label (default: `Muse`)
- **Open as app**: on, opens in a dedicated window; off, opens in a tab

## Why the name doesn't come from the Muse account

There is no public API for the personal Muse assistant (muse.ai) that
exposes the assistant's name. The Meta Model API (`https://api.meta.ai/v1`)
is an inference API for the Muse Spark/Wonder models — it is for building
your own agent, not for reading someone's personal assistant identity.
The extension runs in GNOME Shell, with no login, so local configuration
via GSettings is the standard GNOME way to do this.

The extension stores no password or token: it only opens the site in the
browser, where the login is already saved.

## Building the package

```bash
make pack       # builds muse-assistant-gnome-shell.zip (EGO upload)
make install    # builds the zip and installs it locally
make check      # checks the JS, compiles translations and schema, runs shexli if installed
make clean      # removes generated files
```

## Release (tag + zip)

1. Bump `version` in `metadata.json` and commit it to `main`.
2. GitHub → Actions → **Release** → **Run workflow** (branch: `main`).
3. The workflow reads the version from `metadata.json`, creates the tag
   `v<version>` (if it doesn't exist yet), builds the zip with `make pack`,
   and publishes a GitHub Release with the zip attached.
4. Download the zip from the release and upload it at
   https://extensions.gnome.org/upload

Pushing a tag manually (`git tag v6 && git push origin v6`) triggers the
same build. Re-running the workflow for an existing tag just rebuilds the
zip and re-uploads it.

The zip deliberately excludes `schemas/gschemas.compiled` — EGO generates
it on install. On a manual install, run `glib-compile-schemas` on the
installed `schemas/` directory, as in “Install” above.

## Languages (i18n)

The interface follows the system language, via Gettext:

- **English** is the source language: strings are in English in the code
- **Portuguese (Brazil)** is translated in `po/pt_BR.po`; the compiled
  `.mo` in `locale/pt_BR/LC_MESSAGES/muse-assistant@koshnarek.com.mo` is
  generated when building the package and is not committed to the repo

To compile the translations (without needing `msgfmt` installed):

```bash
python3 tools/compile-translations.py
```

To translate to another language, copy `po/muse-assistant@koshnarek.com.pot`
to `po/<language>.po`, translate the `msgstr` entries, run the script above,
and the generated `.mo` in `locale/<language>/LC_MESSAGES/` is included in
the package.

## Files

| File | Role |
| --- | --- |
| `metadata.json` | Name, UUID `muse-assistant@koshnarek.com`, Shell 51, settings schema |
| `extension.js` | Panel button and menu |
| `prefs.js` | Preferences (assistant name, open as app) |
| `stylesheet.css` | Button styling |
| `icon.svg` | Chat bubble |
| `screenshot.png` | Screenshot used in this README |
| `schemas/org.gnome.shell.extensions.muse-assistant.gschema.xml` | Settings (GSettings) |
| `.github/workflows/release.yml` | GitHub Action: creates the tag, builds the zip and publishes the release |
| `Makefile` | Builds the zip (`make pack`), installs (`make install`) and checks (`make check`) |
| `locale/pt_BR/LC_MESSAGES/muse-assistant@koshnarek.com.mo` | Compiled pt_BR translation (generated, not committed) |
| `po/` | Translation sources (`.pot` + `pt_BR.po`) |
| `tools/compile-translations.py` | Compiles `.po` files to `.mo` without needing `msgfmt` |
| `README.pt-BR.md` | This README in Portuguese |

