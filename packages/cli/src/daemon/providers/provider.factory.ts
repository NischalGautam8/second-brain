// Provider factory and registry

import type { LLMProvider, ProviderName, SecondBrainConfig } from '../../shared/index.js';
import { OpenAIProvider } from './openai.provider.js';
import { AnthropicProvider } from './anthropic.provider.js';
import { OllamaProvider } from './ollama.provider.js';
import { CopilotProvider } from './copilot.provider.js';

export class ProviderFactory {
  private static completionProvider: LLMProvider | null = null;
  private static embeddingProvider: LLMProvider | null = null;

  static createProvider(name: ProviderName, config: SecondBrainConfig): LLMProvider {
    const providerConfig = config.provider;

    switch (name) {
      case 'openai': {
        if (!providerConfig.openai) {
          throw new Error('OpenAI configuration is missing');
        }
        return new OpenAIProvider(providerConfig.openai);
      }
      case 'anthropic': {
        if (!providerConfig.anthropic) {
          throw new Error('Anthropic configuration is missing');
        }
        return new AnthropicProvider(providerConfig.anthropic);
      }
      case 'ollama': {
        const ollamaConfig = providerConfig.ollama ?? {
          baseUrl: 'http://localhost:11434',
          model: 'llama3.2',
          embeddingModel: 'nomic-embed-text',
        };
        return new OllamaProvider(ollamaConfig);
      }
      case 'copilot': {
        if (!providerConfig.copilot) {
          throw new Error('GitHub Copilot configuration is missing');
        }
        return new CopilotProvider(providerConfig.copilot);
      }
      default: {
        const _exhaustive: never = name;
        throw new Error(`Unknown provider: ${_exhaustive}`);
      }
    }
  }

  static getCompletionProvider(config: SecondBrainConfig): LLMProvider {
    if (
      !this.completionProvider ||
      this.completionProvider.name !== config.provider.active
    ) {
      this.completionProvider = this.createProvider(config.provider.active, config);
    }
    return this.completionProvider;
  }

  static getEmbeddingProvider(config: SecondBrainConfig): LLMProvider {
    if (
      !this.embeddingProvider ||
      this.embeddingProvider.name !== config.provider.embedding
    ) {
      this.embeddingProvider = this.createProvider(config.provider.embedding, config);
    }
    return this.embeddingProvider;
  }

  static invalidate(): void {
    this.completionProvider = null;
    this.embeddingProvider = null;
  }
}
