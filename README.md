# <img src="icon.svg" width="52" align="center" alt="Muse extension icon"> Muse — GNOME Shell Extension

**English** · [Português (Brasil)](README.pt-BR.md)

A button in the GNOME top bar that opens the Muse chat (muse.ai).

The assistant name is **not hardcoded**: it comes from the extension
preferences (GSettings, key `assistant-name`, default `Muse`). Each person
sets the name of their own assistant — for example, Nova — in the
preferences, and the label and menu update immediately, without reinstalling.

![Muse extension in the GNOME top bar, with its menu open](screenshot.png)

The menu offers:

- **Open {name} — app**: a dedicated Chrome/Chromium window
  (`--app=https://muse.ai`), without tabs; falls back to the default
  browser if no Chrome/Chromium/Brave is found
- **Open {name} in browser**: a tab in the default browser
- **About {name}**

## Requirements

- GNOME Shell 51 (tested on Ubuntu 26.10)
- A Muse account signed in in your browser (the extension stores no
  password or token: it only opens the site, where the login is saved)

## Install

From [extensions.gnome.org](https://extensions.gnome.org) (search for
"Muse"), or manually from a release zip:

```sh
gnome-extensions install --force muse-assistant-gnome-shell.zip
glib-compile-schemas ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com/schemas/
gnome-extensions enable muse-assistant@koshnarek.com
```

(The `glib-compile-schemas` step is only needed for manual installs;
extensions.gnome.org does it for you.) Then log out and back in (or
restart GNOME Shell) and set the name in the preferences.

## Settings

Open the extension preferences to change:

- **Assistant name** — the button and menu label (default: `Muse`).
- **Open as app** — on, opens in a dedicated window; off, opens in a tab
  of the default browser.

### Why the name doesn't come from the Muse account

There is no public API for the personal Muse assistant (muse.ai) that
exposes the assistant's name. The Meta Model API (`https://api.meta.ai/v1`)
is an inference API for the Muse Spark/Wonder models — it is for building
your own agent, not for reading someone's personal assistant identity.
The extension runs in GNOME Shell, with no login, so local configuration
via GSettings is the standard GNOME way to do this.

## Development

```sh
make pack       # build muse-assistant-gnome-shell.zip (EGO upload)
make install    # build and install locally
make check      # syntax-check JS, compile translations and schema
make clean      # remove generated files
```

Releases are cut with the **Release** GitHub Actions workflow: bump
`version` in `metadata.json`, commit to `main`, then run the workflow.
It creates the `v<version>` tag, builds the zip and publishes a GitHub
Release with the zip attached, ready to upload at
<https://extensions.gnome.org/upload>.

## Translations

UI strings are in English in the code and translated with Gettext.
Portuguese (pt_BR) is included; see `po/`.

## License

GPL-2.0-or-later, like GNOME Shell itself.
