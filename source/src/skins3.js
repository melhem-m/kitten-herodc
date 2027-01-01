/* ============================== third set of skins ============================== */
SKINS.push({ id:"twins", name:"Twins Cat", price:3700, c:"#ffe3a8" },{ id:"angel", name:"Angel Cat", price:10500, c:"#a9cdf5" },{ id:"evil", name:"Evil Cat", price:100000, c:"#e58a78" },{ id:"pres", name:"President Cat", price:650000, c:"#b9d4c4" });
SKINS.sort(function(a,b){ return a.price-b.price; });
function bow(g,x,y,s,c){ shp(g,c,8,function(p){ p.moveTo(x,y); p.lineTo(x-70*s,y-42*s); p.lineTo(x-64*s,y+44*s); p.closePath(); p.moveTo(x,y); p.lineTo(x+70*s,y-42*s); p.lineTo(x+64*s,y+44*s); p.closePath(); }); el(g,x,y,18*s,20*s,0,c,7); }
PAINT.twins=function(g){ var t=tinted(function(q){ q.fillStyle="#ffdcae"; q.fillRect(0,0,705,720); });
  g.save(); g.translate(-70,70); g.scale(0.78,0.78); g.drawImage(t,0,0); region(g,heroImg,function(p){ p.ellipse(468,285,95,62,0,0,6.284); }); face(g); bow(g,300,60,1.1,"#ff6fa0"); g.restore();
  g.save(); g.translate(175,155); g.scale(0.785,0.785); g.drawImage(heroImg,0,0,705,720); bow(g,470,410,1,"#2f86d9"); g.restore(); };
PAINT.angel=function(g){
  [[330,430,-0.5,"#dcecff"],[285,455,-0.28,"#ffffff"]].forEach(function(w){ for(var i=5;i>=0;i--){ g.save(); g.translate(w[0],w[1]); g.rotate(w[2]+1.15-i*0.25); el(g,-235+i*6,0,175-i*5,36,0,w[3],8); g.restore(); } });
  g.drawImage(heroImg,0,0,705,720); g.save(); g.shadowColor="#ffe98a"; g.shadowBlur=40; g.lineWidth=34; g.strokeStyle=INK; g.beginPath(); g.ellipse(465,-45,135,36,0,0,6.284); g.stroke(); g.lineWidth=21; g.strokeStyle="#ffe06b"; g.stroke(); g.restore();
  el(g,345,305,34,20,0,"rgba(255,140,160,.5)"); el(g,602,297,34,20,0,"rgba(255,140,160,.5)"); shp(g,"#ffe06b",7,function(p){ p.moveTo(470,520); p.bezierCurveTo(390,470,410,415,470,445); p.bezierCurveTo(530,415,550,470,470,520); }); };
PAINT.evil=function(g){
  shp(g,"#8f1226",10,function(p){ p.moveTo(330,340); p.quadraticCurveTo(100,300,-40,520); p.lineTo(-85,720); p.lineTo(20,660); p.lineTo(90,725); p.lineTo(180,655); p.lineTo(270,715); p.lineTo(390,480); p.closePath(); });
  g.drawImage(tinted(function(q){ q.fillStyle="#6a4a8c"; q.fillRect(0,0,705,720); }),0,0);
  shp(g,"#c9203a",9,function(p){ p.moveTo(300,70); p.quadraticCurveTo(250,-40,300,-120); p.quadraticCurveTo(330,-40,390,20); p.closePath(); p.moveTo(625,60); p.quadraticCurveTo(690,-40,645,-125); p.quadraticCurveTo(605,-45,545,15); p.closePath(); });
  [[401,227],[536,219]].forEach(function(o){ el(g,o[0],o[1],37,37,0,"#ffdf4d",6); el(g,o[0],o[1]+2,9,27,0,"#3a0a18"); }); g.strokeStyle=INK; g.lineWidth=17; g.beginPath(); g.moveTo(350,165); g.lineTo(440,198); g.moveTo(590,155); g.lineTo(500,192); g.stroke();
  shp(g,"#fff",7,function(p){ p.moveTo(410,296); p.quadraticCurveTo(473,345,540,290); p.quadraticCurveTo(530,352,473,354); p.quadraticCurveTo(420,354,410,296); }); g.lineWidth=5; g.beginPath(); [440,473,506].forEach(function(x){ g.moveTo(x,314); g.lineTo(x,350); }); g.stroke(); el(g,473,274,20,14,0,"#ff5c7c",5);
  shp(g,"#c9203a",8,function(p){ p.moveTo(300,385); p.lineTo(390,375); p.lineTo(470,450); p.lineTo(555,370); p.lineTo(645,378); p.lineTo(560,480); p.lineTo(470,500); p.lineTo(380,482); p.closePath(); }); el(g,470,462,26,26,0,"#ffdf4d",7); };
PAINT.pres=function(g){
  g.drawImage(tinted(outfit("#3c5a8c")),0,0); shp(g,"#fff",7,function(p){ p.moveTo(385,385); p.lineTo(558,385); p.lineTo(472,585); p.closePath(); }); headOf(g,heroImg);
  shp(g,"#d6293f",7,function(p){ p.moveTo(446,405); p.lineTo(498,405); p.lineTo(486,440); p.lineTo(508,545); p.lineTo(472,585); p.lineTo(436,545); p.lineTo(458,440); p.closePath(); });
  el(g,345,475,46,46,0,"#ffc94d",8); drawStarOn(g,345,475,31,"#d6293f");
  shp(g,"#c3c8d6",9,function(p){ p.moveTo(315,120); p.quadraticCurveTo(300,20,420,-15); p.quadraticCurveTo(560,-55,640,40); p.quadraticCurveTo(660,90,628,130); p.quadraticCurveTo(590,60,500,72); p.quadraticCurveTo(400,85,315,120); }); g.strokeStyle="#f1f3f9"; g.lineWidth=10; g.beginPath(); g.moveTo(350,80); g.quadraticCurveTo(430,10,590,30); g.stroke();
  g.strokeStyle=INK; g.lineWidth=11; [[401,227],[536,219]].forEach(function(o){ g.beginPath(); g.ellipse(o[0],o[1],50,48,0,0,6.284); g.stroke(); }); g.beginPath(); g.moveTo(450,220); g.lineTo(487,218); g.stroke(); };
function drawStarOn(g,x,y,r,c){ shp(g,c,0,function(p){ for(var i=0;i<10;i++){ var a=i*0.6283, q=i%2?r*0.42:r; p.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q); } p.closePath(); }); }
/* the family gives these four cats their own names; names stay on the device */
var FAMILY=["curly","ribbon","flower","captain"];
function skinName(s){ var n=save.fam[s.id]; return n?n+" Cat":s.name; }
