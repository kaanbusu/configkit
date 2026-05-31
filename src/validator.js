class ConfigValidator {
  static validate(config, schema) {
    const errors = [];
    
    for (const [key, rules] of Object.entries(schema)) {
      const value = config[key];
      
      if (rules.required && value === undefined) {
        errors.push({ key, error: 'Required field missing' });
        continue;
      }
      
      if (value !== undefined) {
        if (rules.type && typeof value !== rules.type) {
          errors.push({ key, error: `Expected type ${rules.type}, got ${typeof value}` });
        }
        
        if (rules.min !== undefined && value < rules.min) {
          errors.push({ key, error: `Value ${value} is less than minimum ${rules.min}` });
        }
        
        if (rules.max !== undefined && value > rules.max) {
          errors.push({ key, error: `Value ${value} is greater than maximum ${rules.max}` });
        }
        
        if (rules.pattern && !rules.pattern.test(value)) {
          errors.push({ key, error: 'Value does not match required pattern' });
        }
        
        if (rules.enum && !rules.enum.includes(value)) {
          errors.push({ key, error: `Value must be one of: ${rules.enum.join(', ')}` });
        }
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  static coerce(value, type) {
    switch (type) {
      case 'number':
        return Number(value);
      case 'boolean':
        return value === 'true' || value === true;
      case 'string':
        return String(value);
      case 'array':
        return Array.isArray(value) ? value : [value];
      default:
        return value;
    }
  }
}

module.exports = ConfigValidator;