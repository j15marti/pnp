const run=function(){
 const assert=(x,m="assert")=>{if(!x)throw Error(m)};
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 const lit=(l,x)=>x[Math.abs(l)]^Number(l<0);
 const t=(r,x)=>1^lit(r[0],x)^lit(r[1],x)^lit(r[2],x);
 const mul=(a,b)=>{let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)if(a[i])for(let j=0;j<b.length;j++)if(b[j])c[i+j]+=a[i]*b[j];return c};
 const add=(a,b)=>{let c=Array(Math.max(a.length,b.length)).fill(0n);for(let i=0;i<c.length;i++)c[i]=(a[i]||0n)+(b[i]||0n);return c};
 const scale=(a,s)=>a.map(x=>x*s),shift=(a,k)=>Array(k).fill(0n).concat(a);
 const equal=(a,b)=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0n)===(b[i]||0n)).every(Boolean);
 const sv=[ [0n,2n,0n,6n],[0n,0n,6n,0n,2n] ];
 const pv=[ [1n,0n,4n,0n,3n],[0n,3n,0n,4n,0n,1n] ];
 let localWords=0;
 for(let u=0;u<8;u++)for(let [g,h,offset] of [[S,sv,0],[P,pv,1]]){
  let q=Array(6).fill(0n);for(let a=0;a<8;a++){let x=[0,...Array.from({length:3},(_,i)=>u>>i&1),...Array.from({length:3},(_,i)=>a>>i&1)];let z=g([1,2,3],4,5,6).reduce((s,r)=>s+t(r,x),0);q[z]++;localWords++}
  let parity=(u&1)^((u>>1)&1)^((u>>2)&1)^offset;assert(equal(q,h[parity]),"local polynomial")
 }
 function layout(C){
  let copyRows=[],groups=new Map,ports=[],o=0;
  for(let r of C){let R=[];for(let l of r){let u=++o,v=Math.abs(l);if(!groups.has(v))groups.set(v,[]);groups.get(v).push(u);let s=Math.sign(l);R.push(s*u);ports.push(-s*u)}copyRows.push(R)}
  let wheel=[];
  for(let g of groups.values()){assert(g.length>=2);for(let i=0;i<g.length;i++){let a=wheel.length+1;wheel.push([g[i],g[(i+1)%g.length]]);ports.push(-(o+a))}}
  assert(wheel.length===o&&ports.length%3===0);let blocks=[];for(let j=0;j<ports.length;j+=3)blocks.push(ports.slice(j,j+3));
  return {o,copyRows,wheel,blocks};
 }
 const ss=sv.map(a=>scale(mul(a,a),2n));
 let factorCalls=0,guardWords=0,copyWords=0,canonicalTests=0;
 function grouped(M,x){
  let {o,copyRows,wheel,blocks}=M;
  let out=shift([1n],copyRows.reduce((s,r)=>s+t(r,x),0)),min=2*o+copyRows.reduce((s,r)=>s+t(r,x),0);
  for(let ports of blocks){let ids=ports.filter(l=>Math.abs(l)>o).map(l=>Math.abs(l)-o);let pol=[];
   for(let w=0;w<2**ids.length;w++){let a=new Map(ids.map((i,j)=>[i,w>>j&1]));let parity=1,part=[1n];
    for(let l of ports){let j=Math.abs(l),v=j<=o?x[j]:a.get(j-o);parity^=v^Number(l<0)}
    part=mul(part,pv[parity]);
    for(let [i,v] of a){let [u,z]=wheel[i-1];let defect=1^x[u]^x[z]^v;part=mul(part,shift(ss[v],defect))}
    pol=add(pol,part);factorCalls++;
    if(w===0){min+=parity;for(let i of ids){let [u,z]=wheel[i-1];min+=1^x[u]^x[z]}}
   }
   out=mul(out,pol)
  }
  assert(out.findIndex(x=>x!==0n)===min,"canonical min");canonicalTests++;
  return out
 }
 function independent(M,x){
  let {o,copyRows,wheel,blocks}=M,out=[];
  for(let a=0;a<2**o;a++){
   let word=x.concat(Array.from({length:o},(_,i)=>a>>i&1)),part=shift([1n],copyRows.reduce((s,r)=>s+t(r,x),0));
   for(let i=1;i<=o;i++){let [u,v]=wheel[i-1];part=mul(part,shift(ss[word[o+i]],1^x[u]^x[v]^word[o+i]))}
   for(let r of blocks)part=mul(part,pv[1^lit(r[0],word)^lit(r[1],word)^lit(r[2],word)]);
   out=add(out,part);guardWords++
  }return out
 }
 let controls=[];
 for(let C of [[[1,2,3],[-1,-2,-3]],[[1,2,-3],[1,-2,3]],[[-1,-2,3],[-1,2,-3]]]){
  let M=layout(C),out=[];
  for(let a=0;a<2**M.o;a++){let x=[0,...Array.from({length:M.o},(_,i)=>a>>i&1)],v=grouped(M,x),w=independent(M,x);assert(equal(v,w),"full conditional");out=add(out,v);copyWords++}
  assert(out.reduce((a,b)=>a+b,0n)===(1n<<BigInt(11*M.o)));
  let s=out.findIndex(x=>x!==0n);controls.push({C,copyVariables:M.o,targetVariables:11*M.o,minimum:s,minCount:out[s].toString(),histogram:out.map(String)})
 }
 return {status:"PASS",localWords,factorCalls,guardWords,copyWords,canonicalTests,controls,scope:"Exact polynomial conditional on copies; independent guard enumeration, not whole-target brute force. All coefficients exact BigInt."}
};
console.log(JSON.stringify(run(),null,2));
