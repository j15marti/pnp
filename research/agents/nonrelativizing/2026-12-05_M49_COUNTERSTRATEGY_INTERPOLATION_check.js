"use strict";
function checker(){
 let seed=20261205|0; const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 function pc(x){let c=0;while(x){x&=x-1;c++}return c}
 function parity(x){return pc(x)&1}
 function ok(b,m){if(!b)throw Error(m)}
 function builder(m){
  let g=[],zero=m,one=m+1;
  const gate=(op,a,b=0)=>{g.push([op,a,b]);return m+1+g.length};
  const A=(a,b)=>gate(0,a,b),O=(a,b)=>gate(1,a,b),N=a=>gate(2,a);
  const X=(a,b)=>A(O(a,b),N(A(a,b)));
  const mux=(c,a,b)=>O(A(c,a),A(N(c),b));
  function minterms(xs){let t=[one];for(let x of xs){let nx=N(x),u=t.map(v=>A(v,nx)),v=t.map(v=>A(v,x));t=u.concat(v)}return t}
  function lut(xs,tt){
   let r=xs.length;if(!r)return tt[0]?one:zero;
   if(r<=3){let t=minterms(xs),o=zero;for(let i=0;i<t.length;i++)if(tt[i])o=O(o,t[i]);return o}
   let a=Math.floor(Math.log2(r/2)),K=2**a,mt=minterms(xs.slice(0,a)),bank=[zero];
   for(let mask=1;mask<2**K;mask++){let lo=mask&-mask;bank[mask]=O(bank[mask^lo],mt[Math.log2(lo)])}
   let zt=minterms(xs.slice(a)),o=zero;
   for(let z=0;z<zt.length;z++){let mask=0;for(let i=0;i<K;i++)mask|=tt[z*K+i]<<i;if(mask)o=O(o,A(zt[z],bank[mask]))}
   return o;
  }
  function evalAt(x,o){let v=Array.from({length:m},(_,i)=>(x>>i)&1);v.push(0,1);for(let [op,a,b] of g)v.push(op===0?v[a]&v[b]:op===1?v[a]|v[b]:1^v[a]);return v[o]}
  return {g,zero,one,A,O,N,X,mux,lut,evalAt};
 }
 let hashStages=0,pairChecks=0;
 function compile(m,sample){
  const b=builder(m),M=2**m;
  function recurse(pts){
   if(pts.length<2)return pts.length&&pts[0][1]?b.one:b.zero;
   const n=pts.length,r=Math.ceil(Math.log2(2*n));let dif=[];
   for(let i=0;i<n;i++)for(let j=0;j<i;j++)dif.push(pts[i][0]^pts[j][0]);
   let rows=[];
   for(let j=0;j<r;j++){
    let row=0,keep=[];
    for(;row<M;row++){keep=dif.filter(d=>!parity(d&row));pairChecks+=dif.length;if(2*keep.length<=dif.length)break}
    ok(row<M,"no halving row");rows.push(row);dif=keep;
   }
   function idx(x){let h=0;rows.forEach((r,i)=>h|=parity(r&x)<<i);return h}
   let bins=Array.from({length:2**r},()=>[]);
   for(let p of pts)bins[idx(p[0])].push(p);
   let rem=bins.filter(a=>a.length>1).flat();
   ok(2*rem.length<n||rem.length<=n/2,"hash residual");
   let hs=rows.map(row=>{let v=b.zero;for(let j=0;j<m;j++)if((row>>j)&1)v=b.X(v,j);return v});
   let marker=b.lut(hs,bins.map(a=>+(a.length===1))),label=b.lut(hs,bins.map(a=>a.length===1?a[0][1]:0));
   hashStages++;
   return b.mux(marker,label,recurse(rem));
  }
  let out=recurse(sample);return {b,out};
 }
 let interpolationCases=0,labelChecks=0,maxGates=0,rounds=0,earlyMatch=0,fullCompletions=0,completionTests=0;
 for(let m=2;m<=8;m++)for(let trial=0;trial<45;trial++){
  let M=2**m,k=trial===0?M:1+rand()%M,ids=Array.from({length:M},(_,i)=>i);
  for(let i=M-1;i>0;i--){let j=rand()%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
  let pts=ids.slice(0,k).map(x=>[x,rand()&1]),{b,out}=compile(m,pts);
  for(let [x,y] of pts){ok(b.evalAt(x,out)===y,"interpolation mismatch");labelChecks++}
  interpolationCases++;maxGates=Math.max(maxGates,b.g.length);
 }
 for(let m=3;m<=6;m++)for(let t=0;t<25;t++){
  let M=2**m,y=Array.from({length:M},()=>rand()&1),pts=[],seen=new Set;
  for(let j=0;j<Math.min(10,M);j++){
   let {b,out}=compile(m,pts),i=y.findIndex((v,x)=>v!==b.evalAt(x,out));
   if(i<0){earlyMatch++;break}
   ok(!seen.has(i),"repeat");let label=1^b.evalAt(i,out);ok(label===y[i],"label");seen.add(i);pts.push([i,label]);rounds++;
  }
 }
 // For fixed stateful response tape, all successful labels are fixed without Y.
 for(let t=0;t<32;t++){
  let m=3,M=8,k=1+rand()%M,ids=Array.from({length:M},(_,i)=>i);
  for(let i=M-1;i>0;i--){let j=rand()%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
  let pts=[];
  for(let j=0;j<k;j++){let {b,out}=compile(m,pts),i=ids[j];pts.push([i,1^b.evalAt(i,out)])}
  let count=0;
  for(let y=0;y<2**M;y++){if(pts.every(([i,v])=>((y>>i)&1)===v))count++;completionTests++}
  ok(count===2**(M-k),"cylinder count");fullCompletions+=count;
 }
 let rankTests=0,cubeTests=0,nonmembers=0;
 function rank(v){let basis=new Array(32).fill(0),r=0;for(let x of v){while(x){let i=31-Math.clz32(x);if(basis[i])x^=basis[i];else{basis[i]=x;r++;break}}}return r}
 for(let m=1;m<=4;m++){
  let M=2**m;
  for(let d=0;d<m;d++){
   let K=2**(d+1),mon=Array.from({length:M},(_,i)=>i).filter(i=>pc(i)<=d);
   let rows=Array.from({length:M},(_,x)=>mon.reduce((a,z,i)=>a|(((x&z)===z?1:0)<<i),0));
   for(let S=0;S<2**M;S++)if(pc(S)<K){let rr=rows.filter((_,i)=>(S>>i)&1);ok(rank(rr)===rr.length,"RM puncture rank");rankTests++}
   let cubes=[];
   for(let v=0;v<M;v++)if(pc(v)===d+1)for(let a=0;a<M;a++)if(!(a&v)){
    let mask=0;for(let x=0;x<M;x++)if((x&~v)===a)mask|=1<<x;cubes.push(mask);
   }
   for(let y=0;y<2**M;y++){
    let c=y;for(let j=0;j<m;j++)for(let x=0;x<M;x++)if((x>>j)&1)if((c>>(x^(1<<j)))&1)c^=1<<x;
    let high=false;for(let x=0;x<M;x++)if(pc(x)>d&&((c>>x)&1))high=true;
    ok(high===cubes.some(mask=>parity(y&mask)),"RM cube obstruction");cubeTests++;if(high)nonmembers++;
   }
  }
 }
 return {interpolationCases,labelChecks,hashStages,pairChecks,maxGates,rounds,earlyMatch,completionTests,fullCompletions,rankTests,cubeTests,nonmembers,failures:0};
}
console.log(JSON.stringify(checker(),null,2));
