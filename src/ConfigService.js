const fs = require('fs');
const path = require('path');

class ConfigService {
  constructor() {
    const configPath = path.resolve(process.cwd(), 'config.json');
    const raw = fs.readFileSync(configPath, 'utf-8');
    const config = JSON.parse(raw);
    this._apiKey = config.apiKey;
    this._categories = config.categories;
    this._outputFile = config.outputFile;
  }

  static getInstance() {
    if (!ConfigService._instance) {
      ConfigService._instance = new ConfigService();
    }
    return ConfigService._instance;
  }

  getApiKey() {
    return this._apiKey;
  }

  getCategories() {
    return this._categories;
  }

  getOutputFile() {
    return this._outputFile;
  }
}

ConfigService._instance = null;

module.exports = ConfigService;
