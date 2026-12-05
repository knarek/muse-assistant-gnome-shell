/* Preferências da extensão Muse (GNOME Shell 51) */

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class MuseAssistantPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage();

        const group = new Adw.PreferencesGroup({
            title: 'Assistente',
            description: 'O nome é só um rótulo local: ele aparece no botão da barra superior e no menu. A extensão não lê a sua conta da Muse.',
        });

        const nameRow = new Adw.EntryRow({
            title: 'Nome do assistente',
        });
        nameRow.text = settings.get_string('assistant-name');
        settings.bind('assistant-name', nameRow, 'text',
            Gio.SettingsBindFlags.DEFAULT);
        group.add(nameRow);

        const appRow = new Adw.SwitchRow({
            title: 'Abrir como app',
            subtitle: 'Janela própria do Chrome/Chromium, sem abas. Desligado, abre numa aba do navegador padrão.',
        });
        settings.bind('open-as-app', appRow, 'active',
            Gio.SettingsBindFlags.DEFAULT);
        group.add(appRow);

        page.add(group);
        window.add(page);
    }
}
