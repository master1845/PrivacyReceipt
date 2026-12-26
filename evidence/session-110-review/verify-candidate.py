"""Run from repository root. Review archive mode checks included source against its manifest."""
from pathlib import Path as P
import json,hashlib,zipfile,sys
def h(b):return hashlib.sha256(b).hexdigest()
e=P('evidence/session-110-review')
if not __debug__:raise RuntimeError("Run without -O")
d=P('evidence/session-104-c-native/ui-fix-01')
def inv(root):return [{'path':p.relative_to(root).as_posix(),'sha256':h(p.read_bytes())} for p in sorted(root.rglob('*'),key=lambda p:p.as_posix()) if p.is_file()]
a=inv(d/'production-snapshot')
digest=h(json.dumps(a,separators=(',',':'),ensure_ascii=False).encode())
approved='10c5a51dfa307dd6ad3d693bada815e379146284c56de5d00571dfb98c9023c5'
if sys.argv[1:]==['--review']:
 a=inv(P('extension'))
 digest=h(json.dumps(a,separators=(',',':'),ensure_ascii=False).encode())
 assert digest==approved and len(a)==36
 record=json.loads((e/'authentication.json').read_bytes())
 assert a==record['source'] and h(P('LICENSE').read_bytes())==record['application']['LICENSE']
 print('Review source and license OK',digest)
 sys.exit()
assert len(a)==36 and digest=='10c5a51dfa307dd6ad3d693bada815e379146284c56de5d00571dfb98c9023c5' and a==inv(P('extension'))==json.loads((d/'CANDIDATE-INVENTORY.json').read_text())['candidates']['production-snapshot']['files']
app={x['path']:x['sha256'] for x in a};del app['core/vendor/.gitattributes'];app['LICENSE']=h(P('LICENSE').read_bytes())
for run in 'AB':
 p=P(f'evidence/session-109-review/packages/{run}/PrivacyReceipt-0.1.0-application.zip')
 with zipfile.ZipFile(p) as z:
  assert len(z.namelist())==36 and z.testzip() is None and {n:h(z.read(n)) for n in z.namelist()}==app and h(p.read_bytes())=='3fb8553d3450fb65d14bff3a43499c30844f6017d27df80b5e3732fc9e6603ae'
  print(run,digest,len(app),h(p.read_bytes()))
assert app['core/vendor/tldts-7.6.9.mjs']=='ee647f675c09111686987c0b318c95c1ae2978ec5dafce7a0b026f95672f28e3'
if __name__=='__main__':print('Source, working files and both package inventories OK')
