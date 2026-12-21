const release = new URL(import.meta.url).search;
const [{lessons},{eras,genesis,sizes},{watchRelease}]=await Promise.all([
 import('./lessons.js'+release), import('./route.js'+release), import('./refresh.js'+release)
]);
const $=s=>document.querySelector(s), main=$('main');
const books=eras.flatMap((e,idx)=>e.books.map(b=>({...b,era:idx})));
const key='theology.study.v1';
const warn=()=>$('#warning').hidden=false;
const state={done:[],places:{},font:0,dark:false,last:0};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{warn()}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}};
const stamp=name=>`<svg class="stamp ${name}" aria-hidden="true" focusable="false"><use href="#${name}"/></svg>`;
const pad=n=>String(n).padStart(2,'0');
const done=l=>state.done.includes(l.id);
const external=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+'</a>';
const bible=([name,path])=>external('https://rcuv.hkbs.org.hk/RCUV2/'+path+'/',name);
const paras=arr=>arr.map(p=>'<p>'+p.replace(/\[(\d+)\]/g,(_,n)=>'<sup><a href="#ref-'+n+'" data-ref="'+n+'" aria-label="參考資料 '+n+'">〔'+n+'〕</a></sup>')+'</p>').join('');
const href=l=>'#day-'+l.id;
let current, timer, restoring=false;
function theme(){
 document.documentElement.dataset.theme=state.dark?'night':'paper';
 document.documentElement.style.setProperty('--s',1+state.font*.08+'rem');
 $('#less').disabled=state.font<=0;$('#more').disabled=state.font>=5;
 $('#night').textContent=state.dark?'淺色':'深色';$('#night').ariaPressed=String(state.dark);
}
function setSize(n){
 const place=capture();
 state.font=Math.min(5,Math.max(0,state.font+n));theme();save();if(place)restore(place)
}
$('#night').onclick=()=>{state.dark=!state.dark;theme();save()};
$('#more').onclick=()=>setSize(1);$('#less').onclick=()=>setSize(-1);
theme();
const listing=(l,focus)=>`<a class="entry" href="${href(l)}"${l===focus?' aria-current="step"':''}><span class="day">${l===focus?stamp("face"):""}DAY <b>${pad(l.id)}</b></span><span><small>${l.kind}　·　${l.name}</small><strong>${l.title}</strong></span><span class="length">${done(l)?'✓ 已完成':l.minutes+' 分鐘'}</span></a>`;
function progress(){
 const portions=new Map();
 for(const l of lessons.filter(done))for(const [ch,start,end,count] of l.coverage||[]){
  const k=l.book+':'+ch;
  if(!portions.has(k))portions.set(k,{count,verses:new Set()});
  for(let j=start;j<=end;j++)portions.get(k).verses.add(j);
 }
 const total=books.reduce((sum,b)=>sum+b.chapters,0);
 const full=books.filter(b=>Array.from({length:b.chapters},(_,j)=>portions.get(b.name+':'+(j+1))).every(p=>p&&p.verses.size===p.count)).length;
 const ratio=Array.from(portions.values()).reduce((n,p)=>n+p.verses.size/p.count,0)/total*100;
 const pct=ratio===0?'0':ratio<.01?'&lt;0.01':ratio.toFixed(2);
 return `<div class="stats"><div><b>${lessons.filter(done).length}</b>已完成篇數</div><div><b>${full} <span>/ 66</span></b>已讀完書卷</div><div><b>${pct}%</b>全本進度</div></div>
 <progress aria-label="全本經文進度" max="100" value="${ratio}"></progress>
 <details class="how"><summary>進度怎樣計算？</summary>按 1,189 章計算，逐段研讀按每章讀完的節數比例累加。導論、專題及整合日只計入篇數。進度只保存在這部裝置的瀏覽器，清除網站資料會一併清除進度。</details>`;
}
function journey(){
 return '<p class="hint">沿故事發展逐卷閱讀。智慧書及書信按主題和處境編排，次序不代表成書年份。每卷均設導論和總結，重要轉折另有專題。</p><p><a href="./bible-timeline.html">對照 03 · 聖經總時間軸</a></p>'+eras.map((e,i)=>`
 <details class="phase" ${i===0?'open':''}><summary><span>${pad(i+1)}</span><div>${e.title}<small>${e.focus}</small></div></summary><div class="phasebody">
 <div class="pills">${e.books.map(b=>'<button data-book="'+b.name+'">'+b.name+'</button>').join('')}</div><p>專題　${e.topics}</p></div></details>`).join('');
}
function groups(items,active){
 if(items.length<12)return items.map(l=>listing(l,active)).join('');
 const focus=active||items.find(l=>!done(l))||items[0];
 const grouped=new Map();
 for(const item of items){
  const label=item.book==='創世記'?genesis[item.unit??0][0]:item.book;
  if(!grouped.has(label))grouped.set(label,[]);
  grouped.get(label).push(item);
 }
 return Array.from(grouped,([title,group])=>{
  const count=group.filter(done).length;
  return `<details class="unit chapters" ${group.includes(focus)?'open':''}><summary><span><em>Day ${pad(group[0].id)}–${pad(group.at(-1).id)}</em>${title}</span><small>${count===group.length?'✓ ':''}${count} / ${group.length}</small></summary>${group.map(l=>listing(l,focus)).join('')}</details>`;
 }).join('')
}
function plan(){
 let ch=1,start=1;
 return genesis.map(([title,range,parts],i)=>{
 const items=parts.split('|').map(p=>{
 const [name,r]=p.split(' '),[c,v]=r.split(':').map(Number);
 const label=ch+':'+start+'–'+(c===ch?v:r);
 if(v===sizes[c-1]){ch=c+1;start=1}else{ch=c;start=v+1}
 const l=lessons.find(x=>x.name==='創世記 '+label);
 return '<li>'+(l?'<a href="'+href(l)+'">'+label+'　'+name+'</a>':label+'　'+name)+'</li>';
 }).join('');
 const special=lessons.filter(x=>x.book==='創世記'&&x.kind!=='逐段研讀'&&(x.unit??0)===i);
 const links=k=>special.filter(x=>['整合研讀','書卷總結'].includes(x.kind)===k).map(x=>'<li><a href="'+href(x)+'">Day '+pad(x.id)+'　'+x.kind+' · '+x.title+'</a></li>').join('');
 return `<details class="unit" ${i===0?'open':''}><summary>${title}　<small>${range}</small></summary><ul>${links(false)}${items}${links(true)}</ul></details>`;
 }).join('');
}
function indexView(){
 const last=lessons.find(l=>l.id===state.last),next=last&&!done(last)?last:lessons.find(l=>!done(l)),l=next||last||lessons[0];
 const era=eras[books.find(b=>b.name===l.book).era];
 main.innerHTML=`<section class="cover">
 <div class="volume"><span class="over">${era.title}　/　${l.book}</span><h1>全本聖經<wbr><span>深度研讀</span></h1>${stamp("reading-cat")}</div>
 <div class="resume"><div class="selection"><span class="day">Day <b>${pad(l.id)}</b></span>
 <div><span>${l.name}</span><strong>${l.title}</strong></div></div>
 <div class="actions"><a class="primary" href="${href(l)}">${!next?'重溫研讀':last?'繼續研讀':'開始研讀'}<span aria-hidden="true">→</span></a>
 <button id="to-contents">${stamp("books")}研讀目錄</button></div></div></section>
 <div class="dash"><section class="tracker"><h2>${stamp("paw")}我的進度</h2>${progress()}</section>
 <section><h2 id="contents" tabindex="-1">${stamp("books")}研讀目錄 <small>已發布 ${lessons.length} 篇</small></h2>${groups(lessons,l)}</section></div>
 <section class="browse"><h2>${stamp("compass")}探索研讀</h2><div class="tabs"><button data-mode="eras">救贖歷史之旅</button><button data-mode="books">66 卷目錄</button><button data-mode="find">自由探索</button></div><div id="results"></div></section>
 <p class="credit">研讀內的館藏照片與藝術作品另附來源。古物用作文化對照，不代表經文事件的實物。</p>`;
 $('#to-contents').onclick=()=>{const heading=$('#contents');heading.focus({preventScroll:true});heading.scrollIntoView()};
 browse('eras')
}
const lastInBook=items=>items.find(x=>x.id===state.last&&!done(x));
function browse(mode,book){
 document.querySelectorAll('[data-mode]').forEach(b=>b.ariaPressed=String(b.dataset.mode===mode));
 const r=$('#results');
 if(mode==='eras')r.innerHTML=journey();
 else if(mode==='books'){
 r.innerHTML='<label>選擇書卷　<select id="book">'+books.map(b=>'<option>'+b.name+'</option>').join('')+'</select></label><div id="outline"></div>';
 const select=$('#book');select.value=book||'創世記';
 select.onchange=()=>{
 const b=books.find(b=>b.name===select.value),e=eras[b.era],available=lessons.filter(l=>l.book===b.name);
 $('#outline').innerHTML=`<h3>${b.name} · ${b.chapters} 章</h3><p>${e.title}　/　${e.focus}</p>${available.length?groups(available,lastInBook(available)):'<p class="hint">這卷書已列入大綱，研讀文章尚未發布。</p>'}${b.name==='創世記'?'<h3>全卷分段大綱</h3><p class="hint">以下按經文連續排列。全卷 50 章已發布，連同導論、專題、整合研讀及總結共 95 篇。</p>'+plan():''}`;
 };select.onchange()
 }else{
 r.innerHTML='<label for="query">搜尋已發布的研讀</label><input type="search" id="query" placeholder="書卷、人物、原文或主題"><div class="pills">'+['書卷導論','歷史文化','希伯來文','約瑟','安息','光'].map(s=>'<button data-search="'+s+'">'+s+'</button>').join('')+'</div><div id="hits" aria-live="polite"></div>';
 const q=$('#query');q.oninput=()=>{$('#hits').innerHTML=lessons.filter(l=>JSON.stringify(l).toLowerCase().includes(q.value.trim().toLowerCase())).map(listing).join('')||'<p>暫時沒有相符的研讀。試試另一個字詞。</p>'};q.oninput()
 }
}
function figure([file,alt,type,credit,url,prompt,cc]){
 if(file.startsWith('https://'))return `<figure class="artifact collection"><a class="art" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="查看館藏大圖 · ${alt}"><img src="${file}" width="600" height="460" decoding="async" referrerpolicy="no-referrer" alt="${alt}"></a><figcaption><b>${type}</b><p>${prompt}</p>${external(url,credit)}<small>古物供文化比較，並非故事現場的實物。</small></figcaption></figure>`;
 return `<figure class="artifact"><a class="art" href="./study/${file}" target="_blank" rel="noopener" aria-label="開啟大圖"><img width="${file==='abraham.jpg'?960:file==='tablet.jpg'?500:513}" height="${file==='abraham.jpg'?704:file==='tablet.jpg'?1131:646}" src="./study/${file}" alt="${alt}"></a><figcaption><b>${type}</b><p>${prompt}</p>${external(url,credit)} ${cc?external(cc,'授權條款'):''}</figcaption></figure>`
}
function prose([title,...body]){
 return `<section><h2>${title}</h2>${paras(body)}</section>`;
}
function wordNotes(l){
 const [first]=l.words;
 const lang=/[\u0590-\u05FF]/.test(first[0])?'he':'grc';
 return `<section class="words"><h2>${stamp("pencil")}${l.guide?'從原文認出全書的線索':'原文細讀'}</h2>${l.words.map(([word,trans,meaning,v,...notes])=>`<div class="word"><b lang="${lang}" dir="auto">${word}</b><i>${trans}</i><h3>${meaning}　<small>${v}</small></h3>${paras(notes)}</div>`).join('')}</section>`;
}
function introduction(l){
 const g=l.guide;
 return `<p class="hint">今天先認識這卷書，文中的經節可留待日後逐段研讀。</p>
 ${prose(g.opening)}
 ${prose(g.names)}
 ${prose(g.authorship)}
 ${prose(g.audience)}
 ${prose(g.setting)}
 ${l.atlas?`<div class="readings"><strong>${external(l.atlas[1],'對照地圖 · '+l.atlas[0])}</strong><p>${l.atlas[2]}</p></div>`:''}
 ${figure(l.image)}
 <section class="chart"><h2>全卷閱讀地圖</h2><p class="hint">${g.outlineNote}</p>
 ${l.outline.map(([range,label,line])=>'<details class="unit"><summary>'+range+'　'+label+'</summary><p>'+line+'</p></details>').join('')}</section>
 ${wordNotes(l)}
 ${prose(g.themes)}
 ${prose(g.cautions)}
 <section><h2>帶着問題出發</h2><p>選一條你想追問的問題，留待往後閱讀時慢慢探索。</p>
 <ol>${g.explore.map(q=>'<li>'+q+'</li>').join('')}</ol></section>
 <section class="reflection"><span class="over">${stamp("paw")}讀前預備</span><h2>${l.devotion[0]}</h2>${paras([...l.devotion.slice(1), ...l.questions, l.action])}</section>
 <section class="pray">${stamp("quiet")}<h2>讀經前的禱告</h2><p>${l.prayer}</p></section>`;
}
function passage(l){
 return ` <div class="readings"><strong>${stamp("books")}先讀經文</strong><div class="pills">${l.readings.map(bible).join('')}</div><small>香港聖經公會 · 和合本修訂版（上帝版）　按章開啟，請按以上節數閱讀。</small><p>${l.observe}</p>${l.trail?'<div class="trail">'+l.trail.map(t=>'<span>'+t+'</span>').join('')+'</div>':''}</div>
 ${l.sections.map(([h,...ps],i)=>'<section><h2>'+h+'</h2>'+paras(ps)+'</section>'+(i===0?figure(l.image):'')).join('')}
 ${wordNotes(l)}
 ${prose(l.study)}
 ${l.parallel?`<section class="compareText"><span class="over">經文對讀</span><h2>${bible(l.parallel)}</h2><p>${l.parallel[2]}</p></section>`:''}
 <section class="reflection"><span class="over">${stamp("paw")}整合靈修</span><h2>${l.devotion[0]}</h2>${paras(l.devotion.slice(1))}</section>
 <section><h2>留一點時間默想</h2><ol>${l.questions.map(q=>'<li>'+q+'</li>').join('')}</ol></section>
 <section class="pray">${stamp("quiet")}<h2>回應禱告</h2><p>${l.prayer}</p></section>
 <section><h2>今日實踐</h2><p>${l.action}</p></section>`;
}
main.addEventListener('error',e=>{
 const image=e.target;
 if(image.matches?.('.collection img')){
  const panel=image.closest('figure');
  panel.classList.add('captionOnly');
  panel.querySelector('.art').hidden=true;
 }
},true);
function read(l){
 const [song,credit,id,why]=l.song,idx=lessons.indexOf(l),prev=lessons[idx-1],next=lessons[idx+1];
 main.innerHTML=`<article><div class="intro"><span class="over">${stamp("reading-cat")}<span>DAY ${pad(l.id)}　 /　${l.kind}　·　${l.name}</span></span>
 <h1>${l.title}</h1><p>${l.lead}</p><small>約 ${l.minutes} 分鐘，${l.kind==='書卷導論'?'包含導讀、靜默、禱告與詩歌':'包含讀經、靜默、禱告與詩歌'}</small></div>
 ${l.kind==='書卷導論'?introduction(l):passage(l)}
 <section class="music"><span class="over">回應詩歌</span><h2>${song}</h2><small>${credit}</small><p>${why}</p>
 <div id="player"><button class="play" data-play="${id}">在這裏播放</button> ${external('https://www.youtube.com/watch?v='+id,'前往 YouTube')}</div></section>
 ${l.parallel?`<section class="extraRead"><strong>延伸閱讀　${bible(l.further)}</strong><p>${l.further[2]}</p></section>`:''}
 <details class="sources"><summary>${l.parallel?'註釋與參考資料':'註釋、參考資料與延伸閱讀'}</summary><ol>${l.sources.map(([s,url],i)=>'<li id="ref-'+(i+1)+'" tabindex="-1">'+external(url,s)+'</li>').join('')}</ol>${l.parallel?'':'<strong>延伸閱讀　'+bible(l.further)+'</strong><p>'+l.further[2]+'</p>'}</details>
 <div class="end"><button class="primary" id="complete"></button><p id="message" role="status"></p>
 <div class="pager">${prev?'<a href="'+href(prev)+'">上一篇 · Day '+pad(prev.id)+'</a>':''}<a href="#home">研讀首頁</a>${next?'<a href="'+href(next)+'">下一篇 · Day '+pad(next.id)+'</a>':''}</div></div></article>`;
 const show=()=>{$('#complete').textContent=done(l)?'✓ 已完成 · 取消標記':'標記為已完成';$('#complete').ariaPressed=String(done(l));$('#message').textContent=done(l)?(next?'已記錄這篇研讀。':'已完成這篇研讀，目前已到最新一篇。'):''};
 $('#complete').onclick=()=>{state.done=done(l)?state.done.filter(n=>n!==l.id):state.done.concat(l.id);save();show()};show();
}
main.addEventListener('click',e=>{
 const a=e.target.closest('a,button');if(!a)return;
 const {book,mode,search,ref,play}=a.dataset;
 if(mode||book){browse(mode||'books',book);if(book)$('.browse').scrollIntoView()}
 if(search){$('#query').value=search;$('#query').oninput()}
 if(ref){e.preventDefault();$('.sources').open=true;$('#ref-'+ref).focus()}
 if(play){const frame=document.createElement('iframe');frame.title='回應詩歌';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://www.youtube-nocookie.com/embed/'+play+'?autoplay=1';a.replaceWith(frame)}
});
const anchors=()=>[...main.querySelectorAll('article :is(h1,h2,h3,p,li,figure,.word,.readings,summary,.end)')];
function capture(){
 if(!current)return null;
 if(window.scrollY<90)return {i:-1};
 const a=anchors(),i=a.findIndex(el=>el.getBoundingClientRect().bottom>68&&el.offsetHeight);
 return {i,dy:i===-1?0:Math.round(68-a[i].getBoundingClientRect().top),extra:$('.sources').open,units:[...document.querySelectorAll('.chart details')].map(d=>d.open)};
}
function restore(p){
 if(!p||p.i<0)return scrollTo(0,0);
 $('.sources').open=!!p.extra;document.querySelectorAll('.chart details').forEach((d,i)=>d.open=!!p.units?.[i]);
 const el=anchors()[p.i];
 if(el)scrollBy(0,el.getBoundingClientRect().top-68+Math.min(p.dy,el.offsetHeight-1))
}
function remember(){
 if(!current||restoring)return;
 state.places[current.id]={...capture(),revision:current.revision||1};save()
}
function meter(){
 const range=document.documentElement.scrollHeight-innerHeight;
 $('.meter').style.width=(current&&range>0?Math.max(0,Math.min(100,scrollY*100/range)):0)+'%';
}
function route(){
 clearTimeout(timer);remember();
 current=lessons.find(l=>href(l)===location.hash);
 document.title=(current?current.name+'｜':'')+'全本聖經深度研讀｜神學研究網站';
 document.body.classList.toggle('reading',!!current);restoring=true;
 $('#position').textContent=current?'Day '+pad(current.id):'閱讀設定';
 if(current){state.last=current.id;save();read(current)}else indexView();
 main.focus({preventScroll:true});scrollTo(0,0);
 if(current&&!done(current)){
  const place=state.places[current.id];
  if((place?.revision||1)===(current.revision||1))restore(place);
 }
 meter();restoring=false;
}
history.scrollRestoration='manual';
addEventListener('hashchange',route);
addEventListener('scroll',()=>{meter();clearTimeout(timer);timer=setTimeout(remember,180)},{passive:true});
addEventListener('pagehide',remember);document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
route();

watchRelease({win:window,doc:document,fetchPage:window.fetch.bind(window),beforeReload:remember});
