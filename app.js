/* The Examined Life · prototype
 * Plain JavaScript, no build step. Everything is stored in this browser (localStorage).
 * All "AI" behaviour is simulated: Wren uses scripted questions, related memories are found
 * by keyword overlap, and sparks are written from templates. Nothing leaves the device.
 */
(function () {
  'use strict';

  /* ---------- Constants ---------- */
  const STORE = 'examinedLife.v1';

  const CATS = {
    career:  { label: 'Career',          color: '#7FA7D9' },
    growth:  { label: 'Personal growth', color: '#8CBF88' },
    art:     { label: 'Art',             color: '#F0A15A' },
    moments: { label: 'Moments',         color: '#F5C842' },
    spark:   { label: 'Spark',           color: '#F08A24' }
  };
  const CAT_KEYS = ['career', 'growth', 'art', 'moments'];

  const REFLECT = {
    career:  ["What's the smallest next step you could take this week?", 'Which past project does this remind you of?'],
    growth:  ['When have you felt this way before?', 'What would you tell a friend in the same spot?'],
    art:     ['What if this scene happened somewhere unexpected?', 'Which real memory could add a detail to it?'],
    moments: ['What made this moment stick with you?', 'Who would you want to share it with?']
  };

  const DAYS = ['Studying', 'Working', 'Making things', 'Doing art', 'Having fun', 'Caring for others', 'Researching', 'Something else'];
  const CURIOUS = ['Design', 'Technology', 'Psychology', 'Art and film', 'Relationships', 'Nature', 'Science', 'Music', 'Writing', 'My future'];
  /* Eight types of imagination (Murray & Hunter model), in plain words */
  const PURPOSE = [
    { id: 'effectuative', label: 'Combining ideas', desc: 'Mix things I already know into new concepts.', type: 'Effectuative', cat: 'career' },
    { id: 'constructive', label: 'Planning and problem-solving', desc: 'Think step by step to solve problems, build models or test ideas.', type: 'Intellectual / Constructive', cat: 'career' },
    { id: 'fantasy', label: 'Stories, art and fantasy', desc: 'Create original stories, art or scenes from scratch.', type: 'Imaginative fantasy', cat: 'art' },
    { id: 'empathy', label: "Other people's perspectives", desc: "Step into someone else's shoes to understand how they feel.", type: 'Empathy', cat: 'growth' },
    { id: 'strategic', label: 'My future and choices', desc: 'Picture what could happen, spot opportunities and weigh options.', type: 'Strategic', cat: 'career' },
    { id: 'emotional', label: 'Feelings and moods', desc: 'Explore, shape or understand emotions.', type: 'Emotional', cat: 'growth' },
    { id: 'dreams', label: 'Dreams', desc: 'Make sense of images, feelings and stories from my dreams.', type: 'Dreams', cat: 'art' },
    { id: 'memory', label: 'Remembering the past', desc: 'Recall moments and fill in the details.', type: 'Memory reconstruction', cat: 'moments' }
  ];
  /* Which part of the sky a curiosity belongs to (used for the core memory default) */
  const CURIOUS_CAT = { design: 'career', technology: 'career', science: 'career', 'my future': 'career', psychology: 'growth', relationships: 'growth', 'art and film': 'art', music: 'art', writing: 'art', nature: 'moments' };
  const DEPTHS = [
    { id: 'dip',  name: 'Dip a toe', desc: 'One small question at a time, simplest words.' },
    { id: 'wade', name: 'Wade in', desc: 'Guided questions plus three ways of looking.', tag: 'suggested' },
    { id: 'dive', name: 'Dive deep', desc: 'All five ways of looking, the full sky map, sources everywhere.' }
  ];
  const CONTEXTS = ['After a shower', 'After a conversation', 'End of the day', 'Other'];
  const FEELINGS = ['joyful', 'curious', 'proud', 'calm', 'inspired', 'grateful', 'nervous', 'sad'];
  const CUES = [
    { text: 'A time it went the opposite way', lens: 'Opposites' },
    { text: 'The earliest time you remember this', lens: 'Roots' },
    { text: 'Someone who showed you something about it', lens: 'Neighbors' }
  ];
  const LENSES = {
    neighbors: { name: 'Neighbors', hint: 'Memories close to your question' },
    opposites: { name: 'Opposites', hint: 'Memories that push back or come from elsewhere' },
    feelings:  { name: 'Feelings',  hint: 'Moments that carried strong feelings' },
    roots:     { name: 'Roots',     hint: 'Where this idea first came from' },
    howtos:    { name: 'How-tos',   hint: "Ways you've done something like this before" }
  };

  /* A small curated "wider world" library (offline placeholder for trusted sources). */
  const LIBRARY = [
    { title: 'Informational interviews', text: 'Short, friendly conversations with people in a field you are curious about. Ask what they wish they had known earlier.', source: 'Curated library · career guides', tags: 'career job master program school application network linkedin alumni interview future' },
    { title: 'Prototype early', text: 'Make a rough version in an hour before polishing. Early feedback saves time and shows what matters.', source: 'Curated library · design methods', tags: 'design robot website project build make prototype app product idea' },
    { title: 'The pause before reacting', text: 'Taking one breath before replying can turn impatience into curiosity.', source: 'Curated library · wellbeing', tags: 'impatient impatience patience anger conflict frustrated rush reaction' },
    { title: 'Seeing it from their side', text: 'Retell a moment from the other person\'s point of view, in their words. It often changes what you notice.', source: 'Curated library · psychology of empathy', tags: 'friend relationship empathy conflict family partner feel together people' },
    { title: 'Opening a scene', text: 'Many films open on one small, specific image before revealing the bigger story.', source: 'Curated library · film craft', tags: 'movie film scene story novel art cinema night character' },
    { title: 'What a character wants', text: 'A character comes alive once we know what they want and what stands in the way.', source: 'Curated library · writing craft', tags: 'novel story character writing art book plot' },
    { title: 'Let it incubate', text: 'Stepping away from a problem for a while often helps new ideas surface.', source: 'Curated library · creativity research', tags: 'stuck idea creative problem break rest think' },
    { title: 'Portfolio as a story', text: 'Show each project as a short story: the problem, what you tried, and what changed.', source: 'Curated library · design careers', tags: 'website portfolio project design career personal resume' },
    { title: 'Noticing practice', text: 'Spend five minutes outside naming small details: sounds, colors, textures. It feeds later imagination.', source: 'Curated library · creativity practices', tags: 'nature notice walk sea ocean animal night sky outside' },
    { title: 'Learning by teaching', text: 'Explaining an idea to someone else reveals what you still do not understand.', source: 'Curated library · learning science', tags: 'school study learn class teach explain' },
    { title: 'Small experiments', text: 'Turn a big decision into a one-week experiment you can learn from.', source: 'Curated library · decision making', tags: 'decision future choice plan try career motivation' },
    { title: 'What motivates you', text: 'Notice which tasks make you lose track of time. They point to what you value.', source: 'Curated library · psychology', tags: 'motivation motivate value purpose growth personality self' }
  ];

  const STOP = new Set(('a an the and or but if then so to of in on at for with from by about into over after before again is are was were be been being am do does did have has had i me my mine we our you your he she it its they them their this that these those what which who whom how why when where there here not no yes can could should would will just very really maybe also as up out than too more most some any each every one two today day thing things like get got make made want feel felt think new'.split(' ')));

  const DEMO = [
    { cat: 'career', title: 'Robot head tilt', text: 'How should my robot greet people? Maybe it tilts its head first, like a curious pet.', ctx: 'After a shower', days: 9 },
    { cat: 'career', title: "Master's programs", text: "Which master's programs fit me? Maybe ones that mix design and psychology.", ctx: 'After a shower', days: 8 },
    { cat: 'career', title: 'LinkedIn tip', text: "My friend found resources by networking on LinkedIn. I should try it for my master's applications.", ctx: 'After a conversation', inspired: 'A talk with a friend', days: 7 },
    { cat: 'career', title: 'Personal website', text: 'How should my personal website feel? Maybe a starry night theme with each project as a constellation.', ctx: 'After a shower', days: 6 },
    { cat: 'growth', title: 'Why impatient?', text: 'Noticed my impatience again today. Where does it come from, and when does it hurt my work or friendships?', ctx: 'After a shower', days: 5, feeling: 'nervous', strength: 3 },
    { cat: 'moments', title: 'Sea lions, night', text: 'Went to see sea lions at night with my friend, then ate cheesecake together in the car. So happy.', ctx: 'End of the day', who: 'my friend', feeling: 'joyful', strength: 5, days: 4 },
    { cat: 'art', title: 'Night scene idea', text: 'A movie scene: two friends in a parked car at night, sea lions barking somewhere in the dark.', ctx: 'After a shower', days: 3 },
    { cat: 'growth', title: 'What motivates me', text: 'Thinking about what really motivates me: making things people can touch and use.', ctx: 'After a shower', days: 2, feeling: 'inspired', strength: 4 }
  ];

  /* ---------- State ---------- */
  function fresh() {
    return {
      onboarded: false,
      profile: { name: '', days: [], daysOther: '', curious: [], purposes: [], depth: 'wade', roots: '' },
      settings: { wren: true },
      memories: [],
      sessionStart: Date.now()
    };
  }
  function load() {
    try { const raw = localStorage.getItem(STORE); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage unavailable: keep working in memory */ }
  }

  let S = load() || fresh();
  if (!Array.isArray(S.profile.days)) S.profile.days = S.profile.days ? [S.profile.days] : [];
  if (!Array.isArray(S.profile.purposes)) S.profile.purposes = [];
  const U = { screen: S.onboarded ? 'home' : 'welcome', f: {}, step: 0 };

  /* ---------- Helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const val = (id, d) => (U.f[id] != null ? U.f[id] : (d == null ? '' : d));
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const byId = (id) => S.memories.find((m) => m.id === id);
  const kept = () => S.memories.filter((m) => m.kind !== 'resting');

  function tokens(text) {
    return (text || '').toLowerCase().split(/[^a-z']+/).map((w) => w.replace(/'s$/, '').replace(/(ing|ed|es|s)$/, (m, g, i, str) => (str.length > 4 ? '' : m)))
      .filter((w) => w.length > 2 && !STOP.has(w));
  }
  function sim(a, b) {
    const A = new Set(tokens(a)), B = new Set(tokens(b));
    if (!A.size || !B.size) return 0;
    let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
    return n / Math.sqrt(A.size * B.size);
  }
  function memText(m) { return [m.title, m.text, m.who, m.notice, m.where, (m.reflections || []).join(' ')].join(' '); }
  function topWords(text, n) {
    const counts = {};
    tokens(text).forEach((w) => { counts[w] = (counts[w] || 0) + 1; });
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || b.length - a.length).slice(0, n || 3);
  }
  function makeTitle(text) {
    const first = (text || '').split(/[.!?\n]/)[0].trim();
    const words = first.split(/\s+/).filter(Boolean);
    const t = words.slice(0, 5).join(' ');
    return (words.length > 5 ? t + '…' : t) || 'Untitled memory';
  }
  function hashNum(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }

  const CENTERS = { career: [95, 125], growth: [265, 125], art: [95, 320], moments: [265, 320], spark: [180, 222] };
  function placeStar(cat) {
    const n = S.memories.filter((m) => m.cat === cat && m.kind !== 'resting').length;
    const c = CENTERS[cat] || CENTERS.spark;
    const ang = n * 2.399 + 0.6;
    const r = n === 0 ? 0 : Math.min(18 + 13 * Math.sqrt(n), 72);
    return [Math.round(c[0] + r * Math.cos(ang)), Math.round(c[1] + r * Math.sin(ang) * 0.85)];
  }

  function addMemory(data, opts) {
    const m = Object.assign({ id: uid(), kind: 'memory', created: Date.now(), links: [], reflections: [] }, data);
    if (!m.title) m.title = makeTitle(m.text);
    if (m.kind !== 'resting') { const p = placeStar(m.cat); m.x = p[0]; m.y = p[1]; }
    S.memories.push(m);
    let linked = [];
    if (!opts || opts.autolink !== false) linked = autolink(m);
    save();
    return { m, linked };
  }
  function link(a, b) {
    if (!a || !b || a.id === b.id) return;
    if (!a.links.includes(b.id)) a.links.push(b.id);
    if (!b.links.includes(a.id)) b.links.push(a.id);
  }
  function autolink(m) {
    const scored = kept().filter((o) => o.id !== m.id && o.kind !== 'resting').map((o) => ({ o, s: sim(memText(m), memText(o)) }))
      .filter((x) => x.s >= 0.2).sort((a, b) => b.s - a.s).slice(0, 2);
    scored.forEach((x) => link(m, x.o));
    return scored.map((x) => x.o);
  }

  /* ---------- Wren (original star fairy) ---------- */
  function wren(size, cls) {
    if (!S.settings.wren && S.profile.depth === 'dive' && S.onboarded) return '';
    return `<svg class="wren ${cls || ''}" width="${size}" height="${size}" viewBox="-30 -30 60 60" aria-label="Wren, the star fairy" role="img">
      <ellipse cx="-13" cy="-3" rx="12" ry="7" transform="rotate(-28 -13 -3)" fill="#8DB8F0" fill-opacity="0.75"/>
      <ellipse cx="13" cy="-3" rx="12" ry="7" transform="rotate(28 13 -3)" fill="#8DB8F0" fill-opacity="0.75"/>
      <ellipse cx="-10" cy="9" rx="7" ry="4.5" transform="rotate(25 -10 9)" fill="#8DB8F0" fill-opacity="0.6"/>
      <ellipse cx="10" cy="9" rx="7" ry="4.5" transform="rotate(-25 10 9)" fill="#8DB8F0" fill-opacity="0.6"/>
      <path d="M-3 15L-8 24M2 15L-1 25" stroke="#F3E6CF" stroke-width="3" stroke-linecap="round"/>
      <path d="M-4 4L-10 10M4 4L10 9" stroke="#F3E6CF" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="10" y1="9" x2="15" y2="2" stroke="#F5C842" stroke-width="1.2"/>
      <circle cx="15" cy="2" r="2.2" fill="#F5C842"/>
      <path d="M-4 1L4 1L8 16Q0 18 -8 16Z" fill="#F5C842"/>
      <polygon points="-6,-10 -11,-13 -6,-6" fill="#F3E6CF"/><polygon points="6,-10 11,-13 6,-6" fill="#F3E6CF"/>
      <circle cx="0" cy="-8" r="7" fill="#F3E6CF"/>
      <path d="M-7 -8A7 7 0 0 1 7 -8Q0 -11 -7 -8Z" fill="#F08A24"/>
      <circle cx="0" cy="-16" r="3.5" fill="#F08A24"/>
      <circle cx="-2.5" cy="-7" r="0.9" fill="#13224F"/><circle cx="2.5" cy="-7" r="0.9" fill="#13224F"/>
      <path d="M-2 -4Q0 -2.6 2 -4" stroke="#13224F" stroke-width="0.8" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  function star(x, y, r, color, bright) {
    return `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="#8DB8F0" fill-opacity="${bright ? 0.28 : 0.12}"/><circle class="core" cx="${x}" cy="${y}" r="${r}" fill="${color || '#F5C842'}"/>`;
  }

  /* ---------- Layout ---------- */
  function shell(inner, o) {
    o = o || {};
    const top = (o.back || o.settings !== false)
      ? `<div class="topbar">${o.back ? `<button class="icon-btn" data-act="go" data-arg="${o.back}">← Back</button>` : '<span></span>'}${o.settings === false ? '' : '<button class="icon-btn" data-act="go" data-arg="settings" aria-label="Settings">⚙︎ Settings</button>'}</div>`
      : '';
    const nav = o.nav ? navBar(o.nav) : '';
    return `<section class="screen ${o.nav ? '' : 'no-nav'} ${o.cls || ''}">${top}${inner}</section>${nav}`;
  }
  function navBar(active) {
    return `<nav class="nav" aria-label="Main">
      <button class="${active === 'home' ? 'on' : ''}" data-act="go" data-arg="home"><span class="ico">✦</span>Imagine</button>
      <button class="keep-btn ${active === 'keep' ? 'on' : ''}" data-act="startKeep"><span class="ico">+</span>Keep a memory</button>
      <button class="${active === 'sky' ? 'on' : ''}" data-act="go" data-arg="sky"><span class="ico">☾</span>My sky</button>
    </nav>`;
  }
  function chip(label, on, act, arg, dot) {
    return `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-arg="${esc(arg)}">${dot ? `<span class="dot" style="background:${dot}"></span>` : ''}${esc(label)}</button>`;
  }
  function catChips(selected, act) {
    return `<div class="chips">${CAT_KEYS.map((k) => chip(CATS[k].label, selected === k, act, k, CATS[k].color)).join('')}</div>`;
  }
  function micBtn(target) {
    return `<button class="mic" data-act="mic" data-arg="${target}" aria-label="Speak instead of typing" title="Speak">🎙</button>`;
  }

  /* ---------- Screens ---------- */
  const V = {};

  /* Onboarding · Step 1 */
  V.welcome = () => shell(`<div class="spacer"></div><div class="center fade" style="display:flex;flex-direction:column;gap:14px">
      ${wren(120)}
      <h1>Hi, I'm Wren.</h1>
      <p class="lead">I help you imagine, using the moments you've lived.</p>
      <div style="height:20px"></div>
      <button class="btn" data-act="go" data-arg="how">Let's begin</button>
      <button class="link" data-act="returning">I've used this before</button>
    </div><div class="spacer"></div><p class="tiny" style="text-align:center">Prototype · your memories stay in this browser</p>`, { settings: false });

  const HOW = [
    { name: 'Keep', sub: 'It starts with keeping your memories.', line: 'Every moment you keep becomes a star.', svg: `<svg class="illus" viewBox="0 0 280 160"><g class="rise">${star(140, 70, 6, '#F5C842', true)}</g>${star(60, 40, 2, '#F5C842')}${star(220, 50, 2, '#F5C842')}${star(90, 120, 1.5, '#F5C842')}<path d="M140 150 Q140 110 140 85" stroke="#F5C842" stroke-dasharray="3 5" stroke-opacity="0.6"/></svg>` },
    { name: 'Connect', sub: 'Then it connects memory pieces to find new patterns.', line: 'Stars that belong together form constellations.', svg: `<svg class="illus" viewBox="0 0 280 160"><polyline points="70,110 110,60 160,80 210,40" fill="none" stroke="#F5C842" stroke-opacity="0.7" stroke-width="1.5"/>${star(70, 110, 3.5, '#F5C842', true)}${star(110, 60, 3, '#F5C842', true)}${star(160, 80, 4.5, '#F5C842', true)}${star(210, 40, 3, '#F5C842', true)}</svg>` },
    { name: 'Imagine', sub: 'Finally, it turns those patterns into new ideas.', line: 'New ideas are old stars joined in new ways, mixed with new information, then tested and improved until they shine.', svg: `<svg class="illus" viewBox="0 0 280 160"><line x1="70" y1="100" x2="210" y2="60" stroke="#F5C842" stroke-width="1.5" stroke-dasharray="4 4"/>${star(70, 100, 4, '#F5C842', true)}${star(210, 60, 4, '#F5C842', true)}<g class="glow">${star(140, 80, 7, '#F08A24', true)}</g></svg>` }
  ];
  V.how = () => {
    const i = U.step || 0, h = HOW[i];
    return shell(`<div class="how-head"><h1>How imagining works</h1><p class="how-sub">${h.sub}</p></div>
      <div class="card fade" style="padding:22px;text-align:center;display:flex;flex-direction:column;gap:10px">${h.svg}<h2>${i + 1} · ${h.name}</h2><p class="lead">${h.line}</p></div>
      <div class="progress" style="width:80px;margin:0 auto">${HOW.map((_, k) => `<span class="${k <= i ? 'on' : ''}"></span>`).join('')}</div>
      ${U.why ? '<p class="note">Your brain imagines by taking pieces of what you remember and recombining them into something new. That is why keeping memories matters.</p>' : '<button class="link" data-act="why">Why does this work?</button>'}
      <div class="spacer"></div>
      <button class="btn" data-act="howNext">${i < 2 ? 'Next' : 'Got it'}</button>`, { back: i === 0 ? 'welcome' : null, settings: false });
  };

  V.meet = () => shell(`<div class="fade" style="display:flex;flex-direction:column;gap:14px">
      ${wren(100)}
      <h1 style="text-align:center">I'm Wren, your imagination guide</h1>
      <p class="lead" style="text-align:center">The Examined Life is a place to keep the moments you live and turn them into new ideas. Here's how I'll help:</p>
      ${[['+', 'Keep', 'Save moments, thoughts and ideas as stars, by typing or speaking.'],
         ['✧', 'Connect', 'I link related memories and show you patterns you might have missed.'],
         ['✦', 'Imagine', 'Ask "What if...?" and I help you build, test and improve new ideas, adding new information when it helps.']]
        .map((t) => `<div class="card row" style="align-items:flex-start"><span style="font-size:22px;color:var(--yellow);width:28px;text-align:center;flex:none">${t[0]}</span><div><div class="title" style="font-size:16px">${t[1]}</div><div class="snippet" style="font-size:14.5px">${t[2]}</div></div></div>`).join('')}
    </div><div class="spacer"></div><button class="btn" data-act="go" data-arg="promise">Next</button>`, { back: 'how', settings: false });

  V.promise = () => shell(`<div class="spacer"></div><div class="fade" style="display:flex;flex-direction:column;gap:16px">
      ${wren(90)}
      <h1 style="text-align:center">My promises to you</h1><p class="muted" style="text-align:center;font-size:14.5px">While I help you keep, connect and imagine:</p>
      ${["I'll ask questions more than I give answers.", "I won't imagine for you until you choose a direction.", 'Your memories stay private and yours.'].map((t) => `<div class="row" style="align-items:flex-start"><svg width="18" height="18" viewBox="-9 -9 18 18" style="flex:none;margin-top:2px">${star(0, 0, 3, '#F5C842', true)}</svg><p class="lead">${t}</p></div>`).join('')}
    </div><div class="spacer"></div><button class="btn" data-act="go" data-arg="profile">I'm ready</button>`, { back: 'meet', settings: false });

  /* Onboarding · Step 2 */
  V.profile = () => {
    const p = S.profile, i = U.step || 0;
    const bar = `<div class="progress">${[0, 1, 2, 3, 4].map((k) => `<span class="${k <= i ? 'on' : ''}"></span>`).join('')}</div>`;
    let body = '';
    if (i === 0) body = `<h2>What should I call you?</h2><input type="text" id="name" data-bind placeholder="Your name or nickname" value="${esc(val('name', p.name))}" maxlength="30">`;
    if (i === 1) body = `<h2>What fills most of your days?</h2><p class="muted">Pick as many as you like.</p><div class="chips">${DAYS.map((d) => chip(d, p.days.includes(d), 'pickDays', d)).join('')}</div>
      ${p.days.includes('Something else') ? `<input type="text" id="daysOther" data-bind placeholder="What else fills your days?" value="${esc(val('daysOther', p.daysOther))}" maxlength="60">` : ''}`;
    if (i === 2) body = `<h2>What are you curious about lately?</h2><p class="muted">Pick up to three, or add your own.</p><div class="chips">${CURIOUS.concat(p.curious.filter((c) => !CURIOUS.includes(c))).map((d) => chip(d, p.curious.includes(d), 'pickCurious', d)).join('')}</div>
      <div class="row"><input type="text" id="customCurious" data-bind placeholder="Something else..." value="${esc(val('customCurious'))}"><button class="btn small ghost" data-act="addCurious">Add</button></div>`;
    if (i === 3) body = `<h2>What would you like help imagining?</h2><p class="muted">Pick any that fit. Based on the eight types of imagination (Murray &amp; Hunter).</p>
      ${PURPOSE.map((d) => `<button class="card pick ${p.purposes.includes(d.id) ? 'on' : ''}" data-act="pickPurpose" data-arg="${d.id}" style="padding:11px 14px"><span class="pin ${p.purposes.includes(d.id) ? 'on' : ''}">${p.purposes.includes(d.id) ? '✓' : ''}</span><div class="title">${d.label}</div><div class="snippet" style="margin-top:3px">${d.desc}</div><div class="meta" style="margin-top:3px">${d.type}</div></button>`).join('')}`;
    if (i === 4) body = `<h2>How deep do you want to go?</h2>${DEPTHS.map((d) => `<button class="card pick ${p.depth === d.id ? 'on' : ''}" data-act="pickDepth" data-arg="${d.id}"><div class="title">${d.name}${d.tag ? ` · <span style="color:var(--yellow)">${d.tag}</span>` : ''}</div><div class="snippet">${d.desc}</div></button>`).join('')}<p class="muted" style="text-align:center">You can change this any time in Settings.</p>`;
    return shell(`${bar}${wren(70)}<div class="fade" style="display:flex;flex-direction:column;gap:12px">${body}</div><div class="spacer"></div>
      <button class="btn" data-act="profileNext">${i < 4 ? 'Next' : 'Continue'}</button>${i > 0 && i < 4 ? '<button class="link" data-act="profileSkip">Skip</button>' : ''}`, { back: i === 0 ? 'promise' : null, settings: false });
  };

  V.roots = () => shell(`<p class="tag" style="align-self:center">Optional</p>${wren(80)}
    <h2 style="text-align:center">Are there places, traditions or communities whose ways of knowing matter to you?</h2>
    <textarea id="roots" data-bind placeholder="e.g., my family's village, my hometown, my faith" style="min-height:90px">${esc(val('roots', S.profile.roots))}</textarea>
    <p class="muted" style="text-align:center">This helps me ask in ways that fit you.</p>
    <div class="spacer"></div><button class="btn" data-act="rootsNext">Add</button><button class="link" data-act="rootsSkip">Skip for now</button>`, { settings: false });

  /* Onboarding · Step 3 */
  V.firstIntro = () => shell(`<div class="spacer"></div><div class="center fade" style="display:flex;flex-direction:column;gap:14px">
      <svg class="illus" viewBox="0 0 280 120">${star(70, 60, 2.5, '#F5C842')}${star(140, 40, 3, '#F5C842')}${star(210, 70, 2, '#F5C842')}</svg>
      ${wren(90)}<h1>Light your first stars</h1>
      <p class="lead">Imagining works best with memories to draw from. Want to keep a few now?</p></div>
      <div class="spacer"></div><button class="btn" data-act="go" data-arg="core">Keep a memory</button><button class="link" data-act="maybeLater">Maybe later</button>`, { settings: false });

  function corePrompt() {
    const c = (S.profile.curious[0] || '').toLowerCase();
    return c ? `Think of a moment that changed how you see ${c === 'my future' ? 'your future' : c}.` : 'Think of a moment with something you love.';
  }
  function defaultCat() {
    const c = (S.profile.curious[0] || '').toLowerCase();
    if (CURIOUS_CAT[c]) return CURIOUS_CAT[c];
    if (c) return guessCat(c);
    const p = PURPOSE.find((x) => S.profile.purposes.includes(x.id));
    return p ? p.cat : 'moments';
  }

  V.core = () => {
    const cat = U.coreCat || defaultCat();
    return shell(`<p class="tag" style="align-self:flex-start">✦ Core memory</p>
      <h2>${esc(corePrompt())}</h2>
      <p class="muted">Pick a moment you're comfortable revisiting.</p>
      <div class="with-mic"><textarea id="coreText" data-bind placeholder="Type or speak...">${esc(val('coreText'))}</textarea>${micBtn('coreText')}</div>
      <p class="muted">Which part of your sky?</p>${catChips(cat, 'coreCat')}
      <div class="spacer"></div><button class="btn" data-act="coreNext">Next</button>`, { back: 'firstIntro', settings: false });
  };

  const DETAIL_Q = [
    { key: 'where', q: 'Where were you?' },
    { key: 'who', q: 'Who was there?' },
    { key: 'notice', q: 'What did you notice? A sound, a color, a smell?' },
    { key: 'feeling', q: 'How did it feel?' }
  ];
  V.details = () => {
    const i = U.step || 0, d = DETAIL_Q[i];
    const input = d.key === 'feeling'
      ? `<div class="chips">${FEELINGS.map((f) => chip(f, val('feeling') === f, 'pickFeeling', f)).join('')}</div>
         <label class="field">How strong was it? <input type="range" id="strength" data-bind min="1" max="5" value="${esc(val('strength', 3))}"></label>`
      : `<div class="with-mic"><textarea id="d_${d.key}" data-bind style="min-height:90px" placeholder="Type or speak...">${esc(val('d_' + d.key))}</textarea>${micBtn('d_' + d.key)}</div>`;
    return shell(`<div class="card" style="opacity:0.75"><div class="meta">Your core memory</div><div class="snippet">${esc(val('coreText'))}</div></div>
      <div class="wren-says">${wren(60)}<div class="bubble">${d.q}</div></div>
      <p class="muted">Detail ${i + 1} of 4 · specific details make imagining richer later</p>
      ${input}<div class="spacer"></div>
      <button class="btn" data-act="detailNext">${i < 3 ? 'Next' : 'Keep this memory'}</button><button class="link" data-act="detailSkip">Skip this question</button>`, { settings: false });
  };

  V.connect = () => {
    const core = byId(U.coreId);
    const count = core ? core.links.length : 0;
    if (U.cue != null) {
      const c = CUES[U.cue];
      return shell(`<div class="wren-says">${wren(56)}<div class="bubble">${esc(c.text)}…</div></div>
        <div class="with-mic"><textarea id="cueText" data-bind placeholder="Type or speak...">${esc(val('cueText'))}</textarea>${micBtn('cueText')}</div>
        <div class="spacer"></div><button class="btn" data-act="cueKeep">Keep this one</button><button class="link" data-act="cueCancel">Choose another</button>`, { settings: false });
    }
    return shell(`<h2>Does this remind you of another moment?</h2>
      <p class="muted">${count ? `${count} connected ${count === 1 ? 'memory' : 'memories'} so far.` : 'Pick a cue to remember a related moment.'}</p>
      ${CUES.map((c, k) => `<button class="card pick" data-act="pickCue" data-arg="${k}"><div class="title">${esc(c.text)}</div><div class="meta">${c.lens}</div></button>`).join('')}
      <div class="spacer"></div>
      <button class="btn" data-act="go" data-arg="constellation">${count ? 'See my constellation' : "I'm done for now"}</button>`, { settings: false });
  };

  function miniConstellation(core, width) {
    const items = [core].concat(core.links.map(byId).filter(Boolean));
    const cx = 140, cy = 95;
    const pts = items.map((m, k) => (k === 0 ? [cx, cy] : [cx + 80 * Math.cos(-1.9 + k * 1.6), cy + 60 * Math.sin(-1.9 + k * 1.6)]));
    let s = `<svg class="illus" viewBox="0 0 280 200" style="max-width:${width || 300}px">`;
    pts.slice(1).forEach((p) => { s += `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#F5C842" stroke-opacity="0.7" stroke-width="1.5"/>`; });
    items.forEach((m, k) => { s += star(pts[k][0], pts[k][1], k === 0 ? 6 : 3.5, '#F5C842', true); s += `<text x="${pts[k][0]}" y="${pts[k][1] + (k === 0 ? 24 : 18)}" text-anchor="middle" font-size="11" fill="#F6F1DC" font-weight="${k === 0 ? 600 : 400}">${esc(m.title.slice(0, 22))}</text>`; });
    return s + '</svg>';
  }
  V.constellation = () => {
    const core = byId(U.coreId);
    if (!core) return V.firstIntro();
    const suggested = U.consName || ('Learning from ' + cap(topWords(memText(core) + ' ' + core.links.map(byId).filter(Boolean).map(memText).join(' '), 1)[0] || 'life'));
    return shell(`<h1 style="text-align:center">Your first constellation</h1>
      <div class="fade">${miniConstellation(core)}</div>
      <label class="field">Name it (I suggested one)<input type="text" id="consName" data-bind value="${esc(val('consName', suggested))}"></label>
      <p class="muted" style="text-align:center">The AI suggests groupings; you decide.</p>
      <div class="spacer"></div><button class="btn" data-act="consDone">Looks right</button>`, { settings: false });
  };

  V.tour = () => shell(`<div class="spacer"></div>${wren(90)}<h1 style="text-align:center">This is your sky</h1>
    <p class="lead" style="text-align:center">It grows each time you keep or imagine.</p>
    ${[['✦', 'Imagine', 'Ask a "What if...?" and imagine with your stars.'], ['+', 'Keep a memory', 'After a shower, a conversation, or at the end of the day.'], ['☾', 'My sky', 'See how your memories connect.']].map((t) => `<div class="card row"><span style="font-size:22px;color:var(--yellow);width:28px;text-align:center">${t[0]}</span><div><div class="title">${t[1]}</div><div class="snippet">${t[2]}</div></div></div>`).join('')}
    <p class="note">Good ideas often show up after a break. I may suggest one during long sessions.</p>
    <div class="spacer"></div><button class="btn" data-act="finishOnboarding">Start exploring</button>`, { settings: false });

  /* App home: imagining starts here; memories are one tap away */
  V.home = () => {
    const name = S.profile.name ? ', ' + esc(S.profile.name) : '';
    const sparks = S.memories.filter((m) => m.kind === 'spark').slice(-3).reverse();
    const resting = S.memories.filter((m) => m.kind === 'resting');
    const due = resting.filter((m) => Date.now() >= m.restUntil);
    return shell(`<h2>Ready to imagine${name}?</h2>
      ${wren(84)}
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <h2 style="text-align:center">What would you like to imagine?</h2>
        <input type="text" id="homeQ" data-bind placeholder="What if..." value="${esc(val('homeQ'))}">
        <button class="btn" data-act="homeImagine">Imagine</button>
      </div>
      ${kept().length === 0 ? '<p class="note">Your sky is empty. Tap <b>+ Keep a memory</b> below to add your first star, or load example memories in Settings.</p>' : ''}
      ${resting.length ? `<h3>Resting ideas</h3>${resting.map((m) => `<div class="card"><div class="title">${esc(m.title)}</div><div class="meta">${Date.now() >= m.restUntil ? 'Ready to look at again' : 'Resting until ' + fmtDate(m.restUntil)}</div><div class="row" style="margin-top:8px"><button class="btn small" data-act="wake" data-arg="${m.id}">${due.includes(m) ? 'Look again' : 'Bring back now'}</button></div></div>`).join('')}` : ''}
      ${sparks.length ? `<h3>Recent sparks</h3>${sparks.map((m) => `<button class="card pick" data-act="openMem" data-arg="${m.id}"><div class="title">✦ ${esc(m.title)}</div><div class="meta">${fmtDate(m.created)}</div></button>`).join('')}` : ''}
      <p class="tiny">Prototype note: sparks are simulated with templates, not a real AI.</p>`, { nav: 'home' });
  };

  /* Journal: keep a memory */
  V.keep = () => {
    const cat = U.keepCat || 'career';
    return shell(`<h2>Keep a memory</h2>
      <p class="muted">Which part of your sky?</p>${catChips(cat, 'keepCat')}
      <p class="muted">When is this?</p><div class="chips">${CONTEXTS.map((c) => chip(c, val('ctx', 'After a shower') === c, 'pickCtx', c)).join('')}</div>
      <div class="with-mic"><textarea id="keepText" data-bind placeholder="What's on your mind? Type or tap the mic and speak...">${esc(val('keepText'))}</textarea>${micBtn('keepText')}</div>
      <label class="field">Inspired by (optional)<input type="text" id="inspired" data-bind placeholder="e.g., a talk with a friend" value="${esc(val('inspired'))}"></label>
      <div class="row"><svg width="18" height="18" viewBox="-9 -9 18 18">${star(0, 0, 3, CATS[cat].color, true)}</svg><p class="muted">Becomes a new star in ${CATS[cat].label}</p></div>
      <button class="btn" data-act="keepNext">Keep it</button>`, { nav: 'keep' });
  };

  V.reflect = () => {
    const d = U.draft; if (!d) return V.keep();
    const qs = REFLECT[d.cat];
    return shell(`<div class="row"><svg width="18" height="18" viewBox="-9 -9 18 18">${star(0, 0, 3, CATS[d.cat].color, true)}</svg><p class="muted">New star: ${esc(makeTitle(d.text))}</p></div>
      <div class="wren-says">${wren(60)}<div class="bubble">Two questions for ${CATS[d.cat].label}</div></div>
      ${qs.map((q, k) => `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="title">${esc(q)}</div><div class="with-mic"><textarea id="r${k}" data-bind style="min-height:70px" placeholder="Type or speak...">${esc(val('r' + k))}</textarea>${micBtn('r' + k)}</div></div>`).join('')}
      <p class="muted" style="text-align:center">Questions change with each category.</p>
      <button class="btn" data-act="reflectSave">Save answers</button><button class="link" data-act="reflectLater">Later</button>`, { nav: 'keep' });
  };

  /* Memory sky */
  function skySvg(highlight) {
    const ms = kept();
    let s = '<svg class="sky-svg" viewBox="0 0 360 440" role="img" aria-label="Your memory sky">';
    const halos = { career: '#7FA7D9', growth: '#8CBF88', art: '#F0A15A', moments: '#F5C842' };
    CAT_KEYS.forEach((k) => {
      const c = CENTERS[k], n = ms.filter((m) => m.cat === k).length;
      s += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${46 + Math.min(n, 12) * 3}" ry="${40 + Math.min(n, 12) * 2.5}" fill="${halos[k]}" fill-opacity="0.13"/>`;
      s += `<text x="${c[0]}" y="${k === 'career' || k === 'growth' ? c[1] - 70 : c[1] + 84}" text-anchor="middle" font-size="12" font-weight="600" fill="#F6F1DC">${CATS[k].label} · ${n}</text>`;
    });
    // Faint lines that tie clusters into one sky
    const firsts = ['career', 'growth', 'moments', 'art'].map((k) => ms.find((m) => m.cat === k)).filter(Boolean);
    for (let i = 0; i < firsts.length && firsts.length > 1; i++) {
      const a = firsts[i], b = firsts[(i + 1) % firsts.length];
      if (firsts.length === 2 && i === 1) break;
      s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#AFC0E3" stroke-opacity="0.25" stroke-dasharray="3 5"/>`;
    }
    const drawn = new Set();
    ms.forEach((m) => m.links.forEach((lid) => {
      const o = byId(lid); if (!o || o.kind === 'resting') return;
      const key = [m.id, lid].sort().join('-'); if (drawn.has(key)) return; drawn.add(key);
      s += `<line x1="${m.x}" y1="${m.y}" x2="${o.x}" y2="${o.y}" stroke="#F5C842" stroke-opacity="0.55" stroke-width="1.25"/>`;
    }));
    ms.forEach((m) => {
      const r = m.core ? 5.5 : m.kind === 'spark' ? 4.5 : 3.2;
      s += `<g class="star ${m.id === highlight ? 'glow' : ''}" data-act="openMem" data-arg="${m.id}">${star(m.x, m.y, r, m.kind === 'spark' ? '#F08A24' : '#F5C842', m.core || m.id === highlight)}<circle cx="${m.x}" cy="${m.y}" r="12" fill="transparent"/></g>`;
    });
    if (!ms.length) s += '<text x="180" y="225" text-anchor="middle" font-size="13" fill="#AFC0E3">No stars yet. Keep your first memory.</text>';
    return s + '</svg>';
  }
  V.sky = () => {
    const view = U.skyView || (S.profile.depth === 'dip' ? 'list' : 'sky');
    const ms = kept();
    let body;
    if (view === 'sky') {
      body = `${skySvg(U.highlight)}<p class="muted" style="text-align:center">Clusters are categories · lines link related memories · orange stars are sparks</p>`;
    } else {
      body = CAT_KEYS.concat(['spark']).map((k) => {
        const list = ms.filter((m) => m.cat === k).slice().reverse();
        if (!list.length) return '';
        return `<h3>${CATS[k].label}</h3>${list.map((m) => `<button class="list-row" data-act="openMem" data-arg="${m.id}"><span class="dot" style="background:${CATS[m.cat].color}"></span><span style="flex:1"><b>${esc(m.title)}</b><br><span class="muted">${fmtDate(m.created)}${m.links.length ? ' · ' + m.links.length + ' linked' : ''}</span></span></button>`).join('')}`;
      }).join('') || '<p class="muted">No memories yet.</p>';
    }
    const sheet = U.sel ? memorySheet(byId(U.sel)) : '';
    return shell(`<div class="row" style="justify-content:space-between"><div><h2>My sky</h2><p class="muted">${ms.length} stars, all yours</p></div>
      <div class="seg"><button class="${view === 'sky' ? 'on' : ''}" data-act="skyView" data-arg="sky">Sky</button><button class="${view === 'list' ? 'on' : ''}" data-act="skyView" data-arg="list">List</button></div></div>
      ${body}
      <button class="btn ghost" data-act="go" data-arg="import">Import notes</button>`, { nav: 'sky' }) + sheet;
  };
  function memorySheet(m) {
    if (!m) return '';
    const links = m.links.map(byId).filter(Boolean);
    return `<div class="overlay" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-label="Memory">
      <div class="row" style="justify-content:space-between"><span class="tag" style="color:${CATS[m.cat].color}">${CATS[m.cat].label}${m.core ? ' · core memory' : ''}</span><button class="icon-btn" data-act="closeSheet">Close ✕</button></div>
      <h2>${esc(m.title)}</h2>
      <p class="muted">${fmtDate(m.created)}${m.ctx ? ' · ' + esc(m.ctx) : ''}${m.inspired ? ' · from ' + esc(m.inspired) : ''}</p>
      <p>${esc(m.text)}</p>
      ${m.where || m.who || m.notice || m.feeling ? `<div class="card">${m.where ? `<div class="snippet"><b>Where:</b> ${esc(m.where)}</div>` : ''}${m.who ? `<div class="snippet"><b>Who:</b> ${esc(m.who)}</div>` : ''}${m.notice ? `<div class="snippet"><b>Noticed:</b> ${esc(m.notice)}</div>` : ''}${m.feeling ? `<div class="snippet"><b>Felt:</b> ${esc(m.feeling)} (${m.strength || 3}/5)</div>` : ''}</div>` : ''}
      ${(m.reflections || []).filter(Boolean).length ? `<div class="card">${m.reflections.map((r, k) => (r ? `<div class="meta">${esc((REFLECT[m.cat] || [])[k] || 'Reflection')}</div><div class="snippet">${esc(r)}</div>` : '')).join('')}</div>` : ''}
      ${links.length ? `<p class="muted">Linked stars</p><div class="chips">${links.map((o) => chip(o.title, false, 'openMem', o.id, CATS[o.cat].color)).join('')}</div>` : ''}
      <div class="row"><button class="btn small" data-act="imagineWith" data-arg="${m.id}">Imagine with this</button><button class="btn small ghost" data-act="deleteMem" data-arg="${m.id}">${U.confirmDel === m.id ? 'Tap again to delete' : 'Delete'}</button></div>
    </div>`;
  }

  V.import = () => shell(`<h2>Import notes</h2>
    <p class="muted">Paste old notes or diary entries. Each paragraph (separated by a blank line) becomes its own star. You can also choose a .txt or .md file.</p>
    ${catChips(U.importCat || 'moments', 'importCat')}
    <textarea id="importText" data-bind style="min-height:180px" placeholder="Paste notes here...">${esc(val('importText'))}</textarea>
    <input type="file" id="importFile" accept=".txt,.md,text/plain" style="color:var(--quiet)">
    <button class="btn" data-act="doImport">Add to my sky</button>`, { back: 'sky', nav: 'sky' });

  /* Imagine flow */
  function lensesFor() {
    const d = S.profile.depth;
    return d === 'dip' ? ['neighbors'] : d === 'dive' ? ['neighbors', 'opposites', 'roots', 'howtos', 'feelings'] : ['neighbors', 'opposites', 'feelings'];
  }
  function gather(q, lens) {
    const ms = kept().filter((m) => m.kind !== 'resting');
    const scored = ms.map((m) => ({ m, s: sim(q, memText(m)) }));
    const qCat = guessCat(q);
    let out;
    if (lens === 'neighbors') out = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    else if (lens === 'opposites') out = scored.filter((x) => x.m.cat !== qCat || /\bnot\b|never|opposite|instead|fail|flop|boring|rushed|impatien/i.test(x.m.text)).sort((a, b) => (b.m.cat !== qCat) - (a.m.cat !== qCat) || a.s - b.s);
    else if (lens === 'feelings') out = scored.filter((x) => x.m.feeling || /happy|sad|felt|feel|love|joy|nervous|proud|excited|scared|calm/i.test(x.m.text)).sort((a, b) => (b.m.strength || 2) - (a.m.strength || 2) || b.s - a.s);
    else if (lens === 'roots') out = scored.filter((x) => x.s > 0).sort((a, b) => a.m.created - b.m.created);
    else out = scored.filter((x) => /how|try|make|plan|step|build|design|practice|learn|method/i.test(x.m.text)).sort((a, b) => b.s - a.s);
    out = out.slice(0, 4).map((x) => x.m);
    if (!out.length && lens === 'neighbors') out = ms.slice().sort((a, b) => b.created - a.created).slice(0, 3);
    return out;
  }
  function worldFor(q) {
    return LIBRARY.map((w) => ({ w, s: sim(q, w.title + ' ' + w.tags) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.w);
  }
  function guessCat(text) {
    const t = (text || '').toLowerCase();
    if (/movie|film|scene|story|novel|art|paint|draw|music|character|poem/.test(t)) return 'art';
    if (/feel|myself|impatien|motivat|friend|relationship|personality|habit|grow/.test(t)) return 'growth';
    if (/job|career|master|program|school|project|robot|website|design|application|work|class/.test(t)) return 'career';
    return 'moments';
  }

  V.ask = () => {
    const core = U.coreId ? byId(U.coreId) : kept().slice(-1)[0];
    const c0 = (S.profile.curious[0] || 'design').toLowerCase(), c1 = (S.profile.curious[1] || 'something new').toLowerCase();
    const starters = [
      `What if my ${c0} ideas could help someone I care about?`,
      core ? `What could I make from "${core.title.replace(/…$/, '')}"?` : `What if I tried ${c1} in a completely different way?`,
      `What if I saw ${c1} from someone else's point of view?`
    ];
    return shell(`${U.tutorial ? '<p class="tag" style="align-self:center">Step 4 · Your first imagining</p>' : ''}${wren(84)}
      <h1 style="text-align:center">What would you like to imagine?</h1>
      <input type="text" id="q" data-bind placeholder="What if..." value="${esc(val('q'))}">
      <p class="muted">Or try one of these</p>
      ${starters.map((s) => `<button class="card pick" data-act="starter" data-arg="${esc(s)}"><div class="snippet">${esc(s)}</div></button>`).join('')}
      <div class="spacer"></div><button class="btn" data-act="askNext">Next</button>`, { back: U.tutorial ? null : 'home', nav: U.tutorial ? null : 'home', settings: !U.tutorial });
  };

  V.look = () => {
    const q = U.q, lenses = lensesFor();
    const lens = lenses.includes(U.lens) ? U.lens : lenses[0];
    const items = gather(q, lens);
    const thin = kept().filter((m) => sim(q, memText(m)) > 0).length < 2;
    const showWorld = U.world != null ? U.world : thin;
    const world = showWorld ? worldFor(q) : [];
    const pins = U.pins || [];
    const pinned = (id) => pins.includes(id);
    return shell(`<div class="card" style="padding:12px 14px"><div class="meta">Your question</div><div class="snippet">${esc(q)}</div></div>
      <div class="tabs">${lenses.map((l) => `<button class="${l === lens ? 'on' : ''}" data-act="lens" data-arg="${l}">${LENSES[l].name}</button>`).join('')}</div>
      <p class="muted">${lens === 'neighbors' && !gather(q, 'neighbors').some((m) => sim(q, memText(m)) > 0) && items.length ? 'No close matches yet, so here are your newest stars' : LENSES[lens].hint}. Pin 1 to 3 stars to imagine with.</p>
      ${items.length ? items.map((m) => `<button class="card pick ${pinned(m.id) ? 'on' : ''}" data-act="pin" data-arg="${m.id}"><span class="pin ${pinned(m.id) ? 'on' : ''}">${pinned(m.id) ? 'Pinned ✓' : 'Pin'}</span><div class="title"><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${CATS[m.cat].color};margin-right:6px"></span>${esc(m.title)}</div><div class="snippet">${esc(m.text.slice(0, 90))}${m.text.length > 90 ? '…' : ''}</div></button>`).join('') : `<p class="note">${kept().length ? 'No memories match this way of looking yet.' : "You haven't kept any memories yet. Here's what others have found."}</p>`}
      ${world.map((w, k) => `<button class="card pick world ${pinned('w:' + w.title) ? 'on' : ''}" data-act="pin" data-arg="w:${esc(w.title)}"><span class="pin ${pinned('w:' + w.title) ? 'on' : ''}">${pinned('w:' + w.title) ? 'Pinned ✓' : 'Pin'}</span><div class="meta" style="color:var(--halo);font-weight:600;margin:0">From the wider world</div><div class="title">${esc(w.title)}</div><div class="snippet">${esc(w.text)}</div><span class="tag">${esc(w.source)}</span></button>`).join('')}
      <label class="row muted" style="font-size:13px"><input type="checkbox" data-act="toggleWorld" ${showWorld ? 'checked' : ''}> Show ideas from the wider world</label>
      <button class="btn" data-act="imagineGo" ${pins.length ? '' : 'disabled'}>Imagine with ${pins.length} pinned</button>
      ${pins.length ? '' : '<p class="muted" style="text-align:center">Pin at least one star first.</p>'}`, { back: 'ask', settings: !U.tutorial });
  };

  function pinnedItems() {
    return (U.pins || []).map((p) => (p.startsWith('w:') ? { world: true, title: p.slice(2), w: LIBRARY.find((x) => x.title === p.slice(2)) } : byId(p))).filter(Boolean);
  }
  function wrenQuestion() {
    const withWho = pinnedItems().find((m) => !m.world && m.who);
    if (withWho) return `How do you think ${withWho.who} felt in that moment?`;
    return 'What feels most alive to you in these?';
  }
  V.wrenAsks = () => shell(`<div class="card" style="padding:12px 14px"><div class="meta">Your question</div><div class="snippet">${esc(U.q)}</div></div>
    <div class="chips">${pinnedItems().map((m) => chip(m.title, true, 'noop', '', m.world ? '#8DB8F0' : CATS[m.cat].color)).join('')}</div>
    <div class="wren-says">${wren(64)}<div class="bubble">Before I write anything: ${esc(wrenQuestion())}</div></div>
    <div class="with-mic"><textarea id="answer" data-bind style="min-height:90px" placeholder="A few words is enough...">${esc(val('answer'))}</textarea>${micBtn('answer')}</div>
    <p class="note">You think first. This keeps the ideas yours.</p>
    <div class="spacer"></div><button class="btn" data-act="makeSpark">Make my spark</button>`, { back: 'look', settings: !U.tutorial });

  function makeSpark(q, items, answer) {
    const mems = items.filter((m) => !m.world);
    const worlds = items.filter((m) => m.world);
    const ans = (answer || '').trim().replace(/[.!]+$/, '') || 'what matters to you';
    const kw = (m) => (topWords(memText(m), 1)[0] || m.title.toLowerCase());
    const t0 = mems[0] ? `"${mems[0].title.replace(/…$/, '')}"` : (worlds[0] ? `the idea of "${worlds[0].title}"` : 'your question');
    const t1 = mems[1] ? `"${mems[1].title.replace(/…$/, '')}"` : (worlds[0] && mems[0] ? `the idea of "${worlds[0].title}"` : 'one thing you care about');
    const k0 = mems[0] ? kw(mems[0]) : (worlds[0] ? worlds[0].title.toLowerCase() : 'this idea'), k1 = mems[1] ? kw(mems[1]) : (worlds[0] ? worlds[0].title.toLowerCase() : 'a new angle');
    const cat = guessCat(q + ' ' + mems.map((m) => m.cat).join(' '));
    let text;
    if (cat === 'art') text = `Picture a scene that opens on ${k0} and slowly reveals ${k1}. Let "${ans}" be the feeling that holds it together, as ${t0} meets ${t1}.`;
    else if (cat === 'growth') text = `${cap(t0)} and ${t1} seem to share something: "${ans}". What is one moment this week where you could act on that a little differently?`;
    else text = `What if you brought ${t0} together with ${t1}? Both point to "${ans}". One small way to try it: spend 20 minutes sketching how ${k0} could work with ${k1}${worlds[0] ? `, using the idea of ${worlds[0].title.toLowerCase()}` : ''}.`;
    const follows = ['What would make this feel more like you?', 'Who could you try this with?', 'What is the smallest first step?', 'What would the opposite version look like?', 'How might someone else see this idea?'];
    const h = hashNum(q + ans);
    return { text, follow: [follows[h % 5], follows[(h + 2) % 5]], cat: cat === 'moments' ? 'spark' : 'spark' };
  }

  V.spark = () => {
    const sp = U.spark; if (!sp) return V.look();
    return shell(`<div class="card" style="padding:12px 14px"><div class="meta">Your question</div><div class="snippet">${esc(U.q)}</div></div>
      <div class="bubble me">${esc(val('answer') || '…')}</div>
      <div class="card spark fade" style="display:flex;flex-direction:column;gap:8px">
        <div class="row"><svg width="18" height="18" viewBox="-9 -9 18 18">${star(0, 0, 3.5, '#F08A24', true)}</svg><b>A spark</b><span class="spacer"></span><span class="tiny">simulated</span></div>
        ${U.editSpark ? `<textarea id="sparkText" data-bind style="min-height:110px">${esc(val('sparkText', sp.text))}</textarea>` : `<p>${esc(val('sparkText', sp.text))}</p>`}
        ${sp.follow.map((f) => `<p class="muted">${esc(f)}</p>`).join('')}
      </div>
      ${U.editSpark ? `<button class="btn" data-act="saveEdit">Save my changes</button><button class="link" data-act="tryAnother">Try another way of looking instead</button>` : `
      <div class="grid2">
        <button class="btn" data-act="sparkKeep">Keep</button>
        <button class="btn ghost" data-act="sparkChange">Change</button>
        <button class="btn ghost" data-act="sparkGo">Let it go</button>
        <button class="btn ghost" data-act="sparkRest">Let it rest</button>
      </div>
      <p class="muted" style="text-align:center">Keep turns it into a new star, linked to the ones it came from.</p>`}`, { settings: !U.tutorial });
  };

  V.settings = () => {
    const p = S.profile;
    return shell(`<h2>Settings</h2>
      <label class="field">Name<input type="text" id="setName" data-bind value="${esc(val('setName', p.name))}"></label>
      <p class="muted">How deep do you want to go?</p>
      <div class="chips">${DEPTHS.map((d) => chip(d.name, p.depth === d.id, 'setDepth', d.id)).join('')}</div>
      ${p.depth === 'dive' ? `<label class="row muted" style="font-size:14px"><input type="checkbox" data-act="toggleWren" ${S.settings.wren ? 'checked' : ''}> Show Wren, the guide</label>` : '<p class="tiny">Turning Wren off is available in Dive deep.</p>'}
      <button class="btn ghost" data-act="saveSettings">Save</button>
      <h3>Demo tools</h3>
      <button class="btn ghost" data-act="loadDemo">Load example memories</button>
      <button class="btn ghost" data-act="replayOnboarding">Replay onboarding</button>
      <button class="btn ghost" data-act="reset">${U.confirmReset ? 'Tap again to erase everything' : 'Erase all data'}</button>
      <h3>About this prototype</h3>
      <p class="muted">The Examined Life helps you keep memories and imagine with them. In this prototype, Wren's questions are scripted, related memories are found by matching words, and sparks are written from templates. Your memories are saved only in this browser.</p>`, { back: S.onboarded ? 'home' : 'welcome', settings: false, nav: S.onboarded ? 'none' : null });
  };

  /* ---------- Actions ---------- */
  const A = {};
  function go(screen, patch) { Object.assign(U, { step: 0 }, patch || {}); U.screen = screen; render(); }
  A.go = (arg) => { if (arg === 'profile' || arg === 'how') U.step = 0; go(arg, { sel: null }); };
  A.noop = () => {};
  A.why = () => { U.why = true; render(); };
  A.howNext = () => { if ((U.step || 0) < 2) { U.step++; U.why = false; render(); } else go('meet'); };
  A.returning = () => {
    if (!S.onboarded) { S.onboarded = true; save(); toast('Welcome back. Tip: load example memories in Settings.'); }
    go('home');
  };
  A.pickDays = (a) => { const d = S.profile.days; const k = d.indexOf(a); if (k >= 0) d.splice(k, 1); else d.push(a); save(); render(); };
  A.pickCurious = (a) => {
    const c = S.profile.curious; const i = c.indexOf(a);
    if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(a); else toast('Up to three is plenty.');
    save(); render();
  };
  A.addCurious = () => { const v = (U.f.customCurious || '').trim(); if (v) { U.f.customCurious = ''; if (S.profile.curious.length >= 3) S.profile.curious.shift(); S.profile.curious.push(v); save(); } render(); };
  A.pickPurpose = (a) => { const d = S.profile.purposes; const k = d.indexOf(a); if (k >= 0) d.splice(k, 1); else d.push(a); save(); render(); };
  A.pickDepth = (a) => { S.profile.depth = a; save(); render(); };
  A.profileNext = () => {
    if (U.step === 0) { S.profile.name = (U.f.name || '').trim(); save(); }
    if (U.step === 1) { S.profile.daysOther = S.profile.days.includes('Something else') ? (U.f.daysOther || '').trim() : ''; save(); }
    if (U.step < 4) { U.step++; render(); } else go('roots');
  };
  A.profileSkip = () => { U.step++; render(); };
  A.rootsNext = () => { S.profile.roots = (U.f.roots || '').trim(); save(); go('firstIntro'); };
  A.rootsSkip = () => go('firstIntro');
  A.maybeLater = () => { toast("That's okay. Your sky will be here whenever you're ready."); U.tutorial = true; U.f.q = ''; go('ask'); };
  A.coreCat = (a) => { U.coreCat = a; render(); };
  A.coreNext = () => { if (!(U.f.coreText || '').trim()) return toast('Write or say a few words first.'); go('details'); };
  A.pickFeeling = (a) => { U.f.feeling = a; render(); };
  A.detailNext = () => { if (U.step < 3) { U.step++; render(); } else finishCore(); };
  A.detailSkip = () => { const k = DETAIL_Q[U.step].key; if (k === 'feeling') U.f.feeling = ''; else U.f['d_' + k] = ''; A.detailNext(); };
  function finishCore() {
    const r = addMemory({
      cat: U.coreCat || defaultCat(), text: U.f.coreText.trim(), core: true, ctx: 'Onboarding',
      where: (U.f.d_where || '').trim(), who: (U.f.d_who || '').trim(), notice: (U.f.d_notice || '').trim(),
      feeling: U.f.feeling || '', strength: Number(U.f.strength || 3)
    }, { autolink: false });
    U.coreId = r.m.id;
    toast('Your first star is shining.');
    go('connect', { cue: null });
  }
  A.pickCue = (a) => { U.cue = Number(a); U.f.cueText = ''; render(); };
  A.cueCancel = () => { U.cue = null; render(); };
  A.cueKeep = () => {
    const t = (U.f.cueText || '').trim(); if (!t) return toast('Write or say a few words first.');
    const core = byId(U.coreId);
    const r = addMemory({ cat: core.cat, text: t, ctx: 'Onboarding', lens: CUES[U.cue].lens }, { autolink: false });
    link(core, r.m); save();
    U.cue = null; U.f.cueText = '';
    toast('Connected to your core memory.');
    render();
  };
  A.consDone = () => {
    const core = byId(U.coreId);
    const name = (U.f.consName || '').trim();
    if (core) { [core].concat(core.links.map(byId).filter(Boolean)).forEach((m) => { m.constellation = name; }); save(); }
    U.tutorial = true; U.f.q = '';
    go('ask');
  };
  A.finishOnboarding = () => { S.onboarded = true; U.tutorial = false; save(); go('home'); };

  A.homeImagine = () => {
    const q = (U.f.homeQ || '').trim(); if (!q) return toast('Start with a "What if..." question.');
    U.q = q; U.pins = []; U.lens = null; U.world = null; U.f.answer = ''; U.f.homeQ = '';
    go('look');
  };
  A.starter = (a) => { U.f.q = a; render(); };
  A.askNext = () => {
    const q = (U.f.q || '').trim(); if (!q) return toast('Write a question, or tap one of the examples.');
    U.q = q; U.pins = U.presetPins || []; U.presetPins = null; U.lens = null; U.world = null; U.f.answer = '';
    go('look');
  };
  A.lens = (a) => { U.lens = a; render(); };
  A.toggleWorld = (a, el) => { U.world = el.checked; render(); };
  A.pin = (a) => {
    const pins = U.pins || (U.pins = []); const i = pins.indexOf(a);
    if (i >= 0) pins.splice(i, 1); else if (pins.length < 3) pins.push(a); else toast('Three stars is the most you can pin.');
    render();
  };
  A.imagineGo = () => { if (!(U.pins || []).length) return; go('wrenAsks'); };
  A.makeSpark = () => {
    if (!(U.f.answer || '').trim()) return toast('A few words is enough. You think first.');
    U.spark = makeSpark(U.q, pinnedItems(), U.f.answer); U.f.sparkText = U.spark.text; U.editSpark = false;
    go('spark');
  };
  function afterSpark(msg) {
    if (msg) toast(msg);
    U.spark = null; U.f.answer = ''; U.f.sparkText = '';
    if (U.tutorial) go('tour'); else go('home');
  }
  A.sparkKeep = () => {
    const r = addMemory({ cat: 'spark', kind: 'spark', title: U.q.length > 40 ? U.q.slice(0, 40) + '…' : U.q, text: U.f.sparkText || U.spark.text, ctx: 'Imagined', reflections: [U.f.answer] }, { autolink: false });
    pinnedItems().filter((m) => !m.world).forEach((m) => link(r.m, m)); save();
    U.highlight = r.m.id;
    afterSpark('Kept as a new star, linked to the stars it came from.');
  };
  A.sparkChange = () => { U.editSpark = true; render(); };
  A.saveEdit = () => { U.editSpark = false; render(); };
  A.tryAnother = () => { U.editSpark = false; go('look'); };
  A.sparkGo = () => afterSpark("Let go. That's fine; most ideas don't survive, and that's how good ones appear.");
  A.sparkRest = () => {
    addMemory({ cat: 'spark', kind: 'resting', title: U.q.length > 40 ? U.q.slice(0, 40) + '…' : U.q, text: U.f.sparkText || U.spark.text, restUntil: Date.now() + 86400000, pins: (U.pins || []).slice(), answer: U.f.answer }, { autolink: false });
    afterSpark("Resting. I'll bring it back tomorrow; good ideas often show up after a break.");
  };
  A.wake = (id) => {
    const m = byId(id); if (!m) return;
    U.q = m.title.replace(/…$/, ''); U.pins = m.pins || []; U.f.answer = m.answer || '';
    U.spark = { text: m.text, follow: ['What looks different after a break?', 'What would you change now?'] }; U.f.sparkText = m.text;
    S.memories = S.memories.filter((x) => x.id !== id); save();
    U.tutorial = false; go('spark');
  };

  A.startKeep = () => { U.draft = null; U.f.keepText = ''; U.f.inspired = ''; U.f.r0 = ''; U.f.r1 = ''; go('keep'); };
  A.keepCat = (a) => { U.keepCat = a; render(); };
  A.pickCtx = (a) => { U.f.ctx = a; render(); };
  A.keepNext = () => {
    const t = (U.f.keepText || '').trim(); if (!t) return toast('Write or say a few words first.');
    U.draft = { cat: U.keepCat || 'career', text: t, ctx: U.f.ctx || 'After a shower', inspired: (U.f.inspired || '').trim() };
    U.f.r0 = ''; U.f.r1 = '';
    go('reflect');
  };
  function saveDraft(withAnswers) {
    const d = U.draft; if (!d) return;
    const r = addMemory(Object.assign({}, d, { reflections: withAnswers ? [(U.f.r0 || '').trim(), (U.f.r1 || '').trim()] : [] }));
    U.draft = null; U.f.keepText = ''; U.f.inspired = '';
    U.highlight = r.m.id;
    toast(r.linked.length ? `Kept. It joined ${r.linked.length} related ${r.linked.length === 1 ? 'star' : 'stars'}.` : 'Kept as a new star in your sky.');
    go('sky', { skyView: 'sky' });
  }
  A.reflectSave = () => saveDraft(true);
  A.reflectLater = () => saveDraft(false);

  A.skyView = (a) => { U.skyView = a; render(); };
  A.openMem = (id) => { const m = byId(id); if (!m) return; if (U.screen !== 'sky') { U.screen = 'sky'; } U.sel = id; U.confirmDel = null; render(); };
  A.closeSheet = () => { U.sel = null; render(); };
  A.deleteMem = (id) => {
    if (U.confirmDel !== id) { U.confirmDel = id; render(); return; }
    S.memories = S.memories.filter((m) => m.id !== id);
    S.memories.forEach((m) => { m.links = m.links.filter((l) => l !== id); });
    save(); U.sel = null; U.confirmDel = null; toast('Deleted.'); render();
  };
  A.imagineWith = (id) => { U.sel = null; U.presetPins = [id]; U.f.q = ''; U.tutorial = false; go('ask'); };
  A.importCat = (a) => { U.importCat = a; render(); };
  A.doImport = () => {
    const file = $('#importFile') && $('#importFile').files[0];
    const run = (text) => {
      const parts = (text || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
      if (!parts.length) return toast('Nothing to import yet.');
      parts.forEach((p) => addMemory({ cat: U.importCat || 'moments', text: p, ctx: 'Imported' }));
      U.f.importText = ''; toast(`Imported ${parts.length} ${parts.length === 1 ? 'memory' : 'memories'}.`); go('sky', { skyView: 'sky' });
    };
    if (file) { const rd = new FileReader(); rd.onload = () => run(rd.result); rd.readAsText(file); } else run(U.f.importText);
  };

  A.setDepth = (a) => { S.profile.depth = a; save(); render(); };
  A.toggleWren = (a, el) => { S.settings.wren = el.checked; save(); render(); };
  A.saveSettings = () => { S.profile.name = (U.f.setName || S.profile.name).trim(); save(); toast('Saved.'); };
  A.loadDemo = () => {
    if (!S.profile.name) S.profile.name = 'EO';
    const made = DEMO.map((d) => addMemory({ cat: d.cat, title: d.title, text: d.text, ctx: d.ctx, inspired: d.inspired, who: d.who, feeling: d.feeling, strength: d.strength, created: Date.now() - d.days * 86400000 }, { autolink: false }).m);
    const L = (a, b) => link(made[a], made[b]);
    L(2, 1); L(5, 6); L(4, 0); L(3, 0); L(7, 0);
    made[5].core = true;
    S.onboarded = true; save();
    toast('Loaded 8 example memories.');
    go('sky', { skyView: 'sky' });
  };
  A.replayOnboarding = () => { S.onboarded = false; save(); go('welcome'); };
  A.reset = () => {
    if (!U.confirmReset) { U.confirmReset = true; render(); return; }
    S = fresh(); save(); U.confirmReset = false; U.f = {}; toast('Everything was erased.'); go('welcome');
  };

  /* Voice input (Web Speech API, where the browser supports it) */
  let rec = null;
  A.mic = (target, el) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('Voice input is not supported in this browser. Try Chrome, or type instead.');
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false;
    el.classList.add('on');
    rec.onresult = (e) => {
      const said = Array.from(e.results).map((r) => r[0].transcript).join(' ');
      const box = document.getElementById(target);
      if (box) { box.value = (box.value ? box.value.trim() + ' ' : '') + said; U.f[target] = box.value; }
    };
    rec.onend = () => { el.classList.remove('on'); rec = null; };
    rec.onerror = () => { toast('Could not hear that. Check microphone permission.'); };
    rec.start();
  };

  /* ---------- Rendering and events ---------- */
  const app = document.getElementById('app');
  function captureInputs() {
    app.querySelectorAll('[data-bind]').forEach((el) => { U.f[el.id] = el.value; });
  }
  function render() {
    const fn = V[U.screen] || V.home;
    app.innerHTML = fn();
    const scr = app.querySelector('.screen'); if (scr) scr.scrollTop = 0;
  }
  app.addEventListener('input', (e) => { if (e.target.matches('[data-bind]')) U.f[e.target.id] = e.target.value; });
  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !app.contains(t)) return;
    if (t.tagName === 'INPUT' && t.type === 'checkbox') { captureInputs(); A[t.dataset.act] && A[t.dataset.act](t.dataset.arg, t, e); return; }
    e.preventDefault();
    captureInputs();
    const fn = A[t.dataset.act];
    if (fn) fn(t.dataset.arg, t, e);
  });
  app.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    const id = e.target.id;
    const map = { homeQ: 'homeImagine', q: 'askNext', name: 'profileNext', customCurious: 'addCurious' };
    if (map[id]) { e.preventDefault(); captureInputs(); A[map[id]](); }
  });

  function toast(msg) {
    const box = document.getElementById('toasts');
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    box.innerHTML = ''; box.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* Twinkling background stars */
  (function stars() {
    const bg = document.getElementById('bg');
    for (let i = 0; i < 55; i++) {
      const s = document.createElement('span'); s.className = 'tw';
      s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
      if (Math.random() < 0.15) { s.style.width = s.style.height = '3px'; s.style.background = '#F5C842'; }
      bg.appendChild(s);
    }
  })();

  /* Gentle break reminder after 20 minutes of use */
  const started = Date.now(); let nudged = false;
  setInterval(() => { if (!nudged && Date.now() - started > 20 * 60000) { nudged = true; toast('You have been imagining for a while. A short break often helps new ideas show up.'); } }, 30000);

  render();
})();
