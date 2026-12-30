import {DREAM_TEAMS,FLOOR,bedOf,bedCover,generatorOf,spawnOf} from './dream-map.js?v=50';
// Rules and opponents for Dream Defenders. World access is injected, so a whole
// match can run without a browser.
export const DREAM_MODE=Object.freeze({id:'dream-defenders',name:'Dream Defenders',icon:'☾',color:'#ad72ff',tag:'AI BED BATTLE',description:'Guard your bed, bridge to rival islands and wake every other team.',duration:600,suddenDeath:420});
export const DREAM_SHOP=Object.freeze([
  {id:'wool',item:'red_wool',name:'Team wool ×16',cost:4},{id:'tough',item:'stonebrick',name:'Tough bricks ×8',cost:10},
  {id:'sword1',item:'stone_sword',name:'Stone sword',cost:8,sword:1},{id:'sword2',item:'iron_sword',name:'Iron sword',cost:22,sword:2},{id:'sword3',item:'diamond_sword',name:'Diamond sword',cost:50,sword:3},
  {id:'armor1',item:'iron_chestplate',name:'Iron armor',cost:18,armor:1},{id:'armor2',item:'diamond_chestplate',name:'Diamond armor',cost:45,armor:2},
  {id:'pick',item:'iron_pickaxe',name:'Fast pickaxe',cost:12,pick:1},{id:'apple',item:'apple',name:'Healing apple',cost:5},
]);
export const SWORDS=['wood_sword','stone_sword','iron_sword','diamond_sword'];
const DAMAGE=[4,5,6.5,8],ARMOR=[0,.25,.45],NAMES=['You','Waffle','Biscuit','Pogo','Noodle','Tofu','Mochi','Sprout'];
const key=(x,y,z)=>`${x},${y},${z}`,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class DreamRound{
  constructor({get,set,random=Math.random}){
    this.mode=DREAM_MODE;this.get=get;this.write=set;this.random=random;this.elapsed=0;this.countdown=3;this.ended=false;this.winners=[];this.events=[];this.tileChanges=[];this.gems=[];this.placed=new Set();this.starClock=0;
    this.teams=DREAM_TEAMS.map(t=>({...t,bed:true,bedPos:bedOf(t),out:false}));
    this.players=Array.from({length:8},(_,id)=>{const team=id%4,slot=id>>2;return {id,team,slot,name:NAMES[id]+(id?' · AI':''),bot:id>0,...spawnOf(DREAM_TEAMS[team],slot),vx:0,vz:0,vy:0,hp:20,alive:true,out:false,respawn:0,cooldown:0,safeAt:0,score:0,stars:id?4+Math.floor(random()*4):6,blocks:id?20:0,sword:0,armor:0,pick:0,walk:0,target:null,work:0,workKey:'',speed:4.1+random()*.7,goal:null,plan:0,defends:slot===1&&team!==0};});
    for(const t of this.teams){this.set(t.bedPos.x,t.bedPos.y,t.bedPos.z,'bed');for(const c of bedCover(t))this.place(c.x,c.y,c.z,t.block);}
  }
  set(x,y,z,type){this.write(x,y,z,type);}
  place(x,y,z,type){if(this.get(x,y,z)||y<FLOOR-6||y>FLOOR+16||Math.abs(x)>48||Math.abs(z)>48)return false;this.placed.add(key(x,y,z));this.set(x,y,z,type);return true;}
  bedAt(x,y,z){return this.teams.find(t=>t.bed&&t.bedPos.x===x&&t.bedPos.y===y&&t.bedPos.z===z);}
  /** Seconds needed to break a block, or Infinity for island terrain and your own bed. */
  breakTime(p,x,y,z){
    const bed=this.bedAt(x,y,z);if(bed)return bed.id===p.team?Infinity:.9;
    if(!this.placed.has(key(x,y,z)))return Infinity;
    return (this.get(x,y,z)==='stonebrick'?1.6:.45)/(p.pick?2:1);
  }
  breakBlock(p,x,y,z){
    if(this.countdown>0||this.ended||!p.alive||this.breakTime(p,x,y,z)===Infinity)return false;
    const bed=this.bedAt(x,y,z);this.placed.delete(key(x,y,z));this.set(x,y,z,null);
    if(bed){bed.bed=false;p.score+=3;this.events.push({type:'bed',team:bed.id,player:p.id,x,y,z});}
    return true;
  }
  buy(p,id){
    const offer=DREAM_SHOP.find(s=>s.id===id);if(!offer||p.stars<offer.cost||this.ended)return false;
    if(offer.sword&&p.sword>=offer.sword||offer.armor&&p.armor>=offer.armor||offer.pick&&p.pick)return false;
    p.stars-=offer.cost;for(const k of ['sword','armor','pick'])if(offer[k])p[k]=offer[k];if(id==='wool')p.blocks+=16;return true;
  }
  attack(p,q){
    if(this.countdown>0||this.ended||!p.alive||!q?.alive||q.team===p.team||p.cooldown>0||dist(p,q)>3.3||Math.abs(p.y-q.y)>2.2)return false;
    p.cooldown=p.bot?.75:.42;if(q.safeAt>this.elapsed||q.developerGod)return false;
    q.hp-=DAMAGE[p.sword]*(p.bot?.8:1)*(1-ARMOR[q.armor]);q.lastHit=p.id;q.hitAt=this.elapsed;
    const d=Math.max(.2,dist(p,q));q.vx=(q.x-p.x)/d*5.5;q.vz=(q.z-p.z)/d*5.5;
    this.events.push({type:'hit',player:q.id,by:p.id,vx:q.vx,vz:q.vz});if(q.hp<=0)this.kill(q);return true;
  }
  kill(p){
    if(!p.alive)return;p.alive=false;p.hp=0;p.target=null;const team=this.teams[p.team],by=this.elapsed-(p.hitAt??-99)<6?this.players[p.lastHit]:null;
    if(by){by.score++;by.stars+=Math.min(8,Math.floor(p.stars/2));}p.stars=Math.floor(p.stars/2);
    if(team.bed)p.respawn=4;else p.out=true;
    this.events.push({type:'knockout',player:p.id,by:by?.id,final:p.out});this.check();
  }
  check(){
    for(const t of this.teams)if(!t.out&&this.players.every(p=>p.team!==t.id||p.out)){t.out=true;this.events.push({type:'team-out',team:t.id});}
    const left=this.teams.filter(t=>!t.out);
    if(left.length<=1)this.finish(left[0]);else if(this.players[0].out&&!this.ended)this.finish([...left].sort((a,b)=>this.teamScore(b.id)-this.teamScore(a.id))[0]);
  }
  teamScore(id){return this.players.reduce((n,p)=>n+(p.team===id?p.score:0),0);}
  finish(team){if(this.ended)return;this.ended=true;this.winner=team??null;this.winners=team?this.players.filter(p=>p.team===team.id).map(p=>p.id):[];}
  standings(){return [...this.players].sort((a,b)=>b.score-a.score);}
  update(dt){
    if(this.ended)return;if(this.countdown>0){this.countdown=Math.max(0,this.countdown-dt);return;}
    this.elapsed+=dt;this.starClock+=dt;
    if(this.starClock>=1){this.starClock-=1;for(const p of this.players)if(p.alive&&Math.abs(p.y-FLOOR-1)<2){const home=generatorOf(DREAM_TEAMS[p.team]);if(Math.hypot(p.x-.5,p.z-.5)<3.2)p.stars+=2;else if(dist(p,home)<3)p.stars++;}}
    if(!this.woken&&this.elapsed>this.mode.suddenDeath){this.woken=true;for(const t of this.teams)if(t.bed){t.bed=false;this.set(t.bedPos.x,t.bedPos.y,t.bedPos.z,null);}this.events.push({type:'sudden'});}
    for(const p of this.players){
      p.cooldown=Math.max(0,p.cooldown-dt);
      if(!p.alive){if(!p.out&&(p.respawn-=dt)<=0){if(!this.teams[p.team].bed){p.out=true;this.check();if(this.ended)return;continue;}Object.assign(p,spawnOf(DREAM_TEAMS[p.team],p.slot),{alive:true,hp:20,vx:0,vz:0,vy:0,respawn:0,safeAt:this.elapsed+2,goal:null,plan:0});if(p.bot)p.blocks=Math.max(8,p.blocks);this.events.push({type:'respawn',player:p.id});}continue;}
      if(this.elapsed-(p.hitAt??-99)>5)p.hp=Math.min(20,p.hp+dt*.8);
      if(p.bot){this.think(p,dt);this.physics(p,dt);}
      if(p.y<0)this.kill(p);if(this.ended)return;
    }
    if(this.elapsed>=this.mode.duration)this.finish(this.teams.filter(t=>!t.out).sort((a,b)=>this.teamScore(b.id)-this.teamScore(a.id))[0]);
  }
  physics(p,dt){
    const solid=(x,y,z)=>!!this.get(Math.floor(x),Math.floor(y),Math.floor(z));
    if(Math.abs(p.vx)+Math.abs(p.vz)>.05){const x=p.x+p.vx*dt,z=p.z+p.vz*dt;if(!solid(x,p.y+.1,z)&&!solid(x,p.y+1.1,z)){p.x=x;p.z=z;}const drag=Math.exp(-5*dt);p.vx*=drag;p.vz*=drag;}
    if(p.vy>0||!solid(p.x,p.y-.05,p.z)){p.vy-=24*dt;const y=p.y+p.vy*dt;if(p.vy<=0&&solid(p.x,y,p.z)){p.y=Math.floor(y)+1;p.vy=0;}else p.y=y;}else p.vy=0;
  }
  shop(p){
    if(p.blocks<14)this.buy(p,'wool');
    for(const id of ['sword1','armor1','sword2','pick','armor2','sword3'])if(p.blocks>=14)this.buy(p,id);
  }
  work(p,x,y,z,dt){
    const k=key(x,y,z),time=this.breakTime(p,x,y,z);if(time===Infinity)return false;
    if(p.workKey!==k){p.workKey=k;p.work=0;}p.work+=dt;p.yaw=Math.atan2(p.x-x-.5,p.z-z-.5);p.swing=true;
    if(p.work>=time*1.5){p.work=0;p.workKey='';this.breakBlock(p,x,y,z);}return true;
  }
  think(p,dt){
    p.target=null;p.swing=false;p.crouching=false;const base=DREAM_TEAMS[p.team],home=generatorOf(base),airborne=!this.get(Math.floor(p.x),Math.floor(p.y-.05),Math.floor(p.z));if(airborne)return;
    const atHome=dist(p,base)<8;if(atHome)this.shop(p);
    const foe=this.players.filter(q=>q.alive&&q.team!==p.team&&Math.abs(q.y-p.y)<3).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    if(foe&&dist(p,foe)<5){if(dist(p,foe)<2.7){p.yaw=Math.atan2(p.x-foe.x,p.z-foe.z);p.swing=true;this.attack(p,foe);}else this.travel(p,foe,dt);return;}
    p.plan-=dt;
    if(!p.goal||p.plan<=0||p.goal.type==='raid'&&this.teams[p.goal.team].out){
      const ready=p.blocks>=14&&this.elapsed>8+p.id*1.5;
      const rivals=this.teams.filter(t=>t.id!==p.team&&!t.out);
      if(!ready||p.defends&&this.teams[p.team].bed&&this.random()<.45){p.goal={type:'gather'};p.plan=ready?9:4;}
      else{p.goal={type:'raid',team:rivals[Math.floor(this.random()*rivals.length)]?.id??p.team};p.plan=45;}
    }
    if(p.goal.type==='gather'||p.blocks<=0){const spot={x:home.x+Math.sin(p.id+this.elapsed*.4)*1.3,z:home.z+Math.cos(p.id+this.elapsed*.4)*1.3};if(dist(p,spot)>.5)this.travel(p,spot,dt);if(p.goal?.type==='raid')p.goal=null;return;}
    const target=this.teams[p.goal.team];
    if(target.bed){
      const b=target.bedPos;
      if(dist(p,{x:b.x+.5,z:b.z+.5})<2.7&&Math.abs(p.y-b.y)<3){
        const cover=[[0,1,0],...bedCover(DREAM_TEAMS[target.id]).map(c=>[c.x-b.x,c.y-b.y,c.z-b.z])].map(([x,y,z])=>({x:b.x+x,y:b.y+y,z:b.z+z})).filter(c=>this.get(c.x,c.y,c.z)).sort((a,c)=>Math.hypot(a.x+.5-p.x,a.y-p.y,a.z+.5-p.z)-Math.hypot(c.x+.5-p.x,c.y-p.y,c.z+.5-p.z));
        // One open side is enough to reach the bed.
        if(cover.length>=5)this.work(p,cover[0].x,cover[0].y,cover[0].z,dt);else this.work(p,b.x,b.y,b.z,dt);return;
      }
      this.travel(p,{x:b.x+.5,z:b.z+.5},dt);return;
    }
    const prey=this.players.filter(q=>q.team===target.id&&q.alive).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    if(prey)this.travel(p,prey,dt);else p.plan=0;
  }
  /** Walk toward a point, bridging gaps, climbing single steps and digging through walls. */
  travel(p,to,dt){
    let dx=to.x-p.x,dz=to.z-p.z;const d=Math.hypot(dx,dz);if(d<.15)return;
    dx/=d;dz/=d;p.target=to;p.yaw=Math.atan2(-dx,-dz);
    const feet=Math.floor(p.y+.01),cx=Math.floor(p.x+dx*.55),cz=Math.floor(p.z+dz*.55),low=this.get(cx,feet,cz),head=this.get(cx,feet+1,cz);
    if(low||head){
      if(low&&!head&&!this.get(cx,feet+2,cz)&&!this.get(Math.floor(p.x),feet+2,Math.floor(p.z))){p.x+=dx*.6;p.z+=dz*.6;p.y=feet+1;return;}
      const y=head?feet+1:feet;if(!this.work(p,cx,y,cz,dt)){const turn=(p.id%2?1:-1)*p.speed*dt,x=p.x+dz*turn,z=p.z-dx*turn;if(this.get(Math.floor(x),feet-1,Math.floor(z))&&!this.get(Math.floor(x),feet,Math.floor(z))){p.x=x;p.z=z;}}
      return;
    }
    let pace=p.speed;const over=Math.floor(p.x+dx*1.3),beyond=Math.floor(p.z+dz*1.3);
    if(!this.get(over,feet-1,beyond)){pace=3;p.crouching=true;}
    if(!this.get(cx,feet-1,cz)){
      let drop=0;for(let y=feet-2;y>=feet-3;y--)if(this.get(cx,y,cz)){drop=1;break;}
      if(!drop){p.bridge=(p.bridge||0)+dt;if(p.bridge<.12)return;p.bridge=0;if(p.blocks<=0){p.goal=null;p.plan=0;if(p.respawn===0&&this.elapsed-(p.stuckAt??this.elapsed)>12){p.blocks=6;p.stuckAt=undefined;}else p.stuckAt??=this.elapsed;return;}
        if(this.place(cx,feet-1,cz,DREAM_TEAMS[p.team].block))p.blocks--;}
    }
    const x=p.x+dx*pace*dt,z=p.z+dz*pace*dt;if(!this.get(Math.floor(x),feet,Math.floor(z))){p.x=x;p.z=z;p.walk+=dt;}
  }
}
