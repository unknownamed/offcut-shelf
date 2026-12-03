import {parseRows,pack} from "./plan.js";
const $=id=>document.getElementById(id);
const make=(tag,text,cls="")=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const colors=["#b76441","#72907a","#c8a651","#718c9a","#ac868f","#90915b"];
let last;
function draw(s,c){
  const w=540,h=210;c.width=w;c.height=h;
  const ctx=c.getContext("2d"), scale=Math.min((w-18)/s.w,(h-18)/s.h),ox=(w-s.w*scale)/2,oy=(h-s.h*scale)/2;
  ctx.fillStyle="#e4e1d2";ctx.fillRect(ox,oy,s.w*scale,s.h*scale);ctx.strokeStyle="#55594a";ctx.strokeRect(ox,oy,s.w*scale,s.h*scale);
  s.placed.forEach((r,i)=>{const x=ox+r.x*scale,y=oy+r.y*scale,rw=r.w*scale,rh=r.h*scale;ctx.fillStyle=colors[i%colors.length];ctx.fillRect(x,y,rw,rh);ctx.strokeStyle="#fcfaf0";ctx.strokeRect(x,y,rw,rh);ctx.fillStyle="#111a15";ctx.font="bold 15px Segoe UI";if(rw>32&&rh>21)ctx.fillText(String(i+1),x+5,y+18)});
}
function render(){
  $("sheets").replaceChildren();$("metrics").replaceChildren();$("missing").textContent="";last=null;$("export").disabled=true;
  try{
    const stock=parseRows($("stock").value,false), orders=parseRows($("orders").value,true),virgin={w:Number($("width").value),h:Number($("height").value)},kerf=Number($("gap").value),rotate=$("rotate").checked;
    if(!orders.length||orders.reduce((n,p)=>n+p.q,0)>150||stock.length>100)throw Error("Enter 1–150 requested parts and at most 100 offcuts.");
    if(![virgin.w,virgin.h].every(n=>Number.isInteger(n)&&n>0&&n<=10000)||!Number.isInteger(kerf)||kerf<0||kerf>20)throw Error("Check new-sheet dimensions (1–10,000 mm) and gap (0–20 mm).");
    const plan=pack(stock,orders,virgin,kerf,rotate),base=pack([],orders,virgin,kerf,rotate);
    const fresh=plan.sheets.filter(s=>s.fresh).length, reused=plan.sheets.filter(s=>!s.fresh).flatMap(s=>s.placed).reduce((n,r)=>n+r.w*r.h,0);
    const equivalent=base.missing.length===plan.missing.length;
    for(const [n,label] of [[fresh,"new sheets opened"],[(reused/1e6).toFixed(3)+" m²","parts placed on saved stock"],[equivalent?String(base.sheets.length-fresh):"—","new sheets avoided in model"]]){const m=make("div","","metric");m.append(make("b",n),make("small",label));$("metrics").append(m)}
    $("status").textContent="New-stock-only baseline: "+base.sheets.length+" sheet(s), "+base.missing.length+" unplaced. Offcut-first plan: "+plan.missing.length+" unplaced.";
    plan.sheets.forEach(s=>{const row=make("div","","panel"),canvas=document.createElement("canvas");canvas.ariaLabel=s.name+" rectangular placement diagram";draw(s,canvas);const info=make("div","");info.append(make("span",s.fresh?"NEW SHEET":"SAVED OFFCUT","type"),make("h3",s.name),make("p",s.w+" × "+s.h+" mm"),make("p",s.placed.map((p,i)=>(i+1)+". "+p.name+" "+p.w+"×"+p.h).join(" · ")));row.append(canvas,info);$("sheets").append(row)});
    if(plan.missing.length)$("missing").textContent="Unplaced parts: "+plan.missing.map(p=>p.name+" #"+p.n).join(", ");
    last={units:"millimetres",gap:kerf,rotationAllowed:rotate,newSheet:virgin,method:"Greedy rectangular guillotine splits; no optimality guarantee",baselineNewSheets:base.sheets.length,baselineMissing:base.missing.length,plan};$("export").disabled=false;
  }catch(e){$("status").textContent=e.message}
}
function example(){$("stock").value="Display board,330,240\nMount card,260,180\nPoster corner,190,130";$("orders").value="Shelf label,120,80,4\nBook stand,210,145,1\nCounter sign,170,100,2";$("width").value=600;$("height").value=400;$("gap").value=2;$("rotate").checked=true;render()}
$("run").onclick=render;$("demo").onclick=example;
document.querySelectorAll("textarea,input").forEach(e=>e.addEventListener("input",()=>{$("status").textContent="Inventory changed. Run Plan cuts to refresh.";$("export").disabled=true}));
$("export").onclick=()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="offcut-plan.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
example();
