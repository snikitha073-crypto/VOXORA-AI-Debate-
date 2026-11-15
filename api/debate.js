import { config, db } from 'hatchable';
export const methods=['POST'];
export const access='user';
const rivals={
 aetheris:{name:'Aetheris',role:'The Strategist',style:'structured, tactical, anticipates consequences and builds a logical case'},
 nyxara:{name:'Nyxara',role:'The Skeptic',style:'relentlessly questions assumptions, exposes contradictions and demands evidence'},
 seren:{name:'Seren',role:'The Calm Mind',style:'measured but firm, tests evidence and identifies weaknesses without losing composure'},
 voltrix:{name:'Voltrix',role:'The Provoker',style:'bold, direct, energetic and sharp; presses weak logic hard without insulting the player'},
 elyndra:{name:'Elyndra',role:'The Scholar',style:'evidence-focused, precise, analytical and demanding about unsupported claims'},
 obsidian:{name:'Obsidian',role:'The Paradox',style:'advanced, unpredictable, tests edge cases, assumptions and hidden consequences'}
};
const topics={
 school:'Should schools replace traditional exams with project-based assessment?',
 ai:'Will AI help people or make life harder?',heroes:'Are superheroes better role models than ordinary people?',
 future:'Should humans live on other planets?',games:'Do video games teach useful real-world skills?',
 environment:'Should cities have more parks or more shopping malls?',books:'Are printed books better than tablets for learning?',
 uniforms:'Should schools have uniforms?',homework:'Should students get less homework?',
 online:'Is online learning better than classroom learning?',pets:'Are pets good for every family?',
 sports:'Are team sports better than individual sports?',music:'Is listening to music while studying helpful?',
 social:'Does social media bring people closer or push them apart?',electric:'Are electric cars better than petrol cars?',
 city:'Is city life better than village life?',breaks:'Should schools have longer breaks?',
 canteen:'Should school canteens serve only healthy food?',travel:'Is travelling better than staying home during holidays?',
 ebooks:'Are e-books better than paper books?',group:'Is group study better than studying alone?',
 space:'Should we spend more money exploring space?'
};
const paired={
 ai:['AI','Human creativity'],books:['Printed books','Tablets'],online:['Online learning','Classroom learning'],
 sports:['Team sports','Individual sports'],music:['Listening to music','Studying in silence'],
 electric:['Electric cars','Petrol cars'],city:['City life','Village life'],travel:['Travelling','Staying home'],
 ebooks:['E-books','Paper books'],group:['Group study','Studying alone'],homework:['More homework','Less homework'],pets:['Having pets','Not having pets'],social:['Social media is good','Social media is bad'],heroes:['Superheroes','Ordinary people'],games:['Gaming','Learning'],environment:['More parks','More shopping malls']
};
export default async function(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 const b=req.body||{},r=rivals[b.character];
 const custom=typeof b.customTopic==='string'&&b.customTopic.trim().length>=8&&b.customTopic.trim().length<=180?b.customTopic.trim():'';
 const topic=custom||topics[b.topic];
 if(!r||!topic)return res.status(400).json({error:'Choose a valid rival and topic.'});
 const opening=b.openingOnly===true,judge=b.judgeOnly===true;
 if(!opening&&!judge&&(typeof b.argument!=='string'||b.argument.trim().length<8||b.argument.length>1400))
  return res.status(400).json({error:'Your argument must be between 8 and 1,400 characters.'});
 const difficulty=['easy','normal','hard'].includes(b.difficulty)?b.difficulty:'normal';
 const choices=!custom?paired[b.topic]:null;
 const playerSide=b.side==='against'?'AGAINST':'FOR';
 const playerPosition=choices?(b.side==='against'?choices[1]:choices[0]):(playerSide==='FOR'?'FOR THE MOTION':'AGAINST THE MOTION');
 const opponentPosition=choices?(b.side==='against'?choices[0]:choices[1]):(playerSide==='FOR'?'AGAINST THE MOTION':'FOR THE MOTION');
 const history=Array.isArray(b.history)?b.history.slice(-80).map(t=>({speaker:t&&t.speaker==='opponent'?'opponent':'player',text:String(t&&t.text||'').slice(0,900)})):[];
 const completedPlayerTurns=history.filter(t=>t.speaker==='player').length+(opening||judge?0:1);
 const system=`You are ${r.name}, an original fantasy anime debate opponent. Your role is ${r.role}. Your debate style: ${r.style}.
MOTION: ${topic}
YOUR FIXED SIDE: ${opponentPosition}.
PLAYER'S FIXED SIDE: ${playerPosition}.
These positions are absolute for the entire debate. You MUST defend YOUR FIXED SIDE in every response. Never switch sides, agree with the player's conclusion, or give arguments that help the player's side. You may acknowledge a narrow factual point only to explain why it does not defeat your case.
Be a tough, credible opponent: challenge weak reasoning, ask for evidence, identify unsupported assumptions, point out contradictions, use relevant examples, and directly rebut the player's strongest point. Do not make up facts, statistics, studies or quotations. If the player makes a strong point, respond honestly but keep defending your assigned side.
Difficulty: ${difficulty}. All difficulty levels must use simple everyday English for ages 13-19. Easy uses very clear basic words; normal adds stronger examples; hard challenges the logic but still uses short, simple sentences. Never use academic jargon or complicated vocabulary. Do not insult the player.
For ordinary turns, write only 25-45 words in simple everyday English suitable for ages 13-19. Use short sentences and familiar words. Avoid academic language, jargon, long explanations and complicated phrases. Make one clear rebuttal and one clear point for YOUR side. End with a short, strong statement. Never end an ordinary turn with a question or ask the player another question. Keep the debate moving. For openingOnly, introduce yourself by name and role, explicitly state "I am defending ${opponentPosition}", then give a confident opening case with 2 clear reasons and a challenge question. Do not ask the player to start first.
Coach tip MUST coach the PLAYER'S chosen side (${playerPosition}), never the opponent's side. It must be a practical next step for strengthening that exact position. Make it specific to the topic and the player's latest argument. Do not tell them to argue for your side.
You must separate your role as the debate opponent from your role as an impartial round referee. For EVERY ordinary exchange, compare both sides fairly and return a roundWinner assessment (PLAYER or OPPONENT) based on which argument is stronger. This is only an assessment for that exchange, NOT an immediate scoreboard point. The app groups two consecutive exchange assessments before awarding a single scoreboard point. Evaluate the actual content, not which side you personally defend. Give the PLAYER a point whenever their reasoning, relevance, examples/evidence, rebuttal or consistency is better; do not default to OPPONENT, and do not reward the rival merely for sounding confident. A weak or unsupported rival reply can lose the round. Compare both sides using the same standards: (1) clear claim and logical support, (2) relevant concrete examples/evidence, (3) direct response to the other side, (4) consistency and accuracy. Mark only which side made the stronger argument in this exchange; ties go to the side with more specific support, and if still equal mark PLAYER to avoid systematic opponent bias. The app, not you, combines two exchange assessments to decide whether a scoreboard point is earned. Return roundWinner explicitly as PLAYER or OPPONENT. A round point is not the overall match result: keep verdict CONTINUE during ordinary play regardless of score; NEVER end a match automatically. Only when judgeOnly is true, neutrally judge the complete debate and cumulative scoreboard, choosing PLAYER or OPPONENT. Never favour yourself because you are the AI.
For ordinary turns, include roundWinner in the JSON as PLAYER or OPPONENT to record which side made the stronger argument in this exchange. Do not describe this as a scoreboard point; the app awards a point only after comparing two consecutive exchanges. For judgeOnly, choose the overall winner. For every ordinary turn, roundWinner is REQUIRED and must be PLAYER or OPPONENT; never omit it. Return ONLY valid JSON with exactly five keys: reply, coachTip, roundWinner, verdict, reason. Use this schema: {"reply":"...","coachTip":"...","roundWinner":"PLAYER or OPPONENT","verdict":"CONTINUE, or PLAYER or OPPONENT only for judgeOnly","reason":"brief scoring explanation"}. {"reply":"...","coachTip":"...","verdict":"CONTINUE|PLAYER|OPPONENT","reason":"..."}.
`;
 try{
  const apiKey=await config.get('GROQ_API_KEY');
  const prompt=opening
   ?'Write your opening statement now. Start with your name and role, clearly state your fixed side, then make your opening case.'
   :judge
    ?'Act only as a neutral referee. Judge the full debate history and cumulative scoreboard: ${JSON.stringify(b.scoreboard||{})}. Give a concise final closing statement, not a question, explaining why the winner earned it, then choose the fairest overall verdict.'
    :`DEBATE SO FAR:\n${history.map(t=>(t.speaker==='player'?'PLAYER':r.name.toUpperCase())+': '+t.text).join('\n')}\n\nPLAYER'S LATEST ARGUMENT:\n${b.argument.trim()}\n\nRespond as ${r.name}, defending ${opponentPosition}. Coach the player to improve ${playerPosition}.`;
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:system},{role:'user',content:prompt}],max_tokens:1600,temperature:0.55,response_format:{type:'json_object'}}),
   signal:AbortSignal.timeout(45000)
  });
  if(!response.ok){
   const detail=await response.text();console.error('VOXORA Groq error',response.status,detail.slice(0,500));
   if(response.status===401)return res.status(503).json({error:'The Groq API key was rejected. Please check the key in Hatchable Setup.'});
   if(response.status===429)return res.status(503).json({error:'Groq rate limit reached. Please wait a moment and try again.'});
   return res.status(502).json({error:'The AI rival service is temporarily unavailable. Please try again.'});
  }
  const data=await response.json(),raw=data.choices?.[0]?.message?.content?.trim();
  if(!raw||data.choices?.[0]?.finish_reason==='length')return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  let result;try{result=JSON.parse(raw);}catch(e){return res.status(502).json({error:'The debate referee could not score this exchange. Please try again.'});}
  const reply=String(result.reply||'').trim();
  const enoughTurns=completedPlayerTurns>=2;
  const verdict=judge?(['PLAYER','OPPONENT'].includes(result.verdict)?result.verdict:(Number(b.scoreboard?.player||0)>=Number(b.scoreboard?.opponent||0)?'PLAYER':'OPPONENT'))
   :'CONTINUE';
  const roundWinner=judge?null:(result.roundWinner==='OPPONENT'?'OPPONENT':'PLAYER');
  const coachTip=String(result.coachTip||'Add a specific example that supports your chosen position.').trim();
  const reason=String(result.reason||'Both sides are still making their case.').trim();
  if(!reply)return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  if(!opening){
   const prior=Array.isArray(b.priorRoundResults)?b.priorRoundResults:[];
   const current=roundWinner==='OPPONENT'?'OPPONENT':'PLAYER';
   const playerWins=prior.filter(x=>x==='PLAYER').length+(current==='PLAYER'?1:0);
   const opponentWins=prior.filter(x=>x==='OPPONENT').length+(current==='OPPONENT'?1:0);
   if(prior.length>=1&&playerWins>opponentWins){
    await db.query('INSERT INTO voxora_debates(user_id,opponent_id,topic_id,turns) VALUES($1,$2,$3,1)',[req.user.id,b.character,b.topic]);
    await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'debate','Earned XP by winning a scoring set against ' || $2::text)",[req.user.id,r.name]);
   }
  }
  return res.json({reply,character:r.name,role:r.role,playerPosition,opponentPosition,coachTip,roundWinner,verdict,reason});
 }catch(e){
  console.error('VOXORA Groq error',e&&e.message);
  if(/GROQ_API_KEY|setup|required secret/i.test(String(e&&e.message||'')))return res.status(503).json({error:'VOXORA needs its Groq API key. Add GROQ_API_KEY in the Hatchable Setup tab.'});
  return res.status(502).json({error:'Your rival could not respond just now. Please try again.'});
 }
}