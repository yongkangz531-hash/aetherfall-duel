// AETHERFALL DUEL — card catalog: 52 original cards, 4 factions, 9 keywords.
// Every card is drawn in code (gradient sky + sigil glyph + faction frame); no images.
window.AE = window.AE || {};
AE.FACTIONS = {
  ember: { name:'EMBER',  title:'Ember Covenant',  icon:'\u{1F525}', glyph:'\u2726', c1:'#ff7a3c', c2:'#8f1d12', ink:'#ffd9b0', style:'Rush, burn and glorious trades' },
  tide:  { name:'TIDE',   title:'Tidebound Court', icon:'\u{1F30A}', glyph:'\u224B', c1:'#3ec6e0', c2:'#0d3a6e', ink:'#c8f2ff', style:'Draw, mend and drown the lanes' },
  thorn: { name:'THORN',  title:'Thornwild Pact',  icon:'\u{1F33F}', glyph:'\u2766', c1:'#7ed957', c2:'#14532d', ink:'#dcffd2', style:'Bulwarks, barbs and venom' },
  star:  { name:'STAR',   title:'Starfall Order',  icon:'\u2728',    glyph:'\u2605', c1:'#c99aff', c2:'#2b1658', ink:'#ecdfff', style:'Aegis shields and falling comets' },
};
AE.KEYWORDS = {
  bulwark:{ icon:'\u{1F6E1}', label:'Bulwark', text:'Enemies in this lane must attack this first.' },
  rush:   { icon:'\u26A1',    label:'Rush',    text:'Can attack the turn it is played.' },
  drain:  { icon:'\u{1FA78}', label:'Drain',   text:'Damage it deals also heals your hero.' },
  barbs:  { icon:'\u{1F335}', label:'Barbs',   text:'Attackers take 1 damage back.' },
  aegis:  { icon:'\u{1F52E}', label:'Aegis',   text:'The first damage it takes is negated.' },
  venom:  { icon:'\u2620',    label:'Venom',   text:'Any creature it damages is destroyed.' },
  rally:  { icon:'\u{1F4EF}', label:'Rally',   text:'When played, your other creatures gain +1 attack.' },
  echo:   { icon:'\u{1F300}', label:'Echo',    text:'When played, draw a card.' },
  mend:   { icon:'\u{1F49A}', label:'Mend',    text:'When played, heal your hero.' },
};
// C(id, name, faction, cost, type, atk, hp, rarity, keywords, fx, artGlyph, rulesText, flavor)
function C(id,name,f,cost,type,atk,hp,rar,kw,fx,glyph,text,flavor){
  return {id,name,faction:f,cost,type,atk,hp,rarity:rar,kw:kw||[],fx:fx||null,glyph,text,flavor};
}
AE.CARDS = [
 // ---- EMBER (13): fast, burn, rush ----
 C('e01','Cinder Pup','ember',1,'creature',2,1,'common',['rush'],null,'\u{1F43A}','Rush','It fetches sticks. The sticks are on fire.'),
 C('e02','Spark Acolyte','ember',1,'creature',1,2,'common',[],{kind:'blast',n:1},'\u{1F9D9}','Arrival: deal 1 damage to a random enemy creature.','First lesson: everything burns eventually.'),
 C('e03','Ember Lancer','ember',2,'creature',3,2,'common',['rush'],null,'\u{1F3C7}','Rush','Her lance is lit. So is her temper.'),
 C('e04','Kindle Imp','ember',2,'creature',2,2,'common',['echo'],null,'\u{1F608}','Echo — draw a card.','It trades secrets for sparks.'),
 C('e05','Flame Juggler','ember',3,'creature',3,3,'rare',['barbs'],null,'\u{1F938}','Barbs — attackers take 1 back.','Catch. Catch. Ouch. Catch.'),
 C('e06','Ashen Duelist','ember',3,'creature',4,2,'rare',['drain'],null,'\u2694','Drain — its damage heals your hero.','He duels at dawn, when the ash is warm.'),
 C('e07','Magma Brute','ember',4,'creature',4,5,'rare',['bulwark'],null,'\u{1F30B}','Bulwark','The mountain walks, slowly, toward you.'),
 C('e08','Pyre Herald','ember',4,'creature',3,4,'rare',['rally'],null,'\u{1F525}','Rally — your other creatures gain +1 attack.','She announces the fire before it arrives.'),
 C('e09','Cinderfall','ember',3,'spell',0,0,'rare',[],{kind:'laneDmg',n:2},'\u2604','Deal 2 damage to all enemy creatures in a lane.','The sky over Emberhold rains twice a year.'),
 C('e10','Ignite','ember',2,'spell',0,0,'common',[],{kind:'dmg',n:3},'\u{1F4A5}','Deal 3 damage to any creature.','One word. One very bad day.'),
 C('e11','Phoenix Matriarch','ember',6,'creature',5,5,'epic',['rush','drain'],null,'\u{1F426}','Rush. Drain.','She has died nine times. It never took.'),
 C('e12','Worldpyre Dragon','ember',8,'creature',8,7,'legendary',['rush','barbs'],{kind:'blastAll',n:2},'\u{1F409}','Rush. Barbs. Arrival: deal 2 to all enemy creatures.','When it wakes, maps are redrawn in ash.'),
 C('e13','Second Sunrise','ember',5,'spell',0,0,'epic',[],{kind:'buffAll',n:2},'\u{1F305}','Your creatures gain +2/+1.','Dawn, but angrier.'),
 // ---- TIDE (13): draw, heal, control ----
 C('t01','Pond Sprite','tide',1,'creature',1,2,'common',['echo'],null,'\u{1F9DA}','Echo — draw a card.','She knows every ripple by name.'),
 C('t02','Shell Guard','tide',2,'creature',1,4,'common',['bulwark'],null,'\u{1F422}','Bulwark','Unbothered. Moisturized. In its lane.'),
 C('t03','Reef Stinger','tide',2,'creature',2,2,'common',['venom'],null,'\u{1F419}','Venom — destroys any creature it damages.','A polite sting. A final one.'),
 C('t04','Tidecaller','tide',3,'creature',2,4,'rare',['mend'],{kind:'heal',n:3},'\u{1F30A}','Mend — heal your hero for 3.','The sea answers her like an old friend.'),
 C('t05','Mist Dancer','tide',3,'creature',3,3,'rare',['aegis'],null,'\u{1F483}','Aegis — negates the first damage.','You cannot hit what the fog loves.'),
 C('t06','Coral Golem','tide',4,'creature',3,6,'rare',['bulwark','barbs'],null,'\u{1FAB8}','Bulwark. Barbs.','A reef that decided to stand up.'),
 C('t07','Storm Eel','tide',4,'creature',4,3,'rare',['rush'],null,'\u{1F40D}','Rush','Lightning, but it swims.'),
 C('t08','Deep Oracle','tide',5,'creature',3,5,'epic',['echo','mend'],{kind:'heal',n:2},'\u{1F52E}','Echo. Mend 2.','She reads tomorrow in the undertow.'),
 C('t09','Riptide','tide',2,'spell',0,0,'common',[],{kind:'bounce'},'\u{1F300}','Return an enemy creature to its owner\u2019s hand.','The shore gives nothing back for free.'),
 C('t10','Healing Rain','tide',3,'spell',0,0,'common',[],{kind:'healAll',n:3},'\u{1F327}','Heal your hero and creatures for 3.','It rains upward in the Tidebound Court.'),
 C('t11','Kraken of the Ninth Deep','tide',7,'creature',7,8,'legendary',['bulwark','drain'],null,'\u{1F991}','Bulwark. Drain.','Nine deeps down, something is patient.'),
 C('t12','Tsunami Decree','tide',6,'spell',0,0,'epic',[],{kind:'laneDmg',n:4},'\u{1F30A}','Deal 4 damage to all enemy creatures in a lane.','Signed, sealed, submerged.'),
 C('t13','Pearl Archivist','tide',3,'creature',2,3,'rare',['echo'],{kind:'draw2'},'\u{1F4DA}','Echo — draw 2 cards instead of 1.','Every pearl is a page. She has read the sea.'),
 // ---- THORN (13): walls, venom, growth ----
 C('h01','Bramble Cub','thorn',1,'creature',1,3,'common',['barbs'],null,'\u{1F43B}','Barbs','Hugging is discouraged.'),
 C('h02','Thorn Archer','thorn',2,'creature',3,1,'common',[],{kind:'blast',n:1},'\u{1F3F9}','Arrival: deal 1 damage to a random enemy creature.','Her arrows grow back. Yours do not.'),
 C('h03','Venomcap Shaman','thorn',2,'creature',2,2,'common',['venom'],null,'\u{1F344}','Venom','The mushrooms told him everything.'),
 C('h04','Rootwall Elder','thorn',3,'creature',1,6,'rare',['bulwark','mend'],{kind:'heal',n:2},'\u{1F333}','Bulwark. Mend 2.','Older than the road. Older than the war.'),
 C('h05','Wildcat Prowler','thorn',3,'creature',4,2,'rare',['rush'],null,'\u{1F406}','Rush','You hear it exactly once.'),
 C('h06','Spore Druid','thorn',4,'creature',3,4,'rare',['rally'],null,'\u{1F33F}','Rally — your other creatures gain +1 attack.','The forest marches when she hums.'),
 C('h07','Briar Titan','thorn',5,'creature',4,7,'epic',['bulwark','barbs'],null,'\u{1F98F}','Bulwark. Barbs.','A hedge with opinions and momentum.'),
 C('h08','Nightshade Assassin','thorn',4,'creature',3,3,'epic',['venom','rush'],null,'\u{1F977}','Venom. Rush.','The garden keeps its own ledger.'),
 C('h09','Overgrowth','thorn',3,'spell',0,0,'rare',[],{kind:'buffAll',n:1},'\u{1F331}','Your creatures gain +1/+2.','Spring, weaponized.'),
 C('h10','Thorn Lash','thorn',1,'spell',0,0,'common',[],{kind:'dmg',n:2},'\u{1F33E}','Deal 2 damage to any creature.','The vine remembers every hand.'),
 C('h11','Ancient Worldroot','thorn',8,'creature',6,10,'legendary',['bulwark','mend','rally'],{kind:'heal',n:5},'\u{1F332}','Bulwark. Rally. Mend 5.','All forests are one forest, dreaming.'),
 C('h12','Pack Howl','thorn',4,'spell',0,0,'rare',[],{kind:'summon',card:'h05',n:2},'\u{1F43A}','Summon two Wildcat Prowlers in random lanes.','Answer the howl or be the answer.'),
 C('h13','Mossback Behemoth','thorn',6,'creature',5,8,'epic',['barbs','drain'],null,'\u{1F9A3}','Barbs. Drain.','A hill that grazes on armies.'),
 // ---- STAR (13): aegis, comets, arcane ----
 C('s01','Starlight Squire','star',1,'creature',2,2,'common',['aegis'],null,'\u{1F31F}','Aegis — negates the first damage.','His shield is small. His courage is not.'),
 C('s02','Comet Sprite','star',2,'creature',3,1,'common',['rush'],null,'\u2604','Rush','It fell for a thousand years to land here.'),
 C('s03','Void Scholar','star',2,'creature',1,3,'common',['echo'],null,'\u{1F4D6}','Echo — draw a card.','She footnotes the abyss.'),
 C('s04','Astral Knight','star',3,'creature',3,4,'rare',['aegis','bulwark'],null,'\u265E','Aegis. Bulwark.','Sworn to a constellation that fell.'),
 C('s05','Moon Priestess','star',3,'creature',2,4,'rare',['mend','drain'],{kind:'heal',n:2},'\u{1F319}','Mend 2. Drain.','The moon lends; she collects.'),
 C('s06','Gravity Warden','star',4,'creature',2,6,'rare',['bulwark'],{kind:'blast',n:2},'\u{1FA90}','Bulwark. Arrival: deal 2 to a random enemy creature.','He decides which way is down.'),
 C('s07','Nova Channeler','star',5,'creature',5,4,'epic',['rally'],null,'\u{1F4AB}','Rally — your other creatures gain +1 attack.','She bottles small suns for emergencies.'),
 C('s08','Eclipse Serpent','star',5,'creature',4,5,'epic',['venom','aegis'],null,'\u{1F40D}','Venom. Aegis.','It swallows light and keeps the change.'),
 C('s09','Starfall','star',4,'spell',0,0,'rare',[],{kind:'dmg',n:4},'\u2604','Deal 4 damage to any creature.','Make a wish. Duck.'),
 C('s10','Arcane Insight','star',2,'spell',0,0,'common',[],{kind:'draw2'},'\u{1F52D}','Draw 2 cards.','The stars are just very old gossip.'),
 C('s11','Celestine, First Light','star',7,'creature',6,6,'legendary',['aegis','drain','rally'],null,'\u{1F47C}','Aegis. Drain. Rally.','Dawn has a general, and she is kind.'),
 C('s12','Meteor Swarm','star',6,'spell',0,0,'epic',[],{kind:'blastAll',n:3},'\u{1F320}','Deal 3 damage to all enemy creatures.','The sky files its complaint.'),
 C('s13','Ward of Dawn','star',2,'spell',0,0,'common',[],{kind:'shieldAll'},'\u{1F6E1}','Give your creatures Aegis.','Morning, worn as armor.'),
];
AE.CARD_BY_ID = {}; AE.CARDS.forEach(c=>AE.CARD_BY_ID[c.id]=c);
// Campaign ladder: 5 named rivals, each a faction deck + hero power + taunts.
AE.OPPONENTS = [
 { id:'pip', name:'Pip Emberwick', title:'The Kindling Kid', faction:'ember', glyph:'\u{1F525}', hp:22, power:'spark',
   powerText:'Spark (2): deal 1 damage to a random enemy creature.',
   taunt:'Bet you can\u2019t catch me!', winLine:'Okay okay — you\u2019re officially on fire.',
   loseLine:'Ha! Told you I was fast!', deckMix:['ember','ember','star'], reward:'Unlocks Tidebound Court duels' },
 { id:'mara', name:'Captain Mara Vane', title:'Terror of the Ninth Deep', faction:'tide', glyph:'\u{1F30A}', hp:26, power:'tide',
   powerText:'Undertow (2): heal your hero for 2 and draw a card.',
   taunt:'The deep always collects, duelist.', winLine:'Fair winds to you. The deep respects you now.',
   loseLine:'Another name for the ledger of the drowned.', deckMix:['tide','tide','thorn'], reward:'Unlocks Thornwild Pact duels' },
 { id:'bramble', name:'Old Bramble', title:'Warden of the Worldroot', faction:'thorn', glyph:'\u{1F333}', hp:30, power:'root',
   powerText:'Rootmend (2): give a friendly creature +0/+3 and Barbs.',
   taunt:'Grow roots, little sprout. Or be pruned.', winLine:'Hmph. The forest bends for you, sprout.',
   loseLine:'The forest is patient. You were not.', deckMix:['thorn','thorn','tide'], reward:'Unlocks Starfall Order duels' },
 { id:'seraphine', name:'Seraphine Vale', title:'Knight of the Fallen Constellation', faction:'star', glyph:'\u2728', hp:32, power:'nova',
   powerText:'Novabolt (2): deal 2 damage to any creature.',
   taunt:'I swore an oath to a dead star. Imagine my aim.', winLine:'The fallen star shines on you now.',
   loseLine:'The oath holds. Come back brighter.', deckMix:['star','star','ember'], reward:'Unlocks the Aetherfall final' },
 { id:'aurelion', name:'AURELION', title:'The Aetherfall Itself', faction:'star', glyph:'\u{1F409}', hp:36, power:'aether',
   powerText:'Aetherfall (2): deal 1 damage to all enemy creatures.',
   taunt:'I am the sky, falling. Stand under me.', winLine:'...The sky yields. Aetherfall is yours, champion.',
   loseLine:'The sky does not negotiate.', deckMix:['ember','tide','thorn','star'], reward:'Champion of Aetherfall' },
];
AE.HERO_POWERS = {
  spark:{name:'Spark',cost:2,icon:'\u{1F525}',text:'Deal 1 to a random enemy creature.'},
  tide:{name:'Undertow',cost:2,icon:'\u{1F30A}',text:'Heal 2 and draw a card.'},
  root:{name:'Rootmend',cost:2,icon:'\u{1F33F}',text:'A friendly creature gains +0/+3 and Barbs.'},
  nova:{name:'Novabolt',cost:2,icon:'\u2728',text:'Deal 2 to any creature.'},
  aether:{name:'Aetherfall',cost:2,icon:'\u{1F320}',text:'Deal 1 to all enemy creatures.'},
  dawn:{name:'Dawncall',cost:2,icon:'\u{1F305}',text:'Heal your hero for 2.'},
};
AE.DIFFICULTIES = {
  story:{name:'Story',hpBonus:-4,ai:'gentle',desc:'Rivals start weaker; AI trades kindly.'},
  classic:{name:'Classic',hpBonus:0,ai:'sharp',desc:'The intended duel. AI hunts lethal and value.'},
  expert:{name:'Expert',hpBonus:6,ai:'ruthless',desc:'Rivals start stronger; AI plays for lethal every turn.'},
};
AE.LANE_NAMES = ['EMBER LANE','AETHER LANE','THORN LANE'];
AE.LANE_ICONS = ['\u{1F525}','\u2728','\u{1F33F}'];
