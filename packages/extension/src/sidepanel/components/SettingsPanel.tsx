// SettingsPanel component

import React, { useState } from 'react';
import { useSettings } from '../hooks/useSettings';

export function SettingsPanel(): React.ReactElement {
  const { settings, updateSettings, isLoading } = useSettings();
  const [authToken, setAuthToken] = useState('');
  const [saved, setSaved] = useState(false);

  if (isLoading) {
    return <div className="p-4 text-gray-400 text-sm">Loading settings...</div>;
  }

  const handleSaveToken = async () => {
    if (authToken.trim()) {
      await updateSettings({ authToken: authToken.trim() });
      setAuthToken('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Daemon Connection</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Auth Token</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                placeholder={settings.authToken ? '••••••••' : 'Paste auth token from config.yaml'}
                className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => void handleSaveToken()}
                disabled={!authToken.trim()}
                className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {saved ? 'Saved!' : 'Save'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Find your auth token in ~/.second-brain/config.yaml
            </p>
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-1">Daemon Port</label>
            <input
              type="number"
              value={settings.daemonPort}
              onChange={(e) => void updateSettings({ daemonPort: parseInt(e.target.value) })}
              className="w-24 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">About</h3>
        <div className="text-xs text-gray-500 space-y-1">
          <p>Second Brain v0.1.0</p>
          <p>
            <a
              href="https://github.com/your-org/second-brain"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              View on GitHub
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
