#!/usr/bin/env node
// Second Brain CLI entry point

import { Command } from 'commander';
import { startCommand } from './commands/start.js';
import { initCommand } from './commands/init.js';
import { statusCommand } from './commands/status.js';

const program = new Command();

program
  .name('second-brain')
  .description('A local-first, privacy-respecting personal knowledge base powered by AI')
  .version('0.1.1');

program
  .command('start')
  .description('Start the Second Brain daemon')
  .action(startCommand);

program
  .command('init')
  .description('Interactive setup for ~/.second-brain/config.yaml')
  .action(initCommand);

program
  .command('status')
  .description('Check if the daemon is running')
  .action(statusCommand);

program.parse();
