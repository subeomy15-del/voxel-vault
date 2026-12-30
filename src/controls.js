// Physical keys are translated to the game's internal action codes in one place,
// so movement and interaction code does not depend on the selected layout.
export const CROUCH_KEYS = Object.freeze(['ControlLeft','ControlRight','KeyC','CapsLock','Backslash','IntlBackslash','KeyX']);
const STANDARD_KEYS = Object.freeze({
 ShiftLeft:'KeyX',ShiftRight:'KeyX',ControlLeft:'ShiftLeft',ControlRight:'ShiftRight',
 KeyE:'Tab',F1:'HideInterface',F3:'F2'
});
export const isStandard = settings => settings?.controlScheme !== 'vault';
export function actionCode(code, settings) { return isStandard(settings) && Object.hasOwn(STANDARD_KEYS,code) ? STANDARD_KEYS[code] : code; }
export function controlLabel(action, settings) {
 const standard=isStandard(settings);
 return {sprint:standard?'Ctrl':'Shift',crouch:standard?'Shift':'Ctrl',inventory:standard?'E':'Tab'}[action];
}
/** A second W press within this window starts a sprint that lasts until W is released. */
export function sprintTap(game, code, pressed, now, settings) {
 if(code!=='KeyW')return;
 if(!pressed){game.tapSprint=false;return;}
 if(isStandard(settings)&&now-(game.lastForwardTap??-Infinity)<300)game.tapSprint=true;
 game.lastForwardTap=now;
}
const COMMON_ROWS = [
 ['Left click','Mine / attack'],['Right click','Use / place / eat'],['Middle click','Pick the block you are looking at'],
 ['1–9 / wheel','Select one of 9 hotbar slots'],['Double Space','Toggle Creative flight'],
 ['V (hold)','Zoom'],['P / F5','Camera view'],['F11','Browser fullscreen'],
 ['F','Eat / use held potion'],['M','World map'],['J','Tasks & journal'],['O','Settings'],
 ['R','Dash · retry checkpoint in Parkour'],['T','Rotate building block'],['L','Glider'],['H','Firecracker boost'],
 ['Z','Emotes'],['G','Player list'],['B','Bed Wars shop / solo item catalogue'],['N','Character colors & equipment'],
 ['U','Creatures & biome explorer'],['I','Invite information'],['Y','Multiplayer ping'],['Esc','Pause / close']
];
export function controlRows(settings) {
 const own=isStandard(settings)?[
  ['WASD','Move'],['Mouse','Look'],['Space','Jump · swim up · fly up'],['Shift','Sneak · fly down · place against chests'],
  ['Double-tap W / Ctrl','Sprint'],['E','Inventory & crafting · E again to close'],
  ['1–9 over an item','Move it to that hotbar slot'],['Q / Ctrl + Q','Drop one / stack (solo)'],
  ['F1','Hide interface'],['F3','Performance display']
 ]:[
  ['WASD / arrows','Move'],['Mouse','Look'],['Space','Jump · hold to repeat'],['Shift','Run'],
  ['Ctrl / C / Caps Lock / X','Crouch · fly down'],['E','Use / place / pick up drops'],['Tab','Inventory & crafting · Tab again to close'],
  ['Q / Shift + Q','Drop one / stack (solo)'],['F4 (hold)','Hide interface'],['F2','Performance display']
 ];
 return [...own,...COMMON_ROWS];
}
export function hotbarIndex(code) { return /^Digit[1-9]$/.test(code) ? Number(code.at(-1))-1 : -1; }
export function applyLook(game, dx, dy, sensitivity=1, touch=false) {
 if (!Number.isFinite(dx)||!Number.isFinite(dy)) return;
 const factor=(touch?.007:.0032)*sensitivity;
 game.yaw-=dx*factor;
 game.pitch=Math.max(-1.52,Math.min(1.52,game.pitch-dy*factor*(game.renderer?.settings?.invertY?-1:1)));
}
export function clearControls(game) {
 game.keys.clear();game.movementInputHeld?.clear();game.touch={x:0,z:0};
 game.attackHeld=false;game.placeHeld=false;game.touchSprint=false;
 game.tapSprint=false;game.sprintToggle=false;game.crouchToggle=false;
}
