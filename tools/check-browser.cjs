const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), base='http://127.0.0.1:8012/';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const tab=await(await fetch('http://127.0.0.1:9232/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const jobs=new Map(),errors=[],bad=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){const j=jobs.get(m.id); jobs.delete(m.id); m.error?j.reject(Error(m.error.message)):j.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Network.responseReceived'&&m.params.response.status>=400&&!m.params.response.url.includes('/images/slots/'))bad.push(m.params.response.url);};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;jobs.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
  const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});
  async function go(route){await call('Page.navigate',{url:base+route});for(let i=0;i<80;i++){await pause(80);if(await run(`document.documentElement.dataset.projectsReady==='true'`))return;}throw Error('Page not ready: '+route);}
  const routes=['','projects/','projects/oral-dose-packaging/','projects/cantilever-beam-app/','projects/ground-reaction-forces/','projects/delay-induced-instability/','resume/','about/','contact/','beyond/'];
  const results=[];
  for(const [width,height] of [[390,844],[768,1024],[1440,1000]]){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
    for(const route of routes){
      await go(route);
      const state=await run(`({title:document.title,description:!!document.querySelector('meta[name=description]')?.content,overflow:document.documentElement.scrollWidth>innerWidth+1,mainLinks:document.querySelectorAll('#main-menu a').length,broken:[...document.images].filter(i=>i.getBoundingClientRect().width&&i.complete&&!i.naturalWidth).map(i=>i.src),missingAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,placeholders:/Image to be added|listed in the CV|Publishing is not configured|No thoughts this week/.test(document.body.innerText),nextAction:!!document.querySelector('footer a')})`);
      assert(state.title&&state.description&&state.nextAction,JSON.stringify({route,state}));assert.equal(state.mainLinks,5);assert(!state.overflow,JSON.stringify({width,route,state}));assert.deepEqual(state.broken,[]);assert.equal(state.missingAlt,0);assert(!state.placeholders);
      if(route===''){
        assert.equal(await run(`document.querySelectorAll('[data-projects=home] .project-tile').length`),4);
        assert.equal(await run(`document.querySelectorAll('.timeline-entry').length`),5);
        assert(await run(`document.querySelector('.journey').compareDocumentPosition(document.querySelector('.home-work'))&Node.DOCUMENT_POSITION_FOLLOWING`));
        await run(`document.querySelector('.theme-toggle').click()`); assert.equal(await run(`document.documentElement.dataset.theme`),'night');
        await call('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(root,`review/home-night-${width}.png`),Buffer.from(r.data,'base64')));
        await run(`document.querySelector('.theme-toggle').click()`);
        await call('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(root,`review/home-day-${width}.png`),Buffer.from(r.data,'base64')));
        if(width<600){assert.equal(await run(`getComputedStyle(document.querySelector('#main-menu')).display`),'none');await run(`document.querySelector('.menu-toggle').click()`);assert.equal(await run(`document.querySelector('.menu-toggle').getAttribute('aria-expanded')`),'true');await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape'});assert.equal(await run(`document.querySelector('.menu-toggle').getAttribute('aria-expanded')`),'false');}
      }
      if(route==='projects/'){
        for(const [name,count] of [['Industry',1],['Research',2],['Teaching & Tools',1],['All',4]]){await run(`document.querySelector('[data-filter="${name}"]').click()`);assert.equal(await run(`[...document.querySelectorAll('[data-projects=index] .project-tile')].filter(e=>!e.hidden).length`),count);}
        await call('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(root,`review/projects-${width}.png`),Buffer.from(r.data,'base64')));
      }
      if(route==='projects/oral-dose-packaging/')assert.equal(await run(`document.querySelectorAll('.machine').length`),5);
      if(route==='beyond/')assert.equal(await run(`document.querySelector('#thoughts').hidden`),true);
      results.push({width,route,passed:true});
    }
  }
  await go('projects/?filter=Research');assert.equal(await run(`[...document.querySelectorAll('[data-projects=index] .project-tile')].filter(e=>!e.hidden).length`),2);
  // Follow the live sequence through its wraparound.
  await go('projects/oral-dose-packaging/'); const seen=[];
  for(let i=0;i<4;i++){seen.push(await run(`document.querySelector('[data-project]').dataset.project`));const next=await run(`document.querySelector('.project-pagination a:last-child').href`);await go(next.slice(base.length));}
  assert.deepEqual(seen,['oral-dose-packaging','cantilever-beam-app','ground-reaction-forces','delay-induced-instability']);
  // Temporary fixtures exercise activation and literal-text Thoughts, then restore the checkout.
  const cover=path.join(root,'images/slots/projects/paint-dispenser-cover.webp'), note=path.join(root,'thoughts/qa-fixture.json'), index=path.join(root,'thoughts/index.json');const old=fs.readFileSync(index);
  try{
    fs.copyFileSync(path.join(root,'images/academic_projects/cant_beam_app.webp'),cover);
    fs.writeFileSync(note,JSON.stringify({date:'2026-12-17',text:'A literal <script>alert(1)</script> thought.'}));fs.writeFileSync(index,JSON.stringify(['qa-fixture.json']));
    await go('');assert.equal(await run(`document.querySelectorAll('[data-projects=home] .project-tile').length`),5);
    await go('projects/paint-dispenser/');assert.equal(await run(`document.querySelector('[data-project]').hidden`),false);
    await go('beyond/');await pause(300);assert.equal(await run(`document.querySelector('#thoughts').hidden`),false);assert.equal(await run(`document.querySelector('#thought-entry blockquote').textContent`),'A literal <script>alert(1)</script> thought.');assert.equal(await run(`document.querySelectorAll('#thought-entry script').length`),0);
    await run(`document.querySelector('#thought-date').value='2026-12-17';document.querySelector('#thought-date').dispatchEvent(new Event('change'))`);assert(await run(`document.querySelector('#thought-entry blockquote').textContent.includes('literal')`));
  }finally{if(fs.existsSync(cover))fs.unlinkSync(cover);if(fs.existsSync(note))fs.unlinkSync(note);fs.writeFileSync(index,old);}
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  fs.writeFileSync(path.join(root,'review/browser-results.json'),JSON.stringify({pages:results,filters:true,previousNext:true,slotActivation:true,thoughts:true,runtimeErrors:errors,unexpectedBadResponses:bad},null,2));
  console.log(`PASS: ${results.length} page/viewport checks, filters, theme, mobile menu, previous/next, image activation, and Thoughts.`);
  await call('Page.close');ws.close();
})().catch(e=>{console.error(e);process.exit(1)});
