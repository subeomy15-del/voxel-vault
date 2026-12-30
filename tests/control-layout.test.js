import test from 'node:test';
import assert from 'node:assert/strict';
import {actionCode,controlLabel,controlRows,sprintTap} from '../src/controls.js?v=51';
import {normalizeSettings} from '../src/settings.js?v=51';

test('standard layout is the default and translates only its own keys',()=>{
 const standard=normalizeSettings({}),vault=normalizeSettings({controlScheme:'vault'});
 assert.equal(standard.controlScheme,'standard');assert.equal(normalizeSettings({controlScheme:'bad'}).controlScheme,'standard');
 assert.equal(actionCode('ShiftLeft',standard),'ShiftLeft');assert.equal(actionCode('KeyC',standard),'KeyC');assert.equal(actionCode('KeyE',standard),'KeyE');assert.equal(actionCode('F3',standard),'F2');
 assert.equal(actionCode('KeyW',standard),'KeyW');assert.equal(actionCode('constructor',standard),'constructor');
 for(const key of ['ShiftLeft','ControlLeft','KeyE'])assert.equal(actionCode(key,vault),key);
 assert.equal(controlLabel('crouch',standard),'C');assert.equal(controlLabel('sprint',vault),'Shift');
 for(const s of [standard,vault]){const keys=controlRows(s).map(r=>r[0]);assert.equal(new Set(keys).size,keys.length);}
});
test('double tapping forward sprints until released',()=>{
 const g={},s={controlScheme:'standard'};
 sprintTap(g,'KeyW',true,0,s);assert.ok(!g.tapSprint);sprintTap(g,'KeyW',false,50,s);
 sprintTap(g,'KeyW',true,200,s);assert.equal(g.tapSprint,true);sprintTap(g,'KeyW',false,900,s);assert.equal(g.tapSprint,false);
 sprintTap(g,'KeyW',true,1000,s);assert.equal(g.tapSprint,false);
});
