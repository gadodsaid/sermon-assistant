/* © 2026 مساعد بناء العظات — Gado · S.R.S · فكرة Samuel Samaan. المحتوى الأصلي محمي ولا يجوز نسخه أو إعادة نشره دون إذن؛ المصادر الحرة بتراخيصها (LICENSE.txt). */
const CACHE="sermon-assistant-v54";
const OFFLINE_DATA="sermon-offline-data", OFFLINE_IMG="sermon-offline-images";
const CORE=["./","index.html","guard.js","LICENSE.txt","app.js","v8.js","bigdata.js","orig.js","chapter.js","compare.js","integrate.js","ui.js","ai.js","features.js","screens.js","data.js","study.js","lexicon.js","extra.js","commentaries.js","topics2.js","bank.js","bank768.js","manifest.webmanifest","icon-192.png","icon-512.png","logo.png","favicon.png","apple-touch-icon.png","bible/books.json","bible/GEN.json","bible/EXO.json","bible/LEV.json","bible/NUM.json","bible/DEU.json","bible/JOS.json","bible/JDG.json","bible/RUT.json","bible/1SA.json","bible/2SA.json","bible/1KI.json","bible/2KI.json","bible/1CH.json","bible/2CH.json","bible/EZR.json","bible/NEH.json","bible/EST.json","bible/JOB.json","bible/PSA.json","bible/PRO.json","bible/ECC.json","bible/SNG.json","bible/ISA.json","bible/JER.json","bible/LAM.json","bible/EZK.json","bible/DAN.json","bible/HOS.json","bible/JOL.json","bible/AMO.json","bible/OBA.json","bible/JON.json","bible/MIC.json","bible/NAM.json","bible/HAB.json","bible/ZEP.json","bible/HAG.json","bible/ZEC.json","bible/MAL.json","bible/MAT.json","bible/MRK.json","bible/LUK.json","bible/JHN.json","bible/ACT.json","bible/ROM.json","bible/1CO.json","bible/2CO.json","bible/GAL.json","bible/EPH.json","bible/PHP.json","bible/COL.json","bible/1TH.json","bible/2TH.json","bible/1TI.json","bible/2TI.json","bible/TIT.json","bible/PHM.json","bible/HEB.json","bible/JAS.json","bible/1PE.json","bible/2PE.json","bible/1JN.json","bible/2JN.json","bible/3JN.json","bible/JUD.json","bible/REV.json"];
// أسفار فاندايك الـ66 تُخزَّن مع التثبيت حتى تعمل ميزان النص وأحد هذا الأسبوع
// ووضع الخلوة وبقية الشاشات دون إنترنت وعلى النطاق الجديد من أول مرة،
// لا أن تظهر أزرارها ميتة عند ضعف الاتصال قبل «التحميل دون إنترنت».
self.addEventListener("message",e=>{if(e.data&&e.data.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{
 await Promise.all(CORE.map(async u=>{try{const r=await fetch(u,{cache:"reload"});if(r&&r.ok)await c.put(u,r);}catch(_){}}));
}).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==OFFLINE_DATA&&k!==OFFLINE_IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const url=new URL(e.request.url);
 const isImage=url.hostname.endsWith("wikimedia.org");
 const isData=url.pathname.includes("/bible/")||url.pathname.includes("/xrefs/")||
  url.pathname.includes("/orig/")||url.pathname.includes("/kjv/")||
  url.pathname.endsWith("/topics-nave.json")||url.pathname.endsWith("/topics-nave-meta.json")||
  url.pathname.endsWith("/lexicon-strong.json")||url.pathname.endsWith("/lexicon-strong-meta.json")||
  url.pathname.endsWith("/chapter-places.json")||url.pathname.endsWith("/chapter-places-meta.json")||
  url.pathname.endsWith("/chapter-images.json")||url.pathname.endsWith("/chrono.json")||
  url.pathname.endsWith("/variants.json");
 e.respondWith((async()=>{
  const hit=await caches.match(e.request);
  if(hit&&(isImage||isData))return hit;
  try{
   const core=!isImage&&!isData&&url.origin===self.location.origin;
   const r=await fetch(e.request,core?{cache:"no-cache"}:undefined);
   if(r&&(r.ok||r.type==="opaque")){
    const copy=r.clone();
    const target=isImage?OFFLINE_IMG:(isData?OFFLINE_DATA:CACHE);
    caches.open(target).then(c=>c.put(e.request,copy)).catch(()=>{});
   }
   return r;
  }catch(err){
   if(hit)return hit;
   if(e.request.mode==="navigate"){const idx=await caches.match("index.html");if(idx)return idx;}
   throw err;
  }
 })());
});
