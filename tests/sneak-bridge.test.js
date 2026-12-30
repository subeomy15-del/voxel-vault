import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game.js?v=51';
const bridge=(yaw,keys,dt)=>{
  const blocks=new Map();for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)blocks.set(`${x},0,${z}`,'stone');
  const get=(x,y,z)=>blocks.get(`${x},${y},${z}`)??null;
  const g=Object.create(Game.prototype);
  Object.assign(g,{crouching:true,grounded:true,flying:false,pos:{x:.5,y:1,z:.5},world:{get,solid:(x,y,z)=>!!get(x,y,z)}});
  const speed=3;let placed=0;
  const under=(x,z)=>{for(const a of [-.28,.28])for(const b of [-.28,.28])if(get(Math.floor(x+a),0,Math.floor(z+b)))return true;return false;};
  g.wish={x:keys.x,z:keys.z};
  for(let t=0;t<4;t+=dt){
    if(under(g.pos.x+keys.x*speed*dt,g.pos.z))g.pos.x+=keys.x*speed*dt;
    if(under(g.pos.x,g.pos.z+keys.z*speed*dt))g.pos.z+=keys.z*speed*dt;
    const c=g.sneakBridgeCell();if(c){blocks.set(`${c.x},${c.y},${c.z}`,'stone');placed++;}
  }
  return {g,placed};
};
test('sneaking off an edge lays a continuous bridge in every direction',()=>{
  for(const [x,z] of [[0,1],[0,-1],[1,0],[-1,0],[.02,.999]])for(const dt of [1/30,1/60,1/144]){
    const {g,placed}=bridge(0,{x,z},dt);const far=Math.hypot(g.pos.x-.5,g.pos.z-.5);
    assert.ok(far>10,`${x},${z} ${dt} ${far}`);assert.ok(placed>=9&&placed<=12,'blocks '+placed);
  }
  const d=bridge(0,{x:.707,z:.707},1/60);assert.ok(Math.hypot(d.g.pos.x,d.g.pos.z)>9);
});
test('no bridge cell away from edges, in the air, or standing upright',()=>{
  const {g}=bridge(0,{x:0,z:1},1/60);g.crouching=false;assert.equal(g.sneakBridgeCell(),null);
  g.crouching=true;g.grounded=false;assert.equal(g.sneakBridgeCell(),null);
  g.grounded=true;g.pos={x:.5,y:1,z:.5};assert.equal(g.sneakBridgeCell(),null);
  g.pos={x:40.5,y:1,z:.5};assert.equal(g.sneakBridgeCell(),null);
});
