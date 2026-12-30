import * as THREE from '../vendor/three.module.js';
import {PlayerModel} from './player-model.js?v=50';
import {developerFlag} from './developer-tools.js?v=50';
import {icon} from './icons.js?v=50';
import {ITEMS} from './data.js?v=50';
import {DreamRound,DREAM_SHOP,SWORDS} from './dream-round.js?v=50';
import {DREAM_COURSE,DREAM_TEAMS,generatorOf,spawnOf} from './dream-map.js?v=50';
const clock=t=>`${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`;
/** Connects the Dream Defenders rules to the player, world, scene and interface. */
export class DreamDefenders{
  constructor(arcade){this.a=arcade;this.g=arcade.game;this.active=false;}
  start(){
    const a=this.a,g=this.g;a.clear();a.active=false;if(!a.parkour.start(DREAM_COURSE.id))return false;
    this.round=a.round=new DreamRound({get:(x,y,z)=>g.world.get(x,y,z),set:(x,y,z,type)=>this.setBlock(x,y,z,type)});
    this.active=a.active=true;a.reported=false;a.partyView=null;a.gemMeshes=null;this.feed=[];this.mineTime=0;this.mineKey='';this.placeWait=0;this.lastHp=20;
    document.body.classList.add('dream-active');
    g.state.inv={wood_sword:1,wood_pickaxe:1,red_wool:24,apple:2};g.state.bar=['wood_sword','wood_pickaxe','red_wool','stonebrick','apple'];g.state.selected=0;
    for(const p of this.round.players.slice(1)){const model=new PlayerModel(a.r),label=document.createElement('span');label.className='crew-nameplate';label.style.borderColor=this.round.teams[p.team].color;label.textContent=p.name;a.labels.append(label);a.models.push({model,label});}
    this.spin=[];for(const spot of [...DREAM_TEAMS.map(generatorOf),{x:.5,z:.5,big:true}]){const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(spot.big?.6:.38),new THREE.MeshStandardMaterial({color:'#ffd23e',emissive:'#e08a00',emissiveIntensity:.6,roughness:.3}));mesh.position.set(spot.x,15.4,spot.z);a.root.add(mesh);this.spin.push(mesh);}
    this.spawnPlayer();g.events=g.events.filter(e=>e.type!=='toast');g.audio.start();document.querySelector('#toasts').replaceChildren();a.ui.resume();return true;
  }
  stop(){this.active=false;document.body.classList.remove('dream-active');}
  setBlock(x,y,z,type){const w=this.g.world,k=`${x},${y},${z}`;w.edits.set(k,type);w.changes.push([k,type]);for(const [a,b]of [[x,z],[x-1,z],[x+1,z],[x,z-1],[x,z+1]])w.dirty.add(`${Math.floor(a/16)},${Math.floor(b/16)}`);}
  spawnPlayer(){const g=this.g,s=spawnOf(DREAM_TEAMS[0]);g.pos={x:s.x,y:s.y,z:s.z};g.yaw=s.yaw;g.pitch=0;g.vx=g.vz=g.velocity=0;g.grounded=true;g.state.hp=20;}
  get me(){return this.round.players[0];}
  heldBy(p){return SWORDS[p.sword];}
  attack(){
    const g=this.g,p=this.me;if(!p.alive||p.cooldown>0)return false;g.renderer.swing=Math.max(g.renderer.swing||0,.9);
    const foe=this.aimed();p.x=g.pos.x;p.y=g.pos.y;p.z=g.pos.z;
    const sword=p.sword;if(ITEMS[g.held]?.kind!=='sword')p.sword=0;const hit=foe&&this.round.attack(p,foe);p.sword=sword;
    if(hit){g.audio.play('hit');g.renderer.burst(foe.x,foe.y+1.1,foe.z,'#ffffff',7);}return !!hit;
  }
  aimed(){
    const g=this.g,d=g.direction(),eye={x:g.pos.x,y:g.pos.y+1.58,z:g.pos.z},wall=g.target?.distance??9;
    return this.round.players.filter(q=>q.alive&&q.team!==0).map(q=>{const x=q.x-eye.x,y=q.y+1-eye.y,z=q.z-eye.z,along=x*d.x+y*d.y+z*d.z;return {q,along,off:Math.hypot(x-d.x*along,y-d.y*along,z-d.z*along)};}).filter(t=>t.along>0&&t.along<3.6&&t.along<wall+.6&&t.off<1).sort((a,b)=>a.along-b.along)[0]?.q;
  }
  use(){
    const g=this.g,p=this.me;if(!p.alive||this.round.countdown>0)return false;
    if(g.held==='apple'){if(p.hp<20&&g.state.inv.apple>0){g.state.inv.apple--;p.hp=Math.min(20,p.hp+7);g.audio.play('craft');g.emit('hud');}return false;}
    const spot=g.placement();if(!spot?.valid)return true;
    if(!this.round.place(spot.x,spot.y,spot.z,spot.type))return true;
    g.state.inv[spot.held]--;g.audio.play('place',spot.type);g.renderer.swing=1;g.emit('hud');return true;
  }
  mine(dt){
    const g=this.g,t=g.target,k=t&&`${t.x},${t.y},${t.z}`,time=t?this.round.breakTime(this.me,t.x,t.y,t.z):Infinity;
    if(!t||time===Infinity||t.distance>5){this.mineTime=0;this.mineKey='';g.mineProgress=0;return;}
    if(k!==this.mineKey){this.mineKey=k;this.mineTime=0;}
    this.mineTime+=dt*(ITEMS[g.held]?.kind==='pickaxe'?1:.5);g.mineProgress=Math.min(.99,this.mineTime/time);g.renderer.swing=Math.max(g.renderer.swing||0,.5);
    if(this.mineTime<time)return;
    const type=t.type;this.mineTime=0;this.mineKey='';g.mineProgress=0;
    if(this.round.breakBlock(this.me,t.x,t.y,t.z)){g.audio.play('mine',type);g.renderer.burst(t.x+.5,t.y+.5,t.z+.5,'#ffffff',9);if(type!=='bed'){const drop=type==='stonebrick'?type:'red_wool';g.state.inv[drop]=(g.state.inv[drop]||0)+1;g.emit('hud');}}
  }
  update(dt){
    const g=this.g,r=this.round,p=this.me;
    p.developerGod=developerFlag(g,'god');
    if(p.alive){p.x=g.pos.x;p.y=g.pos.y;p.z=g.pos.z;if(p.developerGod&&g.pos.y<4)this.spawnPlayer();}
    g.target=p.alive?g.world.raycast({x:g.pos.x,y:g.pos.y+(g.crouching?1.15:1.58),z:g.pos.z},g.direction(),5):null;
    if(g.attackHeld&&p.alive&&r.countdown<=0){if(this.aimed()){this.mineTime=0;g.mineProgress=0;this.attack();}else this.mine(dt);}else{this.mineTime=0;g.mineProgress=0;}
    if(g.placeHeld&&(this.placeWait-=dt)<=0){this.placeWait=g.crouching?.07:.15;this.use();}
    r.update(dt);
    for(const e of r.events.splice(0))this.event(e);
    g.state.hp=Math.max(0,p.hp);
    if(r.ended&&!this.a.reported){this.a.reported=true;g.audio.play('finish');g.pause('arcade-results');this.a.ui.render();}
  }
  event(e){
    const g=this.g,r=this.round,name=id=>r.players[id].id?r.players[id].name.replace(' · AI',''):'You',say=(text,color)=>{this.feed.unshift({text,color,until:r.elapsed+6});this.feed.length=Math.min(5,this.feed.length);};
    if(e.type==='hit'&&e.player===0){g.vx=e.vx;g.vz=e.vz;if(g.grounded)g.velocity=4;g.grounded=false;g.audio.play('hurt');g.emit('hurt');}
    if(e.type==='respawn'&&e.player===0)this.spawnPlayer();
    if(e.type==='knockout'){const q=r.players[e.player];say(e.by===undefined?`${name(e.player)} fell`:`${name(e.by)} bonked ${name(e.player)}`,r.teams[q.team].color);if(e.player===0){g.vx=g.vz=0;g.keys.clear();}else if(e.by===0)g.audio.play('checkpoint');}
    if(e.type==='bed'){const t=r.teams[e.team];say(`${name(e.player)} woke team ${t.name}!`,t.color);for(const c of [t.color,'#ffffff'])g.renderer.burst(e.x+.5,e.y+.6,e.z+.5,c,20);g.audio.play(e.team===0?'hurt':'finish');if(e.team===0)g.toast('Your bed is gone!','You cannot come back after the next knockout.');}
    if(e.type==='team-out')say(`Team ${r.teams[e.team].name} is out`,r.teams[e.team].color);
    if(e.type==='sudden'){g.toast('Everyone is awake!','All beds are gone. Last team standing wins.');}
  }
  openShop(){if(!this.active||this.g.screen||!this.me.alive)return;if(Math.hypot(this.g.pos.x-DREAM_TEAMS[0].x,this.g.pos.z-DREAM_TEAMS[0].z)>9){this.g.toast('The shop is at home','Go back to your pillow island to spend stars.');return;}this.g.pause('dream-shop');this.a.ui.render();}
  buyIndex(i){if(DREAM_SHOP[i])this.buy(DREAM_SHOP[i].id);}
  buy(id){
    const g=this.g,offer=DREAM_SHOP.find(s=>s.id===id),inv=g.state.inv;if(!offer||!this.round.buy(this.me,id))return;
    const count={wool:16,tough:8}[id]||1;inv[offer.item]=(inv[offer.item]||0)+count;
    if(offer.sword)g.state.bar[0]=offer.item;if(offer.pick)g.state.bar[1]=offer.item;if(offer.armor){g.state.armorParts??={};g.state.armorParts.chestplate=offer.item;}
    g.audio.play('craft');g.emit('hud');this.a.ui.render();
  }
  action(name,button){
    if(!this.active)return false;
    if(name==='dream-open'){this.openShop();return true;}
    if(name==='dream-buy'){this.buy(button.dataset.offer);return true;}
    return false;
  }
  /** Returns true when this mode drew the current screen itself. */
  render(){
    if(!this.active)return false;const g=this.g,ui=this.a.ui,r=this.round,p=this.me;
    if(g.screen==='dream-shop'){
      const owned=s=>s.sword&&p.sword>=s.sword||s.armor&&p.armor>=s.armor||s.pick&&p.pick;
      ui.overlay.innerHTML=ui.frame('Star shop',`${p.stars} STARS TO SPEND`,`<div class="dream-shop">${DREAM_SHOP.map((s,i)=>`<button data-action="dream-buy" data-offer="${s.id}" ${owned(s)||p.stars<s.cost?'disabled':''}>${icon(s.item,60)}<span>${s.name}</span><b>${owned(s)?'Owned':s.cost+' stars'}</b><small>Press ${i+1}</small></button>`).join('')}</div><button class="primary full" data-action="resume">Back to the fight</button>`,true);return true;
    }
    if(g.screen==='arcade-results'){
      const win=r.winners.includes(0);
      ui.overlay.innerHTML=ui.frame(win?'Sweet dreams, you won!':`${r.winner?.name||'Nobody'} team wins`,'DREAM DEFENDERS',`<p class="arcade-result-caption">${win?'Every other team is wide awake.':'Guard your bed with tough bricks and try again.'}</p><ol class="arcade-results-list">${r.standings().map(q=>`<li><span style="border-left:8px solid ${r.teams[q.team].color};padding-left:9px">${q.name}</span><b>${q.score}</b></li>`).join('')}</ol><button class="primary full" data-action="arcade-play" data-mode="dream-defenders">Play again</button><button class="full" data-action="menu">Home</button>`);
      ui.overlay.querySelector('.close')?.setAttribute('data-action','menu');return true;
    }
    return false;
  }
  renderHud(){
    const r=this.round,p=this.me,left=r.mode.suddenDeath-r.elapsed;
    for(const m of this.spin){m.rotation.y+=.12;m.position.y=15.4+Math.sin(r.elapsed*2)*.15;}
    this.a.hud.innerHTML=`<div class="dream-teams">${r.teams.map(t=>`<div class="${t.id?'':'you'} ${t.out?'gone':''}" style="--team:${t.color}"><b>${t.name}</b><small>${t.out?'Out':t.bed?'Bed safe':r.players.filter(q=>q.team===t.id&&!q.out).length+' left'}</small></div>`).join('')}</div><div class="dream-stars"><b>★ ${p.stars}</b><button data-action="dream-open">Shop · B</button><small>${left>0?'Beds vanish in '+clock(left):'Last team standing'}</small></div><div class="dream-feed">${this.feed.filter(f=>f.until>r.elapsed).map(f=>`<span style="border-left:6px solid ${f.color}">${f.text}</span>`).join('')}</div>${this.g.mineProgress>0?`<div class="dream-mining"><i style="width:${this.g.mineProgress*100}%"></i></div>`:''}${r.countdown>0?`<div class="arcade-countdown"><b>${Math.ceil(r.countdown)}</b><span>Stand on gold to earn stars</span></div>`:!p.alive&&!r.ended?`<div class="arcade-countdown"><b>${Math.max(1,Math.ceil(p.respawn))}</b><span>Back to bed…</span></div>`:''}`;
  }
}
