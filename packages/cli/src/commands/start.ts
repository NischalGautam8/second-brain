// start command — checks config exists, runs init if not, then starts daemon

import { existsSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { initCommand } from './init.js';

const CONFIG_PATH = join(homedir(), '.second-brain', 'config.yaml');

export async function startCommand(): Promise<void> {
  if (!existsSync(CONFIG_PATH)) {
    console.log('No configuration found. Running first-time setup...\n');
    await initCommand();
  }

  const { main } = await import('../daemon/index.js');
  await main();
}
