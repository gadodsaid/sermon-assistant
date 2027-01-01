/* © 2026 مساعد بناء العظات — Gado · S.R.S · فكرة Samuel Samaan. المحتوى الأصلي محمي ولا يجوز نسخه أو إعادة نشره دون إذن؛ المصادر الحرة بتراخيصها (LICENSE.txt). */
// مساعد بناء العظات — تطبيق مستقل، البيانات على الهاتف
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LS="sermon-assistant-v1", LS_AI="sermon-assistant-ai";
let books=[], bookCache={}, state={view:"home",fileId:null,tab:"structure"};
const LS_TOMB="sermon-deleted-v1";
function tombstones(){try{const t=JSON.parse(localStorage.getItem(LS_TOMB));return Array.isArray(t)?t:[];}catch(e){return[];}}
function storageFailAlert(what){const m="تعذّر حفظ "+(what||"البيانات")+" محليًا؛ قد تكون مساحة المتصفح ممتلئة. نزّل نسخة احتياطية كاملة من «حماية عظاتي» وحرّر مساحة ثم أعد المحاولة. لم يُحذف شيء تلقائيًا.";
 if(window.__features&&window.__features.storageAlert)return window.__features.storageAlert(m);
 try{toast("⚠️ "+m);}catch(e){} return false;}
function addTombstone(id){const t=tombstones();if(!t.includes(id)){t.push(id);
 try{localStorage.setItem(LS_TOMB,JSON.stringify(t));}catch(e){storageFailAlert("سجل المحذوفات");}}}
function loadFiles(){
 const tomb=new Set(tombstones());
 try{const f=JSON.parse(localStorage.getItem(LS)); if(Array.isArray(f)) return f.filter(x=>x&&!tomb.has(x.id));}catch(e){}
 return JSON.parse(JSON.stringify(SEED_FILES)).filter(x=>!tomb.has(x.id));
}
let files=loadFiles();
function saveFiles(){try{localStorage.setItem(LS,JSON.stringify(files));return true;}catch(e){return storageFailAlert("ملفات العظات");}}
saveFiles();
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2200);}
// قائمة الأسفار مضمّنة احتياطيًا حتى لا يموت التطبيق كله إن تعذّر جلب books.json
// (اتصال ضعيف أو أول فتح على نطاق جديد قبل اكتمال التخزين دون إنترنت).
const BOOKS_FALLBACK=[{"code":"GEN","name":"اَلتَّكْوِينُ","chapters":50},{"code":"EXO","name":"اَلْخُرُوجُ","chapters":40},{"code":"LEV","name":"اَللَّاوِيِّينَ","chapters":27},{"code":"NUM","name":"اَلْعَدَد","chapters":36},{"code":"DEU","name":"اَلتَّثْنِيَة","chapters":34},{"code":"JOS","name":"يَشُوع","chapters":24},{"code":"JDG","name":"اَلْقُضَاة","chapters":21},{"code":"RUT","name":"رَاعُوث","chapters":4},{"code":"1SA","name":"صَمُوئِيلَ ٱلْأَوَّلُ","chapters":31},{"code":"2SA","name":"صَمُوئِيلَ ٱلثَّانِي","chapters":24},{"code":"1KI","name":"اَلْمُلُوكِ ٱلْأَوَّلُ","chapters":22},{"code":"2KI","name":"اَلْمُلُوكِ ٱلثَّانِي","chapters":25},{"code":"1CH","name":"أَخْبَارِ ٱلْأَيَّامِ ٱلْأَوَّلُ","chapters":29},{"code":"2CH","name":"أَخْبَارِ ٱلْأَيَّامِ ٱلثَّانِي","chapters":36},{"code":"EZR","name":"عَزْرَا","chapters":10},{"code":"NEH","name":"نَحَمْيَا","chapters":13},{"code":"EST","name":"أَسْتِير","chapters":10},{"code":"JOB","name":"أَيُّوبَ","chapters":42},{"code":"PSA","name":"اَلْمَزَامِيرُ","chapters":150},{"code":"PRO","name":"أَمْثَالٌ","chapters":31},{"code":"ECC","name":"اَلْجَامِعَةِ","chapters":12},{"code":"SNG","name":"نَشِيدُ ٱلْأَنْشَادِ","chapters":8},{"code":"ISA","name":"إِشَعْيَاءَ","chapters":66},{"code":"JER","name":"إِرْمِيَا","chapters":52},{"code":"LAM","name":"مَرَاثِي إِرْمِيَا","chapters":5},{"code":"EZK","name":"حِزْقِيَال","chapters":48},{"code":"DAN","name":"دَانِيآل","chapters":12},{"code":"HOS","name":"هُوشَع","chapters":14},{"code":"JOL","name":"يُوئِيل","chapters":3},{"code":"AMO","name":"عَامُوس","chapters":9},{"code":"OBA","name":"عُوبَدْيَا","chapters":1},{"code":"JON","name":"يُونَان","chapters":4},{"code":"MIC","name":"مِيخَا","chapters":7},{"code":"NAM","name":"نَاحُوم","chapters":3},{"code":"HAB","name":"حَبَقُّوق","chapters":3},{"code":"ZEP","name":"صَفَنْيَا","chapters":3},{"code":"HAG","name":"حَجَّي","chapters":2},{"code":"ZEC","name":"زَكَريَّا","chapters":14},{"code":"MAL","name":"مَلَاخِي","chapters":4},{"code":"MAT","name":"إِنْجِيلُ مَتَّى","chapters":28},{"code":"MRK","name":"إِنْجِيلُ مَرْقُسَ","chapters":16},{"code":"LUK","name":"إِنْجِيلُ لُوقَا","chapters":24},{"code":"JHN","name":"إِنْجِيلُ يُوحَنَّا","chapters":21},{"code":"ACT","name":"أَعْمَالُ ٱلرُّسُلِ","chapters":28},{"code":"ROM","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى أَهْلِ رُومِيَةَ","chapters":16},{"code":"1CO","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلأُولَى إِلَى أَهْلِ كُورِنْثُوسَ","chapters":16},{"code":"2CO","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلثَّانِيةُ إِلَى أَهْلِ كُورِنْثُوسَ","chapters":13},{"code":"GAL","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى أَهْلِ غَلَاطِيَّةَ","chapters":6},{"code":"EPH","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى أَهْلِ أَفَسُسَ","chapters":6},{"code":"PHP","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى أَهْلِ فِيلِبِّي","chapters":4},{"code":"COL","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى أَهْلِ كُولُوسِّي","chapters":4},{"code":"1TH","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلأُولَى إِلَى أَهْلِ تَسَالُونِيكِي","chapters":5},{"code":"2TH","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلثَّانِيةُ إِلَى أَهْلِ تَسَالُونِيكِي","chapters":3},{"code":"1TI","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلْأُولَى إِلَى تِيمُوثَاوُسَ","chapters":6},{"code":"2TI","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ ٱلثَّانِيةُ إِلَى تِيمُوثَاوُسَ","chapters":4},{"code":"TIT","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى تِيطُسَ","chapters":3},{"code":"PHM","name":"رِسَالَةُ بُولُسَ ٱلرَّسُولِ إِلَى فِلِيمُونَ","chapters":1},{"code":"HEB","name":"اَلرِّسَالَةُ إِلَى ٱلْعِبْرَانِيِّينَ","chapters":13},{"code":"JAS","name":"رِسَالَةُ يَعْقُوبَ","chapters":5},{"code":"1PE","name":"رِسَالَةُ بُطْرُسَ ٱلرَّسُولِ ٱلْأُولَى","chapters":5},{"code":"2PE","name":"رِسَالَةُ بُطْرُسَ ٱلرَّسُولِ ٱلثَّانِيَةُ","chapters":3},{"code":"1JN","name":"رِسَالَةُ يُوحَنَّا ٱلرَّسُولِ ٱلْأُولَى","chapters":5},{"code":"2JN","name":"رِسَالَةُ يُوحَنَّا ٱلرَّسُولِ ٱلثَّانِيَةُ","chapters":1},{"code":"3JN","name":"رِسَالَةُ يُوحَنَّا ٱلرَّسُولِ ٱلثَّالِثَةُ","chapters":1},{"code":"JUD","name":"رِسَالَةُ يَهُوذَا","chapters":1},{"code":"REV","name":"رُؤْيَا يُوحَنَّا ٱللَّاهُوتِيِّ","chapters":22}];
async function fetchJsonRetry(url){
 let lastErr=null;
 for(let attempt=0;attempt<3;attempt++){
  const c=typeof AbortController!=="undefined"?new AbortController():null;
  const timer=c?setTimeout(()=>c.abort(),15000):null;
  try{
   const r=await fetch(url,c?{signal:c.signal}:undefined);
   if(!r.ok)throw new Error("تعذّر تحميل بيانات الكتاب المقدس (رمز "+r.status+"). تحقق من الإنترنت ثم أعد المحاولة.");
   return await r.json();
  }catch(e){
   lastErr=(e&&e.name==="AbortError")?new Error("انتهت مهلة تحميل البيانات؛ تحقق من الإنترنت ثم أعد المحاولة."):e;
   if(attempt<2)await new Promise(res=>setTimeout(res,350*(attempt+1)));
  }finally{if(timer)clearTimeout(timer);}
 }
 throw lastErr||new Error("تعذّر تحميل بيانات الكتاب المقدس؛ تحقق من الإنترنت ثم أعد المحاولة.");
}
async function loadBooks(){
 if(books.length)return books;
 try{const data=await fetchJsonRetry("bible/books.json");
  if(Array.isArray(data)&&data.length){books=data;return books;}
  throw new Error("قائمة أسفار فارغة");
 }catch(e){books=JSON.parse(JSON.stringify(BOOKS_FALLBACK));return books;}
}
async function loadBook(code){
 if(bookCache[code])return bookCache[code];
 const data=await fetchJsonRetry("bible/"+code+".json");
 if(!Array.isArray(data)||!data.length)throw new Error("بيانات سفر "+code+" غير متاحة");
 bookCache[code]=data;return bookCache[code];
}
function shortName(b){return b.name.replace(/[ً-ٰٟٱ]/g,m=>m==="ٱ"?"ا":"").replace(/^رسالة بولس الرسول إلى أهل /,"").replace(/^رسالة بولس الرسول الثانية إلى أهل /,"2 ").replace(/^رسالة بولس الرسول الأولى إلى أهل /,"1 ");}
async function versesOf(code,ch,from,to){const b=await loadBook(code);const c=b[ch-1]||[];return c.slice(from-1,to);}
async function refText(code,ch,v){try{const b=await loadBook(code);return (b[ch-1]||[])[v-1]||"";}catch(e){return "";}}
function bookByCode(code){return books.find(b=>b.code===code);}
function verseRange(from,to){from=+from;to=+to;return (!to||to<=from)?String(from):from+"-"+to;}
function refOf(name,ch,from,to){return name+" "+ch+": "+verseRange(from,to);}
window.verseRange=verseRange;window.refOf=refOf;

async function render(){
 const app=$("#app");
 try{return await renderInner(app);}
 catch(e){
  console.warn(e);
  app.innerHTML=`<div class="card" role="alert"><h2>تعذّر فتح الشاشة</h2>
  <p>${esc(e&&e.message?e.message:"حدث خطأ غير متوقع أثناء الفتح.")}</p>
  <p class="mut">بياناتك المحفوظة على هاتفك لم تُمس. جرّب إعادة المحاولة، وإن تكرر الخطأ أعد فتح التطبيق.</p>
  <button class="primary" id="renderRetry">إعادة المحاولة</button>
  <button id="renderHome">العودة إلى الرئيسية</button></div>`;
  const r=$("#renderRetry"),h=$("#renderHome");
  if(r)r.onclick=()=>render();
  if(h)h.onclick=()=>{state.view="home";render();};
 }
}
async function renderInner(app){
 if(state.view==="home") return renderHome(app);
 if(state.view==="preview") return renderPreview(app);
 if(state.view==="file") return renderFile(app);
 if(state.view==="study") return renderStudy(app);
 if(state.view==="books") return renderBooks(app);
 if(state.view==="bookStudy") return renderBookStudy(app);
 if(state.view==="passage") return renderPassagePicker(app);
 if(state.view==="passageStudy") return renderPassageStudy(app);
 if(state.view==="topics") return renderTopics(app);
 if(state.view==="timeline") return renderTimeline(app);
 if(state.view==="places") return renderPlaces(app);
 if(state.view==="lexicon") return renderLexicon(app);
}
async function renderHome(app){
 await loadBooks();
 const opts=books.map(b=>`<option value="${b.code}">${esc(shortName(b))}</option>`).join("");
 app.innerHTML=`
 <div style="text-align:center">
  <div class="verse" style="font-size:26px">«سِرَاجٌ لِرِجْلِي كَلَامُكَ وَنُورٌ لِسَبِيلِي»</div>
  <div class="mut">المزمور 119: 105 — فاندايك</div>
  <h1>مساعد بناء العظات</h1>
  <div class="mut">بناء عظة بالسجع + بحث ودراسة: سياق وخلفية ونقاط رئيسية</div>
 </div>
 ${mainNav("home")}
 <div class="fontbar"><button id="fontDown">أ-</button><button id="fontUp">أ+</button></div>
 <div class="card">
  <h2>حدّد نص العظة</h2>
  <label>السفر</label><select id="book">${opts}</select>
  <div class="row">
   <div><label>الإصحاح</label><select id="chapter"></select></div>
   <div><label>من آية</label><input id="from" type="number" min="1" value="8"></div>
   <div><label>إلى آية</label><input id="to" type="number" min="1" value="11"></div>
  </div>
  <label>المناسبة (اختياري)</label>
  <select id="occasion"><option>بدون مناسبة محددة</option><option>عظة أحد عادية</option><option>عيد الميلاد</option><option>عيد القيامة</option><option>جنازة / تعزية</option><option>اجتماع صلاة</option><option>اجتماع شباب</option><option>مؤتمر خدام</option></select>
  <label>تركيز تريده في العظة (اختياري)</label>
  <input id="focus" placeholder="مثال: الرجاء في وقت الخوف">
  <div style="margin-top:14px">
   <button class="primary" id="make">جهّز ملف العظة</button>
   <button id="preview">معاينة النص</button>
  </div>
  <div id="msg" class="mut"></div>
 </div>
 <h2>ملفات عظات محفوظة</h2><input id="fileSearch" placeholder="ابحث في ملفاتك بالسفر أو العنوان أو التركيز...">
 <div id="saved">${files.map(f=>`<button class="filebtn" data-open="${f.id}">${esc(f.bookName)} ${f.chapter}: ${verseRange(f.from,f.to)} — ${esc((f.edited&&f.edited.title)||(f.titles&&f.titles[f.chosenTitle])||"")}</button>`).join("")||'<p class="mut">لا ملفات بعد.</p>'}</div>
 <div class="card">
  <h3>نسخ احتياطي</h3>
  <button id="export">تصدير ملفاتي JSON</button>
  <label style="display:inline-block"><button id="importBtn" type="button">استيراد JSON</button></label>
  <input id="importFile" type="file" accept=".json,application/json" style="display:none">
 </div>
 ${offlineCardHtml()}
 <div class="card">
  <h3>توليد أعمق بمفتاح ذكاء اصطناعي (اختياري)</h3>
  <p class="mut">التطبيق يعمل كاملاً بلا مفتاح بقوالب ذكية من النص نفسه. إن أردت توليداً أعمق، ضع مفتاحك الخاص هنا؛ يُحفظ على هاتفك فقط ولا يغادره إلا إلى مزوّد الخدمة الذي تختاره. لا ترسل مفتاحك لأحد في المحادثات.</p>
  <label>رابط الخدمة (متوافق مع OpenAI)</label><input id="aiUrl" placeholder="https://api.openai.com/v1/chat/completions">
  <label>الموديل</label><input id="aiModel" placeholder="gpt-4o-mini">
  <label>المفتاح</label><input id="aiKey" type="password" placeholder="sk-...">
  <button id="aiSave">حفظ على هاتفي</button> <button id="aiClear" class="danger">حذف المفتاح</button>
  <div id="aiMsg" class="mut"></div>
 </div>`;
 wireNav(); wireOffline();
 const fs0=+localStorage.getItem("sermon-font")||19;if(document.body)document.body.style.fontSize=fs0+"px";
 $("#fontUp").onclick=()=>{const n=Math.min(26,(+localStorage.getItem("sermon-font")||19)+1);localStorage.setItem("sermon-font",n);if(document.body)document.body.style.fontSize=n+"px";};
 $("#fontDown").onclick=()=>{const n=Math.max(16,(+localStorage.getItem("sermon-font")||19)-1);localStorage.setItem("sermon-font",n);if(document.body)document.body.style.fontSize=n+"px";};
 const bookSel=$("#book"), chSel=$("#chapter");
 bookSel.value="ROM";
 function fillCh(){const b=bookByCode(bookSel.value);chSel.innerHTML=Array.from({length:b.chapters},(_,i)=>`<option>${i+1}</option>`).join("");}
 fillCh(); chSel.value="10";
 bookSel.onchange=fillCh;
 function sel(){return{code:bookSel.value,ch:+chSel.value,from:+$("#from").value,to:+$("#to").value,occasion:$("#occasion").value,focus:$("#focus").value.trim()};}
 async function valid(s){
  let b;try{b=await loadBook(s.code);}
  catch(e){$("#msg").textContent="تعذّر جلب بيانات هذا السفر الآن (اتصال ضعيف أو بيانات غير محمّلة بعد). جرّب مرة ثانية باتصال جيد، أو افتح «التحميل دون إنترنت» من الرئيسية مرة واحدة حتى تُحفظ بيانات الكتاب على هاتفك.";return false;}
  const n=(b[s.ch-1]||[]).length;
  if(s.from<1||s.to<s.from||s.to>n){$("#msg").textContent=`تنبيه: إصحاح ${s.ch} فيه ${n} آية؛ صحّح أرقام الآيات.`;return false;}return true;}
 $("#preview").onclick=async()=>{const s=sel();$("#msg").textContent="جارٍ جلب آيات النص…";
  if(await valid(s)){$("#msg").textContent="";state.preview=s;state.view="preview";render();}};
 $("#make").onclick=async()=>{const s=sel();$("#msg").textContent="جارٍ جلب آيات النص…";if(!(await valid(s)))return;
  const makeBtn=$("#make");makeBtn.disabled=true;
  $("#msg").innerHTML='جارٍ تجهيز ملف العظة… <button type="button" id="genCancel">إلغاء التوليد</button>';
  const cb=$("#genCancel");if(cb)cb.onclick=()=>{window.__genUserCancel=true;cancelGeneration();};
  try{const f=await generateFile(s);if(!files.some(x=>x.id===f.id))files.unshift(f);saveFiles();const _m=$("#msg");if(_m)_m.textContent="";makeBtn.disabled=false;state.fileId=f.id;state.tab="structure";state.view="file";render();}
  catch(e){const m=$("#msg");if(m)m.textContent=e.message||"تعذّر التوليد؛ أعد المحاولة.";makeBtn.disabled=false;}};
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{state.fileId=b.dataset.open;state.tab="structure";state.view="file";render();});
 $("#export").onclick=()=>{if(window.__features&&window.__features.backupScreen){window.__features.backupScreen();return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({files:files,deleted:tombstones()},null,1)],{type:"application/json"}));a.download="ملفات-عظاتي.json";a.click();};
 $("#importBtn").onclick=()=>$("#importFile").click();
 $("#importFile").onchange=async e=>{try{const raw=JSON.parse(await e.target.files[0].text());
  const inc=Array.isArray(raw)?raw:(raw&&Array.isArray(raw.files)?raw.files:null); if(!inc)throw 0;
  if(raw&&Array.isArray(raw.deleted))raw.deleted.forEach(addTombstone);
  const tomb=new Set(tombstones());let added=0,skipped=0;
  for(const f of inc){if(!f||!f.id||tomb.has(f.id)||files.some(x=>x.id===f.id)){skipped++;continue;}files.push(f);added++;}
  files=files.filter(x=>!tomb.has(x.id));saveFiles();
  toast(`تم الدمج: أُضيف ${added} ملفاً، وتُرك ${skipped} (موجود أو محذوف) دون حذف أي ملف حالي`);render();
 }catch(_){toast("ملف غير صالح");}};
 const fsrch=$("#fileSearch"); if(fsrch)fsrch.oninput=e=>{const q=norm(e.target.value);document.querySelectorAll("[data-open]").forEach(b=>{const f=files.find(x=>x.id===b.dataset.open);b.style.display=!q||norm(JSON.stringify(f)).includes(q)?"":"none";});};
 const ai=JSON.parse(localStorage.getItem(LS_AI)||"{}");
 $("#aiUrl").value=ai.url||"";$("#aiModel").value=ai.model||"";$("#aiKey").value=ai.key||"";
 $("#aiSave").onclick=()=>{localStorage.setItem(LS_AI,JSON.stringify({url:$("#aiUrl").value.trim(),model:$("#aiModel").value.trim(),key:$("#aiKey").value.trim()}));$("#aiMsg").textContent="حُفظ على هاتفك فقط.";};
 $("#aiClear").onclick=()=>{localStorage.removeItem(LS_AI);$("#aiKey").value="";$("#aiMsg").textContent="حُذف المفتاح من هاتفك.";};
}
async function renderPreview(app){
 const s=state.preview,b=bookByCode(s.code),vs=await versesOf(s.code,s.ch,s.from,s.to);
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>
 <h2>النص — ${esc(shortName(b))} ${s.ch}: ${verseRange(s.from,s.to)} (فاندايك)</h2>
 <div class="card">${vs.map((v,i)=>`<p class="verse"><b class="gold">${s.from+i}</b> ${esc(v)}</p>`).join("")}
 <p class="mut">(${esc(shortName(b))} ${s.ch}: ${verseRange(s.from,s.to)})</p></div>
 <button class="primary" id="make">جهّز ملف العظة من هذا النص</button>`;
 $("#back").onclick=()=>{state.view="home";render();};
 $("#make").onclick=async()=>{const btn=$("#make");btn.disabled=true;btn.textContent="جارٍ تجهيز ملف العظة…";
  try{const f=await generateFile(s);if(!files.some(x=>x.id===f.id))files.unshift(f);saveFiles();btn.disabled=false;btn.textContent="جهّز ملف العظة من هذا النص";state.fileId=f.id;state.tab="structure";state.view="file";render();}
  catch(e){btn.disabled=false;btn.textContent="جهّز ملف العظة من هذا النص";
   app.insertAdjacentHTML("beforeend",'<p class="warn">تعذّر تجهيز ملف العظة: '+esc(e.message||e)+' — جرّب مرة ثانية باتصال جيد أو بعد «التحميل دون إنترنت».</p>');}};
}
const TABS=[["structure","هيكل العظة"],["delivery","فن الإلقاء"],["text","النص والترجمات"],["context","الأرضية والسياق"],["refs","الشواهد"],["commentary","التفاسير"],["original","اللغات الأصلية"],["maps","الخرائط"]];
async function renderFile(app){
 const f=files.find(x=>x.id===state.fileId); if(!f){state.view="home";return render();}
 await loadBooks();
 let body="";
 if(state.tab==="structure") body=await tabStructure(f);
 else if(state.tab==="delivery") body=tabDelivery(f);
 else if(state.tab==="text") body=await tabText(f);
 else if(state.tab==="context") body=tabContext(f);
 else if(state.tab==="refs") body=await tabRefs(f);
 else if(state.tab==="commentary") body=tabCommentary(f);
 else if(state.tab==="original") body=await tabOriginal(f);
 else if(state.tab==="maps") body=tabMaps(f);
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>
 <div class="title-big">${esc((f.edited&&f.edited.title)||(f.titles&&f.titles[f.chosenTitle])||"")}</div>
 <p style="text-align:center" class="mut">${esc(f.bookName)} ${f.chapter}: ${verseRange(f.from,f.to)} — فاندايك${f.occasion?" · "+esc(f.occasion):""}${f.focus?" · تركيز: "+esc(f.focus):""}</p>
 <button class="danger" id="del">حذف الملف</button> <button id="dup">تكرار الملف</button> <button id="copyFile">نسخ الملف كاملاً</button>
 <div class="tabs">${TABS.map(([k,n])=>`<button data-tab="${k}" class="${state.tab===k?"on":""}">${n}</button>`).join("")}</div>
 ${body}
 <div class="card"><h2>ملاحظاتي على العظة</h2>
 <textarea id="notes" rows="4" placeholder="اكتب ملاحظاتك وتعديلاتك هنا...">${esc(f.notes||"")}</textarea>
 <button class="primary" id="saveNotes">حفظ الملاحظات</button>
 <button id="copyAll">نسخ هيكل العظة كاملاً</button></div>`;
 $("#back").onclick=()=>{state.view="home";render();};
 $("#del").onclick=()=>{if(confirm("حذف هذا الملف نهائياً؟ لن يعود بعد التحديث أو الاستيراد.")){addTombstone(f.id);files=files.filter(x=>x.id!==f.id);saveFiles();state.view="home";render();toast("حُذف الملف ولن يعود");}};
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;render();window.scrollTo(0,0);});
 $("#saveNotes").onclick=()=>{f.notes=$("#notes").value;saveFiles();toast("حُفظت الملاحظات");};
 $("#copyAll").onclick=async()=>{await navigator.clipboard.writeText(structureText(f));toast("نُسخ هيكل العظة كاملاً");};
 document.querySelectorAll("[data-title]").forEach(el=>el.onclick=()=>{f.chosenTitle=+el.dataset.title;saveFiles();render();});
 document.querySelectorAll("[data-intro]").forEach(el=>el.onclick=()=>{f.chosenIntro=+el.dataset.intro;saveFiles();render();});
 wireStudyLinks(app); wireOriginal(app);
 const ckKey="sermon-check-"+f.id;let ck=[];try{ck=JSON.parse(localStorage.getItem(ckKey)||"[]");}catch(e){}
 app.querySelectorAll("[data-check]").forEach(c=>{c.checked=!!ck[+c.dataset.check];c.onchange=()=>{ck[+c.dataset.check]=c.checked;localStorage.setItem(ckKey,JSON.stringify(ck));};});
 const tb=$("#timerBtn");if(tb){let t0=null,iv=null;tb.onclick=()=>{if(iv){clearInterval(iv);iv=null;tb.textContent="ابدأ المؤقّت";return;}t0=Date.now();tb.textContent="أوقف المؤقّت";iv=setInterval(()=>{const sec=Math.floor((Date.now()-t0)/1000);const o=$("#timerOut");if(!o){clearInterval(iv);return;}o.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");},500);};}
 const dup=$("#dup"); if(dup)dup.onclick=()=>{const c=JSON.parse(JSON.stringify(f));c.id="f"+Date.now();files.unshift(c);saveFiles();toast("كُرّر الملف");render();};
 const cf=$("#copyFile"); if(cf)cf.onclick=async()=>{await navigator.clipboard.writeText(await fullFileText(f));toast("نُسخ الملف كاملاً");};
 const nt=$("#notes"); if(nt)nt.oninput=()=>{f.notes=nt.value;saveFiles();};
}
function axisTitleHtml(t){const parts=t.split(" ");const last=parts.pop();return esc(parts.join(" "))+' <span class="gold">'+esc(last)+"</span>";}
async function tabStructure(f){
 const _vs=await versesOf(f.book,f.chapter,f.from,f.to);
 return `<div class="card"><h2>عناوين مقترحة بالسجع</h2>
 <p class="mut">كل عنوان قصير سلس على وزن وقافية، ليرسخ في ذهن السامع. اختر واحداً:</p>
 ${f.titles.map((t,i)=>`<div class="opt ${i===f.chosenTitle?"sel":""}" data-title="${i}"><span class="dot"></span><span style="color:var(--red);font-weight:700">${esc(t)}</span></div>`).join("")}</div>
 <div class="card"><h2>مقدمات مقترحة</h2>
 ${f.intros.map((t,i)=>`<div class="opt ${i===f.chosenIntro?"sel":""}" data-intro="${i}"><span class="dot"></span><span>${esc(t)}</span></div>`).join("")}</div>
 <div class="card"><h2>الفكرة المحورية</h2><p style="font-size:21px">${esc(f.central)}</p></div>
 <div class="card"><h2>المحاور الرئيسية</h2>
 <p class="mut">محاور قصيرة على وزن واحد وقافية واحدة، تُقال كسلسلة واحدة ويربطها السامع بكلمتها المفتاحية.</p>
 ${f.axes.map((a,i)=>`<h3 class="axis-title">${i+1}. ${axisTitleHtml(a.title)} <span class="verse" style="font-size:18px">(${esc(a.ref)})</span></h3>
 <p>${esc(a.body)}</p><p><b class="gold">التطبيق:</b> ${esc(a.app)}</p>`).join("")}</div>
 <div class="card"><h2>الخاتمة والدعوة</h2><p>${esc(f.conclusion)}</p></div>
 <div class="card"><h2>خيط الترابط بين المحاور</h2>
 <p>المحاور الثلاثة سلسلة واحدة على قافية واحدة: ${f.axes.map(x=>`<span class="gold">${esc(x.title)}</span>`).join(" ← ")}. ابدأ من النص، وانتقل بجملة رابطة، واختم كل محور بتطبيقه قبل الانتقال، فلا يشعر السامع بقفزات.</p>
 <h3>أمثلة وتطبيقات موسعة</h3>
 ${f.axes.map((x,i)=>`<p><b class="gold">المحور ${i+1}:</b> مثال من الحياة اليومية يقرّب الفكرة (بيت، عمل، كنيسة)، ثم تطبيق محدد: ${esc(x.app)}</p>`).join("")}
 <h3>أسئلة للمناقشة بعد العظة</h3>
 <p>1. أي محور لمسك أكثر، ولماذا؟ 2. ما خطوتك العملية هذا الأسبوع؟ 3. مع من تشارك كلمة اليوم؟</p>
 ${illustrationsHtml(_vs.join(" ")+" "+(f.focus||""))}
 ${questionsHtml()}
 <h3>مخطط آية بآية قبل الوعظ</h3>
 ${_vs.map((v,i)=>`<p><b class="gold">آية ${f.from+i}:</b> <span class="verse">${esc(v)}</span><br><span class="mut">اسأل: ما الفكرة؟ ما الكلمة المفتاحية؟ ما التطبيق؟ ثم اربطها بالمحور الذي تنتمي إليه.</span></p>`).join("")}
 </div>`;
}
function structureText(f){
 // ملف محفوظ قديم/مستورد قد تنقصه حقول؛ لا يجوز أن يمنع ذلك فتح الشاشات.
 f=f||{};
 const e=f.edited||{};
 const title=e.title||(f.titles&&f.titles[f.chosenTitle])||"";
 const intro=e.intro||(f.intros&&f.intros[f.chosenIntro])||"";
 const axes=(e.axes&&e.axes.length?e.axes:(f.axes||[])).filter(Boolean);
 return [title,`${f.bookName||f.book||""} ${f.chapter||""}: ${verseRange(f.from,f.to)} — فاندايك`,"",
 "المقدمة:",intro,"","الفكرة المحورية:",e.central||f.central||"","",
 ...axes.flatMap((a,i)=>[`${i+1}. ${a.title||""} (${a.ref||""})`,a.body||"","التطبيق: "+(a.app||""),""]),
 "الخاتمة والدعوة:",e.conclusion||f.conclusion||"",e.prayer||""].join("\n");
}
function tabDelivery(f){const d=f.delivery||{};
 return `<div class="card"><h2>فن الوعظ والإلقاء</h2>
 <h3>لازمة مسجوعة تتكرر بعد كل محور</h3><p class="gold" style="font-size:22px">${esc(d.refrain||"")}</p>
 <h3>جمل انتقال بين المحاور</h3>${(d.transitions||[]).map(t=>`<p>• ${esc(t)}</p>`).join("")}
 <h3>الصوت والإيقاع والوقفات</h3><p>${esc(d.voice||"")}</p>
 <h3>خطة التوقيت</h3><p>${esc(d.timing||"")}</p>
 <h3>مزالق تُتجنب</h3><p>${esc(d.pitfalls||"")}</p>
 <h3>لحفظ المحاور</h3><p>قُل عناوين المحاور كسلسلة واحدة بصوت عالٍ ثلاث مرات، واربط كل محور بكلمته الذهبية الأخيرة؛ فالقافية تحملك من محور إلى الذي يليه دون ورقة.</p>
 <h3>تدريب قبل الوعظ</h3>
 <p>• اقرأ النص بصوت عالٍ ثلاث مرات بوقفات عند علامات الترقيم. • سجّل صوتك بهاتفك واستمع لسرعتك ووضوح مخارجك. • تدرّب على الانتقالات بين المحاور حتى تخرج بلا ورقة. • صلِّ بالنص قبل أن تعظ به.</p>
 <h3>علامات الوقف في النص</h3>
 <p>قف وقفة قصيرة بعد كل آية محورية، ووقفة أطول بعد سؤال بلاغي، وانظر في عيون السامعين قبل الجملة المفتاحية. الصمت المدروس جزء من الوعظ.</p>
 <h3>جدول توقيت مقترح (30 دقيقة)</h3>
 <table class="cmp"><tr><th>الجزء</th><th>الوقت</th></tr>
 <tr><td>مقدمة</td><td>4 دقائق</td></tr><tr><td>قراءة النص</td><td>دقيقتان</td></tr>
 <tr><td>كل محور من الثلاثة</td><td>6 دقائق</td></tr><tr><td>خاتمة ودعوة وصلاة</td><td>6 دقائق</td></tr></table>
 <h3>قائمة تحقق الإلقاء</h3>
 <div id="checklist">${(typeof DELIVERY_CHECKLIST!=="undefined"?DELIVERY_CHECKLIST:[]).map((c,i)=>`<label style="display:block;color:var(--txt)"><input type="checkbox" data-check="${i}" style="width:auto"> ${esc(c)}</label>`).join("")}</div>
 <h3>مؤقّت تدريب</h3><p class="mut">تدرّب على الإلقاء بصوت عالٍ وراقب وقتك؛ الهدف نحو 30 دقيقة.</p>
 <button id="timerBtn">ابدأ المؤقّت</button> <span class="gold" id="timerOut">00:00</span></div>`;
}
async function tabText(f){
 const vs=await versesOf(f.book,f.chapter,f.from,f.to);
 const data=await loadBook(f.book),chArr=data[f.chapter-1]||[];
 const before=chArr.slice(Math.max(0,f.from-4),f.from-1),after=chArr.slice(f.to,f.to+3);
 return `<div class="card"><h2>النص — ${esc(f.bookName)} ${f.chapter}: ${verseRange(f.from,f.to)} (فاندايك)</h2>
 ${vs.map((v,i)=>`<p class="verse"><b class="gold">${f.from+i}</b> ${esc(v)}</p>`).join("")}
 <p class="mut">(${esc(f.bookName)} ${f.chapter}: ${verseRange(f.from,f.to)})</p>
 ${before.length?`<h3>السياق القريب: ما يسبق</h3>${before.map((v,i)=>`<p class="verse"><b class="gold">${f.from-before.length+i}</b> ${esc(v)}</p>`).join("")}`:""}
 ${after.length?`<h3>السياق القريب: ما يلي</h3>${after.map((v,i)=>`<p class="verse"><b class="gold">${f.to+1+i}</b> ${esc(v)}</p>`).join("")}`:""}
 ${textAnalysisHtml(vs,f.from)}
 <h3>ملاحظات نصية وترجمية</h3>
 <p>نص فاندايك مبني أساساً على النص المستلم (Textus Receptus) في العهد الجديد؛ قد تختلف ترجمات حديثة مبنية على نستله-ألاند في مواضع محدودة. عند بناء نقطة على كلمة، قارن النص الأصلي وملاحظات الترجمة، ولا تبنِ عقيدة على قراءة مختلف فيها وحدها.</p>
 <h3>ترجمات مساعدة</h3>
 <p>النص أعلاه حرفياً من ترجمة فاندايك (مشاع عام). ترجمتا «العربية المبسطة» و«كتاب الحياة» محميتان بحقوق نشر، فلا تُدمج نصوصهما هنا؛ اقرأهما من مصدرهما الرسمي للمقارنة، وأي صياغة مبسطة في هذا التطبيق هي شرح من عندنا لا نص الترجمة.</p></div>`;
}
function tabContext(f){const c=f.context||{};
 const rows=[["الكاتب",c.author],["المخاطَبون",c.audience],["الزمان والمكان",c.timeplace],["السياق القريب: ما يسبق النص",c.before],["السياق القريب: ما يليه",c.after],["الخلفية التاريخية",c.background]];
 return mainPointsHtml(f.book)
 +`<div class="card"><h2>الأرضية التمهيدية وسياق النص</h2>${rows.map(([k,v])=>v?`<h3>${k}</h3><p>${esc(v)}</p>`:"").join("")}</div>`
 +contextRichHtml(f.book)
 +`<div class="card"><h2>دراسة السفر الكاملة</h2><button data-book="${f.book}">افتح دراسة خلفية سفر ${esc(f.bookName)} كاملة</button></div>`;
}
async function tabRefs(f){
 let out=`<div class="card"><h2>شواهد مرتبطة بالنص</h2><p class="mut">آيات تشرح النص وتكمله، بنصها الحرفي من فاندايك.</p>`;
 for(const r of f.refs||[]){
  const b=bookByCode(r.code);const name=b?shortName(b):r.code;
  out+=`<h3>${esc(name)} ${r.ch}: ${r.v}</h3><p class="verse">${esc(await refText(r.code,r.ch,r.v))}</p>
  <p><b class="gold">علاقته بالنص:</b> ${esc(r.note||"شاهد يشرح موضوع النص ويكمله من موضع آخر في الكتاب؛ قارن سياقه قبل الاستشهاد به.")}</p>
  <button data-passage="${r.code}|${r.ch}|${r.v}|${r.v}">ادرس هذا الشاهد معمقاً</button>`;
 }
 const vs=await versesOf(f.book,f.chapter,f.from,f.to),plain=norm(vs.join(" "));
 const extra=[];const seen2=new Set((f.refs||[]).map(r=>r.code+r.ch+":"+r.v));
 const allKeyRefs=KEY_REFS.concat(typeof KEY_REFS_EXTRA!=="undefined"?KEY_REFS_EXTRA:[]);
 for(const [k,list] of allKeyRefs)if(plain.includes(norm(k)))for(const [code,ch,v] of list){
  const id=code+ch+":"+v;if(!seen2.has(id)&&!(code===f.book&&ch===f.chapter)){seen2.add(id);extra.push({code,ch,v,note:"مرتبط بكلمة «"+k+"» في النص"});}}
 if(extra.length){out+=`<h3>شواهد إضافية من كلمات النص</h3>`;
  for(const r of extra.slice(0,10)){const b=bookByCode(r.code);
   out+=`<h3>${esc(b?shortName(b):r.code)} ${r.ch}: ${r.v} <span class="mut">(${esc(r.note)})</span></h3>
   <p class="verse">${esc(await refText(r.code,r.ch,r.v))}</p>
   <button data-passage="${r.code}|${r.ch}|${r.v}|${r.v}">ادرس هذا الشاهد معمقاً</button>`;}}
 return out+"</div>";
}
function tabCommentary(f){
 return `<div class="card"><h2>تفاسير موثوقة</h2><p class="mut">المفسرون المعتمدون: ${APPROVED_COMMENTATORS.join("، ")}. ملخصات بتصرف مع ذكر الاسم والمصدر دائماً، لا اقتباسات حرفية؛ النص الكتابي هو الأساس والتفسير خادم له.</p>
 ${(f.commentaries||[]).map(c=>`<h3>${esc(c.name)}</h3><small class="src">${esc(c.source)}</small><p>${esc(c.text)}</p>`).join("")}
 <h3>مقارنة بين المعتمدين السبعة</h3>${commentaryCompareHtml()}
 ${typeof COMMENTARY_WORKSHEET!=="undefined"?`<h3>ورقة عمل: أسئلة تسألها لكل مفسر</h3><table class="cmp"><tr><th>المفسر</th><th>سؤالك لشرحه</th><th>يمتاز / احذر</th></tr>${COMMENTARY_WORKSHEET.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>
 <p class="mut">لا تنقل شرحاً حرفياً إلى عظتك؛ افهم، قارن بالنص، ثم عبّر بصوتك. اتفاق مفسرين من مدارس مختلفة على معنى يقوّيه، واختلافهم ينبّهك لموضع يحتاج حذراً.</p>`:""}</div>`;
}
async function tabOriginal(f){
 const words=await matchWords(f.book,f.chapter,f.from,f.to);
 if(words.length>=6)return originalHtml(words,f.from,f.to);
 const legacy=(f.original||[]).map(o=>({form:o.word,lemma:o.word,tr:o.translit,pron:"",strong:o.strong,lang:o.lang,root:o.word,morph:"",meaning:o.meaning,range:"",occ:o.occ,bg:"",ctx:"",use:o.use||"",warn:"",ar:"",verses:[],v:0}));
 return originalHtml(words.concat(legacy),f.from,f.to);
}
function tabMaps(f){const m=f.maps||{};
 return `<div class="card"><h2>الخريطة الزمنية</h2><div class="tl">
 ${(m.timeline||[]).map(t=>`<div><b>${esc(t[0])}</b><br>${esc(t[1])}<br><span class="mut">${esc(t[2]||"")}</span></div>`).join("")}</div></div>
 <div class="card"><h2>الخريطة الجغرافية</h2>
 ${svgMap((m.places||[]).map(p=>[p[0]]))}
 ${(m.places||[]).map((p,i)=>`<h3>${i+1}. ${esc(p[0])}</h3><p>${esc(p[1])}</p>`).join("")}
 <h3>مسافات تقريبية تفيد التصور</h3>
 <p>أورشليم إلى بيت لحم نحو 8 كم خطاً مستقيماً؛ أورشليم إلى أريحا نحو 23 كم خطاً مستقيماً ونزولاً حاداً والطريق أطول؛ الناصرة إلى كفرناحوم نحو 32 كم خطاً مستقيماً؛ أورشليم إلى دمشق نحو 217 كم خطاً مستقيماً؛ كورنثوس إلى أثينا نحو 71 كم خطاً مستقيماً ونحو 85 كم بالطريق؛ أفسس إلى كولوسي نحو 169 كم خطاً مستقيماً. مسافات تقريبية للتصور الوعظي لا للملاحة، والطريق الفعلي أطول دائماً.</p></div>`;
}


// ---------- نقاط النص نفسه: مفاهيم تُستخرج من آيات المقطع المختار ----------
// كل مفهوم: [الاسم، الجنس، ألفاظ الورود، عبارة العنوان المتطابقة لغويًا، عنوان المحور، نقطة النص، التطبيق، الوزن]
// العنوان والمحاور لا تُؤخذ من قالب ثابت، بل من مفاهيم وردت فعلًا في آيات هذا النص،
// وكل محور من مفاهيم آياته هو، فتتغير العناوين بتغيّر النص.
const PASSAGE_CONCEPTS=[
["رجاء","m",["رجاء"],"يثبّت القلب","رجاء السماوات الثابت","الرجاء هنا ليس أمنية غامضة، بل ثقة ثابتة بوعد الله المحفوظ","ثبّت قلبك هذا الأسبوع على وعد الله لا على تقلّب الظروف، واذكر هذا الرجاء في صلاتك كل صباح",1.7],
["نعمة","f",["نعمة"],"توقظ الوجدان","نعمةٌ تُخلّص وتُثمر","النعمة عطاء الله المجاني الذي يوقظ الوجدان ويُثمر حياة جديدة، لا أجرًا نستحقه","اقبل نعمة الله بشكر اليوم، ودعها تظهر في كلمة رحمة أو خدمة لشخص قريب",1.5],
["إيمان","m",["ايمان","يؤمن","آمن","مؤمن"],"يُثبّت القلب","إيمانٌ يثق بالوعد","الإيمان ثقة واتكال على الله ووعوده، لا مجرد معرفة ذهنية","ضع ثقتك العملية في وعد الله في أمر واحد يقلقك، وصلِّ به بدل أن تحمله وحدك",1.4],
["محبة","f",["محبت","محبة"],"تُثمر في الخدمة","محبةٌ تخدم الجميع","المحبة في النص باذلة عملية تطلب خير الآخر وتظهر في الخدمة","اختر هذا الأسبوع عمل محبة محددًا لشخص لا ينتظره منك، واعمله بهدوء",1.25],
["خلاص","m",["خلاص","مخلص","يخلص"],"يُحرّر الإنسان","خلاصٌ بالنعمة وحدها","الخلاص نجاة كاملة من الخطية والدينونة بعمل الله لا باستحقاق الإنسان","اشكر الله على خلاصه، وشارك خبره مع شخص يحتاج أن يسمعه",1.35],
["سلام","m",["سلام"],"يملأ القلب","سلامٌ يحفظ القلب","السلام مصالحة مع الله وطمأنينة قلب وسط الاضطراب","سلّم لله في الصلاة ما يسرق سلامك، واصنع سلامًا مع شخص بينك وبينه توتر",1.25],
["حكمة","f",["حكمة"],"تقود السلوك","حكمةٌ من فوق","الحكمة معرفة مشيئة الله مطبقة في السلوك اليومي، لا معلومات متراكمة","قبل قرارك القادم اسأل: ما مشيئة الله هنا؟ وانتظر واصغِ قبل أن تتحرك",1.3],
["فهم","m",["فهم"],"ينير الطريق","فهمٌ روحيٌّ عميق","الفهم الروحي إدراك لمعنى كلمة الله واتجاهها في الحياة","اقرأ النص مرة أخرى ببطء ودوّن ما فهمته عن الله وعن نفسك",1.15],
["معرفة","f",["معرفة"],"تُنمي الحياة","معرفةٌ تنمو باستمرار","معرفة الله ومشيئته تنمو وتقود إلى سلوك يليق به، لا تقف عند المعلومة","خصّص وقتًا ثابتًا هذا الأسبوع لمعرفة الله من كلمته، ودوّن خطوة طاعة واحدة",1.4],
["مشيئة","f",["مشيئة","مشيئته"],"تُرشد الخطوات","مشيئةٌ تُعرف وتُطاع","مشيئة الله تُعرف من كلمته وتُطاع بفرح، وهي طريق الرضى والنمو","اسأل الله أن يريك مشيئته في أمر محدد، وكن مستعدًا أن تطيع ما يريك إياه",1.3],
["قوة","f",["قوة","قوت"],"تمنح الصبر","قوةٌ للصبر والفرح","قوة الله العاملة في المؤمن تمنحه صبرًا وطول أناة بفرح، لا هروبًا من كل ضيق","اتكل على قوة الله في موقف صعب هذا الأسبوع بدل الاعتماد على طاقتك وحدك",1.45],
["قدرة","f",["قدرة","قادر"],"تعمل في المؤمن","قدرةٌ تعمل فينا","قدرة الله ومجده يعملان في المؤمنين بحسب مشيئته","صلِّ واثقًا أن الله قادر، واترك له النتيجة والتوقيت",1.1],
["صبر","m",["صبر"],"يُكمل العمل","صبرٌ وطول أناة","الصبر وطول الأناة ثمر قوة الله في المؤمن وسط الانتظار والضيق","اصبر هذا الأسبوع على شخص أو ظرف صعب، واطلب من الله طول الأناة بفرح",1.25],
["أناة","f",["اناة"],"تُظهر طول البال","طول أناةٍ بفرح","طول الأناة احتمال هادئ للآخرين والظروف بقوة الله لا بضعف الاستسلام","اختر الهدوء بدل رد الفعل السريع في موقف واحد هذا الأسبوع",1.1],
["فرح","m",["فرح"],"يملأ القلب","فرحٌ وسط الضيق","الفرح في النص ثمر الإيمان والرجاء، لا نتيجة غياب المشاكل","اشكر الله بصوت مسموع على نعمة محددة، وشارك فرحك مع من حولك",1.2],
["شكر","m",["شاكرين","نشكر","شكر","اشكروا"],"يفتح القلب","شكرٌ في كل حين","الشكر اعتراف عملي بفضل الله يغيّر نظرتنا للظروف والناس","دوّن كل يوم هذا الأسبوع نعمة واحدة واشكر الله عليها بالاسم",1.2],
["ثمر","m",["مثمر","ثمر","اثمار"],"يشهد للحق","ثمرٌ في كل عمل","كلمة الله والإيمان الحقيقي يثمران في الحياة والعمل الصالح","اسأل نفسك: أين يظهر ثمر إيماني هذا الأسبوع؟ واختر عملًا صالحًا محددًا",1.15],
["سلوك","m",["تسلكوا","نسلك","سلوك","اسلكوا","يسلك"],"يليق بالرب","سلوكٌ يليق بالرب","السلوك اليومي هو مكان إعلان الإيمان: حياة تليق بالرب في كل رضى","راجع سلوكك في البيت والعمل، وصحّح خطوة واحدة لا تليق بإيمانك",1.25],
["أعمال","f",["عمل صالح","اعمال"],"تشهد للإيمان","أعمالٌ صالحةٌ تشهد","الأعمال الصالحة ثمر الخلاص وشهادته، لا ثمنه ولا سبب الافتخار","اعمل عملًا صالحًا واحدًا هذا الأسبوع دون أن تنتظر شكرًا أو مقابلًا",1.05],
["حياة","f",["حياة"],"تُعطى بالمسيح","حياةٌ جديدةٌ بالمسيح","الحياة الحقيقية عطية الله في المسيح، تبدأ الآن وتمتد إلى الأبدية","عش اليوم كمن نال حياة جديدة: اترك عادة قديمة وابدأ خطوة حياة",1.2],
["نور","m",["نور"],"يبدّد الظلمة","نورٌ يبدّد الظلمة","نور الله يبدد ظلمة الخطية والجهل ويقود خطوات المؤمن","دع كلمة الله تنير قرارًا معتمًا عندك، ولا تمشِ في الظلمة وحدك",1.25],
["ظلمة","f",["ظلمة"],"تُهزم بالنور","ظلمةٌ تُهزم بالنور","سلطان الظلمة حقيقي لكنه مهزوم أمام نور المسيح وملكوته","اعترف لله بما تخفيه في الظلمة، وامشِ في النور مع أخ تثق به",1.15],
["حق","m",["حقيقة","حق"],"يُحرّر الإنسان","حقٌّ يُعلن ويُطاع","حق الإنجيل يُعلن ويُسمع ويُعرف بالحقيقة، فيحرر الإنسان من الوهم","تمسّك بحق كلمة الله في أمر تُغرى فيه بالمساومة، وقله بمحبة",1.1],
["إنجيل","m",["انجيل"],"يُثمر في العالم","إنجيلٌ يصل ويُثمر","الإنجيل خبر الله السار الذي يحضر إلى الناس ويثمر في كل العالم","شارك خبر الإنجيل بكلمات بسيطة مع شخص واحد هذا الأسبوع",1.3],
["كلمة","f",["كلمة","كلام"],"تُحيي القلب","كلمةٌ تُسمع وتُطاع","كلمة الله تُسمع وتُحفظ وتُطاع، فتغيّر القلب والحياة","اقرأ كلمة الله اليوم واعمل بآية واحدة منها قبل أن ينتهي النهار",1.15],
["روح","f",["روح"],"تُجدّد الحياة","روحٌ تُجدّد الحياة","الروح القدس يجدد الحياة ويقود المؤمن ويُثمر فيه","اطلب امتلاء الروح القدس في صلاتك، واصغِ لقيادته في قراراتك",1.1],
["قداسة","f",["قداسة","قديسين","قديس"],"تُكرّس الحياة","قداسةٌ تليق بالدعوة","القداسة انفصال لله وتكريس له يظهر في السلوك اليومي","كرّس لله عادة أو وقتًا أو علاقة تحتاج أن تخضع لقداسته",1.15],
["توبة","f",["توبة","توبوا","يتوب"],"تُعيد القلب","توبةٌ ترجع إلى الله","التوبة تغيير الفكر والاتجاه رجوعًا إلى الله بقلب منكسر","ارجع إلى الله اليوم عن أمر تعرف أنه لا يرضيه، ولا تؤجل",1.3],
["غفران","m",["غفران","يغفر","اغفر"],"يمحو الخطية","غفرانٌ يحرّر القلب","الغفران عطية الله في المسيح تحرر القلب من دينونة الخطية ومرارة الإساءة","اقبل غفران الله، واغفر لشخص أساء إليك كما غُفر لك",1.3],
["خطية","f",["خطية","خطايا"],"تُغفر بالمسيح","خطيةٌ تحتاج فداءً","الخطية انفصال عن الله ودينونة، وعلاجها فداء المسيح لا تبرير الذات","اعترف بخطيتك لله بصدق، واترك طريقها بخطوة عملية",1.2],
["فداء","m",["فداء"],"يُحرّر الأسير","فداءٌ بدم المسيح","الفداء تحرير الإنسان من سلطان الخطية بثمن دم المسيح","اشكر المسيح على فدائه، وعش حرًا لا عبدًا لعادة أو خوف",1.3],
["دم","m",["دمه","دم"],"يُطهّر الضمير","دمٌ يُطهّر ويُقرّب","دم المسيح يطهّر الضمير ويقرّب الإنسان إلى الله","اقترب إلى الله بثقة على أساس دم المسيح، لا على أساس استحقاقك",1.15],
["صليب","m",["صليب"],"يُعلن المحبة","صليبٌ يعلن الخلاص","الصليب إعلان محبة الله وعدله وخلاصه للإنسان الخاطئ","تأمل في الصليب اليوم، ودع محبة المسيح تحركك نحو شخص متألم",1.3],
["قيامة","f",["قيامة","قام"],"تهزم الموت","قيامةٌ تهزم الموت","قيامة المسيح انتصار على الموت وأساس رجاء المؤمنين","عش هذا الأسبوع برجاء القيامة في وجه خبر محبط أو فقدان",1.3],
["موت","m",["موت","يموت"],"يُهزم بالمسيح","موتٌ بلا سلطان","الموت عدو مهزوم بالمسيح، وليس الكلمة الأخيرة على المؤمن","واجه خوفك من النهاية برجاء المسيح القائم، وعزِّ من فقد عزيزًا",1.15],
["صلاة","f",["مصلين","صلاة","صلوا","اصلي","نصلي"],"تفتح باب السماء","صلاةٌ بثقة وشكر","الصلاة مخاطبة الله بثقة وشكر وطلب، وهي عمل المؤمن اليومي لا ملاذه الأخير","صلِّ اليوم من أجل شخص بالاسم، واشكر الله قبل أن ترى الجواب",1.25],
["خدمة","f",["خادم","خدمة","يخدم","خدام"],"تُبذل بمحبة","خدمةٌ أمينةٌ بمحبة","الخدمة الأمينة بذل محب لأجل المسيح والناس، لا طلب مكانة","اخدم هذا الأسبوع في مكان لا يراك فيه أحد، بأمانة وفرح",1.2],
["كنيسة","f",["كنيسة"],"تُبنى بالمحبة","كنيسةٌ جسدٌ واحد","الكنيسة جسد المسيح الواحد تُبنى بالمحبة والحق والخدمة المتبادلة","شجّع أخًا في الكنيسة هذا الأسبوع وشارك في بنيان الجماعة",1.2],
["جسد","m",["جسد"],"واحد في المسيح","جسدٌ واحدٌ مترابط","المؤمنون جسد واحد في المسيح، أعضاء بعضهم لبعض","اعتنِ بعضو متألم في جسد المسيح كما تعتني بنفسك",1.1],
["مسيح","m",["مسيح"],"يملك ويُخلّص","مسيحٌ فوق الكل","المسيح هو المركز والرأس والمخلّص الذي فيه كل الكفاية","ضع المسيح أولًا في قرارك القادم، واسأل ما الذي يمجّده",0.9],
["ملكوت","m",["ملكوت"],"يقترب ويملك","ملكوتٌ لا يتزعزع","ملكوت الله حكم الله الصالح الذي ينقل الإنسان من سلطان الظلمة","اطلب ملكوت الله أولًا في أولوياتك هذا الأسبوع",1.25],
["عهد","m",["عهد"],"يثبت بالوعد","عهدٌ ثابتٌ بالوعد","عهد الله اتفاق مهيب يقطعه مع شعبه ويثبت بأمانته","تمسّك بعهد الله ووعدِه حين تتغير الظروف من حولك",1.2],
["وعد","m",["وعد","موعد"],"يثبت ولا يتغير","وعدٌ ثابتٌ أمين","وعد الله ثابت أمين لا يتغير بتغيّر أحوال الإنسان","دوّن وعدًا من النص وصلِّ به كل يوم هذا الأسبوع",1.2],
["رحمة","f",["رحمة","مراحم"],"تفتح باب الرجاء","رحمةٌ لا تزول","رحمة الله محبة عهده الثابتة التي لا تزول ولا تنتهي","ارحم من حولك كما رحمك الله، وابدأ بمن يصعب عليك احتمالهم",1.3],
["بركة","f",["بركة","يبارك","مبارك"],"تفيض بالشكر","بركةٌ تُقابل بالشكر","بركة الله عطية تُقابل بالشكر وتفيض على الآخرين","اشكر الله على بركة محددة وشارك منها مع محتاج",1.15],
["خوف","m",["خوف","تخاف","خائف"],"يُبدَّد بالرجاء","خوفٌ يزول بالثقة","الخوف يواجهه حضور الله ووعده، لا إنكار الخطر","سمِّ خوفك أمام الله في الصلاة، وخذ خطوة ثقة واحدة",1.2],
["حزن","m",["حزن","حزين"],"يتحول إلى فرح","حزنٌ يتحول فرحًا","الحزن حقيقي في الكتاب، لكن الله يحوّله بتعزيته ورجائه","احمل حزنك إلى الله بصدق، ولا تحمله وحدك بعيدًا عن الإخوة",1.15],
["ألم","m",["الم","الام","تألم"],"لا يفصل عن المحبة","ألمٌ لا يفصلنا","الألم لا يفصل المؤمن عن محبة الله، بل يصير مكان اختبار أمانته","صلِّ في ألمك واطلب حضور الله، واسمح لأخ أن يشاركك الحمل",1.2],
["ضيق","m",["ضيق","ضيقة"],"لا يهزم الرجاء","ضيقٌ لا يهزم","الضيق لا يهزم رجاء المؤمن لأن الله حاضر فيه وقادر","في ضيقك اليوم تذكّر وعد الله واطلب قوته لخطوة واحدة",1.15],
["تجربة","f",["تجربة","يجرب"],"تُقابل بالثبات","تجربةٌ تُقابل بالثبات","التجربة تُقابل بالثبات في كلمة الله والصلاة لا بالاستهانة","اهرب من موقف تجربة تعرفه، واطلب عون الله قبل أن تقع",1.2],
["طاعة","f",["طاعة","اطيعوا","يطيع"],"تُثمر بركةً","طاعةٌ من قلب محب","الطاعة ثمر محبة الله وثقة به، لا عبء خوف منه","أطع كلمة الله في أمر مؤجل تعرفه، وابدأ اليوم",1.25],
["وصية","f",["وصية","وصايا"],"تحفظ الطريق","وصيةٌ تحفظ الحياة","وصايا الله تحفظ حياة الإنسان وتقوده إلى الخير","احفظ وصية من النص واعمل بها هذا الأسبوع",1.15],
["ناموس","m",["ناموس"],"يكشف الحاجة","ناموسٌ يكشف الحاجة","الناموس يكشف حاجة الإنسان إلى المخلّص ولا يمنح الحياة بنفسه","لا تتكل على برّك الذاتي، بل على نعمة المسيح وحدها",1.15],
["حرية","f",["حرية","احرار","حرر"],"تُعاش بالمحبة","حريةٌ تُعاش بالمحبة","الحرية في المسيح تُعاش بالمحبة والخدمة لا بالفوضى","استعمل حريتك هذا الأسبوع لخدمة شخص لا لإرضاء الذات فقط",1.2],
["ميراث","m",["ميراث"],"محفوظ في السماوات","ميراثٌ في النور","ميراث القديسين محفوظ لهم في النور بعمل الله الذي أهّلهم","عش كوارث للملكوت: بكرامة وطهارة ورجاء ثابت",1.2],
["سماوات","f",["سماوات","سماء"],"تفتح باب الرجاء","سماواتٌ تفتح الرجاء","السماوات في النص مكان حفظ الرجاء والميراث بيد الله الأمينة","ارفع عينيك فوق ظروف الأرض إلى رجائك المحفوظ عند الله",1.05],
["مجد","m",["مجد"],"يُعلن في المسيح","مجدٌ يُرى بالمسيح","مجد الله يُعلن في المسيح ويظهر في حياة المؤمنين","اعمل ما يمجّد الله في كلامك وعملك هذا الأسبوع",1.15],
["ضعف","m",["ضعف","ضعيف"],"تُكمله النعمة","ضعفٌ تكمله النعمة","ضعف الإنسان مكان ظهور قوة الله ونعمته الكافية","اعترف بضعفك لله واطلب نعمته بدل إخفائه أو الاستسلام له",1.2],
["قلب","m",["قلب","قلوب"],"يستجيب للكلمة","قلبٌ يسمع ويطيع","القلب مركز الإنسان الذي يسمع كلمة الله ويستجيب لها","افحص قلبك أمام الله اليوم واطلب قلبًا جديدًا مطيعًا",1.05],
["نفس","f",["نفس","نفسي"],"تجد راحتها","نفسٌ تجد راحتها","النفس تجد راحتها وخلاصها عند الله وحده","سلّم نفسك المتعبة لله في الصلاة وارتح في وعده",1.05],
["راع","m",["راعي","راع"],"يقود ويحمي","راعٍ يقود ويحمي","الرب راعٍ يقود شعبه ويحميه ويعتني به في كل وادٍ","اتبع قيادة الراعي الصالح في قرار تخشى فيه الطريق",1.25],
["ماء","m",["مياه","ماء"],"يروي العطش","ماءٌ يروي العطش","الماء في الكتاب صورة الحياة والارتواء الذي يعطيه الله","اشرب من كلمة الله اليوم كما يشرب العطشان، ولا تؤجل",1.1],
["خبز","m",["خبز"],"يُشبع الجائع","خبزٌ يُشبع الجائع","الخبز صورة عناية الله وإشباعه لحاجة الإنسان الجسدية والروحية","اشكر الله على خبزك اليوم وشارك منه مع جائع",1.1],
["طريق","m",["طريق","سبيل"],"يقود إلى الحياة","طريقٌ يقود للحياة","طريق الله يقود إلى الحياة، وكلمته نور للسبيل","اسلك طريق الحق في اختيار صعب هذا الأسبوع",1.05],
["شهادة","f",["شهادة","يشهد","شاهد"],"تُعلن الحق","شهادةٌ تُعلن الحق","الشهادة إعلان أمين لما عمله الله، بالقول والسلوك معًا","اشهد هذا الأسبوع بكلمة صادقة عن عمل الله في حياتك",1.15],
["بشارة","f",["بشارة","يبشر","بشر"],"تُفرح القلب","بشارةٌ تُفرح القلب","البشارة خبر الله السار الذي يفرّح القلب ويغيّر الحياة","احمل بشارة سارة لشخص محبط هذا الأسبوع",1.2],
["تعليم","m",["تعليم","تعلمتم","يعلم"],"يُثبّت الإيمان","تعليمٌ يُثبّت الإيمان","التعليم الصحيح يثبّت الإيمان ويحفظ من الضلال","تمسّك بتعليم كلمة الله وافحص ما تسمعه على ضوئها",1.1],
["وحدة","f",["وحدة","واحد"],"تُحفظ بالمحبة","وحدةٌ تُحفظ بالمحبة","وحدة المؤمنين عطية تُحفظ بالمحبة والتواضع والحق","اصنع خطوة وحدة ومصالحة مع أخ مختلف معه",1.0],
["مصالحة","f",["مصالحة","يصالح","صالحنا"],"تجمع البعيدين","مصالحةٌ تجمع البعيدين","المصالحة عمل الله الذي يجمع البعيدين ويهدم العداوة","بادر بمصالحة شخص بينك وبينه خصام، قبل أن يطول البعد",1.2],
["تواضع","m",["تواضع","متواضع"],"يخدم الآخرين","تواضعٌ يخدم الآخرين","التواضع قوة تخدم الآخرين على مثال المسيح لا ضعفًا مهينًا","اختر مكان الخادم هذا الأسبوع في موقف تريد فيه الظهور",1.2],
["وداعة","f",["وداعة","وديع"],"تقبل الكلمة","وداعةٌ تقبل الكلمة","الوداعة قلب هادئ يقبل كلمة الله ويعامل الناس بلطف","ردّ بوداعة بدل الغضب في موقف مستفز هذا الأسبوع",1.15],
["أمانة","f",["امين","امانة"],"تثبت في الخدمة","أمانةٌ تثبت بالخدمة","الأمانة ثبات في خدمة الله والناس ولو لم يرَ أحد","كن أمينًا في واجب صغير اليوم كما في الكبير",0.95],
["انتظار","m",["انتظر","انتظار","ينتظر"],"يثق بتوقيت الله","انتظارٌ يثق بالله","الانتظار ثقة بتوقيت الله لا فراغًا ولا استسلامًا","انتظر الرب في أمر متأخر دون تذمر، واشكره في الانتظار",1.15],
["خلقة","f",["خلقة","مخلوقين","خليقة","خلق"],"تُعلن مجد الخالق","خلقةٌ تُعلن الخالق","المؤمن خلقة جديدة في المسيح مخلوق لأعمال صالحة أعدّها الله","عش هويتك الجديدة اليوم واعمل العمل الصالح المعدّ أمامك",1.3],
["افتخار","m",["افتخار","يفتخر","افتخر"],"يُستبعد بالنعمة","افتخارٌ تستبعده النعمة","النعمة تستبعد افتخار الإنسان بنفسه وتوجّه المجد لله وحده","انسب كل خير في حياتك لنعمة الله لا لاستحقاقك",1.2],
["عطية","f",["عطية","هدية"],"تُقبل بالشكر","عطيةٌ تُقبل بالشكر","عطية الله تُقبل بالإيمان والشكر لا تُشترى ولا تُستحق","اقبل عطية الله بشكر وشارك منها بسخاء",1.2],
["نمو","m",["نامين","نمو","ينمو","ننمو"],"يزيد في المعرفة","نموٌّ في معرفة الله","النمو في معرفة الله علامة الحياة الروحية الصحية المستمرة","اختر عادة نمو واحدة هذا الأسبوع: قراءة وصلاة وطاعة",1.2],
["امتلاء","m",["تمتلئوا","امتلاء","ممتلئ","امتلئوا"],"يفيض بالحكمة","امتلاءٌ بالحكمة والفهم","الامتلاء بمعرفة مشيئة الله وحكمته صلاة بولس وعمل الروح","اطلب من الله أن يملأك بمعرفة مشيئته وحكمته اليوم",1.25],
["ثبات","m",["ثابت","اثبتوا","ثبات","يثبت"],"يقف في الحق","ثباتٌ في الحق","الثبات وقوف راسخ في الحق والإيمان وسط الرياح المعاكسة","اثبت في موقف حق تعرف أنه صواب ولو كلّفك",1.2],
["انتصار","m",["غلبة","انتصار","يغلب","غلب"],"يُعطى بالمسيح","انتصارٌ بالمسيح وحده","الانتصار عطية الله بالمسيح لا ثمرة قوة الإنسان وحده","واجه معركتك اليوم بثقة المنتصر بالمسيح لا بخوف المهزوم",1.2],
["شفاء","m",["شفاء","يشفي","اشف"],"يلمس الجرح","شفاءٌ يلمس الجرح","الشفاء لمسة الله الرحيمة للجسد والنفس بحسب مشيئته","صلِّ من أجل مريض بالاسم وزرْه أو اتصل به",1.2],
["عزاء","m",["تعزية","عزاء","يعزي","عزوا"],"يمسح الدموع","عزاءٌ يمسح الدموع","عزاء الله يمسح الدموع ويمنح القلب المكسور رجاءً جديدًا","عزِّ حزينًا هذا الأسبوع بكلمة وحضور، لا بكلام بعيد",1.2],
["برّ","m",["البر","بر الله","برا"],"يُعطى بالإيمان","برٌّ من الله","البر عطية الله للمؤمن بالإيمان واستقامة حياة تليق به","عش ببرّ الله عطيةً وسلوكًا في تعاملك مع الناس",1.2],
["ربّ","m",["الرب","ربنا"],"يرعى ويقود","ربٌّ راعٍ أمين","الرب هو السيد الراعي الذي يقود شعبه ويحفظه","سلّم قيادة يومك للرب واطلب إرشاده قبل خطواتك",0.45],
["دموع","f",["بكى","دموع","يبكي","بكاء"],"يمسحها الرب بحنانه","دموعٌ يراها الرب","دموع الإنسان غالية على قلب الرب، وهو يقترب من المنكسرين ويشاركهم أحزانهم","اقترب من حزين هذا الأسبوع واصغِ إليه قبل أن تتكلم",1.2],
["عريس","m",["عريس","حبيبي","عروس"],"يأتي بمحبة","عريسٌ يأتي بمحبة","صورة العريس في الكتاب تعلن محبة الله العهدية لشعبه وفرحه به","تذكّر أنك محبوب عند الله محبة عهد لا تتزعزع",1.2],
["عبادة","f",["نعبد","عبادة","اسجدوا","سجود","يعبد"],"تليق بالله وحده","عبادةٌ لله وحده","العبادة لله وحده لا لصنم ولا لسلطة، وهي إعلان ولاء القلب له","راجع ما يأخذ ولاء قلبك وردّه لله وحده",1.2],
["وقت","m",["وقت","لكل شيء زمان","زمان"],"بيد الله الحكيم","وقتٌ بيد الله","أوقات الحياة بيد الله الحكيم، ولكل أمر تحت السماء وقت يعرفه هو","سلّم توقيت أمورك لله ولا تستعجل ثمرًا قبل أوانه",1.1],
["ثقة","f",["ثقوا","اثق","ثقة","توكل"],"تستند إلى الله","ثقةٌ تستند إلى الله","الثقة بالله استناد القلب إليه في كل ظرف لا على الظروف","ضع ثقتك بالله في أمر واحد يقلقك اليوم وصلِّ به",1.2]
];
function conceptNorm(s){return String(s||"").replace(/[ً-ٰٟٱ]/g,m=>m==="ٱ"?"ا":"").replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي");}
function conceptHits(text){
 const plain=conceptNorm(text),out=[];
 for(const c of PASSAGE_CONCEPTS){
  let count=0,pos=-1;const spans=[];
  for(const tr0 of c[2]){
   const tr=conceptNorm(tr0);let i=plain.indexOf(tr);
   while(i>=0){
    // مطابقة بحدود كلمة: لا يُلتقط «بر» من «بركة» ولا «ألم» من «الأموات»،
    // وتُقبل اللواحق العربية المعتادة (محبتكم، مثمرين، تعلّمتم) والسوابق (ال، و، ب، ل).
    const before=plain.slice(Math.max(0,i-3),i),afterCh=plain[i+tr.length]||" ";
    const suffix=(plain.slice(i+tr.length).match(/^[\u0621-\u064A]+/)||[""])[0];
    const okBefore=!/^[\u0621-\u064A]$/.test(plain[i-1]||" ")||/(^|[^؀-ۿ])(ال|وال|بال|كال|لل|و|ف|ب|ل)$/.test(before);
    const okAfter=!/^[\u0621-\u064A]$/.test(afterCh)||["كم","كن","ها","هم","هن","نا","ني","ين","ون","ات","تم","تن","ه","ك","ي","ت","وا","ان","هما","انني","انه","انها","انهم"].includes(suffix);
    if(okBefore&&okAfter){
     if(!spans.some(sp=>i>=sp[0]&&i<sp[1])){count++;spans.push([i,i+tr.length]);if(pos<0||i<pos)pos=i;}}
    i=plain.indexOf(tr,i+tr.length);
   }
  }
  if(count)out.push({name:c[0],gender:c[1],phrase:c[3],axis:c[4],point:c[5],app:c[6],
   score:(c[7]||1)*(1+0.15*(count-1)),count,pos});
 }
 return out.sort((a,b)=>b.score-a.score||a.pos-b.pos);
}

// صيغ بديلة للعناوين والمحاور حتى لا يتكرر العنوان نفسه لكل نص فيه المفهوم نفسه؛
// الاختيار ببذرة من مرجع النص فيثبت للنص الواحد ويختلف بين النصوص.
const PHRASE_ALTS={
 "ربّ":[["يرعى ويقود","ربٌّ راعٍ أمين"],["يحفظ شعبه","ربٌّ يحفظ شعبه"],["يسمع ويستجيب","ربٌّ يسمع ويستجيب"]],
 "قوة":[["تمنح الصبر","قوةٌ للصبر والفرح"],["تُجدّد النشاط","قوةٌ تُجدّد النشاط"],["تُعين الضعيف","قوةٌ تُعين الضعيف"]],
 "خلاص":[["يُحرّر الإنسان","خلاصٌ بالنعمة وحدها"],["يُعلن في الضيق","خلاصٌ في وقت الضيق"],["يصل إلى البعيد","خلاصٌ يصل إلى البعيد"]],
 "إيمان":[["يُثبّت القلب","إيمانٌ يثق بالوعد"],["يُرضي الله","إيمانٌ يُرضي الله"],["يمشي بلا رؤية","إيمانٌ يمشي بثقة"]],
 "محبة":[["تُثمر في الخدمة","محبةٌ تخدم الجميع"],["تُعلن قلب الله","محبةٌ تُعلن قلب الله"],["تجمع الإخوة","محبةٌ تجمع الإخوة"]],
 "نعمة":[["توقظ الوجدان","نعمةٌ تُخلّص وتُثمر"],["تكفي في الضعف","نعمةٌ تكفي في الضعف"],["تُعلّم الحياة","نعمةٌ تُعلّم الحياة"]],
 "أعمال":[["تشهد للإيمان","أعمالٌ صالحةٌ تشهد"],["تُثمر من القلب","أعمالٌ تُثمر من القلب"],["تُظهر الإيمان حيًّا","أعمالٌ تُظهر الإيمان"]],
 "معرفة":[["تُنمي الحياة","معرفةٌ تنمو باستمرار"],["تقود إلى الطاعة","معرفةٌ تقود للطاعة"],["تُثمر حكمةً","معرفةٌ تُثمر حكمة"]],
 "رحمة":[["تفتح باب الرجاء","رحمةٌ لا تزول"],["تُجدّد كل صباح","رحمةٌ تُجدّد كل صباح"],["تقترب من المنكسر","رحمةٌ تقترب من المنكسر"]],
 "سلام":[["يملأ القلب","سلامٌ يحفظ القلب"],["يفوق كل عقل","سلامٌ يفوق العقل"],["يُصالح البعيدين","سلامٌ يُصالح البعيدين"]],
 "روح":[["تُجدّد الحياة","روحٌ تُجدّد الحياة"],["تُحيي العظام اليابسة","روحٌ تُحيي اليابس"],["تقود المؤمن","روحٌ تقود المؤمن"]],
 "كلمة":[["تُحيي القلب","كلمةٌ تُسمع وتُطاع"],["تنير السبيل","كلمةٌ تنير السبيل"],["تثبت إلى الأبد","كلمةٌ تثبت للأبد"]],
 "سماوات":[["تفتح باب الرجاء","سماواتٌ تفتح الرجاء"],["تُعلن مجد الله","سماواتٌ تُعلن المجد"],["تُفتح للصلاة","سماواتٌ تُفتح للصلاة"]],
 "رجاء":[["يثبّت القلب","رجاء السماوات الثابت"],["لا يُخزي صاحبه","رجاءٌ لا يُخزي"],["ينظر إلى الأمام","رجاءٌ ينظر للأمام"]],
 "قلب":[["يستجيب للكلمة","قلبٌ يسمع ويطيع"],["يحفظ كلمة الله","قلبٌ يحفظ الكلمة"],["يُفتّش أمام الله","قلبٌ مكشوف لله"]],
 "موت":[["يُهزم بالمسيح","موتٌ بلا سلطان"],["لا يفصل عن المحبة","موتٌ لا يفصلنا"],["يُبتلع في النصرة","موتٌ يُبتلع بالنصرة"]]
};
function seededPick(list,seed){let h=0;const s=String(seed||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return list[h%list.length];}
function conceptPhrase(c,seed){const a=PHRASE_ALTS[c.name];return a?seededPick(a,seed+c.name)[0]:c.phrase;}
function conceptAxis(c,seed){const a=PHRASE_ALTS[c.name];return a?seededPick(a,seed+c.name)[1]:c.axis;}
function passageTitles(concepts,name,ch,from,to,theme){
 const titles=[],push=t=>{if(t&&!titles.includes(t))titles.push(t);};
 for(const c of concepts.slice(0,5))push(`«${c.name}ٌ ${conceptPhrase(c,name+ch+":"+from+"-"+to)}»`);
 if(concepts.length>=3)push(`«${concepts[0].name} و${concepts[1].name} و${concepts[2].name}»`);
 if(concepts.length>=2)push(`«${concepts[0].name} و${concepts[1].name} في ${name} ${ch}»`);
 push(`«${theme} — ${name} ${ch}: ${verseRange(from,to)}»`);
 if(!concepts.length)push(`«كلمةٌ توقظ الوجدان في ${name} ${ch}»`);
 return titles.slice(0,5);
}

// ---------- توليد ملف جديد ----------
let __genController=null;
function cancelGeneration(){if(__genController){try{__genController.abort();}catch(e){}__genController=null;}}
async function generateFile(s){
 const ai=JSON.parse(localStorage.getItem(LS_AI)||"{}");
 if(ai.key&&ai.url){
  try{return await generateAI(s,ai);}
  catch(e){
   console.warn(e);
   if(e&&e.name==="AbortError"&&e.__userCancel)throw new Error("أُلغي التوليد. يمكنك إعادة المحاولة متى شئت.");
   try{toast("تعذّر التوليد عبر الإنترنت، فبُني الملف محليًا من النص نفسه.");}catch(_){}
  }
 }
 return generateLocal(s);
}
async function generateLocal(s){
 await loadBooks();
 const b=bookByCode(s.code),name=shortName(b),vs=await versesOf(s.code,s.ch,s.from,s.to);
 if(!vs.length)throw new Error("لم تصل آيات هذا النص من بيانات الكتاب؛ تحقق من السفر والإصحاح والآيات ثم أعد المحاولة.");
 const text=vs.join(" "),plain=conceptNorm(text);
 const info=BOOK_INFO[s.code]||["كاتب السفر","شعب الله","موضوع السفر العام","أرض الكتاب المقدس"];
 const theme=String(info[2]||"موضوع السفر").split(/[؛،]/)[0].trim();
 const n=vs.length,groups=[[],[],[]];
 vs.forEach((v,i)=>groups[Math.min(2,Math.floor(i*3/n))].push(s.from+i));
 // نقاط النص نفسه: مفاهيم وردت فعلًا في آيات المقطع، وكل محور من آياته هو
 const concepts=conceptHits(text);
 const kwName=concepts.length?concepts[0].name:"كلمة الله";
 let lexWords=[];try{lexWords=await matchWords(s.code,s.ch,s.from,s.to);}catch(e){lexWords=[];}
 const usedAxis=new Set();
 const axes=groups.map((g,i)=>{
  const gv=g.length?g:[s.from];
  const gvs=gv.map(v=>vs[v-s.from]||"").filter(Boolean);
  const seg=conceptHits(gvs.join(" "));
  const main=seg.find(c=>!usedAxis.has(c.name))||concepts.find(c=>!usedAxis.has(c.name))||null;
  if(main)usedAxis.add(main.name);
  const second=seg.find(c=>main&&c.name!==main.name)||null;
  const ref=refOf(name,s.ch,gv[0],gv[gv.length-1]);
  const title=main?conceptAxis(main,name+s.ch+":"+gv[0]+"-"+gv[gv.length-1]):`${["سماع النص","معنى النص","تطبيق النص"][i]} — ${ref}`;
  const point=main?main.point:`يقدّم هذا الجزء من ${name} خطوة في موضوع السفر: ${theme}`;
  const body=`نقطة هذا المحور من آياته نفسها (${ref}): ${point}.${second?` ويتصل بها في الآيات نفسها موضوع «${second.name}»: ${second.point}.`:""} اقرأ الآيات بصوت مسموع: «${gvs.join(" ")}» ولاحظ الأفعال والأسماء البارزة فيها، واربطها بموضوع السفر: ${info[2]}${s.focus?` وبتركيز عظتنا: ${s.focus}`:"."}`;
  const app=main?main.app:"اختر خطوة طاعة واحدة محددة هذا الأسبوع مستمدة من هذه الآيات بالذات، واكتبها وصلِّ أن يثبّتها الروح القدس.";
  return {title,ref,body,app,concepts:seg.map(c=>c.name)};
 });
 const titles=passageTitles(concepts,name,s.ch,s.from,s.to,theme);
 const top=concepts.slice(0,3);
 const central=top.length
  ?`في ${name} ${s.ch}: ${verseRange(s.from,s.to)} يربط النص بين ${top.map(c=>"«"+c.name+"»").join(" و")}، فيُظهر أن ${top[0].point}${top[1]?`، وأن ${top[1].point}`:""}${s.focus?`، بتركيز على ${s.focus}`:""}.`
  :`في ${name} ${s.ch}: ${verseRange(s.from,s.to)} يعلن الله حقًا من موضوع السفر (${theme}) يدعونا أن نسمعه بقلب مفتوح ونطيعه بفرح${s.focus?`، بتركيز على ${s.focus}`:"."}`;
 const refs=[];const seen=new Set();
 for(const [k,list] of KEY_REFS.concat(typeof KEY_REFS_EXTRA!=="undefined"?KEY_REFS_EXTRA:[])) if(conceptNorm(k).length>3?plain.includes(conceptNorm(k)):new RegExp("(^|[^\\u0621-\\u064A])"+conceptNorm(k)+"([^\\u0621-\\u064A]|$)").test(plain)) for(const [code,ch,v] of list){const id=code+ch+":"+v;if(!seen.has(id)&&!(code===s.code&&ch===s.ch)){seen.add(id);refs.push({code,ch,v,note:"شاهد مرتبط بموضوع «"+k+"» في النص."});}}
 if(!refs.length) refs.push({code:"PSA",ch:119,v:105,note:"كلمة الله سراج للرجل ونور للسبيل."});
 return {id:"f"+Date.now(),book:s.code,bookName:name,chapter:s.ch,from:s.from,to:s.to,
  occasion:s.occasion,focus:s.focus,
  titles,chosenTitle:0,
  keywords:concepts.map(c=>c.name),
  points:axes.map(a=>({title:a.title,ref:a.ref,concepts:a.concepts})),
  intros:[
   top.length?`كل واحد فينا بيدوّر على شي يثبّت قلبه وقت ما الدنيا بتهتز. نصنا اليوم من ${name} ${s.ch} بيحكي عن ${top[0].name}${top[1]?" و"+top[1].name:""}، وبيسألنا سؤال مباشر: على شو متّكل قلبك فعلًا؟`:`أوقات منفتّش عن جواب بعيد، وهو قريب منا بكلمة الله المفتوحة قدامنا. نصنا اليوم من ${name} ${s.ch}، وبيسأل كل واحد فينا: شو رح تعمل بهالكلمة اللي سمعتها؟`,
   `تخيّل واحد معو خريطة كنز وبيضل ماشي بلا ما يفتحها. هيك ناس كتير مع الكتاب المقدس. اليوم منفتح الخريطة سوا من ${name} ${s.ch}: ${verseRange(s.from,s.to)}، ومنشوف ${kwName} اللي الله مجهّزو إلنا بهالنص.`,
   top.length?`سؤال بسيط قبل ما نبدأ: إيمتى آخر مرة حسّيت إنو ${top[0].name} غيّر شي بحياتك فعلًا؟ نص اليوم دعوة إنو ${top[0].name} ما يضل كلمة منسمعها، يصير حياة منعيشها.`:`سؤال بسيط قبل ما نبدأ: آخر مرة سمعت كلمة الله وغيّرت شي بحياتك، إيمتى كانت؟ نص اليوم دعوة إنو الكلمة ما تضل معلومة، تصير حياة.`],
  chosenIntro:0,
  central,
  axes:axes.map(a=>({title:a.title,ref:a.ref,body:a.body,app:a.app})),
  conclusion:`الدعوة من ${name} ${s.ch}: ${verseRange(s.from,s.to)}: لا تخرج اليوم كما دخلت. ${axes[2]?axes[2].app:""} خذ كلمة الله من هذا النص، صلِّ بها، واعمل بها هذا الأسبوع، وشاركها مع شخص يحتاجها. ومن أراد صلاة أو حديثًا بعد الاجتماع فأهلًا به.`,
  delivery:{refrain:top.length>=2?`${top[0].name}ٌ ${conceptPhrase(top[0],name+s.ch+":"+s.from)}… و${top[1].name}ٌ ${conceptPhrase(top[1],name+s.ch+":"+s.from)}.`:"الكلمة تُسمَع… والحياة تتغيّر.",
   transitions:axes.slice(0,2).map((a,i)=>`من «${a.title}» ننتقل إلى «${axes[i+1].title}».`),
   voice:"ابدأ بصوت قريب هادئ، وارفع صوتك عند الآيات المحورية، واترك وقفة بعد كل سؤال بلاغي. بطّئ في الخاتمة والدعوة.",
   timing:"مقدمة 4 دقائق، قراءة النص دقيقتان، كل محور 6 دقائق، خاتمة ودعوة 6 دقائق: نحو 30 دقيقة.",
   pitfalls:`لا تخرج عن نص ${name} ${s.ch}: ${verseRange(s.from,s.to)} إلى مواضيع جانبية؛ المحاور الثلاثة من نقاط آياته نفسها (${axes.map(a=>a.title).join("؛ ")})، والشواهد خادمة له لا بديلة عنه.`},
  context:{author:info[0],audience:info[1],timeplace:info[3],before:"اقرأ الإصحاح السابق لتفهم تسلسل الفكرة قبل نصنا.",after:"اقرأ ما يلي النص مباشرة لترى كيف يكمل الكاتب فكرته.",background:`موضوع السفر العام: ${info[2]}. ضع نصنا داخل هذا الإطار قبل أن تطبّقه.`},
  refs:refs.slice(0,10),
  original:lexWords.slice(0,30).map(w=>({word:w.form,translit:w.tr,strong:w.strong,lang:w.lang,meaning:w.meaning,occ:w.occ,use:w.use||""})),
  commentaries:[
   {name:"متى هنري",source:"تفسير متى هنري المختصر (مشاع عام) — منهج عام",text:"يقرأ هنري النص في سياقه الكتابي الكامل ويستخرج منه تعليماً عملياً للقلب والحياة؛ راجع شرحه لهذا المقطع تحديداً قبل الوعظ."},
   {name:"ألبرت بارنز",source:"ملاحظات بارنز (مشاع عام) — منهج عام",text:"يشرح بارنز معاني الكلمات والتراكيب ويقارن الشواهد؛ مفيد للتحقق من فهمك للنص قبل بناء المحاور."},
   {name:"جون جيل",source:"شرح جون جيل (مشاع عام) — منهج عام",text:"شرح لاهوتي مفصّل يهتم بالكلمات الأصلية والتراث اليهودي؛ راجع شرحه لهذا المقطع تحديداً قبل الوعظ."},
   {name:"آدم كلارك",source:"تفسير آدم كلارك (مشاع عام) — منهج عام",text:"يهتم باللغات الأصلية والخلفية التاريخية والجغرافية؛ مفيد لسياق النص قبل بناء المحاور."},
   {name:"وليام ماكدونالد (William MacDonald)",source:"تفسير الكتاب المقدس للمؤمن — منهج عام، ملخص بتصرف",text:"تفسير عملي مبسط يربط النص بحياة المؤمن اليومية؛ راجع شرحه لهذا المقطع تحديداً قبل الوعظ."},
   {name:"ديفيد كوزيك (David Guzik)",source:"تفسير Enduring Word — منهج عام، ملخص بتصرف",text:"شرح آية بآية بلغة واضحة مع خلفية تاريخية وتطبيق؛ راجع شرحه لهذا المقطع تحديداً قبل الوعظ."},
   {name:"ناشد حنا",source:"كتابات وتفاسير ناشد حنا — منهج عام، ملخص بتصرف",text:"تعليم كتابي عملي يركز على التطبيق الشخصي للنص؛ راجع كتاباته حول هذا المقطع تحديداً قبل الوعظ."}],
  maps:{timeline:[["زمن كتابة السفر",`سفر ${name}: ${info[2]}`,"ضع النص في مكانه من تاريخ الخلاص."],["اليوم","سماع الكلمة وتطبيقها","النص يخاطب حياتنا الآن."]],
        places:[[info[3],`المسرح الجغرافي العام لسفر ${name} ومخاطبيه: ${info[1]}.`]]},
  notes:""};
}
async function generateAI(s,ai){
 await loadBooks();
 const b=bookByCode(s.code),name=shortName(b),vs=await versesOf(s.code,s.ch,s.from,s.to);
 const prompt=`أنت مساعد بناء عظات ملتزم بما يقوله النص الكتابي. جهّز ملف عظة عربياً كاملاً للنص ${name} ${s.ch}: ${verseRange(s.from,s.to)} (فاندايك)${s.occasion&&s.occasion!=="بدون مناسبة محددة"?"، المناسبة: "+s.occasion:""}${s.focus?"، التركيز: "+s.focus:""}. الآيات: ${vs.join(" | ")}
أعد JSON فقط بهذا الشكل: {"titles":[5 عناوين 3-5 كلمات كلها على نفس الوزن ونفس القافية تماماً مثل يحرّر/يقرّر/يغيّر أو تحرير/تقرير/تغيير],"intros":[3 مقدمات بالعامية السورية من مشهد يومي وسؤال],"central":"الفكرة المحورية بجملة واحدة","axes":[{"title":"عنوان محور 3 كلمات، وكل عناوين المحاور على نفس الوزن ونفس القافية تماماً مثل يحرّر/يقرّر/يغيّر","ref":"الشاهد","body":"شرح وتوسع","app":"تطبيق عملي"} x3],"conclusion":"خاتمة ودعوة وصلاة","delivery":{"refrain":"لازمة مسجوعة","transitions":["جملتا انتقال مسجوعتان"],"voice":"إرشادات صوت ووقفات","timing":"خطة توقيت نحو 30 دقيقة","pitfalls":"مزالق تُتجنب"},"context":{"author":"","audience":"","timeplace":"","before":"","after":"","background":""},"refs":[{"code":"رمز سفر إنجليزي مثل ROM","ch":1,"v":1,"note":"سبب الارتباط"}],"original":[{"word":"كل الكلمات المفتاحية الواردة فعلاً في المقطع 12-25 كلمة مرتبة بالآيات: الكلمة الأصلية","translit":"","strong":"G0000","lang":"يونانية أو عبرية","meaning":"","occ":"مواضع ورود","use":"خدمتها للعظة"}],"commentaries":[{"name":"اسم مفسر من المعتمدين: متى هنري، جون جيل، ألبرت بارنز، آدم كلارك، وليام ماكدونالد، ديفيد كوزيك، ناشد حنا — ملخصات بتصرف لا اقتباسات حرفية مختلقة","source":"مصدره (مشاع عام) — ملخص","text":"ملخص أمين"}],"maps":{"timeline":[["الزمن","الحدث","ملاحظة"]],"places":[["المكان","وصفه وعلاقته بالنص"]]}}`;
 __genController=typeof AbortController!=="undefined"?new AbortController():null;
 const timer=__genController?setTimeout(()=>{try{__genController.abort();}catch(e){}},60000):null;
 let r;
 try{
  r=await fetch(ai.url,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+ai.key},
   signal:__genController?__genController.signal:undefined,
   body:JSON.stringify({model:ai.model||"gpt-4o-mini",messages:[{role:"user",content:prompt}],temperature:0.7})});
 }catch(e){
  if(e&&e.name==="AbortError"){
   const err=new Error("انتهت مهلة التوليد عبر الإنترنت (٦٠ ثانية) أو أُلغي.");
   err.name="AbortError";err.__userCancel=!!window.__genUserCancel;window.__genUserCancel=false;throw err;
  }
  throw new Error("تعذّر الاتصال بخدمة التوليد؛ تحقق من الإنترنت والرابط ثم أعد المحاولة.");
 }finally{if(timer)clearTimeout(timer);__genController=null;}
 if(!r.ok) throw new Error("خدمة الذكاء رفضت الطلب (رمز "+r.status+"). تحقق من المفتاح والموديل وحد الإنفاق ثم أعد المحاولة.");
 let j;
 try{j=await r.json();}catch(e){throw new Error("وصل رد غير مفهوم من خدمة التوليد؛ أعد المحاولة.");}
 const content=j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;
 if(!content)throw new Error("وصل رد فارغ من خدمة التوليد؛ أعد المحاولة أو جرّب موديلًا آخر.");
 const txt=String(content).replace(/```json|```/g,"").trim();
 let d;
 try{d=JSON.parse(txt);}catch(e){throw new Error("وصلت عظة بصيغة غير صالحة من خدمة التوليد؛ أعد المحاولة.");}
 if(!Array.isArray(d.titles)||!d.titles.length||!Array.isArray(d.axes)||!d.axes.length)
  throw new Error("وصلت عظة ناقصة من خدمة التوليد؛ أعد المحاولة.");
 return {id:"f"+Date.now(),book:s.code,bookName:name,chapter:s.ch,from:s.from,to:s.to,occasion:s.occasion,focus:s.focus,
  titles:d.titles,chosenTitle:0,intros:d.intros,chosenIntro:0,central:d.central,axes:d.axes,conclusion:d.conclusion,
  delivery:d.delivery,context:d.context,refs:d.refs||[],original:d.original||[],commentaries:d.commentaries||[],maps:d.maps||{timeline:[],places:[]},notes:""};
}

// ---------- البحث والدراسة ----------
const norm=s=>String(s||"").replace(/[ً-ٰٟ]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").trim();
function confBadge(c){return `<span class="badge conf">● ${esc(c)}</span>`;}
function mainNav(active){
 const btn=(view,label)=>`<button type="button" data-nav="${view}" class="mode-btn${active===view?" on":""}" aria-pressed="${active===view?"true":"false"}"${active===view?' aria-current="page"':""}>${active===view?"✓ ":""}${label}</button>`;
 return `<div class="mainnav" role="group" aria-label="وضعا التطبيق: بناء العظة أو البحث والدراسة">
 ${btn("home","✍️ بناء العظة")}
 ${btn("study","📚 البحث والدراسة")}</div>
 <div class="mode-banner" aria-live="polite">أنت الآن في وضع: <b>${active==="study"?"📚 البحث والدراسة":"✍️ بناء العظة"}</b> — اضغط الوضع الآخر للتبديل إليه</div>`;
}
function wireNav(){
 document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{
  const target=b.dataset.nav;
  if(state.view===target){toast(target==="study"?"أنت في وضع البحث والدراسة ✓":"أنت في وضع بناء العظة ✓");return;}
  document.querySelectorAll("[data-nav]").forEach(x=>{
   const on=x.dataset.nav===target;
   x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false");
   if(on)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current");
  });
  state.view=target;render();window.scrollTo(0,0);
  toast(target==="study"?"انتقلت إلى وضع البحث والدراسة 📚":"انتقلت إلى وضع بناء العظة ✍️");
 });
}
function deepStudy(code){return (typeof STUDY_DEEP!=="undefined"&&STUDY_DEEP[code])||(code==="ROM"?ROMANS_RICH:null);}
function studySections(code){
 const b=bookByCode(code),name=shortName(b),info=BOOK_INFO[code]||[],s=STUDY_BOOKS[code]||{};
 const deep=deepStudy(code); if(deep&&deep.sections) return deep.sections;
 return [
  ["المقدمة والإطار العام",`الكاتب: ${info[0]} ${confBadge(s.conf||"راجح عند كثيرين")}. التاريخ: ${s.date}. مكان الكتابة/المسرح: ${s.place}. المخاطَبون: ${info[1]}. الغرض والموضوع العام: ${info[2]}. المسرح الجغرافي: ${info[3]}.`],
  ["الخلفية السياسية",s.pol],["الخلفية الاجتماعية",s.soc],["الخلفية الدينية",s.rel],
  ["الخلفية الاقتصادية",s.eco],["الخلفية الثقافية والأدبية",s.cul],
  ["هل استخدم الكاتب الظروف المحيطة؟",s.use],
  ["نصوص تضيئها الخلفيات",s.texts],
  ["خط زمني",(s.tl||"").split("؛").map(x=>x.trim()).join("\n")],
  ["أماكن وآثار",(s.places||"").split("؛").map(x=>x.trim()).join("\n")],
  ["المصادر",`النص فاندايك حرفياً للآيات. خلفيات تاريخية عامة معروفة بدرجة ثقة معلّمة (${s.conf||"راجح عند كثيرين"})، وتفاسير معتمدة بملخصات بتصرف مع الاسم والمصدر: ${APPROVED_COMMENTATORS.join("، ")}. لا صور خارجية؛ الخرائط رسوم توضيحية مولّدة.`],
 ];
}
function mainPoints(code){
 const deep=deepStudy(code); if(deep&&deep.mainPoints) return deep.mainPoints;
 const info=BOOK_INFO[code]||[],s=STUDY_BOOKS[code]||{};
 const texts=(s.texts||"").split("؛").map(x=>x.trim()).filter(Boolean);
 return [
  [info[2]||"موضوع السفر",texts[0]||"",`قلب سفر ${shortName(bookByCode(code))}: ${info[2]}، موجّه إلى ${info[1]}.`,"اربط عظتك أو دراستك بهذا القلب لا بفرع جانبي."],
  ["الله يعمل في الظروف",texts[1]||"",s.use||"","ابحث عن عمل الله في ظروفك كما في ظروفهم."],
  ["دعوة للاستجابة",texts[2]||texts[0]||"",`الخلفية الدينية: ${s.rel||""}`,"خطوة طاعة عملية هذا الأسبوع من نص السفر."],
 ];
}
function mainPointsHtml(code){
 return `<div class="card"><h2>النقاط الرئيسية</h2>
 ${mainPoints(code).map((p,i)=>`<h3 class="axis-title">${i+1}. ${esc(p[0])} <span class="verse" style="font-size:17px">${esc(p[1])}</span></h3>
 <p>${esc(p[2])}</p><p><b class="gold">التطبيق:</b> ${esc(p[3])}</p>`).join("")}</div>`;
}
function bodyHtml(body){return String(body||"").split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{
 if(x.startsWith("####"))return `<div class="card" style="background:var(--card2);margin:10px 0"><h3 style="margin-top:0">${esc(x.replace(/^####\s*/,""))}</h3></div>`;
 if(x.startsWith("###"))return `<h3>${esc(x.replace(/^###\s*/,""))}</h3>`;
 if(/^(من أين أخذها|ماذا فعل بها|كيف استخدمها)/.test(x))return `<p><b class="gold">${esc(x)}</b></p>`;
 if(x.startsWith(">"))return `<blockquote class="verse" style="border-right:4px solid var(--gold);margin:10px 0;padding:6px 14px;background:var(--card2);border-radius:10px">${esc(x.replace(/^>\s*/,""))}</blockquote>`;
 return `<p>${esc(x)}</p>`;}).join("");}
function imagesHtml(deep){if(!deep||!deep.images||!deep.images.length)return "";
 return deep.images.map(im=>`<figure style="margin:12px 0"><img src="${esc(im.src)}" alt="${esc(im.caption||"")}" loading="lazy" style="width:100%;border-radius:14px;border:1px solid var(--line)">
 <figcaption class="mut">${esc(im.caption||"")} — <a href="${esc(im.href||"#")}" target="_blank" rel="noopener" style="color:var(--gold)">${esc(im.credit||"ويكيميديا كومنز")}</a></figcaption></figure>`).join("");}
function contextRichHtml(code){
 const secs=studySections(code);
 return `<div class="card"><h2>السياق والخلفية</h2>
 ${secs.slice(0,8).map(([t,body])=>`<h3>${esc(t)}</h3>${bodyHtml(body)}`).join("")}</div>`;
}
async function renderStudy(app){
 await loadBooks();
 app.innerHTML=`<div style="text-align:center"><h1>البحث والدراسة</h1>
 <div class="mut">ادرس الكتاب بالكتاب: خلفيات، شواهد، لغات أصلية، تفاسير معتمدة</div></div>
 ${mainNav("study")}
 <div class="card"><h2>بحث شامل</h2>
 <input id="q" placeholder="ابحث بكلمة أو موضوع أو شاهد: إيمان، رومية 10، محبة الله...">
 <div style="margin-top:10px"><button class="primary" id="doSearch">ابحث</button></div>
 <p class="mut">تفتح النتائج في شاشة مستقلة مع زر رجوع.</p></div>
 <div class="card"><h2>أقسام الدراسة</h2>
 <button class="filebtn" data-go="books">📖 خلفيات الأسفار — دراسة لكل سفر من 66</button>
 <button class="filebtn" data-go="passage">🔍 دراسة آية / مقطع معمقة</button>
 <button class="filebtn" data-go="topics">🗂️ فهرس المواضيع الكتابية</button>
 <button class="filebtn" data-go="timeline">⏳ الخط الزمني العام</button>
 <button class="filebtn" data-go="places">🗺️ الأماكن الكتابية</button>
 <button class="filebtn" data-go="lexicon">🔤 قاموس اللغات الأصلية — بحث بسترونج</button></div>
 ${offlineCardHtml()}
 <div class="card"><h2>دراسة مميزة</h2>
 <button class="filebtn" id="romansStudy">رسالة بولس الرسول إلى أهل رومية — العالم الذي كُتبت فيه، وكيف تكلّم بولس إليه</button></div>`;
 wireNav(); wireOffline();
 $("#romansStudy").onclick=()=>{state.bookStudy="ROM";state.view="bookStudy";render();window.scrollTo(0,0);};
 document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{state.view=b.dataset.go;render();window.scrollTo(0,0);});
 $("#doSearch").onclick=()=>doSearch($("#q").value);
 $("#q").onkeydown=e=>{if(e.key==="Enter")doSearch(e.target.value);};
}
async function doSearch(raw){
 const out=$("#searchOut"),q=norm(raw);
 if(q.length<2){out.innerHTML='<p class="mut">اكتب كلمة من حرفين على الأقل.</p>';return;}
 out.innerHTML='<p class="mut">جارٍ البحث في النص والدراسات والملفات…</p>';
 await loadBooks();
 let html="";
 // شاهد مباشر؟
 const m=raw.match(/(\d+)\s*[:：]\s*(\d+)/);
 const bk=books.find(b=>q.includes(norm(shortName(b)))||norm(shortName(b)).includes(q.split(" ")[0]));
 if(m&&bk) html+=`<h3>دراسة مقطع</h3><button class="result" data-passage="${bk.code}|${m[1]}|${m[2]}|${m[2]}">🔍 دراسة ${esc(shortName(bk))} ${m[1]}: ${m[2]} معمقة</button>`;
 // مواضيع
 const tp=TOPICS.concat(typeof TOPICS_EXTRA!=="undefined"?TOPICS_EXTRA:[]).filter(t=>norm(t[0]).includes(q)||q.includes(norm(t[0])));
 if(tp.length) html+=`<h3>مواضيع</h3>`+tp.map(t=>`<button class="result" data-topic="${esc(t[0])}">🗂️ موضوع: ${esc(t[0])} (${t[1].length} شاهداً)</button>`).join("");
 // دراسات أسفار
 const bs=books.filter(b=>{const s=STUDY_BOOKS[b.code]||{};const d=deepStudy(b.code)||{};return norm(shortName(b)).includes(q)||norm(Object.values(s).join(" ")+" "+JSON.stringify(d)).includes(q);}).slice(0,8);
 if(bs.length) html+=`<h3>دراسات خلفية أسفار</h3>`+bs.map(b=>`<button class="result" data-book="${b.code}">📖 دراسة سفر ${esc(shortName(b))} — ${esc((BOOK_INFO[b.code]||[])[2]||"")}</button>`).join("");
 // ملفات عظات
 const fs=files.filter(f=>norm(JSON.stringify(f)).includes(q));
 if(fs.length) html+=`<h3>ملفات عظاتك</h3>`+fs.map(f=>`<button class="result" data-file="${f.id}">✍️ ${esc(f.bookName)} ${f.chapter}: ${verseRange(f.from,f.to)} — ${esc((f.edited&&f.edited.title)||(f.titles&&f.titles[f.chosenTitle])||"")}</button>`).join("");
 const lx=lexSearch(raw);
 if(lx.length)html+=`<h3>قاموس اللغات الأصلية (${lx.length})</h3>`+lx.slice(0,10).map(w=>`<button class="result" data-lex="${esc(w.strong)}">${esc(w.form)} <span dir="ltr">${esc(w.tr)}</span> — ${esc(w.lang)} سترونج ${esc(w.strong)}: ${esc(w.meaning)}</button>`).join("");
 const allPlaces=PLACES.concat(typeof PLACES_EXTRA!=="undefined"?PLACES_EXTRA:[]);
 const pl=allPlaces.filter(p=>norm(p[0]).includes(q)||norm(p[1]).includes(q));
 if(pl.length)html+=`<h3>أماكن كتابية</h3>`+pl.slice(0,6).map(p=>`<button class="result" data-go2="places">📍 ${esc(p[0])} — ${esc(p[1])}</button>`).join("");
 // آيات فاندايك
 let verses=[];
 for(const b of books){
  if(verses.length>=60)break;
  const data=await loadBook(b.code);
  for(let c=0;c<data.length&&verses.length<60;c++)
   for(let v=0;v<data[c].length&&verses.length<60;v++)
    if(norm(data[c][v]).includes(q)) verses.push([b,c+1,v+1,data[c][v]]);
 }
 if(verses.length) html+=`<h3>آيات من فاندايك (${verses.length}${verses.length>=60?"+":""})</h3>`+
  verses.map(([b,c,v,t])=>`<button class="result" data-passage="${b.code}|${c}|${v}|${v}"><span class="verse">${esc(t)}</span><br><span class="gold">(${esc(shortName(b))} ${c}: ${v})</span> — اضغط لدراسة معمقة</button>`).join("");
 out.innerHTML=html||'<p class="mut">لا نتائج. جرّب كلمة أخرى أو شاهداً مثل: رومية 10: 9</p>';
 wireStudyLinks(out);
}
function wireStudyLinks(root){
 root.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>{state.bookStudy=b.dataset.book;state.view="bookStudy";render();window.scrollTo(0,0);});
 root.querySelectorAll("[data-passage]").forEach(b=>b.onclick=()=>{const[a,c,f,t]=b.dataset.passage.split("|");state.passage={code:a,ch:+c,from:+f,to:+t};state.view="passageStudy";render();window.scrollTo(0,0);});
 root.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>{state.topicListScroll=window.scrollY||0;state.topic=b.dataset.topic;state.naveTopic=null;state.view="topics";render();});
 root.querySelectorAll("[data-file]").forEach(b=>b.onclick=()=>{state.fileId=b.dataset.file;state.tab="structure";state.view="file";render();window.scrollTo(0,0);});
 root.querySelectorAll("[data-lex]").forEach(b=>b.onclick=()=>{state.view="lexicon";render().then(()=>{const i=$("#lexSearchQ");if(i){i.value=b.dataset.lex;$("#lexSearchGo").click();}});window.scrollTo(0,0);});
 root.querySelectorAll("[data-go2]").forEach(b=>b.onclick=()=>{state.view=b.dataset.go2;render();window.scrollTo(0,0);});
}
async function renderBooks(app){
 await loadBooks();
 const group=(title,list)=>`<h2>${title}</h2>`+list.map(b=>`<button class="filebtn" data-book="${b.code}">📖 ${esc(shortName(b))} <span class="mut">— ${esc((BOOK_INFO[b.code]||[])[2]||"")}</span></button>`).join("");
 app.innerHTML=`<button class="back" id="back">→ رجوع</button><h1>خلفيات الأسفار</h1>
 <p class="mut">دراسة خلفية لكل سفر من 66: سياق ونقاط رئيسية وخط زمني وأماكن ومصادر، بدرجات ثقة معلّمة.</p>
 <input id="bf" placeholder="صفِّ الأسفار بالاسم أو الموضوع..."><div id="blist">
 ${group("العهد القديم",books.slice(0,39))}${group("العهد الجديد",books.slice(39))}</div>`;
 $("#back").onclick=()=>{state.view="study";render();};
 wireStudyLinks(app);
 $("#bf").oninput=e=>{const q=norm(e.target.value);
  app.querySelectorAll("[data-book]").forEach(b=>{b.style.display=!q||norm(b.textContent).includes(q)?"":"none";});};
}
function svgMap(places){
 const pts=places.map((p,i)=>{const x=12+((i*29)%76),y=18+((i*37)%64);
  return `<circle cx="${x}" cy="${y}" r="3.2" fill="#e0a83c"/><text x="${x}" y="${y-5}" fill="#f3e9d7" font-size="5.5" text-anchor="middle">${esc(p[0])}</text>`;}).join("");
 return `<svg viewBox="0 0 100 100" style="width:100%;background:#1d2b3a;border:1px solid var(--line);border-radius:14px" role="img" aria-label="خريطة توضيحية">
 <path d="M8,0 C20,30 14,60 24,100 L0,100 L0,0 Z" fill="#274b63"/>
 <text x="10" y="52" fill="#8fc3ff" font-size="5" transform="rotate(-90 10 52)">البحر المتوسط</text>
 <path d="M62,8 C58,34 66,58 60,92" stroke="#8fc3ff" stroke-width="1.6" fill="none"/>
 <text x="70" y="50" fill="#8fc3ff" font-size="5">نهر الأردن</text>${pts}</svg>
 <p class="mut">خريطة توضيحية مولّدة داخل التطبيق (مواضع تقريبية للتصور، لا للملاحة).</p>`;
}
async function renderBookStudy(app){
 await loadBooks();
 const code=state.bookStudy||"ROM",b=bookByCode(code),name=shortName(b),s=STUDY_BOOKS[code]||{};
 const secs=studySections(code);
 const rich=deepStudy(code);
 const words=secs.map(x=>x[1]).join(" ").length;
 const places=(s.places||"").split("؛").map(x=>x.split(":").map(y=>y.trim())).filter(x=>x[0]);
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>
 <div class="hero"><span class="badge">خلفيات الأسفار · ${books.indexOf(b)<39?"العهد القديم":"العهد الجديد"}</span>
 <h2>${esc(rich?rich.title:"سفر "+name+" — العالم الذي كُتب فيه، وكيف تكلّم الكاتب إليه")}</h2>
 <p>${esc(rich?rich.intro:`${(BOOK_INFO[code]||[])[0]} يكتب إلى ${(BOOK_INFO[code]||[])[1]}. التاريخ: ${s.date}. مكان الكتابة/المسرح: ${s.place}. الموضوع العام: ${(BOOK_INFO[code]||[])[2]}. هذه الدراسة ترسم ذلك العالم، ثم تسأل: هل استخدم الكاتب هذه الظروف في نصه؟`)}</p>
 <span class="chip">⏱ قراءة نحو ${Math.max(3,Math.round(words/900))} دقائق</span>
 <span class="chip">📚 مصادر معتمدة مذكورة</span>${confBadge(s.conf||"راجح عند كثيرين")}</div>
 ${rich?`<div class="card"><h2>الجواب باختصار</h2><p>${esc(rich.answer)}</p></div>`:""}
 ${mainPointsHtml(code)}
 <div class="card toc"><h2>المحتويات</h2>${secs.map((x,i)=>`<div><b>${i+1}</b> ${esc(x[0])}</div>`).join("")}</div>
 ${secs.map((x,i)=>`<div class="card"><h2>${i+1}. ${esc(x[0])}</h2>${bodyHtml(x[1])}${i===4?imagesHtml(rich):""}</div>`).join("")}
 <div class="card"><h2>خريطة الأماكن</h2>${svgMap(places)}
 ${places.map(p=>`<h3>${esc(p[0])}</h3><p>${esc(p[1]||"")}</p>`).join("")}</div>
 <button class="primary" id="toSermon">جهّز عظة من هذا السفر</button>
 <button id="toPassage">ادرس مقطعاً من هذا السفر</button>`;
 $("#back").onclick=()=>{state.view="books";render();};
 $("#toSermon").onclick=()=>{state.view="home";render();};
 $("#toPassage").onclick=()=>{state.passage={code,ch:1,from:1,to:5};state.view="passageStudy";render();window.scrollTo(0,0);};
}
async function renderPassagePicker(app){
 await loadBooks();
 const p=state.passage||{code:"ROM",ch:10,from:8,to:11};
 app.innerHTML=`<button class="back" id="back">→ رجوع</button><h1>دراسة آية / مقطع معمقة</h1>
 <div class="card"><label>السفر</label><select id="pb">${books.map(b=>`<option value="${b.code}">${esc(shortName(b))}</option>`).join("")}</select>
 <div class="row"><div><label>الإصحاح</label><select id="pc"></select></div>
 <div><label>من آية</label><input id="pf" type="number" min="1" value="${p.from}"></div>
 <div><label>إلى آية</label><input id="pt" type="number" min="1" value="${p.to}"></div></div>
 <div style="margin-top:12px"><button class="primary" id="goP">افتح الدراسة المعمقة</button></div>
 <div id="pmsg" class="mut"></div></div>`;
 $("#back").onclick=()=>{state.view="study";render();};
 const bs=$("#pb"),cs=$("#pc");bs.value=p.code;
 const fill=()=>{const b=bookByCode(bs.value);cs.innerHTML=Array.from({length:b.chapters},(_,i)=>`<option>${i+1}</option>`).join("");};
 fill();cs.value=String(p.ch);bs.onchange=fill;
 $("#goP").onclick=async()=>{const code=bs.value,ch=+cs.value,from=+$("#pf").value,to=+$("#pt").value;
  const data=await loadBook(code),n=(data[ch-1]||[]).length;
  if(from<1||to<from||to>n){$("#pmsg").textContent=`تنبيه: إصحاح ${ch} فيه ${n} آية.`;return;}
  state.passage={code,ch,from,to};state.view="passageStudy";render();window.scrollTo(0,0);};
}
async function passageStudyHtml(p){
 await loadBooks();
 const b=bookByCode(p.code),name=shortName(b),data=await loadBook(p.code),ch=data[p.ch-1]||[];
 const vs=ch.slice(p.from-1,p.to),before=ch.slice(Math.max(0,p.from-4),p.from-1),after=ch.slice(p.to,p.to+3);
 const plain=norm(vs.join(" "));
 const words=await matchWords(p.code,p.ch,p.from,p.to);
 const refs=[];const seen=new Set();
 for(const [k,list] of KEY_REFS.concat(typeof KEY_REFS_EXTRA!=="undefined"?KEY_REFS_EXTRA:[])) if(plain.includes(norm(k))) for(const [c,cc,v] of list){const id=c+cc+":"+v;if(!seen.has(id)&&!(c===p.code&&cc===p.ch)){seen.add(id);refs.push({code:c,ch:cc,v,note:"مرتبط بموضوع «"+k+"»"});}}
 let refsHtml="";
 for(const r of refs.slice(0,12)){const rb=bookByCode(r.code);
  refsHtml+=`<h3>${esc(rb?shortName(rb):r.code)} ${r.ch}: ${r.v} <span class="mut">(${esc(r.note)})</span></h3>
  <p class="verse">${esc(await refText(r.code,r.ch,r.v))}</p>
  <button data-passage="${r.code}|${r.ch}|${r.v}|${r.v}">ادرس هذا الشاهد</button>`;}
 return `<div class="hero"><span class="badge">دراسة مقطع معمقة</span>
 <h2>${esc(name)} ${p.ch}: ${verseRange(p.from,p.to)}</h2>
 ${vs.map((v,i)=>`<p class="verse"><b class="gold">${p.from+i}</b> ${esc(v)}</p>`).join("")}
 <p class="mut">(${esc(name)} ${p.ch}: ${verseRange(p.from,p.to)}) — فاندايك حرفياً</p></div>
 ${mainPointsHtml(p.code)}
 <div class="card"><h2>السياق القريب</h2>
 ${before.length?`<h3>ما يسبق النص</h3>${before.map((v,i)=>`<p class="verse"><b class="gold">${p.from-before.length+i}</b> ${esc(v)}</p>`).join("")}`:""}
 ${after.length?`<h3>ما يلي النص</h3>${after.map((v,i)=>`<p class="verse"><b class="gold">${p.to+1+i}</b> ${esc(v)}</p>`).join("")}`:""}
 <p>اقرأ الإصحاح كاملاً قبل التطبيق: الفكرة تُفهم من تسلسلها لا من آية مقتطعة.</p></div>
 ${contextRichHtml(p.code)}
 ${originalHtml(words,p.from,p.to)}
 <div class="card"><h2>تحليل وبنية المقطع</h2>${textAnalysisHtml(vs,p.from)}${illustrationsHtml(vs.join(" "))}</div>
 <div class="card"><h2>الشواهد المتقاطعة</h2>${refsHtml||"<p>لا شواهد موضوعية جاهزة لهذا المقطع؛ ابحث بكلماته في البحث الشامل.</p>"}</div>
 <div class="card"><h2>تفاسير معتمدة — مقارنة</h2>
 <p class="mut">ملخصات منهج بتصرف مع الاسم والمصدر، لا اقتباسات مختلقة؛ راجع شرح كل مفسر لهذا المقطع تحديداً قبل الوعظ.</p>
 ${commentaryCompareHtml()}</div>
 <div class="card"><h2>أسئلة دراسة وتطبيق</h2>
 <p>1. ما الفكرة الرئيسية في المقطع بجملة واحدة؟</p>
 <p>2. ماذا يكشف النص عن الله، وماذا يكشف عن الإنسان؟</p>
 <p>3. كيف تضيء خلفية السفر فهمك لهذه الآيات؟</p>
 <p>4. ما الوعد أو الوصية أو التحذير الذي يمس حياتك اليوم؟</p>
 <p>5. ما خطوة طاعة محددة هذا الأسبوع، ومن تشاركه بها؟</p></div>`;
}
function commentaryCompareHtml(){
 const rows=[
  ["متى هنري","تفسير مختصر (مشاع عام)","تعليم عملي للقلب من النص في سياقه الكتابي","للتطبيق والوعظ الدافئ"],
  ["جون جيل","شرح الكتاب المقدس (مشاع عام)","لاهوتي مفصّل، كلمات أصلية وتراث يهودي","للتعمق اللاهوتي والدفاعي"],
  ["ألبرت بارنز","ملاحظات بارنز (مشاع عام)","معاني كلمات وتراكيب ومقارنة شواهد","للتحقق من فهم النص"],
  ["آدم كلارك","تفسير كلارك (مشاع عام)","لغات أصلية وخلفية تاريخية واسعة","للخلفية واللغات"],
  ["وليام ماكدونالد","تفسير الكتاب المقدس للمؤمن","عملي مبسط يربط النص بالحياة اليومية","للتطبيق البسيط الواضح"],
  ["ديفيد كوزيك","Enduring Word","آية بآية بلغة واضحة وخلفية وتطبيق","للدراسة المنظمة السريعة"],
  ["ناشد حنا","كتابات عربية","تعليم عملي وتطبيق شخصي بلغة عربية قريبة","للقارئ العربي والتلمذة"],
 ];
 return `<table class="cmp"><tr><th>المفسر</th><th>المصدر</th><th>منهجه</th><th>يفيدك في</th></tr>
 ${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
}
async function renderPassageStudy(app){
 const p=state.passage||{code:"ROM",ch:10,from:8,to:11};
 app.innerHTML=`<button class="back" id="back">→ رجوع</button>`+await passageStudyHtml(p)+
 `<button class="primary" id="toSermon">جهّز عظة من هذا المقطع</button>`;
 $("#back").onclick=()=>{state.view="study";render();};
 wireStudyLinks(app);wireOriginal(app);
 $("#toSermon").onclick=async()=>{const f=await generateFile({code:p.code,ch:p.ch,from:p.from,to:p.to,occasion:"بدون مناسبة محددة",focus:""});
  files.unshift(f);saveFiles();state.fileId=f.id;state.tab="structure";state.view="file";render();window.scrollTo(0,0);};
}
async function renderTopics(app){
 const sel=state.topic;
 if(sel){
  // شاشة مستقلة: لا قائمة فهرس فوق التفاصيل ولا تحتها
  app.innerHTML=`<button class="back screen-back" id="back">→ رجوع</button>
  <h1>موضوع كتابي</h1><div id="topicBody"><p class="mut">جارٍ تحميل الموضوع…</p></div>`;
  window.scrollTo(0,0);
  $("#back").onclick=()=>{state.topic=null;state.naveTopic=null;state.view="topics";
   state.restoreTopicScroll=state.topicListScroll||0;render();};
  const bodyEl=$("#topicBody");
  await loadBooks();
  const ALL_TOPICS=TOPICS.concat((typeof TOPICS_EXTRA!=="undefined"?TOPICS_EXTRA:[]).filter(t=>!TOPICS.some(x=>x[0]===t[0])));
  const t=ALL_TOPICS.find(x=>x[0]===sel);
  let body="";
  if(t){body=`<div class="card"><h2>موضوع: ${esc(t[0])}</h2>`;
   for(const [c,ch,v] of t[1]){const b=bookByCode(c);
    body+=`<h3>${esc(b?shortName(b):c)} ${ch}: ${v}</h3><p class="verse">${esc(await refText(c,ch,v))}</p>
    <button data-passage="${c}|${ch}|${v}|${v}">ادرس هذا الشاهد</button>`;}
   body+="</div>";}
  if(!document.contains(bodyEl)||state.topic!==sel)return;
  bodyEl.innerHTML=body||'<div class="card"><p>لم يُعثر على هذا الموضوع في الفهرس.</p></div>';
  wireStudyLinks(bodyEl);
  return;
 }
 await loadBooks();
 const ALL_TOPICS=TOPICS.concat((typeof TOPICS_EXTRA!=="undefined"?TOPICS_EXTRA:[]).filter(t=>!TOPICS.some(x=>x[0]===t[0])));
 app.innerHTML=`<button class="back screen-back" id="back">→ رجوع</button><h1>فهرس المواضيع الكتابية</h1>
 <div class="card">${ALL_TOPICS.map(t=>`<button data-topic="${esc(t[0])}">${esc(t[0])}</button>`).join("")}</div>`;
 $("#back").onclick=()=>{state.view="study";render();};
 wireStudyLinks(app);
 app.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>{
  state.topicListScroll=window.scrollY||0;
  state.topic=b.dataset.topic;state.naveTopic=null;state.view="topics";render();
 });
 if(state.restoreTopicScroll!=null){
  const y=state.restoreTopicScroll;state.restoreTopicScroll=null;
  requestAnimationFrame(()=>window.scrollTo(0,y));
  setTimeout(()=>window.scrollTo(0,y),60);
 }
}
async function renderTimeline(app){
 app.innerHTML=`<button class="back" id="back">→ رجوع</button><h1>الخط الزمني العام</h1>
 <div class="card"><div class="tl">${TIMELINE.concat(typeof TIMELINE_EXTRA!=="undefined"?TIMELINE_EXTRA:[]).map(t=>`<div><b>${esc(t[0])}</b><br>${esc(t[1])}<br><span class="mut">${esc(t[2])}</span></div>`).join("")}</div></div>`;
 $("#back").onclick=()=>{state.view="study";render();};
}
async function renderPlaces(app){
 await loadBooks();
 const ALL_PLACES=PLACES.concat((typeof PLACES_EXTRA!=="undefined"?PLACES_EXTRA:[]).filter(p=>!PLACES.some(x=>x[0]===p[0])));
 const pts=ALL_PLACES.map(p=>`<circle cx="${p[2]}" cy="${100-p[3]}" r="2.4" fill="#e0a83c"/><text x="${p[2]}" y="${96-p[3]}" fill="#f3e9d7" font-size="4.6" text-anchor="middle">${esc(p[0])}</text>`).join("");
 let cards="";
 for(const p of ALL_PLACES){cards+=`<div class="card"><h2>📍 ${esc(p[0])}</h2><p>${esc(p[1])}</p>`;
  for(const [c,ch,v] of p[4]){const b=bookByCode(c);
   cards+=`<p class="verse">${esc(await refText(c,ch,v))} <span class="gold">(${esc(b?shortName(b):c)} ${ch}: ${v})</span></p>
   <button data-passage="${c}|${ch}|${v}|${v}">ادرس الشاهد</button>`;}
  cards+="</div>";}
 app.innerHTML=`<button class="back" id="back">→ رجوع</button><h1>الأماكن الكتابية</h1>
 <div class="card"><svg viewBox="0 0 100 100" style="width:100%;background:#1d2b3a;border:1px solid var(--line);border-radius:14px" role="img" aria-label="خريطة أماكن توضيحية">
 <path d="M0,0 L30,0 C22,30 26,65 16,100 L0,100 Z" fill="#274b63"/>
 <text x="12" y="55" fill="#8fc3ff" font-size="5" transform="rotate(-90 12 55)">البحر المتوسط</text>${pts}</svg>
 <p class="mut">خريطة توضيحية مولّدة داخل التطبيق بمواضع نسبية تقريبية، لا صور خارجية.</p></div>${cards}`;
 $("#back").onclick=()=>{state.view="study";render();};
 wireStudyLinks(app);
}

// ---------- محرك اللغات الأصلية والقاموس الموسع ----------
let _lexCache=null;
function lexAll(){
 if(_lexCache)return _lexCache;
 const raw=(typeof LEXICON!=="undefined")?LEXICON:[];
 _lexCache=raw.map(a=>({triggers:String(a[0]||"").split("|").map(x=>x.trim()).filter(Boolean),
  lemma:a[1],tr:a[2],pron:a[3],strong:a[4],lang:a[5],root:a[6],morph:a[7],meaning:a[8],range:a[9],
  occ:a[10],bg:a[11],use:a[12],warn:a[13]||""}));
 return _lexCache;
}
const AR_SUFFIX=["هما","هما","هم","هن","ها","كم","كن","نا","ني","تم","تن","وا","ون","ين","ان","ات","ت","ه","ك","ي"];
function tokenVariants(tok){
 const out=new Set([tok]);let frontier=[tok];
 const prefs=["وال","فال","بال","كال","لل","ال","و","ف","ب","ل","ك","س"];
 for(let i=0;i<3;i++){const nf=[];
  for(const t of frontier){for(const pr of prefs)if(t.startsWith(pr)&&t.length-pr.length>=2){const v=t.slice(pr.length);if(!out.has(v)){out.add(v);nf.push(v);}}
   for(const su of AR_SUFFIX)if(t.endsWith(su)&&t.length-su.length>=3){const v=t.slice(0,-su.length);if(!out.has(v)){out.add(v);nf.push(v);}}}
  frontier=nf;if(!frontier.length)break;}
 return out;
}
function triggerHit(trigger,verseNorm,tokens){
 const t=norm(trigger); if(!t)return -1;
 if(t.includes(" "))return verseNorm.indexOf(t);
 for(let i=0;i<tokens.length;i++){
  for(const v of tokenVariants(tokens[i])){
   if(v===t)return i;
   if(t.length>=3&&v.startsWith(t)&&AR_SUFFIX.includes(v.slice(t.length)))return i;
  }}
 return -1;
}
function isOT(code){const i=books.findIndex(b=>b.code===code);return i>=0&&i<39;}
async function matchWords(code,ch,from,to){
 await loadBooks();
 const vs=await versesOf(code,ch,from,to);
 const key=code+"|"+ch+"|"+from+"|"+to;
 if(typeof PASSAGE_DEEP!=="undefined"){
  if(PASSAGE_DEEP[key])return PASSAGE_DEEP[key].map(w=>({...w,verses:[w.v],deep:true}));
  for(const k of Object.keys(PASSAGE_DEEP)){
   const [c,cc,f0,t0]=k.split("|");
   if(c===code&&+cc===ch&&from>=+f0&&to<=+t0)
    return PASSAGE_DEEP[k].filter(w=>w.v>=from&&w.v<=to).map(w=>({...w,verses:[w.v],deep:true}));
  }}
 const ot=isOT(code);
 const pool=lexAll().filter(w=>ot?(w.lang.includes("عبرية")||(w.lang.includes("آرامية")&&String(w.strong).startsWith("H"))):(w.lang.includes("يونانية")||(w.lang.includes("آرامية")&&String(w.strong).startsWith("G"))));
 const found=new Map();
 vs.forEach((verse,vi)=>{
  const vnum=from+vi,vn=norm(verse),tokens=vn.split(/[^\u0621-\u064A]+/).filter(Boolean);
  for(const w of pool){
   let pos=-1,hitAr="";
   for(const tr of w.triggers){const h=triggerHit(tr,vn,tokens);if(h>=0){pos=h;hitAr=tr;break;}}
   if(pos<0)continue;
   const id=w.strong+"|"+w.lemma;
   if(found.has(id)){const e=found.get(id);if(!e.verses.includes(vnum))e.verses.push(vnum);}
   else found.set(id,{...w,v:vnum,verses:[vnum],ar:hitAr,pos,form:w.lemma,ctx:"وردت في آية "+vnum+" بلفظ «"+hitAr+"»؛ دلالتها هنا تُقرأ من سياق الآية والمقطع كله لا من القاموس وحده: "+w.meaning});
  }});
 return [...found.values()].sort((a,b)=>a.v-b.v||a.pos-b.pos).slice(0,60);
}
function lexSearch(q){
 const nq=norm(q),lq=String(q||"").toLowerCase().trim();
 if(!nq&&!lq)return [];
 return lexAll().filter(w=>{
  const strong=String(w.strong||"").toLowerCase();
  return strong===lq||strong.replace(/^[gh]/,"")===lq.replace(/^[gh]/,"")
   ||norm(w.lemma).includes(nq)||String(w.lemma||"").includes(q)
   ||String(w.tr||"").toLowerCase().includes(lq)
   ||w.triggers.some(t=>norm(t).includes(nq)||nq.includes(norm(t)))
   ||norm(w.meaning).includes(nq);
 }).slice(0,60).map(w=>({...w,v:0,verses:[],ar:w.triggers[0]||"",form:w.lemma,ctx:""}));
}
let _wordCards=[];
function wordCardText(w){
 return [w.form+" ("+w.tr+"، "+w.pron+") — "+w.lang+"، سترونج "+w.strong,
  w.ar?"في النص: «"+w.ar+"»"+(w.verses&&w.verses.length?" (آية "+w.verses.join("، ")+")":""):"",
  "الجذر/الصيغة المعجمية: "+(w.root||w.lemma),
  "التحليل الصرفي: "+(w.morph||""),
  "المعنى: "+(w.meaning||""),
  w.range?"مدى المعاني: "+w.range:"",
  "الورود: "+(w.occ||""),
  w.bg?"الخلفية/السبعينية: "+w.bg:"",
  w.ctx?"في سياق المقطع: "+w.ctx:"",
  w.use?"في خدمة العظة: "+w.use:"",
  w.warn?"تنبيه: "+w.warn:""].filter(Boolean).join("\n");
}
function wordCardHtml(w,i,open){
 const search=norm([w.form,w.lemma,w.tr,w.pron,w.strong,w.ar,(w.triggers||[]).join(" "),w.meaning].join(" "));
 return `<details class="wordcard" data-word="${i}" data-verse="${w.v||0}" data-search="${esc(search)}" ${open?"open":""}>
 <summary><span style="color:var(--red);font-weight:800;font-size:22px">${esc(w.form)}</span>
 <span class="mut" dir="ltr">${esc(w.tr||"")}</span> <span class="gold">${esc(w.pron||"")}</span>
 ${w.ar?`<span class="chip">«${esc(w.ar)}»${w.verses&&w.verses.length?" · آية "+w.verses.join("، "):""}</span>`:""}
 <span class="badge">${esc(w.lang||"")} · سترونج ${esc(w.strong||"")}</span></summary>
 <p><b class="gold">الجذر / الصيغة المعجمية:</b> ${esc(w.root||w.lemma||"")}</p>
 <p><b class="gold">التحليل الصرفي:</b> ${esc(w.morph||"")}</p>
 <p><b class="gold">المعنى الأساسي:</b> ${esc(w.meaning||"")}</p>
 ${w.range?`<p><b class="gold">مدى المعاني:</b> ${esc(w.range)}</p>`:""}
 <p><b class="gold">الورود ومواضعه المهمة:</b> ${esc(w.occ||"")}</p>
 ${w.bg?`<p><b class="gold">الخلفية العبرية / السبعينية:</b> ${esc(w.bg)}</p>`:""}
 ${w.ctx?`<p><b class="gold">دلالتها في سياق المقطع:</b> ${esc(w.ctx)}</p>`:""}
 ${w.use?`<p><b class="gold">أثرها في العظة والتطبيق:</b> ${esc(w.use)}</p>`:""}
 ${w.warn?`<p style="color:var(--red)"><b>تنبيه مغالطة:</b> ${esc(w.warn)}</p>`:""}
 <button data-copyword="${i}">نسخ بطاقة الكلمة</button></details>`;
}
function originalHtml(words,from,to){
 _wordCards=words;
 const verses=[...new Set(words.flatMap(w=>w.verses||[]))].sort((a,b)=>a-b);
 return `<div class="card"><h2>الكلمات باللغات الأصلية (${words.length} كلمة)</h2>
 <p class="mut">كل الكلمات المفتاحية الواردة فعلاً في المقطع، مرتبة بحسب ورودها في الآيات، ببطاقات قابلة للطي. افتح أي بطاقة للتحليل الكامل.</p>
 <div class="row"><div><label>بحث بالكلمة الأصلية أو العربية أو سترونج</label><input id="lexQ" placeholder="مثال: πίστις أو G4102 أو إيمان"></div>
 <div><label>تصفية بحسب الآية</label><select id="lexVerse"><option value="0">كل الآيات</option>${verses.map(v=>`<option value="${v}">آية ${v}</option>`).join("")}</select></div></div>
 <div style="margin:8px 0"><button id="lexOpenAll">افتح الكل</button><button id="lexCloseAll">اطوِ الكل</button>
 <span class="mut" id="lexCount">يظهر ${words.length} من ${words.length}</span></div>
 <div id="lexList">${words.length?words.map((w,i)=>wordCardHtml(w,i,i<2)).join(""):"<p>لا كلمات من القاموس الموسع في هذا المقطع؛ جرّب بحث القاموس العام من قسم البحث والدراسة.</p>"}</div>
 <p class="mut">تنبيه دقة: لا تبنِ معنى على جذر الكلمة وحده (مغالطة الاشتقاق) ولا على كلمة واحدة معزولة؛ السياق والاستعمال في المواضع الأخرى هما الحكَم. أعداد الورود تقريبية، وأي كلمة تُبنى عليها نقطة محورية يُتحقق منها في قاموس مرجعي (BDB للعبري، أبوت-سميث/BDAG لليوناني).</p>
 <h3>كيف تدرس كلمة أصلية؟</h3>
 <p>1. حدّد صيغتها كما وردت ورقم سترونج. 2. حلّل صرفها: زمن الفعل وصيغته قد يحملان المعنى. 3. اقرأ مواضع ورودها المهمة في سياقاتها. 4. لاحظ مدى دلالتها لا معنى واحداً جامداً. 5. اسأل: ماذا أضاف الأصل لفهم هذه الآية تحديداً؟ 6. قدّمها للسامعين بجملة بسيطة واحدة دون استعراض.</p></div>`;
}
function wireOriginal(root){
 const q=root.querySelector("#lexQ"),sel=root.querySelector("#lexVerse");
 if(!q&&!root.querySelector("[data-copyword]"))return;
 const apply=()=>{
  const nq=norm(q?q.value:""),lq=(q?q.value:"").toLowerCase().trim(),v=sel?+sel.value:0;let shown=0;
  root.querySelectorAll(".wordcard").forEach(c=>{
   const okQ=!nq||c.dataset.search.includes(nq)||c.dataset.search.toLowerCase().includes(lq);
   const okV=!v||+c.dataset.verse===v;
   c.style.display=(okQ&&okV)?"":"none";if(okQ&&okV)shown++;});
  const cnt=root.querySelector("#lexCount");if(cnt)cnt.textContent="يظهر "+shown+" من "+root.querySelectorAll(".wordcard").length;};
 if(q)q.oninput=apply; if(sel)sel.onchange=apply;
 const oa=root.querySelector("#lexOpenAll"),ca=root.querySelector("#lexCloseAll");
 if(oa)oa.onclick=()=>root.querySelectorAll(".wordcard").forEach(c=>c.open=true);
 if(ca)ca.onclick=()=>root.querySelectorAll(".wordcard").forEach(c=>c.open=false);
 root.querySelectorAll("[data-copyword]").forEach(b=>b.onclick=async()=>{
  const w=_wordCards[+b.dataset.copyword];if(!w)return;
  await navigator.clipboard.writeText(wordCardText(w));toast("نُسخت بطاقة الكلمة");});
}
async function renderLexicon(app){
 app.innerHTML=`<button class="back" id="back">→ رجوع</button><h1>قاموس اللغات الأصلية</h1>
 <p class="mut">${lexAll().length} كلمة عبرية ويونانية وآرامية مفتاحية بتحليل كامل: جذر وصرف ومعنى ومدى وورود وخلفية ودلالة وعظية.</p>
 <div class="card"><label>ابحث بالكلمة الأصلية أو نطقها أو العربية أو رقم سترونج</label>
 <input id="lexSearchQ" placeholder="مثال: חֶסֶד أو hesed أو H2617 أو رحمة">
 <div style="margin-top:10px"><button class="primary" id="lexSearchGo">ابحث في القاموس</button></div>
 <p class="mut">تفتح النتائج في شاشة مستقلة مع زر رجوع.</p></div>`;
 $("#back").onclick=()=>{state.view="study";render();};
 const go=async()=>{
  const q=$("#lexSearchQ").value,words=lexSearch(q);
  const html=words.length?`<p class="mut">${words.length} نتيجة — افتح أي كلمة لشاشتها المستقلة</p>`+words.map((w,i)=>wordCardHtml(w,i,false)).join("")
   :"<p>لا نتيجة. جرّب رقم سترونج مثل G4102 أو H2617، أو كلمة عربية مثل: إيمان، رحمة، عهد.</p>";
  _wordCards=words;
  if(typeof openScreen==="function")await openScreen("نتائج قاموس اللغات الأصلية",
   `<div class="card"><h2>نتائج «${esc(q)}»</h2>${html}</div>`,
   root=>wireOriginal(root),{key:"lexicon:"+q});
 };
 $("#lexSearchGo").onclick=go;
 $("#lexSearchQ").onkeydown=e=>{if(e.key==="Enter")go();};
}
// ---------- تحليل نص ومساعدات ----------
function textAnalysis(vs,from){
 const plain=vs.map(v=>norm(v));
 const stop=new Set("في من الى علي ان ما لا لم لن هو هي كان كانت يكون تكون الذي التي الذين هذا هذه ذلك تلك مع عند بعد قبل بين كل ايضا قد لقد اما او ثم بل لكن اذا لو كي حتى عن غير دون نحو لدى فيه فيها منه منها به بها له لها لهم نحن انتم هم هن انا انت".split(" "));
 const freq={};
 plain.join(" ").split(/[^\u0621-\u064A]+/).filter(w=>w.length>2&&!stop.has(w)).forEach(w=>freq[w]=(freq[w]||0)+1);
 const repeated=Object.entries(freq).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]).slice(0,14);
 const questions=vs.map((v,i)=>v.includes("؟")?from+i:null).filter(Boolean);
 const totalWords=plain.join(" ").split(/\s+/).filter(Boolean).length;
 return {repeated,questions,totalWords,readMin:Math.max(1,Math.round(totalWords/130))};
}
function textAnalysisHtml(vs,from){
 const a=textAnalysis(vs,from);
 return `<h3>تحليل النص</h3>
 <p>عدد كلمات المقطع نحو ${a.totalWords} كلمة، وقراءته الجهرية الهادئة نحو ${a.readMin} دقيقة.</p>
 ${a.repeated.length?`<p><b class="gold">كلمات مكررة تلفت النظر:</b> ${a.repeated.map(([w,n])=>`<span class="chip">${esc(w)} ×${n}</span>`).join(" ")}</p><p class="mut">التكرار في النص الكتابي مقصود غالباً؛ اسأل لماذا كرر الكاتب هذه الكلمة، واجعلها خيطاً في عظتك.</p>`:""}
 ${a.questions.length?`<p><b class="gold">أسئلة في النص:</b> في الآيات ${a.questions.join("، ")}. توقف عندها في الإلقاء واترك السامع يجيب في قلبه قبل أن تجيب أنت.</p>`:""}
 <p><b class="gold">بنية المقطع:</b> اقرأه آية آية ولاحظ: أين يبدأ المشهد/الفكرة، أين الذروة، أين الخاتمة أو الوصية؟ المحاور الثلاثة في هيكل العظة مبنية على هذا التسلسل، فلا تقفز فوقه.</p>`;
}
function illustrationsFor(text){
 if(typeof ILLUSTRATIONS==="undefined")return [];
 const n=norm(text);
 return ILLUSTRATIONS.filter(([k])=>n.includes(norm(k))).slice(0,4);
}
function illustrationsHtml(text){
 const list=illustrationsFor(text);
 if(!list.length)return "";
 return `<h3>أمثلة من الحياة تقرّب النص</h3>${list.map(([k,v])=>`<p><b class="gold">${esc(k)}:</b> ${esc(v)}</p>`).join("")}
 <p class="mut">أمثلة توضيحية عامة لا قصص منسوبة لأشخاص؛ عدّلها بصوتك وبيئتك قبل الوعظ.</p>`;
}
function questionsHtml(){
 if(typeof SERMON_QUESTIONS==="undefined")return "";
 return `<h3>أسئلة بلاغية ومناقشة أعمق</h3>${SERMON_QUESTIONS.slice(0,8).map((q,i)=>`<p>${i+1}. ${esc(q)}</p>`).join("")}`;
}
async function fullFileText(f){
 const vs=await versesOf(f.book,f.chapter,f.from,f.to);
 const words=await matchWords(f.book,f.chapter,f.from,f.to);
 return [structureText(f),"","النص (فاندايك):",vs.map((v,i)=>(f.from+i)+" "+v).join("\n"),"",
  "اللغات الأصلية ("+words.length+" كلمة):",words.map(wordCardText).join("\n\n"),"",
  "ملاحظاتي:",f.notes||""].join("\n");
}

// ---------- التحميل دون إنترنت: جزئي دون صور / كامل مع الصور ----------
const OFFLINE_VERSION=11, OFFLINE_DATA_CACHE="sermon-offline-data", OFFLINE_IMG_CACHE="sermon-offline-images";
const OFFLINE_PARTIAL_MB="نحو 35.5 ميغابايت على الهاتف (نحو 10 ميغابايت تحميلاً مضغوطاً) — يشمل الشواهد والمواضيع وقاموس سترونج والنص الأصلي كلمة بكلمة مع الصرف وKJV وخرائط الإصحاحات والقراءة الزمنية";
const OFFLINE_FULL_MB="نحو 40.5 ميغابايت على الهاتف (البيانات كلها + 54 صورة أثرية بنحو 5 ميغابايت؛ صور الإصحاحات من كومنز تُحفظ عند عرضها أول مرة)";
function offlineCardHtml(){
 return `<div class="card" id="offlineCard"><h2>⬇️ التحميل دون إنترنت</h2>
 <p class="mut">حمّل بيانات التطبيق على هاتفك لتستخدمه كاملاً بلا إنترنت: النص فاندايك كله (66 سفراً)، دراسات الخلفيات، القاموس، الشواهد والمواضيع. ملفات عظاتك وملاحظاتك محفوظة على هاتفك أصلاً ولا يمسّها التحميل ولا الحذف.</p>
 <p id="offlineStatus"><b class="gold">الحالة:</b> جارٍ الفحص…</p>
 <p class="mut">التحميل الجزئي (دون صور): ${OFFLINE_PARTIAL_MB}.<br>التحميل الكامل (مع الصور): ${OFFLINE_FULL_MB}.</p>
 <div>
  <button class="primary" id="dlPartial">تحميل جزئي دون صور</button>
  <button class="primary" id="dlFull">تحميل كامل مع الصور</button>
 </div>
 <div id="offlineProgress" style="display:none;margin:12px 0">
  <div style="background:var(--card2);border:1px solid var(--line);border-radius:999px;height:22px;overflow:hidden"><div id="offlineBar" style="background:var(--gold);height:100%;width:0%;transition:width .2s"></div></div>
  <p class="mut" id="offlineProgressText"></p>
 </div>
 <p id="offlineMsg"></p>
 <div>
  <button id="dlUpdate" style="display:none">🔄 تحديث البيانات المحمّلة</button>
  <button id="dlDelete" class="danger">حذف البيانات المحمّلة</button>
 </div></div>`;
}
function offlineCoreFiles(){
 const base=["./","index.html","guard.js","LICENSE.txt","logo.png","app.js","data.js","study.js","lexicon.js","extra.js","commentaries.js","topics2.js","bank.js","v8.js","manifest.webmanifest","icon-192.png","icon-512.png","bible/books.json"];
 return base.concat((books||[]).map(b=>"bible/"+b.code+".json"));
}
function offlineImageUrls(){
 const urls=new Set();
 const add=deep=>{((deep&&deep.images)||[]).forEach(im=>{const u=im.src||im.url;if(u)urls.add(u);});};
 if(typeof STUDY_DEEP!=="undefined")Object.values(STUDY_DEEP).forEach(add);
 if(typeof ROMANS_RICH!=="undefined")add(ROMANS_RICH);
 return [...urls];
}
async function offlineMeta(){
 try{const c=await caches.open(OFFLINE_DATA_CACHE);const r=await c.match("offline-meta.json");if(r)return await r.json();}catch(e){}
 return null;
}
async function offlineStatus(){
 await loadBooks();
 const core=offlineCoreFiles(),imgs=offlineImageUrls();
 let coreHave=0,imgHave=0;
 if("caches" in window){
  const dc=await caches.open(OFFLINE_DATA_CACHE),ic=await caches.open(OFFLINE_IMG_CACHE);
  for(const f of core){if(await dc.match(f))coreHave++;}
  for(const u of imgs){if(await ic.match(u))imgHave++;}
 }
 const meta=await offlineMeta();
 const partialDone=coreHave>=core.length, fullDone=partialDone&&imgHave>=imgs.length;
 return {core,imgs,coreHave,imgHave,meta,partialDone,fullDone,
  mode:fullDone?"full":partialDone?"partial":"none",
  outdated:!!(meta&&meta.version!==OFFLINE_VERSION)};
}
async function refreshOfflineStatus(){
 const el=$("#offlineStatus"); if(!el)return;
 if(!("caches" in window)){el.innerHTML='<b class="gold">الحالة:</b> هذا المتصفح لا يدعم التخزين دون إنترنت؛ افتح التطبيق من Chrome.';return;}
 try{
  const st=await offlineStatus();
  let txt=st.mode==="full"?`محمّل كاملاً مع الصور ✅ (${st.coreHave}/${st.core.length} ملف بيانات، ${st.imgHave}/${st.imgs.length} صورة)`
   :st.mode==="partial"?`محمّل جزئياً دون صور ✅ (${st.coreHave}/${st.core.length} ملف بيانات، الصور ${st.imgHave}/${st.imgs.length})`
   :`غير محمّل بعد (${st.coreHave}/${st.core.length} ملف بيانات، الصور ${st.imgHave}/${st.imgs.length})`;
  if(st.meta&&st.meta.date)txt+=` — آخر تحميل: ${new Date(st.meta.date).toLocaleString("ar")}`;
  if(st.outdated)txt+=` — صدرت نسخة جديدة من البيانات، اضغط «تحديث البيانات المحمّلة».`;
  el.innerHTML=`<b class="gold">الحالة:</b> ${esc(txt)}`;
  const up=$("#dlUpdate"); if(up)up.style.display=(st.mode!=="none")?"":"none";
 }catch(e){el.innerHTML='<b class="gold">الحالة:</b> تعذّر الفحص: '+esc(e.message);}
}
async function downloadOffline(mode){
 const msg=$("#offlineMsg"),prog=$("#offlineProgress"),bar=$("#offlineBar"),ptext=$("#offlineProgressText");
 const btns=[$("#dlPartial"),$("#dlFull"),$("#dlUpdate"),$("#dlDelete")].filter(Boolean);
 if(!("caches" in window)){msg.textContent="هذا المتصفح لا يدعم التخزين دون إنترنت؛ افتح التطبيق من Chrome.";return;}
 await loadBooks();
 const core=offlineCoreFiles(),imgs=mode==="full"?offlineImageUrls():[];
 const jobs=core.map(u=>({u,cache:OFFLINE_DATA_CACHE})).concat(imgs.map(u=>({u,cache:OFFLINE_IMG_CACHE})));
 let done=0,bytes=0;const failed=[];
 btns.forEach(b=>b.disabled=true); prog.style.display=""; msg.textContent="";
 const tick=()=>{const pct=Math.round(done/jobs.length*100);bar.style.width=pct+"%";
  ptext.textContent=`جارٍ التحميل… ${done} من ${jobs.length} ملفاً (${pct}٪) — ${(bytes/1048576).toFixed(1)} ميغابايت حتى الآن`;};
 tick();
 let idx=0;
 async function worker(){
  while(idx<jobs.length){
   const job=jobs[idx++];
   try{
    let r;
    try{r=await fetch(job.u,{cache:"reload"});}catch(e){r=await fetch(job.u,{mode:"no-cors",cache:"reload"});}
    if(r.type!=="opaque"&&!r.ok)throw new Error("HTTP "+r.status);
    const size=+(r.headers.get("content-length")||0);
    const c=await caches.open(job.cache); await c.put(job.u,r.clone());
    bytes+=size||(r.type==="opaque"?0:(await r.blob()).size);
   }catch(e){failed.push(job.u);}
   done++; tick();
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
 const meta={version:OFFLINE_VERSION,mode,date:new Date().toISOString(),core:core.length,images:imgs.length,failed:failed.length,bytes};
 try{const c=await caches.open(OFFLINE_DATA_CACHE);
  await c.put("offline-meta.json",new Response(JSON.stringify(meta),{headers:{"Content-Type":"application/json"}}));}catch(e){}
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 btns.forEach(b=>b.disabled=false);
 const okCount=jobs.length-failed.length;
 msg.innerHTML=failed.length
  ?`<b class="gold">اكتمل التحميل جزئياً:</b> نجح ${okCount} من ${jobs.length} ملفاً (${(bytes/1048576).toFixed(1)} ميغابايت)، وفشل ${failed.length}: ${esc(failed.slice(0,5).join("، "))}${failed.length>5?"…":""}. تأكد من الإنترنت وأعد التحميل ليكمل الناقص.`
  :`<b class="gold">تم التحميل بنجاح ✅</b> ${mode==="full"?"الكامل مع الصور":"الجزئي دون صور"}: ${okCount} ملفاً، ${(bytes/1048576).toFixed(1)} ميغابايت. التطبيق الآن يعمل دون إنترنت${mode==="full"?" والصور تظهر أيضاً":" عدا الصور الأثرية"}.`;
 toast(failed.length?"اكتمل التحميل مع فشل بعض الملفات":"تم التحميل دون إنترنت ✅");
 refreshOfflineStatus();
}
function wireOffline(){
 if(!$("#offlineCard"))return;
 refreshOfflineStatus();
 $("#dlPartial").onclick=()=>downloadOffline("partial");
 $("#dlFull").onclick=()=>downloadOffline("full");
 $("#dlUpdate").onclick=async()=>{const st=await offlineStatus();downloadOffline(st.mode==="full"?"full":"partial");};
 $("#dlDelete").onclick=async()=>{
  if(!confirm("حذف البيانات المحمّلة دون إنترنت؟ ملفات عظاتك وملاحظاتك لن تُمس."))return;
  await caches.delete(OFFLINE_DATA_CACHE); await caches.delete(OFFLINE_IMG_CACHE);
  $("#offlineMsg").textContent="حُذفت البيانات المحمّلة. ملفات عظاتك وملاحظاتك باقية كما هي.";
  refreshOfflineStatus();
 };
}

if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
render();
