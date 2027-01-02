/* ============================== every cat has a power ==============================
   h hearts, fast, life extra life, dj double jump, pets, act = the POWER button: [name, kind, seconds, rest] */
var POW={
 daisy:{ t:"No power. Just lovely." },
 super:{ t:"Fly for 3 seconds", act:["Fly","fly",3,8] },
 twins:{ t:"Your twin attacks, and you are fast", fast:1, pets:[["twins",1,62]] },
 candy:{ t:"Candy rain and sugar rush for 5 seconds", act:["Candy","candy",5,10] },
 santa:{ t:"Ride the sleigh for 10 seconds", act:["Sleigh","sleigh",10,14] },
 furry:{ t:"Fast, plus an extra life", fast:1, life:1 },
 curly:{ t:"2 cats beside you and 2 more hearts", h:2, pets:[["c:#ffb060",1,54],["c:#9aa3b8",1,54]] },
 ribbon:{ t:"Pulls all cats and treats to you", magnet:1 },
 ninja:{ t:"Faster, plus an extra heart", fast:1.15, h:1 },
 flower:{ t:"Fly for 5 seconds", act:["Fly","fly",5,9] },
 captain:{ t:"Invincible for 3 seconds", act:["Shield","shield",3,8] },
 remaster:{ t:"Extra life and fast", fast:1, life:1 },
 angel:{ t:"Wings! Glide always, fly for 6 seconds", glide:1, act:["Wings","fly",6,8] },
 french:{ t:"Double jump and 3 more hearts", dj:1, h:3 },
 hamster:{ t:"Fast, with an extra hamster", fast:1, pets:[["hamster",1,54]] },
 fat:{ t:"Stomps on anything", stomp:1 },
 evil:{ t:"Eats anything. 3 cats can give you their heart", sac:3, pets:[["c:#8f6fb0",2,44],["c:#8f6fb0",2,44],["c:#8f6fb0",2,44]], act:["Eat","eat",0.3,2] },
 queen:{ t:"5 cats attack anything", pets:[["c:#ffb060",1,48],["c:#c9a6f5",1,48],["c:#9be8c8",1,48],["c:#ffc0c0",1,48],["c:#9aa3b8",1,48]] },
 piano:{ t:"Plays music that hits everything", act:["Music","song",3,7] },
 muscle:{ t:"2x strength and 4 more hearts", h:4, str:1 },
 king:{ t:"Queen Daisy, 10 guard cats and a scratch sword", guard:10, pets:[["queen",1,66]].concat(Array.from({length:10},function(_,i){ return [FRIENDS[i%6][1],3,36]; }).map(function(p){ return ["c:"+p[0],p[1],p[2]]; })), act:["Sword","slash",0.3,1.3] },
 blaster:{ t:"A toy blaster that shoots soft foam darts", act:["Blast","dart",2.6,3] },
 robot:{ t:"Knows the next move, and dodges a bump every 5 seconds", robot:1 },
 hyper:{ t:"1.5x faster, with a scratch 1.5x stronger", fast:1.2, str:1.5, act:["Scratch","slash",0.3,1.1] },
 wild:{ t:"1.5x faster, a scratch 2x stronger, and eats 1 treat when low", fast:1.2, str:2, treat:1, act:["Scratch","slash",0.3,1.1] },
 pres:{ t:"King Kat and Queen Daisy fight for you", pets:[["king",1,70],["queen",1,66]] }
};
function strX(){ var s=pow().str; return s===1?2:s||1; }
var strN=0; function strBop(){ var x=strX(); if(x>=2) return true; if(x>1) return ++strN%2===0; return false; } /* 1.5x strength: every second bop counts twice */
function robotDodge(){ var w=state.pw; if(!pow().robot||!w||w.dodge>0) return false; w.dodge=5; player.invuln=0.9; if(player.grounded){ player.vy=-430; player.grounded=false; } sfx("spring"); beep(900,1400,0.1,"square",0.05); toast("Beep! I knew that move.",1100); return true; }
function pow(){ return POW[save.skin]||POW.daisy; }
function flying(){ var w=state.pw; return w&&w.t>0&&(w.k==="fly"||w.k==="sleigh"); }
function initPower(){ admStart(); var p=pow(); if(state.maxHearts) state.maxHearts=state.hearts=state.maxHearts+(p.h||0); state.pw={ t:0, cd:0, k:"", dj:false, lives:p.life||0, treat:p.treat||0, dodge:0, darts:[], sac:p.sac||0, guard:p.guard||0, dmg:0, fx:0, pulse:0, candy:[], fall:0, pets:(p.pets||[]).map(function(q,i){ return { look:q[0], k:q[1], w:q[2], x:70-i*26, y:GROUND_Y, cd:0.5+i*0.3, go:0, gx:0, gy:0, f:1 }; }) }; powerUI(); }
function powerUI(){ var b=$("btnPower"), a=pow().act, w=state.pw; if(!b) return; b.hidden=!a; b.title=a?"Key E":""; if(!a||!w) return; var tot=a[2]+a[3], on=w.t>0; b.classList.toggle("on",on); b.disabled=!on&&w.cd>0; b.style.setProperty("--f",Math.round((on?w.t/a[2]:1-w.cd/tot)*100)+"%"); var s=on?a[0]+" "+Math.ceil(w.t):w.cd>0?String(Math.ceil(w.cd)):a[0]; if(b.textContent!==s) b.textContent=s; }
/* everything that can bump you, with a way to remove it */
function threats(){ var l=[]; A.boss.forEach(function(b){ if(!b.done&&b.pop<=0) l.push({ x:b.x, y:b.y-50, kill:function(){ bopSpawn(b); } }); }); ["hazards","shots","catShots"].forEach(function(n){ (state[n]||[]).forEach(function(o){ l.push({ x:o.x, y:o.y, kill:function(){ state[n]=state[n].filter(function(q){ return q!==o; }); } }); }); });
  (state.waves||[]).forEach(function(o){ l.push({ x:o.x, y:GROUND_Y-16, kill:function(){ state.waves=state.waves.filter(function(q){ return q!==o; }); } }); }); state.tangles.forEach(function(o){ if(!o.gone) l.push({ x:o.x, y:GROUND_Y-22, kill:function(){ o.gone=true; } }); });
  if(state.theme.custom) state.spikes.forEach(function(x){ l.push({ x:x, y:GROUND_Y-14, kill:function(){ state.spikes=state.spikes.filter(function(q){ return q!==x; }); } }); }); (state.gifts||[]).forEach(function(o){ if(o.bad) l.push({ x:o.x, y:o.y, kill:function(){ state.gifts=state.gifts.filter(function(q){ return q!==o; }); } }); }); return l; }
function zap(x,y,r,one){ var n=0; threats().filter(function(t){ return Math.hypot(t.x-x,t.y-y)<r; }).sort(function(a,b){ return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y); }).slice(0,one?1:99).forEach(function(t){ t.kill(); n++; state.score+=25; burst(t.x,t.y,12,["#ffd94d","#ffffff","#ff8fb0"]); }); if(n) sfx("scratch"); return n; }
function bossNear(r){ var b=state.boss; return b&&["cat","vacuum","blackcat"].indexOf(b.type)>=0&&!b.befriended&&b.s!=="done"&&Math.abs(b.x-player.x-48)<r; }
function bossDmg(v){ var b=state.boss, w=state.pw; if(!bossNear(900)||state.won) return; w.dmg+=v*strX(); b.pop=Math.max(b.pop||0,0.15); if(w.dmg>=1){ w.dmg=0; if(b.type!=="blackcat") b.s="tired"; if(b.type==="cat") b.y=GROUND_Y; bopBoss({ x:b.x-48, y:GROUND_Y-98-105, vy:200 }); } }
function usePower(){ var a=A.fz>Date.now()?null:pow().act, w=state.pw, px=player.x+48, py=player.y+50; if(!a||!w||!state.playing||state.paused||state.won||state.lost||state.hunt||state.war||w.cd>0) return; w.k=a[1]; w.t=a[2]; w.cd=a[2]+a[3]; w.pulse=0;
  if(w.k==="fly"||w.k==="sleigh"){ player.vy=-520; player.ride=null; sfx("spring"); toast("Tap jump to fly higher!",1500); } if(w.k==="shield") sfx("win"); if(w.k==="candy") sfx("coin");
  if(w.k==="slash"){ w.fx=0.3; beep(1400,300,0.15,"sawtooth",0.06); zap(px+player.face*80,py,165); if(bossNear(210)) bossDmg(0.4); }
  if(w.k==="eat"){ w.fx=0.35; var n=zap(px+player.face*50,py+10,190,true), b=bossNear(170); if(b) bossDmg(0.4); if(n||b){ sfx("collect"); if(state.maxHearts&&state.hearts<state.maxHearts){ state.hearts++; updateHUD(); } toast("Nom nom nom!",900); } else { w.cd=0.5; toast("Nothing to eat here",900); } } powerUI(); }
function powerAir(){ var w=state.pw; if(!w) return; if(player.grounded) w.dj=false; if(player.jumpBuffer>0&&!player.grounded&&!state.won){ if(flying()){ player.vy=-430; player.jumpBuffer=0; sfx("jump"); } else if(pow().dj&&!w.dj){ w.dj=true; player.vy=-state.theme.jump*0.95; player.jumpBuffer=0; sfx("jump"); burst(player.x+48,player.y+96,8,["#ffffff","#cfe4ff"]); } } w.fall=player.grounded?w.fall:player.vy; }
function airG(){ return (evOn("alien")?0.55:1)*(flying()?0.4:pow().glide&&player.vy>0?0.4:1); }
function powerTick(dt){ var w=state.pw, p=pow(), cx=player.x+48, cy=player.y+50; if(!w) return; w.fx=Math.max(0,w.fx-dt); w.dodge=Math.max(0,w.dodge-dt); if(w.treat>0&&state.maxHearts>1&&state.hearts===1&&!state.won){ w.treat--; state.hearts++; updateHUD(); sfx("collect"); toast("Yum! The wild cat ate a treat. +1 heart",1700); }
  w.darts=w.darts.filter(function(q){ q.x+=q.v*dt; q.t-=dt; if(q.t<=0) return false; if(zap(q.x,q.y,44,true)) return false; if(bossNear(1200)&&Math.abs(q.x-state.boss.x)<62&&q.y>state.boss.y-150){ bossDmg(0.13); burst(q.x,q.y,5,["#ff9a4d","#fff"]); return false; } return true; }); w.cd=Math.max(0,w.cd-dt); var was=w.t; w.t=Math.max(0,w.t-dt);
  if(w.t>0){ if(w.k==="sleigh"||w.k==="shield") player.invuln=Math.max(player.invuln,0.12); if(flying()) player.y=Math.max(player.y,6);
    w.pulse-=dt; if(w.k==="song"&&w.pulse<=0){ w.pulse=0.45; w.ring=0.001; zap(cx,cy,285); if(bossNear(340)) bossDmg(0.24); var q=[523,659,784,1047][Math.floor(Math.random()*4)]; beep(q,q,0.25,"triangle",0.13); }
    if(w.k==="dart"&&w.pulse<=0){ w.pulse=0.24; w.darts.push({ x:cx+player.face*58, y:player.y+66, v:player.face*820, t:1 }); beep(700,260,0.07,"triangle",0.09); }
    if(w.k==="candy"&&w.pulse<=0){ w.pulse=0.07; w.candy.push({ x:state.camX+Math.random()*VIEW_W, y:-20, vy:420+Math.random()*160, c:["#ff6fa0","#7be0cf","#ffd94d","#b78bea"][Math.floor(Math.random()*4)], r:Math.random()*6 }); } } else if(was>0&&(w.k==="sleigh"||w.k==="fly")) player.invuln=Math.max(player.invuln,0.8);
  w.candy=w.candy.filter(function(c){ c.y+=c.vy*dt; c.r+=dt*6; if(c.y>GROUND_Y){ return false; } if(zap(c.x,c.y,42,true)) return false; if(bossNear(900)&&Math.abs(c.x-state.boss.x)<60&&c.y>GROUND_Y-130){ bossDmg(0.05); return false; } return true; }); if(w.ring) w.ring=w.ring>0.45?0:w.ring+dt;
  if(p.stomp&&!player.grounded&&player.vy>60) { if(zap(cx,player.y+98,82,true)) player.vy=-560; } if(p.stomp&&player.grounded&&w.fall>420){ w.fall=0; state.shake=reduced?0:7; beep(110,50,0.2,"triangle",0.16); zap(cx,player.y+90,135); if(bossNear(180)) bossDmg(0.34); }
  if(p.magnet) state.items.forEach(function(it){ if(it.got||it.hidden) return; var dx=cx-it.x, dy=cy-it.baseY, d=Math.hypot(dx,dy), cat=(it.kind||state.theme.collect)==="friend"; if(d<(cat?900:270)&&d>1){ var s=Math.min(d,(cat?300:420)*dt); it.x+=dx/d*s; it.baseY+=dy/d*s; } });
  w.pets.forEach(function(q,i){ q.cd-=dt; q.go=Math.max(0,q.go-dt); var row=q.k===3?i-1:i, tx=cx-player.face*((q.k===3?46:62)+row*(q.k===3?19:44)), ty=player.y+98; if(q.go>0){ tx=q.gx; ty=q.gy; } var k=Math.min(1,dt*(q.go>0?16:7)); q.vx=tx-q.x; if(Math.abs(q.vx)>700){ q.x=tx; q.y=ty; } q.x+=(tx-q.x)*k; q.y+=(ty-q.y)*k; if(Math.abs(q.vx)>6) q.f=q.vx<0?-1:1;
    if(q.k===1&&q.cd<=0&&!state.won){ var t=threats().filter(function(h){ return Math.hypot(h.x-cx,h.y-cy)<300; }).sort(function(a,b){ return Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy); })[0]; if(t){ q.cd=1.5; q.go=0.28; q.gx=t.x; q.gy=t.y+26; zap(t.x,t.y,6,true); } else if(bossNear(320)){ q.cd=1.5; q.go=0.3; q.gx=state.boss.x; q.gy=GROUND_Y-20; bossDmg(0.13); } else q.cd=0.1; } });
  powerUI(); }
function guardHit(){ var w=state.pw; if(!w||w.guard<1) return false; w.guard--; var i=w.pets.map(function(q){ return q.k; }).lastIndexOf(3); if(i>=0){ burst(w.pets[i].x,w.pets[i].y-20,14,["#ffffff","#ffd94d"]); w.pets.splice(i,1); } player.invuln=1.1; sfx("meow"); toast("A guard cat protected you! "+w.guard+" left",1300); return true; }
function secondLife(){ var w=state.pw; if(!w) return false; if(w.lives>0){ w.lives--; state.hearts=state.maxHearts; toast("Extra life! Keep going!",1800); } else if(w.sac>0){ w.sac--; w.pets.pop(); state.hearts=Math.min(2,state.maxHearts); toast("A cat gave you its heart and went home. "+w.sac+" left",2000); } else return false; player.invuln=2.5; sfx("win"); burst(player.x+48,player.y+40,26,["#ff5c8a","#ffd94d","#ffffff"]); updateHUD(); return true; }
function drawPets(){ var w=state.pw; if(!w) return; w.pets.forEach(function(q){ var hop=Math.abs(q.vx||0)>5&&!reduced?Math.abs(Math.sin(state.time*12+q.x*0.03))*6:0; drawLook(q.look,q.x,q.y-hop,q.w,q.f); }); }
function drawPower(){ var w=state.pw, cx=player.x+48, y=player.y; if(!w) return; 
  if(w.t>0&&w.k==="shield"){ ctx.fillStyle="rgba(120,220,255,.3)"; ctx.strokeStyle="#ffffff"; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(cx,y+46,72,0,6.283); ctx.fill(); ctx.stroke(); }
  if(w.t>0&&w.k==="sleigh"){ ctx.save(); ctx.translate(cx,y+92); ctx.scale(player.face,1); ctx.lineCap="round"; ctx.strokeStyle="#7a1624"; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-64,34); ctx.lineTo(62,34); ctx.quadraticCurveTo(90,32,84,10); ctx.moveTo(-40,18); ctx.lineTo(-40,34); ctx.moveTo(38,18); ctx.lineTo(38,34); ctx.stroke(); ctx.fillStyle="#d6293f"; ctx.beginPath(); ctx.moveTo(-76,-38); ctx.quadraticCurveTo(-58,-8,0,-10); ctx.quadraticCurveTo(50,-12,66,-34); ctx.quadraticCurveTo(76,20,40,22); ctx.lineTo(-48,22); ctx.quadraticCurveTo(-76,18,-76,-38); ctx.fill(); ctx.strokeStyle="#ffd34d"; ctx.lineWidth=5; ctx.stroke(); ctx.fillStyle="#2c7a50"; ctx.beginPath(); ctx.ellipse(-56,-36,24,26,0,0,6.283); ctx.fill(); ctx.restore(); }
  if(w.t>0&&w.k==="fly"&&pow().glide!==1){ ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=4; ctx.lineCap="round"; for(var i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(cx-player.face*(56+i*8),y+24+i*26); ctx.lineTo(cx-player.face*(92+i*14),y+26+i*26); ctx.stroke(); } }
  if(w.ring){ ctx.globalAlpha=1-w.ring/0.46; ctx.strokeStyle="#ffd94d"; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(cx,y+50,w.ring/0.45*285,0,6.283); ctx.stroke(); ctx.lineCap="round"; for(i=0;i<6;i++){ var a=i*1.047+state.time; note(ctx,cx+Math.cos(a)*w.ring/0.45*240,y+50+Math.sin(a)*w.ring/0.45*200,0.7,["#ff6fa0","#6fe3ff","#ffd94d"][i%3]); } ctx.globalAlpha=1; }
  if(w.fx>0&&w.k==="slash"){ ctx.save(); ctx.translate(cx,y+46); ctx.scale(player.face,1); ctx.lineCap="round"; for(i=0;i<3;i++){ ctx.strokeStyle=i===1?"#ffd34d":"#ffffff"; ctx.lineWidth=12-i*2; ctx.globalAlpha=w.fx/0.3; ctx.beginPath(); ctx.arc(10+i*12,0,96+i*14,-1.1+(0.3-w.fx)*3,0.1+(0.3-w.fx)*3); ctx.stroke(); } ctx.restore(); ctx.globalAlpha=1; }
  if(w.fx>0&&w.k==="eat"){ ctx.save(); ctx.translate(cx+player.face*66,y+38); var o=w.fx/0.35*26; ctx.fillStyle="#fff"; ctx.strokeStyle="#3a0a18"; ctx.lineWidth=4; [-1,1].forEach(function(s){ ctx.beginPath(); for(var j=-2;j<=2;j++){ ctx.moveTo(j*13-7,s*(o+18)); ctx.lineTo(j*13,s*o); ctx.lineTo(j*13+7,s*(o+18)); } ctx.stroke(); ctx.fill(); }); ctx.restore(); }
  w.darts.forEach(function(q){ var f=q.v>0?1:-1; box(f>0?q.x-26:q.x,q.y-5,26,10,4,"#ff9a4d"); box(f>0?q.x-2:q.x-8,q.y-7,10,14,5,"#2f86d9"); });
  if(pow().robot&&!state.won){ [].concat(state.hazards||[],state.shots||[],state.catShots||[]).slice(0,24).forEach(function(o){ var vx=o.vx||0, vy=o.vy||0; if(Math.abs(vx)+Math.abs(vy)<5) return; var k=o.claw?0:state.catShots&&state.catShots.indexOf(o)>=0?900:0; ctx.fillStyle="rgba(79,240,255,.8)"; for(var i=1;i<6;i++){ var z=i*0.11; ctx.beginPath(); ctx.arc(o.x+vx*z,Math.min(GROUND_Y-6,o.y+vy*z+k*z*z/2),4.5-i*0.5,0,6.283); ctx.fill(); } }); ctx.fillStyle=w.dodge>0?"#8a93a8":"#4ff0ff"; ctx.beginPath(); ctx.arc(cx+52,y+4,7,0,6.283); ctx.fill(); }
  w.candy.forEach(function(c){ ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.r); ctx.fillStyle=c.c; ctx.beginPath(); ctx.arc(0,0,10,0,6.283); ctx.moveTo(8,0); ctx.lineTo(20,-8); ctx.lineTo(20,8); ctx.moveTo(-8,0); ctx.lineTo(-20,-8); ctx.lineTo(-20,8); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(-3,-3,3,0,6.283); ctx.fill(); ctx.restore(); }); }
window.addEventListener("keydown",function(e){ if(state.playing&&(e.key==="e"||e.key==="E"||e.key==="x"||e.key==="X")&&!e.repeat) usePower(); });
