// Side panel main App component

import React, { useState, useRef, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { ChatMessage } from './components/ChatMessage';
import { SourceCard } from './components/SourceCard';
import { HistoryList } from './components/HistoryList';
import { SettingsPanel } from './components/SettingsPanel';
import { useQuery } from './hooks/useQuery';
import { useDaemon } from './hooks/useDaemon';

type Tab = 'chat' | 'history' | 'settings';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{
    chunkId: string;
    documentId: string;
    content: string;
    url: string;
    title: string;
    domain: string;
    timestamp: string;
    score: number;
  }>;
  processingTimeMs?: number;
}

function generateId(): string {
  return Math.random().toString(36).slice(2);
}

export function App(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { result, isLoading, error, query } = useQuery();
  const { isConnected, isChecking } = useDaemon();

  // Add response to messages when query completes
  useEffect(() => {
    if (result) {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: result.answer,
          sources: result.sources,
          processingTimeMs: result.processingTimeMs,
        },
      ]);
    }
  }, [result]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSearch = async (queryText: string) => {
    setMessages((prev) => [
      ...prev,
      { id: generateId(), role: 'user', content: queryText },
    ]);
    await query(queryText);
  };

  const statusDot = isChecking
    ? 'status-dot-checking'
    : isConnected
    ? 'status-dot-connected'
    : 'status-dot-disconnected';

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 text-sm">Second Brain</span>
          <div className={`status-dot ${statusDot}`} title={isConnected ? 'Connected' : 'Disconnected'} />
        </div>
        <nav className="flex gap-1">
          {(['chat', 'history', 'settings'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <>
          <div className="flex-1 overflow-y-auto p-3">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 px-4">
                <div className="text-4xl mb-3">🧠</div>
                <p className="text-sm font-medium text-gray-600">Ask about your browsing history</p>
                <p className="text-xs mt-1">
                  Try: "What was that article about TypeScript I read last week?"
                </p>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div key={msg.id}>
                    <ChatMessage
                      role={msg.role}
                      content={msg.content}
                      processingTimeMs={msg.processingTimeMs}
                    />
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-400 mb-1 px-1">Sources:</p>
                        {msg.sources.map((source, i) => (
                          <SourceCard key={source.chunkId} source={source} index={i} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {error && (
                  <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm mb-3">{error}</div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
          <SearchBar
            onSearch={(q) => void handleSearch(q)}
            isLoading={isLoading}
            disabled={!isConnected}
          />
          {!isConnected && !isChecking && (
            <div className="px-3 py-2 bg-amber-50 text-amber-700 text-xs text-center border-t border-amber-200">
              Daemon not connected. Start it with: <code>pnpm start</code>
            </div>
          )}
        </>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="flex-1 overflow-hidden flex flex-col">
          <HistoryList />
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="flex-1 overflow-y-auto">
          <SettingsPanel />
        </div>
      )}
    </div>
  );
}
