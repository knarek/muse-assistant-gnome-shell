# <img src="icon.svg" width="52" align="center" alt="Ícone da extensão Muse"> Muse — GNOME Shell Extension

[English](README.md) · **Português (Brasil)**

Um botão na barra superior do GNOME que abre o chat da Muse (muse.ai).

O nome do assistente **não é fixo no código**: ele vem das preferências da
extensão (GSettings, chave `assistant-name`, padrão `Muse`). Cada pessoa
coloca o nome do próprio assistente — por exemplo, Nova — nas preferências,
e o rótulo e o menu atualizam na hora, sem reinstalar.

![Extensão Muse na barra superior do GNOME, com o menu aberto](screenshot.png)

## O que faz

- Botão no painel com um balão de chat lilás (`icon.svg`, original, sem usar o logo da Meta)
- Menu com:
  - **Abrir {nome} — app**: janela própria do Chrome/Chromium (`--app=https://muse.ai`), sem abas; cai para o navegador padrão se nenhum Chrome/Chromium/Brave for encontrado
  - **Abrir {nome} no navegador**: aba no navegador padrão
  - **Sobre {nome}**

## Instalar

Requer GNOME Shell 51 (testado no Ubuntu 26.10).

```bash
# a partir do zip de release, ou clonando este repo:
unzip muse-assistant-gnome-shell.zip -d ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com
glib-compile-schemas ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com/schemas/
gnome-extensions enable muse-assistant@koshnarek.com
```

Depois faça logout/login (ou reinicie o GNOME Shell) e configure o nome:

```bash
gnome-extensions prefs muse-assistant@koshnarek.com
```

## Preferências

- **Nome do assistente**: o rótulo do botão e do menu (padrão: `Muse`)
- **Abrir como app**: ligado, abre numa janela própria; desligado, abre numa aba

## Por que o nome não vem da conta da Muse

Não há API pública do assistente pessoal da Muse (muse.ai) que exponha o
nome do assistente. A Meta Model API (`https://api.meta.ai/v1`) é uma API de
inferência para os modelos Muse Spark/Wonder — ela serve para construir o
seu próprio agente, não para ler a identidade do assistente pessoal de
alguém. A extensão roda no GNOME Shell, sem login, então a configuração
local via GSettings é o caminho padrão do GNOME para isso.

A extensão não guarda senha nem token: só abre o site no navegador, onde o
login já está salvo.

## Montar o pacote (build)

```bash
make pack       # gera muse-assistant-gnome-shell.zip (upload do EGO)
make install    # gera o zip e instala localmente
make check      # checa o JS, compila traduções e schema, roda o shexli se instalado
make clean      # apaga os arquivos gerados
```

O zip exclui de propósito o `schemas/gschemas.compiled` — o EGO gera ele
na instalação. Na instalação manual, rode o `glib-compile-schemas` na
pasta `schemas/` instalada, como em “Instalar” acima.

## Idiomas (i18n)

A interface segue o idioma do sistema, via Gettext:

- **Inglês** é o idioma-fonte: as strings estão em inglês no código
- **Português (Brasil)** está traduzido em `po/pt_BR.po`; o `.mo` compilado
  em `locale/pt_BR/LC_MESSAGES/muse-assistant@koshnarek.com.mo` é gerado na
  hora de montar o pacote e não vai para o repo

Para compilar as traduções (sem precisar do `msgfmt` instalado):

```bash
python3 tools/compile-translations.py
```

Para traduzir para outro idioma, copie `po/muse-assistant@koshnarek.com.pot`
para `po/<idioma>.po`, traduza os `msgstr`, rode o script acima e o `.mo`
gerado em `locale/<idioma>/LC_MESSAGES/` já é incluído no pacote.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `metadata.json` | Nome, UUID `muse-assistant@koshnarek.com`, Shell 51, schema de settings |
| `extension.js` | Botão no painel e menu |
| `prefs.js` | Preferências (nome do assistente, abrir como app) |
| `stylesheet.css` | Visual do botão |
| `icon.svg` | Balão de chat |
| `screenshot.png` | Captura de tela usada neste README |
| `schemas/org.gnome.shell.extensions.muse-assistant.gschema.xml` | Configurações (GSettings) |
| `Makefile` | Monta o zip (`make pack`), instala (`make install`) e checa (`make check`) |
| `locale/pt_BR/LC_MESSAGES/muse-assistant@koshnarek.com.mo` | Tradução pt_BR compilada (gerada, não vai para o repo) |
| `po/` | Fontes de tradução (`.pot` + `pt_BR.po`) |
| `tools/compile-translations.py` | Compila os `.po` em `.mo` sem precisar do `msgfmt` |

