"""Builds the game into one HTML file.   python3 source/build.py
  ../index.html            the public website version
  out/test.html            the same game plus window.G, used by the tests
  out/Kitten_Hero_Game.html  only if family-names.json exists (a private copy with real names, never commit it)"""
import re,os,json,base64
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('out',exist_ok=True)
s=open('src/base.html',encoding='utf8').read()
hero='data:image/png;base64,'+base64.b64encode(open('src/hero.png','rb').read()).decode()
R=lambda f:open('src/'+f,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,b,new,inc=False):
    global s
    i=s.index(a); j=s.index(b,i)+(len(b) if inc else 0); s=s[:i]+new+s[j:]
rep('</style>\n</head>',R('extra.css')+'</style>\n</head>')
rep('<title>Kitten Hero Game</title>','<title>Kitten Hero Game</title>\n<meta name="claude:search" content="A side-scrolling platform game starring Daisy, a fluffy white kitten. Run, jump and ride yarn balls through two chapters and four special modes, pick a difficulty, earn daisy coins, claim achievements and buy skins, potions and passes in the shop. Bright cartoon look, playable with keyboard or touch buttons.">')
i=s.index('<div class="hero-stage">'); j=s.index('<div class="hero-copy">'); stage=s[i:j]
stage=re.sub(r'<img class="hero-img" src="[^"]*"','<img class="hero-img heroPic" src="@@HERO@@"',stage)
cut('<!-- Hero reveal: shown first -->','<!-- Game -->',R('home.html').replace('@@STAGE@@',stage)+'\n  ')
s=re.sub(r'<img class="avatar" src="[^"]*"','<img class="avatar heroPic" src="data:,"',s)
s=re.sub(r'<img class="hero-mini" src="[^"]*"','<img class="hero-mini heroPic" src="data:,"',s)
s=re.sub(r'<image href="data[^"]*"','<image id="endCat" href="data:,"',s)
s=re.sub(r'heroImg\.src = "[^"]*"','heroImg.src = document.querySelector(".hero-img").src',s)
rep('<span class="spacer"></span>\n      <button class="icon-btn" id="homeBtn"','<span class="pill hearts" id="heartPill"></span>\n      <span class="pill"><i class="dc">dc</i> <span class="coinVal">15</span></span>\n      <span class="spacer"></span>\n      <button class="icon-btn" id="homeBtn"')
cut('<div class="ending-btns" id="endingBtns">','</button>\n        </div>\n      </div>','<div class="ending-btns on" id="endingBtns"></div>\n        </div>\n      </div>',True)
rep('<p id="winText">You did it!</p>','<div class="won-coins" id="wonCoins"></div>\n          <p id="winText">You did it!</p>\n          <p id="xpNews"></p>\n          <p id="achNews"></p>')
# data
rep('id:"yarn", name:"Yarn Ball Bounce"','id:"yarn", ride:true, name:"Yarn Ball Ride"')
rep('decor:"flowers", bouncy:true },','decor:"flowers",\n    goalText:"Hop on a giant yarn ball and roll! It smashes tangles, and jumping off it is a SUPER jump, high enough for the yarn on the shelves." },')
rep('hazard:"yarn", decor:"flowers",\n    goal','hazard:null, noRoll:true, decor:"flowers",\n    goal')
rep('  { id:"moonlight",','  { id:"moonlight", night:true,'); rep('boss:"blackcat"\n','boss:"blackcat", meter:true\n')
rep('function themeById(id){\n','function themeById(id){\n  if(id==="vacuum") return VACUUM;\n  for(var m=0;m<MODES.length;m++) if(MODES[m].id===id) return MODES[m];\n  for(m=0;m<CATBOSS.length;m++) if(CATBOSS[m].id===id) return CATBOSS[m];\n')
cut('/* Campaign order','/* ============================== setup',R('data.js')+R('data2.js')+R('data3.js')+'\n')
rep('  offeredTwists:[]\n','  run:{ch:0,i:0}, token:0, lost:false, hearts:0, maxHearts:0, bumps:0, clock:0,\n  tangles:[], bushes:[], friends:[], trail:[], fw:[], fwT:0, watch:{s:"sleep",t:3}\n')
rep('invuln:0, coyote:0','invuln:0, ride:null, coyote:0')
rep('  else if(name==="click")','  else if(name==="coin"){ beep(988,988,0.08,"square",0.05); beep(1319,1319,0.25,"square",0.05,0.08); }\n  else if(name==="click")')
rep('/* ============================== helpers','%%SKINS%%\n/* ============================== helpers')
# build
rep('<button class="icon-btn" id="homeBtn"','<span class="hudbtns"><button class="icon-btn" id="homeBtn"')
cut('<button class="icon-btn" id="restartBtn"','</button>',s[s.index('<button class="icon-btn" id="restartBtn"'):s.index('</button>',s.index('id="restartBtn"'))]+'</button></span>',True)
rep('if(dx*dx+dy*dy < 62*62){','if(dx*dx+dy*dy < (player.ride ? 104*104 : 62*62)){')
rep('} else {\n      var fx2=d.x','} else if(theme.decor!=="snow"){\n      var fx2=d.x')
rep('state.won = false; state.paused = false; state.time = 0;','''state.won = false; state.lost = false; state.paused = false; state.time = 0; state.token++;
  $("toast").classList.toggle("low", !!(theme.sneaky || theme.party));
  var diff = D();
  state.maxHearts = state.hearts = diff.hearts; state.bumps = 0; state.clock = diff.clock; state.smashed = false;
  state.friends = []; state.trail = []; state.fw = []; state.fwT = 0.3; state.watch = {s:"sleep", t:3}; player.ride = null;''')
rep('theme.id==="black-cat" ? 2620','theme.w ? theme.w : theme.custom || theme.house ? 3000 : theme.arena ? 1300 : theme.meter ? 2620')
rep('Math.min(2300 + (level-1)*180, 3300);','Math.round(Math.min(2300 + (level-1)*180, 3000) * diff.len);')
rep('state.platforms.push({ x:x, y:heights[i % heights.length], w:w','state.platforms.push({ x:x, y:theme.ride ? GROUND_Y-(i%2 ? 268 : 222) : heights[i % heights.length], w:w')
rep('theme.id==="black-cat" ? 8 : theme.boss ? 6 : Math.min(4 + level, 10)','theme.meter ? 8 : theme.total || (theme.boss ? 6 : Math.min(4 + level, 8))')
rep('theme.id==="black-cat" ? 5 : state.total','theme.meter ? 5 : state.total')
cut('  if(theme.hazard === "yarn"){','  if(theme.hazard === "puddles"){','''  state.tangles = []; state.bushes = [];
  /* rolling things: some belong to the level, harder modes add more */
  var n = (theme.rollers || 0) + (theme.noRoll ? 0 : theme.boss ? Math.ceil(diff.extra/2) : diff.extra);
  var span = (state.goalX - (theme.meter ? 1150 : 900)) / Math.max(n,1);
  for(var hIdx=0;hIdx<n;hIdx++){
    var hx = 680 + (hIdx+0.5)*span, reach = Math.min(150, span*0.4);
    state.hazards.push({ x:hx, y:GROUND_Y-27, r:27, min:hx-reach, max:hx+reach,
                         dir:hIdx%2? -1:1, speed:105*diff.speed, rot:0 });
  }
  if(theme.ride){
    var nt = Math.min(3 + diff.extra, 7);
    for(var tIdx=0;tIdx<nt;tIdx++) state.tangles.push({ x:640 + tIdx*(state.goalX-900)/nt, r:28, gone:false });
  }
  if(theme.sneaky) for(var bIdx=0;bIdx<6;bIdx++) state.bushes.push(300 + bIdx*(state.goalX-420)/6);
''')
rep('  /* two collectibles float high above','  /* two collectibles float high above',0) if False else None
rep('  if(theme.bouncy){\n    var yarnCols','  if(theme.bouncy || theme.ride){\n    var yarnCols')
rep('[0.23,0.46,0.68,0.86].forEach','(theme.ride ? [0.12,0.36,0.6,0.82] : [0.23,0.46,0.68,0.86]).forEach')
rep('squash:0, cool:0, main','squash:0, cool:0, vx:0, rot:0, main')
rep('    [1,2].forEach(function(bi2,ii){','    if(!theme.ride) [1,2].forEach(function(bi2,ii){')
rep('  } else {\n    state.boss = theme.boss ?','''  } else if(theme.boss === "vacuum"){
    state.boss = { type:"vacuum", x:state.goalX-260, min:state.goalX-560, max:state.goalX-90, dir:-1, s:"drive", t:2, bops:0, pop:0, befriended:false };
  } else {
    state.boss = theme.boss ?''')
rep('  if(theme.boss === "blackcat")\n    $("goalText")','  if(theme.goalText) $("goalText").textContent = theme.goalText;\n  else if(theme.boss === "blackcat")\n    $("goalText")')
rep('toast("Level " + level + ": " + theme.name +\n        (theme.boss === "blackcat" ? " — final boss! Miaow!" :\n         theme.boss ? " — friendly boss!" : ""), 2800);','toast((state.run.mode ? "" : "Level " + level + ": ") + theme.name, 2800);')
rep('announce("Level " + level + ", " + theme.name +','announce(theme.name +')
cut('function pickTwists(){','/* ============================== HUD','')
rep('$("levelPill").textContent = "Level " + state.level;','''$("levelPill").textContent = (state.run.mode ? state.theme.name : "Level " + state.level) + " · " + D().name;
  $("heartPill").textContent = state.maxHearts ? new Array(state.hearts+1).join("♥") + new Array(state.maxHearts-state.hearts+1).join("♡") : "♥ ∞";
  $("heartPill").setAttribute("aria-label", state.maxHearts ? state.hearts + " hearts left" : "Endless hearts");''')
rep('  if(state.won) return;\n  state.paused','  if(state.won || state.lost) return;\n  state.paused')
rep('$("replayBtn").addEventListener("click", restartLevel);\n','')
cut('$("startBtn").addEventListener','function goHome(){','')
rep('  $("heroScreen").style.display = "";\n','  $("heroScreen").style.display = ""; renderHome();\n')
cut('$("endingHomeBtn")','function burst(','%%MENU%%\n')
rep('if(!boss || boss.type !== "blackcat" || boss.befriended) return;\n  if(state.collected < state.total) return;','''if(!boss || !state.theme.meter || boss.befriended) return;
  if(state.collected < state.total) return;
  if(boss.type === "vacuum"){
    boss.befriended = true; sfx("purr"); burst(boss.x, GROUND_Y-110, 36, ["#ffc94d","#66b6ea","#ffffff"]);
    toast("Vroom fell asleep! Run home!", 2600); return;
  }
  save.flags.friend = 1; store();''')
# update
rep('/* ============================== update ==','%%MODES%%\n/* ============================== update ==')
rep('  if(!state.playing || state.paused) return;','  if(!state.playing || state.paused || state.lost) return;')
rep('var maxSpeed = inPuddle() ? 150 : 315;','var fast = speedMult() * (player.ride ? 1.3 : 1);\n  var maxSpeed = (inPuddle() ? 150 : 315) * fast;')
rep('player.grounded ? (theme.friction>0.9 ? 900 : 2400) : 1700;','(player.grounded ? (theme.friction>0.9 ? 900 : 2400) : 1700) * fast;')
rep('    player.vy = -theme.jump; player.grounded = false;','    player.vy = -theme.jump; player.grounded = false;\n    if(player.ride){ player.vy = -1010; player.ride.vx = player.vx*0.6; player.ride.cool = 0.35; player.ride.squash = 1; player.ride = null; }')
rep('    if(state.won || b.cool > 0) return;','    if(theme.ride){ rideBall(b, dt); return; }\n    if(state.won || b.cool > 0) return;')
rep('  /* final boss: the black cat patrols','  updateWorld(dt);\n  if(state.boss && state.boss.type === "vacuum" && !state.won) updateVacuum(dt);\n  if(state.lost) return;\n\n  /* final boss: the black cat patrols')
rep('(88 + cat.pounces*20)*dt','(88 + cat.pounces*20)*D().speed*dt'); rep('cat.swipeCd = 1.7;','cat.swipeCd = 1.7/D().speed;')
cut('        player.vx = (catDist >= 0 ? 1 : -1)*350; player.vy = -300;','        state.scratch = {','')
rep('        sfx("bump"); sfx("meowHigh");','        sfx("meowHigh");')
rep('        toast("Playful scratch! Jump over her paw — or pounce on her head!", 1800);','        hurt(catDist >= 0 ? 1 : -1, -300, "Playful scratch! Jump over her paw, or pounce on her head!");')
rep('state.boss.type !== "blackcat" && !state.won','state.boss.type !== "blackcat" && state.boss.type !== "vacuum" && !state.won')
rep('boss.type==="girl" ? 3.4 : 3.0;','(boss.type==="girl" ? 3.4 : 3.0)/D().speed;'); rep('-(205 + state.level*14)','-(205 + state.level*14)*D().speed')
cut('        player.vx = (dx>=0?1:-1)*320;','        return false;\n      }\n    }\n    return true;','''        hurt(dx>=0 ? 1 : -1, -290, sh.type==="girl" ? "Yarn bonk! Jump over it or bounce on top!" : "Snack bonk! Jump over it or bounce on top!");
''')
cut('      player.vx = (dx>=0?1:-1)*330;','    }\n  });\n\n  /* collectibles */','      hurt(dx>=0 ? 1 : -1, -300, theme.snowballs ? "Brrr! Snowball!" : "Boing! The yarn bumped you!", 7);\n')
rep('''      if(state.collected >= state.total)
        toast("All "''','''      if((it.kind||theme.collect) === "friend"){ var fr = FRIENDS[state.friends.length]; state.friends.push(it.col); toast(FRIENDS.filter(function(f){ return f[1]===it.col; })[0][0] + " is following you!", 1500); }
      if(theme.party){ firework(it.x-state.camX, 150); firework(it.x-state.camX+70, 100); beep(300,1600,0.35,"sine",0.08); }
      if(state.collected >= state.total && !theme.meter)
        toast("All "''')
s=s.replace('var fr = FRIENDS[state.friends.length]; ','')
rep('theme.id === "black-cat" ?\n              "Fill','theme.id === "vacuum" ? left + " more to go! Mice and button bops." :\n            theme.id === "black-cat" ?\n              "Fill')
rep('  /* hazards / extras by twist */','  if(theme.collect === "friend") state.items.forEach(function(it,q){ it.col = FRIENDS[q%6][1]; });\n\n  /* hazards / extras by twist */')
# drawing
rep('    default: /* paw treat */','''    case "friend":
      ctx.drawImage(kitten(it.col), x-32, y-34, 64, 65); break;
    case "present":
      ctx.fillStyle="#e0394d"; rr(x-19,y-13,38,32,4); ctx.fill(); ctx.fillStyle="#b3283a"; ctx.fillRect(x-21,y-15,42,10);
      ctx.fillStyle="#ffd94d"; ctx.fillRect(x-4,y-15,8,34); ctx.strokeStyle="#ffd94d"; ctx.lineWidth=4.5;
      ctx.beginPath(); ctx.ellipse(x-9,y-20,8,5,0.4,0,6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x+9,y-20,8,5,-0.4,0,6.283); ctx.stroke(); break;
    case "rocket":
      ctx.strokeStyle="#c98a4b"; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x,y+4); ctx.lineTo(x,y+30); ctx.stroke();
      ctx.fillStyle="#ff5c8a"; rr(x-9,y-12,18,28,3); ctx.fill(); ctx.fillStyle="#fff"; ctx.fillRect(x-9,y-3,18,6);
      ctx.fillStyle="#ffd94d"; ctx.beginPath(); ctx.moveTo(x-13,y-11); ctx.lineTo(x,y-29); ctx.lineTo(x+13,y-11); ctx.fill();
      drawStar(x+6,y+31,6+Math.sin(t*14)*2,t*4,"#ffb52e"); break;
    case "mouse":
      ctx.strokeStyle="#d9596b"; ctx.lineWidth=4; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x-17,y+6); ctx.quadraticCurveTo(x-34,y+10,x-28,y-10); ctx.stroke();
      ctx.fillStyle="#8f98b5"; ctx.beginPath(); ctx.ellipse(x-2,y+4,20,14,0,0,6.283); ctx.fill(); ctx.beginPath(); ctx.arc(x+4,y-10,8,0,6.283); ctx.fill(); ctx.fillStyle="#ffb3c4"; ctx.beginPath(); ctx.arc(x+4,y-10,4.5,0,6.283); ctx.fill();
      ctx.fillStyle="#26324a"; ctx.beginPath(); ctx.arc(x+10,y+1,2.8,0,6.283); ctx.fill(); ctx.fillStyle="#d9596b"; ctx.beginPath(); ctx.arc(x+18,y+5,3.5,0,6.283); ctx.fill(); break;
    default: /* paw treat */''')
rep('  if(boss.type === "blackcat"){ drawBlackCat(); return; }','  if(boss.type === "blackcat"){ drawBlackCat(); return; }\n  if(boss.type === "vacuum"){ drawVacuum(); return; }')
rep('var night = theme.id==="moonlight";','var night = !!theme.night;')
rep('  ctx.save(); ctx.translate(VIEW_W-110, 88);','  drawSky(theme);\n  if(theme.id !== "vacuum"){\n  ctx.save(); ctx.translate(VIEW_W-110, 88);')
rep('  ctx.restore();\n\n  /* rainbow arc */','  ctx.restore();\n  }\n\n  /* rainbow arc */')
rep('    if(d.c > 0.45) return;\n','    if(d.c > 0.45 || theme.decor === "none") return;\n')
rep('    if(d.x < cam-40 || d.x > cam+VIEW_W+40) return;','    if(d.x < cam-40 || d.x > cam+VIEW_W+40 || theme.decor === "none") return;')
rep('  /* springs */\n  state.springs.forEach(function(s){\n    var sq','  drawBackProps(theme, cam);\n\n  /* springs */\n  state.springs.forEach(function(s){\n    var sq')
rep('    ctx.translate(0, -b.r);\n','    ctx.translate(0, -b.r); ctx.rotate(b.rot);\n')
rep('    ctx.strokeStyle=b.dark; ctx.lineWidth=4; ctx.lineCap="round";\n    ctx.beginPath(); ctx.moveTo(b.x+b.r*0.7','    if(player.ride !== b){\n    ctx.strokeStyle=b.dark; ctx.lineWidth=4; ctx.lineCap="round";\n    ctx.beginPath(); ctx.moveTo(b.x+b.r*0.7')
rep('GROUND_Y+2, b.x+b.r+34, GROUND_Y-10); ctx.stroke();','GROUND_Y+2, b.x+b.r+34, GROUND_Y-10); ctx.stroke(); }')
rep('ctx.fillStyle="#ff5c8a"; ctx.fill();\n    ctx.strokeStyle="#c93a68"; ctx.lineWidth=4;','ctx.fillStyle=theme.snowballs?"#f4fbff":"#ff5c8a"; ctx.fill();\n    ctx.strokeStyle=theme.snowballs?"#a9c8e2":"#c93a68"; ctx.lineWidth=4;')
rep('  /* player shadow */','  drawFriends();\n\n  /* player shadow */')
rep('  if(heroImg.complete && heroImg.naturalWidth){\n    ctx.drawImage(heroImg, -player.w/2, -player.h, player.w, player.h);','''  var skin = skinCanvas(save.skin);
  if(skin){
    var kx = player.w/705, ky = player.h/720;
    ctx.drawImage(skin, -player.w/2-PADX*kx, -player.h-PADY*ky, SKW*kx, SKH*ky);''')
rep('  /* cartoon scratch sparkles on','  drawBushes();\n  if((save.skin === "remaster" || save.skin === "queen") && !reduced && !state.paused && Math.random() < 0.18)\n    state.particles.push({ x:player.x+Math.random()*player.w, y:player.y+Math.random()*player.h, vx:0, vy:-90, life:0.7, t:0, r:4, color:"#ffe06b", star:true });\n\n  /* cartoon scratch sparkles on')
rep('  if(state.paused){\n    ctx.fillStyle','  drawScreenProps(theme);\n  if(state.paused){\n    ctx.fillStyle')
rep('requestAnimationFrame(loop);\nrefreshIcons();\n','requestAnimationFrame(loop);\nrefreshIcons();\nrenderHome();\nwearSkin();\nopenCloud(0);\n$("btnPower").addEventListener("pointerdown",function(e){ e.preventDefault(); usePower(); });\n/*TEST*/')
rep("    if(dx*dx+dy*dy < (player.ride ? 104*104 : 62*62)){\n      it.got = true;","    var who = grabber(it, pcx, pcy);\n    if(who >= 0){\n      state.got[who]++; it.got = true;")
rep('    var dx = pcx-it.x, dy = pcy-it.drawY;\n','')
rep('  /* particles */\n  state.particles = state','  updateMates(dt);\n\n  /* particles */\n  state.particles = state')
rep('  if(!state.won) state.time += dt;','  pollPads();\n  if(!state.won){ state.time += dt; tickPlay(dt); }')
rep('  if(state.lost) return;\n\n  /* final boss','  if(state.boss && state.boss.type === "cat") updateCatBoss(dt);\n  if(state.lost) return;\n\n  /* final boss')
rep('state.boss.type !== "vacuum" && !state.won','state.boss.type !== "vacuum" && state.boss.type !== "cat" && !state.won')
rep('  /* background decor (deterministic) */','  makeMates();\n  state.gifts = []; initPower();\n  if(theme.rain) makeGifts();\n  if(theme.disco) makeParty();\n  if(theme.arena) makeCatBoss(theme);\n  if(theme.house) makeHouse(theme);\n  if(theme.prison) makePrison();\n  if(theme.dim) makeDim();\n  if(theme.custom) applyCustom(theme.custom);\n\n  /* background decor (deterministic) */')
rep('  if(boss.type === "vacuum"){ drawVacuum(); return; }','  if(boss.type === "vacuum"){ drawVacuum(); return; }\n  if(boss.type === "cat"){ drawCatBoss(); return; }')
rep('  drawBushes();\n','  drawMates();\n  drawBushes();\n')
rep('  drawFriends();\n','  drawFriends();\n  drawPets();\n')
rep('  var prevBottom = player.y + player.h;\n  player.vy += theme.gravity*dt;','  powerAir();\n  var prevBottom = player.y + player.h;\n  player.vy += theme.gravity*airG()*dt;')
rep('<button class="ctl jump" id="btnJump"','<button class="ctl power" id="btnPower" type="button" hidden></button>\n      <button class="ctl jump" id="btnJump"')
rep('  if(!state.playing) return;\n  var k = e.key;','  if(!state.playing || partyKey(e,true)) return;\n  var k = e.key;')
rep('window.addEventListener("keyup", function(e){\n','window.addEventListener("keyup", function(e){\n  if(partyKey(e,false)) return;\n')
rep('function restartLevel(){\n','function restartLevel(){\n  if(net.on && !net.raw){ if(net.host && net.go) netStart(net.go.k==="hunt" ? {k:"hunt",c:state.hunt ? state.hunt.cat : 0} : Object.assign({},net.go)); else toast("Only the host can restart.",1500); return; }\n  if(state.war){ startWar(); return; }\n  if(state.hunt){ startHunt(state.hunt.cat); return; }\n')
rep('  state.playing = true;\n  state.score = 0;','  state.playing = true; state.hunt = null; state.war = null; document.body.classList.remove("war"); $("scoreVal").parentNode.style.display = ""; buildPads(); clearPins();\n  state.score = 0;')
rep('  state.playing = false; state.paused = false;\n  $("win','  state.playing = false; state.paused = false; state.hunt = null; state.war = null; document.body.classList.remove("war"); store();\n  $("win')
rep('  if(dt>0){ update(dt); draw(); }','  if(state.war){ if(dt>0) updateWar(dt); if(state.war) drawWar(); return; }\n  if(state.hunt){ pollPads(); if(dt>0) updateHunt(dt); if(state.hunt) drawHunt(); return; }\n  if(dt>0){ update(dt); draw(); }')
i=s.index('<div class="controls">'); s=s[:i]+'<div id="partyPads"></div>\n    '+s[i:]
rep('if(d.c > 0.45 || theme.decor','if(theme.arena || d.c > 0.45 || theme.decor')
s=s.replace('Run, jump and ride yarn balls through two chapters and four special modes, pick a difficulty, earn daisy coins, claim achievements and buy skins, potions and passes in the shop.','Run and jump through two chapters, special modes and cat boss fights, alone or with two to four players on one device, or play hide and seek against the cat. Earn coins, stamps and XP, buy skins and upgrades, and grow a coin farm.')
rep('  switch(theme.collect){','  switch(it.kind||theme.collect){')
rep('    case "present":\n','    case "key":\n      ctx.strokeStyle="#8a5a00"; ctx.lineWidth=9; ctx.lineCap="round"; for(var kk=0;kk<2;kk++){ if(kk){ ctx.strokeStyle="#ffd34d"; ctx.lineWidth=5; } ctx.beginPath(); ctx.arc(x,y-9,8,0,6.283); ctx.moveTo(x,y); ctx.lineTo(x,y+18); ctx.moveTo(x,y+17); ctx.lineTo(x+8,y+17); ctx.moveTo(x,y+9); ctx.lineTo(x+7,y+9); ctx.stroke(); } break;\n    case "present":\n')
rep('    if(p.x+p.w < cam-30 || p.x > cam+VIEW_W+30) return;\n    if(theme.id==="clouds")','    if(p.hide || p.x+p.w < cam-30 || p.x > cam+VIEW_W+30) return;\n    if(theme.arena){ ctx.fillStyle="#26182e"; rr(p.x-4,p.y-4,p.w+8,p.h+8,13); ctx.fill(); }\n    if(p.mv){ ctx.fillStyle="#fff"; rr(p.x-4,p.y-4,p.w+8,p.h+8,13); ctx.fill(); }\n    if(theme.id==="clouds")')
rep('$("levelPill").textContent = (state.run.mode ?','$("levelPill").textContent = (state.run.mode || state.run.own ?')
rep('toast((state.run.mode ? ""','toast((state.run.mode || state.run.own ? ""')
rep('<div id="partyPads"></div>','<div id="partyPads"></div><div id="warBar"></div>')
rep('theme.id !== "vacuum"){\n  ctx.save()','theme.id !== "vacuum" && !theme.house && !theme.disco && !theme.prison && !theme.dim){\n  ctx.save()')
rep('    case "present":\n','    case "balloon":\n      ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y+22); ctx.quadraticCurveTo(x+6,y+36,x-2,y+50); ctx.stroke(); ctx.fillStyle=it.col; ctx.beginPath(); ctx.ellipse(x,y,21,25,0,0,6.283); ctx.moveTo(x,y+22); ctx.lineTo(x-6,y+31); ctx.lineTo(x+6,y+31); ctx.fill(); ctx.fillStyle="rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(x-8,y-9,4,7,0.5,0,6.283); ctx.fill(); break;\n    case "present":\n')
rep('if(!it.got) drawItem(it, theme);','if(!it.got && !it.hidden) drawItem(it, theme);')
rep('/* ============================== end setup */','') if '/* ============================== end setup */' in s else None
rep('if(player.invuln>0 && Math.floor','if(player.invuln>0 && !(state.pw&&state.pw.t>0) && Math.floor')
rep('Space jump &nbsp;·&nbsp; P pause','Space jump &nbsp;·&nbsp; E power &nbsp;·&nbsp; P pause')
rep('<span class="hudbtns"><button class="icon-btn" id="homeBtn"','<span class="hudbtns"><button class="icon-btn" id="admBtn" type="button" hidden>Admin</button><button class="icon-btn" id="homeBtn"')
rep('  /* sun / moon */\n','  admSky();\n  /* sun / moon */\n')
rep('  var dir = (keys.right','  var dir = iced() ? 0 : (keys.right')
rep('    player.vy = -theme.jump; player.grounded = false;','    player.vy = -theme.jump*(evOn("slime")?1.35:1); player.grounded = false;')
rep('  var dpr = Math.min(window.devicePixelRatio||1, 2);','  var dpr = gq()==="low" ? 0.6 : gq()==="high" ? Math.max(1.5,Math.min((window.devicePixelRatio||1)*1.25, 3)) : Math.min(window.devicePixelRatio||1, 2);')
rep('  if(reduced) n = Math.min(n,10);','  if(reduced) n = Math.min(n,10); if(gq()==="low") n = Math.ceil(n/3); else if(gq()==="high" && !reduced) n = Math.round(n*1.6);')
rep('  var fast = speedMult() *','  if(evOn("rainy") && player.grounded && Math.abs((player.x+48)%340-120)<80) theme=Object.assign({},theme,{friction:0.97});\n  var fast = speedMult() *')
s=s.replace('%%SKINS%%',R('skins.js')+R('skins2.js')+R('skins3.js')+R('skins4.js')).replace('%%MENU%%',R('menu.js')+R('cloud.js')).replace('%%MODES%%',R('modes.js')+R('party.js')+R('catboss.js')+R('create.js')+R('powers.js')+R('world2.js')+R('net.js')+R('web.js')+R('admin.js')+R('prison.js')+R('extras.js'))
assert 'DATA' not in re.sub('SAVE_DATA','',s) or '<<DATA' not in s
real=s.replace('/*ADMIN*/',R('admin.json')); s=s.replace('/*ADMIN*/',open('tests/test-admin.json').read()); pub=real.replace('/*TEST*/','').replace('@@HERO@@',hero)
open('out/test.html','w',encoding='utf8').write(s.replace('/*TEST*/','window.G={A,M,K,SONGS,mBus,mStep,wantSong,PR,lockKey,openLock,bopCat,chatSend,worldTalk,PHRASES,adminSend,adminDo,adminGet,signCmd,openAdmin,isAdmin,lvInfo,cleanSay,xpAt,aMult,foldAns,tryAnswers,worldUp,worldOpen,pow,POW,usePower,threats,bossDmg,openTy,tyRate,TY,readSave:t=>readSave(t),skinCanvas,net,netJoin,GET:()=>({war:state.war,hunt:state.hunt}),send,updateWar,hiddenNow,edit,startCustom,dayPlay,cloud,party,setParty,startHunt,pin,lvInfo,renderMe,openSheet,state,player,keys,save,startLevel,startMode,update,draw,store,renderHome,wearSkin,winLevel,GROUND_Y,pressJump,speedMult};').replace('@@HERO@@',hero))

if os.path.exists('admin-answers.json'):   # the secret answers must never be readable in the game (answer 1 is an everyday phrase, so it is skipped)
    low=re.sub(r'data:image[^"]*','',pub).lower()
    for i,spell in enumerate(json.load(open('admin-answers.json',encoding='utf8'))):
        for w in spell: assert i==0 or w.lower() not in low,'an Admin answer is inside the public version'
if os.path.exists('family-names.json'):
    fam=json.load(open('family-names.json',encoding='utf8')); words=re.sub(r'data:image[^"]*','',pub)   # {"Curly Cat":"Somebody Cat", ...}
    for a,b in fam.items(): assert not re.search(r'\b%s\b'%re.escape(b.replace(' Cat','')),words,re.I),'a family name is inside the public version'
    priv=pub
    for a,b in fam.items():
        k='name:"%s"'%a; assert priv.count(k)==1,a; priv=priv.replace(k,'name:"%s"'%b)
    open('out/Kitten_Hero_Game.html','w',encoding='utf8').write(priv)
open('../index.html','w',encoding='utf8').write(pub); print('built index.html,',len(pub)//1024,'KB')
