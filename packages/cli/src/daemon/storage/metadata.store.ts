// SQLite metadata store

import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import type { DocumentRecord, HistoryItem } from '../../shared/index.js';

export class MetadataStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    mkdirSync(dirname(dbPath), { recursive: true });
    this.db = new Database(dbPath);
    this.initialize();
  }

  private initialize(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        title TEXT,
        domain TEXT,
        content_hash TEXT UNIQUE,
        content_length INTEGER,
        chunk_count INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_documents_domain ON documents(domain);
      CREATE INDEX IF NOT EXISTS idx_documents_created ON documents(created_at);
      CREATE INDEX IF NOT EXISTS idx_documents_hash ON documents(content_hash);
    `);
  }

  insertDocument(doc: {
    id: string;
    url: string;
    title: string;
    domain: string;
    contentHash: string;
    contentLength: number;
    chunkCount: number;
  }): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO documents (id, url, title, domain, content_hash, content_length, chunk_count, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(
      doc.id,
      doc.url,
      doc.title,
      doc.domain,
      doc.contentHash,
      doc.contentLength,
      doc.chunkCount,
    );
  }

  findByHash(hash: string): DocumentRecord | null {
    const stmt = this.db.prepare('SELECT * FROM documents WHERE content_hash = ?');
    const row = stmt.get(hash) as Record<string, unknown> | undefined;
    return row ? this.rowToRecord(row) : null;
  }

  findById(id: string): DocumentRecord | null {
    const stmt = this.db.prepare('SELECT * FROM documents WHERE id = ?');
    const row = stmt.get(id) as Record<string, unknown> | undefined;
    return row ? this.rowToRecord(row) : null;
  }

  deleteById(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM documents WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  getHistory(
    page: number,
    pageSize: number,
    domain?: string,
  ): { items: HistoryItem[]; total: number } {
    const offset = (page - 1) * pageSize;

    let query = 'SELECT * FROM documents';
    let countQuery = 'SELECT COUNT(*) as count FROM documents';
    const params: (string | number)[] = [];

    if (domain) {
      query += ' WHERE domain = ?';
      countQuery += ' WHERE domain = ?';
      params.push(domain);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const rows = this.db
      .prepare(query)
      .all(...params, pageSize, offset) as Record<string, unknown>[];
    const countResult = this.db
      .prepare(countQuery)
      .get(...params) as { count: number };

    return {
      items: rows.map((r) => this.rowToHistoryItem(r)),
      total: countResult.count,
    };
  }

  getStats(): {
    documentCount: number;
    topDomains: Array<{ domain: string; count: number }>;
    oldestEntry?: Date;
    newestEntry?: Date;
  } {
    const count = this.db.prepare('SELECT COUNT(*) as count FROM documents').get() as {
      count: number;
    };
    const topDomains = this.db
      .prepare(
        'SELECT domain, COUNT(*) as count FROM documents GROUP BY domain ORDER BY count DESC LIMIT 10',
      )
      .all() as Array<{ domain: string; count: number }>;
    const oldest = this.db
      .prepare('SELECT MIN(created_at) as date FROM documents')
      .get() as { date: string | null };
    const newest = this.db
      .prepare('SELECT MAX(created_at) as date FROM documents')
      .get() as { date: string | null };

    return {
      documentCount: count.count,
      topDomains,
      ...(oldest.date !== null && { oldestEntry: new Date(oldest.date) }),
      ...(newest.date !== null && { newestEntry: new Date(newest.date) }),
    };
  }

  getConfigValue(key: string): string | null {
    const stmt = this.db.prepare('SELECT value FROM config WHERE key = ?');
    const row = stmt.get(key) as { value: string } | undefined;
    return row?.value ?? null;
  }

  setConfigValue(key: string, value: string): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO config (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(key, value);
  }

  close(): void {
    this.db.close();
  }

  private rowToRecord(row: Record<string, unknown>): DocumentRecord {
    return {
      id: row['id'] as string,
      url: row['url'] as string,
      title: (row['title'] as string) ?? '',
      domain: (row['domain'] as string) ?? '',
      contentHash: row['content_hash'] as string,
      contentLength: row['content_length'] as number,
      chunkCount: row['chunk_count'] as number,
      createdAt: new Date(row['created_at'] as string),
      updatedAt: new Date(row['updated_at'] as string),
    };
  }

  private rowToHistoryItem(row: Record<string, unknown>): HistoryItem {
    return {
      id: row['id'] as string,
      url: row['url'] as string,
      title: (row['title'] as string) ?? '',
      domain: (row['domain'] as string) ?? '',
      contentLength: row['content_length'] as number,
      chunkCount: row['chunk_count'] as number,
      createdAt: new Date(row['created_at'] as string),
    };
  }
}
