import json,csv,re
I=json.load(open('/home/claude/src/npm/node_modules/@iconify-json/material-symbols/icons.json'));ic=I['icons']
want="explore add-photo-alternate palette grid-view favorite favorite-outline search tune casino lock lock-open photo-camera share download delete edit undo redo close arrow-back more-vert check settings timer iron light-mode visibility chevron-left chevron-right check-circle brush format-color-fill ink-eraser colorize flip text-fields auto-awesome add remove play-arrow straighten credit-card fullscreen volume-up keyboard-arrow-up keyboard-arrow-down shopping-basket image crop coffee bolt battery-alert restart-alt star zoom-in info upload celebration photo-library view-module backspace collections-bookmark center-focus-strong tag upload-file grid-on dark-mode tv-off record-voice-over cameraswitch skip-next apps".split()
out={};al=I.get('aliases',{})
for w in want:
  for c in (w+'-rounded',w+'-outline-rounded',w+'-outline',w):
    n=al.get(c,{}).get('parent',c) if c not in ic else c
    if n in ic: out[w]=re.sub(r' fill="currentColor"','',ic[n]['body']);break
  else: print('mangler',w)
NO=dict(l.split('=') for l in '''White=Hvit
Cream=Krem
Yellow=Gul
Orange=Oransje
Red=Rød
Pink=Rosa
Purple=Lilla
Blue=Blå
Light Blue=Lyseblå
Green=Grønn
Light Green=Lysegrønn
Brown=Brun
Grey=Grå
Black=Svart
Clear=Klar
Reddish Brown=Rødbrun
Light Brown=Lysebrun
Dark Red=Mørkerød
Matt Rose=Matt rosa
Beige=Beige
Dark Green=Mørkegrønn
Claret=Vinrød
Burgundy=Burgunder
Turquoise=Turkis
Neon Fuchsia=Neonfuksia
Cerise=Kirsebær
Neon Yellow=Neongul
Neon Red=Neonrød
Neon Blue=Neonblå
Neon Green=Neongrønn
Neon Orange=Neonoransje
Fluorescent Yellow=Fluorgul
Fluorescent Orange=Fluororansje
Fluorescent Blue=Fluorblå
Fluorescent Green=Fluorgrønn
Pastel Yellow=Pastellgul
Pastel Red=Pastellrød
Pastel Purple=Pastellilla
Pastel Blue=Pastellblå
Pastel Green=Pastellgrønn
Pastel Pink=Pastellrosa
Azure=Asurblå
Teddybear Brown=Bamsebrun
Light Grey=Lysegrå
Dark Grey=Mørkegrå
Tan=Lys nøtt
Nougat=Nougat
Cloudy White=Skyhvit
Light Peach=Lys fersken
Apricot=Aprikos
Plum=Plomme
Petrol Blue=Petrol
Olive Green=Olivengrønn
Pastel Rose=Støvrosa
Pastel Lilac=Pastellsyrin
Pastel Ice Blue=Isblå
Pastel Mint=Mint
Gold=Gull
Silver=Sølv
Bronze=Bronse
Pearl=Perlemor
Eucalyptus=Eukalyptus
Forest Green=Skoggrønn
Light Yellow=Lysegul
Lime=Lime
Light Apricot=Lys aprikos
Light Lavender=Lys lavendel
Lavender=Lavendel
Green (Glow in the Dark)=Selvlysende grønn
Red (Glow in the Dark)=Selvlysende rød
Blue (Glow in the Dark)=Selvlysende blå
Transparent Red=Gjennomsiktig rød
Transparent Yellow=Gjennomsiktig gul
Transparent Green=Gjennomsiktig grønn
Transparent Blue=Gjennomsiktig blå
Translucent Purple=Gjennomsiktig lilla
Translucent Brown=Gjennomsiktig brun
Translucent Pink=Gjennomsiktig rosa
Translucent Aqua=Gjennomsiktig aqua
Translucent Lilac=Gjennomsiktig syrin'''.splitlines())
NO.update({'Bright Green':'Klargrønn','Dark Brown':'Mørkebrun','Transparent Orange':'Gjennomsiktig oransje','Hot Pink':'Sterk rosa'})
B={}
for k,n in (('hama','Hama Midi'),('hama_mini','Hama Mini'),('hama_maxi','Hama Maxi'),('nabbi','Nabbi'),('perler','Perler'),('artkal_s','Artkal S')):
  L=[]
  for r in csv.reader(open(f'/home/claude/src/bc/raw/{k}.csv')):
    if len(r)<5: continue
    sp=bool(re.search('trans|glow|clear|gold|silver|bronze|pearl|glitter|stripe|neon|fluor',r[1],re.I))
    L.append([r[0],NO.get(r[1].strip(),r[1].strip()),'%02x%02x%02x'%tuple(int(v) for v in r[2:5]),int(sp)])
  B[k]=dict(n=n,c=L);k.startswith('hama')and print([x[1] for x in L if re.search('[A-Z].* [A-Z]|Light|Dark|een$|^Mid',x[1])]);print(k,len(L),[x[1] for x in L][:4])
open('/home/claude/src/app/data.js','w').write('// Generert: ikoner (Material Symbols, Apache 2.0) og perlefarger (maxcleme/beadcolors, MIT)\nconst ICONS='+json.dumps(out,ensure_ascii=False,indent=0)+';\nconst BRANDS='+re.sub(r'\], \[','],\n[',json.dumps(B,ensure_ascii=False))+';\n')
m=re.findall(r'data:video/(?:mp4|webm);base64,[^"\']+',open('/home/claude/src/npm/node_modules/nosleep.js/dist/NoSleep.js').read());print([x[:30]+str(len(x)) for x in m])
open('/home/claude/src/app/nosleep.js','w').write('// Videoer fra NoSleep.js (MIT, Rich Tibbett), reserve når Wake Lock ikke er tilgjengelig\nconst NOSLEEP='+json.dumps(m)+';\n')
