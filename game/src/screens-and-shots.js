// AETHERFALL DUEL — title, campaign ladder, codex, how-to, settings, mulligan,
// win/loss screens, keyboard controls, and deterministic ?shot= demo states.
AE.UI.playerFaction='ember'; AE.UI.difficulty='classic';
AE.loadProgress=function(){ try{ const p=JSON.parse(localStorage.getItem('aetherfall-progress')); if(p)AE.UI.progress=p; }catch(e){} };
AE.saveProgress=function(){ try{ localStorage.setItem('aetherfall-progress',JSON.stringify(AE.UI.progress)); }catch(e){} };
AE.overlay=function(html){ AE.$('#overlay-root').innerHTML='<div class="overlay"><div class="panel">'+html+'</div></div>'; };
AE.closeOverlay=function(){ AE.$('#overlay-root').innerHTML=''; };
AE.showTitle=function(){
  AE.UI.S=null; AE.closeOverlay();
  AE.$('#view-battle').classList.add('hidden'); AE.$('#view-title').classList.remove('hidden');
  const fanIds=['e12','t11','h11','s11','e11'];
  const fan=fanIds.map((id,i)=>{ const c=AE.CARD_BY_ID[id];
    return AE.cardHTML(c,{flavor:true,style:'left:'+(i*104)+'px;top:'+(Math.abs(i-2)*16)+'px;transform:rotate('+((i-2)*7)+'deg);z-index:'+i});
  }).join('');
  const ladder=AE.OPPONENTS.map((o,i)=>{
    const locked=i>AE.UI.progress.unlocked; const stars=AE.UI.progress.stars[o.id]||0;
    return '<div class="rival'+(locked?' locked':'')+'"><div class="g">'+(locked?'\u{1F512}':o.glyph)+'</div>'
      +'<div class="rn">'+AE.esc(o.name)+'</div><div class="rt">'+AE.esc(o.title)+'</div>'
      +'<div class="stars2">'+'\u2605'.repeat(stars)+'\u2606'.repeat(3-stars)+'</div>'
      +'<div class="rt">\u2764'+o.hp+' HP · '+AE.FACTIONS[o.faction].name+'</div></div>';
  }).join('');
  AE.$('#view-title').innerHTML=
    '<div class="logo"><div class="over">\u2726 THE SKY IS FALLING · HOLD THREE LANES \u2726</div>'
    +'<h1>AETHERFALL DUEL</h1>'
    +'<div class="sub"><b>52 original cards</b> · <b>4 factions</b> · <b>9 keywords</b> · <b>3-lane battlefield</b> · <b>5-rival campaign</b> · a rival AI that hunts lethal</div></div>'
    +'<div class="title-grid"><div class="fan">'+fan+'</div><div class="menu">'
    +'<button class="bigbtn" id="m-campaign"><span class="t">\u{1F3C6} CAMPAIGN LADDER</span><br><span class="d">Climb from Pip Emberwick to AURELION, the falling sky itself. Win to unlock the next rival.</span></button>'
    +'<button class="bigbtn" id="m-quick"><span class="t">\u2694 QUICK DUEL</span><br><span class="d">Instant duel vs a random unlocked rival. Mulligan, curve out, break their lanes.</span></button>'
    +'<button class="bigbtn" id="m-codex"><span class="t">\u{1F4D6} CARD CODEX — ALL 52 CARDS</span><br><span class="d">Ember burn · Tide draw &amp; mend · Thorn walls &amp; venom · Star aegis &amp; comets.</span></button>'
    +'<div style="display:flex;gap:10px"><button class="bigbtn" id="m-how" style="flex:1"><span class="t">\u2753 HOW TO PLAY</span></button>'
    +'<button class="bigbtn" id="m-settings" style="flex:1"><span class="t">\u2699 SETTINGS</span></button></div>'
    +'<div style="font-size:13.5px">Your faction: '+Object.keys(AE.FACTIONS).map(f=>
        '<button class="tab-f" data-f="'+f+'" style="padding:5px 11px;border-radius:8px;margin:2px;border:2px solid '+(AE.UI.playerFaction===f?'#ffd94d':'rgba(255,255,255,.4)')+';background:linear-gradient(150deg,'+AE.FACTIONS[f].c1+','+AE.FACTIONS[f].c2+');color:#fff;font-weight:900">'+AE.FACTIONS[f].icon+' '+AE.FACTIONS[f].name+'</button>').join('')
    +'<br>Difficulty: '+Object.keys(AE.DIFFICULTIES).map(d=>
        '<button class="tab-d" data-d="'+d+'" style="padding:5px 11px;border-radius:8px;margin:2px;border:2px solid '+(AE.UI.difficulty===d?'#ffd94d':'rgba(255,255,255,.4)')+';background:rgba(0,0,0,.45);color:#fff;font-weight:900">'+AE.DIFFICULTIES[d].name+'</button>').join('')
    +'</div></div></div>'
    +'<div class="faction-row">'+Object.values(AE.FACTIONS).map(f=>
        '<div class="fchip" style="background:linear-gradient(150deg,'+f.c1+'bb,'+f.c2+'dd)"><span class="fn">'+f.icon+' '+f.title.toUpperCase()+'</span><br><span class="fs">'+f.style+'</span></div>').join('')+'</div>'
    +'<div class="ladder" style="margin-top:10px">'+ladder+'</div>';
  AE.$('#m-campaign').onclick=()=>AE.showCampaign();
  AE.$('#m-quick').onclick=()=>{ const pool=AE.OPPONENTS.slice(0,AE.UI.progress.unlocked+1);
    AE.startDuel(pool[Math.floor(Math.random()*pool.length)]); };
  AE.$('#m-codex').onclick=()=>AE.showCodex(AE.UI.playerFaction);
  AE.$('#m-how').onclick=()=>AE.showHowTo();
  AE.$('#m-settings').onclick=()=>AE.showSettings();
  document.querySelectorAll('.tab-f').forEach(b=>b.onclick=()=>{ AE.UI.playerFaction=b.dataset.f; AE.Sound.play('select'); AE.showTitle(); });
  document.querySelectorAll('.tab-d').forEach(b=>b.onclick=()=>{ AE.UI.difficulty=b.dataset.d; AE.Sound.play('select'); AE.showTitle(); });
};
AE.showCampaign=function(){
  AE.overlay('<h2>\u{1F3C6} CAMPAIGN LADDER</h2><p style="text-align:center">Five rivals hold the falling sky. Beat one to unlock the next. '
    +'Difficulty: <b>'+AE.DIFFICULTIES[AE.UI.difficulty].name+'</b> — '+AE.DIFFICULTIES[AE.UI.difficulty].desc+'</p>'
    +'<div class="camp-row">'+AE.OPPONENTS.map((o,i)=>{
      const locked=i>AE.UI.progress.unlocked; const stars=AE.UI.progress.stars[o.id]||0; const f=AE.FACTIONS[o.faction];
      return '<button class="camp" data-opp="'+i+'" '+(locked?'disabled':'')+' style="background:linear-gradient(120deg,'+f.c2+'dd,rgba(0,0,0,.5))">'
        +'<span class="g">'+(locked?'\u{1F512}':o.glyph)+'</span><span><span class="cn">'+(i+1)+'. '+AE.esc(o.name)+'</span> '
        +'<span style="color:#ffd94d">'+'\u2605'.repeat(stars)+'\u2606'.repeat(3-stars)+'</span><br>'
        +'<span class="ct">'+AE.esc(o.title)+' · \u201C'+AE.esc(o.taunt)+'\u201D</span><br>'
        +'<span class="ct">'+AE.HERO_POWERS[o.power].icon+' '+AE.esc(o.powerText)+'</span></span>'
        +'<span class="meta">\u2764 '+o.hp+' HP<br>'+f.icon+' '+f.title+'<br>'+AE.esc(o.reward)+'</span></button>';
    }).join('')+'</div><button class="closebtn" id="ov-close">\u2190 BACK</button>');
  document.querySelectorAll('[data-opp]').forEach(b=>b.onclick=()=>AE.startDuel(AE.OPPONENTS[+b.dataset.opp]));
  AE.$('#ov-close').onclick=()=>AE.closeOverlay();
};
AE.showCodex=function(faction){
  const cards=AE.CARDS.filter(c=>c.faction===faction);
  const f=AE.FACTIONS[faction];
  AE.overlay('<h2>\u{1F4D6} CARD CODEX</h2><p style="text-align:center">52 cards · 4 factions · 9 keywords: '
    +Object.values(AE.KEYWORDS).map(k=>k.icon+' <b>'+k.label+'</b>').join(' · ')+'</p>'
    +'<div class="tabs">'+Object.keys(AE.FACTIONS).map(k=>'<button data-codex="'+k+'" class="'+(k===faction?'on':'')+'" style="background:linear-gradient(150deg,'+AE.FACTIONS[k].c1+','+AE.FACTIONS[k].c2+')">'+AE.FACTIONS[k].icon+' '+AE.FACTIONS[k].name+' (13)</button>').join('')+'</div>'
    +'<h3 style="text-align:center">'+f.icon+' '+f.title+' — '+f.style+'</h3>'
    +'<div class="codex-grid">'+cards.map(c=>AE.cardHTML(c,{flavor:true})).join('')+'</div>'
    +'<button class="closebtn" id="ov-close">CLOSE CODEX</button>');
  document.querySelectorAll('[data-codex]').forEach(b=>b.onclick=()=>AE.showCodex(b.dataset.codex));
  AE.$('#ov-close').onclick=()=>AE.closeOverlay();
};
AE.showHowTo=function(){
  AE.overlay('<h2>\u2753 HOW TO PLAY AETHERFALL DUEL</h2>'
    +'<h3>\u{1F3AF} Goal</h3><p>Reduce the rival hero to 0 HP. You start at 30 HP with a 30-card deck built from your faction plus the Starfall Order.</p>'
    +'<h3>\u{1F48E} Mana &amp; turns</h3><p>Each turn your mana crystals grow by 1 (max 10) and refill. Draw 1 card per turn. Empty deck = escalating fatigue damage. Hand limit 10.</p>'
    +'<h3>\u2694 Three lanes</h3><p>Play creatures into the <b>Ember</b>, <b>Aether</b> or <b>Thorn</b> lane (max 2 per lane per side). A creature fights only inside its own lane: clear the lane to strike the hero directly. Empty-lane pressure wins games.</p>'
    +'<h3>\u{1F0CF} Playing &amp; attacking</h3><ul><li>Click a hand card (or press <b>1–9</b>), then click a glowing lane or target.</li>'
    +'<li>Click a green-glowing creature, then a red-glowing target — or press <b>F</b> to strike the hero through an open lane.</li>'
    +'<li>Creatures wait a turn before attacking unless they have <b>Rush</b>. <b>Space</b> ends your turn. <b>Esc</b> cancels.</li>'
    +'<li>Your hero power costs 2\u{1F48E}, once per turn.</li></ul>'
    +'<h3>\u2726 The 9 keywords</h3><ul>'+Object.values(AE.KEYWORDS).map(k=>'<li>'+k.icon+' <b>'+k.label+'</b> — '+k.text+'</li>').join('')+'</ul>'
    +'<h3>\u{1F916} The rival AI</h3><p>It checks lethal first, plays on curve into open lanes, removes your biggest threat, bounces your expensive creatures, and takes clean trades. On Expert it also takes losing trades to break your Bulwarks.</p>'
    +'<button class="closebtn" id="ov-close">TO THE DUEL \u2694</button>');
  AE.$('#ov-close').onclick=()=>AE.closeOverlay();
};
AE.showSettings=function(){
  AE.overlay('<h2>\u2699 SETTINGS</h2>'
    +'<div class="setrow"><span>\u{1F50A} Sound effects &amp; ambient pad</span><button class="closebtn" id="set-sound" style="margin:0;padding:8px 22px">'+(AE.UI.settings.sound?'ON':'OFF')+'</button></div>'
    +'<div class="setrow"><span>\u23E9 Animation speed</span><span>'+[1,1.6,2.4].map(v=>'<button class="spd" data-v="'+v+'" style="padding:7px 14px;margin:2px;border-radius:8px;border:2px solid '+(AE.UI.settings.speed===v?'#ffd94d':'rgba(255,255,255,.4)')+';background:rgba(0,0,0,.45);color:#fff;font-weight:900">'+v+'\u00D7</button>').join('')+'</span></div>'
    +'<div class="setrow"><span>\u{1F3C6} Campaign progress</span><span>'+(AE.UI.progress.unlocked+1)+' / 5 rivals unlocked · '+Object.values(AE.UI.progress.stars).reduce((a,b)=>a+b,0)+' \u2605 earned</span></div>'
    +'<div class="setrow"><span>\u{1F5D1} Reset campaign</span><button class="closebtn" id="set-reset" style="margin:0;padding:8px 22px">RESET</button></div>'
    +'<button class="closebtn" id="ov-close">DONE</button>');
  AE.$('#set-sound').onclick=()=>{ AE.UI.settings.sound=!AE.UI.settings.sound; AE.Sound.enabled=AE.UI.settings.sound;
    if(AE.UI.settings.sound){ AE.Sound.ensure(); AE.Sound.ambient(); } else AE.Sound.stopAmbient(); AE.showSettings(); };
  document.querySelectorAll('.spd').forEach(b=>b.onclick=()=>{ AE.UI.settings.speed=+b.dataset.v; AE.showSettings(); });
  AE.$('#set-reset').onclick=()=>{ AE.UI.progress={unlocked:0,stars:{}}; AE.saveProgress(); AE.showSettings(); };
  AE.$('#ov-close').onclick=()=>AE.closeOverlay();
};
AE.startDuel=function(opponent,seed){
  AE.closeOverlay(); AE.Sound.ensure(); if(AE.UI.settings.sound)AE.Sound.ambient();
  AE.UI.S=AE.newDuel({opponent,difficulty:AE.UI.difficulty,playerFaction:AE.UI.playerFaction,seed:seed||(Date.now()%1000000000)});
  AE.UI.selectedHand=-1; AE.UI.selectedCreature=null; AE.UI.busy=false;
  AE.$('#view-title').classList.add('hidden'); AE.$('#view-battle').classList.remove('hidden');
  AE.renderBattle(); AE.showMulligan();
};
AE.showMulligan=function(){
  const S=AE.UI.S; const toss=new Set();
  const draw=()=>{
    AE.overlay('<h2>\u{1F0CF} OPENING HAND — MULLIGAN</h2><p style="text-align:center">'
      +AE.esc(S.opponent.name)+': \u201C'+AE.esc(S.opponent.taunt)+'\u201D<br>Click cards to toss them back for fresh draws. Cheap creatures and removal keep best.</p>'
      +'<div class="mull-row">'+S.heroes.player.hand.map((id,i)=>AE.cardHTML(AE.CARD_BY_ID[id],{flavor:true,cls:'card'+(toss.has(i)?' toss':''),attrs:'data-mull="'+i+'"',style:'cursor:pointer'})).join('')+'</div>'
      +'<p style="text-align:center">Your deck: '+AE.FACTIONS[AE.UI.playerFaction].icon+' '+AE.FACTIONS[AE.UI.playerFaction].title+' + \u2728 Starfall Order · 30 cards · Hero power \u{1F305} Dawncall</p>'
      +'<button class="closebtn" id="mull-go">'+(toss.size?'TOSS '+toss.size+' &amp; BEGIN \u2694':'KEEP HAND &amp; BEGIN \u2694')+'</button>');
    document.querySelectorAll('[data-mull]').forEach(el=>el.onclick=()=>{ const i=+el.dataset.mull; toss.has(i)?toss.delete(i):toss.add(i); AE.Sound.play('select'); draw(); });
    AE.$('#mull-go').onclick=()=>{ if(toss.size)AE.mulligan(S,'player',[...toss]); AE.aiMulligan(S);
      S.phase='play'; AE.closeOverlay(); AE.beginTurn(S,'player'); AE.Sound.play('turn');
      AE.banner('YOUR TURN — Turn 1',true); AE.renderBattle(); };
  };
  draw();
};
AE.showEndScreen=function(){
  const S=AE.UI.S; const won=S.winner==='player';
  const stars=won?(S.heroes.player.hp>=20?3:S.heroes.player.hp>=10?2:1):0;
  const idx=AE.OPPONENTS.indexOf(S.opponent);
  let unlockText='';
  if(won){ AE.UI.progress.stars[S.opponent.id]=Math.max(AE.UI.progress.stars[S.opponent.id]||0,stars);
    if(idx===AE.UI.progress.unlocked&&idx<4){ AE.UI.progress.unlocked=idx+1; unlockText='\u{1F513} Unlocked: '+AE.OPPONENTS[idx+1].name+' — '+AE.OPPONENTS[idx+1].title; }
    else if(idx===4) unlockText='\u{1F451} CHAMPION OF AETHERFALL — the sky is yours.';
    AE.saveProgress(); }
  AE.Sound.play(won?'win':'lose');
  AE.overlay('<div class="endpanel"><div style="font-size:64px">'+(won?'\u{1F3C6}':'\u{1F480}')+'</div>'
    +'<div class="big '+(won?'winbig':'losebig')+'">'+(won?'VICTORY!':'DEFEAT')+'</div>'
    +'<p style="font-size:18px">'+(won?AE.esc(S.opponent.name)+': \u201C'+AE.esc(S.opponent.winLine)+'\u201D'
      :AE.esc(S.opponent.name)+': \u201C'+AE.esc(S.opponent.loseLine)+'\u201D')+'</p>'
    +(won?'<div style="font-size:40px;color:#ffd94d;letter-spacing:8px">'+'\u2605'.repeat(stars)+'<span style="color:#665">'+'\u2606'.repeat(3-stars)+'</span></div>':'')
    +'<div class="endstats">'
    +'<div><div class="v">'+Math.max(0,S.heroes.player.hp)+'</div><div class="k">YOUR HP LEFT</div></div>'
    +'<div><div class="v">'+Math.max(0,S.heroes.enemy.hp)+'</div><div class="k">RIVAL HP LEFT</div></div>'
    +'<div><div class="v">'+S.turn+'</div><div class="k">TURNS</div></div>'
    +'<div><div class="v">'+S.stats.played+'</div><div class="k">CARDS PLAYED</div></div>'
    +'<div><div class="v">'+S.stats.kills+'</div><div class="k">CREATURES SLAIN</div></div>'
    +'<div><div class="v">'+S.stats.damage+'</div><div class="k">DAMAGE DEALT</div></div></div>'
    +(unlockText?'<p style="font-size:18px;color:#ffd98c;font-weight:900">'+unlockText+'</p>':'')
    +'<div class="endbtns">'
    +(won&&idx<4?'<button id="end-next">NEXT RIVAL \u25B6 '+AE.esc(AE.OPPONENTS[idx+1].name)+'</button>':'')
    +'<button id="end-retry" class="'+(won&&idx<4?'alt':'')+'">\u{1F501} '+(won?'REMATCH':'RETRY DUEL')+'</button>'
    +'<button id="end-title" class="alt">\u{1F3E0} TITLE</button></div></div>');
  const nx=AE.$('#end-next'); if(nx)nx.onclick=()=>AE.startDuel(AE.OPPONENTS[idx+1]);
  AE.$('#end-retry').onclick=()=>AE.startDuel(S.opponent);
  AE.$('#end-title').onclick=()=>AE.showTitle();
  if(won){ const stage=AE.$('#stage'); for(let i=0;i<7;i++) setTimeout(()=>AE.burst(stage,['#ffd94d','#ff7a3c','#3ec6e0','#7ed957'][i%4]),i*160); }
};
// ---------- deterministic screenshot states ----------
AE.shotState=function(kind){
  AE.UI.difficulty='classic'; AE.UI.playerFaction='ember';
  AE.UI.progress={unlocked:4,stars:{pip:3,mara:3,bramble:2,seraphine:2}};
  if(kind==='title'){ AE.showTitle(); return; }
  const opp=AE.OPPONENTS[4];
  const S=AE.newDuel({opponent:opp,difficulty:'classic',playerFaction:'ember',seed:20261218});
  AE.UI.S=S; S.phase='play'; S.turn=7; S.active='player';
  const put=(side,lane,id,atk,hp,ready)=>{ const c=AE.makeCreature(id,side,lane);
    if(atk!==undefined)c.atk=atk; if(hp!==undefined){c.hp=hp;} c.ready=!!ready; c.justPlayed=false; S.board[side][lane].push(c); return c; };
  S.board={player:[[],[],[]],enemy:[[],[],[]]};
  put('enemy',0,'s11',6,4); put('enemy',0,'e08',4,4);
  put('enemy',1,'h11',6,8); put('enemy',1,'t03',2,2);
  put('enemy',2,'t11',7,6);
  put('player',0,'e11',5,5,true); put('player',0,'s04',3,3,true);
  put('player',1,'h07',4,5,true); put('player',1,'e07',4,5,true);
  const venom=put('player',2,'s08',4,5,true); put('player',2,'e05',3,2,true);
  S.heroes.player.hp=18; S.heroes.player.mana=7; S.heroes.player.manaMax=9;
  S.heroes.player.hand=['e12','s09','e09','t10','e03','s13'];
  S.heroes.player.deck=S.heroes.player.deck.slice(0,14); S.heroes.player.discard=9;
  S.heroes.enemy.hp=14; S.heroes.enemy.mana=3; S.heroes.enemy.manaMax=9;
  S.heroes.enemy.hand=['e10','h08','s12','t09','e06'];
  S.heroes.enemy.deck=S.heroes.enemy.deck.slice(0,12); S.heroes.enemy.discard=11;
  S.stats={played:13,damage:31,kills:6,turns:7};
  S.log=['\u2694 Duel begins: You vs AURELION — The Aetherfall Itself',
    '\u{1F4AC} \u201CI am the sky, falling. Stand under me.\u201D',
    '\u{1F535} You play Phoenix Matriarch (6\u{1F48E} 5/5) in EMBER LANE.',
    '\u{1F4EF} Rally! Nova Channeler raises every allied blade (+1 attack).',
    '\u2620 Venom claims Coral Golem!',
    '\u{1F52E} Aegis absorbs the blow on Astral Knight!',
    '\u2694 Eclipse Serpent (4/5) attacks Kraken of the Ninth Deep (7/8).',
    '\u{1FA78} Drain heals You, the Aetherbound for 4.',
    '\u2014 Turn 7: You, the Aetherbound (7\u{1F48E}, 18 HP) \u2014'];
  AE.$('#view-title').classList.add('hidden'); AE.$('#view-battle').classList.remove('hidden');
  if(kind==='battle'){
    AE.UI.selectedCreature=venom.uid; AE.renderBattle();
    const b=AE.$('#banner'); b.textContent='\u2620 VENOM READY!';
    b.style.fontSize='34px'; b.style.opacity=1; b.style.top='252px';
  } else if(kind==='victory'){
    S.heroes.enemy.hp=0; S.heroes.player.hp=18; S.winner='player'; S.phase='over';
    AE.renderBattle(); AE.showEndScreen();
  } else if(kind==='defeat'){
    S.heroes.player.hp=0; S.heroes.enemy.hp=9; S.winner='enemy'; S.phase='over';
    AE.renderBattle(); AE.showEndScreen();
  }
};
// ---------- boot, scaling, keyboard, starfield ----------
AE.fitStage=function(){ const s=Math.min(innerWidth/1280,innerHeight/720);
  AE.$('#stage').style.transform='scale('+s+')'; };
AE.drawStars=function(){ const cv=AE.$('#starfield'); const ctx=cv.getContext('2d');
  const rng=AE.mulberry32(777);
  for(let i=0;i<260;i++){ const x=rng()*1280,y=rng()*720,r=rng()*1.7+0.3;
    ctx.fillStyle='rgba(255,240,200,'+(0.25+rng()*0.75)+')';
    ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    if(rng()>0.93){ ctx.strokeStyle='rgba(255,217,140,.7)'; ctx.beginPath();
      ctx.moveTo(x-6,y); ctx.lineTo(x+6,y); ctx.moveTo(x,y-6); ctx.lineTo(x,y+6); ctx.stroke(); } }
};
document.addEventListener('keydown',e=>{
  const S=AE.UI.S;
  if(e.key==='Escape'){ if(AE.$('#overlay-root').innerHTML&&!(S&&S.phase==='mulligan'))AE.closeOverlay();
    AE.UI.selectedHand=-1; AE.UI.selectedCreature=null; if(S)AE.renderBattle(); return; }
  if(!S||S.active!=='player'||AE.UI.busy||S.winner) return;
  if(e.key>='1'&&e.key<='9'){ const i=+e.key-1; if(i<S.heroes.player.hand.length)AE.clickHand(i); }
  else if(e.key===' '){ e.preventDefault(); AE.playerEndTurn(); }
  else if(e.key==='f'||e.key==='F') AE.strikeFace();
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const n=S.heroes.player.hand.length; if(!n)return;
    AE.UI.selectedHand=((AE.UI.selectedHand+(e.key==='ArrowRight'?1:-1))%n+n)%n; AE.renderBattle(); }
  else if(e.key==='Enter'&&AE.UI.selectedHand>=0){
    const card=AE.CARD_BY_ID[S.heroes.player.hand[AE.UI.selectedHand]];
    if(card.type==='creature'){ const lane=[0,1,2].find(l=>S.board.player[l].length<2); if(lane!==undefined)AE.clickLane(lane); }
    else AE.clickHand(AE.UI.selectedHand); }
});
window.addEventListener('resize',AE.fitStage);
AE.loadProgress(); AE.drawStars(); AE.fitStage();
const shot=new URLSearchParams(location.search).get('shot');
if(shot&&['title','battle','victory','defeat'].includes(shot)) AE.shotState(shot);
else AE.showTitle();
