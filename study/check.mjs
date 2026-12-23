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
assert(entry.includes('<meta http-equiv="refresh" content="0; url=https://study.cingaryee.com/">'));
assert(entry.includes('href="https://study.cingaryee.com/"'));
for(const file of ['index.html','daily.html','explore.html','corinth.html','bible-timeline.html']){
 const html=await readFile(new URL('../'+file,import.meta.url),'utf8');
 const nav=html.match(/<nav[^>]*aria-label="研究工具"[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.doesNotMatch(html,/study\.html|>05\s|全本聖經深度研讀/,file);
 const links=Array.from(nav.matchAll(/<a href="([^"]+)"/g),m=>m[1]);
 const expected=file==='bible-timeline.html'
  ? ['./','bible-timeline.html','explore.html#history','corinth.html#history']
  : ['index.html','daily.html'].includes(file)
  ? ['./','./explore.html#compare','./explore.html#history']
  : ['./','#compare','#history'];
 assert.deepEqual(links,expected,file);
}
for(const file of ['../study.html','study.js','study.css','genesis.js',...lessons.map(l=>l.image[0]).filter(f=>!f.startsWith('https://'))]){
 const data=await readFile(new URL(file,import.meta.url));
 assert(data.length>0);
 assert(!data.includes('journey.webp'),file);
 if(/html|js$/.test(file)) assert(!/(?:href|src)="\//.test(data.toString()),file);
}
console.log('Checked five menus and the old study redirect. Study resources use project-relative URLs.');

const volume=lessons.filter(l=>l.book==='創世記');
assert.equal(volume.length,95);
assert.equal(volume.at(-1).kind,'書卷總結');
assert.equal(volume.filter(l=>l.kind==='歷史文化專題').length,2);
const expected=genesis.flatMap(([,,row],unit)=>row.split('|').map(part=>[unit,part.split(' ')[1]]));
let pointer=0;
const verses=[];
for(const l of volume){
 if(l.id>3){
  const [word,trans,meaning,verse]=l.words[0];
  assert(/^[\u05b0-\u05ea ]+$/.test(word)&&trans&&meaning,l.id+' Hebrew');
  assert.equal(l.trail.length,3);
  for(const [label,key] of [...l.readings,l.parallel,l.further]){
   assert(label.includes(key.split('/')[1]+':'),l.id+' '+label);
  }
  if(l.image[0].startsWith('https://')){
   assert.equal(new URL(l.image[0]).host,'collectionapi.metmuseum.org');
   assert(l.image[0].includes('/'+l.image[4].split('/').at(-1)+'/'));
  }
 }
 if(l.kind!=='逐段研讀'){assert(!l.coverage);continue}
 const end=l.coverage.at(-1);
 assert.deepEqual([l.unit??0,end[0]+':'+end[2]],expected[pointer++]);
 for(const [ch,start,end,total]of l.coverage){
  assert.equal(total,sizes[ch-1]);assert(start<=end);
  assert(l.readings.some(([label,key])=>key==='GEN/'+ch&&label.endsWith(ch+':'+start+(start===end?'':'–'+end))));
  for(let v=start;v<=end;v++)verses.push(ch+':'+v);
 }
 const [c,v]=l.words[0][3].split(' ').at(-1).split(':').map(Number);
 assert(l.coverage.some(([chapter,a,b])=>chapter===c&&a<=v&&b>=v),'word outside reading '+l.id);
}
assert.equal(pointer,82);
assert.deepEqual(verses,sizes.flatMap((n,c)=>Array.from({length:n},(_,v)=>(c+1)+':'+(v+1))));
console.log('Checked published coverage for Genesis 1:1–50:26; every verse exactly once.');
