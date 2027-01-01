import re
from playwright.sync_api import sync_playwright
A='/home/claude/src/app/';L=open(A+'logo.svg').read()
rnd=L.replace('<rect width="512" height="512"','<clipPath id="r"><rect width="512" height="512" rx="128"/></clipPath><g clip-path="url(#r)"><rect width="512" height="512"',1).replace('</g></svg>','</g></g></svg>')
big=rnd.replace('/><g>','/><g transform="translate(256 256) scale(1.08) translate(-256 -256)">',1)
L=L.replace('/><g>','/><g transform="translate(256 256) scale(.84) translate(-256 -256)">',1).replace('fill="#e0184d"/>','fill="#e0184d"/>'+''.join(f'<circle cx="{104.8+x*75.6}" cy="{67+y*75.6}" r="7.6" fill="#ff7f9d" opacity=".6"/>' for x in range(-2,7) for y in range(-1,7) if not(0<=x<=4 and 0<=y<=5)),1)
H=lambda X,Y:f'M{X-44} {Y}a44 44 0 1 0 88 0a44 44 0 1 0-88 0zM{X-15} {Y}a15 15 0 1 1 30 0a15 15 0 1 1-30 0z'
mono='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="translate(256 256) scale(.84) translate(-256 -256)"><path fill-rule="evenodd" d="'+''.join(H(166+x*90,121+y*90) for x,y in [(0, 0), (1, 0), (2, 0), (0, 1), (2, 1), (0, 2), (1, 2), (2, 2), (0, 3)])+'"/></g></svg>'
open(A+'icons/logo.svg','w').write(big)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
  for n,s,svg in (('icon-192',192,big),('icon-512',512,big),('maskable-192',192,L),('maskable-512',512,L),('mono-512',512,mono)):
    g=b.new_page(viewport={'width':s,'height':s});g.set_content(f'<body style="margin:0;background:transparent">{svg.replace("<svg",f"<svg width={s} height={s}",1)}');g.screenshot(path=A+f'icons/{n}.png',omit_background=True)
  g=b.new_page(viewport={'width':1200,'height':420});import base64
  f=base64.b64encode(open(A+'fonts/fredoka.woff2','rb').read()).decode()
  g.set_content(f'<style>@font-face{{font-family:F;src:url(data:font/woff2;base64,{f});font-weight:300 700;font-stretch:75% 125%}}</style><body style="margin:0;background:#ffd5db;height:420px;display:flex;align-items:center;justify-content:center;gap:34px;font:700 190px F;font-stretch:118%;color:#5a0420">{big.replace("<svg","<svg width=230 height=230",1)}Pearly');g.wait_for_timeout(300);g.screenshot(path=A+'icons/logo.png')
