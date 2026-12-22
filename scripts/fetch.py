import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
def fetch(kv):
 k,u=kv
 if not u.startswith('https://'):raise ValueError(u)
 dst='proof/archive/'+k
 subprocess.run(['curl','--max-time','60','-fsSL',u,'-o',dst,'-w',k+' %{http_code} %{size_download}\n'])
with ThreadPoolExecutor(5) as pool:list(pool.map(fetch,json.load(open('proof/archive/'+sys.argv[1]+'.json')).items()))
