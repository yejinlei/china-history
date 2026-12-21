import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join, normalize, extname } from 'node:path';
import { createReadStream, existsSync, statSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url)); // web/
const site = resolve(here, '..'); // 站点根（GitHub Pages 发布目录）

const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * 开发期把 /data/* 与 /corpus/* 映射到站点根的同名目录。
 * 只读映射，不写盘；生产构建时页面本身就在站点根，相对路径直接命中，无需该插件。
 */
function siteStaticPlugin() {
  return {
    name: 'shiji-site-static',
    configureServer(server) {
      ['data', 'corpus'].forEach((dir) => {
        const root = join(site, dir);
        server.middlewares.use('/' + dir, (req, res, next) => {
          const rel = decodeURIComponent((req.url || '/').split('?')[0]);
          const file = normalize(join(root, rel));
          if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) return next();
          res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-store');
          createReadStream(file).pipe(res);
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [vue(), siteStaticPlugin()],
  build: {
    // 产物直接落站点根，覆盖同名页面；不清理，以免误删老页面与 assets/
    outDir: site,
    emptyOutDir: false,
    assetsDir: 'vue',
    rollupOptions: {
      input: {
        home: resolve(here, 'index.html'),
        ontology: resolve(here, 'ontology.html'),
        themes: resolve(here, 'themes.html'),
        map: resolve(here, 'map.html'),
        corpus: resolve(here, 'corpus.html'),
      },
      output: {
        // 固定文件名，重复构建覆盖而非堆积带 hash 的历史产物
        entryFileNames: 'vue/[name].js',
        chunkFileNames: 'vue/[name].js',
        assetFileNames: 'vue/[name][extname]',
      },
    },
  },
});
