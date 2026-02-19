// LanceDB vector store wrapper

import * as lancedb from '@lancedb/lancedb';
import { mkdirSync } from 'fs';
import type { SearchResult, StoredChunk } from '../../shared/index.js';

export class VectorStore {
  private db!: lancedb.Connection;
  private table!: lancedb.Table;
  private readonly tableName = 'chunks';
  private readonly dbPath: string;
  private initialized = false;

  constructor(dataDir: string) {
    this.dbPath = dataDir + '/lancedb';
    mkdirSync(this.dbPath, { recursive: true });
  }

  async initialize(embeddingDimension: number): Promise<void> {
    if (this.initialized) return;

    this.db = await lancedb.connect(this.dbPath);

    const tableNames = await this.db.tableNames();
    if (tableNames.includes(this.tableName)) {
      this.table = await this.db.openTable(this.tableName);
    } else {
      // Create table with a dummy record to establish schema
      this.table = await this.db.createTable(this.tableName, [
        {
          id: '__init__',
          documentId: '__init__',
          content: '',
          vector: new Array(embeddingDimension).fill(0) as number[],
          url: '',
          title: '',
          domain: '',
          timestamp: new Date().toISOString(),
          chunkIndex: 0,
        },
      ]);
      // Delete the dummy record
      await this.table.delete("id = '__init__'");
    }

    this.initialized = true;
  }

  async addChunks(chunks: StoredChunk[]): Promise<void> {
    if (!this.initialized) throw new Error('VectorStore not initialized');

    const records = chunks.map((chunk) => ({
      id: chunk.id,
      documentId: chunk.documentId,
      content: chunk.content,
      vector: chunk.vector,
      url: chunk.url,
      title: chunk.title,
      domain: chunk.domain,
      timestamp: chunk.timestamp.toISOString(),
      chunkIndex: chunk.chunkIndex,
    }));

    await this.table.add(records);
  }

  async search(
    queryVector: number[],
    topK: number = 10,
    filter?: { domains?: string[]; dateFrom?: Date; dateTo?: Date },
  ): Promise<SearchResult[]> {
    if (!this.initialized) throw new Error('VectorStore not initialized');

    let query = this.table.vectorSearch(queryVector).limit(topK);

    const filterParts: string[] = [];
    if (filter?.domains && filter.domains.length > 0) {
      const domainList = filter.domains.map((d) => `'${d}'`).join(', ');
      filterParts.push(`domain IN (${domainList})`);
    }
    if (filter?.dateFrom) {
      filterParts.push(`timestamp >= '${filter.dateFrom.toISOString()}'`);
    }
    if (filter?.dateTo) {
      filterParts.push(`timestamp <= '${filter.dateTo.toISOString()}'`);
    }

    if (filterParts.length > 0) {
      query = query.where(filterParts.join(' AND '));
    }

    const results = await query.toArray();

    return results.map((r) => ({
      chunkId: r.id as string,
      documentId: r.documentId as string,
      content: r.content as string,
      url: r.url as string,
      title: r.title as string,
      domain: r.domain as string,
      timestamp: new Date(r.timestamp as string),
      score: 1 - (r._distance as number ?? 0),
    }));
  }

  async deleteByDocumentId(documentId: string): Promise<void> {
    if (!this.initialized) throw new Error('VectorStore not initialized');
    await this.table.delete(`documentId = '${documentId}'`);
  }

  async getChunkCount(): Promise<number> {
    if (!this.initialized) return 0;
    return await this.table.countRows();
  }

  async close(): Promise<void> {
    // LanceDB connections are automatically closed
  }
}
