// Default configuration

import type { SecondBrainConfig } from '../../shared/index.js';
import {
  DEFAULT_CHUNK_OVERLAP,
  DEFAULT_CHUNK_SIZE,
  DEFAULT_EXCLUDE_PATTERNS,
  DEFAULT_HOST,
  DEFAULT_MAX_STORAGE_MB,
  DEFAULT_MIN_CONTENT_LENGTH,
  DEFAULT_PORT,
  OLLAMA_DEFAULT_BASE_URL,
  OLLAMA_DEFAULT_EMBEDDING_MODEL,
  OLLAMA_DEFAULT_MODEL,
} from '../../shared/index.js';
import { homedir } from 'os';
import { join } from 'path';
import { randomBytes } from 'crypto';

export function getDefaultConfig(): SecondBrainConfig {
  return {
    daemon: {
      port: DEFAULT_PORT,
      host: DEFAULT_HOST,
      authToken: randomBytes(32).toString('hex'),
    },
    provider: {
      active: 'ollama',
      embedding: 'ollama',
      ollama: {
        baseUrl: OLLAMA_DEFAULT_BASE_URL,
        model: OLLAMA_DEFAULT_MODEL,
        embeddingModel: OLLAMA_DEFAULT_EMBEDDING_MODEL,
      },
    },
    ingestion: {
      chunkSize: DEFAULT_CHUNK_SIZE,
      chunkOverlap: DEFAULT_CHUNK_OVERLAP,
      minContentLength: DEFAULT_MIN_CONTENT_LENGTH,
      excludePatterns: DEFAULT_EXCLUDE_PATTERNS,
    },
    storage: {
      dataDir: join(homedir(), '.second-brain', 'data'),
      maxStorageMB: DEFAULT_MAX_STORAGE_MB,
    },
  };
}
