// собирает dist-test-nonet: BM_TEST=1 и NETWORK_ENABLED=false (для net2.js)
const {execSync}=require('child_process'),path=require('path');
execSync('npx vite build --config tests/vite.nonet.config.mjs --outDir dist-test-nonet',{cwd:path.join(__dirname,'..'),env:{...process.env,BM_TEST:'1'},stdio:'inherit'});
