/* ============================== skins: painted over the hero drawing ==============================
   Coordinates are the hero picture's own (705 x 720); PADX/PADY leave room for hats and capes. */
var PADX=100, PADY=160, SKW=900, SKH=920, skinCache={}, tintCache={}, INK="#3b2740";
function el(g,x,y,rx,ry,rot,col,line){ g.beginPath(); g.ellipse(x,y,rx,ry,rot||0,0,6.284); if(col){ g.fillStyle=col; g.fill(); } if(line){ g.lineWidth=line; g.strokeStyle=INK; g.stroke(); } }
function shp(g,col,line,fn){ g.beginPath(); fn(g); if(col){ g.fillStyle=col; g.fill(); } if(line){ g.lineWidth=line; g.lineJoin="round"; g.strokeStyle=INK; g.stroke(); } }
function daisy(g,x,y,r){ for(var i=0;i<10;i++){ var a=i*0.6283; el(g,x+Math.cos(a)*r*0.62,y+Math.sin(a)*r*0.62,r*0.42,r*0.2,a,"#ffffff",r*0.05); } el(g,x,y,r*0.32,r*0.32,0,"#ffc02e",r*0.07); }
function tinted(paint){ /* colour the white fur, keep its shading */
  var c=document.createElement("canvas"); c.width=705; c.height=720; var g=c.getContext("2d");
  g.drawImage(heroImg,0,0,705,720); g.globalCompositeOperation="multiply"; paint(g);
  g.globalCompositeOperation="destination-in"; g.drawImage(heroImg,0,0,705,720); return c;
}
function region(g,src,fn){ g.save(); g.beginPath(); fn(g); g.clip(); g.drawImage(src,0,0,705,720); g.restore(); }
function face(g){ region(g,heroImg,function(p){ p.ellipse(401,227,35,38,0,0,6.284); p.closePath(); p.moveTo(570,219); p.ellipse(536,219,34,37,0,0,6.284); p.closePath(); p.moveTo(495,274); p.ellipse(473,274,22,16,0,0,6.284); }); }
function headOf(g,src){ region(g,src,function(p){ p.ellipse(468,205,238,212,0,0,6.284); }); }
function outfit(col){ return function(g){ g.fillStyle=col; g.beginPath(); g.moveTo(255,300); g.lineTo(150,335); g.lineTo(80,380); g.lineTo(90,545); g.quadraticCurveTo(380,600,680,545); g.lineTo(690,300); g.closePath(); g.fill(); }; }
var PAINT = {
 daisy:function(g){ g.drawImage(heroImg,0,0,705,720); },
 super:function(g){
  g.drawImage(heroImg,0,0,705,720);
  shp(g,"#7a3bd1",9,function(p){ p.moveTo(330,360); p.quadraticCurveTo(170,310,40,430); p.quadraticCurveTo(0,520,-70,560); p.quadraticCurveTo(40,560,70,620); p.quadraticCurveTo(140,560,200,600); p.quadraticCurveTo(260,520,360,470); p.closePath(); });
  shp(g,"#5b24a8",0,function(p){ p.moveTo(330,420); p.quadraticCurveTo(180,440,70,615); p.quadraticCurveTo(140,560,200,600); p.quadraticCurveTo(260,520,360,470); p.closePath(); });
  headOf(g,heroImg);
  shp(g,"#7a3bd1",8,function(p){ p.moveTo(300,205); p.quadraticCurveTo(400,130,470,190); p.quadraticCurveTo(540,125,640,195); p.quadraticCurveTo(620,290,520,280); p.quadraticCurveTo(480,262,466,240); p.quadraticCurveTo(440,290,380,290); p.quadraticCurveTo(310,280,300,205); });
  el(g,401,227,44,46,0,"#fff",5); el(g,536,219,43,45,0,"#fff",5); face(g);
  shp(g,"#ffc94d",9,function(p){ p.moveTo(395,400); p.quadraticCurveTo(470,425,545,400); p.quadraticCurveTo(555,500,470,550); p.quadraticCurveTo(385,500,395,400); }); daisy(g,470,466,50); },
 candy:function(g){
  var t=tinted(function(q){ q.fillStyle="#ffd3e6"; q.fillRect(0,0,705,720); q.lineWidth=34; ["#ff86b8","#7be0cf"].forEach(function(c,k){ q.strokeStyle=c; for(var i=-6;i<14;i++){ q.beginPath(); q.moveTo(i*130+k*65,720); q.quadraticCurveTo(i*130+k*65+130,360,i*130+k*65+90,0); q.stroke(); } }); });
  g.drawImage(t,0,0); region(g,heroImg,function(p){ p.ellipse(468,255,150,105,0,0,6.284); }); face(g);
  shp(g,"#ff5f9e",8,function(p){ p.moveTo(470,50); p.lineTo(340,-20); p.lineTo(350,120); p.closePath(); p.moveTo(470,50); p.lineTo(600,-20); p.lineTo(590,120); p.closePath(); });
  el(g,470,50,62,62,0,"#fff",9); g.lineWidth=17; g.strokeStyle="#ff5f9e"; g.beginPath(); for(var a=0;a<13;a+=0.2){ var r=a*3.9; g.lineTo(470+Math.cos(a)*r,50+Math.sin(a)*r); } g.stroke();
  ["#ffd94d","#7be0cf","#ff5f9e","#8f6df0"].forEach(function(c,i){ el(g,350+i*75,425+(i%2)*46,17,17,0,c,5); }); },
 santa:function(g){
  g.drawImage(tinted(outfit("#e0303f")),0,0); headOf(g,heroImg);
  [280,330,385,440,495,550,600,645].forEach(function(x,i){ el(g,x,388+Math.sin(i/7*3.14)*36,37,33,0,"#fff",5); });
  el(g,470,500,17,17,0,"#ffc94d",6); el(g,470,555,17,17,0,"#ffc94d",6);
  shp(g,"#e0303f",9,function(p){ p.moveTo(285,85); p.quadraticCurveTo(330,-120,520,-110); p.quadraticCurveTo(690,-90,725,90); p.quadraticCurveTo(650,0,600,10); p.lineTo(630,75); p.closePath(); });
  el(g,722,105,42,42,0,"#fff",7);
  shp(g,"#fff",8,function(p){ p.moveTo(270,70); p.quadraticCurveTo(460,10,640,55); p.quadraticCurveTo(675,90,640,120); p.quadraticCurveTo(460,75,285,140); p.quadraticCurveTo(240,110,270,70); }); },
 furry:function(g){
  var grad=function(q){ var l=q.createLinearGradient(0,0,705,720); l.addColorStop(0,"#ffb46b"); l.addColorStop(0.45,"#ffe2b0"); l.addColorStop(1,"#f39a5a"); q.fillStyle=l; q.fillRect(0,0,705,720); }, t=tinted(grad);
  [[-0.2,1.12],[0.2,1.12],[-0.11,1.16],[0.11,1.16],[0,1.17]].forEach(function(o){ g.save(); g.translate(400,390); g.rotate(o[0]); g.scale(o[1],o[1]); g.drawImage(t,-400,-390); g.restore(); });
  g.drawImage(t,0,0); region(g,heroImg,function(p){ p.ellipse(468,290,100,70,0,0,6.284); }); face(g);
  g.lineCap="round"; g.lineWidth=15; g.strokeStyle="#c9672c"; [[430,60,440,125],[470,50,470,130],[510,58,500,122]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.lineTo(l[2],l[3]); g.stroke(); }); },
 curly:function(g){
  g.drawImage(tinted(outfit("#45b4d0")),0,0); headOf(g,heroImg);
  g.fillStyle="#fff"; el(g,470,515,34,27,0,"#fff"); [[-40,-22],[-15,-42],[15,-42],[40,-22]].forEach(function(o){ el(g,470+o[0],505+o[1],13,17,0,"#fff"); });
  [[330,85,48],[385,45,54],[450,25,58],[520,30,56],[580,65,48],[365,100,40],[430,85,46],[500,85,46],[555,100,38]].forEach(function(o){ el(g,o[0],o[1],o[2],o[2],0,INK); });
  [[330,85,41],[385,45,47],[450,25,51],[520,30,49],[580,65,41],[365,100,33],[430,85,39],[500,85,39],[555,100,31]].forEach(function(o){ el(g,o[0],o[1],o[2],o[2],0,"#6b4226"); el(g,o[0]-10,o[1]-14,o[2]*0.4,o[2]*0.22,-0.5,"#94623c"); }); },
 ribbon:function(g){
  g.drawImage(tinted(function(q){ outfit("#fff0c9")(q); q.fillStyle="#cf4458"; q.fillRect(0,515,705,75); }),0,0);
  g.lineCap="round"; g.lineWidth=15; g.strokeStyle="#2e6fd8"; g.beginPath(); for(var a=0;a<11;a+=0.2){ g.lineTo(470+Math.cos(a)*a*4,478+Math.sin(a)*a*4); } g.stroke();
  headOf(g,heroImg);
  shp(g,"#6b4226",8,function(p){ p.moveTo(470,20); p.bezierCurveTo(300,20,215,150,235,300); p.quadraticCurveTo(240,430,205,500); p.quadraticCurveTo(320,500,325,380); p.quadraticCurveTo(300,240,345,150); p.quadraticCurveTo(400,130,470,75); p.quadraticCurveTo(540,130,595,150); p.quadraticCurveTo(645,240,625,380); p.quadraticCurveTo(630,490,730,500); p.quadraticCurveTo(700,420,710,300); p.bezierCurveTo(720,150,640,20,470,20); });
  g.lineWidth=8; g.strokeStyle="#94623c"; [[275,190,265,420],[665,190,675,420]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.quadraticCurveTo(l[0]-8,300,l[2],l[3]); g.stroke(); });
  shp(g,"#8450c9",8,function(p){ p.moveTo(600,40); p.lineTo(520,-15); p.lineTo(525,85); p.closePath(); p.moveTo(600,40); p.lineTo(685,0); p.lineTo(670,100); p.closePath(); }); el(g,600,42,22,22,0,"#b78bea",7); },
 ninja:function(g){
  shp(g,"#c9d2de",8,function(p){ p.moveTo(20,560); p.lineTo(250,110); p.lineTo(275,122); p.lineTo(50,575); p.closePath(); }); g.save(); g.translate(262,100); g.rotate(0.48); g.fillStyle="#2a2338"; g.fillRect(-16,-90,32,90); g.fillStyle="#ffc94d"; g.fillRect(-42,-6,84,16); g.restore();
  g.drawImage(tinted(function(q){ q.fillStyle="#4a4a68"; q.fillRect(0,0,705,720); }),0,0);
  region(g,heroImg,function(p){ p.moveTo(290,215); p.quadraticCurveTo(470,120,655,205); p.quadraticCurveTo(640,275,540,272); p.quadraticCurveTo(470,262,400,282); p.quadraticCurveTo(300,280,290,215); });
  shp(g,"#e0303f",8,function(p){ p.moveTo(262,130); p.quadraticCurveTo(460,55,660,115); p.lineTo(668,165); p.quadraticCurveTo(460,105,268,185); p.closePath(); p.moveTo(268,150); p.quadraticCurveTo(140,110,30,170); p.lineTo(70,200); p.lineTo(20,240); p.quadraticCurveTo(150,190,268,185); p.closePath(); });
  shp(g,"#dfe6ee",6,function(p){ p.rect(410,92,115,46); }); daisy(g,467,115,20);
  shp(g,"#e0303f",8,function(p){ p.moveTo(290,385); p.quadraticCurveTo(470,470,650,380); p.lineTo(650,430); p.quadraticCurveTo(470,520,285,440); p.closePath(); }); },
 remaster:function(g){
  var t=tinted(function(q){ var l=q.createLinearGradient(0,100,705,650); ["#ffd6f0","#fff3c4","#c8fff0","#c9dcff","#ecd0ff"].forEach(function(c,i){ l.addColorStop(i/4,c); }); q.fillStyle=l; q.fillRect(0,0,705,720); });
  g.save(); g.shadowColor="#ffe06b"; g.shadowBlur=55; g.drawImage(t,0,0); g.drawImage(t,0,0); g.restore();
  [[401,227],[536,219]].forEach(function(o){ el(g,o[0],o[1],36,40,0,"#12386e",5); el(g,o[0],o[1]+9,28,28,0,"#2f9be8"); el(g,o[0],o[1],14,19,0,"#0a1830"); el(g,o[0]+11,o[1]-15,11,11,0,"#fff"); el(g,o[0]-12,o[1]+15,6,6,0,"#fff"); });
  region(g,heroImg,function(p){ p.ellipse(473,274,22,16,0,0,6.284); }); daisy(g,305,62,62);
  [[90,60,34],[660,430,38],[60,470,28],[640,-20,30],[230,650,24]].forEach(function(o){ shp(g,"#fff",5,function(p){ for(var i=0;i<8;i++){ var a=i*0.7854,r=i%2?o[2]*0.3:o[2]; p.lineTo(o[0]+Math.sin(a)*r,o[1]-Math.cos(a)*r); } p.closePath(); }); }); },
 hamster:function(g){
  var t=tinted(function(q){ q.fillStyle="#f2a24e"; q.fillRect(0,0,705,720); q.globalCompositeOperation="source-over"; }), q=t.getContext("2d"); q.fillStyle="#000";
  q.globalCompositeOperation="destination-out"; q.beginPath(); q.moveTo(-10,0); q.lineTo(225,0); q.lineTo(235,225); q.lineTo(175,318); q.lineTo(-10,345); q.fill();
  q.beginPath(); q.moveTo(235,0); q.lineTo(385,0); q.lineTo(372,62); q.quadraticCurveTo(300,95,268,175); q.lineTo(235,165); q.fill(); q.beginPath(); q.moveTo(535,0); q.lineTo(705,0); q.lineTo(705,150); q.lineTo(660,155); q.quadraticCurveTo(630,85,540,55); q.fill();
  [[310,85],[618,80]].forEach(function(o){ el(g,o[0],o[1],68,68,0,"#f2a24e",9); el(g,o[0],o[1]+5,40,42,0,"#ffb3a8"); });
  el(g,125,350,38,32,0,"#f2a24e",8); g.drawImage(t,0,0);
  [[345,318],[600,310]].forEach(function(o){ el(g,o[0],o[1],88,68,0,"#fff6e6"); }); el(g,472,330,95,62,0,"#fff6e6"); el(g,475,490,120,95,0,"#fff6e6");
  shp(g,"#fff6e6",0,function(p){ p.moveTo(440,30); p.lineTo(505,30); p.lineTo(485,250); p.lineTo(460,250); p.closePath(); });
  [[345,322],[600,314]].forEach(function(o){ el(g,o[0],o[1],34,21,0,"#ffb3a8"); }); face(g);
  g.lineWidth=7; g.strokeStyle=INK; g.lineCap="round"; g.beginPath(); g.moveTo(473,290); g.lineTo(473,304); g.moveTo(435,302); g.quadraticCurveTo(455,322,473,304); g.quadraticCurveTo(492,322,512,300); g.stroke();
  shp(g,"#fff",5,function(p){ p.rect(457,312,16,28); p.rect(473,312,16,28); });
  shp(g,"#4a3a35",7,function(p){ p.moveTo(475,415); p.quadraticCurveTo(540,480,475,540); p.quadraticCurveTo(410,480,475,415); }); g.lineWidth=7; g.strokeStyle="#efe3cc"; g.beginPath(); g.moveTo(475,440); g.lineTo(475,518); g.moveTo(455,460); g.lineTo(458,502); g.moveTo(495,460); g.lineTo(492,502); g.stroke(); },
 queen:function(g){
  shp(g,"#8f2fb0",10,function(p){ p.moveTo(330,350); p.quadraticCurveTo(90,300,-30,520); p.quadraticCurveTo(-60,640,-85,720); p.quadraticCurveTo(150,745,390,700); p.lineTo(400,420); p.closePath(); });
  g.drawImage(heroImg,0,0,705,720);
  shp(g,"#a63ccb",9,function(p){ p.moveTo(330,350); p.quadraticCurveTo(140,320,70,440); p.quadraticCurveTo(20,560,-20,690); p.quadraticCurveTo(110,715,215,680); p.quadraticCurveTo(320,600,350,450); p.closePath(); });
  shp(g,"#fff",7,function(p){ p.moveTo(-28,665); p.quadraticCurveTo(100,690,215,650); p.lineTo(222,695); p.quadraticCurveTo(100,738,-45,712); p.closePath(); }); [20,75,130,185].forEach(function(x){ el(g,x,697-(x>150?12:0),7,12,0,INK); });
  headOf(g,heroImg);
  [275,325,380,440,500,560,612,655].forEach(function(x,i){ el(g,x,378+Math.sin(i/7*3.14)*42,38,32,0,"#fff",6); if(i%2) el(g,x,380+Math.sin(i/7*3.14)*42,7,12,0,INK); });
  el(g,470,470,34,38,0,"#ffc94d",8); el(g,470,470,20,23,0,"#e0303f",5);
  shp(g,"#ffc94d",10,function(p){ p.moveTo(320,75); p.lineTo(285,-90); p.lineTo(375,-25); p.lineTo(462,-135); p.lineTo(550,-28); p.lineTo(645,-95); p.lineTo(610,72); p.quadraticCurveTo(465,25,320,75); });
  shp(g,"#f0a92a",7,function(p){ p.moveTo(312,45); p.quadraticCurveTo(465,-5,617,42); p.lineTo(612,85); p.quadraticCurveTo(465,38,320,90); p.closePath(); });
  [[285,-90,"#e0303f"],[645,-95,"#e0303f"],[375,48,"#2f9be8"],[555,44,"#2f9be8"]].forEach(function(o){ el(g,o[0],o[1],18,18,0,o[2],6); }); daisy(g,464,-62,56); }
};
function skinCanvas(id){ if(!PAINT[id]) id=PAINT[newId(id)]?newId(id):"daisy";
  if(skinCache[id]) return skinCache[id];
  if(!heroImg.complete || !heroImg.naturalWidth) return null;
  var c=document.createElement("canvas"); c.width=SKW; c.height=SKH; var g=c.getContext("2d"); g.translate(PADX,PADY); g.lineCap="round";
  PAINT[id](g); return skinCache[id]=c;
}
function kitten(col){ if(!tintCache[col]) tintCache[col]=tinted(function(g){ g.fillStyle=col; g.fillRect(0,0,705,720); }); return tintCache[col]; }
var FRIENDS=[["Ginger","#ffb060"],["Smokey","#9aa3b8"],["Cocoa","#b98a66"],["Berry","#c9a6f5"],["Minty","#9be8c8"],["Peach","#ffc0c0"]];
function wearSkin(){
  if(!heroImg.complete || !heroImg.naturalWidth){ heroImg.onload=wearSkin; return; }
  var plain=save.skin==="daisy", url=plain?heroImg.src:skinCanvas(save.skin).toDataURL("image/png");
  document.querySelectorAll(".heroPic").forEach(function(i){ i.src=url; });
  var e=$("endCat"); e.setAttribute("href",url);
  [["x",plain?272:258.4],["y",plain?176:154.2],["width",plain?96:122.6],["height",plain?98:125.2]].forEach(function(a){ e.setAttribute(a[0],a[1]); });
}
