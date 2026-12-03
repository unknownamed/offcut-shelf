import assert from "node:assert/strict";
import {pack,parseRows} from "./plan.js";
let seed=3491;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+seed%n};
for(let i=0;i<100;i++){
  const stock=Array.from({length:4},(_,j)=>({name:"s"+j,w:rand(500),h:rand(400)}));
  const orders=Array.from({length:7},(_,j)=>({name:"p"+j,w:rand(550),h:rand(450),q:rand(5)}));
  const plan=pack(stock,orders,{w:500,h:400},i%5,!!(i%2));
  let count=0;
  for(const s of plan.sheets){
    for(const [index,p] of s.placed.entries()){
      assert(p.x>=0&&p.y>=0&&p.x+p.w<=s.w&&p.y+p.h<=s.h);
      for(const o of s.placed.slice(0,index))assert(p.x>=o.x+o.w||o.x>=p.x+p.w||p.y>=o.y+o.h||o.y>=p.y+p.h);
      count++;
    }
  }
  assert.equal(count+plan.missing.length,orders.reduce((n,p)=>n+p.q,0));
}
assert.throws(()=>parseRows("Bad,20,0",false));
console.log("100 deterministic inventories placed within sheet boundaries, without collisions or missing accounting.");
