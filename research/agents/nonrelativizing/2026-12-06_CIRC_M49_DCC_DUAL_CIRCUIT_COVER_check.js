function check(){
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const pc=x=>{let t=0;while(x){x&=x-1;t++}return t};
const dot=(x,y)=>pc(x&y)%2;
const subs=n=>{let S=new Map([["0",[0]]]);for(let v=1;v<(1<<n);v++){for(const a of [...S.values()]){if(a.includes(v))continue;const b=[...a,...a.map(x=>x^v)].sort((x,y)=>x-y);S.set(b.join(","),b)}}return [...S.values()]};
let codes=0,patternChecks=0,neighborChecks=0,projectionChecks=0,blockChecks=0,interpChecks=0,adaptiveChecks=0;
for(let n=1;n<=5;n++)for(const C of subs(n)){
 const D=1<<n,cs=new Set(C),dual=Array.from({length:D-1},(_,i)=>i+1).filter(h=>C.every(x=>!dot(x,h)));
 if(!dual.length)continue;codes++;
 const circuits=dual.filter(h=>!dual.some(g=>g!==h&&(g&h)===g));
 const act=Array.from({length:n},(_,i)=>i).filter(i=>!cs.has(1<<i));const kmin=Math.min(...circuits.map(pc));
 const patterns=[];
 for(const h of circuits){
  const K=pc(h),proj=new Set(C.map(c=>c&h));
  assert(proj.size===2**(K-1),"projection rank"); projectionChecks++;
  for(let p=0;p<D;p++)if((p&h)===p&&dot(p,h)){
   const cover=Array.from({length:D},(_,i)=>i).filter(y=>(y&h)===p);
   assert(cover.every(y=>!cs.has(y)),"invalid negative cube");
   const num=C.reduce((a,c)=>a+act.filter(i=>((c^(1<<i))&h)===p).length,0);
   assert(num===K*C.length/2**(K-1),"neighbor count");
   assert(num<=kmin*C.length/2**(kmin-1),"neighbor cap");
   neighborChecks++;patterns.push({h,p,cover});
  }
 }
 for(let mask=0;mask<D;mask++)for(let p=0;p<D;p++)if((p&mask)===p){
  const impossible=!C.some(c=>(c&mask)===p);
  assert(impossible===patterns.some(v=>(v.h&mask)===v.h&&(p&v.h)===v.p),"circuit certificate completeness");patternChecks++;
 }
 for(let y=0;y<D;y++)if(!cs.has(y))assert(patterns.some(v=>v.cover.includes(y)),"cover");
}
for(let n=1;n<=10;n++)for(let K=1;K<=n;K++)if(n%K===0){
 const B=n/K,D=1<<n,hs=Array.from({length:B},(_,j)=>((1<<K)-1)<<(j*K));
 const code=Array.from({length:D},(_,i)=>i).filter(x=>hs.every(h=>!dot(x,h)));
 const patterns=hs.flatMap(h=>Array.from({length:D},(_,p)=>p).filter(p=>(p&h)===p&&dot(p,h)).map(p=>[h,p]));
 assert(patterns.length===B*2**(K-1),"block count");
 for(let y=0;y<D;y++)if(!code.includes(y)){assert(patterns.some(([h,p])=>(y&h)===p),"block coverage");blockChecks++}
 for(const [h,p] of patterns){let i=0;while(!(h&(1<<i)))i++;let c=code.find(c=>(c&h)===(p^(1<<i)));assert(c!==undefined,"private boundary");let y=c^(1<<i);assert(patterns.filter(([g,q])=>(y&g)===q).length===1,"mandatory pattern");blockChecks++}
}
function tree(points,n){
 if(points.length===0)return {g:0,f:()=>0};
 if(points.every(p=>p[1]===points[0][1]))return {g:0,f:()=>points[0][1]};
 let i=0;while(points.every(p=>((p[0]>>i)&1)===((points[0][0]>>i)&1)))i++;
 assert(i<n,"split");let a=tree(points.filter(p=>!(p[0]&(1<<i))),n),b=tree(points.filter(p=>p[0]&(1<<i)),n);
 return {g:a.g+b.g+3,f:x=>x&(1<<i)?b.f(x):a.f(x)};
}
for(let n=1;n<=3;n++){const D=1<<n;for(let v=0;v<3**D;v++){let a=v,pts=[];for(let i=0;i<D;i++){let z=a%3;a=Math.floor(a/3);if(z)pts.push([i,z-1])}let t=tree(pts,n);assert(t.g<=3*Math.max(0,pts.length-1),"gate cap");assert(pts.every(([x,y])=>t.f(x)===y),"fit");interpChecks++}}
for(let s=0;s<=8;s++){
 const n=s+2,D=1<<n,t=Math.floor(s/3)+2;
 for(let policy=0;policy<3;policy++){
 const pts=[];for(let i=0;i<t;i++){let a=tree(pts,n);assert(a.g<=s,"candidate cap");let diffs=[];for(let x=0;x<D;x++)if(a.f(x)!==pc(x)%2)diffs.push(x);assert(diffs.length,"parity hard");let x=diffs[policy===0?0:policy===1?diffs.length-1:Math.floor(diffs.length/2)];assert(!pts.some(p=>p[0]===x),"new point");pts.push([x,1-a.f(x)]);adaptiveChecks++}
 }
}
return {codes,patternChecks,neighborChecks,projectionChecks,blockChecks,interpChecks,adaptiveChecks};
}
console.log(JSON.stringify(check()));
