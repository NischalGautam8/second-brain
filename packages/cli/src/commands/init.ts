// init command — interactive TUI for first-time config.yaml setup

import { homedir } from 'os';
import { join } from 'path';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'fs';
import { randomBytes } from 'crypto';
import { stringify as toYaml, parse as parseYaml } from 'yaml';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';

const CONFIG_DIR = join(homedir(), '.second-brain');
const CONFIG_PATH = join(CONFIG_DIR, 'config.yaml');
const DEFAULT_DATA_DIR = join(CONFIG_DIR, 'data');

type QueryProvider = 'openai' | 'anthropic' | 'ollama' | 'copilot';
type EmbeddingProvider = 'openai' | 'ollama';

interface ConfigAnswers {
  queryProvider: QueryProvider;
  embeddingProvider: EmbeddingProvider;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  ollamaBaseUrl?: string;
  ollamaQueryModel?: string;
  copilotAuthToken?: string;
  copilotModel?: string;
  openaiEmbeddingKey?: string;
  ollamaEmbeddingUrl?: string;
  dataDir: string;
  port: number;
}

function generateAuthToken(): string {
  return randomBytes(32).toString('hex');
}

export async function initCommand(): Promise<void> {
  console.log(chalk.bold('\nWelcome to Second Brain!'));
  console.log('Let\'s set up your configuration.\n');

  // Load existing config if present (for defaults)
  let existingConfig: Record<string, unknown> = {};
  if (existsSync(CONFIG_PATH)) {
    try {
      existingConfig = parseYaml(readFileSync(CONFIG_PATH, 'utf8')) as Record<string, unknown>;
      console.log(chalk.yellow('Existing config found — updating it.\n'));
    } catch {
      // ignore parse errors
    }
  }

  const answers = await inquirer.prompt<ConfigAnswers>([
    {
      type: 'list',
      name: 'queryProvider',
      message: 'Choose your AI provider for querying:',
      choices: [
        { name: 'Ollama (local)', value: 'ollama' },
        { name: 'OpenAI', value: 'openai' },
        { name: 'Anthropic', value: 'anthropic' },
        { name: 'GitHub Copilot', value: 'copilot' },
      ],
      default: 'ollama',
    },

    // OpenAI query key
    {
      type: 'password',
      name: 'openaiApiKey',
      message: 'Enter your OpenAI API key:',
      when: (a) => a.queryProvider === 'openai',
      validate: (v: string) => v.length > 0 || 'API key cannot be empty',
    },

    // Anthropic query key
    {
      type: 'password',
      name: 'anthropicApiKey',
      message: 'Enter your Anthropic API key:',
      when: (a) => a.queryProvider === 'anthropic',
      validate: (v: string) => v.length > 0 || 'API key cannot be empty',
    },

    // Ollama base URL (when used for querying)
    {
      type: 'input',
      name: 'ollamaBaseUrl',
      message: 'Ollama base URL:',
      default: 'http://localhost:11434',
      when: (a) => a.queryProvider === 'ollama',
    },

    // Ollama query model
    {
      type: 'input',
      name: 'ollamaQueryModel',
      message: 'Ollama model for querying:',
      default: 'llama3.2',
      when: (a) => a.queryProvider === 'ollama',
    },

    // GitHub Copilot token
    {
      type: 'password',
      name: 'copilotAuthToken',
      message: 'Enter your GitHub Copilot auth token (ghu_...):',
      when: (a) => a.queryProvider === 'copilot',
      validate: (v: string) => v.length > 0 || 'Auth token cannot be empty',
    },

    // GitHub Copilot model
    {
      type: 'input',
      name: 'copilotModel',
      message: 'GitHub Copilot model:',
      default: 'gpt-5-mini',
      when: (a) => a.queryProvider === 'copilot',
    },

    // Embedding provider
    {
      type: 'list',
      name: 'embeddingProvider',
      message: 'Choose your embedding provider:',
      choices: [
        { name: 'Ollama (local — nomic-embed-text) [recommended]', value: 'ollama' },
        { name: 'OpenAI', value: 'openai' },
      ],
      default: 'ollama',
    },

    // OpenAI embedding key (only if different provider chosen for querying)
    {
      type: 'password',
      name: 'openaiEmbeddingKey',
      message: 'Enter your OpenAI API key for embeddings:',
      when: (a) => a.embeddingProvider === 'openai' && a.queryProvider !== 'openai',
      validate: (v: string) => v.length > 0 || 'API key cannot be empty',
    },

    // Ollama embedding URL (only if different provider chosen for querying)
    {
      type: 'input',
      name: 'ollamaEmbeddingUrl',
      message: 'Ollama base URL for embeddings:',
      default: 'http://localhost:11434',
      when: (a) => a.embeddingProvider === 'ollama' && a.queryProvider !== 'ollama',
    },

    {
      type: 'input',
      name: 'dataDir',
      message: 'Data storage directory:',
      default: DEFAULT_DATA_DIR,
    },

    {
      type: 'number',
      name: 'port',
      message: 'Daemon port:',
      default: 21100,
      validate: (v: number) => (v >= 1024 && v <= 65535) || 'Port must be 1024–65535',
    },
  ]);

  const spinner = ora('Saving configuration...').start();

  // Build provider sub-configs
  const providerConfig: Record<string, unknown> = {
    active: answers.queryProvider,
    embedding: answers.embeddingProvider,
  };

  if (answers.queryProvider === 'openai') {
    providerConfig['openai'] = {
      apiKey: answers.openaiApiKey,
      model: 'gpt-4o-mini',
      embeddingModel: 'text-embedding-3-small',
    };
  } else if (answers.queryProvider === 'anthropic') {
    providerConfig['anthropic'] = {
      apiKey: answers.anthropicApiKey,
      model: 'claude-3-5-sonnet-20241022',
    };
  } else if (answers.queryProvider === 'ollama') {
    providerConfig['ollama'] = {
      baseUrl: answers.ollamaBaseUrl ?? 'http://localhost:11434',
      model: answers.ollamaQueryModel ?? 'llama3.2',
      embeddingModel: 'nomic-embed-text',
    };
  } else if (answers.queryProvider === 'copilot') {
    providerConfig['copilot'] = {
      authToken: answers.copilotAuthToken,
      model: answers.copilotModel ?? 'gpt-5-mini',
    };
  }

  // Add embedding provider config if different from query provider
  if (answers.embeddingProvider !== answers.queryProvider) {
    if (answers.embeddingProvider === 'openai') {
      providerConfig['openai'] = {
        apiKey: answers.openaiEmbeddingKey ?? answers.openaiApiKey,
        model: 'gpt-4o-mini',
        embeddingModel: 'text-embedding-3-small',
      };
    } else if (answers.embeddingProvider === 'ollama') {
      providerConfig['ollama'] = {
        baseUrl: answers.ollamaEmbeddingUrl ?? 'http://localhost:11434',
        model: 'llama3.2',
        embeddingModel: 'nomic-embed-text',
      };
    }
  }

  // Preserve existing auth token or generate a new one
  const existingDaemon = existingConfig['daemon'] as Record<string, unknown> | undefined;
  const authToken = (existingDaemon?.['authToken'] as string | undefined) ?? generateAuthToken();

  const config = {
    daemon: {
      port: answers.port,
      host: '127.0.0.1',
      authToken,
    },
    provider: providerConfig,
    ingestion: {
      chunkSize: 1000,
      chunkOverlap: 200,
      minContentLength: 100,
      excludePatterns: [
        '*://mail.google.com/*',
        '*://outlook.live.com/*',
        '*://*.bank.*/*',
        '*://localhost/*',
        '*://127.0.0.1/*',
        '*://accounts.google.com/*',
        '*://login.*/*',
      ],
    },
    storage: {
      dataDir: answers.dataDir,
      maxStorageMB: 5000,
    },
  };

  mkdirSync(CONFIG_DIR, { recursive: true });
  mkdirSync(answers.dataDir, { recursive: true });
  writeFileSync(CONFIG_PATH, toYaml(config), 'utf8');

  spinner.succeed(chalk.green(`Configuration saved to ${CONFIG_PATH}`));
  console.log(`\nRun ${chalk.cyan('second-brain start')} to launch the daemon!`);
}
