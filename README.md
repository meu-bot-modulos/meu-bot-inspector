# meu-bot-inspector

[![MBP 1](https://img.shields.io/badge/MBP-1-2f6feb)](https://github.com/meu-bot-modulos/meu-bot-protocol)

O módulo **Inspector** do [meu-bot](https://agentesgrok.com), num repositório só dele, para entrar no app pelo link:
página **Módulos › Meus módulos › Importar pelo link**.

Com este módulo ligado, a linha **Inspector** aparece em Páginas, na lateral do meu-bot. Ela abre a interface oficial
do [MCP Inspector](https://github.com/modelcontextprotocol/inspector), já conectada ao controle externo (MCP) do app:
você vê as ferramentas e chama uma a uma, sem montar um cliente.

## Como incluir

1. No app, abra **Módulos** e, em **Meus módulos**, cole `meu-bot-modulos/meu-bot-inspector` e clique em
   **Importar pelo link**. (O Inspector não tem cartão na página Módulos: ele entra só por aqui.)
2. Confira a prévia (nome, versão, arquivos e commit) e clique em **Instalar**: o módulo já sai ligado.
3. Na lateral, em **Páginas**, clique em **Inspector**.

Para tirar, desligue o módulo na ficha dele ou clique em **Remover**, em **Meus módulos**: a linha sai de Páginas e a
interface para.

## O que precisa

- **O Controle externo (MCP) na conta**: o adicional, ou o plano Pro. Sem ele o módulo liga, mas a linha Inspector não
  aparece: o Inspector fala com o controle externo do app, e não é um jeito de usá-lo sem ter.
- **meu-bot no Mac.** No Windows a página Inspector ainda não existe.
- **Node.js 22.19 ou mais novo no seu computador, com o `npx`**: é por ele que o app sobe a interface. Na primeira vez
  ela baixa o pacote do MCP Inspector.

## O que o módulo faz na máquina

Nada além de existir. A página Inspector já vem dentro do meu-bot; o que o app olha é se este módulo está ligado na
máquina da janela (a marca que o próprio meu-bot grava em `~/.local/share/meu-bot/modulos/inspector`). Os scripts não
sobem serviço, não instalam nada, não leem chave e não põem nada no turno do agente. A interface do MCP Inspector quem
sobe é o app, no seu computador, e ela para quando o módulo é desligado ou removido.

| Arquivo | Para quê |
|---|---|
| `modulos.json` | a ficha do módulo (um módulo só, como o importar pelo link pede) |
| `inspector/instalar.sh` | liga: garante a pasta do módulo e avisa |
| `inspector/desinstalar.sh` | desliga: só avisa, porque não há o que desfazer |
| `inspector/config.sh` | o que os dois scripts dividem (o identificador) |
| `inspector/CHANGELOG.md` | o que mudou em cada versão |

## Para quem mexe aqui

```sh
npm test
```

Os testes rodam os dois scripts numa casa de mentira (um `HOME` temporário), sem tocar no meu-bot de quem testa. Ao
mudar o módulo, suba a `versao` no `modulos.json` e no `package.json` e escreva a seção dela em cima do
`inspector/CHANGELOG.md`.

Licença MIT.
