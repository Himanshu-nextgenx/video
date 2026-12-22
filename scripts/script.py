from pathlib import Path
import json,re
s=next(Path('.').glob('*master*')).read_text().split('VOICEOVER + EDIT NOTES\n')[1].split('OPEN LOOP')[0]
vo=[x.strip().split('\n\n') for x in re.findall(r'\[VO[^\]]*\](.*?)\[EDIT',s,re.S)]
assert len(vo)==12
Path('voiceover.txt').write_text('\n\n'.join(sum(vo,[]))+'\n')
Path('src/lines.json').write_text(json.dumps(vo,ensure_ascii=False,indent=2))
print([len(c) for c in vo])
