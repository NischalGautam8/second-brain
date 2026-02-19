// Zod schema for configuration validation

import { z } from 'zod';

const DaemonConfigSchema = z.object({
  port: z.number().int().min(1024).max(65535).default(21100),
  host: z.string().default('127.0.0.1'),
  authToken: z.string().min(8),
});

const OpenAIConfigSchema = z.object({
  apiKey: z.string().min(1),
  model: z.string().default('gpt-4o-mini'),
  embeddingModel: z.string().default('text-embedding-3-small'),
  baseUrl: z.string().url().optional(),
});

const AnthropicConfigSchema = z.object({
  apiKey: z.string().min(1),
  model: z.string().default('claude-3-5-sonnet-20241022'),
});

const OllamaConfigSchema = z.object({
  baseUrl: z.string().url().default('http://localhost:11434'),
  model: z.string().default('llama3.2'),
  embeddingModel: z.string().default('nomic-embed-text'),
});

const CopilotConfigSchema = z.object({
  authToken: z.string().min(1),
  model: z.string().default('gpt-4o-mini'),
});

const ProviderConfigSchema = z.object({
  active: z.enum(['openai', 'anthropic', 'ollama', 'copilot']).default('ollama'),
  embedding: z.enum(['openai', 'anthropic', 'ollama', 'copilot']).default('ollama'),
  openai: OpenAIConfigSchema.optional(),
  anthropic: AnthropicConfigSchema.optional(),
  ollama: OllamaConfigSchema.optional(),
  copilot: CopilotConfigSchema.optional(),
});

const IngestionConfigSchema = z.object({
  chunkSize: z.number().int().min(100).max(10000).default(1000),
  chunkOverlap: z.number().int().min(0).max(1000).default(200),
  minContentLength: z.number().int().min(0).default(100),
  excludePatterns: z.array(z.string()).default([]),
});

const StorageConfigSchema = z.object({
  dataDir: z.string().min(1),
  maxStorageMB: z.number().int().min(100).default(5000),
});

export const SecondBrainConfigSchema = z.object({
  daemon: DaemonConfigSchema,
  provider: ProviderConfigSchema,
  ingestion: IngestionConfigSchema,
  storage: StorageConfigSchema,
});

export type ValidatedConfig = z.infer<typeof SecondBrainConfigSchema>;
