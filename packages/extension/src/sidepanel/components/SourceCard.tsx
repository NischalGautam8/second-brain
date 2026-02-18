// SourceCard component

import React from 'react';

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

interface SourceCardProps {
  source: Source;
  index: number;
}

export function SourceCard({ source, index }: SourceCardProps): React.ReactElement {
  const relevancePercent = Math.round(source.score * 100);
  const date = new Date(source.timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="source-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-blue-600 hover:underline truncate block"
            title={source.title}
          >
            [{index + 1}] {source.title || source.domain}
          </a>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-gray-400">{source.domain}</span>
            <span className="text-xs text-gray-300">•</span>
            <span className="text-xs text-gray-400">{date}</span>
          </div>
        </div>
        <span className="text-xs text-green-600 font-medium whitespace-nowrap">
          {relevancePercent}%
        </span>
      </div>
      <p className="mt-2 text-xs text-gray-600 line-clamp-2">{source.content}</p>
    </div>
  );
}
