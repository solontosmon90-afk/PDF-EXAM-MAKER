const L='ABCD',$=document.getElementById('app'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let snd=localStorage.getItem('rq_snd')!=='0',AC=null;
function beep(ok){if(!snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime;(ok?[[660,0],[880,.12]]:[[190,0],[150,.14]]).forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ok?'sine':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.25,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.2);o.connect(g);g.connect(AC.destination);o.start(t+d);o.stop(t+d+.22)})}catch(e){}}
function togSnd(){snd=!snd;localStorage.setItem('rq_snd',snd?'1':'0');if(snd)beep(true);render()}
let ui=Object.assign({grad:true,th:'auto',bg:'#101820',ac:'',fs:16,font:'',bsz:'m',wide:true,allx:false,bs:'classic',grid:false,navTop:false,bar:true,pad:true,padAuto:true},(()=>{try{return JSON.parse(localStorage.getItem('rq_ui')||'{}')}catch(e){return {}}})());
const TH={dark:['#121212','#eeeeee','#262626'],amoled:['#000000','#eeeeee','#161616'],light:['#ffffff','#1a1a1a','#f2f3f5'],blue:['#0b1b33','#e8f0ff','#173a6b'],green:['#0d1f17','#e6f7ee','#1b4332'],purple:['#1a1030','#f0e9ff','#2f1c59'],sunset:['#2b1020','#ffe9f0','#4a1d3a'],ocean:['#06222e','#e0f7ff','#0d4a63'],neon:['#050510','#d8ffe9','#10102a'],sepia:['#f4ecd8','#3b2f1e','#e8dcc0'],rose:['#2a1218','#ffe4ea','#4a2030'],mono:['#1c1c1c','#f0f0f0','#2e2e2e'],sky:['#eaf4ff','#10263f','#d6e8fb'],aurora:['#07162b','#e8fbff','rgba(255,255,255,.09)','linear-gradient(160deg,#0b3d4a 0%,#2a1b5c 55%,#0a1a33 100%)'],sunrise:['#6a4c93','#ffffff','rgba(0,0,0,.24)','linear-gradient(160deg,#ff9a76 0%,#ff6a88 50%,#6a4c93 100%)'],galaxy:['#0b0b2a','#efe9ff','rgba(255,255,255,.08)','radial-gradient(circle at 20% 10%,#3a1c71 0%,#0b0b2a 55%,#000 100%)'],matcha:['#c7e3a0','#1f3a14','rgba(255,255,255,.55)','linear-gradient(160deg,#e8f5d0 0%,#c7e3a0 100%)'],midnight:['#0a0f1f','#e6ecff','#16203d'],forest:['#10200f','#e8f5e3','#1f3a1c'],slate:['#1f2933','#e4e7eb','#323f4b'],lavender:['#f3eeff','#2a1a4d','#e3d8fb'],peach:['#fff1e6','#4a2a17','#ffe0cc'],mint:['#e6faf3','#0f3b2e','#cdf3e4'],coffee:['#2a1d14','#f5e6d3','#47301f'],lava:['#2b0a0a','#fff1e6','rgba(255,255,255,.09)','linear-gradient(160deg,#2b0a0a 0%,#7a1a0a 55%,#c2410c 100%)'],cyberpunk:['#2b0036','#ffe9ff','rgba(255,255,255,.09)','linear-gradient(160deg,#2b0036 0%,#4a0a6b 45%,#003a52 100%)'],twilight:['#1b2a5e','#fff0f5','rgba(255,255,255,.1)','linear-gradient(180deg,#1b2a5e 0%,#5b3a8a 55%,#b0507a 100%)'],emerald:['#052e2b','#e6fff5','rgba(255,255,255,.09)','linear-gradient(160deg,#052e2b 0%,#0b5d4b 60%,#0f7a5a 100%)'],candy:['#ffe0f0','#3b1a4a','rgba(255,255,255,.6)','linear-gradient(160deg,#ffe0f0 0%,#e0d4ff 50%,#d4f0ff 100%)'],ice:['#eaf7ff','#0b2a44','rgba(255,255,255,.65)','linear-gradient(160deg,#eaf7ff 0%,#cfe8ff 100%)'],
/* v49 themes */
sakura:['#ffe4ee','#4a1830','rgba(255,255,255,.6)','linear-gradient(160deg,#fff0f6 0%,#ffd1e3 60%,#ffc0d9 100%)'],nord:['#2e3440','#eceff4','#3b4252'],dracula:['#282a36','#f8f8f2','#44475a'],solarized:['#002b36','#eee8d5','#073642'],
desert:['#f6e3c0','#4a2f12','rgba(255,255,255,.5)','linear-gradient(170deg,#fbe9c6 0%,#f2c98a 60%,#e5a86b 100%)'],bubblegum:['#ffd9ec','#4a1450','rgba(255,255,255,.55)','linear-gradient(160deg,#ffd9ec 0%,#ffb3e0 50%,#c9b6ff 100%)'],
cherry:['#2a0610','#ffe6ec','rgba(255,255,255,.09)','linear-gradient(160deg,#2a0610 0%,#6b0f26 60%,#a3123a 100%)'],nebula:['#10062b','#f0e6ff','rgba(255,255,255,.09)','radial-gradient(circle at 80% 15%,rgba(124,58,237,.38) 0%,transparent 45%),radial-gradient(circle at 15% 85%,rgba(219,39,119,.32) 0%,transparent 50%),linear-gradient(160deg,#10062b,#1a0b45)'],
arctic:['#e8f3fb','#12324a','rgba(255,255,255,.65)','linear-gradient(180deg,#f4fbff 0%,#d4eafa 60%,#b9dcf5 100%)'],jungle:['#06240f','#e9ffe9','rgba(255,255,255,.09)','linear-gradient(160deg,#06240f 0%,#0f4d22 55%,#1b7a34 100%)'],
royal:['#150a3a','#fff4c7','rgba(255,215,0,.1)','linear-gradient(160deg,#150a3a 0%,#2d1a7a 60%,#4b2fb0 100%)'],deepsea:['#02121f','#d7f5ff','rgba(255,255,255,.08)','linear-gradient(180deg,#02121f 0%,#06385a 70%,#0a5a80 100%)']};
const FN={serif:'Serif',mono:'Mono',round:'Rounded',lora:'Lora',slab:'Slab',hand:'Handwriting',script:'Script',orbitron:'Orbitron',pixel:'Pixel'};
const FF={orbitron:'Orbitron,system-ui,sans-serif',pixel:'"Press Start 2P",monospace',hand:'Caveat,"Comic Sans MS",cursive',script:'Pacifico,"Brush Script MT",cursive',lora:'Lora,Georgia,serif',slab:'"Roboto Slab",Rockwell,Georgia,serif',serif:'Georgia,serif',mono:'ui-monospace,Menlo,Consolas,monospace',round:'ui-rounded,"Segoe UI",system-ui,sans-serif'};
const lum=h=>{const n=parseInt(h.slice(1),16);return(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255};
const mix=(h,t,a)=>{const n=parseInt(h.slice(1),16),m=parseInt(t.slice(1),16),c=s=>Math.round((n>>s&255)*(1-a)+(m>>s&255)*a);return'#'+[16,8,0].map(s=>c(s).toString(16).padStart(2,'0')).join('')};
function applyUI(){document.body.classList.toggle('nograd',ui.grad===false);document.body.classList.toggle('tout',ui.tout!==false);const r=document.documentElement.style;['--bg','--fg','--card','--ac','--okt','--badt','--fs','--ff','--bgi','--bpy','--bmy','--bfs'].forEach(k=>r.removeProperty(k));r.removeProperty('color-scheme');
const owns=id=>!resOk||typeof shPrice!=='function'||!shPrice(id)||prof.ow.includes(id);   // a second account on this device does not get the first one's paid theme / font
let t=ui.th==='custom'?(()=>{const d=lum(ui.bg)<.5;return[ui.bg,d?'#eeeeee':'#111111',mix(ui.bg,d?'#ffffff':'#000000',.1)]})():(owns('t:'+ui.th)?TH[ui.th]:null);
if(t){r.setProperty('--bg',t[0]);r.setProperty('--bgi',t[3]||'none');r.setProperty('--fg',t[1]);r.setProperty('--card',t[2]);const d=lum(t[0])<.5;r.setProperty('--okt',d?'#4ade80':'#15803d');r.setProperty('--badt',d?'#f87171':'#b91c1c');r.setProperty('color-scheme',d?'dark':'light')}
if(ui.ac)r.setProperty('--ac',ui.ac);r.setProperty('--fs',ui.fs+'px');{const Z={s:['6px','3px','.9em'],m:['9px','5px','1em'],l:['13px','8px','1.05em']}[ui.bsz||'m'];r.setProperty('--bpy',Z[0]);r.setProperty('--bmy',Z[1]);r.setProperty('--bfs',Z[2])}if(FF[ui.font]&&owns('f:'+ui.font))r.setProperty('--ff',FF[ui.font]);document.body.classList.toggle('grid',!!ui.grid);document.body.classList.toggle('glow',on('glow'));document.body.classList.toggle('nowide',ui.wide===false);['flat','glass','outline'].forEach(k=>document.body.classList.toggle('bs-'+k,ui.bs===k));document.body.classList.toggle('rb',on('rainbow'));if(typeof shopBsApply==='function')shopBsApply();ambient()}
function setUI(k,v){ui[k]=v;try{localStorage.setItem('rq_ui',JSON.stringify(ui))}catch(e){}applyUI();render()}
function setFs(v){ui.fs=+v;try{localStorage.setItem('rq_ui',JSON.stringify(ui))}catch(e){}applyUI();const e=document.getElementById('fsv');if(e)e.textContent=ui.fs+'px'}
function setCustom(v){ui.bg=v;setUI('th','custom')}
const tu=(k,t)=>`<button class="b ${ui[k]?'sel':''}" onclick="setUI('${k}',${!ui[k]})">${ui[k]?'☑':'☐'} ${t}</button>`;
function cfg(){setTimeout(storFill,0);if(typeof musFill==='function')setTimeout(musFill,0);const sw=(k,n,c)=>{const lk=['sunset','ocean','neon','aurora','sunrise','galaxy','matcha','coffee','lava','cyberpunk','twilight','emerald','candy','ice'].includes(k)&&!prof.ow.includes('t:'+k);return `<button class="b half ${ui.th===k?'sel':''}" style="${c?'background:'+c[0]+';color:'+c[1]:''}" onclick="${lk?"view='store';render()":"setUI('th','"+k+"')"}">${lk?'🔒 ':''}${n}</button>`};
return `<h2>Settings</h2><button class="b" onclick="togSnd()">${snd?'🔊 Sound on':'🔇 Sound off'}</button><div class="card shgo"><b>🎨 Look &amp; effects</b><div><small>Themes, fonts, effects, background animations and button styles are all chosen in the Store, with a live preview.</small></div><button class="b p" onclick="view='store';render()" style="margin-top:8px">🛒 Open Store</button></div>
<label class="b">Custom background<input type="color" value="${ui.bg}" onchange="setCustom(this.value)" style="height:44px;padding:2px;margin:6px 0 0"></label>
<label class="b">Accent color<input type="color" value="${ui.ac||'#2563eb'}" onchange="setUI('ac',this.value)" style="height:44px;padding:2px;margin:6px 0 0"></label><button class="b" onclick="setUI('ac','')"><small>Reset accent color</small></button>
${(all=>`<b>Effects</b><button class="b ${all?'sel':''}" onclick="setUI('fxAll',${!all})">${all?'☑':'☐'} All effects ${all?'on':'off'}</button><button class="b ${ui.fxCalm?'sel':''}" onclick="setUI('fxCalm',${!ui.fxCalm})">${ui.fxCalm?'☑':'☐'} Follow my phone's Reduce Motion setting</button><div><small>Turn individual effects on or off in the Store. If effects look tiny or missing, leave the Reduce Motion box off.</small></div>`)(ui.fxAll!==false)}<b>Text outline</b><button class="b ${ui.tout!==false?'sel':''}" onclick="setUI('tout',${ui.tout===false})">${ui.tout!==false?'☑':'☐'} Outline text so it is always readable</button><b>Layout</b><label class="b" style="cursor:default">Text size: <b id="fsv">${ui.fs}px</b><input type="range" min="12" max="26" value="${ui.fs}" oninput="setFs(this.value)" style="margin:8px 0 0;padding:0;background:transparent"></label><div>${[[14,'Small text'],[16,'Medium text'],[19,'Large text']].map(([n,t])=>`<button class="b half ${ui.fs===n?'sel':''}" style="width:calc(33% - 6px)" onclick="setUI('fs',${n})">${t}</button>`).join('')}</div>
${tu('grad','✨ Gradients (header, buttons, glow)')}<b>Button size</b><div>${[['s','Small'],['m','Medium'],['l','Large']].map(([k,t])=>`<button class="b half ${(ui.bsz||'m')===k?'sel':''}" style="width:calc(33% - 6px)" onclick="setUI('bsz','${k}')">${t}</button>`).join('')}</div>${tu('grid','Show choices in 2 columns')}${tu('navTop','Prev / Next buttons at the top')}${tu('bar','Show progress bar')}${tu('wide','Wide layout on big screens (question and explanation side by side)')}${tu('allx','Always explain the other choices, even when I answer correctly')}${tu('pad','Work area and notebook for solving problems')}${tu('padAuto','Open the work area automatically on calculation questions (otherwise tap Show)')}
<b>Roblox game</b><small>Collects every question that has an answer key and four choices, from all your sets, into one JSON file for the game. ${(g=>g?g+' ready to export.':'None are ready yet.')(gameQs().length)}</small><div class="row"><button class="b" onclick="exportGame(true)">Copy JSON</button><button class="b" onclick="exportGame(false)">Download file</button></div>${USE_FB?(user?`<p><small>Signed in as ${esc(user.email)} · name: ${esc(myName)}</small></p><button class="b" onclick="rename()">Change my name</button><button class="b" onclick="logout()">Sign out</button>`:''):`<p><small>Works fully offline. Everything is saved on this device only · name: ${esc(myName)}</small></p><button class="b" onclick="rename()">Change my name</button><button class="b" onclick="bkExport()">💾 Back up my data</button><button class="b" onclick="bkPick()">♻️ Restore a backup</button><input id="bkf" type="file" accept=".json,application/json" style="display:none" onchange="bkImport(this.files[0])"><small>Back up before you uninstall or update the app, because removing it deletes the data on this phone.</small>`}<div id="mus" class="card">Loading music…</div><div id="stor" class="card">Checking storage…</div><button class="b p" onclick="view='home';render()">Done</button>`}
/* ===== Storage meter (Settings): what is saved on this device, and a way to free it ===== */
const fmtB=n=>n<1024?Math.round(n)+' B':n<1048576?(n/1024).toFixed(n<10240?1:0)+' KB':n<1073741824?(n/1048576).toFixed(1)+' MB':(n/1073741824).toFixed(1)+' GB';
function lsUsage(){
  let all=0,tot=0,pages=0;const ink={},pre=WB_INK+me+':';
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k)continue;const n=k.length+(localStorage.getItem(k)||'').length;all+=n;
    if(k.startsWith(pre)){const id=k.slice(pre.length).split('|')[0],o=ink[id]=ink[id]||{b:0,n:0};o.b+=n;o.n++;tot+=n;pages++}}
  return{all,tot,pages,ink}}
const inkName=id=>id==='bx'?'Board exam practice':id==='co'?'Shared solves':((sets.find(x=>x.id===id)||{}).title||'Deleted set');
async function storFill(){
  const el=document.getElementById('stor');if(!el)return;
  const u=lsUsage();let est=null,per=false,nb=0,nn=0;
  try{est=await navigator.storage.estimate()}catch(e){}
  try{per=!!(navigator.storage&&navigator.storage.persisted&&await navigator.storage.persisted())}catch(e){}
  try{const l=await nbAll();nn=l.length;l.forEach(e=>{try{nb+=JSON.stringify(e).length}catch(x){}})}catch(e){}
  if(!document.getElementById('stor'))return;
  const LS=5e6,pct=Math.min(100,Math.round(u.all/LS*100)),bar=(v,c)=>`<div class="stbar"><i style="width:${v}%;${c?'background:'+c:''}"></i></div>`;
  const rows=Object.entries(u.ink).sort((a,b)=>b[1].b-a[1].b).map(([id,o])=>`<div class="row" style="align-items:center;gap:8px;margin:6px 0"><div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(inkName(id))}</b><small>${o.n} page${o.n===1?'':'s'} of handwriting · ${fmtB(o.b)}</small></div><button class="b" style="flex:none;width:auto;margin:0;padding:6px 12px" onclick="storClear('${esc(id)}')">Clear</button></div>`).join('');
  el.innerHTML=`<b>💾 Storage</b>
<small>Ink &amp; settings on this device: ${fmtB(u.all)} of about 5 MB</small>${bar(pct,pct>85?'#ef4444':pct>65?'#f59e0b':'')}
${est&&est.quota?`<small>Everything this app keeps (offline copy, synced sets, notebook): ${fmtB(est.usage||0)} of ${fmtB(est.quota)} available</small>`:''}
<small>Notebook: ${nn} saved item${nn===1?'':'s'} · ${fmtB(nb)}</small>
${rows?`<div style="margin-top:8px"><b>Handwriting by set</b>${rows}<button class="b" onclick="storClearAll()">Clear all handwriting</button></div>`:'<small>No handwriting saved yet.</small>'}
${!per&&navigator.storage&&navigator.storage.persist?`<button class="b" onclick="storProtect()">🛡 Protect my data from auto-cleanup</button>`:per?'<small>🛡 Your data is protected from automatic cleanup.</small>':''}`}
function storClear(id){if(!confirm('Remove all handwriting for “'+inkName(id)+'”? This can’t be undone.'))return;wbForget(id+'|');storFill()}
function storClearAll(){const u=lsUsage();if(!confirm('Remove ALL saved handwriting ('+fmtB(u.tot)+')? Your quiz progress is not affected. This can’t be undone.'))return;Object.keys(u.ink).forEach(id=>wbForget(id+'|'));storFill()}
function storProtect(){try{navigator.storage.persist().then(ok=>{toast(ok?'Your data is now protected':'Your browser said not yet — it may allow it after more use');storFill()})}catch(e){}}
const defP={h:{},rt:0,dg:0,dd:'',dc:0,xp:0,cn:0,bd:[],ow:[],tc:0,ta:0,bs:0,st:0,mk:0,bo:0,fl:{},ld:'',ds:0};
let prof=JSON.parse(JSON.stringify(defP)),profs={},cfm=[],fmErr=false,pvQs=[],pvT='',impT='',impN='',bats=[],bat=null,players={},btUn=null,btMine=null,btI=0,coCur=null,asked=false,tmr=0,fcq=[],fcs=false,fcTot=0,fcNew=false,edK=0;
const BD={first:['First steps','Answer 1 question',p=>p.ta>=1],c50:['Sharp','50 correct answers',p=>p.tc>=50],c200:['Scholar','200 correct answers',p=>p.tc>=200],c500:['Master','500 correct answers',p=>p.tc>=500],st10:['On fire','10 correct in a row',p=>p.bs>=10],st25:['Unstoppable','25 correct in a row',p=>p.bs>=25],mk1:['Test taker','Finish a mock exam',p=>p.mk>=1],mk5:['Exam veteran','Finish 5 mock exams',p=>p.mk>=5],ds3:['Habit','3-day streak',p=>p.ds>=3],ds7:['Committed','7-day streak',p=>p.ds>=7]};
const lvl=x=>Math.floor(Math.sqrt(x/50))+1;
function ask(label,def){return new Promise(done=>{const old=document.getElementById('askbox');if(old)old.cancel();
const o=document.createElement('div');o.id='askbox';o.style.cssText='position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:15vh 16px 0';
o.innerHTML='<form style="width:100%;max-width:420px;background:var(--bg);color:var(--fg);border-radius:18px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.4)"><label for="askin" style="display:block;margin-bottom:8px;white-space:pre-line"></label><input id="askin" autocomplete="off"><div class="row"><button type="button" class="b">Cancel</button><button type="submit" class="b p">OK</button></div></form>';
o.querySelector('label').textContent=label;const i=o.querySelector('input');i.value=def==null?'':def;
const end=v=>{o.remove();done(v)};o.cancel=()=>end(null);o.querySelector('[type=button]').onclick=o.cancel;o.querySelector('form').onsubmit=e=>{e.preventDefault();end(i.value)};o.onkeydown=e=>{if(e.key==='Escape')end(null)};
document.body.appendChild(o);i.focus();i.select()})}
function toast(t){const e=document.createElement('div');e.textContent=t;e.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ac);color:#fff;padding:10px 16px;border-radius:20px;z-index:30';document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function gain(n){if(prof.bo>0){n*=2;prof.bo--}prof.xp+=n;prof.cn+=n}
function day(){const ymd=t=>{const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')},d=ymd(Date.now());if(prof.ld!==d){const y=ymd(Date.now()-864e5);prof.ds=prof.ld===y?prof.ds+1:1;prof.ld=d}}
function badges(){for(const k in BD)if(!prof.bd.includes(k)&&BD[k][2](prof)){prof.bd.push(k);toast('🏅 Badge: '+BD[k][0])}}
function award(ok){prof.ta++;if(ok){prof.tc++;prof.st++;prof.bs=Math.max(prof.bs,prof.st);gain(10)}else{prof.st=0;gain(3)}day();dgInc();badges()}
let resOk=false,AU,AUTH,user=null,un=[],fs,DB,me,myName,isEd=true,sets=[],results={},names={},mine={},view='home',cur=null,i=0,grid=false,opt={c:false,q:false,r:false,w:false},cache={};

const IS_CAP=(()=>{const c=window.Capacitor;return !!(c&&((c.isNativePlatform&&c.isNativePlatform())||c.platform==='android'||c.platform==='ios'))})();
const USE_FB=!IS_CAP&&typeof FIREBASE_CONFIG!=='undefined'&&!String(FIREBASE_CONFIG.apiKey||'').startsWith('PASTE');
const V='10.14.1',U='https://www.gstatic.com/firebasejs/'+V+'/';
const err=e=>{alert('Couldn’t save: '+(e&&e.message||e)+(USE_FB?'\nCheck your internet and the Firestore rules.':''))};
async function init(){
if(!USE_FB){await LDB.open();try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
user={uid:'local',email:'',isAnonymous:true};me='local';myName=localStorage.getItem('rq_name_local')||'Me';asked=true;bx=bxLoad();orgLoad();view='home';listen();render();return}
try{const A=await import(U+'firebase-app.js');fs=await import(U+'firebase-firestore.js');const app=A.initializeApp(FIREBASE_CONFIG);AU=await import(U+'firebase-auth.js');AUTH=AU.getAuth(app);try{DB=fs.initializeFirestore(app,{localCache:fs.persistentLocalCache({tabManager:fs.persistentSingleTabManager(),cacheSizeBytes:20*1048576})})}catch(e){DB=fs.getFirestore(app)}}catch(e){$.textContent='Couldn’t load Firebase. Check your internet.';return}
AU.onAuthStateChanged(AUTH,u=>{user=u;if(pDirty)flushP();pDirty=false;pLast='';clearTimeout(pTimer);pTimer=0;fmOn=false;un.forEach(f=>f());un=[];resOk=false;ssStop();if(btUn){btUn();btUn=null}if(snUn){snUn();snUn=null}snList=[];bat=null;btMine=null;cur=null;profs={};nbN=null;nbLd=0;prof=JSON.parse(JSON.stringify(defP));bx=null;nbList=[];nbSel=new Set();if(typeof wbLogout==='function')wbLogout();   /* nothing of the previous account stays in memory */
if(!u){sets=[];results={};mine={};view='login';render();return}
me=u.uid;myName=localStorage.getItem('rq_name_'+me)||'';asked=false;bx=bxLoad();orgLoad();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if(['login','setup','quiz','res','fc','ed','bt','btr','cp','nb'].includes(view))view='home';listen();render()})}
const perm=e=>{if(USE_FB&&e&&e.code==='permission-denied'){$.innerHTML='<h2>Not allowed</h2><p>This account isn’t on the allowed list.</p><button class="b" onclick="logout()">Sign out</button>';return}err(e)};
function listen(){un.push(fs.onSnapshot(fs.collection(DB,'sets'),s=>{sets=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ts||0)-(b.ts||0));if(cur){const f=sets.find(x=>x.id===cur.id);if(f)cur=f;else if(['setup','quiz','res','fc','ed'].includes(view)){cur=null;view='home';render();return}}draw()},perm));
un.push(fs.onSnapshot(fs.collection(DB,'results'),s=>{let own=false;try{const c=s.docChanges?s.docChanges():[];own=c.length>0&&c.every(x=>x.doc.id===me&&x.doc.metadata&&x.doc.metadata.hasPendingWrites)}catch(e){}
results={};names={};s.docs.forEach(d=>{const x=d.data();results[d.id]=x.p||{};names[d.id]={name:x.name};profs[d.id]=x.pf||{}});if(!pDirty){mine=results[me]||{};prof=Object.assign(JSON.parse(JSON.stringify(defP)),profs[me]||{})}resOk=true;nameSync(s);applyUI();if(!own)draw()},perm));
const onBats=s=>{bats=s.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.ts>Date.now()-864e5).sort((a,b)=>b.ts-a.ts);if(bat&&bat.b&&bat.b.mode==='solve'){const nb=bats.find(x=>x.id===bat.id);if(nb){bat.b=nb;ssSync()}}draw()};
/* a server-side date filter: stale rooms are never downloaded (falls back to the plain collection if the query is refused) */
/* the offline LDB shim has no query() / where(), so use the plain collection there */
const bq=fs.query&&fs.where?fs.query(fs.collection(DB,'battles'),fs.where('ts','>',Date.now()-864e5)):fs.collection(DB,'battles');
let bu=fs.onSnapshot(bq,onBats,()=>{bu=fs.onSnapshot(fs.collection(DB,'battles'),onBats,perm)});un.push(()=>bu());
}
let fmOn=false;
function fmListen(){if(fmOn||!USE_FB||!fs||!user)return;fmOn=true;un.push(fs.onSnapshot(fs.collection(DB,'formulas'),s=>{cfm=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ts||0)-(b.ts||0));fmErr=false;fmDraw()},()=>{fmErr=true;cfm=[];fmDraw()}))}
function fmDraw(){if(view==='fm')render();else draw()}
function nameSync(s){const d=s.docs.find(x=>x.id===me),mn=d&&d.data().name,k='rq_name_'+me;
if(mn){if(mn!==myName){myName=mn;try{localStorage.setItem(k,mn)}catch(e){}}}
else if(!myName&&!asked&&!s.metadata.fromCache){asked=true;const keep=n=>{myName=(String(n||'').trim()||(USE_FB?user.email.split('@')[0]:'Me')).slice(0,30);try{localStorage.setItem(k,myName)}catch(e){}saveP(1);draw()};
keep('');if(USE_FB){const uid=me;ask('Your name?',myName).then(n=>{if(n&&n.trim()&&me===uid)keep(n)})}}}
async function rename(){const n=await ask('Your name?',myName);if(n&&n.trim()){myName=n.trim().slice(0,30);try{localStorage.setItem('rq_name_'+me,myName)}catch(e){}saveP(1);render()}}
function login(){return `<h2>Reviewer Quiz</h2><p><small>Sign in with the email and password you were given.</small></p><input id="em" type="email" placeholder="Email" autocomplete="username"><input id="pw" type="password" placeholder="Password" autocomplete="current-password"><button class="b p" onclick="doLogin()">Sign in</button><p id="le" style="color:var(--badt)"></p>`}
async function doLogin(){const e=document.getElementById('em').value.trim(),p=document.getElementById('pw').value;try{await AU.signInWithEmailAndPassword(AUTH,e,p)}catch(x){document.getElementById('le').textContent='Sign-in failed. Check your email and password.'}}
function logout(){view='login';AU.signOut(AUTH)}
async function putSet(title,qs,ts){const data=JSON.stringify(qs);if(new Blob([data]).size>900000){alert('Too big for one set. Split it.');return false}
const t=ts||Date.now();try{await net(fs.setDoc(fs.doc(DB,'sets',String(t)),{title,ts:t,n:qs.length,data}));return true}catch(e){err(e);return false}}
async function loadStarter(){let t=Date.now();for(const f of ['data/terms_all.json','data/set8_terms.json']){try{const j=await (await fetch(f)).json();await putSet(j.title,j.questions,t++)}catch(e){err(e)}}}
addEventListener('online',()=>draw());addEventListener('offline',()=>draw());
let drawT=0;
function draw(){if(padDown){padLater=true;return}if(drawT)return;   /* several listeners can fire within a few ms: render once for all of them */
drawT=setTimeout(()=>{drawT=0;if(padDown){padLater=true;return}const a=document.activeElement;if(view==='home'&&a&&a.id==='hq'){orgRedraw();return}if(!['imp','login','sr','fm','ed','pv','fa','bx','ss','td'].includes(view))render()},50)}
let lastSk='',homeY=0;
function render(){const y0=window.scrollY;if((view==='quiz'||view==='res')&&!(cur&&mine[cur.id]))view=cur?'setup':'home';if(view!=='quiz'&&tmr){clearInterval(tmr);tmr=0}if(view!=='bxq'&&bxTmr){clearInterval(bxTmr);bxTmr=0}if(view==='fm'||view==='fa')fmListen();if(view==='nb'&&nbTab==='shared')snListen();else if(snUn)snStop();$.innerHTML=({home,imp,setup,quiz,res,login,cfg,fc,sr,fm,ed,store,bt:btv,btr,cp:cpv,ss:ssv,ssr:ssrv,td:typeof tdv==='function'?tdv:()=>'',pv,fa,st:stv,bx:bxs,bxq,bxr,nb:nbv})[view]();padInit();if(typeof tdFabSync==='function')tdFabSync();{const sk=view+'|'+(view==='ss'?(bat&&bat.b?bat.b.idx:''):['quiz','setup','res'].includes(view)?(cur?cur.id:'')+'|'+i+'|'+grid:'');if(sk!==lastSk){if(lastSk.startsWith('home|'))homeY=y0;lastSk=sk;window.scrollTo(0,view==='home'?homeY:0)}}
try{if(typeof shopBsApply==='function')shopBsApply();const nv=document.getElementById('nav'),nh=navHtml();nv.innerHTML=nh;nv.style.display=nh?'flex':'none';document.body.classList.toggle('hasnav',!!nh);
if(lastV!==view){lastV=view;$.classList.remove('vin');void $.offsetWidth;$.classList.add('vin')}}catch(e){}}
let lastV='';
const NAV=[['home','🏠','Home'],['td','✅','To-Do'],['sr','🔍','Search'],['fm','∑','Formulas'],['st','📊','Stats'],['store','🛒','Store'],['cfg','⚙','Settings']];
function navHtml(){return NAV.some(n=>n[0]===view)?NAV.map(([v,i,t])=>`<button class="${view===v?'on':''}" onclick="view='${v}';render()"><span>${i}</span><small>${t}</small></button>`).join(''):''}
const cacheK={};
const Q=s=>{const k=s.id+'|'+(s.v||0)+'|'+s.ts;if(cache[k])return cache[k];const o=cacheK[s.id];if(o&&o!==k)delete cache[o];cacheK[s.id]=k;return cache[k]=fixX(JSON.parse(s.data))};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function shuf(a,r){for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
/* the shuffle only depends on these inputs, so keep the last few results instead of redoing it on every render */
const sessMemo=new Map();
function sess(s,p){const key=[s.id,s.v||0,s.ts,p.s,p.o,p.sub?p.sub.join():'',p.ord?p.ord.join():''].join('|'),hit=sessMemo.get(key);if(hit)return hit;
const r=sessBuild(s,p);sessMemo.set(key,r);if(sessMemo.size>8)sessMemo.delete(sessMemo.keys().next().value);return r}
function sessBuild(s,p){const qs=Q(s),r=rng(p.s);let o=p.sub?p.sub.slice():[...qs.keys()];if(p.o.includes('q'))shuf(o,r);if(p.ord)o=p.ord.slice();
const perm=qs.map(q=>{let ix=[0,1,2,3].filter(j=>q.c[j]);if(p.o.includes('c'))shuf(ix,r);return ix});return{qs,o,perm}}
/* The results doc holds ALL your progress + history, and every signed-in user's listener re-reads it whenever it changes.
   So instead of one write per answer: writes are coalesced (at most one per 30 s), skipped when nothing changed, and flushed
   straight away for important moments (saveP(1)) and when the tab is hidden / closed. */
let pTimer=0,pDirty=false,pLast='';
function saveP(now){if(!resOk)return;pDirty=true;if(now===1){flushP();return}if(!pTimer)pTimer=setTimeout(flushP,30000)}
async function flushP(){clearTimeout(pTimer);pTimer=0;if(!pDirty||!resOk)return;
const body={name:myName,p:mine,pf:prof},j=JSON.stringify(body);if(j===pLast){pDirty=false;return}
if(j.length>900000&&!window.pBig){window.pBig=1;toast('Your progress data is almost at the 1 MB cloud limit. Delete sets you no longer use.')}
pLast=j;pDirty=false;try{await fs.setDoc(fs.doc(DB,'results',me),body)}catch(e){pLast='';pDirty=true;err(e)}}
addEventListener('pagehide',()=>{if(pDirty)flushP()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&pDirty)flushP()});
function parse(t){const qs=[];let q=null,mode='q',last=0;
for(const raw of t.replace(/\r/g,'').split('\n')){const l=raw.trim();if(!l||/^Page \d+$/i.test(l))continue;
let m=l.match(/^(\d+)\.\s+(.*)/);if(m){q={q:m[2],c:['','','',''],a:null,e:''};qs.push(q);mode='q';continue}
if(!q)continue;if(/^Answer:/i.test(l)){const a=l.match(/Answer:\s*([A-D])/i);q.a=a?a[1]:null;mode='e';continue}
if(mode!=='e'&&/^[A-D]\.\s/.test(l)){for(const p of l.split(/\s+(?=[A-D]\.\s)/)){const c=p.match(/^([A-D])\.\s*(.*)/);if(c){last=L.indexOf(c[1]);q.c[last]=c[2];mode='c'}else q.c[last]+=' '+p}continue}
if(mode==='e')q.e+=(q.e?' ':'')+l;else if(mode==='c')q.c[last]+=' '+l;else q.q+=' '+l}
return qs.filter(x=>x.c.filter(Boolean).length>=2)}
/* quiz JSON can be [..], {questions:[..]} or {items:[..]} */
const jsonQs=j=>Array.isArray(j)?j:(j&&(Array.isArray(j.questions)?j.questions:Array.isArray(j.items)?j.items:null));
async function doImport(){const t=document.getElementById('t').value.trim();let title=document.getElementById('n').value.trim(),qs;
try{const j=JSON.parse(t);qs=jsonQs(j);title=title||(j&&j.title)}catch(e){qs=parse(t)}
if(!qs||!qs.length){alert('No questions found.');return}
qs=qs.map(x=>({q:x.q,c:Array.from(x.c||[]).map(s=>s||''),a:x.a??null,e:x.e??'',x:x.x||null}));if(await putSet(title||'Set',qs)){view='home';render()}}
const EXAM_M=1,EXAM_D=15;
function examCd(){const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());let y=n.getFullYear();let ex=new Date(y,EXAM_M,EXAM_D);if(ex<t0){y++;ex=new Date(y,EXAM_M,EXAM_D)}const d=Math.round((ex-t0)/864e5);return{d,y,w:ex.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}}
function cdCard(){const c=examCd(),big=c.d===0?'Today!':c.d,sub=c.d===0?'Good luck on your board exam 🍀':(c.d===1?'day left':'days left');return `<div class="card" style="cursor:default;text-align:center"><small>🎯 Board exam</small><div style="font-size:44px;font-weight:800;line-height:1.1;margin:4px 0">${big}</div><div>${sub}</div><small>${c.w}</small></div>`}

/* ===== Daily goal ===== */
const todayS=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dgInc(){const t=todayS();if(prof.dd!==t){prof.dd=t;prof.dc=0}prof.dc=(prof.dc||0)+1;const g=prof.dg||50;if(prof.dc===g){toast('🎯 Daily goal reached! +25 coins');gain(25);if(on('fireworks'))fireworks();else confetti()}}
async function setGoal(){const v=parseInt(await ask('Daily goal: how many questions per day?',prof.dg||50),10);if(v>0&&v<=1000){prof.dg=v;saveP(1);render()}}
function goalCard(){const g=prof.dg||50,c=prof.dd===todayS()?(prof.dc||0):0,pc=Math.min(100,Math.round(100*c/g)),tot=sets.reduce((a,x)=>a+(x.n||0),0),dl=examCd().d,need=dl>0&&tot?Math.ceil(tot/dl):0;
return `<div class="card" style="cursor:default"><div class="sh" style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b>${c>=g?'✅ Daily goal done':'🎯 Daily goal'}</b><small>${c} / ${g} today</small></div><div class="pbar"><i style="width:${pc}%"></i></div><div class="row" style="align-items:center;margin-top:6px"><small style="flex:1">${need?need+' a day covers all '+tot+' questions before the exam':'Questions you answer count toward your goal'}</small><button class="b" style="flex:none;width:auto;margin:0;padding:6px 12px" onclick="setGoal()">Set goal</button></div></div>`}


/* ===== Notebook (stored on this device) ===== */
let nbList=[],nbSel=new Set(),nbN=null,nbLd=0,nbTab='mine',nbQ='',snList=[],snUn=null,snSel=new Set(),snErr=false;
let nbDbP=null,nbDbU=null;
const nbDB=()=>{const u=me||'x';if(nbDbP&&nbDbU===u)return nbDbP;if(nbDbP)nbDbP.then(d=>d.close()).catch(()=>{});nbDbU=u;
return nbDbP=new Promise((ok,no)=>{if(!window.indexedDB)return no(new Error('no idb'));const r=indexedDB.open('rq_nb_'+u,1);r.onupgradeneeded=()=>r.result.createObjectStore('e',{keyPath:'id'});r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();nbDbP=null};d.onclose=()=>{nbDbP=null};ok(d)};r.onerror=()=>no(r.error)}).catch(e=>{nbDbP=null;throw e})};
async function nbAll(){const d=await nbDB();return new Promise((ok,no)=>{const q=d.transaction('e').objectStore('e').getAll();q.onsuccess=()=>ok(q.result.sort((a,b)=>b.ts-a.ts));q.onerror=()=>no(q.error)})}
async function nbPut(e){const d=await nbDB();return new Promise((ok,no)=>{const t=d.transaction('e','readwrite');t.objectStore('e').put(e);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function nbRm(id){const d=await nbDB();return new Promise((ok,no)=>{const t=d.transaction('e','readwrite');t.objectStore('e').delete(id);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function nbOpen(){try{nbList=await nbAll()}catch(e){nbList=[]}nbN=nbList.length;nbSel=new Set(nbList.map(e=>e.id));nbTab='mine';view='nb';render()}
function nbCard(){if(ui.pad===false&&!nbN)return'';if(nbN===null&&!nbLd){nbLd=1;nbAll().then(l=>{nbN=l.length;if(view==='home')render()}).catch(()=>{nbN=0})}
return `<button class="card" onclick="nbOpen()"><b>📓 Notebook</b><small style="display:block;opacity:.75">Saved solutions, export as PDF${nbN?' · '+nbN+' saved':''}</small></button>`}
function nbTog(k){const e=nbList[k];if(nbSel.has(e.id))nbSel.delete(e.id);else nbSel.add(e.id);render()}
function nbAllSel(){nbSel=nbSel.size===nbList.length?new Set():new Set(nbList.map(e=>e.id));render()}
async function nbDel(k){const e=nbList[k];if(!confirm('Delete this entry from the notebook?'))return;try{await nbRm(e.id);nbList.splice(k,1);nbSel.delete(e.id);nbN=nbList.length}catch(x){alert('Couldn’t delete.')}render()}
/* shared notebook: shared_notebook/{uid}_{entry} = { uid, name, ts, setTitle, qn, q, ch, ca, a, img } */
const snId=e=>me+'_'+String(e.id).replace(/[^A-Za-z0-9]/g,'_');
let snLimit=20,snMore=false;
function snListen(){if(!USE_FB||!fs||snUn)return;
snUn=fs.onSnapshot(fs.query&&fs.orderBy&&fs.limit?fs.query(fs.collection(DB,'shared_notebook'),fs.orderBy('ts','desc'),fs.limit(snLimit)):fs.collection(DB,'shared_notebook'),s=>{snErr=false;snList=s.docs.map(d=>({sid:d.id,...d.data()}));snMore=s.docs.length>=snLimit;if(view==='nb')render()},()=>{snErr=true;snUn=null;if(view==='nb')render()})}
function snStop(){if(snUn){snUn();snUn=null}}
function snLoadMore(){snLimit+=20;snStop();snListen()}
/* which of my entries I have shared is remembered locally, so no listener is needed just to draw a badge */
const snMine=()=>{try{return new Set(JSON.parse(localStorage.getItem('rq_shared_'+me)||'[]'))}catch(e){return new Set()}};
const snMark=(id,on)=>{const m=snMine();on?m.add(id):m.delete(id);try{localStorage.setItem('rq_shared_'+me,JSON.stringify([...m]))}catch(e){}};
/* Firestore documents are capped at 1 MB, so long pages are scaled down before sharing */
function shrinkImg(src,max){if(!src||src.length<=max)return Promise.resolve(src||'');
return ldImg(src).then(im=>{if(!im)return '';let sc=.8,out=src;for(let n=0;n<5&&out.length>max;n++){const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',.7);sc*=.8}return out.length>max?'':out})}
async function nbShare(k){const e=nbList[k];if(!e||!needFB())return;toast('Sharing…');
try{const img=await shrinkImg(e.img,250000);await fs.setDoc(fs.doc(DB,'shared_notebook',snId(e)),{uid:me,name:myName||'Someone',ts:Date.now(),eid:e.id,setTitle:e.setTitle||'',qn:e.qn||0,q:e.q||'',ch:e.ch||[],ca:e.ca||null,a:e.a||null,img});snMark(snId(e),true);toast('Shared with the group');if(view==='nb')render()}
catch(x){alert('Couldn’t share. Check your connection. If it keeps failing, the Firestore rules need the shared_notebook rule (see the README).')}}
async function nbUnshare(sid){if(!confirm('Remove this entry from the shared notebook?'))return;try{await fs.deleteDoc(fs.doc(DB,'shared_notebook',sid));snMark(sid,false)}catch(x){alert('Couldn’t remove it.')}}
async function snSave(k){const x=snList[k];if(!x)return;try{await nbPut({id:'sh_'+x.sid,ts:Date.now(),setTitle:x.setTitle,qn:x.qn,q:x.q,ch:x.ch,ca:x.ca,a:x.a,img:x.img,from:x.name});nbN=(await nbAll()).length;toast('📓 Saved a copy to your notebook')}catch(e){alert('Couldn’t save a copy on this device.')}}
function snTog(sid){if(snSel.has(sid))snSel.delete(sid);else snSel.add(sid);render()}
function snPdf(){nbPdfList(snList.filter(x=>snSel.has(x.sid)))}
let nbQt=0;
function nbSearch(v){nbQ=v;clearTimeout(nbQt);nbQt=setTimeout(()=>{render();const el=document.getElementById('nbq');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},180)}
const nbHit=e=>{const q=nbQ.trim().toLowerCase();return !q||[e.setTitle,e.q,e.name,e.from,...(e.ch||[])].join(' ').toLowerCase().includes(q)};
const nbFind=n=>n>4||nbQ?`<input id="nbq" type="search" placeholder="Search notes…" value="${esc(nbQ)}" oninput="nbSearch(this.value)" style="margin-top:8px">`:'';
const nbEntry=(e,L2)=>`<p style="margin:8px 0">${esc(e.q)}</p>`+(e.ch||[]).map((t,j)=>`<div style="${L[j]===e.ca?'color:var(--ok);font-weight:700':(L[j]===e.a?'color:var(--bad)':'')}">${L[j]}. ${esc(t)}${L[j]===e.ca?' ✓':''}</div>`).join('')+(e.img?`<img src="${e.img}" alt="Solution" loading="lazy">`:'');
function nbv(){const n=nbList.length,sbtn='flex:none;width:auto;margin:0;padding:6px 12px';
const mineShared=snMine();
const head=`<div class="row" style="align-items:center"><button class="b" style="flex:none;width:56px" onclick="view='home';render()">←</button><h2 style="margin:0 0 0 8px">📓 Notebook</h2></div>`+
(USE_FB?`<div class="row" style="margin-top:8px"><button class="b ${nbTab==='mine'?'p':''}" onclick="nbTab='mine';render()">My notebook</button><button class="b ${nbTab==='shared'?'p':''}" onclick="nbTab='shared';snListen();render()">Shared${snList.length?' ('+snList.length+')':''}</button></div>`:'');
if(nbTab==='shared'&&USE_FB){
return head+(snErr?'<p class="note">Couldn’t load shared entries. The Firestore rules may not allow the <b>shared_notebook</b> collection yet (see the README).</p>':`<small>${snList.length} shared by the group</small>`)+
(snList.length?`<div class="row" style="margin-top:8px"><button class="b p" onclick="snPdf()">📄 Export PDF (${snSel.size})</button><button class="b" onclick="snSel=snSel.size===snList.length?new Set():new Set(snList.map(x=>x.sid));render()">Select all / none</button></div>`:'<p><small>Nothing shared yet. In My notebook, tap “🔗 Share” on a solution.</small></p>')+
nbFind(snList.length)+snList.map((x,k)=>nbHit(x)?`<div class="card nbc" style="cursor:default"><div class="row" style="align-items:center"><input type="checkbox" style="width:22px;height:22px;margin:0 10px 0 0;padding:0;flex:none" ${snSel.has(x.sid)?'checked':''} onchange="snTog('${x.sid}')"><div style="flex:1"><b>${esc(x.setTitle)} · Q${x.qn}</b><br><small>by ${x.uid===me?'you':esc(x.name)} · ${new Date(x.ts).toLocaleString()}</small></div><button class="b" style="${sbtn}" onclick="snSave(${k})">💾 Save copy</button>${x.uid===me?`<button class="b" style="${sbtn}" onclick="nbUnshare('${x.sid}')">✕</button>`:''}</div>${nbEntry(x)}</div>`:'').join('')+(snMore?'<button class="b" onclick="snLoadMore()">Load older entries</button>':'')}
return head+`<small>${n} saved · stored on this device</small>`+
(n?`<div class="row" style="margin-top:8px"><button class="b p" onclick="nbPdf()">📄 Export PDF (${nbSel.size})</button><button class="b" onclick="nbAllSel()">Select all / none</button></div>`:'<p><small>Nothing saved yet. While solving a problem, tap “Save to notebook” under the work area.</small></p>')+
nbFind(n)+nbList.map((e,k)=>nbHit(e)?`<div class="card nbc" style="cursor:default"><div class="row" style="align-items:center"><input type="checkbox" style="width:22px;height:22px;margin:0 10px 0 0;padding:0;flex:none" ${nbSel.has(e.id)?'checked':''} onchange="nbTog(${k})"><div style="flex:1"><b>${esc(e.setTitle)} · Q${e.qn}</b><br><small>${new Date(e.ts).toLocaleString()}${e.from?' · from '+esc(e.from):''}</small></div>${USE_FB?`<button class="b" style="${sbtn}" onclick="nbShare(${k})">${mineShared.has(snId(e))?'🔗 Shared':'🔗 Share'}</button>`:''}<button class="b" style="${sbtn}" onclick="nbDel(${k})">🗑</button></div>${nbEntry(e)}</div>`:'').join('')+(nbQ&&!nbList.some(nbHit)?'<p><small>No matches.</small></p>':'')}
const ldImg=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
function wrapT(x,t,mw){const out=[];for(const para of String(t||'').split('\n')){let line='';for(const w of para.split(/\s+/)){const tr=line?line+' '+w:w;if(!line||x.measureText(tr).width<=mw)line=tr;else{out.push(line);line=w}}out.push(line)}return out}
async function nbPage(e){const W=1240,H=1754,P=80,mw=W-2*P,F='system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
x.fillStyle='#fff';x.fillRect(0,0,W,H);let y=P;
x.fillStyle='#666';x.font='24px '+F;x.fillText((e.setTitle||'')+'  ·  Question '+e.qn+'  ·  '+new Date(e.ts).toLocaleDateString(),P,y+20);y+=56;
x.fillStyle='#111';x.font='bold 34px '+F;for(const l of wrapT(x,e.q,mw)){x.fillText(l,P,y+30);y+=44}y+=14;
(e.ch||[]).forEach((t,j)=>{const l=L[j],ok=l===e.ca;x.fillStyle=ok?'#15803d':(l===e.a?'#b91c1c':'#222');x.font=(ok?'bold ':'')+'30px '+F;for(const s of wrapT(x,l+'. '+t+(ok?'   ✓ correct':(l===e.a?'   ✗ your answer':'')),mw-20)){x.fillText(s,P+20,y+26);y+=38}y+=6});
y+=16;
if(e.img){const im=await ldImg(e.img);if(im){x.fillStyle='#666';x.font='bold 24px '+F;x.fillText('My solution',P,y+20);y+=36;let w=mw,h=w*im.height/im.width;const room=H-P-y;if(h>room){h=Math.max(room,100);w=h*im.width/im.height}x.strokeStyle='#bbb';x.lineWidth=2;x.strokeRect(P-1,y-1,w+2,h+2);x.drawImage(im,P,y,w,h)}}
const b=atob(c.toDataURL('image/jpeg',.88).split(',')[1]),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return{w:W,h:H,jpg:u}}
function mkPdf(pages){const enc=new TextEncoder(),parts=[],off=[];let len=0;const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
const obj=(n,fn)=>{off[n]=len;add(n+' 0 obj\n');fn();add('\nendobj\n')};
add('%PDF-1.4\n');const N=pages.length,W=595,H=842;
obj(1,()=>add('<</Type/Catalog/Pages 2 0 R>>'));
obj(2,()=>add('<</Type/Pages/Count '+N+'/Kids['+pages.map((_,k)=>(3+3*k)+' 0 R').join(' ')+']>>'));
pages.forEach((p,k)=>{const pg=3+3*k,ct=pg+1,im=pg+2,cs='q '+W+' 0 0 '+H+' 0 0 cm /I Do Q';
obj(pg,()=>add('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</XObject<</I '+im+' 0 R>>>>/Contents '+ct+' 0 R>>'));
obj(ct,()=>add('<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream'));
obj(im,()=>{add('<</Type/XObject/Subtype/Image/Width '+p.w+'/Height '+p.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.jpg.length+'>>\nstream\n');add(p.jpg);add('\nendstream')})});
const xr=len,tot=3+3*N;add('xref\n0 '+tot+'\n0000000000 65535 f \n');for(let n=1;n<tot;n++)add(String(off[n]).padStart(10,'0')+' 00000 n \n');
add('trailer\n<</Size '+tot+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
async function nbPdf(){await nbPdfList(nbList.filter(e=>nbSel.has(e.id)))}
async function nbPdfList(es){if(!es.length){alert('Select at least one entry.');return}
toast('Building PDF…');let blob;try{const pg=[];for(const e of es)pg.push(await nbPage(e));blob=mkPdf(pg)}catch(x){alert('Couldn’t build the PDF: '+(x&&x.message||x));return}
await giveFile(blob,'solutions-notebook.pdf','application/pdf','Solutions notebook')}

/* ===== Hint (shows the extra explanation before answering) ===== */
let hintQ={};
const fe=t=>'<span style="white-space:pre-wrap">'+esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')+'</span>';
function hintHtml(k,q,hide){if(!q.e||hide)return'';const o=hintQ[k];return `<div class="hint"><button class="b" style="width:auto;display:inline-block;margin:6px 0" onclick="hintTog('${k}')">💡 ${o?'Hide hint':'Show hint'}</button>${o?`<div class="ex" style="margin:4px 0 8px"><small>${fe(q.e)}</small></div>`:''}</div>`}
function hintTog(k){hintQ[k]=!hintQ[k];render()}
/* Per-choice notes: some sets list the correct explanation first, then the others in order.
   Re-key them so every note sits under its own choice letter. */
function fixX(qs){try{qs.forEach(q=>{const X=q.x;if(!X||!/^[A-D]$/.test(q.a||''))return;if(/^Tama\b/i.test(X[q.a]||''))return;
const ks=Object.keys(X).sort(),tk=ks.find(k=>/^Tama\b/i.test(X[k]));if(!tk)return;
const others=['A','B','C','D'].filter(l=>l!==q.a),N={};N[q.a]=X[tk];ks.filter(k=>k!==tk).forEach((k,j)=>{if(others[j])N[others[j]]=X[k]});q.x=N})}catch(e){}return qs}

/* ===== Local database: replaces Firebase, everything stays on this device ===== */
const LDB={d:new Map(),ls:[],h:null,
open(){return new Promise(res=>{try{if(!window.indexedDB)return res();const r=indexedDB.open('rq_local',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'k'});r.onerror=()=>res();r.onsuccess=()=>{LDB.h=r.result;try{const q=LDB.h.transaction('d').objectStore('d').getAll();q.onsuccess=()=>{q.result.forEach(x=>LDB.d.set(x.k,x.v));res()};q.onerror=()=>res()}catch(e){res()}}}catch(e){res()}})},
put(k,v){return new Promise(ok=>{try{if(!LDB.h)return ok();const t=LDB.h.transaction('d','readwrite');t.objectStore('d').put({k,v});t.oncomplete=ok;t.onerror=ok}catch(e){ok()}})},
del(k){return new Promise(ok=>{try{if(!LDB.h)return ok();const t=LDB.h.transaction('d','readwrite');t.objectStore('d').delete(k);t.oncomplete=ok;t.onerror=ok}catch(e){ok()}})},
snap(c){const pre=c+'/';return{docs:[...LDB.d.keys()].filter(k=>k.startsWith(pre)&&!k.slice(pre.length).includes('/')).map(k=>({id:k.slice(pre.length),data:()=>JSON.parse(JSON.stringify(LDB.d.get(k)))})),metadata:{fromCache:false}}},
emit(o){try{o.cb(LDB.snap(o.c))}catch(e){console.error(e)}},
fire(c){setTimeout(()=>LDB.ls.filter(o=>o.c===c).forEach(x=>LDB.emit(x)),0)}};
if(!USE_FB){fs={collection:(_,...p)=>({p:p.join('/')}),doc:(_,...p)=>({p:p.join('/'),c:p.slice(0,-1).join('/')}),
setDoc:async(r,data)=>{const v=JSON.parse(JSON.stringify(data));LDB.d.set(r.p,v);LDB.put(r.p,v);LDB.fire(r.c)},
deleteDoc:async r=>{LDB.d.delete(r.p);LDB.del(r.p);LDB.fire(r.c)},
onSnapshot:(col,cb)=>{const o={c:col.p,cb};LDB.ls.push(o);setTimeout(()=>LDB.emit(o),0);return()=>{LDB.ls=LDB.ls.filter(x=>x!==o)}}}}

/* ===== Save / share a file (works in the Android app and in the browser) ===== */
async function giveFile(blob,name,type,title){
const P=window.Capacitor&&window.Capacitor.Plugins;
if(NATIVE&&P&&P.Filesystem&&P.Share){try{const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});const w=await P.Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});await P.Share.share({title,url:w.uri});return}catch(x){if(x&&/cancel/i.test(String(x.message||x)))return}}
const f=new File([blob],name,{type});
if(navigator.canShare&&(/Android|iPhone|iPad/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title});return}catch(x){if(x&&x.name==='AbortError')return}}
const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}

/* ===== Export for the Roblox game =====
   { title, questions:[ { q, c:[4 choices], a:'A'-'D', e:explanation, s:subject } ] }
   Only questions with an answer key and exactly-usable four choices; duplicates (same wording) are dropped. */
function gameQs(list=sets){const out=[],seen=new Set();
list.forEach(st=>Q(st).forEach(q=>{const c=(q.c||[]).map(v=>String(v||'').trim());
if(!/^[A-D]$/.test(q.a||'')||c.length<4||!c.slice(0,4).every(Boolean))return;
const k=nk(q.q);if(seen.has(k))return;seen.add(k);
const xa=q.x&&q.x[q.a]?q.x[q.a]+' ':'';out.push({q:q.q,c:c.slice(0,4),a:q.a,e:(xa+(q.e||'')).trim(),s:subjOf(st,q)})}));return out}
async function gameCopy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();return ok}
async function exportGame(copy){const out=gameQs(),all=sets.reduce((n,st)=>n+Q(st).length,0);
if(!out.length){alert('No questions with an answer key and four choices yet.');return}
const text=JSON.stringify({title:'Game questions',questions:out},null,1),skip=all-out.length,note=skip>0?' ('+skip+' skipped: no answer key, fewer than 4 choices, or duplicates)':'';
if(copy){if(await gameCopy(text))toast('Copied '+out.length+' questions'+note+'. Paste them into game_questions_x7k2.json');else alert('Copy failed. Use Download file instead.')}
else{await giveFile(new Blob([text],{type:'application/json'}),'game_questions_x7k2.json','application/json','Game questions');toast('Exported '+out.length+' questions'+note)}}

/* one quiz only, in the same format (Flash Arena loads it as is) */
async function exportQuiz(){const out=gameQs([cur]),skip=Q(cur).length-out.length;
if(!out.length){alert('This quiz has no questions with an answer key and four choices.');return}
const name=(String(cur.title||'').replace(/[\\/:*?"<>|\x00-\x1f]+/g,' ').trim().slice(0,60)||'quiz')+'.json';
await giveFile(new Blob([JSON.stringify({title:cur.title,questions:out},null,1)],{type:'application/json'}),name,'application/json',cur.title);
toast('Exported '+out.length+' questions'+(skip?' ('+skip+' skipped)':''))}

/* ===== Backup / restore ===== */
async function bkExport(){const d={};LDB.d.forEach((v,k)=>{d[k]=v});let nb=[];try{nb=await nbAll()}catch(e){}
const j={app:'reviewer-quiz',v:1,ts:Date.now(),docs:d,notebook:nb,ui:localStorage.getItem('rq_ui')||'',name:localStorage.getItem('rq_name_local')||'',todo:typeof tdExport==='function'?tdExport():null};
await giveFile(new Blob([JSON.stringify(j)],{type:'application/json'}),'reviewer-quiz-backup-'+todayS()+'.json','application/json','Reviewer Quiz backup');toast('Backup ready')}
function bkPick(){const e=document.getElementById('bkf');if(e)e.click()}
async function bkImport(f){if(!f)return;let j;try{j=JSON.parse(await f.text());if(j.app!=='reviewer-quiz'||!j.docs)throw 0}catch(e){alert('That file isn’t a Reviewer Quiz backup.');return}
if(!confirm('Restore this backup? It replaces the questions and progress on this device.'))return;
LDB.d.clear();if(LDB.h)await new Promise(ok=>{try{const t=LDB.h.transaction('d','readwrite');t.objectStore('d').clear();t.oncomplete=ok;t.onerror=ok}catch(e){ok()}});
await Promise.all(Object.keys(j.docs).map(k=>{LDB.d.set(k,j.docs[k]);return LDB.put(k,j.docs[k])}));
for(const e of (j.notebook||[])){try{await nbPut(e)}catch(x){}}
try{if(j.ui)localStorage.setItem('rq_ui',j.ui);if(j.name)localStorage.setItem('rq_name_local',j.name)}catch(x){}
try{if(j.todo&&typeof tdImport==='function')tdImport(j.todo)}catch(x){}
toast('Backup restored');setTimeout(()=>location.reload(),500)}
const NATIVE=(()=>{const c=window.Capacitor;return !!(c&&((c.isNativePlatform&&c.isNativePlatform())||c.platform==='android'||c.platform==='ios'))})();

function fxTog(k){const o=ui.off||[];setUI('off',o.includes(k)?o.filter(x=>x!==k):[...o,k])}
function fxList(){const all=ui.fxAll!==false,items=STORE.filter(x=>x[0][0]==='e');
const nm=n=>{n=n.replace(/^(Effect|Background): /,'');return n[0].toUpperCase()+n.slice(1)};
return `<b>Effects</b><button class="b ${all?'sel':''}" onclick="setUI('fxAll',${!all})">${all?'☑':'☐'} All effects ${all?'on':'off'}</button>`+
items.map(([id,n])=>{const k=id.slice(2),own=prof.ow.includes(id),isOn=own&&!(ui.off||[]).includes(k);
return `<button class="b ${isOn&&all?'sel':''}" style="${all?'':'opacity:.5'}" onclick="${own?`fxTog('${k}')`:`view='store';render()`}">${own?(isOn?'☑':'☐'):'🔒'} ${esc(nm(n))}${own?'':' <small>(Store)</small>'}</button>`}).join('')}
/* ===== Quiz library: folders, sorting, filters, pins, multi-select ===== */
const ORG=Object.assign({sort:'new',group:'folder',show:'all',closed:[],pins:[]},(()=>{try{return JSON.parse(localStorage.getItem('rq_org')||'{}')}catch(e){return {}}})());
const orgKey=()=>'rq_org'+(me?':'+me:'');
const orgSave=()=>{try{localStorage.setItem(orgKey(),JSON.stringify(ORG))}catch(e){}};
function orgLoad(){let o={};try{o=JSON.parse(localStorage.getItem(orgKey())||localStorage.getItem('rq_org')||'{}')||{}}catch(e){}Object.assign(ORG,{sort:'new',group:'folder',show:'all',closed:[],pins:[]},o)}
let orgQ='',orgSel=null,orgBusy=false;
const byName=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
function orgStat(s){const p=mine[s.id],tot=p&&p.sub?p.sub.length:s.n,done=p?Object.keys(p.a||{}).length:0;return{pc:Math.min(100,Math.round(100*done/Math.max(1,tot))),st:p&&(p.fin||done>=tot)?'done':done?'doing':'new',u:p&&p.u||0}}
const SORTS={new:['Newest first',(a,b)=>(b.ts||0)-(a.ts||0)],old:['Oldest first',(a,b)=>(a.ts||0)-(b.ts||0)],az:['Name A–Z',(a,b)=>byName(a.title,b.title)],za:['Name Z–A',(a,b)=>byName(b.title,a.title)],subj:['Subject',(a,b)=>byName(a.subject||'￿',b.subject||'￿')||byName(a.title,b.title)],recent:['Recently studied',(a,b)=>orgStat(b).u-orgStat(a).u||(b.ts||0)-(a.ts||0)],low:['Least progress',(a,b)=>orgStat(a).pc-orgStat(b).pc||byName(a.title,b.title)],big:['Most questions',(a,b)=>(b.n||0)-(a.n||0)]};
function setCard(s){const pc=orgStat(s).pc,pin=ORG.pins.includes(s.id),sel=orgSel&&orgSel.has(s.id);
const chips=Object.keys(results).filter(u=>results[u][s.id]).map(u=>{const p=results[u][s.id];return `<span class="chip">${u===me?'You':esc(names[u]&&names[u].name||'Someone')} · ${p.ok}/${p.g} ✓ · Attempt ${p.r||1}</span>`}).join('');
return `<button class="card set ${sel?'sel':''}" data-id="${esc(s.id)}" onclick="${orgSel?'orgPick':'openSet'}(this.dataset.id)"><div class="sh"><b>${orgSel?(sel?'☑ ':'☐ '):''}${esc(s.title)}</b><span class="shr"><small>${s.n} questions</small>${orgSel?'':`<span class="pin ${pin?'on':''}" role="button" aria-label="${pin?'Unpin':'Pin to top'}" onclick="event.stopPropagation();orgPin(this.closest('button').dataset.id)">${pin?'★':'☆'}</span>`}</span></div><div class="pbar"><i style="width:${pc}%"></i></div><div class="chips">${s.subject?`<span class="chip">🏷 ${esc(s.subject)}</span>`:''}${s.folder&&(ORG.group!=='folder'||pin)?`<span class="chip">📁 ${esc(s.folder)}</span>`:''}${chips||'<span class="chip">Not started</span>'}<span class="chip">${pc}% done</span></div></button>`}
function orgShown(){const q=orgQ.trim().toLowerCase();return sets.filter(s=>(ORG.show==='all'||orgStat(s).st===ORG.show)&&(!q||[s.title,s.subject,s.folder].join(' ').toLowerCase().includes(q))).sort((SORTS[ORG.sort]||SORTS.new)[1])}
/* each folder / subject / the pinned list is a container: icon badge, summary, overall progress, animated collapse */
const orgHue=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))%360;return h};
function orgList(){const all=orgShown();if(!all.length)return `<div class="empty"><div>🔎</div><b>No quizzes match</b><small>Clear the search or change the filter.</small></div>`;
const pins=all.filter(s=>ORG.pins.includes(s.id)),rest=all.filter(s=>!ORG.pins.includes(s.id));
const sec=(key,icon,title,list,tools,hue)=>{const open=!!orgQ.trim()||!ORG.closed.includes(key),qn=list.reduce((n,x)=>n+(x.n||0),0),pc=Math.round(list.reduce((n,x)=>n+orgStat(x).pc,0)/list.length);
return `<section class="fold ${open?'':'closed'}" data-g="${esc(key)}" style="--h:${hue}"><div class="fh"><button class="fhb" data-g="${esc(key)}" aria-expanded="${open}" onclick="orgFold(this.dataset.g)">${bookHtml(icon,hue,0,title)}<span class="ftx"><b>${title}</b><small>${list.length} quiz${list.length>1?'zes':''} · ${qn} questions</small></span><span class="fpr" title="${pc}% done"><i style="width:${pc}%"></i></span><span class="chev">▾</span></button>${tools||''}</div><div class="fb"><div class="fbi">${list.map(setCard).join('')}</div></div></section>`};
let h=pins.length?sec('*pins','★','Pinned',pins,'',45):'';
const g=ORG.group,val=s=>String((g==='folder'?s.folder:s.subject)||'');
if(g==='none'||!rest.some(val))return h+(pins.length&&rest.length?'<div class="sec">Everything else</div>':'')+rest.map(setCard).join('');
const keys=[...new Set(rest.map(val))].sort((a,b)=>!a-!b||byName(a,b));
return h+keys.map(k=>sec(g+':'+k,k?(g==='folder'?'📁':'🏷'):'🗂',k?esc(k):(g==='folder'?'No folder':'No subject'),rest.filter(s=>val(s)===k),g==='folder'&&k&&isEd&&!orgSel?`<button class="gt" data-f="${esc(k)}" aria-label="Rename folder" title="Rename folder" onclick="folderRename(this.dataset.f)">✎</button><button class="gt" data-f="${esc(k)}" aria-label="Remove folder" title="Remove folder (keeps the quizzes)" onclick="folderRemove(this.dataset.f)">✕</button>`:'',k?orgHue(k):210)).join('')}
function library(){if(!sets.length){orgSel=null;return `<div class="sec">Your quizzes</div><p><small>No quizzes yet.</small></p>${USE_FB?'<button class="b" onclick="loadStarter()">Load the 2 starter sets</button>':''}`}
const seg=(k,opts)=>`<div class="seg" role="group">${opts.map(([v,t])=>`<button class="${ORG[k]===v?'on':''}" aria-pressed="${ORG[k]===v}" onclick="orgSet('${k}','${v}')">${t}</button>`).join('')}</div>`;
return `<div class="sec">Your quizzes (${sets.length})</div><input id="hq" type="search" placeholder="Find by name, subject or folder" value="${esc(orgQ)}" oninput="orgFind(this.value)"><div class="orgtools"><div class="otr"><span>Group</span>${seg('group',[['folder','📁 Folders'],['subject','🏷 Subjects'],['none','All']])}</div><div class="otr"><span>Show</span>${seg('show',[['all','All'],['new','New'],['doing','In progress'],['done','Done']])}</div><div class="otr"><span>Sort</span><select aria-label="Sort quizzes" onchange="orgSet('sort',this.value)">${Object.entries(SORTS).map(([v,a])=>`<option value="${v}" ${ORG.sort===v?'selected':''}>${a[0]}</option>`).join('')}</select></div></div>`+
(orgSel?`<div class="orgsel"><b>${orgSel.size} selected</b><button class="b" onclick="orgAll()">All shown</button><button class="b" onclick="orgMove()">📁 Move to folder</button><button class="b" onclick="orgSubject()">🏷 Subject</button><button class="b" onclick="orgDelete()">🗑 Delete</button><button class="b p" onclick="orgSel=null;render()">Done</button></div>`:`<div class="row orgacts">${isEd?'<button class="b" onclick="orgSel=new Set();render()">☑ Select &amp; organise</button>':''}<button class="b" onclick="orgFoldAll()">⇕ Collapse / expand all</button></div>`)+`<div id="hlist">${orgList()}</div>`}
function orgRedraw(){const e=document.getElementById('hlist');if(e)e.innerHTML=orgList()}
function orgFind(v){orgQ=v;orgRedraw()}
function orgSet(k,v){ORG[k]=v;orgSave();render()}
const orgFolds=()=>[...document.querySelectorAll('#hlist .fold')];
function orgFoldSet(el,open){el.classList.toggle('closed',!open);const b=el.querySelector('.fhb');if(b)b.setAttribute('aria-expanded',open)}
function orgFold(k){const i=ORG.closed.indexOf(k);i<0?ORG.closed.push(k):ORG.closed.splice(i,1);orgSave();if(orgQ.trim()){toast('Folders stay open while you search');return}const el=orgFolds().find(e=>e.dataset.g===k);if(el)orgFoldSet(el,!ORG.closed.includes(k))}
function orgFoldAll(){const els=orgFolds(),keys=els.map(e=>e.dataset.g);if(!keys.length){toast('Nothing to collapse yet. Make a folder first.');return}
const close=keys.some(k=>!ORG.closed.includes(k));ORG.closed=close?[...new Set(ORG.closed.concat(keys))]:ORG.closed.filter(k=>!keys.includes(k));orgSave();if(!orgQ.trim())els.forEach(e=>orgFoldSet(e,!close))}
function orgPin(id){const i=ORG.pins.indexOf(id);i<0?ORG.pins.push(id):ORG.pins.splice(i,1);orgSave();orgRedraw()}
function orgPick(id){orgSel.has(id)?orgSel.delete(id):orgSel.add(id);render()}
function orgAll(){const ids=orgShown().map(s=>s.id),every=ids.every(id=>orgSel.has(id));ids.forEach(id=>every?orgSel.delete(id):orgSel.add(id));render()}
const orgChosen=()=>{const a=sets.filter(s=>orgSel&&orgSel.has(s.id));if(!a.length)alert('Tap the quizzes you want first.');return a};
/* changes one field on several sets; everything else on each set is kept */
async function orgPatch(list,field,value){if(orgBusy)return false;orgBusy=true;
try{for(const s of list){const cs=sets.find(x=>x.id===s.id);if(!cs)continue;const {id,...rest}=cs,next={...rest,[field]:value};await net(fs.setDoc(fs.doc(DB,'sets',id),next));Object.assign(cs,{[field]:value})}return true}catch(e){err(e);return false}finally{orgBusy=false}}
function chooseFolder(){return new Promise(done=>{const cnt={};sets.forEach(x=>{if(x.folder)cnt[x.folder]=(cnt[x.folder]||0)+1});const names=Object.keys(cnt).sort(byName),o=document.createElement('div');o.id='folderbox';o.className='modal';
o.innerHTML=`<form class="fpick2"><h3>Move to folder</h3><div class="mlist">${names.map(n=>`<button type="button" class="frow" data-f="${esc(n)}" style="--h:${orgHue(n)}">${bookHtml('📁',orgHue(n),1,esc(n))}<span class="ftx"><b>${esc(n)}</b><small>${cnt[n]} quiz${cnt[n]>1?'zes':''}</small></span></button>`).join('')}<button type="button" class="frow" data-f="" style="--h:210">${bookHtml('🗂',210,1)}<span class="ftx"><b>No folder</b><small>Take them out of any folder</small></span></button></div><input id="newf" placeholder="＋ New folder name" maxlength="60" autocomplete="off"><div class="row"><button type="button" class="b" data-x="1">Cancel</button><button type="submit" class="b p">Create and move</button></div></form>`;
const end=v=>{o.classList.add('out');setTimeout(()=>{o.remove();done(v)},120)};o.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>end(b.dataset.f));o.querySelector('[data-x]').onclick=()=>end(null);o.onclick=e=>{if(e.target===o)end(null)};
o.querySelector('form').onsubmit=e=>{e.preventDefault();const v=o.querySelector('#newf').value.trim();if(v)end(v.slice(0,60))};document.body.appendChild(o)})}
async function orgMove(){const a=orgChosen();if(!a.length)return;const f=await chooseFolder();if(f===null)return;if(await orgPatch(a,'folder',f)){orgSel=null;ORG.group='folder';ORG.closed=ORG.closed.filter(k=>k!=='folder:'+f);orgSave();render();toast(a.length+' moved'+(f?' to '+f:' out of folders'))}}
async function orgSubject(){const a=orgChosen();if(!a.length)return;const t=await ask('Subject for '+a.length+' set'+(a.length>1?'s':'')+':',a[0].subject||'');if(t==null)return;if(await orgPatch(a,'subject',t.trim().slice(0,60))){orgSel=null;render()}}
async function setFolder(){const s=cur;if(!s)return;const f=await chooseFolder();if(f===null)return;if(await orgPatch([s],'folder',f)){cur=sets.find(x=>x.id===s.id)||cur;render();toast(f?'Moved to '+f:'Removed from folder')}}
async function folderRename(old){const t=await ask('New folder name:',old);if(!t||!t.trim()||t.trim()===old)return;if(await orgPatch(sets.filter(s=>s.folder===old),'folder',t.trim().slice(0,60)))render()}
async function folderRemove(name){const a=sets.filter(s=>s.folder===name);if(!confirm('Remove the folder "'+name+'"? Its '+a.length+' quiz'+(a.length>1?'zes are':' is')+' kept, just not in a folder.'))return;if(await orgPatch(a,'folder',''))render()}
async function orgDelete(){const a=orgChosen();if(!a.length||orgBusy||!confirm('Delete '+a.length+' quiz'+(a.length>1?'zes':'')+(USE_FB?' for everyone':'')+'? This can’t be undone.\n\n'+a.slice(0,8).map(s=>s.title).join('\n')+(a.length>8?'\n…':'')))return;
orgBusy=true;let n=0;for(const s of a){if(!await removeSet(s))break;n++}orgBusy=false;orgSel=null;render();if(n)toast(n+' deleted')}

function home(){const lv=lvl(prof.xp),a=50*(lv-1)*(lv-1),b=50*lv*lv,pc=Math.max(0,Math.min(100,Math.round(100*(prof.xp-a)/(b-a))));
const hr=new Date().getHours(),gr=hr<5?'🌙 Still up?':hr<12?'☀️ Good morning':hr<18?'🌤 Good afternoon':'🌙 Good evening',nm=String(myName||'Player'),ini=([...nm][0]||'P').toUpperCase();
const hero=`<div class="hero"><div class="hrow"><div class="hav" aria-hidden="true">${esc(ini)}</div><div class="hwho"><small>${gr}</small><h1>${esc(nm)}</h1></div><div class="hbtns">${typeof musBtn==='function'?musBtn():''}<button class="ic" onclick="togSnd()" aria-label="Sound">${snd?'🔊':'🔇'}</button></div></div><div class="hlv"><div class="hring" style="--p:${pc}"><b>${lv}</b></div><div class="hxp"><div class="hxt"><span>Level ${lv}</span><span>${prof.xp} / ${b} XP</span></div><div class="xpb"><i style="width:${pc}%"></i></div><small>${Math.max(0,b-prof.xp)} XP to level ${lv+1}</small></div></div><div class="hstats"><div class="hst"><span>🪙</span><b>${prof.cn}</b><small>coins</small></div><div class="hst"><span>🔥</span><b>${prof.ds||0}</b><small>day streak</small></div><div class="hst"><span>🏅</span><b>${prof.bd.length}</b><small>badges</small></div><div class="hst"><span>🔁</span><b>${prof.rt||0}</b><small>retries</small></div></div></div>`;
return hero+(USE_FB&&!navigator.onLine?'<div class="note">Offline: your answers are saved on this phone and will sync when you’re back online.</div>':'')+cdCard()+goalCard()+(typeof tdCard==='function'?tdCard():'')+(isEd?`<button class="b p" onclick="view='imp';render()">＋ Add questions</button>`:'')+examCards()+nbCard()+bl()+library()+`<p class="ver">Reviewer Quiz v55</p>`}
function imp(){return `<h2>Add questions</h2><div class="row"><label class="b fpick">📄 Upload PDF<br><small>Text PDFs only</small><input type="file" accept="application/pdf,.pdf" onchange="pickFile(this,pdfIn)"></label><label class="b fpick">📋 Upload JSON<br><small>.json quiz file</small><input type="file" accept=".json,application/json" onchange="pickFile(this,jsonIn)"></label></div><input id="n" placeholder="Set name (optional)" value="${esc(impN)}"><textarea id="t" placeholder="Or paste question text or JSON">${esc(impT)}</textarea><button class="b p" onclick="doPreview()">Preview before saving</button><button class="b" onclick="view='home';render()">Cancel</button>`}
/* clears the input first so choosing the same file again still fires onchange */
async function pickFile(el,fn){const f=el.files&&el.files[0];el.value='';if(f)await fn(f)}
const nk=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function doPreview(){const t=document.getElementById('t').value.trim();let title=document.getElementById('n').value.trim(),qs;impT=t;impN=title;
try{const j=JSON.parse(t);qs=jsonQs(j);title=title||(j&&j.title)}catch(e){qs=parse(t)}
previewQs(qs,title)}
/* tolerant field names, and an answer written out in full is turned back into its letter */
function normQ(x){const c=Array.from(x.c??x.choices??x.options??[]).map(v=>String(v??'')),raw=String(x.a??x.answer??'').trim();let a=raw.toUpperCase();
if(!/^[A-D]$/.test(a)){const i=raw?c.findIndex(v=>v.trim().toLowerCase()===raw.toLowerCase()):-1;a=i>=0&&i<4?L[i]:null}
return{q:x.q??x.question,c,a,e:x.e??x.explanation??'',x:x.x||null,s:x.s||null}}
function previewQs(qs,title){
if(!qs||!qs.length){alert('No questions found.');return}
const old=new Set(),seen=new Set();sets.forEach(s=>Q(s).forEach(q=>old.add(nk(q.q))));
qs=qs.filter(x=>x&&typeof x==='object').map(normQ).filter(x=>x.q);if(!qs.length){alert('No questions found.');return}
pvT=title;pvShown=40;pvQs=qs.map(q=>{const k=nk(q.q),dup=old.has(k)||seen.has(k);seen.add(k);return{...q,dup,keep:!dup}});view='pv';render()}
let pvShown=40;
function pvMore(){pvShown+=60;render()}
function pv(){const keep=pvQs.filter(q=>q.keep),nok=keep.filter(q=>!q.a).length,dups=pvQs.filter(q=>q.dup).length;
return `<h2>Preview</h2><p>${pvQs.length} questions found · ${keep.length} will be saved${nok?` · <span class="hd-bad">${nok} without an answer key</span>`:''}${dups?` · ⚠ ${dups} look like duplicates (left unchecked)`:''}</p><input value="${esc(pvT)}" onchange="pvT=this.value" placeholder="Set name">${dups?`<div class="row"><button class="b p" onclick="pvAll(true)">✓ Include everything</button><button class="b" onclick="pvAll(false)">Skip duplicates</button></div>`:''}`+pvQs.slice(0,pvShown).map((q,i)=>`<div class="ex" style="${q.keep?'':'opacity:.45'}"><b>${i+1}.</b> ${esc(q.q)}${q.dup?' <b class="hd-bad">⚠ duplicate</b>':''}<br>${q.c.map((c,j)=>c?`<small>${L[j]}. ${esc(c)}</small>`:'').filter(Boolean).join('<br>')}<br><label><small>Answer: </small><select onchange="pvAns(${i},this.value)" style="background:var(--card);color:inherit;border-radius:8px;padding:4px">${['','A','B','C','D'].map(l=>`<option value="${l}" ${l===(q.a||'')?'selected':''}>${l||'none'}</option>`).join('')}</select></label> <button class="b" style="display:inline-block;width:auto;padding:6px 12px;margin:6px 0 0" onclick="pvTog(${i})">${q.keep?'Remove':'Restore'}</button></div>`).join('')+(pvQs.length>pvShown?`<button class="b" onclick="pvMore()">Show ${Math.min(60,pvQs.length-pvShown)} more (${pvQs.length-pvShown} hidden to keep this fast)</button>`:'')+`<button class="b p" onclick="pvSave()">Save ${keep.length} questions</button><button class="b" onclick="view='imp';render()">Back</button>`}
function pvAll(inc){pvQs.forEach(q=>q.keep=inc?true:!q.dup);render()}
function pvTog(i){pvQs[i].keep=!pvQs[i].keep;render()}
function pvAns(i,v){pvQs[i].a=v||null;render()}
async function pvSave(){const out=pvQs.filter(q=>q.keep).map(({keep,dup,...x})=>x);if(!out.length){alert('Nothing to save.');return}if(await putSet(pvT||'Set',out)){impT='';impN='';view='home';render()}}
function openSet(id){if(!resOk){toast('Still loading your progress, tap again in a moment');return}cur=sets.find(s=>s.id===id);if(!cur)return;view='setup';render()}
/* Offline, Firestore saves locally right away but its promise waits for the server, so don't block on it */
const net=p=>{if(USE_FB&&!navigator.onLine){p.catch(err);return Promise.resolve()}return p};
async function renameSet(){const s=cur;if(!s)return;const t=await ask('New name for this set:',s.title);if(!t||!t.trim())return;const {id,...rest}=s,title=t.trim().slice(0,120);
try{await net(fs.setDoc(fs.doc(DB,'sets',id),{...rest,title}));cur={...s,title};render()}catch(e){err(e)}}
async function del(){const s=cur;if(!s||!confirm('Delete "'+s.title+'" ('+s.n+' questions)'+(USE_FB?' for everyone':'')+'? This can’t be undone.'))return;
if(!await removeSet(s))return;cur=null;view='home';render();toast('Set deleted')}
async function removeSet(s){try{await net(fs.deleteDoc(fs.doc(DB,'sets',s.id)))}catch(e){alert('Couldn’t delete: '+(e&&e.message||e)+(USE_FB?'\nCheck that your Firestore rules allow delete on "sets".':''));return false}
wbForget(s.id+'|');delete mine[s.id];delete prof.h[s.id];delete prof.fl[s.id];saveP(1);
if(bx&&!bx.fin&&bx.items.some(x=>x.sid===s.id)){bx=null;try{localStorage.removeItem(bxKey())}catch(e){}}
bats.filter(b=>b.sid===s.id).forEach(b=>fs.deleteDoc(fs.doc(DB,'battles',b.id)).catch(()=>{}));
sets=sets.filter(x=>x.id!==s.id);ORG.pins=ORG.pins.filter(x=>x!==s.id);orgSave();return true}
const tog=(k,t)=>`<button class="b ${opt[k]?'sel':''}" onclick="opt.${k}=!opt.${k};render()">${opt[k]?'☑':'☐'} ${t}</button>`;
function setup(){const p=mine[cur.id],fl=(prof.fl[cur.id]||[]).length,hardN=Q(cur).filter((q,K)=>isHard(cur.id,K)).length,n=p?Object.keys(p.a).length:0,tot=p&&p.sub?p.sub.length:cur.n;
const sw=(k,t,d)=>`<div class="opt" onclick="opt.${k}=!opt.${k};render()"><div><b>${t}</b><small>${d}</small></div><span class="sw ${opt[k]?'on':''}"></span></div>`;
const tile=(i,t,d,f,c)=>`<button class="tile ${c||''}" onclick="${f}"><span>${i}</span><b>${t}</b>${d?`<small>${d}</small>`:''}</button>`;
return `<div class="row" style="align-items:center"><button class="b" style="flex:none;width:56px" onclick="view='home';render()">←</button><h2 style="margin:0 0 0 8px">${esc(cur.title)}</h2></div><small>${cur.n} questions</small>`+
(p?`<div class="card" style="cursor:default"><div class="sh"><b>Your attempt</b><small>${n} / ${tot} answered</small></div><div class="pbar"><i style="width:${Math.round(100*n/Math.max(1,tot))}%"></i></div><button class="b p" onclick="resume()">Resume</button></div>`:'')+
`<div class="sec">Options</div><div class="card" style="cursor:default;padding:4px 16px">${sw('c','Shuffle A–D','Mix the order of the choices')}${sw('q','Random question order','Shuffle the order and numbers')}${sw('r','Retry mode','Explains only the answer you picked, then lets you try again. First try counts.')}${sw('w','Missed questions come back','Get one wrong and it is mixed back into the remaining questions until you get it right. First try still counts.')}</div>`+
`<div class="sec">Start</div><div class="tiles">${tile('▶','Start new','All questions',"start('all')",'primary')}${tile('🚩','Flagged',fl+' saved',"start('flag')")}${tile('🔥','Hard',hardN+' found',"start('hard')")}${tile('🃏','Flashcards','Flip to reveal',"fcStart()")}${tile('📤','Export JSON','This quiz only',"exportQuiz()")}${tile('⏱','Mock exam','Timed, no hints',"mockAsk()")}</div>`+
(USE_FB?`<div class="sec">Multiplayer</div><div class="tiles">${tile('⚔','Battle','1v1 score race',"battleAsk()")}${tile('👹','Boss fight','Co-op vs boss',"coopAsk()")}${tile('🤝','Solve together','Same question, shared paper',"solveAsk()")}</div>`:'')+
(isEd?`<div class="sec">Manage</div><div class="row"><button class="b" onclick="renameSet()">✎ Rename</button><button class="b" onclick="setSubject()">🏷 Subject</button></div><div class="row"><button class="b" onclick="setFolder()">📁 Folder</button><button class="b" onclick="del()">🗑 Delete</button></div>`:'')}
function start(f,n,m){const old=mine[cur.id],tot=Q(cur).length;let sub=null;
if(f!=='all'){let ks=[...Array(tot).keys()];const fl=prof.fl[cur.id]||[];
if(f==='flag')ks=ks.filter(K=>fl.includes(K));else if(f==='hard')ks=ks.filter(K=>isHard(cur.id,K));else if(f==='new')ks=ks.filter(K=>!(old&&old.a[K]));
else if(f==='miss'){if(old){const S0=sess(cur,old);ks=ks.filter(K=>{const a=old.a[K],q=S0.qs[K];return a&&q.a&&a!==L[S0.perm[K].indexOf(L.indexOf(q.a))]})}else ks=[]}
else if(f==='mock')ks=shuf(ks,Math.random).slice(0,n);
if(!ks.length){alert('Nothing to show for that filter yet.');return}sub=ks}
if(old&&Object.keys(old.a||{}).length&&!confirm('Start new? This replaces your current attempt for this set.'))return;
wbForget(cur.id+'|');const p=mine[cur.id]={u:Date.now(),s:Math.floor(Math.random()*2147483647),o:(opt.c?'c':'')+(opt.q?'q':'')+(opt.r?'r':'')+(opt.w&&f!=='mock'?'w':'')+(f==='mock'?'x':''),a:{},n:0,ok:0,g:0,r:(old?(old.r||1):0)+1,sub};
if(f==='mock')p.mk={t:m*60,st:Date.now()};if(p.o.includes('w'))p.ord=sess(cur,p).o;saveP();i=0;grid=false;view='quiz';render()}
async function mockAsk(){const n=parseInt(await ask('How many questions?','50'),10);if(!(n>0))return;const m=parseInt(await ask('How many minutes?','60'),10);if(n>0&&m>0)start('mock',n,m)}
function resume(){const p=mine[cur.id],S=sess(cur,p);const k=S.o.findIndex(K=>!p.a[K]);i=k<0?0:k;grid=false;view='quiz';render()}
function pick(l){const p=mine[cur.id];p.u=Date.now();const S=sess(cur,p),K=S.o[i],q=S.qs[K],ca=q.a?L[S.perm[K].indexOf(L.indexOf(q.a))]:null;
if(p.o.includes('x')){if(p.fin)return;p.a[K]=l;saveP();render();return}
if(ca&&p.o.includes('r')){p.t=p.t||{};const t=p.t[K]||'';if(t.includes(ca)||t.includes(l))return;if(t)prof.rt=(prof.rt||0)+1;if(!p.a[K]){p.a[K]=l;p.n++;if(!(p.rd&&p.rd[K])){p.g++;if(l===ca)p.ok++;award(l===ca);rec(cur.id,K,l===ca)}}p.t[K]=t+l;beep(l===ca);fx(l===ca);saveP();render();return}
if(p.a[K]&&ca)return;if(!p.a[K]){p.n++;if(ca){if(!(p.rd&&p.rd[K])){p.g++;if(l===ca)p.ok++;award(l===ca);rec(cur.id,K,l===ca)}beep(l===ca);fx(l===ca)}}p.a[K]=l;saveP();render()}
function rqLeave(){const p=mine[cur.id];if(!p||!p.ord||p.fin||p.o.includes('x'))return false;
const S=sess(cur,p),K=S.o[i];if(K===undefined)return false;const q=S.qs[K],a=p.a[K];if(!a||!q.a)return false;
if(a===L[S.perm[K].indexOf(L.indexOf(q.a))])return false;
const o=S.o.slice();o.splice(i,1);const lo=Math.min(i+1,o.length),pos=lo+Math.floor(Math.random()*(o.length-lo+1));o.splice(pos,0,K);
p.ord=o;delete p.a[K];if(p.t)delete p.t[K];p.n=Math.max(0,p.n-1);p.rd=p.rd||{};p.rd[K]=1;saveP();return true}
function go(n){const p=cur&&mine[cur.id];if(p&&view==='quiz'&&p.ord){const tk=sess(cur,p).o[n];if(n!==i&&rqLeave()){const o=sess(cur,p).o;i=tk===undefined?Math.min(i,o.length-1):o.indexOf(tk);grid=false;render();return}}i=n;grid=false;render()}
const oth=(q,pm,ca,skip)=>{const X=q.x||{};return L.split('').map((l,j)=>l===ca||String(skip||'').includes(l)?'':(X[L[pm[j]]]?`<div class="xo"><b>${l}. ${esc(q.c[pm[j]])}</b> — ${esc(X[L[pm[j]]])}</div>`:'')).join('')};
function quiz(){const p=mine[cur.id],S=sess(cur,p),K=S.o[i],q=S.qs[K],a=p.a[K],pm=S.perm[K],ca=q.a?L[pm.indexOf(L.indexOf(q.a))]:null,live=p.o.includes('x')&&!p.fin,rt=!live&&!!ca&&p.o.includes('r'),t=(p.t&&p.t[K])||'',solved=rt&&t.includes(ca),fg=(prof.fl[cur.id]||[]).includes(K),
nav=`<div class="row qnav"><button class="b" ${i?'':'disabled'} onclick="go(i-1)">Prev</button><button class="b p" ${i<S.o.length-1||(p.ord&&a&&ca&&a!==ca&&!live)?'':'disabled'} onclick="go(i+1)">Next</button></div>`;
let h=`<div class="row"><button class="b" onclick="view='setup';render()">←</button><button class="b" onclick="grid=!grid;render()">${i+1} / ${S.o.length}</button><button class="b" onclick="fin()">Finish</button></div>`+(ui.bar?`<div class="bar"><i style="width:${Math.round(100*Object.keys(p.a).length/S.o.length)}%"></i></div>`:'')+(on('fire')&&prof.st>=3?`<div class="hd-ok">🔥 ${prof.st} in a row!</div>`:'')+(live?'<div id="tm"><small>⏱</small></div>':'')+(ui.navTop?nav:'');
if(live&&!tmr)tmr=setInterval(tick,1000);
if(grid)return h+`<div class="g">${S.o.map((k,n)=>`<button onclick="go(${n})" style="${p.a[k]?'border-color:var(--ac)':''}">${n+1}</button>`).join('')}</div>`;
h+=`<div class="qw"><div class="ql">${isHard(cur.id,K)?'<span class="chip">🔥 Hard question</span>':''}${p.rd&&p.rd[K]?'<span class="chip">↻ Redo</span>':''}<h3>${i+1}. ${esc(q.q)}</h3>${hintHtml(cur.id+'|'+K,q,live||(rt?solved:!!a))}${padHtml(cur.id+'|'+K,{id:cur.id+'|'+K,t:cur.title,n:K+1,q:q.q,ch:pm.map(src=>q.c[src]),ca:ca||'',a:a||''})}<div class="cg">`;
pm.forEach((src,j)=>{const l=L[j];let cl='';if(live){if(l===a)cl='sel'}else if(rt){if(t.includes(l))cl=l===ca?'ok':'bad'}else if(a){if(ca)cl=l===ca?'ok':(l===a?'bad':'');else if(l===a)cl='sel'}h+=`<button class="b ${cl}" onclick="pick('${l}')"><b>${l}.</b> ${esc(q.c[src])}</button>`});h+='</div></div><div class="qr">';
if(live){}
else if(rt&&t){const X=q.x||{},xc=X[L[pm[L.indexOf(ca)]]];let ex=solved?'<b class="hd-ok">Correct'+(t.length>1?' (after '+(t.length-1)+' wrong '+(t.length>2?'tries':'try')+')':'')+'</b>':'<b class="hd-bad">Not quite. Try again.</b>';
for(const w of t){if(w===ca)continue;const xw=X[L[pm[L.indexOf(w)]]];if(xw)ex+='<div class="xw"><b>You chose '+w+':</b> '+esc(xw)+'</div>'}
if(solved){if(xc)ex+='<div class="xr"><b>Why '+ca+' is right:</b> '+esc(xc)+'</div>';if(ui.allx)ex+=oth(q,pm,ca,t);if(q.e)ex+='<br><small>'+fe(q.e)+'</small>'}h+='<div class="ex">'+ex+'</div>'}
else if(a&&ca){const X=q.x||{},xa=X[L[pm[L.indexOf(a)]]],xc=X[L[pm[L.indexOf(ca)]]],ok=a===ca;let ex='<b class="'+(ok?'hd-ok':'hd-bad')+'">'+(ok?'Correct':'Wrong. Correct answer: '+ca)+'</b>';
if(!ok&&xa)ex+='<div class="xw"><b>Why your answer ('+a+') is wrong:</b> '+esc(xa)+'</div>';
if(xc)ex+='<div class="xr">'+(ok?'':'<b>Why '+ca+' is right:</b> ')+esc(xc)+'</div>';if(ui.allx)ex+=oth(q,pm,ca,ok?'':a);
if(q.e)ex+='<br><small>'+fe(q.e)+'</small>';h+='<div class="ex">'+ex+'</div>'}
if(a&&!ca&&!live)h+=`<div class="ex"><small>No answer key for this item.</small></div>`;
if(p.ord&&a&&ca&&a!==ca&&!live)h+='<div class="ex"><small>↻ Missed. It will be mixed back into the remaining questions when you move on.</small></div>';h+='</div></div>';
h+=`<div class="row" style="margin-top:8px"><button class="b" onclick="flag(${K})">${fg?'🚩 Flagged':'⚑ Flag'}</button>${isEd?`<button class="b" onclick="editQ(${K})">✎ Edit</button>`:''}</div>`;
return h+(ui.navTop?'':nav)}
function tick(){const p=cur&&mine[cur.id];if(!p||!p.mk||p.fin||view!=='quiz'){clearInterval(tmr);tmr=0;return}const left=p.mk.t-(Date.now()-p.mk.st)/1000;if(left<=0){finMock();view='res';render();return}const e=document.getElementById('tm');if(e)e.innerHTML='<small>⏱ '+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0')+' left</small>'}
function finMock(){const p=mine[cur.id],S=sess(cur,p);let ok=0,g=0,n=0;S.o.forEach(K=>{const a=p.a[K],q=S.qs[K];if(a){n++;if(q.a){g++;if(a===L[S.perm[K].indexOf(L.indexOf(q.a))])ok++;rec(cur.id,K,a===L[S.perm[K].indexOf(L.indexOf(q.a))])}}});p.n=n;p.g=g;p.ok=ok;p.fin=1;prof.mk++;prof.ta+=n;prof.tc+=ok;gain(50+ok*2);day();badges();saveP(1)}
function fin(){const p=mine[cur.id];if(p.o.includes('x')&&!p.fin){if(!confirm('Finish the mock exam now?'))return;finMock()}view='res';render()}
function flag(K){const a=prof.fl[cur.id]=prof.fl[cur.id]||[],j=a.indexOf(K);j<0?a.push(K):a.splice(j,1);saveP();render()}
function editQ(K){edK=K;view='ed';render()}
function ed(){const q=Q(cur)[edK],v=s=>esc(s||'');return `<h2>Edit question</h2><textarea id="edq" style="height:90px">${v(q.q)}</textarea>`+[0,1,2,3].map(j=>`<input id="edc${j}" value="${v(q.c[j])}" placeholder="Choice ${L[j]}">`).join('')+`<b>Correct answer</b><select id="eda" style="width:100%;padding:10px;border-radius:12px;background:var(--card);color:inherit;margin:6px 0 10px">${['','A','B','C','D'].map(l=>`<option value="${l}" ${l===(q.a||'')?'selected':''}>${l||'(no key)'}</option>`).join('')}</select><textarea id="ede" style="height:90px" placeholder="Note shown after answering">${v(q.e)}</textarea><button class="b p" onclick="saveEd()">Save for everyone</button><button class="b" onclick="view='quiz';render()">Cancel</button>`}
async function saveEd(){const qs=Q(cur).map(x=>({...x})),q=qs[edK],g=id=>document.getElementById(id).value;q.q=g('edq').trim();q.c=[0,1,2,3].map(j=>g('edc'+j).trim());q.a=g('eda')||null;q.e=g('ede').trim();
if(!q.q){alert('The question is empty.');return}if(q.a&&!q.c[L.indexOf(q.a)]){alert('The correct answer points to an empty choice.');return}
const {id,...rest}=cur,data=JSON.stringify(qs);if(new Blob([data]).size>900000){alert('Too big for one set. Shorten the text.');return}
try{await net(fs.setDoc(fs.doc(DB,'sets',id),{...rest,n:qs.length,v:(cur.v||0)+1,data}));view='quiz';render()}catch(e){err(e)}}
function res(){const p=mine[cur.id],S=sess(cur,p),wrong=[];S.o.forEach((K,n)=>{const q=S.qs[K],a=p.a[K];if(a&&q.a&&a!==L[S.perm[K].indexOf(L.indexOf(q.a))])wrong.push(n)});
return `<h2>Results</h2><p><b>${p.ok} / ${p.g}</b> correct${p.g?' ('+Math.round(100*p.ok/p.g)+'%)':''}<br><small>${S.o.length-Object.keys(p.a).length} unanswered</small></p>`+(wrong.length?`<p>Missed:</p><div class="g">${wrong.map(n=>`<button onclick="go(${n});view='quiz';render()">${n+1}</button>`).join('')}</div>`:'')+
`<button class="b" onclick="view='quiz';render()">Back to quiz</button><button class="b" onclick="view='setup';render()">New attempt / options</button><button class="b" onclick="view='home';render()">Home</button>`}
function rec(sid,K,ok){const o=prof.h[sid]=prof.h[sid]||{},a=o[K]=o[K]||[0,0];a[0]++;if(ok)a[1]++}
function hist(sid,K){let a=0,c=0;new Set(Object.keys(profs).concat(me)).forEach(u=>{const h=(u===me?prof.h:(profs[u]&&profs[u].h))||{},r=h[sid]&&h[sid][K];if(r){a+=r[0];c+=r[1]}});return[a,c]}
const isHard=(sid,K)=>{const[a,c]=hist(sid,K);return a>=2&&c/a<.5};
const subjOf=(set,q)=>q.s||set.subject||set.title;
function stv(){const subj={};sets.forEach(s=>{const h=prof.h[s.id]||{};Q(s).forEach((q,K)=>{const r=h[K];if(r){const n=subjOf(s,q),o=subj[n]=subj[n]||{a:0,c:0,q:0};o.a+=r[0];o.c+=r[1];o.q++}})});
const rows=Object.entries(subj).map(([n,o])=>({n,...o,p:Math.round(100*o.c/o.a)})).sort((x,y)=>x.p-y.p),hard=[];
sets.forEach(s=>Q(s).forEach((q,K)=>{if(isHard(s.id,K)){const[a,c]=hist(s.id,K);hard.push({q:q.q,t:s.title,p:Math.round(100*c/a),a})}}));hard.sort((x,y)=>x.p-y.p);
return `<h2>Stats</h2><div class="sec">Accuracy by subject (you)</div>`+(rows.length?rows.map((r,i)=>`<div class="card" style="cursor:default"><div class="sh"><b>${esc(r.n)}</b><small>${r.c}/${r.a} correct · ${r.q} questions</small></div><div class="pbar"><i style="width:${r.p}%;${r.p<50?'background:var(--bad)':''}"></i></div><small>${r.p}%${i===0&&rows.length>1?' · weakest, study this next':''}</small></div>`).join(''):'<p><small>Answer some questions and your subject breakdown shows up here.</small></p>')+
`<div class="sec">🔥 Hard questions</div><small>Answered at least twice with under 50% right, counting both of you.</small>`+(hard.length?hard.slice(0,25).map(x=>`<div class="card" style="cursor:default"><b>${esc(x.q)}</b><br><small>${esc(x.t)} · ${x.p}% right over ${x.a} tries</small></div>`).join(''):'<p><small>None yet.</small></p>')}
async function setSubject(){const s=cur,t=await ask('Subject for this set (used in Stats and the exam simulator):',s.subject||'');if(t==null)return;const {id,...rest}=s;try{await net(fs.setDoc(fs.doc(DB,'sets',id),{...rest,subject:t.trim().slice(0,60)}))}catch(e){err(e)}}
let bx=null,bxTmr=0;
const bxKey=()=>'rq_bx:'+me;
function bxLoad(){let o=null;try{o=localStorage.getItem(bxKey());if(o===null){const old=localStorage.getItem('rq_bx');if(old!==null){localStorage.setItem(bxKey(),old);localStorage.removeItem('rq_bx');o=old}}o=JSON.parse(o||'null')}catch(e){o=null}return o}   /* the old shared key moves to the first account that signs in */
const bxSave=()=>{try{localStorage.setItem(bxKey(),JSON.stringify(bx))}catch(e){}};
const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+c:m+':'+c};
function bxSubj(){const subj={};sets.forEach(s=>Q(s).forEach(q=>{if(q.a){const n=subjOf(s,q);subj[n]=(subj[n]||0)+1}}));const names=Object.keys(subj);return{subj,names,tot:names.reduce((a,n)=>a+subj[n],0)}}
function examCards(){return `<button class="card" onclick="view='bx';render()"><b>🎓 Board exam simulator</b><small style="display:block;opacity:.75">Mixed subjects · timed · passing mark you choose</small></button>`+(bx&&!bx.fin?`<button class="card" onclick="view='bxq';render()"><b>⏱ Resume exam</b><small style="display:block;opacity:.75">${bx.items.filter(x=>x.a).length}/${bx.items.length} answered</small></button>`:'')+(bx&&bx.fin&&bx.res?`<button class="card" onclick="view='bxr';render()"><b>📋 Last exam: ${bx.res.p}%</b><small style="display:block;opacity:.75">Tap to see the review</small></button>`:'')}
function bxs(){const {subj,names,tot}=bxSubj();
return `<div class="row" style="align-items:center"><button class="b" style="flex:none;width:56px" onclick="view='home';render()">←</button><h2 style="margin:0 0 0 8px">Board exam simulator</h2></div><small>A timed, mixed-subject exam. Nothing is explained until you finish.</small><div class="sec">Setup</div><div class="card" style="cursor:default"><label><small>Number of questions (max ${tot})</small><input id="bxn" type="number" min="1" max="${tot}" value="${Math.min(100,tot)}"></label><label><small>Minutes</small><input id="bxm" type="number" min="1" value="${Math.round(Math.min(100,tot)*1.5)}"></label><label><small>Passing mark (%)</small><input id="bxp" type="number" min="1" max="100" value="70"></label></div><div class="sec">Subjects</div><div class="card" style="cursor:default;padding:4px 16px">${names.map((n,i)=>`<label class="opt"><div><b>${esc(n)}</b><small>${subj[n]} questions with answer keys</small></div><input type="checkbox" id="bxs${i}" checked style="width:auto;margin:0"></label>`).join('')||'<p><small>No questions with answer keys yet.</small></p>'}</div><div class="card" style="cursor:default;padding:4px 16px"><label class="opt"><div><b>Bubble sheet mode</b><small>Read the question, then shade A–D on an answer sheet like the paper exam. No erasures.</small></div><input type="checkbox" id="bxb" style="width:auto;margin:0"></label></div><button class="b p" onclick="bxStart()">Start exam</button>`}
function bxStart(){const {names}=bxSubj(),gv=id=>document.getElementById(id),n0=parseInt(gv('bxn').value,10),m0=parseInt(gv('bxm').value,10),pass=parseInt(gv('bxp').value,10)||70,sheet=gv('bxb').checked,pools={};
names.forEach((n,i)=>{if(gv('bxs'+i).checked)pools[n]=[]});sets.forEach(s=>Q(s).forEach((q,K)=>{const n=subjOf(s,q);if(q.a&&pools[n])pools[n].push({sid:s.id,K,subj:n})}));
const keys=Object.keys(pools),tot=keys.reduce((a,k)=>a+pools[k].length,0);if(!tot){alert('Pick at least one subject.');return}
const n=Math.max(1,Math.min(n0||tot,tot));let left=n,items=[];
keys.forEach((k,i)=>{const share=Math.max(0,Math.min(pools[k].length,i===keys.length-1?left:Math.round(n*pools[k].length/tot),left));left-=share;items.push(...shuf(pools[k].slice(),Math.random).slice(0,share))});
if(items.length<n){const used=new Set(items.map(x=>x.sid+'|'+x.K)),rest=shuf([].concat(...keys.map(k=>pools[k])).filter(x=>!used.has(x.sid+'|'+x.K)),Math.random);items.push(...rest.slice(0,n-items.length))}
items=shuf(items,Math.random).map(x=>({...x,a:null}));wbForget('bx|');bx={items,t0:Date.now(),mins:m0>0?m0:Math.round(n*1.5),pass,sheet,fin:false,i:0};bxSave();view='bxq';render()}
function bxSheet(){const b=bx;return `<div class="sec">Answer sheet · no erasures</div><div class="sheet">`+b.items.map((it,n)=>`<div class="sr ${n===b.i?'cur':''}"><button class="sn" onclick="bx.i=${n};render()">${n+1}</button>${'ABCD'.split('').map(l=>`<button class="bub ${it.a===l?'on':''}" ${it.a&&it.a!==l?'disabled':''} onclick="bxPick(${n},'${l}')">${l}</button>`).join('')}</div>`).join('')+`</div>`}
function bxq(){const b=bx;if(!b)return `<p>No exam in progress.</p><button class="b" onclick="view='home';render()">Home</button>`;if(b.fin)return bxr();
const it=b.items[b.i],set=sets.find(s=>s.id===it.sid);if(!set)return `<p>A set used in this exam was deleted.</p><button class="b" onclick="view='home';render()">Home</button>`;
const q=Q(set)[it.K],left=b.mins*60-(Date.now()-b.t0)/1000,done=b.items.filter(x=>x.a).length;if(!bxTmr)bxTmr=setInterval(bxTick,1000);
let h=`<div class="row"><button class="b" onclick="view='home';render()">←</button><button class="b" id="bxt">${fmt(left)}</button><button class="b" onclick="bxFin()">Finish</button></div><div class="bar"><i style="width:${Math.round(100*done/b.items.length)}%"></i></div><small>${b.i+1} / ${b.items.length} · ${done} answered · ${esc(it.subj)}</small>`;
h+=`<div class="qw"><div class="ql"><h3>${b.i+1}. ${esc(q.q)}</h3>${padHtml('bx|'+it.sid+'|'+it.K,{id:it.sid+'|'+it.K,t:set.title,n:it.K+1,q:q.q,ch:[0,1,2,3].filter(j=>q.c[j]).map(j=>q.c[j]),ca:q.a||'',a:it.a||''})}<div class="cg">`+[0,1,2,3].filter(j=>q.c[j]).map(j=>{const l=L[j];return b.sheet?`<div class="b" style="cursor:default"><b>${l}.</b> ${esc(q.c[j])}</div>`:`<button class="b ${it.a===l?'sel':''}" onclick="bxPick(${b.i},'${l}')"><b>${l}.</b> ${esc(q.c[j])}</button>`}).join('')+`</div></div><div class="qr">${b.sheet?bxSheet():''}</div></div>`;
return h+`<div class="row qnav"><button class="b" ${b.i?'':'disabled'} onclick="bx.i--;render()">Prev</button><button class="b p" ${b.i<b.items.length-1?'':'disabled'} onclick="bx.i++;render()">Next</button></div>`}
function bxTick(){if(!bx||bx.fin||view!=='bxq'){clearInterval(bxTmr);bxTmr=0;return}const left=bx.mins*60-(Date.now()-bx.t0)/1000;if(left<=0){finishExam();return}const e=document.getElementById('bxt');if(e)e.textContent=fmt(left)}
function bxPick(n,l){const it=bx.items[n];if(bx.fin||(bx.sheet&&it.a))return;it.a=l;bxSave();render()}
function bxFin(){if(confirm('Finish the exam now?'))finishExam()}
function finishExam(){const b=bx;if(!b||b.fin)return;let ok=0,ans=0;const by={};
b.items.forEach(it=>{const set=sets.find(s=>s.id===it.sid);if(!set)return;const q=Q(set)[it.K],o=by[it.subj]=by[it.subj]||{n:0,c:0};o.n++;if(it.a){ans++;const r=it.a===q.a;if(r){ok++;o.c++}rec(it.sid,it.K,r)}});
b.fin=true;b.res={ok,n:b.items.length,ans,by,p:Math.round(100*ok/b.items.length)};prof.mk++;prof.ta+=ans;prof.tc+=ok;gain(100+ok);day();badges();saveP(1);bxSave();if(bxTmr){clearInterval(bxTmr);bxTmr=0}view='bxr';render()}
function bxr(){const b=bx;if(!b||!b.res)return '';const r=b.res,pass=r.p>=b.pass;
return `<h2>Exam results</h2><div class="hero" style="${pass?'':'background:linear-gradient(135deg,#dc2626,#7f1d1d)'}"><small>${pass?'PASSED 🎉':'Not passed yet'}</small><h1>${r.p}%</h1><small>${r.ok} / ${r.n} correct · passing mark ${b.pass}% · ${r.ans} answered</small></div><div class="sec">By subject</div>`+
Object.keys(r.by).map(k=>{const o=r.by[k],p=Math.round(100*o.c/o.n);return `<div class="card" style="cursor:default"><div class="sh"><b>${esc(k)}</b><small>${o.c}/${o.n}</small></div><div class="pbar"><i style="width:${p}%;${p<b.pass?'background:var(--bad)':''}"></i></div><small>${p}%</small></div>`}).join('')+
`<div class="sec">Review your misses</div>`+b.items.map((it,n)=>{const set=sets.find(s=>s.id===it.sid);if(!set)return '';const q=Q(set)[it.K];if(it.a===q.a)return '';const ca=q.c[L.indexOf(q.a)];
return `<div class="ex" style="margin:8px 0"><b>${n+1}. ${esc(q.q)}</b><br>${it.a?`<span class="hd-bad">Your answer: ${it.a}. ${esc(q.c[L.indexOf(it.a)])}</span>`:'<span class="hd-bad">Not answered</span>'}<br><span class="hd-ok">Correct: ${q.a}. ${esc(ca)}</span>${q.x&&q.x[q.a]?`<div class="xr">${esc(q.x[q.a])}</div>`:''}${q.e?`<br><small>${fe(q.e)}</small>`:''}</div>`}).join('')+
`<button class="b p" onclick="view='bx';render()">New exam</button><button class="b" onclick="view='home';render()">Home</button>`}
function fcStart(){fcq=shuf([...Array(Q(cur).length).keys()],Math.random);fcTot=fcq.length;fcs=false;fcNew=true;view='fc';render()}
function fc(){const back="view='setup';render()";if(!fcq.length)return `<div class="fcv fcend"><div class="fcmedal">🎉</div><h2>Deck finished</h2><p>You got through all ${fcTot} cards.</p><button class="b p" onclick="fcStart()">Study again</button><button class="b" onclick="${back}">Back</button></div>`;
const q=Q(cur)[fcq[0]],ans=q.c[L.indexOf(q.a)]||'(no answer key)',done=fcTot-fcq.length,enter=fcNew?' in':'';fcNew=false;
return `<div class="fcv${fcs?' flipped':''}"><div class="fctop"><button class="fcx" aria-label="Back" onclick="${back}">←</button><div class="fcbar" role="progressbar" aria-label="Cards learned" aria-valuemin="0" aria-valuemax="${fcTot}" aria-valuenow="${done}"><i style="width:${100*done/fcTot}%"></i></div><span class="fcnum">${done} / ${fcTot}</span></div>
<div class="fcstage${fcq.length>2?' d2':fcq.length>1?' d1':''}"><div class="fcw${enter}" id="fcc" tabindex="0" role="button" aria-label="Flip card" onclick="fcFlip()"><div class="fci">
<div class="b fcf fcq"${fcs?' aria-hidden="true"':''}><div class="fcbody"><p class="${q.q.length>140?'long':''}">${esc(q.q)}</p></div><small>Tap to flip</small></div>
<div class="b fcf fca"${fcs?'':' aria-hidden="true"'}><div class="fcbody"><p class="${ans.length>140?'long':''}">${esc(ans)}</p>${q.e?'<div class="fce">'+fe(q.e)+'</div>':''}</div><small>Swipe right if you got it, left to see it again</small></div>
</div><b class="fcstamp no">Again</b><b class="fcstamp yes">Got it</b></div></div>
<div class="fcact front"><button class="b p" onclick="fcFlip()">Show answer</button></div>
<div class="fcact back"><button class="b fcno" onclick="fcn(false)">↺ Again</button><button class="b fcyes" onclick="fcn(true)">✓ Got it +2</button></div>
<div class="fckeys">Space to flip, ← again, → got it. ${fcq.length} left.</div></div>`}
function fcFlip(){if(fcDrag)return;const v=document.querySelector('.fcv');if(!v)return;fcs=!fcs;v.classList.toggle('flipped',fcs);v.querySelector('.fcq').toggleAttribute('aria-hidden',fcs);v.querySelector('.fca').toggleAttribute('aria-hidden',!fcs)}
function fcn(ok){if(!fcq.length)return;const K=fcq.shift();if(!ok)fcq.push(K);else{gain(2);saveP()}fcs=false;fcNew=true;render()}
let fcDrag=false,fcP=null;
addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#fcc');fcDrag=false;fcP=c&&e.isPrimary&&e.button===0?{c,x:e.clientX,y:e.clientY,dx:0}:null});
addEventListener('pointermove',e=>{if(!fcP||!fcs)return;const dx=e.clientX-fcP.x;if(!fcDrag&&(Math.abs(dx)<10||Math.abs(dx)<Math.abs(e.clientY-fcP.y)))return;fcDrag=true;fcP.dx=dx;const c=fcP.c;c.classList.remove('in');c.classList.add('drag');c.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;c.style.setProperty('--yes',Math.max(0,Math.min(1,dx/90)));c.style.setProperty('--no',Math.max(0,Math.min(1,-dx/90)))});
function fcDrop(e){const p=fcP;fcP=null;if(!p||!fcDrag)return;setTimeout(()=>{fcDrag=false});if(e.type==='pointerup'&&Math.abs(p.dx)>90){fcn(p.dx>0);return}p.c.classList.remove('drag');p.c.style.transform='';p.c.style.setProperty('--yes',0);p.c.style.setProperty('--no',0)}
addEventListener('pointerup',fcDrop);addEventListener('pointercancel',fcDrop);
addEventListener('keydown',e=>{if(view!=='fc'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!fcq.length)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,form'))return;if((e.key===' '||e.key==='Enter')&&!(t.closest&&t.closest('button'))){e.preventDefault();fcFlip()}else if(fcs&&e.key==='ArrowLeft')fcn(false);else if(fcs&&e.key==='ArrowRight')fcn(true)});
function sr(){return `<h2>Search</h2><input id="sq" placeholder="Type a word…" oninput="doSearch(this.value)"><div id="sres"></div><button class="b" onclick="view='home';render()">Back</button>`}
function doSearch(v){v=v.trim().toLowerCase();const out=[];if(v.length>1)for(const s of sets)Q(s).forEach(q=>{if(out.length<40&&(q.q+' '+q.c.join(' ')).toLowerCase().includes(v))out.push(`<details class="b"><summary>${esc(q.q)} <small>(${esc(s.title)})</small></summary><p><b>Answer:</b> ${esc(q.c[L.indexOf(q.a)]||'no key')}</p>${q.e?'<small>'+fe(q.e)+'</small>':''}</details>`)});document.getElementById('sres').innerHTML=out.join('')||'<p><small>No matches.</small></p>'}
const FM=[['Power cycles',[
['Otto efficiency','\\eta = 1-\\frac{1}{r^{\\,k-1}}','η = 1 − 1/r^(k−1)'],
['Diesel efficiency','\\eta = 1-\\frac{1}{r^{\\,k-1}}\\cdot\\frac{r_c^{\\,k}-1}{k\\,(r_c-1)}','η = 1 − [1/r^(k−1)]·(rc^k − 1)/(k(rc − 1))'],
['Brayton efficiency','\\eta = 1-\\frac{1}{r_p^{\\,(k-1)/k}}','η = 1 − 1/rp^((k−1)/k)'],
['Isentropic temperature','T_2 = T_1\\left(\\frac{P_2}{P_1}\\right)^{\\frac{k-1}{k}}','T2 = T1(P2/P1)^((k−1)/k)'],
['Rankine efficiency','\\eta = \\frac{h_1-h_2}{h_1-h_f}','η = (h1 − h2)/(h1 − hf)'],
['Mean effective pressure','\\text{mep}=\\frac{W_{net}}{V_d}','mep = Wnet / Vd'],
['Load factor','\\text{LF}=\\frac{\\text{average load}}{\\text{peak load}}','LF = average load / peak load']]],
['Heat transfer',[
['Fourier (conduction)','q=-kA\\,\\frac{dT}{dx}','q = −kA(dT/dx)'],
['Convection','q=hA\\,\\Delta T','q = hAΔT'],
['Radiation','q=\\varepsilon\\sigma A\\,T^{4},\\quad \\sigma=5.67\\times10^{-8}\\ \\mathrm{W/m^2K^4}','q = εσA T⁴'],
['Log-mean temperature difference','\\text{LMTD}=\\frac{\\Delta T_1-\\Delta T_2}{\\ln\\left(\\Delta T_1/\\Delta T_2\\right)}','LMTD = (ΔT1 − ΔT2)/ln(ΔT1/ΔT2)'],
['Number of transfer units','\\text{NTU}=\\frac{UA}{C_{min}}','NTU = UA/Cmin'],
['Dimensionless numbers','Bi=\\frac{hL}{k},\\quad Nu=\\frac{hL}{k},\\quad Pr=\\frac{\\mu c_p}{k},\\quad Re=\\frac{\\rho v D}{\\mu}','Bi = hL/k, Nu = hL/k, Pr = μcp/k, Re = ρvD/μ']]],
['Fluids and pumps',[
['Water horsepower','\\text{WHP}=\\frac{Q_{gpm}\\,H_{ft}}{3960}','WHP = Q(gpm)·H(ft)/3960'],
['Pump power','P=\\rho\\,g\\,Q\\,H','P = ρ g Q H'],
['Affinity laws','\\frac{Q_2}{Q_1}=\\frac{N_2}{N_1},\\quad \\frac{H_2}{H_1}=\\left(\\frac{N_2}{N_1}\\right)^{2},\\quad \\frac{P_2}{P_1}=\\left(\\frac{N_2}{N_1}\\right)^{3}','Q ∝ N, H ∝ N², P ∝ N³'],
['Specific speed','N_s=\\frac{N\\sqrt{Q}}{H^{3/4}}','Ns = N√Q / H^0.75'],
['Darcy friction loss','h_f=\\frac{f\\,L\\,v^{2}}{2\\,g\\,D}','hf = f L v² /(2 g D)']]],
['Machine design',[
['Goodman','\\frac{1}{n}=\\frac{\\sigma_a}{S_e}+\\frac{\\sigma_m}{S_u}','1/n = σa/Se + σm/Su'],
['Soderberg','\\frac{1}{n}=\\frac{\\sigma_m}{S_y}+\\frac{\\sigma_a}{S_e}','1/n = σm/Sy + σa/Se'],
['Thin cylinder','\\sigma_{hoop}=\\frac{pD}{2t},\\quad \\sigma_{long}=\\frac{pD}{4t}','σhoop = pD/2t, σlong = pD/4t'],
['Euler buckling','P_{cr}=\\frac{\\pi^{2}EI}{L^{2}}','Pcr = π²EI/L²'],
['Shaft torsion','\\tau=\\frac{16\\,T}{\\pi d^{3}}','τ = 16T/(πd³)'],
['Power from torque','P=T\\,\\omega','P = Tω'],
['Grashof law','s+l\\le p+q','s + l ≤ p + q'],
['Gruebler equation','F=3(n-1)-2j','F = 3(n − 1) − 2j'],
['Band friction','\\frac{F_1}{F_2}=e^{\\mu\\theta}','F1/F2 = e^(μθ)'],
['Disc clutch (uniform wear)','T=\\frac{\\mu\\,F_a\\,(r_o+r_i)}{2}','T = μFa(ro + ri)/2']]],
['Refrigeration',[
['Ton of refrigeration','1\\ \\text{TR}=3.517\\ \\text{kW}','1 TR = 3.517 kW'],
['Coefficient of performance','\\text{COP}=\\frac{\\text{refrigerating effect}}{\\text{work input}}','COP = refrigerating effect / work'],
['Carnot COP','COP_R=\\frac{T_L}{T_H-T_L},\\quad COP_{HP}=\\frac{T_H}{T_H-T_L}','COPR = TL/(TH − TL), COPHP = TH/(TH − TL)'],
['Volumetric efficiency','\\eta_v=1-c\\left[\\left(\\frac{P_2}{P_1}\\right)^{1/k}-1\\right]','ηv = 1 − c[(P2/P1)^(1/k) − 1]'],
['Two-stage intercooler pressure','P_i=\\sqrt{P_1\\,P_2}','Pi = √(P1·P2)']]],
['Units',[
['Horsepower','1\\ \\text{hp}=0.746\\ \\text{kW}','1 hp = 0.746 kW'],
['Pressure','1\\ \\text{psi}=6.895\\ \\text{kPa},\\quad 1\\ \\text{bar}=100\\ \\text{kPa}','1 psi = 6.895 kPa, 1 bar = 100 kPa'],
['Volume','1\\ \\text{gal (US)}=3.785\\ \\text{L}','1 gal = 3.785 L'],
['Temperature','^{\\circ}\\mathrm{F}=1.8\\,^{\\circ}\\mathrm{C}+32','°F = 1.8°C + 32']]]];
function tex(t,p){try{if(typeof katex!=='undefined')return katex.renderToString(t,{throwOnError:false,displayMode:true})}catch(e){}return '<code>'+esc(p)+'</code>'}
function fm(){const cats={};FM.forEach(([t,a])=>cats[t]=a.map(x=>[...x]));cfm.forEach(f=>{(cats[f.cat]=cats[f.cat]||[]).push([f.name,f.tex,f.tex,f.id])});
return `<h2>Formula sheet</h2><input placeholder="Filter…" oninput="fmf(this.value)"><button class="b p" onclick="view='fa';render()">＋ Add a formula</button>${cfm.length?`<div class="row"><button class="b" onclick="fDedupe()">🧹 Remove duplicates</button><button class="b" onclick="fClear()">Delete all added</button></div>`:''}`+(USE_FB&&fmErr?'<div class="note">Custom formulas need one Firestore rules update. Use the new firestore_rules.txt.</div>':'')+Object.keys(cats).map(t=>`<details open><summary><b>${esc(t)}</b></summary>${cats[t].map(([n,l,p,id])=>`<div class="fi"><div class="row0"><small>${esc(n)}</small>${id?`<button class="ic del" style="padding:2px 8px;font-size:14px;margin:0" onclick="fDel('${id}')">🗑</button>`:''}</div><div class="fx">${tex(l,p)}</div></div>`).join('')}</details>`).join('')}
function fa(){const cats=[...new Set(FM.map(x=>x[0]).concat(cfm.map(f=>f.cat)))];
return `<h2>Add a formula</h2><input id="fc" list="fcl" placeholder="Category (e.g. Machine design)"><datalist id="fcl">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist><input id="fnm" placeholder="Name (e.g. Bending stress)"><textarea id="ftx" style="height:90px" placeholder="LaTeX, e.g. \\sigma=\\frac{M\\,c}{I}" oninput="fpv()"></textarea><div class="fx" id="fpv"><small>The preview appears here</small></div><button class="b p" onclick="fSave()">Save formula</button><details class="b"><summary>Add many at once</summary><small>One per line: Category | Name | LaTeX</small><textarea id="fbk" style="height:140px"></textarea><button class="b p" onclick="fBulk()">Save all lines</button></details><details class="b"><summary>LaTeX cheat sheet</summary><small>Fraction \\frac{a}{b} · power x^{2} · subscript x_{1} · root \\sqrt{x} · Greek \\eta \\sigma \\mu \\pi \\Delta · times \\times · dot \\cdot · degree ^{\\circ} · text \\text{kW}</small></details><button class="b" onclick="view='fm';render()">Cancel</button>`}
function fpv(){const e=document.getElementById('fpv'),v=document.getElementById('ftx').value;if(e)e.innerHTML=v.trim()?tex(v,v):''}
const fv=id=>document.getElementById(id).value;
async function fSave(){const cat=fv('fc').trim()||'My formulas',name=fv('fnm').trim(),t=fv('ftx').trim();if(!name||!t){alert('Add a name and the formula.');return}
try{await fs.setDoc(fs.doc(DB,'formulas',String(Date.now())),{cat,name,tex:t,ts:Date.now(),by:myName});view='fm';render()}catch(e){alert('Couldn’t save. You may need the updated Firestore rules (formulas section).')}}
async function fBulk(){const rows=fv('fbk').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(a=>a.length>=3&&a[1]&&a[2]);if(!rows.length){alert('Use one line per formula: Category | Name | LaTeX');return}
try{let t=Date.now();for(const [c,n,...r] of rows){await fs.setDoc(fs.doc(DB,'formulas',String(t)),{cat:c||'My formulas',name:n,tex:r.join('|'),ts:t,by:myName});t++}view='fm';render()}catch(e){alert('Couldn’t save. You may need the updated Firestore rules (formulas section).')}}
async function fDedupe(){const seen=new Set(),dups=[];cfm.forEach(f=>{const k=[f.cat,f.name,f.tex].map(x=>String(x||'').trim().toLowerCase()).join('|');if(seen.has(k))dups.push(f.id);else seen.add(k)});
if(!dups.length){alert('No duplicates found.');return}
if(!confirm('Delete '+dups.length+' duplicate formula'+(dups.length>1?'s':'')+'? The first copy of each is kept.'))return;
try{for(const id of dups)await fs.deleteDoc(fs.doc(DB,'formulas',id))}catch(e){err(e)}}
async function fClear(){if(!cfm.length)return;if(!confirm('Delete all '+cfm.length+' formulas that were added in the app? The built-in ones stay.'))return;
try{for(const f of cfm.slice())await fs.deleteDoc(fs.doc(DB,'formulas',f.id))}catch(e){err(e)}}
async function fDel(id){if(!confirm('Delete this formula?'))return;try{await fs.deleteDoc(fs.doc(DB,'formulas',id))}catch(e){err(e)}}
function fmf(v){v=v.toLowerCase();document.querySelectorAll('.fi').forEach(e=>e.style.display=e.textContent.toLowerCase().includes(v)?'':'none')}
addEventListener('load',()=>{if(view==='fm')render()});
const STORE=[['t:sunset','Sunset theme',150],['t:ocean','Ocean theme',150],['t:neon','Neon theme',250],['t:aurora','Aurora gradient theme',300],['t:sunrise','Sunrise gradient theme',300],['t:galaxy','Galaxy gradient theme',350],['t:matcha','Matcha gradient theme',250],['t:coffee','Coffee theme',150],['t:lava','Lava gradient theme',300],['t:cyberpunk','Cyberpunk gradient theme',350],['t:twilight','Twilight gradient theme',300],['t:emerald','Emerald gradient theme',300],['t:candy','Candy gradient theme',250],['t:ice','Ice gradient theme',250],['t:sakura','Sakura gradient theme',250],['t:nord','Nord theme',150],['t:dracula','Dracula theme',150],['t:solarized','Solarized theme',150],['t:desert','Desert gradient theme',250],['t:bubblegum','Bubblegum gradient theme',250],['t:cherry','Cherry gradient theme',300],['t:nebula','Nebula gradient theme',350],['t:arctic','Arctic gradient theme',250],['t:jungle','Jungle gradient theme',300],['t:royal','Royal gradient theme',350],['t:deepsea','Deep sea gradient theme',300],['f:serif','Serif font',100],['f:mono','Mono font',100],['f:round','Rounded font',100],['f:lora','Lora (book serif) font',100],['f:slab','Slab font',100],['f:hand','Handwriting font',120],['f:script','Script font',130],['f:orbitron','Orbitron (tech) font',140],['f:pixel','Pixel (retro game) font',150],['e:confetti','Effect: confetti on correct answers',200],['e:shake','Effect: screen shake on wrong answers',150],['e:glow','Effect: glowing correct answer',150],['e:fire','Effect: streak fire banner',120],['e:sparkle','Effect: sparkles where you tap a right answer',150],['e:coins','Effect: coin shower on correct answers',180],['e:flash','Effect: green / red screen flash',100],['e:ripple','Effect: tap ripples',100],['e:rainbow','Effect: rainbow progress bars',120],['e:fireworks','Effect: fireworks on 5-streaks and daily goal',250],['e:snow','Background: falling snow',150],['e:stars','Background: twinkling stars',150],['e:bubbles','Background: rising bubbles',150],['e:petals','Background: falling petals',150],['e:embers','Background: rising embers',180],['u:boost','2× XP boost (next 50 answers)',120]];
const NEWF=[['poppins','Poppins','Poppins','sans-serif',0],['nunito','Nunito','Nunito','sans-serif',0],['merri','Merriweather','Merriweather','serif',0],['rmono','Roboto Mono','Roboto Mono','monospace',0],['lexend','Lexend','Lexend','sans-serif',0],['atkin','Atkinson (easy read)','Atkinson Hyperlegible','sans-serif',0],['srcserif','Source Serif','Source Serif 4','serif',0],['josefin','Josefin Sans','Josefin Sans','sans-serif',0],['raleway','Raleway','Raleway','sans-serif',0],['quick','Quicksand','Quicksand','sans-serif',0],
['montserrat','Montserrat','Montserrat','sans-serif',80],['playfair','Playfair Display','Playfair Display','serif',100],['oswald','Oswald','Oswald','sans-serif',90],['bebas','Bebas Neue','Bebas Neue','sans-serif',120],['cinzel','Cinzel','Cinzel','serif',120],['abril','Abril Fatface','Abril Fatface','serif',130],['lobster','Lobster','Lobster','cursive',140],['dancing','Dancing Script','Dancing Script','cursive',130],['phand','Patrick Hand','Patrick Hand','cursive',100],['indie','Indie Flower','Indie Flower','cursive',110],['shadows','Shadows Into Light','Shadows Into Light','cursive',110],['marker','Permanent Marker','Permanent Marker','cursive',140],['typew','Typewriter','Special Elite','monospace',120],['cprime','Courier Prime','Courier Prime','monospace',90],['fira','Fira Code','Fira Code','monospace',100],['plexmono','IBM Plex Mono','IBM Plex Mono','monospace',100],['grotesk','Space Grotesk','Space Grotesk','sans-serif',90],['vt323','Terminal (VT323)','VT323','monospace',130],['righteous','Righteous','Righteous','sans-serif',120],['bangers','Bangers','Bangers','cursive',140],['audiowide','Audiowide','Audiowide','sans-serif',140],['comfortaa','Comfortaa','Comfortaa','sans-serif',90],['fredoka','Fredoka','Fredoka','sans-serif',100]];
const FREEF=new Set();NEWF.forEach(([k,n,f,fb,c])=>{FF[k]='"'+f+'",'+fb;FN[k]=n;if(c===0)FREEF.add(k);else STORE.push(['f:'+k,n+' font',c])});
STORE.push(...(window.SHOP_EXTRA||[]));
const on=k=>ui.fxAll!==false&&prof.ow.includes('e:'+k)&&!(ui.off||[]).includes(k);
const isEq=id=>id[0]==='t'?ui.th===id.slice(2):ui.font===id.slice(2);
function fx(ok){try{if(ok&&on('confetti'))confetti();else if(!ok&&on('shake')){$.classList.remove('shk','vin');void $.offsetWidth;$.classList.add('shk')}
if(on('flash'))flash(ok);if(ok&&on('sparkle'))fxpSparkle(lastTap.x,lastTap.y);if(ok&&on('coins'))fxpCoins(26);
if(ok&&on('fireworks')&&prof.st>0&&prof.st%5===0)fireworks();if(typeof shopFx==='function')shopFx(ok)}catch(e){}}
let lastTap={x:innerWidth/2,y:innerHeight/2};
addEventListener('pointerdown',e=>{lastTap={x:e.clientX,y:e.clientY};window.lastTapEl=e.target;try{if(on('ripple')&&e.target.id!=='pc'&&e.target.id!=='wbc'){const r=document.createElement('span');r.className='rp';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.appendChild(r);void r.offsetWidth;requestAnimationFrame(()=>{r.style.transform='translate(-50%,-50%) scale(6)';r.style.opacity='0'});setTimeout(()=>r.remove(),650)}}catch(x){}},true);
function burst(x,y,ch,n,dist){fxpBurst(x,y,ch,n,dist)}
function rain(ch,n){fxpRain(ch,n)}
function flash(ok){fxpFlash(ok)}
function fireworks(){fxpFireworks()}
const AMB={snow:['❄',16,'ambfall linear','#dbeafe',10,22],stars:['✦',28,'twinkle ease-in-out','#fde68a',6,14],bubbles:['○',14,'ambrise linear','#7dd3fc',14,40],petals:['🌸',14,'ambfall linear','',12,22],embers:['•',22,'ambrise linear','#fb923c',8,18]};
Object.assign(AMB,window.SHOP_AMB||{});
function ambHTML(ks){return ks.map(k=>{const[ch,n,an,col,s0,s1,sp]=AMB[k];return Array.from({length:n},()=>{const hz=an.startsWith('ambdrift'),d=(hz?28+Math.random()*30:8+Math.random()*10)*(sp||1),tw=an.startsWith('twinkle');return '<span style="left:'+(hz?0:Math.random()*100)+'%;'+(tw||hz?'top:'+(Math.random()*(hz?88:100))+'%;':'')+'--fx:'+(k==='fishtank'?-1:1)+';font-size:'+(s0+Math.random()*(s1-s0))+'px;'+(col?'color:'+col+';':'')+(k==='embers'?'text-shadow:0 0 6px #f97316;':k==='fireflies'?'text-shadow:0 0 8px #d9f99d,0 0 14px #84cc16;':k==='matrix'?'text-shadow:0 0 8px #22c55e;font-weight:700;':k==='clouds'?'filter:grayscale(.3);':'')+'animation:'+an+' '+(tw?(2+Math.random()*3):d)+'s '+(-Math.random()*d)+'s infinite;--dx:'+(Math.random()*80-40)+'px">'+ch+'</span>'}).join('')}).join('')}
function ambient(){let a=document.getElementById('amb');const ks=Object.keys(AMB).filter(k=>on(k));if(a&&a.dataset.k===ks.join())return;if(a)a.remove();if(!ks.length||(typeof shCalm==='function'&&shCalm()))return;
a=document.createElement('div');a.id='amb';a.className='amb';a.dataset.k=ks.join();
a.innerHTML=ambHTML(ks);
document.body.appendChild(a)}
function confetti(){fxpConfetti()}
function store(){return shopView()}
function buy(id,c){const own=prof.ow.includes(id),u=id[0]==='u';
if(id[0]==='e'&&own){const k=id.slice(2),o=ui.off||[];setUI('off',o.includes(k)?o.filter(x=>x!==k):[...o,k]);return}
if(u||!own){if(prof.cn<c){alert('Not enough coins yet.');return}prof.cn-=c;if(u)prof.bo+=50;else prof.ow.push(id);saveP(1)}
if(id[0]==='t')setUI('th',id.slice(2));else if(id[0]==='f')setUI('font',id.slice(2));else{applyUI();render()}}
const bl=()=>USE_FB&&(bats.length||sets.length)?`<div class="sec">Battles &amp; Boss Fights</div>`+bats.slice(0,3).map(b=>`<div class="row"><button class="card bt" style="flex:1" onclick="${b.mode==='coop'?'joinC':b.mode==='solve'?'joinS':'joinB'}('${b.id}')"><b>${b.mode==='coop'?'👹 Boss fight: '+esc(b.boss):b.mode==='solve'?'🤝 Solve together: '+esc(b.title):'⚔ '+esc(b.title)}</b><small>${b.n} questions · started by ${b.host===me?'you':esc(b.hostName)} · tap to ${b.host===me?'open':'join'}</small></button><button class="ic del" onclick="delB('${b.id}')">🗑</button></div>`).join('')+(sets.length?`<div class="row"><button class="b" onclick="quickBat('battle')">⚔ New Battle</button><button class="b" onclick="quickBat('coop')">👹 New Boss Fight</button></div><div class="row"><button class="b" onclick="quickBat('solve')">🤝 Solve together</button></div>`:''):'';
/* multiplayer needs Firestore: not available in offline mode or the Android app */
function needFB(){if(!USE_FB||!DB||!fs){alert('Multiplayer needs the online version of the app. '+(IS_CAP?'This Android app':'Offline mode')+' keeps everything on your device.');return false}
if(!navigator.onLine){alert('You’re offline. Connect to the internet to play with others.');return false}return true}
function pickSet(title){return new Promise(done=>{const o=document.createElement('div');o.className='modal';o.id='setbox';
o.innerHTML='<form><h3 style="margin:0 0 8px"></h3><div class="mlist"></div><button type="button" class="b">Cancel</button></form>';
o.querySelector('h3').textContent=title;const l=o.querySelector('.mlist'),end=v=>{o.remove();done(v)};
sets.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='b';b.textContent=s.title+' · '+(s.n||'?')+' questions';b.onclick=()=>end(s);l.appendChild(b)});
o.querySelector('form>button').onclick=()=>end(null);o.onkeydown=e=>{if(e.key==='Escape')end(null)};o.onclick=e=>{if(e.target===o)end(null)};
document.body.appendChild(o);const f=l.querySelector('button');if(f)f.focus()})}
async function quickBat(mode){if(!needFB())return;if(!sets.length){alert('Add a quiz set first.');return}
const s=sets.length>1?await pickSet(mode==='solve'?'Solve together: pick a set':mode==='coop'?'Boss fight: pick a set':'Battle: pick a set'):sets[0];if(!s)return;
const prev=cur;cur=s;try{if(mode==='coop')await coopAsk();else if(mode==='solve')await solveAsk();else await battleAsk()}finally{if(view==='home'||view==='setup')cur=prev}}
async function battleAsk(){if(!needFB())return;const n=parseInt(await ask('How many questions in the battle?','20'),10);if(!(n>0))return;const qs=Q(cur),ks=[...qs.keys()].filter(K=>qs[K].a);if(ks.length<2){alert('This set needs answer keys.');return}
const sub=shuf(ks,Math.random).slice(0,n),id=String(Date.now());
const bd={sid:cur.id,title:cur.title,sub,seed:Math.floor(Math.random()*2147483647),host:me,hostName:myName,ts:Date.now(),n:sub.length};
try{await fs.setDoc(fs.doc(DB,'battles',id),bd);bats=[{id,...bd},...bats.filter(x=>x.id!==id)];joinB(id)}catch(e){err(e)}}
function joinB(id){const b=bats.find(x=>x.id===id);if(!b)return;const set=sets.find(s=>s.id===b.sid);if(!set){alert('That set is missing.');return}
const bb=b;
bat={id,b:bb,set};players={};btMine=null;if(btUn)btUn();
btUn=fs.onSnapshot(fs.collection(DB,'battles',id,'players'),s=>{players={};s.docs.forEach(d=>players[d.id]=d.data());
if(!btMine){btMine=players[me]||{name:myName,a:{},ok:0,n:0,done:false};if(!players[me])saveB();const f=bb.sub.findIndex(K=>!btMine.a[K]);btI=f<0?bb.sub.length-1:f;if(btMine.done)view='btr'}
if(view==='bt'||view==='btr')render()},perm);view='bt';render()}
function saveB(){fs.setDoc(fs.doc(DB,'battles',bat.id,'players',me),btMine).catch(err)}
function btv(){if(!bat||!btMine)return '<p>Loading…</p><button class="b" onclick="leaveB()">Cancel</button>';const b=bat.b,S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),K=b.sub[btI],q=S.qs[K],pm=S.perm[K],ca=L[pm.indexOf(L.indexOf(q.a))],a=btMine.a[K],opp=Object.keys(players).find(u=>u!==me),op=opp&&players[opp];
return `<div class="row"><button class="b" onclick="leaveB()">←</button><button class="b">${btI+1} / ${b.n}</button></div><p>⚔ <b>You ${btMine.ok}/${btMine.n}</b> · ${op?esc(op.name)+' '+op.ok+'/'+op.n:'<small>waiting for an opponent…</small>'}</p><h3>${btI+1}. ${esc(q.q)}</h3><div class="cg">`+pm.map((src,j)=>{const l=L[j];let cl='';if(a)cl=l===ca?'ok':(l===a?'bad':'');return `<button class="b ${cl}" onclick="btPick('${l}')"><b>${l}.</b> ${esc(q.c[src])}</button>`}).join('')+`</div>`+(a?`<button class="b p" onclick="btNext()">${btI<b.n-1?'Next':'Finish'}</button>`:'')}
function btPick(l){const b=bat.b,S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),K=b.sub[btI],q=S.qs[K],ca=L[S.perm[K].indexOf(L.indexOf(q.a))];if(btMine.a[K])return;const ok=l===ca;btMine.a[K]=l;btMine.n++;if(ok)btMine.ok++;rec(bat.set.id,K,ok);beep(ok);fx(ok);saveB();render()}
function btNext(){const b=bat.b;if(btI<b.n-1){btI++;render()}else{btMine.done=true;btMine.fts=Date.now();saveB();view='btr';render()}}
function btr(){if(!bat||!btMine)return '';const opp=Object.keys(players).find(u=>u!==me),op=opp&&players[opp],both=op&&op.done&&btMine.done;
let h=`<h2>⚔ Battle</h2><p><b>You: ${btMine.ok}/${bat.b.n}</b><br>${op?esc(op.name)+': '+op.ok+'/'+bat.b.n+(op.done?'':' (still playing…)'):'<small>No opponent has joined yet.</small>'}</p>`;
if(both){const win=btMine.ok>op.ok||(btMine.ok===op.ok&&btMine.fts<op.fts);h+=`<h3>${win?'🏆 You win!':'😤 '+esc(op.name)+' wins'}</h3>`+(btMine.ok===op.ok?'<small>Same score, so the faster finisher wins.</small>':'');
if(!btMine.aw){btMine.aw=1;gain(20+btMine.ok*3+(win?50:0));badges();saveB();saveP(1);toast('+'+(20+btMine.ok*3+(win?50:0))+' XP and coins')}}
else if(btMine.done)h+='<small>Waiting for your opponent to finish. This page updates by itself.</small>';
return h+`<button class="b" onclick="leaveB()">Home</button>`}
const BOSS=['Entropy Dragon','Pressure Golem','Boiler Beast','Carnot Kraken','Torque Titan','Friction Phantom'];
async function coopAsk(){if(!needFB())return;const n=parseInt(await ask('How many questions in the boss fight?','20'),10);if(!(n>0))return;const qs=Q(cur),ks=[...qs.keys()].filter(K=>qs[K].a);if(ks.length<2){alert('This set needs answer keys.');return}
const sub=shuf(ks,Math.random).slice(0,n),id=String(Date.now()),bd={mode:'coop',boss:BOSS[Math.floor(Math.random()*BOSS.length)],bossHP:10*Math.ceil(sub.length*.7),sid:cur.id,title:cur.title,sub,seed:Math.floor(Math.random()*2147483647),host:me,hostName:myName,ts:Date.now(),n:sub.length};
try{await fs.setDoc(fs.doc(DB,'battles',id),bd);bats=[{id,...bd},...bats.filter(x=>x.id!==id)];joinC(id)}catch(e){err(e)}}
function joinC(id){const b=bats.find(x=>x.id===id);if(!b)return;const set=sets.find(s=>s.id===b.sid);if(!set){alert('That set is missing.');return}
bat={id,b,set};players={};btMine=null;coCur=null;if(btUn)btUn();
btUn=fs.onSnapshot(fs.collection(DB,'battles',id,'players'),s=>{players={};s.docs.forEach(d=>players[d.id]=d.data());if(!btMine){btMine=players[me]||{name:myName,ev:[],a:{},done:false};if(!players[me])saveB()}if(view==='cp')render()},perm);view='cp';render()}
function simCo(){const b=bat.b,all=[];Object.keys(players).forEach(u=>{if(u!==me)(players[u].ev||[]).forEach(e=>all.push(e))});(btMine.ev||[]).forEach(e=>all.push(e));all.sort((x,y)=>x.t-y.t);
let boss=b.bossHP,team=100,over=null;const done=new Set();
for(const e of all){done.add(e.K);if(over)continue;if(e.ok)boss-=10;else team-=10+5*Math.min(3,Math.floor((1-Math.max(boss,0)/b.bossHP)*4));if(boss<=0)over='win';else if(team<=0)over='lose'}
if(!over&&done.size>=b.sub.length)over=boss>0?'lose':'win';return{boss:Math.max(boss,0),team:Math.max(team,0),over,done}}
function nextCo(done){const ids=[...new Set(Object.keys(players).concat(me))].sort(),list=ids[0]===me?bat.b.sub:bat.b.sub.slice().reverse();return list.find(K=>!done.has(K))}
function cpv(){if(!bat||!btMine)return '<p>Loading…</p><button class="b" onclick="leaveB()">Cancel</button>';const b=bat.b,st=simCo(),others=Object.keys(players).filter(u=>u!==me).map(u=>players[u]);
if(!st.over&&(coCur==null||(!btMine.a[coCur]&&st.done.has(coCur))))coCur=nextCo(st.done);
const ph=Math.min(3,Math.floor((1-st.boss/b.bossHP)*4));
let h=`<div class="row"><button class="b" onclick="leaveB()">←</button><button class="b">🤝 ${esc(btMine.name)}${others.length?' + '+esc(others[0].name):' (waiting for a partner…)'}</button></div><h3>👹 ${esc(b.boss)}</h3><div class="bar" style="height:12px"><i style="width:${Math.round(100*st.boss/b.bossHP)}%;background:var(--bad)"></i></div><small>Boss ${st.boss}/${b.bossHP} · Phase ${ph+1}: a wrong answer costs ${10+5*ph} team HP</small><div class="bar" style="height:12px"><i style="width:${st.team}%;background:var(--ok)"></i></div><small>Team HP ${st.team}/100</small>`;
if(st.over){const mine=(btMine.ev||[]).filter(e=>e.ok).length;h+=`<h3>${st.over==='win'?'🏆 Boss defeated!':'💀 The boss wins…'}</h3><p>Your correct answers: ${mine}</p>`;
if(!btMine.aw){btMine.aw=1;const g=st.over==='win'?40+mine*2:10;gain(g);badges();saveB();saveP(1);toast('+'+g+' XP and coins')}return h+`<button class="b" onclick="leaveB()">Home</button>`}
const S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),K=coCur,q=S.qs[K],pm=S.perm[K],ca=L[pm.indexOf(L.indexOf(q.a))],a=btMine.a[K];
h+=`<h3>${esc(q.q)}</h3><div class="cg">`+pm.map((src,j)=>{const l=L[j];let cl='';if(a)cl=l===ca?'ok':(l===a?'bad':'');return `<button class="b ${cl}" onclick="coPick('${l}')"><b>${l}.</b> ${esc(q.c[src])}</button>`}).join('')+'</div>';
return h+(a?`<button class="b p" onclick="coNext()">Next</button>`:'')}
function coPick(l){const b=bat.b,S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),K=coCur,q=S.qs[K],ca=L[S.perm[K].indexOf(L.indexOf(q.a))];if(btMine.a[K])return;const ok=l===ca;btMine.a[K]=l;(btMine.ev=btMine.ev||[]).push({K,ok:ok?1:0,t:Date.now()});rec(bat.set.id,K,ok);beep(ok);fx(ok);saveB();render()}
function coNext(){coCur=null;render()}
async function delB(id){if(!confirm('Delete this battle or boss fight for both of you?'))return;if(bat&&bat.id===id)leaveB();
try{try{await fs.deleteDoc(fs.doc(DB,'battles',id,'players',me))}catch(e){}await fs.deleteDoc(fs.doc(DB,'battles',id));bats=bats.filter(b=>b.id!==id);render()}catch(e){err(e)}}
function leaveB(){ssStop();coCur=null;if(btUn){btUn();btUn=null}bat=null;btMine=null;view='home';render()}

/* ===== Solve together: same question, shared paper (Firestore) =====================================
   battles/{id}                      { mode:'solve', sub, seed, idx, … }      idx = the question both are on
   battles/{id}/players/{uid}        { name, a:{K:letter}, ok, n, seen, done } answers + presence heartbeat
   battles/{id}/ink/{K}~{uid}        { K, uid, d:'<JSON strokes>' }           committed ink (a JSON string: Firestore has no nested arrays)
   battles/{id}/ink/{K}~{uid}~live   { K, uid, d:'<JSON stroke>' | '' }       the stroke being drawn right now
   Everything here is only reachable when USE_FB is true; offline mode and the Android app never show it.  */
let ssInkUn=null,ssBeat=0,ssSig='',ssTimers={},ssWarned=false,ssLast={},ssLiveOn={},ssAct=Date.now();
const ssOnline=p=>Date.now()-(p.seen||0)<100000;                      // heartbeat is every 40 s, so ~2 missed beats = away
const ssPartnerOn=()=>Object.keys(players).some(u=>u!==me&&ssOnline(players[u]));
/* Write budget: no live strokes when nobody is there to watch, short strokes never go out live, committed ink is sent in
   batches (every 1.5 s with a partner, 10 s alone), identical payloads are skipped, and nothing is written from a hidden or idle tab. */
['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{ssAct=Date.now()},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(!bat||!bat.b||bat.b.mode!=='solve')return;if(document.hidden)Object.keys(ssTimers).forEach(k=>{clearTimeout(ssTimers[k]);delete ssTimers[k];ssInkPush(k)});else ssPulse()});
const ssKey=K=>'co|'+bat.id+'|'+K;
const ssRef=(...a)=>fs.doc(DB,'battles',bat.id,...a);
async function solveAsk(){if(!needFB())return;
if(!cur){const s=sets.length>1?await pickSet('Solve together: pick a set'):sets[0];if(!s)return;cur=s}
const n=parseInt(await ask('How many questions to solve together?','10'),10);if(!(n>0))return;
const qs=Q(cur),ks=[...qs.keys()].filter(K=>qs[K].a);if(ks.length<2){alert('This set needs answer keys.');return}
const sub=shuf(ks,Math.random).slice(0,n),id=String(Date.now()),bd={mode:'solve',sid:cur.id,title:cur.title,sub,seed:Math.floor(Math.random()*2147483647),host:me,hostName:myName,ts:Date.now(),n:sub.length,idx:0};
try{await fs.setDoc(fs.doc(DB,'battles',id),bd);bats=[{id,...bd},...bats.filter(x=>x.id!==id)];joinS(id)}catch(e){err(e)}}
function joinS(id){if(!needFB())return;const b=bats.find(x=>x.id===id);if(!b)return;const set=sets.find(s=>s.id===b.sid);if(!set){alert('That set is missing.');return}
ssStop();bat={id,b,set};players={};btMine=null;ssSig='';wbLoad();
btUn=fs.onSnapshot(fs.collection(DB,'battles',id,'players'),sn=>{if(!bat||bat.id!==id)return;players={};sn.docs.forEach(d=>players[d.id]=d.data());
if(!btMine){btMine=players[me]||{name:myName,a:{},ok:0,n:0,done:false,seen:Date.now()};if(!players[me])saveB();if(btMine.done)view='ssr'}ssSync()},perm);
ssInkUn=fs.onSnapshot(fs.collection(DB,'battles',id,'ink'),sn=>{if(bat&&bat.id===id)ssInkIn(sn)},()=>{if(!ssWarned){ssWarned=true;toast('Shared drawing is blocked by the Firestore rules (see README)')}});
ssBeat=setInterval(ssPulse,40000);wbHook={change:ssInkOut,live:ssLiveOut};view='ss';render()}
function ssPulse(){if(!bat||!btMine)return;if(!document.hidden&&Date.now()-ssAct<6e5){btMine.seen=Date.now();fs.setDoc(ssRef('players',me),{seen:btMine.seen},{merge:true}).catch(()=>{})}ssSync()}
/* stop listening, flush any pending ink, drop the local copy (the cloud keeps it) */
function ssStop(){if(ssBeat){clearInterval(ssBeat);ssBeat=0}
if(bat&&bat.b&&bat.b.mode==='solve'){Object.keys(ssTimers).forEach(k=>{clearTimeout(ssTimers[k]);ssInkPush(k)});ssTimers={};ssLast={};ssLiveOn={};try{fs.setDoc(ssRef('players',me),{seen:0},{merge:true}).catch(()=>{})}catch(e){}wbRemoteDrop('co|'+bat.id+'|');wbForget('co|'+bat.id+'|')}
if(ssInkUn){ssInkUn();ssInkUn=null}if(wbHook){wbHook=null}}
/* re-render only when something visible changed: idx, partner presence / picks, my pick */
function ssSync(){if(!bat||!btMine||bat.b.mode!=='solve'||(view!=='ss'&&view!=='ssr'))return;
const b=bat.b,idx=Math.min(Math.max(b.idx||0,0),b.n-1),K=b.sub[idx],o=Object.keys(players).filter(u=>u!==me).sort().map(u=>[u,players[u].name,ssOnline(players[u]),players[u].a&&players[u].a[K],players[u].done]);
const sig=JSON.stringify([view,idx,btMine.a[K],btMine.done,Object.keys(btMine.a).length,o]);if(sig===ssSig)return;ssSig=sig;
if(padDown){padLater=true;return}render()}
function ssv(){if(!bat||!btMine)return '<p>Loading…</p><button class="b" onclick="leaveB()">Cancel</button>';
const b=bat.b,idx=Math.min(Math.max(b.idx||0,0),b.n-1),K=b.sub[idx],S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),q=S.qs[K],pm=S.perm[K],ca=L[pm.indexOf(L.indexOf(q.a))],mine=btMine.a[K];
const others=Object.keys(players).filter(u=>u!==me).map(u=>({u,...players[u]}));
const who=others.length?others.map(p=>`<span style="color:${ssOnline(p)?'var(--okt)':'inherit'};opacity:${ssOnline(p)?1:.6}">${ssOnline(p)?'●':'○'}</span> ${esc(p.name)}${ssOnline(p)?'':' (away)'}`).join(' · '):'<small>waiting for a partner… they join from Home → Solve together</small>';
const chips=l=>others.filter(p=>p.a&&p.a[K]===l).map(p=>`<span class="chip">${esc(p.name)}</span>`).join(' ');
const meta={id:bat.set.id+'|'+K,t:bat.title||bat.set.title,n:idx+1,q:q.q,ch:pm.map(src=>q.c[src]),ca,a:mine||''};
const last=idx>=b.n-1;
return `<div class="row" style="align-items:stretch"><button class="b" style="flex:none;width:56px" onclick="leaveB()">←</button><button class="b" style="flex:none;width:auto;white-space:nowrap">${idx+1} / ${b.n}</button><button class="b" style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🤝 ${who}</button></div>`+
`<div class="qw"><div class="ql"><h3>${idx+1}. ${esc(q.q)}</h3>${padHtml(ssKey(K),meta)}<div class="cg">`+
pm.map((src,j)=>{const l=L[j];let cl='';if(mine)cl=l===ca?'ok':(l===mine?'bad':'');return `<button class="b ${cl}" onclick="ssPick('${l}')"><b>${l}.</b> ${esc(q.c[src])} ${chips(l)}${mine===l?' <span class="chip">you</span>':''}</button>`}).join('')+`</div></div>`+
(mine&&q.e?`<div class="qr"><div class="ex">${esc(q.e)}</div></div>`:'<div class="qr"></div>')+`</div>`+
`<div class="row qnav"><button class="b" ${idx?'':'disabled'} onclick="ssGo(-1)">Prev</button><button class="b p" onclick="${last?'ssFinish()':'ssGo(1)'}">${last?'Finish':'Next'}</button></div>`}
function ssPick(l){const b=bat.b,idx=Math.min(b.idx||0,b.n-1),K=b.sub[idx],S=sess(bat.set,{s:b.seed,o:'c',sub:b.sub}),q=S.qs[K],ca=L[S.perm[K].indexOf(L.indexOf(q.a))];
if(btMine.a[K])return;const ok=l===ca;btMine.a[K]=l;btMine.n++;if(ok)btMine.ok++;btMine.seen=Date.now();rec(bat.set.id,K,ok);beep(ok);fx(ok);saveB();ssSig='';ssSync()}
function ssGo(d){const b=bat.b,ni=Math.max(0,Math.min(b.n-1,(b.idx||0)+d));if(ni===(b.idx||0))return;b.idx=ni;
fs.setDoc(ssRef(),{idx:ni},{merge:true}).catch(err);ssSig='';render()}
function ssFinish(){btMine.done=true;btMine.fts=Date.now();saveB();view='ssr';ssSig='';render()}
function ssrv(){if(!bat||!btMine)return '';const b=bat.b,others=Object.keys(players).filter(u=>u!==me).map(u=>players[u]);
const both=others.filter(p=>p.done).length>0,agree=b.sub.filter(K=>btMine.a[K]&&others.some(p=>p.a&&p.a[K]===btMine.a[K])).length;
if(!btMine.aw){btMine.aw=1;const g=15+btMine.ok*3;gain(g);badges();saveB();saveP(1);toast('+'+g+' XP and coins')}
return `<h2>🤝 Solved together</h2><p><b>You: ${btMine.ok}/${b.n}</b>${others.map(p=>`<br>${esc(p.name)}: ${p.ok||0}/${b.n}${p.done?'':' (still solving…)'}`).join('')}</p>`+
(others.length?`<small>You picked the same answer on ${agree} of ${b.n} questions.${both?'':' This page updates when your partner finishes.'}</small>`:'<small>No partner joined.</small>')+
`<button class="b" onclick="view='ss';ssSig='';render()">Review the questions</button><button class="b" onclick="leaveB()">Home</button>`}

/* ---- shared ink: own strokes out (debounced), partners' strokes in ---- */
function ssInkOut(k){if(!bat||!k.startsWith('co|'+bat.id+'|')||ssTimers[k])return;      // already scheduled: that push will carry the latest state
ssTimers[k]=setTimeout(()=>{delete ssTimers[k];ssInkPush(k)},ssPartnerOn()?1500:10000)}
function ssInkPush(k){if(!bat||!fs)return;const K=k.split('|')[2],d=JSON.stringify(wbThin(padSt[k]||[]));
if(d.length>900000){toast('This paper is too big to sync');return}
if(ssLast[k]===d)return;ssLast[k]=d;
fs.setDoc(ssRef('ink',K+'~'+me),{K:+K,uid:me,d,ts:Date.now()}).catch(()=>{ssLast[k]=''})}
function ssLiveOut(k,s){if(!bat||!k.startsWith('co|'+bat.id+'|'))return;const K=k.split('|')[2];let d='';
if(s){if(!ssPartnerOn()||document.hidden)return;const p=s.p.length>600?s.p.slice(-600):s.p;d=JSON.stringify({...s,p});ssLiveOn[k]=1}
else{if(!ssLiveOn[k])return;delete ssLiveOn[k]}                       // the clearing write only happens if a live write was sent
fs.setDoc(ssRef('ink',K+'~'+me+'~live'),{K:+K,uid:me,d,ts:Date.now()}).catch(()=>{})}
function ssInkIn(sn){if(!bat)return;const ch=sn.docChanges?sn.docChanges():sn.docs.map(doc=>({type:'added',doc}));
ch.forEach(({type,doc})=>{const x=doc.data();if(!x||x.K===undefined)return;const isLive=doc.id.endsWith('~live'),k='co|'+bat.id+'|'+x.K,gone=type==='removed';
let v;try{v=gone||!x.d?(isLive?null:[]):JSON.parse(x.d)}catch(e){return}
if(isLive&&v&&Date.now()-(x.ts||0)>30000)v=null;                      // a live copy left behind by a closed tab
if(x.uid===me){if(!isLive&&!gone)wbAdopt(k,v);return}                // my own ink: restore it after a reload
if(isLive){if(v)v.by=(players[x.uid]||{}).name||'';wbRemoteLive(k,x.uid,v)}else{wbRemoteInk(k,x.uid,v);wbRemoteLive(k,x.uid,null)}})}

async function pdfIn(f){if(!f)return;const b=document.getElementById('t');b.value='Reading PDF…';
try{if(!window.pdfjsLib){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}
const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;let txt='';
for(let n=1;n<=pdf.numPages;n++){const c=await(await pdf.getPage(n)).getTextContent(),rows={};c.items.forEach(it=>{const y=Math.round(it.transform[5]/3);(rows[y]=rows[y]||[]).push(it)});
Object.keys(rows).map(Number).sort((a,b)=>b-a).forEach(y=>{txt+=rows[y].sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ').replace(/\s+/g,' ')+'\n'})}
b.value=txt;const nn=document.getElementById('n');if(!nn.value)nn.value=f.name.replace(/\.pdf$/i,'');
const k=parse(txt).length;alert(k?'Found '+k+' questions. Tap “Preview before saving”.':'No questions found. Scanned PDFs can’t be read; check the text box.')}catch(e){b.value='';alert('Couldn’t read that PDF.')}}
async function jsonIn(f){if(!f)return;
if(f.size>15e6){alert('That file is over 15 MB. Split it into smaller sets.');return}
toast('Reading '+f.name+'…');await new Promise(r=>setTimeout(r,30));
let txt,j;try{txt=await f.text();j=JSON.parse(txt.replace(/^\uFEFF/,''))}catch(e){alert('Invalid JSON file. Check the format and try again.');return}
const qs=jsonQs(j);if(!qs||!qs.length){alert('No questions found. Expected [..], {"questions":[..]} or {"items":[..]}.');return}
const nn=document.getElementById('n'),title=((nn&&nn.value.trim())||(j&&j.title)||f.name.replace(/\.json$/i,'')).toString();
if(nn)nn.value=title;impN=title;
/* small files go into the text box so “Back” keeps them; big ones skip it so the page stays fast */
const b=document.getElementById('t');impT=txt.length<2e5?txt:'';if(b)b.value=impT;
previewQs(qs,title)}

applyUI();init();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
