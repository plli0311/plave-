// A file:// image drawn into a canvas can prevent its use as a WebGL texture.
// Bake the matching data sources alongside the pictures for double-click use.
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const scope={window:{}};
runInNewContext(readFileSync('content.js','utf8'),scope);
const sources={};
for(const path of scope.window.CONTENT.slides){
 const bytes=readFileSync(path);
 if(bytes.toString('ascii',8,12)!=='WEBP')throw new Error(path);
 sources[path]='data:image/webp;base64,'+bytes.toString('base64');
}
writeFileSync('photos/tv/offline.js','window.CafeTV='+JSON.stringify(sources)+';\n');
console.log(Object.keys(sources).length,'offline TV slides');
