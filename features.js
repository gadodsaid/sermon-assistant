// ميزات موسعة: كلمات أصلية لكل آية، خريطة شواهد، وضع منبر، بحث جذر/نحو،
// كراسة دراسة، مزامنة بملف شامل، نسخة صوتية.
// المصادر: النص الأصلي مشاع عام عبر HelloAO (يوناني Textus Receptus grc_gtr،
// عبري Westminster Leningrad Codex hbo_wlc)؛ الشواهد من OpenBible.info برخصة
// CC BY (أعلى 15 شاهداً بالتصويت لكل آية)؛ القاموس العربي المدمج في التطبيق.
const NB_KEY="sermon-notebook-v1";
const _origCache={};
const stripOrig=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05bd\u05bf-\u05c7]/g,"").replace(/[.,;:·׃־'"«»()\[\]]/g,"").trim().toLowerCase();
function lexByLemma(word){
 const w=stripOrig(word); if(!w)return null;
 return lexAll().find(x=>stripOrig(x.lemma)===w||stripOrig(x.root)===w)||
        lexAll().find(x=>w.length>3&&(stripOrig(x.lemma).startsWith(w)||w.startsWith(stripOrig(x.lemma))))||null;
}
async function fetchOriginal(code,ch){
 const ot=isOT(code), id=ot?"hbo_wlc":"grc_gtr", key=id+"|"+code+"|"+ch;
 if(_origCache[key])return _origCache[key];
 const url=`https://bible.helloao.org/api/${id}/${code}/${ch}.json`;
 const r=await fetch(url); if(!r.ok)throw new Error(r.status);
 const d=await r.json();
 const verses={};
 for(const it of (d.chapter&&d.chapter.content||[]))
  if(it.type==="verse")verses[it.number]=(it.content||[])
   .map(x=>typeof x==="string"?x:(x&&typeof x.text==="string"?x.text:"")).filter(Boolean).join(" ");
 return _origCache[key]={verses,ot,url,
  srcName:ot?"النص العبري Westminster Leningrad Codex":"النص اليوناني Textus Receptus"};
}
async function interlinearHtml(code,ch,from,to){
 let head=`<div class="card"><h2>الكلمات الأصلية آية آية</h2>
 <p class="mut">اضغط أي كلمة أصلية لعرض بطاقتها: الأصل ورقم سترونج والنطق والمعنى وعدد مرات الورود إن كانت في قاموس التطبيق الموسع. النص الأصلي مشاع عام عبر HelloAO Bible API، ويُحفظ على الجهاز بعد أول جلب.</p>`;
 try{
  const o=await fetchOriginal(code,ch);
  let body="";
  for(let v=from;v<=to;v++){
   const txt=o.verses[v]||"";
   if(!txt)continue;
   const words=txt.split(/\s+/).filter(Boolean);
   body+=`<h3>آية ${v} — ${o.ot?"عبري":"يوناني"}</h3>
   <p dir="${o.ot?"rtl":"ltr"}" style="text-align:${o.ot?"right":"left"};line-height:2.2;font-size:22px">
   ${words.map(w=>`<button class="chip" data-origword="${esc(w)}" style="font-size:20px">${esc(w)}</button>`).join(" ")}</p>`;
  }
  return head+(body||`<p class="mut">لا نص أصلي متاح لهذا المقطع في المصدر.</p>`)+
   `<div id="origWordOut"></div>
   <p class="mut">المصدر: ${esc(o.srcName)} — مشاع عام (Public Domain) عبر <a href="${o.url}" target="_blank" rel="noopener">HelloAO Bible API ↗</a>.
   حدّ معروف: مطابقة الكلمة ببطاقة القاموس تتم بصيغتها المعجمية، فالكلمات المصرّفة أو المركّبة قد لا تُطابَق تلقائياً؛ عندها ابحث برقم سترونج أو بالعربية في قاموس اللغات الأصلية، وتحقق من التحليل الصرفي الكامل في مرجع مثل STEPBible (بياناته CC BY 4.0).</p></div>`;
 }catch(e){
  return head+`<p class="mut">تعذّر جلب النص الأصلي الآن (يلزم اتصال بالإنترنت أول مرة، ثم يُحفظ على الجهاز). بطاقات الكلمات المفتاحية أدناه تعمل دون اتصال.</p></div>`;
 }
}
function wireInterlinear(root){
 root.querySelectorAll("[data-origword]").forEach(b=>b.onclick=()=>{
  const out=root.querySelector("#origWordOut"); if(!out)return;
  const w=b.dataset.origword, hit=lexByLemma(w);
  out.innerHTML=hit
   ?`<h3>بطاقة الكلمة: ${esc(w)}</h3>`+wordCardHtml({...hit,v:0,verses:[],ar:hit.triggers[0]||"",form:hit.lemma,ctx:""},0,true)
   :`<div class="card" style="background:var(--card2)"><h3>${esc(w)}</h3>
     <p>هذه الصيغة ليست في قاموس التطبيق الموسع بصيغتها هذه. جرّب البحث عن معناها العربي أو رقم سترونج في «قاموس اللغات الأصلية»، أو تحقق منها في مرجع صرفي كامل مثل STEPBible.</p>
     <button data-go2="lexicon">افتح قاموس اللغات الأصلية</button></div>`;
  _wordCards=hit?[{...hit,v:0,verses:[],ar:hit.triggers[0]||"",form:hit.lemma,ctx:""}]:_wordCards;
  wireOriginal(out); wireStudyLinks(out);
  out.scrollIntoView({behavior:"smooth",block:"nearest"});
 });
}
// ---------- خريطة الشواهد الذهنية ----------
async function xrefsOf(code,ch,v){
 try{const d=await loadXrefs(code);const list=d[ch+":"+v]||[];
  return list.slice(0,15).map(it=>{const r=idxToRef(it[0]);return [r.code,r.ch,r.v,it[1]||0];});
 }catch(e){return[];}
}
function refLabel(code,ch,v){const b=bookByCode(code);return (b?shortName(b):code)+" "+ch+": "+v;}
async function renderMindmap(app){
 await loadBooks();
 const c=state.mindmap||{code:"LUK",ch:2,v:29};
 const refs=await xrefsOf(c.code,c.ch,c.v);
 const centerText=await refText(c.code,c.ch,c.v);
 const R=38,cx=50,cy=50;
 const nodes=refs.slice(0,12).map((r,i)=>{
  const a=(i/Math.max(1,Math.min(12,refs.length)))*Math.PI*2-Math.PI/2;
  const x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);
  return {r,x,y};
 });
 const svg=`<svg viewBox="0 0 100 100" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:14px" role="img" aria-label="خريطة شواهد ذهنية">
  ${nodes.map(n=>`<line x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}" stroke="#e0a83c" stroke-width="0.5" opacity="0.7"/>`).join("")}
  <circle cx="${cx}" cy="${cy}" r="11" fill="#e0a83c"/>
  <text x="${cx}" y="${cy+1.6}" fill="#241a05" font-size="4.4" font-weight="bold" text-anchor="middle">${esc(refLabel(c.code,c.ch,c.v))}</text>
  ${nodes.map(n=>`<g data-mindnode="${n.r[0]}|${n.r[1]}|${n.r[2]}" style="cursor:pointer">
   <circle cx="${n.x}" cy="${n.y}" r="8.5" fill="#2e2113" stroke="#7ee2a0" stroke-width="0.6"/>
   <text x="${n.x}" y="${n.y+1.4}" fill="#f3e9d7" font-size="3.6" text-anchor="middle">${esc(refLabel(n.r[0],n.r[1],n.r[2]))}</text></g>`).join("")}
 </svg>`;
 let list="";
 for(const r of refs){
  list+=`<h3>${esc(refLabel(r[0],r[1],r[2]))} <span class="badge">قوة الربط ${r[3]}</span></h3>
  <p class="verse">${esc(await refText(r[0],r[1],r[2]))}</p>
  <button data-mindnode="${r[0]}|${r[1]}|${r[2]}">تتبّع شواهد هذا الشاهد</button>
  <button data-passage="${r[0]}|${r[1]}|${r[2]}|${r[2]}">ادرسه معمقاً</button>`;
 }
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>
 <h1>خريطة الشواهد الذهنية</h1>
 <div class="card"><h2>${esc(refLabel(c.code,c.ch,c.v))}</h2>
 <p class="verse">${esc(centerText)}</p>
 <p class="mut">اضغط أي شاهد في الخريطة أو القائمة لتصبح هي المركز وتظهر شواهدها، فتتبّع خيط الموضوع عبر الأسفار. البيانات: أعلى 15 شاهداً لكل آية من شواهد التطبيق المتقاطعة (OpenBible.info، CC BY 4.0)، مرتبة بأصوات القراء؛ اقرأ كل شاهد في سياقه قبل الاستشهاد به.</p>
 ${refs.length?svg:`<p class="mut">لا شواهد محفوظة لهذه الآية في البيانات.</p>`}</div>
 <div class="card"><h2>الشواهد المرتبطة (${refs.length})</h2>${list||"<p>لا شواهد.</p>"}</div>`;
 $("#back").onclick=()=>{state.view="study";render();};
 app.querySelectorAll("[data-mindnode]").forEach(el=>el.onclick=()=>{
  const[a,ch,v]=el.dataset.mindnode.split("|");
  state.mindmap={code:a,ch:+ch,v:+v};render();window.scrollTo(0,0);});
 wireStudyLinks(app);
}
function mindmapButton(code,ch,v){
 return `<button data-mindmap="${code}|${ch}|${v}">🕸️ خريطة شواهد هذه الآية</button>`;
}
function wireMindmapButtons(root){
 root.querySelectorAll("[data-mindmap]").forEach(b=>b.onclick=()=>{
  const[a,ch,v]=b.dataset.mindmap.split("|");
  state.mindmap={code:a,ch:+ch,v:+v};state.view="mindmap";render();window.scrollTo(0,0);});
}
// ---------- وضع المنبر والشرائح والصوت ----------
function sermonSlides(f,vs){
 const _e=(typeof editedOf==="function")?editedOf(f):f;const slides=[{title:_e.title||f.titles[f.chosenTitle]||"",body:`${f.bookName} ${f.chapter}: ${f.from}-${f.to}`,kind:"title"}];
 slides.push({title:"النص",body:vs.map((v,i)=>(f.from+i)+" "+v).join("\n"),kind:"verse"});
 slides.push({title:"الفكرة المحورية",body:_e.central||f.central||"",kind:"central"});
 (_e.axes||f.axes||[]).forEach((a,i)=>slides.push({title:`${i+1}. ${a.title}`,body:`(${a.ref})\n${a.body}\nالتطبيق: ${a.app}`,kind:"axis"}));
 slides.push({title:"الخاتمة والدعوة",body:(_e.conclusion||f.conclusion||"")+(_e.prayer?"\n\nالصلاة: "+_e.prayer:""),kind:"end"});
 return slides;
}
function slidesPrintHtml(f,vs){
 const slides=sermonSlides(f,vs);
 return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(f.titles[f.chosenTitle]||"شرائح")}</title>
 <style>@page{size:A4 landscape;margin:10mm}body{font-family:Tahoma,Arial,sans-serif;color:#111}
 .slide{page-break-after:always;border:2px solid #b8860b;border-radius:16px;padding:36px;min-height:82vh}
 h1{color:#c00000;text-align:center;font-size:40px}h2{color:#1e7a34;font-size:34px}
 p{font-size:26px;line-height:1.9;white-space:pre-line}.verse{color:#0b4fa2}</style></head><body>
 ${slides.map(s=>`<section class="slide">${s.kind==="title"?`<h1>${esc(s.title)}</h1>`:`<h2>${esc(s.title)}</h2>`}
 <p class="${s.kind==="verse"?"verse":""}">${esc(s.body)}</p></section>`).join("")}
 </body></html>`;
}
let _pulpitTimer=null,_pulpitScroll=null;
async function renderPulpit(app){
 const f=files.find(x=>x.id===state.fileId);
 if(!f){state.view="home";return render();}
 const vs=await versesOf(f.book,f.chapter,f.from,f.to);
 const slides=sermonSlides(f,vs);
 let idx=state.pulpitIdx||0; if(idx>=slides.length)idx=0;
 const s=slides[idx];
 app.innerHTML=`<button class="back" id="back">→ رجوع للملف</button>
 <div class="card" id="pulpitCard" style="min-height:62vh">
  <p class="mut">وضع المنبر — شريحة ${idx+1} من ${slides.length}</p>
  ${s.kind==="title"?`<div class="title-big" style="font-size:44px">${esc(s.title)}</div>`
    :`<h2 style="font-size:36px;color:var(--green)">${esc(s.title)}</h2>`}
  <div id="pulpitBody" style="font-size:${state.pulpitFont||30}px;line-height:1.9;white-space:pre-line;max-height:52vh;overflow-y:auto"
   class="${s.kind==="verse"?"verse":""}">${esc(s.body)}</div>
 </div>
 <div class="row">
  <button id="pPrev">→ السابق</button>
  <button class="primary" id="pNext">التالي ←</button>
 </div>
 <div class="card"><h3>أدوات المنبر</h3>
  <button id="pFontDown">أ-</button><button id="pFontUp">أ+</button>
  <label for="pSpeed">سرعة التمرير التلقائي</label>
  <input id="pSpeed" type="range" min="1" max="10" value="${state.pulpitSpeed||3}">
  <button id="pScroll">ابدأ التمرير التلقائي</button>
  <h3>مؤقّت الوعظ</h3>
  <p class="gold" id="pTimer" style="font-size:34px">00:00</p>
  <button id="pTimerBtn">ابدأ المؤقّت</button><button id="pTimerReset">صفّر</button>
  <h3>شرائح ونسخة صوتية</h3>
  <button id="pPrintSlides">طباعة الشرائح / PDF</button>
  ${speechControlsHtml()}
 </div>`;
 $("#back").onclick=()=>{stopPulpit();state.view="file";render();};
 const go=n=>{state.pulpitIdx=Math.min(slides.length-1,Math.max(0,n));render();window.scrollTo(0,0);};
 $("#pPrev").onclick=()=>go(idx-1);
 $("#pNext").onclick=()=>go(idx+1);
 document.onkeydown=e=>{
  if(state.view!=="pulpitSlides"){document.onkeydown=null;return;}
  if(e.key==="ArrowLeft")go(idx+1);
  if(e.key==="ArrowRight")go(idx-1);
 };
 $("#pFontUp").onclick=()=>{state.pulpitFont=Math.min(46,(state.pulpitFont||30)+2);render();};
 $("#pFontDown").onclick=()=>{state.pulpitFont=Math.max(20,(state.pulpitFont||30)-2);render();};
 const speed=$("#pSpeed");
 speed.oninput=()=>{state.pulpitSpeed=+speed.value;};
 $("#pScroll").onclick=e=>{
  const body=$("#pulpitBody");
  if(_pulpitScroll){clearInterval(_pulpitScroll);_pulpitScroll=null;e.target.textContent="ابدأ التمرير التلقائي";return;}
  e.target.textContent="أوقف التمرير";
  _pulpitScroll=setInterval(()=>{body.scrollTop+=(state.pulpitSpeed||3)*0.6;
   if(body.scrollTop+body.clientHeight>=body.scrollHeight-2){clearInterval(_pulpitScroll);_pulpitScroll=null;}},50);
 };
 let t0=state.pulpitT0||null;
 const showT=()=>{const el=$("#pTimer");if(!el)return;
  const sec=t0?Math.floor((Date.now()-t0)/1000):0;
  el.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");};
 showT();
 $("#pTimerBtn").onclick=e=>{
  if(_pulpitTimer){clearInterval(_pulpitTimer);_pulpitTimer=null;e.target.textContent="تابع المؤقّت";
   state.pulpitElapsed=Date.now()-(state.pulpitT0||Date.now());return;}
  state.pulpitT0=Date.now()-(state.pulpitElapsed||0);t0=state.pulpitT0;
  e.target.textContent="أوقف المؤقّت";_pulpitTimer=setInterval(showT,500);};
 $("#pTimerReset").onclick=()=>{clearInterval(_pulpitTimer);_pulpitTimer=null;
  state.pulpitT0=null;state.pulpitElapsed=0;t0=null;showT();$("#pTimerBtn").textContent="ابدأ المؤقّت";};
 $("#pPrintSlides").onclick=()=>printHtml(slidesPrintHtml(f,vs));
 wireSpeech(app,f);
}
function stopPulpit(){
 if(_pulpitScroll)clearInterval(_pulpitScroll);_pulpitScroll=null;
 if(_pulpitTimer)clearInterval(_pulpitTimer);_pulpitTimer=null;
 document.onkeydown=null;
}
// نسخة صوتية بنطق المتصفح
function speechControlsHtml(){
 return `<div><label for="spRate">سرعة النطق</label>
 <input id="spRate" type="range" min="0.6" max="1.4" step="0.1" value="0.9">
 <button id="spPlay">🔊 استمع للعظة</button>
 <button id="spPause">إيقاف مؤقت</button>
 <button id="spStop">إيقاف</button>
 <p class="mut" id="spMsg"></p></div>`;
}
function arabicVoice(){
 if(!("speechSynthesis" in window))return null;
 return speechSynthesis.getVoices().find(v=>/^ar/i.test(v.lang))||null;
}
function wireSpeech(root,f){
 const play=root.querySelector("#spPlay"); if(!play)return;
 const msg=root.querySelector("#spMsg");
 const check=()=>{
  if(!("speechSynthesis" in window)){msg.textContent="هذا المتصفح لا يدعم النطق الصوتي.";play.disabled=true;return false;}
  if(!arabicVoice())msg.textContent="تنبيه: لا صوت عربي مثبّتاً على هذا الجهاز؛ قد ينطق المتصفح بصوت آخر أو لا ينطق. ثبّت صوتاً عربياً من إعدادات تحويل النص إلى كلام في الهاتف.";
  else msg.textContent="الصوت العربي: "+arabicVoice().name;
  return true;
 };
 check();
 if("speechSynthesis" in window)speechSynthesis.onvoiceschanged=check;
 play.onclick=()=>{
  if(!check())return;
  speechSynthesis.cancel();
  const rate=+root.querySelector("#spRate").value||0.9;
  const chunks=structureText(f).split(/\n+/).flatMap(p=>p.match(/[^.؟!]+[.؟!]?/g)||[p]).map(x=>x.trim()).filter(Boolean);
  chunks.forEach(text=>{
   const u=new SpeechSynthesisUtterance(text);
   u.lang="ar-SA";u.rate=rate;
   const v=arabicVoice(); if(v)u.voice=v;
   speechSynthesis.speak(u);
  });
  msg.textContent="جارٍ النطق… يمكنك الإيقاف المؤقت أو الإيقاف الكامل.";
 };
 root.querySelector("#spPause").onclick=e=>{
  if(!("speechSynthesis" in window))return;
  if(speechSynthesis.paused){speechSynthesis.resume();e.target.textContent="إيقاف مؤقت";}
  else{speechSynthesis.pause();e.target.textContent="تابع النطق";}
 };
 root.querySelector("#spStop").onclick=()=>{
  if("speechSynthesis" in window)speechSynthesis.cancel();
  msg.textContent="أُوقف النطق.";
 };
}
// ---------- بحث بالجذر العربي وبحث نحوي ----------
function arabicRoot(q){
 let w=norm(q).replace(/[^ء-ي]/g,"");
 w=w.replace(/^(وال|فال|بال|كال|لل|ال|و|ف|ب|ل|ك|س)/,"");
 w=w.replace(/(هما|هم|هن|ها|كم|كن|نا|ني|تم|تن|وا|ون|ين|ان|ات|ة|ه|ك|ي|ت)$/,"");
 if(w.length>3)w=w.replace(/^(ي|ت|ن|ا|م)/,"");
 if(w.length>3)w=w.replace(/(ا|و|ي)(?=[ء-ي]$)/,"");
 return w;
}
function rootSearch(q){
 const root=arabicRoot(q);
 if(root.length<2)return{root,words:[]};
 const letters=[...root];
 const subseq=(text)=>{let i=0;for(const c of norm(text)){if(c===letters[i])i++;if(i===letters.length)return true;}return false;};
 const words=lexAll().filter(w=>
  w.triggers.some(t=>norm(t).includes(root)||subseq(t))||norm(w.meaning).includes(root))
  .slice(0,40).map(w=>({...w,v:0,verses:[],ar:w.triggers[0]||"",form:w.lemma,ctx:""}));
 return{root,words};
}
const GRAMMAR_TYPES=[["فعل","فعل"],["اسم","اسم"],["صفة","صفة"],["حرف جر","حرف جر"],["ضمير","ضمير"],["ظرف","ظرف"],["اسم فاعل","اسم فاعل"],["ماضٍ","ماض"],["مضارع","مضارع"],["أمر","أمر"],["مبني للمجهول","مجهول"],["مضاف إليه","مضاف"],["منادى","منادى"]];
function grammarSearch(type,lang){
 return lexAll().filter(w=>(!type||norm(w.morph).includes(norm(type)))&&
   (!lang||w.lang.includes(lang)))
  .slice(0,60).map(w=>({...w,v:0,verses:[],ar:w.triggers[0]||"",form:w.lemma,ctx:""}));
}
function rootGrammarHtml(){
 return `<div class="card"><h2>بحث بالجذر العربي</h2>
 <p class="mut">اكتب كلمة عربية فيستخرج التطبيق جذرها التقريبي ويعرض الكلمات العبرية واليونانية المترجمة بها في قاموسه. حدّ معروف: استخراج الجذر قاعدة تقريبية لا محلّل صرفي كامل، فراجع النتائج في سياقها.</p>
 <label for="rootQ">الكلمة العربية</label><input id="rootQ" placeholder="مثال: محبة، إيمان، خلاص، رحمة">
 <button class="primary" id="rootGo">ابحث بالجذر</button>
 <div id="rootOut"></div></div>
 <div class="card"><h2>بحث نحوي في اللغات الأصلية</h2>
 <p class="mut">صفِّ كلمات القاموس الموسع بنوعها وتحليلها الصرفي ولغتها. حدّ معروف: البحث في كلمات القاموس المفتاحية المدمجة لا في كل كلمات الكتاب صرفياً.</p>
 <div class="row"><div><label for="gramType">النوع / الصرف</label>
 <select id="gramType"><option value="">الكل</option>${GRAMMAR_TYPES.map(([v])=>`<option>${v}</option>`).join("")}</select></div>
 <div><label for="gramLang">اللغة</label>
 <select id="gramLang"><option value="">الكل</option><option>عبرية</option><option>يونانية</option><option>آرامية</option></select></div></div>
 <button class="primary" id="gramGo">ابحث نحوياً</button>
 <div id="gramOut"></div></div>`;
}
function wireRootGrammar(root){
 const rg=root.querySelector("#rootGo"),gg=root.querySelector("#gramGo");
 if(rg)rg.onclick=()=>{
  const{root:r,words}=rootSearch(root.querySelector("#rootQ").value);
  root.querySelector("#rootOut").innerHTML=
   `<p class="mut">الجذر المستخرج: <b class="gold">${esc(r)}</b> — ${words.length} كلمة أصلية مرتبطة</p>`+
   (words.map((w,i)=>wordCardHtml(w,i,i<1)).join("")||"<p>لا نتائج؛ جرّب كلمة أخرى.</p>");
  _wordCards=words;wireOriginal(root.querySelector("#rootOut"));
 };
 if(gg)gg.onclick=()=>{
  const words=grammarSearch(root.querySelector("#gramType").value,root.querySelector("#gramLang").value);
  root.querySelector("#gramOut").innerHTML=
   `<p class="mut">${words.length} كلمة</p>`+
   (words.map((w,i)=>wordCardHtml(w,i,i<1)).join("")||"<p>لا نتائج بهذا التصنيف في القاموس المدمج.</p>");
  _wordCards=words;wireOriginal(root.querySelector("#gramOut"));
 };
}
// ---------- كراسة الدراسة ----------
const NB_COLORS=[["ذهبي","#e0a83c"],["أخضر","#7ee2a0"],["أزرق","#8fc3ff"],["أحمر","#ff7a6b"],["بنفسجي","#c9a7ff"]];
function loadNotebook(){try{return JSON.parse(localStorage.getItem(NB_KEY)||"{}");}catch(e){return{};}}
function saveNotebook(nb){try{localStorage.setItem(NB_KEY,JSON.stringify(nb));return true;}
 catch(e){toast("تعذّر الحفظ: ذاكرة الهاتف ممتلئة");return false;}}
async function renderNotebook(app){
 await loadBooks();
 const p=state.notebook||{code:"LUK",ch:2};
 const b=bookByCode(p.code),data=await loadBook(p.code),verses=data[p.ch-1]||[];
 const nb=loadNotebook(),key=p.code+"|"+p.ch;
 const page=nb[key]||{words:{},verseMarks:{},notes:{}};
 state.nbColor=state.nbColor||NB_COLORS[0][1];
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>
 <h1>كراسة الدراسة</h1>
 <p class="mut">نسختك الشخصية: لوّن كلمات وآيات واكتب ملاحظاتك، محفوظة على جهازك فقط، والنص الأصلي لا يتغير. اختر لوناً ثم اضغط كلمة لتلوينها، واضغط رقم الآية لتلوينها كاملة، واضغط مرة أخرى للإزالة.</p>
 <div class="card">
  <div class="row"><div><label for="nbBook">السفر</label>
  <select id="nbBook">${books.map(x=>`<option value="${x.code}" ${x.code===p.code?"selected":""}>${esc(shortName(x))}</option>`).join("")}</select></div>
  <div><label for="nbCh">الإصحاح</label>
  <select id="nbCh">${Array.from({length:b.chapters},(_,i)=>`<option ${i+1===p.ch?"selected":""}>${i+1}</option>`).join("")}</select></div></div>
  <h3>لون التمييز</h3>
  <div>${NB_COLORS.map(([name,color])=>`<button data-nbcolor="${color}" class="${state.nbColor===color?"on":""}" style="border-color:${color};color:${color}">● ${name}</button>`).join("")}
  <button data-nbcolor="" class="${state.nbColor===""?"on":""}">ممحاة</button></div>
  <div style="margin-top:10px">
   <button id="nbExport">تصدير الكراسة JSON</button>
   <button id="nbImportBtn">استيراد ودمج</button>
   <input id="nbImport" type="file" accept=".json,application/json" style="display:none">
  </div>
 </div>
 <div class="card"><h2>${esc(shortName(b))} ${p.ch} (فاندايك)</h2>
 ${verses.map((v,i)=>{
  const vn=i+1,vm=page.verseMarks[vn];
  const words=v.split(/\s+/).filter(Boolean).map((w,wi)=>{
   const c=page.words[vn+":"+wi];
   return `<button data-nbword="${vn}:${wi}" style="border:none;background:${c?c+"55":"transparent"};color:var(--blue);font-size:20px;padding:2px 4px;margin:0;border-radius:6px">${esc(w)}</button>`;
  }).join(" ");
  return `<div style="background:${vm?vm+"33":"transparent"};border-radius:12px;padding:8px;margin:6px 0">
   <button data-nbverse="${vn}" class="gold" style="border:none;background:transparent;font-size:19px;padding:2px 6px">${vn}</button>
   <span class="verse">${words}</span>
   <details ${page.notes[vn]?"open":""}><summary class="mut" style="cursor:pointer">ملاحظتي على الآية ${vn}</summary>
   <textarea data-nbnote="${vn}" rows="2" placeholder="اكتب ملاحظتك...">${esc(page.notes[vn]||"")}</textarea></details></div>`;
 }).join("")}
 </div>`;
 const persist=()=>{nb[key]=page;saveNotebook(nb);};
 $("#back").onclick=()=>{state.view="study";render();};
 $("#nbBook").onchange=e=>{state.notebook={code:e.target.value,ch:1};render();};
 $("#nbCh").onchange=e=>{state.notebook={code:p.code,ch:+e.target.value};render();};
 app.querySelectorAll("[data-nbcolor]").forEach(btn=>btn.onclick=()=>{
  state.nbColor=btn.dataset.nbcolor;render();});
 app.querySelectorAll("[data-nbword]").forEach(btn=>btn.onclick=()=>{
  const k=btn.dataset.nbword;
  if(!state.nbColor||page.words[k]===state.nbColor)delete page.words[k];
  else page.words[k]=state.nbColor;
  persist();render();});
 app.querySelectorAll("[data-nbverse]").forEach(btn=>btn.onclick=()=>{
  const vn=btn.dataset.nbverse;
  if(!state.nbColor||page.verseMarks[vn]===state.nbColor)delete page.verseMarks[vn];
  else page.verseMarks[vn]=state.nbColor;
  persist();render();});
 app.querySelectorAll("[data-nbnote]").forEach(t=>t.oninput=()=>{
  if(t.value.trim())page.notes[t.dataset.nbnote]=t.value;
  else delete page.notes[t.dataset.nbnote];
  persist();});
 $("#nbExport").onclick=()=>downloadBlob(new Blob([JSON.stringify(nb,null,1)],
  {type:"application/json"}),"كراسة-دراستي-"+new Date().toISOString().slice(0,10)+".json");
 $("#nbImportBtn").onclick=()=>$("#nbImport").click();
 $("#nbImport").onchange=async e=>{
  try{
   const imported=JSON.parse(await e.target.files[0].text());
   if(!imported||typeof imported!=="object"||Array.isArray(imported))throw new Error("bad");
   if(!confirm("استيراد الكراسة ودمجها؟ لن يُحذف شيء موجود؛ عند تعارض نفس الموضع تبقى نسختك الحالية."))return;
   mergeNotebook(nb,imported);saveNotebook(nb);toast("تم استيراد الكراسة ودمجها ✅");render();
  }catch(_){toast("ملف كراسة غير صالح");}
  e.target.value="";
 };
}
function mergeNotebook(target,source){
 for(const [key,page] of Object.entries(source||{})){
  if(!page||typeof page!=="object")continue;
  const cur=target[key]||(target[key]={words:{},verseMarks:{},notes:{}});
  for(const field of ["words","verseMarks","notes"])
   for(const [k,v] of Object.entries(page[field]||{}))
    if(!(k in cur[field]))cur[field][k]=v;
 }
 return target;
}
// ---------- مزامنة بملف شامل ----------
function collectAllData(){
 const checks={};
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i);
  if(k&&k.startsWith("sermon-check-"))checks[k]=localStorage.getItem(k);
 }
 return {app:"sermon-assistant",version:2,exportedAt:new Date().toISOString(),
  files,notebook:loadNotebook(),checks,
  lastSelection:localStorage.getItem("sermon-last-selection")||null};
}
function applyAllData(data){
 if(!data||data.app!=="sermon-assistant")throw new Error("bad");
 let added=0;
 if(Array.isArray(data.files)){
  const byId=new Map(files.map(f=>[f.id,f]));
  for(const f of data.files)if(f&&f.id&&f.book&&Array.isArray(f.titles)&&Array.isArray(f.axes)){
   if(!byId.has(f.id))added++;
   if(!byId.has(f.id))byId.set(f.id,f);
  }
  files=dedupeFiles([...byId.values()]);saveFiles();
 }
 if(data.notebook&&typeof data.notebook==="object"){
  const nb=loadNotebook();mergeNotebook(nb,data.notebook);saveNotebook(nb);
 }
 if(data.checks)for(const [k,v] of Object.entries(data.checks))
  if(k.startsWith("sermon-check-")&&!localStorage.getItem(k))localStorage.setItem(k,v);
 return added;
}
function syncCardHtml(){
 return `<div class="card"><h3>مزامنة بين الموبايل والكمبيوتر</h3>
 <p class="mut">بلا حساب وبلا خادم: صدّر ملفاً واحداً شاملاً (ملفات العظات + كراسة الدراسة + قوائم التحقق) وانقله بأي وسيلة (واتساب، بريد، كابل) ثم استورده على الجهاز الآخر؛ الدمج لا يحذف شيئاً موجوداً. المزامنة التلقائية الفورية تحتاج حساباً وخادماً، فلا تتوفر هنا حمايةً لخصوصيتك.</p>
 <button class="primary" id="exportAll">تصدير كل بياناتي (ملف واحد)</button>
 <button id="shareAll">مشاركة الملف</button>
 <button id="importAllBtn">استيراد ودمج</button>
 <input id="importAll" type="file" accept=".json,application/json" style="display:none">
 <p class="mut" id="syncMsg"></p></div>`;
}
function wireSync(root){
 const ex=root.querySelector("#exportAll"); if(!ex)return;
 const blob=()=>new Blob([JSON.stringify(collectAllData(),null,1)],{type:"application/json"});
 const name=()=>"مساعد-العظات-كل-بياناتي-"+new Date().toISOString().slice(0,10)+".json";
 ex.onclick=()=>downloadBlob(blob(),name());
 root.querySelector("#shareAll").onclick=async()=>{
  const file=new File([blob()],name(),{type:"application/json"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:"بيانات مساعد بناء العظات"});}catch(e){}
  }else toast("المشاركة المباشرة غير متاحة هنا؛ صدّر الملف وأرسله يدوياً");
 };
 root.querySelector("#importAllBtn").onclick=()=>root.querySelector("#importAll").click();
 root.querySelector("#importAll").onchange=async e=>{
  try{
   const data=JSON.parse(await e.target.files[0].text());
   if(!confirm("استيراد البيانات ودمجها؟ لن يُحذف أي ملف أو ملاحظة موجودة على هذا الجهاز."))return;
   const added=applyAllData(data);
   toast("تمت المزامنة والدمج ✅");render();
   const m=$("#syncMsg");if(m)m.textContent=`أُضيف ${added} ملف عظة جديد، ودُمجت الكراسة وقوائم التحقق.`;
  }catch(_){toast("ملف مزامنة غير صالح");}
  e.target.value="";
 };
}

// ---------- دمج فوق النسخة المنشورة: توصيل الميزات الناقصة فقط ----------
function dedupeFiles(list){const seen=new Set(),out=[];const tomb=new Set(typeof tombstones==="function"?tombstones():[]);
 for(const x of list||[]){if(!x||!x.id||seen.has(x.id)||tomb.has(x.id))continue;seen.add(x.id);out.push(x);}return out;}
function printHtml(html){const w=window.open("","_blank");if(!w){toast("اسمح بالنوافذ المنبثقة للطباعة");return;}
 w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),350);}
// توجيه العروض الجديدة
const _renderMerged=render;
render=async function(){const app=$("#app");
 if(state.view==="mindmap")return renderMindmap(app);
 if(state.view==="pulpitSlides")return renderPulpit(app);
 if(state.view==="notebook")return renderNotebook(app);
 return _renderMerged();};
// الرئيسية: بطاقة المزامنة الشاملة + شرائح/صوت لأحدث ملف
const _renderHomeMerged=renderHome;
renderHome=async function(app){await _renderHomeMerged(app);
 const div=document.createElement("div");div.innerHTML=syncCardHtml()+
  (files.length?`<div class="card"><h3>شرائح ونسخة صوتية</h3>
   <p class="mut">شرائح بخط كبير وتمرير تلقائي ومؤقّت ونطق للعظة، إضافة إلى وضع المنبر الموجود في ملف العظة.</p>
   <button id="openSlides">🖥️ شرائح أحدث عظة محفوظة</button></div>`:"");
 app.appendChild(div);wireSync(div);
 const os=div.querySelector("#openSlides");
 if(os)os.onclick=()=>{state.fileId=files[0].id;state.pulpitIdx=0;state.view="pulpitSlides";render();window.scrollTo(0,0);};};
// قسم الدراسة: كراسة + خريطة شواهد
const _renderStudyMerged=renderStudy;
renderStudy=async function(app){await _renderStudyMerged(app);
 const div=document.createElement("div");div.className="card";
 div.innerHTML=`<h2>دراسة شخصية</h2>
  <button class="filebtn" id="goNotebook">📓 كراسة الدراسة — تلوين وملاحظات على الآيات</button>
  <button class="filebtn" id="goMindmap">🕸️ خريطة الشواهد الذهنية — تتبّع خيط الموضوع</button>`;
 app.appendChild(div);
 div.querySelector("#goNotebook").onclick=()=>{state.view="notebook";render();window.scrollTo(0,0);};
 div.querySelector("#goMindmap").onclick=()=>{state.view="mindmap";render();window.scrollTo(0,0);};};
// القاموس: بحث الجذر والنحو
const _renderLexiconMerged=renderLexicon;
renderLexicon=async function(app){await _renderLexiconMerged(app);
 const div=document.createElement("div");div.innerHTML=rootGrammarHtml();app.appendChild(div);wireRootGrammar(div);};
// تبويب الشواهد: زر الخريطة
const _tabRefsMerged=tabRefs;
tabRefs=async function(f){const html=await _tabRefsMerged(f);
 return `<div class="card"><h2>خريطة الشواهد الذهنية</h2><p>${mindmapButton(f.book,f.chapter,f.from)}
 <span class="mut">خريطة تفاعلية بشواهد أول آية في المقطع، وتتبّع منها شواهد الشواهد.</span></p></div>`+html;};
// تبويب اللغات الأصلية: كلمات أصلية آية آية بجانب الموجود
const _tabOriginalMerged=tabOriginal;
tabOriginal=async function(f){const html=await _tabOriginalMerged(f);
 return html+await interlinearHtml(f.book,f.chapter,f.from,f.to);};
// تبويب التفاسير: الشروح الحرفية بجانب تفاسير النسخة المنشورة لا بدلًا عنها
const _tabCommentaryMerged=tabCommentary;
tabCommentary=function(f){const html=_tabCommentaryMerged(f);
 return html+`<div class="card"><h2>شروح حرفية للمقطع — الكلاسيكيون الأربعة</h2>
 <div data-literal="${f.book}|${f.chapter}|${f.from}|${f.to}"><p class="mut">جارٍ جلب الشروح الحرفية…</p></div></div>`;};
// دراسة المقطع المعمقة: حرفي + كلمات أصلية + خريطة
const _passageStudyMerged=passageStudyHtml;
passageStudyHtml=async function(p){let html=await _passageStudyMerged(p);
 html+=`<div class="card"><h2>خريطة الشواهد الذهنية</h2><p>${mindmapButton(p.code,p.ch,p.from)}</p></div>`;
 html+=await interlinearHtml(p.code,p.ch,p.from,p.to);
 html+=`<div class="card"><h2>شروح حرفية للمقطع — الكلاسيكيون الأربعة</h2>`+
  await literalCommentariesHtml(p.code,p.ch,p.from,p.to,[])+`</div>`;
 return html;};
// تعبئة الشروح الحرفية في تبويب التفاسير عند ظهورها + أزرار الخريطة والكلمات الأصلية
async function fillLiteral(root){
 for(const el of root.querySelectorAll("[data-literal]:not([data-done])")){
  el.dataset.done="1";const[code,ch,from,to]=el.dataset.literal.split("|");
  const f=files.find(x=>x.book===code&&x.chapter===+ch&&x.from===+from&&x.to===+to);
  el.innerHTML=await literalCommentariesHtml(code,+ch,+from,+to,f?f.commentaries:[]);
 }}
new MutationObserver(()=>{fillLiteral(document);wireMindmapButtons(document);wireInterlinear(document);})
 .observe(document.body,{childList:true,subtree:true});
// دون إنترنت: ضم الملفين الجديدين
const _offlineCoreMerged=offlineCoreFiles;
offlineCoreFiles=function(){return _offlineCoreMerged().concat(["literal-commentaries.js","features.js"]);};
window.__merged={xrefsOf,arabicRoot,rootSearch,grammarSearch,mergeNotebook,collectAllData,applyAllData,sermonSlides,literalCommentariesHtml,interlinearHtml};
