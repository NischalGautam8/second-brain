// Embedding service - orchestrates embedding generation

import type { LLMProvider, SecondBrainConfig } from '../../shared/index.js';
import { ProviderFactory } from '../providers/provider.factory.js';

export class EmbeddingService {
  private provider: LLMProvider;

  constructor(config: SecondBrainConfig) {
    this.provider = ProviderFactory.getEmbeddingProvider(config);
  }

  async embed(text: string): Promise<number[]> {
    return this.provider.generateEmbedding(text);
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return this.provider.generateEmbeddings(texts);
  }

  getDimension(): number {
    return this.provider.getEmbeddingDimension();
  }

  getProviderName(): string {
    return this.provider.name;
  }

  updateProvider(config: SecondBrainConfig): void {
    this.provider = ProviderFactory.getEmbeddingProvider(config);
  }
}
