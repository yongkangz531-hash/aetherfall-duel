// AETHERFALL DUEL — rival AI: lethal search, value trades, lane pressure, removal.
// The AI plans a full turn as a list of steps the UI plays back with animation.
AE.creatureValue=function(c){
  let v=c.atk*1.4+c.hp*1.1;
  if(c.kw.includes('bulwark'))v+=2.2; if(c.kw.includes('venom'))v+=2.6; if(c.kw.includes('aegis')&&c.aegis)v+=1.8;
  if(c.kw.includes('drain'))v+=1.4; if(c.kw.includes('barbs'))v+=1.2; if(c.kw.includes('rally'))v+=1.5;
  return v;
};
AE.aiPlanTurn=function(S){
  // Returns steps: {do:'play',handIdx,lane} {do:'spell',handIdx,target} {do:'power'} {do:'attack',uid,targetUid}
  // Executed against live state by the UI one step at a time; re-planned after each step.
  const diff=AE.DIFFICULTIES[S.difficulty].ai;
  const h=S.heroes.enemy;
  // 1) Lethal check: ready attackers through empty lanes + burn in hand.
  const faceDamage=AE.allCreatures(S,'enemy').filter(c=>c.ready&&!c.attacked)
    .reduce((sum,c)=>sum+(AE.legalTargets(S,c).hero?c.atk:0),0);
  if(faceDamage>=S.heroes.player.hp){
    const c=AE.allCreatures(S,'enemy').find(c=>c.ready&&!c.attacked&&AE.legalTargets(S,c).hero);
    if(c) return {do:'attack',uid:c.uid,targetUid:null,why:'lethal'};
  }
  // 2) Play the best affordable creature into the lane that needs it most
  //    (empty enemy lane pressure first, then defend a lane the player threatens).
  let best=null;
  h.hand.forEach((id,idx)=>{
    const card=AE.CARD_BY_ID[id]; if(card.cost>h.mana) return;
    if(card.type==='creature'){
      for(let lane=0;lane<3;lane++){
        if(S.board.enemy[lane].length>=2) continue;
        let score=card.atk*1.4+card.hp*1.1+card.kw.length*1.3-card.cost*0.4;
        if(S.board.player[lane].length===0) score+=2.4;                 // open lane = face pressure
        if(S.board.player[lane].some(c=>c.atk>=4)&&card.kw.includes('bulwark')) score+=2.6;
        if(S.board.enemy[lane].length===0) score+=1.2;
        if(card.kw.includes('rush')&&S.board.player[lane].length===0) score+=1.6;
        if(!best||score>best.score) best={score,step:{do:'play',handIdx:idx,lane,why:'deploy'}};
      }
    } else {
      const step=AE.aiSpellStep(S,idx,card,diff);
      if(step&&(!best||step.score>best.score)) best={score:step.score,step};
    }
  });
  // Keep some mana discipline on Story: sometimes hold big plays.
  if(best&&(diff!=='gentle'||S.rng()>0.25)) return best.step;
  // 3) Hero power when it does something.
  const p=AE.HERO_POWERS[h.power];
  if(!h.powerUsed&&h.mana>=p.cost){
    const useful = h.power==='tide'||h.power==='dawn' ? h.hp<h.maxHp-1||h.hand.length<5
      : h.power==='aether' ? AE.allCreatures(S,'player').length>=2
      : h.power==='root' ? AE.allCreatures(S,'enemy').length>0
      : AE.allCreatures(S,'player').length>0;
    if(useful) return {do:'power',why:'hero power'};
  }
  // 4) Attacks: favorable trades, venom into big targets, else face.
  const attackers=AE.allCreatures(S,'enemy').filter(c=>c.ready&&!c.attacked&&c.atk>0)
    .sort((a,b)=>AE.creatureValue(b)-AE.creatureValue(a));
  for(const a of attackers){
    const legal=AE.legalTargets(S,a);
    if(legal.hero) return {do:'attack',uid:a.uid,targetUid:null,why:'lane pressure'};
    let bestTrade=null;
    legal.creatures.forEach(d=>{
      const kills=d.hp<=a.atk||a.kw.includes('venom')||(d.aegis&&false);
      const dies=a.hp<=d.atk||d.kw.includes('venom')||(d.kw.includes('barbs')&&a.hp<=d.atk+1);
      let score=0;
      if(kills) score+=AE.creatureValue(d);
      if(dies) score-=AE.creatureValue(a)*0.92;
      if(kills&&!dies) score+=3;                       // clean trade
      if(d.kw.includes('bulwark')) score+=1.5;          // open the lane
      if(a.kw.includes('venom')&&d.hp>=5) score+=3;    // venom up-trade
      if(diff==='gentle') score-=1.2;                  // Story AI hesitates
      if(!bestTrade||score>bestTrade.score) bestTrade={score,uid:d.uid};
    });
    if(bestTrade&&(bestTrade.score>0.4||diff==='ruthless'&&bestTrade.score>-1))
      return {do:'attack',uid:a.uid,targetUid:bestTrade.uid,why:'value trade'};
    // No good trade: if a Bulwark blocks, chip it with the smallest attacker.
    const bulwark=legal.creatures.find(c=>c.kw.includes('bulwark'));
    if(bulwark&&a===attackers[attackers.length-1]) return {do:'attack',uid:a.uid,targetUid:bulwark.uid,why:'break the wall'};
  }
  return null; // done: end turn
};
AE.aiSpellStep=function(S,idx,card,diff){
  const fx=card.fx||{}; const mine=AE.allCreatures(S,'enemy'); const theirs=AE.allCreatures(S,'player');
  if(fx.kind==='dmg'){ const t=theirs.filter(c=>c.hp<=fx.n&&!c.aegis).sort((a,b)=>AE.creatureValue(b)-AE.creatureValue(a))[0]
      || theirs.sort((a,b)=>AE.creatureValue(b)-AE.creatureValue(a))[0];
    if(t&&AE.creatureValue(t)>=4) return {do:'spell',handIdx:idx,target:{uid:t.uid},score:6+AE.creatureValue(t)*0.3,why:'removal'}; }
  if(fx.kind==='laneDmg'){ for(let lane=0;lane<3;lane++){ const inLane=S.board.player[lane];
      if(inLane.length&&inLane.reduce((s,c)=>s+AE.creatureValue(c),0)>=5)
        return {do:'spell',handIdx:idx,target:{lane},score:7,why:'lane clear'}; } }
  if(fx.kind==='blastAll'&&theirs.length>=2) return {do:'spell',handIdx:idx,target:null,score:8,why:'board clear'};
  if(fx.kind==='bounce'){ const t=theirs.filter(c=>AE.CARD_BY_ID[c.cardId].cost>=4).sort((a,b)=>AE.creatureValue(b)-AE.creatureValue(a))[0];
    if(t) return {do:'spell',handIdx:idx,target:{uid:t.uid},score:5.5,why:'bounce'}; }
  if(fx.kind==='buffAll'&&mine.length>=2) return {do:'spell',handIdx:idx,target:null,score:5+mine.length,why:'buff'};
  if(fx.kind==='shieldAll'&&mine.length>=2) return {do:'spell',handIdx:idx,target:null,score:5,why:'ward'};
  if(fx.kind==='healAll'&&(S.heroes.enemy.hp<=14||mine.some(c=>c.hp<c.maxHp))) return {do:'spell',handIdx:idx,target:null,score:4.5,why:'heal'};
  if(fx.kind==='draw2'&&S.heroes.enemy.hand.length<=5) return {do:'spell',handIdx:idx,target:null,score:4,why:'draw'};
  if(fx.kind==='summon') return {do:'spell',handIdx:idx,target:null,score:6.5,why:'summon'};
  return null;
};
AE.aiMulligan=function(S){
  const h=S.heroes.enemy; const replace=[];
  h.hand.forEach((id,i)=>{ if(AE.CARD_BY_ID[id].cost>=5) replace.push(i); });
  if(replace.length) AE.mulligan(S,'enemy',replace);
};
