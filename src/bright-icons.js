// Original Voxel Vault icon set. Every item is drawn here in one style: chunky
// shapes, two-tone shading, a top-left highlight and a dark sticker outline.
import {ITEMS,BLOCKS} from './data.js?v=50';
const INK='#1c2748';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function toHsl(hex){
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
  if(!d)return [0,0,l];
  const h=max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4;
  return [h/6,d/(1-Math.abs(2*l-1)),l];
}
function fromHsl(h,s,l){
  const f=n=>{const k=(n+h*12)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))));};
  return '#'+[f(0),f(8),f(4)].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('');
}
/** Raise chroma while leaving true greys neutral. */
export function vivid(hex){const [h,s,l]=toHsl(hex);return fromHsl(h,s<.06?s:clamp(s*1.75+.08,0,.92),clamp(l*1.04+.02,.06,.95));}
const tone=(hex,amount)=>{const [h,s,l]=toHsl(hex);return fromHsl(h,s,clamp(l+amount,.04,.97));};
const P=(d,f,extra='')=>`<path d="${d}" fill="${f}" ${extra}/>`;
const R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const L=(d,c,w=3)=>`<path ${w>=7?'class="w" ':''}d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const turn=(body,a=45)=>`<g transform="rotate(${a} 32 32)">${body}</g>`;
const MATERIAL={wood:'#e09a50',stone:'#93a3b8',copper:'#ee8650',iron:'#dfeaf5',gold:'#ffc82e',diamond:'#3edce8',moonstone:'#ad82ff',knight:'#7387b5'};
const material=(name,fallback)=>MATERIAL[name.split('_')[0]]||fallback;
const handle=(top=20)=>R(29,top,7,62-top,'#a8622f',2)+R(29,top,3,62-top,'#d08a4a',1.5);

function tool(kind,c){
  const hi=tone(c,.13),lo=tone(c,-.16);
  if(kind==='sword')return turn(P('M32 0 40 9V42H24V9Z',c)+P('M32 0 24 9V42H32Z',hi)+R(30.5,10,3,30,lo,1)+R(17,41,30,7,'#ffb92e',3)+R(17,41,30,3,'#ffdc73',1.5)+R(28.5,48,7,11,'#a8622f')+C(32,61,4.5,'#ffb92e'));
  if(kind==='pickaxe')return turn(handle(8)+P('M4 24Q12 4 32 4T60 24L52 25Q46 15 32 15T12 25Z',c)+P('M4 24Q12 4 32 4V9Q16 9 8 24Z',hi)+R(26,3,13,14,lo,3));
  if(kind==='axe')return turn(handle(4)+P('M37 6 54 2Q62 17 54 34L37 27Z',c)+P('M54 2Q62 17 54 34L49 31Q56 17 49 4Z',hi)+R(26,8,13,17,lo,3));
  if(kind==='shovel')return turn(handle(22)+P('M20 6Q32-3 44 6V21Q42 32 32 34 22 32 20 21Z',c)+P('M20 6Q26 1 32 1V33Q22 31 20 21Z',hi));
  return turn(handle(6)+P('M26 4H52Q58 8 56 20L47 19Q48 14 44 13H26Z',c)+P('M26 4H52L49 8H26Z',hi));
}
function armor(part,c){
  const hi=tone(c,.13),lo=tone(c,-.17);
  if(part==='helm')return P('M10 38V28Q10 7 32 7T54 28V46Q54 52 48 52H42V35H22V52H16Q10 52 10 46Z',c)+P('M10 36V28Q10 7 32 7V14Q18 14 18 30V50Q10 52 10 45Z',hi)+R(29,7,6,22,lo,2);
  if(part==='chestplate')return P('M18 8 26 13H38L46 8 60 18 54 31 47 28V56H17V28L10 31 4 18Z',c)+P('M18 8 26 13V56H17V28L10 31 4 18Z',hi)+P('M22 27H42V31L32 42 22 31Z',lo)+C(32,32,4,'#fff');
  if(part==='gauntlets')return [4,34].map((x,i)=>P(`M${x+3} 26H${x+23}V46Q${x+23} 56 ${x+13} 56T${x+3} 46Z`,c)+R(x+1,12,24,16,lo,4)+R(x+1,12,24,6,hi,3)+R(i?x+1:x+17,36,8,13,hi,4)).join('');
  if(part==='leggings')return P('M12 8H52L55 57H37L32 30 27 57H9Z',c)+P('M12 8H25L20 57H9Z',hi)+R(11,8,42,9,lo,2)+R(27,8,10,9,'#ffc82e',2);
  return [3,34].map(x=>P(`M${x+4} 13H${x+18}V35Q${x+28} 37 ${x+27} 51H${x+4}Z`,c)+R(x+4,13,5,35,hi)+R(x+2,46,26,8,lo,3)).join('');
}
function bottle(c,name){
  const strong=name.endsWith('_strong'),long=name.endsWith('_extended');
  return P('M25 12H39V25Q56 32 55 46 54 61 32 61T9 46Q8 32 25 25Z','#d9f1ff')+P('M12 41Q32 34 52 41 55 57 32 57T12 41Z',c)+P('M12 41Q32 34 52 41 42 47 32 45T12 41Z',tone(c,.14))+R(23,3,18,10,'#c57b3b',3)+R(23,3,18,4,'#eba765',2)+L('M17 35Q14 39 15 45','#ffffff',4)+C(38,50,3,tone(c,.22))+C(28,52,2,tone(c,.22))
    +(strong?P('M49 34 53 43 62 44 55 50 57 60 49 55 41 60 43 50 36 44 45 43Z','#ffd23e'):long?C(49,48,12,'#fff')+L('M49 41V48L54 51','#33507e',3.5):'');
}
// Isometric blocks: patterns are drawn once in an 8×8 face grid and projected.
const rand=(seed,i)=>{let n=Math.imul(seed^(i*374761393),668265263);n^=n>>>13;return (Math.imul(n,1274126177)>>>0)/4294967296;};
const nameSeed=name=>[...name].reduce((n,ch)=>Math.imul(n^ch.charCodeAt(0),16777619),2166136261);
const ORES={iron:'#ffb98a',gold:'#ffd02e',copper:'#ff8a4c',coal:'#2c3350',diamond:'#3ce9f2',crystal:'#8df7ff',ruby:'#ff4c74',sapphire:'#438bff',emerald:'#36e27c',moonstone:'#b98aff'};
function facePattern(name,c,side,seed){
  const hi=tone(c,.09),lo=tone(c,-.09);let s='';
  const specks=(n,colors,off=0)=>{for(let i=0;i<n;i++){const x=Math.floor(rand(seed+off,i*3+1)*7),y=Math.floor(rand(seed+off,i*3+2)*7);s+=R(x,y,1+Math.round(rand(seed+off,i*3+3)),1,colors[i%colors.length]);}};
  if(ORES[name]){const o=ORES[name];specks(4,[hi,lo]);for(const [x,y] of [[1,1],[5,2],[2,5],[5,5]])s+=R(x,y,2,2,o)+R(x,y,1,1,tone(o,.18));}
  else if(/leaf|hedge|pine$|moss/.test(name))specks(13,[hi,lo,tone(c,.16)]);
  else if(/^(wood|birch|pinewood)$/.test(name)){if(side==='top')s=R(0,0,8,8,'#f0be7c')+R(1.3,1.3,5.4,5.4,'#d99a56')+R(2.6,2.6,2.8,2.8,'#f0be7c');else for(const x of [1,3.4,6])s+=R(x,0,.9,8,lo)+R(x+.9,1+x/2,.6,4,hi);if(name==='birch'&&side!=='top')s=R(1,1,3,.8,INK)+R(4,3.5,3,.8,INK)+R(1.5,6,2.5,.8,INK);}
  else if(/plank|chest|bench|ladder|bookshelf/.test(name)){for(let y=0;y<8;y+=2)s+=R(0,y+1.6,8,.4,lo)+R(y%4?2:5,y,.4,1.7,lo);if(name==='bookshelf'&&side!=='top')for(let i=0;i<14;i++)s+=R(.6+(i%7),i<7?.7:4.6,.8,2.7,['#ff5b6e','#40b8ff','#5bdc6c','#ffc93d'][i%4]);if(/chest/.test(name)&&side!=='top')s+=R(0,2.8,8,.7,INK)+R(3,2,2,2.5,'#ffd23e');if(name==='bench')s+=side==='top'?R(1,1,6,6,tone(c,.15))+R(1,3.8,6,.4,lo)+R(3.8,1,.4,6,lo):R(1.5,2,1,4,'#e8eef8')+R(5,2,1.5,2,'#8fa3bd');}
  else if(/brick|cobble|tile|polished|sandstone|quartz_b/.test(name))for(let y=0;y<8;y+=2)s+=R(0,y+1.65,8,.35,lo)+R(y%4?2:4,y,.35,1.7,lo)+R(y%4?2.5:4.5,y+.2,1.6,.4,hi)+(y%4?R(6,y,.35,1.7,lo):'');
  else if(/_block$|concrete/.test(name))s=R(0,0,8,.7,hi)+R(0,0,.7,8,hi)+R(7.3,0,.7,8,lo)+R(0,7.3,8,.7,lo)+R(1.8,1.8,1.6,1.6,tone(c,.2));
  else if(/wool/.test(name))for(let i=0;i<8;i++)s+=R((i*3)%7,i,2,.6,i%2?hi:lo);
  else if(/glass|ice/.test(name))s=R(0,0,8,.8,'#fff')+R(0,0,.8,8,'#fff')+P('M2 5 5 2H6.4L2 6.4Z','#ffffffd0');
  else if(name==='melon'||name==='watermelon')for(const x of [1,3.4,5.8])s+=R(x,0,1.1,8,lo);
  else if(/cactus/.test(name))for(const x of [1.4,3.8,6.2])s+=R(x,0,.6,8,lo)+R(x,2+x/4,.6,.7,'#fff');
  else if(/lava|magma/.test(name))specks(9,['#ffe14d','#ff5a1f']);
  else if(/furnace/.test(name)){specks(5,[hi,lo]);if(side==='left')s+=R(1.5,3.6,5,3.6,INK)+R(2.2,5.4,3.6,1.6,'#ff8b2b')+R(3.2,4.7,1.5,1.6,'#ffd94a');}
  else if(/altar|gate|waystone|station|pad/.test(name))s=R(0,0,8,1,hi)+R(2,2,4,4,'#fff')+R(3,3,2,2,vivid(c));
  else specks(8,[hi,lo]);
  return s;
}
function cube(name,color){
  const base=ORES[name]&&BLOCKS[name]?'#9aa6bb':color,seed=nameSeed(name),grassy=name==='grass';
  const face=(m,shade,side)=>{const c=grassy&&side!=='top'?'#b0713f':base;return `<g transform="matrix(${m})">`+R(0,0,8,8,c)+facePattern(name,c,side,seed+side.length)+(grassy&&side!=='top'?R(0,0,8,2.2,'#63cf3f')+R(1,2,1.5,1,'#63cf3f')+R(4,2,1.2,1.4,'#63cf3f')+R(6.5,2,1.5,.8,'#63cf3f'):'')+(shade?R(0,0,8,8,shade):'')+'</g>';};
  return face('3.1,1.55,-3.1,1.55,32,4','#ffffff24','top')+face('3.1,1.55,0,3.6,7.2,16.4','','left')+face('3.1,-1.55,0,3.6,32,28.8','#10184030','right')+L('M8 16.6 32 28.6 56 16.6','#ffffff66',1.2);
}
const leafy=(x,y)=>P(`M${x} ${y}q2-12 15-11 1 12-15 11Z`,'#59cf47');
function food(name,c){
  const hi=tone(c,.15),lo=tone(c,-.14);
  if(name.includes('apple')){const a=name[0]==='g'?'#ffc82e':'#ff4a55';return P('M32 20C15 9 3 22 7 39 11 56 22 63 32 57 42 63 53 56 57 39 61 22 49 9 32 20Z',a)+P('M32 57Q42 63 53 50 60 38 55 25 53 47 32 57Z',tone(a,-.12))+L('M32 20Q31 11 35 5','#8b5029',4)+leafy(35,14)+L('M14 34Q14 26 20 24','#fff',4.5);}
  if(name==='bread'||name==='feather_bread')return P('M5 44Q-2 29 14 24L44 11Q60 7 61 22 62 32 51 37L21 53Q9 57 5 44Z','#f0a247')+P('M5 44Q9 57 21 53L51 37Q62 32 61 22 57 30 46 33L20 45Q10 49 5 44Z','#c97428')+L('M18 28 24 39M31 22 37 33M44 16 50 26','#ffdc97',4);
  if(name==='carrot'||name==='crystal_carrot'){const a=name==='carrot'?'#ff8b2b':'#4fe8e0';return P('M36 17Q50 20 48 31L16 60Q5 64 7 52Z',a)+P('M48 31 16 60Q5 64 7 52 26 46 44 23Q48 26 48 31Z',tone(a,-.1))+L('M29 28 34 33M20 40 25 44',tone(a,.18),3)+P('M36 19 34 3 43 8 49 0 51 10 61 9 54 18 60 25 46 27Z','#59cf47');}
  if(/^(raw|cooked)_/.test(name)){const cooked=name[0]==='c',kind=name.split('_')[1],m=cooked?'#b9612d':'#ff7b83',edge=cooked?'#edb06a':'#ffe3d6';
    if(kind==='chicken'||kind==='rabbit')return P('M24 37 32 45 15 58Q13 64 7 60 1 55 7 51Z','#fff4dc')+P('M20 38Q14 15 34 7 56 1 60 21 60 42 38 46 26 48 20 38Z',cooked?'#d9813b':'#ffb8a6')+L('M30 20Q35 13 44 13',cooked?'#ffc983':'#ffe5da',5);
    return P('M5 40Q3 17 27 9 54 3 60 23 63 43 40 51 10 61 5 40Z',edge)+P('M12 39Q11 22 29 16 50 11 54 25 55 38 37 44 16 51 12 39Z',m)+C(39,27,6.5,edge)+C(39,27,3,'#fff')+(cooked?L('M19 30 28 40M25 22 32 30','#7c3a18',3):L('M19 35Q21 25 30 22',tone(m,.13),4));}
  if(name.includes('fish')){const f=name.startsWith('grilled')?'#e08a3c':name[0]==='r'?'#45b8ff':'#ff9d47';return P('M4 32Q22 9 44 28L60 15V50L44 37Q22 56 4 32Z',f)+P('M4 32Q22 56 44 37L60 50V41L44 33Q22 45 4 32Z',tone(f,-.13))+C(17,29,4,'#fff')+C(16,29,2,INK)+L('M29 25Q34 32 29 40',tone(f,.18),3);}
  if(name.endsWith('melon_slice')){const f=name[0]==='w'?'#ff4d62':'#ffb03b';return P('M3 18 61 18Q60 54 32 54T3 18Z','#3fb950')+P('M7 18H57Q55 48 32 48T7 18Z','#eaffd8')+P('M10 18H54Q52 43 32 43T10 18Z',f)+[[22,27],[34,33],[43,25]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="${INK}"/>`).join('');}
  if(name.includes('cookie'))return C(32,32,27,'#c97a35')+C(31,30,24,'#eda958')+[[20,22],[37,18],[44,34],[27,38],[17,37],[36,48]].map(([x,y])=>C(x,y,4,'#66351d')).join('');
  if(/berr(y|ies)$/.test(name)&&!name.includes('compote'))return [[20,40],[43,38],[32,22]].map(([x,y])=>C(x,y,15,vivid(c))+C(x-5,y-5,4,'#ffffffb0')).join('')+leafy(33,13);
  if(/potato/.test(name))return P('M9 47Q0 26 20 14 42 1 57 19 67 40 46 52 21 65 9 47Z','#e5ab58')+P('M9 47Q21 65 46 52 65 41 57 19 56 40 38 46 20 52 9 47Z','#bb7c34')+[[23,26],[38,20],[44,34],[28,41]].map(([x,y])=>C(x,y,2.4,'#8c5727')).join('')+(name[0]==='b'?P('M23 28 42 23 46 32 28 40Z','#fff1a8'):'');
  if(name==='tomato')return C(32,37,25,'#ff4b3e')+P('M55 28Q63 57 32 62 17 62 10 50 47 60 55 28Z','#d52c30')+P('M32 20 14 14 27 11 31 2 36 11 50 13Z','#4bbf41')+L('M15 35Q16 28 21 26','#fff',4);
  if(/stew|salad|bowl|compote|pie|mix|lunch/.test(name)){const f=vivid(c);return P('M4 31H60Q57 58 32 58T4 31Z','#b9682f')+P('M4 31H60L58 39Q32 46 6 39Z','#e3954e')+`<ellipse cx="32" cy="30" rx="28" ry="11" fill="${f}"/>`+[[20,27,'#ff5b52'],[33,31,'#ffd23e'],[44,27,'#59cf47'],[29,23,'#ff9d3d']].map(([x,y,k])=>C(x,y,5,k)).join('');}
  return null;
}
function draw(name,legacy){
  const item=ITEMS[name]||{},c=vivid(item.color||'#acbaa0'),hi=tone(c,.14),lo=tone(c,-.14);
  if(['sword','pickaxe','axe','shovel','hoe'].includes(item.kind))return tool(item.kind,material(name,c));
  if(item.kind==='armor'&&item.slot)return armor(name.split('_').at(-1),material(name,c));
  if(item.kind==='potion'||name==='potion'||name.endsWith('_flask'))return bottle(name==='empty_flask'?'#d9f1ff':name==='potion'?'#ff4f7b':c,name);
  if(item.kind==='food'||item.food){const f=food(name,c);if(f)return f;}
  if(name.endsWith('_ingot')){const m=material(name,c);return P('M4 45 14 25H46L60 45 52 55H10Z',tone(m,-.14))+P('M14 25H46L60 45H4Z',m)+P('M14 25H46L49 30H16L9 45H4Z',tone(m,.15))+R(22,33,20,5,tone(m,-.08),2);}
  if(item.kind==='glider'){const m=material(name,c);return P('M32 5 62 43 32 34 2 43Z',m)+P('M32 5V34L2 43Z',tone(m,.13))+L('M32 7V54M18 39 32 54 46 39','#7a4a2a',4);}
  if(item.kind==='bow'&&!name.includes('crossbow')){const m=name==='bow'?'#c9793a':vivid(material(name,c));return L('M17 5 17 59','#fff',2.5)+L('M17 5Q58 14 47 32 58 50 17 59',m,8)+L('M22 8Q53 16 43 31',tone(m,.15),3)+R(42,25,10,14,'#7a4a2a',3);}
  if(item.kind==='ammo')return turn(R(29.5,14,5,38,'#c9813f',1)+P('M32-3 42 17H22Z',name.startsWith('frost')?'#59e3ff':name.startsWith('iron')?'#dfeaf5':'#a9b8ca')+P('M29 44 20 50V62L32 56 44 62V50L35 44Z','#ff5364'));
  if(name==='torch')return turn(R(27,24,10,38,'#a8622f',2)+R(27,24,4,38,'#d08a4a',1),20)+C(37,17,15,'#ff8a24')+C(37,19,10,'#ffcf33')+C(37,20,5,'#fff6c2');
  if(name==='compass')return C(32,32,29,'#ffc02e')+C(32,32,22,'#f4f8ff')+P('M44 16 36 36 20 48 28 28Z','#ff4757')+P('M20 48 28 28 36 36Z','#5b7bb0')+C(32,32,3.5,INK);
  if(item.kind==='explosive'||item.kind==='firecracker')return R(14,16,36,44,'#ff4b4b',6)+R(14,16,11,44,'#ff7d72',5)+R(14,29,36,15,'#fff3da')+P('M33 30 24 39H31L29 44 40 35H33Z','#ff9d1f')+L('M32 16Q32 6 43 7','#8b5029',4)+C(46,7,5,'#ffd23e');
  if(item.kind==='orb'||/pearl|^eye_/.test(name))return C(32,32,27,c)+P('M57 22Q66 52 36 59 18 61 9 46 49 55 57 22Z',lo)+C(32,32,12,hi)+(name.startsWith('eye')?`<ellipse cx="32" cy="32" rx="5" ry="13" fill="${INK}"/>`:'')+C(21,19,6,'#ffffffd0');
  if(name==='knight_heart')return P('M32 58 8 34Q-1 16 14 9 26 6 32 18 38 6 50 9 65 16 56 34Z','#ff3d5e')+P('M32 58 56 34Q62 22 56 14 52 35 27 53Z','#c71f48')+L('M13 24Q13 17 19 16','#fff',5);
  if(item.kind==='seed')return P('M13 16H51L57 56Q32 65 7 56Z','#e0b064')+P('M13 16H24L19 60 7 56Z','#f5d18c')+R(12,8,40,10,'#c0813d',4)+R(20,27,24,23,'#fff7e0',5)+C(32,39,7,c)+leafy(31,35);
  if(name.endsWith('_spikes')){const m=material(name,c);return R(4,48,56,11,tone(m,-.18),3)+[5,23,41].map(x=>P(`M${x+9} 10 ${x+18} 49H${x}Z`,m)+P(`M${x+9} 10V49H${x}Z`,tone(m,.14))).join('');}
  if(name==='net')return L('M8 8H56V56H8ZM24 8V56M40 8V56M8 24H56M8 40H56','#fff1cf',4);
  if(item.kind==='fishing')return L('M10 58 48 8','#c9793a',7)+L('M48 8Q58 24 52 42','#fff',2.5)+C(52,46,7,'#ff4757')+P('M45 46H59Q58 53 52 53T45 46Z','#fff')+C(20,46,6,'#7387b5');
  if(name==='sea_chart')return P('M5 12 23 6 41 12 59 6V50L41 57 23 50 5 57Z','#ffe3a3')+P('M23 6 41 12V57L23 50Z','#f3c56f')+L('M13 44Q22 26 32 34T48 22','#2f8cff',3.5)+L('M44 16 53 25M53 16 44 25','#ff4757',4.5);
  if(name==='blaze_rod')return turn(R(26,2,12,60,c,5)+R(28,5,4,52,'#fff0a8',2));
  if(name==='blaze_powder')return P('M4 52Q14 30 25 35 32 15 41 34 52 31 60 52 32 63 4 52Z',c)+P('M14 50Q24 37 31 41 40 35 48 50 30 56 14 50Z','#ffe14d')+C(18,20,4,'#ffb02e')+C(46,17,5,'#ff8a24');
  if(['seagrass','kelp','reeds','vines','dry_shrub','dry_grass_tuft'].includes(name))return [[18,4,-8],[32,-2,0],[45,8,9]].map(([x,y,b],i)=>P(`M${x-4+b*-.4} 60Q${x-6} 34 ${x+b} ${y}Q${x+9} 34 ${x+5+b*-.4} 60Z`,i===1?hi:i?lo:c)).join('')+(name==='reeds'?R(28,0,9,20,'#8b5029',4.5):'');
  const block=BLOCKS[name];
  if(block&&!block.boxes&&!item.boxes&&!block.plant&&!/sprout|crop|torch|lantern|campfire|ladder|bed$|net|spikes|vines|reeds|cane|kelp|grass_tuft|shrub/.test(name))return cube(name,name==='grass'?'#63cf3f':c);
  // Remaining silhouettes come from the first icon set, recolored to match.
  return `<g transform="translate(1 0) scale(1.68)">${legacy.replaceAll('url(#itemTint)',c).replace(/#[0-9a-f]{6}(?![0-9a-f])/gi,hex=>hex==='#283d3e'?INK:vivid(hex.toLowerCase()))}</g>`;
}
const cache=new Map();
export function brightIconSource(name,legacy){
  if(!cache.has(name)){
    const body=draw(name,legacy(name));
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-5 -5 74 76"><style>.o *{fill:${INK};stroke:${INK};stroke-width:6px;stroke-linejoin:round;vector-effect:non-scaling-stroke}.o [fill=none]{fill:none}.o .w{stroke-width:13px;vector-effect:none}</style><g class="o" transform="translate(0 2)">${body}</g><g class="o">${body}</g>${body}</svg>`;
    cache.set(name,'data:image/svg+xml,'+encodeURIComponent(svg));
  }
  return cache.get(name);
}
