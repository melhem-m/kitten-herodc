import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    m=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True).new_page();m.on('pageerror',lambda e:print('ERR',e));m.goto(OUT+'test.html',wait_until='domcontentloaded');m.wait_for_timeout(800);m.screenshot(path='p1.png')
    def w(n): print(n,m.evaluate("document.documentElement.scrollWidth"))
    m.tap('#mulBtn');m.wait_for_timeout(200);m.tap('#netHost');m.wait_for_timeout(300);print(m.inner_text('#netSay'));m.screenshot(path='p2.png');m.tap('#mulSheet [data-close]')
    m.tap('#makeBtn');m.tap('#newLv');m.wait_for_timeout(300);m.screenshot(path='p3.png');w('create');m.tap('#makeSheet [data-close]')
    m.evaluate("G.save.modes.war=1;G.startMode('war')");m.wait_for_timeout(500);m.tap('[data-send="0"]');m.wait_for_timeout(600);m.screenshot(path='p4.png');w('war')
