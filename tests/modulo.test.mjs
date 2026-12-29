// O módulo Inspector: o manifesto que o meu-bot lê e os dois scripts que ele roda na máquina (ligar e desligar), com
// uma casa de mentira (HOME) para não tocar no meu-bot de quem roda o teste. O recurso mora no app: aqui se confere que
// o módulo só existe, sem gravar, baixar nem pôr nada no turno do agente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const raiz = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const ler = (rel) => readFileSync(path.join(raiz, rel), 'utf8');
const manifesto = JSON.parse(ler('modulos.json'));
const m = manifesto.modulos[0];
const ID = "inspector", PRODUTO = "meu-bot-inspector";
const LIGADO = "inspector=ligado (para quem tem o Controle externo (MCP), a linha Inspector aparece em Páginas)";
const DESLIGADO = "inspector=desligado (a linha Inspector sai de Páginas e a interface dele para)";

/** Uma casa nova, com a pasta que o meu-bot daria ao módulo. */
function casa() {
  const home = mkdtempSync(path.join(tmpdir(), `${ID}-`));
  const dir = path.join(home, '.local', 'share', 'meu-bot', 'modulos', ID);
  return {
    home, dir,
    rodar(script) { return execFileSync('sh', [path.join(raiz, ID, script)], { env: { PATH: process.env.PATH, HOME: home, MODULO_DIR: dir }, encoding: 'utf8' }).trim().split('\n'); },
    fim() { rmSync(home, { recursive: true, force: true }); },
  };
}

test('o manifesto: um módulo só, sem página, sem teste e sem nada para o turno do agente, com a versão igual em todo canto', () => {
  assert.equal(manifesto.produto, PRODUTO);
  assert.match(manifesto.produto, /^meu-bot-[a-z0-9-]{1,30}$/);
  assert.equal(manifesto.modulos.length, 1, 'importar pelo link pede um módulo por repositório');
  // O id é o que o app reconhece (MODULOS_DO_APP, no meu-bot): mudar aqui desliga o recurso de quem atualizar.
  assert.equal(m.id, ID); assert.equal(m.pasta, ID);
  assert.equal(m.pagina, undefined); assert.equal(m.testar, undefined); assert.equal(m.credenciais, undefined); assert.equal(m.requer, undefined);
  assert.match(ler(`${ID}/config.sh`), new RegExp(`^ID=${ID}$`, 'm'));
  for (const s of [m.instalar, m.desinstalar]) { const f = path.join(raiz, m.pasta, s); assert.ok(existsSync(f), s); assert.ok((statSync(f).mode & 0o111) !== 0, `${s} roda`); }
  for (const f of ['turno.json', 'provedores.json', 'testar.sh']) assert.equal(existsSync(path.join(raiz, ID, f)), false, `${f}: este módulo não põe nada no agente nem tem teste`);
  assert.match(m.versao, /^\d+\.\d+\.\d+$/);
  assert.equal(JSON.parse(ler('package.json')).version, m.versao);
  assert.equal(JSON.parse(ler('package.json')).name, PRODUTO);
  assert.equal(/^## (\d+\.\d+\.\d+)$/m.exec(ler(`${ID}/CHANGELOG.md`))?.[1], m.versao, 'a versão de cima do CHANGELOG é a do módulo');
  // Os limites do meu-bot para a ficha: textos curtos, passos com um jeito conhecido de concluir.
  assert.ok(m.rotulo.length <= 80 && m.descricao.length <= 600 && m.categoria.length <= 40);
  assert.ok(m.guia.paraQue.length <= 600 && m.guia.cuidados.length <= 8 && m.guia.cuidados.every((c) => c.length <= 300) && m.guia.texto.length <= 20 && m.guia.texto.every((t) => t.length <= 1200));
  assert.ok(m.passos.length <= 10 && m.passos.every((p) => /^[a-z][a-z0-9-]{0,40}$/.test(p.id) && p.titulo.length <= 100 && p.texto.length <= 1200 && ['ligado', 'manual'].includes(p.conclui)));
  assert.equal(m.passos[0].conclui, 'ligado'); assert.equal(new Set(m.passos.map((p) => p.id)).size, m.passos.length);
  assert.ok(m.requisitos.every((r) => r.length <= 200));
});

test('ligar só garante a pasta do módulo, fechada para os outros, e avisa; pode rodar de novo', () => {
  const c = casa();
  try {
    assert.deepEqual(c.rodar('instalar.sh'), [LIGADO]);
    assert.equal(statSync(c.dir).mode & 0o077, 0, 'só quem é dono lê');
    assert.deepEqual(readdirSync(c.dir), [], 'o módulo não grava nada: a marca de ligado é do meu-bot');
    writeFileSync(path.join(c.dir, 'ligado'), ''); writeFileSync(path.join(c.dir, 'VERSION'), '0.1.0\n');
    assert.deepEqual(c.rodar('instalar.sh'), [LIGADO]);
    assert.deepEqual(readdirSync(c.dir).sort(), ['VERSION', 'ligado'], 'rodar de novo não mexe no que o meu-bot guardou');
  } finally { c.fim(); }
});

test('desligar só avisa e não mexe em nada; desligar de novo, ou sem a pasta, não é erro', () => {
  const c = casa();
  try {
    assert.deepEqual(c.rodar('desinstalar.sh'), [DESLIGADO], 'sem nunca ter ligado');
    assert.equal(existsSync(c.dir), false);
    c.rodar('instalar.sh'); writeFileSync(path.join(c.dir, 'ligado'), ''); // a marca é do meu-bot: o módulo não mexe nela
    assert.deepEqual(c.rodar('desinstalar.sh'), [DESLIGADO]);
    assert.deepEqual(readdirSync(c.dir), ['ligado']);
    assert.deepEqual(c.rodar('desinstalar.sh'), [DESLIGADO]);
  } finally { c.fim(); }
});

test('sem a pasta do módulo (rodado fora do meu-bot), ligar e desligar param com a frase certa', () => {
  for (const s of ['instalar.sh', 'desinstalar.sh']) {
    assert.throws(() => execFileSync('sh', [path.join(raiz, ID, s)], { env: { PATH: process.env.PATH, HOME: tmpdir() }, encoding: 'utf8', stdio: 'pipe' }), /rode pelo meu-bot \(página Módulos\): falta MODULO_DIR/);
  }
});

test('os scripts não saem da pasta do módulo: nada de rede, de instalador nem de casa da pessoa', () => {
  for (const s of ['instalar.sh', 'desinstalar.sh', 'config.sh']) {
    const codigo = ler(`${ID}/${s}`).split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
    assert.doesNotMatch(codigo, /\b(curl|wget|npm|npx|pip|brew|apt|git|ssh|nc|sudo)\b/, s);
    assert.doesNotMatch(codigo, /\$HOME|~\//, `${s} só usa a pasta que o meu-bot passa`);
  }
  // A casa fica como estava: só a pasta do módulo nasce.
  const c = casa();
  try {
    mkdirSync(path.join(c.home, 'guardado')); writeFileSync(path.join(c.home, 'guardado', 'x'), '1');
    c.rodar('instalar.sh'); c.rodar('desinstalar.sh');
    assert.deepEqual(readdirSync(c.home).sort(), ['.local', 'guardado']);
    assert.deepEqual(readdirSync(path.join(c.home, '.local', 'share', 'meu-bot', 'modulos')), [ID]);
  } finally { c.fim(); }
});
