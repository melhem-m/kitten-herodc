/* ============================== home, shop, achievements ============================== */
var DC='<i class="dc" aria-hidden="true">dc</i>';
var ST='<i class="stamp" aria-hidden="true"></i>';
function coinsUI(){ var L=lvInfo(); document.querySelectorAll(".stampVal").forEach(function(e){ e.textContent=money(save.stamps); }); $("meName").textContent=save.name||"Your name"; $("meRank").textContent=rank()[0]; $("meRank").style.background=rank()[4]; $("meLv").textContent="Level "+lvTxt(L.lv)+": "+money(L.xp)+"/"+money(L.need)+" XP"; $("meBar").style.width=L.xp/L.need*100+"%"; document.querySelectorAll(".coinVal").forEach(function(e){ e.textContent=money(save.coins); }); }
function checkAch(){
  var fresh=[]; ACH.forEach(function(a){ if(!save.done[a.id] && a.ok()){ save.done[a.id]=1; fresh.push(a.name); } });
  store(); var n=ACH.filter(function(a){ return save.done[a.id] && !save.claimed[a.id]; }).length;
  var gn=giftsReady(); $("giftBadge").hidden=!gn; $("giftBadge").textContent=gn; $("achBadge").hidden=!n; $("achBadge").textContent=n; return fresh;
}
function levelNo(c,i){ return c*5+i+1; }
function renderHome(){
  coinsUI(); checkAch(); $("admHome").hidden=!isAdmin(); var d=D(); if(cloud.pend) setTimeout(function(){ askWho(true); },0);
  $("diffs").innerHTML=DIFFS.filter(function(x){ return x.id!=="crazy"||up("crazy"); }).map(function(x){ return '<button type="button" class="diff" style="--c:'+x.c+'" data-d="'+x.id+'" aria-pressed="'+(x.id===d.id)+'">'+x.name+'<span>'+DC+x.pay+'</span></button>'; }).join("");
  $("diffNote").textContent=d.note+" Each win pays "+d.pay+" daisy coins"+(payTotal()>1.01?" × "+money(payTotal())+" bonus = "+money(d.pay*payTotal()):"")+".";
  $("diffs").classList.toggle("five",!!up("crazy")); renderTeam(); renderBosses();
  var open2=chapterDone(0), left=CHAPTERS[0].filter(function(id){ return !beatAny(id); }).length;
  $("ch1Note").textContent=open2?"Finished!":(5-left)+" of 5 beaten";
  $("ch2Note").textContent=open2?CHAPTERS[1].filter(beatAny).length+" of 6 beaten":"Beat Chapter 1 first ("+left+" to go)";
  CHAPTERS.forEach(function(ids,c){ $("ch"+c).innerHTML=ids.map(function(id,i){ var t=themeById(id), lock=c&&!open2;
    return '<button type="button" class="level-card'+(lock?" locked":"")+'" style="--c:'+CARD[id][0]+';--d:'+CARD[id][1]+'" data-ch="'+c+'" data-i="'+i+'"'+(lock?" disabled":"")+'><span class="lv">Level '+levelNo(c,i)+(t.boss?" · Boss":"")+(beatAny(id)?" ✓":"")+'</span><b>'+t.name+'</b><span class="sub">'+(lock?"Locked":SHORT[id])+'</span></button>'; }).join(""); });
  var mcard=function(m){ var own=save.modes[m.id]||!m.price, lock=m.lv&&lvInfo().lv<m.lv; if(lock) return '<button type="button" class="level-card locked" style="--c:'+m.c+';--d:'+m.d+'" disabled><b>'+m.name+'</b><span class="sub">'+m.desc+'</span><span class="price">&nbsp;&nbsp;Level '+m.lv+' needed</span></button>'; return '<button type="button" class="level-card" style="--c:'+m.c+';--d:'+m.d+'" data-mode="'+m.id+'"><b>'+m.name+'</b><span class="sub">'+m.desc+'</span><span class="price">'+(own?"&nbsp;&nbsp;Play":DC+(save.coins>=cost(m.price)?"Buy for ":"")+money(cost(m.price)))+'</span></button>'; }; $("modes").innerHTML=tyCard()+MODES.filter(function(m){ return !m.special; }).map(mcard).join("")+farmCard(); $("specials").innerHTML=MODES.filter(function(m){ return m.special; }).map(mcard).join("");
  var n=nextUp(); $("bigPlay").textContent="Play Level "+levelNo(n[0],n[1]);
}
var SHORT={ meadow:"Collect treats, reach the basket", yarn:"Ride giant yarn, smash the tangles", "boy-boss":"He tosses treats. Say hi!", "girl-boss":"Bounce, gather hearts, cuddle", "black-cat":"Pounce and make friends",
  moonlight:"Gather the fallen stars", bubbles:"Floaty, bubbly jumps", butterfly:"They flutter away!", snow:"Slippery paws", clouds:"Super high jumps", vacuum:"Bop the button!" };
function nextUp(){ for(var c=0;c<2;c++) for(var i=0;i<CHAPTERS[c].length;i++) if(!beatAny(CHAPTERS[c][i])) return [c,i]; return [0,0]; }
function startLevel(c,i){ if(netStart({k:"ch",a:c,i:i})) return; state.run={ch:c,i:i}; startGame(levelNo(c,i), themeById(CHAPTERS[c][i])); }
function payTotal(){ return payMult()*rank()[2]*aMult("dc"); }
function startMode(id){ if(id==="war"){ if(net.on){ $("diffNote").textContent="Cats vs Dogs is for one device. Leave the shared game to play it."; toast("One device only",1500); return; } startWar(); return; } if(netStart({k:"mode",m:id})) return; state.run={mode:id}; startGame(3, themeById(id)); }
function payMult(){ return (save.passes.money&&!save.passOff.money?2:1)*(save.potions.money>0?2:1); }
function speedMult(){ var pw=pow(), boost=(pw.fast?1.25*pw.fast:1)*(state.pw&&state.pw.t>0&&state.playing?(state.pw.k==="candy"?1.6:state.pw.k==="sleigh"?1.4:1):1); var p=save.passes.speed&&!save.passOff.speed, f=save.potions.fast>0; return Math.min(5,Math.min(3.4,boost*(p&&f?2.5:p?2:f?1.5:1)*(1+0.08*up("fast")))*aMult("speed")*(evOn("candy")?1.3:1)); }
function spend(n){ if(save.coins<n){ sfx("bump"); return false; } if(save.coins<DCMAX) save.coins=Math.round((save.coins-n)*10)/10; store(); sfx("coin"); return true; }
function price(n,extra){ n=cost(n); return save.coins>=n ? '<button type="button" class="buy" '+extra+'>'+DC+money(n)+'</button>' : '<button type="button" class="buy poor" disabled>'+DC+money(n)+'</button>'; }
function bottle(c){ return '<svg viewBox="0 0 46 52" aria-hidden="true"><path d="M17 4h12v13l12 21q5 11-7 11H12Q0 49 5 38l12-21z" fill="#fff" stroke="#3b2740" stroke-width="3"/><path d="M11 33h24l4 7q2 6-5 6H12q-7 0-5-6z" fill="'+c+'"/><circle cx="19" cy="39" r="3" fill="#fff"/><path d="M15 4h16" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/></svg>'; }
function ticket(c){ return '<svg viewBox="0 0 46 52" aria-hidden="true"><path d="M3 12h40v9a5 5 0 0 0 0 10v9H3v-9a5 5 0 0 0 0-10z" fill="'+c+'" stroke="#3b2740" stroke-width="3"/><text x="23" y="32" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="17" fill="#3b2740">2x</text></svg>'; }
function renderShop(){
  coinsUI(); $("admRow").hidden=!isAdmin(); $("admShop").textContent=isAdmin()?"You passed the test. You are the admin!":save.adm<0?"You got one wrong, so you can never open Admin again.":"Answer 5 questions to prove you are the admin!"; $("admOpen").textContent=isAdmin()?"Open Admin panel":"Take the test"; $("admOpen").hidden=save.adm<0; var box=$("skinList");
  if(!box.children.length) SKINS.forEach(function(s){ var d=document.createElement("div"); d.className="skin"; d.style.setProperty("--c",s.c); d.innerHTML='<canvas width="270" height="276" role="img" aria-label="'+s.name+' skin"></canvas><b></b><p class="pw"></p><div></div>'; box.appendChild(d); });
  SKINS.forEach(function(s,i){ var d=box.children[i], c=d.querySelector("canvas"), k=skinCanvas(s.id), own=save.skins[s.id], on=save.skin===s.id;
    if(k && !c._ok){ c.getContext("2d").drawImage(k,0,0,270,276); c._ok=1; }
    d.classList.toggle("worn",on); d.querySelector("b").textContent=skinName(s); d.querySelector(".pw").textContent=(POW[s.id]||{}).t||""; d.lastChild.innerHTML=on?'<button type="button" class="buy on" disabled>Wearing</button>':own?'<button type="button" class="buy own" data-wear="'+s.id+'">Wear</button>':price(s.price,'data-skin="'+s.id+'" aria-label="Buy '+esc(skinName(s))+' for '+s.price+' daisy coins"'); });
  $("potionList").innerHTML=POTIONS.map(function(p){ var n=save.potions[p.id]; return '<div class="row">'+bottle(p.c)+'<div><b>'+p.name+'</b><p>'+p.desc+' for '+POTION_WINS+' wins.'+(n?" "+n+" wins left.":"")+'</p></div>'+price(p.price,'data-potion="'+p.id+'"')+'</div>'; }).join("");
  $("passList").innerHTML=PASSES.map(function(p){ var own=save.passes[p.id], off=save.passOff[p.id]; return '<div class="row">'+ticket(p.c)+'<div><b>'+p.name+'</b><p>'+p.desc+'.</p></div>'+(own?'<button type="button" class="buy '+(off?"on":"own")+'" data-pass-t="'+p.id+'">'+(off?"Off":"On")+'</button>':price(p.price,'data-pass="'+p.id+'"'))+'</div>'; }).join("");
}
function renderAch(){
  coinsUI(); checkAch();
  $("achList").innerHTML=ACH.map(function(a){ var c=save.claimed[a.id], d=save.done[a.id]; return '<div class="row"><div><b>'+a.name+'</b><p>'+a.how+'</p></div>'+(c?'<button type="button" class="buy on" disabled>Claimed ✓</button>':d?'<button type="button" class="buy own" data-claim="'+a.id+'">Claim '+DC+money(a.pay)+'</button>':'<button type="button" class="buy poor" disabled>'+DC+money(a.pay)+'</button>')+'</div>'; }).join("");
}
function openSheet(id){ sfx("click"); ({shopSheet:renderShop,achSheet:renderAch,upSheet:renderUps,meSheet:renderMe,mulSheet:renderMul,farmSheet:renderFarm,giftSheet:renderGifts,makeSheet:renderCreate,tySheet:renderTy,setSheet:renderSet})[id](); $(id).classList.add("on"); $(id).scrollTop=0; $(id).querySelector("[data-close]").focus(); document.body.style.overflow="hidden"; }
function closeSheets(quiet){ document.querySelectorAll(".sheet").forEach(function(s){ s.classList.remove("on"); }); document.body.style.overflow=""; admClosed(); if(quiet!==true) renderHome(); }
$("shopBtn").addEventListener("click",function(){ openSheet("shopSheet"); });
$("achBtn").addEventListener("click",function(){ openSheet("achSheet"); });
$("bigPlay").addEventListener("click",function(){ var n=nextUp(); startLevel(n[0],n[1]); });
window.addEventListener("keydown",function(e){ if(e.key==="Escape" && document.querySelector(".sheet.on") && !cloud.ask) closeSheets(); });
document.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b||b.disabled) return; var d=b.dataset, find=function(l,id){ return l.filter(function(x){ return x.id===id; })[0]; }, it;
  if("close" in d) closeSheets();
  else if(d.d){ save.diff=d.d; store(); sfx("click"); renderHome(); }
  else if("ty" in d) openTy();
  else if(d.ch) startLevel(+d.ch,+d.i);
  else if(d.mode){ it=themeById(d.mode); if(it.lv&&lvInfo().lv<it.lv) return; if(save.modes[it.id]||it.arena||!it.price) startMode(it.id); else if(spend(cost(it.price))){ save.modes[it.id]=1; store(); renderHome(); } else { $("diffNote").textContent="You need "+money(cost(it.price)-save.coins)+" more daisy coins for "+it.name+"."; b.querySelector(".price").textContent="  "+money(cost(it.price)-save.coins)+" more to go"; } }
  else if(d.skin){ it=find(SKINS,d.skin); if(spend(cost(it.price))){ save.skins[it.id]=1; save.skin=it.id; store(); wearSkin(); sfx("win"); renderShop(); } }
  else if(d.wear){ save.skin=d.wear; store(); sfx("click"); wearSkin(); renderShop(); }
  else if(d.potion){ it=find(POTIONS,d.potion); if(spend(cost(it.price))){ save.potions[it.id]+=POTION_WINS; store(); renderShop(); } }
  else if(d.pass){ it=find(PASSES,d.pass); if(spend(cost(it.price))){ save.passes[it.id]=1; store(); sfx("win"); renderShop(); } }
  else if(d.passT){ save.passOff[d.passT]=save.passOff[d.passT]?0:1; store(); sfx("click"); renderShop(); }
  else if(d.claim && !save.claimed[d.claim]){ it=find(ACH,d.claim); save.claimed[it.id]=1; save.coins+=it.pay; store(); sfx("coin"); renderAch(); }
});

/* ============================== end-of-level card ============================== */
function showCard(o){
  $("winTitle").textContent=o.title; $("winText").textContent=o.text;
  document.querySelector(".win-card .stars").style.display=o.lost?"none":"";
  document.querySelector(".win-card .hero-mini").style.display=o.scene?"none":"";
  $("endingScene").classList.toggle("on",!!o.scene);
  $("wonCoins").classList.toggle("on",!!(o.pay||o.stamps)); $("wonCoins").innerHTML=o.pay||o.stamps?(o.pay?DC+"+"+money(o.pay):"")+(o.stamps?"&nbsp; "+ST+"+"+money(o.stamps):""):"";
  $("xpNews").textContent=o.xp?"+"+o.xp+" XP"+(o.lvUp?" · LEVEL UP! You are level "+o.lvUp:""):"";
  $("achNews").textContent=o.fresh&&o.fresh.length?"New achievement: "+o.fresh.join(", ")+". Claim it on the home page!":"";
  var box=$("endingBtns"); box.innerHTML="";
  if(net.on&&!net.host){ o.buttons=o.buttons.filter(function(x){ return x[0]==="Home"; }); o.text+=" The host picks the next game."; $("winText").textContent=o.text; }
  o.buttons.forEach(function(x,i){ var b=document.createElement("button"); b.type="button"; b.className="ending-btn "+(i?"secondary":"primary"); b.textContent=x[0]; b.onclick=function(){ $("winOverlay").classList.remove("on"); x[1](); }; box.appendChild(b); });
  announce(o.title+" "+o.text);
  var token=state.token; setTimeout(function(){ if(state.playing && token===state.token) $("winOverlay").classList.add("on"); }, reduced?60:o.delay||650);
}
function winLevel(){
  state.won=true; player.ride=null; var id=state.theme.id, d=D(), run=state.run, was2=chapterDone(0);
  var bonus=Math.max(0,300-Math.floor(state.time)*2); state.score+=bonus;
  var pay=(run.own?(net.on?net.host:save.levels.indexOf(run.own)>=0)?0:state.theme.flat:Math.round((state.theme.flat||d.pay)*payTotal()*10)/10), lv0=lvInfo().lv, stamps=Math.round(5*stampMult());
  if(state.theme.arena && save.bossDay[id]!==today()){ save.bossDay[id]=today(); pay=Math.max(BOSS_PAY*aMult("dc"),pay); }
  save.stamps+=stamps; save.xp+=XP[d.id]; save.wins++; if(run.own){ var mine=save.levels.filter(function(l){ return l===run.own; })[0]; if(mine) mine.w=(mine.w||0)+1; } var lv1=lvInfo().lv; if(d.id==="crazy"&&!run.own) (save.beat[id]=save.beat[id]||{}).impossible=1;
  state.mates.forEach(function(m){ var f=friend(m.i); f.got+=state.got[m.i]; f.wins++; });
  save.coins=Math.round((save.coins+pay)*10)/10;
  ["fast","money"].forEach(function(p){ if(save.potions[p]>0) save.potions[p]--; });
  if(!run.own) (save.beat[id]=save.beat[id]||{})[d.id]=1;
  if(d.id==="hard" && !state.bumps) save.flags.crazy=1;
  var fresh=checkAch(); coinsUI();
  sfx("win"); sfx("coin"); burst(player.x+player.w/2, player.y+20, 42, ["#ffc94d","#ff7aa2","#3ecf8e","#38b6e3"]); updateHUD();
  var o={ stamps:stamps, xp:XP[d.id], lvUp:lv1>lv0?lv1:0, pay:pay, fresh:fresh, title:"Level "+state.level+" complete!", text:"Time "+fmtTime(state.time)+" · Score "+state.score, buttons:[] };
  if(id==="boy-boss") o.title="You met the boy!"; if(id==="girl-boss") o.title="Cuddle time! You met the girl!";
  if(run.own){ o.title="You beat "+state.theme.name+"!"; if(!pay) o.text+=". You made this level, so it pays coins only to your friends."; o.buttons.push(["Play again",restartLevel],["My levels",function(){ goHome(); ED=null; openSheet("makeSheet"); }]); }
  else if(run.mode){ o.title={sneaky2:"You escaped the house!",gifts:"You found the key and got home!",kparty:"Best party ever!",prison:"The cats are free!",dim:"You escaped the cat dimension!",war:"The cats win the war!",sneaky:"Super sneaky!","cat-friends":"All the friends are home!",christmas:"Merry Christmas!","new-year":"Happy New Year "+NY+"!"}[id]||"You beat "+state.theme.name+"!"; o.buttons.push(["Play again",restartLevel]); if(id==="new-year"){ o.delay=reduced?60:2600; toast("HAPPY NEW YEAR "+NY+"!",2600); } }
  else if(run.i<CHAPTERS[run.ch].length-1) o.buttons.push(["Next: "+themeById(CHAPTERS[run.ch][run.i+1]).name,function(){ startLevel(run.ch,run.i+1); }],["Play again",restartLevel]);
  else if(run.ch===0){ o.scene=true; o.title="Chapter 1: The End"; o.text="The black cat is your friend now, and everyone goes home together."+(chapterDone(0)&&!was2?" Chapter 2 is open!":""); meow(880,0.11,0.5); meow(660,0.11,1.05);
    if(chapterDone(0)) o.buttons.push(["Start Chapter 2",function(){ startLevel(1,0); }]); else { var n=nextUp(); o.buttons.push(["Play Level "+levelNo(n[0],n[1]),function(){ startLevel(n[0],n[1]); }]); } }
  else { o.title="Chapter 2 complete!"; o.text="Vroom is asleep and all the toys are safe. "+o.text; o.buttons.push(["Play again",restartLevel]); }
  if(party.n>1 && !state.theme.arena) o.text="Collected: "+pName(0)+" "+state.got[0]+state.mates.map(function(m){ return ", "+pName(m.i)+" "+state.got[m.i]; }).join("")+".";
  o.buttons.push(["Home",goHome]); showCard(o);
}
function loseLevel(title,text){
  if(net.on){ netRevive(title); return; }
  state.lost=true; save.flags.lost=1; save.losses++; var fresh=checkAch(); meow(420,0.12); beep(300,120,0.5,"triangle",0.1);
  showCard({ lost:true, title:title, text:text, fresh:fresh, buttons:[["Try again",restartLevel],["Home",goHome]] });
}
/* one bump: knock back, lose a heart (Easy has no hearts to lose) */
function hurt(dir,vy,msg,shake){
  if(player.invuln>0||state.won||state.lost) return;
  if(robotDodge()) return; if(guardHit()) return;
  player.vx=dir*330; player.vy=vy; player.invuln=1.3; player.ride=null; state.bumps++;
  state.shake=reduced?0:shake||6; sfx("bump");
  if(state.maxHearts){ state.hearts--; updateHUD(); if(state.hearts<=0){ if(secondLife()) return; loseLevel("Oh no! Out of hearts","Daisy needs a little nap. You collected "+state.collected+" of "+state.total+"."); return; } }
  toast(msg,1700);
}
/* ============================== profile, upgrades, friends, bosses, farm ============================== */
function renderMe(){ saveNote(); renderFam(); $("whoBtn").hidden=!cloud.col; var L=lvInfo(), c=$("meCat"), k=skinCanvas(save.skin), g=c.getContext("2d"), games=save.wins+save.losses, m=Math.floor(save.secs/60);
  coinsUI(); g.clearRect(0,0,270,276); if(k) g.drawImage(k,0,0,270,276); $("nameIn").value=save.name; $("pLv").textContent="Level "+lvTxt(L.lv); $("pXp").textContent=L.xp+" / "+L.need+" XP"; $("pBar").style.width=L.xp/L.need*100+"%";
  $("ranks").innerHTML=RANKS.map(function(r){ var on=L.lv>=r[1]; return '<div class="'+(on?"on":"")+(r===rank()?" now":"")+'" style="--c:'+r[4]+'"><b>'+r[0]+'</b><span>Level '+r[1]+'</span><span>'+(r[2]>1?r[2]+"x coins":"Start")+(r[3]>1?", "+r[3]+"x stamps":"")+'</span></div>'; }).join(""); $("stats").innerHTML=[["Wins",money(save.wins)],["Coins",DC+money(save.coins)],["Hours played",m<60?m+" min":Math.floor(m/60)+" h "+m%60+" min"],["Achievements",Object.keys(save.done).length+" / "+ACH.length],["Cat skins",Object.keys(save.skins).length+" / "+SKINS.length],["Winning rate",(games?Math.round(save.wins/games*100):0)+" / 100"]].map(function(r){ return "<div><dt>"+r[0]+"</dt><dd>"+r[1]+"</dd></div>"; }).join(""); }
$("nameIn").addEventListener("input",function(){ save.name=this.value.slice(0,12).trim(); store(); coinsUI(); });
function renderUps(){ coinsUI(); $("upList").innerHTML=UPS.map(function(u){ var n=up(u.id), dots=""; for(var i=0;i<u.max;i++) dots+='<s class="'+(i<n?"on":"")+'"></s>';
  return '<div class="row"><div><b>'+u.name+'</b><p>'+u.desc+'.</p><p class="dots">'+dots+n+" / "+u.max+' upgrades</p></div>'+(n>=u.max?'<button type="button" class="buy on" disabled>Done ✓</button>':'<button type="button" class="buy'+(save.stamps>=u.price?'" data-up="'+u.id+'"':' poor" disabled')+'>'+ST+money(u.price)+'</button>')+'</div>'; }).join(""); }
function lookPic(c,look){ var g=c.getContext("2d"), plain=look.slice(0,2)==="c:"; g.clearRect(0,0,c.width,c.height); var k=plain?(heroImg.naturalWidth&&kitten(look.slice(2))):skinCanvas(look); if(k){ if(plain) g.drawImage(k,12,18,78,80); else g.drawImage(k,0,0,100,102); } }
function renderMul(){ renderNet();
  var F=save.friends, most=Math.min(4,F.length+1); if(party.n>most) party.n=1; var n=party.n>1?party.n:0;
  $("friendList").innerHTML=F.length?F.map(function(f,i){ return '<div class="row"><button type="button" class="look" data-look="'+i+'" aria-label="Change the cat of '+esc(f.name)+'"><canvas width="100" height="102"></canvas></button><div><b>'+esc(f.name)+'</b><p>'+f.wins+" wins, "+f.got+' things collected</p><p>Tap the cat to change it</p></div><button type="button" class="buy on" data-unfriend="'+i+'" aria-label="Remove '+esc(f.name)+'">Remove</button></div>'; }).join(""):'<p class="lead">No friends yet. Type a name to add one!</p>';
  $("friendList").querySelectorAll("canvas").forEach(function(c,i){ lookPic(c,F[i].look); });
  $("counts").innerHTML=[2,3,4].map(function(k){ return '<button type="button" data-n="'+k+'" aria-pressed="'+(k===n)+'"'+(k>most?" disabled":"")+'>'+k+' players</button>'; }).join("");
  $("seats").innerHTML=!n?'<p class="lead">'+(most<2?"Add a friend first, then choose 2, 3 or 4 players.":"Choose how many players.")+'</p>':Array.from({length:n},function(_,i){ return '<div class="seat" style="--c:'+PCOL[i]+'"><i>'+(i+1)+'</i>'+(i?'<select id="seat'+i+'" data-seat="'+i+'" aria-label="Player '+(i+1)+'">'+F.map(function(f,j){ return '<option value="'+j+'"'+(party.who[i-1]===j?" selected":"")+'>'+esc(f.name)+'</option>'; }).join("")+'</select>':'<b>'+esc(myName())+'</b>')+'<span>'+KEYNAMES[i]+'</span></div>'; }).join("")+'<p class="lead">Game controllers and touch buttons work too.</p>';
  $("huntBtn").disabled=$("teamBtn").disabled=!n;
}
function setParty(n){ party.n=n; var w=[]; for(var i=0;i<n-1;i++){ var x=party.who[i]; if(x===undefined||x>=save.friends.length||w.indexOf(x)>=0){ x=0; while(w.indexOf(x)>=0||(party.who.indexOf(x)>i&&save.friends.length>n)) x++; } w.push(x); } party.who=w; }
$("addForm").addEventListener("submit",function(e){ e.preventDefault(); var v=$("addIn").value.trim().slice(0,12), m=$("addMsg"); if(!v){ m.textContent="Type a name first."; return; } if(save.friends.some(function(f){ return f.name.toLowerCase()===v.toLowerCase(); })){ m.textContent=v+" is already your friend."; return; }
  save.friends.push({name:v,look:"c:"+FRIENDS[save.friends.length%6][1],wins:0,got:0}); $("addIn").value=""; m.textContent=v+" is your friend now!"; store(); sfx("collect"); renderMul(); });
$("seats").addEventListener("change",function(e){ var s=+e.target.dataset.seat-1, v=+e.target.value, o=party.who.indexOf(v); if(o>=0) party.who[o]=party.who[s]; party.who[s]=v; renderMul(); });
$("huntBtn").addEventListener("click",function(){ startHunt(Math.floor(Math.random()*party.n)); });
$("teamBtn").addEventListener("click",function(){ closeSheets(); $("bigPlay").scrollIntoView({block:"center"}); });
function renderTeam(){ var t=$("team"); t.hidden=party.n<2&&!net.on; if(net.on){ t.innerHTML="<b>Shared game "+esc(net.code)+":</b> <span>"+net.ps.map(function(p){ return esc(p.n); }).join(", ")+(net.host?". Pick any level!":". The host picks the level.")+"</span>"; return; } if(party.n<2) return; var a=[]; for(var i=0;i<party.n;i++) a.push(esc(pName(i))); t.innerHTML='<b>Team play is on:</b> <span>'+a.join(", ")+'. Pick any level!</span><button type="button" class="top-btn" data-solo>Play alone</button>'; }
function renderBosses(){ var ok=lvInfo().lv>=BOSS_LV; $("cbNote").textContent=ok?"Each boss pays 500 once a day":"Reach player level "+BOSS_LV+" to fight them";
  $("bosses").innerHTML=CATBOSS.map(function(m){ var paid=save.bossDay[m.id]===today(); return '<button type="button" class="level-card boss'+(ok?"":" locked")+'" style="--c:'+m.c+';--d:'+m.d+'" data-mode="'+m.id+'"'+(ok?"":" disabled")+'><canvas width="180" height="184" data-sk="'+m.skin+'" aria-hidden="true"></canvas><b>'+m.name+'</b><span class="sub">'+m.desc+'</span><span class="price">'+(ok?paid?"&nbsp;&nbsp;Beaten today ✓":DC+"Win 500":"&nbsp;&nbsp;Level "+BOSS_LV)+'</span></button>'; }).join("");
  $("bosses").querySelectorAll("canvas").forEach(function(c){ var k=skinCanvas(c.dataset.sk); if(k) c.getContext("2d").drawImage(k,0,0,180,184); }); }
function farmCard(){ var ok=lvInfo().lv>=FARM_LV, own=save.farmOwn; return '<button type="button" class="level-card'+(ok||own?"":" locked")+'" style="--c:#3f7d2c;--d:#27541a" data-farm'+(ok||own?"":" disabled")+'><b>DC Farmer</b><span class="sub">Grow daisies that bloom into coins!</span><span class="price">'+(own?"&nbsp;&nbsp;"+(farmReady()?"Ready to pick!":"Open"):DC+money(cost(FARM_PRICE))+(ok?"":" · Level "+FARM_LV))+'</span></button>'; }
function farmReady(){ var n=Date.now(); return save.farm.plots.some(function(p){ return p&&p!==1&&n-p>=FARM_MS; }); }
/* plots: 0/undefined empty, a time = planted then, 1 = picked today */
function renderFarm(){
  coinsUI(); var f=save.farm, now=Date.now(), growing=f.plots.some(function(p){ return p>1; }); if(f.day!==today()&&!growing){ f.day=today(); f.plots=[]; }
  var left=0; $("farm").innerHTML=Array.from({length:FARM_PLOTS},function(_,i){ var p=f.plots[i]||0, q=p>1?clamp((now-p)/FARM_MS,0,1):0, st=p===1?"done":!p?"empty":q>=1?"ripe":"grow", h=18+q*62; if(p!==1) left++;
    var m=Math.max(1,Math.ceil((FARM_MS-(now-p))/60000)), txt={done:"Picked ✓",empty:"Tap to plant",ripe:"Pick +"+FARM_EACH,grow:m+" min"}[st];
    return '<button type="button" data-plot="'+i+'" class="'+st+'"'+(st==="done"||st==="grow"?" disabled":"")+'><svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="102" rx="54" ry="15" fill="#5c361d"/><ellipse cx="60" cy="98" rx="50" ry="12" fill="#7a4a2a"/>'+(p>1?'<path d="M60 98Q56 '+(98-h/2)+' 60 '+(98-h)+'" stroke="#3f9a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M59 '+(98-h*0.35)+'q-22-4-24-18 20 0 24 18zM60 '+(98-h*0.5)+'q22-4 24-18-20 0-24 18z" fill="#5cb84f"/>'+(q>=1?Array.from({length:10},function(_,a){ return '<ellipse cx="60" cy="-0" rx="7" ry="14" fill="#fff" stroke="#c9d2de" transform="translate(0 '+(98-h)+') rotate('+a*36+' 60 0) translate(0 -20)"/>'; }).join("")+'<circle cx="60" cy="'+(98-h)+'" r="15" fill="#ffc94d" stroke="#b97a12" stroke-width="3"/><text x="60" y="'+(103-h)+'" text-anchor="middle" font-size="14" font-weight="800" fill="#6b4300">dc</text>':q>0.5?'<circle cx="60" cy="'+(98-h)+'" r="'+(5+q*7)+'" fill="#fff" stroke="#8fc77a" stroke-width="4"/>':""):"")+'</svg><b>'+txt+'</b></button>'; }).join("");
  $("farmMsg").textContent=!left?"All picked! You got 750 coins today. Come back tomorrow for new seeds.":"Plant 6 daisies. They grow for 1 hour, even while you play or the game is closed. Then pick them for "+FARM_EACH+" coins each: 750 a day!";
}
setInterval(function(){ if($("farmSheet").classList.contains("on")) renderFarm(); },15000);
$("upBtn").addEventListener("click",function(){ openSheet("upSheet"); }); $("mulBtn").addEventListener("click",function(){ openSheet("mulSheet"); }); $("meBtn").addEventListener("click",function(){ openSheet("meSheet"); });
document.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b||b.disabled) return; var d=b.dataset, u, f=save.farm;
  if(d.up){ u=UPS.filter(function(x){ return x.id===d.up; })[0]; if(save.stamps>=u.price&&up(u.id)<u.max){ save.stamps-=u.price; save.up[u.id]=up(u.id)+1; store(); sfx("win"); renderUps(); } }
  else if(d.n){ netLeave(true); setParty(+d.n); sfx("click"); renderMul(); }
  else if("solo" in d){ party.n=1; buildPads(); renderHome(); }
  else if(d.look){ var F=save.friends[+d.look], L=looks(); F.look=L[(L.indexOf(F.look)+1)%L.length]; store(); sfx("click"); renderMul(); }
  else if(d.unfriend){ save.friends.splice(+d.unfriend,1); party.n=1; party.who=[]; store(); renderMul(); }
  else if("farm" in d){ if(!save.farmOwn){ if(!spend(cost(FARM_PRICE))) return; save.farmOwn=1; store(); } openSheet("farmSheet"); }
  else if(d.plot){ var i=+d.plot,p=f.plots[i]||0; if(!p){ if(!f.plots.some(function(q){ return q; })) f.day=today(); f.plots[i]=Date.now(); sfx("jump"); } else if(p>1&&Date.now()-p>=FARM_MS){ f.plots[i]=1; save.coins+=FARM_EACH; sfx("coin"); } store(); renderFarm(); }
});
