// AETHERFALL DUEL — table UI: card rendering, lanes, hands, heroes, log, FX.
AE.UI = { S:null, selectedHand:-1, selectedCreature:null, busy:false, speed:1,
  settings:{ sound:true, speed:1 }, progress:{ unlocked:0, stars:{} } };
AE.$=function(sel){ return document.querySelector(sel); };
AE.esc=function(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); };
AE.rarityColor={common:'#b9c4de',rare:'#3ec6e0',epic:'#c99aff',legendary:'#ffd94d'};
AE.cardHTML=function(card,opts){
  opts=opts||{}; const f=AE.FACTIONS[card.faction];
  const atk=opts.atk!==undefined?opts.atk:card.atk, hp=opts.hp!==undefined?opts.hp:card.hp;
  const kwIcons=(opts.kw||card.kw).map(k=>'<span title="'+AE.KEYWORDS[k].label+'">'+AE.KEYWORDS[k].icon+'</span>').join('');
  return '<div class="'+(opts.cls||'card')+(card.type==='spell'?' spell':'')+'" style="--c1:'+f.c1+';--c2:'+f.c2+';'+(opts.style||'')+'" '+(opts.attrs||'')+'>'
    +'<div class="cost">'+card.cost+'</div>'
    +'<div class="rar" style="background:'+AE.rarityColor[card.rarity]+'" title="'+card.rarity+'"></div>'
    +(opts.aegis?'<div class="shieldring"></div>':'')
    +(kwIcons&&opts.mini?'<div class="kwrow">'+kwIcons+'</div>':'')
    +'<div class="art">'+card.glyph+'</div>'
    +'<div class="nm">'+AE.esc(card.name)+'</div>'
    +'<div class="tp">'+f.icon+' '+f.name+' · '+card.type+' · '+card.rarity+'</div>'
    +'<div class="tx">'+AE.esc(card.text)+'</div>'
    +(opts.flavor?'<div class="fl">\u201C'+AE.esc(card.flavor)+'\u201D</div>':'')
    +(card.type==='creature'?'<div class="atk" title="Attack">\u2694'+atk+'</div><div class="hp'+(hp<card.hp?' hurt':'')+'" title="Health">\u2764'+hp+'</div>':'')
    +(opts.keyhint?'<div class="keyhint">'+opts.keyhint+'</div>':'')
    +'</div>';
};
AE.heroHTML=function(S,side){
  const h=S.heroes[side]; const f=AE.FACTIONS[h.faction]; const p=AE.HERO_POWERS[h.power];
  const gems=Array.from({length:10},(_,i)=>'<span class="gem'+(i<h.mana?' on':'')+'"></span>').join('');
  const isPlayer=side==='player';
  return '<div class="hero" id="hero-'+side+'" style="background:linear-gradient(150deg,'+f.c1+'cc,'+f.c2+'ee)">'
    +'<div class="port">'+h.glyph+'</div><div class="hn">'+AE.esc(h.name)+'</div>'
    +'<div class="ht">'+f.icon+' '+f.title+' · Deck '+h.deck.length+' · Discard '+h.discard+'</div>'
    +'<div class="hprow"><div class="hheart">\u2764'+Math.max(0,h.hp)+'</div>'
    +'<div class="hpbar"><i style="width:'+Math.max(0,h.hp/h.maxHp*100)+'%"></i></div><b>'+Math.max(0,h.hp)+' / '+h.maxHp+' HP</b></div>'
    +'<div class="mana">'+gems+'<b>'+h.mana+' / '+h.manaMax+' \u{1F48E}</b></div>'
    +(isPlayer?'<button class="powerbtn" id="powerbtn" '+(h.powerUsed||h.mana<p.cost||S.active!=='player'||AE.UI.busy?'disabled':'')+'>'+p.icon+' <b>'+p.name+'</b> ('+p.cost+'\u{1F48E}) — '+p.text+'</button>'
      :'<div class="powerbtn">'+p.icon+' <b>'+p.name+'</b> ('+p.cost+'\u{1F48E}) — '+p.text+'</div>')
    +'</div>';
};
AE.renderBattle=function(){
  const S=AE.UI.S; if(!S) return;
  // opponent bar: piles + hand backs
  const eh=S.heroes.enemy;
  AE.$('#oppbar').innerHTML=
    '<div class="pile"><div class="box">\u{1F0CF}</div>DECK<br><b>'+eh.deck.length+'</b></div>'
    +'<div id="opp-hand">'+eh.hand.map((_,i)=>'<div class="back" style="--r:'+((i-(eh.hand.length-1)/2)*4)+'deg">\u2726</div>').join('')
    +'</div><div class="pile"><div class="box">\u{1F5D1}</div>DISCARD<br><b>'+eh.discard+'</b></div>'
    +'<div class="pile"><div class="box">\u{1F91A}</div>RIVAL HAND<br><b>'+eh.hand.length+' cards</b></div>';
  // lanes
  const sel=AE.UI.selectedCreature?AE.findCreature(S,AE.UI.selectedCreature):null;
  const legal=sel?AE.legalTargets(S,sel):null;
  const selCard=AE.UI.selectedHand>=0?AE.CARD_BY_ID[S.heroes.player.hand[AE.UI.selectedHand]]:null;
  AE.$('#lanes').innerHTML=[0,1,2].map(lane=>{
    const laneTarget=selCard&&selCard.type==='spell'&&selCard.fx&&selCard.fx.kind==='laneDmg';
    const playTarget=selCard&&selCard.type==='creature'&&S.board.player[lane].length<2;
    const slots=side=>{
      const cs=S.board[side][lane];
      let html=cs.map(c=>{
        const card=AE.CARD_BY_ID[c.cardId];
        const isTarget=legal&&side==='enemy'&&legal.creatures.some(t=>t.uid===c.uid)
          || selCard&&selCard.type==='spell'&&selCard.fx&&(selCard.fx.kind==='dmg'||selCard.fx.kind==='bounce')&&side==='enemy';
        const cls='card mini'+(side==='player'&&c.ready&&!c.attacked&&S.active==='player'&&!AE.UI.busy?' ready':'')
          +(side==='player'&&(!c.ready||c.attacked)?' sleeping':'')
          +(AE.UI.selectedCreature===c.uid?' selected':'')+(isTarget?' targetable':'');
        return AE.cardHTML(card,{cls,mini:true,atk:c.atk,hp:c.hp,kw:c.kw,aegis:c.aegis,
          attrs:'data-uid="'+c.uid+'" data-side="'+side+'" title="'+AE.esc(card.name)+' — '+AE.esc(card.text)+'"'});
      }).join('');
      for(let i=cs.length;i<2;i++) html+='<div class="slot-empty">'+(side==='player'&&playTarget?'\u2B07':'\u2726')+'</div>';
      return '<div class="slots">'+html+'</div>';
    };
    return '<div class="lane'+(laneTarget||playTarget?' targetable':'')+'" data-lane="'+lane+'">'
      +'<div class="lane-h">'+AE.LANE_ICONS[lane]+' '+AE.LANE_NAMES[lane]+'</div>'
      +slots('enemy')
      +'<div class="divider">\u2694 CLASH \u2694</div>'
      +slots('player')+'</div>';
  }).join('');
  // player bar: piles + hand
  const ph=S.heroes.player;
  AE.$('#playerbar').innerHTML=
    '<div class="pile"><div class="box">\u{1F0CF}</div>YOUR DECK<br><b>'+ph.deck.length+'</b></div>'
    +'<div id="hand">'+ph.hand.map((id,i)=>{
        const card=AE.CARD_BY_ID[id];
        return AE.cardHTML(card,{cls:'card handcard'+(AE.UI.selectedHand===i?' selected':'')+(card.cost>ph.mana?' unaffordable':''),
          attrs:'data-hand="'+i+'" title="'+AE.esc(card.name)+' — '+AE.esc(card.flavor)+'"',keyhint:String(i+1)});
      }).join('')+'</div>'
    +'<div class="pile"><div class="box">\u{1F5D1}</div>DISCARD<br><b>'+ph.discard+'</b></div>';
  // sidebar
  const myTurn=S.active==='player'&&!S.winner;
  AE.$('#side').innerHTML=
    AE.heroHTML(S,'enemy')
    +'<div id="turnbanner">'+(S.winner?(S.winner==='player'?'\u{1F3C6} VICTORY':'\u{1F480} DEFEAT')
      :'TURN '+S.turn+' · '+(myTurn?'\u{1F535} YOUR MOVE':'\u{1F534} RIVAL MOVES'))+'<br><span style="font-size:11.5px;letter-spacing:0">'
      +AE.esc(S.opponent.name)+' · '+AE.DIFFICULTIES[S.difficulty].name+'</span></div>'
    +'<div id="log">'+S.log.slice(-26).map(m=>'<div>'+AE.esc(m)+'</div>').join('')+'</div>'
    +AE.heroHTML(S,'player')
    +'<button id="endturn" '+(myTurn&&!AE.UI.busy?'':'disabled')+'>'+(myTurn?'END TURN \u23E9':'RIVAL TURN\u2026')+'</button>'
    +'<div class="sidebtns"><button id="btn-how">\u2753 How to play</button><button id="btn-codex">\u{1F4D6} Codex</button><button id="btn-quit">\u{1F3E0} Title</button></div>';
  const log=AE.$('#log'); log.scrollTop=log.scrollHeight;
  AE.bindBattle();
};
AE.bindBattle=function(){
  const S=AE.UI.S;
  document.querySelectorAll('[data-hand]').forEach(el=>el.onclick=()=>AE.clickHand(+el.dataset.hand));
  document.querySelectorAll('.mini').forEach(el=>el.onclick=ev=>{ ev.stopPropagation(); AE.clickCreature(+el.dataset.uid,el.dataset.side); });
  document.querySelectorAll('.lane').forEach(el=>el.onclick=()=>AE.clickLane(+el.dataset.lane));
  const et=AE.$('#endturn'); if(et) et.onclick=()=>AE.playerEndTurn();
  const pw=AE.$('#powerbtn'); if(pw) pw.onclick=()=>{ if(AE.useHeroPower(S,'player')){ AE.Sound.play('power'); AE.afterAction(); } };
  AE.$('#btn-how').onclick=()=>AE.showHowTo();
  AE.$('#btn-codex').onclick=()=>AE.showCodex('ember');
  AE.$('#btn-quit').onclick=()=>AE.showTitle();
};
AE.clickHand=function(i){
  const S=AE.UI.S; if(AE.UI.busy||S.active!=='player'||S.winner) return;
  const card=AE.CARD_BY_ID[S.heroes.player.hand[i]];
  if(card.cost>S.heroes.player.mana){ AE.banner('Not enough \u{1F48E} mana!'); AE.Sound.play('error'); return; }
  AE.UI.selectedCreature=null;
  if(card.type==='spell'&&(!card.fx||['healAll','buffAll','draw2','shieldAll','blastAll','summon'].includes(card.fx.kind))){
    AE.castSpell(S,'player',i,null); AE.Sound.play('spell'); AE.UI.selectedHand=-1; AE.afterAction(); return;
  }
  AE.UI.selectedHand=AE.UI.selectedHand===i?-1:i; AE.Sound.play('select'); AE.renderBattle();
  if(AE.UI.selectedHand>=0) AE.banner(card.type==='creature'?'Choose a lane for '+card.name:'Choose a target for '+card.name,true);
};
AE.clickLane=function(lane){
  const S=AE.UI.S; if(AE.UI.busy||S.active!=='player') return;
  const i=AE.UI.selectedHand; if(i<0) return;
  const card=AE.CARD_BY_ID[S.heroes.player.hand[i]];
  if(card.type==='creature'){
    if(S.board.player[lane].length>=2){ AE.banner('That lane is full (2 max)'); AE.Sound.play('error'); return; }
    AE.playCreature(S,'player',i,lane); AE.Sound.play('play'); AE.UI.selectedHand=-1; AE.afterAction();
  } else if(card.fx&&card.fx.kind==='laneDmg'){
    AE.castSpell(S,'player',i,{lane}); AE.Sound.play('spell'); AE.UI.selectedHand=-1; AE.afterAction();
  }
};
AE.clickCreature=function(uid,side){
  const S=AE.UI.S; if(AE.UI.busy||S.active!=='player'||S.winner) return;
  const i=AE.UI.selectedHand;
  if(i>=0){ const card=AE.CARD_BY_ID[S.heroes.player.hand[i]];
    if(card.type==='spell'&&card.fx&&(card.fx.kind==='dmg'||card.fx.kind==='bounce')&&side==='enemy'){
      AE.castSpell(S,'player',i,{uid}); AE.Sound.play('spell'); AE.UI.selectedHand=-1; AE.afterAction(); return; }
  }
  if(side==='player'){
    const c=AE.findCreature(S,uid);
    if(c&&c.ready&&!c.attacked){ AE.UI.selectedCreature=AE.UI.selectedCreature===uid?null:uid; AE.UI.selectedHand=-1; AE.Sound.play('select'); AE.renderBattle();
      const legal=AE.legalTargets(S,c);
      AE.banner(legal.hero?'Lane open — click the rival hero portrait, or press F to strike face!':'Choose a glowing target in this lane',true);
    } else { AE.banner(c&&c.attacked?'Already attacked this turn':'Summoning sickness — Rush creatures attack at once'); AE.Sound.play('error'); }
    return;
  }
  if(AE.UI.selectedCreature){
    const a=AE.findCreature(S,AE.UI.selectedCreature);
    const legal=AE.legalTargets(S,a);
    if(legal.creatures.some(t=>t.uid===uid)){ AE.doAttack(a.uid,uid); }
    else { AE.banner(legal.creatures.some(t=>t.kw.includes('bulwark'))?'\u{1F6E1} A Bulwark blocks this lane!':'Creatures only fight inside their own lane'); AE.Sound.play('error'); }
  }
};
AE.doAttack=function(uid,targetUid){
  const S=AE.UI.S; AE.UI.selectedCreature=null;
  const el=document.querySelector('[data-uid="'+uid+'"]');
  if(el){ el.style.setProperty('--ly',targetUid?'-30px':'-44px'); el.classList.add('lunging'); }
  AE.Sound.play('attack');
  setTimeout(()=>{ AE.attack(S,uid,targetUid); AE.afterAction(); },300/AE.UI.settings.speed);
};
AE.strikeFace=function(){
  const S=AE.UI.S; if(!AE.UI.selectedCreature) return;
  const a=AE.findCreature(S,AE.UI.selectedCreature);
  if(a&&AE.legalTargets(S,a).hero) AE.doAttack(a.uid,null);
  else { AE.banner('The lane is blocked — clear it first!'); AE.Sound.play('error'); }
};
AE.afterAction=function(){
  const S=AE.UI.S; AE.playEvents(); AE.renderBattle();
  if(S.winner) setTimeout(()=>AE.showEndScreen(),900/AE.UI.settings.speed);
};
AE.playEvents=function(){
  const S=AE.UI.S; const evs=S.events.splice(0);
  evs.forEach(ev=>{
    const el=ev.uid?document.querySelector('[data-uid="'+ev.uid+'"]'):null;
    if(ev.type==='damage'&&el) AE.floatNum(el,'-'+ev.n,'#ff6b5e');
    if(ev.type==='heroDamage'){ const h=AE.$('#hero-'+ev.side); if(h){ AE.floatNum(h,'-'+ev.n+' HP','#ff6b5e'); h.classList.add('shaking'); setTimeout(()=>h.classList.remove('shaking'),400);} AE.Sound.play('hit'); }
    if(ev.type==='heal'){ const h=AE.$('#hero-'+ev.side); if(h)AE.floatNum(h,'+'+ev.n+' HP','#7ed957'); AE.Sound.play('heal'); }
    if(ev.type==='death'&&el){ el.classList.add('dying'); AE.burst(el,'#ffd94d'); AE.Sound.play('death'); }
    if(ev.type==='venom'&&el) AE.floatNum(el,'\u2620 VENOM','#b6ff5e');
    if(ev.type==='aegis'&&el) AE.floatNum(el,'\u{1F52E} AEGIS','#9fe8ff');
    if(ev.type==='rally') AE.banner('\u{1F4EF} RALLY!',true);
    if(ev.type==='nova') AE.banner('\u{1F320} STARFALL!',true);
    if(ev.type==='laneBlast') AE.banner('\u{1F4A5} LANE BLAST!',true);
  });
};
AE.floatNum=function(el,text,color){
  const stage=AE.$('#stage'), r=el.getBoundingClientRect(), sr=stage.getBoundingClientRect();
  const scale=sr.width/1280;
  const d=document.createElement('div'); d.className='floatnum'; d.textContent=text; d.style.color=color;
  d.style.left=((r.left-sr.left)/scale+r.width/scale/2-26)+'px';
  d.style.top=((r.top-sr.top)/scale+6)+'px';
  stage.appendChild(d); setTimeout(()=>d.remove(),1100);
};
AE.burst=function(el,color){
  const stage=AE.$('#stage'), r=el.getBoundingClientRect(), sr=stage.getBoundingClientRect(), scale=sr.width/1280;
  for(let i=0;i<16;i++){ const p=document.createElement('div'); p.className='particle';
    const sz=4+Math.random()*7; p.style.width=p.style.height=sz+'px'; p.style.background=color;
    p.style.left=((r.left-sr.left)/scale+r.width/scale/2)+'px'; p.style.top=((r.top-sr.top)/scale+r.height/scale/2)+'px';
    stage.appendChild(p);
    const ang=Math.random()*Math.PI*2, dist=40+Math.random()*70;
    p.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+Math.cos(ang)*dist+'px,'+Math.sin(ang)*dist+'px)',opacity:0}],{duration:650,easing:'ease-out'})
      .onfinish=()=>p.remove(); }
};
AE.banner=function(text,small){
  const b=AE.$('#banner'); if(!b) return;
  b.textContent=text; b.style.fontSize=small?'30px':'52px'; b.style.opacity=1;
  clearTimeout(AE._bannerT); AE._bannerT=setTimeout(()=>b.style.opacity=0,small?1300:1600);
};
AE.playerEndTurn=function(){
  const S=AE.UI.S; if(AE.UI.busy||S.active!=='player'||S.winner) return;
  AE.UI.selectedHand=-1; AE.UI.selectedCreature=null; AE.UI.busy=true;
  AE.endTurn(S); AE.Sound.play('turn'); AE.banner(S.opponent.name.split(' ')[0].toUpperCase()+'\u2019S TURN',true);
  AE.renderBattle(); setTimeout(AE.aiStep,650/AE.UI.settings.speed);
};
AE.aiStep=function(){
  const S=AE.UI.S;
  if(S.winner){ AE.UI.busy=false; AE.afterAction(); return; }
  const step=AE.aiPlanTurn(S);
  if(!step){ AE.endTurn(S); AE.UI.busy=false; AE.Sound.play('turn');
    AE.banner('YOUR TURN — Turn '+S.turn,true); AE.renderBattle(); return; }
  if(step.do==='play'){ AE.playCreature(S,'enemy',step.handIdx,step.lane); AE.Sound.play('play'); }
  else if(step.do==='spell'){ AE.castSpell(S,'enemy',step.handIdx,step.target); AE.Sound.play('spell'); }
  else if(step.do==='power'){ AE.useHeroPower(S,'enemy'); AE.Sound.play('power'); }
  else if(step.do==='attack'){ const el=document.querySelector('[data-uid="'+step.uid+'"]');
    if(el){ el.style.setProperty('--ly','30px'); el.classList.add('lunging'); }
    AE.Sound.play('attack'); AE.attack(S,step.uid,step.targetUid); }
  AE.playEvents(); AE.renderBattle();
  if(S.winner){ AE.UI.busy=false; setTimeout(()=>AE.showEndScreen(),900/AE.UI.settings.speed); return; }
  setTimeout(AE.aiStep,620/AE.UI.settings.speed);
};
