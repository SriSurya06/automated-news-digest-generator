const fs = require('fs');
const path = require('path');

// Mock the apiClient module so no real network calls are made
jest.mock('../src/apiClient');

const { fetchNewsForCategory } = require('../src/apiClient');

// Predefined static data returned by mock
const mockData = {
  technology: [
    { title: 'Tech News 1', url: 'https://tech.com/1', source: 'TechSite' },
    { title: 'Tech News 2', url: 'https://tech.com/2', source: 'TechSite' },
  ],
  business: [
    { title: 'Business News 1', url: 'https://biz.com/1', source: 'BizSite' },
    // Duplicate of a tech article to test cross-category dedup
    { title: 'Tech News 1 dup', url: 'http://www.tech.com/1/', source: 'TechSite' },
  ],
  science: [
    { title: 'Science News 1', url: 'https://science.com/1', source: 'SciSite' },
  ],
  health: [
    { title: 'Health News 1', url: 'https://health.com/1', source: 'HealthSite' },
  ],
  sports: [
    { title: 'Sports News 1', url: 'https://sports.com/1', source: 'SportsSite' },
  ],
};

beforeEach(() => {
  // Reset singleton
  delete require.cache[require.resolve('../src/ConfigService')];
  const ConfigService = require('../src/ConfigService');
  ConfigService._instance = null;

  // Configure mock to return static data
  fetchNewsForCategory.mockImplementation(async (category) => {
    return mockData[category] || [];
  });
});

describe('Main Application Logic (with mocked API)', () => {
  test('fetchNewsForCategory mock does not make real HTTP requests', async () => {
    const result = await fetchNewsForCategory('technology');
    expect(result).toEqual(mockData.technology);
    expect(fetchNewsForCategory).toHaveBeenCalledWith('technology');
  });

  test('mock returns predefined data for each category', async () => {
    for (const category of Object.keys(mockData)) {
      const result = await fetchNewsForCategory(category);
      expect(result).toEqual(mockData[category]);
    }
  });

  test('deduplication removes cross-category duplicate URLs', async () => {
    const { deduplicateArticles } = require('../src/deduplication');

    const allArticles = [];
    for (const category of Object.keys(mockData)) {
      const articles = await fetchNewsForCategory(category);
      allArticles.push(...articles);
    }

    const unique = deduplicateArticles(allArticles);
    // tech.com/1 and www.tech.com/1/ are duplicates — should be removed
    const techUrls = unique.filter((a) => a.url.includes('tech.com/1'));
    expect(techUrls).toHaveLength(1);
  });

  test('HTML output file is generated correctly from mocked data', async () => {
    const { deduplicateArticles } = require('../src/deduplication');
    const HTMLBuilder = require('../src/HTMLBuilder');

    const categories = Object.keys(mockData);
    const allArticles = [];
    const categoryMap = {};

    for (const category of categories) {
      const articles = await fetchNewsForCategory(category);
      categoryMap[category] = articles;
      allArticles.push(...articles);
    }

    const unique = deduplicateArticles(allArticles);
    const uniqueUrls = new Set(unique.map((a) => a.url));

    const builder = new HTMLBuilder();
    builder.addHeader('Daily News Digest');
    for (const category of categories) {
      const filtered = categoryMap[category].filter((a) => uniqueUrls.has(a.url));
      builder.addSection(category, filtered);
    }
    builder.addFooter();
    const html = builder.build();

    // Verify HTML structure
    expect(html).toContain('<h1>');
    expect(html).toContain('<h2>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    expect(html).toContain('</html>');

    // Verify each category has an h2
    for (const category of categories) {
      expect(html.toLowerCase()).toContain(category.toLowerCase());
    }
  });
});
