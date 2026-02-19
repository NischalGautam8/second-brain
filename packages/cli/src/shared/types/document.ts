// Document types for Second Brain

export interface BrowsingDocument {
  id: string; // UUID
  url: string; // Normalized URL
  title: string;
  content: string; // Cleaned text content
  contentHash: string; // SHA-256 for dedup
  favicon?: string;
  timestamp: Date;
  domain: string;
  chunks: DocumentChunk[];
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  embedding?: number[];
  chunkIndex: number;
  metadata: ChunkMetadata;
}

export interface ChunkMetadata {
  url: string;
  title: string;
  domain: string;
  timestamp: Date;
  chunkIndex: number;
  totalChunks: number;
}

export interface StoredChunk {
  id: string;
  documentId: string;
  content: string;
  vector: number[];
  url: string;
  title: string;
  domain: string;
  timestamp: Date;
  chunkIndex: number;
}

export interface DocumentRecord {
  id: string;
  url: string;
  title: string;
  domain: string;
  contentHash: string;
  contentLength: number;
  chunkCount: number;
  createdAt: Date;
  updatedAt: Date;
}
