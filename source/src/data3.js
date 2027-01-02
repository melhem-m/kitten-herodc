/* ============================== third batch: ranks, daily gifts, two modes, created levels ============================== */
FARM_LV=5;
var RANKS=[ ["Bronze I",1,1,1,"#b9733a"],["Bronze II",10,1.1,1,"#b9733a"],["Bronze III",20,1.2,1.1,"#b9733a"],["Silver I",35,1.3,1.1,"#8391a8"],["Silver II",50,1.4,1.1,"#8391a8"],["Silver III",60,1.5,1.1,"#8391a8"],["Gold I",100,2,1.1,"#d99a16"] ];
function rank(){ var l=lvInfo().lv, r=RANKS[0]; RANKS.forEach(function(x){ if(l>=x[1]) r=x; }); return r; }
var GIFTS=[[60,100,"1 min"],[300,250,"5 min"],[900,500,"15 min"],[1800,1000,"30 min"],[3600,2000,"1 hour"],[9000,100000,"2 h 30 min"]];
function dayPlay(){ if(save.day.d!==today()) save.day={ d:today(), s:0, c:{} }; if(!save.day.c) save.day.c={}; return save.day; }
var tickAcc=0;
function tickPlay(dt){ var p=dayPlay(), a=p.s; p.s=(+p.s||0)+dt; save.secs+=dt; tickAcc+=dt; GIFTS.forEach(function(g){ if(a<g[0]&&p.s>=g[0]) toast("Gift ready: "+g[2]+" played! Pick it up at home.",2600); }); if(tickAcc>20){ tickAcc=0; store(); } }
function giftsReady(){ var p=dayPlay(); return GIFTS.filter(function(g,i){ return p.s>=g[0]&&!p.c[i]; }).length; }
MODES.push(
 { id:"sneaky2", name:"Sneaky II", price:345, flat:400, c:"#6b2f4f", d:"#451a31", desc:"Escape the house. Super hard! Win 400.", collect:"key", collectLabel:"Keys", itemName:"keys", total:4, house:true,
   sky:["#e8c9a0","#f4dfbf"], hill:"#e8c9a0", hill2:"#e8c9a0", ground:"#8a5230", groundTop:"#b87346", platform:"#8a5530", platformTop:"#c98250", accent:"#ffc94d", gravity:1650, jump:795, friction:0.72, hazard:null, noRoll:true, decor:"none",
   goalText:"Find 4 keys and escape to your friends! Stand still behind furniture to hide. If the boy or girl sees you, you are caught!" },
 { id:"war", name:"Cats vs Dogs", price:285, flat:750, c:"#c2571b", d:"#85370b", desc:"Lead the cat army. First to 3 wins 750!", collect:"heart", collectLabel:"Rounds", itemName:"rounds", total:3, sky:["#8fd3f0","#e9f6d8"], ground:"#7a5230", groundTop:"#5cb84f", friction:0.8, gravity:1650, jump:795 });
MODES.push(
 { id:"gifts", special:true, name:"Raining Gifts", price:200, flat:625, c:"#1f6fa8", d:"#124769", desc:"The key is inside a present! Win 625.", collect:"key", collectLabel:"Key", itemName:"key", total:1, w:1700, rain:true, night:true, noRoll:true, xmas:true,
   sky:["#1b2f66","#7f9fd6"], hill:"#b9cdec", hill2:"#93b0da", ground:"#5f7fa8", groundTop:"#ffffff", platform:"#8a5a44", platformTop:"#ffffff", accent:"#ffd94d", gravity:1650, jump:795, friction:0.8, hazard:null, decor:"snow",
   goalText:"You are locked out! Open the falling presents until you find the key, then run home. Dark presents go BOOM." },
 { id:"kparty", special:true, name:"The King's Party", price:0, lv:40, flat:100, c:"#9a3fb0", d:"#642474", desc:"Cats party, have fun! Win 100.", collect:"balloon", collectLabel:"Pops", itemName:"balloons", total:16, w:1400, disco:true, night:true, noRoll:true,
   sky:["#2a1450","#7a2f86"], hill:"#3d1d68", hill2:"#321757", ground:"#2a1450", groundTop:"#ff6fc0", platform:"#5a2f9a", platformTop:"#ffd94d", accent:"#ffd94d", gravity:1650, jump:795, friction:0.8, hazard:null, decor:"none",
   goalText:"Party time! Pop all 16 balloons with everyone. Use the springs to bounce up high." });
MODES.push(
 { id:"prison", name:"Loot and Buy Cats", price:7500, flat:10000, c:"#3b3f8f", d:"#25285e", desc:"Beat the guard, crack the code, free the cats! Win 10,000.", collect:"key", collectLabel:"Done", itemName:"steps", total:14, w:4700, prison:true, night:true, noRoll:true,
   sky:["#101b42","#3a4c86"], hill:"#26386e", hill2:"#1d2a55", ground:"#3a3e52", groundTop:"#6b7088", platform:"#5a6078", platformTop:"#c9d2de", accent:"#ffd94d", gravity:1650, jump:795, friction:0.72, hazard:null, decor:"none",
   goalText:"Everyone is sleeping. Sneak out of the house! Stop when somebody opens their eyes, and jump over the squeaky toys." },
 { id:"dim", special:true, name:"Cat Dimension", price:0, flat:450, c:"#7a2fc0", d:"#4c1a80", desc:"Find the real escape hole! Win 450.", collect:"star", collectLabel:"Escape", itemName:"layers", total:3, w:2600, dim:true, night:true, noRoll:true,
   sky:["#2a0f5c","#8a3aa8"], hill:"#4a1f80", hill2:"#3a1768", ground:"#3a1768", groundTop:"#ff8ae0", platform:"#5a2f9a", platformTop:"#8ff0ff", accent:"#ffe27a", gravity:1150, jump:770, friction:0.8, hazard:null, decor:"none",
   goalText:"You are in the cat dimension! Only one hole is real, and it moves if you guess wrong! Follow the hot and cold sign. Escape 3 layers to get out." });
ACH.push(
 { id:"lucky", name:"Gift Lucky", pay:450, how:"Beat Raining Gifts", ok:function(){ return beatAny("gifts"); } },
 { id:"noob", name:"Cat Tycoon Noob", pay:25, how:"Start Cat Tycoon for the first time", ok:function(){ return !!save.flags.tycoon; } },
 { id:"b1", name:"Beaten Shadow the Ninja", pay:250, how:"Beat Shadow the Ninja", ok:function(){ return beatAny("cb-ninja"); } },
 { id:"silver", name:"Silver Rank", pay:200, how:"Reach player level 35", ok:function(){ return lvInfo().lv>=35; } },
 { id:"gold", name:"Gold Rank", pay:500, how:"Reach player level 100", ok:function(){ return lvInfo().lv>=100; } },
 { id:"b2", name:"Beaten Big Chonk", pay:300, how:"Beat Big Chonk", ok:function(){ return beatAny("cb-chonk"); } },
 { id:"b3", name:"Beaten Maestro Meow", pay:350, how:"Beat Maestro Meow", ok:function(){ return beatAny("cb-piano"); } },
 { id:"b4", name:"Beaten King Kat", pay:400, how:"Beat King Kat", ok:function(){ return beatAny("cb-king"); } },
 { id:"made", name:"Created First Level", pay:20, how:"Make and save your own level", ok:function(){ return save.levels.length>0; } });
