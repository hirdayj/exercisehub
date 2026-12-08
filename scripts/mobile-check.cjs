// Phone and tablet check: drives the site by touch as an iPhone SE, iPhone 15 Pro, Pixel 7 and
// iPad mini, and prints PASS/FAIL for each step (guided search, filters, map, detail panel,
// saving, tap-to-call, postal search, back button, landscape, larger text, tap target sizes,
// and text boxes under 16px that make iPhones zoom in).
//
//   npm run dev                                   # in one terminal
//   node scripts/mobile-check.cjs /tmp/shots      # in another; screenshots go in /tmp/shots
//
// Needs Playwright with Chromium (preinstalled in Claude Code cloud sessions). It emulates the
// devices in Chromium, so it can't catch Safari-only bugs: check an iPhone by hand as well.
const { chromium, devices } = require('playwright');
const base = process.env.BASE_URL || "http://localhost:8787", out = process.argv[2] || ".";
const D = ["iPhone SE", "iPhone 15 Pro", "Pixel 7", "iPad Mini"];
const log = [];
const note = (dev, ok, msg) => log.push(`${ok ? "PASS" : "FAIL"} [${dev}] ${msg}`);
async function overflow(p){ return p.evaluate(()=>document.documentElement.scrollWidth - document.documentElement.clientWidth); }
async function smallTargets(p){
  return p.evaluate(()=>{
    const els=[...document.querySelectorAll('button,a,input,select,[role=tab],label.switch')]
      .filter(e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight*3;});
    return els.map(e=>{const r=e.getBoundingClientRect(); return {t:(e.getAttribute('aria-label')||e.textContent||e.placeholder||e.tagName).trim().slice(0,28), w:Math.round(r.width), h:Math.round(r.height)};})
      .filter(x=>x.h<24||x.w<24);
  });
}
async function smallInputs(p){
  return p.evaluate(()=>[...document.querySelectorAll('input,select')].filter(e=>e.getBoundingClientRect().width>0)
    .map(e=>({id:e.id||e.className, fs:parseFloat(getComputedStyle(e).fontSize)})).filter(x=>x.fs<16));
}
(async () => {
  const b = await chromium.launch();
  for (const name of D) {
    const d = {...devices[name]}; delete d.defaultBrowserType;
    const ctx = await b.newContext({...d, deviceScaleFactor: 1});
    const p = await ctx.newPage();
    const errs=[]; p.on('pageerror', e=>errs.push(e.message));
    const tag = name.replace(/\s/g,"-");
    await p.goto(base+"/#/", {waitUntil:"networkidle"});
    note(name, await overflow(p) <= 0, `home: no sideways scroll (overflow ${await overflow(p)}px)`);
    const si = await smallInputs(p);
    note(name, si.length===0, `home: inputs at least 16px so iOS doesn't zoom on tap ${JSON.stringify(si)}`);
    // guided search by touch
    await p.locator('#gbody .tile').first().tap();          // step 1: kind = program
    await p.tap('#gNext'); await p.locator('#gbody .tile').nth(0).tap(); // step 2: in person
    await p.tap('#gNext'); await p.locator('#gbody .tile[data-v="older"]').tap(); // step 3: older adults
    const tally = await p.textContent('#tally');
    note(name, /\d+/.test(tally||""), `guided: running count shows "${(tally||"").trim()}"`);
    const dockVisible = await p.locator('.dock.up').isVisible();
    note(name, dockVisible, "guided: submit bar rises once something is chosen");
    await p.screenshot({path:`${out}/${tag}-guided.png`});
    await p.tap('#gNext'); await p.tap('#gNext');           // step 4 → submit
    await p.waitForTimeout(800);
    note(name, p.url().includes("#/results") && p.url().includes("type=program") && p.url().includes("pop=older"), `guided: lands on results with filters in the URL`);
    const count = await p.textContent('#count');
    note(name, /^\d+ result/.test(count||""), `results: "${(count||"").trim()}"`);
    note(name, await overflow(p) <= 0, `results: no sideways scroll (overflow ${await overflow(p)}px)`);
    await p.screenshot({path:`${out}/${tag}-results.png`});
    // filters toggle (phones only)
    const toggle = p.locator('#railToggle');
    if (await toggle.isVisible()) {
      await toggle.tap();
      note(name, await p.locator('#railBody').isVisible(), "filters: open with the Show filters button");
      await p.locator('.chip[data-bucket="costs"][data-v="free"]').tap(); await p.waitForTimeout(300);
      note(name, (await p.textContent('#chiprow')).includes("Free"), "filters: tapping Free adds a removable chip");
      await p.screenshot({path:`${out}/${tag}-filters.png`});
      await p.locator('#chiprow [data-off="costs:free"]').tap(); await toggle.tap();
    }
    // map toggle
    const mapBtn = p.locator('#vMap');
    if (await mapBtn.isVisible()) {
      await mapBtn.tap(); await p.waitForTimeout(600);
      const mapH = await p.locator('#map').evaluate(e=>e.getBoundingClientRect().height);
      const pins = await p.locator('.leaflet-marker-icon').count();
      note(name, mapH > 250 && pins > 0, `map view: map ${Math.round(mapH)}px tall with ${pins} markers`);
      await p.screenshot({path:`${out}/${tag}-map.png`});
      await p.locator('#vList').tap();
    }
    // detail panel
    await p.locator('.namebtn').first().tap(); await p.waitForTimeout(500);
    const det = await p.locator('#detail').boundingBox();
    const vp = p.viewportSize();
    note(name, det && det.width <= vp.width && det.x >= 0, `detail: panel fits the screen (${det && Math.round(det.width)}px of ${vp.width})`);
    const footVis = await p.locator('#dFoot').evaluate(e=>{const r=e.getBoundingClientRect(); return r.bottom<=innerHeight+1 && r.top>=0;});
    note(name, footVis, "detail: Directions and Save buttons visible without scrolling");
    await p.screenshot({path:`${out}/${tag}-detail.png`});
    await p.tap('#dSave'); await p.tap('#dClose'); await p.waitForTimeout(300);
    note(name, !(await p.locator('#detail.on').count()), "detail: close button closes it");
    note(name, (await p.textContent('#savedCount')).includes("(1)"), "save: saved count goes to 1");
    // tel link present
    const tel = await p.locator('.card a[href^="tel:"]').first().getAttribute('href').catch(()=>null);
    note(name, !!tel, `cards: phone is a tap-to-call link (${tel})`);
    // postal code → distances
    await p.goto(base+"/#/results?loc=L8P", {waitUntil:"networkidle"}); await p.waitForTimeout(500);
    note(name, (await p.textContent('#count')).includes("L8P"), "location: a postal area (L8P) re-centres the search");
    const gmpL = p.locator('[data-slot=results] gmp-place-autocomplete'); const gmp = await gmpL.count();
    const box = gmp ? await gmpL.boundingBox() : null;
    note(name, !gmp || (box && box.height >= 24 && box.x + box.width <= p.viewportSize().width + 1), `location: Google address box fits (${gmp ? (box ? Math.round(box.width)+"x"+Math.round(box.height) : "hidden") : "not loaded"})`);
    // browser back from results
    await p.goto(base+"/#/", {waitUntil:"networkidle"}); await p.tap('#segGo'); await p.waitForTimeout(400);
    await p.goBack(); await p.waitForTimeout(400);
    note(name, await p.locator('#screen-home.on').count()===1, "back button: returns from results to the home screen");
    // terms page
    await p.locator('.js-terms').first().tap(); await p.waitForTimeout(300);
    note(name, await p.locator('#screen-terms.on').count()===1 && await overflow(p)<=0, "terms: opens and fits the screen");
    // touch targets on results
    await p.goto(base+"/#/results", {waitUntil:"networkidle"}); await p.waitForTimeout(400);
    const st = await smallTargets(p);
    note(name, st.length===0, `targets under 24px on results: ${st.length} ${JSON.stringify(st.slice(0,6))}`);
    // landscape
    if (name!=="iPad Mini") {
      await p.setViewportSize({width: vp.height, height: vp.width}); await p.waitForTimeout(400);
      note(name, await overflow(p) <= 0, `landscape results: no sideways scroll (overflow ${await overflow(p)}px)`);
      await p.screenshot({path:`${out}/${tag}-landscape.png`});
    }
    // larger text (user set 130% text size)
    await p.setViewportSize(vp);
    await p.addStyleTag({content:"html{font-size:130%} body{font-size:19.5px}"}); await p.waitForTimeout(300);
    note(name, await overflow(p) <= 0, `large text: no sideways scroll (overflow ${await overflow(p)}px)`);
    note(name, errs.length===0, `no script errors ${errs.join(" | ")}`);
    await ctx.close();
  }
  await b.close();
  console.log(log.join("\n"));
})();
