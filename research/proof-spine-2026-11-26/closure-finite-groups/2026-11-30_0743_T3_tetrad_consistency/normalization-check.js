const run=function(){
 const assert=(x,m="assert")=>{if(!x)throw Error(m)};
 const P=[[2,5,-4],[1,3,-2],[-2,1,-4],[-5,6,-3],[5,-1,4],[-3,2,4],[-5,3,-1]];
 const A=[[4,-2,9],[5,1,2],[4,-7,-2],[-8,5,-3],[6,8,-5],[-3,-1,8],[3,7,1],[-4,-7,-6],[-6,3,-4],[6,-5,-1],[7,2,-8]];
 const Q={0:[[-1,-2,-4],[1,3,-4],[1,2,-5],[2,3,-5],[-1,4,6],[-2,5,7],[-3,4,8],[-3,5,9]],3:[[-1,-2,-4],[1,3,-4],[-1,-2,-5],[2,3,-5],[1,4,-6],[2,5,-7],[-3,4,8],[-3,5,9]],15:[[-1,-2,-4],[-1,-3,-4],[1,2,-5],[-2,-3,-5],[1,4,-6],[2,5,-7],[3,4,-8],[3,5,-9]]};
 const parts=[[[0,1,2,3],[4,5,6,7],[8,9,10,11]],[[3,7,10,11],[1,4,0,6],[9,8,5,2]],[[0,5,2,3],[10,1,6,9],[8,7,4,11]]];
 const lit=(l,x)=>x[Math.abs(l)]^(l<0?1:0);
 const synd=(F,x)=>F.reduce((s,r)=>s+(1^lit(r[0],x)^lit(r[1],x)^lit(r[2],x)),0);
 const energy=(F,x)=>F.reduce((s,r)=>s+Number(r.every(l=>!lit(l,x))),0);
 const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
 function strict(F,n,ports=[]){let p=new Int32Array(n+1),q=new Int32Array(n+1),seen=new Set;for(let r of F){assert(r.length===3&&new Set(r.map(Math.abs)).size===3);let key=r.slice().sort((a,b)=>a-b).join();assert(!seen.has(key));seen.add(key);for(let l of r){assert(l&&Math.abs(l)<=n);(l>0?p:q)[Math.abs(l)]++}}for(let i=1;i<=n;i++){assert(ports.includes(i)?p[i]+q[i]===1:p[i]===2&&q[i]===2,"balance "+i)}}
 let localWords=0;
 function table(F,p,b){strict(F,p+b,Array.from({length:b},(_,i)=>p+i+1));let out=[];for(let u=0;u<2**b;u++){let best=99,count=0,first=-1;for(let v=0;v<2**p;v++){let x=[0,...Array.from({length:p},(_,i)=>v>>i&1),...Array.from({length:b},(_,i)=>u>>i&1)],t=synd(F,x);localWords++;if(t<best){best=t;count=0;first=v}if(t===best)count++}out.push({min:best,count,first})}return out}
 const qt=Object.fromEntries(Object.entries(Q).map(([mask,F])=>[mask,table(F,5,4)]));
 for(let t of Object.values(qt)){for(let u=0;u<16;u++)assert(t[u].min===Math.min(pc(u),4-pc(u)));assert(t[0].count===1&&t[15].count===1&&t[0].first===0&&t[15].first===7)}
 let pt=table(P,5,1),at=table(A,8,1);assert(pt[1].min===0&&pt[1].count===1&&pt[0].min===1);assert(at[0].min===1&&at[0].count===1&&at[1].min===2);
 for(let p of parts)assert(p.flat().slice().sort((a,b)=>a-b).join()===Array.from({length:12},(_,i)=>i).join());
 let masks=parts.flat().map(g=>g.reduce((s,j)=>s|(1<<j),0)),margin=Array(7).fill(99),cutWords=0;
 for(let x=1;x<4095;x++){let d=Math.min(pc(x),12-pc(x)),cost=masks.reduce((s,m)=>{let w=pc(x&m);return s+Math.min(w,4-w)},0);assert(cost>=d+2);margin[d]=Math.min(margin[d],cost-d);cutWords++}
 function compile(F,n){strict(F,n);let R=[],v=0,groups=Array.from({length:n+1},()=>[]),maps=[],blocks=[];
 function term(l){let a=++v;groups[Math.abs(l)].push([a,Math.sign(l)]);return Math.sign(l)*a}
 function add(F,p,ports,words){let base=v;v+=p;for(let r of F)R.push(r.map(l=>Math.abs(l)<=p?Math.sign(l)*(base+Math.abs(l)):Math.sign(l)*ports[Math.abs(l)-p-1]));blocks.push({base,p,ports,words})}
 for(let r of F){for(let [i,j] of [[0,1],[0,2],[1,2]]){let a=term(r[i]),b=term(r[j]),z=++v;R.push([a,b,z]);add(A,8,[z],at);add(P,5,[-z],pt);add(P,5,[-z],pt)}R.push(r.map(term))}
 for(let i=1;i<=n;i++){let t=Array(12),pos=groups[i].filter(z=>z[1]>0),neg=groups[i].filter(z=>z[1]<0);assert(pos.length===6&&neg.length===6);
 for(let [j,g] of parts[2].entries()){t[g[0]]=pos[2*j][0];t[g[1]]=pos[2*j+1][0];t[g[2]]=neg[2*j][0];t[g[3]]=neg[2*j+1][0]}
 maps.push({i,t});for(let [j,part] of parts.entries())for(let g of part){let mask=[0,15,3][j];add(Q[mask],5,g.map(a=>t[a]),qt[mask])}}
 assert(v===133*n&&R.length===532*n/3);strict(R,v);return {R,v,maps,blocks}}
 function lift(G,x){let y=new Uint8Array(G.v+1);for(let {i,t} of G.maps)for(let a of t)y[a]=x[i];for(let {base,p,ports,words} of G.blocks){let u=ports.reduce((s,l,i)=>s+(lit(l,y)<<i),0);assert(words[u].count===1);for(let i=0;i<p;i++)y[base+i+1]=words[u].first>>i&1}return y}
 function rank(F,n){let basis=new Map;for(let r of F){let x=r.reduce((s,l)=>s^(1n<<BigInt(Math.abs(l)-1)),0n);while(x){let p=x&-x;if(basis.has(p))x^=basis.get(p);else{basis.set(p,x);break}}}return basis.size}
 function S(l,a,b,c){return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]}
 let H=[];[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach((l,i)=>H.push(...S(l,4+3*i,5+3*i,6+3*i)));let V=H.map(r=>r.slice());V[0][0]*=-1;V[10][0]*=-1;let V2=H.map(r=>r.slice());V2[1][0]*=-1;V2[6][0]*=-1;let tiny=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
 let out=[],sourceWords=0,lifts=0,physicalVisits=0;
 for(let [name,F,n] of [["tiny",tiny,3],["H",H,15],["V",V,15],["V2",V2,15]]){let G=compile(F,n),hist=Array(F.length+1).fill(0),witness=new Map;assert(rank(G.R,G.v)===G.v);for(let a=0;a<2**n;a++){let x=[0,...Array.from({length:n},(_,i)=>a>>i&1)],e=energy(F,x);hist[e]++;if(!witness.has(e))witness.set(e,x);sourceWords++;let t=0;for(let r of F){let [u,v,w]=r.map(l=>lit(l,x));t+=3+Number(!(u^v))+Number(!(u^w))+Number(!(v^w))+Number(!(u^v^w))}assert(t===6*n+4*e)}for(let [e,x] of witness){assert(synd(G.R,lift(G,x))===6*n+4*e);lifts++;physicalVisits+=3*G.R.length}let e=hist.findIndex(x=>x>0);out.push({name,n,sourceSAT:hist[0],minE:e,minCount:hist[e],targetVariables:G.v,targetClauses:G.R.length,B:6*n,targetMin:6*n+4*e,rank:G.v})}
 assert(out.map(x=>x.sourceSAT).join()==="4,0,128,192");

 // Verify global strict descent against independently evaluated target words.
 let tests=0,minSlack=Infinity,minNoncanonicalGap=Infinity,nearTests=0,randomTests=0;
 let state=91817;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state};
 for(let [name,F,n] of [["tiny",tiny,3],["H",H,15],["V",V,15],["V2",V2,15]]){
   let G=compile(F,n),refCount=3*F.length,regions=[];
   for(let j=0;j<refCount;j++){let b=G.blocks.slice(3*j,3*j+3);regions.push([Math.abs(b[0].ports[0]),...b.flatMap(q=>Array.from({length:q.p},(_,i)=>q.base+i+1))]);}
   for(let [j,g] of G.maps.entries()){let b=G.blocks.slice(3*refCount+9*j,3*refCount+9*j+9);regions.push([...g.t,...b.flatMap(q=>Array.from({length:q.p},(_,i)=>q.base+i+1))]);}
   assert(new Set(regions.flat()).size===G.v&&regions.flat().length===G.v);
   function check(y){
    let x=[0,...G.maps.map(({t})=>Number(t.reduce((s,i)=>s+y[i],0)>6))],z=lift(G,x);
    let bad=regions.filter(r=>r.some(i=>y[i]!==z[i])).length,t=synd(G.R,y),base=6*n+4*energy(F,x);
    assert(t>=base+2*bad,"strict region gap");assert(synd(G.R,z)===base);
    minSlack=Math.min(minSlack,t-base-2*bad);
    if(bad)minNoncanonicalGap=Math.min(minNoncanonicalGap,t-base);
    tests++;
   }
   for(let k=0;k<250;k++){
     let x=[0,...Array.from({length:n},()=>rand()>>>31)],y=lift(G,x);let flips=k%8;
     for(let j=0;j<flips;j++)y[1+rand()%G.v]^=1;
     check(y);nearTests++;
   }
   for(let k=0;k<250;k++){let y=new Uint8Array(G.v+1);for(let i=1;i<=G.v;i++)y[i]=rand()>>>31;check(y);randomTests++;}
 }
 return {status:"PASS",tests,minSlack,minNoncanonicalGap,nearTests,randomTests,localWords,cutWords,minMargins:margin.slice(1),qt,sourceWords,lifts,physicalVisits,out,scope:"Exhaustive local templates and 12-bit cut certificate, source enumeration and selected physical canonical lifts, exact target GF2 rank; no exhaustive whole-target optimizer or measured physical CM."};
};
console.log(JSON.stringify(run(),null,2));
