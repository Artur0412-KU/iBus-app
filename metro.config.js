const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const fs = require('fs');
const path = require('path');

const baseConfig = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });
const dataFilePath = path.resolve(__dirname, 'data/data.json');
const existingEnhanceMiddleware = baseConfig.server?.enhanceMiddleware;

baseConfig.server = {
  ...baseConfig.server,
  enhanceMiddleware: (middleware, metroServer) => {
    const enhanced = existingEnhanceMiddleware
      ? existingEnhanceMiddleware(middleware, metroServer)
      : middleware;

    return (req, res, next) => {
      if (req.url?.startsWith('/__data') && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            fs.writeFileSync(dataFilePath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
          } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: String(err) }));
          }
        });
        return;
      }
      return enhanced(req, res, next);
    };
  },
};

module.exports = baseConfig;

