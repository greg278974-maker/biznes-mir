// сборка для проверки NETWORK_ENABLED=false: те же хуки, что у vite.config.js (BM_TEST=1), плюс подмена константы в data/flags.js на этапе сборки
import base from '../vite.config.js';
export default {
  ...base,
  plugins: [...(base.plugins||[]), {
    name: 'bm-nonet',
    transform(code, id) {
      if (!id.endsWith('/src/data/flags.js')) return null;
      if (!/NETWORK_ENABLED\s*=\s*true/.test(code)) throw new Error('flags.js: NETWORK_ENABLED=true не найден');
      return code.replace(/NETWORK_ENABLED\s*=\s*true/, 'NETWORK_ENABLED=false');
    }
  }]
};
