// Content hashing utilities for deduplication

import { createHash } from 'crypto';

/**
 * Generate SHA-256 hash of content for deduplication
 */
export function hashContent(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

/**
 * Generate a deterministic UUID-like ID from a string
 */
export function deterministicId(input: string): string {
  const hash = createHash('sha256').update(input, 'utf8').digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    '4' + hash.slice(13, 16), // version 4
    ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16) + hash.slice(18, 20),
    hash.slice(20, 32),
  ].join('-');
}

/**
 * Generate a random UUID v4
 */
export function generateId(): string {
  const bytes = new Uint8Array(16);
  // Use crypto.getRandomValues if available (browser), else crypto.randomBytes
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    const { randomBytes } = require('crypto') as typeof import('crypto');
    const buf = randomBytes(16);
    bytes.set(buf);
  }

  bytes[6] = (bytes[6]! & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80; // variant bits

  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}
