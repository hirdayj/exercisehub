/* ============================================================
   DATA — loaded from /api/listings (the Cloudflare D1 database).
   Each listing is a program, a facility (gym, pool, centre) or an
   outdoor route. A null fact means the source did not confirm it.
   ============================================================ */
let PROGRAMS = [];
let dataState = "loading";

const MODES = [["in-person","In person"],["online","Virtually or by phone"],["hybrid","In person or virtual"]];
const POPS  = [["cardiac","Heart"],["cancer","Cancer"],["neuro","Neuro and mobility"],
               ["older","Older adults"],["joint","Joint and pain"],["youth","Children and youth"]];
const COSTS = [["free","Free"],["membership","With membership"],["paid","Paid"],["varies","Fees vary"]];
const KINDS = [["program","Programs and classes"],["facility","Gyms, pools and centres"],["trail","Walking routes"]];
const SETS  = {modes:MODES, pops:POPS, costs:COSTS, kinds:KINDS};
const LABEL = Object.fromEntries([...MODES,...POPS,...COSTS,...KINDS]);

const BLURB = {
  cardiac:"Cardiac rehab and heart health", cancer:"During and after treatment",
  neuro:"Stroke, MS, spinal cord injury", older:"55+ strength and balance",
  joint:"Arthritis, back pain, recovery", youth:"Kids, teens, and disability",
  "in-person":"Attend a site in Hamilton", online:"Join from home by Zoom or phone",
  hybrid:"Choose either week to week",
  free:"No cost to take part", membership:"Covered by a membership", paid:"A program fee applies",
  varies:"Admission or class fees vary",
  program:"Classes and supervised exercise", facility:"Somewhere to work out or swim",
  trail:"Free outdoor paths and parks"
};
const ICON = {
  cardiac:'<path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/>',
  cancer:'<path d="M12 3v18M5.6 7.5l12.8 9M18.4 7.5l-12.8 9"/>',
  neuro:'<path d="M9 4.5A3 3 0 0 0 6 9c-1.5.6-2 3.2 0 4.4C5.6 16 7 18 9 18c1 1.6 4 1.4 4-1V6c0-2.2-2.6-2.6-4-1.5z"/><path d="M15 7c2 0 3 1.4 3 3s1.6 2.2 1 4c-.5 1.6-2 2-2 3.5"/>',
  older:'<circle cx="12" cy="5.5" r="2.2"/><path d="M9 21l1.5-6.5M15 21l-1.4-6M8 11.5l4-2.5 4 2.5M16.5 21V13"/>',
  joint:'<path d="M7 4v5.5a3 3 0 0 0 3 3h1M17 20v-5.5a3 3 0 0 0-3-3h-1"/><circle cx="11.5" cy="12.5" r="2.6"/>',
  youth:'<circle cx="12" cy="5.5" r="2.2"/><path d="M12 8v6M8 10.5l8 0M9.5 21l2.5-7 2.5 7"/>',
  "in-person":'<path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  online:'<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8M12 16.5V20"/>',
  hybrid:'<path d="M4 8h9a4 4 0 0 1 0 8H8"/><path d="M7 5L4 8l3 3M17 13l3 3-3 3"/>',
  free:'<circle cx="12" cy="12" r="8.5"/><path d="M15 9.2A4 4 0 0 0 9.4 10c-.6 1.5.6 2.4 2.6 2.9s2.9 1.3 2.3 2.7A4 4 0 0 1 9 16"/>',
  membership:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7.5 14.5h4"/>',
  paid:'<path d="M12 4v16M8.6 7.5h5.3a2.6 2.6 0 0 1 0 5.2h-3.8a2.6 2.6 0 0 0 0 5.2h5.6"/>',
  varies:'<path d="M5 8h14M5 16h14"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/>',
  program:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  facility:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
  trail:'<path d="M5 20c3-4 1-7 5-9s6-4 4-8"/><circle cx="18" cy="18" r="2"/>'
};

const FSA = {
  L8S:[43.2609,-79.9192], L8P:[43.2545,-79.8845], L8N:[43.2523,-79.8677],
  L8L:[43.2610,-79.8580], L8V:[43.2374,-79.8724], L9C:[43.2360,-79.9080],
  L8K:[43.2380,-79.8080], L9A:[43.2260,-79.8560], L9H:[43.2660,-79.9560],
  L9G:[43.2180,-79.9860], L8W:[43.2020,-79.8480], L8E:[43.2260,-79.7660]
};
const DEFAULT_CENTRE = [43.2609,-79.9192];

/* Paste a Google Maps key here to turn the location box into a
   Places autocomplete. Left empty, the built-in postal lookup is used. */
const GOOGLE_MAPS_KEY = "AIzaSyDQ2zoesgw6W-dgeTGh6EDzCQhoaBnv1Oo";

const state = {
  q:"", modes:new Set(), pops:new Set(), costs:new Set(), kinds:new Set(),
  noRef:false, wheel:false, radius:30, sort:"dist",
  centre:DEFAULT_CENTRE.slice(), centreLabel:"McMaster campus", postal:"",
  saved:new Set(), savedOnly:false, at:null
};

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const toggle = (set, v) => { if(set.has(v)) set.delete(v); else set.add(v); };
const esc = s => String(s).replace(/[&<>"]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const costLabel = c => ({free:"Free", membership:"Membership", paid:"Fee applies", varies:"Fees vary"}[c] || "Not confirmed");
const KIND_ONE = {program:"Program", facility:"Facility", trail:"Walking route"};
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const telHref = t => "tel:" + String(t).replace(/[^0-9+]/g,"");
const fmtDate = d => { const t = d && new Date(d+"T12:00:00"); return t && !isNaN(t) ? t.toLocaleDateString("en-CA",{year:"numeric",month:"short",day:"numeric"}) : ""; };
const isOnline = p => p.mode === "online";
const distLabel = p => p.d != null ? p.d.toFixed(1)+" km" : isOnline(p) ? "Online" : "";
const km = (a,b,c,d)=>{
  const R=6371, r=Math.PI/180, dLat=(c-a)*r, dLon=(d-b)*r;
  const h=Math.sin(dLat/2)**2 + Math.cos(a*r)*Math.cos(c*r)*Math.sin(dLon/2)**2;
  return R*2*Math.asin(Math.sqrt(h));
};
const byId = id => PROGRAMS.find(p=>p.id===id);
function hasCriteria(){
  return !!(state.q || state.pops.size || state.modes.size || state.costs.size || state.kinds.size ||
            state.noRef || state.wheel || state.radius<30 || state.postal || state.at || state.savedOnly);
}

/* ================= URL state ================= */
function toQuery(){
  const p = new URLSearchParams();
  if(state.q) p.set("q", state.q);
  if(state.pops.size)  p.set("pop",  [...state.pops].join(","));
  if(state.modes.size) p.set("mode", [...state.modes].join(","));
  if(state.costs.size) p.set("cost", [...state.costs].join(","));
  if(state.kinds.size) p.set("type", [...state.kinds].join(","));
  if(state.noRef) p.set("ref","0");
  if(state.wheel) p.set("acc","1");
  if(state.radius<30) p.set("rad", state.radius);
  if(state.sort!=="dist") p.set("sort", state.sort);
  if(state.at) { p.set("at", state.at.map(n=>n.toFixed(5)).join(",")); p.set("near", state.centreLabel); }
  else if(state.postal) p.set("loc", state.postal);
  const s = p.toString();
  return s ? "?"+s : "";
}
function fromQuery(qs){
  const p = new URLSearchParams(qs);
  state.q = p.get("q") || "";
  state.pops  = new Set((p.get("pop") ||"").split(",").filter(Boolean));
  state.modes = new Set((p.get("mode")||"").split(",").filter(Boolean));
  state.costs = new Set((p.get("cost")||"").split(",").filter(Boolean));
  state.kinds = new Set((p.get("type")||"").split(",").filter(Boolean));
  state.noRef = p.get("ref")==="0";
  state.wheel = p.get("acc")==="1";
  state.radius = p.has("rad") ? +p.get("rad") : 30;
  state.sort = p.get("sort") || "dist";
  const at = (p.get("at")||"").split(",").map(Number);
  const loc = (p.get("loc")||"").toUpperCase();
  if(at.length===2 && at.every(n=>!isNaN(n))){
    state.at = at; state.postal=""; state.centre = at.slice();
    state.centreLabel = p.get("near") || "your chosen location";
  } else if(FSA[loc]){
    state.at=null; state.postal=loc; state.centre=FSA[loc].slice(); state.centreLabel=loc;
  } else {
    state.at=null; state.postal=""; state.centre=DEFAULT_CENTRE.slice(); state.centreLabel="McMaster campus";
  }
}

/* ================= build controls ================= */
function tileHTML(bucket, v, label){
  return `<button class="tile ${ICON[v]?"":"plain"}" type="button" aria-pressed="false" data-bucket="${bucket}" data-v="${v}">
    <span class="dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[v]||""}</svg></span>
    <b>${label}</b><span>${BLURB[v]||""}</span></button>`;
}
$("#tilesPops").innerHTML  = POPS.map(([v,l])=>tileHTML("pops",v,l)).join("");
$("#tilesModes").innerHTML = MODES.map(([v,l])=>tileHTML("modes",v,l)).join("");
$("#tilesCost").innerHTML  = COSTS.map(([v,l])=>tileHTML("costs",v,l)).join("");
$("#tilesKinds").innerHTML = KINDS.map(([v,l])=>tileHTML("kinds",v,l)).join("");
$$("[data-chips]").forEach(host=>{
  const b = host.dataset.chips;
  host.innerHTML = SETS[b].map(([v,l])=>
    `<button class="chip" type="button" aria-pressed="false" data-bucket="${b}" data-v="${v}">${l}</button>`).join("");
});

document.addEventListener("click", e=>{
  const b = e.target.closest("[data-bucket]"); if(!b) return;
  const {bucket, v} = b.dataset;
  toggle(state[bucket], v);
  syncUI(); update();
});

/* tabs */
$$(".tabbtn").forEach(btn=>btn.addEventListener("click", ()=>{
  $$(".tabbtn").forEach(b=>b.setAttribute("aria-selected", b===btn));
  $$(".tabpanel").forEach(p=>p.classList.toggle("on", p.id === "tp-"+btn.id.split("-")[1]));
}));

function bindAll(sel, evt, fn){ $$(sel).forEach(el=>el.addEventListener(evt, fn)); }
let typing;
bindAll(".js-q","input", e=>{
  clearTimeout(typing);
  const val = e.target.value;
  typing = setTimeout(()=>{ state.q = val.trim(); $$(".js-q").forEach(i=>{ if(i!==e.target) i.value=val; }); update(); }, 140);
});
bindAll(".js-ap","change", e=>{
  state.modes.clear();
  if(e.target.value) state.modes.add(e.target.value);
  syncUI(); update();
});
bindAll(".js-noRef","change", e=>{ state.noRef=e.target.checked; syncUI(); update(); });
bindAll(".js-wheel","change", e=>{ state.wheel=e.target.checked; syncUI(); update(); });
bindAll(".js-rad","input", e=>{ state.radius=+e.target.value; syncUI(); update(); });
bindAll(".js-postal","input", e=>{
  const k = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,3);
  if(FSA[k]){ state.at=null; state.postal=k; state.centre=FSA[k].slice(); state.centreLabel=k; drawYou(); update(); }
});
bindAll(".js-useloc","click", ()=>{
  if(!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(pos=>{
    state.centre=[pos.coords.latitude,pos.coords.longitude];
    state.centreLabel="your location"; state.postal=""; state.at=null;
    drawYou(); update();
  }, ()=>{});
});
$("#sort").addEventListener("change", e=>{ state.sort=e.target.value; update(); });

function clearAll(){
  state.q=""; state.modes.clear(); state.pops.clear(); state.costs.clear(); state.kinds.clear();
  state.noRef=false; state.wheel=false; state.radius=30; state.sort="dist";
  state.postal=""; state.at=null; state.centre=DEFAULT_CENTRE.slice(); state.centreLabel="McMaster campus";
  state.savedOnly=false; setLocationText("");
  syncUI(); drawYou(); update();
}
$("#reset").addEventListener("click", clearAll);
$("#clearHome").addEventListener("click", clearAll);

function syncUI(){
  $$("[data-bucket]").forEach(b=> b.setAttribute("aria-pressed", state[b.dataset.bucket].has(b.dataset.v)));
  $$(".js-q").forEach(i=> i.value = state.q);
  $$(".js-postal").forEach(i=> i.value = state.postal);
  if(state.at) setLocationText(state.centreLabel);
  $$(".js-noRef").forEach(i=> i.checked = state.noRef);
  $$(".js-wheel").forEach(i=> i.checked = state.wheel);
  $$(".js-rad").forEach(i=> i.value = state.radius);
  $$(".js-radval").forEach(s=> s.textContent = state.radius>=30 ? "Any" : state.radius+" km");
  $$(".js-ap").forEach(s=> s.value = state.modes.size===1 ? [...state.modes][0] : "");
  $("#sort").value = state.sort;
  $("#savedCount").textContent = `View saved (${state.saved.size})`;
}

/* ================= guided search ================= */
const GSTEPS = [
  {key:"kinds", q:"What are you looking for?",
   sub:"A program has a leader and a schedule. A facility is somewhere you can go on your own. You can choose more than one.", set:KINDS},
  {key:"modes", q:"How would you like to take part?",
   sub:"Think about which way of getting support would be most workable for you.", set:MODES},
  {key:"pops",  q:"Who is the program for?",
   sub:"Choose the closest match. You can select more than one.", set:POPS},
  {key:"costs", q:"What kind of cost works for you?",
   sub:"This is the last question. Listings whose cost isn't confirmed are left out when you pick one. Submit your search when you are ready.", set:COSTS}
];
let gStep = 0;
function renderGuided(){
  const s = GSTEPS[gStep];
  $("#gnav").innerHTML = GSTEPS.map((x,i)=>
    `<button type="button" disabled aria-current="${i===gStep?"step":"false"}" ${i<gStep?'data-done="1"':""}>${i+1}. ${x.q.replace(/\?$/,"")}</button>`).join("");
  $("#gq").textContent = s.q;
  $("#gsub").textContent = s.sub;
  $("#gbody").innerHTML = `<div class="tiles">${s.set.map(([v,l])=>tileHTML(s.key,v,l)).join("")}</div>`;
  $("#gPrev").disabled = gStep===0;
  $("#gNext").textContent = gStep===GSTEPS.length-1 ? "Review and submit" : "Next question";
  syncUI();
}
$("#gPrev").addEventListener("click", ()=>{ if(gStep>0){ gStep--; renderGuided(); } });
$("#gNext").addEventListener("click", ()=>{
  if(gStep < GSTEPS.length-1){ gStep++; renderGuided(); }
  else go("#/results"+toQuery());
});
$("#gStart").addEventListener("click", ()=> go("#/results"+toQuery()));
function setGuided(on, scroll){
  $("#guidedWrap").hidden = !on;
  $("#exploreWrap").hidden = on;
  if(on){ renderGuided(); }
  if(scroll) $(on ? "#guidedWrap" : "#exploreWrap").scrollIntoView({behavior:"smooth", block:"center"});
}
$("#toGuided").addEventListener("click", ()=>setGuided(true, true));
$("#exitGuided").addEventListener("click", ()=>setGuided(false, true));


/* ================= Google Places autocomplete =================
   With a key set, each .locslot is replaced by a PlaceAutocompleteElement,
   which renders Google's own prediction list and the "powered by Google"
   attribution. Without a key, the plain input and postal lookup stay. */
const placeEls = [];

function setLocationText(txt){
  placeEls.forEach(el=>{ try{ el.value = txt; }catch{ /* Google's element may not be ready yet */ } });
  if(!placeEls.length) $$(".js-postal").forEach(i=>{ if(!state.postal) i.value = txt; });
}
let noteTimer;
function placesNote(msg, sticky){
  clearTimeout(noteTimer);
  if(msg && !sticky) noteTimer = setTimeout(()=> placesNote(""), 7000);
  $$(".locslot").forEach(slot=>{
    let n = slot.parentElement && slot.parentElement.querySelector(".placeserr");
    if(!msg){ if(n) n.remove(); return; }
    if(!n){
      n = document.createElement("div");
      n.className = "placeserr";
      slot.parentElement.appendChild(n);
    }
    n.textContent = msg;
  });
  if(msg) console.warn("[Exercise Hub] Places autocomplete unavailable:", msg);
}
function loadMapsScript(){
  return new Promise((res, rej)=>{
    if(window.google && window.google.maps && (google.maps.importLibrary || google.maps.places)) return res();

    /* loading=async requires a callback parameter. Without one, script.onload
       fires before the API has finished bootstrapping and importLibrary does
       not yet exist, which is exactly the failure this replaces. */
    const cb = "__ehMapsReady";
    let settled = false;
    window[cb] = ()=>{ settled = true; res(); };

    const sc = document.createElement("script");
    sc.src = "https://maps.googleapis.com/maps/api/js"
           + "?key=" + encodeURIComponent(GOOGLE_MAPS_KEY)
           + "&v=weekly&libraries=places&loading=async&callback=" + cb;
    sc.async = true;
    sc.onerror = ()=> rej(new Error("the Maps script could not be loaded (blocked by the page, offline, or an invalid key)"));
    document.head.appendChild(sc);

    setTimeout(()=>{ if(!settled) rej(new Error("the Maps script timed out after 10 seconds")); }, 10000);
  });
}

async function initPlaces(){
  if(!GOOGLE_MAPS_KEY) return;

  /* Google reports key, billing, and API-enablement problems through this
     global rather than through the promise, so capture it before loading. */
  window.gm_authFailure = ()=> placesNote(
    "Google rejected this API key. Check that Maps JavaScript API and Places API (New) are enabled, that billing is on, and that this domain is allowed in the key's referrer restrictions.", true);

  try{
    await loadMapsScript();
    const places = google.maps.importLibrary
      ? await google.maps.importLibrary("places")
      : google.maps.places;
    const PlaceAutocompleteElement = places && places.PlaceAutocompleteElement;
    if(!PlaceAutocompleteElement) throw new Error("PlaceAutocompleteElement is unavailable on this key. Enable Places API (New) in Google Cloud and add it to the key's API restrictions.");

    $$(".locslot").forEach(slot=>{
      const el = new PlaceAutocompleteElement({
        includedRegionCodes: ["ca"],
        locationBias: { center: { lat: 43.2557, lng: -79.8711 }, radius: 40000 }
      });
      el.setAttribute("placeholder", "Postal code, city, or address");
      el.setAttribute("no-input-icon", "");

      el.addEventListener("gmp-select", async ({ placePrediction })=>{
        try{
          const place = placePrediction.toPlace();
          await place.fetchFields({ fields: ["formattedAddress","location"] });
          state.at = [place.location.lat(), place.location.lng()];
          state.centre = state.at.slice();
          state.centreLabel = place.formattedAddress || "your chosen location";
          state.postal = "";
          setLocationText(state.centreLabel);
          placesNote("");
          drawYou(); update();
        } catch(err){ placesNote("Could not retrieve details for that place: " + err.message); }
      });
      el.addEventListener("gmp-error", ()=> placesNote(
        "That lookup did not return results. Try again, or type a postal code instead."));
      el.addEventListener("input", ()=> placesNote(""));

      slot.innerHTML = "";
      slot.appendChild(el);
      placeEls.push(el);
    });
    placesNote("");
  } catch(err){
    placesNote("Location autocomplete is unavailable, so postal-code search is being used instead. Reason: " + err.message, true);
  }
}

/* ================= routing ================= */
function go(path){ location.hash = path; }
let lastSearchHash = "#/";
function openDoc(route){
  const h = location.hash || "#/";
  if(!h.startsWith("#/terms") && !h.startsWith("#/privacy")) lastSearchHash = h;
  go(route);
}
bindAll(".js-terms","click",   ()=> openDoc("#/terms"));
bindAll(".js-privacy","click", ()=> openDoc("#/privacy"));
$("#termsBack").addEventListener("click",   ()=> go(lastSearchHash));
$("#privacyBack").addEventListener("click", ()=> go(lastSearchHash));
/* contents links scroll in place rather than changing the hash, which the router owns */
bindAll(".legaldoc .toc","click", e=>{
  const b = e.target.closest("[data-scroll]"); if(!b) return;
  const t = document.getElementById(b.dataset.scroll);
  if(t) t.scrollIntoView({behavior:"smooth", block:"start"});
});
$("#goResults").addEventListener("click", ()=> go("#/results"+toQuery()));
$("#segGo").addEventListener("click",   ()=> go("#/results"+toQuery()));
$("#backHome").addEventListener("click", ()=>{ gStep=0; setGuided(true); go("#/"+toQuery()); });
$("#homeLink").addEventListener("click", ()=>{ gStep=0; setGuided(true); go("#/"+toQuery()); });
$("#segGo2").addEventListener("click", ()=> update());

function route(){
  const raw = location.hash.replace(/^#/,"") || "/";
  const [path, qs] = raw.split("?");
  fromQuery(qs||"");
  syncUI();
  const onResults = path.startsWith("/results");
  const onTerms   = path.startsWith("/terms");
  const onPrivacy = path.startsWith("/privacy");
  const onDoc     = onTerms || onPrivacy;
  $("#screen-home").classList.toggle("on", !onResults && !onDoc);
  $("#screen-results").classList.toggle("on", onResults);
  $("#screen-terms").classList.toggle("on", onTerms);
  $("#screen-privacy").classList.toggle("on", onPrivacy);
  closeDetail();
  window.scrollTo(0,0);
  if(onResults) ensureMap();
  update(true);
}
window.addEventListener("hashchange", route);
function stampUrl(){
  if($("#screen-terms").classList.contains("on") || $("#screen-privacy").classList.contains("on")) return;
  const path = $("#screen-results").classList.contains("on") ? "#/results" : "#/";
  history.replaceState(null, "", path + toQuery());
}

/* ================= map ================= */
let map, layer, youMarker, markers = {};
function ensureMap(){
  if(map){ setTimeout(()=>map.invalidateSize(), 40); return; }
  /* If the map library didn't load (blocked network, old browser), the list still works. */
  if(typeof L === "undefined"){
    $("#map").innerHTML = `<p class="mapfail">The map couldn't load. Every result is still in the list.</p>`;
    return;
  }
  map = L.map("map", {scrollWheelZoom:false}).setView(state.centre, 12);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution:'&copy; OpenStreetMap contributors &copy; CARTO', maxZoom:19, subdomains:"abcd"
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  drawYou();
}
function drawYou(){
  if(!map) return;
  if(youMarker) map.removeLayer(youMarker);
  youMarker = L.marker(state.centre, {icon:L.divIcon({
    className:"", html:'<div class="youmark"></div>', iconSize:[16,16], iconAnchor:[8,8]})})
    .bindPopup(`<div class="pop"><b>Searching from here</b><span>${esc(state.centreLabel)}</span></div>`).addTo(map);
}
const gmaps = p => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(p.address);

/* ================= filtering ================= */
function matches(p){
  const d = p.lat==null ? null : km(state.centre[0],state.centre[1],p.lat,p.lng);
  if(state.savedOnly && !state.saved.has(p.id)) return false;
  if(state.q){
    const hay = [p.name,p.host,p.summary,p.activities,p.area,p.address,p.category,p.audience,p.eligibility,...p.tags]
      .filter(Boolean).join(" ").toLowerCase();
    if(!hay.includes(state.q.toLowerCase())) return false;
  }
  if(state.modes.size && !state.modes.has(p.mode)) return false;
  if(state.kinds.size && !state.kinds.has(p.kind)) return false;
  if(state.pops.size  && !p.populations.some(x=>state.pops.has(x))) return false;
  if(state.costs.size && !state.costs.has(p.cost)) return false;
  if(state.noRef && p.referral === true) return false;
  if(state.wheel && p.accessible !== true) return false;
  if(state.radius<30 && d!=null && d>state.radius) return false;
  return true;
}
/* "Fewest barriers": no referral and no fee first. Unknowns sit in the middle. Not a quality ranking. */
function score(p){
  const ref = p.referral===true ? 2 : p.referral===null ? 1 : 0;
  const fee = p.cost==="free" ? 0 : (p.cost==="paid"||p.cost==="membership") ? 1 : 0.5;
  return ref + fee;
}
function current(){
  return PROGRAMS.filter(matches)
    .map(p=>({...p, d: p.lat==null ? null : km(state.centre[0],state.centre[1],p.lat,p.lng)}))
    .sort((a,b)=>{
      if(state.sort==="name") return a.name.localeCompare(b.name);
      if(state.sort==="rec"){
        const s = score(a)-score(b);
        if(s) return s;
      }
      if(a.d==null && b.d==null) return a.name.localeCompare(b.name);
      if(a.d==null) return 1;
      if(b.d==null) return -1;
      return a.d-b.d;
    });
}

/* ================= render ================= */
function update(fit){
  const list = current();
  stampUrl();
  const n = list.length;

  const chosen = hasCriteria();
  if(!chosen) $("#tally").innerHTML = "";
  else $("#tally").innerHTML = n ? `<b>${n}</b> listing${n===1?"":"s"} match so far`
                                 : `<b>0</b> match. Try removing a filter.`;
  $("#goResults").disabled = n===0;

  /* the dock rises only once there is something to report, and only on the landing screen */
  const dockUp = chosen && $("#screen-home").classList.contains("on");
  $(".dock").classList.toggle("up", dockUp);
  document.body.classList.toggle("dock-up", dockUp);
  $("#savedCount").textContent = `View saved (${state.saved.size})`;

  if(!$("#screen-results").classList.contains("on")) return;
  if(dataState !== "ready"){ renderDataState(); return; }

  /* active filter chips */
  const active = [
    ...[...state.pops ].map(v=>["pops", v]),
    ...[...state.modes].map(v=>["modes",v]),
    ...[...state.costs].map(v=>["costs",v]),
    ...[...state.kinds].map(v=>["kinds",v])
  ];
  const extra = [];
  if(state.savedOnly) extra.push(["savedOnly","Saved only"]);
  if(state.noRef) extra.push(["noRef","No referral needed"]);
  if(state.wheel) extra.push(["wheel","Wheelchair access confirmed"]);
  if(state.radius<30) extra.push(["radius",`Within ${state.radius} km`]);
  if(state.postal || state.at) extra.push(["postal",`Near ${state.centreLabel}`]);
  $("#chiprow").innerHTML = (active.length+extra.length)
    ? active.map(([b,v])=>`<span class="achip">${esc(LABEL[v])}<button type="button" data-off="${b}:${v}" aria-label="Remove ${esc(LABEL[v])}">&times;</button></span>`).join("")
      + extra.map(([k,l])=>`<span class="achip">${l}<button type="button" data-off="${k}" aria-label="Remove ${l}">&times;</button></span>`).join("")
    : `<span class="nofilters">Showing everything. Use the filters to narrow down.</span>`;

  $("#count").innerHTML = `${n} result${n===1?"":"s"} <span>near ${esc(state.centreLabel)}</span>`;

  $("#cards").innerHTML = n ? list.map(cardHTML).join("")
  : `<div class="empty"><strong>Nothing matches these filters</strong>
     Use the X on a filter above to broaden your search, or widen the distance.</div>`;

  /* markers, clustered by shared coordinates */
  const onsite = list.filter(p=>p.d!=null);
  const online = list.filter(p=>p.d==null);  /* online, or not placed on the map yet */
  if(layer){
    layer.clearLayers(); markers = {};
    const groups = {};
    onsite.forEach(p=>{
      const k = p.lat.toFixed(4)+","+p.lng.toFixed(4);
      (groups[k] = groups[k] || []).push(p);
    });
    Object.values(groups).forEach(g=>{
      if(g.length===1){
        const p = g[0];
        const m = L.marker([p.lat,p.lng], {icon:L.divIcon({className:"",
          html:`<div class="pin" data-c="${p.populations[0] || p.kind}"></div>`, iconSize:[26,26], iconAnchor:[13,26]})})
          .bindPopup(`<div class="pop"><b>${esc(p.name)}</b><span>${esc(p.host || KIND_ONE[p.kind])}<br>${p.d.toFixed(1)} km away</span>
            <div class="popacts"><button class="prime" type="button" data-open="${p.id}">View program details</button>
            <a href="${gmaps(p)}" target="_blank" rel="noopener">Get directions from Google</a></div></div>`);
        m.on("click", ()=>highlight(p.id));
        m.addTo(layer); markers[p.id]=m;
      } else {
        const g0 = g[0];
        const m = L.marker([g0.lat,g0.lng], {icon:L.divIcon({className:"",
          html:`<div class="cluster">${g.length}</div>`, iconSize:[34,34], iconAnchor:[17,17]})})
          .bindPopup(`<div class="pop"><b>${g.length} listings here</b><span>${esc(g0.address)}</span>
            <ul class="poplist">${g.map(p=>`<li><button type="button" data-open="${p.id}">${esc(p.name)}</button></li>`).join("")}</ul>
            <div class="popacts"><a href="${gmaps(g0)}" target="_blank" rel="noopener">Get directions from Google</a></div></div>`);
        m.addTo(layer);
        g.forEach(p=> markers[p.id]=m);
      }
    });
  }

  const pane = $("#onlinepane"), mapEl = $("#map");
  const onlineOnly = n>0 && onsite.length===0 && online.every(isOnline);
  if(onlineOnly){
    mapEl.style.display="none"; pane.classList.add("show");
    pane.innerHTML = `<h3>These programs have no address</h3>
      <p class="sub">Every match is delivered online or by phone, so there is nothing to map.</p>` +
      online.map(p=>`<div class="otile"><h4>${esc(p.name)}</h4><p>${esc(p.host||"")} &middot; ${esc(p.address||"")}</p></div>`).join("");
  } else {
    mapEl.style.display=""; pane.classList.remove("show");
    if(map){
      map.invalidateSize();
      if(onsite.length && fit!==false){
        map.fitBounds(L.latLngBounds(onsite.map(p=>[p.lat,p.lng])).extend(state.centre),
                      {padding:[48,48], maxZoom:14});
      }
    }
  }

  const note = $("#mapnote");
  if(online.length && !onlineOnly){
    note.classList.remove("hide");
    $("#mapnotetext").textContent =
      `${online.length} listing${online.length===1?" is":"s are"} in the list but not on the map (online, or not placed yet).`;
  } else note.classList.add("hide");
}

/* chip removal */
$("#chiprow").addEventListener("click", e=>{
  const b = e.target.closest("[data-off]"); if(!b) return;
  const key = b.dataset.off;
  if(key==="noRef") state.noRef=false;
  else if(key==="wheel") state.wheel=false;
  else if(key==="radius") state.radius=30;
  else if(key==="savedOnly") state.savedOnly=false;
  else if(key==="postal"){ state.postal=""; state.at=null; state.centre=DEFAULT_CENTRE.slice();
    state.centreLabel="McMaster campus"; drawYou(); setLocationText(""); }
  else { const [bucket,v]=key.split(":"); state[bucket].delete(v); }
  syncUI(); update();
});

/* saved */
$("#viewSaved").addEventListener("click", ()=>{
  state.savedOnly = !state.savedOnly;
  update();
});

/* card interactions */
$("#cards").addEventListener("click", e=>{
  const save = e.target.closest("[data-save]");
  if(save){
    const id = save.dataset.save;
    toggle(state.saved, id);
    update(false);
    return;
  }
  const open = e.target.closest("[data-open]");
  if(open){ openDetail(open.dataset.open); return; }
  const c = e.target.closest(".card");
  if(c){
    const m = markers[c.dataset.id];
    if(m && map){ map.setView(m.getLatLng(), 14, {animate:true}); m.openPopup(); }
    highlight(c.dataset.id);
  }
});
$("#cards").addEventListener("mouseover", e=>{
  const c = e.target.closest(".card"); if(!c) return;
  $$(".pin").forEach(p=>p.classList.remove("on"));
  const m = markers[c.dataset.id];
  const pin = m && m.getElement() && m.getElement().querySelector(".pin");
  if(pin) pin.classList.add("on");
});
function highlight(id){
  $$(".card").forEach(c=>c.classList.toggle("active", c.dataset.id===id));
  const el = document.querySelector(`.card[data-id="${id}"]`);
  if(el) el.scrollIntoView({behavior:"smooth", block:"center"});
}
/* popups live outside #cards */
document.addEventListener("click", e=>{
  const o = e.target.closest(".leaflet-popup [data-open]");
  if(o) openDetail(o.dataset.open);
});

/* ================= detail slide-over ================= */
let lastFocus = null;
function openDetail(id){
  const p = byId(id); if(!p) return;
  lastFocus = document.activeElement;
  const d = p.lat==null ? null : km(state.centre[0],state.centre[1],p.lat,p.lng);
  $("#dTitle").textContent = p.name;
  $("#dOrg").textContent = [p.host, KIND_ONE[p.kind], p.area].filter(Boolean).join(" · ");
  const row = (h, v, raw) => v ? `<div class="drow"><h4>${h}</h4><p>${raw ? v : esc(v)}</p></div>` : "";
  const web = safeUrl(p.website);
  const contact = [
    p.phone ? `<a href="${telHref(p.phone)}">${esc(p.phone)}</a>` : "",
    web ? `<a href="${esc(web)}" target="_blank" rel="noopener">Website<span class="sr"> (opens in a new tab)</span></a>` : ""
  ].filter(Boolean).join(" &middot; ") || (p.extra && p.extra["Phone / contact"] ? esc(p.extra["Phone / contact"]) : "");
  $("#dBody").innerHTML =
    (p.alert ? `<div class="alertbox" role="note"><b>Check before you go.</b> ${esc(p.status || "")}${p.notes ? " " + esc(p.notes) : ""}</div>` : "") +
    row("About", p.summary !== p.activities ? p.summary : "") +
    row("Activities", p.activities) +
    row("Who it's for", p.eligibility) +
    row("How to join", p.how_to_join) +
    row("Cost", p.cost_text || costLabel(p.cost)) +
    row("Schedule", p.schedule) +
    row("Accessibility", p.accessibility && p.accessibility !== p.surface ? p.accessibility : "") +
    row("Route", [p.length, p.surface].filter(Boolean).join(". ")) +
    row("Where", p.address ? esc(p.address) + (d!=null ? ` &middot; ${d.toFixed(1)} km from ${esc(state.centreLabel)}` : "") : "", true) +
    row("Contact", contact, true) +
    row("Details last checked", fmtDate(p.checked_on)) +
    `<p class="dnote">Being listed here isn't medical advice, exercise clearance or an endorsement. Talk with your care team about what's right for you, and contact the provider to confirm details before you go.</p>`;
  $("#dFoot").innerHTML =
    (p.address && !isOnline(p) ? `<a class="prime" href="${gmaps(p)}" target="_blank" rel="noopener">Get directions from Google</a>` : "") +
    `<button type="button" id="dSave">${state.saved.has(p.id)?"Remove from saved":"Save this listing"}</button>`;
  $("#dSave").addEventListener("click", ()=>{
    toggle(state.saved, p.id);
    $("#dSave").textContent = state.saved.has(p.id)?"Remove from saved":"Save this listing";
    update(false);
  });
  $("#detail").classList.add("on");
  $("#scrim").classList.add("on");
  $("#dClose").focus();
}
function closeDetail(){
  $("#detail").classList.remove("on");
  $("#scrim").classList.remove("on");
  if(lastFocus && lastFocus.focus) lastFocus.focus();
  lastFocus = null;
}
$("#dClose").addEventListener("click", closeDetail);
$("#scrim").addEventListener("click", closeDetail);
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeDetail(); });

/* mobile list and map toggle */
const vList=$("#vList"), vMap=$("#vMap");
function setView(mapOn){
  vList.setAttribute("aria-pressed", !mapOn); vMap.setAttribute("aria-pressed", mapOn);
  $("#results").classList.toggle("mhide", mapOn);
  $("#rail").classList.toggle("mhide", mapOn);
  $("#mappane").classList.toggle("mhide", !mapOn);
  if(mapOn) setTimeout(()=>map && map.invalidateSize(), 60);
}
vList.addEventListener("click", ()=>setView(false));
vMap.addEventListener("click", ()=>setView(true));
if(window.matchMedia("(max-width:720px)").matches) setView(false);

$$(".js-yr").forEach(el=> el.textContent = new Date().getFullYear());
renderGuided();
route();
initPlaces();
loadListings();

/* ================= cards ================= */
function cardHTML(p){
  const saved = state.saved.has(p.id);
  const tags = p.tags.slice(0,3).map(t=>`<span class="tag" data-c="${p.populations[0] || p.kind}">${esc(t)}</span>`).join("");
  return `
    <article class="card" data-id="${p.id}">
      ${p.alert ? `<p class="cardalert"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.1"/></svg>${esc(p.status || "Check before you go")}</p>` : ""}
      <div class="card-top">
        <div>
          <span class="kind" data-k="${p.kind}">${KIND_ONE[p.kind]}</span>
          <button class="namebtn" type="button" data-open="${p.id}">${esc(p.name)}</button>
          <div class="org">${esc([p.host, p.area].filter(Boolean).join(" · "))}</div>
        </div>
        <div class="cardactions">
          ${distLabel(p) ? `<div class="dist ${p.d==null ? "online" : ""}">${distLabel(p)}</div>` : ""}
          <button class="bm ${saved?"on":""}" type="button" data-save="${p.id}"
            aria-label="${saved?"Remove from saved":"Save"}: ${esc(p.name)}" aria-pressed="${saved}">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="${saved?"currentColor":"none"}" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>
          </button>
        </div>
      </div>
      ${p.summary ? `<p class="blurb">${esc(p.summary)}</p>` : ""}
      ${tags ? `<div class="tags">${tags}</div>` : ""}
      <div class="meta">
        ${p.address ? `<span><b>Where</b> ${esc(p.address)}</span>` : ""}
        ${p.schedule ? `<span><b>When</b> ${esc(p.schedule)}</span>` : ""}
        ${p.length ? `<span><b>Route</b> ${esc(p.length)}</span>` : ""}
        <span><b>Cost</b> ${esc(costLabel(p.cost))}</span>
        ${p.phone ? `<span><b>Phone</b> <a href="${telHref(p.phone)}">${esc(p.phone)}</a></span>` : ""}
      </div>
      <div class="flagrow">
        ${p.referral===true ? '<span class="flag ref">Physician referral required</span>' : p.referral===false ? '<span class="flag">Self-refer</span>' : ""}
        ${p.cost==="free" ? '<span class="flag free">No cost</span>' : ""}
        ${p.accessible===true ? '<span class="flag">Wheelchair accessible</span>' : ""}
        ${p.checked_on ? `<span class="checked">Checked ${esc(fmtDate(p.checked_on))}</span>` : ""}
      </div>
    </article>`;
}

/* ================= loading ================= */
function renderDataState(){
  $("#count").innerHTML = "";
  $("#chiprow").innerHTML = "";
  $("#cards").innerHTML = dataState === "loading"
    ? `<div class="empty" role="status"><strong>Loading the directory…</strong></div>`
    : `<div class="empty" role="alert"><strong>The directory couldn't load</strong>
       Check your connection, then <button type="button" class="linkbtn" id="retryLoad">try again</button>.</div>`;
  const r = $("#retryLoad"); if(r) r.addEventListener("click", loadListings);
}
async function loadListings(){
  dataState = "loading";
  update(false);
  try{
    const res = await fetch("/api/listings", {headers:{Accept:"application/json"}});
    if(!res.ok) throw new Error("HTTP " + res.status);
    const body = await res.json();
    PROGRAMS = body.listings;
    dataState = "ready";
  } catch(err){
    console.warn("[Exercise Hub] could not load listings:", err.message);
    dataState = "error";
  }
  update(true);
}
$("#printList").addEventListener("click", ()=> window.print());
$("#railToggle").addEventListener("click", e=>{
  const open = $("#rail").classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", open);
  e.currentTarget.textContent = open ? "Hide filters" : "Show filters";
});
