'use strict';

// O que os outros scripts usam: a configuração, conferida, e o lugar do APK.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = __dirname;
const exe = process.platform === 'win32' ? '.exe' : '';
const fail = (message) => {
  console.error(`\nErro: ${message}`);
  process.exit(1);
};

function readConfig() {
  let config;
  try {
    config = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
  } catch (err) {
    fail(`não consegui ler config.json: ${err.message}`);
  }
  if (!config.nome || /[<>&"\n]/.test(config.nome)) fail('confira "nome" em config.json');
  if (!/^[a-z]\w*(\.[a-z]\w*)+$/i.test(config.pacote)) fail('"pacote" em config.json deve ser como com.seunome.seuapp');
  if (config.pacote === 'com.jsbyte.jscodex') fail('esse pacote é do JsCodex oficial; escolha outro em config.json');
  if (!/^\d+(\.\d+)*$/.test(config.versao)) fail('"versao" em config.json deve ser como 1.0.0');
  if (!Number.isInteger(config.codigo) || config.codigo < 1) fail('"codigo" em config.json deve ser um número inteiro, maior a cada atualização');
  return config;
}

const apkOf = (config) => path.join(root, 'saida', `${config.nome.normalize('NFD').replace(/[^\w.-]+/g, '') || 'app'}-${config.versao}.apk`);

/** As pastas em que pode haver um Android SDK; a do npm run ferramentas vem primeiro. */
const sdks = [path.join(root, 'ferramentas'), process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, path.join(os.homedir(), 'Android/Sdk'), path.join(os.homedir(), 'Library/Android/sdk'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android/Sdk')].filter(Boolean);

/** O adb já instalado vem primeiro: dois de versões diferentes derrubam a conexão um do outro. */
function findAdb() {
  const places = [...(process.env.PATH ?? '').split(path.delimiter), ...sdks.map((sdk) => path.join(sdk, 'platform-tools'))];
  return places.filter(Boolean).map((dir) => path.join(dir, `adb${exe}`)).find((file) => fs.existsSync(file));
}

module.exports = { apkOf, exe, fail, findAdb, readConfig, root, sdks };
