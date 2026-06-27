# Automated News Digest Generator

A Node.js command-line tool that automatically fetches top news headlines from five distinct categories using the GNews public API, removes duplicate articles, and generates a clean, readable HTML digest file.

## Features

- Fetches live news from 5 categories: Technology, Business, Science, Health, Sports
- Deduplicates articles by URL normalization
- Generates a well-structured HTML output file
- Implements **Singleton** pattern for configuration management
- Implements **Builder** pattern for HTML generation
- Fully unit-tested with Jest (no real network calls in tests)

---

## Setup

Install all dependencies using npm:

```bash
npm install
```

> Node.js v18 or later is recommended (uses built-in `https` and `fetch`).

---

## Configuration

1. Copy the example config file:

```bash
cp config.json.example config.json
```

2. Open `config.json` and add your API key:

```json
{
  "apiKey": "YOUR_GNEWS_API_KEY_HERE",
  "categories": [
    "technology",
    "business",
    "science",
    "health",
    "sports"
  ],
  "outputFile": "output/digest.html"
}
```

3. Get a free API key from [GNews](https://gnews.io) or [NewsAPI](https://newsapi.org). Sign up and copy your key into the `apiKey` field.

> **Important:** Do not commit `config.json` to version control. It contains your API key. The `.gitignore` file is configured to exclude it.

---

## Running the Application

To generate the news digest, run:

```bash
npm start
```

This will:
1. Load your configuration (Singleton)
2. Fetch articles from all 5 categories via the GNews API
3. Deduplicate articles across categories
4. Build an HTML digest using the Builder pattern
5. Write the result to `output/digest.html`

---

## Running Tests

To run all unit tests:

```bash
npm test
```

The test suite covers:
- **ConfigService** — verifies the Singleton always returns the same instance
- **HTMLBuilder** — verifies incremental HTML construction using the Builder pattern
- **Deduplication** — verifies URL normalization and duplicate removal with a controlled dataset
- **Main Logic** — verifies the full pipeline using a mocked API client (no network calls)

---

## Project Structure

```
.
├── index.js                  # Main application entrypoint
├── config.json               # Your local config (not committed)
├── config.json.example       # Template config (committed)
├── package.json
├── README.md
├── src/
│   ├── ConfigService.js      # Singleton config loader
│   ├── apiClient.js          # API client (GNews HTTP requests)
│   ├── deduplication.js      # URL normalization & deduplication logic
│   └── HTMLBuilder.js        # Builder pattern for HTML generation
├── tests/
│   ├── ConfigService.test.js
│   ├── HTMLBuilder.test.js
│   ├── deduplication.test.js
│   └── main.test.js          # Full pipeline test with mocked API
└── output/
    └── digest.html           # Generated output (created at runtime)
```

---

## Design Patterns Used

### Singleton — `ConfigService`
Ensures configuration is loaded only once from `config.json` and the same instance is reused throughout the application.

### Builder — `HTMLBuilder`
Separates the construction of the HTML document from its representation, allowing the digest to be built step-by-step (header → sections → footer) in a clean, extensible way.
