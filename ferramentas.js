'use strict';

// Baixa do Google as ferramentas do Android que o montar.js usa, para a pasta ferramentas/:
//   npm run ferramentas

const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');

const FROM = 'https://dl.google.com/android/repository/';
const TERMS = 'https://developer.android.com/studio/terms';
// Endereços, tamanhos e somas de https://dl.google.com/android/repository/repository2-3.xml
const BUILD_TOOLS = {
  linux: ['build-tools_r34-linux.zip', 61224257, 'd6d58e0c6925a9e4d9a541e84cd1f405c2f9d2a9'],
  darwin: ['build-tools_r34-macosx.zip', 76559180, '00e1301387028f33753e38274401694e1a27c62f'],
  win32: ['build-tools_r34-windows.zip', 58253258, '62cfde1b6fcc3ad12a4d2ba1b537e752768bfd47'],
}[process.platform];
const PLATFORM = ['platform-33-ext3_r03.zip', 67334237, '394bc86d8d3452aa4d419b67743025a6fb2cd9d0'];

const target = path.join(__dirname, 'ferramentas');

async function install([file, size, sum], place) {
  const dir = path.join(target, place);
  if (fs.existsSync(dir)) return console.log(`Já está aqui: ${place}`);
  console.log(`Baixando ${file} (${Math.round(size / 1e6)} MB)...`);
  const response = await fetch(FROM + file);
  if (!response.ok) throw new Error(`o Google respondeu ${response.status} para ${file}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (crypto.createHash('sha1').update(data).digest('hex') !== sum) throw new Error(`${file} chegou diferente do esperado; tente de novo`);
  const work = fs.mkdtempSync(path.join(target, 'baixando-'));
  try {
    const zip = path.join(work, file);
    const out = path.join(work, 'conteudo');
    fs.writeFileSync(zip, data);
    fs.mkdirSync(out);
    // O tar do Windows e o do macOS abrem zip; o do Linux, não.
    if (process.platform === 'linux') execFileSync('unzip', ['-q', zip, '-d', out], { stdio: 'inherit' });
    else execFileSync('tar', ['-xf', zip, '-C', out], { stdio: 'inherit' });
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    fs.renameSync(path.join(out, fs.readdirSync(out)[0]), dir); // o zip traz uma pasta só
  } catch (err) {
    throw err.code === 'ENOENT' && err.path === 'unzip' ? new Error('falta o unzip; no Ubuntu: sudo apt install unzip') : err;
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

async function main() {
  if (!BUILD_TOOLS) throw new Error(`o Google não tem as ferramentas para ${process.platform}`);
  console.log(`Vou baixar do Google cerca de ${Math.round((BUILD_TOOLS[1] + PLATFORM[1]) / 1e6)} MB de ferramentas do Android.\nElas têm termos de uso próprios: ${TERMS}\n`);
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question('Você leu e aceita os termos? (sim/não) ');
  prompt.close();
  if (!/^s(im)?$/i.test(answer.trim())) return console.log('Nada foi baixado.');
  fs.mkdirSync(target, { recursive: true });
  await install(BUILD_TOOLS, 'build-tools/34.0.0');
  await install(PLATFORM, 'platforms/android-33');
  console.log('\nPronto. Agora rode: npm run build');
}

main().catch((err) => {
  console.error(`\nErro: ${err.message}${err.cause ? ` (${err.cause.message})` : ''}`);
  process.exitCode = 1;
});
