import {icon} from './icons.js?v=51';
import {ARCADE_MODES} from './arcade-round.js?v=51';
const COLORS={'block-soccer':'#38c172','bomb-tag':'#ff7043','rocket-rumble':'#ff5c9e','coin-heist':'#f5a800','meteor-dodge':'#f0532d','redlight-rush':'#12b5a0','tnt-run':'#e8623a','laser-jump':'#7b5cff','gem-rush':'#00b8a9','spleef':'#2ba5f7','color-drop':'#a55bf5','infection':'#6abf26','crown-control':'#eca400','sky-battle':'#ef4565'};
const ART={'block-soccer':'snow','bomb-tag':'blast_charge','rocket-rumble':'firecracker','coin-heist':'gold_ingot','meteor-dodge':'magma','redlight-rush':'iron_boots','tnt-run':'red_terracotta','laser-jump':'moonstone_orb','gem-rush':'diamond','spleef':'diamond_shovel','color-drop':'purple_wool','infection':'eye_of_ender','crown-control':'gold_helm','sky-battle':'iron_sword'};
const tile=({name,sub,art,color,attrs,tag='',size=''})=>`<button class="home-tile ${size}" style="--tile:${color}" ${attrs}>${tag?`<em>${tag}</em>`:''}<span class="home-art">${art.map((a,i)=>`<i class="a${i}">${icon(a,96)}</i>`).join('')}</span><span class="home-label"><b>${name}</b><small>${sub}</small></span></button>`;
/** The landing screen: every mode is one tap away. */
export function homeMarkup({saved,health,escape,day,room}){
  const worlds=[
    {name:'Dream Defenders',sub:'AI bed battle · 4 teams',art:['bed','red_wool','iron_sword'],color:'#8b5cf6',attrs:'data-action="arcade-play" data-mode="dream-defenders"',tag:'NEW',size:'big'},
    {name:'Adventure',sub:saved?`Continue · Day ${day}`:'Gather, craft, survive',art:['campfire','mushroom','compass'],color:'#35b44a',attrs:'data-action="play"',size:'big'},
    {name:'Creative',sub:'Fly and build anything',art:['cyan_wool','gold_block','red_wool'],color:'#1e9bf0',attrs:'data-action="creative"',size:'big'},
    {name:'Sky Parkour',sub:'12 courses to beat',art:['launch_pad','diamond_boots'],color:'#ff8a1f',attrs:'data-action="course-select"'},
    {name:'Tower Climb',sub:'3 towers, 8 floors each',art:['ladder','gold_block'],color:'#ec4899',attrs:'data-action="tower-select"'},
    {name:'Daily World',sub:'A new seed every day',art:['compass','sand'],color:'#0fae9a',attrs:'data-action="daily"'},
    {name:'Dragon Isles',sub:'Take on the final boss',art:['dragon_egg','bow'],color:'#5b4bd6',attrs:'data-action="ender"'}];
  const online=[
    {name:'Build Together',sub:'Shared creative',art:['plank','brick'],color:'#2a9df4',attrs:'data-mp-action="mode-creative"'},
    {name:'Bed Wars Online',sub:'Two teams of friends',art:['bed','blue_wool'],color:'#e5484d',attrs:'data-mp-action="mode-bedwars"'},
    {name:'Manhunt',sub:'One runner, many hunters',art:['compass','crossbow'],color:'#d9730d',attrs:'data-mp-action="mode-manhunt"'},
    {name:room?'Your lobby':'Find a lobby',sub:'Up to 8 players',art:['lantern'],color:'#475a86',attrs:'data-mp-action="open"'}];
  const row=(title,tiles,extra='')=>`<section><header><h2>${title}</h2>${extra}</header><div class="home-grid">${tiles.map(tile).join('')}</div></section>`;
  return `<div class="home"><div class="home-clouds" aria-hidden="true"><i></i><i></i><i></i><i></i></div><nav class="home-nav"><button data-action="character">Avatar</button><button data-action="controls">Controls</button><button data-action="settings">Settings</button></nav>
  <h1 class="home-logo">Voxel<span>Vault</span></h1>
  ${health.blocked||health.status==='recovered'?`<p class="home-alert" role="alert">${escape(health.message)} <button data-action="export-world">Export recovery data</button></p>`:''}
  ${row('Play now',worlds)}
  ${row('Party games',ARCADE_MODES.map(m=>({name:m.name,sub:'You + 5 AI',art:[ART[m.id]],color:COLORS[m.id],attrs:`data-action="arcade-play" data-mode="${m.id}"`,size:'small'})),'<button class="home-random" data-action="arcade-random">Pick one for me</button>')}
  ${row('With friends',online)}
  <footer>${saved?`Your world is saved on this device · ${saved.stats.built} blocks placed`:'Worlds save automatically on this device.'} <button data-action="credits">Credits</button><button data-dev-open>Developer tools</button></footer></div>`;
}
