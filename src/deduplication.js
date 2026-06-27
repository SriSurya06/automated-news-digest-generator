/**
 * Normalizes a URL to a canonical form for comparison.
 * @param {string} url
 * @returns {string}
 */
function normalizeUrl(url) {
  let normalized = url.toLowerCase();
  normalized = normalized.replace(/^https?:\/\//, '');
  normalized = normalized.replace(/^www\./, '');
  normalized = normalized.replace(/\/$/, '');
  return normalized;
}

/**
 * Removes duplicate articles based on normalized URL.
 * @param {Array<{title: string, url: string, source: string}>} articles
 * @returns {Array<{title: string, url: string, source: string}>}
 */
function deduplicateArticles(articles) {
  const seen = new Set();
  const unique = [];

  for (const article of articles) {
    const normalized = normalizeUrl(article.url);
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(article);
    }
  }

  return unique;
}

module.exports = { normalizeUrl, deduplicateArticles };
