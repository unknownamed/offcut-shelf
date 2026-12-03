export function parseRows(source, quantity) {
  return source.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map((line,i)=>{
    const cols=line.split(",").map(s=>s.trim());
    const [name,w,h,q="1"]=cols, numbers=[w,h,q].map(Number);
    if(cols.length!==(quantity?4:3)||!name||!numbers.every(n=>Number.isSafeInteger(n)&&n>0&&n<=10000)||numbers[2]>30)
      throw Error("Check row "+(i+1)+". Use a name, positive whole millimetres"+(quantity?" and a quantity of 1–30.":"."));
    return {name,w:numbers[0],h:numbers[1],q:numbers[2]};
  });
}
export function pack(stock,orders,virgin,kerf,rotate) {
  function sheet(piece,fresh){return {...piece,fresh,placed:[],free:[{x:0,y:0,w:piece.w,h:piece.h}]}}
  const sheets=stock.map(s=>sheet(s,false)),missing=[];
  const parts=orders.flatMap(p=>Array.from({length:p.q},(_,i)=>({...p,n:i+1}))).sort((a,b)=>b.w*b.h-a.w*a.h);
  for(const p of parts){
    function best(pool){
      let found=null;
      for(const s of pool)for(const [i,f] of s.free.entries())for(const [w,h] of rotate?[[p.w,p.h],[p.h,p.w]]:[[p.w,p.h]]){
        if(w>f.w||h>f.h)continue;
        const score=[s.fresh?1:0,f.w*f.h-w*h,Math.min(f.w-w,f.h-h)];
        if(!found||score[0]<found.score[0]||score[0]===found.score[0]&&(score[1]<found.score[1]||score[1]===found.score[1]&&score[2]<found.score[2]))found={s,i,f,w,h,score};
      }
      return found;
    }
    let b=best(sheets);
    if(!b){const s=sheet({...virgin,name:"New sheet "+(1+sheets.filter(s=>s.fresh).length)},true);b=best([s]);if(!b){missing.push(p);continue} sheets.push(s)}
    const {s,i,f,w,h}=b;
    s.placed.push({name:p.name,n:p.n,x:f.x,y:f.y,w,h});
    s.free.splice(i,1);
    const right=f.w-w-kerf,bottom=f.h-h-kerf;
    const vertical=right*f.h>=bottom*f.w;
    if(right>0)s.free.push({x:f.x+w+kerf,y:f.y,w:right,h:vertical?f.h:h});
    if(bottom>0)s.free.push({x:f.x,y:f.y+h+kerf,w:vertical?w:f.w,h:bottom});
  }
  return {sheets:sheets.filter(s=>s.placed.length),missing};
}
