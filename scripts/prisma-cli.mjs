import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prismaBin = path.resolve(__dirname, '../node_modules/prisma/dist/prisma.js');

const rawArgs = process.argv.slice(2);
// Only strip bare positional 'module.ts' / './module.ts' when calling 'deploy',
// never when it is the value of a flag such as '--entry module.ts'.
const cleanArgs = [];
for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  const prev = rawArgs[i - 1];
  if (
    (arg === 'module.ts' || arg === './module.ts') &&
    prev !== '--entry' &&
    rawArgs.includes('deploy')
  ) {
    continue;
  }
  cleanArgs.push(arg);
}

const child = spawn(process.execPath, [prismaBin, ...cleanArgs], {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});

