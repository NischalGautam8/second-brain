// Tests for URL utilities

import { describe, it, expect } from 'vitest';
import { normalizeUrl, extractDomain, matchesExcludePattern, isValidUrl } from '../utils/url.js';

describe('normalizeUrl', () => {
  it('should remove UTM parameters', () => {
    const url = 'https://example.com/article?utm_source=twitter&utm_medium=social&id=123';
    const normalized = normalizeUrl(url);
    expect(normalized).not.toContain('utm_source');
    expect(normalized).not.toContain('utm_medium');
    expect(normalized).toContain('id=123');
  });

  it('should remove URL fragments', () => {
    const url = 'https://example.com/page#section-2';
    expect(normalizeUrl(url)).not.toContain('#section-2');
  });

  it('should handle invalid URLs gracefully', () => {
    const url = 'not-a-url';
    expect(normalizeUrl(url)).toBe('not-a-url');
  });

  it('should preserve path and non-tracking query params', () => {
    const url = 'https://example.com/search?q=test&page=2';
    const normalized = normalizeUrl(url);
    expect(normalized).toContain('q=test');
    expect(normalized).toContain('page=2');
  });
});

describe('extractDomain', () => {
  it('should extract domain without www prefix', () => {
    expect(extractDomain('https://www.example.com/page')).toBe('example.com');
  });

  it('should handle subdomains', () => {
    expect(extractDomain('https://blog.example.com/post')).toBe('blog.example.com');
  });

  it('should return empty string for invalid URLs', () => {
    expect(extractDomain('not-a-url')).toBe('');
  });
});

describe('matchesExcludePattern', () => {
  it('should match wildcard patterns', () => {
    const patterns = ['*://mail.google.com/*'];
    expect(matchesExcludePattern('https://mail.google.com/inbox', patterns)).toBe(true);
  });

  it('should not match non-matching patterns', () => {
    const patterns = ['*://mail.google.com/*'];
    expect(matchesExcludePattern('https://docs.google.com/document', patterns)).toBe(false);
  });

  it('should match localhost patterns', () => {
    const patterns = ['*://localhost/*'];
    expect(matchesExcludePattern('http://localhost:3000/app', patterns)).toBe(true);
  });

  it('should return false for empty patterns', () => {
    expect(matchesExcludePattern('https://example.com', [])).toBe(false);
  });
});

describe('isValidUrl', () => {
  it('should return true for valid URLs', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
    expect(isValidUrl('http://localhost:3000')).toBe(true);
  });

  it('should return false for invalid URLs', () => {
    expect(isValidUrl('not-a-url')).toBe(false);
    expect(isValidUrl('')).toBe(false);
  });
});
