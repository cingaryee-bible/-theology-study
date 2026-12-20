import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {eras,genesis,sizes} from './route.js';
import {lessons} from './lessons.js';
const books=eras.flatMap(e=>e.books);
assert.equal(books.length,66);
assert.equal(new Set(books.map(b=>b.name)).size,66);
assert.equal(books.reduce((n,b)=>n+b.chapters,0),1189);
assert.equal(sizes.length,50);
const total=sizes.reduce((a,b)=>a+b,0);
assert.equal(total,1533);
let next=1,num=0;
for(const [,range,parts] of genesis){
 const ix=s=>{const [c,v]=s.split(':').map(Number);assert(v>=1&&v<=sizes[c-1],s);return sizes.slice(0,c-1).reduce((a,b)=>a+b,0)+v};
 const [start,end]=range.split('–');
 assert.equal(ix(start),next);
 for(const p of parts.split('|')){
  const point=ix(p.split(' ')[1]); assert(point>=next,p);next=point+1;num++;
 }
 assert.equal(ix(end),next-1);
}
assert.equal(next,total+1);
export function checkLesson(l){
 const ok=(s,label)=>assert(typeof s==='string'&&s.trim().length>0,l.id+' / '+label);
 for(const k of ['kind','title','name','lead','prayer','action'])ok(l[k],k);
 assert(l.minutes>=20&&l.minutes<=30);
 const introduction=l.kind==='書卷導論';
 assert(l.devotion.length>=(introduction?2:3));
 l.devotion.forEach(s=>ok(s,'devotion'));
 assert(l.questions.length>=(introduction?1:2)&&l.questions.every(q=>q.trim()));
 if(introduction){
  // Opening guides prepare a first reading. Keep passage assignments and recaps out.
  assert(!l.readings?.length && !l.observe && !l.coverage?.length && !l.study && !l.sections);
  assert.equal(l.questions.length,1);
  const g=l.guide;
  for(const field of ['opening','names','authorship','audience','setting','themes','cautions']){
   assert(Array.isArray(g[field])&&g[field].length>1,field);
   g[field].forEach(s=>ok(s,field));
  }
  ok(g.outlineNote,'outlineNote');
  assert(g.explore.length>=2&&g.explore.every(q=>q.endsWith('？')));
  assert(l.outline.length>0&&l.outline.every(r=>r.length===3&&r.every(s=>s.trim())));
  if(l.atlas)assert(l.atlas.length===3&&new URL(l.atlas[1]).protocol==='https:');
 }else{
  ok(l.observe,'observe');
  assert(l.study.length>1&&l.sections.length>0);
  assert(l.readings.length&&l.readings.every(([label,path])=>label&&/^[A-Z0-9]{3}\/\d+$/.test(path)));
 }
 assert(l.words.length>=1&&l.words.length<=2);
 for(const w of l.words){assert(w.length>=5);w.forEach(s=>ok(s,'original'))}
 assert.equal(l.song.length,4);l.song.forEach(s=>ok(s,'song'));assert(/^[\w-]{11}$/.test(l.song[2]));
 assert(l.sources.length&&l.sources.every(([s,url])=>s&&new URL(url).protocol==='https:'));
 const used=new Set([...JSON.stringify(l).matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1])));
 for(let i=1;i<=l.sources.length;i++)assert(used.has(i),'unreferenced source '+i);
 assert.equal(used.size,l.sources.length);
 assert(l.further.length===3&&l.further[2]);
 assert(books.find(b=>b.name===l.book));
 if(l.kind==='逐段研讀')assert(l.coverage?.length);
}
const first=lessons[0];
assert.equal(first.kind,'書卷導論');
assert(!/棺木|骸骨|必定眷顧|把未走完的路/.test(JSON.stringify(first)));
assert.throws(()=>checkLesson({...first,readings:[['創世記 1','GEN/1']]}));
assert.throws(()=>checkLesson({...first,guide:{...first.guide,explore:[]}}));
const songs=new Set();
for(const [i,l] of lessons.entries()){
 checkLesson(l);assert.equal(l.id,i+1);assert(!songs.has(l.song[2]));songs.add(l.song[2]);
 for(const key of ['prayer','devotion','action','questions','song']){
  assert.throws(()=>checkLesson({...l,[key]:Array.isArray(l[key])?[]:''}),l.kind+' / '+key);
 }
 console.log('Day',l.id,l.kind, 'Chinese characters:',JSON.stringify(l).match(/\p{Script=Han}/gu).length,'sources:',l.sources.length);
}
console.log('66 books · 1189 chapters · Genesis',num,'readings ending at 50:26 ·',total,'verses ·',lessons.length*5,'missing-content tests passed');

const entry=await readFile(new URL('../study.html',import.meta.url),'utf8');
const release=entry.match(/name="study-build" content="(\d+)"/)[1];
for(const asset of ['study.js','study.css']) assert(entry.includes('./study/'+asset+'?v='+release));
for(const file of ['index.html','daily.html','explore.html','corinth.html','bible-timeline.html','study.html']){
 const html=await readFile(new URL('../'+file,import.meta.url),'utf8');
 const nav=html.match(/<nav[^>]*aria-label="研究工具"[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.match(nav,/<a [^>]*>04 [^]*?<\/a>\s*<a href="\.\/study\.html\?v=\d+"[^>]*>05 /,file);
 assert(nav.includes('./study.html?v='+release),file);
 assert.equal(nav.match(/study\.html/g).length,1);
}
for(const file of ['../study.html','study.js','journey.webp','study.css',...lessons.map(l=>l.image[0])]){
 const data=await readFile(new URL(file,import.meta.url));
 assert(data.length>0);
 if(/html|js$/.test(file)) assert(!/(?:href|src)="\//.test(data.toString()),file);
}
console.log('All six entry points put 05 directly after 04. Study resources use project-relative URLs.');
