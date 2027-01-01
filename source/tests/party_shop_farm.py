import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
src=open(os.path.join(HERE,'levels.py')).read().split("with S()")[0]; exec(src)
BB='''(a)=>{const S=G.state,P=G.player,K=G.keys;G.save.diff=a.d;G.state.playing=true;let tries=1,mg=150;G.startMode(a.id);
for(let f=0;f<60*600;f++){G.update(1/60);if(S.won)return {won:1,tries,sec:Math.round(S.time)};if(S.lost){tries++;mg=120+Math.random()*120;if(tries>40)return{won:0,tries};G.startMode(a.id);continue}
K.left=K.right=false;const b=S.boss,cx=P.x+48,dx=b.x-cx;let j=false;
if(b.s=='tired'){if(Math.abs(dx)>20)K[dx>0?'right':'left']=true;if(Math.abs(dx)<120)j=true}
else{ if(Math.abs(dx)<330&&b.s=='walk')K[(dx>0)==(cx>200&&cx<1100)?'left':'right']=true; if(b.s=='dash'&&Math.abs(dx)<mg+60)j=true;
for(const w of S.waves)if(Math.abs(w.x-cx)<mg&&(cx-w.x)*w.d>0)j=true;for(const s of S.catShots)if(Math.abs(s.x-cx)<mg)j=true;}
if(b.s=='slam'||b.s=='notes'){K.left=K.right=false;K[(cx<650?(dx>0||cx<180?0:1):(dx<0||cx>1120?1:0))?'right':'left']=true;if(cx<130){K.left=false;K.right=true;j=true}if(cx>1170){K.right=false;K.left=true;j=true}}
if(j&&P.grounded)G.pressJump();}return{won:0,tries,t:S.time,bops:S.boss.bops}}'''
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1200,'height':860})
    g.on('pageerror',lambda e:print('ERR',e)); g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(900)
    for l in []: pass
    pass
    print('crazy',g.evaluate("()=>{G.save.up.crazy=1}"),g.evaluate(BOT,dict(kind='c',x=0,y=0,diff='crazy',mult=0)))
    print(g.evaluate("JSON.stringify([G.save.coins,G.save.stamps,G.save.wins,G.save.losses,G.lvInfo()])"))
    # friends, by real UI
    g.evaluate("localStorage.clear()");g.reload(wait_until='domcontentloaded');g.wait_for_timeout(900)
    g.screenshot(path='n_home.png',full_page=True)
    g.click('#meBtn');g.fill('#nameIn','Max');g.wait_for_timeout(200);g.screenshot(path='n_me.png');g.click('#meSheet [data-close]')
    g.click('#mulBtn')
    for n in('Ada','Lea','<b>Zoe'): g.fill('#addIn',n);g.click('#addForm button')
    g.click('[data-n="4"]');g.screenshot(path='n_mul.png');g.click('#huntBtn');g.wait_for_timeout(300)
    g.evaluate("G.startHunt(0)")
    for k,t in(('a',900),('l',700),('h',500)): g.keyboard.down(k);g.wait_for_timeout(t);g.keyboard.up(k)
    g.wait_for_timeout(700);g.locator('#stage').screenshot(path='h1.png')
    print(g.evaluate("JSON.stringify(G.state.hunt.ps.map(p=>[p.cat,Math.round(p.x),p.hid&&p.hid.type]))"))
    g.evaluate("G.state.hunt.t=.05");g.wait_for_timeout(300)
    # cat sweeps the ground
    g.evaluate("()=>{for(const s of [150,345,520,705,890,75,240,765,915,500]){const h=G.state.hunt,c=h.ps[0],q=h.spots.find(o=>o.x==s);if(h.phase=='end')break;c.x=q.x;c.y=q.y;c.still=0;c.stun=0;for(let i=0;i<40;i++){G.pin[0].left=false;}window.__s=s; } }")
    for s in range(10):
        if g.evaluate("G.state.hunt.phase")=='end':break
        g.evaluate(f"()=>{{const h=G.state.hunt,c=h.ps[0],q=h.spots[{s}];c.x=q.x;c.y=q.y;c.vx=0;c.still=0;c.stun=0}}");g.wait_for_timeout(700)
        if s==1:g.locator('#stage').screenshot(path='h2.png')
    g.evaluate("()=>{const h=G.state.hunt,q=h.ps.find(p=>!p.cat&&!p.caught);if(q){h.ps[0].x=q.x+20;h.ps[0].y=q.y}}")
    g.wait_for_timeout(1500);g.screenshot(path='h3.png');print(g.inner_text('#winTitle'),'|',g.inner_text('#winText'),'|',g.inner_text('#endingBtns'))
    g.evaluate("[...document.querySelectorAll('#endingBtns button')].pop().click()");print('team:',g.inner_text('#team'))
    g.click('[data-ch="0"][data-i="0"]');g.keyboard.down('ArrowRight');g.keyboard.down('d');g.keyboard.down('l');g.keyboard.down('h');g.wait_for_timeout(900);g.keyboard.press('w');g.keyboard.press('t');g.wait_for_timeout(250);g.locator('#stage').screenshot(path='c1.png')
    g.wait_for_timeout(5000);
    for k in('ArrowRight','d','l','h'):g.keyboard.up(k)
    print('got',g.evaluate("JSON.stringify([G.state.got,G.state.collected,G.state.total])"));g.evaluate("G.winLevel()");g.wait_for_timeout(1100);g.screenshot(path='c2.png')
    g.evaluate("[...document.querySelectorAll('#endingBtns button')].pop().click()")
    # rich: farm, shop, upgrades
    g.evaluate("()=>{G.party.n=1;Object.assign(G.save,{coins:3000000,stamps:140000,xp:9000,up:{},skins:{daisy:1},passes:{},farmOwn:0});G.store();G.renderHome()}")
    g.click('#upBtn');[g.click('[data-up=cheap]') for _ in range(2)];g.click('[data-up=crazy]');[g.click('[data-up=fast]') for _ in range(3)];g.wait_for_timeout(100);g.screenshot(path='n_up.png');g.click('#upSheet [data-close]')
    g.click('#shopBtn')
    for s in('king','flower','captain','french','piano','fat','muscle'):g.click(f'[data-skin={s}]')
    g.click('[data-pass=stamps]');g.wait_for_timeout(300);g.evaluate("document.querySelector('#shopSheet').style.cssText='position:absolute;bottom:auto'");g.screenshot(path='n_shop.png',full_page=True);g.evaluate("document.querySelector('#shopSheet').style.cssText=''");print('coins left',g.inner_text('#shopSheet .coinVal'),'expect',3000000-round(.7*(500000+8700+8800+12500+350000+75000+450000+15000)));g.click('#shopSheet [data-close]')
    g.click('[data-farm]');[g.click(f'[data-plot="{i}"]') for i in range(5)];g.evaluate("()=>{G.save.farm.plots[0]-=3.7e6;G.save.farm.plots[1]-=3.7e6;G.save.farm.plots[2]-=2.4e6;G.save.farm.plots[3]-=1.1e6;G.store()}");g.click('#farmSheet [data-close]');g.click('[data-farm]');a=g.inner_text('#farmSheet .coinVal');g.click('[data-plot="1"]');print('farm',a,g.inner_text('#farmSheet .coinVal'));g.screenshot(path='n_farm.png');g.click('#farmSheet [data-close]')
    g.screenshot(path='n_home2.png',full_page=True)
    def boss(i,js,n):
        g.evaluate(f"()=>{{G.startMode('{i}');for(let k=0;k<50;k++)G.update(1/60);const S=G.state,P=G.player;P.x=560;S.camX=220;{js};for(let k=0;k<6;k++)G.update(1/60);G.draw();G.state.playing=false}}");g.wait_for_timeout(100);g.locator('#stage').screenshot(path=n)
    boss('cb-ninja',"S.boss.s='dash';S.boss.t=.8;S.boss.x=900",'b1.png');boss('cb-chonk',"S.waves=[{x:750,d:-1}];S.boss.x=880;S.boss.s='tired';S.boss.t=2",'b2.png');boss('cb-piano',"S.catShots=[{x:790,y:300,vx:-250,vy:-200,b:0},{x:700,y:380,vx:-250,vy:0,b:0}];S.boss.x=950",'b3.png');boss('cb-king',"S.boss.x=880;S.boss.s='tell';S.boss.t=1",'b4.png')
    m=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True).new_page();m.on('pageerror',lambda e:print('ERR',e));m.goto(OUT+'test.html',wait_until='domcontentloaded');m.wait_for_timeout(900);m.screenshot(path='m1.png')
    m.tap('#mulBtn');[ (m.fill('#addIn',n),m.tap('#addForm button')) for n in('Ada','Lea')];m.tap('[data-n="3"]');m.wait_for_timeout(200);m.screenshot(path='m2.png');m.evaluate("G.startHunt(1)");m.wait_for_timeout(500);m.screenshot(path='m3.png');print('mob w',m.evaluate("document.documentElement.scrollWidth"))
