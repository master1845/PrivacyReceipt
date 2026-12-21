import test from "node:test";
import assert from "node:assert/strict";
import { openHandoffPort } from "../../extension/core/popup-handoff.mjs";
import { setupHandoff, prepareHandoff, activeHandoff, manualHandoff, bindManual,
  deferred, flush, ids, selectedPage, extraOrigin } from "./handoff-browser.mjs";

const markers = ["private-path-marker","request-path-marker","query-marker","fragment-marker",
  "header-marker","cookie-marker","body-marker","credential-marker"];
test("production popup and worker handoff messages contain only approved fields",async()=>{
  const h=await prepareHandoff();
  assert.equal((await h.popup.start()).ok,true);
  h.env.request({url:"https://assets.test/request-path-marker?query-marker#fragment-marker",
    requestHeaders:[{name:"Cookie",value:"cookie-marker"},{name:"Authorization",value:"header-marker"}],
    requestBody:{data:"body-marker"}});
  h.env.request({requestId:"101",url:"https://credential-marker@assets.test/path"});
  const status=await h.status();
  const stopped=await h.command("stop");
  const current=await h.command("current-receipt");
  const saved=await h.command("save",{operation:current.operation});
  const wire=h.env.wire.map(x=>x.json).join("\n");
  const sinks=[wire,JSON.stringify(status),JSON.stringify(stopped),current.json,
    ...[...h.records.values()].map(b=>new TextDecoder().decode(b))].join("\n");
  for(const marker of [...markers,ids.inert,ids.root]) {
    assert.equal([ids.inert,ids.root].includes(marker) ? current.json.includes(marker) : sinks.includes(marker),false,marker);
  }
  assert.equal(saved.kind,"saved");
  const outgoing=h.env.wire.filter(x=>x.from==="privacyreceipt-handoff-client").map(x=>JSON.parse(x.json));
  const keys={status:["type"],prepare:["type","epoch","session","mode","origin","patterns"],
    start:["type","epoch","session"],"bind-inert":["type","epoch","session","documentId"],
    "arm-navigation":["type","epoch","session"],qualify:["type","epoch","session","documentId"]};
  for(const message of outgoing) {
    assert.deepEqual(Object.keys(message).sort(),keys[message.type].sort());
    if(Object.hasOwn(message,"documentId")) assert.ok(["bind-inert","qualify"].includes(message.type));
  }
  assert.equal(outgoing.filter(m=>m.type==="bind-inert").length,1);
  assert.equal(outgoing.filter(m=>m.type==="qualify").length,1);
  for(const entry of h.env.wire.filter(x=>x.from==="privacyreceipt-handoff-worker")) {
    const m=JSON.parse(entry.json);
    assert.equal(Object.hasOwn(m,"documentId"),false);
    assert.equal(entry.json.includes(ids.root),false);
    assert.equal(entry.json.includes(ids.inert),false);
  }
  assert.equal(Object.hasOwn(status,"tab"),false);
  assert.equal(Object.hasOwn(status,"documentId"),false);
  assert.equal(h.popup.inspect().hasTarget,false);
});
test("query, fragment and credential targets are rejected before any message",async()=>{
  for(const target of [selectedPage+"?query-marker",selectedPage+"#fragment-marker",
    "https://credential-marker@www.site.test/private-path-marker"]) {
    const h=await setupHandoff();
    assert.equal((await h.popup.prepare(target,extraOrigin)).ok,false);
    assert.equal(h.env.wire.length,0);
    assert.equal(h.popup.inspect().hasTarget,false);
  }
});
test("handoff rejects unknown fields and document IDs on unrelated commands",async()=>{
  const h=await manualHandoff();
  for(const [type,fields] of [
    ["start",{pageUrl:selectedPage}],["start",{documentId:ids.root}],
    ["arm-navigation",{path:"/private-path-marker"}],["qualify",{documentId:selectedPage}],
    ["bind-inert",{documentId:"invalid"}],["prepare",{mode:"controlled",origin:"https://www.site.test",patterns:[]}],
    ["start",{epoch:"stale"}],["start",{session:"stale"}]
  ]) {
    const result=await h.send(type,fields);
    assert.ok(result.reason);
    assert.equal(JSON.stringify(result).includes("private-path-marker"),false);
  }
  assert.equal((await h.status()).state,"ready");
  h.channel.close();
});
test("sender identity and packaged popup context are checked",async()=>{
  const h=await setupHandoff();
  for(const sender of [
    {id:"wrong",url:h.env.ext+"popup.html"},
    {id:"abcdefgh",url:h.env.ext+"other.html"},
    {id:"abcdefgh",url:h.env.ext+"popup.html",tab:{id:1}},
    {id:"abcdefgh",url:h.env.ext+"popup.html",frameId:2},
    {id:"abcdefgh",url:h.env.ext+"popup.html",documentLifecycle:"prerender"}
  ]) {
    const port=h.env.connect("privacyreceipt-handoff",sender);
    let disconnected=false;port.onDisconnect.addListener(()=>{disconnected=true;});
    await flush();assert.equal(disconnected,true);
  }
  assert.equal(await h.env.message({type:"status"},{id:"abcdefgh",url:"https://www.site.test/",tab:{id:1}}),null);
});
test("a second packaged popup cannot issue the initiating run commands",async()=>{
  const h=await manualHandoff();
  const other=openHandoffPort(h.env.popup,h.env.timers);
  const result=await other.request({type:"start",epoch:h.epoch,session:h.session});
  assert.ok(result.reason);assert.equal((await h.status()).state,"ready");
  other.close();h.channel.close();
});
test("assertions require the bound document and expected state",async()=>{
  const early=await manualHandoff();
  assert.ok((await early.send("qualify",{documentId:ids.root})).reason);
  assert.equal((await early.status()).state,"ready");early.channel.close();
  const h=await manualHandoff();
  const tab=await bindManual(h);
  assert.equal((await h.send("arm-navigation")).state,"document-qualification");
  h.env.navigate(tab,selectedPage);
  assert.equal((await h.send("qualify",{documentId:ids.other})).state,"unavailable");
  assert.equal((await h.command("current-receipt")).json,undefined);h.channel.close();
});
test("duplicate and replayed assertions cannot open a second admission window",async()=>{
  const h=await manualHandoff(),tab=await bindManual(h);
  assert.equal((await h.send("arm-navigation")).state,"document-qualification");
  h.env.navigate(tab,selectedPage);
  assert.equal((await h.send("qualify",{documentId:ids.root})).state,"active");
  assert.ok((await h.send("qualify",{documentId:ids.root})).reason);
  assert.ok((await h.send("bind-inert",{documentId:ids.inert})).reason);
  assert.equal((await h.status()).state,"active");
  h.channel.close();assert.equal((await h.command("stop")).state,"finalized");
});
test("wrong selected inert document cannot bind",async()=>{
  const h=await manualHandoff();await h.send("start");
  await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  await flush();
  assert.equal((await h.send("bind-inert",{documentId:ids.other})).state,"unavailable");
  h.channel.close();
});
test("wrong origin and missing commit cannot qualify even with a valid document ID",async()=>{
  for(const commit of [false,true]) {
    const h=await manualHandoff(),tab=await bindManual(h);
    await h.send("arm-navigation");
    if(commit) h.env.navigate(tab,"https://other.test/private");
    assert.equal((await h.send("qualify",{documentId:ids.root})).state,"unavailable");
    assert.equal((await h.command("current-receipt")).json,undefined);h.channel.close();
  }
});
test("trusted popup rejects a wrong path at each observable URL boundary",async()=>{
  for(const boundary of ["start","commit","frame"]) {
    const h=await prepareHandoff({update:async({id,props,env})=>{
      const wrong="https://www.site.test/other";
      env.nav.onBeforeNavigate.emit({tabId:id,frameId:0,url:boundary==="start"?wrong:props.url});
      env.commit(id,boundary==="commit"?wrong:props.url);
      if(boundary==="frame") env.frames.set(id,env.rootFrame(wrong));
      return env.tabs.get(id);
    }});
    assert.equal((await h.popup.start()).ok,false,boundary);
    assert.equal(h.env.wire.some(x=>x.from==="privacyreceipt-handoff-client" &&
      JSON.parse(x.json).type==="qualify"),false,boundary);
    assert.equal((await h.command("current-receipt")).json,undefined);
  }
});
test("the worker trusts the packaged popup for path equality",async()=>{
  const h=await manualHandoff(),tab=await bindManual(h);
  await h.send("arm-navigation");
  h.env.navigate(tab,"https://www.site.test/different");
  // Deliberately bypass the popup. This demonstrates the documented trust assumption.
  assert.equal((await h.send("qualify",{documentId:ids.root})).state,"active");
  await h.command("cancel");h.channel.close();
  assert.equal((await h.command("current-receipt")).json,undefined);
});
test("identical observable navigation does not establish command causation",async()=>{
  async function run(hiddenCause) {
    let cause,events=[];
    const h=await prepareHandoff({update:async({id,props,env})=>{
      cause=hiddenCause;env.navigate(id,props.url);return env.tabs.get(id);
    }});
    h.env.nav.onBeforeNavigate.addListener(e=>events.push(structuredClone(e)));
    h.env.nav.onCommitted.addListener(e=>events.push(structuredClone(e)));
    const result=await h.popup.start();
    await h.command("cancel");return {cause,events,ok:result.ok};
  }
  const requested=await run("requested"),competing=await run("competitor");
  assert.notEqual(requested.cause,competing.cause);
  assert.deepEqual(requested.events,competing.events);
  assert.equal(requested.ok,true);assert.equal(competing.ok,true);
});
test("revocation and worker replacement clear pending popup target state",async()=>{
  const h=await prepareHandoff();h.env.revoke();
  h.popup.close();assert.equal(h.popup.inspect().hasTarget,false);
  const a=await activeHandoff();a.env.restart();
  assert.equal(a.popup.inspect().hasTarget,false);
});
