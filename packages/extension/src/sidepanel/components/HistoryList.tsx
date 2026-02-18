// HistoryList component

import React, { useState, useEffect } from 'react';
import { getHistory, deleteHistoryItem } from '../../utils/api';

interface HistoryItem {
  id: string;
  url: string;
  title: string;
  domain: string;
  contentLength: number;
  chunkCount: number;
  createdAt: string;
}

export function HistoryList(): React.ReactElement {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = async (p: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getHistory({ page: p, pageSize: PAGE_SIZE });
      setItems(result.items as HistoryItem[]);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load(page);
  }, [page]);

  const handleDelete = async (id: string) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => prev - 1);
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  if (isLoading && items.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
        Loading history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-600 text-sm">{error}</div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-gray-400 text-sm">
        <p>No browsing history yet.</p>
        <p className="text-xs mt-1">Browse the web and pages will be captured automatically.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="px-3 py-2 text-xs text-gray-400 border-b border-gray-100">
        {total} pages captured
      </div>
      <div className="overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-2 px-3 py-2 border-b border-gray-100 hover:bg-gray-50 group"
          >
            <div className="flex-1 min-w-0">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:underline truncate block"
                title={item.title}
              >
                {item.title || item.domain}
              </a>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-400">{item.domain}</span>
                <span className="text-xs text-gray-300">•</span>
                <span className="text-xs text-gray-400">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <span className="text-xs text-gray-300">•</span>
                <span className="text-xs text-gray-400">{item.chunkCount} chunks</span>
              </div>
            </div>
            <button
              onClick={() => void handleDelete(item.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1"
              title="Delete"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 text-xs text-gray-500">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="disabled:opacity-40"
          >
            Previous
          </button>
          <span>Page {page} of {Math.ceil(total / PAGE_SIZE)}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * PAGE_SIZE >= total}
            className="disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
