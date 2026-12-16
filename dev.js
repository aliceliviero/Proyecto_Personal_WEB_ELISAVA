const { fork } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const backendFiles = new Set(['server.js', 'package.json', '.env']);
let serverProcess = null;
let restartTimer = null;
let shuttingDown = false;

function startServer() {
  if (shuttingDown) return;
  serverProcess = fork(path.join(root, 'server.js'), [], { cwd: root, stdio: 'inherit' });
  serverProcess.on('exit', () => {
    serverProcess = null;
  });
}

function restartServer() {
  if (shuttingDown) return;
  clearTimeout(restartTimer);
  restartTimer = setTimeout(() => {
    if (!serverProcess) {
      startServer();
      return;
    }
    const previous = serverProcess;
    previous.once('exit', startServer);
    previous.kill('SIGTERM');
  }, 250);
}

try {
  fs.watch(root, { recursive: true }, (_event, filename) => {
    if (backendFiles.has(String(filename || ''))) restartServer();
  });
} catch (error) {
  console.error('Server auto-restart could not start:', error.message);
}

function stop() {
  shuttingDown = true;
  clearTimeout(restartTimer);
  if (serverProcess) serverProcess.kill('SIGTERM');
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
startServer();
