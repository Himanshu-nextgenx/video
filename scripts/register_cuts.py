"""Add the selected b-roll with exact source, attribution and usage to the asset manifest."""
from pathlib import Path
import json,hashlib

def read(path):
    return json.loads(Path(path).read_text())

sources = read("proof/archive/newshots.json") | read("proof/archive/shots2.json")
pages = read("proof/archive/pages.json")
nasa = "NASA editorial use · https://www.nasa.gov/nasa-brand-center/images-and-media/"
shots = [
 ("fog3.jpg","Kavir123456","2025-01-15","Jama Masjid, Delhi",pages["fog3"],sources["fog3.jpg"],"https://creativecommons.org/licenses/by-sa/4.0/","C1 · cropped and animated reframe"),
 ("earthSpin.mp4","NASA Goddard · DSCOVR EPIC, Kayvon Sharghi / Joycelyn Thomson Jones","2015","Earth from DSCOVR",pages["svs"],sources["svs.mp4"],nasa,"C2 · One Year In The Life of Earth, 18–25 s, silent square crop"),
 ("himalaya.mp4","NASA Goddard · Alex Kekesi / Reto Stöckli","2003 release","Himalayas",pages["him"],sources["him.mpg"],nasa,"C4 · Blue Marble Himalayan flyover, visualization, first 4 s"),
 ("modis.jpg","NASA Earth Observatory · Wanmei Liang / Terra MODIS, EOSDIS LANCE & GIBS/Worldview","2024-01-15","Indo-Gangetic Plain",sources["fog-nasa.html"],sources["modis.jpg"],nasa,"C6 · fog extent, reframed archive still"),
 ("seaHeight.mp4","NASA SVS · Marit Jentoft-Nilsen / Copernicus Marine Service","2023 observations","Pacific Ocean",sources["pacific-nasa.html"],sources["sea.mp4"],nasa+" · Copernicus Marine Service data","C7 · #31232, 16–23 s, sea surface height anomaly in cm, original legend and dates retained"),
 ("wheatDetail.mp4","Coup 53","2019-10-08 publication","Unspecified",pages["farm0"],read("proof/archive/files.json")["farm0.webm"],"https://creativecommons.org/licenses/by/3.0/","C10 · 4–10 s, silent, cropped wheat footage, illustrative"),
]
file=Path("assets.json")
rows=[r for r in read(file) if Path(r["file"]).name not in {s[0] for s in shots}]
for r in rows:
    if r['file'].endswith('fog1.jpg'):r['usage']='C1 · India Gate, archive crop'
    if r['file'].endswith('fog0.jpg'):r['usage']='C6 · Delhi traffic, archive crop'
    if r['file']=='proof/5.html':r['status']='23.5 degree tilt checked. See separate records for NASA imagery.'
for name,author,date,place,url,download,licence,usage in shots:
    p=Path('public/archive')/name
    rows.append(dict(file=str(p),originalURL=url,download=download,author=author,credit=author,page='—',status='Archive or visualization for internal review. Check third-party and share-alike terms before public release.',licence=licence,retrieved='2026-12-22 IST',captureDate=date,actualLocation=place,usage=usage,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
file.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
