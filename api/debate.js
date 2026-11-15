import { ai, db } from 'hatchable';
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
  const result=await ai.generateText({purpose:'voxora-debate-turn',model:'gpt',system,prompt:`Previous turns:\n${history.map(t=>(t.speaker==='player'?'PLAYER':r.name.toUpperCase())+': '+t.text).join('\n')}\n\nPLAYER'S ARGUMENT:\n${b.argument.trim()}\n\nRespond as ${r.name}.`,maxTokens:420,signal:AbortSignal.timeout(45000)});
  if(!result.text||result.finishReason==='length') return res.status(502).json({error:'The rival could not finish that reply. Try again.'});
  await db.query('INSERT INTO voxora_debates(user_id,opponent_id,topic_id,turns) VALUES($1,$2,$3,1)',[req.user.id,b.character,b.topic]);
  await db.query("INSERT INTO voxora_activity(user_id,event_type,detail) VALUES($1,'debate','Debated '+$2+' on '+$3)",[req.user.id,r.name,b.topic]);
  return res.json({reply:result.text,character:r.name});
 }catch(e){console.error('VOXORA AI error',e&&e.message);const msg=String(e&&e.message||'');if(/invalid_api_key|Incorrect API key|401/i.test(msg))return res.status(503).json({error:'An OpenAI API key is configured, but OpenAI rejected it. The owner should check that the key is copied correctly, active, and belongs to the intended OpenAI project.'});if(/insufficient_quota|credit_balance_exhausted|no credits remaining|quota/i.test(msg))return res.status(503).json({error:'VOXORA is connected to OpenAI GPT, but the API account has no credits remaining. The owner must add credits in OpenAI API Billing.'});if(/API key|provider|credential/i.test(msg))return res.status(503).json({error:'VOXORA needs an OpenAI API key. The owner can add one securely in Hatchable Project Settings → AI keys.'});return res.status(502).json({error:'Your rival could not respond just now. Please try again.'});}
}