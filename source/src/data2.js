/* ============================== second batch of ideas ============================== */
var CATBOSS = [
 { id:"cb-ninja", name:"Shadow the Ninja", skin:"ninja", hp:3, moves:["dash"], c:"#3a3a5c", d:"#1f1f38", desc:"Super fast dashes. Jump over him!", sky:["#2a1c3f","#b3485a"], hill:"#4a2a50", hill2:"#33203f", ground:"#33243d", groundTop:"#a83a48", night:true, line:"You can't catch me!" },
 { id:"cb-chonk", name:"Big Chonk", skin:"fat", hp:3, moves:["slam"], c:"#b8641a", d:"#7c410c", desc:"His belly flop shakes the ground!", sky:["#ffd79a","#fff1d0"], hill:"#f2b774", hill2:"#dd9450", ground:"#8a5532", groundTop:"#f0a048", line:"Is that a snack?" },
 { id:"cb-piano", name:"Maestro Meow", skin:"piano", hp:4, moves:["notes","notes","slam"], c:"#8c2f4b", d:"#5c1a2e", desc:"Dodge the flying music notes.", sky:["#5c1a2e","#c2566a"], hill:"#7a2840", hill2:"#641f34", ground:"#4a2430", groundTop:"#e0b04a", night:true, line:"Listen to my song!" },
 { id:"cb-king", name:"King Kat", skin:"king", hp:5, moves:["dash","notes","slam"], c:"#9c6a00", d:"#684600", desc:"He knows every trick.", sky:["#3a2a7a","#e29a5a"], hill:"#5a4090", hill2:"#46327a", ground:"#4a3570", groundTop:"#ffc94d", night:true, line:"Bow to the King!" }
];
CATBOSS.forEach(function(b){ b.collect="heart"; b.collectLabel="Bops"; b.itemName="bops"; b.total=b.hp; b.arena=true; b.noRoll=true; b.hazard=null; b.decor="none"; b.gravity=1650; b.jump=795; b.friction=0.8; b.accent=b.groundTop; b.platform=b.d; b.platformTop=b.groundTop;
  b.goalText="Dodge "+b.name+"! When he gets tired and sits down, jump on his head. "+b.hp+" bops to win."; });
var BOSS_LV=10, FARM_LV=15, FARM_PRICE=1000, BOSS_PAY=500, FARM_PLOTS=6, FARM_EACH=125, FARM_MS=3600000;
DIFFS.push({ id:"crazy", name:"Crazy", pay:500, hearts:1, speed:2.1, extra:11, len:2, clock:36, c:"#5a1fa8", note:"1 heart, everything at super speed. Good luck!" });
SKINS.push(
 { id:"flower", name:"Daisy Chain Cat", price:8700, c:"#bfe8d2" },
 { id:"captain", name:"Captain Cat", price:8800, c:"#f5d6a0" },
 { id:"french", name:"French Cat", price:12500, c:"#b9cff5" },
 { id:"fat", name:"Fat Cat", price:75000, c:"#ffd0a6" },
 { id:"piano", name:"Pianist Cat", price:350000, c:"#e6b3c2" },
 { id:"muscle", name:"Muscular Cat", price:450000, c:"#a9dcf0" },
 { id:"king", name:"King Kat", price:500000, c:"#c9b6f5" });
SKINS.sort(function(a,b){ return a.price-b.price; });
PASSES.push({ id:"stamps", name:"2x Stamps", price:15000, c:"#ff8fb0", desc:"Double stamps forever" });
ACH.push(
 { id:"best", name:"The Best", pay:3000, how:"Win 100 times", ok:function(){ return save.wins>=100; } },
 { id:"theimp", name:"The Impossible", pay:5000, how:"Win 1,000 times", ok:function(){ return save.wins>=1000; } });
var UPS = [
 { id:"fast", name:"Faster", price:100, max:5, desc:"Run 8% faster each time" },
 { id:"stamps", name:"2x Stamps", price:1000, max:3, desc:"Doubles your stamps each time" },
 { id:"cheap", name:"Less Price", price:15000, max:2, desc:"Everything in the shop costs 15% less each time" },
 { id:"crazy", name:"Crazy Mode", price:100000, max:1, desc:"Unlocks a mode harder than Impossible. Each win pays 500" }
];
var XP = { easy:20, normal:35, hard:60, impossible:150, crazy:300 };
function up(id){ return save.up[id]||0; }
function xpNeed(l){ return 100+(l-1)*25; }               /* every level needs more XP */
function lvInfo(){ var l=Math.max(1,Math.floor(Math.sqrt(6.25+0.08*(save.xp+75))-2.5)), x; while(l>1&&xpAt(l)>save.xp) l--; while(xpAt(l+1)<=save.xp) l++; x=save.xp-xpAt(l); return {lv:l,xp:x,need:xpNeed(l)}; }
function stampMult(){ return aMult("stamp")*rank()[3]*Math.pow(2,up("stamps"))*(save.passes.stamps&&!save.passOff.stamps?2:1); }
function cost(n){ return Math.round(n*(1-0.15*up("cheap"))); }
function today(){ var d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
function myName(){ return save.name||"Player 1"; }
