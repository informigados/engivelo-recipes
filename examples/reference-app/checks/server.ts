import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const appDirectory = fileURLToPath(new URL('../', import.meta.url));

export async function findLoopbackPort(): Promise<number> {
  const server = createServer();
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close((error) => {
        if (error || !address || typeof address === 'string') {
          reject(error ?? new Error('Failed to obtain a loopback port.'));
        } else {
          resolve(address.port);
        }
      });
    });
  });
}

export function launchApp(env: Record<string, string>, port = 0) {
  let output = '';
  const child = spawn(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    {
      cwd: appDirectory,
      env: { ...process.env, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1', ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8');
    stream.on('data', (chunk: string) => { output += chunk; });
  }

  const exited = new Promise<number | null>((resolve, reject) => {
    child.once('close', resolve);
    child.once('error', reject);
  });

  return {
    exited,
    get output() { return output; },
    get origin() {
      const match = /http:\/\/(?:127\.0\.0\.1|localhost):(\d+)/u.exec(output);
      return match?.[1] && Number(match[1]) > 0 ? `http://127.0.0.1:${match[1]}` : undefined;
    },
    async stop() {
      child.kill();
      await exited;
    },
  };
}
