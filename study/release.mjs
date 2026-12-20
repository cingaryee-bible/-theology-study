// After updating study content or code, run node study/release.mjs and publish
// the changed HTML entry points in the same commit as the study updates.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const entry=file=>new URL('../'+file,import.meta.url);
const last=(await readFile(entry('study.html'),'utf8')).match(/name="study-build" content="(\d+)"/)[1];
const next=Number(last)+1;
assert(Number.isSafeInteger(next));
const daily=(await readFile(entry('index.html'),'utf8')).match(/name="site-build" content="([^"]+)"/)[1];
const names=['index.html','daily.html','study.html','explore.html','corinth.html','bible-timeline.html'];
const changes=await Promise.all(names.map(async file=>{
 const url=entry(file);
 const html=await readFile(url,'utf8');
 assert(html.includes('./study.html?v='+last),file);
 return [url,html.replaceAll(last,String(next)).replace('name="site-build" content="'+daily+'"','name="site-build" content="study-'+next+'"')];
}));
for(const [url,html] of changes)await writeFile(url,html);
await import('./check.mjs');
await import('./check-refresh.mjs');
