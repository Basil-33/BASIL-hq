/* The work: real Claude calls through claude.use("sample"), records in claude.use("db"). */
{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null));return e};
const fill=(b,...k)=>b.replaceChildren(...k.filter(x=>x!=null));
const btn=(t,f,cls='')=>el('button',{type:'button',textContent:t,className:cls,onclick:f});
const Sc=window.Scene;
const STYLE='اكتب بالعربية بلهجة سعودية بيضاء واضحة. ادخل في الجواب مباشرة بدون مقدمات. تنسيق بسيط فقط: عناوين تبدأ بـ ## ونقاط تبدأ بـ - ونص **عريض**. لا تستخدم جداول ولا إيموجي. لا تخترع أرقاماً أو مصادر، وإذا ما كنت متأكد قل ذلك.';
const A={
 umda:{name:'العمدة',job:'يفهم طلبك ويوزعه على أهل البيت',sys:'أنت العمدة، منسّق فريق صغير.',tips:['رتّب لي أولويات هالأسبوع','عندي فكرة مشروع، وش أول ثلاث خطوات؟','ابحث لي عن موضوع ثم اكتب عنه منشور']},
 research:{name:'الباحث',job:'يبحث في الإنترنت ويرجع لك بالمصادر',web:1,sys:'أنت الباحث. ابحث في الإنترنت عن معلومات حديثة. ابدأ بالخلاصة، ثم الحقائق. افصل المؤكد عن التقدير، واذكر التاريخ مع كل معلومة تتغير.',tips:['وش آخر أخبار الذكاء الاصطناعي هالأسبوع؟','قارن أسعار ثلاث أدوات أستخدمها للتصميم','وش المطلوب لفتح متجر إلكتروني في السعودية؟']},
 write:{name:'الكاتبة',job:'تكتب المنشورات والسكربتات والرسائل',sys:'أنتِ الكاتبة. اكتبي نصاً جاهزاً للنسخ، جمله قصيرة وفيه تفاصيل محددة. إذا كان المطلوب محتوى للنشر، أعطي نسختين مختلفتين في المدخل.',tips:['سكربت ريلز ٢٠ ثانية عن منتجي','رسالة اعتذار لطيفة لعميل تأخر طلبه','وصف منتج قصير ومقنع']},
 design:{name:'المصممة',job:'ترسم لك تصميماً أولياً وتشرح ألوانه',sys:'أنتِ المصممة. ابدئي ردك بتصميم واحد كامل داخل كتلة ```svg بمقاس viewBox="0 0 400 400"، مرسوم بأشكال قليلة وواثقة وتكوين واضح، بدون صور أو روابط أو خطوط خارجية، وأي نص عربي داخله قصير وفيه font-family="sans-serif" وdirection="rtl". بعد الكتلة اشرحي الفكرة في سطرين ثم الألوان بأكوادها.',tips:['بوستر لافتتاح متجر ملابس','شعار بسيط لمقهى على البحر','بطاقة تهنئة بسيطة']},
 review:{name:'المدقق',job:'يمسك الأخطاء ويرجع لك نسخة مصححة',sys:'أنت المدقق. راجع المادة بصرامة: الحقائق، المنطق، اللغة، وملاءمتها للطلب. اكتب ## الحكم في سطر، ثم ## الملاحظات مرتبة من الأخطر، ثم ## النسخة المصححة كاملة.',tips:['راجع هالنص وصححه:','وش نقاط الضعف في هالخطة؟','هل هالكلام منطقي؟']},
 invent:{name:'المخترع',job:'يدير مكتب التطوير ويولّد أفكار المستقبل',sys:'أنت المخترع. حوّل الفكرة إلى نموذج أولي يمكن تجربته هذا الأسبوع: وش يُبنى، كيف يُختبر، ومتى نوقفه.',tips:['حوّل فكرتي لتجربة أسبوع:']}
};
/* Ordinary people beat "creative genius" personas for varied ideas (arXiv 2602.20408), so every spin draws new ones. */
const FOLK=['سواق توصيل يشتغل ليل','أم لثلاثة أطفال','صاحب بقالة في حارة قديمة','ممرضة بنظام ورديات','طالب جامعي ميزانيته ضيقة','جد يستخدم الجوال لأول مرة','خياط رجالي','مصور أعراس','موظفة استقبال فندق','معلم ابتدائي','صياد في البحر الأحمر','حارس عمارة','باريستا','مرشد سياحي في البلد','مزارع ورد من الطائف','محاسبة تشتغل من البيت','حلاق','سباك','مشجع كرة ما يفوّت مباراة','عروس تجهز لزواجها'];
const LIMITS=['تنبني في يوم واحد','ميزانيتها صفر','تشتغل بيد وحدة على الجوال','ما تحتاج شرح أبداً','تعطي نتيجة خلال دقيقة','يستفيد منها شخصين مع بعض','تشتغل بدون إنترنت','تتكرر كل أسبوع لحالها'];
const FIELDS=['تطوير هذا البيت','مشروع يدخل فلوس','محتوى للنشر','تسهيل يومي'];

let sample,db,tasks=[],ideas=[],mem=[],run=null,spin=null,view=null,fresh=null;
const caps=(async()=>{const C=window.claude;if(!C?.use)return;C.use('db').then(async d=>{if(!d)return;await move(d);db=d;listen()}).catch(()=>{});sample=await C.use('sample').catch(()=>null)})();
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const say=t=>{$('live').textContent=t};
const words=s=>s.trim()?s.trim().split(/\s+/).length:0;
const ar=n=>Number(n).toLocaleString('ar-SA-u-nu-arab');
const when=ms=>new Date(ms).toLocaleString('ar-SA-u-ca-gregory',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});

/* ---------- records: the artifact's database when it is there, this device when it is not ---------- */
const KEY='zb-store';let kept=true;
const readLocal=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({tasks:tasks.slice(0,40),ideas,memory:mem}));kept=true}catch{kept=false}};
async function move(d){const s=readLocal();if(!s)return;for(const c of['tasks','ideas','memory'])for(const{id:k,...v}of s[c]||[])await d.doc(c+'/'+k).set(v);try{localStorage.removeItem(KEY)}catch{}}
{const s=readLocal()||window.ZANBIL_SEED;if(s){tasks=s.tasks||[];ideas=s.ideas||[];mem=s.memory||[];Sc.ideas(ideas.length)}}
function listen(){
  const sub=(name,set)=>db.collection(name).orderBy('at','desc').limit(80).onSnapshot(s=>{set(s.docs.map(d=>({...d.data(),id:d.id})));paint()},()=>say('تعذر تحميل السجل'));
  sub('tasks',v=>{tasks=v.map(x=>run&&x.id===run.id?run:x)});sub('ideas',v=>{ideas=v;Sc.ideas(v.length)});sub('memory',v=>{mem=v})}
const chain={};
function put(col,o){const L={tasks,ideas,memory:mem}[col],i=L.findIndex(x=>x.id===o.id);i<0?L.unshift(o):L[i]=o;if(col==='ideas')Sc.ideas(ideas.length);if(!db){keep();return Promise.resolve()}
  const{id:k,...d}=JSON.parse(JSON.stringify(o)),key=col+k;return chain[key]=(chain[key]||Promise.resolve()).then(()=>db.doc(col+'/'+k).set(d)).catch(()=>note('ما انحفظ في السجل. انسخ النتيجة احتياط.'))}
async function drop(col,o){const L={tasks,ideas,memory:mem}[col],i=L.indexOf(o);if(i>=0)L.splice(i,1);if(col==='ideas')Sc.ideas(ideas.length);paint();if(!db)keep();else await db.doc(col+'/'+o.id).delete().catch(()=>note('ما قدرت أحذفها، جرّب مرة ثانية.'))}

/* ---------- small pieces of screen ---------- */
function state(t,busy,need){$('stateT').textContent=t;$('state').classList.toggle('busy',!!busy);$('state').classList.toggle('need',!!need)}
/* Soft oud-like plucks. The audio context opens on a tap, as phones require. */
let ac,mute=false;try{mute=localStorage.getItem('zb-mute')==='1'}catch{}
document.addEventListener('pointerdown',()=>{const K=window.AudioContext||window.webkitAudioContext;if(!K||mute)return;ac||=new K();if(ac.state!=='running')ac.resume().catch(()=>{})},{passive:true});
const muteBtn=()=>{const b=btn('',()=>{mute=!mute;try{localStorage.setItem('zb-mute',mute?'1':'0')}catch{}lab();if(!mute)setTimeout(()=>pluck(293.7,440),150)});const lab=()=>{b.textContent=mute?'شغّل صوت التنبيه':'اكتم صوت التنبيه'};lab();return b};
function pluck(...hz){if(mute||!ac||ac.state!=='running')return;hz.forEach((f,i)=>{const t=ac.currentTime+.02+i*.13;[[1,.09],[2,.03]].forEach(([m,v])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+.7);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.75)})})}
function note(t,...b){const n=$('note');n.replaceChildren(el('p',{textContent:t}),el('div',{className:'row'},...b,btn(b.length?'لاحقاً':'تمام',()=>n.hidden=true)));n.style.animation='none';n.offsetWidth;n.style.animation='';n.hidden=false;n.style.bottom=$('dock').offsetHeight+10+'px'}
const hush=()=>{$('note').hidden=true};
function rich(txt){ /* Claude's text becomes nodes, never markup */
  const box=el('div',{className:'out'}),bold=(n,s)=>{s.split(/\*\*(.+?)\*\*/g).forEach((p,i)=>n.append(i%2?el('b',{textContent:p}):p));return n};let list=null,code=null,kind='';
  const end=()=>{if(!code)return;const s=code.join('\n');if(/^\s*<svg[\s>]/i.test(s)){const fix=/xmlns=/.test(s)?s:s.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');box.append(el('img',{alt:'التصميم الأولي',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(fix)}))}else box.append(el('pre',{textContent:s}));code=null};
  for(const l of txt.split('\n')){if(/^\s*```/.test(l)){if(code)end();else{code=[];kind=l;list=null}continue}if(code){code.push(l);continue}
    let m;if(m=l.match(/^#{1,4}\s+(.*)/)){list=null;box.append(bold(el('h4'),m[1]))}
    else if(m=l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/)){const T=m[1]?'OL':'UL';if(list?.tagName!==T){list=el(T);if(m[1])list.start=+m[1];box.append(list)}list.append(bold(el('li'),m[2]))}
    else if(l.trim()){list=null;box.append(bold(el('p'),l))}else list=null}
  if(code)/svg/i.test(kind)?box.append(el('p',{className:'muted',textContent:'ترسم الحين…'})):end();return box}
function links(s){const ok=(s||[]).filter(x=>/^https?:\/\//.test(x.url)).slice(0,8);return ok.length?el('div',{className:'src'},el('b',{textContent:'المصادر'}),...ok.map(x=>el('a',{href:x.url,target:'_blank',rel:'noopener',textContent:x.title||x.url}))):null}
function grow(t){t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,160)+'px'}
function draft(t,k){try{t.value=localStorage.getItem('zb-'+k)||''}catch{}t.addEventListener('input',()=>{grow(t);try{localStorage.setItem('zb-'+k,t.value)}catch{}});return t}
const undraft=(t,k)=>{t.value='';grow(t);try{localStorage.removeItem('zb-'+k)}catch{}};

/* ---------- sheet ---------- */
let back=null;
function open(v,arg,tall){if(!view)back=document.activeElement;view={v,arg};hush();$('sheet').classList.toggle('tall',!!tall);$('sheet').classList.add('on');$('veil').hidden=false;Sc.focus(v==='agent'?arg:v==='ideas'?'invent':null);paint(true);$('body').scrollTop=0;$('shT').focus({preventScroll:true})}
function close(){view=null;$('sheet').classList.remove('on');$('veil').hidden=true;Sc.focus(null);back?.focus?.({preventScroll:true})}
$('shX').onclick=$('veil').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape'&&view)close()});
function paint(force){if(!view)return;const b=$('body');if(!force&&b.contains(document.activeElement)&&document.activeElement.tagName==='TEXTAREA')return;const y=b.scrollTop;V[view.v](b,view.arg);b.scrollTop=y}
const title=t=>{$('shT').textContent=t};
const V={
 agent(b,k){const a=A[k];title(a.name);const t=draft(el('textarea',{id:'t-'+k,rows:2,placeholder:'اطلب من '+a.name}),k);t.setAttribute('aria-label',t.placeholder);
  const go=btn(run?'البيت مشغول الحين':'حطه في الزنبيل',()=>{const v=t.value.trim();if(!v)return t.focus();undraft(t,k);close();start(v,k==='umda'?null:[{agent:k,brief:v}])},'go');go.disabled=!!run;
  const mine=tasks.filter(x=>x.steps?.some(s=>s.agent===k)).slice(0,6);
  fill(b,el('p',{textContent:a.job}),t,el('div',{className:'row',style:'margin-top:8px'},go),el('div',{className:'chips'},...a.tips.map(s=>btn(s,()=>{t.value=s;t.dispatchEvent(new Event('input'));t.focus()}))),a.web?el('p',{className:'muted',textContent:'يبحث في الإنترنت، فما نرسل له ذاكرة البيت.'}):null,...mine.map(row));requestAnimationFrame(()=>grow(t))},
 work(b){title('الأعمال');fill(b,...(tasks.length?tasks.map(row):[el('p',{textContent:'ما فيه أعمال للحين. اكتب طلبك تحت، والعمدة يوزعه.'})]),el('div',{className:'row',style:'margin-top:18px'},muteBtn()),db?null:el('p',{className:'muted',textContent:kept?'السجل محفوظ على هذا الجهاز فقط.':'السجل ما ينحفظ هنا. انسخ اللي يهمك قبل ما تقفل.'}))},
 task(b,k){const t=tasks.find(x=>x.id===k)||(run?.id===k?run:null);if(!t){title('العمل');fill(b,el('p',{textContent:'هذا العمل انحذف.'}));return}
  if(t.status==='hand')return courier(b,t);title(run===t?'يشتغلون عليه':'النتيجة');const last=t.steps?.filter(s=>s.out).at(-1);
  fill(b,el('p',{className:'muted',textContent:t.text}),
   t.reply?rich(t.reply):null,
   ...(t.steps||[]).map((s,i)=>{const d=el('div',{className:'step'},el('h3',{textContent:A[s.agent]?.name||'البيت'}));if(s.brief!==t.text)d.append(el('p',{className:'muted',textContent:s.brief}));
     if(s.err)d.append(el('p',{className:'err',textContent:s.err}));if(s.out)d.append(rich(s.out));else if(!s.err)d.append(el('p',{className:'muted',textContent:run===t?(t.cur===i?'يشتغل الحين…':'ينتظر دوره'):'ما اشتغل'}));const l=links(s.src);if(l)d.append(l);return d}),
   t.err?el('p',{className:'err',textContent:t.err}):null,
   run!==t&&(last||t.reply)?revise(t,last):null,
   el('div',{className:'row',style:'margin-top:8px'},...(run===t?[btn('أوقف الشغل',stop)]:[
     last||t.reply?btn('نسخ',async e=>{try{await navigator.clipboard.writeText(last?.out||t.reply);e.target.textContent='انسخ'}catch{e.target.textContent='حدد النص وانسخه يدوي'}},'go'):null,
     last&&last.agent!=='review'?btn('خل المدقق يراجعه',()=>{if(busy())return;close();start('راجع: '+t.text,[{agent:'review',brief:'راجع هذا العمل. الطلب الأصلي: '+t.text}],last.out)}):null,
     btn('أعد المحاولة',()=>{if(busy())return;close();start(t.text)}),btn('حذف',()=>{close();drop('tasks',t)})]).filter(Boolean)))},
 memory(b){title('ذاكرة البيت');const t=draft(el('textarea',{id:'t-mem',rows:2,placeholder:'مثال: متجري يبيع ملابس، وجمهوري شباب'}),'mem');t.setAttribute('aria-label','معلومة جديدة');
  fill(b,el('p',{textContent:'اكتب معلومة ثابتة مرة وحدة، ويستخدمها كل أهل البيت في كل طلب. الباحث ما توصله، لأنه يبحث في الإنترنت.'}),t,el('div',{className:'row',style:'margin:8px 0 14px'},btn('احفظها',()=>{const v=t.value.trim();if(!v)return t.focus();put('memory',{id:id(),text:v,at:Date.now()});undraft(t,'mem');t.blur();paint(true)},'go')),
   ...(mem.length?mem.map(m=>el('div',{className:'idea'},el('p',{textContent:m.text}),btn('انسَها',()=>drop('memory',m)))):[el('p',{className:'muted',textContent:'الذاكرة فاضية.'})]))},
 ideas(b){title('مكتب التطوير');const f=draft(el('textarea',{id:'t-lab',rows:1,placeholder:'أو اكتب مجالك'}),'lab');f.setAttribute('aria-label','مجال الأفكار');const go=btn(spin?'المخترع يفكر…':'ولّد أربع أفكار',()=>lab(f.value.trim()||field),'go');go.disabled=!!(run||spin);
  fill(b,el('p',{textContent:'كل مرة يفكر المخترع بعيون أربعة ناس مختلفين، عشان ما تتشابه الأفكار. اللي يعجبك علّقه فانوس فوق السطح.'}),
   el('div',{className:'chips'},...FIELDS.map(x=>{const q=btn(x,()=>{field=x;undraft(f,'lab');paint(true)});q.setAttribute('aria-pressed',x===field);return q})),f,el('div',{className:'row',style:'margin:8px 0 14px'},go,spin?btn('أوقف',stop):''),
   ...(fresh||[]).map(i=>idea(i,1)),fresh?.length?el('h3',{textContent:'فوانيس السطح',style:'margin:18px 0 6px'}):null,
   ...(ideas.length?ideas.map(i=>idea(i)):[el('p',{className:'muted',textContent:'ما فيه فوانيس معلقة للحين.'})]))}
};
/* Ask for a change to a finished result: the same agent gets its own work back with the note. */
function revise(t,last){const k='fix-'+t.id,f=draft(el('textarea',{id:'t-fix',rows:1,placeholder:'وش تبي تغيّر في النتيجة؟'}),k);f.setAttribute('aria-label',f.placeholder);
  const who=last?.agent||'umda';return el('div',{style:'margin:14px 0 4px'},f,el('div',{className:'row',style:'margin-top:8px'},btn('عدّل النتيجة',()=>{const v=f.value.trim();if(!v)return f.focus();if(busy())return;undraft(f,k);close();const of=t.of||t.text;
    start(v,[{agent:who,brief:A[who].web?`السؤال الأصلي: ${of}. المطلوب الآن: ${v}`:`عدّل المادة السابقة حسب هذي الملاحظة، وأعطني النسخة كاملة بعد التعديل: ${v}`}],last?.out||t.reply,of)})))}
/* No Claude in this view: the person carries the request to a Claude chat and brings the answer back. */
function courier(b,t){title('وصّل الطلب');const k='ans-'+t.id,f=draft(el('textarea',{id:'t-ans',rows:4,placeholder:'أو الصق جواب Claude هنا'}),k);f.setAttribute('aria-label',f.placeholder);
  const raw=el('textarea',{rows:5,readOnly:true,value:t.prompt,hidden:true});raw.setAttribute('aria-label','نص الطلب');
  const q=encodeURIComponent(t.prompt),fits=q.length<7000; /* long links get cut, so a long request travels by clipboard */
  const copy=()=>navigator.clipboard.writeText(t.prompt).then(()=>true,()=>false).catch(()=>false);
  const go=el('a',{className:'lnk go',href:'https://claude.ai/new'+(fits?'?q='+q:''),target:'_blank',rel:'noopener',textContent:fits?'أرسله لـ Claude':'انسخه وافتح Claude',onclick:()=>{copy().then(ok=>{if(!ok&&!fits)raw.hidden=false})}});
  const give=v=>{if(!v.trim())return f.focus();if(busy())return;if(receive(t,v.trim()))undraft(f,k)};
  fill(b,el('p',{className:'muted',textContent:t.text}),el('p',{textContent:'هذي النسخة ما هي متصلة بحسابك. أرسل الطلب لـ Claude، انسخ جوابه، وارجع سلّمه. الطلب محفوظ لو طلعت.'}),
   el('div',{className:'row'},go,btn('الصق الجواب وسلّمه',async()=>{let v='';try{v=await navigator.clipboard.readText()}catch{}if(!v.trim()||v.trim()===t.prompt.trim()){note('انسخ جواب Claude أول، أو الصقه في الخانة تحت.');return f.focus()}give(v)})),raw,el('div',{style:'height:14px'}),f,
   el('div',{className:'row',style:'margin-top:8px'},btn('سلّمه للبيت',()=>give(f.value)),btn('حذف',()=>{close();drop('tasks',t)})))}
let field=FIELDS[0];
const busy=()=>{if(run||spin){note('البيت مشغول بطلب. انتظره يخلص أو أوقفه.');return true}return false};
function row(t){const n=run?.id===t.id?'يشتغلون عليه الحين':t.status==='done'?(t.steps||[]).map(s=>A[s.agent]?.name).filter(Boolean).join('، ')||'العمدة':t.status==='hand'?'ينتظر جواب Claude منك':t.status==='stop'?'أوقفته':t.status==='err'?'ما اكتمل':'انقطع قبل ما يخلص';const b=btn('',()=>open('task',t.id,true),'item');b.append(t.text.length>90?t.text.slice(0,90)+'…':t.text,el('small',{textContent:n+' · '+when(t.at)}));return b}
function idea(i,isNew){const d=el('div',{className:'idea'},el('h3',{textContent:i.title}),el('p',{textContent:i.what}),i.first?el('p',{className:'muted',textContent:'أول خطوة: '+i.first}):null,i.risk?el('p',{className:'muted',textContent:'الخطر: '+i.risk}):null,i.who?el('p',{className:'muted',textContent:'بعيون: '+i.who}):null);
 d.append(el('div',{className:'row'},isNew?btn('علّقها فانوس',()=>{fresh=fresh.filter(x=>x!==i);put('ideas',i);pluck(440);say('انعلقت الفكرة');paint(true)},'go'):null,btn('نفّذها',()=>{if(busy())return;if(isNew){fresh=fresh.filter(x=>x!==i);put('ideas',i)}close();start('حوّل هذي الفكرة لخطة تنفيذ: '+i.title+'. '+i.what,[{agent:'invent',brief:'الفكرة: '+i.title+'. '+i.what+' أول خطوة مقترحة: '+(i.first||'')}])}),btn(isNew?'تجاهلها':'نزّلها',()=>{if(isNew){fresh=fresh.filter(x=>x!==i);paint(true)}else drop('ideas',i)})));return d}

/* ---------- work ---------- */
const why=e=>e?.name==='AbortError'||e?.code==='cancelled'?'stop':e?.code==='rate_limited'?'وصلت حد الاستخدام في اشتراكك. جرّب بعد شوي.':e?.code==='not_granted'?'ما انسمح للبيت يستخدم Claude. افتح الصفحة من جديد ووافق.':'صار خطأ في الاتصال بـ Claude. جرّب مرة ثانية.';
const known=a=>!A[a].web&&mem.length?'\n\nمعلومات ثابتة عن صاحب البيت:\n'+mem.slice(0,30).map(m=>'- '+m.text).join('\n'):'';
let ctl=null;
const abort=()=>{const e=new Error('stop');e.name='AbortError';return e};
const guard=(p,s)=>s.aborted?Promise.reject(abort()):Promise.race([p,new Promise((_,r)=>s.addEventListener('abort',()=>r(abort()),{once:true}))]);
function stop(){ctl?.abort()}
async function ready(){if(sample)return true;state('يتصل بـ Claude',1);await Promise.race([caps,new Promise(r=>setTimeout(r,15000))]);if(sample)return true;state('البيت جاهز');return false}
const task=(s,text,prior,mem)=>`${A[s.agent].sys}\n${STYLE}${mem}\n\n${A[s.agent].web?'':'الطلب الأصلي: '+text+'\n'}المطلوب منك: ${s.brief}${prior&&!A[s.agent].web?'\n\nالمادة من الخطوة السابقة:\n'+prior.slice(0,9000):''}`;
function hand(t,prompt){t.status='hand';t.prompt=prompt;put('tasks',t);open('task',t.id,true)}
function receive(t,v){
  if(t.lab){let g=[];try{g=toIdeas(JSON.parse(v.match(/\{[\s\S]*\}/)[0]),t.lab)}catch{}if(!g.length){note('ما لقيت الأفكار في النص. انسخ جواب Claude كامل والصقه.');return false}fresh=g;drop('tasks',t);Sc.begin('invent');Sc.finish('invent');open('ideas',null,true);return true}
  if(t.steps.length)t.steps[0].out=v;else t.reply=v;t.status='done';delete t.prompt;const who=t.steps[0]?.agent||'umda';close();Sc.load();Sc.begin(who);Sc.finish(who);deliver(t);return true}
async function start(text,steps,prior,of){
  if(busy())return;run={id:id(),text,steps:steps||[],status:'run',at:Date.now(),cur:-1,...(of?{of}:{})};const t=run,me=ctl=new AbortController();hush();
  if(!await ready()){run=null;ctl=null;if(me.signal.aborted)return;hand(t,steps?task(steps[0],text,prior,known(steps[0].agent)):`أنت فريق صغير: عمدة ينسّق، باحث يبحث في الإنترنت بمصادر، كاتبة، مصممة ترسم SVG، ومدقق. استخدم أقل عدد من الأدوار يكفي للطلب، ونفّذه كاملاً في رد واحد. إذا بحثت في الإنترنت لا تضع معلوماتي الشخصية في البحث.\n${STYLE}${known('umda')}\n\nالطلب: ${text}`);return}
  put('tasks',t);Sc.load();
  try{
    if(!steps){Sc.begin('umda');state('العمدة يقرأ طلبك',1);Sc.say('umda','يفكر');
      const p=await guard(sample.json(`${A.umda.sys}
وزّع الطلب على أقل عدد ممكن من الفريق، لأن كل خطوة تصرف من رصيد صاحب البيت. الأغلب تكفيه خطوة وحدة، والحد الأعلى ثلاث.
الفريق: research يبحث في الإنترنت بمصادر. write يكتب نصوصاً. design يرسم تصميماً أولياً. review يدقق ويصحح. invent يحوّل فكرة إلى نموذج أولي.
إذا كان الطلب سؤالاً عاماً أو ترتيب أولويات تقدر تجاوبه بنفسك، جاوبه كاملاً في reply واترك steps فاضية. غير كذا اترك reply فاضي.
كل خطوة تستلم نتيجة الخطوة قبلها. لا تضع معلومات شخصية في brief الخاص بـ research.
${STYLE}${known('umda')}

الطلب: ${text}

رد بـ JSON فقط: {"reply":"","steps":[{"agent":"research|write|design|review|invent","brief":"المطلوب من هذا الشخص بالتحديد"}]}`,{signal:me.signal}),me.signal);
      t.steps=(Array.isArray(p?.steps)?p.steps:[]).filter(s=>A[s?.agent]&&s.agent!=='umda'&&s.brief).slice(0,3).map(s=>({agent:s.agent,brief:String(s.brief)}));t.reply=t.steps.length?'':String(p?.reply||'');
      Sc.finish('umda');if(!t.steps.length&&!t.reply)throw 0;
      if(t.steps.length>1&&!await approve(t,me.signal))throw abort()}
    let last=prior||'';
    for(const[i,s]of t.steps.entries()){const a=A[s.agent];t.cur=i;Sc.begin(s.agent);state(`${a.name} ${/ة$/.test(a.name)?'تشتغل':'يشتغل'} على طلبك`,1);Sc.say(s.agent,a.web?'يبحث':/ة$/.test(a.name)?'تفكر':'يفكر');paint();
      let tick=0;const web=a.web&&(await sample.limits().catch(()=>({}))).webSearch;
      try{const r=await guard(sample(task(s,t.text,last,known(s.agent)),{signal:me.signal,...(web?{webSearch:true}:{}),onText:({text:x})=>{if(me.signal.aborted||run!==t||x==='Thinking...')return;s.out=x;const n=Date.now();if(n-tick>350){tick=n;Sc.say(s.agent,ar(words(x))+' كلمة');if(view?.v==='task'&&view.arg===t.id)paint()}}}),me.signal);
        s.out=r.text;if(r.sources)s.src=r.sources.map(x=>({title:String(x.title||''),url:String(x.url||'')}));if(a.web&&!web)s.err='البحث في الإنترنت غير متاح هنا، فالجواب من معرفة Claude العامة وبدون مصادر.';last=s.out}
      catch(e){if(e?.text)s.out=e.text;throw e}
      Sc.finish(s.agent);put('tasks',t)}
    t.status='done'}
  catch(e){const w=e===0?'العمدة ما فهم الطلب. اكتبه بتفصيل أكثر.':why(e);t.status=w==='stop'?'stop':'err';if(w!=='stop')t.err=w;for(const p of Sc.people)if(p.busy)Sc.finish(p.id,false)}
  t.cur=-1;run=null;ctl=null;deliver(t)}
async function deliver(t){state('الزنبيل في الطريق لك');put('tasks',t);paint(true);
  const nap=ms=>new Promise(r=>setTimeout(r,ms));await Promise.race([Sc.down().then(()=>nap(600)),nap(4000)]);if(run||spin)return;state('البيت جاهز');Sc.empty();if(view)return;const text2=t.status==='done'?'وصل الزنبيل: '+(t.text.length>70?t.text.slice(0,70)+'…':t.text):t.status==='stop'?'وقفنا الشغل.':t.err;pluck(...(t.status==='done'?[293.7,370,440]:[293.7,220]));say(text2);note(text2,btn('افتح',()=>open('task',t.id,true),'go'))}
function approve(t,sig){return new Promise((ok,no)=>{state('العمدة ينتظر موافقتك',1,1);Sc.say('umda','موافق؟');pluck(293.7,392);close();const n=t.steps.length;const names=t.steps.map(s=>A[s.agent].name).join('، ثم ');note(`الخطة: ${names}. ${n===2?'خطوتين':'ثلاث خطوات'}، وكل خطوة تصرف من حد اشتراكك.`);
  const r=$('note').querySelector('.row');r.replaceChildren(btn('ابدأ',()=>{Sc.say('umda','');hush();ok(true)},'go'),btn('إلغاء',()=>{Sc.say('umda','');hush();ok(false)}));sig.addEventListener('abort',()=>{Sc.say('umda','');hush();no(abort())},{once:true})})}
const toIdeas=(r,topic)=>(r?.ideas||[]).filter(i=>i?.title&&i?.what).slice(0,4).map((i,k)=>({id:id()+k,at:Date.now()-k,title:String(i.title),what:String(i.what),first:String(i.first||''),risk:String(i.risk||''),who:String(i.who||''),field:topic}));
const labPrompt=(topic,who,lim)=>`أنت المخترع في مكتب تطوير. المجال: ${topic}.
${topic===FIELDS[0]?'هذا البيت تطبيق جوال: بيت جدّاوي فيه ستة ايجنتس (عمدة، باحث، كاتبة، مصممة، مدقق، مخترع)، الطلب يطلع لهم في زنبيل، والأفكار تتعلق فوانيس على السطح.':''}
ولّد أربع أفكار، كل فكرة من احتياج حقيقي في يوم واحد من هؤلاء بالترتيب: ${who.join('، ')}. فكر خطوة خطوة في يومه قبل ما تكتب، ولا تكتفي بأول فكرة تخطر.
قيد على الأفكار كلها: ${lim}. لازم تختلف الأربع في الآلية نفسها، مو في الاسم فقط.
${ideas.length?'لا تكرر هذي: '+ideas.slice(0,25).map(i=>i.title).join('، ')+'.':''}
${STYLE}${known('invent')}
رد بـ JSON فقط: {"ideas":[{"who":"الشخص","title":"اسم قصير","what":"الفكرة في جملتين","first":"أول خطوة تنفذ اليوم","risk":"أكبر سبب يفشلها"}]}`;
async function lab(topic){
  if(busy())return;spin=1;const me=ctl=new AbortController();const go=await ready();if(me.signal.aborted){spin=null;ctl=null;paint(true);return}
  const pick=(a,n)=>[...a].sort(()=>Math.random()-.5).slice(0,n),who=pick(FOLK,4),lim=pick(LIMITS,1)[0],ask=labPrompt(topic,who,lim);if(!go){spin=null;ctl=null;hand({id:id(),text:'أفكار: '+topic,steps:[],lab:topic,at:Date.now()},ask);return}paint(true);Sc.load('#ffe3a3');Sc.begin('invent');Sc.say('invent','يفكر');state('المخترع يولّد أفكار',1);
  let ok=true;try{const r=await guard(sample.json(ask,{signal:me.signal}),me.signal);
    fresh=toIdeas(r,topic);if(!fresh.length)throw 0}
  catch(e){ok=false;const w=why(e);if(w!=='stop')note(w)}
  spin=null;ctl=null;Sc.finish('invent',ok);state('البيت جاهز');Sc.down().then(()=>{if(!run)Sc.empty()});paint(true);if(ok&&view?.v!=='ideas')note('المخترع جهّز لك أربع أفكار.',btn('شوفها',()=>open('ideas',null,true),'go'));else if(ok)say('الأفكار جاهزة')}

/* ---------- start ---------- */
for(const p of [...Sc.people].reverse()){const b=btn('',()=>p.id==='invent'?open('ideas',null):open('agent',p.id));b.id='rm-'+p.id;b.setAttribute('aria-label',`${A[p.id].name}: ${A[p.id].job}`);$('rooms').append(b)}
Sc.resize();const inp=draft($('askIn'),'ask');grow(inp);
$('ask').onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v)return inp.focus();if(busy())return;undraft(inp,'ask');inp.blur();start(v)};
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('ask').requestSubmit()}});
$('nWork').onclick=()=>open('work',null,true);$('nIdeas').onclick=()=>open('ideas',null,true);$('nMem').onclick=()=>open('memory',null,true);
$('state').onclick=()=>run&&tasks.includes(run)?open('task',run.id,true):open('work',null,true);
$('cv').addEventListener('click',e=>Sc.cat(e.clientX,e.clientY));
}
