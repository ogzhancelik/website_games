import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/**
 * Dev-only API middleware so `/review` page can save edits directly back to `data/flags.json`.
 */
function devFlagsSavePlugin(): Plugin {
  return {
    name: 'dev-flags-save',
    configureServer(server) {
      server.middlewares.use('/__dev/save-flags', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            const targetPath = path.resolve(process.cwd(), 'data/flags.json');
            fs.writeFileSync(targetPath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch (err) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devFlagsSavePlugin()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
