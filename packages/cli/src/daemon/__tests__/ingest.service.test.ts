// Tests for ingest service

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IngestService } from '../services/ingest.service.js';
import type { SecondBrainConfig } from '../../shared/index.js';

// Mock the storage and embedding modules
const mockVectorStore = {
  addChunks: vi.fn().mockResolvedValue(undefined),
  deleteByDocumentId: vi.fn().mockResolvedValue(undefined),
};

const mockMetadataStore = {
  findByHash: vi.fn().mockReturnValue(null),
  findById: vi.fn().mockReturnValue(null),
  insertDocument: vi.fn(),
  deleteById: vi.fn().mockReturnValue(true),
};

const mockEmbeddingService = {
  embedBatch: vi.fn().mockResolvedValue([[0.1, 0.2, 0.3]]),
  embed: vi.fn().mockResolvedValue([0.1, 0.2, 0.3]),
  getDimension: vi.fn().mockReturnValue(384),
};

const mockConfig: SecondBrainConfig = {
  daemon: { port: 21100, host: '127.0.0.1', authToken: 'test-token' },
  provider: { active: 'ollama', embedding: 'ollama' },
  ingestion: {
    chunkSize: 1000,
    chunkOverlap: 200,
    minContentLength: 100,
    excludePatterns: ['*://localhost/*'],
  },
  storage: { dataDir: '/tmp/test', maxStorageMB: 1000 },
};

describe('IngestService', () => {
  let service: IngestService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new IngestService(
      mockVectorStore as any,
      mockMetadataStore as any,
      mockEmbeddingService as any,
      mockConfig,
    );
  });

  it('should skip content that matches exclude patterns', async () => {
    const result = await service.ingest({
      url: 'http://localhost:3000/test',
      title: 'Test',
      content: 'x'.repeat(200),
    });

    expect(result.skipped).toBe(true);
    expect(result.reason).toContain('exclude pattern');
    expect(mockVectorStore.addChunks).not.toHaveBeenCalled();
  });

  it('should skip content that is too short', async () => {
    const result = await service.ingest({
      url: 'https://example.com',
      title: 'Test',
      content: 'Short.',
    });

    expect(result.skipped).toBe(true);
    expect(result.reason).toContain('too short');
  });

  it('should skip duplicate content', async () => {
    mockMetadataStore.findByHash.mockReturnValueOnce({
      id: 'existing-id',
      url: 'https://example.com',
      title: 'Existing',
      domain: 'example.com',
      contentHash: 'abc123',
      contentLength: 500,
      chunkCount: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.ingest({
      url: 'https://example.com',
      title: 'Test',
      content: 'x'.repeat(500),
    });

    expect(result.skipped).toBe(true);
    expect(result.reason).toContain('Duplicate');
  });

  it('should successfully ingest valid content', async () => {
    const content = 'This is a meaningful piece of content that is long enough to be ingested properly.'.repeat(5);
    mockEmbeddingService.embedBatch.mockResolvedValue(
      Array(5).fill([0.1, 0.2, 0.3]),
    );

    const result = await service.ingest({
      url: 'https://example.com/article',
      title: 'Test Article',
      content,
    });

    expect(result.skipped).toBe(false);
    expect(result.documentId).toBeTruthy();
    expect(result.chunkCount).toBeGreaterThan(0);
    expect(mockVectorStore.addChunks).toHaveBeenCalledOnce();
    expect(mockMetadataStore.insertDocument).toHaveBeenCalledOnce();
  });

  it('should delete documents properly', async () => {
    mockMetadataStore.findById.mockReturnValueOnce({
      id: 'doc-123',
      url: 'https://example.com',
      title: 'Test',
      domain: 'example.com',
      contentHash: 'abc123',
      contentLength: 500,
      chunkCount: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const deleted = await service.deleteDocument('doc-123');

    expect(deleted).toBe(true);
    expect(mockVectorStore.deleteByDocumentId).toHaveBeenCalledWith('doc-123');
    expect(mockMetadataStore.deleteById).toHaveBeenCalledWith('doc-123');
  });
});
