'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=path.resolve(__dirname,'..')
const mode=process.argv[2]||'preview'
if(!['preview','production'].includes(mode))throw Error('preview | production')
const preview=mode==='preview'
const dest=path.resolve(process.argv[3]||source)
if(!preview && (dest===source||dest.startsWith(source+path.sep)))throw Error('Production export requires a separate directory outside the GitHub Pages tree')
const root=preview?'https://rt-stelian.github.io/amme-preview/':'https://amme.md/'
const read=name=>fs.readFileSync(path.join(source,name),'utf8')
function write(name,str){const out=path.join(dest,name);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,str)}
const version='20261227-mail.1'
const symbols=read('_tools/icons.svg')
const headFiles=['content.js','search.js','studio.js','albums.js','sizes.js','seo.js','app.js','analytics.js','site.js']
const sizes='const mediaSizes='+JSON.stringify(JSON.parse(read('_tools/dimensions.json')))+'\n'
write('sizes.js',sizes)
if(dest!==source){
 for(const name of [...headFiles.filter(x=>x!=='sizes.js'),'style.css'])write(name,read(name))
 fs.copyFileSync(path.join(source,'favicon.ico'),path.join(dest,'favicon.ico'))
 fs.cpSync(path.join(source,'assets'),path.join(dest,'assets'),{recursive:true})
}
const env=vm.createContext({buildOrigin:root,isPreview:preview})
for(const file of headFiles.filter(f=>!['analytics.js','site.js'].includes(f)))vm.runInContext(file==='sizes.js'?sizes:read(file),env,{filename:file,timeout:3000})
const {pages,pathFor,studioPath,view}=vm.runInContext('({pages,pathFor,studioPath,view})',env)
const urls=[]
for(const route of Object.keys(pages))for(const lang of ['ro','ru']){
 const file=pathFor(route,lang)
 const prefix=file.includes('/')?'../':''
 const {header,main,dock,footer,meta}=view(route,lang,prefix)
 const url=root+studioPath(route,lang)
 if(urls.includes(url))throw Error('Duplicate path '+url)
 urls.push(url)
 const markup=[
 '<!doctype html><html lang="'+lang+'" data-mode="'+mode+'" data-origin="'+root+'"><head>',
 '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="theme-color" content="#fcfaf7">',
 meta,
 ...(preview?[]:['<meta name="google-site-verification" content="Ijh1IU9IXE00T-oj1nKHRrTxAJOvht7YJEshZ-JH_9c">']),
 ...(at=>['<link rel="icon" href="'+at+'favicon.ico" sizes="48x48">','<link rel="icon" href="'+at+'assets/icon.svg" type="image/svg+xml">','<link rel="apple-touch-icon" href="'+at+'assets/apple-touch-icon.png">'])(new URL(root).pathname),
 '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
 '<link rel="stylesheet" href="'+prefix+'style.css?v='+version+'">',
 '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&amp;family=Onest:wght@400;600&amp;family=Lora:ital@0;1&amp;display=swap">',
 '<noscript><style>.search,.interact,.burger{display:none!important}.media-tiles button{cursor:auto;pointer-events:none}</style></noscript>',
 ...headFiles.map(f=>'<script defer src="'+prefix+f+'?v='+version+'"></script>'),
 '</head><body data-route="'+route+'">'+symbols,
 '<header>'+header+'</header><main tabindex="-1">'+main+'</main><div class="dock" role="region" aria-label="AMME">'+dock+'</div><footer>'+footer+'</footer></body></html>'
 ].join('\n')
 if(/(?:undefined|\[object Object\])/.test(markup))throw Error(file+' missing value')
 write(file,markup)
}
if(!preview){
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n')
 write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'sitemap.xml\n')
 // Cloudflare: html_handling "none" keeps the .html addresses, so / and /ru/ need their own rules. Old Tilda addresses, with and without the final slash.
 const moved={'/airtouch-balayage':'/ro/coloristica.html','/tunsori-femei':'/ro/tunsori-femei.html','/manichiura-pedichiura':'/ro/manichiura-pedichiura.html'}
 write('_redirects','/ /index.html 200\n/ru/ /ru/index.html 200\n/ru /ru/ 301\n/ro / 301\n/ro/ / 301\n'+Object.entries(moved).flatMap(([from,to])=>[from,from+'/'].map(f=>f+' '+to+' 301')).join('\n')+'\n')
 // Trial address on workers.dev stays out of Google; amme.md is not matched.
 write('_headers','https://:project.:account.workers.dev/*\n  X-Robots-Tag: noindex, nofollow\n')
}
console.log(mode,urls.length,'documents',root)

