// Сборка Vite. Для проверок: BM_TEST=1 npm run build -- --outDir dist-test
// добавляет window.__t (доступ к состоянию игры из Playwright) и не минифицирует код.
// Площадка: PLATFORM=pikabu npm run build:pikabu (папка dist-pikabu и архив dist-pikabu.zip): __PLATFORM__ подставляется как константа,
// сеть и ссылки выключены, шрифт свой, скрипт обычный (не module), чтобы страница открывалась и с file://.
import { defineConfig } from 'vite';
import { readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const test = process.env.BM_TEST === '1';
const PLATFORM = process.env.PLATFORM || '';
// адрес и публичный ключ (anon) Supabase для сборки площадки берутся из окружения и в репозиторий не попадают
const SUPA_URL = process.env.SUPABASE_URL || '';
const SUPA_KEY = process.env.SUPABASE_ANON_KEY || '';
const FONTS = [
  ['manrope-cyrillic-ext.woff2', 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F'],
  ['manrope-cyrillic.woff2', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'],
  ['manrope-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']
];

let outDir = '';
const platformPlugin = {
  name: 'bm-platform',
  enforce: 'pre',
  configResolved(c) {
    outDir = c.build.outDir;
    if (SUPA_URL && !/^https:\/\//.test(SUPA_URL)) throw new Error('Сборка для площадки: SUPABASE_URL должен начинаться с https:// (http и ws запрещены).');
    if (!SUPA_URL || !SUPA_KEY) throw new Error('Сборка для площадки: задайте SUPABASE_URL и SUPABASE_ANON_KEY (публичный ключ anon) в переменных окружения. Ключи в репозиторий не кладём.');
  },
  // supabase-js вшивается в бандл вместо загрузки с CDN
  resolveId(source, importer) { if (/(^|\/)supalib\.js$/.test(source) && importer && /net[\\/]transport\.js$/.test(importer)) return resolve('platform/pikabu/supalib.js'); return null; },
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const face = FONTS.map(([f, r]) => `@font-face{font-family:'Manrope';font-style:normal;font-weight:400 800;font-display:swap;src:url(./fonts/${f}) format('woff2');unicode-range:${r}}`).join('');
      return html
        // вход площадки: SDK GamePush, сохранение, затем main.js (src/entry-platform.js)
        .replace('src="/src/main.js"', 'src="/src/entry-platform.js"')
        .replace(/<link rel="preconnect"[^>]*>/g, '')
        .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g, `<style>${face}</style>`)
        .replace(/<script src="config\.js"><\/script>\s*/g, () => '<script>window.BM_CONFIG=' + JSON.stringify({ SUPABASE_URL: SUPA_URL, SUPABASE_ANON_KEY: SUPA_KEY }) + ';</script>')
        .replace(/<script>\/\* \?sb=test[^\n]*<\/script>\s*/g, '');
    }
  },
  generateBundle() {
    for (const [f] of FONTS) this.emitFile({ type: 'asset', fileName: 'fonts/' + f, source: readFileSync('platform/pikabu/fonts/' + f) });
  },
  closeBundle() {
    // config.js из корня не нужен: адрес и публичный ключ вписаны в index.html из окружения
    for (const f of ['config.js', 'config.test.js']) rmSync(outDir + '/' + f, { force: true });
    // админка живёт только на нашем сайте
    rmSync(outDir + '/admin', { recursive: true, force: true });
  }
};
const platformPost = {
  name: 'bm-platform-post',
  // module-скрипт с crossorigin не грузится с file://: обычный отложенный скрипт без crossorigin
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      return html
        .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>')
        .replace(/ crossorigin(="[^"]*")?/g, '');
    }
  }
};

export default defineConfig({
  base: './',
  define: { __PLATFORM__: JSON.stringify(PLATFORM) },
  build: {
    minify: !test,
    assetsInlineLimit: 0,
    ...(PLATFORM ? { rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } }, modulePreload: false } : {})
  },
  plugins: [
    ...(PLATFORM ? [platformPlugin, platformPost] : []),
    ...(test ? [{
      name: 'bm-test-hook',
      transform(code, id) {
        if (!id.endsWith('/src/main.js')) return null;
        // скрипт обёрнут в один блок: хук кладём внутрь него, как раньше в index.html
        const i = code.lastIndexOf('}');
        return code.slice(0, i) + 'window.__t=c=>eval(c);\n' + code.slice(i);
      }
    }] : []),
    ...(PLATFORM ? [{
      name: 'bm-platform-boot',
      // порядок важен: после bm-test-hook, чтобы хук тестов лёг внутрь основного блока
      transform(code, id) {
        if (!id.endsWith('/src/main.js')) return null;
        // Этап 13: при inlineDynamicImports тело main.js выполняется сразу при старте бандла, до SDK и облачного сохранения.
        // В сборке площадки всё после импортов превращается в boot(), его зовёт src/entry-platform.js после загрузки сохранения.
        const lines = code.split('\n');
        let last = -1;
        lines.forEach((l, k) => { if (/^import /.test(l)) last = k; });
        lines.splice(last + 1, 0, 'export function boot(){');
        return lines.join('\n') + '\n}\n';
      }
    }] : [])
  ]
});
