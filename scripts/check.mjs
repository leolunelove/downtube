import {readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=resolve('dist');const html=readFileSync(join(root,'index.html'),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'unique document IDs');
for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){const target=m[1];if(target.startsWith('#')){if(target.length>1)assert.ok(ids.includes(target.slice(1)),`missing anchor ${target}`);}else if(!/^https?:/.test(target)){assert.ok(statSync(join(root,target)).isFile(),`missing asset ${target}`);}}
const manifest=JSON.parse(readFileSync(join(root,'downloads/release.json')));const combined=createHash('sha256');let total=0;
for(const part of manifest.parts){const bytes=readFileSync(join(root,'downloads',part.name));assert.equal(bytes.length,part.size);assert.equal(createHash('sha256').update(bytes).digest('hex'),part.sha256);assert.ok(bytes.length<25*1024*1024);combined.update(bytes);total+=bytes.length;}
assert.equal(total,manifest.size);assert.equal(combined.digest('hex'),manifest.sha256);
for(const name of readdirSync(join(root,'downloads')))assert.ok(name==='release.json'||/^installer-\d{2}\.bin$/.test(name));
console.log('PASS: local links, unique IDs, every download part, complete installer SHA-256 and static asset size limits');
