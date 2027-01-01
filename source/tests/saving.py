import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
MOCK='''window.__w=0;window.claude={use:async n=>{await new Promise(r=>setTimeout(r,200));if(window.__null)return null;
const rd=()=>JSON.parse(window.name||"{}"),K=(p)=>({doc:i=>({set:async v=>{if(window.__fail)throw 1;window.__w++;const d=rd();d[i]=v;window.name=JSON.stringify(d)}}),get:async()=>({metadata:{fromCache:false},docs:Object.entries(rd()).map(([id,v])=>({id,exists:true,data:()=>Object.freeze(v)}))})});
return n=="db"?{collection:K}:{id:async()=>"u1"}}};'''
U=OUT+'test.html'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':1100,'height':860});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(MOCK)
    def go(): g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(1100)
    st=lambda: g.evaluate("JSON.stringify([G.save.name,G.save.coins,G.save.wins,G.save.slot.slice(0,1),G.cloud.state,Object.keys(JSON.parse(window.name||'{}')).length,document.querySelector('#whoSheet').className])")
    go();print('fresh',st())
    g.click('#meBtn');g.fill('#nameIn','Max');g.click('#meSheet [data-close]');g.click('[data-ch="0"][data-i="0"]');g.evaluate("G.winLevel()");g.wait_for_timeout(2000);print('played',st())
    w=g.evaluate("__w");g.evaluate("for(let i=0;i<5;i++)G.store()");g.wait_for_timeout(1700);print('no-change writes',g.evaluate("__w")-w)
    g.evaluate("localStorage.clear()");g.evaluate("window.onpagehide=null;Object.defineProperty(document,'hidden',{value:false})")
    # simulate a fresh view: wipe browser storage at load
    g.add_init_script("try{if(sessionStorage.wipe){localStorage.clear()}}catch(e){}");g.evaluate("sessionStorage.wipe=1");go();print('after wipe (picker expected)',st());g.screenshot(path='w1.png')
    g.click('[data-slot]');g.wait_for_timeout(300);print('picked',st(),g.inner_text('#bigPlay'))
    g.click('#meBtn');g.click('#whoBtn');g.click('[data-newplayer]');g.fill('#nameIn','Ada');g.wait_for_timeout(1800);print('new player',st());g.click('#codeCopy');g.wait_for_timeout(100);print(g.inner_text('#codeMsg'),g.input_value('#codeBox')[:14])
    g.evaluate("document.querySelector('#meSheet').scrollTop=9999");g.screenshot(path='w2.png')
    g.click('#whoBtn');print([x for x in g.locator('.who b').all_inner_texts()]);g.locator('.who',has_text='Max').click();print('back to Max',st())
    # reload with local kept
    g.evaluate("sessionStorage.removeItem('wipe')");go();print('normal reload',st())
    # code on plain file, no online
    d=b.new_context().new_page();d.on('pageerror',lambda e:print('ERR',e));g.click('#meBtn');g.click('#codeCopy');code=g.input_value('#codeBox')
    d.goto(U,wait_until='domcontentloaded');d.wait_for_timeout(600);d.click('#meBtn');print(d.inner_text('#saveState'));d.fill('#codeBox','junk');d.click('#codeLoad');print(d.inner_text('#codeMsg'));d.fill('#codeBox',code);d.click('#codeLoad');print(d.inner_text('#codeMsg'));d.click('#codeLoad');print(d.inner_text('#codeMsg'),d.evaluate("JSON.stringify([G.save.name,G.save.coins,G.save.wins])"))
    # write failure
    g.evaluate("window.__fail=1;G.save.coins+=1;G.store()");g.wait_for_timeout(1700);print('fail',g.evaluate("G.cloud.state"),g.evaluate("document.querySelector('#saveWarn').hidden"))
