import fs from 'node:fs';
import vm from 'node:vm';
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('./public/data/bank.js',import.meta.url),'utf8'),ctx,{timeout:1000});
const data=ctx.window.STUDY_BANK;
if(!data||!Array.isArray(data.items)||!Array.isArray(data.subjects))throw Error('Invalid bank');
fs.writeFileSync(new URL('./netlify/lib/bank.mjs',import.meta.url),'export default '+JSON.stringify(data)+';\n');
console.log('Server notes synced:',data.items.length);
