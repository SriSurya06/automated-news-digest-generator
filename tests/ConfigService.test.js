const path = require('path');
const fs = require('fs');

// Path to the real config.json
const tempConfigPath = path.resolve(process.cwd(), 'config.json');

// Save the original config so we can restore it later
let originalConfig = null;

const testConfig = {
  apiKey: 'test-api-key-123',
  categories: ['technology', 'business', 'science', 'health', 'sports'],
  outputFile: 'output/digest.html',
};

beforeAll(() => {
  // Backup the original config if it exists
  if (fs.existsSync(tempConfigPath)) {
    originalConfig = fs.readFileSync(tempConfigPath, 'utf-8');
  }

  // Write the test config
  fs.writeFileSync(
    tempConfigPath,
    JSON.stringify(testConfig, null, 2),
    'utf-8'
  );
});

// Restore the original config after all tests finish
afterAll(() => {
  if (originalConfig !== null) {
    fs.writeFileSync(tempConfigPath, originalConfig, 'utf-8');
  } else if (fs.existsSync(tempConfigPath)) {
    fs.unlinkSync(tempConfigPath);
  }
});

// Reset singleton between tests
beforeEach(() => {
  const ConfigService = require('../src/ConfigService');
  ConfigService._instance = null;
  delete require.cache[require.resolve('../src/ConfigService')];
});

describe('ConfigService (Singleton)', () => {
  test('getInstance() returns the same object instance on multiple calls', () => {
    const ConfigService = require('../src/ConfigService');
    const instance1 = ConfigService.getInstance();
    const instance2 = ConfigService.getInstance();
    expect(instance1).toBe(instance2);
  });

  test('getInstance() returns an object with the correct API key', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    expect(instance.getApiKey()).toBe('test-api-key-123');
  });

  test('getInstance() returns an object with exactly 5 categories', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    const categories = instance.getCategories();
    expect(categories).toHaveLength(5);
  });

  test('getInstance() returns an object with correct outputFile path', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    expect(instance.getOutputFile()).toBe('output/digest.html');
  });

  test('two variables assigned from getInstance() point to the exact same object', () => {
    const ConfigService = require('../src/ConfigService');
    const a = ConfigService.getInstance();
    const b = ConfigService.getInstance();

    expect(a).toStrictEqual(b);
    expect(Object.is(a, b)).toBe(true);
  });
});