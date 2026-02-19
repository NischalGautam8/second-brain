// Tests for text utilities

import { describe, it, expect } from 'vitest';
import { splitIntoChunks, cleanHtml, cleanText, estimateTokens } from '../utils/text.js';

describe('splitIntoChunks', () => {
  it('should split text into chunks of the specified size', () => {
    const text = 'a'.repeat(3000);
    const chunks = splitIntoChunks(text, 1000, 200);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(1000 + 200); // allow some overlap
    }
  });

  it('should return single chunk for short text', () => {
    const text = 'Short text.';
    const chunks = splitIntoChunks(text, 1000, 200);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toBe('Short text.');
  });

  it('should split on paragraph boundaries when possible', () => {
    const text = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
    const chunks = splitIntoChunks(text, 30, 0);
    expect(chunks.length).toBeGreaterThan(1);
    // Each chunk should contain coherent text
    for (const chunk of chunks) {
      expect(chunk.trim().length).toBeGreaterThan(0);
    }
  });

  it('should filter empty chunks', () => {
    const text = 'Hello world.';
    const chunks = splitIntoChunks(text, 100, 20);
    for (const chunk of chunks) {
      expect(chunk.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('cleanHtml', () => {
  it('should remove HTML tags', () => {
    const html = '<p>Hello <strong>world</strong></p>';
    expect(cleanHtml(html)).toBe('Hello  world ');
  });

  it('should remove script tags', () => {
    const html = '<p>Hello</p><script>alert("xss")</script>';
    expect(cleanHtml(html)).not.toContain('alert');
  });

  it('should remove style tags', () => {
    const html = '<p>Hello</p><style>.foo { color: red; }</style>';
    expect(cleanHtml(html)).not.toContain('.foo');
  });

  it('should decode HTML entities', () => {
    const html = '&lt;p&gt;Hello &amp; World&lt;/p&gt;';
    expect(cleanHtml(html)).toContain('Hello & World');
  });

  it('should normalize whitespace', () => {
    const html = '<p>  Hello   world  </p>';
    const result = cleanHtml(html);
    expect(result).not.toMatch(/\s{2,}/);
  });
});

describe('cleanText', () => {
  it('should normalize line endings', () => {
    const text = 'Hello\r\nWorld\rFoo';
    expect(cleanText(text)).toBe('Hello\nWorld\nFoo');
  });

  it('should collapse excessive newlines', () => {
    const text = 'Hello\n\n\n\nWorld';
    expect(cleanText(text)).toBe('Hello\n\nWorld');
  });

  it('should trim leading and trailing whitespace', () => {
    const text = '  Hello World  ';
    expect(cleanText(text)).toBe('Hello World');
  });
});

describe('estimateTokens', () => {
  it('should estimate tokens based on character count', () => {
    const text = 'a'.repeat(400); // 400 chars = ~100 tokens
    expect(estimateTokens(text)).toBe(100);
  });

  it('should return at least 1 for non-empty text', () => {
    expect(estimateTokens('a')).toBe(1);
  });
});
