import re,json,subprocess,csv,hashlib,concurrent.futures as cf
from pathlib import Path
from urllib.parse import quote,urlsplit
src=Path('01_SOURCE_RESEARCH')
archive=Path('02_MEDIA_LIBRARY/original')
records=json.loads((src/'original-content-inventory.json').read_text())
known={r['source_url']:r['asset_id'] for r in csv.DictReader(open('02_MEDIA_LIBRARY/media-manifest.csv',encoding='utf-8-sig')) if r['asset_id'].startswith('SRC')}
pages={r['url']:r for r in csv.DictReader(open(src/'source-page-inventory.csv',encoding='utf-8-sig'))}
items={r['source_url']:r for r in records['services']+records['projects']}
for url in items:
 pages.setdefault(url.replace('/az/','/en/'),{})
def get(url):
 assert urlsplit(url).netloc=='ozaluminum.az'
 p=subprocess.run(['curl','-sS','--max-time','35','--retry','2','-w','\n%{http_code} %{content_type}',quote(url,safe=':/%()_-.' )],capture_output=True)
 content,_,meta=p.stdout.rpartition(b'\n')
 return content,meta.decode()
def page(url):
 b,meta=get(url)
 html=b.decode(errors='replace')
 assets=list(dict.fromkeys(re.findall(r'https://ozaluminum.az/storage/[^"\s]+',html)))
 pages[url].update(http=meta,assets=assets)
 if url in items:
  items[url]['photos']=re.findall(r'class="project-image" src="([^"]+)"',html) if '/project/' in url else re.findall(r'property="og:image" content="([^"]+)"',html)
with cf.ThreadPoolExecutor(4) as pool:list(pool.map(page,pages))
Path('reports/source.json').write_text(json.dumps(pages,indent=2,ensure_ascii=False))
assets={url:r['id'] for r in items.values() for url in r['photos'] if '/storage/' in url}
for url in pages[records['primary_source']]['assets']:
 n=int(url.split('/')[4])
 assets.setdefault(url,'reviewer' if n==47 else 'gallery' if 33<=n<=46 else 'partner' if n in [32,7,8,9,10,11,12,29,14,31] else 'other')
for url in known:assets.setdefault(url,'unmatched')
assets['https://ozaluminum.az/images/ozal_logo.png']='brand'
def download(pair):
 url,entity=pair
 b,meta=get(url)
 name=url.split('/')[-1]
 id=entity+'-'+url.split('/')[4 if entity!='brand' else 3]
 ext=name.split('.')[-1].lower()
 assert ext in ('jpg','webp','png','jpeg','jfif','svg')
 row=dict(id=id,sourceUrl=url,originalFilename=name,entity=entity,http=meta,legacy=known.get(url),rightsStatus='pending',isGeneratedConcept=False)
 if meta.startswith('200 image/') or (meta=='200 application/octet-stream' and ext=='jfif' and b.startswith(bytes.fromhex('ffd8ff'))):
  path=archive/(id+'.'+ext)
  if path.exists():assert b==path.read_bytes(),id
  else:path.write_bytes(b)
  row.update(localPath=str(path),checksum=hashlib.sha256(b).hexdigest(),fileSize=len(b))
 else: print(row)
 return row
with cf.ThreadPoolExecutor(4) as pool:rows=list(pool.map(download,assets.items()))
Path('reports/retrieval.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print(len(rows),len(assets),{u:p['http'] for u,p in pages.items() if not p['http'].startswith('200')})
