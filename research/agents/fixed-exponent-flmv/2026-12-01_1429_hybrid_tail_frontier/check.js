"use strict";
function run(corpus){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const gcd=(a,b)=>b===0n?(a<0n?-a:a):gcd(b,a%b);
 const F=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);const g=gcd(a,b);return [a/g,b/g]};
 const add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]), neg=a=>[-a[0],a[1]], lt=(a,b)=>a[0]*b[1]<b[0]*a[1], div=(a,b)=>F(a[0]*b[1],a[1]*b[0]), max=(a,b)=>lt(a,b)?b:a, str=a=>a[0]+"/"+a[1];
 const one=F(1), b=F(1,2), v=F(58,25), c=F(4,5);
 let A=one, switching=[];
 for(let i=0;i<8;i++){let g=max(c,add(b,div(add(v,neg(b)),F(3+i)))),e=mul(A,g);switching.push({j:4+i,g:str(g),e:str(e),belowOne:lt(e,one)});if(lt(e,one))break;A=mul(A,e)}
 assert(switching.length===4 && switching[3].belowOne,"crossing");
 // Verify envelope algebra over exact rational grid. No assertion of controller existence.
 let grid=0, blocked=0;
 for(let k=3;k<=40;k++)for(let j=1;j<20;j++)for(let p=2;p<=20;p++){
   const bb=F(j,20), r=F(k-1), gap=div(mul(F(2),add(one,neg(bb))),r), uplift=mul(F(p-1,p),bb);
   const lower=add(add(F(k),neg(mul(r,bb))),neg(gap));
   if(!lt(uplift,gap)){assert(!lt(add(add(lower,uplift),mul(r,bb)),F(k)),"moment envelope");blocked++}grid++;
 }
 function sat(cs){let nodes=0; function go(cs){nodes++;for(;;){if(cs.some(c=>c.length===0))return false;if(cs.length===0)return true;let u=cs.find(c=>c.length===1);if(!u)break;const x=u[0];cs=cs.filter(c=>!c.includes(x)).map(c=>c.filter(y=>y!==-x))}const x=cs[0][0];return go(cs.concat([[x]]))||go(cs.concat([[-x]]))}return [go(cs),nodes]}
 const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,"0")};
 const bench=corpus.instances.filter(x=>["JOINT-24","RANDOM-3CNF-40"].includes(x.id)).map(x=>{assert(x.dimacs.length*8===x.encoded_bits_ascii && fnv(x.dimacs)===x.checksum_fnv1a32,"source check");let cs=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),[ans,nodes]=sat(cs);assert(!ans,"benchmark");return {id:x.id,N:x.encoded_bits_ascii,checksum:x.checksum_fnv1a32,answer:ans,nodes}});
 let controls=[];
 for(const n of [4,6,8,10,12,24,48,96]){
  let cs=[];for(let i=0;i<n;i++){const a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;cs.push([a,b,c],[-a,-b],[-a,-c],[-b,-c])}
  let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-2]^x[i-1]);if(x.every((z,i)=>z+x[(i+1)%n]+x[(i+2)%n]===1))count++}
  let [ans,nodes]=sat(cs);assert(ans===(count>0),"control");
  if(n<=12){let cnt=0;for(let x=0;x<2**n;x++)if(cs.every(c=>c.some(l=>!!(x&(1<<(Math.abs(l)-1)))===(l>0))))cnt++;assert(cnt===count,"count")}
  controls.push({n,count,answer:ans,nodes});
 }
 let seed=159357;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const evalC=(cs,x)=>cs.every(c=>c.some(l=>!!(x&(1<<(Math.abs(l)-1)))===(l>0)));
 let transcripts=0, accepted=0, overflow=0, selected=0, changed=0, witnessChecks=0;
 for(let trial=0;trial<128;trial++){
  let pool=[];for(let i=0;i<12;i++){let cs=[];for(let j=0;j<1+rnd(18);j++){let a=1+rnd(5),b=1+rnd(5),c=1+rnd(5);cs.push([a,b,c].map(x=>rnd(2)?x:-x))}let len=("p cnf 5 "+cs.length+"\n"+cs.map(c=>c.join(" ")+" 0\n").join("")).length*8;let [ans]=sat(cs), witnesses=Array.from({length:32},(_,x)=>x).filter(x=>evalC(cs,x));assert(ans===(witnesses.length>0),"brute");pool.push({cs,len,ans,witnesses});}
  const next=(idx,bit,t)=>(idx*3+bit*5+t+1)%pool.length, threshold=200;
  function trace(mask){let idx=trial%pool.length, arr=[],ticks=0;for(let t=0;t<5;t++){const f=pool[idx],bit=mask===null?+f.ans:(mask>>t)&1;arr.push({idx,bit,f});ticks+=1+(f.len>threshold?f.len:0);idx=next(idx,bit,t)}return {arr,ticks,idx}}
  const truth=trace(null);let tm=truth.arr.reduce((m,x,i)=>m+(x.bit<<i),0), wins=0;
  for(let mask=0;mask<32;mask++){transcripts++;let r=trace(mask);if(r.ticks>truth.ticks){overflow++;continue}let ok=true;for(let i=0;i<5;i++){let {f,bit}=r.arr[i];let a;if(f.len<=threshold){a=sat(f.cs)[0]===!!bit;}else if(bit){a=f.witnesses.some(w=>evalC(f.cs,w));witnessChecks+=f.witnesses.length;}else {a=Array.from({length:32},(_,w)=>w).every(w=>!evalC(f.cs,w));}selected++;if(!a)ok=false;}if(ok){assert(mask===tm && r.idx===truth.idx,"false transcript accepted");wins++;accepted++;}if(mask!==tm && r.idx!==truth.idx)changed++}
  assert(wins===1,"completeness");
 }
 // Exact strategic falsifiers.
 assert([0,1,2].every(i=>(i+1-i+3)%3===1),"RPS cycle");
 let pair=[];for(let skip=0;skip<3;skip++)pair.push(Array.from({length:8},(_,x)=>x).some(x=>[0,1,2].every(i=>i===skip||(((x>>i)^(x>>((i+1)%3)))&1)===1)));
 assert(pair.every(Boolean)&&!Array.from({length:8},(_,x)=>x).some(x=>[0,1,2].every(i=>(((x>>i)^(x>>((i+1)%3)))&1)===1)),"odd ring");
 assert([0,1].every(x=>[0,1].some(y=>x===y))&&![0,1].some(y=>[0,1].every(x=>x===y)),"hidden strategy");
 const marked=Array(8).fill(0);marked[7]=1;assert(marked.slice(0,7).every(x=>x===0)&&marked.some(Boolean),"marked diagonal");
 return {switching,grid,blocked,bench,controls,transcripts,accepted,overflow,selected,changed,witnessChecks};
}
if(require.main===module){console.log(JSON.stringify(run(JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"))),null,2));}
