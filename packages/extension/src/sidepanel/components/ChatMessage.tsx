// ChatMessage component

import React from 'react';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  processingTimeMs?: number;
}

export function ChatMessage({ role, content, processingTimeMs }: ChatMessageProps): React.ReactElement {
  return (
    <div className={`chat-message ${role === 'user' ? 'chat-message-user' : 'chat-message-assistant'}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide opacity-60">
          {role === 'user' ? 'You' : 'Second Brain'}
        </span>
        {processingTimeMs !== undefined && (
          <span className="text-xs opacity-40">{processingTimeMs}ms</span>
        )}
      </div>
      <div className="text-sm whitespace-pre-wrap leading-relaxed">{content}</div>
    </div>
  );
}
