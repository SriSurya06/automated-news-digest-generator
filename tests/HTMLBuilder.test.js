const HTMLBuilder = require('../src/HTMLBuilder');

describe('HTMLBuilder (Builder Pattern)', () => {
  test('build() returns a string containing an <h1> tag after addHeader()', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('Daily News Digest');
    const html = builder.build();
    expect(html).toContain('<h1>');
    expect(html).toContain('Daily News Digest');
  });

  test('addSection() adds an <h2> tag with the category name', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('Daily News Digest');
    builder.addSection('Technology', [
      { title: 'Tech Article 1', url: 'https://example.com/tech1', source: 'TechSource' },
    ]);
    const html = builder.build();
    expect(html).toContain('<h2>');
    expect(html.toLowerCase()).toContain('technology');
  });

  test('addSection() adds a <ul> tag following the <h2>', () => {
    const builder = new HTMLBuilder();
    builder.addSection('Business', [
      { title: 'Biz Article', url: 'https://biz.com/article', source: 'BizSource' },
    ]);
    const html = builder.build();
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
  });

  test('each article in a section has an <a> tag with an href attribute', () => {
    const builder = new HTMLBuilder();
    const articles = [
      { title: 'Article One', url: 'https://example.com/one', source: 'Source1' },
      { title: 'Article Two', url: 'https://example.com/two', source: 'Source2' },
    ];
    builder.addSection('Science', articles);
    const html = builder.build();
    expect(html).toContain('href="https://example.com/one"');
    expect(html).toContain('href="https://example.com/two"');
  });

  test('build() returns a string containing closing </body> and </html> tags', () => {
    const builder = new HTMLBuilder();
    const html = builder.build();
    expect(html).toContain('</body>');
    expect(html).toContain('</html>');
  });

  test('addFooter() adds a footer element with generation text', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('Test Digest');
    builder.addFooter();
    const html = builder.build();
    expect(html).toContain('<footer>');
    expect(html.toLowerCase()).toContain('generated');
  });

  test('incremental building: calling multiple methods produces cumulative HTML', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('My Digest');
    builder.addSection('Health', [
      { title: 'Health News', url: 'https://health.com/news', source: 'HealthSite' },
    ]);
    builder.addSection('Sports', [
      { title: 'Sports Update', url: 'https://sports.com/update', source: 'SportsSite' },
    ]);
    builder.addFooter();
    const html = builder.build();

    expect(html).toContain('<h1>');
    expect(html).toContain('<h2>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    expect(html).toContain('<footer>');
  });

  test('HTML output contains exactly one <h1> tag', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('Single Header');
    const html = builder.build();
    const matches = html.match(/<h1>/g);
    expect(matches).toHaveLength(1);
  });
});
