// Query service - search and synthesis

import type {
  QueryRequest,
  QueryResponse,
  SearchResult,
  SecondBrainConfig,
} from '../../shared/index.js';
import type { VectorStore } from '../storage/vector.store.js';
import type { EmbeddingService } from './embedding.service.js';
import { ProviderFactory } from '../providers/provider.factory.js';

export class QueryService {
  constructor(
    private readonly vectorStore: VectorStore,
    private readonly embeddingService: EmbeddingService,
    private readonly config: SecondBrainConfig,
  ) {}

  async query(request: QueryRequest): Promise<QueryResponse> {
    const startTime = Date.now();
    const { query, topK = 10, filters } = request;

    // Embed the query
    const queryVector = await this.embeddingService.embed(query);

    // Vector search
    const searchResults = await this.vectorStore.search(queryVector, topK, filters);

    if (searchResults.length === 0) {
      return {
        answer: "I couldn't find any relevant content in your browsing history for that question.",
        sources: [],
        processingTimeMs: Date.now() - startTime,
      };
    }

    // Re-rank by score (already sorted by LanceDB, but ensure uniqueness)
    const uniqueResults = this.deduplicateResults(searchResults);

    // Build context for LLM
    const context = uniqueResults.map((r) => this.formatContextChunk(r));

    // Generate answer with LLM
    const completionProvider = ProviderFactory.getCompletionProvider(this.config);
    const answer = await completionProvider.generateCompletion(query, context);

    return {
      answer,
      sources: uniqueResults.slice(0, 5), // Return top 5 unique sources
      processingTimeMs: Date.now() - startTime,
    };
  }

  private deduplicateResults(results: SearchResult[]): SearchResult[] {
    const seen = new Set<string>();
    return results.filter((r) => {
      const key = r.documentId;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private formatContextChunk(result: SearchResult): string {
    return `Title: ${result.title}
URL: ${result.url}
Date: ${result.timestamp.toLocaleDateString()}
Content: ${result.content}`;
  }
}
