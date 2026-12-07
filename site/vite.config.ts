import { cp, readFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const rootDir = path.resolve(__dirname);
const repoRoot = path.resolve(rootDir, '..');
const lucideIconsDir = path.join(repoRoot, 'node_modules', 'lucide-static', 'icons');
const outDir = path.join(repoRoot, 'dist-site');

/**
 * Serves `node_modules/lucide-static/icons/*.svg` during dev and copies them
 * into `dist-site/icons/lucide/` on build so the Explorer is 100% offline.
 */
function lucideStaticPlugin(): Plugin {
  return {
    name: 'mason-lucide-static',
    configureServer(server) {
      server.middlewares.use('/icons/lucide', async (req, res, next) => {
        const rawUrl = req.url?.split('?')[0] ?? '';
        const filename = path.basename(rawUrl);
        if (!filename.endsWith('.svg')) {
          next();
          return;
        }
        try {
          const svg = await readFile(path.join(lucideIconsDir, filename));
          res.statusCode = 200;
          res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(svg);
        } catch {
          next();
        }
      });
    },
    async closeBundle() {
      await cp(lucideIconsDir, path.join(outDir, 'icons', 'lucide'), {
        recursive: true,
        force: true,
      });
    },
  };
}

export default defineConfig({
  root: rootDir,
  base: './',
  plugins: [lucideStaticPlugin()],
  resolve: {
    alias: {
      'mason/tokens.css': path.join(repoRoot, 'src', 'tokens', 'tokens.css'),
      'mason/icons/manifest': path.join(repoRoot, 'src', 'icons', 'icon-manifest.json'),
      'mason/kinetic': path.join(repoRoot, 'src', 'entries', 'kinetic.ts'),
      'mason/icons': path.join(repoRoot, 'src', 'entries', 'icons.ts'),
      mason: path.join(repoRoot, 'src', 'index.ts'),
    },
  },
  build: {
    outDir,
    emptyOutDir: true,
    target: 'es2023',
  },
  server: {
    host: '127.0.0.1',
    port: 6122,
    strictPort: true,
    fs: {
      allow: [repoRoot],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 6122,
    strictPort: true,
  },
});
