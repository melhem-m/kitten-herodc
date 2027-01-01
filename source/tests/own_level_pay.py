import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1100,'height':860});g.on('pageerror',lambda e:print('ERR',e))
    g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(700)
    g.click('#makeBtn');g.click('#newLv');g.wait_for_timeout(200);g.click('#edTest');g.wait_for_timeout(400)
    c=g.evaluate("G.save.coins");g.evaluate("()=>{for(const i of G.state.items){G.player.x=i.x-48;G.player.y=i.baseY-49;G.player.vy=0;G.update(1/60)};G.player.x=G.state.goalX+40;G.player.y=360;for(let i=0;i<30;i++)G.update(1/60)}");g.wait_for_timeout(900)
    print('items',g.evaluate("[G.state.collected,G.state.total,G.state.won].join()"),'coins',c,'->',g.evaluate("G.save.coins"),g.inner_text('#wonCoins'))
