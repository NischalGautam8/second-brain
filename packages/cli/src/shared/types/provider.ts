// AI Provider interfaces and types

export type ProviderName = 'openai' | 'anthropic' | 'ollama' | 'copilot';

export interface LLMProvider {
  name: ProviderName;
  generateCompletion(prompt: string, context: string[]): Promise<string>;
  generateEmbedding(text: string): Promise<number[]>;
  generateEmbeddings(texts: string[]): Promise<number[][]>;
  isAvailable(): Promise<boolean>;
  getEmbeddingDimension(): number;
}

export interface EmbeddingProvider {
  name: ProviderName;
  generateEmbedding(text: string): Promise<number[]>;
  generateEmbeddings(texts: string[]): Promise<number[][]>;
  isAvailable(): Promise<boolean>;
  getEmbeddingDimension(): number;
}

export interface OpenAIConfig {
  apiKey: string;
  model: string;
  embeddingModel: string;
  baseUrl?: string;
}

export interface AnthropicConfig {
  apiKey: string;
  model: string;
}

export interface OllamaConfig {
  baseUrl: string;
  model: string;
  embeddingModel: string;
}

export interface CopilotConfig {
  authToken: string;
  model?: string;
}
