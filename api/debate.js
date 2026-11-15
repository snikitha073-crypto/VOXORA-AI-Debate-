import { ai } from 'hatchable';

export const methods = ['POST'];
export const access = 'public';

const characters = {
  kira: { name: 'Kira', style: 'calm, strategic, precise, and quietly confident' },
  ren: { name: 'Ren', style: 'energetic, witty, bold, and playful' },
  aya: { name: 'Aya', style: 'curious, empathetic, thoughtful, and imaginative' }
};
const topics = {
  school: 'Should schools replace traditional exams with project-based assessment?',
  ai: 'Will artificial intelligence make human creativity stronger or weaker?',
  heroes: 'Are superheroes better role models than ordinary people?',
  future: 'Should humans build cities on other planets?'
};

export default async function (req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const body = req.body || {};
  const character = characters[body.character];
  const topic = topics[body.topic];
  const difficulty = ['easy', 'normal', 'hard'].includes(body.difficulty) ? body.difficulty : 'normal';
  if (!character || !topic) return res.status(400).json({ error: 'Choose a valid character and topic.' });
  if (typeof body.argument !== 'string' || body.argument.trim().length < 8 || body.argument.length > 1400) {
    return res.status(400).json({ error: 'Your argument must be between 8 and 1,400 characters.' });
  }
  const history = Array.isArray(body.history) ? body.history.slice(-6).map(turn => ({
    speaker: turn && turn.speaker === 'opponent' ? 'opponent' : 'player',
    text: String(turn && turn.text || '').slice(0, 1000)
  })) : [];
  const system = `You are ${character.name}, an original anime-inspired debate rival. Personality: ${character.style}.
Debate topic: ${topic}
Difficulty: ${difficulty}. Easy = supportive and accessible; normal = balanced; hard = rigorous and challenging.
Respond to the player's latest argument in 90-150 words. Start with a short in-character response, directly address their strongest point, identify one weakness or assumption respectfully, then make one clear counterargument and finish with one question that challenges them. On a new final line, write exactly 'COACH TIP: ' followed by one short, practical suggestion to strengthen the player's next argument.
Keep this suitable for teens. Be respectful, never insulting, discriminatory, sexually suggestive, threatening, or violent. Do not encourage self-harm or dangerous acts. Do not ask for or repeat personal information. Do not claim invented statistics or sources are facts. If evidence is mentioned, encourage checking reliable sources. Stay focused on ideas, not the person. You are a debate opponent, not a real person.`;
  try {
    const result = await ai.generateText({
      purpose: 'voxora-debate-turn',
      // Let the account's configured default AI provider handle the request.
      system,
      prompt: `Debate history (oldest first):\n${history.map(t => (t.speaker === 'player' ? 'PLAYER' : character.name.toUpperCase()) + ': ' + t.text).join('\n')}\n\nPLAYER'S LATEST ARGUMENT:\n${body.argument.trim()}\n\nReply as ${character.name}.`,
      maxTokens: 450,
      signal: AbortSignal.timeout(45000)
    });
    if (!result.text || result.finishReason === 'length') return res.status(502).json({ error: 'The opponent could not finish that reply. Please try again.' });
    return res.json({ reply: result.text, character: character.name });
  } catch (error) {
    console.error('VOXORA debate error', error && error.message);
    return res.status(502).json({ error: 'The AI arena is taking a breather. Please try again in a moment.' });
  }
}