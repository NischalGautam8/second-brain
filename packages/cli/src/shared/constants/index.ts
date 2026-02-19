// Shared constants

export const DEFAULT_CHUNK_SIZE = 1000;
export const DEFAULT_CHUNK_OVERLAP = 200;
export const DEFAULT_TOP_K = 10;
export const DEFAULT_MIN_CONTENT_LENGTH = 100;
export const DEFAULT_PORT = 21100;
export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_MAX_STORAGE_MB = 5000;

export const OPENAI_DEFAULT_MODEL = 'gpt-4o-mini';
export const OPENAI_DEFAULT_EMBEDDING_MODEL = 'text-embedding-3-small';
export const OPENAI_EMBEDDING_DIMENSION = 1536;

export const ANTHROPIC_DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';
export const COPILOT_DEFAULT_MODEL = 'gpt-5-mini';


export const OLLAMA_DEFAULT_MODEL = 'llama3.2';
export const OLLAMA_DEFAULT_EMBEDDING_MODEL = 'nomic-embed-text';
export const OLLAMA_DEFAULT_BASE_URL = 'http://localhost:11434';
export const OLLAMA_EMBEDDING_DIMENSION = 768;

export const LOCAL_EMBEDDING_DIMENSION = 384;

export const API_VERSION = 'v1';
export const AUTH_HEADER = 'X-Second-Brain-Token';


export const DEFAULT_EXCLUDE_PATTERNS = [
  '*://mail.google.com/*',
  '*://outlook.live.com/*',
  '*://*.bank.*/*',
  '*://localhost/*',
  '*://127.0.0.1/*',
  '*://accounts.google.com/*',
  '*://login.*/*',
];
