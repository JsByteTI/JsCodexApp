'use strict';

// Instala e abre o seu APK no celular:
//   npm run abrir   no aparelho conectado, por USB ou Wi-Fi
//   npm run wifi    conecta um celular por Wi-Fi, sem cabo (Android 11 ou mais novo)

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const readline = require('node:readline/promises');
const { apkOf, fail, findAdb, readConfig } = require('./comum');

const tool = findAdb();
if (!tool) fail('falta o adb, que fala com o celular. Rode uma vez: npm run ferramentas');

const HOW = `Para conectar por USB:
  1. No celular, abra Configurações > Sobre o telefone > Informações do software e toque 7 vezes em Número de compilação.
  2. Volte, abra Opções do desenvolvedor e ligue a Depuração USB.
  3. Ligue o cabo e toque em Permitir no aviso que aparece no celular.

Para conectar por Wi-Fi, sem cabo: npm run wifi`;

function adb(...args) {
  const { stdout, stderr, status, error } = spawnSync(tool, args, { encoding: 'utf8', timeout: 300000 });
  if (error) fail(`o adb não respondeu (${error.code})`);
  return { ok: status === 0, text: `${stdout}\n${stderr}`.trim() };
}

async function ask(question) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await prompt.question(question)).trim();
  } finally {
    prompt.close();
  }
}

/** Os aparelhos que o adb vê: [{ id, state, model }]. */
function devices() {
  return adb('devices', '-l').text.split(/\r?\n/).map((line) => /^(\S+)\s+(device|offline|unauthorized|no permissions)\b(.*)$/.exec(line.trim())).filter(Boolean)
    .map(([, id, state, rest]) => ({ id, state, model: /model:(\S+)/.exec(rest)?.[1].replaceAll('_', ' ') ?? id }));
}

const by = ({ id }) => (/:\d+$|_adb-tls-connect/.test(id) ? 'Wi-Fi' : id.startsWith('emulator-') ? 'emulador' : 'USB');

async function choose() {
  const all = devices();
  const ready = all.filter(({ state }) => state === 'device');
  const wanted = process.env.ANDROID_SERIAL;
  if (wanted) return ready.find(({ id }) => id === wanted) ?? fail(`o aparelho ${wanted}, de ANDROID_SERIAL, não está conectado`);
  if (!ready.length) {
    if (all.some(({ state }) => state === 'unauthorized')) fail('desbloqueie o celular, toque em Permitir no aviso de depuração e rode de novo');
    if (all.some(({ state }) => state === 'no permissions')) fail('o sistema não deixou usar o USB. No Ubuntu ou Debian: sudo apt install android-sdk-platform-tools-common, e reconecte o cabo');
    if (all.length) fail('o celular está conectado, mas não responde. Desconecte, conecte e rode de novo');
    fail(`nenhum celular conectado.\n\n${HOW}`);
  }
  if (ready.length === 1) return ready[0];
  console.log('Há mais de um aparelho conectado:');
  ready.forEach((device, i) => console.log(`  ${i + 1}. ${device.model} por ${by(device)}`));
  return ready[Number(await ask('Qual deles? ')) - 1] ?? fail('escolha um número da lista');
}

async function open() {
  const config = readConfig();
  const apk = apkOf(config);
  if (!fs.existsSync(apk)) fail('o APK ainda não foi montado. Rode: npm run build');
  if (fs.statSync('config.json').mtimeMs > fs.statSync(apk).mtimeMs) fail('o config.json mudou depois do último APK. Rode: npm run build');
  const device = await choose();
  console.log(`[1/2] Instalando ${config.nome} em ${device.model}, por ${by(device)}. Pode levar um minuto...`);
  const { text } = adb('-s', device.id, 'install', '-r', apk);
  if (!/^Success\s*$/m.test(text)) {
    if (/UPDATE_INCOMPATIBLE|signatures do not match/.test(text)) fail(`já existe um app ${config.pacote} no celular com outra assinatura. Mude o "pacote" em config.json, ou desinstale o antigo, o que apaga as conversas dele`);
    if (/VERSION_DOWNGRADE/.test(text)) fail('o celular já tem uma versão mais nova. Aumente o "codigo" em config.json e rode npm run build');
    if (/INSUFFICIENT_STORAGE/.test(text)) fail('falta espaço no celular');
    if (/NO_MATCHING_ABIS/.test(text)) fail('este aparelho não é compatível: o app precisa de um telefone arm64-v8a');
    if (/OLDER_SDK/.test(text)) fail('este aparelho não é compatível: o app precisa do Android 8 ou mais novo');
    fail(`o celular recusou a instalação:\n${text}`);
  }
  console.log('[2/2] Abrindo...');
  const started = adb('-s', device.id, 'shell', 'am', 'start', '-n', `${config.pacote}/com.jsbyte.jsui.MainActivity`);
  if (/Error:|Exception/.test(started.text)) fail(`instalou, mas não abriu. Abra pelo ícone no celular.\n${started.text}`);
  console.log(`\nPronto: ${config.nome} está aberto no celular.`);
}

/** O endereço de conexão que o celular anuncia na rede; ele aparece alguns segundos depois do pareamento. */
async function announced(host) {
  for (let i = 0; i < 8; i++) {
    const found = adb('mdns', 'services').text.split(/\r?\n/).filter((line) => line.includes('_adb-tls-connect')).map((line) => /(\d+(?:\.\d+){3}:\d+)/.exec(line)?.[1]).find((address) => address?.startsWith(`${host}:`));
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return null;
}

const ADDRESS = /^\d{1,3}(\.\d{1,3}){3}:\d{2,5}$/;

async function wifi() {
  console.log(`O celular e o computador precisam estar na mesma rede Wi-Fi. No celular (Android 11 ou mais novo):
  1. Abra Configurações > Sobre o telefone > Informações do software e toque 7 vezes em Número de compilação.
  2. Volte, abra Opções do desenvolvedor e ligue a Depuração por Wi-Fi.
  3. Toque no nome Depuração por Wi-Fi e depois em Parear o dispositivo com um código.
Deixe essa tela aberta: ela mostra um código e um endereço, como 192.168.0.10:37123.\n`);
  const pairing = await ask('Endereço que aparece junto do código (Enter se já pareou antes): ');
  let address = null;
  if (pairing) {
    if (!ADDRESS.test(pairing)) fail('o endereço deve ser como 192.168.0.10:37123');
    const code = await ask('Código de 6 números: ');
    if (!/^\d{6}$/.test(code)) fail('o código tem 6 números');
    console.log('Pareando...');
    const paired = adb('pair', pairing, code);
    if (!/Successfully paired/.test(paired.text)) fail(`o celular não aceitou o pareamento. O código muda a cada vez: abra a tela de novo e repita.\n${paired.text}`);
    console.log('Pareado. Procurando o celular na rede...');
    address = await announced(pairing.split(':')[0]);
  }
  if (!address) {
    address = await ask('Endereço da tela Depuração por Wi-Fi, em "Endereço IP e porta" (é diferente do anterior): ');
    if (!ADDRESS.test(address)) fail('o endereço deve ser como 192.168.0.10:41555');
  }
  const connected = adb('connect', address);
  if (!/connected to/.test(connected.text) || /failed|cannot/.test(connected.text)) fail(`não consegui conectar em ${address}. Confira se a Depuração por Wi-Fi continua ligada.\n${connected.text}`);
  console.log(`\nConectado em ${address}. Agora rode: npm run abrir\nQuando terminar, desligue a Depuração por Wi-Fi no celular.`);
}

process.chdir(__dirname);
(process.argv[2] === 'wifi' ? wifi() : open()).catch((err) => fail(err.message));
