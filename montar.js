'use strict';

// Monta o seu APK do JsCodex:
//   npm run ferramentas   uma vez, se você não tem o Android SDK
//   npm run build
// O nome, o pacote e a versão vêm de config.json; o ícone, de res/.

const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = __dirname;
const exe = process.platform === 'win32' ? '.exe' : '';
const fail = (message) => {
  console.error(`\nErro: ${message}`);
  process.exit(1);
};
const run = (cmd, args, options) => {
  try {
    execFileSync(cmd, args, { cwd: root, stdio: 'inherit', ...options });
  } catch (err) {
    fail(`${path.basename(cmd)} falhou${err.code ? ` (${err.code})` : ''}`);
  }
};

const config = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
if (!config.nome || /[<>&"\n]/.test(config.nome)) fail('confira "nome" em config.json');
if (!/^[a-z]\w*(\.[a-z]\w*)+$/i.test(config.pacote)) fail('"pacote" em config.json deve ser como com.seunome.seuapp');
if (config.pacote === 'com.jsbyte.jscodex') fail('esse pacote é do JsCodex oficial; escolha outro em config.json');
if (!/^\d+(\.\d+)*$/.test(config.versao)) fail('"versao" em config.json deve ser como 1.0.0');
if (!Number.isInteger(config.codigo) || config.codigo < 1) fail('"codigo" em config.json deve ser um número inteiro, maior a cada atualização');

const java = (name) => (process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', name + exe) : name);
if (spawnSync(java('java'), ['-version'], { stdio: 'ignore' }).status !== 0 || spawnSync(java('keytool'), ['-help'], { stdio: 'ignore' }).error) {
  fail(`falta o Java, 11 ou mais novo. ${{ linux: 'No Ubuntu ou Debian: sudo apt install openjdk-17-jre-headless', darwin: 'No macOS: brew install openjdk@17' }[process.platform] ?? 'Baixe em https://adoptium.net'}`);
}

// A pasta baixada pelo npm run ferramentas vem primeiro; depois, um Android SDK que já exista.
const newest = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).map((name) => path.join(dir, name)) : []);
const found = [path.join(root, 'ferramentas'), process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, path.join(os.homedir(), 'Android/Sdk'), path.join(os.homedir(), 'Library/Android/sdk'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android/Sdk')]
  .filter(Boolean)
  .map((sdk) => ({
    platform: path.join(sdk, 'platforms/android-33/android.jar'),
    tools: newest(path.join(sdk, 'build-tools')).find((dir) => ['aapt', 'zipalign'].every((name) => fs.existsSync(path.join(dir, name + exe)))),
  }))
  .find(({ platform, tools }) => tools && fs.existsSync(platform));
if (!found) fail('faltam as ferramentas de montagem do Android. Rode uma vez: npm run ferramentas');
const { platform, tools } = found;
const signer = ['lib/apksigner.jar', 'apksigner.jar'].map((name) => path.join(tools, name)).find((file) => fs.existsSync(file));
if (!signer) fail(`apksigner.jar não encontrado em ${tools}`);

const key = path.resolve(root, process.env.ASSINATURA ?? 'assinatura.keystore');
const password = process.env.ASSINATURA_SENHA;
if (!fs.existsSync(key)) {
  console.log('Vou criar a sua assinatura. Escolha uma senha com 6 caracteres ou mais; ela não aparece enquanto você digita.\n');
  run(java('keytool'), ['-genkeypair', '-keystore', key, '-alias', 'app', '-keyalg', 'RSA', '-keysize', '4096', '-validity', '10000', '-dname', 'CN=App', ...(password ? ['-storepass:env', 'ASSINATURA_SENHA'] : [])]);
  if (!fs.existsSync(key)) fail('a assinatura não foi criada; rode de novo e repita a mesma senha');
  console.log(`\nAssinatura criada em ${key}. Guarde uma cópia dela e da senha: sem as duas não há como atualizar o app.\n`);
}

const work = path.join(root, 'saida');
fs.mkdirSync(work, { recursive: true });
const [manifest, raw, aligned] = ['AndroidManifest.xml', 'bruto.apk', 'alinhado.apk'].map((name) => path.join(work, name));
const values = { NOME: config.nome, PACOTE: config.pacote, VERSAO: config.versao, CODIGO: config.codigo };
fs.writeFileSync(manifest, fs.readFileSync(path.join(root, 'base/AndroidManifest.xml'), 'utf8').replace(/@@(\w+)@@/g, (_, name) => values[name]));

const base = path.join(root, 'base');
const libs = fs.readdirSync(path.join(base, 'lib/arm64-v8a')).map((name) => `lib/arm64-v8a/${name}`);
console.log(`Montando ${config.nome} ${config.versao} (${config.pacote})\nFerramentas: ${tools}\n`);
console.log('[1/4] Juntando o código do app, as telas e o ícone...');
run(path.join(tools, 'aapt' + exe), ['package', '-f', '-M', manifest, '-I', platform, '-S', path.join(root, 'res'), '-A', path.join(base, 'assets'), '-F', raw]);
console.log('[2/4] Colocando o Node.js e o motor da IA local...');
run(path.join(tools, 'aapt' + exe), ['add', raw, 'classes.dex', ...libs], { cwd: base, stdio: ['ignore', 'ignore', 'inherit'] });
console.log('[3/4] Alinhando o APK...');
run(path.join(tools, 'zipalign' + exe), ['-f', '4', raw, aligned]);

const out = path.join(work, `${config.nome.normalize('NFD').replace(/[^\w.-]+/g, '') || 'app'}-${config.versao}.apk`);
fs.rmSync(out, { force: true });
console.log(`[4/4] Assinando com ${path.basename(key)}...${password ? '' : ' Digite a senha da assinatura; ela não aparece na tela.'}`);
if (spawnSync(java('java'), ['-jar', signer, 'sign', '--ks', key, ...(password ? ['--ks-pass', 'env:ASSINATURA_SENHA'] : []), '--out', out, aligned], { stdio: ['inherit', 'inherit', 'pipe'] }).status !== 0) fail('o app não foi assinado. Confira a senha');
for (const file of [manifest, raw, aligned]) fs.rmSync(file, { force: true });
fs.rmSync(`${out}.idsig`, { force: true });
console.log(`\nPronto: ${out} (${(fs.statSync(out).size / 1e6).toFixed(1).replace('.', ',')} MB)`);
