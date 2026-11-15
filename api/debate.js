import { config, db } from 'hatchable';
export const methods=['POST'];
export const access='user';
const rivals={
 aetheris:{name:'Aetheris',role:'The Strategist',style:'patient, tactical, anticipates consequences, builds structured arguments'},
 nyxara:{name:'Nyxara',role:'The Skeptic',style:'questions assumptions, searches for contradictions, demands clarity and evidence'},
 seren:{name:'Seren',role:'The Calm Mind',style:'balanced, empathetic, measured, explores nuance and multiple perspectives'},
 voltrix:{name:'Voltrix',role:'The Provoker',style:'bold, witty, energetic, challenges comfort zones without insulting the player'},
 elyndra:{name:'Elyndra',role:'The Scholar',style:'curious, evidence-minded, explains context and asks precise questions'},
 obsidian:{name:'Obsidian',role:'The Paradox',style:'advanced, unpredictable, explores counterfactuals, edge cases and hidden assumptions'}
};
const topics={school:'Should schools replace traditional exams with project-based assessment?',ai:'Will AI help people or make life harder?',heroes:'Are superheroes better role models than ordinary people?',future:'Should humans live on other planets?',games:'Do video games teach useful real-world skills?',environment:'Should cities have more parks or more shopping malls?',books:'Are printed books better than tablets for learning?',uniforms:'Should schools have uniforms?',homework:'Should students get less homework?',online:'Is online learning better than classroom learning?',pets:'Are pets good for every family?',sports:'Are team sports better than individual sports?',music:'Is listening to music while studying helpful?',social:'Does social media bring people closer or push them apart?',electric:'Are electric cars better than petrol cars?',city:'Is city life better than village life?',breaks:'Should schools have longer breaks?',canteen:'Should school canteens serve only healthy food?',travel:'Is travelling better than staying home during holidays?',ebooks:'Are e-books better than paper books?',group:'Is group study better than studying alone?',uniforms2:'Should students choose what they wear to school?',space:'Should we spend more money exploring space?'};
export default async function(req,res){
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed.'});
 const b=req.body||{},r=rivals[b.character],topic=(typeof b.customTopic==='string'&&b.customTopic.trim().length>=8&&b.customTopic.trim().length<=180)?b.customTopic.trim():topics[b.topic];
 if(!r||!topic) return res.status(400).json({error:'Choose a valid rival and topic.'});
 if(typeof b.argument!=='string'||b.argument.trim().length<8||b.argument.length>1400) return res.status(400).json({error:'Your argument must be between 8 and 1,400 characters.'});
 const difficulty=['easy','normal','hard'].includes(b.difficulty)?b.difficulty:'normal';
 const playerSide=b.side==='against'?'AGAINST':'FOR';
 const aiSide=playerSide==='FOR'?'AGAINST':'FOR';
 const history=Array.isArray(b.history)?b.history.slice(-8).map(t=>({speaker:t&&t.speaker==='opponent'?'opponent':'player',text:String(t&&t.text||'').slice(0,900)})):[];
 const system=`You are ${r.name}, an original fantasy anime debate rival known as ${r.role}. Personality: ${r.style}.
Debate motion: ${topic}\nPlayer position: ${playerSide}. You must argue the opposite position: ${aiSide}. Clearly identify your side and never defend the player's chosen side.
Difficulty: ${difficulty}. Easy is welcoming; normal is balanced; hard is rigorous. Stay in character but keep language suitable for teens.
Use simple, everyday English. Understand casual messages and Gen Z slang such as bro, wow, oh yeah, no cap, fr, bet, lowkey and ngl; interpret them naturally from context instead of treating them as a formal argument or asking the player to rewrite. If a message is only a reaction (for example 'wow' or 'oh yeah'), respond naturally and ask one friendly follow-up. Avoid difficult vocabulary, long sentences, academic language and excessive formality. Keep replies warm, clear and interesting, like a smart friend. Reply in 45-80 words. Address the strongest point simply, give one fair counterpoint, and end with one easy question. You are also the fair referee: after considering the full exchange history, decide whether either side has clearly won. Do not declare a winner just because one side made a single good point. Require at least two completed exchanges before a win can be declared. Use CONTINUE unless one side has clearly established the stronger case through reasoning, relevance, examples and responses to counterarguments. Return ONLY valid JSON with exactly these keys: reply (string, your spoken debate response only), coachTip (string, one practical suggestion), verdict (one of CONTINUE, PLAYER, OPPONENT), reason (short teen-friendly explanation). PLAYER means the user won; OPPONENT means you won. Never declare a tie as a win. Return only the structured fields and do not add a separate coach-tip line. "COACH TIP: " plus one practical suggestion for the player's next argument.
Never insult, threaten, discriminate, sexualise, or encourage dangerous acts. Do not ask for personal information. Never invent statistics or pretend sources are verified. Focus on ideas, respect the player, and do not claim to be human.`;
 try{
  const apiKey=await config.get('GROQ_API_KEY');
  const prompt=`Previous turns:
${history.map(t=>(t.speaker==='player'?'PLAYER':r.name.toUpperCase())+': '+t.text).join('\n')}

PLAYER'S ARGUMENT:
${b.argument.trim()}

${b.judgeOnly?'Act only as a neutral debate referee. Review the previous turns and announce the fairest winner in the verdict and reason fields. Keep reply as a short closing summary.':'Respond as '+r.name+'.'}`;
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',
   headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:system},{role:'user',content:prompt}],max_tokens:1200,temperature:0.7,response_format:{type:'json_object'}}),
   signal:AbortSignal.timeout(45000)
  });
  if(!response.ok){
   const detail=await response.text();
   console.error('VOXORA Groq error',response.status,detail.slice(0,500));
   if(response.status===401)return res.status(503).json({error:'The Groq API key was rejected. Please check the key in Hatchable Setup.'});
   if(response.status===429)return res.status(503).json({error:'Groq rate limit reached. Please wait a moment and try again.'});
   return res.status(502).json({error:'The AI rival service is temporarily unavailable. Please try again.'});
  }
  const data=await response.json();
  const raw=data.choices?.[0]?.message?.content?.trim();
  if(!raw||data.choices?.[0]?.finish_reason==='length')return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  let result;try{result=JSON.parse(raw);}catch(e){return res.status(502).json({error:'The debate referee could not score this exchange. Please try again.'});}
  const reply=String(result.reply||'').trim();
  const verdict=(!b.judgeOnly&&history.length<4)?'CONTINUE':(['CONTINUE','PLAYER','OPPONENT'].includes(result.verdict)?result.verdict:'CONTINUE');
  const coachTip=String(result.coachTip||'Support your next point with a specific example.').trim();
  const reason=String(result.reason||'Both sides are still making their case.').trim();
  if(!reply)return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  await db.query('INSERT INTO voxora_debates(user_id,opponent_id,topic_id,turns) VALUES($1,$2,$3,1)',[req.user.id,b.character,b.topic]);
  await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'debate','Debated ' || $2::text || ' on ' || $3::text)",[req.user.id,r.name,b.topic]);
  return res.json({reply,character:r.name,coachTip,verdict,reason});
 }catch(e){
  console.error('VOXORA Groq error',e&&e.message);
  if(/GROQ_API_KEY|setup|required secret/i.test(String(e&&e.message||'')))return res.status(503).json({error:'VOXORA needs its Groq API key. Add GROQ_API_KEY in the Hatchable Setup tab.'});
  return res.status(502).json({error:'Your rival could not respond just now. Please try again.'});
 }
}