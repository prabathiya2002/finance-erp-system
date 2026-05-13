const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..', '..');
const desktopDir = path.resolve(__dirname, '..');
const appDir = path.join(desktopDir, 'app');
const frontendDistDir = path.join(root, 'frontend', 'dist', 'app');
const backendTargetDir = path.join(root, 'backend', 'target');
const isWindows = process.platform === 'win32';

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
  ensureDir(dirPath);
}

function copyRecursive(src, dest) {
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }

  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function shouldBundleJava() {
  return process.argv.includes('--bundle-java');
}

function shouldBundleMongo() {
  return process.argv.includes('--bundle-mongo');
}

function resolveJavaHome() {
  const javaHome = process.env.JAVA_HOME;
  if (!javaHome) {
    return null;
  }

  const javaBinary = path.join(javaHome, 'bin', isWindows ? 'java.exe' : 'java');
  if (!fs.existsSync(javaBinary)) {
    return null;
  }

  return javaHome;
}

function copyBundledJava(runtimeDir) {
  const javaHome = resolveJavaHome();
  if (!javaHome) {
    console.warn('Skipping Java bundling: JAVA_HOME is not set to a valid JDK/JRE path.');
    return false;
  }

  const runtimeDest = path.join(runtimeDir, 'jre');
  copyRecursive(javaHome, runtimeDest);
  console.log(`Bundled Java runtime from: ${javaHome}`);
  return true;
}

function resolveMongodBinary() {
  if (process.env.MONGODB_HOME) {
    const fromHome = path.join(process.env.MONGODB_HOME, 'bin', isWindows ? 'mongod.exe' : 'mongod');
    if (fs.existsSync(fromHome)) {
      return fromHome;
    }
  }

  if (process.env.MONGODB_BIN) {
    const fromBin = path.join(process.env.MONGODB_BIN, isWindows ? 'mongod.exe' : 'mongod');
    if (fs.existsSync(fromBin)) {
      return fromBin;
    }
  }

  const whereCmd = isWindows ? 'where' : 'which';
  const whereResult = spawnSync(whereCmd, ['mongod'], {
    windowsHide: true,
    encoding: 'utf8'
  });

  if (whereResult.status === 0 && whereResult.stdout) {
    const first = whereResult.stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean);

    if (first && fs.existsSync(first)) {
      return first;
    }
  }

  if (isWindows) {
    const serverRoot = path.join('C:', 'Program Files', 'MongoDB', 'Server');
    if (fs.existsSync(serverRoot)) {
      const versions = fs
        .readdirSync(serverRoot)
        .map((name) => ({ name, full: path.join(serverRoot, name) }))
        .filter((entry) => fs.statSync(entry.full).isDirectory())
        .sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }));

      for (const version of versions) {
        const candidate = path.join(version.full, 'bin', 'mongod.exe');
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }

  return null;
}

function copyBundledMongo(runtimeDir) {
  const mongodBinary = resolveMongodBinary();
  if (!mongodBinary) {
    console.warn('Skipping MongoDB bundling: mongod binary not found.');
    return false;
  }

  const mongoBinSource = path.dirname(mongodBinary);
  const mongoBinDest = path.join(runtimeDir, 'mongodb', 'bin');
  copyRecursive(mongoBinSource, mongoBinDest);
  console.log(`Bundled MongoDB binaries from: ${mongoBinSource}`);
  return true;
}

function getFrontendBuildDir() {
  const browserDir = path.join(frontendDistDir, 'browser');
  if (fs.existsSync(browserDir)) return browserDir;
  return frontendDistDir;
}

function findBackendJar() {
  if (!fs.existsSync(backendTargetDir)) {
    throw new Error(`Backend target folder not found: ${backendTargetDir}`);
  }

  const jars = fs
    .readdirSync(backendTargetDir)
    .filter((name) => name.endsWith('.jar') && !name.startsWith('original-'));

  if (!jars.length) {
    throw new Error('No backend jar found. Run backend build first.');
  }

  jars.sort((a, b) => fs.statSync(path.join(backendTargetDir, b)).mtimeMs - fs.statSync(path.join(backendTargetDir, a)).mtimeMs);
  return path.join(backendTargetDir, jars[0]);
}

function main() {
  cleanDir(appDir);

  const frontendSource = getFrontendBuildDir();
  if (!fs.existsSync(frontendSource)) {
    throw new Error(`Frontend build not found: ${frontendSource}`);
  }

  const frontendDest = path.join(appDir, 'frontend');
  copyRecursive(frontendSource, frontendDest);

  const backendDest = path.join(appDir, 'backend');
  ensureDir(backendDest);
  const jarPath = findBackendJar();
  const jarName = path.basename(jarPath);
  fs.copyFileSync(jarPath, path.join(backendDest, jarName));

  const runtimeDir = path.join(appDir, 'runtime');
  ensureDir(runtimeDir);
  const bundledJava = shouldBundleJava() ? copyBundledJava(runtimeDir) : false;
  const bundledMongo = shouldBundleMongo() ? copyBundledMongo(runtimeDir) : false;

  console.log('Prepared desktop app payload successfully.');
  console.log(`Frontend: ${frontendSource}`);
  console.log(`Backend jar: ${jarPath}`);
  if (shouldBundleJava()) {
    console.log(`Bundled Java: ${bundledJava ? 'Yes' : 'No (JAVA_HOME unavailable)'}`);
  }
  if (shouldBundleMongo()) {
    console.log(`Bundled MongoDB: ${bundledMongo ? 'Yes' : 'No (mongod not found)'}`);
  }
}

main();
