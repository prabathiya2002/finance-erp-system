const { app, BrowserWindow, dialog, session } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const net = require('net');
const { spawn, spawnSync } = require('child_process');

let mainWindow;
let backendProcess;
let mongoProcess;
let backendPort = 8080;
let mongoPort = 27017;
let backendStdoutTail = [];
let backendStderrTail = [];
let selectedJavaPath = null;

function parseJavaMajorVersion(versionText) {
  if (!versionText) return null;

  // Example outputs:
  // openjdk version "17.0.11" 2024-04-16
  // java version "1.8.0_381"
  const match = versionText.match(/version\s+"([^"]+)"/i);
  if (!match) return null;

  const raw = match[1];
  if (raw.startsWith('1.')) {
    const legacyMajor = Number(raw.split('.')[1]);
    return Number.isFinite(legacyMajor) ? legacyMajor : null;
  }

  const major = Number(raw.split('.')[0]);
  return Number.isFinite(major) ? major : null;
}

function inspectJavaExecutable(javaPath) {
  try {
    const result = spawnSync(javaPath, ['-version'], {
      windowsHide: true,
      encoding: 'utf8'
    });

    const output = `${result.stdout || ''}\n${result.stderr || ''}`;
    const major = parseJavaMajorVersion(output);

    return {
      path: javaPath,
      major,
      output: output.trim()
    };
  } catch (err) {
    return {
      path: javaPath,
      major: null,
      output: err?.message || 'Unable to execute java -version'
    };
  }
}

function getJavaCandidates() {
  const candidates = [];

  const bundledJava = app.isPackaged
    ? path.join(process.resourcesPath, 'runtime', 'jre', 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
    : path.join(__dirname, 'app', 'runtime', 'jre', 'bin', process.platform === 'win32' ? 'java.exe' : 'java');

  if (fs.existsSync(bundledJava)) {
    candidates.push(bundledJava);
  }

  if (process.env.JAVA_HOME) {
    const fromJavaHome = path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
    candidates.push(fromJavaHome);
  }

  if (process.platform === 'win32') {
    const whereResult = spawnSync('where', ['java'], {
      windowsHide: true,
      encoding: 'utf8'
    });

    if (whereResult.status === 0 && whereResult.stdout) {
      whereResult.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => candidates.push(line));
    }
  } else {
    candidates.push('java');
  }

  // Preserve order while removing duplicates
  return [...new Set(candidates)];
}

function selectJavaExecutable(minMajor = 17) {
  const candidates = getJavaCandidates();
  const inspected = candidates.map((candidate) => inspectJavaExecutable(candidate));
  const compatible = inspected.find((entry) => entry.major != null && entry.major >= minMajor);

  if (compatible) {
    return {
      javaPath: compatible.path,
      inspected
    };
  }

  return {
    javaPath: null,
    inspected
  };
}

function appendLogTail(target, message) {
  target.push(message);
  if (target.length > 30) {
    target.shift();
  }
}

function getBackendLogTail() {
  const lines = [...backendStdoutTail, ...backendStderrTail].slice(-20);
  return lines.join('\n');
}

function getAppRoot() {
  return app.isPackaged ? app.getAppPath() : __dirname;
}

function resolveFrontendPath(...segments) {
  return path.join(getAppRoot(), 'app', 'frontend', ...segments);
}

function resolveBackendPath(...segments) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'backend', ...segments);
  }
  return path.join(__dirname, 'app', 'backend', ...segments);
}

function resolveRuntimePath(...segments) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'runtime', ...segments);
  }
  return path.join(__dirname, 'app', 'runtime', ...segments);
}

function findBackendJar() {
  const backendDir = resolveBackendPath();
  if (!fs.existsSync(backendDir)) return null;

  const jar = fs
    .readdirSync(backendDir)
    .find((name) => name.endsWith('.jar') && !name.startsWith('original-'));

  return jar ? path.join(backendDir, jar) : null;
}

function findAvailablePort(preferredPort = 8080) {
  const tryPort = (port) =>
    new Promise((resolve, reject) => {
      const server = net.createServer();

      server.once('error', () => {
        server.close();
        reject(new Error(`Port ${port} unavailable`));
      });

      server.once('listening', () => {
        const address = server.address();
        const selectedPort = typeof address === 'object' && address ? address.port : port;
        server.close(() => resolve(selectedPort));
      });

      server.listen(port, '127.0.0.1');
    });

  return tryPort(preferredPort).catch(() => tryPort(0));
}

function findBundledMongod() {
  const mongodName = process.platform === 'win32' ? 'mongod.exe' : 'mongod';
  const mongodPath = resolveRuntimePath('mongodb', 'bin', mongodName);
  return fs.existsSync(mongodPath) ? mongodPath : null;
}

function waitForPortReady(port, serviceName, timeoutMs = 30000) {
  const started = Date.now();

  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port }, () => {
        socket.end();
        resolve();
      });

      socket.on('error', () => {
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`${serviceName} did not become ready on port ${port} within ${timeoutMs}ms.`));
          return;
        }
        setTimeout(attempt, 500);
      });
    };

    attempt();
  });
}

async function startMongo() {
  const bundledMongod = findBundledMongod();

  if (!bundledMongod) {
    mongoPort = 27017;
    await waitForPortReady(mongoPort, 'MongoDB', 25000);
    return;
  }

  mongoPort = await findAvailablePort(27017);

  const mongoHome = path.join(app.getPath('userData'), 'mongodb');
  const dbPath = path.join(mongoHome, 'data');
  const logPath = path.join(mongoHome, 'mongod.log');
  fs.mkdirSync(dbPath, { recursive: true });

  const args = [
    '--dbpath', dbPath,
    '--bind_ip', '127.0.0.1',
    '--port', String(mongoPort),
    '--logpath', logPath,
    '--logappend'
  ];

  mongoProcess = spawn(bundledMongod, args, {
    cwd: path.dirname(bundledMongod),
    windowsHide: true,
    stdio: 'ignore'
  });

  mongoProcess.on('error', (err) => {
    dialog.showErrorBox('MongoDB Startup Failed', err?.message || String(err));
  });

  await waitForPortReady(mongoPort, 'Bundled MongoDB', 45000);
}

async function startBackend() {
  const jarPath = findBackendJar();
  if (!jarPath) {
    throw new Error('Backend jar not found in bundled app/backend folder.');
  }

  const javaSelection = selectJavaExecutable(17);
  if (!javaSelection.javaPath) {
    const inspectedSummary = javaSelection.inspected
      .map((entry) => {
        const version = entry.major != null ? `Java ${entry.major}` : 'Unknown version';
        return `- ${entry.path}: ${version}`;
      })
      .join('\n');

    throw new Error(
      `No compatible Java runtime found. ERP Finance backend requires Java 17+.` +
      `\n\nDetected java executables:` +
      `\n${inspectedSummary || '- None detected'}` +
      `\n\nInstall Java 17+ and ensure it appears in PATH or JAVA_HOME.`
    );
  }

  selectedJavaPath = javaSelection.javaPath;

  backendPort = await findAvailablePort(8080);

  const mongoUri = `mongodb://127.0.0.1:${mongoPort}/erp_finance`;

  backendProcess = spawn(selectedJavaPath, ['-jar', jarPath, `--server.port=${backendPort}`, `--spring.data.mongodb.uri=${mongoUri}`], {
    cwd: path.dirname(jarPath),
    windowsHide: true,
    stdio: 'pipe'
  });

  backendProcess.stdout.on('data', (data) => {
    const message = data.toString().trim();
    appendLogTail(backendStdoutTail, message);
    console.log(`[backend] ${message}`);
  });

  backendProcess.stderr.on('data', (data) => {
    const message = data.toString().trim();
    appendLogTail(backendStderrTail, message);
    console.error(`[backend] ${message}`);
  });

  backendProcess.on('error', (err) => {
    if (err && err.code === 'ENOENT') {
      dialog.showErrorBox(
        'Java Runtime Missing',
        'Java was not found on this PC. Please install Java 17+ and reopen ERP Finance.'
      );
    }
  });
}

function waitForBackendReady(timeoutMs = 60000) {
  const started = Date.now();

  return new Promise((resolve, reject) => {
    let settled = false;

    const finish = (fn) => (value) => {
      if (settled) return;
      settled = true;
      fn(value);
    };

    const doneResolve = finish(resolve);
    const doneReject = finish(reject);

    const onExit = (code, signal) => {
      const details = getBackendLogTail();
      doneReject(new Error(
        `Backend process exited early (code=${code ?? 'null'}, signal=${signal ?? 'null'}).` +
        `\n\nCommon causes:` +
        `\n- MongoDB is unavailable on ${mongoPort}` +
        `\n- Installed Java version is below 17` +
        `\n- Backend startup configuration error` +
        `\n\nBackend logs:` +
        `\n${details || 'No backend logs captured.'}`
      ));
    };

    const onProcessError = (err) => {
      const details = getBackendLogTail();
      if (err && err.code === 'ENOENT') {
        doneReject(new Error(
          `Java runtime was not found while starting backend.` +
          `\n\nPlease install Java 17+ and ensure the java command is available in PATH.` +
          `\n\nBackend logs:` +
          `\n${details || 'No backend logs captured.'}`
        ));
        return;
      }

      doneReject(new Error(
        `Failed to start backend process: ${err?.message || String(err)}` +
        `\n\nBackend logs:` +
        `\n${details || 'No backend logs captured.'}`
      ));
    };

    backendProcess.once('exit', onExit);
    backendProcess.once('error', onProcessError);

    const attempt = () => {
      if (settled) return;

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: backendPort,
          path: '/api/accounts',
          method: 'GET',
          timeout: 2000
        },
        () => {
          backendProcess.removeListener('exit', onExit);
          backendProcess.removeListener('error', onProcessError);
          doneResolve();
        }
      );

      req.on('error', () => {
        if (settled) return;

        if (Date.now() - started > timeoutMs) {
          backendProcess.removeListener('exit', onExit);
          backendProcess.removeListener('error', onProcessError);
          const details = getBackendLogTail();
          doneReject(new Error(
            `Backend did not start within timeout on port ${backendPort}.` +
            `\n\nCommon causes:` +
            `\n- MongoDB is unavailable on ${mongoPort}` +
            `\n- Installed Java version is below 17` +
            `\n- Local firewall/antivirus blocked local process start` +
            `\n\nBackend logs:` +
            `\n${details || 'No backend logs captured.'}`
          ));
          return;
        }
        setTimeout(attempt, 800);
      });

      req.on('timeout', () => {
        req.destroy();
      });

      req.end();
    };

    attempt();
  });
}

function setupApiRedirect() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    if (details.url.startsWith('file:///api/')) {
      callback({
        redirectURL: details.url.replace('file:///api/', `http://127.0.0.1:${backendPort}/api/`)
      });
      return;
    }

    callback({});
  });
}

async function createWindow() {
  setupApiRedirect();

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const indexFile = resolveFrontendPath('index.html');
  if (!fs.existsSync(indexFile)) {
    throw new Error(`Frontend build not found: ${indexFile}`);
  }

  await mainWindow.loadFile(indexFile, {
    query: {
      apiBase: `http://127.0.0.1:${backendPort}`
    }
  });
}

async function bootstrap() {
  try {
    await startMongo();
    await startBackend();
    await waitForBackendReady();
    await createWindow();
  } catch (err) {
    dialog.showErrorBox('Startup Failed', err.message || String(err));
    app.quit();
  }
}

app.whenReady().then(bootstrap);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill('SIGTERM');
  }
  if (mongoProcess && !mongoProcess.killed) {
    mongoProcess.kill('SIGTERM');
  }
});
