"use strict";
// Enumerate sparse nonzero-word states and verify sorted-address coding.
const assert=b=>{if(!b)throw Error("failed")};
let states=0,classes=0;
for(let a=1;a<=3;a++)for(let w=1;w<=2;w++){
 const U=1<<a,V=1<<w, seen=new Map();
 for(let n=0;n<V**U;n++){
  let z=n,records=[];
  for(let i=0;i<U;i++){let v=z%V;z=Math.floor(z/V);if(v)records.push([i,v]);}
  const r=records.length,key=records.map(([i,v])=>i.toString(2).padStart(a,"0")+v.toString(2).padStart(w,"0")).join("");
  if(!seen.has(r))seen.set(r,new Set());assert(!seen.get(r).has(key));seen.get(r).add(key);states++;
  const restored=Array(U).fill(0);
  for(let i=0;i<key.length;i+=a+w)restored[parseInt(key.slice(i,i+a),2)]=parseInt(key.slice(i+a,i+a+w),2);
  let t=0;for(let i=U-1;i>=0;i--)t=t*V+restored[i];assert(t===n);
 }
 let bin=1;
 for(let r=0;r<=U;r++){assert(seen.get(r).size===bin*(V-1)**r);classes++;bin=bin*(U-r)/(r+1)}
}
console.log(JSON.stringify({states,classes}));