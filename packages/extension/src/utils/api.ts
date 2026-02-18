// Daemon HTTP client

const DEFAULT_PORT = 21100;
const DEFAULT_HOST = '127.0.0.1';

function getDaemonUrl(): string {
  return `http://${DEFAULT_HOST}:${DEFAULT_PORT}`;
}

async function getAuthToken(): Promise<string> {
  const result = await chrome.storage.local.get('authToken');
  return (result['authToken'] as string) ?? '';
}

async function daemonFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = await getAuthToken();
  const url = `${getDaemonUrl()}${path}`;

  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Second-Brain-Token': token,
      ...options.headers,
    },
  });
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${getDaemonUrl()}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function ingestPage(data: {
  url: string;
  title: string;
  content: string;
  timestamp: string;
}): Promise<{ success: boolean; skipped?: boolean; reason?: string }> {
  const response = await daemonFetch('/ingest', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Ingest failed: ${response.statusText}`);
  }

  return response.json() as Promise<{ success: boolean; skipped?: boolean; reason?: string }>;
}

export async function queryDaemon(request: {
  query: string;
  topK?: number;
  filters?: {
    domains?: string[];
    dateFrom?: string;
    dateTo?: string;
  };
}): Promise<{
  answer: string;
  sources: Array<{
    chunkId: string;
    documentId: string;
    content: string;
    url: string;
    title: string;
    domain: string;
    timestamp: string;
    score: number;
  }>;
  processingTimeMs: number;
}> {
  const response = await daemonFetch('/query', {
    method: 'POST',
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Query failed: ${response.statusText}`);
  }

  return response.json() as Promise<{
    answer: string;
    sources: Array<{
      chunkId: string;
      documentId: string;
      content: string;
      url: string;
      title: string;
      domain: string;
      timestamp: string;
      score: number;
    }>;
    processingTimeMs: number;
  }>;
}

export async function getHistory(params: {
  page?: number;
  pageSize?: number;
  domain?: string;
}): Promise<{
  items: Array<{
    id: string;
    url: string;
    title: string;
    domain: string;
    contentLength: number;
    chunkCount: number;
    createdAt: string;
  }>;
  total: number;
  page: number;
  pageSize: number;
}> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.pageSize) searchParams.set('pageSize', params.pageSize.toString());
  if (params.domain) searchParams.set('domain', params.domain);

  const response = await daemonFetch(`/history?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error(`Get history failed: ${response.statusText}`);
  }

  return response.json() as Promise<{
    items: Array<{
      id: string;
      url: string;
      title: string;
      domain: string;
      contentLength: number;
      chunkCount: number;
      createdAt: string;
    }>;
    total: number;
    page: number;
    pageSize: number;
  }>;
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const response = await daemonFetch(`/history/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`Delete failed: ${response.statusText}`);
  }
}

export async function getStats(): Promise<{
  documentCount: number;
  chunkCount: number;
  storageSizeMB: number;
  topDomains: Array<{ domain: string; count: number }>;
}> {
  const response = await daemonFetch('/stats');
  if (!response.ok) {
    throw new Error(`Get stats failed: ${response.statusText}`);
  }
  return response.json() as Promise<{
    documentCount: number;
    chunkCount: number;
    storageSizeMB: number;
    topDomains: Array<{ domain: string; count: number }>;
  }>;
}
