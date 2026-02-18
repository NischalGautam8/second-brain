// Tests for hash utilities

import { describe, it, expect } from 'vitest';
import { hashContent, deterministicId, generateId } from '../utils/hash.js';

describe('hashContent', () => {
  it('should return consistent hash for same content', () => {
    const content = 'Hello, World!';
    expect(hashContent(content)).toBe(hashContent(content));
  });

  it('should return different hashes for different content', () => {
    expect(hashContent('Hello')).not.toBe(hashContent('World'));
  });

  it('should return 64-character hex string (SHA-256)', () => {
    const hash = hashContent('test');
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]+$/);
  });
});

describe('deterministicId', () => {
  it('should return consistent UUID-like ID for same input', () => {
    const id = deterministicId('test-input');
    expect(deterministicId('test-input')).toBe(id);
  });

  it('should return different IDs for different inputs', () => {
    expect(deterministicId('input-1')).not.toBe(deterministicId('input-2'));
  });

  it('should return valid UUID-like format', () => {
    const id = deterministicId('test');
    expect(id).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/);
  });
});

describe('generateId', () => {
  it('should return unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });

  it('should return valid UUID v4 format', () => {
    const id = generateId();
    expect(id).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  });
});
