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
const topics={school:'Should schools replace traditional exams with project-based assessment?',ai:'Will artificial intelligence make human creativity stronger or weaker?',heroes:'Are superheroes better role models than ordinary people?',future:'Should humans build cities on other planets?',games:'Do video games teach useful real-world skills?',environment:'Should cities prioritise public transport over private cars?'};
export default async function(req,res){
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed.'});
 const b=req.body||{},r=rivals[b.character],topic=topics[b.topic];
 if(!r||!topic) return res.status(400).json({error:'Choose a valid rival and topic.'});
 if(typeof b.argument!=='string'||b.argument.trim().length<8||b.argument.length>1400) return res.status(400).json({error:'Your argument must be between 8 and 1,400 characters.'});
 const difficulty=['easy','normal','hard'].includes(b.difficulty)?b.difficulty:'normal';
 const history=Array.isArray(b.history)?b.history.slice(-8).map(t=>({speaker:t&&t.speaker==='opponent'?'opponent':'player',text:String(t&&t.text||'').slice(0,900)})):[];
 const system=`You are ${r.name}, an original fantasy anime debate rival known as ${r.role}. Personality: ${r.style}.
Debate question: ${topic}
Difficulty: ${difficulty}. Easy is welcoming; normal is balanced; hard is rigorous. Stay in character but keep language suitable for teens.
Reply in 70-120 words. Address the strongest point, point out one assumption or weakness respectfully, give one counterargument, and end with one challenging question. Add a final line exactly formatted "COACH TIP: " plus one practical suggestion for the player's next argument.
Never insult, threaten, discriminate, sexualise, or encourage dangerous acts. Do not ask for personal information. Never invent statistics or pretend sources are verified. Focus on ideas, respect the player, and do not claim to be human.`;
 try{
  const apiKey=await config.get('GROQ_API_KEY');
  const prompt=`Previous turns:
${history.map(t=>(t.speaker==='player'?'PLAYER':r.name.toUpperCase())+': '+t.text).join('\n')}

PLAYER'S ARGUMENT:
${b.argument.trim()}

Respond as ${r.name}.`;
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',
   headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:system},{role:'user',content:prompt}],max_tokens:1200,temperature:0.7}),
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
  const reply=data.choices?.[0]?.message?.content?.trim();
  if(!reply||data.choices?.[0]?.finish_reason==='length')return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  await db.query('INSERT INTO voxora_debates(user_id,opponent_id,topic_id,turns) VALUES($1,$2,$3,1)',[req.user.id,b.character,b.topic]);
  await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'debate','Debated ' || $2::text || ' on ' || $3::text)",[req.user.id,r.name,b.topic]);
  return res.json({reply,character:r.name});
 }catch(e){
  console.error('VOXORA Groq error',e&&e.message);
  if(/GROQ_API_KEY|setup|required secret/i.test(String(e&&e.message||'')))return res.status(503).json({error:'VOXORA needs its Groq API key. Add GROQ_API_KEY in the Hatchable Setup tab.'});
  return res.status(502).json({error:'Your rival could not respond just now. Please try again.'});
 }
}