// Text chunking and cleaning utilities

/**
 * Recursive character text splitter - splits text into chunks
 * with overlap, trying to respect natural boundaries.
 */
export function splitIntoChunks(
  text: string,
  chunkSize: number = 1000,
  chunkOverlap: number = 200,
): string[] {
  const separators = ['\n\n', '\n', '. ', ' ', ''];

  function split(text: string, separators: string[]): string[] {
    const finalChunks: string[] = [];

    let separator = separators[separators.length - 1] ?? '';
    for (const s of separators) {
      if (s === '' || text.includes(s)) {
        separator = s;
        break;
      }
    }

    const splits = separator ? text.split(separator) : text.split('');
    const goodSplits: string[] = [];

    for (const s of splits) {
      if (s.length < chunkSize) {
        goodSplits.push(s);
      } else {
        if (goodSplits.length > 0) {
          const merged = mergeSplits(goodSplits, separator, chunkSize, chunkOverlap);
          finalChunks.push(...merged);
          goodSplits.length = 0;
        }
        const remainingSeparators = separators.slice(separators.indexOf(separator) + 1);
        if (remainingSeparators.length === 0) {
          finalChunks.push(s);
        } else {
          finalChunks.push(...split(s, remainingSeparators));
        }
      }
    }

    if (goodSplits.length > 0) {
      const merged = mergeSplits(goodSplits, separator, chunkSize, chunkOverlap);
      finalChunks.push(...merged);
    }

    return finalChunks;
  }

  function mergeSplits(
    splits: string[],
    separator: string,
    chunkSize: number,
    chunkOverlap: number,
  ): string[] {
    const chunks: string[] = [];
    let currentChunk: string[] = [];
    let currentLength = 0;

    for (const split of splits) {
      const splitLength = split.length;

      if (currentLength + splitLength + (currentChunk.length > 0 ? separator.length : 0) > chunkSize) {
        if (currentChunk.length > 0) {
          chunks.push(currentChunk.join(separator));

          // Keep overlap
          while (
            currentChunk.length > 0 &&
            currentLength > chunkOverlap
          ) {
            const removed = currentChunk.shift()!;
            currentLength -= removed.length + (currentChunk.length > 0 ? separator.length : 0);
          }
        }
      }

      currentChunk.push(split);
      currentLength += splitLength + (currentChunk.length > 1 ? separator.length : 0);
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(separator));
    }

    return chunks.filter((c) => c.trim().length > 0);
  }

  return split(text, separators);
}

/**
 * Clean HTML content - remove tags, normalize whitespace
 */
export function cleanHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clean and normalize text content
 */
export function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 chars)
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
