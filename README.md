# ConfigKit

Configuration management library for Node.js applications.

## Features

- Load configuration from multiple sources
- Environment variable support
- Schema validation
- Type coercion
- Default values

## Usage

```javascript
const ConfigKit = require('configkit');

const config = new ConfigKit({
  env: process.env.NODE_ENV,
  sources: ['config.json', '.env']
});

const dbUrl = config.get('database.url');
```

## License

BSD-3-Clause