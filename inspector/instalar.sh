#!/bin/sh
# Liga o módulo. A página Inspector já vem dentro do meu-bot: este módulo só diz ao app que ela vale nesta máquina. A
# interface do MCP Inspector quem sobe é o app, no computador da pessoa. Não sobe serviço, não instala nada, não lê
# chave e não põe nada no turno do agente. Ligar não dá o Controle externo (MCP): sem ele na conta, a linha não aparece.
# Quem roda é o meu-bot (página Módulos), neste Mac ou por SSH numa cópia desta pasta: nada aqui olha para fora dela.
# Recebe MODULO_DIR (pasta do módulo na máquina). Pode rodar de novo à vontade: versão nova chama de novo.
set -eu
AQUI=$(cd "$(dirname "$0")" && pwd)
. "$AQUI/config.sh"
: "${MODULO_DIR:?rode pelo meu-bot (página Módulos): falta MODULO_DIR}"
mkdir -p "$MODULO_DIR"
chmod go-rwx "$MODULO_DIR"
echo "$ID=ligado (para quem tem o Controle externo (MCP), a linha Inspector aparece em Páginas)"
