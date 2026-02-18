// Quick status popup

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

interface Stats {
  documentCount: number;
  chunkCount: number;
}

function Popup(): React.ReactElement {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void chrome.runtime.sendMessage({ type: 'CHECK_HEALTH' }).then((response) => {
      const r = response as { healthy: boolean };
      setIsConnected(r.healthy ?? false);
    });
  }, []);

  const openSidePanel = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      await chrome.sidePanel.open({ tabId: tab.id });
      window.close();
    }
  };

  return (
    <div style={{ width: 280, padding: 16, fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ fontWeight: 600 }}>🧠 Second Brain</span>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: isConnected === null ? '#f59e0b' : isConnected ? '#22c55e' : '#ef4444',
            display: 'inline-block',
          }}
        />
        <span style={{ fontSize: 12, color: '#6b7280' }}>
          {isConnected === null ? 'Checking...' : isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      {!isConnected && isConnected !== null && (
        <div style={{ backgroundColor: '#fef3c7', color: '#92400e', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: 12 }}>
          Start the daemon: <code>pnpm start</code>
        </div>
      )}

      <button
        onClick={() => void openSidePanel()}
        style={{
          width: '100%',
          padding: '8px 16px',
          backgroundColor: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          fontWeight: 500,
          fontSize: 13,
        }}
      >
        Open Side Panel
      </button>
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<Popup />);
}
