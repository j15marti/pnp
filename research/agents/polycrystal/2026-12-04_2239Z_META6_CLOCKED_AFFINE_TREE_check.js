function check(){
 const assert=(x)=>{if(!x)throw Error("assertion failed")};
 let models=0, bitAssignments=0, nativeAssignments=0, clauseChecks=0, local=0, accepted=0, rejected=0;
 const native=(edges,V)=>{
   let clauses=[]; const opp=(a,b)=>{assert(a!==b&&a!==0&&b!==0);clauses.push([1,0,a,b],[-1,0,a,b])};
   const T=v=>2*v+1,F=v=>2*v+2;
   for(let v=0;v<V;v++)opp(T(v),F(v));
   for(const [a,b,s] of edges)opp(T(a),s?T(b):F(b));
   return clauses;
 };
 const energy=(clauses,a)=>clauses.reduce((e,[sign,p,b,c])=>{clauseChecks++;return e+Number(sign*(a[p]-a[b])<=0&&sign*(a[p]-a[c])<=0)},0);
 const make=(K,H,maps,outs,start)=>{
   const A=(H+1)*K,R=A+1,Z=A+2,V=A+3;
   let edges=[];
   for(let h=0;h<=H;h++)for(let v=0;v<K;v++)edges.push([h*K+v,h<H?(h+1)*K+maps[h][v]:outs[v]?A:R,0]);
   edges.push([A,R,1],[A,Z,0]);
   const base=edges.slice();edges.push([start,Z,0]);
   let v=start;for(let h=0;h<H;h++)v=maps[h][v];const ok=outs[v];
   return {V,A,R,Z,edges,base,ok};
 };
 const test=(K,H,maps,outs,start,full=false)=>{
   const {V,A,R,Z,edges,base,ok}=make(K,H,maps,outs,start);
   assert(base.length===V-1&&edges.length===V);
   const adj=Array.from({length:V},()=>[]);for(const [u,v,s] of base){adj[u].push([v,s]);adj[v].push([u,s])}
   const dist=Array(V).fill(-1),stack=[start];dist[start]=0;while(stack.length){let u=stack.pop();for(const [v]of adj[u])if(dist[v]<0){dist[v]=dist[u]+1;stack.push(v)}}
   assert(dist.every(x=>x>=0));assert(dist[Z]+1===H+(ok?3:4));
   const clauses=native(edges,V);
   let min=Infinity, zeros=0;
   for(let mask=0;mask<2**V;mask++){
     const b=Array.from({length:V},(_,i)=>(mask>>i)&1);
     const err=edges.reduce((e,[u,v,s])=>e+Number((b[u]^b[v])!==s),0);
     const a=[2,...b.flatMap(x=>[1+2*x,3-2*x])];
     assert(energy(clauses,a)===err);bitAssignments++;min=Math.min(min,err);zeros+=Number(err===0);
   }
   assert(min===1-ok&&zeros===(ok?2:0)); models++; accepted+=ok;rejected+=1-ok;
   if(full)for(let x=1;x<=3;x++){
     let min=Infinity,zeros=0;
     for(let mask=0;mask<x**(2*V+1);mask++){
       let t=mask;const a=Array.from({length:2*V+1},()=>{const z=t%x+1;t=Math.floor(t/x);return z});
       const e=energy(clauses,a);nativeAssignments++;min=Math.min(min,e);zeros+=Number(e===0);
     }
     assert(min===(x===1?4*V:x===2?2*V:1-ok));assert(zeros===(x===3&&ok?2:0))
   }
 };
 for(let x=1;x<=4;x++)for(let p=1;p<=x;p++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){const e=Number(p<=a&&p<=b)+Number(p>=a&&p>=b);assert((e===0)===((a<p&&p<b)||(b<p&&p<a)));local++}
 for(let H=0;H<=2;H++)for(let z=0;z<4**H;z++)for(let out=0;out<4;out++)for(let start=0;start<2;start++){
   let maps=Array.from({length:H},(_,h)=>[(z>>(2*h))&1,(z>>(2*h+1))&1]);test(2,H,maps,[out&1,(out>>1)&1],start)
 }
 for(let out=0;out<2;out++)test(1,0,[],[out],0,true);
 return {models,accepted,rejected,bitAssignments,nativeAssignments,clauseChecks,local,discrepancies:0}
}
console.log(JSON.stringify(check(),null,2));
