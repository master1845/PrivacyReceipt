import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openHandoffPort } from "../../extension/core/popup-handoff.mjs";
import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { setupHandoff, prepareHandoff, activeHandoff, manualHandoff, bindManual,
  deferred, flush, ids, selectedPage, extraOrigin } from "./handoff-browser.mjs";

const selected = 21;
test("runtime status discovery rejects handles and unexpected fields without echo or state change", async () => {
  const h = await setupHandoff();
  const initial = await h.status();
  assert.equal(initial.state, "idle");
  for (const fields of [
    { epoch: { unexpected: "synthetic-marker" }, session: "synthetic-marker" },
    { epoch: initial.epoch }, { session: null }, { epoch: initial.epoch, session: null },
    { epoch: "x".repeat(10000), session: "x".repeat(10000) }, { extra: "synthetic-marker" },
  ]) {
    const result = await h.env.message({ type: "status", ...fields });
    assert.equal(result.reason, "invalid-command");
    assert.equal(JSON.stringify(result).includes("synthetic-marker"), false);
    assert.equal(JSON.stringify(result).includes("x".repeat(100)), false);
  }
  assert.deepEqual(await h.status(), initial);
});

test("runtime commands validate bounded handles and command-specific fields at ingress", async () => {
  const h = await prepareHandoff();
  const s = await h.status();
  for (const message of [
    { type: "stop", epoch: {}, session: s.session },
    { type: "stop", epoch: s.epoch, session: [] },
    { type: "stop", epoch: s.epoch, session: "x".repeat(10000) },
    { type: "stop", epoch: s.epoch, session: s.session, operation: "synthetic-marker" },
    { type: "read-saved", epoch: s.epoch, session: s.session, id: "z".repeat(32) },
    { type: "save", epoch: s.epoch, session: s.session, operation: "x".repeat(36) },
    { type: "save-import", epoch: s.epoch, session: s.session, operation: s.epoch, json: "x".repeat(65537) },
  ]) {
    const result = await h.env.message(message);
    assert.equal(result.reason, "invalid-command");
    assert.equal(JSON.stringify(result).includes("synthetic-marker"), false);
  }
  assert.equal((await h.status()).state, "ready");
  assert.equal((await h.popup.start()).state, "active");
  assert.equal((await h.command("stop")).state, "finalized");
});

test("handoff port rejects malformed handles and unexpected status fields", async () => {
  const h = await manualHandoff();
  for (const message of [
    { type: "status", epoch: h.epoch },
    { type: "start", epoch: {}, session: h.session },
    { type: "start", epoch: h.epoch, session: "x".repeat(10000) },
    { type: "qualify", epoch: h.epoch, session: h.session, documentId: "synthetic-marker" },
    { type: "start", epoch: h.epoch, session: h.session, documentId: ids.root },
  ]) {
    const result = await h.channel.request(message);
    assert.equal(result.reason, "invalid-command");
    assert.equal(JSON.stringify(result).includes("synthetic-marker"), false);
  }
  assert.equal((await h.status()).state, "ready");
  assert.equal((await h.send("start")).state, "accepted-start");
  h.channel.close();
});
async function armed(h) {
  const tab = await bindManual(h);
  assert.equal((await h.send("arm-navigation")).state, "document-qualification");
  return tab;
}
async function stopped(h) {
  const result = await h.command("stop");
  const receipt = await h.command("current-receipt");
  return {result, receipt:receipt.json ? JSON.parse(receipt.json) : null};
}
test("listeners are registered synchronously with passive request options", async () => {
  const h = await setupHandoff();
  assert.equal(h.env.nav.onCommitted.size(), 1);
  assert.equal(h.env.requests.onBeforeRequest.size(), 1);
  assert.equal((await h.status()).state, "idle");
  assert.equal(h.env.browserCalls.length, 0);
});
test("explicit Start creates an inactive dedicated tab and qualifies before admission", async () => {
  const h = await prepareHandoff();
  h.env.request();
  assert.equal(h.env.browserCalls.some(x=>x.type==="create"), false);
  assert.equal((await h.popup.start()).state, "active");
  assert.equal(h.popup.inspect().hasTarget, false);
  assert.deepEqual(h.env.browserCalls.filter(x=>x.type==="create"), [{type:"create",active:false}]);
  assert.equal(h.env.browserCalls.find(x=>x.type==="update").url, selectedPage);
  assert.equal(h.env.browserCalls.at(-1).active, true);
  h.env.request({requestId:"101"});
  h.env.request({tabId:99,requestId:"102"});
  h.env.request({tabId:-1,requestId:"103"});
  h.env.request({documentId:ids.other,requestId:"104"});
  h.env.request({initiator:"https://other.test",requestId:"105"});
  h.env.request({requestId:"101"});
  const {result,receipt} = await stopped(h);
  assert.equal(result.state,"finalized");
  assert.equal(receipt.total,1);
  assert.equal(receipt.scope.coverage,"limited");
  assert.equal(receipt.mode,"standalone");
  h.env.request({requestId:"106"});
  assert.equal((await stopped(h)).receipt.total,1);
});
for (const [name, action] of [
  ["wrong same-origin target", ({id,env})=>env.navigate(id,"https://www.site.test/other")],
  ["same-origin competition", ({id,props,env})=>{
    env.nav.onBeforeNavigate.emit({tabId:id,frameId:0,url:props.url});
    env.navigate(id,"https://www.site.test/other");
  }],
  ["cross-origin competition", ({id,props,env})=>{
    env.nav.onBeforeNavigate.emit({tabId:id,frameId:0,url:props.url});
    env.navigate(id,"https://other.test/other");
  }],
  ["redirect qualifier", ({id,props,env})=>env.navigate(id,props.url,{transitionQualifiers:["server_redirect"]})],
  ["missing qualifier", ({id,props,env})=>env.navigate(id,props.url,{transitionQualifiers:undefined})],
  ["wrong transition", ({id,props,env})=>env.navigate(id,props.url,{transitionType:"typed"})],
  ["prerender", ({id,props,env})=>env.navigate(id,props.url,{documentLifecycle:"prerender"})],
  ["tab removed", ({id,props,env})=>{env.navigate(id,props.url);env.tabsApi.onRemoved.emit(id);}],
  ["tab replaced", ({id,props,env})=>{env.navigate(id,props.url);env.tabsApi.onReplaced.emit(99,id);}],
  ["tab discarded", ({id,props,env})=>{env.navigate(id,props.url);env.tabsApi.onUpdated.emit(id,{discarded:true});}],
  ["navigation error", ({id,props,env})=>{env.navigate(id,props.url);env.nav.onErrorOccurred.emit({tabId:id,frameId:0});}],
  ["missing commit", ({id,props,env})=>env.nav.onBeforeNavigate.emit({tabId:id,frameId:0,url:props.url})],
]) {
  test("handoff fails closed for " + name, async () => {
    const h = await prepareHandoff({update:async x=>{action(x);return x.env.tabs.get(x.id);}});
    const starting = h.popup.start();
    await flush();
    h.env.timers.advance(20001);
    assert.equal((await starting).ok,false);
    assert.equal((await h.status()).state,"unavailable");
    assert.equal((await h.command("current-receipt")).json,undefined);
  });
}
test("popup closure before creation resolves prevents navigation", async () => {
  const gate=deferred();
  const h=await prepareHandoff({create:async({inert,tab})=>{inert();await gate.promise;return tab;}});
  const starting=h.popup.start(); await flush(); h.popup.close(); gate.resolve();
  assert.equal((await starting).ok,false);
  assert.equal((await h.status()).state,"unavailable");
  assert.equal(h.env.browserCalls.some(x=>x.type==="update"),false);
  assert.equal(h.popup.inspect().hasTarget,false);
});
test("popup closure during navigation prevents qualification", async () => {
  const gate=deferred();
  const h=await prepareHandoff({update:async({id,props,env})=>{
    env.navigate(id,props.url);await gate.promise;return env.tabs.get(id);
  }});
  const starting=h.popup.start();await flush();h.popup.close();gate.resolve();
  assert.equal((await starting).ok,false);
  h.env.request();
  assert.equal((await h.status()).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);
});
test("navigation rejection does not expose browser error text", async () => {
  const h=await prepareHandoff({update:async()=>{throw Error("private-error-marker");}});
  assert.equal((await h.popup.start()).ok,false);
  assert.equal((await h.status()).state,"unavailable");
  assert.equal(h.env.wire.some(x=>x.json.includes("private-error-marker")),false);
});
test("current frame must still equal the selected target", async () => {
  const h=await prepareHandoff({update:async({id,props,env})=>{
    env.navigate(id,props.url);
    env.frames.set(id,env.rootFrame("https://www.site.test/other",ids.other));
    return env.tabs.get(id);
  }});
  assert.equal((await h.popup.start()).ok,false);
});
test("worker samples cannot race a document replacement", async () => {
  let calls=0;
  const h=await prepareHandoff({getFrame:async(id,frame,env)=>{
    if (++calls===4) {
      env.nav.onBeforeNavigate.emit({tabId:id,frameId:0,url:selectedPage});
      env.frames.set(id,env.rootFrame(selectedPage,ids.other));
    }
    return structuredClone(env.frames.get(id));
  }});
  assert.equal((await h.popup.start()).ok,false);
  assert.equal((await h.status()).state,"unavailable");
});
test("F03 unrelated creation and removal churn consumes no binding entries", async () => {
  const h=await manualHandoff();
  await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  await flush();
  for(let i=100;i<10100;i++){
    h.env.tabsApi.onCreated.emit({id:i});h.env.tabsApi.onRemoved.emit(i);
  }
  assert.equal((await h.send("bind-inert",{documentId:ids.inert})).state,"inert-document");
  assert.equal((await h.send("arm-navigation")).state,"document-qualification");
  h.env.navigate(selected,selectedPage);
  assert.equal((await h.send("qualify",{documentId:ids.root})).state,"active");
  h.channel.close();
  assert.equal((await stopped(h)).receipt.total,0);
});
test("F03 pending binding waits for the authenticated inert port", async () => {
  let signal;
  const h=await manualHandoff({create:({inert,tab})=>{signal=inert;return tab;}});
  await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  const binding=h.send("bind-inert",{documentId:ids.inert});
  await flush(); signal();
  assert.equal((await binding).state,"inert-document");
  h.channel.close();
  assert.equal((await h.status()).state,"unavailable");
});
test("F03 missing port expires and late binding cannot reopen", async () => {
  const h=await manualHandoff({create:({tab})=>tab});
  await h.send("start");
  const binding=h.send("bind-inert",{documentId:ids.inert});
  await flush();h.env.timers.advance(15001);
  assert.equal((await binding).state,"unavailable");
  h.channel.close();
});
test("F03 stale inert frame cannot bind", async () => {
  const h=await manualHandoff();await h.send("start");
  const tab=await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  await flush();h.env.frames.set(tab.id,h.env.rootFrame(selectedPage,ids.other));
  assert.equal((await h.send("bind-inert",{documentId:ids.inert})).state,"unavailable");
  h.channel.close();
});
test("F03 duplicate authenticated inert ports fail closed", async () => {
  let duplicate;
  const h=await manualHandoff({create:({inert,tab})=>{inert();duplicate=inert;return tab;}});
  await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  await flush();duplicate();await flush();
  assert.equal((await h.status()).state,"unavailable");h.channel.close();
});
for (const event of ["removed","replaced","discarded","navigation"]) {
  test("selected inert " + event + " before binding fails closed", async () => {
    const h=await manualHandoff();await h.send("start");
    await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});await flush();
    if(event==="removed") h.env.tabsApi.onRemoved.emit(selected);
    if(event==="replaced") h.env.tabsApi.onReplaced.emit(99,selected);
    if(event==="discarded") h.env.tabsApi.onUpdated.emit(selected,{discarded:true});
    if(event==="navigation") h.env.navigate(selected,selectedPage);
    assert.equal((await h.status()).state,"unavailable");h.channel.close();
  });
}
test("Stop during binding fences late frame samples", async () => {
  const gate=deferred();let hold=false;
  const h=await manualHandoff({getFrame:async(id,frame,env)=>{
    if(hold) await gate.promise;
    return structuredClone(env.frames.get(id));
  }});
  await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});await flush();
  hold=true;const binding=h.send("bind-inert",{documentId:ids.inert});await flush();
  assert.equal((await h.command("stop")).state,"unavailable");
  gate.resolve();assert.equal((await binding).state,"unavailable");h.channel.close();
});
test("Stop during navigation prevents late qualification", async () => {
  const gate=deferred();
  const h=await prepareHandoff({update:async({id,props,env})=>{
    env.navigate(id,props.url);await gate.promise;return env.tabs.get(id);
  }});
  const starting=h.popup.start();await flush();
  assert.equal((await h.command("stop")).state,"unavailable");
  gate.resolve();assert.equal((await starting).ok,false);
  assert.equal((await h.command("current-receipt")).json,undefined);
});
test("permission denial and changed scope block preparation", async () => {
  const denied=await setupHandoff({denied:true});
  assert.equal((await denied.popup.prepare(selectedPage,extraOrigin)).ok,false);
  assert.equal(denied.env.browserCalls.some(x=>x.type==="create"),false);
  for(const grants of [["<all_urls>"],["https://*/*"],["https://*.site.test/*"],
    ["https://www.site.test/*","https://assets.test/*","https://other.test/*"]]) {
    const h=await setupHandoff({grants});
    assert.equal((await h.popup.prepare(selectedPage,extraOrigin)).ok,false);
  }
});
test("permission revocation during qualification or active capture prevents completion", async () => {
  let calls=0;const gate=deferred();
  const h=await prepareHandoff({getFrame:async(id,frame,env)=>{
    if(++calls===4) await gate.promise;
    return structuredClone(env.frames.get(id));
  }});
  const starting=h.popup.start();await flush();h.env.revoke();gate.resolve();
  assert.equal((await starting).ok,false);assert.equal((await h.status()).state,"unavailable");
  const a=await activeHandoff();a.env.request();a.env.revoke();a.env.request({requestId:"101"});
  assert.equal((await stopped(a)).receipt,null);
});
test("permission removal during sealing wins over a late matching sample", async () => {
  const h=await activeHandoff(), gate=deferred();
  h.env.permissions.getAll=()=>gate.promise;
  const stopping=h.command("stop");await flush();h.env.revoke();
  assert.equal((await stopping).state,"unavailable");
  gate.resolve({permissions:["webRequest","webNavigation"],origins:["https://www.site.test/*","https://assets.test/*"]});
  await flush();assert.equal((await h.command("current-receipt")).json,undefined);
});
test("Stop closes admission synchronously before final samples", async () => {
  const h=await activeHandoff(),gate=deferred();h.env.request();
  h.env.permissions.getAll=()=>gate.promise;
  const stopping=h.command("stop");await flush();h.env.request({requestId:"101"});
  gate.resolve({permissions:["webRequest","webNavigation"],origins:["https://www.site.test/*","https://assets.test/*"]});
  assert.equal((await stopping).state,"finalized");
  assert.equal((await h.command("current-receipt")).json !== undefined,true);
});
for(const event of ["onErrorOccurred","onHistoryStateUpdated","onReferenceFragmentUpdated"]) {
  test("active "+event+" invalidates without a receipt",async()=>{
    const h=await activeHandoff();h.env.nav[event].emit({tabId:selected,frameId:0});
    assert.equal((await h.status()).state,"unavailable");
    assert.equal((await stopped(h)).receipt,null);
  });
}
test("qualified child lineage requires current frame and parent document",async()=>{
  let child;
  const h=await activeHandoff({getFrame:async(id,frame,env)=>frame===1?structuredClone(child):structuredClone(env.frames.get(id))});
  child={frameType:"sub_frame",parentFrameId:0,parentDocumentId:ids.root,documentId:ids.child,
    documentLifecycle:"active",errorOccurred:false,url:"https://assets.test/frame"};
  h.env.nav.onBeforeNavigate.emit({tabId:selected,frameId:1,url:child.url});
  h.env.nav.onCommitted.emit({...child,tabId:selected,frameId:1,transitionType:"auto_subframe",transitionQualifiers:[]});
  h.env.request({frameId:1,documentId:ids.child,initiator:"https://assets.test",requestId:"200"});
  await flush();
  h.env.request({frameId:1,documentId:ids.child,initiator:"https://assets.test",requestId:"201"});
  h.env.request({frameId:1,documentId:ids.other,initiator:"https://assets.test",requestId:"202"});
  assert.equal((await stopped(h)).receipt.total,1);
});
test("redirect hops are deduplicated and ungranted destinations invalidate",async()=>{
  const h=await activeHandoff();
  const redirect={tabId:selected,frameId:0,type:"image",requestId:"100",initiator:"https://www.site.test",
    url:"https://assets.test/private",redirectUrl:"https://assets.test/next",
    documentId:ids.root,documentLifecycle:"active",timeStamp:11};
  h.env.request();h.env.requests.onBeforeRedirect.emit(redirect);
  h.env.request({url:redirect.redirectUrl,timeStamp:12});h.env.request({url:redirect.redirectUrl,timeStamp:12});
  assert.equal((await stopped(h)).receipt.total,2);
  const bad=await activeHandoff();bad.env.request();
  bad.env.requests.onBeforeRedirect.emit({...redirect,redirectUrl:"https://other.test/next"});
  assert.equal((await stopped(bad)).receipt,null);
});
test("worker replacement starts closed and rejects old generation",async()=>{
  const h=await activeHandoff(),old=await h.status();
  h.env.restart();
  const next=createChromeCaptureAdapter(h.env.worker,h.env.timers);await next.ready;
  const fresh=await h.status();assert.equal(fresh.state,"idle");assert.notEqual(fresh.epoch,old.epoch);
  assert.equal((await h.env.message({type:"stop",epoch:old.epoch,session:old.session})).reason,"stale-command");
  assert.equal((await h.command("current-receipt")).json,undefined);
});
test("activation failure and Stop during activation cannot publish",async()=>{
  for(const stop of [false,true]){
    const gate=deferred();
    const h=await prepareHandoff({activate:async()=>{await gate.promise;throw Error("activation");}});
    const starting=h.popup.start();await flush();
    if(stop) assert.equal((await h.command("stop")).state,"unavailable");
    gate.resolve();assert.equal((await starting).ok,false);
    assert.equal((await h.command("current-receipt")).json,undefined);
  }
});
test("only explicit Save persists the validated receipt",async()=>{
  const h=await activeHandoff();h.env.request();
  const {receipt}=await stopped(h);assert.equal(receipt.total,1);assert.equal(h.records.size,0);
  const current=await h.command("current-receipt");
  const saved=await h.command("save",{operation:current.operation});
  assert.equal(saved.kind,"saved");assert.equal(h.records.size,1);
  assert.equal(new TextDecoder().decode(h.records.get(saved.id).slice(2)),current.json);
  assert.equal((await h.command("save",{operation:current.operation})).code,"STALE_COMMAND");
});
test("manifest retains the reviewed passive permissions and CSP",()=>{
  const manifest=JSON.parse(readFileSync(new URL("../../extension/manifest.json",import.meta.url),"utf8"));
  assert.deepEqual(manifest.permissions,["webRequest","webNavigation"]);
  assert.deepEqual(manifest.optional_host_permissions,["http://*/*","https://*/*"]);
  assert.equal(manifest.incognito,"not_allowed");assert.equal(manifest.host_permissions,undefined);
  assert.equal(manifest.content_scripts,undefined);assert.equal(manifest.externally_connectable,undefined);
  assert.match(manifest.content_security_policy.extension_pages,/connect-src 'none'/);
});

test("concurrent Stop shares a seal and timeout cannot publish",async()=>{
  const h=await activeHandoff(), gate=deferred();h.env.request();
  h.env.permissions.getAll=()=>gate.promise;
  const first=h.command("stop"), second=h.command("stop");
  await flush();h.env.timers.advance(5001);
  assert.equal((await first).state,"unavailable");
  assert.equal((await second).state,"unavailable");
  gate.resolve({permissions:["webRequest","webNavigation"],origins:["https://www.site.test/*","https://assets.test/*"]});
  await flush();assert.equal((await h.command("current-receipt")).json,undefined);
});
test("prepared target expires and permission changes clear it",async()=>{
  for(const event of ["expiry","revocation"]){
    const h=await prepareHandoff();
    if(event==="expiry") h.env.timers.advance(15001); else h.env.revoke();
    await flush();
    assert.equal(h.popup.inspect().hasTarget,false);
    assert.equal((await h.status()).state,"unavailable");
    assert.equal((await h.popup.start()).ok,false);
  }
});
test("popup closure on activation leaves only an already qualified stoppable run",async()=>{
  let popup;
  const h=await prepareHandoff({activate:async({id,env})=>{popup.close();return env.tabs.get(id);}});
  popup=h.popup;
  assert.equal((await popup.start()).ok,false);
  assert.equal((await h.status()).state,"active");
  assert.equal((await h.command("stop")).state,"finalized");
});
test("permission addition requires explicit worker renewal and a fresh epoch",async()=>{
  const h=await setupHandoff({grants:[]});
  h.env.grants.push("https://www.site.test/*","https://assets.test/*");
  h.env.permissions.onAdded.emit({origins:[...h.env.grants]});
  assert.equal((await h.popup.prepare(selectedPage,extraOrigin)).ok,false);
  const old=await h.status();
  assert.equal(old.state,"renewal-required");
  let reloads=0;h.env.worker.runtime.reload=()=>{reloads++;};
  await h.command("renew");await h.command("renew");
  assert.equal(reloads,1);
  h.env.restart();
  const next=createChromeCaptureAdapter(h.env.worker,h.env.timers);await next.ready;
  const fresh=await h.status();assert.notEqual(fresh.epoch,old.epoch);
  assert.equal((await h.env.message({type:"start",epoch:old.epoch,session:old.session})).reason,"invalid-command");
});
test("production controlled capture and legacy raw Prepare remain gated",async()=>{
  const h=await setupHandoff();
  const c=openHandoffPort(h.env.popup,h.env.timers),s=await c.request({type:"status"});
  const controlled=await c.request({type:"prepare",epoch:s.epoch,session:null,mode:"controlled",
    origin:"https://www.site.test",patterns:["https://www.site.test/*"]});
  assert.equal(controlled.reason,"controlled-capture-unavailable");
  const legacy=await h.env.message({type:"prepare",epoch:s.epoch,session:null,mode:"standalone",
    pageUrl:selectedPage,origin:"https://www.site.test",patterns:["https://www.site.test/*"]});
  assert.equal(legacy.reason,"invalid-command");
  c.close();assert.equal((await h.status()).state,"idle");
});
test("active deadline closes admission even without a timer callback",async()=>{
  const h=await activeHandoff();
  h.env.timers.elapse(300001);
  h.env.request();
  assert.equal((await h.command("stop")).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);
});
test("ordinary initial navigation and requests before qualification are excluded",async()=>{
  const h=await manualHandoff(),tab=await bindManual(h);
  await h.send("arm-navigation");
  h.env.request({type:"main_frame",url:selectedPage,tabId:tab});
  h.env.request({tabId:tab});
  h.env.navigate(tab,selectedPage);
  h.env.request({tabId:tab});
  assert.equal((await h.send("qualify",{documentId:ids.root})).state,"active");
  h.env.request({tabId:tab,requestId:"101"});
  h.channel.close();
  assert.equal((await stopped(h)).receipt.total,1);
});
test("concurrent port commands fail closed before effects can be duplicated",async()=>{
  const h=await prepareHandoff();
  const port=h.env.popup.runtime.connect({name:"privacyreceipt-handoff"});
  const s=await h.status();
  port.postMessage({type:"start",epoch:s.epoch,session:s.session});
  port.postMessage({type:"start",epoch:s.epoch,session:s.session});
  await flush();
  assert.equal((await h.status()).state,"ready");
  h.popup.close();
});

test("unresolved binding samples settle on timeout and cannot reopen",async()=>{
  const gate=deferred();let hold=false;
  const h=await manualHandoff({getFrame:async(id,frame,env)=>{
    if(hold) await gate.promise;return structuredClone(env.frames.get(id));
  }});
  await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  await flush();hold=true;
  const binding=h.send("bind-inert",{documentId:ids.inert});await flush();
  h.env.timers.advance(15001);
  assert.equal((await binding).state,"unavailable");
  gate.resolve();await flush();assert.equal((await h.status()).state,"unavailable");h.channel.close();
});
test("unresolved activation times out and withholds receipt",async()=>{
  const gate=deferred();
  const h=await prepareHandoff({activate:()=>gate.promise});
  const starting=h.popup.start();await flush();h.env.timers.advance(5001);
  assert.equal((await starting).ok,false);
  assert.equal((await h.status()).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);
  gate.resolve(h.env.tabs.get(selected));await flush();
  assert.equal((await h.status()).state,"unavailable");
});

test("permission removal and regrant invalidate pending preparation",async()=>{
  const h=await setupHandoff(),gate=deferred();
  h.env.permissions.getAll=()=>gate.promise;
  const preparing=h.popup.prepare(selectedPage,extraOrigin);await flush();
  h.env.revoke();
  h.env.grants.push("https://www.site.test/*","https://assets.test/*");
  h.env.permissions.onAdded.emit();
  gate.resolve({permissions:["webRequest","webNavigation"],origins:[...h.env.grants]});
  assert.equal((await preparing).ok,false);
  assert.equal((await h.status()).state,"unavailable");
});
test("an expired renewal sample cannot reload the worker",async()=>{
  const h=await setupHandoff({grants:[]});
  h.env.grants.push("https://www.site.test/*","https://assets.test/*");h.env.permissions.onAdded.emit();
  await h.popup.prepare(selectedPage,extraOrigin);
  let reloads=0;h.env.worker.runtime.reload=()=>{reloads++;};
  const gate=deferred();h.env.permissions.getAll=()=>gate.promise;
  const renewing=h.command("renew");await flush();h.env.timers.advance(5001);
  assert.equal((await renewing).reason,"expired");
  gate.resolve({permissions:["webRequest","webNavigation"],origins:[...h.env.grants]});
  await flush();assert.equal(reloads,0);
});
test("unconfirmed exact grants cannot prepare",async()=>{
  const h=await setupHandoff();h.env.permissions.contains=async()=>false;
  assert.equal((await h.popup.prepare(selectedPage,extraOrigin)).ok,false);
  assert.notEqual((await h.status()).state,"ready");
});
test("stale opening timers and post-Stop navigation cannot change a sealed result",async()=>{
  const h=await activeHandoff();
  for(let i=0;i<4;i++) h.env.timers.replay(i);
  assert.equal((await h.status()).state,"active");
  const first=await stopped(h);
  h.env.navigate(selected,"https://www.site.test/later");
  assert.deepEqual(await stopped(h),first);
});
test("Stop checks the active deadline without a timer callback",async()=>{
  const h=await activeHandoff();h.env.timers.elapse(300001);
  assert.equal((await h.command("stop")).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);
});

test("expired preparation cannot succeed after a late permission sample",async()=>{
  const h=await setupHandoff(),gate=deferred();
  h.env.permissions.getAll=()=>gate.promise;
  const preparing=h.popup.prepare(selectedPage,extraOrigin);await flush();
  h.env.timers.advance(15001);
  assert.equal((await preparing).ok,false);
  gate.resolve({permissions:["webRequest","webNavigation"],origins:[...h.env.grants]});
  await flush();assert.equal((await h.status()).state,"unavailable");
});
for(const event of ["onErrorOccurred","onHistoryStateUpdated","onReferenceFragmentUpdated"]){
  test("selected "+event+" during sealing withholds publication",async()=>{
    const h=await activeHandoff(),gate=deferred();
    h.env.permissions.getAll=()=>gate.promise;
    const stopping=h.command("stop");await flush();
    h.env.nav[event].emit({tabId:selected,frameId:0});
    assert.equal((await stopping).state,"unavailable");
    gate.resolve({permissions:["webRequest","webNavigation"],origins:[...h.env.grants]});
    await flush();assert.equal((await h.command("current-receipt")).json,undefined);
  });
}
for(const kind of ["missing","ungranted","duplicate","pending"]){
  test("redirect ambiguity "+kind+" prevents publication",async()=>{
    const h=await activeHandoff();h.env.request();
    const redirect={tabId:selected,frameId:0,type:"image",requestId:"100",
      initiator:"https://www.site.test",url:"https://assets.test/private",
      redirectUrl:kind==="ungranted"?"https://other.test/next":"https://assets.test/next",
      documentId:ids.root,documentLifecycle:"active",timeStamp:11};
    if(kind!=="missing") h.env.requests.onBeforeRedirect.emit(redirect);
    if(kind==="missing") h.env.request({timeStamp:12});
    if(kind==="duplicate") h.env.request();
    assert.equal((await h.command("stop")).state,"unavailable");
    assert.equal((await h.command("current-receipt")).json,undefined);
  });
}
test("adapter observation capacity fails closed",async()=>{
  const h=await activeHandoff();
  for(let id=1;id<=10001;id++) h.env.request({requestId:String(id)});
  assert.equal((await h.command("stop")).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);
});
