// Query and search result types

export interface QueryRequest {
  query: string;
  topK?: number;
  filters?: QueryFilters;
}

export interface QueryFilters {
  domains?: string[];
  dateFrom?: Date;
  dateTo?: Date;
}

export interface SearchResult {
  chunkId: string;
  documentId: string;
  content: string;
  url: string;
  title: string;
  domain: string;
  timestamp: Date;
  score: number;
}

export interface QueryResponse {
  answer: string;
  sources: SearchResult[];
  processingTimeMs: number;
}

export interface HistoryItem {
  id: string;
  url: string;
  title: string;
  domain: string;
  contentLength: number;
  chunkCount: number;
  createdAt: Date;
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface StatsResponse {
  documentCount: number;
  chunkCount: number;
  storageSizeMB: number;
  topDomains: Array<{ domain: string; count: number }>;
  oldestEntry?: Date;
  newestEntry?: Date;
}
