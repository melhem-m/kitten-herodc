import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
with S() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
  for n,(w,h) in enumerate([(390,844),(844,390),(1024,768)]):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(700)
    g.evaluate("()=>{G.save.xp=60000;G.save.skin='king';G.save.skins.king=1;G.store();G.renderHome()}");print(w,'overflow',g.evaluate("document.documentElement.scrollWidth"))
    if n==2: g.click('#meBtn');g.wait_for_timeout(400);g.screenshot(path='s3.png')
    else:
      g.evaluate("()=>{G.startMode('gifts')}");g.wait_for_timeout(1500);g.tap('#btnPower');g.wait_for_timeout(60);print('power cd',g.evaluate("G.state.pw.cd"));g.screenshot(path=f's{n+1}.png')
      g.evaluate("()=>{G.openTy()}");g.wait_for_timeout(300);print('ty',g.evaluate("document.querySelector('#tySheet').scrollWidth"))
