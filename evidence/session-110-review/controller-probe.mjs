// Offline controller presentation probe. In-memory imports and DOM/worker are stubs.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync('extension/controlled.mjs','utf8').replace(/^import .*;$/gm,'');
const nodes=new Map();
function element(id){
 if(!nodes.has(id)) nodes.set(id,{id,addEventListener(k,f){this[k]=f},replaceChildren(){this.display=null}});
 return nodes.get(id);
}
let poll, state={epoch:'same',run:'one',state:'finalized'};
const chrome={runtime:{sendMessage:async m=>m.type==='c-status'?state:{kind:'current-receipt',json:state.run}}};
const document={getElementById:element,querySelectorAll:()=>[]};
const stubs='const canonicalReceipt=bytes=>({kind:"receipt",receipt:new TextDecoder().decode(bytes)}), renderReceipt=(_,el,r)=>el.display=r;';
new Function('document','chrome','setInterval',stubs+source)(document,chrome,fn=>poll=fn);
await new Promise(resolve=>setImmediate(resolve));
assert.equal(element('receipt').display,'one');
state={epoch:'same',run:null,state:'idle'};
await poll();
assert.equal(element('receipt').display,'one');
assert.equal(element('export').disabled,false);
state={epoch:'same',run:'two',state:'finalized'};
await poll();
assert.equal(element('receipt').display,'one');
assert.equal(element('current-0').disabled,false);
console.log('Observed prior receipt still displayed and selectable under second finalized run');