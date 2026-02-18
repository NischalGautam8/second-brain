// Background service worker - handles messages from content scripts

import { ingestPage, checkHealth } from '../utils/api';

interface IngestMessage {
  type: 'INGEST_PAGE';
  payload: {
    url: string;
    title: string;
    content: string;
    timestamp: string;
  };
}

interface GetSettingsMessage {
  type: 'GET_SETTINGS';
}

interface CheckHealthMessage {
  type: 'CHECK_HEALTH';
}

type ExtensionMessage = IngestMessage | GetSettingsMessage | CheckHealthMessage;

// Queue for retry logic
interface QueuedIngest {
  payload: IngestMessage['payload'];
  retries: number;
  nextRetryAt: number;
}

const ingestQueue: QueuedIngest[] = [];
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message.type === 'INGEST_PAGE') {
      void handleIngest(message.payload).then((result) => {
        sendResponse(result);
      });
      return true; // Keep message channel open
    }

    if (message.type === 'CHECK_HEALTH') {
      void checkHealth().then((healthy) => {
        sendResponse({ healthy });
      });
      return true;
    }

    if (message.type === 'GET_SETTINGS') {
      void chrome.storage.local.get(['authToken', 'excludePatterns']).then((settings) => {
        sendResponse(settings);
      });
      return true;
    }
  },
);

async function handleIngest(payload: IngestMessage['payload']): Promise<{ success: boolean }> {
  try {
    const result = await ingestPage(payload);
    return { success: result.success };
  } catch (err) {
    console.warn('[Second Brain] Ingest failed, queuing for retry:', err);
    ingestQueue.push({
      payload,
      retries: 0,
      nextRetryAt: Date.now() + RETRY_DELAY_MS,
    });
    return { success: false };
  }
}

// Process retry queue periodically
setInterval(() => {
  const now = Date.now();
  const pending = ingestQueue.filter((item) => item.nextRetryAt <= now);

  for (const item of pending) {
    void ingestPage(item.payload)
      .then(() => {
        const idx = ingestQueue.indexOf(item);
        if (idx !== -1) ingestQueue.splice(idx, 1);
      })
      .catch(() => {
        item.retries++;
        if (item.retries >= MAX_RETRIES) {
          const idx = ingestQueue.indexOf(item);
          if (idx !== -1) ingestQueue.splice(idx, 1);
          console.warn('[Second Brain] Max retries reached, dropping ingest');
        } else {
          item.nextRetryAt = Date.now() + RETRY_DELAY_MS * Math.pow(2, item.retries);
        }
      });
  }
}, 10000);

// Open side panel when action button is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    void chrome.sidePanel.open({ tabId: tab.id });
  }
});

console.info('[Second Brain] Background service worker started');
