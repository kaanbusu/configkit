const fs = require('fs');
const path = require('path');

class ConfigLoader {
  static loadJSON(filepath) {
    try {
      const content = fs.readFileSync(filepath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      throw new Error(`Failed to load JSON from ${filepath}: ${error.message}`);
    }
  }
  
  static loadEnv(filepath) {
    const config = {};
    
    try {
      const content = fs.readFileSync(filepath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').trim();
        
        if (key && value) {
          config[key.trim()] = value;
        }
      });
    } catch (error) {
      throw new Error(`Failed to load env from ${filepath}: ${error.message}`);
    }
    
    return config;
  }
  
  static async loadAsync(filepath) {
    return new Promise((resolve, reject) => {
      fs.readFile(filepath, 'utf8', (err, data) => {
        if (err) {
          reject(err);
        } else {
          try {
            resolve(JSON.parse(data));
          } catch (parseErr) {
            reject(parseErr);
          }
        }
      });
    });
  }
}

module.exports = ConfigLoader;