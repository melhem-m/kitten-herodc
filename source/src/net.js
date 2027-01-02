/* ============================== two (or more) devices: everyone opens this same page ==============================
   Each device moves its own kitten and tells the others where it is, what it picked up and how many bops it made. */
var net={ api:null, r:null, on:false, host:false, code:"", ps:[], go:null, raw:false, say:"", view:{}, acc:0, off:[] };
function num(v,a,b){ v=+v; return isFinite(v)?clamp(v,a,b):a; }
function goodLook(l){ l=String(l); return /^c:#[0-9a-f]{6}$/i.test(l)||SKINS.some(function(s){ return s.id===l; })?l:"daisy"; }
function openRoom(){ if(net.api) return Promise.resolve(net.api); if(!window.claude||!window.claude.use) return Promise.resolve(net.api={ join:webJoin }); return window.claude.use("room").then(function(r){ return net.api=r; }); }
function netJoin(code,host){
  net.say="Connecting..."; renderNet(); netLeave(true);
  openRoom().then(function(api){ if(!api) throw new Error("none"); return api.join("kitten-"+code.toLowerCase(),host); }).then(function(r){
    net.r=r; net.on=true; net.host=host; net.code=code; net.go=null; net.view={}; party.n=1; buildPads();
    r.presence({ n:myName().slice(0,12), l:save.skin, h:host?1:0, j:Date.now(), d:devId(), kick:host?Object.keys(bans()).slice(-40):null }); A.room={}; A.n=0;
    net.off=[r.onPeers(function(c){ netPeers(c.peers); },function(){ netLeave(); net.say="The connection was lost. Join again."; renderNet(); })];
    net.say=host?"Tell your friends this code, then pick a game.":"Looking for the game..."; renderNet();
    if(!host) setTimeout(function(){ if(net.r===r&&!net.ps.some(function(p){ return p.h; })){ netLeave(); net.say="No game found with code "+code+". Check the letters and that the host is still there."; renderNet(); } },6000);
  }).catch(function(e){ netLeave(true); net.say=({ none:"This view cannot connect devices. Open the game from its web link.", nogame:"No game found with code "+code+". Check the letters, and that the host is still on the Multiplayer page or playing.", offline:"Could not connect. Check the internet, and open the game from its web link.", full:"That game already has 4 players.", blocked:"Found the internet, but this Wi-Fi stops the two devices linking. Try the same code again, or put both on a phone hotspot.", taken:"That code is in use. Tap Host a game again." })[e&&e.message]||"Could not connect. Please try again."; renderNet(); });
}
function netLeave(quiet){ net.off.forEach(function(f){ try{ f(); }catch(e){} }); net.off=[]; if(net.r) try{ net.r.leave(); }catch(e){} net.r=null; net.on=net.host=false; net.ps=[]; net.go=null; if(!quiet){ net.say=""; renderNet(); renderTeam(); } }
function netPeers(list){
  var before=net.ps.map(function(p){ return p.id+p.n; }).join(); 
  net.ps=list.filter(function(p){ return p.kind!=="agent"&&p.presence&&p.presence.j; }).map(function(p){ var q=p.presence; return { id:p.peer, me:p.sameTab, n:String(q.n||"Player").slice(0,12), l:goodLook(q.l), h:!!q.h, j:+q.j||0, q:q }; }).sort(function(a,b){ return b.h-a.h||a.j-b.j||(a.id<b.id?-1:1); }).slice(0,4); adminPeers(); if(!net.on) return;
  if(before!==net.ps.map(function(p){ return p.id+p.n; }).join()){ if(!net.host&&net.ps.some(function(p){ return p.h; })) net.say="You are in! The host picks the game."; renderNet(); renderTeam(); }
  var h=net.ps.filter(function(p){ return p.h; })[0]; if(!net.host&&h&&h.q.go&&(!net.go||net.go.s!==h.q.go.s)) netGo(h.q.go);
}
function me(){ return net.ps.filter(function(p){ return p.me; })[0]; }
function others(){ return net.go?net.ps.filter(function(p){ return !p.me&&p.q.q===net.go.s; }):[]; }
/* called first by everything that starts a game; true = handled here */
function netStart(go){ if(!net.on||net.raw) return false; if(!net.host){ net.say="Only the host picks the game."; $("diffNote").textContent=net.say; toast(net.say,1800); return true; }
  go.s=Date.now(); go.d=D().id; if(go.k==="hunt"){ go.o=net.ps.map(function(p){ return p.id; }); go.c=(go.c||0)%go.o.length; if(go.o.length<2){ net.say="Wait for a friend to join first."; renderNet(); toast(net.say,1800); return true; } } netGo(go); net.r.presence({ go:go }); return true; }
function netGo(go){ try{ net.raw=true; net.go=go; net.view={}; closeSheets(true); if(go.k==="ch"&&CHAPTERS[go.a]&&CHAPTERS[go.a][go.i]) startLevel(go.a,go.i); else if(go.k==="mode"&&themeById(go.m)&&go.m!=="war") startMode(go.m); else if(go.k==="own"&&cleanLevel(go.l)) startCustom(cleanLevel(go.l)); else if(go.k==="hunt"&&Array.isArray(go.o)) startHunt(go.c); else net.go=null; } finally{ net.raw=false; }
  if(net.go) net.r.presence({ q:go.s, g:null, b:null, w:null, u:null, hc:null }); }
function bopsMine(){ var b=state.boss; return b?(b.pounces||b.bops||0):0; }
function netTick(dt){ if(!net.on||!net.go) return; var o=others(), th=state.theme;
  net.acc+=dt; if(net.acc>0.05){ net.acc=0; net.r.presence({ p:[Math.round(player.x),Math.round(player.y),player.face,player.grounded?1:0,A.fz>Date.now()?1:0], g:state.items.reduce(function(a,it,i){ if(it.got) a.push(i); return a; },[]), b:bopsMine(), w:state.won?1:0 }); }
  o.forEach(function(p){ var q=p.q; if(Array.isArray(q.p)){ var v=net.view[p.id]||(net.view[p.id]={ x:+q.p[0]||0,y:+q.p[1]||0,run:0 }), tx=num(q.p[0],0,state.worldW), ty=num(q.p[1],-400,GROUND_Y), k=Math.min(1,dt*14); v.vx=tx-v.x; if(Math.abs(v.vx)>500){ v.x=tx; v.y=ty; } v.x+=(tx-v.x)*k; v.y+=(ty-v.y)*k; v.face=q.p[2]<0?-1:1; v.run+=Math.abs(v.vx)*dt*0.5; }
    if(state.won) return;
    if(Array.isArray(q.g)&&!th.dim) q.g.forEach(function(i){ var it=state.items[i]; if(it&&!it.got){ it.got=true; state.collected++; if((it.kind||th.collect)==="friend") state.friends.push(it.col); burst(it.x,it.drawY||it.y,10,["#ffc94d","#ffffff"]); updateHUD(); checkBefriended(); } });
    var b=state.boss, more=num(q.b,0,20)-bopsMine(); if(b&&more>0){ if(b.type==="blackcat"){ b.pounces+=more; b.dizzy=0.9; } else if(b.bops!==undefined){ b.bops+=more; if(b.type==="cat"){ b.s="walk"; b.t=1.5; b.n=0; b.y=GROUND_Y; var need=(b.def||th).hp; if(b.bops>=need){ b.bops=need; b.s="done"; b.t=1.3; state.waves=[]; state.catShots=[]; } } else { b.s="drive"; b.t=2; } } state.collected=Math.min(state.total,state.collected+more); updateHUD(); checkBefriended(); }
    if(q.w&&state.time>1) winLevel(); });
}
function netRevive(title){ state.lost=false; state.hearts=state.maxHearts; state.seen=0; state.clock=Math.max(state.clock,30); player.invuln=3; player.vx=0; player.vy=-300; if(state.guards&&state.theme.house) player.x=Math.max(70,player.x-420); updateHUD(); toast(title+" Your team helps you up!",2200); }
function drawNetMates(){ if(!net.on) return; others().forEach(function(p,i){ var v=net.view[p.id]; if(!v) return; ctx.fillStyle="rgba(30,50,40,.24)"; ctx.beginPath(); ctx.ellipse(v.x+48,GROUND_Y+16,36,7,0,0,6.283); ctx.fill(); drawLook(p.l,v.x+48,v.y+98-(Math.abs(v.vx)>3&&!reduced?Math.abs(Math.sin(v.run))*6:0),96,v.face||1); if(Array.isArray(p.q.p)&&p.q.p[4]) ice(v.x+48,v.y); var k=net.ps.indexOf(p); tag(p.n,v.x+48,v.y-20,PCOL[k]);
    if(v.x+96<state.camX||v.x>state.camX+VIEW_W){ var left=v.x<state.camX; tag((left?"‹ ":"")+p.n+(left?"":" ›"),left?state.camX+60:state.camX+VIEW_W-60,150+i*32,PCOL[k]); } }); var m=me(); if(m) tag(m.n,player.x+48,player.y-20,PCOL[net.ps.indexOf(m)]); }
/* ---- lobby ---- */
function renderNet(){ var b=$("netBox"); if(!b) return; $("netSay").textContent=net.say; $("netOff").hidden=net.on; $("netOn").hidden=!net.on; if(net.on){ $("netCode").textContent=net.code; $("netList").innerHTML=net.ps.map(function(p,i){ return '<div class="seat" style="--c:'+PCOL[i]+'"><i>'+(i+1)+'</i><b>'+esc(p.n)+(p.me?" (you)":"")+'</b><span>'+(p.h?"Host":"Friend")+'</span></div>'; }).join(""); $("netHunt").hidden=$("netTeam").hidden=!net.host; $("netHunt").disabled=net.ps.length<2; } }
$("netHost").addEventListener("click",function(){ var c="", A="ABCDEFGHJKMNPQRSTUVWXYZ"; for(var i=0;i<5;i++) c+=A[Math.floor(Math.random()*A.length)]; sfx("click"); netJoin(c,true); });
$("netForm").addEventListener("submit",function(e){ e.preventDefault(); var c=$("netIn").value.toUpperCase().replace(/[^A-Z]/g,""); if(c.length!==5){ net.say="The code has 5 letters."; renderNet(); return; } sfx("click"); netJoin(c,false); });
$("netLeave").addEventListener("click",function(){ netLeave(); });
$("netHunt").addEventListener("click",function(){ startHunt(Math.floor(Math.random()*net.ps.length)); });
$("netTeam").addEventListener("click",function(){ closeSheets(); $("bigPlay").scrollIntoView({block:"center"}); });

/* ============================== daily gifts ============================== */
function renderGifts(){ coinsUI(); var p=dayPlay(), m=Math.floor(p.s/60); $("giftNow").textContent="Played today: "+(m<60?m+" min":Math.floor(m/60)+" h "+m%60+" min")+". The gifts start again every day.";
  $("giftList").innerHTML=GIFTS.map(function(g,i){ var got=p.c[i], ok=p.s>=g[0]; return '<div class="gift'+(ok&&!got?" ready":"")+'"><b>'+g[2]+'</b><i><u style="width:'+clamp(p.s/g[0]*100,0,100)+'%"></u></i>'+(got?'<button type="button" class="buy on" disabled>Got it ✓</button>':'<button type="button" class="buy '+(ok?'own" data-gift="'+i+'"':'poor" disabled')+'>'+DC+money(g[1])+'</button>')+'</div>'; }).join(""); }
$("giftBtn").addEventListener("click",function(){ openSheet("giftSheet"); }); $("makeBtn").addEventListener("click",function(){ ED=null; openSheet("makeSheet"); });
$("giftList").addEventListener("click",function(e){ var b=e.target.closest("[data-gift]"), p=dayPlay(); if(!b) return; var i=+b.dataset.gift; if(p.s>=GIFTS[i][0]&&!p.c[i]){ p.c[i]=1; save.coins+=GIFTS[i][1]; store(); sfx("coin"); sfx("win"); renderGifts(); } });
