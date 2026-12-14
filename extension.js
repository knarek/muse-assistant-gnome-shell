/* Muse button for the GNOME top bar; opens muse.ai. */

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import { Extension, gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';

const MUSE_URL = 'https://muse.ai';

function openAsApp() {
    const browsers = [
        'google-chrome',
        'google-chrome-stable',
        'chromium',
        'chromium-browser',
        'brave-browser',
    ];
    for (const browser of browsers) {
        if (GLib.find_program_in_path(browser)) {
            try {
                GLib.spawn_command_line_async(`${browser} --app=${MUSE_URL}`);
                return true;
            } catch (e) {
                // try the next browser
            }
        }
    }
    return false;
}

function openInBrowser() {
    Gio.AppInfo.launch_default_for_uri(MUSE_URL, null);
}

export default class MuseAssistantExtension extends Extension {
    constructor(metadata) {
        super(metadata);
        this.initTranslations();
    }

    _assistantName() {
        const name = this._settings?.get_string('assistant-name')?.trim();
        return name || 'Muse';
    }

    _updateLabels() {
        const name = this._assistantName();
        if (this._label)
            this._label.text = name;
        if (this._openItem)
            this._openItem.label.text = _('Open %s — app').format(name);
        if (this._browserItem)
            this._browserItem.label.text = _('Open %s in browser').format(name);
        if (this._aboutItem)
            this._aboutItem.label.text = _('About %s').format(name);
    }

    enable() {
        this._settings = this.getSettings();

        this._indicator = new PanelMenu.Button(0.0, this.metadata.name, false);

        const box = new St.BoxLayout({ style_class: 'muse-panel-box' });
        // Bundled icon; fall back to a theme icon if missing.
        const iconFile = Gio.File.new_for_path(`${this.path}/icon.svg`);
        const icon = iconFile.query_exists(null)
            ? new St.Icon({
                gicon: Gio.FileIcon.new(iconFile),
                style_class: 'system-status-icon',
                icon_size: 16,
            })
            : new St.Icon({
                icon_name: 'applications-chat-symbolic',
                style_class: 'system-status-icon',
            });
        this._label = new St.Label({
            text: this._assistantName(),
            style_class: 'muse-panel-label',
        });
        box.add_child(icon);
        box.add_child(this._label);
        this._indicator.add_child(box);

        this._openItem = new PopupMenu.PopupMenuItem('');
        this._openItem.connect('activate', () => {
            if (this._settings.get_boolean('open-as-app')) {
                if (!openAsApp())
                    openInBrowser();
            } else {
                openInBrowser();
            }
        });
        this._indicator.menu.addMenuItem(this._openItem);

        this._browserItem = new PopupMenu.PopupMenuItem('');
        this._browserItem.connect('activate', () => openInBrowser());
        this._indicator.menu.addMenuItem(this._browserItem);

        this._aboutItem = new PopupMenu.PopupMenuItem('');
        this._aboutItem.connect('activate', () => {
            Main.notify(
                this._assistantName(),
                _('Your personal assistant. The chat opens at muse.ai, in the browser.')
            );
        });
        this._indicator.menu.addMenuItem(this._aboutItem);

        this._updateLabels();

        this._settingsChangedId = this._settings.connect(
            'changed::assistant-name', () => this._updateLabels());

        Main.panel.addToStatusArea(this.uuid, this._indicator);
    }

    disable() {
        if (this._settings && this._settingsChangedId) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }
        this._settings = null;
        this._openItem?.destroy();
        this._browserItem?.destroy();
        this._aboutItem?.destroy();
        this._label?.destroy();
        this._indicator?.destroy();
        this._indicator = null;
        this._label = null;
        this._openItem = null;
        this._browserItem = null;
        this._aboutItem = null;
    }
}
