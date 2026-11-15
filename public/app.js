const rivals=[
{id:'aetheris',name:'Aetheris',role:'The Strategist',level:1,difficulty:'Rookie',emoji:'♟',glow:'#c5a04c',desc:'Plans ahead, connects ideas, and finds the strongest path through an argument.'},
{id:'nyxara',name:'Nyxara',role:'The Skeptic',level:2,difficulty:'Challenger',emoji:'🔮',glow:'#9c70ff',desc:'Questions assumptions, spots loopholes, and tests every claim.'},
{id:'seren',name:'Seren',role:'The Calm Mind',level:3,difficulty:'Adept',emoji:'❄️',glow:'#55d9dc',desc:'Balanced and thoughtful. Finds nuance and considers every perspective.'},
{id:'voltrix',name:'Voltrix',role:'The Provoker',level:4,difficulty:'Expert',emoji:'🔥',glow:'#ff714e',desc:'Bold and witty. Pushes you beyond easy answers with sharp counterpoints.'},
{id:'elyndra',name:'Elyndra',role:'The Scholar',level:5,difficulty:'Master',emoji:'📚',glow:'#f0c36a',desc:'Evidence-minded and curious, brings context and asks precise questions.'},
{id:'obsidian',name:'Obsidian',role:'The Paradox',level:6,difficulty:'Legend',emoji:'♾️',glow:'#ad7bff',desc:'A visionary who explores unexpected angles, edge cases and hidden assumptions.'}
];
const avatarChoices=Array.from({length:12},(_,i)=>i+1);
const avatarGlow=['#4778cc','#9c70ff','#55d9dc','#ff714e','#f0c36a','#ad7bff'];
const portraitPositions=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'];
function avatarPath(n){return '/images/avatars/profile_'+String(Math.max(1,Math.min(12,Number(n)||1))).padStart(2,'0')+'.webp';} function opponentPath(id){return '/images/opponents/'+(rivals.some(r=>r.id===id)?id:'aetheris')+'.webp';}
const topicNames={school:'School Reimagined',ai:'AI vs Human Creativity',heroes:'Heroes & Role Models',future:'Future Worlds',games:'Gaming & Learning',environment:'Environment & Cities',books:'Books vs Tablets',uniforms:'School Uniforms',homework:'Homework: More or Less?',online:'Online vs Classroom Learning',pets:'Pets: Yes or No?',sports:'Team vs Individual Sports',music:'Music While Studying',social:'Social Media: Good or Bad?',electric:'Electric vs Petrol Cars',city:'City vs Village Life',breaks:'Longer School Breaks',canteen:'Healthy School Canteens',travel:'Travel vs Staying Home',ebooks:'E-books vs Paper Books',group:'Group Study vs Solo Study',space:'Space Exploration'};
const pairedPositions={ai:['AI','Human creativity'],books:['Printed books','Tablets'],online:['Online learning','Classroom learning'],sports:['Team sports','Individual sports'],music:['Listening to music','Studying in silence'],electric:['Electric cars','Petrol cars'],city:['City life','Village life'],travel:['Travelling','Staying home'],ebooks:['E-books','Paper books'],group:['Group study','Studying alone'],homework:['More homework','Less homework'],pets:['Having pets','Not having pets'],social:['Social media is good','Social media is bad'],heroes:['Superheroes','Ordinary people'],games:['Gaming','Learning'],environment:['Environment','Cities']};
const $=id=>document.getElementById(id);
function updateSideOptions(){const pair=!state.customTopic?pairedPositions[$('topicSelect').value]:null;const select=$('sideSelect'),current=select.value;select.innerHTML=pair?'<option value="for">Defend '+pair[0]+'</option><option value="against">Defend '+pair[1]+'</option>':'<option value="for">FOR THE MOTION</option><option value="against">AGAINST THE MOTION</option>';select.value=current;$('sideCaption').textContent=pair?'You will defend '+(current==='against'?pair[1]:pair[0])+'. Your AI rival will defend '+(current==='against'?pair[0]:pair[1])+'.':'You will defend the motion. Your AI rival will argue against your position.';}
function getPositionLabels(){const pair=!state.customTopic?pairedPositions[$('topicSelect').value]:null;return pair?(state.side==='against'?{player:pair[1],opponent:pair[0]}:{player:pair[0],opponent:pair[1]}):(state.side==='against'?{player:'AGAINST THE MOTION',opponent:'FOR THE MOTION'}:{player:'FOR THE MOTION',opponent:'AGAINST THE MOTION'});}
const state={profile:null,avatar:1,customUrl:null,character:'aetheris',topic:'school',customTopic:'',level:'normal',side:'for',timerSeconds:0,timerHandle:null,history:[],busy:false,started:false,turns:0,xp:0,playerScore:0,opponentScore:0,rounds:0,roundResults:[],customUrl:false,avatarChoiceChanged:false,leagueFilter:'All',voiceEnabled:false,recognition:null};
function updateScoreboard(){if($('playerScore'))$('playerScore').textContent=state.playerScore;if($('opponentScore'))$('opponentScore').textContent=state.opponentScore;if($('roundCount'))$('roundCount').textContent='ROUND '+state.rounds;const rival=rivals.find(x=>x.id===state.character);if($('scoreRivalName'))$('scoreRivalName').textContent=rival?rival.name.toUpperCase():'RIVAL';}
function getLeague(xp){const v=Math.max(0,Number(xp)||0);if(v>=8000)return 'Legend';if(v>=5000)return 'Diamond';if(v>=3000)return 'Platinum';if(v>=1500)return 'Gold';if(v>=500)return 'Silver';return 'Bronze';}
function updateLeagueProgress(xp){const value=Math.max(0,Number(xp)||0),league=getLeague(value),bands=[['Bronze',0,500],['Silver',500,1500],['Gold',1500,3000],['Platinum',3000,5000],['Diamond',5000,8000],['Legend',8000,Infinity]],i=bands.findIndex(x=>x[0]===league),base=bands[i][1],next=bands[i][2],progress=league==='Legend'?100:Math.min(100,Math.max(0,(value-base)/(next-base)*100)),el=$('leagueProgress');if(el){el.querySelector('[data-league-name]').textContent=league+' League'+(league==='Legend'?' · Level '+(Math.floor((value-8000)/1000)+1):'');el.querySelector('[data-league-xp]').textContent=value.toLocaleString()+' XP';el.querySelector('[data-league-next]').textContent=league==='Legend'?'Next Legend level in '+(1000-((value-8000)%1000))+' XP':(next-value).toLocaleString()+' XP to '+bands[i+1][0];el.querySelector('[data-league-fill]').style.width=progress+'%';}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function nav(page){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('crumb').textContent=page.toUpperCase();if(page==='leaderboard')loadLeaders();if(page==='owner')loadOwner();if(page==='history')loadHistory();if(page==='arena')updateRivalPanel();window.scrollTo(0,0)}
document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.page)));
document.querySelectorAll('.league-tab').forEach(b=>b.addEventListener('click',()=>{state.leagueFilter=b.dataset.league;document.querySelectorAll('.league-tab').forEach(x=>x.classList.toggle('active',x===b));loadLeaders();}));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.go)));
function renderRivals(target){
 $(target).replaceChildren(...rivals.map(r=>{const b=document.createElement('button');b.className='rival-card';b.style.setProperty('--glow',r.glow);const pos=['0% 0%','50% 0%','100% 0%','0% 100%','50% 100%','100% 100%'][rivals.findIndex(x=>x.id===r.id)];b.innerHTML='<div class="rival-art"><img class="rival-face" src="'+opponentPath(r.id)+'" alt="'+r.name+' — '+r.role+'" loading="lazy"></div><div class="rival-info"><small>'+r.role+'</small><h3>'+r.name+'</h3><p>'+r.desc+'</p><span class="level-pill">'+r.difficulty+'</span></div>';b.addEventListener('click',()=>{state.character=r.id;$('rivalSelect').value=r.id;updateRivalPanel();nav('arena');});return b;}));
}
function avatarMarkup(choice){return ''}
function setPicture(el,profile){
 if(!el)return;
 el.innerHTML='<img src="'+(profile&&profile.avatar_url?profile.avatar_url:avatarPath(profile?.avatar_choice||state.avatar||1))+'" alt="Profile avatar">';el.style.backgroundImage='none';
}
function applyProfile(p){
 state.profile=p;state.avatar=Math.max(1,Math.min(12,Number(p.avatar_choice)||1));state.xp=Number(p.xp)||0;state.turns=Number(p.turns)||0;
 $('topXp').textContent=state.xp.toLocaleString()+' XP';$('statXp').textContent=state.xp.toLocaleString();$('statBattles').textContent=state.turns;
 $('statLeague').textContent=p.league||getLeague(state.xp);updateLeagueProgress(state.xp);
 $('sideName').textContent=p.display_name;$('sideHandle').textContent='@'+p.username;
 $('welcomeName').textContent=p.display_name;$('previewName').textContent=p.display_name;$('previewHandle').textContent='@'+p.username;
 $('displayName').value=p.display_name;$('username').value=p.username;
 setPicture($('sideAvatar'),p);setPicture($('topAvatar'),p);setPicture($('profileAvatar'),p);
}
async function init(){
 try{
  const s=await window.hatchable.auth.getSession();
  if(!s||!s.user||sessionStorage.getItem('voxora_session_verified')!=='1'){
   if(s&&s.user)await window.hatchable.auth.signOut();
   sessionStorage.removeItem('voxora_session_verified');
   location.replace('/login?next='+encodeURIComponent('/'));return;
  }
  const r=await fetch('/api/profile');const d=await r.json();if(!r.ok)throw new Error(d.error||'Profile unavailable');applyProfile(d.profile);
  renderRivals('homeRivals');renderRivals('allRivals');
  $('rivalSelect').innerHTML=rivals.map(r=>'<option value="'+r.id+'">'+r.name+' — '+r.role+'</option>').join('');
  $('rivalSelect').value=state.character;
  renderAvatars();updateRivalPanel();loadLeaders();
  try{const o=await fetch('/api/admin/overview',{redirect:'manual',cache:'no-store'});if(o.ok){const ownerData=await o.json();$('ownerLink').hidden=ownerData.isOwner!==true;}}catch(e){$('ownerLink').hidden=true;}
 }catch(e){toast(e.message||'Could not load profile.');}
}
function renderAvatars(){
 $('avatarGrid').replaceChildren(...avatarChoices.map((n,i)=>{const b=document.createElement('button');b.type='button';b.className='avatar-option'+(n===state.avatar?' selected':'');const img=document.createElement('img');img.src=avatarPath(n);img.alt='Anime avatar '+n;img.loading='lazy';b.append(img);b.title='Anime avatar '+n;b.setAttribute('aria-label','Anime avatar '+n);b.addEventListener('click',()=>{state.avatar=n;state.customUrl=false;state.avatarChoiceChanged=true;$('avatarFile').value='';document.querySelectorAll('.avatar-option').forEach((x,j)=>x.classList.toggle('selected',j===i));setPicture($('profileAvatar'),{avatar_choice:n});});return b;}));
}
function updateRivalPanel(){
 const r=rivals.find(x=>x.id===$('rivalSelect').value)||rivals[0];state.character=r.id;
 $('battlePortrait').replaceChildren(Object.assign(document.createElement('img'),{src:opponentPath(r.id),alt:r.name+' — '+r.role}));$('battlePortrait').style.backgroundImage='none';
 $('battleName').textContent=r.name;$('battleRole').textContent=r.role+' · '+r.difficulty;$('battleLevel').parentElement.hidden=true;
}
$('rivalSelect').addEventListener('change',updateRivalPanel);
$('topicSelect').addEventListener('change',()=>{state.topic=$('topicSelect').value;state.customTopic='';$('customTopic').value='';updateSideOptions();});
$('sideSelect').addEventListener('change',()=>{state.side=$('sideSelect').value;updateSideOptions();});
updateSideOptions();
$('useCustomTopic').addEventListener('click',()=>{const t=$('customTopic').value.trim();if(t.length<8){toast('Write a debate topic with at least 8 characters.');return;}state.customTopic=t;updateSideOptions();toast('Your topic is ready. Press Begin Debate.');});
$('clearCustomTopic').addEventListener('click',()=>{state.customTopic='';$('customTopic').value='';updateSideOptions();toast('Choose a suggested topic from the list.');});
$('freshIdeas').addEventListener('change',()=>{const idea=$('freshIdeas').value;if(idea){$('customTopic').value=idea;state.customTopic=idea;updateSideOptions();toast('Fresh idea selected. Press Begin Debate when ready.');}});
function showResultModal(winner,reason,source){const won=winner==='PLAYER',lost=winner==='OPPONENT';const overlay=$('resultOverlay');overlay.hidden=false;overlay.classList.toggle('is-win',won);overlay.classList.toggle('is-loss',!won);$('resultEmoji').textContent=won?'🏆':lost?'💪':'✨';$('resultKicker').textContent=won?'VICTORY UNLOCKED':lost?'EVERY CHAMPION STARTS SOMEWHERE':'ROUND COMPLETE';$('resultTitle').textContent=won?'CONGRATULATIONS!':lost?'BETTER LUCK NEXT TIME!':'GREAT EFFORT!';$('resultMessage').textContent=won?'You won the debate! That was an awesome performance.':lost?'Your rival won this round, but every great debater learns from a challenge. Come back stronger!':'The debate has ended. Keep practising and sharpening your arguments!';$('resultDetail').textContent=(reason||'')+' Final score — You '+state.playerScore+' : '+state.opponentScore+' '+(rivals.find(x=>x.id===state.character)?.name||'Rival')+(source?' · '+source:'');const confetti=$('resultConfetti');confetti.replaceChildren();const colors=won?['#ff5fa2','#ffd166','#5de4e8','#a78bfa','#ffffff','#7df0a8']:['#91baff','#a78bfa','#d7d4ee','#ffffff'];for(let i=0;i<100;i++){const piece=document.createElement('i');piece.className='confetti-piece';piece.style.left=(Math.random()*100)+'%';piece.style.setProperty('--confetti',colors[i%colors.length]);piece.style.setProperty('--delay',(Math.random()*-5)+'s');piece.style.setProperty('--fall',(3+Math.random()*4)+'s');piece.style.setProperty('--drift',((Math.random()-.5)*220)+'px');piece.style.setProperty('--spin',(Math.random()*360)+'deg');piece.style.width=(6+Math.random()*8)+'px';piece.style.height=(10+Math.random()*14)+'px';confetti.append(piece);} $('resultClose').focus();}
function finishDebate(winner,reason,source){state.started=false;stopTimer();$('endDebate').disabled=true;$('send').disabled=true;const won=winner==='PLAYER';$('feedback').textContent=(won?'🏆 YOU WIN! Congratulations!':winner==='OPPONENT'?'💪 Better luck next time!':'✨ Debate complete.')+' '+(reason||'The debate has ended.')+' '+(won?'Brilliant debating!':'Keep practising—every round makes you stronger.');$('feedback').classList.add('show');$('argument').value='';toast(won?'Congratulations, you won!':winner==='OPPONENT'?'Better luck next time!':'Debate completed.');showResultModal(winner,reason,source);}
$('resultClose').addEventListener('click',()=>{$('resultOverlay').hidden=true;$('resultConfetti').replaceChildren();nav('home');$('messages').replaceChildren();$('feedback').classList.remove('show');$('argument').value='';$('begin').disabled=false;$('send').disabled=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('resultOverlay').hidden){$('resultClose').click();}});
async function requestFinalVerdict(source){if(!state.started)return;if(state.busy){state.pendingFinish=source;return;}stopTimer();$('timerDisplay').textContent=source;$('feedback').textContent='The referee is reviewing the debate…';$('feedback').classList.add('show');try{const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({character:state.character,topic:state.topic,customTopic:state.customTopic,side:state.side,difficulty:state.level,argument:'Please judge the debate fairly and announce the winner.',history:state.history.slice(-40),scoreboard:{player:state.playerScore,opponent:state.opponentScore,rounds:state.rounds},judgeOnly:true})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not judge the debate');finishDebate(d.verdict==='PLAYER'?'PLAYER':d.verdict==='OPPONENT'?'OPPONENT':'NONE',d.reason||source,source);}catch(e){finishDebate('NONE','The debate ended, but the referee could not determine a winner: '+e.message,source);}}
$('endDebate').addEventListener('click',()=>{if(!state.started)return;requestFinalVerdict('You chose to end the debate.');});
$('levelSelect').addEventListener('change',()=>state.level=$('levelSelect').value);
$('sideSelect').addEventListener('change',()=>{state.side=$('sideSelect').value;updateSideOptions();});
$('timerSelect').addEventListener('change',()=>{state.timerSeconds=Number($('timerSelect').value)*60;$('timerDisplay').textContent=state.timerSeconds?$('timerSelect').value+' minute timer selected':'No timer selected';});
function stopTimer(){if(state.timerHandle){clearInterval(state.timerHandle);state.timerHandle=null;}}
function startTimer(){stopTimer();if(!state.timerSeconds){$('timerDisplay').textContent='No timer';return;}let left=state.timerSeconds;const tick=()=>{const m=Math.floor(left/60),s=left%60;$('timerDisplay').textContent='Time left: '+m+':'+String(s).padStart(2,'0');if(left<=0){stopTimer();requestFinalVerdict('The timer expired.');}left--;};tick();state.timerHandle=setInterval(tick,1000);}
const voiceStyles={aetheris:[0.82,0.94],nyxara:[1.18,1.02],seren:[1.04,0.88],voltrix:[1.32,1.12],elyndra:[1.12,0.96],obsidian:[0.72,0.9]};
function speakRival(txt){if(!state.voiceEnabled||!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const v=voiceStyles[state.character]||voiceStyles.aetheris;u.pitch=v[0];u.rate=v[1];u.volume=0.9;window.speechSynthesis.speak(u);}
$('voiceToggle').addEventListener('click',()=>{state.voiceEnabled=!state.voiceEnabled;$('voiceToggle').textContent=state.voiceEnabled?'🔊 AI voice on':'🔇 AI voice off';$('voiceToggle').setAttribute('aria-pressed',String(state.voiceEnabled));if(!state.voiceEnabled&&window.speechSynthesis)window.speechSynthesis.cancel();});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SpeechRecognition){$('micBtn').disabled=true;$('micBtn').title='Voice input is not supported in this browser. Try Chrome.';}
else{state.recognition=new SpeechRecognition();state.recognition.lang='en-IN';state.recognition.interimResults=true;state.recognition.continuous=true;state.recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text+=e.results[i][0].transcript+' ';if(text){const el=$('argument');el.value=(el.value?el.value.trimEnd()+' ':'')+text.trim();$('counter').textContent=el.value.length+' / 1,400';}};state.recognition.onerror=e=>{if(e.error!=='no-speech')toast('Microphone: '+e.error);};state.recognition.onend=()=>{$('micBtn').textContent='🎙 Speak';$('micBtn').setAttribute('aria-pressed','false');};$('micBtn').addEventListener('click',()=>{if($('micBtn').getAttribute('aria-pressed')==='true'){state.recognition.stop();return;}try{state.recognition.start();$('micBtn').textContent='⏹ Stop mic';$('micBtn').setAttribute('aria-pressed','true');}catch(e){toast('Microphone is already active or unavailable.');}}); }
function addBubble(who,txt,type){
 const n=document.createElement('div');n.className='bubble '+type;const s=document.createElement('span');s.className='speaker';s.textContent=who;const t=document.createElement('div');t.textContent=txt;n.append(s,t);$('messages').append(n);$('messages').scrollTop=$('messages').scrollHeight;
}
$('begin').addEventListener('click',async()=>{
 state.character=$('rivalSelect').value;state.topic=$('topicSelect').value;state.level=$('levelSelect').value;state.side=$('sideSelect').value;state.history=[];state.pendingFinish=null;state.playerScore=0;state.opponentScore=0;state.rounds=0;state.roundResults=[];updateScoreboard();state.started=true;$('send').disabled=true;$('begin').disabled=true;stopTimer();
 $('messages').replaceChildren();const rival=rivals.find(x=>x.id===state.character),positions=getPositionLabels();
 addBubble(rival.name+' · '+rival.role.toUpperCase()+' · OPENING CASE','Preparing opening argument…','ai');
 $('feedback').classList.remove('show');$('endDebate').disabled=false;
 try{const response=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({character:state.character,topic:state.topic,customTopic:state.customTopic,side:state.side,difficulty:state.level,history:[],openingOnly:true})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not start the debate.');$('messages').replaceChildren();addBubble(rival.name+' · '+rival.role+' · DEFENDING '+positions.opponent.toUpperCase(),data.reply,'ai');state.history.push({speaker:'opponent',text:data.reply});speakRival(data.reply);startTimer();$('send').disabled=false;$('argument').focus();}
 catch(error){state.started=false;$('endDebate').disabled=true;toast(error.message||'Could not start the debate.');}
 finally{$('begin').disabled=false;}
});
$('argument').addEventListener('input',()=>$('counter').textContent=$('argument').value.length+' / 1,400');
async function send(){
 if(state.busy)return;if(!state.started){toast('Press Begin Debate first.');return;}
 const argument=$('argument').value.trim();if(argument.length<8){toast('Add a little more detail to your argument.');return;}
 state.busy=true;$('send').disabled=true;$('send').textContent='THINKING…';addBubble('YOU',argument,'user');state.history.push({speaker:'player',text:argument});$('argument').value='';$('counter').textContent='0 / 1,400';
 const wait=document.createElement('div');wait.className='bubble ai';wait.textContent='Your rival is considering the argument…';$('messages').append(wait);
 try{
  const r=await fetch('/api/debate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({character:state.character,topic:state.topic,customTopic:state.customTopic,side:state.side,difficulty:state.level,argument,history:state.history.slice(-8,-1),priorRoundResults:state.roundResults})});
  const d=await r.json();wait.remove();if(!r.ok)throw new Error(d.error||'AI opponent unavailable');
  const reply=String(d.reply||'').trim();addBubble((d.character||'RIVAL')+' · DEFENDING '+String(d.opponentPosition||'THEIR SIDE').toUpperCase(),reply,'ai');speakRival(reply);state.history.push({speaker:'opponent',text:reply});
  state.turns++;$('feedback').textContent='✦ COACH TIP · '+(d.coachTip||'Support your next point with a specific example.');$('feedback').classList.add('show');
  state.rounds++;state.roundResults.push(d.roundWinner==='OPPONENT'?'OPPONENT':'PLAYER');let awarded='';if(state.roundResults.length>=2){const playerWins=state.roundResults.filter(x=>x==='PLAYER').length,opponentWins=state.roundResults.filter(x=>x==='OPPONENT').length;if(playerWins>opponentWins){state.playerScore++;awarded='PLAYER';state.xp+=10;$('feedback').textContent+=' · +10 XP — you won this scoring set!';}else if(opponentWins>playerWins){state.opponentScore++;awarded='OPPONENT';$('feedback').textContent+=' · No XP this time — the rival won this scoring set.';}else{awarded='TIE';$('feedback').textContent+=' · Even match-up — no point or XP this time.';}state.roundResults=[];}updateScoreboard();if(awarded==='TIE')$('feedback').textContent+=' · Referee: even match-up, no point this time.';else if(awarded)$('feedback').textContent+=' · Referee awards 1 point to '+(awarded==='PLAYER'?'you':'the rival')+' after reviewing two rounds.';
  if(d.verdict==='PLAYER'||d.verdict==='OPPONENT'){finishDebate(d.verdict,d.reason||'The referee has decided the winner.','The referee has declared a winner.');}
  else if(state.playerScore>=5||state.opponentScore>=5){state.pendingFinish='First to 5 points — the referee will announce the winner.';}
  $('topXp').textContent=state.xp+' XP';$('statXp').textContent=state.xp;$('statBattles').textContent=state.turns;loadLeaders();
 }catch(e){wait.remove();state.history.pop();$('argument').value=argument;const msg=/rate limit|429|temporarily unavailable|AI opponent unavailable/i.test(String(e.message||''))?'The debate arena is busy right now. Your argument is safe — please try again in a moment. No XP was awarded for this attempt.':'Your rival could not reply just now. Your argument is safe — please try again. No XP was awarded for this attempt.';$('feedback').textContent='⏳ '+msg;$('feedback').classList.add('show');toast('The debate arena is busy. Your argument has been saved for retry.');}
 finally{state.busy=false;$('send').disabled=!state.started;$('send').textContent='SEND ARGUMENT ↗';if(state.pendingFinish){const why=state.pendingFinish;state.pendingFinish=null;requestFinalVerdict(why);}}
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
 const body=$('leaders');
 body.innerHTML='<tr><td colspan="4">Loading the arena rankings…</td></tr>';
 let all=[];
 try{
  const r=await fetch('/api/leaderboard?refresh='+Date.now(),{cache:'no-store',credentials:'same-origin'});
  const d=await r.json();
  if(!r.ok)throw new Error(d.error||'Leaderboard request failed (HTTP '+r.status+').');
  if(!Array.isArray(d.leaders))throw new Error('Leaderboard response did not contain a players list.');
  all=d.leaders.slice().sort((a,b)=>(Number(b.xp)||0)-(Number(a.xp)||0)||String(a.username||'').localeCompare(String(b.username||'')));
 }catch(e){
  body.innerHTML='<tr><td colspan="4">Could not load leaderboard: '+esc(e.message||'Please refresh and try again.')+'</td></tr>';
  return;
 }
 const league=String(state.leagueFilter||'All');
 const rows=league.toLowerCase()==='all'?all:all.filter(p=>String(p.league||getLeague(p.xp)).toLowerCase()===league.toLowerCase());
 if(!rows.length){
  body.innerHTML='<tr><td colspan="4">No players in this league yet. Be the first to climb!</td></tr>';
 }else{
  body.replaceChildren(...rows.map((p,i)=>{
   const tr=document.createElement('tr');
   const rank=Number(p.rank)||i+1;
   const xp=Number(p.xp)||0;
   const leagueName=String(p.league||getLeague(xp));
   const pic='<img class="leader-avatar" src="'+esc(p.avatar_url||avatarPath(p.avatar_choice))+'" alt="">';
   tr.innerHTML='<td><b class="rank-number">#'+rank+'</b></td><td><div class="leader-player">'+pic+'<span><b>'+esc(p.display_name||'Debater')+'</b><small>@'+esc(p.username||'player')+'</small></span></div></td><td><span class="league-badge '+leagueName.toLowerCase()+'">'+esc(leagueName)+'</span></td><td><b>'+xp.toLocaleString()+'</b> XP</td>';
   return tr;
  }));
 }
 const username=state.profile&&state.profile.username;
 const me=all.find(p=>username&&p.username===username);
 if(me){
  const xp=Number(me.xp)||0,turns=Number(me.turns)||0;
  $('statRank').textContent='#'+me.rank;
  $('statLeague').textContent=me.league||getLeague(xp);
  $('statXp').textContent=xp.toLocaleString();
  state.xp=xp;state.turns=turns;
  $('topXp').textContent=xp.toLocaleString()+' XP';
  $('statBattles').textContent=turns;
  updateLeagueProgress(xp);
 }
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