import json,pickle,glob,os,re,random,math
import numpy as np
from PIL import Image
N='/home/claude/src/npm/node_modules/'
eb={x['hexcode'].replace('-FE0F',''):x for x in json.load(open(N+'emojibase-data/nb/data.json'))}
en={x['hexcode'].replace('-FE0F',''):x['label'] for x in json.load(open(N+'emojibase-data/en/data.json'))}
out=[];seen=set()
def cat(h,x):
  g,s=x.get('group'),x.get('subgroup')
  if g is None or g==2 or h in('1F595','1F6AC','1F51E','1F6AD') : return None
  if 0x1F550<=int(h.split('-')[0],16)<=0x1F567: return None
  if g==0: return 'symboler' if s in(14,15) else 'eventyr' if s==11 else 'fjes'
  if g==1:
    if '-' in h or 'tones' in x and s in(25,27,28,29): 
      if s in(25,) and '-' in h and h.startswith('1F9D1'): return 'folk'
      return None
    return 'eventyr' if s==26 else 'folk'
  if g==3: return 'natur' if s in(40,41) else 'dyr'
  if g==4: return 'mat'
  if g==5: return 'kjoretoy' if s in(54,55,56) else 'natur' if s==59 else 'steder'
  if g==6: return 'hoytid' if s==60 else 'spill'
  if g==7: return 'ting'
  if g==8: return None if s in(83,89,94,95,92,90) else 'symboler'
  return 'flagg'
T={'jul':'1F384 1F385 1F936 1F381 2744 26C4 2603 1F98C 1F514 2B50 1F31F 1F56F 1F9E6 1F6F7 1F36A 1F9D1-1F384 1F47C 1F9C1 1F9E3',
'påske':'1F423 1F424 1F425 1F414 1F413 1F430 1F407 1F95A 1F337 1F33C 1F36B 1F411 1F34A',
'halloween':'1F383 1F47B 1F9DB 1F577 1F578 1F987 1F480 2620 1F9DF 1F9D9 1F408-2B1B 1F47F 1F36C 1F36D 1F319 26B0 1F989 1F47D 1F479',
'sommer':'2600 1F31E 1F366 1F367 1F368 1F3D6 1F3DD 1F349 1F353 1F60E 1F576 1F459 1FA74 26F5 1F42C 1F40C 1F334 1F33B 1F98B 1F41E 1F308',
'vinter':'2744 26C4 2603 1F427 1F9E4 1F9E3 26F7 1F3BF 1F3C2 1F6F7 26F8 1F43B-200D-2744 1F43B-2744 1F9CA 1F328',
'bursdag':'1F382 1F388 1F389 1F38A 1F381 1F973 1F9C1 1F370 1F56F',
'17. mai':'1F1F3-1F1F4 1F366 1F32D 1F3BA 1F941 1F388 1F389',
'valentin':'2764 1F495 1F496 1F497 1F498 1F49D 1F49E 1F48C 1F339 1F9F8 1F60D 1F970 1F618 1F490'}
TH={}
for k,v in T.items():
  for h in v.split(): TH.setdefault(h.replace('-200D',''),[]).append(k)
def enc(idx):
  s='.'+'abcdefghijklmnopqrstuvwxyz';flat=[s[i+1] for i in idx.ravel()];r='';i=0
  while i<len(flat):
    j=i
    while j<len(flat) and flat[j]==flat[i]: j+=1
    r+=(str(j-i) if j-i>1 else '')+flat[i];i=j
  return r
def add(id,name,c,src,idx,pal,th=(),kw=''):
  ys,xs=np.where(idx>=0)
  if len(ys)<12: return
  idx=idx[ys.min():ys.max()+1,xs.min():xs.max()+1]
  used=sorted(set(idx[idx>=0].tolist()));m={u:i for i,u in enumerate(used)};m[-1]=-1
  idx=np.vectorize(m.get)(idx);d=enc(idx);key=(d,idx.shape,tuple(tuple(map(int,pal[u])) for u in used))
  if key in seen or (len(used)==1 and (idx>=0).mean()>.97): return
  seen.add(key)
  out.append(dict(i=id,n=name[0].upper()+name[1:],c=c,s=src,w=idx.shape[1],h=idx.shape[0],t=list(th),k=kw,p=[('%02x%02x%02x'%tuple(map(int,pal[u]))) for u in used],d=d))
def quant(a,mask,n):
  """a HxWx3 uint8, returns idx,pal limited to n colours and merged when near"""
  px=a[mask].reshape(-1,1,3)
  if len(px)==0:return None
  q=Image.fromarray(px).quantize(n,method=Image.Quantize.MEDIANCUT,kmeans=3);pal=np.array(q.getpalette()[:n*3]).reshape(-1,3)
  lab=np.asarray(q).ravel();idx=np.full(mask.shape,-1);idx[mask]=lab;return idx,pal
def merge(idx,pal,thr=26):
  pal=pal.astype(float).copy();cnt=np.array([(idx==i).sum() for i in range(len(pal))])
  while True:
    best=None;u=[i for i in range(len(pal)) if cnt[i]>0]
    for a in u:
      for b in u:
        if a<b:
          dd=np.sqrt((((pal[a]-pal[b])**2)*[.9,1.4,.7]).sum())
          if dd<thr and(best is None or dd<best[0]): best=(dd,a,b)
    if not best: return idx,pal
    _,a,b=best
    if cnt[b]>cnt[a]:a,b=b,a
    idx[idx==b]=a;cnt[a]+=cnt[b];cnt[b]=0
# --- vector emoji -> 29 beads
R=pickle.load(open('build/r.pkl','rb'));S=29*8
for (src,h0),(b,sz) in R.items():
  h=h0.replace('-FE0F','');x=eb.get(h);c=x and cat(h,x)
  if not c: continue
  im=Image.frombytes('RGBA',sz,b);bb=im.getbbox()
  if not bb: continue
  im=im.crop(bb);k=S/max(im.size);im=im.resize((max(8,round(im.width*k)),max(8,round(im.height*k))),Image.LANCZOS)
  W,H=math.ceil(im.width/8),math.ceil(im.height/8);cv=Image.new('RGBA',(W*8,H*8));cv.paste(im,((W*8-im.width)//2,(H*8-im.height)//2))
  a=np.asarray(cv);m=a[...,3]>140;r=quant(a[...,:3],m,14)
  if not r: continue
  idx,pal=merge(*r);o=np.full((H,W),-1)
  for y in range(H):
    for z in range(W):
      q=idx[y*8:y*8+8,z*8:z*8+8];q=q[q>=0]
      if len(q)>=30: o[y,z]=np.bincount(q).argmax()
  add(('f' if src[0]=='f' else 't')+h,x['label'],c,'fluent' if src[0]=='f' else 'twemoji',o,pal,TH.get(h,[]),' '.join(x.get('tags',[]))+' '+en.get(h,''))
n1=len(out)
# --- SerenityOS pixel emoji
for f in sorted(glob.glob('ser/Base/res/emoji/*.png')):
  h=os.path.basename(f)[:-4].replace('U+','').replace('_','-').replace('-FE0F','');x=eb.get(h);c=x and cat(h,x)
  if not c: continue
  im=Image.open(f).convert('RGBA')
  if max(im.size)>12: continue
  a=np.asarray(im);m=a[...,3]>120;r=quant(a[...,:3],m,16)
  if not r: continue
  add('s'+h,x['label'],c,'serenity',*merge(*r,thr=14),TH.get(h,[]),' '.join(x.get('tags',[]))+' '+en.get(h,''))
n2=len(out)
# --- Crawl tiles (CC0)
D='''mon/animals dyr adder=Hoggorm alligator_snapping_turtle=Alligatorskilpadde alligator_snapping_turtle_shell=Skilpaddeskall anaconda=Anakonda ball_python=Kongepyton basilisk=Basilisk bat=Flaggermus black_bear=Svartbjørn black_mamba=Svart_mamba blink_frog=Trollfrosk boulder_beetle=Steinbille butterfly=Mørkerød_sommerfugl butterfly1=Blå_sommerfugl butterfly10=Lilla_sommerfugl butterfly3=Grønn_sommerfugl butterfly4=Fiolett_sommerfugl butterfly6=Bladgrønn_sommerfugl butterfly7=Gul_sommerfugl butterfly8=Rød_sommerfugl butterfly9=Kongeblå_sommerfugl caustic_shrike=Varsler elephant=Elefant elephant_dire=Krigselefant elephant_slug=Kjempesnegl emperor_scorpion=Keiserskorpion fire_bat=Ildflaggermus fire_crab=Ildkrabbe ghost_moth=Spøkelsesmøll giant_frog=Kjempefrosk giant_newt=Salamander hell_hog=Ildgris hog=Gris holy_swine=Englegris hound=Jakthund ice_beast=Isbeist iguana=Iguan jackal=Sjakal jumping_spider=Hoppeedderkopp killer_bee=Bie mana_viper=Magisk_hoggorm moth_of_wrath=Gullmøll orb_spider=Hjulspinner polar_bear=Isbjørn queen_ant=Maurdronning queen_bee=Biedronning quokka=Quokka raiju=Tordenulv red_wasp=Rød_veps redback=Rødryggedderkopp scorpion=Skorpion sea_snake=Sjøslange sheep=Sau shock_serpent=Lynslange snapping_turtle=Snappskilpadde spider=Edderkopp spiny_frog=Piggfrosk tarantella=Tarantell trapdoor_spider=Fallemmeedderkopp wolf=Ulv wolf_spider=Ulveedderkopp worker_ant=Arbeidsmaur worm=Mark yak=Jakokse yellow_wasp=Veps
mon/dragons eventyr golden_dragon=Gulldrage hydra1=Hydra_med_ett_hode hydra2=Hydra_med_to_hoder hydra3=Hydra_med_tre_hoder hydra5=Hydra_med_fem_hoder ice_dragon=Isdrage quicksilver_dragon=Kvikksølvdrage shadow_dragon=Skyggedrage storm_dragon=Stormdrage swamp_dragon=Sumpdrage wyvern=Lindorm
mon/aquatic dyr electric_eel=Elektrisk_ål kraken_head=Kraken lava_snake=Lavaslange shark=Hai swamp_worm=Sumpmark
mon/fungi_plants natur bush2=Busk bush3=Blomsterbusk treant=Levende_tre wandering_mushroom=Vandrende_sopp deathcap=Fluesopp
mon/holy eventyr angel=Engel apis=Hellig_okse cherub=Kjerub seraph=Seraf
mon eventyr cyclops=Kyklop dryad=Dryade dwarf=Dverg elf=Alv faun=Faun fire_giant=Ildkjempe frost_giant=Frostkjempe goblin=Goblin griffon=Griff halfling=Hobbitfolk harpy=Harpy hill_giant=Bergkjempe hippogriff=Hippogriff iron_troll=Jerntroll killer_klown_blue=Blå_klovn killer_klown_green=Grønn_klovn killer_klown_purple=Lilla_klovn killer_klown_red=Rød_klovn killer_klown_yellow=Gul_klovn kobold=Kobold manticore=Mantikor merfolk_water=Havfolk naga=Naga ogre=Uhyre orc=Ork orc_knight=Orkeridder orc_warrior=Orkekriger orc_wizard=Orketrollmann siren_water=Havfrue sphinx=Sfinks stone_giant=Steinkjempe tengu=Tengu two_headed_ogre=Tohodet_uhyre deep_troll=Troll deep_elf_mage=Alvemagiker deep_elf_master_archer=Alvebueskytter salamander=Ildsalamander water_nymph=Vannymfe titan=Titan
mon/spriggan eventyr spriggan=Liten_nisse spriggan_druid=Nissedruide spriggan_rider=Nisse_på_veps
mon/nonliving eventyr crystal_guardian=Krystallvokter earth_elemental=Jordånd electric_golem=Lyngolem fire_elemental=Ildånd fire_vortex1=Ildvirvel fulminant_prism1=Blå_prisme fulminant_prism2=Rosa_prisme guardian_golem=Vokterrobot iron_golem=Jerngolem maelstrom1=Lilla_malstrøm orb_of_fire=Ildkule spatial_vortex1=Romvirvel twister1=Virvelvind ushabti=Farao wellspring=Vannkilde iron_elemental=Jernmann
mon/amorphous eventyr azure_jelly=Blå_gelé jelly=Gelémonster ooze=Slim
item/potion eventyr black=Svart_trylledrikk brilliant_blue=Blå_trylledrikk brown=Brun_trylledrikk bubbly=Boblende_trylledrikk cyan=Turkis_trylledrikk effervescent=Lavendeldrikk golden=Gyllen_trylledrikk magenta=Rosa_trylledrikk orange=Oransje_trylledrikk ruby=Rubindrikk sky_blue=Himmelblå_drikk white=Hvit_trylledrikk yellow=Gul_trylledrikk
item/food mat apple=Eple_(piksel) apricot=Aprikos banana=Banan_(piksel) bread_ration=Brød choko=Chayote fruit=Fruktblanding grape=Druer_(piksel) lemon=Sitron_(piksel) lychee=Litchi orange=Appelsin_(piksel) pear=Pære_(piksel) pizza=Pizza_(piksel) rambutan=Rambutan snozzcumber=Agurk strawberry=Jordbær_(piksel)
item/gold ting 01=Gullmynt 04=Fire_gullmynter 10=Gullhaug 25=Gullskatt
item/weapon eventyr dagger=Dolk dagger3=Gulldolk double_sword=Dobbeltsverd double_sword2=Blått_dobbeltsverd eveningstar2=Aftenstjerne falchion2=Krumkniv greatsword1=Storsverd greatsword3=Gyllent_storsverd hand_axe1=Håndøks hand_axe2=Blå_øks hand_axe3=Lilla_øks long_sword1=Langsverd long_sword3=Smaragdsverd mace3=Gullklubbe morningstar3=Grønn_morgenstjerne quarterstaff3=Rød_kampstav rapier2=Kårde scimitar1=Sabel scimitar3=Jadesabel short_sword3=Kortsverd spear3=Magisk_spyd triple_sword2=Trippelsverd
item/armour/headgear eventyr cap_jester=Narrehatt elven_leather_helm=Alvehjelm hat1=Trollmannshatt hat2=Hatt hat3=Spiss_hatt helmet1=Ridderhjelm helmet2=Stålhjelm helmet3=Hornhjelm helmet_art1=Gullhjelm helmet_art2=Kongehjelm helmet_ego1=Vikinghjelm
item/armour/shields eventyr buckler1=Rundskjold buckler2=Blått_rundskjold large_shield1=Stort_skjold large_shield2=Riddeskjold large_shield3=Kongeskjold shield1=Treskjold shield2=Skjold shield3=Kriger­skjold shield_donald=Gullskjold
item/book eventyr cyan=Turkis_trollbok dark_blue=Mørkeblå_trollbok light_green=Grønn_trollbok magenta=Rosa_trollbok metal_blue=Metallbok plaid=Rutete_trollbok purple=Lilla_trollbok red=Rød_trollbok yellow=Gul_trollbok
item/staff eventyr staff00=Trollstav staff02=Stav_med_krystall staff04=Magikerstav staff06=Druidestav staff08=Lysstav
item/misc ting misc_box=Mystisk_boks misc_crystal=Krystallkule misc_deck=Kortstokk misc_deck_rare=Rød_kortstokk misc_deck_legendary=Blå_kortstokk misc_fan=Vifte misc_lantern=Lykt misc_lamp=Gammel_lampe misc_orb=Magisk_kule misc_phantom_mirror=Trollspeil misc_horn=Horn
item/amulet ting cameo_blue=Blå_medaljong celtic_red=Keltisk_amulett crystal_green=Grønn_krystall crystal_red=Rød_krystall eye_cyan=Øyeamulett face1_gold=Gullmaske penta_green=Stjerneamulett stone1_pink=Rosa_smykke stone3_blue=Blått_smykke ring_cyan=Turkis_ringsmykke
dngn/trees natur tree1_red=Høsttre tree1_yellow=Gult_høsttre tree2_lightred=Lyserødt_tre tree2_yellow=Gyllent_tre mangrove1=Mangrove
dngn/statues eventyr statue_cat=Kattestatue statue_dragon=Dragestatue statue_mermaid=Havfruestatue statue_elephant=Elefantstatue statue_princess=Prinsessestatue statue_snail=Sneglestatue statue_angel=Englestatue statue_dwarf=Dvergestatue
item/armour ting boots1_brown=Støvler boots4_green=Grønne_støvler cloak1_leather=Kappe cloak3=Trollkappe glove1=Hansker robe1=Kåpe robe2=Trollmannskåpe plate1=Rustning gold_dragon_armour=Gullrustning'''
U=set(re.findall(r'^- (\S+\.png)',open('crawl/TILES_UNDER_UNKNOWN_LICENSE.md').read(),re.M))
miss=[]
for l in D.splitlines():
  d,c,*it=l.split()
  for t in it:
    a,nm=t.split('=');f='crawl/releases/Nov-2015/%s/%s.png'%(d,a);nm=nm.replace('_',' ').replace('\u00ad','')
    if not os.path.exists(f) or a+'.png' in U: miss.append(f);continue
    im=np.asarray(Image.open(f).convert('RGBA'));m=im[...,3]>200;r=quant(im[...,:3],m,20)
    add('c'+d.replace('/','-')+'-'+a,nm,c,'crawl',*merge(*r,thr=24),['halloween'] if re.search('ggermus|dderkopp|rollmann|Kråke',nm) else ['vinter','jul'] if 'isse' in nm else ['vinter'] if re.search('^Is|Frost',nm) else [],a.replace('_',' ')+' piksel')
n3=len(out)
# --- own geometric patterns
P=[['1b2a59','f4f1e8','c8102e'],['c8102e','ffffff'],['0f766e','f5d90a','ffffff'],['ec4899','fde047','7c3aed','ffffff'],['1d4ed8','38bdf8','ffffff'],['166534','ffffff','dc2626'],['111111','f59e0b','ffffff'],['be185d','fbcfe8','fb7185'],['78350f','fcd34d','fff7ed'],['0ea5e9','f97316','ffffff','111111']]
NM='Midnatt Rosin Lagune Karneval Fjord Julegrønn Honningsvart Bringebær Kanel Regatta'.split()
rgb=lambda p:np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in p])
def gen(name,fn,n=29,pals=range(10),th=()):
  c=n//2
  for q in pals:
    k=len(P[q]);o=np.array([[fn(abs(x-c),abs(y-c),x-c,y-c,k) for x in range(n)] for y in range(n)])
    add('g%s%d'%(re.sub(r'\W','',name.lower()),q),f'{name} {NM[q].lower()}','monster','pearly',o,rgb(P[q]),th,'geometrisk mønster underlag coaster')
def petal(u,v,s=6):
  if u<v:u,v=v,u
  return 1<=v<=s+0 and 1<=u-v<=s
gen('Selburose',lambda u,v,x,y,k:0 if petal(u,v) else(0 if max(u,v)==14 else 1),pals=(0,1,2,4,5,7,8),th=['jul','vinter'])
gen('Liten selburose',lambda u,v,x,y,k:0 if petal(u,v,3) else -1 if max(u,v)>7 else 1,n=17,pals=(0,1,4,5),th=['jul','vinter'])
def flake(u,v,x,y,k):
  if u<v:u,v=v,u
  on=v==0 or u==v and u<11 or (u-v==4 and v<4) or (u-v==8 and v<5) or(u==13 and v<2) or (u+v==10 and abs(u-v)<4)
  return 0 if on and u<15 else -1
gen('Snøfnugg',flake,pals=(4,0,1),th=['jul','vinter'])
gen('Snøfnugg på bunn',lambda *a:1 if flake(*a)==0 else 0,pals=(4,0,1,5),th=['jul','vinter'])
gen('Diamantrosett',lambda u,v,x,y,k:((u+v)//3+(u*v)//9)%k)
gen('Ringer',lambda u,v,x,y,k:-1 if u*u+v*v>14.6**2 else int((u*u+v*v)**.5/2.6)%k)
gen('Teppe',lambda u,v,x,y,k:(max(u,v)//2+min(u,v)//3)%k)
gen('Kalejdoskop',lambda u,v,x,y,k:int(3+2.2*math.sin(u*.9)*math.cos(v*.9)+1.6*math.cos((u+v)*.7))%k)
gen('Blomstermosaikk',lambda u,v,x,y,k:-1 if u*u+v*v>14.6**2 else int((u*u+v*v)**.5*.45+1.5*math.cos(8*math.atan2(y,x))+2)%k)
gen('Sjakkstjerne',lambda u,v,x,y,k:((u//2+v//2)%2 if u+v<15 else (u+v)//2)%k)
def heart(u,v,x,y,k):
  a=x/11.5;b=-(y-1)/11.5;q=(a*a+b*b-1)**3-a*a*b**3
  return -1 if q>0 else (0 if q>-.12 else min(k-1,1+int((-y+14)//6)%max(1,k-1)))
gen('Hjerte',heart,pals=(1,3,4,7,2),th=['valentin'])
gen('Stripehjerte',lambda u,v,x,y,k:-1 if heart(u,v,x,y,k)<0 else (x+y+40)//3%k,pals=range(10),th=['valentin'])
print('fluent/tw',n1,'serenity',n2-n1,'crawl',n3-n2,'egne',len(out)-n3,'miss',miss)
import collections;print(collections.Counter(o['c'] for o in out))
json.dumps(out)
open('app/library.json','w').write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]')
print(os.path.getsize('app/library.json')/1e6)
def dec(o):
  s=''.join(c*int(n or 1) for n,c in re.findall(r'(\d*)([.a-z])',o['d']));a=np.zeros((o['h'],o['w'],3),'uint8')+235
  for i,c in enumerate(s):
    if c!='.':a[i//o['w'],i%o['w']]=[int(o['p'][ord(c)-97][j:j+2],16) for j in(0,2,4)]
  return Image.fromarray(a)
random.seed(4);L=random.sample(out[:n1],90)+random.sample(out[n1:n2],30)+random.sample(out[n2:n3],30)+random.sample(out[n3:],30)
im=Image.new('RGB',(20*82,9*82),'white')
for i,o in enumerate(L):
  t=dec(o);z=78//max(t.size);im.paste(t.resize((t.width*z,t.height*z),0),(i%20*82,i//20*82))
im.save('sheet2.png')
