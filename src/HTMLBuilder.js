/**
 * HTMLBuilder - implements the Builder pattern for constructing HTML digest files.
 */
class HTMLBuilder {
  constructor() {
    this._parts = [];
    this._parts.push('<!DOCTYPE html>');
    this._parts.push('<html lang="en">');
    this._parts.push('<head>');
    this._parts.push('<meta charset="UTF-8">');
    this._parts.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">');
    this._parts.push('<title>Daily News Digest</title>');
    this._parts.push('<style>');
    this._parts.push('body { font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 20px; background: #f9f9f9; color: #333; }');
    this._parts.push('h1 { color: #2c3e50; border-bottom: 2px solid #2c3e50; padding-bottom: 10px; }');
    this._parts.push('h2 { color: #2980b9; margin-top: 30px; text-transform: capitalize; }');
    this._parts.push('ul { list-style: none; padding: 0; }');
    this._parts.push('li { background: #fff; margin: 8px 0; padding: 12px 16px; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }');
    this._parts.push('a { color: #2980b9; text-decoration: none; }');
    this._parts.push('a:hover { text-decoration: underline; }');
    this._parts.push('.source { font-size: 0.8em; color: #888; margin-left: 8px; }');
    this._parts.push('footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ccc; color: #888; font-size: 0.9em; text-align: center; }');
    this._parts.push('</style>');
    this._parts.push('</head>');
    this._parts.push('<body>');
  }

  /**
   * Adds the main H1 header with the digest title.
   * @param {string} title
   * @returns {HTMLBuilder}
   */
  addHeader(title) {
    this._parts.push(`<h1>${this._escape(title)}</h1>`);
    return this;
  }

  /**
   * Adds a category section with an H2 and a list of articles.
   * @param {string} category
   * @param {Array<{title: string, url: string, source: string}>} articles
   * @returns {HTMLBuilder}
   */
  addSection(category, articles) {
    this._parts.push(`<h2>${this._escape(category)}</h2>`);
    this._parts.push('<ul>');
    if (articles.length === 0) {
      this._parts.push('<li>No articles found for this category.</li>');
    } else {
      for (const article of articles) {
        const safeTitle = this._escape(article.title);
        const safeUrl = this._escape(article.url);
        const safeSource = this._escape(article.source);
        this._parts.push(
          `<li><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeTitle}</a><span class="source">(${safeSource})</span></li>`
        );
      }
    }
    this._parts.push('</ul>');
    return this;
  }

  /**
   * Adds a footer with the generation date.
   * @returns {HTMLBuilder}
   */
  addFooter() {
    const date = new Date().toUTCString();
    this._parts.push(`<footer>Generated on ${date}</footer>`);
    return this;
  }

  /**
   * Returns the final HTML string.
   * @returns {string}
   */
  build() {
    const closing = ['</body>', '</html>'];
    return [...this._parts, ...closing].join('\n');
  }

  /**
   * Escapes HTML special characters.
   * @param {string} str
   * @returns {string}
   */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

module.exports = HTMLBuilder;
