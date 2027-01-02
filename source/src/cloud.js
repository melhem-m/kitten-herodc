/* ============================== where progress is kept ==============================
   1. this browser (always tried)   2. the page's own private database: one record per player   3. a save code to copy */
function saveSoon(){ if(!cloud.col||cloud.ask||cloud.busy) { cloud.again=true; return; } clearTimeout(cloud.timer); cloud.timer=setTimeout(pushSave,1200); }
function saveBody(){ var c={}; for(var k in save) if(k!=="at") c[k]=save[k]; return JSON.stringify(c); }
function played(s){ return s.wins>0||s.losses>0||s.coins!==15||!!s.name||s.friends.length>0; }
function pushSave(){
  clearTimeout(cloud.timer); if(!cloud.col||cloud.ask||cloud.busy||!played(save)) return;
  if(!save.slot) { save.slot="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,7); keepLocal(); }
  var body=saveBody(); if(body===cloud.last) return; cloud.busy=true; cloud.again=false; var slot=save.slot;
  cloud.col.doc(slot).set({ save:body, name:save.name||"Player", lv:lvInfo().lv, at:save.at||Date.now() }).then(function(){ cloud.last=body; cloud.state="online"; cloud.list[slot]={ body:body, at:save.at||0 }; },function(){ cloud.state="error"; cloud.again=true; }).then(function(){ cloud.busy=false; saveNote(); if(cloud.again) cloud.timer=setTimeout(pushSave,cloud.state==="error"?15000:1200); });
}
function readSave(text){ /* accept only what a real save looks like */
  var o=JSON.parse(text), base=JSON.parse(FRESH), out={}; if(!o||typeof o!=="object") throw 0;
  for(var k in base){ var v=o[k], b=base[k]; out[k]=v===undefined||v===null||typeof v!==typeof b||Array.isArray(v)!==Array.isArray(b)||(typeof v==="number"&&!isFinite(v))?b:v; }
  fixIds(out); if(!SKINS.some(function(s){ return s.id===out.skin; })) out.skin="daisy"; out.skins.daisy=1; out.name=out.name.slice(0,12);
  out.potions={ fast:+out.potions.fast||0, money:+out.potions.money||0 };
  out.farm={ day:String(out.farm.day||""), plots:(Array.isArray(out.farm.plots)?out.farm.plots:[]).slice(0,FARM_PLOTS).map(function(p){ return +p||0; }) };
  out.friends=out.friends.slice(0,30).filter(Boolean).map(function(f){ var l=String(f.look); return { name:String(f.name).slice(0,12), look:/^c:#[0-9a-f]{6}$/i.test(l)||SKINS.some(function(s){ return s.id===l; })?l:"c:#ffb060", wins:+f.wins||0, got:+f.got||0 }; });
  out.levels=out.levels.slice(0,LV_MAX).map(cleanLevel).filter(Boolean); out.day={ d:String(out.day.d||""), s:+out.day.s||0, c:out.day.c&&typeof out.day.c==="object"?out.day.c:{} };
  for(var fk in out.fam) if(FAMILY.indexOf(fk)<0||typeof out.fam[fk]!=="string") delete out.fam[fk]; else out.fam[fk]=out.fam[fk].slice(0,12);
  out.ty={ f:+out.ty.f||0, at:+out.ty.at||0, o:TY.map(function(_,i){ return Math.floor(+(out.ty.o||[])[i])||0; }) };
  out.set={ g:["low","normal","high"].indexOf(out.set.g)>=0?out.set.g:"normal", m:["auto","chill","nice","chaos","hyper","fire","off"].indexOf(out.set.m)>=0?out.set.m:"auto", v:clamp(+out.set.v||0,0,100) };
  return out;
}
function useSave(o){ for(var k in o) save[k]=o[k]; party.n=1; party.who=[]; buildPads(); keepLocal(); setGfx(); wearSkin(); if(!state.playing) renderHome(); else coinsUI(); }
var FROMFILE=!/^http/.test(location.protocol);
function saveNote(){
  var t={ wait:"Looking for saved games...", online:"Saved online. It is safe to close the game.", error:"Could not save online just now. Trying again.", device:cloud.local?(FROMFILE?"You opened the game from a file. Some tablets forget the progress of a file, so copy your save code in the profile before you close.":"Saved on this device. Copy a save code now and then to keep it safe."):"This view cannot save. Open the game page, or copy a save code before you close." }[cloud.state];
  $("saveState").textContent=t; var bad=(cloud.state==="device"&&!cloud.local)||cloud.state==="error"; $("saveWarn").classList.toggle("soft",FROMFILE&&cloud.local); $("saveWarn").hidden=!(bad||(FROMFILE&&cloud.state==="device")); $("saveWarn").textContent=t; }
function askWho(must){
  var ids=Object.keys(cloud.list).sort(function(a,b){ return cloud.list[b].at-cloud.list[a].at; }); cloud.ask=!!must; cloud.pend=false;
  $("whoList").innerHTML=ids.map(function(id){ var s; try{ s=readSave(cloud.list[id].body); }catch(e){ return ""; } var keep=save.xp; save.xp=s.xp; var lv=lvInfo().lv; save.xp=keep;
    return '<button type="button" class="who" data-slot="'+esc(id)+'"><canvas width="100" height="102"></canvas><span><b>'+esc(s.name||"Player")+(id===save.slot?" (playing now)":"")+'</b>Level '+lv+", "+money(s.coins)+" coins, "+money(s.wins)+' wins</span></button>'; }).join("")+'<button type="button" class="who new" data-newplayer><span><b>New player</b>Start a new game</span></button>';
  $("whoList").querySelectorAll("[data-slot]").forEach(function(b){ lookPic(b.querySelector("canvas"),readSave(cloud.list[b.dataset.slot].body).skin); });
  document.querySelectorAll(".sheet").forEach(function(s){ s.classList.remove("on"); }); $("whoBack").hidden=!!must; $("whoSheet").classList.add("on"); document.body.style.overflow="hidden";
}
function closeWho(){ cloud.ask=false; $("whoSheet").classList.remove("on"); document.body.style.overflow=""; }
$("whoList").addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var id=b.dataset.slot, first=cloud.ask; sfx("click"); closeWho();
  if(id){ if(id!==save.slot||first){ var o=readSave(cloud.list[id].body); o.slot=id; o.at=cloud.list[id].at; cloud.last=""; useSave(o); } }
  else { if(!first){ pushSave(); var f=JSON.parse(FRESH); useSave(f); } save.slot=""; cloud.last=""; store(); openSheet("meSheet"); $("nameIn").focus(); }
});
$("whoBtn").addEventListener("click",function(){ if(cloud.col&&save.slot) cloud.list[save.slot]={ body:saveBody(), at:save.at||Date.now() }; if(cloud.busy||cloud.again) pushSave(); askWho(false); });
/* save code */
function code(){ return "KITTEN1."+btoa(unescape(encodeURIComponent(saveBody()))); }
$("codeCopy").addEventListener("click",function(){ var t=$("codeBox"); t.value=code(); t.focus(); t.select(); var say=function(m){ $("codeMsg").textContent=m; }; try{ navigator.clipboard.writeText(t.value).then(function(){ say("Copied! Paste it in a note to keep it."); },function(){ say("Select all the text in the box and copy it."); }); }catch(e){ say("Select all the text in the box and copy it."); } });
$("codeLoad").addEventListener("click",function(){ var t=$("codeBox").value.replace(/\s+/g,""), m=$("codeMsg"), o; try{ if(t.indexOf("KITTEN1.")!==0) throw 0; o=readSave(decodeURIComponent(escape(atob(t.slice(8))))); }catch(e){ m.textContent="That is not a save code. Paste the whole code in the box first."; return; }
  if(cloud.sure!==t){ cloud.sure=t; m.textContent="This replaces the game you have now with "+(o.name||"Player")+", "+money(o.coins)+" coins. Tap Load again to do it."; return; }
  cloud.sure=""; o.slot=save.slot; cloud.last=""; useSave(o); store(); renderMe(); m.textContent="Loaded!"; });
function openCloud(tries){
  if(!window.claude||!window.claude.use){ cloud.state="device"; saveNote(); return; }
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(function(r){ if(!r[0]||!r[1]) return null; return r[1].id().then(function(id){ if(!id) return null; var col=r[0].collection("data/users/"+id);
    return col.get().then(function(q){ if(q.metadata&&q.metadata.fromCache) throw new Error("cache"); return { col:col, q:q }; }); }); }).then(function(x){
    if(!x){ cloud.state="device"; saveNote(); return; }
    x.q.docs.forEach(function(d){ var v=d.data(); if(v&&typeof v.save==="string"){ try{ readSave(v.save); cloud.list[d.id]={ body:v.save, at:+v.at||0 }; }catch(e){} } });
    cloud.col=x.col; cloud.state="online"; var mine=save.slot&&cloud.list[save.slot];
    if(mine){ var o=readSave(mine.body); if(o.secs>save.secs||(o.secs===save.secs&&mine.at>(save.at||0))){ o.slot=save.slot; o.at=mine.at; cloud.last=mine.body; useSave(o); } else pushSave(); }
    else if(!save.slot&&Object.keys(cloud.list).length&&!cloud.had){ if(state.playing) cloud.pend=true; else askWho(true); }
    else pushSave();
    saveNote();
  }).catch(function(){ cloud.state="error"; saveNote(); setTimeout(function(){ openCloud(tries+1); },Math.min(60000,4000*(tries+1))); });
}
document.addEventListener("visibilitychange",function(){ if(document.hidden){ store(); pushSave(); } });
window.addEventListener("pagehide",function(){ store(); pushSave(); });
