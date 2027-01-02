import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
exec(open(os.path.join(HERE,'party_shop_farm.py')).read().split('\nwith S() as p')[0])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1200,'height':860});g.on('pageerror',lambda e:print('ERR',e));g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(900)
    for i in ('cb-ninja','cb-chonk','cb-piano','cb-king'): print(i,[g.evaluate(BB,dict(id=i,d=d)) for d in('easy','normal','hard','impossible')])
