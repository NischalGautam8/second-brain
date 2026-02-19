// GitHub Copilot provider

import type { CopilotConfig, ProviderName } from '../../shared/index.js';
import { BaseProvider } from './base.provider.js';

interface CopilotMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface CopilotResponse {
  choices: Array<{
    message: { content: string };
    finish_reason: string;
  }>;
}

export class CopilotProvider extends BaseProvider {
  name: ProviderName = 'copilot';
  private config: CopilotConfig;
  private readonly apiBase = 'https://api.githubcopilot.com';

  constructor(config: CopilotConfig) {
    super();
    this.config = config;
  }

  async generateCompletion(prompt: string, context: string[]): Promise<string> {
    const messages: CopilotMessage[] = [
      { role: 'system', content: this.buildSystemPrompt() },
      { role: 'user', content: this.buildContextPrompt(prompt, context) },
    ];

    const response = await fetch(`${this.apiBase}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.authToken}`,
        'Copilot-Integration-Id': 'second-brain',
        'Editor-Version': 'second-brain/0.1.0',
      },
      body: JSON.stringify({
        model: this.config.model ?? 'gpt-5-mini',
        messages,
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub Copilot API error: ${response.statusText}`);
    }

    const data = (await response.json()) as CopilotResponse;
    return data.choices[0]?.message?.content ?? '';
  }

  async generateEmbedding(_text: string): Promise<number[]> {
    throw new Error(
      'GitHub Copilot does not support embeddings. Configure a separate embedding provider.',
    );
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBase}/models`, {
        headers: {
          'Authorization': `Bearer ${this.config.authToken}`,
          'Copilot-Integration-Id': 'second-brain',
        },
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  getEmbeddingDimension(): number {
    throw new Error('GitHub Copilot does not support embeddings.');
  }
}
