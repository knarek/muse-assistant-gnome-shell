# <img src="icon.svg" width="52" align="center" alt="Ícone da extensão Muse"> Muse — GNOME Shell Extension

[English](README.md) · **Português (Brasil)**

Um botão na barra superior do GNOME que abre o chat da Muse (muse.ai).

O nome do assistente **não é fixo no código**: ele vem das preferências da
extensão (GSettings, chave `assistant-name`, padrão `Muse`). Cada pessoa
coloca o nome do próprio assistente — por exemplo, Nova — nas preferências,
e o rótulo e o menu atualizam na hora, sem reinstalar.

![Extensão Muse na barra superior do GNOME, com o menu aberto](screenshot.png)

O menu oferece:

- **Abrir {nome} — app**: janela própria do Chrome/Chromium
  (`--app=https://muse.ai`), sem abas; cai para o navegador padrão se
  nenhum Chrome/Chromium/Brave for encontrado
- **Abrir {nome} no navegador**: aba no navegador padrão
- **Sobre {nome}**

## Requisitos

- GNOME Shell 51 (testado no Ubuntu 26.10)
- Conta Muse logada no navegador (a extensão não guarda senha nem token:
  só abre o site, onde o login já está salvo)

## Instalação

Pelo [extensions.gnome.org](https://extensions.gnome.org) (procure por
"Muse") ou manualmente, a partir do zip de uma release:

```sh
gnome-extensions install --force muse-assistant-gnome-shell.zip
glib-compile-schemas ~/.local/share/gnome-shell/extensions/muse-assistant@koshnarek.com/schemas/
gnome-extensions enable muse-assistant@koshnarek.com
```

(O passo do `glib-compile-schemas` só é necessário na instalação manual;
o extensions.gnome.org faz isso por você.) Depois, faça logout e login
(ou reinicie o GNOME Shell) e configure o nome nas preferências.

## Configurações

Nas preferências da extensão você pode mudar:

- **Nome do assistente** — o rótulo do botão e do menu (padrão: `Muse`).
- **Abrir como app** — ligado, abre em janela própria; desligado, abre
  numa aba do navegador padrão.

### Por que o nome não vem da conta da Muse

Não há API pública do assistente pessoal da Muse (muse.ai) que exponha
o nome do assistente. A Meta Model API (`https://api.meta.ai/v1`) é uma
API de inferência dos modelos Muse Spark/Wonder — serve para construir o
próprio agente, não para ler a identidade do assistente pessoal de alguém.
A extensão roda no GNOME Shell, sem login, então a configuração local via
GSettings é o caminho padrão do GNOME para isso.

## Desenvolvimento

```sh
make pack       # gera muse-assistant-gnome-shell.zip (upload no EGO)
make install    # gera e instala localmente
make check      # checa sintaxe JS, compila traduções e schema
make clean      # remove arquivos gerados
```

As releases são geradas pelo workflow **Release** do GitHub Actions:
suba a `version` no `metadata.json`, faça commit na `main` e execute o
workflow. Ele cria a tag `v<version>`, gera o zip e publica uma Release
no GitHub com o zip anexado, pronto para subir em
<https://extensions.gnome.org/upload>.

## Traduções

As strings da interface estão em inglês no código e são traduzidas com
Gettext. Português (pt_BR) já vem incluído; veja a pasta `po/`.

## Licença

GPL-2.0-or-later, como o próprio GNOME Shell.
