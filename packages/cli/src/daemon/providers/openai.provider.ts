// OpenAI provider - GPT models + embeddings

import OpenAI from 'openai';
import type { OpenAIConfig, ProviderName } from '../../shared/index.js';
import { OPENAI_EMBEDDING_DIMENSION } from '../../shared/index.js';
import { BaseProvider } from './base.provider.js';

export class OpenAIProvider extends BaseProvider {
  name: ProviderName = 'openai';
  private client: OpenAI;
  private config: OpenAIConfig;

  constructor(config: OpenAIConfig) {
    super();
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
      ...(config.baseUrl ? { baseURL: config.baseUrl } : {}),
    });
  }

  async generateCompletion(prompt: string, context: string[]): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.config.model,
      messages: [
        { role: 'system', content: this.buildSystemPrompt() },
        { role: 'user', content: this.buildContextPrompt(prompt, context) },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    return response.choices[0]?.message?.content ?? '';
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.config.embeddingModel,
      input: text,
    });
    return response.data[0]?.embedding ?? [];
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: this.config.embeddingModel,
      input: texts,
    });
    return response.data
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);
  }

  async isAvailable(): Promise<boolean> {
    try {
      await this.client.models.list();
      return true;
    } catch {
      return false;
    }
  }

  getEmbeddingDimension(): number {
    return OPENAI_EMBEDDING_DIMENSION;
  }
}
