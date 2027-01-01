/* ============================== more skins ============================== */
function note(g,x,y,s,col){ g.save(); g.translate(x,y); g.scale(s,s); shp(g,col,5,function(p){ p.ellipse(0,0,17,13,-0.4,0,6.284); }); g.strokeStyle=INK; g.lineWidth=8; g.beginPath(); g.moveTo(15,-4); g.lineTo(15,-62); g.quadraticCurveTo(42,-52,40,-26); g.stroke(); g.restore(); }
PAINT.flower=function(g){
  g.drawImage(tinted(outfit("#4fb58a")),0,0);
  [[400,480],[540,500],[470,540],[330,500],[240,470],[610,470]].forEach(function(o){ daisy(g,o[0],o[1],22); });
  headOf(g,heroImg);
  shp(g,"#c98a3c",8,function(p){ p.moveTo(470,18); p.bezierCurveTo(290,15,210,140,238,260); p.quadraticCurveTo(190,330,232,390); p.quadraticCurveTo(190,450,235,520); p.quadraticCurveTo(330,520,322,420); p.quadraticCurveTo(345,350,318,290); p.quadraticCurveTo(330,190,372,140); p.quadraticCurveTo(470,150,560,75); p.quadraticCurveTo(600,130,625,200); p.quadraticCurveTo(650,300,622,360); p.quadraticCurveTo(640,440,615,510); p.quadraticCurveTo(700,520,715,440); p.quadraticCurveTo(680,390,712,320); p.bezierCurveTo(735,150,650,18,470,18); });
  g.lineWidth=8; g.strokeStyle="#edb766"; [[285,170,270,420],[668,170,672,420]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.bezierCurveTo(l[0]-30,260,l[2]+30,330,l[2],l[3]); g.stroke(); });
  daisy(g,330,70,52); };
PAINT.captain=function(g){
  g.drawImage(tinted(outfit("#3f5f9e")),0,0); headOf(g,heroImg);
  shp(g,"#fff",7,function(p){ p.moveTo(470,425); p.lineTo(370,385); p.lineTo(385,470); p.closePath(); p.moveTo(470,425); p.lineTo(572,385); p.lineTo(556,470); p.closePath(); });
  [480,530].forEach(function(y){ el(g,470,y,9,9,0,"#fff",4); });
  shp(g,"#2e2522",9,function(p){ p.moveTo(310,150); p.quadraticCurveTo(290,60,370,25); p.quadraticCurveTo(430,-25,520,5); p.quadraticCurveTo(620,15,632,140); p.quadraticCurveTo(600,95,560,92); p.quadraticCurveTo(480,120,400,88); p.quadraticCurveTo(340,95,310,150); });
  g.strokeStyle="#5c4a42"; g.lineWidth=9; [[370,60,430,20],[440,62,510,22],[520,70,575,45]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.quadraticCurveTo(l[0]+20,l[3],l[2],l[3]); g.stroke(); });
  g.strokeStyle="#2e2522"; g.lineWidth=13; [[368,172,430,170],[508,166,568,166]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.quadraticCurveTo((l[0]+l[2])/2,l[1]-15,l[2],l[3]); g.stroke(); }); };
PAINT.french=function(g){
  g.drawImage(tinted(function(q){ q.save(); q.beginPath(); q.moveTo(255,300); q.lineTo(150,335); q.lineTo(80,380); q.lineTo(90,545); q.quadraticCurveTo(380,600,680,545); q.lineTo(690,300); q.closePath(); q.clip(); q.fillStyle="#27407f"; for(var y=335;y<600;y+=44) q.fillRect(0,y,705,21); q.restore(); }),0,0);
  headOf(g,heroImg);
  shp(g,"#e0303f",8,function(p){ p.moveTo(330,382); p.quadraticCurveTo(470,450,610,380); p.lineTo(600,430); p.quadraticCurveTo(540,450,500,452); p.lineTo(525,530); p.lineTo(468,495); p.lineTo(420,535); p.lineTo(440,450); p.quadraticCurveTo(370,440,330,425); p.closePath(); });
  shp(g,"#d12f43",9,function(p){ p.moveTo(290,95); p.quadraticCurveTo(210,10,340,-45); p.quadraticCurveTo(500,-95,630,-15); p.quadraticCurveTo(700,40,625,85); p.quadraticCurveTo(460,35,290,95); }); shp(g,"#f0697a",0,function(p){ p.ellipse(430,-20,90,20,-0.15,0,6.284); });
  g.strokeStyle=INK; g.lineWidth=12; g.beginPath(); g.moveTo(470,-68); g.lineTo(480,-100); g.stroke();
  shp(g,"#2e2522",4,function(p){ p.moveTo(473,297); p.quadraticCurveTo(425,285,392,315); p.quadraticCurveTo(372,322,366,298); p.quadraticCurveTo(372,350,420,336); p.quadraticCurveTo(455,328,473,306); p.quadraticCurveTo(492,328,527,334); p.quadraticCurveTo(575,345,580,292); p.quadraticCurveTo(572,316,553,310); p.quadraticCurveTo(520,282,473,297); }); };
PAINT.piano=function(g){
  g.drawImage(tinted(outfit("#3b3b52")),0,0);
  shp(g,"#fff",7,function(p){ p.moveTo(390,385); p.lineTo(552,385); p.lineTo(472,570); p.closePath(); }); headOf(g,heroImg);
  shp(g,"#e0303f",8,function(p){ p.moveTo(470,415); p.lineTo(395,380); p.lineTo(400,460); p.closePath(); p.moveTo(470,415); p.lineTo(546,378); p.lineTo(542,458); p.closePath(); }); el(g,470,418,19,21,0,"#e0303f",7);
  shp(g,"#2a2433",9,function(p){ p.rect(225,590,560,150); }); g.fillStyle="#fff"; for(var i=0;i<9;i++){ g.fillRect(240+i*59,612,54,118); } g.fillStyle="#1b1722"; [0,1,3,4,5,7].forEach(function(i){ g.fillRect(279+i*59,612,33,68); });
  note(g,40,40,1.7,"#e0303f"); note(g,690,20,1.5,"#ffc94d"); note(g,730,330,1.3,"#6fb4ff"); };
PAINT.fat=function(g){
  g.save(); g.translate(350,690); g.scale(1.27,1.04); g.drawImage(heroImg,-350,-690,705,720); g.restore();
  var l=g.createRadialGradient(400,430,30,410,500,230); l.addColorStop(0,"#ffffff"); l.addColorStop(0.75,"#f4f4fb"); l.addColorStop(1,"rgba(225,227,240,0)"); el(g,410,500,235,150,0,l);
  g.strokeStyle="#b9bccd"; g.lineWidth=8; [[250,560,570,60],[290,610,530,35]].forEach(function(o){ g.beginPath(); g.moveTo(o[0],o[1]); g.quadraticCurveTo(410,o[1]+o[3],o[2],o[1]); g.stroke(); }); el(g,410,540,9,12,0,"#b9bccd");
  g.save(); g.translate(468,215); g.scale(1.12,1.04); g.translate(-468,-215); headOf(g,heroImg); g.restore();
  el(g,330,310,40,24,0,"rgba(255,140,160,.45)"); el(g,612,302,40,24,0,"rgba(255,140,160,.45)");
  el(g,650,470,74,70,0,"#c98a4b",8); el(g,650,462,66,58,0,"#ff8fb8"); el(g,650,466,22,20,0,"#fff",7); ["#fff","#ffd94d","#6fe3ff","#fff","#ffd94d"].forEach(function(c,i){ el(g,650+Math.cos(i*1.25)*44,462+Math.sin(i*1.25)*39,10,5,i,c); }); };
PAINT.muscle=function(g){
  g.drawImage(heroImg,0,0,705,720);
  [[330,420,165,455,150,255,1],[600,410,728,440,718,245,-1]].forEach(function(a){ [[104,INK],[86,"#fbfbff"]].forEach(function(s){ g.strokeStyle=s[1]; g.lineWidth=s[0]; g.lineJoin="round"; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(a[2],a[3]); g.lineTo(a[4],a[5]); g.stroke(); });
    el(g,(a[0]+a[2])/2,a[1]-32,70,56,0,"#fbfbff",9); el(g,(a[0]+a[2])/2,a[1]-8,74,46,0,"#fbfbff"); g.strokeStyle="#aeb2c6"; g.lineWidth=8; g.beginPath(); g.arc((a[0]+a[2])/2,a[1]-26,38,3.6,5.6); g.stroke(); el(g,a[4],a[5]-14,56,50,0,"#fff",9); g.lineWidth=7; g.strokeStyle="#aeb2c6"; [-16,8].forEach(function(o){ g.beginPath(); g.moveTo(a[4]+o,a[5]-46); g.lineTo(a[4]+o,a[5]-14); g.stroke(); }); });
  g.strokeStyle="#9da1b8"; g.lineWidth=10; [[405,428,68],[535,428,68]].forEach(function(o){ g.beginPath(); g.arc(o[0],o[1],o[2],0.15,3); g.stroke(); }); g.lineWidth=8; g.beginPath(); g.moveTo(470,430); g.lineTo(470,625); [535,585].forEach(function(y){ g.moveTo(415,y); g.quadraticCurveTo(442,y+14,466,y); g.moveTo(474,y); g.quadraticCurveTo(500,y+14,526,y); }); g.stroke();
  headOf(g,heroImg);
  shp(g,"#e0303f",8,function(p){ p.moveTo(262,140); p.quadraticCurveTo(460,65,660,125); p.lineTo(668,170); p.quadraticCurveTo(460,112,268,190); p.closePath(); }); shp(g,"#fff",0,function(p){ p.moveTo(266,160); p.quadraticCurveTo(460,85,664,142); p.lineTo(665,153); p.quadraticCurveTo(460,97,267,171); p.closePath(); });
  g.strokeStyle=INK; g.lineWidth=13; g.beginPath(); g.moveTo(362,172); g.lineTo(436,192); g.moveTo(574,164); g.lineTo(504,188); g.stroke(); };
PAINT.king=function(g){
  shp(g,"#a31d2e",10,function(p){ p.moveTo(330,350); p.quadraticCurveTo(70,300,-50,520); p.quadraticCurveTo(-75,640,-92,730); p.quadraticCurveTo(300,750,760,720); p.quadraticCurveTo(740,520,640,380); p.closePath(); });
  g.drawImage(heroImg,0,0,705,720);
  shp(g,"#cf2d40",9,function(p){ p.moveTo(330,350); p.quadraticCurveTo(140,320,70,440); p.quadraticCurveTo(20,560,-20,690); p.quadraticCurveTo(110,715,215,680); p.quadraticCurveTo(320,600,350,450); p.closePath(); });
  shp(g,"#fff",7,function(p){ p.moveTo(-28,665); p.quadraticCurveTo(100,690,215,650); p.lineTo(222,695); p.quadraticCurveTo(100,738,-45,712); p.closePath(); }); [20,75,130,185].forEach(function(x){ el(g,x,697-(x>150?12:0),7,12,0,INK); });
  for(var i=0;i<22;i++){ var a=i/22*6.284; el(g,468+Math.cos(a)*205,225+Math.sin(a)*190,62,40,a,i%2?"#f5b83d":"#e89a22",6); }
  headOf(g,heroImg); region(g,heroImg,function(p){ p.ellipse(468,215,190,170,0,0,6.284); });
  el(g,470,470,40,42,0,"#ffc94d",8); el(g,470,470,24,26,0,"#2f9be8",5);
  shp(g,"#ffc94d",10,function(p){ p.moveTo(290,85); p.lineTo(235,-85); p.lineTo(340,-20); p.lineTo(380,-140); p.lineTo(465,-45); p.lineTo(552,-142); p.lineTo(592,-22); p.lineTo(700,-90); p.lineTo(645,82); p.quadraticCurveTo(465,25,290,85); });
  shp(g,"#cf2d40",7,function(p){ p.moveTo(285,45); p.quadraticCurveTo(465,-10,650,42); p.lineTo(644,92); p.quadraticCurveTo(465,38,292,97); p.closePath(); });
  [[235,-85],[380,-138],[552,-138],[700,-90]].forEach(function(o){ el(g,o[0],o[1],19,19,0,"#fff",6); }); [340,465,590].forEach(function(x){ el(g,x,x===465?30:50,17,17,0,"#7ce0ff",6); });
  g.strokeStyle=INK; g.lineWidth=30; g.beginPath(); g.moveTo(640,715); g.lineTo(735,370); g.stroke(); g.strokeStyle="#ffc94d"; g.lineWidth=17; g.stroke(); el(g,742,340,44,44,0,"#ffc94d",9); daisy(g,742,340,36); };
/* a player's look: one of the skins, or a coloured kitten "c:#hex" */
function drawLook(look,x,feet,w,face,sq,alpha){
  var c=look.charAt(0)==="c"&&look.charAt(1)===":" ? null : skinCanvas(look), k=w/705, q=sq||0;
  ctx.save(); ctx.translate(x,feet); ctx.scale(face*(1+q*0.7),1-q); if(alpha!==undefined) ctx.globalAlpha=alpha;
  if(c) ctx.drawImage(c,-w/2-PADX*k,-720*k-PADY*k,SKW*k,SKH*k); else if(heroImg.complete&&heroImg.naturalWidth) ctx.drawImage(kitten(look.slice(2)),-w/2,-720*k,w,720*k);
  ctx.restore();
}
function looks(){ return FRIENDS.map(function(f){ return "c:"+f[1]; }).concat(SKINS.filter(function(s){ return save.skins[s.id]; }).map(function(s){ return s.id; })); }
