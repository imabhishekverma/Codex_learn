import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const commands = [
  ['api', process.execPath, ['--experimental-sqlite', 'server/src/index.js']],
  [
    'web',
    process.execPath,
    [resolve('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'client/vite.config.js', '--host', '127.0.0.1']
  ]
];

const children = commands.map(([label, command, args]) => {
  const child = spawn(command, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false
  });

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${label}] ${chunk}`);
  });

  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${label}] ${chunk}`);
  });

  child.on('exit', (code) => {
    if (code && !shuttingDown) {
      process.exitCode = code;
      shutdown();
    }
  });

  return child;
});

let shuttingDown = false;

function shutdown() {
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
