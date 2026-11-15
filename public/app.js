const rivals=[
{id:'aetheris',name:'Aetheris',role:'The Strategist',level:1,difficulty:'Rookie',emoji:'♟',glow:'#c5a04c',desc:'Plans ahead, connects ideas, and finds the strongest path through an argument.'},
{id:'nyxara',name:'Nyxara',role:'The Skeptic',level:2,difficulty:'Challenger',emoji:'🔮',glow:'#9c70ff',desc:'Questions assumptions, spots loopholes, and tests every claim.'},
{id:'seren',name:'Seren',role:'The Calm Mind',level:3,difficulty:'Adept',emoji:'❄️',glow:'#55d9dc',desc:'Balanced and thoughtful. Finds nuance and considers every perspective.'},
{id:'voltrix',name:'Voltrix',role:'The Provoker',level:4,difficulty:'Expert',emoji:'🔥',glow:'#ff714e',desc:'Bold and witty. Pushes you beyond easy answers with sharp counterpoints.'},
{id:'elyndra',name:'Elyndra',role:'The Scholar',level:5,difficulty:'Master',emoji:'📚',glow:'#f0c36a',desc:'Evidence-minded and curious, brings context and asks precise questions.'},
{id:'obsidian',name:'Obsidian',role:'The Paradox',level:6,difficulty:'Legend',emoji:'♾️',glow:'#ad7bff',desc:'A visionary who explores unexpected angles, edge cases and hidden assumptions.'}
];
const avatarChoices=['🌙','🖤','❄️','🔥','💜','⚡','🌿','🌊','🍁','🌌','⭐','🦋'];
const avatarGlow=['#4778cc','#6b7280','#66d9d5','#e88a4c','#ad74df','#66a9ef','#69a96c','#4ba9d1','#b98a45','#8b75db','#5c8bd8','#bd76c9'];
const topicNames={school:'School Reimagined',ai:'AI vs Human Creativity',heroes:'Heroes & Role Models',future:'Future Worlds',games:'Gaming & Learning',environment:'Environment & Cities'};
const $=id=>document.getElementById(id);
const state={profile:null,avatar:1,customUrl:null,character:'aetheris',topic:'school',level:'normal',history:[],busy:false,started:false,turns:0,xp:0,customUrl:false,avatarChoiceChanged:false};
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function nav(page){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('crumb').textContent=page.toUpperCase();if(page==='leaderboard')loadLeaders();if(page==='owner')loadOwner();if(page==='history')loadHistory();if(page==='arena')updateRivalPanel();window.scrollTo(0,0)}
document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.go)));
function renderRivals(target){
 $(target).replaceChildren(...rivals.map(r=>{const b=document.createElement('button');b.className='rival-card';b.style.setProperty('--glow',r.glow);const pos=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'][rivals.findIndex(x=>x.id===r.id)];b.innerHTML='<div class="rival-art" style="background-image:url(/voxora-rivals.jpg);background-size:300% 200%;background-position:'+pos+'"></div><div class="rival-info"><small>'+r.role+' · LEVEL '+r.level+'</small><h3>'+r.name+'</h3><p>'+r.desc+'</p><span class="level-pill">'+r.difficulty+'</span></div>';b.addEventListener('click',()=>{state.character=r.id;$('rivalSelect').value=r.id;updateRivalPanel();nav('arena');});return b;}));
}
function avatarMarkup(choice){return avatarChoices[choice-1]||'🌙'}
function setPicture(el,profile){
 if(!el)return;
 if(profile&&profile.avatar_url){el.innerHTML='<img src="'+profile.avatar_url+'" alt="Profile avatar">';}
 else el.textContent=avatarMarkup(profile?.avatar_choice||state.avatar||1);
}
function applyProfile(p){
 state.profile=p;state.avatar=p.avatar_choice||1;
 $('sideName').textContent=p.display_name;$('sideHandle').textContent='@'+p.username;
 $('welcomeName').textContent=p.display_name;$('previewName').textContent=p.display_name;$('previewHandle').textContent='@'+p.username;
 $('displayName').value=p.display_name;$('username').value=p.username;
 setPicture($('sideAvatar'),p);setPicture($('topAvatar'),p);setPicture($('profileAvatar'),p);
}
async function init(){
 try{
  const s=await window.hatchable.auth.getSession();
  if(!s||!s.user){location.replace('/login?next='+encodeURIComponent('/'));return;}
  const r=await fetch('/api/profile');const d=await r.json();if(!r.ok)throw new Error(d.error||'Profile unavailable');applyProfile(d.profile);
  renderRivals('homeRivals');renderRivals('allRivals');
  $('rivalSelect').innerHTML=rivals.map(r=>'<option value="'+r.id+'">Level '+r.level+' · '+r.name+' — '+r.role+'</option>').join('');
  $('rivalSelect').value=state.character;
  renderAvatars();updateRivalPanel();loadLeaders();
  try{const o=await fetch('/api/admin/overview',{redirect:'manual'});if(o.ok){$('ownerLink').hidden=false;}}catch(e){}
 }catch(e){toast(e.message||'Could not load profile.');}
}
function renderAvatars(){
 $('avatarGrid').replaceChildren(...avatarChoices.map((emoji,i)=>{const b=document.createElement('button');b.type='button';b.className='avatar-option'+(i+1===state.avatar?' selected':'');b.textContent=emoji;b.style.setProperty('--glow',avatarGlow[i]);b.title='Avatar '+(i+1);b.addEventListener('click',()=>{state.avatar=i+1;state.customUrl=false;state.avatarChoiceChanged=true;$('avatarFile').value='';document.querySelectorAll('.avatar-option').forEach((x,j)=>x.classList.toggle('selected',j===i));$('profileAvatar').textContent=emoji;$('profileAvatar').innerHTML=emoji;});return b;}));
}
function updateRivalPanel(){
 const r=rivals.find(x=>x.id===$('rivalSelect').value)||rivals[0];state.character=r.id;
 const idx=rivals.findIndex(x=>x.id===r.id);const pos=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'][idx];$('battlePortrait').textContent='';$('battlePortrait').style.backgroundImage='url(/voxora-rivals.jpg)';$('battlePortrait').style.backgroundSize='300% 200%';$('battlePortrait').style.backgroundPosition=pos;
 $('battleName').textContent=r.name;$('battleRole').textContent=r.role+' · '+r.difficulty;$('battleLevel').textContent=r.level;
}
$('rivalSelect').addEventListener('change',updateRivalPanel);
$('topicSelect').addEventListener('change',()=>state.topic=$('topicSelect').value);
$('levelSelect').addEventListener('change',()=>state.level=$('levelSelect').value);
function addBubble(who,txt,type){
 const n=document.createElement('div');n.className='bubble '+type;const s=document.createElement('span');s.className='speaker';s.textContent=who;const t=document.createElement('div');t.textContent=txt;n.append(s,t);$('messages').append(n);$('messages').scrollTop=$('messages').scrollHeight;
}
$('begin').addEventListener('click',()=>{
 state.character=$('rivalSelect').value;state.topic=$('topicSelect').value;state.level=$('levelSelect').value;state.history=[];state.started=true;
 $('messages').replaceChildren();const r=rivals.find(x=>x.id===state.character);
 addBubble(r.name+' · OPENING CHALLENGE','Welcome to the arena. Our topic is: '+topicNames[state.topic]+'. Take a position and support it with a reason or example. I am ready when you are.','ai');
 $('feedback').classList.remove('show');$('argument').focus();
});
$('argument').addEventListener('input',()=>$('counter').textContent=$('argument').value.length+' / 1,400');
async function send(){
 if(state.busy)return;if(!state.started){toast('Press Begin Debate first.');return;}
 const argument=$('argument').value.trim();if(argument.length<8){toast('Add a little more detail to your argument.');return;}
 state.busy=true;$('send').disabled=true;$('send').textContent='THINKING…';addBubble('YOU',argument,'user');state.history.push({speaker:'player',text:argument});$('argument').value='';$('counter').textContent='0 / 1,400';
 const wait=document.createElement('div');wait.className='bubble ai';wait.textContent='Your rival is considering the argument…';$('messages').append(wait);
 try{
  const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({character:state.character,topic:state.topic,difficulty:state.level,argument,history:state.history.slice(-8,-1)})});
  const d=await r.json();wait.remove();if(!r.ok)throw new Error(d.error||'AI opponent unavailable');
  const parts=String(d.reply||'').split(/COACH TIP:/i);const reply=parts[0].trim();addBubble(d.character||'RIVAL',reply,'ai');state.history.push({speaker:'opponent',text:reply});
  state.turns++;state.xp+=10;$('feedback').textContent='✦ COACH TIP · '+(parts[1]||'Support your next point with a specific example.').trim()+' · +10 XP';$('feedback').classList.add('show');
  $('topXp').textContent=state.xp+' XP';$('statXp').textContent=state.xp;$('statBattles').textContent=state.turns;
 }catch(e){wait.remove();state.history.pop();$('argument').value=argument;toast(e.message||'Try again.');}
 finally{state.busy=false;$('send').disabled=false;$('send').textContent='SEND ARGUMENT ↗';}
}
$('send').addEventListener('click',send);
$('argument').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
$('profileForm').addEventListener('submit',async e=>{
 e.preventDefault();const display=$('displayName').value.trim(),username=$('username').value.trim().toLowerCase();
 const payload={display_name:display,username,avatar_choice:state.avatar,clear_avatar:state.avatarChoiceChanged&&!state.customUrl};
 try{
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not save profile');
  if($('avatarFile').files[0]){
   const fd=new FormData();fd.append('file',$('avatarFile').files[0]);
   const up=await fetch('/api/avatar',{method:'POST',body:fd});const ud=await up.json();if(!up.ok)throw new Error(ud.error||'Image upload failed');
   d.profile={...state.profile,...payload,avatar_url:ud.url};
  }else d.profile={...state.profile,...payload,avatar_url:payload.clear_avatar?null:state.profile.avatar_url};
  applyProfile(d.profile);$('profileMsg').textContent='Profile saved successfully.';toast('Your profile has been updated.');
 }catch(err){$('profileMsg').textContent=err.message;toast(err.message);}
});
$('avatarFile').addEventListener('change',()=>{
 const f=$('avatarFile').files[0];if(!f)return;
 if(f.size>5*1024*1024){toast('Image must be 5 MB or smaller.');$('avatarFile').value='';return;}
 state.customUrl=true;state.avatarChoiceChanged=false;const url=URL.createObjectURL(f);$('profileAvatar').innerHTML='<img src="'+url+'" alt="Selected avatar preview">';
 document.querySelectorAll('.avatar-option').forEach(x=>x.classList.remove('selected'));
});
async function loadLeaders(){
 try{const r=await fetch('/api/leaderboard');const d=await r.json();if(!r.ok)throw new Error(d.error);$('leaders').replaceChildren(...(d.leaders||[]).map((p,i)=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+(i+1)+'</td><td><b>'+esc(p.display_name)+'</b><br><small>@'+esc(p.username)+'</small></td><td>'+p.debates+'</td><td><b>'+p.xp+'</b></td>';return tr;}));if(!d.leaders?.length)$('leaders').innerHTML='<tr><td colspan="4">No ranked players yet. Be the first to debate!</td></tr>';}catch(e){$('leaders').innerHTML='<tr><td colspan="4">Leaderboard will appear once players start debating.</td></tr>';}
}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function loadHistory(){
 $('historyRows').innerHTML='<tr><td colspan="4">History is being prepared.</td></tr>';
 try{const r=await fetch('/api/leaderboard');const d=await r.json();const me=(d.leaders||[]).find(p=>p.username===state.profile.username);$('historyRows').innerHTML=me?'<tr><td>Multiple rivals</td><td>Debate practice</td><td>Recent activity</td><td>'+(me.xp||0)+'</td></tr>':'<tr><td colspan="4">Your first completed debate will appear here.</td></tr>';}catch(e){}
}
async function loadOwner(){
 $('ownerStats').innerHTML='<article><small>OWNER ACCESS</small><b>Checking…</b></article>';
 try{
  const r=await fetch('/api/admin/overview',{redirect:'manual'});
  if(r.status===403||r.type==='opaqueredirect'){toast('Owner access is restricted to the VOXORA project owner.');nav('home');return;}
  const d=await r.json();if(!r.ok||!d.isOwner)throw new Error('Owner access only.');
  $('ownerStats').innerHTML=[['TOTAL USERS',d.stats.users],['ACTIVE · 24H',d.stats.active24h],['DEBATE TURNS',d.stats.debates],['RECORDED VISITS',d.stats.visits]].map(x=>'<article><small>'+x[0]+'</small><b>'+x[1]+'</b></article>').join('');
  $('ownerActivity').innerHTML=(d.recent||[]).map(a=>'<tr><td>'+esc(a.display_name)+' <small>@'+esc(a.username)+'</small></td><td>'+esc(a.event_type)+'</td><td>'+esc(a.detail)+'</td><td>'+new Date(a.created_at).toLocaleString()+'</td></tr>').join('')||'<tr><td colspan="4">No activity yet.</td></tr>';
  $('ownerTopics').innerHTML=(d.topics||[]).map(t=>'<div><span>'+esc(topicNames[t.topic_id]||t.topic_id)+'</span><b>'+t.n+'</b></div>').join('')||'No topics yet.';
 }catch(e){$('ownerStats').innerHTML='<article><small>OWNER DASHBOARD</small><b>Restricted</b></article>';toast(e.message||'Owner dashboard unavailable.');}
}
$('signOut').addEventListener('click',async()=>{await window.hatchable.auth.signOut();location.href='/login';});
init();