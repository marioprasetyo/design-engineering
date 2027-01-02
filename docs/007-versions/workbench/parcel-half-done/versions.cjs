// node versions.cjs a b c : pictures of after-<name>.html in light and dark, in one sheet
const {chromium}=require('playwright-core'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.js':'text/javascript','.html':'text/html','.png':'image/png'},names=process.argv.slice(2);
const s=http.createServer((q,r)=>{const f=path.join(__dirname,path.basename(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),u=`http://127.0.0.1:${s.address().port}/`;
 await Promise.all(names.flatMap(n=>['light','dark'].map(async t=>{const p=await(await b.newContext({viewport:{width:1280,height:800},colorScheme:t})).newPage();await p.goto(u+n+'.html');await p.evaluate(t=>document.documentElement.classList.toggle('dark',t==='dark'),t);await p.waitForTimeout(600);await p.screenshot({path:`${__dirname}/v-${n}-${t}.png`})})));
 const p=await(await b.newContext({viewport:{width:1300,height:200}})).newPage();await p.goto(u+'after.html');
 await p.setContent('<body style="margin:0;display:grid;gap:10px;grid-template-columns:1fr 1fr;background:#888">'+names.flatMap(n=>['light','dark'].map(t=>`<img style="width:100%" src="${u}v-${n}-${t}.png">`)).join(''));await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/v-sheet.png',fullPage:true});await b.close();s.close()})
