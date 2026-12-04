/* Independent finite checker. Run: node this-file.js */
function run(){
 let checks=0, fixed=0, wire=0;
 const F=(n,c,r)=>{let s=Array(n).fill(1);for(const [a,b,d] of c)s[a]=Math.max(s[a],Math.min(n+1,1+Math.min(r[b],r[d])));return s};
 const eq=(a,b)=>a.every((v,i)=>v===b[i]);
 const solve=(n,c)=>{let r=Array(n).fill(1);for(let i=0;i<=n+1;i++){let s=F(n,c,r);if(eq(r,s))return s;r=s}throw Error("no fixed point")};
 const assert=x=>{if(!x)throw Error("check failed")};
 const compile=(g,o)=>{let n=g.length+2,e=g.length,f=e+1,c=[[e,o,f],[f,o,e]],val=[];for(let i=0;i<g.length;i++){let [op,a,b]=g[i];if(op<2){val.push(op);if(!op)c.push([i,e,f])}else if(op===2){val.push(val[a]&val[b]);c.push([i,a,e]);if(a!==b)c.push([i,b,e])}else{val.push(val[a]|val[b]);let h=n++;c.push([h,b,e],[i,a,h])}}return {n,c,e,expected:val[o]}};
 let c0=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let d=b+1;d<4;d++)if(a!==b&&a!==d)c0.push([a,b,d]);
 for(let mask=0;mask<4096;mask++){let c=c0.filter((_,i)=>(mask>>i)&1),r=solve(4,c);if(mask<256){for(let z=0;z<625;z++){let x=Array.from({length:4},(_,i)=>1+Math.floor(z/5**i)%5);assert(eq(F(4,c,x),x)===eq(x,r));fixed++}}}
 let seed=1234567;const rnd=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m};
 for(let k=0;k<5000;k++){let g=Array.from({length:3},()=>[rnd(2)]);for(let i=3;i<30;i++)g.push([2+rnd(2),rnd(i),rnd(i)]);let o=rnd(g.length),{n,c,e,expected}=compile(g,o),r=solve(n,c);assert(c.every(a=>new Set(a).size===3));assert(Number(r[e]<=n)===expected);assert(Number(Math.max(...r)<=n)===expected);checks++}
 for(let z=0;z<4096;z++){let p=Array.from({length:4},(_,i)=>(z>>i)&1),ids=[(z>>4)&3,(z>>6)&3],b=[(z>>8)&1,(z>>9)&1];let rows=p.map((v,i)=>[i,0,v]).concat(ids.map((i,j)=>[i,1,b[j]])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let v=rows.every((r,j)=>!j||r[0]!==rows[j-1][0]||r[2]===rows[j-1][2]);assert(v===ids.every((i,j)=>p[i]===b[j]));wire++}
 return {random_circuit_checks:checks,capped_rank_checks:fixed,sorted_wire_checks:wire};
}
console.log(JSON.stringify(run()));
