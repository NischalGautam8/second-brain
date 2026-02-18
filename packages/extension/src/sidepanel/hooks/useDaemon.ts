// useDaemon hook - monitors daemon connection status

import { useState, useEffect, useCallback } from 'react';

interface UseDaemonReturn {
  isConnected: boolean;
  isChecking: boolean;
  recheck: () => void;
}

export function useDaemon(): UseDaemonReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const check = useCallback(async () => {
    setIsChecking(true);
    try {
      const response = await chrome.runtime.sendMessage({ type: 'CHECK_HEALTH' }) as { healthy: boolean };
      setIsConnected(response.healthy ?? false);
    } catch {
      setIsConnected(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
    const interval = setInterval(() => { void check(); }, 30000);
    return () => clearInterval(interval);
  }, [check]);

  return { isConnected, isChecking, recheck: check };
}
