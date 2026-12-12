from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 960, 'height': 540}, record_video_dir='rec', record_video_size={'width': 960, 'height': 540})
    pg = ctx.new_page(); pg.goto('http://127.0.0.1:18993/#demo', wait_until='networkidle')
    pg.evaluate("document.querySelector('.uto-header')?.style.setProperty('display','none'); document.querySelector('#demo .el-demo').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(1500)
    for _ in range(2):
        pg.click('#el-play'); pg.wait_for_timeout(16500)
        for q in ['Where does Resemble voice cloning plug in?', 'Does it need a GPU?', 'Which model answers?']:
            pg.type('#el-text', q, delay=45); pg.press('#el-text', 'Enter'); pg.wait_for_timeout(2600)
    ctx.close(); b.close()
