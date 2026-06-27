const { normalizeUrl, deduplicateArticles } = require('../src/deduplication');

describe('Deduplication Logic', () => {
  describe('normalizeUrl()', () => {
    test('converts URL to lowercase', () => {
      expect(normalizeUrl('HTTP://EXAMPLE.COM/Article')).toBe('example.com/article');
    });

    test('removes http:// prefix', () => {
      expect(normalizeUrl('http://example.com')).toBe('example.com');
    });

    test('removes https:// prefix', () => {
      expect(normalizeUrl('https://example.com')).toBe('example.com');
    });

    test('removes www. prefix', () => {
      expect(normalizeUrl('https://www.example.com')).toBe('example.com');
    });

    test('removes trailing slash', () => {
      expect(normalizeUrl('https://example.com/')).toBe('example.com');
    });

    test('treats http://a.com and https://www.a.com/ as the same', () => {
      expect(normalizeUrl('http://a.com')).toBe(normalizeUrl('https://www.a.com/'));
    });
  });

  describe('deduplicateArticles()', () => {
    test('returns the same articles when no duplicates exist', () => {
      const articles = [
        { title: 'Article 1', url: 'https://example.com/article1', source: 'S1' },
        { title: 'Article 2', url: 'https://example.com/article2', source: 'S2' },
      ];
      const result = deduplicateArticles(articles);
      expect(result).toHaveLength(2);
    });

    test('removes duplicate articles that have the same normalized URL', () => {
      const articles = [
        { title: 'Article A', url: 'http://a.com', source: 'S1' },
        { title: 'Article A duplicate', url: 'https://www.a.com/', source: 'S2' },
        { title: 'Article B', url: 'https://b.com/news', source: 'S3' },
      ];
      const result = deduplicateArticles(articles);
      expect(result).toHaveLength(2);
    });

    test('returned array contains only unique articles (first occurrence kept)', () => {
      const articles = [
        { title: 'First', url: 'https://example.com/page', source: 'S1' },
        { title: 'Duplicate', url: 'http://www.example.com/page/', source: 'S2' },
      ];
      const result = deduplicateArticles(articles);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('First');
    });

    test('handles an empty array', () => {
      const result = deduplicateArticles([]);
      expect(result).toHaveLength(0);
    });

    test('handles articles with different URLs correctly (no false deduplication)', () => {
      const articles = [
        { title: 'A', url: 'https://site1.com/news', source: 'S1' },
        { title: 'B', url: 'https://site2.com/news', source: 'S2' },
        { title: 'C', url: 'https://site3.com/news', source: 'S3' },
      ];
      const result = deduplicateArticles(articles);
      expect(result).toHaveLength(3);
    });

    test('removes multiple duplicates from a larger dataset', () => {
      const articles = [
        { title: 'Tech 1', url: 'http://tech.com/1', source: 'T' },
        { title: 'Tech 1 dup', url: 'https://www.tech.com/1/', source: 'T' },
        { title: 'Business 1', url: 'https://biz.com/article', source: 'B' },
        { title: 'Business 1 dup', url: 'http://biz.com/article', source: 'B' },
        { title: 'Sports 1', url: 'https://sport.com/match', source: 'S' },
      ];
      const result = deduplicateArticles(articles);
      expect(result).toHaveLength(3);
    });
  });
});
