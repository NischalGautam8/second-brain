// Content script - extracts page content using Readability.js

import { Readability } from '@mozilla/readability';

interface ExtractedContent {
  url: string;
  title: string;
  content: string;
  timestamp: string;
}

const DEBOUNCE_DELAY_MS = 2000;
let extractionTimeout: ReturnType<typeof setTimeout> | null = null;

function extractContent(): ExtractedContent | null {
  try {
    // Clone document to avoid modifying the original
    const documentClone = document.cloneNode(true) as Document;
    const reader = new Readability(documentClone);
    const article = reader.parse();

    if (!article || !article.textContent) {
      return null;
    }

    const content = article.textContent
      .replace(/\s+/g, ' ')
      .trim();

    return {
      url: window.location.href,
      title: article.title || document.title,
      content,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('[Second Brain] Content extraction failed:', err);
    return null;
  }
}

async function sendToBackground(data: ExtractedContent): Promise<void> {
  try {
    await chrome.runtime.sendMessage({
      type: 'INGEST_PAGE',
      payload: data,
    });
  } catch (err) {
    console.warn('[Second Brain] Failed to send to background:', err);
  }
}

function scheduleExtraction(): void {
  if (extractionTimeout) {
    clearTimeout(extractionTimeout);
  }

  extractionTimeout = setTimeout(() => {
    const content = extractContent();
    if (content && content.content.length > 100) {
      void sendToBackground(content);
    }
  }, DEBOUNCE_DELAY_MS);
}

// Extract on initial page load
if (document.readyState === 'complete') {
  scheduleExtraction();
} else {
  window.addEventListener('load', scheduleExtraction);
}

// Watch for SPA navigation via MutationObserver
let lastUrl = window.location.href;
const observer = new MutationObserver(() => {
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    scheduleExtraction();
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

// Also listen for popstate (back/forward navigation)
window.addEventListener('popstate', scheduleExtraction);
