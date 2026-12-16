
const puppeteer = require("/tmp/pogledv2/node_modules/puppeteer-core");
(async()=>{
  const b = await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
  const p = await b.newPage();
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errs=[]; p.on("console",m=>{if(m.type()==="error")errs.push(m.text())}); p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url())}); p.on("pageerror",e=>errs.push("pageerror: "+e.message));
  const url = process.argv[2] || "file:///workspace/personal/minesweeper/index.html";
  await p.goto(url,{waitUntil:"load"});
  await p.evaluate(()=>localStorage.clear()); await p.reload();
  const out={url};
  out.cells = await p.$$eval(".cell",e=>e.length);
  // click reveal
  await p.tap(".cell:nth-child(41)");
  out.afterClick = await p.evaluate(()=>{const s=window.__game.state;return {started:s.started,revealed:s.revealed,firstSafe:!s.cells[40].mine}});
  out.timerRuns = await new Promise(r=>setTimeout(async()=>r(await p.evaluate(()=>window.__game.state.secs)),1200));
  // right click flag on a closed cell
  const closed = await p.evaluate(()=>window.__game.state.cells.findIndex(c=>!c.open));
  const h = (await p.$$(".cell"))[closed];
  await h.click({button:"right"});
  out.flagRightClick = await p.evaluate(i=>window.__game.state.cells[i].flag, closed);
  out.mineCounter = await p.$eval("#mines",e=>e.textContent);
  await h.click({button:"right"});
  // flag mode tap
  await p.$eval("#flagmode",e=>e.click());
  await p.tap(".cell:nth-child("+(closed+1)+")");
  out.flagModeTap = await p.evaluate(i=>window.__game.state.cells[i].flag, closed);
  await p.$eval("#flagmode",e=>e.click());
  // long press
  const closed2 = await p.evaluate(c=>window.__game.state.cells.findIndex((x,i)=>!x.open&&!x.flag&&i!==c), closed);
  const box = await (await p.$$(".cell"))[closed2].boundingBox();
  await p.touchscreen.touchStart(box.x+box.width/2, box.y+box.height/2);
  await new Promise(r=>setTimeout(r,600));
  await p.touchscreen.touchEnd();
  out.longPressFlag = await p.evaluate(i=>{const s=window.__game.state;return {flag:s.cells[i].flag,open:s.cells[i].open}}, closed2);
  // music toggle
  await p.$eval("#music",e=>e.click()); await new Promise(r=>setTimeout(r,500));
  out.musicLabel = await p.$eval("#music",e=>e.textContent);
  await p.$eval("#music",e=>e.click());
  await p.screenshot({path:"/workspace/personal/screens/minesweeper_phone.png"});
  // win
  await p.evaluate(()=>{let s=window.__game.state;s.cells.forEach((c,i)=>{if(c.flag)window.__game.toggleFlag(i)});s=window.__game.state;s.cells.forEach((c,i)=>{if(!c.mine&&!c.open)window.__game.reveal(i)});});
  out.win = await p.evaluate(()=>({over:window.__game.state.over,msg:document.getElementById("msg").textContent}));
  await new Promise(r=>setTimeout(r,600));
  out.winModal = await p.$eval("#winModal",e=>e.classList.contains("show"));
  await p.type("#nameIn","Florijan"); await p.$eval("#saveBtn",e=>e.click());
  out.lb = await p.evaluate(()=>localStorage.getItem("garaza_minesweeper_lb_v1"));
  out.lbShown = await p.$$eval("#lbBody tr",r=>r.map(x=>x.textContent));
  await p.reload();
  out.lbAfterReload = await p.evaluate(()=>window.__game.loadLB());
  await p.$eval("#lbBtn",e=>e.click());
  await p.screenshot({path:"/workspace/personal/screens/minesweeper_leaderboard_phone.png"});
  await p.$eval("#lbClose",e=>e.click());
  // loss
  await p.$eval("#face",e=>e.click());
  await p.tap(".cell:nth-child(1)");
  await p.evaluate(()=>{const s=window.__game.state;const m=s.cells.findIndex(c=>c.mine);window.__game.reveal(m);});
  out.loss = await p.evaluate(()=>({over:window.__game.state.over,msg:document.getElementById("msg").textContent}));
  // expert on phone: board width vs viewport
  await p.select("#diff","expert");
  out.expert = await p.evaluate(()=>({cells:document.querySelectorAll(".cell").length,boardW:document.getElementById("board").scrollWidth,wrapW:document.querySelector(".boardwrap").clientWidth,mines:document.getElementById("mines").textContent}));
  // desktop screenshot
  await p.select("#diff","beginner");
  await p.setViewport({width:1280,height:800});
  await p.evaluate(()=>window.__game.newGame());
  await p.click(".cell:nth-child(41)");
  await p.screenshot({path:"/workspace/personal/screens/minesweeper_desktop.png"}); await p.select("#diff","expert"); await p.evaluate(()=>window.__game.newGame()); await p.screenshot({path:"/workspace/personal/screens/minesweeper_desktop_expert.png"});
  out.errors = errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
