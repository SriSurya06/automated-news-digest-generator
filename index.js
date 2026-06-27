const fs = require('fs');
const path = require('path');

const ConfigService = require('./src/ConfigService');
const { fetchNewsForCategory } = require('./src/apiClient');
const { deduplicateArticles } = require('./src/deduplication');
const HTMLBuilder = require('./src/HTMLBuilder');

async function main() {
  console.log('Starting Automated News Digest Generator...');

  // Step 1: Load configuration via Singleton
  const config = ConfigService.getInstance();
  const categories = config.getCategories();
  const outputFile = config.getOutputFile();

  console.log(`Categories to fetch: ${categories.join(', ')}`);

  // Step 2: Fetch articles for each category
  const categoryArticlesMap = {};
  const allArticles = [];

  for (const category of categories) {
    console.log(`Fetching articles for category: ${category}...`);
    try {
      const articles = await fetchNewsForCategory(category);
      categoryArticlesMap[category] = articles;
      allArticles.push(...articles);
      console.log(`  -> Retrieved ${articles.length} articles for "${category}"`);
    } catch (err) {
      console.error(`  -> Error fetching "${category}": ${err.message}`);
      categoryArticlesMap[category] = [];
    }
  }

  // Step 3: Deduplicate all articles across categories
  console.log(`\nTotal articles before deduplication: ${allArticles.length}`);
  const uniqueArticles = deduplicateArticles(allArticles);
  console.log(`Total unique articles after deduplication: ${uniqueArticles.length}`);

  // Rebuild per-category maps using only unique articles
  const uniqueUrls = new Set(uniqueArticles.map((a) => a.url));
  const uniqueCategoryMap = {};
  for (const category of categories) {
    uniqueCategoryMap[category] = (categoryArticlesMap[category] || []).filter((a) =>
      uniqueUrls.has(a.url)
    );
  }

  // Step 4: Build HTML using Builder pattern
  console.log('\nBuilding HTML digest...');
  const builder = new HTMLBuilder();
  builder.addHeader('Daily News Digest');

  for (const category of categories) {
    const articles = uniqueCategoryMap[category] || [];
    builder.addSection(category, articles);
  }

  builder.addFooter();
  const htmlContent = builder.build();

  // Step 5: Write output file
  const outputDir = path.dirname(path.resolve(process.cwd(), outputFile));
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(path.resolve(process.cwd(), outputFile), htmlContent, 'utf-8');
  console.log(`\nDigest successfully written to: ${outputFile}`);
  console.log('Process complete.');
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
