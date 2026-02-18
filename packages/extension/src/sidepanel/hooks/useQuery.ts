// useQuery hook - handles querying the daemon

import { useState, useCallback } from 'react';
import { queryDaemon } from '../../utils/api';

interface Source {
  chunkId: string;
  documentId: string;
  content: string;
  url: string;
  title: string;
  domain: string;
  timestamp: string;
  score: number;
}

interface QueryResult {
  answer: string;
  sources: Source[];
  processingTimeMs: number;
}

interface UseQueryReturn {
  result: QueryResult | null;
  isLoading: boolean;
  error: string | null;
  query: (text: string) => Promise<void>;
  clear: () => void;
}

export function useQuery(): UseQueryReturn {
  const [result, setResult] = useState<QueryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await queryDaemon({ query: text, topK: 10 });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Query failed');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, isLoading, error, query, clear };
}
