import json,base64,io,pickle
from PIL import Image
from playwright.sync_api import sync_playwright
N='/home/claude/src/npm/node_modules/'
eb={x['hexcode']:x for x in json.load(open(N+'emojibase-data/nb/data.json'))}
def load(n):
  B=N+'@iconify-json/'+n+'/';d=json.load(open(B+'icons.json'));return d,json.load(open(B+'chars.json'))
S=29*8;out={}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':S*10,'height':S*6})
  for src,want in (('fluent-emoji-flat',lambda x:x['group']!=9),('twemoji',lambda x:x['group']==9)):
    d,ch=load(src);W,H=d.get('width',16),d.get('height',16);L=[]
    ch={k.upper().replace('-FE0F',''):v for k,v in ch.items()}
    for h,x in eb.items():
      if 'group' not in x or not want(x): continue
      n=ch.get(h.replace('-FE0F',''))
      if n in d.get('aliases',{}): n=d['aliases'][n]['parent']
      if n in d['icons']: L.append((h,d['icons'][n]))
    print(src,len(L))
    for i in range(0,len(L),60):
      c=L[i:i+60];html='<body style="margin:0;display:flex;flex-wrap:wrap;background:transparent">'
      for j,(h,ic) in enumerate(c):
        u=f"data:image/svg+xml;base64,"+base64.b64encode(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{S}" height="{S}" viewBox="0 0 {ic.get("width",W)} {ic.get("height",H)}">{ic["body"]}</svg>'.encode()).decode()
        html+=f'<img src="{u}" width={S} height={S}>'
      pg.set_content(html);pg.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
      im=Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA')
      for j,(h,_) in enumerate(c):
        out[(src,h)]=im.crop((j%10*S,j//10*S,j%10*S+S,j//10*S+S))
pickle.dump({k:(v.tobytes(),v.size) for k,v in out.items()},open('/home/claude/src/build/r.pkl','wb'))
