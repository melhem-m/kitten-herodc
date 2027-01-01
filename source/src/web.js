/* ============================== playing on two devices from a normal web page ==============================
   PeerJS introduces the devices to each other by code; after that they talk directly. The host passes messages on. */
var PEER_SRC=[["https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js"],["https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js"]], PEER_SRI="sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu";
function loadPeer(i){ if(window.Peer) return Promise.resolve(); i=i||0; if(i>=PEER_SRC.length) return Promise.reject(new Error("offline")); return new Promise(function(ok,no){ var s=document.createElement("script"); s.src=PEER_SRC[i][0]; s.integrity=PEER_SRI; s.crossOrigin="anonymous"; s.onload=ok; s.onerror=no; document.head.appendChild(s); }).catch(function(){ return loadPeer(i+1); }); }
/* second route: public relays, for Wi-Fi that stops two tablets linking directly. Everything sent is encrypted with the game code. */
var RELAYS=window.__relays||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt"];
function mqtt(url,sub,onmsg,onup){ var ws, ok=false, dead=false, buf=new Uint8Array(0), ping, E=new TextEncoder(), Dc=new TextDecoder();
  function str(t){ var b=E.encode(t); return [b.length>>8,b.length&255].concat(Array.from(b)); }
  function pkt(h,a){ var n=a.length, l=[]; do{ var d=n%128; n=Math.floor(n/128); l.push(n?d|128:d); }while(n); var u=new Uint8Array(1+l.length+a.length); u[0]=h; u.set(l,1); u.set(a,1+l.length); if(ws&&ws.readyState===1) ws.send(u); }
  function eat(){ for(;;){ var n=0, m=1, p=1, c; if(buf.length<2) return; do{ if(p>=buf.length) return; c=buf[p++]; n+=(c&127)*m; m*=128; }while(c&128&&p<5); if(buf.length<p+n) return; var b=buf.slice(p,p+n), h=buf[0]; buf=buf.slice(p+n);
      if(h>>4===2){ if(b[1]){ ws.close(); return; } pkt(0x82,[0,1].concat(str(sub),[0])); } else if(h>>4===9){ ok=true; onup(); } else if(h>>4===3){ var t=b[0]*256+b[1]; onmsg(Dc.decode(b.slice(2+t))); } } }
  function go(){ if(dead) return; try{ ws=new WebSocket(url,["mqtt"]); }catch(e){ return; } ws.binaryType="arraybuffer"; buf=new Uint8Array(0);
    ws.onopen=function(){ pkt(0x10,str("MQTT").concat([4,2,0,40],str("kh"+Math.random().toString(36).slice(2,12)))); clearInterval(ping); ping=setInterval(function(){ pkt(0xC0,[]); },20000); };
    ws.onmessage=function(e){ var a=new Uint8Array(e.data), u=new Uint8Array(buf.length+a.length); u.set(buf); u.set(a,buf.length); buf=u; eat(); };
    ws.onclose=function(){ ok=false; clearInterval(ping); if(!dead) setTimeout(go,3000); }; }
  go(); return { up:function(){ return ok; }, pub:function(topic,text){ if(ok) pkt(0x30,str(topic).concat(Array.from(E.encode(text)))); }, close:function(){ dead=true; clearInterval(ping); try{ pkt(0xE0,[]); ws.close(); }catch(e){} } }; }
function relayOpen(name,mine,onmsg,onup){ var S=window.crypto&&crypto.subtle, E=new TextEncoder(), Dc=new TextDecoder(), cl=[], dead=false, key, top, q=Promise.resolve(), inq=Promise.resolve();
  if(!S||!window.WebSocket) return { send:function(){}, up:function(){ return false; }, close:function(){} };
  S.importKey("raw",E.encode(name),"PBKDF2",false,["deriveBits"]).then(function(k){ return S.deriveBits({ name:"PBKDF2", hash:"SHA-256", salt:E.encode("kitten-hero-1"), iterations:150000 },k,384); }).then(function(b){ b=new Uint8Array(b); top="kh1/"+Array.from(b.slice(32)).map(function(x){ return (x+256).toString(16).slice(1); }).join("")+"/"; return S.importKey("raw",b.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]); }).then(function(k){ key=k; if(dead) return;
    cl=RELAYS.map(function(u,n){ return mqtt(u,top+mine,function(t){ inq=inq.then(function(){ var a=Uint8Array.from(atob(t),function(c){ return c.charCodeAt(0); }); return S.decrypt({ name:"AES-GCM", iv:a.slice(0,12) },key,a.slice(12)).then(function(d){ if(!dead) onmsg(JSON.parse(Dc.decode(d)),n); }); }).catch(function(){}); },function(){ onup(n); }); }); }).catch(function(){});
  return { up:function(){ return cl.some(function(c){ return c.up(); }); }, close:function(){ dead=true; cl.forEach(function(c){ c.close(); }); },
    send:function(n,to,m){ if(!key||!cl[n]) return; q=q.then(function(){ var iv=crypto.getRandomValues(new Uint8Array(12)); return S.encrypt({ name:"AES-GCM", iv:iv },key,E.encode(JSON.stringify(m))).then(function(d){ var a=new Uint8Array(12+d.byteLength), s=""; a.set(iv); a.set(new Uint8Array(d),12); for(var i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); cl[n].pub(top+to,btoa(s)); }); }).catch(function(){}); } }; }
function webJoin(name,host){ return new Promise(function(ok,no){
  var id="kh-"+name, own=host?"host":"g"+Math.random().toString(36).slice(2,12), peer=null, rel, mine={}, all={}, conns={}, up=null, heard=Date.now(), fns=[], errs=[], dirty=false, dead=false, done=false, beat, began=Date.now(), wel=-1, full=false, none=false, noPeer=false, sign=false, slow=0, last=0;
  var watch=setInterval(look,250);
  function look(){ if(done){ clearInterval(watch); return; } var t=Date.now()-began; if(host){ if(t>15000) fail("offline"); return; }
    if(wel>=0&&(none||noPeer||t>4500)){ useRelay(); return; } if(full){ fail("full"); return; }
    if(none&&t>7000){ fail("nogame"); return; } if(t>16000) fail(none||(rel.up()&&!sign)?"nogame":sign||rel.up()?"blocked":"offline"); }
  function stop(){ clearInterval(beat); clearInterval(watch); try{ if(peer) peer.destroy(); }catch(e){} rel.close(); }
  function fail(m){ if(done) return; done=true; dead=true; stop(); no(new Error(m)); }
  function list(){ return [{ peer:own, sameTab:true, kind:"viewer", presence:mine }].concat(Object.keys(all).map(function(k){ return { peer:k, sameTab:false, kind:"viewer", presence:all[k] }; })); }
  function tell(){ fns.slice().forEach(function(f){ f({ peers:list() }); }); }
  function toAll(m,but){ Object.keys(conns).forEach(function(k){ if(k!==but) conns[k].send(m); }); }
  function push(){ dirty=false; last=Date.now(); if(host) toAll({ i:own, p:mine }); else if(up) up.send({ p:mine }); }
  function later(){ if(dirty) return; dirty=true; setTimeout(push,Math.max(30,slow-(Date.now()-last))); }
  function drop(k){ if(!conns[k]) return; conns[k].close(); delete conns[k]; delete all[k]; slow=Object.keys(conns).some(function(q){ return conns[q].relay; })?90:0; toAll({ bye:k }); tell(); }
  function end(){ dead=true; stop(); }
  function lost(){ if(dead) return; end(); errs.forEach(function(f){ f({ code:"upstream_error" }); }); }
  function ready(){ if(done) return; done=true; clearInterval(watch); heard=Date.now(); beat=setInterval(function(){ push(); var n=Date.now(); if(host) Object.keys(conns).forEach(function(k){ if(n-conns[k].t>15000) drop(k); }); else if(n-heard>15000) lost(); },2000);
    ok({ via:function(){ return up&&up.relay?"relay":"direct"; }, presence:function(p){ for(var k in p){ if(p[k]===null) delete mine[k]; else mine[k]=p[k]; } later(); setTimeout(tell,0); return Promise.resolve(); }, peers:list, onPeers:function(f,e){ fns.push(f); if(e) errs.push(e); setTimeout(tell,0); return function(){ fns=fns.filter(function(x){ return x!==f; }); errs=errs.filter(function(x){ return x!==e; }); }; }, leave:function(){ if(host) toAll({ over:1 }); else if(up) up.send({ bye:1 }); setTimeout(end,300); return Promise.resolve(); } }); }
  function fromHost(m){ heard=Date.now(); if(!m||typeof m!=="object") return; if(m.over){ lost(); return; } if(m.bye) delete all[m.bye]; else if(m.i&&m.p&&typeof m.p==="object"&&m.i!==own) all[String(m.i)]=m.p; tell(); }
  function fromGuest(k,m){ var q=conns[k]; if(!q||!m||typeof m!=="object") return; q.t=Date.now(); if(m.bye){ drop(k); return; } if(m.p&&typeof m.p==="object"){ var p={}; for(var x in m.p) if(x!=="h"&&x!=="go") p[x]=m.p[x]; all[k]=p; toAll({ i:k, p:p },k); tell(); } }
  function add(k,c){ conns[k]=c; c.t=Date.now(); if(c.relay) slow=90; c.send({ i:own, p:mine }); Object.keys(all).forEach(function(o){ if(o!==k) c.send({ i:o, p:all[o] }); }); }
  function room(){ return Object.keys(conns).length<3; }
  function useRelay(){ var n=wel; up={ relay:true, send:function(m){ rel.send(n,"host",{ f:own, m:m }); }, close:function(){} }; slow=90; rel.send(n,"host",{ f:own, join:1 }); try{ if(peer) peer.destroy(); }catch(e){} ready(); }
  rel=relayOpen(name,own,function(m,n){ if(dead||!m) return;
    if(!host){ if(m.wel){ if(wel<0) wel=n; } else if(m.full) full=true; else if(up&&up.relay&&n===wel) fromHost(m); return; }
    var k=String(m.f||""); if(!/^g[a-z0-9]{3,12}$/.test(k)) return; if(m.hi){ rel.send(n,k,room()||conns[k]?{ wel:1 }:{ full:1 }); return; }
    if(m.join&&!conns[k]){ if(room()) add(k,{ relay:true, send:function(x){ rel.send(n,k,x); }, close:function(){} }); else rel.send(n,k,{ full:1 }); return; } if(m.m) fromGuest(k,m.m); },
    function(n){ if(host){ setTimeout(ready,noPeer||peer&&peer.open?0:3000); return; } (function hi(){ if(done||wel>=0) return; rel.send(n,"host",{ f:own, hi:1 }); setTimeout(hi,1000); })(); });
  loadPeer().then(function(){ if(dead||(done&&!host)) return; peer=new window.Peer(host?id:own.slice(0)+"-kh",window.__peerOpts||{});
    peer.on("error",function(e){ var t=e&&e.type; if(t==="peer-unavailable") none=true; else if(t==="unavailable-id"&&!done) fail("taken"); else noPeer=true; });
    peer.on("disconnected",function(){ if(!dead&&!(up&&up.relay)) setTimeout(function(){ try{ if(!dead&&!peer.destroyed) peer.reconnect(); }catch(e){} },2000); });
    peer.on("open",function(){ sign=true; if(host){ ready(); return; } if(up) return; var c=peer.connect(id,{ reliable:true }); c.on("open",function(){ if(done){ c.close(); return; } up={ send:function(m){ try{ if(c.open) c.send(m); }catch(e){} } }; rel.close(); ready(); }); c.on("data",function(m){ if(m&&m.full){ full=true; lost(); return; } if(up&&!up.relay) fromHost(m); }); c.on("close",function(){ if(up&&!up.relay) lost(); }); });
    peer.on("connection",function(c){ var k=String(c.peer).replace(/-kh$/,""); if(!host){ c.close(); return; } c.on("open",function(){ if(!room()){ c.send({ full:1 }); setTimeout(function(){ c.close(); },500); return; } add(k,{ send:function(m){ try{ if(c.open) c.send(m); }catch(e){} }, close:function(){ try{ c.close(); }catch(e){} } }); }); c.on("data",function(m){ if(conns[k]&&!conns[k].relay) fromGuest(k,m); }); c.on("close",function(){ if(conns[k]&&!conns[k].relay) drop(k); }); });
  }).catch(function(){ noPeer=true; });
}); }
try{ if(navigator.storage&&navigator.storage.persist&&location.protocol==="https:"&&!window.claude) navigator.storage.persist().catch(function(){}); }catch(e){}
/* names for the four family cats */
function renderFam(){ $("famList").innerHTML=FAMILY.map(function(id){ var s=SKINS.filter(function(x){ return x.id===id; })[0]; return '<div><canvas width="100" height="102"></canvas><label for="fam-'+id+'">'+s.name+'</label><input id="fam-'+id+'" data-fam="'+id+'" maxlength="12" autocomplete="off" placeholder="Name" value="'+esc(save.fam[id]||"")+'"></div>'; }).join(""); $("famList").querySelectorAll("canvas").forEach(function(c,i){ lookPic(c,FAMILY[i]); }); }
$("famList").addEventListener("input",function(e){ var id=e.target.dataset.fam; if(id){ var v=e.target.value.trim().slice(0,12); if(v) save.fam[id]=v; else delete save.fam[id]; store(); } });
