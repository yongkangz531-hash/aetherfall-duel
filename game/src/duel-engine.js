// AETHERFALL DUEL — rules engine: lanes, mana, keywords, spells, hero powers.
// Pure state transitions + an event list the UI animates; no DOM in here.
AE.mulberry32 = function(seed){ let a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
AE.buildDeck = function(factions, rng){
  // 30-card deck from the given factions, curve-weighted, max 2 copies (1 legendary).
  const pool = AE.CARDS.filter(c=>factions.includes(c.faction));
  const deck=[]; const counts={};
  const weighted=[]; pool.forEach(c=>{ const w = c.rarity==='legendary'?1 : c.rarity==='epic'?2 : c.rarity==='rare'?3 : 4; for(let i=0;i<w;i++) weighted.push(c.id); });
  let guard=0;
  while(deck.length<30 && guard++<4000){
    const id=weighted[Math.floor(rng()*weighted.length)]; const card=AE.CARD_BY_ID[id];
    const cap = card.rarity==='legendary'?1:2;
    if((counts[id]||0)>=cap) continue;
    counts[id]=(counts[id]||0)+1; deck.push(id);
  }
  for(let i=deck.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; }
  return deck;
};
let uidCounter=1;
AE.makeCreature = function(cardId, owner, lane){
  const c=AE.CARD_BY_ID[cardId];
  return { uid:uidCounter++, cardId, owner, lane, atk:c.atk, hp:c.hp, maxHp:c.hp,
    kw:c.kw.slice(), aegis:c.kw.includes('aegis'), ready:c.kw.includes('rush'), attacked:false, justPlayed:true };
};
AE.newDuel = function(opts){
  const rng = AE.mulberry32(opts.seed||12345);
  const mk=(name,glyph,hp,power,faction)=>({ name,glyph,hp,maxHp:hp,mana:0,manaMax:0,deck:[],hand:[],discard:0,fatigue:0,power,powerUsed:false,faction });
  const S={ rng, turn:1, active:'player', phase:'mulligan', log:[], events:[], winner:null,
    opponent:opts.opponent, difficulty:opts.difficulty||'classic', stats:{played:0,damage:0,kills:0,turns:0},
    heroes:{ player:mk('You, the Aetherbound','\u{1F9D9}',30,'dawn',opts.playerFaction||'ember'),
             enemy:mk(opts.opponent.name,opts.opponent.glyph,opts.opponent.hp+(AE.DIFFICULTIES[opts.difficulty||'classic'].hpBonus),opts.opponent.power,opts.opponent.faction) },
    board:{ player:[[],[],[]], enemy:[[],[],[]] } };
  S.heroes.player.deck=AE.buildDeck([opts.playerFaction||'ember','star'],rng);
  S.heroes.enemy.deck=AE.buildDeck(opts.opponent.deckMix,rng);
  for(let i=0;i<4;i++){ AE.drawCard(S,'player'); AE.drawCard(S,'enemy'); }
  AE.log(S,'\u2694 Duel begins: You vs '+opts.opponent.name+' — '+opts.opponent.title);
  AE.log(S,'\u{1F4AC} \u201C'+opts.opponent.taunt+'\u201D');
  return S;
};
AE.log=function(S,msg){ S.log.push(msg); if(S.log.length>60)S.log.shift(); };
AE.fx=function(S,ev){ S.events.push(ev); };
AE.drawCard=function(S,side){
  const h=S.heroes[side];
  if(h.deck.length===0){ h.fatigue++; h.hp-=h.fatigue; AE.log(S,'\u{1F4A7} '+h.name+' is out of cards — fatigue '+h.fatigue+'!'); AE.checkWinner(S); return null; }
  const id=h.deck.pop();
  if(h.hand.length>=10){ h.discard++; AE.log(S,'\u{1F525} '+h.name+' burns a card (hand full).'); return null; }
  h.hand.push(id); return id;
};
AE.allCreatures=function(S,side){ return S.board[side].flat(); };
AE.findCreature=function(S,uid){ for(const side of ['player','enemy']) for(let l=0;l<3;l++){ const c=S.board[side][l].find(x=>x.uid===uid); if(c) return c; } return null; };
AE.damageCreature=function(S,creature,n,source){
  if(n<=0||creature.hp<=0) return;
  if(creature.aegis){ creature.aegis=false; AE.fx(S,{type:'aegis',uid:creature.uid}); AE.log(S,'\u{1F52E} Aegis absorbs the blow on '+AE.CARD_BY_ID[creature.cardId].name+'!'); return; }
  creature.hp-=n; AE.fx(S,{type:'damage',uid:creature.uid,n});
  if(source&&source.kw&&source.kw.includes('venom')&&creature.hp>0){ creature.hp=0; AE.fx(S,{type:'venom',uid:creature.uid}); AE.log(S,'\u2620 Venom claims '+AE.CARD_BY_ID[creature.cardId].name+'!'); }
  if(source&&source.owner==='player') S.stats.damage+=n;
};
AE.damageHero=function(S,side,n,source){
  const h=S.heroes[side]; h.hp-=n; AE.fx(S,{type:'heroDamage',side,n});
  if(source&&source.owner==='player') S.stats.damage+=n;
  AE.checkWinner(S);
};
AE.healHero=function(S,side,n){ const h=S.heroes[side]; const real=Math.min(n,h.maxHp-h.hp); h.hp+=real; if(real>0)AE.fx(S,{type:'heal',side,n:real}); return real; };
AE.sweepDeaths=function(S){
  for(const side of ['player','enemy']) for(let l=0;l<3;l++){
    const dead=S.board[side][l].filter(c=>c.hp<=0);
    dead.forEach(c=>{ AE.fx(S,{type:'death',uid:c.uid}); AE.log(S,'\u{1F480} '+AE.CARD_BY_ID[c.cardId].name+' falls in '+AE.LANE_NAMES[l]+'.'); S.heroes[side].discard++; if(side==='enemy')S.stats.kills++; });
    S.board[side][l]=S.board[side][l].filter(c=>c.hp>0);
  }
};
AE.checkWinner=function(S){
  if(S.winner) return;
  if(S.heroes.enemy.hp<=0&&S.heroes.player.hp>0) S.winner='player';
  else if(S.heroes.player.hp<=0) S.winner='enemy';
  if(S.winner){ S.phase='over'; AE.log(S,S.winner==='player'?'\u{1F3C6} Victory! '+S.opponent.name+' is defeated.':'\u{1F480} Defeat. '+S.opponent.name+' prevails.'); }
};
AE.canPlay=function(S,side,handIdx){ const h=S.heroes[side]; const card=AE.CARD_BY_ID[h.hand[handIdx]]; return !!card&&card.cost<=h.mana&&S.active===side&&!S.winner; };
AE.playCreature=function(S,side,handIdx,lane){
  const h=S.heroes[side]; const card=AE.CARD_BY_ID[h.hand[handIdx]];
  if(!card||card.type!=='creature'||S.board[side][lane].length>=2) return null;
  h.mana-=card.cost; h.hand.splice(handIdx,1);
  const c=AE.makeCreature(card.id,side,lane); S.board[side][lane].push(c);
  if(side==='player')S.stats.played++;
  AE.fx(S,{type:'play',uid:c.uid,side,lane}); AE.log(S,(side==='player'?'\u{1F535} You play ':'\u{1F534} '+S.opponent.name.split(' ')[0]+' plays ')+card.name+' ('+card.cost+'\u{1F48E} '+card.atk+'/'+card.hp+') in '+AE.LANE_NAMES[lane]+'.');
  AE.applyArrival(S,side,c,card); AE.sweepDeaths(S); AE.checkWinner(S); return c;
};
AE.applyArrival=function(S,side,creature,card){
  const foe=side==='player'?'enemy':'player';
  if(card.kw.includes('rally')){ AE.allCreatures(S,side).forEach(c=>{ if(c!==creature)c.atk+=1; }); AE.fx(S,{type:'rally',side}); AE.log(S,'\u{1F4EF} Rally! '+card.name+' raises every allied blade (+1 attack).'); }
  if(card.kw.includes('echo')){ const n=card.fx&&card.fx.kind==='draw2'?2:1; for(let i=0;i<n;i++)AE.drawCard(S,side); AE.log(S,'\u{1F300} Echo — '+S.heroes[side].name+' draws '+n+'.'); }
  if(card.kw.includes('mend')){ const n=(card.fx&&card.fx.n)||2; AE.healHero(S,side,n); AE.log(S,'\u{1F49A} Mend — '+S.heroes[side].name+' heals '+n+'.'); }
  if(card.fx&&card.fx.kind==='blast'){ const targets=AE.allCreatures(S,foe); if(targets.length){ const t=targets[Math.floor(S.rng()*targets.length)]; AE.damageCreature(S,t,card.fx.n,creature); AE.log(S,'\u{1F4A5} '+card.name+' blasts '+AE.CARD_BY_ID[t.cardId].name+' for '+card.fx.n+'.'); } }
  if(card.fx&&card.fx.kind==='blastAll'){ AE.allCreatures(S,foe).slice().forEach(t=>AE.damageCreature(S,t,card.fx.n,creature)); AE.fx(S,{type:'nova',side}); AE.log(S,'\u{1F320} '+card.name+' rains fire on every enemy ('+card.fx.n+' each).'); }
};
AE.castSpell=function(S,side,handIdx,target){
  // target: {uid} | {lane} | null depending on spell kind
  const h=S.heroes[side]; const card=AE.CARD_BY_ID[h.hand[handIdx]]; const foe=side==='player'?'enemy':'player';
  if(!card||card.type!=='spell') return false;
  h.mana-=card.cost; h.hand.splice(handIdx,1); h.discard++;
  if(side==='player')S.stats.played++;
  AE.fx(S,{type:'spell',side,cardId:card.id}); AE.log(S,(side==='player'?'\u2728 You cast ':'\u2728 '+S.opponent.name.split(' ')[0]+' casts ')+card.name+'!');
  const fx=card.fx||{};
  if(fx.kind==='dmg'&&target&&target.uid){ const t=AE.findCreature(S,target.uid); if(t)AE.damageCreature(S,t,fx.n,null); }
  else if(fx.kind==='laneDmg'&&target&&target.lane!==undefined){ S.board[foe][target.lane].slice().forEach(t=>AE.damageCreature(S,t,fx.n,null)); AE.fx(S,{type:'laneBlast',side:foe,lane:target.lane}); }
  else if(fx.kind==='blastAll'){ AE.allCreatures(S,foe).slice().forEach(t=>AE.damageCreature(S,t,fx.n,null)); AE.fx(S,{type:'nova',side}); }
  else if(fx.kind==='bounce'&&target&&target.uid){ const t=AE.findCreature(S,target.uid); if(t){ S.board[t.owner][t.lane]=S.board[t.owner][t.lane].filter(c=>c!==t); if(S.heroes[t.owner].hand.length<10)S.heroes[t.owner].hand.push(t.cardId); AE.log(S,'\u{1F300} '+AE.CARD_BY_ID[t.cardId].name+' is swept back to hand.'); } }
  else if(fx.kind==='healAll'){ AE.healHero(S,side,fx.n); AE.allCreatures(S,side).forEach(c=>{ c.hp=Math.min(c.maxHp,c.hp+fx.n); }); }
  else if(fx.kind==='buffAll'){ AE.allCreatures(S,side).forEach(c=>{ c.atk+=fx.n; c.hp+=fx.n===2?1:2; c.maxHp+=fx.n===2?1:2; }); AE.fx(S,{type:'rally',side}); }
  else if(fx.kind==='draw2'){ AE.drawCard(S,side); AE.drawCard(S,side); }
  else if(fx.kind==='shieldAll'){ AE.allCreatures(S,side).forEach(c=>c.aegis=true); AE.fx(S,{type:'rally',side}); }
  else if(fx.kind==='summon'){ for(let i=0;i<fx.n;i++){ const lanes=[0,1,2].filter(l=>S.board[side][l].length<2); if(!lanes.length)break; const lane=lanes[Math.floor(S.rng()*lanes.length)]; const c=AE.makeCreature(fx.card,side,lane); S.board[side][lane].push(c); AE.fx(S,{type:'play',uid:c.uid,side,lane}); } }
  AE.sweepDeaths(S); AE.checkWinner(S); return true;
};
AE.legalTargets=function(S,attacker){
  // Lane combat: must clear Bulwarks in your lane; empty lane = strike the hero.
  const foe=attacker.owner==='player'?'enemy':'player';
  const inLane=S.board[foe][attacker.lane];
  const bulwarks=inLane.filter(c=>c.kw.includes('bulwark'));
  if(bulwarks.length) return {creatures:bulwarks,hero:false};
  return {creatures:inLane.slice(),hero:inLane.length===0};
};
AE.attack=function(S,attackerUid,targetUid){
  const a=AE.findCreature(S,attackerUid); if(!a||a.attacked||!a.ready||S.winner) return false;
  const foe=a.owner==='player'?'enemy':'player';
  a.attacked=true; a.ready=false;
  AE.fx(S,{type:'attack',uid:a.uid,targetUid:targetUid||null});
  if(!targetUid){ // strike hero
    AE.damageHero(S,foe,a.atk,a);
    AE.log(S,'\u2694 '+AE.CARD_BY_ID[a.cardId].name+' strikes '+S.heroes[foe].name+' for '+a.atk+'! ('+Math.max(0,S.heroes[foe].hp)+' HP left)');
    if(a.kw.includes('drain')){ AE.healHero(S,a.owner,a.atk); AE.log(S,'\u{1FA78} Drain heals '+S.heroes[a.owner].name+' for '+a.atk+'.'); }
  } else {
    const d=AE.findCreature(S,targetUid); if(!d) return false;
    AE.log(S,'\u2694 '+AE.CARD_BY_ID[a.cardId].name+' ('+a.atk+'/'+a.hp+') attacks '+AE.CARD_BY_ID[d.cardId].name+' ('+d.atk+'/'+d.hp+').');
    AE.damageCreature(S,d,a.atk,a);
    AE.damageCreature(S,a,d.atk,d);
    if(d.kw.includes('barbs')&&a.hp>0){ AE.damageCreature(S,a,1,null); AE.log(S,'\u{1F335} Barbs bite back for 1.'); }
    if(a.kw.includes('drain')) AE.healHero(S,a.owner,a.atk);
    if(d.kw.includes('drain')) AE.healHero(S,d.owner,d.atk);
  }
  AE.sweepDeaths(S); AE.checkWinner(S); return true;
};
AE.useHeroPower=function(S,side,targetUid){
  const h=S.heroes[side]; const p=AE.HERO_POWERS[h.power]; const foe=side==='player'?'enemy':'player';
  if(h.powerUsed||h.mana<p.cost||S.winner) return false;
  h.mana-=p.cost; h.powerUsed=true; AE.fx(S,{type:'power',side});
  AE.log(S,p.icon+' '+h.name+' uses '+p.name+': '+p.text);
  if(h.power==='spark'){ const t=AE.allCreatures(S,foe); if(t.length)AE.damageCreature(S,t[Math.floor(S.rng()*t.length)],1,null); }
  else if(h.power==='tide'){ AE.healHero(S,side,2); AE.drawCard(S,side); }
  else if(h.power==='root'){ const t=targetUid?AE.findCreature(S,targetUid):AE.allCreatures(S,side)[0]; if(t){ t.hp+=3; t.maxHp+=3; if(!t.kw.includes('barbs'))t.kw.push('barbs'); } }
  else if(h.power==='nova'){ const t=targetUid?AE.findCreature(S,targetUid):AE.allCreatures(S,foe).sort((x,y)=>y.atk-x.atk)[0]; if(t)AE.damageCreature(S,t,2,null); }
  else if(h.power==='aether'){ AE.allCreatures(S,foe).slice().forEach(t=>AE.damageCreature(S,t,1,null)); }
  else if(h.power==='dawn'){ AE.healHero(S,side,2); }
  AE.sweepDeaths(S); AE.checkWinner(S); return true;
};
AE.beginTurn=function(S,side){
  S.active=side; const h=S.heroes[side];
  h.manaMax=Math.min(10,h.manaMax+1); h.mana=h.manaMax; h.powerUsed=false;
  AE.allCreatures(S,side).forEach(c=>{ c.ready=true; c.attacked=false; c.justPlayed=false; });
  if(!(S.turn===1&&side==='player')) AE.drawCard(S,side);
  if(side==='player') S.stats.turns++;
  AE.log(S,'\u2014 Turn '+S.turn+': '+h.name+' ('+h.mana+'\u{1F48E}, '+Math.max(0,h.hp)+' HP) \u2014');
};
AE.endTurn=function(S){
  if(S.winner) return;
  if(S.active==='player'){ AE.beginTurn(S,'enemy'); }
  else { S.turn++; AE.beginTurn(S,'player'); }
};
AE.mulligan=function(S,side,replaceIdx){
  const h=S.heroes[side]; const back=[];
  replaceIdx.slice().sort((a,b)=>b-a).forEach(i=>{ back.push(h.hand.splice(i,1)[0]); });
  back.forEach(()=>AE.drawCard(S,side));
  h.deck.push(...back);
  for(let i=h.deck.length-1;i>0;i--){ const j=Math.floor(S.rng()*(i+1)); [h.deck[i],h.deck[j]]=[h.deck[j],h.deck[i]]; }
  AE.log(S,'\u{1F0CF} '+h.name+' mulligans '+back.length+' card(s).');
};
