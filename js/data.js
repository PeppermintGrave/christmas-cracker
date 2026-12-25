"use strict";
// ---------- data: wrappings, presets, spec cleaning, link codec ----------
const WRAPS = [
  { id:'claret',  name:'Claret foil',     note:'Red foil with gold bands and stars.', base:'#b0121f', deep:'#6a0812', accent:'#e7bd62', pattern:'stars',   metal:1,   rough:.26 },
  { id:'sprout',  name:'Sprout green',    note:'Green foil with holly.', base:'#0f7a43', deep:'#07492a', accent:'#e7bd62', pattern:'holly',   metal:1,   rough:.28 },
  { id:'gold',    name:'Sovereign gold',  note:'Gold foil with a diamond pattern.',         base:'#d9a93f', deep:'#9a6d17', accent:'#fff1c9', pattern:'diamond', metal:1,   rough:.22 },
  { id:'midnight',name:'Midnight',        note:'Navy foil with silver snowflakes.',                   base:'#172a66', deep:'#0b1538', accent:'#dfe7f5', pattern:'snow',    metal:1,   rough:.24 },
  { id:'silver',  name:'Tinsel silver',   note:'Silver foil with red stripes.',   base:'#c9ced6', deep:'#8e949e', accent:'#c2182b', pattern:'stripe',  metal:1,   rough:.18 },
  { id:'tartan',  name:'Tartan',          note:'Red tartan paper with gold ends.',   base:'#9d1c22', deep:'#123a2a', accent:'#e7bd62', pattern:'tartan',  metal:0,   rough:.62 },
  { id:'kraft',   name:'Brown paper',     note:'Brown paper with printed trees. No foil.',        base:'#b08552', deep:'#7d5a33', accent:'#b3202a', pattern:'trees',   metal:0,   rough:.85 },
];
const CROWN_COLORS = ['#e23b32','#1fa85a','#f4c531','#3f76e0','#ee6fb4','#8f5ce0','#f28c28'];
const CROWN_NAMES  = ['red','green','yellow','blue','pink','purple','orange'];
const TOY_KINDS = ['putt','catch','whack','stack','dash','pairs'];
const TINTS = ['green','snow','wood','sea','night','pink'];
const CROWN_LINES = [
  'One size fits nobody.', 'Sized for a satsuma.', 'Fits a head. Not this one.',
  'Measured against a sprout at the factory.', 'Guaranteed to tear by the pudding.', 'Glued by someone in a hurry.',
];

// Jokes with no recipient, for crackers straight from the box.
const BOX_JOKES = [
  ['What do you get if you eat the Christmas decorations?', 'Tinselitis.'],
  ['Who hides in the bakery at Christmas?', 'A mince spy.'],
  ['What did the sprout say to the gravy?', 'Nothing. Sprouts know when they are not wanted.'],
  ['How do you know Christmas dinner is ready?', 'The smoke alarm goes off.'],
  ['Why did the turkey join the band?', 'It had the drumsticks.'],
  ['What do snowmen eat for lunch?', 'Icebergers.'],
  ['Why are Christmas trees so bad at sewing?', 'They keep dropping their needles.'],
  ['What is the best present for someone who has everything?', 'A burglar alarm.'],
];
const NAMED_JOKES = [
  ['What do you get after eating the decorations?', 'Tinselitis. Again.'],
  ['Why did nobody fight you for the last sprout?', 'Nobody ever has.'],
  ['How do you know when Christmas dinner is ready?', 'The smoke alarm.'],
  ['What do you turn into when you hide in the bakery all year?', 'A mince spy.'],
  ['Who is your favourite king at Christmas?', 'A stuff-king.'],
];
const BOX_TOYS = [
  { kind:'putt',  title:'Sprout Disposal',     blurb:'Flick the sprout past the roasties and into the dog.', hero:':sprout:', goods:[], bads:['🥔'], goal:'🐶', win:'Clean plate. The dog says nothing.', lose:'The dog got there eventually.', tint:'wood' },
  { kind:'catch', title:'Pigs in Blankets',    blurb:'Catch the pigs in blankets. Let the sprouts fall.', hero:'🍽️', goods:['🌭'], bads:[':sprout:'], goal:'', win:'Plate full. No vegetables were harmed.', lose:'Three sprouts. You have to eat them now.', tint:'night' },
  { kind:'whack', title:'Whack-a-Sprout',      blurb:'Bop the sprouts. Do not bop the pudding.', hero:'🥄', goods:[':pud:'], bads:[':sprout:'], goal:'', win:'Sprouts defeated until next year.', lose:'The sprouts win. They always do.', tint:'green' },
  { kind:'stack', title:'Pudding Pile',        blurb:'Tap to drop each pudding. Ten high and you can stop.', hero:':pud:', goods:[':pud:'], bads:[], goal:'', win:'Ten puddings. Nobody wants seconds.', lose:'Pudding on the carpet.', tint:'pink' },
  { kind:'dash',  title:'The Boxing Day Dash', blurb:'Tap to jump the trees. Grab the bargains.', hero:'🏃', goods:['🛍️'], bads:['🎄'], goal:'', win:'Home with the bargains.', lose:'Taken out by a tree.', tint:'snow' },
  { kind:'pairs', title:'Pass the Parcel Pairs', blurb:'Flip two at a time. Match all six pairs.', hero:'🎁', goods:['🎄','🎁','⛄','🔔','🕯️',':pud:'], bads:[], goal:'', win:'A memory like an elf.', lose:'Got there. Eventually.', tint:'sea' },
];

// Themed fallbacks: picked by keyword when Claude is not available.
const THEMES = [
  { k:/golf|putt|birdie|fairway|bogey/i,
    jokes:[['Why do you pack two pairs of trousers for golf?','In case of a hole in one.'],['Why were you told off at Christmas dinner?','Kept asking everyone to putt the sprouts down.']],
    toy:{ kind:'putt', title:'The Sprout Open', blurb:'Drag back, let go. Putt through the sprouts.', hero:'⚪', goods:[], bads:[':sprout:'], goal:'⛳', win:'Under par. The sprouts are furious.', lose:'Over par. Blame the greens.', tint:'green' } },
  { k:/footy|football|soccer|match of the day|five.a.side|united|city fc|arsenal|goalkeeper/i,
    jokes:[['Why did you take string to the match?','To tie the score.'],['Why are you like the Christmas tree?','Stands in the corner shouting at the box.']],
    toy:{ kind:'putt', title:'Boxing Day Derby', blurb:'Drag back and let fly. Beat the keepers.', hero:'⚽', goods:[], bads:['🧤'], goal:'🥅', win:'Top bins. Scenes.', lose:'Row Z. Every time.', tint:'green' } },
  { k:/\brun(s|ner|ning)?\b|marathon|parkrun|jog|5k|10k/i,
    jokes:[['Why do you run on Christmas morning?','To get a head start on the leftovers.'],['Why did you run round the bed?','To catch up on sleep.']],
    toy:{ kind:'dash', title:'The Turkey Trot', blurb:'Tap to jump. Collect medals, dodge snowmen.', hero:'🏃', goods:['🥇'], bads:['⛄'], goal:'', win:'Personal best. Tell everyone. You will.', lose:'Tripped on a snowman.', tint:'snow' } },
  { k:/cycl|bike|bicycle|lycra|peloton/i,
    jokes:[['Why could your bike not stand up after Christmas dinner?','It was two-tyred.']],
    toy:{ kind:'dash', title:'Tour de Trifle', blurb:'Tap to hop the potholes. Bananas are fuel.', hero:'🚴', goods:['🍌'], bads:['🚧'], goal:'', win:'Yellow jersey. Stained with trifle.', lose:'Pothole. Classic.', tint:'sea' } },
  { k:/bak(e|es|er|ing)|cake|bread|sourdough|pastry|cook|chef|kitchen|roast/i,
    jokes:[['Why are you so good at Christmas baking?','Practice. Also they really knead the dough.'],['What do you get when the mince pies run out?','Crumby.']],
    toy:{ kind:'catch', title:'Mince Pie Mayhem', blurb:'Catch what belongs in the bowl. Socks do not.', hero:'🥣', goods:['🥚','🧈','🍫'], bads:['🧦'], goal:'', win:'Star baker. No soggy bottoms.', lose:'There is a sock in the batter.', tint:'pink' } },
  { k:/garden|allotment|plants?\b|veg patch|greenhouse|compost|roses/i,
    jokes:[['Why did you plant light bulbs in December?','To grow a power plant.']],
    toy:{ kind:'whack', title:'Slug It Out', blurb:'Bop the slugs. Spare the tulips.', hero:'🧤', goods:['🌷'], bads:['🐌','🐛'], goal:'', win:'The hostas are safe.', lose:'The slugs send their thanks.', tint:'green' } },
  { k:/\bdog|puppy|spaniel|labrador|terrier|walkies|whippet|collie/i,
    jokes:[['What does your dog want for Christmas?','A mobile bone.']],
    toy:{ kind:'catch', title:'Walkies Deluxe', blurb:'Slide the dog under the treats. Avoid bath time.', hero:'🐕', goods:['🦴','🥓'], bads:['🛁'], goal:'', win:'Good dog. The best dog.', lose:'Bath time. Betrayal.', tint:'green' } },
  { k:/\bcat|kitten|moggy|tabby/i,
    jokes:[['What does your cat get on Christmas morning?','Santa Claws. Then the box. Mainly the box.']],
    toy:{ kind:'whack', title:'Mouse Hunt', blurb:'Tap the mice. Leave the presents alone.', hero:'🐈', goods:['🎁'], bads:['🐭'], goal:'', win:'House secured. Nap resumed.', lose:'Knocked the presents off instead.', tint:'night' } },
  { k:/\btea\b|cuppa|brew|kettle|biscuit/i,
    jokes:[['How do you take your tea at Christmas?','Seriously.'],['Why did you ring the police on Boxing Day?','Someone mugged the tea.']],
    toy:{ kind:'stack', title:'Brew Tower', blurb:'Tap to stack the cups. Ten high, no spills.', hero:'🍵', goods:['🍵'], bads:[], goal:'', win:'Ten cups. Kettle is on again.', lose:'Tea everywhere. Put the kettle on.', tint:'wood' } },
  { k:/coffee|espresso|latte|flat white|barista/i,
    jokes:[['Why did you report the coffee to the police?','It got mugged.']],
    toy:{ kind:'catch', title:'Bean Counter', blurb:'Catch the beans. Dodge the decaf.', hero:'☕', goods:['🫘'], bads:['🍵'], goal:'', win:'Fully caffeinated. Vibrating slightly.', lose:'Decaf. A fate worse than sprouts.', tint:'wood' } },
  { k:/book|read(s|er|ing)?\b|novel|library|kindle/i,
    jokes:[['Why is your Christmas book about gravity so good?','Impossible to put down.']],
    toy:{ kind:'stack', title:'To Be Read', blurb:'Tap to stack the pile as high as the real one.', hero:'📚', goods:['📕','📗','📘'], bads:[], goal:'', win:'Ten books. Will read two.', lose:'The pile has fallen on the cat.', tint:'night' } },
  { k:/knit|crochet|yarn|wool/i,
    jokes:[['What did you say when the Christmas jumper was done?','That is a wrap. And a purl.']],
    toy:{ kind:'catch', title:'Dropped Stitch', blurb:'Catch the yarn in the basket. Mind the scissors.', hero:'🧺', goods:['🧶'], bads:['✂️'], goal:'', win:'One jumper, slightly too long.', lose:'Snipped. Back to the start.', tint:'pink' } },
  { k:/fish(ing|es)?\b|angl|carp|trout|\brod\b/i,
    jokes:[['Where do you keep the Christmas money?','In the river bank.']],
    toy:{ kind:'catch', title:'Reel Christmas', blurb:'Slide the bucket under the fish. Not the boot.', hero:'🪣', goods:['🐟','🐠'], bads:['👢'], goal:'', win:'A full bucket and a tall story.', lose:'Three boots. Not even a pair.', tint:'sea' } },
  { k:/\bdiy\b|shed|drill|tools?\b|flat.?pack|shelf|shelves|carpent|woodwork/i,
    jokes:[['Why did you take a ladder to Christmas dinner?','Heard the drinks were on the house.']],
    toy:{ kind:'whack', title:'Hammer Time', blurb:'Hit the nails. Not the thumbs.', hero:'🔨', goods:['👍'], bads:['🔩'], goal:'', win:'Shelf is up. Nearly level.', lose:'Thumb. Every single time.', tint:'wood' } },
  { k:/gam(e|es|er|ing)\b|xbox|playstation|nintendo|switch|console|minecraft|fortnite/i,
    jokes:[['Why did you bring a controller to dinner?','To take the turkey to the next level.']],
    toy:{ kind:'dash', title:'One More Level', blurb:'Tap to jump the ghosts. Coins are coins.', hero:'🕹️', goods:['🪙'], bads:['👻'], goal:'', win:'High score. Dinner is cold.', lose:'Game over. Dinner is still cold.', tint:'night' } },
  { k:/guitar|piano|drum|sing|choir|band|music|ukulele|violin/i,
    jokes:[['Why were you locked out on Christmas Eve?','Wrong key. Again.']],
    toy:{ kind:'catch', title:'Encore', blurb:'Catch the right notes. Dodge the feedback.', hero:'🎸', goods:['🎵','🎶'], bads:['📢'], goal:'', win:'Standing ovation from the sofa.', lose:'Feedback. The neighbours heard.', tint:'night' } },
  { k:/\bpub\b|\bpint|beer|ale\b|wine|\bgin\b|prosecco|whisky|sherry/i,
    jokes:[['What did the grape do when you stepped on it?','Let out a little wine.']],
    toy:{ kind:'putt', title:'Mine\u2019s a Pint', blurb:'Slide the pint down the bar, past the peanuts.', hero:'🍺', goods:[], bads:['🥜'], goal:'🤲', win:'Not a drop spilled. Same again?', lose:'Peanuts everywhere. Barred.', tint:'wood' } },
  { k:/\bgym\b|yoga|pilates|weights|crossfit|protein|swim/i,
    jokes:[['Why do you lift the turkey before carving it?','It is leg day.']],
    toy:{ kind:'dash', title:'Dodge the Pudding', blurb:'Tap to leap the desserts. Broccoli counts.', hero:'🤸', goods:['🥦'], bads:['🍰',':pud:'], goal:'', win:'Macros intact until teatime.', lose:'Face first in the trifle.', tint:'pink' } },
  { k:/\bcars?\b|driv(e|es|ing)|motor|\bvan\b|top gear|f1\b|formula/i,
    jokes:[['What do you drive at Christmas?','Everyone round the bend.']],
    toy:{ kind:'dash', title:'Last-Minute Dash', blurb:'Tap to hop the cones. Top up on fuel.', hero:'🚗', goods:['⛽'], bads:['🚧'], goal:'', win:'Parked right outside. A miracle.', lose:'Cone. Insurance will hear of this.', tint:'snow' } },
  { k:/\bbirds?\b|twitch|binocular|robin|owl|rspb/i,
    jokes:[['Why do you take binoculars to Christmas dinner?','To spot the last roast potato.']],
    toy:{ kind:'pairs', title:'Twitcher\u2019s Pairs', blurb:'Flip two at a time. Match every bird.', hero:'🔭', goods:['🦉','🐦','🦆','🦜','🦢','🐧'], bads:[], goal:'', win:'Six species. Log them all.', lose:'Spotted them all in the end.', tint:'sea' } },
  { k:/teach|school|lecturer|marking|homework|classroom/i,
    jokes:[['What did you write on the Christmas pudding?','See me after dinner.']],
    toy:{ kind:'whack', title:'Back Row', blurb:'Confiscate the paper planes. Leave the apples.', hero:'✏️', goods:['🍎'], bads:['✈️'], goal:'', win:'Silence. For eleven seconds.', lose:'The back row has won.', tint:'night' } },
  { k:/nurse|doctor|\bgp\b|midwife|vet\b|paramedic|\bnhs\b|pharmac/i,
    jokes:[['Why did you tell the gingerbread man to sit down?','He was feeling crumby.']],
    toy:{ kind:'catch', title:'Biscuit Rounds', blurb:'Fill the tin with biscuits. Ignore the pager.', hero:'🫙', goods:['🍪'], bads:['📟'], goal:'', win:'Break room hero.', lose:'Paged. The tea has gone cold.', tint:'sea' } },
  { k:/cod(e|es|er|ing)\b|developer|engineer|software|program|\bit\b|laptop|spreadsheet|data|tech/i,
    jokes:[['Why do you mix up Halloween and Christmas?','Because Oct 31 equals Dec 25.']],
    toy:{ kind:'whack', title:'Bug Bash', blurb:'Squash the bugs. Leave the passing tests.', hero:'💻', goods:['✅'], bads:['🐛'], goal:'', win:'Zero bugs. Ship it. Go home.', lose:'It worked on your machine.', tint:'night' } },
  { k:/quiz|crossword|puzzle|sudoku|wordle|trivia|scrabble|chess|jigsaw/i,
    jokes:[['How did you finish the Christmas crossword so fast?','Four across was "smug".']],
    toy:{ kind:'pairs', title:'Know-It-All Pairs', blurb:'Flip two at a time. Show your working.', hero:'🧠', goods:['🧩','🎲','♟️','🃏','🔤','🏆'], bads:[], goal:'', win:'Insufferable. Well done.', lose:'Solved. Do not ask how long.', tint:'night' } },
  { k:/\bnaps?\b|sleep|snooz|doze|lie.?in|sofa|duvet|tired/i,
    jokes:[['Why do you nod off after Christmas lunch?','It is a nap-kin tradition.']],
    toy:{ kind:'catch', title:'Forty Winks', blurb:'Catch the Zs on the sofa. Dodge the alarms.', hero:'🛋️', goods:['💤'], bads:['⏰'], goal:'', win:'Asleep before the speech.', lose:'Wide awake. Washing up, then.', tint:'night' } },
  { k:/\blate\b|punctual|timekeep|never on time/i,
    jokes:[['Why are you like the Christmas post?','Arrives eventually, full of excuses.']],
    toy:{ kind:'dash', title:'Fashionably Late', blurb:'Tap to jump the clocks. Catch the bus.', hero:'🏃', goods:['🚌'], bads:['⏰'], goal:'', win:'On time. Nobody believes it.', lose:'Late again. They started without you.', tint:'snow' } },
  { k:/chocolate|sweets?\b|sweet tooth|dessert|pudding|selection box|quality street/i,
    jokes:[['What is your favourite Christmas exercise?','Selection box squats.']],
    toy:{ kind:'catch', title:'Sprout Dodger', blurb:'Catch the chocolate. Let the sprouts go.', hero:'🤲', goods:['🍫','🍬'], bads:[':sprout:'], goal:'', win:'A balanced diet. One in each hand.', lose:'Sprouts. Three of them. Eat up.', tint:'pink' } },
  { k:/cheese|stilton|cheddar|brie|camembert/i,
    jokes:[['Which cheese do you use to hide a small horse?','Mascarpone.']],
    toy:{ kind:'stack', title:'The Leaning Tower of Cheeses', blurb:'Tap to stack the cheeseboard. Ten high.', hero:'🧀', goods:['🧀'], bads:[], goal:'', win:'A tower of cheese. Crackers, anyone?', lose:'Brie on the floor.', tint:'wood' } },
  { k:/telly|\btv\b|film|movie|netflix|box ?set|strictly|bake off/i,
    jokes:[['What do you watch after the King\u2019s speech?','The inside of your eyelids.']],
    toy:{ kind:'pairs', title:'Channel Hop', blurb:'Flip two at a time. Match the Christmas telly.', hero:'📺', goods:['📺','🎬','🍿','👑','🛋️','🎄'], bads:[], goal:'', win:'Remote control is yours.', lose:'Found them. Missed the film.', tint:'night' } },
  { k:/ski|snowboard|sledg|ice skat/i,
    jokes:[['How do you get down the mountain after lunch?','Slowly. Pudding the brakes on.']],
    toy:{ kind:'dash', title:'Black Run, Full Stomach', blurb:'Tap to jump the trees. Hot chocolate helps.', hero:'⛷️', goods:['☕'], bads:['🌲'], goal:'', win:'Made it to the bar.', lose:'Tree. The tree is fine.', tint:'snow' } },
];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clampStr = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const TOKENS = /^:(sprout|pud):$/;
function cleanGlyph(g, fallback) {
  if (Array.isArray(g)) g = g[0];
  g = String(g == null ? '' : g).trim();
  if (TOKENS.test(g)) return g;
  if (!g || g.length > 16 || /[A-Za-z0-9<>&"'\\\/=,;:.\s]/.test(g)) return fallback;
  return g;
}
function cleanSpec(o) {
  o = o && typeof o === 'object' ? o : {};
  const toy = o.toy && typeof o.toy === 'object' ? o.toy : {};
  const kind = TOY_KINDS.includes(toy.kind) ? toy.kind : 'catch';
  const arr = (a, max, fb) => { const r = (Array.isArray(a) ? a : []).map(g => cleanGlyph(g, '')).filter(Boolean).slice(0, max); return r.length ? r : fb; };
  const joke = o.joke && typeof o.joke === 'object' ? o.joke : {};
  const crown = o.crown && typeof o.crown === 'object' ? o.crown : {};
  const wrap = WRAPS.find(w => w.id === o.wrap) ? o.wrap : 'claret';
  const needGoods = kind !== 'putt', needBads = kind === 'putt' || kind === 'catch' || kind === 'whack' || kind === 'dash';
  const T = (x, n) => clampStr(plainText(x), n);
  return {
    v: 1,
    to: T(o.to, 20), from: T(o.from, 20), wrap,
    crown: { c: Math.max(0, Math.min(CROWN_COLORS.length - 1, (crown.c ?? crown.color) | 0)), line: T(crown.line, 70) || pick(CROWN_LINES) },
    joke: { q: T(joke.q, 160) || BOX_JOKES[0][0], a: T(joke.a, 120) || BOX_JOKES[0][1] },
    toy: {
      kind,
      title: T(toy.title, 34) || 'Table Game',
      blurb: T(toy.blurb, 90),
      hero: cleanGlyph(toy.hero, '\u2B50'),
      goods: needGoods ? arr(toy.goods, 6, kind === 'pairs' ? ['\u{1F384}', '\u{1F381}', '\u26C4', '\u{1F514}', '\u2B50', ':pud:'] : ['\u{1F381}']) : [],
      bads: needBads ? arr(toy.bads, 3, [':sprout:']) : [],
      goal: kind === 'putt' ? cleanGlyph(toy.goal, '\u26F3') : '',
      win: T(toy.win, 90) || 'Champion of the table.',
      lose: T(toy.lose, 90) || 'Better luck next Christmas.',
      tint: TINTS.includes(toy.tint) ? toy.tint : 'green',
    },
  };
}
const named = (s, n) => s.replace(/\{n\}/g, n);

// A cracker straight from the box: no recipient, random everything.
let boxTurn = Math.floor(Math.random() * 1000);
function boxSpec() {
  boxTurn++;
  const j = BOX_JOKES[boxTurn % BOX_JOKES.length], t = BOX_TOYS[boxTurn % BOX_TOYS.length];
  return cleanSpec({ to:'', from:'', wrap: WRAPS[boxTurn % WRAPS.length].id,
    crown:{ c: boxTurn % CROWN_COLORS.length, line: CROWN_LINES[boxTurn % CROWN_LINES.length] },
    joke:{ q:j[0], a:j[1] }, toy:t });
}
// Preset contents for a described friend (used when Claude cannot be asked).
let presetTurn = 0;
function presetContents(name, about) {
  presetTurn++;
  const n = name || 'your friend';
  const hits = THEMES.filter(t => t.k.test(about || ''));
  let joke, toy;
  if (hits.length) {
    const th = hits[presetTurn % hits.length];
    const j = th.jokes[presetTurn % th.jokes.length];
    joke = { q: named(j[0], n), a: named(j[1], n) };
    toy = Object.assign({}, (hits[(presetTurn + (hits.length > 1 ? 1 : 0)) % hits.length]).toy);
  } else {
    const j = BOX_JOKES.concat(NAMED_JOKES)[presetTurn % (BOX_JOKES.length + NAMED_JOKES.length)];
    joke = { q: named(j[0], n), a: named(j[1], n) };
    toy = Object.assign({}, BOX_TOYS[presetTurn % BOX_TOYS.length]);
  }
  return { joke, toy, crown:{ c: Math.floor(Math.random() * CROWN_COLORS.length), line: pick(CROWN_LINES) }, themed: hits.length > 0 };
}

// Short links store positions in these lists. Only ever add to the END of them, or links already sent will change.
const ALL_JOKES = BOX_JOKES.concat(NAMED_JOKES, ...THEMES.map(t => t.jokes));
const ALL_TOYS = BOX_TOYS.concat(THEMES.map(t => t.toy));
