// A restored window may keep its original modules for days. Check the small
// HTML entry point, and only replace a page when a newer release is ready.
export function watchRelease({win,doc,fetchPage,beforeReload}) {
 const version=page=>Number(page.querySelector('meta[name="study-build"]')?.content);
 const installed=version(doc);
 let checking=false, navigating=false;
 async function check(){
  if(checking||navigating||doc.hidden||!installed)return;
  checking=true;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
   const fresh=new URL('./study.html',win.location.href);
   fresh.searchParams.set('_fresh',Date.now());
   const response=await fetchPage(fresh,{cache:'no-store',signal:controller.signal});
   if(!response.ok)return;
   const page=new win.DOMParser().parseFromString(await response.text(),'text/html');
   const latest=version(page);
   if(doc.hidden||!Number.isSafeInteger(latest)||latest<=installed)return;
   const target=new URL(win.location.href);
   // Do not loop if a CDN edge still has the previous copy.
   if(target.searchParams.get('_studyRetry')===String(latest))return;
   target.searchParams.set('v',latest);
   target.searchParams.set('_studyRetry',latest);
   target.searchParams.set('_fresh',Date.now());
   beforeReload();
   navigating=true;
   win.location.replace(target.href);
  }catch{
   // Reading and progress must continue to work when offline.
  }finally{clearTimeout(timeout);checking=false}
 }
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)check()});
 win.addEventListener('pageshow',event=>{if(event.persisted)check()});
 win.addEventListener('online',check);
 return check();
}
