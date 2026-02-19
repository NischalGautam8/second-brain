// Ingest service - content processing pipeline

import type { StoredChunk, SecondBrainConfig } from '../../shared/index.js';
import {
  cleanText,
  splitIntoChunks,
  hashContent,
  generateId,
  extractDomain,
  normalizeUrl,
  matchesExcludePattern,
} from '../../shared/index.js';
import type { VectorStore } from '../storage/vector.store.js';
import type { MetadataStore } from '../storage/metadata.store.js';
import type { EmbeddingService } from './embedding.service.js';

export interface IngestInput {
  url: string;
  title: string;
  content: string;
  timestamp?: Date;
}

export interface IngestResult {
  documentId: string;
  chunkCount: number;
  skipped: boolean;
  reason?: string;
}

export class IngestService {
  constructor(
    private readonly vectorStore: VectorStore,
    private readonly metadataStore: MetadataStore,
    private readonly embeddingService: EmbeddingService,
    private readonly config: SecondBrainConfig,
  ) {}

  async ingest(input: IngestInput): Promise<IngestResult> {
    const { url, title, content, timestamp = new Date() } = input;
    const { ingestion } = this.config;

    // Check exclude patterns
    if (matchesExcludePattern(url, ingestion.excludePatterns)) {
      return { documentId: '', chunkCount: 0, skipped: true, reason: 'URL matches exclude pattern' };
    }

    // Clean and normalize
    const normalizedUrl = normalizeUrl(url);
    const cleanedContent = cleanText(content);

    // Check minimum content length
    if (cleanedContent.length < ingestion.minContentLength) {
      return {
        documentId: '',
        chunkCount: 0,
        skipped: true,
        reason: `Content too short (${cleanedContent.length} < ${ingestion.minContentLength})`,
      };
    }

    // Deduplication via content hash
    const contentHash = hashContent(cleanedContent);
    const existing = this.metadataStore.findByHash(contentHash);
    if (existing) {
      return {
        documentId: existing.id,
        chunkCount: existing.chunkCount,
        skipped: true,
        reason: 'Duplicate content',
      };
    }

    // Create document
    const documentId = generateId();
    const domain = extractDomain(normalizedUrl);

    // Chunk the content
    const chunkTexts = splitIntoChunks(cleanedContent, ingestion.chunkSize, ingestion.chunkOverlap);

    // Generate embeddings in batch
    const embeddings = await this.embeddingService.embedBatch(chunkTexts);

    // Build stored chunks
    const storedChunks: StoredChunk[] = chunkTexts.map((text, i) => ({
      id: generateId(),
      documentId,
      content: text,
      vector: embeddings[i] ?? [],
      url: normalizedUrl,
      title,
      domain,
      timestamp,
      chunkIndex: i,
    }));

    // Store in vector DB
    await this.vectorStore.addChunks(storedChunks);

    // Store metadata in SQLite
    this.metadataStore.insertDocument({
      id: documentId,
      url: normalizedUrl,
      title,
      domain,
      contentHash,
      contentLength: cleanedContent.length,
      chunkCount: storedChunks.length,
    });

    return {
      documentId,
      chunkCount: storedChunks.length,
      skipped: false,
    };
  }

  async deleteDocument(documentId: string): Promise<boolean> {
    const exists = this.metadataStore.findById(documentId);
    if (!exists) return false;

    await this.vectorStore.deleteByDocumentId(documentId);
    return this.metadataStore.deleteById(documentId);
  }
}
