const state = { character: 'kira', topic: 'school', difficulty: 'normal', history: [], turns: 0, xp: 0, busy: false };
const characters = {
  kira: { name: 'Kira', avatar: '🦊', style: 'The Strategist' },
  ren: { name: 'Ren', avatar: '🔥', style: 'The Spark' },
  aya: { name: 'Aya', avatar: '🌙', style: 'The Dreamer' }
};
const topics = {
  school: { name: 'School Reimagined', label: 'SCHOOL REIMAGINED', opening: 'Should schools replace traditional exams with project-based assessment?' },
  ai: { name: 'AI vs Human', label: 'AI VS HUMAN', opening: 'Will artificial intelligence make human creativity stronger or weaker?' },
  heroes: { name: 'Hero Debate', label: 'HERO DEBATE', opening: 'Are superheroes better role models than ordinary people?' },
  future: { name: 'Future Worlds', label: 'FUTURE WORLDS', opening: 'Should humans build cities on other planets?' }
};
const $ = id => document.getElementById(id);
function choose(group, selector, key, value) {
  document.querySelectorAll(selector).forEach(el => {
    const selected = el.dataset[key] === value;
    el.classList.toggle('selected', selected);
    if (el.classList.contains('character')) el.querySelector('.select-mark').textContent = selected ? '✓ SELECTED' : 'CHOOSE →';
  });
}
document.querySelectorAll('.character').forEach(el => el.addEventListener('click', () => {
  state.character = el.dataset.character; choose('characters','.character','character',state.character);
}));
document.querySelectorAll('.topic').forEach(el => el.addEventListener('click', () => {
  state.topic = el.dataset.topic; choose('topics','.topic','topic',state.topic);
}));
document.querySelectorAll('.choice').forEach(el => el.addEventListener('click', () => {
  state.difficulty = el.dataset.level; choose('difficulty','.choice','level',state.difficulty);
}));
function toast(message) {
  $('toast').textContent = message; $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 2600);
}
function bubble(speaker, text, type) {
  const node = document.createElement('div'); node.className = 'bubble ' + type;
  const label = document.createElement('span'); label.className = 'speaker'; label.textContent = speaker;
  const body = document.createElement('div'); body.textContent = text;
  node.append(label, body); $('messages').append(node); $('messages').scrollTop = $('messages').scrollHeight;
}
function start() {
  state.history = []; state.turns = 0; state.xp = 0;
  const c = characters[state.character], t = topics[state.topic];
  $('setup').classList.add('hidden'); $('arena').classList.add('active');
  $('topicPill').textContent = t.label; $('opponentAvatar').textContent = c.avatar;
  $('opponentName').textContent = c.name; $('opponentStyle').textContent = c.style + ' · ' + state.difficulty[0].toUpperCase()+state.difficulty.slice(1);
  $('messages').replaceChildren();
  bubble(c.name.toUpperCase() + ' · OPENING CHALLENGE', 'Welcome to the arena! Today’s question: ' + t.opening + ' Take a position and tell me why you believe it.', 'ai');
  $('feedback').classList.remove('show'); $('argument').value = ''; $('counter').textContent = '0 / 1,400 · Keep it about ideas, not people.';
  $('argument').focus();
}
$('start').addEventListener('click', start);
$('back').addEventListener('click', () => { $('arena').classList.remove('active'); $('setup').classList.remove('hidden'); });
$('argument').addEventListener('input', () => { $('counter').textContent = $('argument').value.length + ' / 1,400 · Keep it about ideas, not people.'; });
async function send() {
  if (state.busy) return;
  const argument = $('argument').value.trim();
  if (argument.length < 8) return toast('Add a little more detail to your argument.');
  if (argument.length > 1400) return toast('Please keep your argument under 1,400 characters.');
  state.busy = true; $('send').disabled = true; $('send').textContent = 'THINKING…';
  bubble('YOU', argument, 'user');
  state.history.push({ speaker: 'player', text: argument });
  $('argument').value = ''; $('counter').textContent = '0 / 1,400 · Keep it about ideas, not people.';
  const waiting = document.createElement('div'); waiting.className = 'bubble ai'; waiting.textContent = characters[state.character].name + ' is thinking…'; $('messages').append(waiting);
  try {
    const response = await fetch('/api/debate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character: state.character, topic: state.topic, difficulty: state.difficulty, argument, history: state.history.slice(-7, -1) })
    });
    const data = await response.json();
    waiting.remove();
    if (!response.ok) throw new Error(data.error || 'The arena is unavailable right now.');
    const split = String(data.reply || '').split(/COACH TIP:/i);
    const reply = split[0].trim();
    const tip = split[1] ? split[1].trim() : 'Try supporting your next point with a specific example.';
    bubble(characters[state.character].name.toUpperCase(), reply, 'ai');
    state.history.push({ speaker: 'opponent', text: reply });
    state.turns++; state.xp = Math.min(50, state.turns * 10);
    $('feedback').textContent = '✦ COACH TIP · ' + tip + '   |   ARENA XP: ' + state.xp + ' / 50';
    $('feedback').classList.add('show');
    const xp = document.querySelector('.xp strong'); xp.textContent = '✦ ' + state.xp + ' XP EARNED';
    document.querySelector('.xp small').textContent = state.turns >= 5 ? 'Great work — first milestone complete!' : (5-state.turns) + ' more turns to complete your first 50 XP milestone.';
  } catch (error) {
    waiting.remove(); toast(error.message || 'Something went wrong. Please try again.');
    state.history.pop();
    $('argument').value = argument;
  } finally {
    state.busy = false; $('send').disabled = false; $('send').textContent = 'SEND ARGUMENT ↗'; $('argument').focus();
  }
}
$('send').addEventListener('click', send);
$('argument').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });