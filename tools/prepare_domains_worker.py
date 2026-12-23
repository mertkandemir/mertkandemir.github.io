"""Create a PRIVATE Worker bundle outside the public website tree.

Usage: python3 tools/prepare_domains_worker.py SOURCE_TSV PRIVATE_OUTPUT_PATH
Never put PRIVATE_OUTPUT_PATH under the website directory.
"""
import base64
import csv
import gzip
import json
from pathlib import Path
import sys

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
target=Path(sys.argv[2]).resolve()
if target.is_relative_to(root):
    raise SystemExit('Private bundle must be outside the public website tree.')
with source.open(encoding='utf-8-sig',newline='') as stream:
    records=list(csv.DictReader(stream,delimiter='\t'))
seen=set()
rows=[]
for row in records:
    values=tuple((row.get(key) or '').strip() for key in ['Domain','Medium Label','Parent Domain','Sector Code'])
    if values[0] and values[1] and values not in seen:
        seen.add(values)
        rows.append(values)
payload=base64.b64encode(gzip.compress(json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode('utf-8'),mtime=0)).decode('ascii')
bundle=(root/'services/domains-worker.mjs').read_text(encoding='utf-8').replace('__PRIVATE_CORPUS_GZIP__',payload)
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(bundle,encoding='utf-8')
print(f'Prepared {len(rows)} labeled references in private Worker bundle ({len(bundle)} bytes).')
