// status command — HTTP health check against the running daemon

import { homedir } from 'os';
import { join } from 'path';
import { readFileSync, existsSync } from 'fs';
import { parse as parseYaml } from 'yaml';

const CONFIG_PATH = join(homedir(), '.second-brain', 'config.yaml');

interface DaemonConfig {
  daemon?: { host?: string; port?: number };
}

export async function statusCommand(): Promise<void> {
  let host = '127.0.0.1';
  let port = 21100;

  if (existsSync(CONFIG_PATH)) {
    try {
      const raw = readFileSync(CONFIG_PATH, 'utf8');
      const cfg = parseYaml(raw) as DaemonConfig;
      host = cfg.daemon?.host ?? host;
      port = cfg.daemon?.port ?? port;
    } catch {
      // use defaults
    }
  }

  const url = `http://${host}:${port}/health`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      console.log(`Daemon is running at http://${host}:${port}`);
    } else {
      console.log(`Daemon responded with status ${res.status}.`);
      process.exit(1);
    }
  } catch {
    console.log(`Daemon is not running (could not reach ${url}).`);
    process.exit(1);
  }
}
