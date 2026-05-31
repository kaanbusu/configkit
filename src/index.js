const fs = require('fs');
const path = require('path');

class ConfigKit {
  constructor(options = {}) {
    this.options = options;
    this.config = {};
    this.sources = options.sources || [];
    this.env = options.env || 'development';
    
    this.load();
  }
  
  load() {
    this.sources.forEach(source => {
      if (typeof source === 'string') {
        this.loadFromFile(source);
      } else if (typeof source === 'object') {
        this.merge(source);
      }
    });
    
    this.loadFromEnv();
  }
  
  loadFromFile(filepath) {
    try {
      const fullPath = path.resolve(filepath);
      const ext = path.extname(filepath);
      
      if (ext === '.json') {
        const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        this.merge(data);
      } else if (ext === '.env') {
        this.loadEnvFile(fullPath);
      }
    } catch (error) {
      console.warn(`Failed to load config from ${filepath}:`, error.message);
    }
  }
  
  loadEnvFile(filepath) {
    try {
      const content = fs.readFileSync(filepath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').trim();
        
        if (key && value) {
          this.set(key.trim(), value);
        }
      });
    } catch (error) {
      console.warn(`Failed to load env file ${filepath}:`, error.message);
    }
  }
  
  loadFromEnv() {
    Object.keys(process.env).forEach(key => {
      this.set(key, process.env[key]);
    });
  }
  
  merge(data) {
    this.config = this.deepMerge(this.config, data);
  }
  
  deepMerge(target, source) {
    const result = { ...target };
    
    Object.keys(source).forEach(key => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    });
    
    return result;
  }
  
  get(key, defaultValue = undefined) {
    const keys = key.split('.');
    let value = this.config;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return defaultValue;
      }
    }
    
    return value;
  }
  
  set(key, value) {
    const keys = key.split('.');
    let current = this.config;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in current) || typeof current[k] !== 'object') {
        current[k] = {};
      }
      current = current[k];
    }
    
    current[keys[keys.length - 1]] = value;
  }
  
  has(key) {
    return this.get(key) !== undefined;
  }
  
  getAll() {
    return { ...this.config };
  }
  
  validate(schema) {
    const errors = [];
    
    Object.keys(schema).forEach(key => {
      const rule = schema[key];
      const value = this.get(key);
      
      if (rule.required && value === undefined) {
        errors.push(`Missing required config: ${key}`);
      }
      
      if (value !== undefined && rule.type) {
        const actualType = Array.isArray(value) ? 'array' : typeof value;
        if (actualType !== rule.type) {
          errors.push(`Invalid type for ${key}: expected ${rule.type}, got ${actualType}`);
        }
      }
    });
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = ConfigKit;