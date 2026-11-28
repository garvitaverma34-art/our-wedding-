/* ===== CLOUD SETUP (shared wishes + photos) =====
 Fill these from your Supabase project (Settings > API). Leave empty = local demo only. */
const CFG={url:"",key:""};
const $=s=>document.querySelector(s);
const pages=[["home","Invitation"],["story","Our Story"],["celebrations","Celebrations"],["memories","Wishes & Memories"]];
document.body.insertAdjacentHTML("afterbegin","<nav>"+pages.map(p=>`<a href="#${p[0]}" data-p="${p[0]}">${p[1]}</a>`).join("")+"</nav>");
const spy=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.p==x.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
document.querySelectorAll(".pg").forEach(p=>spy.observe(p));
document.body.insertAdjacentHTML("beforeend",'<footer><p>With Love, Garvita &amp; Divit</p><p>॥ शुभ मंगलम् ॥</p></footer>');
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add("in")),{threshold:.1});
document.querySelectorAll(".rv").forEach(e=>io.observe(e));
const H={apikey:CFG.key,Authorization:"Bearer "+CFG.key};
const esc=t=>{const d=document.createElement("div");d.textContent=t;return d.innerHTML};

// Countdown to 22 July 2036
if($("#cd")){const T=new Date("2036-07-22T00:00:00");const tick=()=>{let s=Math.max(0,Math.floor((T-new Date())/1e3));
const v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
document.querySelectorAll("#cd b").forEach((b,i)=>b.textContent=String(v[i]).padStart(i?2:1,"0"))};tick();setInterval(tick,1000)}

// Save the Date: .ics with all five days (all-day events, no timings)
$("#save")?.addEventListener("click",()=>{
const ev=[["Girls' Night & Boys' Night","18"],["Mata Pooja & Haldi","19"],["Mehendi & Sangeet","20"],["Engagement & Cocktail","21"],["Varmala, Phere & Grand Reception","22"]];
const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Garvita Weds Divit//EN"];
ev.forEach((e,i)=>L.push("BEGIN:VEVENT",`UID:gd-2036-${i}@garvita-divit`,"DTSTAMP:20260101T000000Z",
`DTSTART;VALUE=DATE:203607${e[1]}`,`DTEND;VALUE=DATE:203607${+e[1]+1}`,`SUMMARY:Garvita Weds Divit: ${e[0].replace(/,/g,"\\,")}`,
"LOCATION:Umaid Bhawan Palace\\, Jodhpur\\, Rajasthan","END:VEVENT"));L.push("END:VCALENDAR");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([L.join("\r\n")],{type:"text/calendar"}));a.download="Garvita-Weds-Divit.ics";a.click()});

// Wishes
const wl=$("#wishlist");
if(wl){const draw=w=>wl.insertAdjacentHTML("afterbegin",`<div class="wish"><b>${esc(w.name)}</b><p>${esc(w.message)}</p></div>`);
const local=()=>JSON.parse(localStorage.getItem("wishes")||"[]");
(async()=>{if(CFG.url){try{(await(await fetch(CFG.url+"/rest/v1/wishes?select=name,message&order=created_at.asc",{headers:H})).json()).forEach(draw)}catch(e){}}else local().forEach(draw)})();
if(!CFG.url)$("#wnote").hidden=false;
$("#wf").addEventListener("submit",async e=>{e.preventDefault();const w={name:$("#wn").value.trim(),message:$("#wm").value.trim()};if(!w.name||!w.message)return;
if(CFG.url){const r=await fetch(CFG.url+"/rest/v1/wishes",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify(w)});if(!r.ok)return alert("Could not send your wish. Please try again.")}
else localStorage.setItem("wishes",JSON.stringify([...local(),w]));draw(w);e.target.reset()})}

// Photos
const pf=$("#pf");
if(pf){let files=[];const prev=$("#prev"),gal=$("#shared");
if(!CFG.url)$("#pnote").hidden=false;
const load=async()=>{if(!CFG.url)return;try{const r=await(await fetch(CFG.url+"/storage/v1/object/list/photos",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({prefix:"",limit:200,sortBy:{column:"created_at",order:"desc"}})})).json();
gal.innerHTML=r.filter(f=>f.name&&!f.name.startsWith(".")).map(f=>`<img loading="lazy" src="${CFG.url}/storage/v1/object/public/photos/${encodeURIComponent(f.name)}" alt="Guest photo">`).join("")}catch(e){}};load();
pf.addEventListener("change",()=>{files=[...pf.files];prev.innerHTML=files.map(f=>`<img src="${URL.createObjectURL(f)}" alt="Preview">`).join("");$("#up").hidden=!files.length});
$("#up").addEventListener("click",async()=>{
if(!CFG.url)return alert("Cloud storage is not connected yet, so photos can't be shared. These are previews only.");
$("#up").disabled=true;let ok=0;for(const f of files){const n=Date.now()+"-"+Math.random().toString(36).slice(2,7)+"-"+f.name.replace(/[^\w.]/g,"_");
const r=await fetch(`${CFG.url}/storage/v1/object/photos/${n}`,{method:"POST",headers:{...H,"Content-Type":f.type},body:f});ok+=r.ok}
$("#up").disabled=false;prev.innerHTML="";pf.value="";files=[];$("#up").hidden=true;alert(ok+" photo(s) uploaded. Thank you!");load()})}