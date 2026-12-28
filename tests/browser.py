"""Run from repository root. Serve an isolated Pages-style copy."""
import shutil, tempfile, threading, json
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright, expect

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    root = Path(tmp)/'wordle'
    shutil.copytree('.',root,ignore=shutil.ignore_patterns('.git','docs','tests'))
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=tmp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/wordle/'
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    definitions=json.loads((root/'data.json').read_text())['definitions']
    failed=browser.new_page()
    failed.route('**/data.json',lambda route:route.abort())
    failed.goto(url)
    expect(failed.get_by_text('Retry')).to_be_visible()
    failed.close()
    private=browser.new_page(reduced_motion='reduce')
    private.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error()}});Math.random=()=>0")
    private.goto(url)
    expect(private.locator('#storage')).to_have_text('Session only')
    private.keyboard.type(json.loads((root/'data.json').read_text())['tiers'][0][0])
    private.keyboard.press('Enter')
    expect(private.locator('dialog')).to_be_visible()
    expect(private.locator('i')).to_have_count(0)
    private.close()
    page=browser.new_page(has_touch=True)
    page.add_init_script("""Object.defineProperty(navigator, 'share', {value: async ({text})=>window.shared=text});
    Object.defineProperty(navigator, 'clipboard', {value:{writeText:async text=>window.copied=text}})""")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto(url)
    loc=page.locator
    expect(loc('#offline')).to_have_text('Offline ready')
    assert page.evaluate("""async()=>{let m=await (await fetch('app.webmanifest')).json()
    return m.scope==='./'&&m.start_url==='./'&&m.display==='standalone'&&
    (await Promise.all(m.icons.map(async a=>{let i=new Image();i.src=a.src;await i.decode();return i.width+'x'+i.height===a.sizes}))).every(Boolean)}""")
    def state(): return page.evaluate('JSON.parse(localStorage.wordle2)')
    def guess(word):
        page.keyboard.type(word)
        page.keyboard.press('Enter')
    def check_share(result):
        rows=state()['game']['rows']
        expect(loc('#shareGrid span')).to_have_count(5*len(rows))
        page.get_by_role('button',name='Share',exact=True).click()
        page.get_by_text('Copy grid',exact=True).click()
        text=page.evaluate('window.shared')
        assert text==page.evaluate('window.copied')
        title,*grid=text.splitlines()
        assert title.endswith(result+'/6') and len(grid)==len(rows)
        assert all(len(row)==5 and set(row)<=set('⬛🟨🟩') for row in grid)
        assert (grid[-1]=='🟩'*5)==(result!='X')
    answer=state()['game']['answer']
    guess('SHARE' if answer!='SHARE' else 'LIGHT')
    page.tap('[data-key="T"]')
    for name,w,h in [('desktop',1280,850),('portrait',390,844),('small',320,568),('landscape',740,360),('tablet',820,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        assert page.evaluate("""()=>[...document.querySelectorAll('#board>div>div,#keys button')].length===58&&[...document.querySelectorAll('#board>div>div,#keys button')].every(b=>{let r=b.getBoundingClientRect();return r.width>15&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.left>=0})"""),name
        page.screenshot(path='docs/'+name+'.png')
    page.set_viewport_size(dict(width=390,height=844))
    page.click('#settings')
    loc('select').select_option('dark')
    page.click('#close')
    page.click('#new')
    page.get_by_text('Keep playing').click()
    sw=root/'sw.js'
    sw.write_text(sw.read_text().replace('004','005'))
    page.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
    expect(loc('#offline')).to_have_text('Update available')
    page.once('dialog',lambda d:d.accept())
    with page.expect_event('load'):
        page.click('#offline')
    expect(loc('#offline')).to_have_text('Offline ready')
    page.context.set_offline(True)
    page.reload()
    expect(loc('html')).to_have_attribute('data-theme','dark')
    expect(loc('.filled')).to_have_text('T')
    page.keyboard.press('Backspace')
    guess(answer)
    expect(loc('i').first).to_be_attached()
    expect(loc('dialog')).to_be_visible()
    expect(loc('#definition')).to_have_text(definitions[answer])
    page.wait_for_timeout(400)
    page.screenshot(path='docs/results.png')
    check_share('2')
    page.reload()
    expect(loc('dialog')).to_be_visible()
    assert state()['stats'][0]['played']==1
    page.click('#close')
    page.click('#level')
    page.get_by_text('Challenging',exact=True).click()
    for _ in range(6): guess('SHARE' if state()['game']['answer']!='SHARE' else 'LIGHT')
    expect(loc('.answer')).to_have_text(state()['game']['answer'])
    expect(loc('#definition')).to_have_text(definitions[state()['game']['answer']])
    assert state()['game']['end']=='lost'
    check_share('X')
    page.get_by_text('New game',exact=True).last.click()
    assert not state()['game']['rows']
    page.click('#level')
    page.get_by_text('Easy',exact=True).click()
    guess('XXXXX')
    expect(loc('#notice')).to_have_text('Word not in list')
    assert state()['game']['level']==0 and not state()['game']['rows']
    assert not errors,errors
    page.context.set_offline(False)
    assert not page.goto(url+'old/').from_service_worker
    page.wait_for_timeout(500)
    assert page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/old/words.txt'))")
    print('PASS layouts, manifest, touch, update, resume, offline win/loss, archive')
    browser.close()
    server.shutdown()
