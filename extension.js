/* Muse — widget genérico para o GNOME Shell 51
 *
 * Um botão na barra superior do GNOME que abre o chat da Muse
 * (muse.ai). O nome do assistente NÃO é fixo no código: ele vem
 * das preferências da extensão (GSettings, chave
 * "assistant-name", padrão "Muse"). Cada pessoa coloca o nome
 * do próprio assistente — por exemplo, Zora — em
 * Configurações da extensão, e o rótulo e o menu atualizam
 * na hora, sem reinstalar.
 *
 * Não há como ler o nome direto da conta da Muse: a extensão
 * roda no GNOME Shell, sem login nem API pública da Muse, então
 * a configuração local é o caminho padrão do GNOME para isso.
 * Também não guarda senha nem token: só abre o site no
 * navegador, onde o login já está salvo.
 */

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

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
                // tenta o próximo navegador
            }
        }
    }
    return false;
}

function openInBrowser() {
    Gio.AppInfo.launch_default_for_uri(MUSE_URL, null);
}

export default class MuseAssistantExtension extends Extension {
    _assistantName() {
        const name = this._settings?.get_string('assistant-name')?.trim();
        return name || 'Muse';
    }

    _updateLabels() {
        const name = this._assistantName();
        if (this._label)
            this._label.text = name;
        if (this._openItem)
            this._openItem.label.text = `Abrir ${name} — app`;
        if (this._browserItem)
            this._browserItem.label.text = `Abrir ${name} no navegador`;
        if (this._aboutItem)
            this._aboutItem.label.text = `Sobre ${name}`;
    }

    enable() {
        this._settings = this.getSettings();

        this._indicator = new PanelMenu.Button(0.0, this.metadata.name, false);

        const box = new St.BoxLayout({ style_class: 'muse-panel-box' });
        // Ícone próprio, embutido na extensão (icon.svg: balão de chat
        // genérico, original, sem usar o logo da Meta). Não depende do
        // tema de ícones do sistema, então aparece igual em qualquer
        // instalação. Cai para um ícone genérico do tema se o arquivo
        // não estiver lá.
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
                'Sua assistente pessoal. O chat abre em muse.ai, no navegador.'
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
        // Destrói explicitamente tudo que enable() criou, antes do
        // indicador: os itens de menu e o rótulo são filhos do
        // indicador/menu, mas o analisador do EGO (e a revisão)
        // exige o destroy explícito de cada objeto criado.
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
