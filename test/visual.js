'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {createHash} = require('node:crypto');
const {fixture,render} = require('./render');
const {buildBrief,briefToHtml} = require('../src/brief');
const {reportToHtml} = require('../src/report');
const {LlmClient} = require('../src/llm/client');
const {modeCopy} = require('../src/presentation');
const sha = data => createHash('sha256').update(data).digest('hex');
const stress = ['S'.repeat(256),'P'.repeat(512),'/onchain/'+'E'.repeat(1024),'fixture:'+'S'.repeat(2048)];
async function pages(generated) {
  const demo = await fixture();
  const files = generated ? {...render(demo),...await require('../scripts/replay').renderReplay()} : {};
  const views=[];
  for(const [mode,date,symbol,count] of [['fixture','04','MCAT',6],['replay','07','STC',20]]) {
    for(const [kind,stem] of [['brief',`brief-2026-12-${date}`],['report',`report-${symbol}`]]) {
      const name=stem+'.html';
      views.push({mode,kind,count:kind==='brief'?count:1,html:generated?files[name]:fs.readFileSync('out/'+name,'utf8')});
    }
  }
  const row=structuredClone(demo.report);
  [row.symbol,row.poolAddress]=stress;
  for(const c of [row.checks[0],row.flags[0]]) [c.evidence.source,c.evidence.snapshotId]=stress.slice(2);
  const brief=buildBrief([row],'',demo.brief.run);
  brief.narrative=(await new LlmClient({llmProvider:'mock'}).narrateBrief(brief)).text;
  return views.concat(['brief','report'].map(kind=>({mode:'fixture',kind,count:1,stress,html:kind==='brief'?briefToHtml(brief):reportToHtml(row)})));
}
async function browser(work) {
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'scout-chrome-'));
  const fallback=path.join(os.homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
  const executable=process.env.CHROME_BIN || (fs.existsSync(fallback)?fallback:'/opt/meta-chromium/chrome');
  const child=spawn(executable,[
    '--headless','--hide-scrollbars','--remote-debugging-pipe','--disable-background-networking','--disable-sync','--disable-component-update',
    '--disable-default-apps','--no-first-run','--no-default-browser-check','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND',
    ...(process.getuid?.()===0?['--no-sandbox']:[]),'--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
  let id=0, buffer=Buffer.alloc(0), stderr='', fatal, closing=false;
  const pending=new Map();
  function fail(error) {
    fatal ||= error;
    for(const p of pending.values()) p.reject(error);
    pending.clear();
  }
  const exited=new Promise(resolve=>child.once('close',code=>{
    if(!closing) fail(new Error(`Chromium exited ${code} ${stderr}`));
    resolve();
  }));
  child.on('error',fail);
  child.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-2000);});
  for(const pipe of child.stdio.slice(3)) pipe.on('error',fail);
  child.stdio[4].on('data',chunk=>{
    buffer=Buffer.concat([buffer,chunk]);
    let end;
    while((end=buffer.indexOf(0))>=0) {
      const msg=JSON.parse(buffer.subarray(0,end).toString());
      buffer=buffer.subarray(end+1);
      if(msg.method==='Network.requestWillBeSent' && /^https?:/.test(msg.params.request.url)) fail(new Error('Network attempt '+msg.params.request.url));
      const p=pending.get(msg.id);
      if(!p) continue;
      pending.delete(msg.id);
      if(msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    }
  });
  function send(method,params={},sessionId) {
    if(fatal) return Promise.reject(fatal);
    const key=++id;
    const timer=setTimeout(()=>fail(new Error(`Timeout ${method}`)),30000);
    return new Promise((resolve,reject)=>{
      pending.set(key,{resolve,reject});
      child.stdio[3].write(JSON.stringify({id:key,method,params,sessionId})+'\0');
    }).finally(()=>clearTimeout(timer));
  }
  try {
    console.log((await send('Browser.getVersion')).product);
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
    const cdp=(method,params)=>send(method,params,sessionId);
    for(const domain of ['Page','Runtime','Network']) await cdp(domain+'.enable');
    await cdp('Network.setBlockedURLs',{urls:['http://*','https://*']});
    await work(cdp);
    if(fatal) throw fatal;
  } finally {
    if(fatal) console.error(stderr);
    closing=true;
    const kill=setTimeout(()=>child.kill('SIGKILL'),2500);
    if(!fatal) await Promise.race([send('Browser.close').catch(()=>{}),exited]);
    else child.kill();
    await exited;
    clearTimeout(kill);
    fail(new Error('Browser closed'));
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4});
  }
}
// Serialized into the isolated page. Range rectangles catch glyph overflow even on inline descendants.
function geometry({width,kind,count,expanded,stress,banner,iso}) {
  const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
  const get=s=>document.querySelector(s);
  const main=get('main'), bounds=main.getBoundingClientRect(), errors=[];
  const visible=r=>r.width>0 && r.height>0;
  const shown=el=>el.checkVisibility({visibilityProperty:true,opacityProperty:true}) && visible(el.getBoundingClientRect());
  const containers='.panel,.cell,.check,summary,.trace,.sources,.pool,dd,dt,td,th,.raw,.mode,.band,.inputs section';
  function check(ok,why,el=main,r=el.getBoundingClientRect(),excerpt=el.textContent) {
    if(!ok) errors.push({why,selector:el.tagName+'.'+el.className,edges:[r.left,r.right],scroll:el.scrollWidth,client:el.clientWidth,excerpt:excerpt.slice(0,80)});
  }
  const w=document.documentElement.clientWidth;
  check(w===width && Math.abs(bounds.width-Math.min(1080,w-(w<=760?24:48)))<=1 && Math.abs(bounds.left+bounds.right-w)<=2,'main dimensions');
  for(const el of [document.documentElement,document.body]) check(el.scrollWidth<=el.clientWidth,'document overflow',el);
  check(getComputedStyle(document.body).margin==='0px','body margin');
  for(const selector of ['.mode','.mode strong','time','h1','.hero','footer',kind==='brief'?'.pool>summary':'.facts']) {
    const el=get(selector);
    check(el && visible(el.getBoundingClientRect()),'missing '+selector);
    if(el && (selector.startsWith('.mode') || selector==='time')) {
      const r=el.getBoundingClientRect();
      check(r.top>=0 && r.bottom<=900,'banner viewport',el);
    }
  }
  check(get('.mode strong')?.innerText===banner && get('time')?.innerText===iso && get('time')?.dateTime===iso,'mode/time');
  if(!stress) check(get('.hero').getBoundingClientRect().bottom<500,'header bottom',get('.hero'));
  const pools=all('.pool[data-pool]');
  check(pools.length===(kind==='brief'?count:0),'pool count');
  check(all('details.sources').length===count && all('.check[data-rule][data-status]').length===8*count && all('.trace').length===8*count,'evidence counts');
  for(const row of kind==='brief'?pools:[main]) {
    check(all('.check',row).length===8,'row checks',row);
    for(const c of all('.check',row)) {
      check(shown(c)===(expanded||kind==='report'),'check visibility',c);
      const raw=c.querySelector('.trace .raw');
      check(raw && shown(raw)===expanded,'trace visibility',c);
    }
  }
  for(const d of all('details')) check(d.open===expanded,'disclosure state',d);
  for(const raw of all('.raw')) check(shown(raw)===expanded,'raw visibility',raw);
  function fit(el,r,parent,excerpt) {
    const box=parent?.closest(containers)?.getBoundingClientRect()||bounds;
    check(r.left>=Math.max(0,bounds.left,box.left)-1 && r.right<=Math.min(w,bounds.right,box.right)+1,'fragment overflow',el,r,excerpt);
  }
  for(const el of [main,...all('*',main)]) {
    if(!el.checkVisibility()) continue;
    const rects=Array.from(el.getClientRects()).filter(visible);
    if(!rects.length) continue;
    const style=getComputedStyle(el);
    check(!['hidden','clip'].includes(style.overflowX),'clipping',el);
    if(el.clientWidth) check(el.scrollWidth<=el.clientWidth+1,'box overflow',el);
    for(const r of rects) fit(el,r,el.parentElement);
  }
  const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),range=document.createRange();
  const remaining=new Set(expanded?stress:[]);
  while(walker.nextNode()) {
    const node=walker.currentNode;
    if(!node.data.trim() || !node.parentElement.checkVisibility()) continue;
    range.selectNodeContents(node);
    for(const r of Array.from(range.getClientRects()).filter(visible)) fit(node.parentElement,r,node.parentElement,node.data);
    for(const s of remaining) {
      const start=node.data.indexOf(s);
      if(start<0) continue;
      range.setStart(node,start);range.setEnd(node,start+s.length);
      if(new Set(Array.from(range.getClientRects()).filter(visible).map(r=>r.top)).size>=2) remaining.delete(s);
    }
  }
  for(const s of remaining) check(false,'missing wrapped text '+s.slice(0,20));
  for(const summary of all('.pool>summary')) {
    const cells=all('.cell',summary);
    check(cells.length===5,'cell count',summary);
    cells.slice(1).forEach((cell,i)=>{
      const a=cells[i].getBoundingClientRect(),b=cell.getBoundingClientRect();
      check(a.right<=b.left || a.bottom<=b.top,'overlap',cell);
    });
  }
  return errors;
}
async function run(cdp,views,capture,preview) {
  async function evaluate(expression) {
    const {result,exceptionDetails}=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  }
  const settle=change=>evaluate(`(async()=>{${change};scrollTo(0,0);await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()`);
  async function load(view,width) {
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    const {frameTree}=await cdp('Page.getFrameTree');
    await cdp('Page.setDocumentContent',{frameId:frameTree.frame.id,html:view.html});
    await settle('');
  }
  let passed=0,control=false;
  for(const view of views) for(const width of [360,768,1440]) {
    await load(view,width);
    for(const expanded of [false,true]) {
      if(expanded) await settle('document.querySelectorAll("details").forEach(d=>d.open=true)');
      const {mode,kind,count,stress:strings}=view;
      const iso=mode==='fixture'?'2026-12-04T06:00:00Z':kind==='brief'?'2026-12-07T00:24:12.855Z':'2026-12-07T00:25:21.290Z';
      const options={width,kind,count,expanded,stress:strings,banner:modeCopy({mode,asOf:iso}).banner,iso};
      const measure=()=>evaluate(`(${geometry})(${JSON.stringify(options)})`);
      const label=`${strings?'stress':mode} ${kind} ${width} ${expanded?'expanded':'closed'}`;
      const clean=async()=>{
        const errors=await measure();
        if(errors.length) throw new Error(label+' '+JSON.stringify(errors.slice(0,5)));
      };
      await clean();
      if(strings && kind==='report' && width===360 && expanded) {
        const target=`Array.from(document.querySelectorAll('.trace .raw')).find(el=>el.textContent.includes(${JSON.stringify(stress[3])}))`;
        await settle(`${target}.style.cssText='white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important'`);
        const defects=await measure();
        const hit=defects.find(e=>e.selector==='CODE.raw' && e.excerpt.startsWith('snapshot: fixture:SSS') && e.why.includes('overflow'));
        assert.ok(hit,'missed intentional overflow');
        console.log('Control',label,hit);
        await settle(`${target}.removeAttribute('style')`);
        await clean();control=true;
      }
      passed++;
    }
  }
  assert.equal(passed,36);assert.ok(control);
  console.log('36/36 geometry checks, overflow control detected');
  async function shot(view,width,trace=false) {
    await load(view,width);
    if(trace) await settle(`document.querySelector('.trace').open=true`);
    const {cssContentSize}=await cdp('Page.getLayoutMetrics');
    const height=Math.ceil(cssContentSize.height);
    const metrics=await evaluate(`(()=>{const box=s=>document.querySelector(s).getBoundingClientRect();return {hero:box('.hero').bottom,first:box('.pool summary,.facts').top,mode:box('.mode').top,time:box('time').bottom,footer:box('footer').bottom,open:document.querySelectorAll('details[open]').length}})()`);
    assert.equal(metrics.open,trace?1:0);
    assert.ok(metrics.mode>=0 && metrics.time<900 && height-metrics.footer>=20 && height-metrics.footer<=48);
    if(view.mode==='fixture') assert.ok(metrics.hero<500 && metrics.first<900);
    const {data}=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,fromSurface:true,clip:{x:0,y:0,width,height,scale:1}});
    const png=Buffer.from(data,'base64');
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),width);assert.equal(png.readUInt32BE(20),height);
    console.log(trace?'trace':view.kind,`${width}x${height}`,metrics,'HTML',sha(view.html),'PNG',sha(png));
    return png;
  }
  if(capture) {
    const images=[];
    for(const view of views.slice(0,2)) images.push([view.kind,await shot(view,1440)]);
    for(const [kind,png] of images) fs.writeFileSync(`screenshots/${kind}.png`,png);
  }
  if(preview) {
    const dir=fs.mkdtempSync(path.resolve('..','longtail-review-'));
    console.log(dir);
    for(const width of [360,1440]) for(const [i,key] of ['brief','report','trace'].entries()) {
      fs.writeFileSync(path.join(dir,`${key}-${width}.png`),await shot(views[i===0?2:3],width,i===2));
    }
  }
}
async function main() {
  const has=arg=>process.argv.includes('--'+arg);
  assert.notEqual(has('generated'),has('disk'));
  assert.ok(has('disk') || !(has('capture')||has('preview')));
  const views=await pages(has('generated'));
  await browser(cdp=>run(cdp,views,has('capture'),has('preview')));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
