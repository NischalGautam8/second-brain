// Ollama provider - fully local, no API key needed

import type { OllamaConfig, ProviderName } from '../../shared/index.js';
import { OLLAMA_EMBEDDING_DIMENSION } from '../../shared/index.js';
import { BaseProvider } from './base.provider.js';

interface OllamaEmbeddingResponse {
  embedding: number[];
}

interface OllamaChatResponse {
  message: { role: string; content: string };
  done: boolean;
}

export class OllamaProvider extends BaseProvider {
  name: ProviderName = 'ollama';
  private config: OllamaConfig;

  constructor(config: OllamaConfig) {
    super();
    this.config = config;
  }

  async generateCompletion(prompt: string, context: string[]): Promise<string> {
    const response = await fetch(`${this.config.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: this.buildSystemPrompt() },
          { role: 'user', content: this.buildContextPrompt(prompt, context) },
        ],
        stream: false,
        options: { temperature: 0.3 },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = (await response.json()) as OllamaChatResponse;
    return data.message?.content ?? '';
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await fetch(`${this.config.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.embeddingModel,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama embedding error: ${response.statusText}`);
    }

    const data = (await response.json()) as OllamaEmbeddingResponse;
    return data.embedding;
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    // Ollama doesn't have batch embedding API, do sequential
    return Promise.all(texts.map((t) => this.generateEmbedding(t)));
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  getEmbeddingDimension(): number {
    // nomic-embed-text uses 768 dimensions
    return OLLAMA_EMBEDDING_DIMENSION;
  }
}
