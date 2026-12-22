let RP=null,REC=null,FX=S.fx!==0,SW=null,penT2=0;
const say=t=>{const d=H('div',{textContent:t,style:'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#16213e;color:#fff;padding:10px 18px;border-radius:99px;z-index:12'});document.body.append(d);setTimeout(()=>d.remove(),2600)};
const float=(t,f)=>{const b=H('button',{textContent:t,onclick:()=>{f();b.remove()},style:'position:fixed;bottom:20px;left:20px;z-index:11'});document.body.append(b);return b};
/* memorisation tape */
function tapeSrc(open){const c=H('canvas',{width:300,height:80}),x=c.getContext('2d');x.globalAlpha=open?.18:1;x.fillStyle='#ffd166';x.fillRect(0,0,300,80);x.strokeStyle='#f4b63f';x.lineWidth=12;for(let i=-80;i<300;i+=36){x.beginPath();x.moveTo(i,80);x.lineTo(i+80,0);x.stroke()}return c.toDataURL()}
function setTape(it,open){it.open=open;it.src=tapeSrc(open);delete IM[it.id]}
function addTape(){const[x,y]=ctr(240,56);addItem({t:'i',id:uid(),x,y,w:240,h:56,tape:1,src:tapeSrc(0)})}
function allTapes(open){const l=items.filter(i=>i.tape);l.forEach(i=>setTape(i,open));SW=open||!l.length?null:Date.now();draw();save();if(!l.length)say('ضيف شريط إخفاء فوق الإجابة الأول')}
/* tap: finger or hand tool reveals tape and ticks boxes */
let tp=null;
st.addEventListener('pointerdown',e=>{tp={x:e.clientX,y:e.clientY,n:Date.now(),ok:tool=='hand'||(e.pointerType!='pen'&&!S.finger)};if(FX&&e.pointerType=='pen'){const d=H('div',{style:'position:fixed;pointer-events:none;z-index:6;width:30px;height:30px;margin:-15px;border-radius:50%;border:3px solid '+color+';left:'+e.clientX+'px;top:'+e.clientY+'px'});document.body.append(d);d.animate([{transform:'scale(.3)',opacity:1},{transform:'scale(1.8)',opacity:0}],350).onfinish=()=>d.remove()}},true);
st.addEventListener('pointerup',e=>{if(!tp||!tp.ok||Date.now()-tp.n>400||Math.hypot(e.clientX-tp.x,e.clientY-tp.y)>8)return;const[x,y]=W(e.clientX,e.clientY);
 for(let i=items.length-1;i>=0;i--){const it=items[i];if(!(it.tape||(it.t=='t'&&/^[☐☑]/.test(it.v)))||!hit(it,x,y,6))continue;
  if(it.tape){setTape(it,!it.open);const l=items.filter(q=>q.tape);if(SW&&l.every(q=>q.open)){say('سمّعت '+l.length+' في '+Math.round((Date.now()-SW)/1000)+' ثانية 🎉');SW=null}}else{it.v=(it.v[0]=='☐'?'☑':'☐')+it.v.slice(1);delete it._b}draw();save();break}},true);
/* replay writing */
function replay(){if(RP||!items.length)return;flush();const all=items,q=[];all.forEach(it=>{if(it.t=='s')for(let i=2;i<it.p.length+3;i+=3)q.push([it,Math.min(i,it.p.length)]);else q.push([it,0])});
 const block=H('div',{style:'position:fixed;inset:0;z-index:10;touch-action:none'});document.body.append(block);let n=0;items=[];
 const stop=()=>{clearInterval(RP);RP=null;items=all;block.remove();btn.remove();draw()},btn=float('إيقاف العرض',stop);
 RP=setInterval(()=>{if(n>=q.length)return stop();const[it,k]=q[n++],o=k?{...it,p:it.p.slice(0,k)}:it;delete o._b;const i=items.findIndex(a=>a.id==it.id);i<0?items.push(o):items[i]=o;draw()},Math.max(8,Math.min(60,12000/q.length)))}
/* audio */
async function record(){if(REC){REC.stop();return}try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),r=new MediaRecorder(s),ch=[],b=B,t0=Date.now();r.ondataavailable=e=>ch.push(e.data);r.onstop=async()=>{REC=null;s.getTracks().forEach(t=>t.stop());const id=uid();await putMedia(id,new Blob(ch,{type:r.mimeType}));(b.rec=b.rec||[]).push({id,d:t0});await dbPut(b);say('التسجيل اتحفظ')};r.start();REC=r;float('⏹ وقف التسجيل',()=>r.stop())}catch{say('مش قادر أفتح المايك')}}
let TM=null;
function study(){if(TM){clearInterval(TM);TM=null;$('#tmr').remove();return}const end=Date.now()+25*6e4,d=H('div',{id:'tmr',style:'position:fixed;bottom:20px;right:90px;background:#16213e;color:#fff;padding:8px 14px;border-radius:99px;z-index:8'});document.body.append(d);TM=setInterval(()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));d.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s){clearInterval(TM);say('خلصت 25 دقيقة، خد راحة');navigator.vibrate&&navigator.vibrate(500)}},500)}
function focusMode(){$('#top').hidden=true;document.documentElement.requestFullscreen?.().catch(()=>{});float('إظهار الأدوات',()=>{$('#top').hidden=false;document.fullscreenElement&&document.exitFullscreen()})}
function share(){if(!items.length)return say('اللوحة فاضية');exCanvas().toBlob(async b=>{const f=new File([b],B.name+'.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]}).catch(()=>{});else dl(b,f.name)})}
const aiAsk=t=>{openAI();send(t)};
function extras(a){if(toggle(a))return;const row=(...l)=>H('div',{className:'row'},...l.map(([t,f])=>H('button',{textContent:t,onclick:()=>{$('#pop').hidden=true;f()}}))),h=t=>H('h4',{textContent:t});
 const recs=(B.rec||[]).map((r,i)=>['▶ تسجيل '+(i+1),async()=>{const m=await getMedia(r.id);m&&new Audio(URL.createObjectURL(m)).play()}]);
 pop(a,[h('المذاكرة'),row(['🟨 شريط إخفاء',addTape],['🙈 ابدأ تسميع',()=>allTapes(false)],['👀 اكشف الكل',()=>allTapes(true)],['☐ مهمة',()=>addSticky2('☐ مهمة')],['⏱ مؤقت 25 دقيقة',study]),
 h('الذكاء الاصطناعي'),row(['اختبرني',()=>aiAsk('اعمل لي 5 أسئلة من محتوى اللوحة، والإجابات في الآخر')],['لخّص',()=>aiAsk('لخّص محتوى اللوحة في نقاط')],['حل المسألة',()=>aiAsk('حل المسألة اللي في اللوحة خطوة بخطوة')]),
 h('أدوات'),row(['🎬 عرض الكتابة',replay],['🎙 تسجيل صوت',record],...recs,['⛶ وضع التركيز',focusMode],['مشاركة',share],[FX?'إيقاف تأثير اللمس':'تشغيل تأثير اللمس',()=>{FX=!FX;S.fx=+FX;sv()}]),
 h('ملصقات'),row(...['⭐','❤️','✅','❗','❓','🔥','💡','📌','🎯','👏'].map(s=>[s,()=>addSticky2(s,72)]))])}
function addSticky2(v,s=30){const[x,y]=ctr(120,60);addItem({t:'t',id:uid(),x,y,v,s,c:color})}
$('#dock').append(H('button',{textContent:'✨ مميزات',onclick:e=>extras(e.currentTarget)}));
/* home: folders, lock, trash */
const open0=openB;openB=b=>{if(b.lock&&prompt('كلمة سر اللوحة')!==b.lock)return;open0(b)};
const home0=home;home=async()=>{await home0();const all=await dbAll(),g=$('#grid'),btn=(t,f,on)=>H('button',{textContent:t,className:on?'on':'',onclick:async e=>{e.stopPropagation();await f();home()}});
 all.forEach(b=>{const c=document.getElementById('c_'+b.id);if(!c)return;c.append(H('span',{},btn('📁 '+(b.fd||'مجلد'),async()=>{const n=prompt('اسم المجلد (فاضي = من غير)',b.fd||'');if(n!==null){b.fd=n.trim();await dbPut(b)}}),btn(b.lock?'🔒 فك القفل':'🔓 قفل',async()=>{const p=prompt(b.lock?'اكتب كلمة السر لفك القفل':'كلمة سر جديدة');if(!p)return;if(!b.lock)b.lock=p;else if(p===b.lock)delete b.lock;else return;await dbPut(b)})))});
 $('#fbar')?.remove();const fds=[...new Set(all.filter(b=>!b.del&&b.fd).map(b=>b.fd))],del=all.filter(b=>b.del);
 g.before(H('div',{id:'fbar',style:'display:flex;gap:6px;flex-wrap:wrap;padding:8px 16px'},...['',...fds].map(f=>btn(f||'الكل',()=>{S.fd=f;sv()},(S.fd||'')==f)),...del.map(b=>btn('♻ استرجاع '+b.name,async()=>{delete b.del;await dbPut(b)}))))};
home();
