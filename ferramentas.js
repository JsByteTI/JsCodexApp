'use strict';

// Baixa do Google as ferramentas do Android que os outros comandos usam, para a pasta ferramentas/:
//   npm run ferramentas

const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');
const { findAdb } = require('./comum');

const FROM = 'https://dl.google.com/android/repository/';
const TERMS = 'https://developer.android.com/studio/terms';
// Endereços, tamanhos e somas de https://dl.google.com/android/repository/repository2-3.xml
const BUILD_TOOLS = {
  linux: ['build-tools_r34-linux.zip', 61224257, 'd6d58e0c6925a9e4d9a541e84cd1f405c2f9d2a9'],
  darwin: ['build-tools_r34-macosx.zip', 76559180, '00e1301387028f33753e38274401694e1a27c62f'],
  win32: ['build-tools_r34-windows.zip', 58253258, '62cfde1b6fcc3ad12a4d2ba1b537e752768bfd47'],
}[process.platform];
const PHONE_TOOLS = {
  linux: ['platform-tools_r37.0.3-linux.zip', 9571024, 'e1579b288a7ae4e9bc28dedec6a154d78b3c04ed'],
  darwin: ['platform-tools_r37.0.3-darwin.zip', 16597626, 'd48920e2650321710b4d15d3acd9e277d59cd55b'],
  win32: ['platform-tools_r37.0.3-win.zip', 8188601, '7fea85bc18d0480bc81d3603952d666f49496e5a'],
}[process.platform];
const PLATFORM = ['platform-33-ext3_r03.zip', 67334237, '394bc86d8d3452aa4d419b67743025a6fb2cd9d0'];

const target = path.join(__dirname, 'ferramentas');

const mb = (bytes) => (bytes / 1e6).toFixed(1).replace('.', ',');
const step = (text) => console.log(`  ${text}`);

/** Uma linha só, que se atualiza; fora de um terminal, uma linha a cada 25%. */
function progress(size) {
  const start = Date.now();
  let shown = 0;
  let quarter = 0;
  return (done) => {
    const now = Date.now();
    const part = Math.min(done / size, 1);
    const speed = done / Math.max((now - start) / 1000, 0.1);
    const left = Math.ceil((size - done) / speed);
    const line = `${String(Math.floor(part * 100)).padStart(3)}%  ${mb(done)} de ${mb(size)} MB  ${mb(speed)} MB/s${done < size ? `  faltam ${left} s` : ''}`;
    if (process.stdout.isTTY) {
      if (now - shown < 150 && done < size) return;
      shown = now;
      const filled = Math.round(part * 20);
      process.stdout.write(`\r  Baixando  [${'#'.repeat(filled)}${'.'.repeat(20 - filled)}] ${line}\x1b[K${done >= size ? '\n' : ''}`);
    } else if (Math.floor(part * 4) > quarter) {
      quarter = Math.floor(part * 4);
      step(`Baixando  ${line}`);
    }
  };
}

async function download(url, size) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`o Google respondeu ${response.status} para ${url}`);
  const show = progress(size);
  const parts = [];
  let done = 0;
  try {
    for await (const part of response.body) {
      parts.push(part);
      done += part.length;
      show(done);
    }
  } catch (err) {
    if (process.stdout.isTTY) console.log();
    throw new Error('a conexão caiu no meio do download; rode de novo', { cause: err });
  }
  return Buffer.concat(parts);
}

const filesIn = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, item) => sum + (item.isDirectory() ? filesIn(path.join(dir, item.name)) : 1), 0);

async function install([file, size, sum], place) {
  const dir = path.join(target, place);
  step(`Endereço  ${FROM}${file}`);
  const data = await download(FROM + file, size);
  step('Conferindo se o arquivo chegou inteiro...');
  if (crypto.createHash('sha1').update(data).digest('hex') !== sum) throw new Error(`${file} chegou diferente do esperado; tente de novo`);
  const work = fs.mkdtempSync(path.join(target, 'baixando-'));
  try {
    const zip = path.join(work, file);
    const out = path.join(work, 'conteudo');
    fs.writeFileSync(zip, data);
    fs.mkdirSync(out);
    step('Extraindo os arquivos...');
    // O tar do Windows e o do macOS abrem zip; o do Linux, não.
    if (process.platform === 'linux') execFileSync('unzip', ['-q', zip, '-d', out], { stdio: 'inherit' });
    else execFileSync('tar', ['-xf', zip, '-C', out], { stdio: 'inherit' });
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    fs.renameSync(path.join(out, fs.readdirSync(out)[0]), dir); // o zip traz uma pasta só
    step(`Pronto    ${filesIn(dir)} arquivos em ${dir}`);
  } catch (err) {
    throw err.code === 'ENOENT' && err.path === 'unzip' ? new Error('falta o unzip; no Ubuntu: sudo apt install unzip') : err;
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

async function main() {
  if (!BUILD_TOOLS) throw new Error(`o Google não tem as ferramentas para ${process.platform}`);
  const adb = findAdb();
  const items = [
    [BUILD_TOOLS, 'build-tools/34.0.0', 'Ferramentas de montagem do Android'],
    [PLATFORM, 'platforms/android-33', 'Plataforma do Android 13'],
    [PHONE_TOOLS, 'platform-tools', 'Conexão com o celular (adb)', adb],
  ].map(([download, place, title, ready]) => ({ download, place, title, ready: ready ?? (fs.existsSync(path.join(target, place)) && path.join(target, place)) }));
  const missing = items.filter(({ ready }) => !ready);
  if (missing.length) {
    console.log(`Vou baixar do Google cerca de ${Math.round(missing.reduce((sum, { download: [, size] }) => sum + size, 0) / 1e6)} MB de ferramentas do Android.\nElas têm termos de uso próprios: ${TERMS}\n`);
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await prompt.question('Você leu e aceita os termos? (sim/não) ');
    prompt.close();
    if (!/^s(im)?$/i.test(answer.trim())) return console.log('Nada foi baixado.');
  }
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(target)) if (name.startsWith('baixando-')) fs.rmSync(path.join(target, name), { recursive: true, force: true }); // sobra de um download interrompido
  for (const [i, { download, place, title, ready }] of items.entries()) {
    console.log(`\n[${i + 1}/${items.length}] ${title}`);
    if (ready) step(`Já está em ${ready}`);
    else await install(download, place);
  }
  console.log('\nTudo pronto. Agora rode: npm run build');
}

main().catch((err) => {
  console.error(`\nErro: ${err.message}${err.cause ? ` (${err.cause.message})` : ''}`);
  process.exitCode = 1;
});
