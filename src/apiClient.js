const https = require('https');
const ConfigService = require('./ConfigService');

/**
 * Fetches news articles for a given category using GNews API.
 * @param {string} category
 * @returns {Promise<Array<{title: string, url: string, source: string}>>}
 */
async function fetchNewsForCategory(category) {
  const apiKey = ConfigService.getInstance().getApiKey();
  const url = `https://gnews.io/api/v4/top-headlines?topic=${encodeURIComponent(category)}&token=${apiKey}&lang=en&max=10`;

  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const articles = (parsed.articles || []).map((a) => ({
            title: a.title || 'No Title',
            url: a.url || '',
            source: (a.source && a.source.name) ? a.source.name : 'Unknown',
          }));
          resolve(articles);
        } catch (err) {
          reject(new Error(`Failed to parse API response for category "${category}": ${err.message}`));
        }
      });
    }).on('error', (err) => {
      reject(new Error(`Network error fetching category "${category}": ${err.message}`));
    });
  });
}

module.exports = { fetchNewsForCategory };