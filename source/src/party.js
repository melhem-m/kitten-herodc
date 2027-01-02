/* ============================== friends + multiplayer (everyone on this device) ============================== */
var party={ n:1, who:[] }, PCOL=["#e23c6c","#1d7cab","#1d7f50","#b8571a"], KEYNAMES=["← → and ↑","A D and W","J L and I","F H and T"];
var PKEYS={ KeyA:[1,"left"],KeyD:[1,"right"],KeyW:[1,"up"],KeyJ:[2,"left"],KeyL:[2,"right"],KeyI:[2,"up"],KeyF:[3,"left"],KeyH:[3,"right"],KeyT:[3,"up"],ArrowLeft:[0,"left"],ArrowRight:[0,"right"],ArrowUp:[0,"up"],Space:[0,"up"] };
var pin=[0,1,2,3].map(function(){ return {left:false,right:false,jump:0}; });
function friend(i){ return save.friends[party.who[i-1]]; }
function pName(i){ return i?friend(i).name:myName(); }
function pLook(i){ return i?friend(i).look:save.skin; }
function press(i,a,on){ if(a==="up"){ if(on){ pin[i].jump=0.14; if(!i) pressJump(); } } else { pin[i][a]=on; if(!i) keys[a]=on; } }
function clearPins(){ pin.forEach(function(p){ p.left=p.right=false; p.jump=0; }); keys.left=keys.right=false; }
function partyKey(e,on){ if(party.n<2) return false; var k=PKEYS[e.code]; if(!k||k[0]>=party.n) return e.code in PKEYS; e.preventDefault(); if(!e.repeat) press(k[0],k[1],on); return true; }
window.addEventListener("blur",clearPins);
var padWas=[{},{},{},{}];
var padPow=false;
function pollPads(){ /* game controllers: the last players get them first, solo play uses the first one */
  var g=[]; try{ g=Array.prototype.filter.call(navigator.getGamepads(),Boolean).slice(0,party.n); }catch(e){}
  if(g[0]&&party.n<2){ var px=!!(g[0].buttons[2]&&g[0].buttons[2].pressed); if(px&&!padPow) usePower(); padPow=px; }
  g.forEach(function(p,k){ var i=party.n-g.length+k, b=function(n){ return !!(p.buttons[n]&&p.buttons[n].pressed); }, now={ left:p.axes[0]<-0.4||b(14), right:p.axes[0]>0.4||b(15), up:b(0)||b(1)||b(12) };
    for(var a in now) if(now[a]!==!!padWas[i][a]){ press(i,a,now[a]); padWas[i][a]=now[a]; } });
}
function buildPads(){ var box=$("partyPads"); box.innerHTML=""; document.body.classList.toggle("party",party.n>1); if(party.n<2) return;
  for(var i=0;i<party.n;i++)(function(i){ var g=document.createElement("div"); g.style.setProperty("--c",PCOL[i]); var s=document.createElement("span"); s.textContent=pName(i)+": "; var kn=document.createElement("small"); kn.textContent=KEYNAMES[i]+(!i&&pow().act?", E for power":""); s.appendChild(kn); g.appendChild(s);
    [["left","‹"],["up","Jump"],["right","›"]].forEach(function(a){ var b=document.createElement("button"); b.type="button"; b.textContent=a[1]; b.setAttribute("aria-label",pName(i)+" "+a[0]); b.onpointerdown=function(e){ e.preventDefault(); press(i,a[0],true); }; b.onpointerup=b.onpointerleave=b.onpointercancel=function(){ press(i,a[0],false); }; b.oncontextmenu=function(e){ e.preventDefault(); }; g.appendChild(b); }); if(!i&&pow().act){ var pb=document.createElement("button"); pb.type="button"; pb.className="wide"; pb.textContent="Power: "+pow().act[0]; pb.onpointerdown=function(e){ e.preventDefault(); usePower(); }; g.appendChild(pb); } box.appendChild(g); })(i);
}
/* ---- team play in every level: friends run, jump, collect and bop too ---- */
function makeMates(){ state.mates=[]; state.got=[0,0,0,0]; for(var i=1;i<party.n;i++) state.mates.push({ i:i,x:70-i*22,y:GROUND_Y-98,w:96,h:98,vx:0,vy:0,face:1,grounded:true,coyote:0,squash:0,stun:0,safe:0,away:0,run:0 }); }
function grabber(it,cx,cy){ var r=player.ride?104:62; if(Math.hypot(cx-it.x,cy-it.drawY)<r) return 0; for(var k=0;k<state.mates.length;k++){ var m=state.mates[k]; if(Math.hypot(m.x+48-it.x,m.y+49-it.drawY)<66) return m.i; } return -1; }
function bopBoss(p){ /* a friend lands on the boss */
  var b=state.boss; if(!b||state.won) return; var dx=p.x+48-b.x, feet=p.y+98; if(p.vy<60||Math.abs(dx)>74||feet<GROUND_Y-158||feet>GROUND_Y-70) return;
  if(b.type==="cat"){ bopCat(p); return; }
  if(b.type==="vacuum"&&!b.befriended){ p.vy=-760; b.pop=0.4; sfx("spring"); if(b.s==="tired"&&b.bops<3){ b.bops++; state.collected++; b.s="drive"; b.t=2; toast("BOP! "+b.bops+" of 3",1500); updateHUD(); checkBefriended(); } }
  if(b.type==="blackcat"&&feet<GROUND_Y-86){ p.vy=-770; b.dizzy=0.95; sfx("spring"); if(!b.befriended&&b.pounces<3){ b.pounces++; state.collected++; b.speech="Mrrp! That tickles!"; b.speechT=2; toast("Pounce! Friendship "+state.collected+" / "+state.total,1500); updateHUD(); checkBefriended(); } }
}
function bumpMate(m,dir){ if(m.safe>0) return; m.stun=0.6; m.safe=1.5; m.vx=dir*330; m.vy=-300; sfx("bump"); }
function updateMates(dt){
  var th=state.theme, top=315*speedMult();
  state.mates.forEach(function(m){
    var k=pin[m.i], cx=m.x+48; k.jump=Math.max(0,k.jump-dt); m.stun=Math.max(0,m.stun-dt); m.safe=Math.max(0,m.safe-dt); m.coyote=m.grounded?0.12:Math.max(0,m.coyote-dt);
    var dir=m.stun||state.won?0:(k.right?1:0)-(k.left?1:0);
    if(dir){ m.vx=clamp(m.vx+dir*(m.grounded?(th.friction>0.9?900:2400):1700)*speedMult()*dt,-top,top); m.face=dir; } else m.vx*=Math.pow(m.grounded?th.friction:0.92,dt*60);
    if(k.jump>0&&m.coyote>0&&!m.stun&&!state.won){ m.vy=-th.jump; m.coyote=0; k.jump=0; m.squash=-0.18; sfx("jump"); }
    var prev=m.y+m.h, was=m.grounded; m.vy=Math.min(1050,m.vy+th.gravity*dt); m.x=clamp(m.x+m.vx*dt,8,state.worldW-m.w-8); m.y+=m.vy*dt; m.grounded=false;
    if(m.vy>=0) state.platforms.forEach(function(p){ if(m.x+78>p.x&&m.x+18<p.x+p.w&&prev<=p.y+10&&m.y+m.h>=p.y){ m.y=p.y-m.h; m.vy=0; m.grounded=true; } });
    if(m.y+m.h>=GROUND_Y){ m.y=GROUND_Y-m.h; m.vy=0; m.grounded=true; }
    if(m.grounded&&!was) m.squash=0.2; m.squash*=Math.pow(0.001,dt*3); if(m.grounded) m.run+=dt*Math.abs(m.vx)*0.045;
    cx=m.x+48; var feet=m.y+m.h;
    state.springs.forEach(function(s){ if(Math.abs(cx-s.x-30)<42&&feet>GROUND_Y-34&&m.vy>=-60){ m.vy=-1010; s.squash=1; sfx("spring"); } });
    state.bouncers.forEach(function(b){ if(m.vy>0&&Math.abs(cx-b.x)<b.r+24&&feet>b.y-b.r-18&&feet<b.y+14){ m.vy=-1050; b.squash=1; sfx("spring"); } });
    if(!state.won){
      state.hazards.concat(state.tangles.filter(function(t){ return !t.gone; }).map(function(t){ return {x:t.x,y:GROUND_Y-22,r:22}; }),state.shots).forEach(function(h){ if(Math.hypot(cx-h.x,m.y+49-h.y)<h.r+34) bumpMate(m,cx<h.x?-1:1); });
      if(th.sneaky&&state.watch.s==="look"&&state.watch.t<1.35&&(Math.abs(m.vx)>60||!m.grounded)&&!state.bushes.some(function(b){ return Math.abs(b-cx)<66&&feet>GROUND_Y-6; })) bumpMate(m,-1);
      bopBoss(m);
    }
    m.away=(m.x+96<state.camX-10||m.x>state.camX+VIEW_W+10)?m.away+dt:0;
    if(m.away>0.7){ m.away=0; m.x=player.x; m.y=player.y-30; m.vx=0; m.vy=-200; m.safe=1; burst(m.x+48,m.y+50,12,[PCOL[m.i],"#ffffff"]); }
  });
}
function tag(t,x,y,col){ ctx.font="800 17px 'Baloo 2',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; var w=ctx.measureText(t).width+18; ctx.fillStyle=col; rr(x-w/2,y-12,w,24,12); ctx.fill(); ctx.fillStyle="#fff"; ctx.fillText(t,x,y+1); }
function drawMates(){ drawNetMates(); if(party.n<2) return; state.mates.forEach(function(m){ var hop=m.grounded&&Math.abs(m.vx)>20&&!reduced?Math.abs(Math.sin(m.run))*7:0; ctx.fillStyle="rgba(30,50,40,.24)"; ctx.beginPath(); ctx.ellipse(m.x+48,GROUND_Y+16,36,7,0,0,6.283); ctx.fill();
    drawLook(pLook(m.i),m.x+48,m.y+98-hop,96,m.face,m.squash,m.safe>0&&Math.floor(state.time*14)%2?0.5:1); tag(pName(m.i),m.x+48,m.y-20,PCOL[m.i]); }); tag(myName(),player.x+48,player.y-20,PCOL[0]); }

/* ============================== Become the Cat: one cat, everyone else hides ============================== */
var HW=1000, SPOTS=[["sofa",150,462],["box",345,462],["plant",520,462],["curtain",705,462],["basket",890,462],["wardrobe",75,300],["bed",240,300],["chest",765,300],["tent",915,300],["toys",500,190]];
var SHELVES=[[0,300,325],[675,300,325],[385,190,230]], PEOPLE=[["curly","#6b4226","#45b4d0","#3a5f95"],["ribbon","#6b4226","#fff0c9","#cf4458"],["flower","#c98a3c","#4fb58a","#2f7d62"],["captain","#2e2522","#3f5f9e","#38405c"]];
function startHunt(catIdx){
  if(netStart({k:"hunt",c:catIdx})) return;
  var N=net.on?net.go.o.slice(0,4).map(function(id){ return net.ps.filter(function(p){ return p.id===id; })[0]||{ id:id,n:"Player",l:"daisy" }; }):Array.from({length:party.n},function(_,i){ return { n:pName(i), l:pLook(i), me:true }; });
  sfx("click"); $("heroScreen").style.display="none"; $("gameScreen").classList.add("on"); $("winOverlay").classList.remove("on"); closeSheets(true); buildPads(); clearPins();
  state.playing=true; state.paused=false; state.won=false; state.lost=false; state.token++; state.particles=[]; resize(); refreshIcons();
  var used=[], h=state.hunt={ cat:catIdx%N.length, phase:"hide", t:10, time:0, spots:SPOTS.map(function(s){ return {type:s[0],x:s[1],y:s[2],who:null,cool:0,wig:0,next:3+Math.random()*4}; }), ps:[] };
  for(var i=0;i<N.length;i++){ var named=PEOPLE.map(function(p){ return p[0]; }).indexOf(N[i].n.trim().toLowerCase()); used.push(named); }
  for(i=0;i<N.length;i++){ var pi=used[i]; if(pi<0||used.indexOf(pi)<i){ pi=0; while(used.indexOf(pi)>=0) pi++; used[i]=pi; }
    var isCat=i===h.cat; h.ps.push({ i:i,name:N[i].n,look:N[i].l,me:!!N[i].me,id:N[i].id,cat:isCat,person:PEOPLE[pi],x:isCat?500:300+i*110,y:462,vx:0,vy:0,face:1,g:true,still:0,hid:null,caught:false,stun:0,run:0,sq:0 }); }
  $("levelPill").textContent="Become the Cat"; $("heartPill").textContent="Free game"; $("scoreVal").parentNode.style.display="none"; $("collectLbl").textContent="Caught"; $("goalText").textContent=N[h.cat].n+" is the cat! Hiders: stand still at a hiding spot to hide. Cat: stand still at a spot to search it.";
  $("toast").classList.add("low"); huntHUD(); toast(N[h.cat].n+" is the cat. Close your eyes!",3000); window.scrollTo(0,0);
}
function huntHUD(){ var h=state.hunt, hid=h.ps.filter(function(p){ return !p.cat; }), c=hid.filter(function(p){ return p.caught; }).length; $("collectVal").textContent=c+" / "+hid.length; $("timeVal").textContent=Math.max(0,Math.ceil(h.t)); $("progressFill").style.width=(h.phase==="seek"?100-h.t/60*100:0)+"%"; }
function updateHunt(dt){
  var h=state.hunt; if(state.paused||h.phase==="end") return; h.time+=dt; h.t-=dt; tickPlay(dt); if(net.on) huntNet(h,dt); if(h.phase==="end") return;
  var boss=!net.on||h.ps[h.cat].me; if(boss&&h.phase==="hide"&&h.t<=0){ h.phase="seek"; h.t=60; toast("Ready or not, here comes the cat!",2000); meow(700,0.13); }
  h.spots.forEach(function(s){ s.cool=Math.max(0,s.cool-dt); s.wig=Math.max(0,s.wig-dt); if(s.who){ s.next-=dt; if(s.next<=0){ s.next=5+Math.random()*4; s.wig=0.5; } } });
  h.ps.forEach(function(p){ if(p.caught||!p.me) return; var k=net.on?netKeys():pin[p.i], frozen=p.cat&&h.phase==="hide"; k.jump=Math.max(0,k.jump-dt); p.stun=Math.max(0,p.stun-dt);
    var dir=frozen||p.stun?0:(k.right?1:0)-(k.left?1:0), jump=k.jump>0&&!frozen&&!p.stun; if(net.on&&jump) player.jumpBuffer=0;
    if(p.hid&&(dir||jump)){ p.hid.who=null; p.hid=null; p.still=0; }
    if(p.hid) return;
    var top=p.cat?335:300; p.vx=dir?clamp(p.vx+dir*2300*dt,-top,top):p.vx*Math.pow(0.78,dt*60); if(dir) p.face=dir;
    if(jump&&p.g){ p.vy=-800; k.jump=0; p.sq=-0.18; sfx("jump"); }
    var prev=p.y, was=p.g; p.vy=Math.min(1000,p.vy+1650*dt); p.x=clamp(p.x+p.vx*dt,34,HW-34); p.y+=p.vy*dt; p.g=false;
    if(p.vy>=0) SHELVES.forEach(function(s){ if(p.x>s[0]-14&&p.x<s[0]+s[2]+14&&prev<=s[1]+3&&p.y>=s[1]){ p.y=s[1]; p.vy=0; p.g=true; } }); if(p.y>=462){ p.y=462; p.vy=0; p.g=true; }
    if(p.g&&!was) p.sq=0.18; p.sq*=Math.pow(0.001,dt*3); p.run+=dt*Math.abs(p.vx)*0.045; p.still=p.g&&!dir&&Math.abs(p.vx)<40?p.still+dt:0;
    var s=p.g&&h.spots.filter(function(s){ return Math.abs(s.y-p.y)<4&&Math.abs(s.x-p.x)<46; })[0];
    if(p.cat){ if(h.phase!=="seek") return;
      if(s&&p.still>0.4&&!s.cool&&!p.stun){ p.still=0; s.cool=5; s.wig=0.6; sfx("scratch"); if(s.who) caught(s.who); else { p.stun=0.8; h.say="Empty!"; h.sayT=0.8; beep(300,220,0.2,"triangle",0.08); } }
      h.ps.forEach(function(q){ if(!q.cat&&!q.caught&&!q.hid&&Math.abs(q.x-p.x)<46&&Math.abs(q.y-p.y)<60) caught(q); });
    } else if(s&&p.still>0.35&&!s.who&&!(h.phase==="seek"&&s.cool>4)){ s.who=p; p.hid=s; p.x=s.x; s.wig=0.3; s.next=4+Math.random()*4; beep(500,300,0.12,"sine",0.06); }
  });
  h.sayT=Math.max(0,(h.sayT||0)-dt);
  state.particles=state.particles.filter(function(q){ q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=520*dt; return q.t<q.life; });
  var left=h.ps.filter(function(p){ return !p.cat&&!p.caught; }); huntHUD();
  if(boss&&h.phase==="seek"&&(!left.length||h.t<=0)) huntEnd(!left.length);
}
function netKeys(){ return { left:keys.left||touch.left, right:keys.right||touch.right, jump:player.jumpBuffer }; }
function huntNet(h,dt){ player.jumpBuffer=Math.max(0,player.jumpBuffer-dt); pollPads();
  h.ps.forEach(function(p){ var q=net.ps.filter(function(x){ return x.id===p.id; })[0]; if(p.me){ h.acc=(h.acc||0)+dt; if(h.acc>0.05){ h.acc=0; var out={ u:[Math.round(p.x),Math.round(p.y),p.face,p.hid?h.spots.indexOf(p.hid):-1] }; if(p.cat) out.hc=[h.phase,Math.round(h.t*10)/10,h.ps.filter(function(x){ return x.caught; }).map(function(x){ return x.i; }),0]; net.r.presence(out); } return; }
    if(!q){ if(p.cat){ h.phase="end"; toast("The cat left the game.",2000); setTimeout(goHome,1500); } else if(!p.caught){ p.caught=true; if(p.hid){ p.hid.who=null; p.hid=null; } } return; }
    if(q.q.q!==net.go.s) return; var u=q.q.u; if(Array.isArray(u)&&!p.caught){ var tx=num(u[0],34,HW-34), k=Math.min(1,dt*14); p.vx=(tx-p.x)*8; p.run+=dt*Math.abs(p.vx)*0.045; p.x+=(tx-p.x)*k; p.y+=(num(u[1],-100,462)-p.y)*k; p.g=true; p.face=u[2]<0?-1:1; var s=h.spots[u[3]]||null; if(p.hid!==s){ if(p.hid&&p.hid.who===p) p.hid.who=null; p.hid=s; if(s){ s.who=p; s.next=4+Math.random()*4; } } }
    var c=q.q.hc; if(p.cat&&Array.isArray(c)){ if(c[0]!==h.phase&&c[0]==="seek"){ h.phase="seek"; toast("The cat is coming!",1800); meow(700,0.13); } h.t=num(c[1],0,60); (Array.isArray(c[2])?c[2]:[]).forEach(function(i){ var v=h.ps[i]; if(v&&!v.caught&&!v.cat) caught(v); }); if(c[3]) huntEnd(c[3]===1); } });
}
function huntEnd(catWon){ var h=state.hunt, left=h.ps.filter(function(p){ return !p.cat&&!p.caught; }), next=(h.cat+1)%h.ps.length; h.phase="end"; if(net.on&&h.ps[h.cat].me) net.r.presence({ hc:["end",0,h.ps.filter(function(x){ return x.caught; }).map(function(x){ return x.i; }),catWon?1:2] });
  if(!net.on) h.ps.forEach(function(p){ if(p.i&&(p.cat?catWon:!p.caught)) friend(p.i).wins++; }); save.coins+=5; save.xp+=10; store(); coinsUI(); sfx("win");
  showCard({ pay:5, xp:10, title:catWon?"The cat found everyone!":"The hiders win!", text:catWon?h.ps[h.cat].name+" is a super hunter.":left.map(function(p){ return p.name; }).join(" and ")+" stayed hidden from "+h.ps[h.cat].name+".", buttons:[["Next: "+h.ps[next].name+" is the cat",function(){ startHunt(next); }],["Home",goHome]] }); }
function caught(q){ q.caught=true; if(q.hid){ q.hid.who=null; q.hid=null; } state.hunt.say="Got you, "+q.name+"!"; state.hunt.sayT=1.4; sfx("meow"); burst(q.x,q.y-50,22,["#ff5c8a","#ffc94d","#ffffff"]); }
function person(x,y,P,face,run,sq){
  var L=Math.sin(run)*9, long=P[0]==="ribbon"||P[0]==="flower"; ctx.save(); ctx.translate(x,y); ctx.scale(face*(1+(sq||0)*0.6),1-(sq||0)); ctx.lineCap="round";
  ctx.strokeStyle=P[3]; ctx.lineWidth=12; ctx.beginPath(); ctx.moveTo(-7,-30); ctx.lineTo(-8-L,-6); ctx.moveTo(7,-30); ctx.lineTo(8+L,-6); ctx.stroke(); ctx.fillStyle="#3b2740"; [-8-L,8+L].forEach(function(f){ ctx.beginPath(); ctx.ellipse(f+3,-4,10,5,0,0,6.283); ctx.fill(); });
  if(long){ ctx.fillStyle=P[1]; ctx.beginPath(); ctx.ellipse(-3,-68,25,33,0,0,6.283); ctx.fill(); }
  ctx.strokeStyle="#f5c9a0"; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(-14,-50); ctx.lineTo(-20+L*0.5,-32); ctx.moveTo(14,-50); ctx.lineTo(20-L*0.5,-32); ctx.stroke();
  ctx.fillStyle=P[2]; ctx.beginPath(); ctx.moveTo(-12,-58); ctx.lineTo(12,-58); ctx.lineTo(long?21:16,-25); ctx.lineTo(long?-21:-16,-25); ctx.closePath(); ctx.fill(); if(long){ ctx.fillStyle=P[3]; ctx.fillRect(-20,-32,40,8); }
  ctx.fillStyle="#f8d1aa"; ctx.beginPath(); ctx.arc(0,-76,20,0,6.283); ctx.fill(); ctx.fillStyle="rgba(255,120,140,.5)"; ctx.beginPath(); ctx.arc(-9,-69,4,0,6.283); ctx.arc(14,-69,4,0,6.283); ctx.fill();
  ctx.fillStyle=P[1]; ctx.beginPath(); if(P[0]==="curly") [[-15,-86,10],[-5,-94,11],[8,-94,11],[17,-86,8]].forEach(function(c){ ctx.moveTo(c[0]+c[2],c[1]); ctx.arc(c[0],c[1],c[2],0,6.283); }); else { ctx.arc(0,-79,21,Math.PI*0.97,Math.PI*2.03); ctx.quadraticCurveTo(6,-90,-21,-76); } ctx.fill();
  ctx.fillStyle="#26324a"; ctx.beginPath(); ctx.arc(-3,-76,2.8,0,6.283); ctx.arc(11,-76,2.8,0,6.283); ctx.fill(); ctx.strokeStyle="#26324a"; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(4,-70,6,0.3,2.84); ctx.stroke(); ctx.restore();
}
function box(x,y,w,h,r,c){ ctx.fillStyle=c; rr(x,y,w,h,r); ctx.fill(); }
var SPOT={
 sofa:function(){ box(-68,-78,136,60,20,"#b8405e"); box(-60,-46,120,32,12,"#d9597a"); box(-78,-56,28,48,13,"#a33552"); box(50,-56,28,48,13,"#a33552"); ctx.fillStyle="#5a2a1c"; ctx.fillRect(-62,-10,10,10); ctx.fillRect(52,-10,10,10); },
 box:function(){ box(-42,-70,84,70,4,"#d29a5c"); box(-48,-82,96,18,4,"#b87e42"); ctx.fillStyle="#f0cf9a"; ctx.fillRect(-7,-82,14,82); },
 plant:function(){ ctx.fillStyle="#3f9a55"; for(var i=-3;i<4;i++){ ctx.save(); ctx.translate(0,-38); ctx.rotate(i*0.36); ctx.beginPath(); ctx.ellipse(0,-36,14,42,0,0,6.283); ctx.fill(); ctx.restore(); ctx.fillStyle=i%2?"#3f9a55":"#5cb872"; } ctx.fillStyle="#c9673e"; ctx.beginPath(); ctx.moveTo(-32,-42); ctx.lineTo(32,-42); ctx.lineTo(24,0); ctx.lineTo(-24,0); ctx.fill(); box(-37,-48,74,13,4,"#dd7f52"); },
 curtain:function(){ box(-60,-190,120,9,4,"#8a5a30"); [-46,-23,0,23,46].forEach(function(x,i){ box(x-13,-182,26,181,9,i%2?"#4f7fd0":"#6b99e2"); }); },
 basket:function(){ ["#ff8fb0","#7be0cf","#ffd94d"].forEach(function(c,i){ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(-24+i*24,-62,22,0,6.283); ctx.fill(); }); ctx.fillStyle="#e2bf86"; ctx.beginPath(); ctx.moveTo(-54,-60); ctx.lineTo(54,-60); ctx.lineTo(42,0); ctx.lineTo(-42,0); ctx.fill(); ctx.strokeStyle="#b98f52"; ctx.lineWidth=4; for(var i=-3;i<4;i++){ ctx.beginPath(); ctx.moveTo(i*15,-56); ctx.lineTo(i*12,-4); ctx.stroke(); } },
 wardrobe:function(){ box(-46,-128,92,128,6,"#8a5530"); box(-39,-119,37,108,4,"#a66c41"); box(2,-119,37,108,4,"#a66c41"); ctx.fillStyle="#ffd94d"; ctx.beginPath(); ctx.arc(-8,-62,4,0,6.283); ctx.arc(8,-62,4,0,6.283); ctx.fill(); },
 bed:function(){ box(-72,-86,14,86,5,"#8a5530"); box(58,-58,14,58,5,"#8a5530"); box(-60,-56,120,44,10,"#fff6e3"); box(-32,-60,94,50,10,"#8f6df0"); [-10,18,44].forEach(function(x){ daisy(ctx,x,-34,11); }); },
 chest:function(){ box(-48,-46,96,46,5,"#a0632f"); box(-52,-76,104,36,16,"#c27f42"); ctx.fillStyle="#ffc94d"; ctx.fillRect(-10,-52,20,20); ctx.fillRect(-40,-76,8,76); ctx.fillRect(32,-76,8,76); },
 tent:function(){ ctx.fillStyle="#ffb347"; ctx.beginPath(); ctx.moveTo(-62,0); ctx.lineTo(0,-118); ctx.lineTo(62,0); ctx.fill(); ctx.fillStyle="#fff1cd"; [-1,1].forEach(function(s){ ctx.beginPath(); ctx.moveTo(s*40,0); ctx.lineTo(0,-118); ctx.lineTo(s*22,0); ctx.fill(); }); ctx.fillStyle="#7a3f20"; ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(0,-66); ctx.lineTo(15,0); ctx.fill(); },
 toys:function(){ ctx.fillStyle="#a67a52"; ctx.beginPath(); ctx.arc(-16,-68,20,0,6.283); ctx.arc(-31,-84,8,0,6.283); ctx.arc(-1,-84,8,0,6.283); ctx.fill(); ctx.fillStyle="#ff5c5c"; ctx.beginPath(); ctx.arc(27,-64,18,0,6.283); ctx.fill(); box(-52,-56,104,56,8,"#2f9be8"); drawStar(0,-28,17,0,"#ffd94d"); }
};
function drawHunt(){
  var h=state.hunt, sc=VIEW_W/HW, oy=(VIEW_H-540*sc)/2; ctx.fillStyle="#2b2147"; ctx.fillRect(0,0,VIEW_W,VIEW_H); ctx.save(); ctx.translate(0,oy); ctx.scale(sc,sc); ctx.beginPath(); ctx.rect(0,0,HW,540); ctx.clip();
  ctx.fillStyle="#f3c98b"; ctx.fillRect(0,0,HW,470); ctx.fillStyle="#edbd7a"; for(var i=0;i<13;i++) ctx.fillRect(i*80,0,40,470);
  box(425,232,150,110,10,"#fff6e3"); box(435,242,130,90,6,"#2f3f7d"); ctx.fillStyle="#fff1cd"; ctx.beginPath(); ctx.arc(530,270,15,0,6.283); ctx.fill(); ctx.fillStyle="#fff6e3"; ctx.fillRect(497,242,7,90); ctx.fillRect(435,284,130,6);
  ctx.fillStyle="#9c5f38"; ctx.fillRect(0,462,HW,78); ctx.fillStyle="#b87346"; ctx.fillRect(0,462,HW,11); ctx.fillStyle="#87502d"; for(i=0;i<9;i++) ctx.fillRect(i*125+40,473,3,67);
  ctx.fillStyle="rgba(217,89,107,.8)"; ctx.beginPath(); ctx.ellipse(500,506,250,20,0,0,6.283); ctx.fill();
  SHELVES.forEach(function(s){ box(s[0],s[1],s[2],20,6,"#9c5f38"); ctx.fillStyle="#c98250"; ctx.fillRect(s[0],s[1],s[2],7); });
  h.spots.forEach(function(s){ ctx.save(); ctx.translate(s.x+(s.wig?Math.sin(h.time*42)*4:0),s.y); SPOT[s.type](); ctx.restore(); });
  h.ps.forEach(function(p){ if(p.caught||p.hid||p.cat) return; person(p.x,p.y,p.person,p.face,p.run,p.sq); tag(p.name,p.x,p.y-116,PCOL[p.i]); });
  var c=h.ps[h.cat], hop=c.g&&Math.abs(c.vx)>20?Math.abs(Math.sin(c.run))*6:0; drawLook(c.look,c.x,c.y-hop,92,c.face,c.sq); tag(c.name+" the cat",c.x,c.y-(skinHat(c.look)?128:112),PCOL[h.cat]);
  if(h.phase==="hide"){ ctx.save(); ctx.translate(c.x+c.face*14,c.y-65); box(-28,-9,56,18,8,"#7a3bd1"); ctx.restore(); }
  if(net.on) h.ps.forEach(function(p){ if(p.me&&p.hid) tag("You are hidden",p.hid.x,p.hid.y-(p.hid.type==="curtain"?206:142),"#1d7f50"); });
  if(h.sayT>0){ tag(h.say,c.x,c.y-150,"#26324a"); }
  state.particles.forEach(function(q){ ctx.globalAlpha=clamp(1-q.t/q.life,0,1); ctx.fillStyle=q.color; ctx.beginPath(); ctx.arc(q.x,q.y,q.r,0,6.283); ctx.fill(); }); ctx.globalAlpha=1;
  h.ps.filter(function(p){ return p.caught; }).forEach(function(p,k){ ctx.save(); ctx.translate(960-k*56,532); ctx.scale(0.55,0.55); person(0,0,p.person,1,0,0); ctx.restore(); });
  if(h.phase!=="end"){ ctx.font="800 54px 'Baloo 2',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.lineWidth=11; ctx.lineJoin="round"; ctx.strokeStyle="#3b2740"; ctx.fillStyle=h.phase==="hide"?"#ffd94d":"#fff"; var m=(h.phase==="hide"?"Hide! ":"")+Math.ceil(h.t); ctx.strokeText(m,170,70); ctx.fillText(m,170,70); }
  if(net.on&&c.me&&h.phase==="hide"){ ctx.fillStyle="#1c1433"; ctx.fillRect(0,0,HW,540); ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.font="800 50px 'Baloo 2',sans-serif"; ctx.fillText("Eyes closed!",500,220); ctx.font="800 30px 'Baloo 2',sans-serif"; ctx.fillText("Your friends are hiding...",500,280); ctx.font="800 90px 'Baloo 2',sans-serif"; ctx.fillStyle="#ffd94d"; ctx.fillText(Math.max(0,Math.ceil(h.t)),500,370); }
  ctx.restore();
  if(state.paused){ ctx.fillStyle="rgba(24,34,58,.55)"; ctx.fillRect(0,0,VIEW_W,VIEW_H); ctx.fillStyle="#fff"; ctx.font="800 44px 'Baloo 2',sans-serif"; ctx.textAlign="center"; ctx.fillText("Paused",VIEW_W/2,VIEW_H/2); }
}
function skinHat(l){ return ["king","queen","santa","french","guard","wild","robot"].indexOf(l)>=0; }
