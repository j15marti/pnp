"use strict";
// Enumerate all fan-in-two Boolean gates (16 truth tables); tiny hard-table controls.
function controls(){
 const records=[];
 for(const [n,g] of [[2,1],[3,1],[3,2],[4,2]]){
   const M=1<<n, full=(1<<M)-1;
   const inputs=[0,full];
   for(let i=0;i<n;i++){let t=0;for(let a=0;a<M;a++)t|=((a>>i)&1)<<a;inputs.push(t)}
   const covered=new Set(inputs);let transitions=0;
   function visit(wires,depth){
     if(depth===g)return;
     const next=new Set();
     for(const a of wires)for(const b of wires){
       const v=[(~a&~b)&full,(~a&b)&full,(a&~b)&full,a&b];
       for(let op=0;op<16;op++){let t=0;for(let i=0;i<4;i++)if((op>>i)&1)t|=v[i];next.add(t);transitions++}
     }
     for(const t of next){covered.add(t);if(!wires.includes(t))visit(wires.concat(t),depth+1)}
   }
   visit(inputs,0);
   let missing=null;
   for(let t=0;t<=full;t++)if(!covered.has(t)){missing=t;break}
   let prefixChecks=0;
   if(missing!==null){
     let prefix=0;
     for(let i=M-1;i>=0;i--){
       const proposed=prefix;
       let exists=false;
       for(let t=proposed;t<proposed+(1<<i);t++)if(!covered.has(t)){exists=true;break}
       if(!exists)prefix|=1<<i;
       prefixChecks++;
     }
     if(prefix!==missing)throw Error("prefix mismatch");
   }
   records.push({n,g,covered:covered.size,missing,prefixChecks,transitions});
 }
 return records;
}
console.log(JSON.stringify(controls(), null, 2));
