import json, os
from playwright.sync_api import sync_playwright
here = os.getcwd()
heads = ['Hook', 'Diagram', 'Diagram', 'Diagram', 'Diagram', 'Diagram', 'Diagram', 'Claim + Close']
subs = ['Eagle Live x Resemble AI', '1  Caller to LiveKit', '2  Turn detection and speech to text', '3  Eagle Live server and Claude Haiku 5.5',
        '4  Copilot mode: the answer card', '5  Plug-in 2: Resemble TTS + voice clone', '6  Plug-in 1: Resemble Detect', 'brand.utopiamodels.ai/for/resemble']
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    for i in range(8):
        html = f'''<html><body style="margin:0;width:1920px;height:1080px;background:#0a0a0a;font-family:Archivo,Inter,DejaVu Sans,sans-serif;color:#ededed;position:relative;overflow:hidden">
<div style="position:absolute;left:60px;top:48px;font-size:26px;color:#a1a1a1;letter-spacing:.08em;text-transform:uppercase">{heads[i]}</div>
<div style="position:absolute;left:60px;top:88px;font-size:52px;font-weight:600">{subs[i]}</div>
<div style="position:absolute;left:40px;top:190px;width:1840px;background:#fff;border-radius:14px;padding:0"><img src="file://{here}/frames/s{i}.svg" style="width:1840px;display:block;border-radius:14px"></div>
<div style="position:absolute;left:60px;bottom:52px;font-size:24px;color:#8f8f8f">Utopia Models &middot; narrated with a stock voice</div>
<div style="position:absolute;right:40px;bottom:40px;width:480px;height:270px;border:2px solid #ffffff3d;border-radius:10px;background:#000"></div>
</body></html>'''
        open(f'frames/f{i}.html', 'w').write(html)
        pg.goto(f'file://{here}/frames/f{i}.html'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'frames/f{i}.png')
    b.close()
