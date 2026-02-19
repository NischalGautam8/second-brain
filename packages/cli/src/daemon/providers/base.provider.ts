// Abstract base provider

import type { LLMProvider, ProviderName } from '../../shared/index.js';

export abstract class BaseProvider implements LLMProvider {
  abstract name: ProviderName;

  abstract generateCompletion(prompt: string, context: string[]): Promise<string>;
  abstract generateEmbedding(text: string): Promise<number[]>;
  abstract isAvailable(): Promise<boolean>;
  abstract getEmbeddingDimension(): number;

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    // Default: sequential. Providers can override with batch APIs.
    return Promise.all(texts.map((t) => this.generateEmbedding(t)));
  }

  protected buildSystemPrompt(): string {
    return `You are a helpful AI assistant that answers questions based on the user's browsing history and saved web content.
Your answers should be:
1. Accurate and grounded in the provided context
2. Concise and well-organized
3. Include references to the sources when relevant
4. Honest about what you don't know or can't find in the context

When the context doesn't contain enough information to answer the question, say so clearly.`;
  }

  protected buildContextPrompt(question: string, context: string[]): string {
    const contextText = context
      .map((c, i) => `[Source ${i + 1}]\n${c}`)
      .join('\n\n---\n\n');

    return `Based on the following content from the user's browsing history, answer the question.

CONTEXT:
${contextText}

QUESTION: ${question}

ANSWER:`;
  }
}
