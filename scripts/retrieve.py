from concurrent.futures import ThreadPoolExecutor
import subprocess
def fetch(p):
 i,u=p
 subprocess.run(['curl','--max-time','60','-LsS','-w',str(i)+' %{http_code} %{size_download}\n',u.strip(),'-o','proof/'+str(i)+('.pdf' if '.pdf' in u else '.html')])
with ThreadPoolExecutor(5) as pool:list(pool.map(fetch,enumerate(open('proof/urls'),1)))
