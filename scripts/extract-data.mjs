// 한 번만 쓰는 스크립트: public/DB/index.html 의 DATA 블록을 data/dex.json 으로 꺼내고
// 그 자리를 자리표시로 바꾼다. 이미 바뀐 뒤에 다시 돌리면 오류로 끝난다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, DEX_PATH, PLACEHOLDER, findDataBlock } from './lib/dex.mjs';

const htmlPath = path.join(ROOT, 'public', 'DB', 'index.html');
const html = readFileSync(htmlPath, 'utf8');
const block = findDataBlock(html);
if (!block) throw new Error('DATA block not found in public/DB/index.html (already extracted?)');

mkdirSync(path.dirname(DEX_PATH), { recursive: true });
writeFileSync(DEX_PATH, JSON.stringify(JSON.parse(block.json), null, 2) + '\n');
writeFileSync(htmlPath, html.slice(0, block.start) + PLACEHOLDER + html.slice(block.end));
console.log(`data/dex.json written (${block.json.length} chars), placeholder set`);
