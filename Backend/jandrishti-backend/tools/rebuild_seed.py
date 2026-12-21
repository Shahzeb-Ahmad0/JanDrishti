"""Normalize original ORGI tabular records; preserve published geographic codes and sources."""
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
import csv, re, glob, collections, hashlib, argparse, os
import openpyxl,xlrd
parser=argparse.ArgumentParser(description="Rebuild bundled TSV data from named official workbooks and .url sidecars.")
parser.add_argument("input_directory", type=Path)
parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1]/"src/main/resources/census")
args=parser.parse_args()
out=args.output.resolve()
out.mkdir(parents=True,exist_ok=True)
os.chdir(args.input_directory.resolve())
rows={}; groups={}; sources={}
NF=['year','code','parent','type','name','currentName','coverageNote','population','male','female','rural','urban','literacy','maleLiteracy','femaleLiteracy','sexRatio','density','growth','populationSource','literacySource','densitySource','growthSource']
GF=['year','code','category','name','population','male','female','denominator','source']
URLS={'pca2011':'https://censusindia.gov.in/nada/index.php/catalog/6191/download/9268/DDW_PCA0000_2011_Indiastatedist.xlsx',
      'religion2011':'https://censusindia.gov.in/nada/index.php/catalog/11361/download/14474/DDW00C-01%20MDDS.XLS'}
def url(f):
 f=Path(f)
 u=URLS.get(f.stem) or f.with_suffix('.url').read_text().strip()
 # Source list retains original workbook checksums.
 sources[u]=(f.name,hashlib.sha256(f.read_bytes()).hexdigest())
 return u
def sheet(f):
 if str(f).lower().endswith('.xlsx'):
  w=openpyxl.load_workbook(f,read_only=True,data_only=True)
  yield from w.worksheets[0].values
  w.close()
 else:
  w=xlrd.open_workbook(f);s=w.sheet_by_index(0)
  for i in range(s.nrows):yield s.row_values(i)
def txt(x):return '' if x is None else str(x).strip()
def num(x):
 try:
  s=txt(x).replace(',','').replace(' ','')
  v=Decimal(s)
  return v if v.is_finite() else None
 except:return None
def integer(x):
 v=num(x)
 return int(v) if v is not None and v>=0 and v==int(v) else None
def rate(a,b):
 return (Decimal(a)*100/Decimal(b)).quantize(Decimal('.01'),rounding=ROUND_HALF_UP) if a is not None and b is not None and b>0 else None
def sex(f,m):
 return int((Decimal(f)*1000/Decimal(m)).quantize(Decimal('1'), rounding=ROUND_HALF_UP)) if f is not None and m is not None and m>0 else None
def code(v,width):return str(integer(v)).zfill(width) if integer(v)!=None else ''
def key(state,dist,year):
 s=code(state,2);d=code(dist,3 if year>=2011 else 2)
 return '00' if s=='00' else s if integer(dist)==0 else (s+'-'+d if s and d else '')
def pretty(s):
 s=re.sub(r'^(State|District|UT)\s*-\s*','',txt(s),flags=re.I).strip()
 s=re.sub(r'\s+U\.T\.$','',s,flags=re.I).replace('&','AND')
 s=re.sub(r'\s+',' ',s)
 if s==s.upper():s=s.title()
 s=re.sub(r'\bAnd\b','and',s)
 return {'Nct Of Delhi':'Delhi','NCT of Delhi':'Delhi','Delhi U.T.':'Delhi','Andaman And Nicobar Islands':'Andaman and Nicobar Islands','Dadra And Nagar Haveli':'Dadra and Nagar Haveli','Daman And Diu':'Daman and Diu','Jammu And Kashmir':'Jammu and Kashmir','Jammu and Kashmir':'Jammu and Kashmir','Tamil nadu':'Tamil Nadu','Orissa':'Orissa'}.get(s,s)
UTS={'Delhi','Chandigarh','Lakshadweep','Pondicherry','Puducherry','Dadra and Nagar Haveli','Daman and Diu','Andaman and Nicobar Islands'}
def region(y,k,name):
 n=pretty(name);kind='COUNTRY' if k=='00' else 'DISTRICT' if '-' in k else 'UNION_TERRITORY' if n in UTS else 'STATE'
 n='All India' if kind=='COUNTRY' else n
 alias={'Allahabad':'Prayagraj','Orissa':'Odisha','Pondicherry':'Puducherry','Uttaranchal':'Uttarakhand','Faizabad':'Ayodhya','Ahmadabad':'Ahmedabad'}.get(n,'')
 return rows.setdefault((y,k),dict(year=y,code=k,parent='' if k=='00' else k.split('-')[0] if '-' in k else '00',type=kind,name=n,currentName=alias))
def group(y,k,cat,name,p,m,f,den,source):
 if p is None:return
 if den is not None and p>den:return
 if m is not None and f is not None and m+f!=p:raise ValueError((y,k,name,p,m,f))
 groups[y,k,cat,name]=dict(year=y,code=k,category=cat,name=name,population=p,male=m,female=f,denominator=den,source=source)
def pca(f,y):
 src=url(f)
 for r in sheet(f):
  if len(r)<25:continue
  level=txt(r[6]).lower()
  if level not in ('india','state','district','union territory'):continue
  k=key(r[0],r[1],y);res=txt(r[8]).lower()
  if not k or res not in ('total','rural','urban'):continue
  a=region(y,k,r[7]);p,m,fe=map(integer,r[10:13])
  if res!='total':a[res]=p;continue
  assert p==m+fe,(y,k,p,m,fe)
  a.update(population=p,male=m,female=fe,sexRatio=sex(fe,m),populationSource=src,literacySource=src)
  for field,l,base,ch in [('literacy',22,10,13),('maleLiteracy',23,11,14),('femaleLiteracy',24,12,15)]:
   a[field]=rate(integer(r[l]),integer(r[base])-integer(r[ch]))
  for i,name in [(16,'Scheduled Castes'),(19,'Scheduled Tribes')]:
   group(y,k,'CASTE',name,*map(integer,r[i:i+3]),p,src)
  if y==2001 and k=='00':a['coverageNote']='PCA 2001 enumerated population excludes affected subdivisions of Senapati district, Manipur; official adjusted totals may differ.'
for y in (2001,2011):pca(f'pca{y}.'+('xlsx' if y==2011 else 'xls'),y)
for f in sorted(glob.glob('pca2001-*xls*')):pca(f,2001)
# A-01 supplies published density, never calculate from unadjusted area.
src=url('area2011.xlsx')
for r in sheet('area2011.xlsx'):
 if len(r)<15 or txt(r[3]).lower() not in ('india','state','union territory','district') or txt(r[5]).lower()!='total':continue
 k=key(r[0],r[1],2011)
 if (2011,k) in rows:
  d=num(r[14])
  if d is not None and d>=0:rows[2011,k].update(density=int(d.quantize(Decimal('1'),rounding=ROUND_HALF_UP)),densitySource=src)
# A-02 adjusts previous populations to 2011 geography. Import only its 2011 growth rate (and India historic growth).
for f in ['growth2011.xls']+sorted(glob.glob('growth2011-*xls*')):
 src=url(f);k=None
 for r in sheet(f):
  if len(r)<9:continue
  if integer(r[0]) is not None and integer(r[1]) is not None:k=key(r[0],r[1],2011)
  cy=re.search(r'\b(1991|2001|2011)\b',txt(r[3]))
  if not cy:continue
  y=int(cy[1]);v=num(r[6])
  if y==2011 and (y,k) in rows and v is not None and integer(r[4])==rows[y,k].get('population'):
   rows[y,k].update(growth=v.quantize(Decimal('.01'),rounding=ROUND_HALF_UP),growthSource=src)
# C-01: geographic codes and own denominator. Limit to state and district totals.
names=['Hindu','Muslim','Christian','Sikh','Buddhist','Jain','Other Religions and Persuasions','Religion Not Stated']
for y in (2001,2011):
 for f in [f'religion{y}.xls']+sorted(glob.glob(f'religion{y}-*xls*')):
  src=url(f)
  for r in sheet(f):
   if len(r)<34 or txt(r[6]).lower() not in ('total','rural','urban') or integer(r[3])!=0 or integer(r[4])!=0:continue
   k=key(r[1],r[2],y); residence=txt(r[6]).lower()
   if not k:continue
   if y==2001 and '-' in k and (y,k.split('-')[0]) in rows:
    a=region(y,k,r[5])
    p,m,fe=map(integer,r[7:10])
    if residence=='total' and a.get('population') is None and p is not None and m is not None and fe is not None and p==m+fe:
     a.update(population=p,male=m,female=fe,sexRatio=sex(fe,m),populationSource=src)
    if residence!='total' and a.get(residence) is None:a[residence]=p
   if residence!='total' or (y,k) not in rows:continue
   denom=integer(r[7])
   if denom is None:continue
   vals=[integer(r[i]) for i in range(10,34,3)]
   if any(v is None for v in vals) or sum(vals)!=denom:continue
   for i,name in enumerate(names):group(y,k,'RELIGION',name,*map(integer,r[10+3*i:13+3*i]),denom,src)
# C-9 1991 contains actual enumerated population and religion for India excluding J&K, states and districts.
src=url('religion1991.xlsx')
for r in sheet('religion1991.xlsx'):
 if len(r)<32 or txt(r[4]).lower() not in ('total','rural','urban') or not txt(r[0]).startswith('C09'):continue
 k='00' if 'India Excluding' in txt(r[3]) else key(r[1],r[2],1991)
 if not k:continue
 a=region(1991,k,r[3]);p,m,fe=map(integer,r[5:8]);res=txt(r[4]).lower()
 if res!='total':a[res]=p;continue
 if p is None or m is None or fe is None or m+fe!=p:continue
 a.update(population=p,male=m,female=fe,sexRatio=sex(fe,m),populationSource=src)
 if k=='00':a['coverageNote']='1991 C-9 covers enumerated India excluding Jammu and Kashmir. These figures exclude estimated population there.'
 vals=[integer(r[i]) for i in range(8,32,3)]
 if any(v is None for v in vals) or sum(vals)!=p:continue
 for i,name in enumerate(names):group(1991,k,'RELIGION',name,*map(integer,r[8+3*i:11+3*i]),p,src)
# A-01 2001 matches published name and all three population totals; do not combine incomparable counts.
if Path('area2001.xls').exists():
 src=url('area2001.xls')
 index=collections.defaultdict(list)
 for a in rows.values():
  if a['year']==2001:index[(a.get('population'),a.get('male'),a.get('female'))].append(a)
 for r in sheet('area2001.xls'):
  if len(r)<11 or txt(r[1]).lower()!='total':continue
  p,m,f=map(integer,r[6:9]);d=num(r[10]);cand=index[(p,m,f)]
  if len(cand)==1 and d is not None and d>=0:
   a=cand[0];n=pretty(r[0])
   if n and (n.lower().split()[0] in a['name'].lower() or a['name']=='All India'):
    a.update(density=int(d.quantize(Decimal('1'),rounding=ROUND_HALF_UP)),densitySource=src)
# 1991 separate official SC and ST abstracts.
for filename,groupname in [('sc1991.xlsx','Scheduled Castes'),('st1991.xlsx','Scheduled Tribes')]:
 if not Path(filename).exists():continue
 src=url(filename)
 for r in sheet(filename):
  if len(r)<9 or txt(r[4]).lower()!='total':continue
  k='00' if 'India' in txt(r[1]) and integer(r[0])==1 else key(r[0],r[2],1991)
  if (1991,k) in rows:
   group(1991,k,'CASTE',groupname,*map(integer,r[6:9]),rows[1991,k]['population'],src)

# A-02 2001: same-boundary official totals matched across all three sex counts.
if Path('growth2001.xls').exists():
 src=url('growth2001.xls');index=collections.defaultdict(list)
 for a in rows.values():
  if a['year']==2001:index[(a.get('population'),a.get('male'),a.get('female'))].append(a)
 name=''
 for r in sheet('growth2001.xls'):
  if txt(r[0]):name=pretty(r[0])
  if not re.search(r'\b2001\b',txt(r[1])):continue
  p,m,f=map(integer,[r[2],r[5],r[6]]);v=num(r[4]);cand=index[(p,m,f)]
  if len(cand)==1 and v is not None and name:
   a=cand[0];a.update(growth=v.quantize(Decimal('.01'),rounding=ROUND_HALF_UP),growthSource=src)

# MoSPI published national literacy table, explicitly sourced to the Census of India.
if Path('literacy1991.pdf').exists():
 src='https://mospi.gov.in/sites/default/files/reports_and_publication/cso_research_and_publication_unit/COSIOIESIOTSDVOL-2/Pages%20from%20educations-1.22%271.23.pdf'
 sources[src]=('literacy1991.pdf',hashlib.sha256(Path('literacy1991.pdf').read_bytes()).hexdigest())
 rows[1991,'00'].update(literacy=Decimal('52.21'),maleLiteracy=Decimal('64.13'),femaleLiteracy=Decimal('39.29'),literacySource=src)

# Do not invent missing parents or counts.
for (y,k),a in list(rows.items()):
 if k!='00' and (y,a['parent']) not in rows:raise ValueError(('missing parent',y,k))
 if a.get('population') is not None and a.get('rural') is not None and a.get('urban') is not None:
  if a['population']!=a['rural']+a['urban']:
   print('Rural/urban inconsistent, leaving unavailable:',y,k);a['rural']=a['urban']=None
def write(name,fields,records):
 with (out/name).open('w',newline='',encoding='utf-8') as file:
  w=csv.DictWriter(file,fields,delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(records)
write('regions.tsv',NF,sorted(rows.values(),key=lambda r:(r['year'],len(r['code']),r['code'])))
write('groups.tsv',GF,sorted(groups.values(),key=lambda r:(r['year'],r['code'],r['category'],r['name'])))
write('sources.tsv',['url','file','sha256'],[dict(url=u,file=f,sha256=h) for u,(f,h) in sorted(sources.items())])
for y in (1991,2001,2011):
 rs=[r for r in rows.values() if r['year']==y]
 print(y,collections.Counter(r['type'] for r in rs),{k:sum(r.get(k)!=None for r in rs) for k in ['population','literacy','density','growth']},collections.Counter(r['category'] for r in groups.values() if r['year']==y))
