/* ============================== cat bosses (player level 10) ============================== */
function makeCatBoss(th){ state.items=[]; state.waves=[]; state.catShots=[]; state.platforms=[{x:210,y:GROUND_Y-120,w:170,h:22,hue:0.3},{x:930,y:GROUND_Y-120,w:170,h:22,hue:0.6}]; state.goalX=9000;
  state.boss={ type:"cat", x:980, y:GROUND_Y, vx:0, vy:0, face:-1, s:"walk", t:2.2, n:0, bops:0, pop:0, spin:0 }; }
function bopCat(p){ var b=state.boss,th=b.def||state.theme; if(b.s==="done"||b.y<GROUND_Y-6) return; p.vy=-760; p.grounded=false; b.pop=0.45; if(p===player) p.invuln=Math.max(p.invuln,1.2); else p.safe=1.2; sfx("spring");
  if(b.s!=="tired"){ toast("Wait until he sits down!",1300); return; }
  b.bops++; state.collected++; state.score+=200; if(p===player&&b.bops<th.hp&&strBop()){ b.bops++; state.collected++; toast("SUPER STRONG!",900); } sfx("meowHigh"); burst(b.x,GROUND_Y-120,24,["#ffc94d","#ff5c8a","#ffffff"]); updateHUD(); b.s="walk"; b.t=1.8; b.n=0; b.back=0.8;
  if(b.bops>=th.hp){ b.s="done"; b.t=1.3; state.waves=[]; state.catShots=[]; toast(th.name+": Purr... you win!",2200); sfx("purr"); } else toast("BOP! "+b.bops+" of "+th.hp,1500); }
function updateCatBoss(dt){
  var b=state.boss, th=b.def||state.theme, sp=D().speed*(1+b.bops*0.08), px=player.x+48, feet=player.y+98, dx=px-b.x; b.t-=dt; b.pop=Math.max(0,b.pop-dt);
  if(b.s==="done"){ if(state.theme.arena&&b.t<=0&&!state.won) winLevel(); return; }
  if(b.def&&!state.theme.prison&&Math.abs(dx)>760) return;
  var LO=b.min||70, HI=b.max||state.worldW-70;
  if(b.s==="walk"){ b.face=dx<0?-1:1; b.back=Math.max(0,(b.back||0)-dt); if(b.back>0) b.x-=b.face*330*dt; else if(Math.abs(dx)>190) b.x+=b.face*80*sp*dt; if(b.t<=0){ b.move=th.moves[(b.n+b.bops)%th.moves.length]; b.s="tell"; b.t=Math.max(0.42,0.8/sp); b.face=dx<0?-1:1; beep(520,760,0.2,"square",0.05); } }
  else if(b.s==="tell"){ if(b.t<=0){ b.s=b.move; if(b.move==="dash"){ b.t=0.95; sfx("scratch"); } if(b.move==="slam"){ b.vy=-900; b.vx=clamp(dx/1.05,-400,400); b.t=3; sfx("jump"); }
      if(b.move==="notes"){ b.t=1; b.shot=0; } if(b.move==="scratch"){ b.t=0.75; b.shot=0; } } }
  else if(b.s==="dash"){ b.x+=b.face*640*Math.sqrt(sp)*dt; if(b.x<LO||b.x>HI||b.t<=0) rest(); }
  else if(b.s==="slam"){ b.vy+=1700*dt; b.y+=b.vy*dt; b.x+=b.vx*dt; if(b.y>=GROUND_Y){ b.y=GROUND_Y; b.pop=0.4; state.shake=reduced?0:10; beep(110,45,0.4,"triangle",0.2); state.waves.push({x:b.x-50,d:-1},{x:b.x+50,d:1}); rest(); } }
  else if(b.s==="notes"){ if(b.shot<3&&b.t<0.95-b.shot*0.3){ b.shot++; state.catShots.push({x:b.x+b.face*50,y:GROUND_Y-110,vx:b.face*(190+b.shot*75)*Math.sqrt(sp),vy:-420-b.shot*50,b:0}); beep(400+b.shot*130,400+b.shot*130,0.18,"triangle",0.12); } if(b.t<=0) rest(); }
  else if(b.s==="scratch"){ if(b.shot<2&&b.t<0.7-b.shot*0.42){ b.shot++; sfx("scratch"); state.catShots.push({ claw:true, x:b.x+b.face*60, y:GROUND_Y-44, vx:b.face*430*Math.sqrt(sp), vy:0, b:0, t:0 }); } if(b.t<=0) rest(); }
  else if(b.s==="tired"&&b.t<=0){ b.s="walk"; b.t=1; b.n=0; }
  function rest(){ b.n++; if(b.n>=2){ state.catShots=state.catShots.filter(function(q){ return !q.claw; }); b.s="tired"; b.t=Math.max(1.5,3/Math.sqrt(sp)); sfx("meowSoft"); } else { b.s="walk"; b.t=0.8/sp; } }
  b.x=clamp(b.x,LO,HI); dx=px-b.x;
  if(player.vy>60&&Math.abs(dx)<74&&feet>GROUND_Y-158&&feet<GROUND_Y-70&&b.y>GROUND_Y-6) bopCat(player);
  else if(b.s!=="tired"&&b.s!=="done"&&b.pop<=0&&Math.abs(dx)<80&&feet>b.y-95&&player.y<b.y) hurt(dx<0?-1:1,-330,"Oof! Jump over him, then bop him when he sits.");
  state.mates.forEach(function(m){ if(b.s!=="tired"&&b.s!=="done"&&b.pop<=0&&Math.abs(m.x+48-b.x)<76&&m.y+98>b.y-95&&m.y<b.y&&!(m.vy>60&&m.y+98<GROUND_Y-70)) bumpMate(m,m.x+48<b.x?-1:1); });
  state.waves=state.waves.filter(function(w){ w.x+=w.d*350*Math.sqrt(sp)*dt; if(Math.abs(w.x-px)<34&&feet>GROUND_Y-24) hurt(w.d,-300,"Jump over the shockwave!"); state.mates.forEach(function(m){ if(Math.abs(w.x-m.x-48)<34&&m.y+98>GROUND_Y-24) bumpMate(m,w.d); }); return w.x>-40&&w.x<state.worldW+40; });
  state.catShots=state.catShots.filter(function(s){ if(s.claw){ s.t+=dt; if(s.t>1.5) return false; } else s.vy+=900*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; if(s.y>GROUND_Y-18){ s.y=GROUND_Y-18; s.vy=-430; s.b++; } if(Math.hypot(px-s.x,player.y+49-s.y)<50){ hurt(s.vx<0?-1:1,-280,"Dodge the flying things!"); } state.mates.forEach(function(m){ if(Math.hypot(m.x+48-s.x,m.y+49-s.y)<50) bumpMate(m,s.vx<0?-1:1); }); return s.b<4&&s.x>-40&&s.x<state.worldW+40; });
}
function drawCatBoss(){
  var b=state.boss, th=b.def||state.theme, tired=b.s==="tired"||b.s==="done", tell=b.s==="tell", w=150;
  state.waves.forEach(function(v){ /* tumbling sandstones: dark outline so they show on every background */
    for(var i=0;i<3;i++){ var x=v.x-v.d*i*25, r=21-i*4, y=GROUND_Y-r+4-(reduced?0:Math.abs(Math.sin(state.time*13+i))*8); ctx.save(); ctx.translate(x,y); ctx.rotate(state.time*9*v.d+i); ctx.beginPath(); for(var k=0;k<7;k++){ var a=k/7*6.283, q=r*(k%2?1:0.82); ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q); } ctx.closePath(); ctx.fillStyle=i%2?"#e8c07a":"#fff0c2"; ctx.fill(); ctx.strokeStyle="#4a2413"; ctx.lineWidth=5; ctx.lineJoin="round"; ctx.stroke(); ctx.restore(); }
    ctx.fillStyle="#e02f4d"; ctx.font="800 26px 'Baloo 2',sans-serif"; ctx.textAlign="center"; ctx.fillText("!",v.x,GROUND_Y-52); });
  ctx.fillStyle="rgba(30,20,40,.32)"; ctx.beginPath(); ctx.ellipse(b.x,GROUND_Y+14,70,11,0,0,6.283); ctx.fill();
  drawLook(th.skin,b.x+(tell&&!reduced?Math.sin(state.time*50)*4:0),b.y+(b.s==="walk"&&!reduced?-Math.abs(Math.sin(state.time*8))*5:0),w,b.face,(tired?0.24:tell?0.14:0)+b.pop*0.4);
  state.catShots.forEach(function(s){ if(s.claw){ ctx.lineCap="round"; for(var c=0;c<3;c++){ ctx.strokeStyle=c===1?"#ffffff":"#ffd94d"; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(s.x-Math.sign(s.vx)*(18+c*15),s.y,31,s.vx>0?-0.9:2.24,s.vx>0?0.9:4.04); ctx.stroke(); } return; } if(th.skin==="king"){ ctx.fillStyle="#b97a12"; ctx.beginPath(); ctx.arc(s.x,s.y,18,0,6.283); ctx.fill(); ctx.fillStyle="#ffd34d"; ctx.beginPath(); ctx.arc(s.x,s.y,14,0,6.283); ctx.fill(); drawPaw(s.x,s.y,9,"#b97a12"); } else { ctx.save(); ctx.lineCap="round"; note(ctx,s.x-8,s.y+12,0.8,"#ffd94d"); ctx.restore(); } });
  var top=b.y-(skinHat(th.skin)?212:tired?165:190), msg=pow().robot&&b.s==="walk"?"Next: "+(MOVES[th.moves[(b.n+b.bops)%th.moves.length]]||"?")+"!":b.s==="done"?"Purrr...":tired?"So tired...":tell?"!!!":th.line; tag(msg,b.x,top,tell?"#e02f4d":"#26324a");
  for(var i=0;i<th.hp;i++) drawHeartAt(b.x-(th.hp-1)*13+i*26,top-28,0.6,i<th.hp-b.bops?"#ff5c8a":"rgba(255,255,255,.35)");
  if(b.s==="tired"){ var y=top-52+Math.sin(state.time*8)*6; ctx.fillStyle="#ffd94d"; ctx.beginPath(); ctx.moveTo(b.x-20,y-22); ctx.lineTo(b.x+20,y-22); ctx.lineTo(b.x,y); ctx.fill(); }
}
