/* ============================== special worlds: update ============================== */
function firework(x,y){ state.fw.push({x:x,y:y,t:0,c:["#ffd94d","#ff6fa0","#6fe3ff","#b6ff8a","#ffffff"][Math.floor(Math.random()*5)],n:14+Math.floor(Math.random()*8)}); }
function updateWorld(dt){
  var th=state.theme, d=D(), pcx=player.x+player.w/2, feet=player.y+player.h;
  powerTick(dt); if(state.lost) return; admTick(dt); if(state.lost) return; if(th.rain) updateGifts(dt); if(th.disco) updateParty(dt); if(th.prison) updatePrison(dt); if(th.dim) updateDim(dt); if(state.lost) return;
  if(th.house) updateHouse(dt); if(th.custom) updateCustom(dt); if(state.lost) return; netTick(dt);
  if(th.party){
    state.fwT-=dt; if(state.fwT<=0){ state.fwT=state.won?0.14:1.3; firework(Math.random()*VIEW_W, 60+Math.random()*170); }
    state.fw=state.fw.filter(function(f){ f.t+=dt; return f.t<1.3; });
    if(!state.won){ var s0=Math.ceil(state.clock); state.clock-=dt; var s1=Math.ceil(state.clock); if(s1!==s0 && s1<=10 && s1>0) beep(660,660,0.08,"square",0.04);
      if(state.clock<=0){ if(state.maxHearts) loseLevel("Midnight! Too late","The clock beat you this time. "+state.collected+" of "+state.total+" rockets lit."); else { state.clock=60; toast("Here is one more minute!",2200); } } }
  }
  if(th.sneaky && !state.won){
    var w=state.watch; w.t-=dt;
    if(w.t<=0){ if(w.s==="sleep"){ w.s="warn"; w.t=0.95; beep(420,360,0.3,"sine",0.1); }
      else if(w.s==="warn"){ w.s="look"; w.t=1.7; beep(300,240,0.45,"triangle",0.13); }
      else { w.s="sleep"; w.t=(2.3+Math.random()*1.8)/Math.sqrt(d.speed); } }
    var hid=state.bushes.some(function(b){ return Math.abs(b-pcx)<66 && player.grounded && feet>GROUND_Y-6; });
    if(w.s==="look" && w.t<1.35 && !hid && (Math.abs(player.vx)>60 || !player.grounded)) hurt(-1,-240,"The owl saw you! Freeze when its eyes open.");
  }
  if(th.collect==="friend"||th.custom){
    var h=state.trail, last=h[0]; if(!last||Math.abs(last[0]-pcx)+Math.abs(last[1]-feet)>7){ h.unshift([pcx,feet,player.face]); if(h.length>90) h.pop(); }
  }
  state.tangles.forEach(function(t){
    if(t.gone||state.won) return; var b=player.ride;
    if(b){ if(Math.abs(b.x-t.x)<b.r+t.r-6){ t.gone=true; state.score+=50; sfx("spring"); burst(t.x,GROUND_Y-26,18,["#6b4a8f","#9a78c4","#ffc94d"]); if(!state.smashed){ state.smashed=true; toast("SMASH! Yarn rolls right through tangles!",1900); } updateHUD(); } }
    else if(Math.abs(pcx-t.x)<t.r+28 && feet>GROUND_Y-t.r-8) hurt(pcx<t.x?-1:1,-300,"Tangled! Ride a yarn ball to smash those.");
  });
}
/* level 2: hop on a giant yarn ball and ride it */
function rideBall(b,dt){
  var cx=player.x+player.w/2, feet=player.y+player.h, top=GROUND_Y-b.r*2;
  if(player.ride===b){
    if(player.vy<-200) player.ride=null; /* bumped off */
    else { b.x=cx; b.vx=player.vx; b.rot+=player.vx*dt/b.r; player.y=top-player.h+5; player.vy=0; player.grounded=true;
      if(b.x>state.goalX-230){ player.ride=null; b.cool=1.2; b.x=state.goalX-232; b.vx=0; player.vx=300; player.vy=-420; player.grounded=false; }
      return; }
  }
  b.x=clamp(b.x+b.vx*dt,60,state.goalX-232); b.rot+=b.vx*dt/b.r; b.vx*=Math.pow(0.95,dt*60);
  if(!state.won && !player.ride && b.cool<=0 && ((player.vy>40 && Math.abs(cx-b.x)<b.r+34 && feet>top-4 && feet<top+50) || (feet>GROUND_Y-30 && Math.abs(cx-b.x)<b.r+4))){ /* land on it, or just walk into it */
    player.ride=b; player.x=b.x-player.w/2; player.vy=0; player.grounded=true; b.squash=0.6; sfx("spring");
    if(!state.boinged){ state.boinged=true; toast("You're riding! Run to roll, jump for a SUPER jump!",2600); }
  }
}
/* chapter 2 boss */
function updateVacuum(dt){
  var v=state.boss, pcx=player.x+player.w/2, feet=player.y+player.h, dx=pcx-v.x, sp=D().speed; v.t-=dt; v.pop=Math.max(0,v.pop-dt);
  if(v.befriended) return;
  if(v.s==="drive"){ v.x+=v.dir*105*sp*dt; if(v.x<v.min){ v.x=v.min; v.dir=1; } if(v.x>v.max){ v.x=v.max; v.dir=-1; }
    if(v.t<=0 && Math.abs(dx)<620){ v.s="suck"; v.t=1.7; v.dir=dx<0?-1:1; beep(140,420,0.6,"sawtooth",0.05); } }
  else if(v.s==="suck"){ if(dx*v.dir>0 && Math.abs(dx)<430 && feet>GROUND_Y-210){ player.x-=v.dir*(120+60*sp)*dt; }
    if(Math.floor(v.t*8)!==Math.floor((v.t+dt)*8)) beep(170,190,0.13,"sawtooth",0.025);
    if(v.t<=0){ v.s="tired"; v.t=Math.max(1.5,2.9/sp); beep(400,90,0.5,"triangle",0.1); } }
  else if(v.t<=0){ v.s="drive"; v.t=1.6; }
  if(player.vy>60 && Math.abs(dx)<72 && feet>GROUND_Y-150 && feet<GROUND_Y-70){
    player.vy=-760; player.grounded=false; player.squash=-0.2; v.pop=0.4; sfx("spring");
    if(v.s==="tired" && v.bops<3){ v.bops++; state.collected++; state.score+=150; v.s="drive"; v.t=2; burst(v.x,GROUND_Y-130,20,["#ff5c5c","#ffc94d","#ffffff"]); updateHUD();
      toast(v.bops<3?"BOP! "+v.bops+" of 3":"Vroom is all bopped out!",1700); checkBefriended(); }
    else toast(v.bops>2?"Now find the toy mice!":"The button only works when he is tired!",1500);
  } else if(v.s!=="tired" && v.bops<3 && Math.abs(dx)<84 && feet>GROUND_Y-66) hurt(dx<0?-1:1,-330,"Vroom! Jump over him, bop when he is tired.");
}
/* ============================== special worlds: drawing ============================== */
function drawSky(theme){
  if(theme.party){ state.fw.forEach(function(f){ var p=f.t/1.3, r=(1-Math.pow(1-p,3))*92; ctx.globalAlpha=1-p; ctx.strokeStyle=f.c; ctx.fillStyle=f.c; ctx.lineWidth=3; ctx.lineCap="round";
      for(var i=0;i<f.n;i++){ var a=i/f.n*6.283, x=f.x+Math.cos(a)*r, y=f.y+Math.sin(a)*r+p*p*34; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(a)*r*0.6,f.y+Math.sin(a)*r*0.6+p*p*20); ctx.lineTo(x,y); ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,3.6,0,6.283); ctx.fill(); } ctx.globalAlpha=1; }); }
  if(theme.id==="vacuum"){ ctx.fillStyle="rgba(201,123,92,.16)"; for(var x=-(state.camX*0.3%90);x<VIEW_W;x+=90) ctx.fillRect(x,0,45,VIEW_H); }
}
function drawBackProps(theme,cam){
  if(theme.prison) drawPrison(); if(theme.dim) drawDim(); if(theme.disco) drawParty(cam); if(theme.house) drawHouse(cam); if(theme.custom) drawCustomBack();
  if(theme.xmas) for(var x=230;x<state.goalX;x+=430){ if(x<cam-120||x>cam+VIEW_W+120) continue;
    ctx.fillStyle="#6b4226"; ctx.fillRect(x-9,GROUND_Y-34,18,34);
    [[92,-30,-118],[74,-88,-170],[52,-140,-218]].forEach(function(l,k){ ctx.fillStyle=k%2?"#2c7a50":"#23663f"; ctx.beginPath(); ctx.moveTo(x-l[0],GROUND_Y+l[1]); ctx.quadraticCurveTo(x,GROUND_Y+l[1]+16,x+l[0],GROUND_Y+l[1]); ctx.lineTo(x,GROUND_Y+l[2]); ctx.fill(); });
    for(var i=0;i<9;i++){ var yy=-40-i*17, ww=(9-i)*7; ctx.beginPath(); ctx.arc(x+Math.sin(i*2.4)*ww,GROUND_Y+yy,6,0,6.283); ctx.fillStyle=Math.sin(state.time*4+i*2)>-0.3?["#ff5c5c","#ffd94d","#6fc8ff"][i%3]:"#17462d"; ctx.fill(); }
    drawStar(x,GROUND_Y-224,16,0,"#ffd94d"); }
  state.tangles.forEach(function(t){ if(t.gone) return; ctx.strokeStyle="#4b2f6e"; ctx.lineCap="round"; ctx.lineWidth=11; for(var k=0;k<2;k++){ if(k){ ctx.strokeStyle="#9a78c4"; ctx.lineWidth=5; }
    ctx.beginPath(); for(var a=0;a<12.6;a+=0.12) ctx.lineTo(t.x+Math.cos(a*1.5)*t.r*(0.6+0.4*Math.sin(a*2.5)), GROUND_Y-t.r*0.75+Math.sin(a)*t.r*0.8); ctx.stroke(); }
    ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(t.x-9,GROUND_Y-26,6,0,6.283); ctx.arc(t.x+9,GROUND_Y-26,6,0,6.283); ctx.fill(); ctx.fillStyle="#26324a"; ctx.beginPath(); ctx.arc(t.x-8,GROUND_Y-25,3,0,6.283); ctx.arc(t.x+8,GROUND_Y-25,3,0,6.283); ctx.fill(); });
}
function drawFriends(){ for(var i=state.friends.length-1;i>=0;i--){ var h=state.trail[Math.min((i+1)*8,state.trail.length-1)]; if(!h) continue;
  var hop=Math.abs(player.vx)>30&&!reduced?Math.abs(Math.sin(state.time*11+i))*9:0; ctx.save(); ctx.translate(h[0],h[1]-hop); ctx.scale(h[2],1); ctx.drawImage(kitten(state.friends[i]),-31,-62,62,63); ctx.restore(); } }
function drawBushes(){ if(state.theme.prison) drawPrisonFront(); if(state.theme.dim) drawDimFront(); drawPower(); drawAdm(); if(state.theme.rain) drawGifts(); if(state.theme.house) drawHouseFront(); state.bushes.forEach(function(x){ [["#173f35",0],["#2c6a50",-6]].forEach(function(o){ ctx.fillStyle=o[0]; ctx.beginPath(); [[-52,-20,30],[-24,-42,36],[14,-46,38],[48,-22,32],[0,-16,42]].forEach(function(c){ ctx.moveTo(x+c[0]+c[2],GROUND_Y+c[1]); ctx.arc(x+c[0],GROUND_Y+c[1]-o[1]*-1,c[2]+o[1],0,6.283); }); ctx.fill(); }); }); }
function drawScreenProps(theme){
  if(theme.sneaky){ var w=state.watch, x=VIEW_W/2, y=92, look=w.s==="look", warn=w.s==="warn";
    if(look){ ctx.fillStyle="rgba(255,226,120,.2)"; ctx.beginPath(); ctx.moveTo(x-30,y); ctx.lineTo(-60,VIEW_H); ctx.lineTo(VIEW_W+60,VIEW_H); ctx.lineTo(x+30,y); ctx.fill(); }
    ctx.strokeStyle="#4a2f2a"; ctx.lineCap="round"; ctx.lineWidth=13; ctx.beginPath(); ctx.moveTo(x-150,y+58); ctx.quadraticCurveTo(x,y+42,x+150,y+56); ctx.stroke();
    ctx.fillStyle="#7a5236"; ctx.beginPath(); ctx.ellipse(x,y+6,50,54,0,0,6.283); ctx.moveTo(x-46,y-20); ctx.lineTo(x-44,y-66); ctx.lineTo(x-10,y-44); ctx.moveTo(x+46,y-20); ctx.lineTo(x+44,y-66); ctx.lineTo(x+10,y-44); ctx.fill();
    ctx.fillStyle="#d9b184"; ctx.beginPath(); ctx.ellipse(x,y+28,28,27,0,0,6.283); ctx.fill();
    [-21,21].forEach(function(o){ ctx.beginPath(); ctx.arc(x+o,y-12,21,0,6.283); ctx.fillStyle=look?"#ffe04d":"#a67a52"; ctx.fill();
      if(look){ ctx.beginPath(); ctx.arc(x+o,y-12,9,0,6.283); ctx.fillStyle="#1c1626"; ctx.fill(); } else { ctx.strokeStyle="#33211a"; ctx.lineWidth=4; ctx.beginPath(); if(warn){ ctx.moveTo(x+o-14,y-12); ctx.lineTo(x+o+14,y-12); } else ctx.arc(x+o,y-16,12,0.4,2.74); ctx.stroke(); } });
    ctx.fillStyle="#f0a030"; ctx.beginPath(); ctx.moveTo(x-7,y); ctx.lineTo(x+7,y); ctx.lineTo(x,y+13); ctx.fill();
    ctx.font="800 25px 'Baloo 2',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillStyle=look?"#ffe04d":"#ffffff"; ctx.fillText(look?"FREEZE!":warn?"Waking up...":"Zzz... go go go!",x,y+88); }
  if(theme.party){ var s=Math.max(0,Math.ceil(state.clock)); ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillStyle="#fff"; ctx.strokeStyle="#1a1440"; ctx.lineWidth=9; ctx.lineJoin="round";
    ctx.font="800 "+(s<=10&&!state.won?74:44)+"px 'Baloo 2',sans-serif"; var m=state.won?String(NY):s>10?"0:"+(s<60?s:"60"):String(s); if(s>60&&!state.won) m="1:"+("0"+(s-60)).slice(-2); if(s<=10&&!state.won) ctx.fillStyle="#ffd94d"; ctx.strokeText(m,VIEW_W/2,106); ctx.fillText(m,VIEW_W/2,106); }
}
function drawVacuum(){
  var v=state.boss, x=v.x, off=v.befriended, y=GROUND_Y+(v.s==="suck"&&!reduced?Math.sin(state.time*60)*2:0);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x,GROUND_Y+13,84,10,0,0,6.283); ctx.fillStyle="rgba(50,20,20,.3)"; ctx.fill(); ctx.translate(x,y); ctx.scale(v.dir,1-v.pop*0.25);
  if(v.s==="suck"&&!off){ ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=4; ctx.lineCap="round"; for(var i=0;i<6;i++){ var q=1-((state.time*1.8+i/6)%1); ctx.globalAlpha=1-q; ctx.beginPath(); ctx.arc(110+q*230,-32,10+q*48,-0.9,0.9); ctx.stroke(); } ctx.globalAlpha=1; }
  /* hose + nozzle */
  ctx.strokeStyle="#33304a"; ctx.lineCap="round"; ctx.lineWidth=19; ctx.beginPath(); ctx.moveTo(-40,-66); ctx.bezierCurveTo(-120,-190,70,-210,84,-60); ctx.stroke(); ctx.strokeStyle="#6d6a8c"; ctx.lineWidth=5; ctx.setLineDash([3,11]); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle="#33304a"; ctx.beginPath(); ctx.moveTo(66,-64); ctx.lineTo(98,-64); ctx.lineTo(118,-4); ctx.lineTo(58,-4); ctx.fill();
  /* body, wheel */
  ctx.fillStyle="#2f86c9"; ctx.beginPath(); ctx.moveTo(-76,-14); ctx.quadraticCurveTo(-86,-104,-8,-106); ctx.quadraticCurveTo(64,-104,62,-14); ctx.closePath(); ctx.fill(); ctx.fillStyle="#66b6ea"; ctx.beginPath(); ctx.ellipse(-28,-86,34,9,-0.25,0,6.283); ctx.fill(); ctx.fillStyle="#1d5a91"; ctx.fillRect(-77,-30,140,16);
  [-46,34].forEach(function(w){ ctx.beginPath(); ctx.arc(w,-13,19,0,6.283); ctx.fillStyle="#26233a"; ctx.fill(); ctx.beginPath(); ctx.arc(w,-13,8,0,6.283); ctx.fillStyle="#b9bdd3"; ctx.fill(); });
  /* button */
  var hot=v.s==="tired"&&!off; ctx.fillStyle="#33304a"; ctx.fillRect(-28,-114,42,11); ctx.beginPath(); ctx.ellipse(-7,-115,18,hot?14:7,0,Math.PI,0); ctx.fillStyle=hot?"#ff4b4b":"#8a3a46"; ctx.fill();
  /* face */
  ctx.lineWidth=5; ctx.strokeStyle="#16203a"; [-14,30].forEach(function(e){ if(off||hot){ ctx.beginPath(); ctx.arc(e,-66,10,0.3,2.84); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(e,-66,14,0,6.283); ctx.fillStyle="#fff"; ctx.fill(); ctx.beginPath(); ctx.arc(e+5,-65,6.5,0,6.283); ctx.fillStyle="#16203a"; ctx.fill(); ctx.beginPath(); ctx.moveTo(e-13,e<0?-88:-80); ctx.lineTo(e+13,e<0?-80:-88); ctx.stroke(); } });
  ctx.beginPath(); if(off) ctx.arc(8,-46,10,0.2,2.94); else if(hot) ctx.ellipse(8,-39,8,6,0,0,6.283); else ctx.arc(8,-30,12,3.5,5.9); ctx.stroke(); ctx.restore();
  if(hot){ var by=GROUND_Y-172+Math.sin(state.time*8)*6; ctx.fillStyle="#ff4b4b"; ctx.strokeStyle="#fff"; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x-20,by-26); ctx.lineTo(x+20,by-26); ctx.lineTo(x,by); ctx.closePath(); ctx.stroke(); ctx.fill(); }
  var msg=off?"Zzz... bzzz...":v.s==="suck"?"VROOOOM!":hot?"Phew... so tired...":"I eat toys!"; ctx.font="800 19px 'Baloo 2',sans-serif"; var bw=ctx.measureText(msg).width+32, bx=x-bw/2, b2=GROUND_Y-262; ctx.fillStyle="#fff"; rr(bx,b2,bw,40,15); ctx.fill(); ctx.strokeStyle="#1d5a91"; ctx.lineWidth=3.5; rr(bx,b2,bw,40,15); ctx.stroke(); ctx.fillStyle="#26324a"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(msg,x,b2+21);
}
