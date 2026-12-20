import assert from 'node:assert/strict';
import {watchRelease} from './refresh.js';
const page=n=>({querySelector:()=>({content:n})});
const doc=Object.assign(new EventTarget(),page('2026122103'),{hidden:false});
const events=[], requests=[];
const win=Object.assign(new EventTarget(),{
 location:{href:'https://example.test/-theology-study/study.html?v=old#day-1',replace:u=>events.push(u)},
 DOMParser:class {parseFromString(text){return page(text)}}
});
let version=2026122103;
await watchRelease({win,doc,fetchPage:async(url,opts)=>{
 assert.equal(url.pathname,'/-theology-study/study.html');
 assert.equal(opts.cache,'no-store');
 assert(url.searchParams.has('_fresh'));
 requests.push(url.href);
 if(!version)throw Error('offline');
 return {ok:true,text:async()=>String(version)};
},beforeReload:()=>events.push('saved')});
assert.equal(requests.length,1);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const old=()=>win.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
version=2026122102;old();await tick();assert.equal(requests.length,2);
version=0;win.dispatchEvent(new Event('online'));await tick();
assert.deepEqual(events,[]);
version=2026122104;
doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
assert.equal(requests.length,3);
doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));old();await tick();
assert.equal(requests.length,4);
assert.equal(events[0],'saved');assert.equal(events.length,2);
assert.equal(new URL(events[1]).hash,'#day-1');
assert.equal(new URL(events[1]).searchParams.get('v'),'2026122104');
console.log('Cold launch, restore, offline, deduplication, progress save and Day 01 navigation passed');
