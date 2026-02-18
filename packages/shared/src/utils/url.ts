// URL parsing and normalization utilities

/**
 * Normalize URL by removing tracking parameters, fragments, etc.
 */
export function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);

    // Remove common tracking parameters
    const trackingParams = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid',
      'ref',
      'source',
    ];
    for (const param of trackingParams) {
      parsed.searchParams.delete(param);
    }

    // Remove fragment
    parsed.hash = '';

    // Normalize trailing slash for root paths
    if (parsed.pathname === '') {
      parsed.pathname = '/';
    }

    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Check if a URL matches any exclude pattern
 * Patterns use glob-like syntax: * matches any character except /
 */
export function matchesExcludePattern(url: string, patterns: string[]): boolean {
  for (const pattern of patterns) {
    if (matchesPattern(url, pattern)) {
      return true;
    }
  }
  return false;
}

function matchesPattern(url: string, pattern: string): boolean {
  // Convert glob pattern to regex
  const regexStr = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&') // Escape special regex chars
    .replace(/\*/g, '.*') // * matches anything
    .replace(/\?/g, '.'); // ? matches single char

  try {
    const regex = new RegExp(`^${regexStr}$`, 'i');
    return regex.test(url);
  } catch {
    return false;
  }
}

/**
 * Check if URL is valid
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
