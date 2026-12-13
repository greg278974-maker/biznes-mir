// Сборка Vite. Для проверок: BM_TEST=1 npm run build -- --outDir dist-test
// добавляет window.__t (доступ к состоянию игры из Playwright) и не минифицирует код.
import { defineConfig } from 'vite';

const test = process.env.BM_TEST === '1';

export default defineConfig({
  base: './',
  build: { minify: !test, assetsInlineLimit: 0 },
  plugins: test ? [{
    name: 'bm-test-hook',
    transform(code, id) {
      if (!id.endsWith('/src/main.js')) return null;
      // скрипт обёрнут в один блок: хук кладём внутрь него, как раньше в index.html
      const i = code.lastIndexOf('}');
      return code.slice(0, i) + 'window.__t=c=>eval(c);\n' + code.slice(i);
    }
  }] : []
});
