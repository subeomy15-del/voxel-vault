// Dream Defenders: an original four-team map of pillow islands around a star.
export const DREAM_TEAMS=Object.freeze([
  {id:0,name:'Berry',color:'#ff5b78',block:'red_wool',x:0,z:27},
  {id:1,name:'Lagoon',color:'#3fa9ff',block:'blue_wool',x:0,z:-27},
  {id:2,name:'Minty',color:'#4fdc74',block:'green_wool',x:27,z:0},
  {id:3,name:'Plum',color:'#ad72ff',block:'purple_wool',x:-27,z:0},
]);
export const FLOOR=12;
const outward=t=>({x:Math.sign(t.x),z:Math.sign(t.z)});
export const bedOf=t=>({x:t.x+outward(t).x*3,y:FLOOR+1,z:t.z+outward(t).z*3});
export const generatorOf=t=>({x:t.x-outward(t).x*2+.5,z:t.z-outward(t).z*2+.5});
export const spawnOf=(t,slot=0)=>{const o=outward(t);return {x:t.x+.5+(o.z?(slot?2:-2):0),y:FLOOR+1,z:t.z+.5+(o.x?(slot?2:-2):0),yaw:Math.atan2(t.x,t.z)};};
/** Wool that covers every bed at the start of a round. */
export const bedCover=t=>{const b=bedOf(t);return [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]].map(([x,y,z])=>({x:b.x+x,y:b.y+y,z:b.z+z}));};
export const DREAM_COURSE=Object.freeze({id:'dream-defenders',seed:92100,name:'Dream Defenders',spawn:spawnOf(DREAM_TEAMS[0]),fallY:-20,checkpoints:[{name:'Home',...spawnOf(DREAM_TEAMS[0])}],finish:{x:0,y:100,z:0,radius:1},pads:[],platforms:[],dream:true});
export function dreamGeometry(){
  const blocks=new Map(),heights=new Map();
  const put=(x,y,z,type)=>{blocks.set(`${x},${y},${z}`,type);heights.set(`${x},${z}`,Math.max(heights.get(`${x},${z}`)??-64,y));};
  for(const t of DREAM_TEAMS){
    const o=outward(t);
    for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
      // A rounded square with a stitched trim reads as a giant pillow.
      const n=Math.abs(a)**4+Math.abs(b)**4;if(n>1500)continue;
      const edge=n>700;put(t.x+a,FLOOR,t.z+b,edge?t.block:(a+b)%2?'white_wool':'snow');
      if(n<900)put(t.x+a,FLOOR-1,t.z+b,'white_wool');if(n<260)put(t.x+a,FLOOR-2,t.z+b,t.block);
    }
    const g=generatorOf(t);put(Math.floor(g.x),FLOOR,Math.floor(g.z),'gold_block');
    // Headboard behind the bed, with lamps at both ends.
    for(let side=-3;side<=3;side++){const x=t.x+o.x*5+(o.z?side:0),z=t.z+o.z*5+(o.x?side:0),h=3-Math.floor(Math.abs(side)/2);
      for(let y=1;y<=h;y++)put(x,FLOOR+y,z,t.block);if(Math.abs(side)===3)put(x,FLOOR+h+1,z,'lantern');}
  }
  for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){
    const r=Math.hypot(x,z),angle=Math.atan2(x,z),reach=5.2+2.4*Math.cos(angle*5);if(r>reach)continue;
    put(x,FLOOR,z,r>reach-1.3?'gold_block':'cyan_wool');put(x,FLOOR-1,z,'blue_wool');
  }
  put(0,FLOOR,0,'moonstone_block');
  // Distant sleepy clouds, far from every bridge route.
  for(const [x,z,y]of[[24,24,5],[-24,24,7],[24,-24,8],[-24,-24,4],[42,18,10],[-42,-14,11]])for(let a=-4;a<=4;a++)for(let b=-2;b<=2;b++)if(a*a/18+b*b/5<1){put(x+a,y,z+b,'white_wool');if(a*a/7+b*b/2<1)put(x+a,y+1,z+b,'white_wool');}
  return {blocks,heights};
}
