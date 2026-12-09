import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, mkdir, readFile, rename, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lockPath = path.join(root, 'dependencies', 'ships.lock.json');
const lock = JSON.parse(await readFile(lockPath, 'utf8'));
const archiveDirectory = path.join(root, '.cache', 'ships');
const archivePath = path.join(archiveDirectory, lock.archiveFile);

function run(command, args, cwd, label) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
  });
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || '').trim();
    throw new Error(`${label} (Exitcode ${result.status ?? 'unbekannt'}):\n${detail}`);
  }
  return result.stdout.trim();
}

async function sha256(filePath) {
  const bytes = await readFile(filePath);
  return createHash('sha256').update(bytes).digest('hex');
}

function checkToolchain() {
  if (process.version !== `v${lock.nodeVersion}`) {
    throw new Error(`Node ${lock.nodeVersion} wird benötigt; gefunden: ${process.version}.`);
  }
  const npmVersion = run('npm', ['--version'], root, 'npm-Version konnte nicht geprüft werden');
  if (npmVersion !== lock.npmVersion) {
    throw new Error(`npm ${lock.npmVersion} wird benötigt; gefunden: ${npmVersion}.`);
  }
}

async function prepare() {
  checkToolchain();
  await mkdir(archiveDirectory, { recursive: true });

  try {
    const existing = await stat(archivePath);
    if (existing.size === lock.archiveBytes && (await sha256(archivePath)) === lock.archiveSha256) {
      console.log(`PortOrbit Ships Cache gültig: ${lock.archiveSha256}`);
      return;
    }
    console.warn('PortOrbit Ships Cache ungültig; baue das festgelegte Quellpaket neu.');
    await rm(archivePath, { force: true });
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }

  const temporaryDirectory = await mkdtemp(path.join(tmpdir(), 'portorbit-ships-'));
  const sourceDirectory = path.join(temporaryDirectory, 'source');
  const packDirectory = path.join(temporaryDirectory, 'pack');
  const partialArchive = path.join(archiveDirectory, `.ships-${process.pid}.tgz`);

  try {
    await mkdir(packDirectory);
    run('git', ['clone', '--no-checkout', lock.repository, sourceDirectory], root, 'PortOrbit Ships Checkout fehlgeschlagen');
    run('git', ['-C', sourceDirectory, 'fetch', '--depth', '1', 'origin', lock.commit], root, 'PortOrbit Ships Revision konnte nicht geladen werden');
    run('git', ['-C', sourceDirectory, 'checkout', '--detach', lock.commit], root, 'PortOrbit Ships Revision konnte nicht ausgecheckt werden');

    const actualCommit = run('git', ['-C', sourceDirectory, 'rev-parse', 'HEAD'], root, 'PortOrbit Ships Commit konnte nicht gelesen werden');
    if (actualCommit !== lock.commit) throw new Error(`Falscher PortOrbit Ships Commit: ${actualCommit}`);

    const sourceLockPath = path.join(sourceDirectory, 'package-lock.json');
    if ((await sha256(sourceLockPath)) !== lock.sourceLockfileSha256) {
      throw new Error('Das Ships-Quell-Lockfile stimmt nicht mit der freigegebenen Prüfsumme überein.');
    }

    run('npm', ['ci', '--no-audit', '--no-fund'], sourceDirectory, 'Ships-Abhängigkeiten konnten nicht reproduzierbar installiert werden');
    run('npm', ['run', 'build:lib'], sourceDirectory, 'PortOrbit Ships Library-Build fehlgeschlagen');
    const packOutput = run('npm', ['pack', '--json', '--pack-destination', packDirectory], sourceDirectory, 'PortOrbit Ships Paketbau fehlgeschlagen');
    const [packed] = JSON.parse(packOutput);
    if (packed?.name !== lock.packageName || packed?.version !== lock.packageVersion) {
      throw new Error(`Unerwartete Paketidentität: ${packed?.name ?? 'unbekannt'}@${packed?.version ?? 'unbekannt'}`);
    }
    if (packed.size !== lock.archiveBytes || packed.integrity !== lock.archiveIntegrity) {
      throw new Error('Der Paketbau weicht von Größe oder SRI der geprüften Referenz ab.');
    }
    const packagedFiles = new Set((packed.files ?? []).map(({ path: filePath }) => filePath));
    for (const required of ['LICENSE', 'dist/core.js', 'dist/pixi.js', 'dist/types/core.d.ts', 'dist/types/pixi.d.ts']) {
      if (!packagedFiles.has(required)) throw new Error(`Im Paket fehlt der erforderliche Eintrag ${required}.`);
    }

    const generatedArchive = path.join(packDirectory, packed.filename);
    if ((await sha256(generatedArchive)) !== lock.archiveSha256) {
      throw new Error('Der Paketbau weicht von der SHA256-Prüfsumme der geprüften Referenz ab.');
    }
    await copyFile(generatedArchive, partialArchive);
    await rename(partialArchive, archivePath);
    console.log(`PortOrbit Ships reproduzierbar gebaut: ${lock.commit}`);
    console.log(`Archiv SHA256: ${lock.archiveSha256}`);
  } finally {
    await rm(partialArchive, { force: true });
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

try {
  await prepare();
} catch (error) {
  console.error(`PortOrbit Ships Vorbereitung fehlgeschlagen: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
