import fs from 'node:fs';
import path from 'node:path';
const files=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'));
let errors=[];
for(const file of files){const html=fs.readFileSync(path.join('dist',file),'utf8');
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){const local=path.join('dist',url);if(!fs.existsSync(local)&&!fs.existsSync(path.join(local,'index.html')))errors.push(`${file}: missing ${url}`);}
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)errors.push(`${file}: duplicate IDs`);
 for(const [,hash] of html.matchAll(/href="#([^"]+)"/g))if(!ids.includes(hash))errors.push(`${file}: missing anchor ${hash}`);
 if(!html.includes('<main id="main">')||!html.includes('name="description"'))errors.push(`${file}: missing page metadata or landmark`);
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}console.log(`Checked ${files.length} HTML files: internal assets, links, anchors and page landmarks pass.`);
