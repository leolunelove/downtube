#!/usr/bin/env python3
"""Prepare bounded static assets and verify they reassemble to the exact DMG."""
from pathlib import Path
import hashlib,json,sys
root=Path(__file__).resolve().parents[1];source=Path(sys.argv[1]).resolve();target=root/'dist/downloads';target.mkdir(parents=True,exist_ok=True)
hash_bytes=lambda data:hashlib.sha256(data).hexdigest()
whole=hashlib.sha256();parts=[]
with source.open('rb') as file:
 for index in range(20):
  data=file.read(20*1024*1024)
  if not data:break
  name=f'installer-{index:02}.bin';(target/name).write_bytes(data);whole.update(data);parts.append(dict(name=name,size=len(data),sha256=hash_bytes(data)))
 else:raise RuntimeError('Unexpectedly large installer')
manifest=dict(version='1.3.0',build=5,size=source.stat().st_size,sha256=whole.hexdigest(),parts=parts)
assert sum(part['size'] for part in parts)==manifest['size']
(target/'release.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f"Prepared {len(parts)} assets; complete DMG SHA-256: {manifest['sha256']}")
