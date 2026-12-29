#!/bin/sh
# Desliga o módulo: a linha Inspector sai de Páginas e o meu-bot encerra a interface dele. Não há o que desfazer aqui: o
# instalador não grava nada além da pasta do módulo, que é do meu-bot.
set -eu
AQUI=$(cd "$(dirname "$0")" && pwd)
. "$AQUI/config.sh"
: "${MODULO_DIR:?rode pelo meu-bot (página Módulos): falta MODULO_DIR}"
echo "$ID=desligado (a linha Inspector sai de Páginas e a interface dele para)"
