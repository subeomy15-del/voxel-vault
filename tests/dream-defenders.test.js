import test from 'node:test';
import assert from 'node:assert/strict';
import {DreamRound} from '../src/dream-round.js?v=50';
import {dreamGeometry,DREAM_TEAMS,bedOf,DREAM_COURSE} from '../src/dream-map.js?v=50';
import {courseGeometry} from '../src/parkour-course.js?v=50';
const seeded=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return ((seed^seed>>>14)>>>0)/4294967296;};
export function match(seed){
  const base=dreamGeometry().blocks,edits=new Map();
  const round=new DreamRound({random:seeded(seed),get:(x,y,z)=>{const k=`${x},${y},${z}`;return edits.has(k)?edits.get(k):base.get(k)??null;},set:(x,y,z,t)=>edits.set(`${x},${y},${z}`,t)});
  return round;
}
test('the course is registered and every bed starts covered on solid ground',()=>{
  assert.ok(courseGeometry(DREAM_COURSE.seed).blocks.size>500);const r=match(1);
  for(const t of DREAM_TEAMS){const b=bedOf(t);assert.equal(r.get(b.x,b.y,b.z),'bed');assert.ok(r.get(b.x,b.y-1,b.z));assert.equal(r.get(b.x,b.y+1,b.z),t.block);}
});
test('beds, terrain and purchases follow the rules',()=>{
  const r=match(2),p=r.players[0],own=r.teams[0].bedPos,rival=r.teams[1].bedPos;r.countdown=0;
  assert.equal(r.breakBlock(p,own.x,own.y,own.z),false);assert.equal(r.breakBlock(p,0,12,0),false);assert.equal(r.breakBlock(p,rival.x,rival.y,rival.z),true);assert.equal(r.teams[1].bed,false);
  p.stars=8;assert.equal(r.buy(p,'sword1'),true);assert.equal(p.stars,0);assert.equal(r.buy(p,'wool'),false);p.stars=50;assert.equal(r.buy(p,'sword1'),false);
  const q=r.players[1];r.kill(q);assert.equal(q.out,true);const mate=r.players[4];r.kill(mate);assert.equal(mate.out,false);assert.ok(mate.respawn>0);
});
test('AI teams bridge, break beds and finish matches while the player idles',()=>{
  let beds=0,bridges=0,knockouts=0;
  for(let seed=11;seed<17;seed++){
    const r=match(seed*7919);const start=r.placed.size;r.players[0].developerGod=true;
    for(let i=0;i<620*30&&!r.ended;i++)r.update(1/30);
    assert.equal(r.ended,true);bridges+=r.placed.size-start;beds+=r.events.filter(e=>e.type==='bed').length;knockouts+=r.events.filter(e=>e.type==='knockout'&&e.by!==undefined).length;
    for(const p of r.players)assert.ok([p.x,p.y,p.z].every(Number.isFinite));
    if(process.env.SHOW)console.log(seed,r.elapsed.toFixed(0),r.winner?.name,r.events.filter(e=>e.type==='bed').length,r.events.filter(e=>e.type==='knockout').map(e=>e.by===undefined?'F':'K').join(''),r.events.filter(e=>e.type==='bed'&&e.team===0).length);
  }
  assert.ok(bridges>100,'bridges '+bridges);assert.ok(beds>=6,'beds '+beds);assert.ok(knockouts>=12,'knockouts '+knockouts);
});
