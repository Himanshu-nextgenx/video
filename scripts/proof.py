from pathlib import Path
import hashlib,json
urls=Path('proof/urls').read_text().splitlines()
items=[
('IMD Delhi','Dec 2025 monthly weather report, 2 Jan 2026','6 · Figs 6–7','Safdarjung curves support the Dec 20 comparison. Exact tenths from approved data, verify with tabular observations before release.'),
('IMD Safdarjung','Local report · 20 Dec 2026','Past 24 hours','Dated search extract confirms 23.6 (+1.4) and 7.4 (−0.7) °C. Direct web view showed Dec 19 and was discarded. No dated page capture.'),
('IMD','Winter outlook issued 30 Nov 2026','1–3 · Fig 3','Indexed PDF text confirms less cold-wave duration across much of NW India and very strong El Niño. Check exceptions, original map and reuse rights.'),
('IMD','Bulletin issued 20 Dec 2026','Synoptic features','Indexed bulletin confirms central Iran and new disturbance forecast from night of 23 Dec. Obtain original crop.'),
('NASA Earth Observatory','An Epic View of the Seasons','Article','23.5 degree tilt checked. No NASA images used.'),
('IIRS / ISRO','Monitoring Western Disturbances over India','Article','Background science only. No satellite captures.'),
('Hunt et al.','Weather and Climate Dynamics 6, 43–76 (2025)','Review','Background only. No figures used.'),
('NOAA / NWS','Atmospheric Controllers Of Local Nighttime Temperature','Clouds section','Downward infrared checked.'),
('IMD','FAQ on Cold Wave','1–2','Cold Wave and Cold Day distinction checked. Graphic omits quantitative thresholds and station criteria.'),
('NOAA Climate.gov','El Niño and La Niña FAQ','Article','General Pacific mechanism only.'),
('MoES / PIB','12 March 2026 · PRID 2238774','Temperature trends over India','India average, about 0.7 °C rise over 1901–2018.'),
('IMD','Climate statement dated 1 Jan 2026','1–2','Jan–Feb 2025 anomaly +1.17 °C, all India, 1991–2020 normal.'),
('IMD','Annual Report 2024','PDF 22 · printed 12','Verified Fig 9 a/b. Top row crop only for internal review. Clear reproduction rights before publishing.'),
('Yogesh Kumar and Shivinder Singh','Terminal heat stress · Haryana eastern zone','PDF 10','Title, authors, affiliations, earlier maturity checked. No yield prediction.'),
('Sher Muhammad et al. / ICIMOD','HKH snow update 2026','Repository abstract · Apr 2026','27.8% below normal for regional snow persistence. No snow volume estimate.')]
def asset(path,url,author,credit,page,status,licence):
 f=Path(path)
 return dict(file=path,originalURL=url,author=author,credit=credit,page=page,status=status,licence=licence,retrieved='2026-12-22 IST',sha256=hashlib.sha256(f.read_bytes()).hexdigest())
result=[]
for i,(author,credit,page,status) in enumerate(items,1):
 path=f'proof/{i}.'+('pdf' if '.pdf' in urls[i-1] else 'html')
 if i in [2,3,4]:
  path=f'proof/{i}-notes.txt'
  Path(path).write_text('Research notes, not an original capture. Direct download returned HTTP 404.\n'+urls[i-1]+'\n'+credit+'\n'+status+'\n')
 result.append(asset(path,urls[i-1],author,credit,page,status,'CC BY 4.0' if i==7 else 'No redistribution clearance assumed · research copy'))
result.extend([
 asset('public/figure9.png',urls[12],'IMD','Annual Report 2024','22','Review crop','Pending clearance'),
 asset('public/inter.woff2','https://github.com/rsms/inter','Inter Project Authors','Inter · local winter-reel copy','—','Local WOFF2','SIL OFL 1.1 · public/Inter-LICENSE.txt'),
 asset('public/ambience.wav',None,'Project original','scripts/score.py','—','Procedural sound design, no speech','Original'),
 asset('public/relief.jpg','https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR_W.zip','Natural Earth','Natural Earth I · shaded relief, water','NE1_50M_SR_W.tif','Geographic raster 10800 × 5400 resized to 4096 × 2048','Public domain · naturalearthdata.com/about/terms-of-use/'),
 asset('voiceover.txt',None,'User','Approved script','VO sections only','No recording supplied','Supplied for project use')])
Path('assets.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
lines=json.load(open('src/lines.json'))
review=['# Editorial review','', 'Review copy only. Research date is 22 December 2026 IST. See assets.json for numbered source records. The IMD links 2–4 returned 404 locally. The dated indexed text corroborated these facts. The unarchived originals and rights remain open.','']
for ch,rows in enumerate(lines,1):
 for i,line in enumerate(rows):
  if ch in (1,2) and i<=6 or ch==4 and i==4 or ch==6 and i in (4,5) or ch==7 and i in (5,6,8) or ch==11 and i in (5,7) or ch==12 and i in (1,2,3):
   review.extend([f'### Chapter {ch} · VO paragraph {i+1}',line,''])
review.extend(['## Before release','- [ ] Obtain date-locked IMD records and confirm the 2025 chart against station data. Check Delhi MAX and MIN separately.','- [ ] Review the lines above on upload day. Request pickups for obsolete forecasts, January references, last-year comparisons and relative dates. Never edit the approved narration silently.','- [ ] Clear the IMD annual report crop and any added outlook or bulletin crops. No fabricated substitutes.','- [ ] Align a real VO with timecodes. Recheck first and last words, all numbers and pauses, including the last question.','- [ ] Recheck the mono mix and true peak after recording. Deliver a final review and export only after the outstanding checks.'])
Path('PROOF.md').write_text('\n'.join(review))
pages=json.load(open('proof/archive/pages.json'))
media=json.load(open('proof/archive/files.json'))
def include(key,creator,date,place,rights,scene,source=None,status='Decoded and visually checked for internal review',url=None):
 path='public/archive/'+key if '/' not in key else key
 credit=creator+' · '+rights
 row=asset(path,url or pages.get(source),creator,credit,'—',status,rights)
 row.update(captureDate=date,actualLocation=place,usage=scene)
 result.append(row)
godl='Government Open Data Licence India · https://www.data.gov.in/government-open-data-license-india'
for k,d in [('fog0','January 2010 · title and EXIF differ by one day'),('fog1','2010-12-26')]:
 include(k+'.jpg','Ministry of Environment, Forest and Climate Change / PIB, Government of India',d,'New Delhi',godl,'C1, C5–6 · archive crop',k)
include('farm4.jpg','Aman Rania','2024-02-16','Haryana, India','CC0 1.0','C9 · archive crop','farm4')
include('epic.jpg','NASA Earth Observatory / Michala Garrison · DSCOVR EPIC','2023-12-21, 2024-03-19, 2024-06-20, 2024-09-22','Earth from DSCOVR','NASA educational/documentary use · nasa.gov/nasa-brand-center/images-and-media/','C3 · unwarped seasonal montage',url=pages['epic'])
for k,person,date,loc,lic,ch in [
 ('farm0','Coup 53','2019-10-08 · publication','Unspecified · no India attribution','by/3.0','10'),
 ('chai1','Arian Zwegers','2013-05-08 · Commons date','Kumbakonam, Tamil Nadu','by/2.0','11'),
 ('snow1','Pustam.EGR','2023-04-05','Rasuwa, Nepal','by/4.0','10'),
 ('snow2','Simrank0599','2024-11-22','Sissu, Himachal Pradesh','by-sa/4.0','11')]:
 include(k+'.mp4',person,date,loc,'https://creativecommons.org/licenses/'+lic+'/','C'+ch+' · excerpt, silent, scaled and reframed',k)
 result[-1]['download']=media[k+('.ogv' if k=='chai1' else '.webm')]
for k,usage in [('casual-man','C1 handoff, phone and walk · C10 farmer'),('casual-woman','C1 and C12 family'),('business-woman','C2 and C8 fictional analyst')]:
 include(k+'.glb',k.replace('-',' ').title()+' by vinish.dev',None,None,'CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/',usage+' · recolour, IK, skeletal pose edits','human')
 result[-1]['download']=media[k+'.glb']
include('src/heights.json','Mapzen terrain tiles · source attribution at github.com/tilezen/joerd/blob/master/docs/attribution.md',None,'65–89° E, 24–39° N','Open elevations · verify individual source terms for release','C4 · Terrarium z5 elevation samples, 0.125° grid, vertical exaggeration',url='https://registry.opendata.aws/terrain-tiles/')
result[-1]['tiles']=[u for k,u in media.items() if k.startswith('hgt')]+[pages['terrain']]
for k,i,p in [('delhi',1,6),('cold',9,1),('annual',12,1),('karnal',14,10),('snow',15,2)]:
 item=result[i-1]
 include(k+'.png',item['author'],None,None,'CC BY-NC-ND 4.0 · internal only' if k=='snow' else 'Publication rights pending','EvidenceReveal · '+k,status='PDF page decoded and inspected. Review use only. Clear crop and annotation rights.',url='https://lib.icimod.org/records/3myrt-zpv11/files/HKHSnowReport2026.pdf' if k=='snow' else item['originalURL'])
 result[-1]['page']=p
include('public/soundscape.wav','Original sound design',None,None,'Original','All chapters · procedural ambience and Foley',status='48 kHz mono · no narrator')
for i,row in enumerate(result):
 row.setdefault('captureDate',None);row.setdefault('actualLocation',None)
 row.setdefault('usage','Research source '+str(i+1) if i<15 else row['credit'])
Path('assets.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
with open('PROOF.md','a') as f:
 f.write('\n- [ ] ICIMOD repository metadata lists CC BY-NC-ND 4.0. The marked page is restricted to internal review. Obtain permission or use an independent data redraw before distribution.\n- [ ] Check the share-alike terms on the Chandra River excerpt, add the complete source links and credits to the description, and check personal releases where applicable.\n')
