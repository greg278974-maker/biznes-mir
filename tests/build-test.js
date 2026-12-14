// собирает dist-test для проверок: BM_TEST=1 (хук window.__t, без минификации)
const {execSync}=require('child_process'),path=require('path');
execSync('npx vite build --outDir dist-test',{cwd:path.join(__dirname,'..'),env:{...process.env,BM_TEST:'1'},stdio:'inherit'});
