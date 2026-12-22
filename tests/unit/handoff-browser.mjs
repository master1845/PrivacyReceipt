import { createChromeCaptureAdapter } from "../../extension/core/chrome-capture-adapter.mjs";
import { createHandoffPopup, openHandoffPort } from "../../extension/core/popup-handoff.mjs";
import { createReceiptCommands } from "../../extension/core/receipt-commands.mjs";
import { createReceiptRepository } from "../../extension/core/receipt-repository.mjs";
// Simulated Chrome event and port transport for production-source tests.
function attachInert(api) {
  const port = api.runtime.connect({ name: "privacyreceipt-inert" });
  port.onMessage.addListener(m => {
    if (m?.type === "confirm-inert") port.postMessage({ type: "inert-confirmed" });
  });
  return port;
}
export function event() {
  const listeners = new Set();
  return { addListener:fn => listeners.add(fn), removeListener:fn => listeners.delete(fn),
    hasListener:fn => listeners.has(fn),
    clear:() => listeners.clear(), emit:(...args) => {
      let first; for (const fn of [...listeners]) { const value = fn(...args); first ??= value; } return first;
    }, size:() => listeners.size };
}
export function deferred() {
  let resolve, reject;
  const promise = new Promise((a,b) => {resolve=a; reject=b;});
  return {promise,resolve,reject};
}
export const flush = () => new Promise(resolve => setImmediate(resolve));
export const ids = {
  inert:"00000000-0000-4000-8000-000000000001",
  root:"00000000-0000-4000-8000-000000000002",
  other:"00000000-0000-4000-8000-000000000003",
  child:"00000000-0000-4000-8000-000000000004",
};
const clone = x => structuredClone(x);
export function mockBrowser(options = {}) {
  const ext = "chrome-extension://abcdefgh/";
  const selected = 21, tabs = new Map(), frames = new Map();
  const wire = [], browserCalls = [], grants = [...(options.grants ?? ["https://www.site.test/*","https://assets.test/*"])];
  const listenerOperations = [], deliveries = [];
  const grantKey = () => [...grants].sort().join("|");
  // This is a transport model. Registration membership and simulated delivery
  // are independent, and neither establishes actual Chrome delivery.
  function requestEvent(name) {
    const listeners = new Map();
    let additions = 0;
    function operation(op, fn, filter) {
      const entry = { name, op, fn, filter };
      listenerOperations.push(entry);
      options.listenerFault?.(entry, listenerOperations.length);
    }
    return {
      addListener(fn, filter) {
        operation("add", fn, filter);
        if (!listeners.has(fn)) {
          additions++;
          listeners.set(fn, { key: grantKey(), enabled: !options.requireRebind || additions > 1 });
        }
      },
      removeListener(fn) { operation("remove", fn); listeners.delete(fn); },
      hasListener: fn => listeners.has(fn),
      size: () => listeners.size,
      clear: () => { listeners.clear(); additions = 0; },
      emit(...args) {
        let first;
        for (const [fn, registration] of [...listeners]) {
          if (options.suppressDelivery || !registration.enabled || (options.requireRebind &&
              (!grants.length || registration.key !== grantKey()))) continue;
          deliveries.push(name);
          const value = fn(...args); first ??= value;
        }
        return first;
      },
    };
  }
  let clock = 0, serial = 0, timerId = 0;
  const timers = new Map(), scheduled = [];
  const timerApi = {
    performance:{now:() => clock},
    setTimeout(fn,ms) { const id=++timerId; scheduled.push(fn); timers.set(id,{fn,at:clock+ms}); return id; },
    replay(index) { scheduled[index]?.(); },
    replayCleared() { scheduled.forEach((fn,index) => { if (!timers.has(index+1)) fn(); }); },
    clearTimeout(id) { timers.delete(id); },
    elapse(ms) { clock+=ms; },
    advance(ms) { clock+=ms; for (const [id,t] of [...timers]) if (t.at<=clock) {timers.delete(id);t.fn();} },
  };
  const normal = id => ({id,incognito:false,discarded:false});
  const rootFrame = (url,documentId=ids.root) => ({url,documentId,documentLifecycle:"active",
    frameType:"outermost_frame",parentFrameId:-1,errorOccurred:false});
  const onConnect = event(), onMessage = event();
  const connections = new Set();
  function connect(name,sender) {
    let disconnected = false;
    const client = {name,onMessage:event(),onDisconnect:event()};
    const worker = {name,sender,onMessage:event(),onDisconnect:event()};
    function post(from,to,message) {
      if (disconnected) throw new Error("disconnected");
      const json=JSON.stringify(message);
      wire.push({from,json});
      queueMicrotask(() => { if (!disconnected) to.onMessage.emit(JSON.parse(json)); });
    }
    function disconnect() {
      if (disconnected) return;
      disconnected=true; connections.delete(disconnect);
      client.onDisconnect.emit(); worker.onDisconnect.emit();
    }
    client.postMessage=m=>post(name+"-client",worker,m);
    worker.postMessage=m=>post(name+"-worker",client,m);
    connections.add(disconnect); client.disconnect=worker.disconnect=disconnect;
    queueMicrotask(() => { if (!disconnected) onConnect.emit(worker); });
    return client;
  }
  const nav = Object.fromEntries(["onBeforeNavigate","onCommitted","onErrorOccurred","onHistoryStateUpdated",
    "onReferenceFragmentUpdated"].map(n=>[n,event()]));
  const tabApi = {onCreated:event(),onRemoved:event(),onReplaced:event(),onUpdated:event(),
    async create(props) {
      browserCalls.push({type:"create",active:props.active});
      const id=selected+(serial++);
      const tab=normal(id); tabs.set(id,tab); frames.set(id,rootFrame(props.url,ids.inert));
      const inert = () => attachInert(context({id:"abcdefgh",url:props.url,tab,frameId:0,
        documentId:ids.inert,documentLifecycle:"active"}));
      if (options.create) return options.create({id,tab,inert,props,env});
      inert(); return clone(tab);
    },
    async get(id) {
      if (options.getTab) return options.getTab(id,env);
      if (!tabs.has(id)) throw new Error("missing");
      return clone(tabs.get(id));
    },
    async update(id,props) {
      browserCalls.push({type:"update",id,url:props.url,active:props.active});
      if (props.active === true && !("url" in props)) {
        return options.activate ? options.activate({id,env}) : clone(tabs.get(id));
      }
      if (options.update) return options.update({id,props,env});
      navigate(id,props.url);
      return clone(tabs.get(id));
    },
  };
  function navigate(id,url,overrides={}) {
    nav.onBeforeNavigate.emit({tabId:id,frameId:0,url});
    commit(id,url,overrides);
  }
  function commit(id,url,overrides={}) {
    const f=rootFrame(url,overrides.documentId ?? ids.root);
    frames.set(id,f);
    nav.onCommitted.emit({...f,tabId:id,frameId:0,transitionType:"link",transitionQualifiers:[],...overrides});
  }
  let getAllCalls = 0, containsCalls = 0;
  const permissions = {onAdded:event(),onRemoved:event(),
    async request({origins}) {
      browserCalls.push({type:"permission-request",origins:[...origins]});
      if (options.partialDenial) {
        const added = origins.filter(p => !grants.includes(p)).slice(0, 1);
        grants.push(...added);
        if (added.length) permissions.onAdded.emit({origins:added});
        return false;
      }
      if (options.denied) return false;
      if (options.grantNew) {
        for (const p of origins) if (!grants.includes(p)) grants.push(p);
        permissions.onAdded.emit({origins});
      }
      return origins.every(p=>grants.includes(p));
    },
    async getAll() {
      getAllCalls++;
      const snapshot = {permissions:["webRequest","webNavigation"],origins:[...grants]};
      return options.getAll ? options.getAll({snapshot,call:getAllCalls}) : snapshot;
    },
    async contains({origins}) {
      containsCalls++;
      const covered = origins.every(p=>grants.includes(p));
      return options.contains ? options.contains({covered,call:containsCalls}) : covered;
    },
  };
  const common = {permissions,tabs:tabApi,webNavigation:{...nav,async getFrame({tabId,frameId}) {
    if (options.getFrame) return options.getFrame(tabId,frameId,env);
    return clone(frames.get(tabId));
  }},webRequest:{onBeforeRequest:requestEvent("onBeforeRequest"),onBeforeRedirect:requestEvent("onBeforeRedirect")}};
  function context(sender) {
    return {...common,runtime:{id:"abcdefgh",getURL:p=>ext+p,onConnect,onMessage,
      connect:({name})=>connect(name,clone(sender))}};
  }
  const popup=context({id:"abcdefgh",url:ext+"popup.html"});
  const worker=context({id:"abcdefgh",url:ext+"capture-worker.mjs"});
  function request(overrides={}) {
    common.webRequest.onBeforeRequest.emit({tabId:selected,frameId:0,type:"image",
      requestId:"100",initiator:"https://www.site.test",url:"https://assets.test/private",
      method:"GET",timeStamp:10,documentId:ids.root,documentLifecycle:"active",...overrides});
  }
  function revoke() { grants.splice(0,grants.length); permissions.onRemoved.emit({origins:[]}); }
  function restart() {
    for (const disconnect of [...connections]) disconnect();
    for (const e of [onConnect,onMessage,...Object.values(nav),...Object.values(tabApi),...Object.values(permissions),...Object.values(common.webRequest)])
      if (typeof e?.clear === "function") e.clear();
  }
  function message(m, sender = {id:"abcdefgh",url:ext+"popup.html"}) {
    wire.push({from:"runtime",json:JSON.stringify(m)});
    return new Promise(resolve => {
      const handled = onMessage.emit(m,sender,resolve);
      if (handled !== true) resolve(null);
    });
  }
  const env = {message,restart,popup,worker,wire,browserCalls,listenerOperations,deliveries,tabs,frames,grants,selected,ids,nav,permissions,
    tabsApi:tabApi,requests:common.webRequest,rootFrame,navigate,commit,request,revoke,timers:timerApi,
    permissionSamples: () => ({ getAll: getAllCalls, contains: containsCalls }),
    context,connect,ext};
  return env;
}

export const selectedPage = "https://www.site.test/private-path-marker";
export const extraOrigin = "https://assets.test";
export async function setupHandoff(options = {}) {
  const env = mockBrowser(options), records = new Map();
  const storage = {
    keys: async max => [...records.keys()].slice(0,max),
    read: async id => records.get(id),
    create: async (id,bytes) => { records.set(id,bytes); return "created"; },
    remove: async id => { records.delete(id); },
  };
  const receipts = createReceiptCommands(createReceiptRepository(storage, {
    allocateId: () => "a".repeat(32),
  }));
  const adapter = createChromeCaptureAdapter(env.worker, env.timers, receipts);
  await adapter.ready;
  const popup = createHandoffPopup(env.popup, { timers:env.timers });
  const status = () => env.message({type:"status"});
  const command = async (type, fields = {}) => {
    const s = await status();
    return env.message({type,epoch:s.epoch,session:s.session,...fields});
  };
  return {env,adapter,popup,records,status,command};
}
export async function prepareHandoff(options) {
  const h = await setupHandoff(options);
  const result = await h.popup.prepare(selectedPage,extraOrigin);
  if (!result.ok) throw new Error("preparation failed");
  return h;
}
export async function activeHandoff(options) {
  const h = await prepareHandoff(options);
  if (!(await h.popup.start()).ok) throw new Error("qualification failed");
  return h;
}
export async function manualHandoff(options) {
  const h = await setupHandoff(options);
  const channel = openHandoffPort(h.env.popup,h.env.timers);
  const initial = await channel.request({type:"status"});
  const prepared = await channel.request({type:"prepare",epoch:initial.epoch,session:null,
    mode:"standalone",origin:"https://www.site.test",
    patterns:["https://www.site.test/*","https://assets.test/*"]});
  const send = (type,fields={}) => channel.request({
    type,epoch:initial.epoch,session:prepared.session,...fields,
  });
  return {...h,channel,send,session:prepared.session,epoch:initial.epoch};
}
export async function bindManual(h) {
  const started = await h.send("start");
  if (started.state !== "accepted-start") throw new Error("start failed");
  const tab = await h.env.tabsApi.create({url:h.env.ext+"capture-inert.html#"+h.session,active:false});
  const f = await h.env.worker.webNavigation.getFrame({tabId:tab.id,frameId:0});
  const bound = await h.send("bind-inert",{documentId:f.documentId});
  if (bound.state !== "inert-document") throw new Error("bind failed");
  return tab.id;
}
