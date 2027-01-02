/* ============================== extra worlds ============================== */
var NY = (function(){ var d=new Date(); return d.getMonth()>5 ? d.getFullYear()+1 : d.getFullYear(); })();
var VACUUM = {
  id:"vacuum", name:"Vroom the Vacuum", tag:"Chapter 2 boss",
  desc:"Vroom gobbled up the toys! Bop his button when he gets tired.",
  collect:"mouse", collectLabel:"Power", itemName:"toy mice",
  sky:["#f6c98f","#fde8c8"], hill:"#e9a877", hill2:"#c97b5c",
  ground:"#7a4a35", groundTop:"#d9596b", platform:"#8a5a44", platformTop:"#f0b36a",
  accent:"#d9596b", gravity:1650, jump:795, friction:0.80, hazard:null, decor:"none", boss:"vacuum", meter:true,
  goalText:"Boss! Collect 5 toy mice and bop Vroom's red button 3 times. The button only works when he is tired, so run away while he sucks!"
};
var MODES = [
 { id:"sneaky", name:"The Sneaky", price:100, c:"#3b3f78", d:"#23264f", desc:"Freeze when the owl looks!",
   collect:"fish", collectLabel:"Fish", itemName:"golden fish", total:6, night:true,
   sky:["#161d45","#3d4684"], hill:"#26315e", hill2:"#1c2649", ground:"#2c2747", groundTop:"#3f6a5c", platform:"#4a4370", platformTop:"#5f8a78",
   accent:"#ffd94d", gravity:1650, jump:795, friction:0.72, hazard:null, decor:"fireflies", sneaky:true, noRoll:true,
   goalText:"Sneak the golden fish home! When the owl opens its eyes, FREEZE or hide in a bush. Move when it sleeps." },
 { id:"cat-friends", name:"Cat Friends", price:250, c:"#d9643a", d:"#9c3f1e", desc:"Find 6 kittens. They follow you!",
   collect:"friend", collectLabel:"Friends", itemName:"kitten friends", total:6,
   sky:["#7fd4f7","#fff0c9"], hill:"#b7e58c", hill2:"#84cb6a", ground:"#7a5230", groundTop:"#4fbf67", platform:"#b07a45", platformTop:"#57c96e",
   accent:"#ff8a4d", gravity:1650, jump:795, friction:0.80, hazard:"yarn", rollers:2, decor:"flowers",
   goalText:"Six kittens are lost! Touch each one and they will follow you. Bring everyone home to the basket." },
 { id:"christmas", name:"Christmas Mode", price:275, c:"#b3283a", d:"#7a1624", desc:"Slide on ice, grab the presents!",
   collect:"present", collectLabel:"Presents", itemName:"presents", total:7, night:true, xmas:true,
   sky:["#1f3f6e","#8fb8dc"], hill:"#c9dff0", hill2:"#a9c8e2", ground:"#6f8fae", groundTop:"#ffffff", platform:"#9c4a3c", platformTop:"#ffffff",
   accent:"#e0394d", gravity:1650, jump:795, friction:0.95, hazard:"yarn", rollers:2, snowballs:true, decor:"snow",
   goalText:"Collect all 7 presents before Santa Paws comes! The ice is slippery, and watch the rolling snowballs." },
 { id:"new-year", name:"New Year's Mode", price:350, c:"#7a3bb5", d:"#4e2080", desc:"Light every rocket before midnight!",
   collect:"rocket", collectLabel:"Rockets", itemName:"rockets", total:8, night:true, party:true,
   sky:["#1a1440","#5b2f7d"], hill:"#3a2a66", hill2:"#2a1d50", ground:"#33244f", groundTop:"#8a5ac0", platform:"#5a3f8a", platformTop:"#ffc94d",
   accent:"#ffc94d", gravity:1650, jump:795, friction:0.80, hazard:"yarn", rollers:1, decor:"none",
   goalText:"Light all 8 rockets and get home before the clock hits midnight!" }
];
var CHAPTERS = [["meadow","yarn","boy-boss","girl-boss","black-cat"],
                ["moonlight","bubbles","butterfly","snow","clouds","vacuum"]];
var CARD = { meadow:["#1d86b5","#125e82"], yarn:["#cf3a68","#932446"], "boy-boss":["#1d7f50","#125737"], "girl-boss":["#8450c9","#5b3392"], "black-cat":["#2b2f52","#14172d"],
  moonlight:["#37469c","#222d6b"], bubbles:["#1a8394","#105a67"], butterfly:["#9049bd","#643085"], snow:["#4674a3","#2d5178"], clouds:["#2f7bc2","#1d5589"], vacuum:["#b8472f","#7d2c1b"] };

/* ============================== difficulty: prices from the plan ============================== */
var DIFFS = [
 { id:"easy", name:"Easy", pay:5, hearts:0, speed:0.85, extra:0, len:1, clock:75, c:"#1d7f50", note:"No hearts to lose. Just have fun!" },
 { id:"normal", name:"Normal", pay:7.5, hearts:5, speed:1, extra:2, len:1.15, clock:55, c:"#1d7cab", note:"5 hearts. A few things to dodge." },
 { id:"hard", name:"Hard", pay:15, hearts:3, speed:1.35, extra:4, len:1.4, clock:42, c:"#b8571a", note:"3 hearts. Everything is faster!" },
 { id:"impossible", name:"Impossible", pay:100, hearts:1, speed:1.8, extra:9, len:1.8, clock:36, c:"#a3203f", note:"1 heart. One bump and it's over!" }
];
var SKINS = [
 { id:"daisy", name:"Daisy", price:0, c:"#aee3f5" },
 { id:"super", name:"Super Cat", price:450, c:"#cdb9f2" },
 { id:"candy", name:"Candy Cat", price:575, c:"#c6f2e6" },
 { id:"santa", name:"Santa Cat", price:750, c:"#bcd9ee" },
 { id:"furry", name:"Furry Cat", price:1250, c:"#cfe8b0" },
 { id:"curly", name:"Curly Cat", price:4500, c:"#ffe0a3" },
 { id:"ribbon", name:"Ribbon Cat", price:4500, c:"#f7c6d9" },
 { id:"ninja", name:"Ninja Cat", price:5275, c:"#e8a08f" },
 { id:"remaster", name:"Daisy Remastered", price:10000, c:"#4b4fa3" },
 { id:"hamster", name:"Hamster Cat", price:25000, c:"#bfe3c0" },
 { id:"queen", name:"Queen Daisy", price:250000, c:"#f3a9bd" }
];
var POTIONS = [
 { id:"fast", name:"Fast Potion", price:250, c:"#23b5d3", desc:"Run 1.5 times faster" },
 { id:"money", name:"2x Money Potion", price:500, c:"#ffc02e", desc:"Double coins when you win" }
];
var PASSES = [
 { id:"money", name:"2x Money", price:10000, c:"#ffc02e", desc:"Double coins forever" },
 { id:"speed", name:"2x Speed", price:7500, c:"#23b5d3", desc:"Run twice as fast forever" }
];
var POTION_WINS = 10;
function beatOn(id,d){ return !!(save.beat[id] && save.beat[id][d]); }
function beatAny(id){ return !!save.beat[id]; }
function wonOn(d){ return Object.keys(save.beat).some(function(k){ return save.beat[k][d]; }); }
function chapterDone(c){ return CHAPTERS[c].every(beatAny); }
var ACH = [
 { id:"easy", name:"Easy mode", pay:5, how:"Win a level on Easy", ok:function(){ return wonOn("easy"); } },
 { id:"normal", name:"Normal", pay:10, how:"Win a level on Normal", ok:function(){ return wonOn("normal"); } },
 { id:"hard", name:"Hard", pay:15, how:"Win a level on Hard", ok:function(){ return wonOn("hard"); } },
 { id:"impossible", name:"Impossible", pay:75, how:"Win a level on Impossible", ok:function(){ return wonOn("impossible"); } },
 { id:"rich", name:"The Rich", pay:150, how:"Have 1,000 daisy coins at once", ok:function(){ return save.coins>=1000; } },
 { id:"start", name:"New Starting", pay:25, how:"Win your very first level", ok:function(){ return Object.keys(save.beat).length>0; } },
 { id:"good", name:"The Good", pay:50, how:"Beat all of Chapter 1", ok:function(){ return chapterDone(0); } },
 { id:"friends", name:"Friends", pay:7.5, how:"Make friends with the black cat", ok:function(){ return !!save.flags.friend; } },
 { id:"lost", name:"Lost", pay:5, how:"Run out of hearts one time", ok:function(){ return !!save.flags.lost; } },
 { id:"crazy", name:"Crazy", pay:35, how:"Win on Hard without one bump", ok:function(){ return !!save.flags.crazy; } },
 { id:"god", name:"The God", pay:1000, how:"Beat Chapters 1 and 2 on Impossible", ok:function(){ return CHAPTERS[0].concat(CHAPTERS[1]).every(function(id){ return beatOn(id,"impossible"); }); } }
];
/* ============================== saved progress ============================== */
var SAVE_KEY = "daisy-kitten-hero-v1";
var save = { coins:15, diff:"easy", skins:{daisy:1}, skin:"daisy", modes:{}, passes:{}, passOff:{}, potions:{fast:0,money:0}, beat:{}, flags:{}, done:{}, claimed:{},
  name:"", stamps:0, xp:0, wins:0, losses:0, secs:0, streak:0, up:{}, friends:[], farm:{day:"",plots:[]}, farmOwn:0, bossDay:{}, slot:"", at:0, day:{d:"",s:0,c:{}}, levels:[], fam:{}, adm:0, set:{g:"normal",m:"auto",v:45}, ty:{f:0,at:0,o:[]} };
/* skins that were renamed: matched by number so old saves keep them */
var OLDID={"95358580":"curly","100820":"ribbon","101011675":"flower","1077793604":"captain"};
function newId(id){ return OLDID[hashStr(String(id))]||id; }
function fixIds(s){ var k={}; for(var i in s.skins) k[newId(i)]=s.skins[i]; s.skins=k; s.skin=newId(s.skin); s.friends.forEach(function(f){ if(f) f.look=newId(f.look); }); return s; }
var FRESH = JSON.stringify(save), cloud = { col:null, state:"wait", list:{}, last:"", busy:false, again:false, ask:false, pend:false, local:false, had:false, timer:0 };
try{ var old = JSON.parse(localStorage.getItem(SAVE_KEY)||"null"); if(old) for(var sk in save) if(old[sk]!==undefined) save[sk]=old[sk]; if(old && old.wins===undefined) save.wins=Object.keys(save.beat).length; cloud.had=!!(old && (old.wins>0 || Object.keys(old.beat||{}).length)); }catch(e){}
fixIds(save);
function keepLocal(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(save)); cloud.local=true; }catch(e){ cloud.local=false; } }
function store(){ save.at=Date.now(); keepLocal(); saveSoon(); }
function D(){ if(net.on && net.go && state.playing){ var nd=DIFFS.filter(function(d){ return d.id===net.go.d; })[0]; if(nd) return nd; } return DIFFS.filter(function(d){ return d.id===save.diff && (d.id!=="crazy"||save.up.crazy); })[0] || DIFFS[0]; }
function money(n){ if(n>=1e15) return "∞"; if(n>=1e9) return (Math.floor(n/(n>=1e12?1e12:1e9)*100)/100).toLocaleString("en-US")+(n>=1e12?"T":"B"); return (Math.round(n*10)/10).toLocaleString("en-US"); }
