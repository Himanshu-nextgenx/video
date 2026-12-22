import json,re,html
from pathlib import Path
pages=json.load(open('proof/archive/pages.json'))
d={}
for k,u in pages.items():
 f=Path('proof/archive')/k
 if 'commons' not in u or not f.exists():continue
 s=f.read_text()
 sources=re.findall('https://upload.wikimedia.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^"<> ?]+',s)
 if not sources:continue
 d[k+Path(sources[0]).suffix]=html.unescape(sources[0])
 raw=' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split())
 print(k,d[k+Path(sources[0]).suffix][:100],raw[raw.find('Original file'):raw.find('Original file')+100],raw[raw.find('Date '):raw.find('Date ')+145],set(re.findall('creativecommons.org/[^"<> ]+?/[.0-9]+/',s)))
d.update({f'hgt{x}-{y}':f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/5/{x}/{y}.png' for x in range(21,24) for y in (12,13) if (x,y)!=(22,12)})
Path('proof/archive/files.json').write_text(json.dumps(d))
