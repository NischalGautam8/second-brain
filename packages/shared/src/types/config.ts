// Configuration types

import type { AnthropicConfig, CopilotConfig, OllamaConfig, OpenAIConfig, ProviderName } from './provider.js';

export interface DaemonConfig {
  port: number;
  host: string;
  authToken: string;
}

export interface ProviderConfig {
  active: ProviderName;
  embedding: ProviderName;
  openai?: OpenAIConfig;
  anthropic?: AnthropicConfig;
  ollama?: OllamaConfig;
  copilot?: CopilotConfig;
}

export interface IngestionConfig {
  chunkSize: number;
  chunkOverlap: number;
  excludePatterns: string[];
  minContentLength: number;
}

export interface StorageConfig {
  dataDir: string;
  maxStorageMB: number;
}

export interface SecondBrainConfig {
  daemon: DaemonConfig;
  provider: ProviderConfig;
  ingestion: IngestionConfig;
  storage: StorageConfig;
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type PartialConfig = DeepPartial<SecondBrainConfig>;
