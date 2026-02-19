// Anthropic Claude provider - completion only

import Anthropic from '@anthropic-ai/sdk';
import type { AnthropicConfig, ProviderName } from '../../shared/index.js';
import { BaseProvider } from './base.provider.js';

export class AnthropicProvider extends BaseProvider {
  name: ProviderName = 'anthropic';
  private client: Anthropic;
  private config: AnthropicConfig;

  constructor(config: AnthropicConfig) {
    super();
    this.config = config;
    this.client = new Anthropic({ apiKey: config.apiKey });
  }

  async generateCompletion(prompt: string, context: string[]): Promise<string> {
    const response = await this.client.messages.create({
      model: this.config.model,
      max_tokens: 2000,
      system: this.buildSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: this.buildContextPrompt(prompt, context),
        },
      ],
    });

    const content = response.content[0];
    if (content?.type === 'text') {
      return content.text;
    }
    return '';
  }

  async generateEmbedding(_text: string): Promise<number[]> {
    throw new Error(
      'Anthropic does not support embeddings. Configure a separate embedding provider.',
    );
  }

  async isAvailable(): Promise<boolean> {
    try {
      // Lightweight check - just validate the API key format
      return this.config.apiKey.startsWith('sk-ant-');
    } catch {
      return false;
    }
  }

  getEmbeddingDimension(): number {
    throw new Error('Anthropic does not support embeddings.');
  }
}
