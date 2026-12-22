import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openHandoffPort } from "../../extension/core/popup-handoff.mjs";
import { createHandoffPopup } from "../../extension/core/popup-handoff.mjs";
import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { mockBrowser, setupHandoff, prepareHandoff, activeHandoff, manualHandoff, bindManual,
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
  h.env.timers.replayCleared();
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

const siteGrant = "https://www.site.test/*";
const assetGrant = "https://assets.test/*";
const otherGrant = "https://other.test/*";
const permissionSnapshot = origins => ({ permissions:["webRequest","webNavigation"], origins });
async function directPrepare(env, patterns = [siteGrant,assetGrant]) {
  const channel = openHandoffPort(env.popup,env.timers);
  const initial = await channel.request({type:"status"});
  const result = await channel.request({type:"prepare",epoch:initial.epoch,session:null,
    mode:"standalone",origin:"https://www.site.test",patterns});
  return {channel,initial,result,send:(type,fields={})=>channel.request({
    type,epoch:initial.epoch,session:result.session,...fields,
  })};
}

test("zero retained grants register synchronously but cannot arm capture",async()=>{
  const env=mockBrowser({grants:[],requireRebind:true});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  assert.equal(env.requests.onBeforeRequest.size(),1);
  assert.equal(env.requests.onBeforeRedirect.size(),1);
  await adapter.ready;
  assert.equal(env.listenerOperations.length,2);
  const h=await directPrepare(env);
  assert.equal(h.result.state,"unavailable");
  assert.notEqual((await h.send("start")).state,"accepted-start");
  assert.equal(env.browserCalls.length,0);
  h.channel.close();
});

test("an omitted optional origins field permits idle boot without binding",async()=>{
  let omit=true;
  const env=mockBrowser({grants:[],requireRebind:true,getAll:({snapshot})=>
    omit?{permissions:snapshot.permissions}:snapshot});
  await createChromeCaptureAdapter(env.worker,env.timers).ready;
  assert.equal(env.listenerOperations.length,2);
  omit=false;env.grants.push(siteGrant,assetGrant);
  env.permissions.onAdded.emit({origins:[siteGrant,assetGrant]});await flush();
  const direct=await directPrepare(env);
  assert.equal(direct.result.state,"renewal-required");
  assert.notEqual((await direct.send("start")).state,"accepted-start");direct.channel.close();
});

test("retained grant startup rebinds exact callbacks before simulated delivery",async()=>{
  const env=mockBrowser({requireRebind:true});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  const initial=env.listenerOperations.slice();
  assert.equal(initial.length,2);
  assert.ok(env.requests.onBeforeRequest.hasListener(initial[0].fn));
  assert.ok(env.requests.onBeforeRedirect.hasListener(initial[1].fn));
  env.request();
  env.requests.onBeforeRedirect.emit({});
  assert.deepEqual(env.deliveries,[]); // Membership alone cannot deliver.
  await adapter.ready;
  assert.deepEqual(env.listenerOperations.map(x=>x.op),["add","add","remove","remove","add","add"]);
  for(let i=0;i<2;i++){
    assert.equal(env.listenerOperations[i+2].fn,initial[i].fn);
    assert.equal(env.listenerOperations[i+4].fn,initial[i].fn);
    assert.deepEqual(env.listenerOperations[i+4].filter,{urls:["http://*/*","https://*/*"]});
  }
  assert.equal(env.requests.onBeforeRequest.size(),1);
  assert.equal(env.requests.onBeforeRedirect.size(),1);
  const popup=createHandoffPopup(env.popup,{timers:env.timers});
  assert.equal((await popup.prepare(selectedPage,extraOrigin)).ok,true);
  assert.equal((await popup.start()).state,"active");
  env.request();
  env.requests.onBeforeRedirect.emit({tabId:99});
  const s=await env.message({type:"status"});
  const stopped=await env.message({type:"stop",epoch:s.epoch,session:s.session});
  assert.equal(stopped.state,"finalized");
  assert.equal(stopped.observation.attempts.length,1);
  assert.ok(env.deliveries.includes("onBeforeRequest"));
  assert.ok(env.deliveries.includes("onBeforeRedirect"));
});

test("simulated missing delivery remains observable even with listener membership",async()=>{
  const options={requireRebind:true};
  const h=await activeHandoff(options);
  options.suppressDelivery=true;
  assert.equal(h.env.requests.onBeforeRequest.size(),1);
  h.env.request();
  assert.equal((await stopped(h)).receipt.total,0);
  assert.deepEqual(h.env.deliveries,[]);
});

test("retained startup counts simulated request and redirect delivery",async()=>{
  const h=await activeHandoff({requireRebind:true});
  h.env.request();
  h.env.requests.onBeforeRedirect.emit({tabId:selected,frameId:0,type:"image",requestId:"100",
    initiator:"https://www.site.test",url:"https://assets.test/private",
    redirectUrl:"https://assets.test/next",documentId:ids.root,documentLifecycle:"active",timeStamp:11});
  h.env.request({url:"https://assets.test/next",timeStamp:12});
  assert.deepEqual(h.env.deliveries,["onBeforeRequest","onBeforeRedirect","onBeforeRequest"]);
  assert.equal((await stopped(h)).receipt.total,2);
});

for(const initial of [[],[siteGrant]]) {
  test("explicit renewal after "+(initial.length?"additional":"first")+" grant",async()=>{
    const h=await setupHandoff({grants:initial,requireRebind:true});
    h.env.grants.splice(0,h.env.grants.length,siteGrant,assetGrant);
    h.env.permissions.onAdded.emit({origins:[assetGrant]});
    await flush();
    const attempted=await directPrepare(h.env);
    assert.equal(attempted.result.state,"renewal-required");
    assert.notEqual((await attempted.send("start")).state,"accepted-start");
    let reloads=0;h.env.worker.runtime.reload=()=>{reloads++;};
    const old=await h.status();
    await h.command("renew");await h.command("renew");
    assert.equal(reloads,1);
    attempted.channel.close();
    h.env.restart();
    const next=createChromeCaptureAdapter(h.env.worker,h.env.timers);await next.ready;
    const fresh=await h.status();
    assert.notEqual(fresh.epoch,old.epoch);
    assert.equal(fresh.state,"idle");
    assert.equal((await h.env.message({type:"stop",epoch:old.epoch,session:old.session})).reason,"stale-command");
    const popup=createHandoffPopup(h.env.popup,{timers:h.env.timers});
    assert.equal((await popup.prepare(selectedPage,extraOrigin)).ok,true);
    assert.equal((await popup.start()).state,"active");
    h.env.request();
    const stoppedRun=await h.command("stop");
    assert.equal(stoppedRun.state,"finalized");
    assert.equal(stoppedRun.observation.attempts.length,1);
  });
}

test("partial denial leaves retained grants visible and creates no tab",async()=>{
  const h=await setupHandoff({grants:[],partialDenial:true,requireRebind:true});
  assert.equal((await h.popup.prepare(selectedPage,extraOrigin)).ok,false);
  await flush();
  assert.deepEqual(h.env.grants,[siteGrant]);
  assert.equal(h.env.browserCalls.filter(x=>x.type==="permission-request").length,1);
  assert.equal(h.env.browserCalls.some(x=>x.type==="create"),false);
  assert.equal((await h.status()).state,"idle");
});

test("idle removal binds only the stable remaining scope",async()=>{
  const h=await setupHandoff({grants:[siteGrant,assetGrant,otherGrant],requireRebind:true});
  h.env.grants.pop();h.env.permissions.onRemoved.emit({origins:[otherGrant]});
  await flush();
  const direct=await directPrepare(h.env);
  assert.equal(direct.result.state,"ready");
  assert.equal((await direct.send("start")).state,"accepted-start");
  direct.channel.close();
  assert.equal((await h.status()).state,"unavailable");
  assert.equal(h.env.requests.onBeforeRequest.size(),1);
});

for(const stage of ["preparation","ready","opening","active","sealing"]) {
  test("permission removal interrupts "+stage+" without rebinding the run",async()=>{
    const h=await setupHandoff({requireRebind:true});
    let channel, pending;
    if(stage==="preparation"){
      const gate=deferred();const get=h.env.permissions.getAll.bind(h.env.permissions);
      h.env.permissions.getAll=()=>gate.promise;
      pending=directPrepare(h.env);await flush();
      h.env.revoke();gate.resolve(permissionSnapshot([siteGrant,assetGrant]));
      const direct=await pending;channel=direct.channel;
      assert.equal(direct.result.state,"unavailable");h.env.permissions.getAll=get;
    } else {
      const direct=await directPrepare(h.env);channel=direct.channel;
      assert.equal(direct.result.state,"ready");
      if(stage==="opening") assert.equal((await direct.send("start")).state,"accepted-start");
      if(stage==="active" || stage==="sealing"){
        channel.close();
        // Start a separate real handoff on a fresh worker.
        h.env.restart();
        const next=createChromeCaptureAdapter(h.env.worker,h.env.timers);await next.ready;
        const popup=createHandoffPopup(h.env.popup,{timers:h.env.timers});
        assert.equal((await popup.prepare(selectedPage,extraOrigin)).ok,true);
        assert.equal((await popup.start()).state,"active");
        h.env.request();
        if(stage==="sealing"){
          const gate=deferred();h.env.permissions.getAll=()=>gate.promise;
          pending=h.command("stop");await flush();h.env.revoke();
          assert.equal((await pending).state,"unavailable");
          gate.resolve(permissionSnapshot([siteGrant,assetGrant]));await flush();
        } else h.env.revoke();
      } else h.env.revoke();
    }
    const operations=h.env.listenerOperations.length;
    await flush();
    assert.equal((await h.status()).state,"unavailable");
    assert.equal(h.env.listenerOperations.length,operations);
    assert.equal((await h.command("current-receipt")).json,undefined);
    channel?.close();
  });
}

test("repeated notices supersede a pending startup sample",async()=>{
  const gate=deferred();let calls=0;
  const env=mockBrowser({requireRebind:true,getAll:({snapshot})=>++calls===1?gate.promise:snapshot});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  env.permissions.onRemoved.emit({origins:[]});
  env.permissions.onRemoved.emit({origins:[]});
  await adapter.ready;await flush();
  const operations=env.listenerOperations.length;
  gate.resolve(permissionSnapshot([otherGrant]));await flush();
  assert.equal(env.listenerOperations.length,operations);
  assert.equal(operations,6);
  const direct=await directPrepare(env);
  assert.equal(direct.result.state,"ready");direct.channel.close();
});

test("permission change during post-registration sample cannot publish stale readiness",async()=>{
  const gate=deferred();let calls=0;
  const env=mockBrowser({requireRebind:true,getAll:({snapshot})=>++calls===2?gate.promise:snapshot});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  await flush();
  assert.equal(env.listenerOperations.length,6);
  env.grants.splice(0,env.grants.length,siteGrant);
  env.permissions.onRemoved.emit({origins:[assetGrant]});
  await adapter.ready;await flush();
  gate.resolve(permissionSnapshot([siteGrant,assetGrant]));await flush();
  assert.equal(env.listenerOperations.length,10);
  const direct=await directPrepare(env,[siteGrant]);
  assert.equal(direct.result.state,"ready");direct.channel.close();
});

test("silent unstable snapshots exhaust the bounded reconciliation attempts",async()=>{
  let calls=0;
  const env=mockBrowser({getAll:()=>permissionSnapshot(++calls%2?[siteGrant]:[assetGrant]),
    contains:()=>true,requireRebind:true});
  await createChromeCaptureAdapter(env.worker,env.timers).ready;
  assert.equal(calls,4);
  assert.equal(env.listenerOperations.length,10);
  const direct=await directPrepare(env,[siteGrant]);
  assert.equal(direct.result.reason,"invalid-state");direct.channel.close();
});

test("valid snapshot mismatch exhaustion permits one bounded explicit recovery", async () => {
  let calls = 0, stable = false;
  const env = mockBrowser({ requireRebind: true, getAll: ({ snapshot }) => {
    calls++;
    return stable || calls % 2 === 1 ? snapshot : permissionSnapshot([siteGrant]);
  } });
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  assert.equal(calls, 4);
  let direct = await directPrepare(env);
  assert.equal(direct.result.reason, "invalid-state");
  assert.equal(direct.result.session, null);
  direct.channel.close();
  stable = true;
  direct = await directPrepare(env);
  assert.equal(direct.result.reason, "invalid-state");
  assert.equal(direct.result.session, null);
  await flush();
  assert.equal(calls, 8);
  direct.channel.close();
  direct = await directPrepare(env);
  assert.equal(direct.result.state, "ready");
  assert.ok(direct.result.session);
  direct.channel.close();
});

test("mismatch exhaustion during recovery does not restore the spent allowance", async () => {
  let calls = 0, stable = false;
  const env = mockBrowser({ requireRebind: true, getAll: ({ snapshot }) => {
    calls++;
    return stable || calls % 2 === 1 ? snapshot : permissionSnapshot([siteGrant]);
  } });
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  await directPrepare(env).then(({ channel }) => channel.close());
  let direct = await directPrepare(env);
  assert.equal(direct.result.reason, "invalid-state");
  direct.channel.close();
  await flush();
  assert.equal(calls, 8);
  stable = true;
  for (let i = 0; i < 10; i++) {
    direct = await directPrepare(env);
    assert.equal(direct.result.reason, "invalid-state");
    assert.equal(direct.result.session, null);
    direct.channel.close();
    await env.message({ type: "status" });
  }
  assert.equal(calls, 8);
});

test("reconciliation timeout fences late permission results",async()=>{
  const gate=deferred();
  const env=mockBrowser({getAll:()=>gate.promise});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  env.timers.advance(5001);await adapter.ready;
  gate.resolve(permissionSnapshot([siteGrant,assetGrant]));await flush();
  assert.equal(env.listenerOperations.length,2);
  const direct=await directPrepare(env);
  assert.equal(direct.result.reason,"invalid-state");direct.channel.close();
});

test("capture cannot prepare before the post-registration sample completes",async()=>{
  const gate=deferred();let calls=0;
  const env=mockBrowser({requireRebind:true,getAll:({snapshot})=>++calls===2?gate.promise:snapshot});
  const adapter=createChromeCaptureAdapter(env.worker,env.timers);
  await flush();
  const early=await directPrepare(env);
  assert.equal(early.result.reason,"invalid-state");early.channel.close();
  gate.resolve(permissionSnapshot([siteGrant,assetGrant]));await adapter.ready;
  const later=await directPrepare(env);
  assert.equal(later.result.state,"ready");later.channel.close();
});

test("reconciliation remediation: idle removal leaves early Prepare without a session", async () => {
  const gate = deferred();
  let delay = false;
  const h = await setupHandoff({ grants: [siteGrant, assetGrant, otherGrant], requireRebind: true,
    getAll: ({ snapshot }) => {
      if (!delay) return snapshot;
      delay = false;
      return gate.promise;
    },
  });
  delay = true;
  h.env.grants.pop();
  h.env.permissions.onRemoved.emit({ origins: [otherGrant] });
  await flush();

  const early = await directPrepare(h.env);
  assert.equal(early.result.state, "idle");
  assert.equal(early.result.session, null);
  assert.equal(early.result.reason, "invalid-state");
  early.channel.close();
  assert.equal(h.env.browserCalls.length, 0);

  gate.resolve(permissionSnapshot([siteGrant, assetGrant]));
  await flush();
  const later = await directPrepare(h.env);
  assert.equal(later.result.state, "ready");
  const repeated = await directPrepare(h.env);
  assert.equal(repeated.result.reason, "invalid-state");
  assert.equal(repeated.result.session, later.result.session);
  repeated.channel.close();
  assert.equal((await later.send("start")).state, "accepted-start");
  later.channel.close();
});

for (const api of ["getAll", "contains"]) {
  test(`reconciliation remediation: startup ${api} rejection recovers in the same worker`, async () => {
    let failed = true;
    const env = mockBrowser({ requireRebind: true, [api]: ({ snapshot, covered }) => {
      if (failed) throw new Error("synthetic permission API failure");
      return snapshot ?? covered;
    } });
    await createChromeCaptureAdapter(env.worker, env.timers).ready;
    const initial = await env.message({ type: "status" });
    assert.equal(env.listenerOperations.length, 2);

    failed = false;
    const retry = await directPrepare(env);
    assert.equal(retry.result.session, null);
    retry.channel.close();
    await flush();
    assert.equal(env.listenerOperations.length, 6);
    const recovered = await directPrepare(env);
    assert.equal(recovered.result.epoch, initial.epoch);
    assert.equal(recovered.result.state, "ready");
    assert.equal(env.browserCalls.length, 0);
    recovered.channel.close();
  });
}

test("reconciliation remediation: startup timeout recovers with a fresh sample and ignores stale completion", async () => {
  const stale = deferred(), recovery = deferred();
  const env = mockBrowser({ requireRebind: true,
    getAll: ({ call, snapshot }) => call === 1 ? stale.promise : call === 2 ? recovery.promise : snapshot,
  });
  const adapter = createChromeCaptureAdapter(env.worker, env.timers);
  env.timers.advance(5001);
  await adapter.ready;
  const initial = await env.message({ type: "status" });
  const retry = await directPrepare(env);
  assert.equal(retry.result.session, null);
  retry.channel.close();

  stale.resolve(permissionSnapshot([siteGrant, assetGrant]));
  await flush();
  assert.deepEqual(await env.message({ type: "status" }), initial);
  assert.equal(env.listenerOperations.length, 2);
  const pending = await directPrepare(env);
  assert.equal(pending.result.session, null);
  pending.channel.close();

  recovery.resolve(permissionSnapshot([siteGrant, assetGrant]));
  await flush();
  assert.equal(env.listenerOperations.length, 6);
  const recovered = await directPrepare(env);
  assert.equal(recovered.result.epoch, initial.epoch);
  assert.equal(recovered.result.state, "ready");
  recovered.channel.close();
});

test("reconciliation remediation: polling never retries and repeated Prepare starts at most one recovery", async () => {
  const gate = deferred();
  const env = mockBrowser({ getAll: ({ call }) => {
    if (call === 1) throw new Error("synthetic permission API failure");
    return gate.promise;
  } });
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  const channel = openHandoffPort(env.popup, env.timers);
  const initial = await channel.request({ type: "status" });
  for (let poll = 0; poll < 20; poll++) {
    assert.deepEqual(await env.message({ type: "status" }), initial);
    assert.deepEqual(await channel.request({ type: "status" }), initial);
  }
  assert.deepEqual(env.permissionSamples(), { getAll: 1, contains: 0 });

  const prepare = { type: "prepare", epoch: initial.epoch, session: null, mode: "standalone",
    origin: "https://www.site.test", patterns: [siteGrant, assetGrant] };
  for (let attempt = 0; attempt < 10; attempt++) {
    assert.equal((await channel.request(prepare)).session, null);
  }
  assert.deepEqual(env.permissionSamples(), { getAll: 2, contains: 0 });
  env.timers.advance(5001);
  await flush();
  for (let attempt = 0; attempt < 10; attempt++) {
    assert.deepEqual(await env.message({ type: "status" }), initial);
    assert.equal((await channel.request(prepare)).session, null);
  }
  gate.resolve(permissionSnapshot([siteGrant, assetGrant]));
  await flush();
  assert.equal(env.permissionSamples().getAll, 2);
  assert.equal(env.listenerOperations.length, 2);
  assert.deepEqual(await env.message({ type: "status" }), initial);
  channel.close();
});

test("reconciliation remediation: notices supersede a recovery and an addition still requires explicit renewal", async () => {
  const stale = deferred();
  const env = mockBrowser({ requireRebind: true, getAll: ({ call, snapshot }) => {
    if (call === 1) throw new Error("synthetic permission API failure");
    return call === 3 ? stale.promise : snapshot;
  } });
  let reloads = 0;
  env.worker.runtime.reload = () => { reloads++; };
  await createChromeCaptureAdapter(env.worker, env.timers).ready;
  const retry = await directPrepare(env);
  assert.equal(retry.result.session, null);
  retry.channel.close();
  await flush();
  assert.equal(env.listenerOperations.length, 6);

  env.grants.pop();
  env.permissions.onRemoved.emit({ origins: [assetGrant] });
  env.grants.push(assetGrant, otherGrant);
  env.permissions.onAdded.emit({ origins: [assetGrant, otherGrant] });
  await flush();
  stale.resolve(permissionSnapshot([siteGrant, assetGrant]));
  await flush();
  assert.equal(env.listenerOperations.length, 10);
  assert.equal(reloads, 0);
  const renewed = await directPrepare(env, [siteGrant, assetGrant, otherGrant]);
  assert.equal(renewed.result.state, "renewal-required");
  assert.equal((await renewed.send("start")).state, "renewal-required");
  const renew = { type: "renew", epoch: renewed.result.epoch, session: renewed.result.session };
  await env.message(renew);
  await env.message(renew);
  assert.equal(reloads, 1);
  renewed.channel.close();
});

for (const phase of ["initial", "confirmation"]) {
  test(`reconciliation remediation: delayed timeout cannot publish an expired ${phase} sample`, async () => {
    const gate = deferred();
    const env = mockBrowser({ requireRebind: true, getAll: ({ call, snapshot }) =>
      call === (phase === "initial" ? 1 : 2) ? gate.promise : snapshot,
    });
    const adapter = createChromeCaptureAdapter(env.worker, env.timers);
    await flush();
    const operations = phase === "initial" ? 2 : 6;
    assert.equal(env.listenerOperations.length, operations);
    env.timers.elapse(5001); // Advance the monotonic clock without servicing the timer queue.
    gate.resolve(permissionSnapshot([siteGrant, assetGrant]));
    await adapter.ready;
    assert.equal(env.listenerOperations.length, operations);
    const expired = await directPrepare(env);
    assert.equal(expired.result.state, "idle");
    assert.equal(expired.result.session, null);
    expired.channel.close();
    await flush();
    const recovered = await directPrepare(env);
    assert.equal(recovered.result.state, "ready");
    recovered.channel.close();
  });
}

test("permission removal during a pending Start fences the old sample",async()=>{
  const h=await manualHandoff({requireRebind:true}),gate=deferred();
  h.env.permissions.getAll=()=>gate.promise;
  const starting=h.send("start");await flush();
  h.env.revoke();
  assert.equal((await starting).state,"unavailable");
  gate.resolve(permissionSnapshot([siteGrant,assetGrant]));await flush();
  assert.equal((await h.status()).state,"unavailable");h.channel.close();
});

test("silent scope change before navigation authorization closes the run",async()=>{
  const h=await manualHandoff({requireRebind:true});
  await bindManual(h);
  h.env.grants.pop();
  assert.equal((await h.send("arm-navigation")).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);h.channel.close();
});

test("silent scope change before root qualification closes the run",async()=>{
  const h=await manualHandoff({requireRebind:true}),tab=await bindManual(h);
  await h.send("arm-navigation");h.env.navigate(tab,selectedPage);
  h.env.grants.pop();
  assert.equal((await h.send("qualify",{documentId:ids.root})).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);h.channel.close();
});

test("failed rebind after removal cannot recover in the same worker",async()=>{
  let fail=false;
  const h=await setupHandoff({requireRebind:true,listenerFault:({op})=>{
    if(fail && op==="remove") throw Error("synthetic");
  }});
  fail=true;h.env.grants.pop();h.env.permissions.onRemoved.emit({origins:[assetGrant]});
  await flush();
  const count=h.env.listenerOperations.length;
  fail=false;h.env.permissions.onRemoved.emit({origins:[]});await flush();
  assert.equal(h.env.listenerOperations.length,count);
  const direct=await directPrepare(h.env,[siteGrant]);
  assert.equal(direct.result.state,"unavailable");
  assert.notEqual((await direct.send("start")).state,"accepted-start");direct.channel.close();
});

test("interrupted worker replacement requires new explicit preparation and Start",async()=>{
  const h=await activeHandoff({requireRebind:true}),old=await h.status();
  h.env.request();h.env.restart();
  const next=createChromeCaptureAdapter(h.env.worker,h.env.timers);await next.ready;
  const fresh=await h.status();
  assert.equal(fresh.state,"idle");assert.notEqual(fresh.epoch,old.epoch);
  assert.equal((await h.env.message({type:"stop",epoch:old.epoch,session:old.session})).reason,"stale-command");
  assert.equal((await h.command("current-receipt")).json,undefined);
  h.env.request();
  const direct=await directPrepare(h.env);
  assert.equal(direct.result.state,"ready");
  assert.equal((await direct.send("start")).state,"accepted-start");direct.channel.close();
});

for(const fault of [1,2,3,4,5,6]) {
  test("listener operation "+fault+" failure keeps the worker closed",async()=>{
    const env=mockBrowser({requireRebind:true,listenerFault:(_,count)=>{if(count===fault) throw Error("synthetic");}});
    await createChromeCaptureAdapter(env.worker,env.timers).ready;
    assert.equal(env.requests.onBeforeRequest.size(),0);
    assert.equal(env.requests.onBeforeRedirect.size(),0);
    const count=env.listenerOperations.length;
    const samples=env.permissionSamples();
    env.permissions.onRemoved.emit({origins:[]});await flush();
    assert.equal(env.listenerOperations.length,count);
    const direct=await directPrepare(env);
    assert.equal(direct.result.reason,"invalid-state");direct.channel.close();
    await flush();
    assert.deepEqual(env.permissionSamples(),samples);
  });
}

for(const sample of [null,{}, {permissions:["webRequest"],origins:[siteGrant]},
  permissionSnapshot(["https://*/*"]),permissionSnapshot([siteGrant,siteGrant])]) {
  test("malformed startup permission sample fails closed "+JSON.stringify(sample),async()=>{
    const env=mockBrowser({getAll:()=>sample});
    await createChromeCaptureAdapter(env.worker,env.timers).ready;
    const direct=await directPrepare(env);
    assert.equal(direct.result.reason,"invalid-state");direct.channel.close();
  });
}

test("false contains and permission exceptions cannot establish binding",async()=>{
  for(const options of [{contains:()=>false},{getAll:()=>{throw Error("synthetic");}}]){
    const env=mockBrowser(options);
    await createChromeCaptureAdapter(env.worker,env.timers).ready;
    const direct=await directPrepare(env);
    assert.equal(direct.result.reason,"invalid-state");direct.channel.close();
  }
});

test("silent scope change at Start invalidates the binding and prevents a tab",async()=>{
  const h=await prepareHandoff({requireRebind:true});
  h.env.grants.pop(); // No notice, to exercise the boundary resample.
  assert.equal((await h.popup.start()).ok,false);
  assert.equal((await h.status()).state,"unavailable");
  assert.equal(h.env.browserCalls.some(x=>x.type==="create"),false);
  assert.equal((await h.command("current-receipt")).json,undefined);
});

test("a failed permission sample requires a fresh binding after discard",async()=>{
  const h=await setupHandoff({requireRebind:true});
  const getAll=h.env.permissions.getAll.bind(h.env.permissions);
  h.env.permissions.getAll=async()=>{throw Error("synthetic");};
  const first=await directPrepare(h.env);
  assert.equal(first.result.state,"unavailable");
  const count=h.env.listenerOperations.length;
  h.env.permissions.getAll=getAll;
  assert.equal(h.env.listenerOperations.length,count);
  assert.equal((await h.command("discard")).state,"idle");
  await flush();
  assert.equal(h.env.listenerOperations.length,count+4);
  const next=await directPrepare(h.env);
  assert.equal(next.result.state,"ready");
  assert.equal((await next.send("start")).state,"accepted-start");
  first.channel.close();next.channel.close();
});

test("closed listener callbacks do not inspect URL data",async()=>{
  const h=await setupHandoff({requireRebind:true});
  let reads=0;
  h.env.requests.onBeforeRequest.emit({tabId:selected,get url(){reads++;throw Error("synthetic");}});
  h.env.requests.onBeforeRedirect.emit({tabId:selected,get url(){reads++;throw Error("synthetic");}});
  assert.equal(reads,0);
});

test("final permission mismatch prevents publication and never swaps during sealing",async()=>{
  const h=await activeHandoff({requireRebind:true});
  h.env.request();
  const count=h.env.listenerOperations.length;
  h.env.grants.pop();
  assert.equal((await h.command("stop")).state,"unavailable");
  assert.equal(h.env.listenerOperations.length,count);
  assert.equal((await h.command("current-receipt")).json,undefined);
});

test("repeated Stop and terminal receipt survive a later permission notice",async()=>{
  const h=await activeHandoff({requireRebind:true});
  h.env.request();
  const first=await stopped(h);
  const count=h.env.listenerOperations.length;
  h.env.revoke();h.env.request({requestId:"101"});await flush();
  assert.deepEqual(await stopped(h),first);
  assert.equal(h.env.listenerOperations.length,count);
});
