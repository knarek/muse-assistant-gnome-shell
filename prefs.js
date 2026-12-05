/* Muse extension preferences (GNOME Shell 51)
 *
 * i18n: UI strings are in English in the code (msgid) and are
 * translated via Gettext. The Portuguese (pt_BR) translation
 * is in po/pt_BR.po, compiled to
 * locale/pt_BR/LC_MESSAGES/muse-assistant@koshnarek.com.mo.
 * The language shown follows the system language.
 */

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import { ExtensionPreferences, gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class MuseAssistantPreferences extends ExtensionPreferences {
    constructor(metadata) {
        super(metadata);
        this.initTranslations();
    }

    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage();

        const group = new Adw.PreferencesGroup({
            title: _('Assistant'),
            description: _('The name is just a local label: it appears on the top-bar button and in the menu. The extension does not read your Muse account.'),
        });

        const nameRow = new Adw.EntryRow({
            title: _('Assistant name'),
        });
        nameRow.text = settings.get_string('assistant-name');
        settings.bind('assistant-name', nameRow, 'text',
            Gio.SettingsBindFlags.DEFAULT);
        group.add(nameRow);

        const appRow = new Adw.SwitchRow({
            title: _('Open as app'),
            subtitle: _('A dedicated Chrome/Chromium window, without tabs. Off, it opens in a tab of the default browser.'),
        });
        settings.bind('open-as-app', appRow, 'active',
            Gio.SettingsBindFlags.DEFAULT);
        group.add(appRow);

        page.add(group);
        window.add(page);
    }
}
